import { access, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from 'vite';

// 使用 Vite 的模块加载器读取同一份 TSX、JSON 和图谱模板，不启动监听端口。
const vite = await createServer({
  configFile: false,
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { renderPage, sitemapPaths, absolute, projects } = await vite.ssrLoadModule('/src/entry-server.tsx');
  const template = await readFile('dist/index.html', 'utf8');
  const html = renderPage(template);
  if (!html.includes('<main>') || !html.includes('<link rel="canonical"') || !html.includes('<h1')) {
    throw new Error('首页预渲染失败');
  }
  await writeFile('dist/index.html', html);

  for (const { path, paper, graph } of projects) {
    const file = join('dist', path, 'index.html');
    const page = await readFile(file, 'utf8');
    const code = paper.subjectOf?.codeRepository;
    if (!page.includes('</head>') || !page.includes(`rel="canonical" href="${paper.url}"`) ||
        (code && !page.includes(`href="${code}"`))) {
      throw new Error(`论文项目页与结构化数据不匹配：${path}`);
    }
    const json = JSON.stringify(graph).replaceAll('<', '\\u003c');
    await writeFile(file, page.replace('</head>', () => `  <script type="application/ld+json">${json}</script>\n</head>`));
  }

  const entries = [];
  for (const path of new Set(sitemapPaths)) {
    await access(join('dist', decodeURIComponent(path), path.endsWith('/') ? 'index.html' : ''));
    entries.push(`  <url><loc>${absolute(path).replaceAll('&', '&amp;')}</loc></url>`);
  }
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`);
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${absolute('/sitemap.xml')}\n`);
  console.log(`已预渲染首页，站点地图收录 ${entries.length} 个地址。`);
} finally {
  await vite.close();
}
