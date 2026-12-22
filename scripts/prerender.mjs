import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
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
  const { renderPage, pagePaths, sitemapPaths, absolute } = await vite.ssrLoadModule('/src/entry-server.tsx');
  const template = await readFile('dist/index.html', 'utf8');
  for (const path of pagePaths) {
    const html = renderPage(template, path);
    if (!html.includes('<main>') || !html.includes('<link rel="canonical"') || !html.includes('<h1')) {
      throw new Error(`静态页面生成失败 ${path}`);
    }
    const dir = join('dist', path);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, 'index.html'), html);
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
  console.log(`已预渲染 ${pagePaths.length} 个页面，站点地图收录 ${entries.length} 个地址。`);
} finally {
  await vite.close();
}
