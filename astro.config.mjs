import { defineConfig } from 'astro/config';

// URL dan BASE diisi saat membuat versi online, misalnya BASE=/TopUpShop untuk GitHub Pages.
export default defineConfig({
  site: process.env.URL || 'http://localhost:4321',
  base: process.env.BASE || '/',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
