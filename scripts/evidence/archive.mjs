import { execFileSync } from 'node:child_process';
import { createHash, X509Certificate } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { setTimeout as wait } from 'node:timers/promises';
import { nextVersion, contentHash } from './content.mjs';

const read = path => readFileSync(path, 'utf8');
const sha = data => createHash('sha256').update(data).digest('hex');
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const repo = 'zenghao-stat/zenghao-stat.github.io';
const mode = process.argv[2];
const local = mode === 'local';
const env = process.env;
if (!local && !(mode === 'publish' && env.GITHUB_ACTIONS === 'true' && env.GITHUB_REPOSITORY === repo &&
  env.GITHUB_REF === 'refs/heads/master' && env.BLOG_EVIDENCE === 'enabled' && env.GH_TOKEN)) throw Error('仅允许本地测试或已启用的正式发布任务');
const out = resolve(local ? 'dist-local-evidence' : 'blog-evidence');
mkdirSync(out, { recursive: true });
const ca = local && run('sh', ['scripts/evidence/local.sh']);
const gh = (...args) => run('gh', args);
const api = `repos/${repo}/releases`;
const releases = local ? [] : JSON.parse(gh('api', '--paginate', '--slurp', `${api}?per_page=100`)).flat();
const commit = local ? null : env.GITHUB_SHA;
const posts = JSON.parse(read('src/blog.json'));
const sources = JSON.parse(read('blog-sources.json'));

async function checkLive(url, bytes) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const response = await fetch(`${url}?build=${commit}`, {signal: AbortSignal.timeout(15000)}).catch(() => null);
    if (response?.ok && Buffer.from(await response.arrayBuffer()).equals(bytes)) return;
    if (attempt < 5) await wait(10000);
  }
  throw Error(`线上文件与部署产物不一致 ${url}`);
}

async function archive(post) {
  const {id, title, createdAt, updatedAt, permalink} = post;
  if (!/^[\w-]+$/.test(id) || permalink !== `/blog/${id}.html` || !sources[id] || /[\\/]/.test(sources[id]) || !sources[id].endsWith('.md')) throw Error('文章来源异常');
  const html = read(`dist${permalink}`);
  const source = read(`content/blog/${sources[id]}`);
  const hash = contentHash(source, html, read('dist/blog/assets/journal.js'));
  if (!html.includes(`data-history="${id}" data-hash="${hash}"`)) throw Error('页面与原稿不一致');
  const version = nextVersion(releases, id, hash);
  if (!version) return console.log(`${id} 内容未变`);
  const tag = `blog-${id}-v${version}`;
  const url = `https://zenghao-stat.github.io${permalink}`;
  const dir = mkdtempSync(join(tmpdir(), `${tag}-`));
  const write = (name, data) => writeFileSync(join(dir,name),data);
  const copy = (from, to) => cpSync(from, join(dir,to), {recursive:true});
  const cmd = (name,...args) => run(name, args, dir);
  write('article.md', source);
  write('article.html', html);
  copy('dist/blog/assets', 'assets');
  if (!local) {
    await checkLive(url, Buffer.from(html));
    if (html.includes('./assets/journal.js')) await checkLive(new URL('./assets/journal.js',url), readFileSync(join(dir,'assets/journal.js')));
  }
  const metadata = {id, title, author:'Hao Zeng', createdAt, updatedAt, url, version, contentHash:hash, commit,
    mode:local ? 'LOCAL TEST ONLY' : 'FreeTSA', checkedAt:local ? null : new Date().toISOString(),
    deployment:local ? null : `https://github.com/${repo}/actions/runs/${env.GITHUB_RUN_ID}`};
  write('metadata.json', JSON.stringify(metadata,null,2)+'\n');
  let verify = read('scripts/evidence/verify.sh');
  if (local) {
    copy(join(ca,'root.pem'),'root.pem');
    const pin = new X509Certificate(read(join(dir,'root.pem'))).fingerprint256.replaceAll(':','');
    verify = verify.replace(/^expected=.+$/m, `echo 'LOCAL TEST ONLY'\nexpected=${pin}`);
  } else {
    cmd('curl','-fsS','--max-time','30','--retry','3','https://freetsa.org/files/cacert.pem','-o','root.pem');
  }
  write('verify.sh',verify);
  write('README.txt', (local ? 'LOCAL TEST ONLY. This test certificate expires in two days.\n' : 'FreeTSA RFC 3161. Check the root fingerprint at https://www.freetsa.org/freetsa.html before trusting this archive.\n') +
    'Inspect verify.sh, then run sh verify.sh with OpenSSL 3. Open article.html to read this copy. External links need a network connection.\nThe timestamp covers the files in manifest.sha256. It does not establish authorship or first publication.\n');
  const files = readdirSync(dir,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>join(f.parentPath,f.name).slice(dir.length+1)).sort();
  write('manifest.sha256',files.map(f=>`${sha(readFileSync(join(dir,f)))}  ${f}\n`).join(''));
  cmd('openssl','ts','-query','-data','manifest.sha256','-sha512','-cert','-out','request.tsq');
  if (local) cmd('openssl','ts','-reply','-config',join(ca,'tsa.cnf'),'-queryfile','request.tsq','-out','response.tsr');
  else {
    await wait(1100);
    cmd('curl','-fsS','--max-time','30','--retry','3','--retry-delay','5','-H','Content-Type: application/timestamp-query','--data-binary','@request.tsq','https://freetsa.org/tsr','-o','response.tsr');
  }
  const report = cmd('sh','verify.sh');
  const time = report.match(/Time stamp:\s*(.*)/)?.[1];
  const epoch = Math.floor(Date.parse(time)/1000);
  if (!Number.isFinite(epoch)) throw Error('时间戳日期无效');
  write('timestamp.txt',cmd('openssl','ts','-reply','-in','response.tsr','-text')+'\n');
  const zip = join(out,local ? `LOCAL-TEST-${tag}.zip` : `proof-${hash}-${epoch}.zip`);
  cmd('zip','-q','-r',`${dir}.zip`,'.');
  cpSync(`${dir}.zip`,zip);
  console.log(tag, time, zip);
  if (local) return;
  gh('release','create',tag,zip,'--repo',repo,'--target',commit,'--draft','--title',`${title} · v${version}`,'--notes',`RFC 3161 · ${time}\n${url}\n${metadata.deployment}`);
  gh('release','edit',tag,'--repo',repo,'--draft=false','--latest=false');
  if (!JSON.parse(gh('api',`${api}/tags/${tag}`)).immutable) throw Error(`${tag} 未锁定，请检查仓库设置`);
}
for (const post of posts) {
  try { await archive(post); }
  catch (error) { console.error(post.id, error.message); process.exitCode = 1; }
}
