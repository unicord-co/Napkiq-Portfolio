import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://napkiq.is-a.software',
  // The form's old address, in case someone saved or shared it.
  redirects: { '/products/napkiq/early-access': '/contact' },
});
