import { defineConfig } from 'vite';
import tailwindcss from 'tailwindcss';

export default defineConfig({
  base: '/',
  // 和 GitHub Pages 一样，仅解析真实页面，未知路径返回 404。
  appType: 'mpa',
  // 保留 Tailwind 生成的原始颜色和透明度，避免压缩时改变半透明导航栏的底色。
  build: { cssMinify: false },
  css: { postcss: { plugins: [tailwindcss()] } },
  plugins: [{
    name: 'preview-homepage',
    apply: 'serve',
    configureServer(server) {
      // 开发服务器不会自动解析 public 下论文项目的目录首页。
      server.middlewares.use((req, _res, next) => {
        req.url = req.url?.replace(/^(\/pages\/[\w-]+\/)(?=\?|$)/, '$1index.html');
        next();
      });
    },
    async transformIndexHtml(html, { server }) {
      if (!server || !html.includes('<!--page-head-->')) return html;
      const { renderPage } = await server.ssrLoadModule('/src/entry-server.tsx');
      return renderPage(html);
    },
  }],
});
