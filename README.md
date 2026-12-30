# Napkiq website

The marketing site for Napkiq, a restaurant platform for table booking, live floor and billing in India. Napkiq is still in development, so the site collects early access requests and doesn't sell anything.

![The homepage hero: a table for two with a glowing red lamp on a rooftop at night](public/images/homebg.webp)

## Run it locally

You need [Node.js](https://nodejs.org) 22.23.4 or newer.

```sh
npm install
cp .env.example .env
npm run dev
```

Then open http://localhost:4321.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site and reloads as you edit |
| `npm run build` | Builds the finished site into `dist/` |
| `npm run preview` | Serves the built site to check before publishing |

## Early access form

The form sends each request to the address in `PUBLIC_EARLY_ACCESS_URL`. It is read when the site is built, so rebuild after changing it.

- **The example address is a real server.** Submitting the form with it sends a real request.
- **The address is visible to visitors.** Never put a secret key in it.
- **The server must allow requests from the site's domain** (CORS) and reply with a 2xx status.

[.env.example](.env.example) lists the fields that are sent.

## Pages

| Page | File |
| --- | --- |
| `/` | [src/pages/index.astro](src/pages/index.astro) |
| `/products/napkiq/early-access` | [src/pages/products/napkiq/early-access.astro](src/pages/products/napkiq/early-access.astro) |

## Where things are

| Path | What's there |
| --- | --- |
| `src/layouts/Site.astro` | Page head, navbar and footer shared by every page |
| `src/components/` | Footer, button and the drawn tables |
| `src/lib/floor.ts` | The example restaurant: tables, guests and outlets |
| `src/scripts/home.ts` | Opening animation, Saturday night slider and scroll effects |
| `src/scripts/demo.ts` | The floor map visitors can try |
| `src/scripts/outlets.ts` | Switching between outlets, and the owner and franchise views |
| `src/scripts/plan.ts` | Shared helpers that animate a table |
| `src/styles/site.css` | All styles |
| `public/images/` | Logos and the hero photo |

## Before you change something

- **Describe the product honestly.** Don't add features, prices or quotes that aren't real.
- **Name a restaurant only if it has agreed.** The list is `testers` in `src/pages/index.astro`.
- **Respect reduced motion.** Animations are skipped for visitors who turn them off on their device.
- **If you replace the hero photo,** check the opening animation in `home.ts`. It starts from a small window placed around the lamp.
- **The glass label bends the photo only in Chromium browsers,** such as Chrome and Edge. Others get a light blur.

## Publishing

The site is static. Run `npm run build` with `PUBLIC_EARLY_ACCESS_URL` set, then upload `dist/` to any static host.

## Licence

© 2026 Napkiq & UniCord. All rights reserved. See [LICENSE](LICENSE).
