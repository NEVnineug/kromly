import { defineConfig } from 'astro/config';

// SITE_URL / BASE_PATH can be overridden at build time (e.g. GitHub Pages preview: BASE_PATH=/kromly/).
export default defineConfig({
  site: process.env.SITE_URL || 'https://kromly.com.ua',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  devToolbar: { enabled: false },
});
