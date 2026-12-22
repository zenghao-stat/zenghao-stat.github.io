import { defineConfig } from 'vite';
import tailwindcss from 'tailwindcss';

export default defineConfig({
  base: '/',
  // 保留 Tailwind 生成的原始颜色和透明度，避免压缩时改变半透明导航栏的底色。
  build: { cssMinify: false },
  css: { postcss: { plugins: [tailwindcss()] } },
  plugins: [{
    name: 'preview-static-pages',
    apply: 'serve',
    async transformIndexHtml(html, { server, originalUrl }) {
      if (!server) return html;
      const { renderPage, pagePaths } = await server.ssrLoadModule('/src/entry-server.tsx');
      const path = (originalUrl ?? '/').split('?')[0].replace(/index\.html$/, '').replace(/\/?$/, '/');
      return renderPage(html, pagePaths.includes(path) ? path : '/');
    },
  }],
});
