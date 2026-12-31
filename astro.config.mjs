import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://napkiq.is-a.software',
  // Old addresses, in case someone saved or shared them, and the section names, which have no page of their own.
  redirects: {
    '/products/napkiq/early-access': '/early-access',
    '/contact': '/early-access',
    '/about': '/about/our-story',
    '/businesses': '/businesses/restaurants',
    '/guests': '/guests/discover',
  },
});
