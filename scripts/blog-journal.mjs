import { contentHash } from './evidence/content.mjs';
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { createServer } from 'vite';
import MarkdownIt from 'markdown-it';
import markdownKatex from '@vscode/markdown-it-katex';
import { anytimeFigure, approvalFigure, auditFigure, calibrationFigure, coverageFigure, outcomes, priorFigure } from './blog-figures.mjs';

const assets = new URL('../content/blog/journal/', import.meta.url);
const issue = { number: '01', cover: 'pac-efficient-reasoning', date: 'DECEMBER 2026' };
// 暂时从目录隐藏，保留原文和文章地址。
const unlisted = new Set(['harness-on-ai']);
const pad = value => String(value).padStart(2, '0');
const isCover = post => post.id === issue.cover;
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

function postDates({ createdAt, updatedAt }) {
  const stamp = (label, value) => {
    const date = new Date(value);
    return `${label} <time datetime="${date.toISOString().slice(0, 10)}">${dateFormat.format(date)}</time>`;
  };
  if (!updatedAt) return `<span class="post-dates">${stamp('Created', createdAt)}</span>`;
  const lastUpdate = stamp('Last updated', updatedAt);
  if (!createdAt) return `<span class="post-dates">${lastUpdate}</span>`;
  return `<span class="post-dates">
    <button type="button" disabled aria-live="polite" aria-atomic="true" aria-description="Switch between the creation date and the last update.">
      <span>${lastUpdate}</span>
      <span aria-hidden="true">${stamp('Created', createdAt)}</span>
    </button>
  </span>`;
}

const arrow = `<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>`;
const bird = `<svg class="bird" viewBox="0 0 50 36" aria-hidden="true">
  <path fill="currentColor" stroke="none" d="M2 1 29 9l5 8 9-2 6 6-7-2-14 8-7-1L3 35l13-12L0 26l19-7z"/>
  <path class="creases" d="m2 1 24 15-4 10m-3-7 7-3 8 1-12 9m4-10 3-7M4 34l15-15m15-2 7 2"/>
</svg>`;

const shell = (title, content, list = false) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · Hao Zeng</title>
  <link rel="icon" href="/favicon.svg">
  <link rel="preload" href="./assets/newsreader.woff2" as="font" type="font/woff2" crossorigin>
  ${content.includes('class="katex"') ? '<link rel="stylesheet" href="./assets/katex/katex.min.css">' : ''}
  <link rel="stylesheet" href="./assets/journal.css?v=2">
  <script src="./assets/journal.js?v=2" defer></script>
</head>
<body id="top">
<header class="masthead frame">
  <a class="signature" href="/">${bird}<span>Hao Zeng</span></a>
  <nav aria-label="Blog navigation">
    <a class="return" href="${list ? '/' : './list.html'}">${arrow}${list ? 'Home' : 'All posts'}</a>
    <button id="theme" aria-label="Switch to dark mode" title="Switch to dark mode" hidden>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M20.7 14.4A9 9 0 0 1 9.6 3.3a9 9 0 1 0 11.1 11.1Z"/>
      <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></g></svg>
    </button>
  </nav>
</header>
${content}
<footer class="frame"><span>© Hao Zeng</span><a href="${list ? '/' : './list.html'}">${list ? 'Back to home' : 'Back to blog'} ${arrow}</a></footer>
</body>
</html>`.replace(/^[ \t]+$/gm, '');

function cover() {
  return `<span class="cover" aria-hidden="true">
    <img src="./assets/flight.webp" alt="" width="1086" height="1448">
    <span class="imprint"><span>VOL. ${issue.number}</span><span>HAO ZENG</span><span>${issue.date}</span></span>
    <span class="cover-name">Inference</span>
    <span class="cover-sub">Notes on Statistics &amp; AI</span>
  </span>`;
}

function listPage(posts, escape) {
  const feature = posts.find(isCover);
  const others = posts.filter(post => !isCover(post) && !unlisted.has(post.id));
  return shell('Blog', `<main class="issue frame">
    <a class="cover-link" href="${feature.permalink}" aria-label="Read ${escape(feature.title)}">${cover()}</a>
    <section class="contents" aria-labelledby="blog">
      <div class="list-title"><h1 id="blog">Blog</h1><span>Notes on Statistics &amp; AI</span></div>
      <article class="feature">
        <div class="meta"><span class="feature-label">Cover story</span>${postDates(feature)}</div>
        <h2><a href="${feature.permalink}">${displayTitle(feature, escape)}</a></h2>
        <p>${escape(feature.excerpt)}</p>
        <a class="read" href="${feature.permalink}">Read the article ${arrow}</a>
      </article>
      ${others.map(post => `<article class="entry">
        <div class="meta"><span>${escape(post.topic ?? 'Essay')}</span>${postDates(post)}</div>
        <h2><a href="${post.permalink}"><span>${escape(post.title)}</span>${arrow}</a></h2>
      </article>`).join('\n')}
    </section>
  </main>`, true);
}

function displayTitle(post, escape) {
  const text = escape(post.title);
  return isCover(post) ? text
    .replace('Predictive Inference for', '<span><em>Predictive Inference</em> for</span>')
    .replace('Faster LLM Reasoning', '<span>Faster LLM Reasoning</span>') : text;
}

const dotGrid = outcomes.map(kind => `<i class="${kind}"></i>`).join('');
const answerGrid = `<figure class="example" id="added-errors" aria-labelledby="example-title">
  <figcaption id="example-title"><span>Fig. 02 &nbsp; / &nbsp; Illustration</span>Three errors, two ways to count them</figcaption>
  <div class="breakdown">
    <div class="dot-grid" aria-hidden="true">${dotGrid}</div>
    <div class="legend">
      <span><i class="loss"></i><b>3</b> Only the slow model was right</span>
      <span><i class="gain"></i><b>2</b> Only the fast model was right</span>
      <span><i class="same"></i><b>55</b> Both right or both wrong</span>
      <span><i class="slow"></i><b>40</b> Sent to the slow model</span>
    </div>
  </div>
  <div class="denominator" hidden>
    <div role="group" aria-label="Count added errors among">
      <button type="button" data-total="100" aria-pressed="true">All questions</button>
      <button type="button" data-total="60" aria-pressed="false">Fast answers kept</button>
    </div>
    <output aria-live="polite">3 / 100 = 3%</output>
  </div>
