import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, appendFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { contentHash, nextVersion } from './content.mjs';

const read = path => readFileSync(path,'utf8');
const posts = JSON.parse(read('src/blog.json'));
const sources = JSON.parse(read('blog-sources.json'));
for (const {id, permalink} of posts) {
  test(`${id} 离线验签与篡改检测`, () => {
    const cwd = mkdtempSync(join(tmpdir(),'blog-verify-'));
    execFileSync('unzip',['-q',`dist-local-evidence/LOCAL-TEST-blog-${id}-v1.zip`,'-d',cwd]);
    const verify = () => spawnSync('sh',['verify.sh'], {cwd}).status;
    assert.equal(verify(),0);
    assert.equal(read(join(cwd,'article.html')),read(`dist${permalink}`));
    assert.equal(read(join(cwd,'article.md')),read(`content/blog/${sources[id]}`));
    assert(!sources[id].includes('/'));
    assert(!readdirSync(cwd,{recursive:true}).some(file=>/\.key$|drafts/.test(file)));
    for (const file of ['article.md','article.html','assets/journal.js','metadata.json','manifest.sha256','root.pem']) {
      const path = join(cwd,file);
      const saved = readFileSync(path);
      appendFileSync(path,'changed');
      assert.notEqual(verify(),0,file);
      writeFileSync(path,saved);
    }
    writeFileSync(join(cwd,'response.tsr'),'bad token');
    assert.notEqual(verify(),0);
  });
}
test('版本判定、重复运行、不可变状态检查', () => {
  const hash = 'a'.repeat(64);
  const releases = [{tag_name:'blog-paper-v9',immutable:true,assets:[{name:`proof-${hash}-1798277002.zip`}]}];
  assert.equal(nextVersion(releases,'other',hash),1);
  assert.equal(nextVersion(releases,'paper',hash),null);
  assert.equal(nextVersion(releases,'paper','b'.repeat(64)),10);
  assert.throws(()=>nextVersion([{...releases[0],immutable:false}],'paper',hash));
  assert.throws(()=>nextVersion([{...releases[0],draft:true}],'paper',hash));
});
test('区分排版、浮点尾差、图表与交互逻辑', () => {
  const page = '<article><figure><i style="width:98.16259635553496%">10</i></figure></article>';
  const script = read('dist/blog/assets/journal.js');
  const hash = contentHash('source',page,script);
  assert.equal(hash,contentHash('source','<header></header>'+page.replace('3496','3494'),script));
  assert.notEqual(hash,contentHash('edit',page,script));
  assert.notEqual(hash,contentHash('source',page.replace('>10<','>11<'),script));
  assert.notEqual(hash,contentHash('source',page,script+'changed'));
});

test('本地禁止直接发布', () => {
  const result = spawnSync(process.execPath,['scripts/evidence/archive.mjs','publish'],{env:{},encoding:'utf8'});
  assert.match(result.stderr,/仅允许本地测试/);
});

test('模拟正式任务，跳过已归档文章，签发失败时不创建 Release', () => {
  // 在子进程中替换所有网络和外部命令入口，不使用真实令牌。
  const code = `
    import cp from 'node:child_process';
    import { syncBuiltinESMExports } from 'node:module';
    import { readFileSync } from 'node:fs';
    const first = ${JSON.stringify(posts[0])};
    const hash = readFileSync('dist'+first.permalink,'utf8').match(/data-hash="([a-f0-9]+)"/)[1];
    globalThis.fetch = async url => new Response(readFileSync('dist'+new URL(url).pathname));
    cp.execFileSync = (cmd,args,options) => {
      if (cmd==='gh' && args[0]==='api') return JSON.stringify([[{tag_name:'blog-'+first.id+'-v1',immutable:true,assets:[{name:'proof-'+hash+'-1798277002.zip'}]}]]);
      if (cmd==='curl' && args.includes('https://freetsa.org/tsr')) throw Error('Simulated TSA outage');
      if (cmd==='curl' || cmd==='openssl') return '';
      throw Error('Unexpected command '+cmd);
    };
    syncBuiltinESMExports();
    process.argv[2]='publish';
    await import('./scripts/evidence/archive.mjs');`;
  const result = spawnSync(process.execPath,['--input-type=module','-e',code],{encoding:'utf8',env:{
    GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'zenghao-stat/zenghao-stat.github.io',GITHUB_REF:'refs/heads/master',
    BLOG_EVIDENCE:'enabled',GH_TOKEN:'local-test',GITHUB_SHA:'local-test'}});
  assert.equal(result.status,1);
  assert.match(result.stdout,/内容未变/);
  assert.match(result.stderr,/Simulated TSA outage/);
  assert.doesNotMatch(result.stderr,/Unexpected command/);
});

test('历史入口按版本排序，只展示锁定且有附件的记录', async () => {
  const {runInNewContext} = await import('node:vm');
  const hash = 'f'.repeat(64);
  const release = n => ({immutable:true,tag_name:`blog-paper-v${n}`,assets:[{name:`proof-${hash}-1798277002.zip`}]});
  const rows = [];
  const records = {replaceChildren(...nodes){rows.push(...nodes);}, append(){}, prepend(){assert.fail('应匹配当前正文');}};
  let toggle;
  const box = {open:true,dataset:{history:'paper',hash},querySelector:()=>records,addEventListener:(_,fn)=>{toggle=fn;}};
  runInNewContext(read('content/blog/journal/history.js'),{
    location:{protocol:'https:'},AbortSignal,
    document:{querySelector:()=>box,createElement:()=>({append(...items){this.items=items;}})},
    fetch:async()=>({ok:true,json:async()=>[release(1),{...release(2),immutable:false},release(10),{...release(11),assets:[]}]})
  });
  await toggle();
  assert.deepEqual(rows.map(r=>r.items[0].textContent),['Version 10','Version 1']);
  assert.match(rows[0].items[2].href,/releases\/download\/blog-paper-v10\/proof-.*\.zip$/);
});
