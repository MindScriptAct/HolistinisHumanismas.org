// astro.config.mjs
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://holistinishumanizmas.org',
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
