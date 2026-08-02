import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://mamalimo.walterbyte.com',
  outDir: './dist',
  compressHTML: true,
  build: {
    inlineStylesheets: 'always',
    assets: '_assets'
  },
  devToolbar: {
    enabled: false
  }
});