</figure>`;

const sampleSize = `<figure class="calculator" id="group-size" aria-labelledby="sample-title">
  <figcaption id="sample-title"><span>Fig. 04 &nbsp; / &nbsp; Group calibration</span>When are zero extra errors enough?</figcaption>
  <p>The seven groups share a 5% budget for calibration failure. Adjust the risk tolerance to see how many questions each group needs.</p>
  <div class="adjust" hidden>
    <label for="epsilon">Risk tolerance <output for="epsilon" id="percent">5%</output></label>
    <input id="epsilon" type="range" min="3" max="12" value="5" step="1">
    <button type="button" id="reset">Reset</button>
  </div>
  <div class="bars">
    <div><span>Minimum per group</span><span class="track"><i id="required" style="width:59.51%"></i></span><b id="count">97</b></div>
    <div><span>Largest group</span><span class="track"><i class="available"></i></span><b>73</b></div>
  </div>
  <p id="verdict" aria-live="polite">Even the largest group needs 24 more calibration questions.</p>
  <small>Blue shows the minimum sample size for the binomial test. Ochre marks the largest group in the experiment. Colors follow the <a href="/pages/pac_reasoning/">PAC Reasoning project page</a>.</small>
</figure>`;

function articlePage(post, escape, md) {
  const headings = [];
  const title = escape(post.title);
  const body = post.bodyHtml
    .replace('<p>&lt;!-- coverage-figure --&gt;</p>', coverageFigure)
    .replace('<p>&lt;!-- answer-grid --&gt;</p>', answerGrid)
    .replace('<p>&lt;!-- approval-figure --&gt;</p>', approvalFigure)
    .replace('<p>&lt;!-- sample-size --&gt;</p>', sampleSize)
    .replace('<p>&lt;!-- anytime-figure --&gt;</p>', anytimeFigure)
    .replace('<p>&lt;!-- audit-figure --&gt;</p>', auditFigure)
    .replace('<p>&lt;!-- prior-figure --&gt;</p>', () => priorFigure(md))
    .replace('<p>&lt;!-- prior-pac-figure --&gt;</p>', () => calibrationFigure(md))
    .replace(/<h2>(.*?)<\/h2>/g, (_, heading) => {
      const n = pad(headings.push(heading));
      return `<h2 id="section-${n}"><span>${n}</span>${heading}</h2>`;
    });
  const lang = /[\u4e00-\u9fff]/.test(post.title) ? 'zh-CN' : 'en';
  // 同一条公式有视觉排版和供读屏使用的 MathML，阅读时间只计一次。
  const text = post.bodyHtml.replace(/<math\b.*?<\/math>/gs, '').replace(/<[^>]+>/g, ' ');
  const minutes = Math.max(1, Math.ceil((text.match(/\p{Script=Han}/gu) ?? []).length / 330 +
    (text.match(/[a-z0-9]+/gi) ?? []).length / 200));
  return shell(title, `<div class="reading-progress" aria-hidden="true"></div><main class="reading frame">
    <header class="byline${isCover(post) ? ' cover-story' : ''}">
      <div class="eyebrow">${isCover(post) ? `Vol. ${issue.number} <span></span> Cover story` : escape(post.topic || 'Essay')}</div>
      <h1 lang="${lang}">${displayTitle(post, escape)}</h1>
      <div class="intro">
        <p lang="${lang}">${escape(post.excerpt)}</p>
        <div class="meta"><span>By <a href="/">Hao Zeng</a></span>${postDates(post)}<span>${minutes} min read</span></div>
      </div>
      ${isCover(post) ? '<img fetchpriority="high" class="frontispiece" src="./assets/swallow.webp" width="1536" height="1024" alt="A paper swallow flies over blue mountain ridges, following a red path.">' : ''}
    </header>
    <div class="columns">
      <aside>
        <nav aria-label="Table of contents">
          <h2>In this article</h2>
          <button type="button" id="toggle-contents" aria-expanded="false" aria-controls="chapters" hidden>In this article<span aria-hidden="true">+</span></button>
          <div id="chapters">${headings.map((heading, i) => `<a href="#section-${pad(i + 1)}"><span>${pad(i + 1)}</span>${heading}</a>`).join('\n')}</div>
          <a href="#top" class="to-top">Back to top ${arrow}</a>
        </nav>
      </aside>
      <article class="prose" lang="${lang}">${body}</article>
    </div>
    <a class="to-top mobile" href="#top">Back to top ${arrow}</a>
  </main>`);
}

function journalMarkdown() {
  const md = new MarkdownIt({ typographer: true, linkify: true })
    .use(markdownKatex.default, { output: 'htmlAndMathml', throwOnError: true });
  const renderBlock = md.renderer.rules.math_block;
  md.renderer.rules.math_block = (tokens, index, options, env, self) => {
    // env 随单篇文章创建，公式编号不会跨文章累加。
    const n = (env.equation ?? 0) + 1;
    env.equation = n;
    return `<div class="equation" id="eq-${n}">
      ${renderBlock(tokens, index, options, env, self)}
      <a class="eq-number" href="#eq-${n}" aria-label="Link to equation ${n}">(${n})</a>
    </div>\n`;
  };
  return md;
}

async function loadMathAssets(pages) {
  // 从插件实际使用的 KaTeX 包取同版本的样式和字体，保留其相对路径。
  const fromPlugin = createRequire(import.meta.resolve('@vscode/markdown-it-katex'));
  const css = fromPlugin.resolve('katex/dist/katex.min.css');
  const fonts = join(dirname(css), 'fonts');
  pages.set('/blog/assets/katex/katex.min.css', await readFile(css));
  pages.set('/blog/assets/katex/LICENSE.txt', await readFile(join(dirname(css), '..', 'LICENSE')));
  await Promise.all((await readdir(fonts)).map(async name => {
    if (/\.(woff2?|ttf)$/.test(name)) {
      pages.set(`/blog/assets/katex/fonts/${name}`, await readFile(join(fonts, name)));
    }
  }));
}

// 预览和正式构建共用页面与资源。旧文章保留原来的直达页，不加入刊物目录。
export async function renderJournal(files, parse, escape, legacyPage) {
  const md = journalMarkdown();
  const posts = await Promise.all(files.map(file => parse(file, md)));
  posts.sort((a, b) => (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt));
  const pages = new Map();
  for (const post of posts) {
    if (post.id === 'list' || pages.has(post.permalink) || !/^[\w-]+$/.test(post.id)) {
      throw new Error(`博客路径无效或重复：${post.permalink}`);
    }
    let page = unlisted.has(post.id) ? legacyPage(post, post.bodyHtml) : articlePage(post, escape, md);
    if (page.includes('katex-error')) throw new Error(`${post.id} 的公式无法渲染`);
    if (!post.draft) {
      const hash = contentHash(post.source, page, await readFile(new URL('journal.js', assets), 'utf8'));
      const history = `<details data-history="${post.id}" data-hash="${hash}" style="margin-top:2em;border-top:1px solid var(--line);padding-top:1em;color:var(--muted);font:0.94rem/1.7 var(--ui,sans-serif)">
        <summary style="cursor:pointer">Publication history</summary>
        <div aria-live="polite">See README.txt in the downloaded archive for verification steps.</div>
      </details><script defer src="./assets/history.js"></script>`;
      page = page.replace('</article>', () => history + '</article>');
    }
    delete post.source;
    delete post.draft;
    pages.set(post.permalink, page);
  }
  pages.set('/blog/list.html', listPage(posts, escape));
  await loadMathAssets(pages);
  for (const name of ['flight.webp', 'swallow.webp', 'journal.css', 'journal.js', 'history.js', 'newsreader.woff2', 'newsreader-italic.woff2', 'source-sans-3.woff2', 'Newsreader-OFL.txt', 'Source-Sans-3-OFL.txt']) {
    pages.set(`/blog/assets/${name}`, await readFile(new URL(name, assets)));
  }
  return { posts, pages };
}

// 草稿仅保留在本机内存，并限制索引。
export async function previewJournal(pages) {
  const types = { webp: 'image/webp', css: 'text/css', js: 'text/javascript', txt: 'text/plain',
    woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf' };
  const server = await createServer({
    server: { host: '127.0.0.1', port: 5186 },
    plugins: [{
      name: 'local-blog-preview',
      configureServer(dev) {
        dev.middlewares.use((req, res, next) => {
          const url = req.url.split('?')[0];
          if (!pages.has(url)) return next();
          res.setHeader('Content-Type', types[url.split('.').pop()] || 'text/html; charset=utf-8');
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
          res.setHeader('Cache-Control', 'no-store');
          res.end(pages.get(url));
        });
      },
    }],
  });
  await server.listen();
  console.log(`博客本地预览 ${server.resolvedUrls.local[0]}blog/list.html`);
}
