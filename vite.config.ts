import { defineConfig } from 'vite';
import tailwindcss from 'tailwindcss';

export default defineConfig({
  base: '/',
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
