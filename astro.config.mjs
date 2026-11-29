// @ts-check
import { defineConfig } from 'astro/config';

// The public address. SITE_URL can override it for previews.
const site = process.env.SITE_URL || 'https://samuel.sastech.com.ng';

export default defineConfig({
  site,
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
