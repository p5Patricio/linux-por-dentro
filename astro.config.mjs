import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  // Set SITE_URL and BASE_PATH at build time for the final domain and subpath.
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  integrations: [react()],
  devToolbar: { enabled: false },
  i18n: { locales: ['es', 'en'], defaultLocale: 'es' },
  vite: { build: { chunkSizeWarningLimit: 700 } },
});
