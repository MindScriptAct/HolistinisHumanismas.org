// astro.config.mjs
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://holistinishumanismas.org',
  i18n: {
    defaultLocale: 'lt',
    locales: ['lt', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  build: {
    assets: 'assets',
  },
});
