# Napkiq

Private company project of Napkiq & UniCord. For authorised team members only.

## Run it

You need [Node.js](https://nodejs.org).

```
npm install
npm run dev       # work on the site, with live updates
npm run build     # build the finished site into dist/
npm run preview   # look at the finished build
```

Copy `.env.example` to `.env` first, or the early access form won't send anything.

## Where things are

```
public/images/        Photos and logos, served as they are
src/
  pages/              One file per page. The folder and file name become the web address
    index.astro         /  (shows home/_Home.astro)
    home/               The homepage
    product/            /product, /product/how-it-works, /product/features
    businesses/         /businesses/restaurants, /cafes, /bars-and-clubs
    guests/             /guests/discover, /reserve, /pre-order
    about/              /about/our-story, /vision-and-mission, /team
    early-access/       /early-access  (the request form)
  layouts/
    Site.astro          The shell around every page: head, header and footer
    Page.astro          The layout for inner pages, built on Site.astro
  components/         Pieces used on more than one page: header, footer, social icons, button
  data/
    links.ts            Every navbar, footer and social link
    faqs.ts             Homepage questions and answers
  scripts/            Browser code: opening animation, FAQ and navbar menus
  styles/             site.css loads the rest, one file per part of the site
  unused/             Old floor demo, not on any page
astro.config.mjs      Site address, and redirects from old addresses
```

## Common jobs

- **Add a page:** copy a file in the right `src/pages` folder, change its text, then add its address to `src/data/links.ts`. The navbar, footer and "Keep exploring" links update themselves.
- **Rename a page:** rename the file, update `src/data/links.ts`, and add the old address to `redirects` in `astro.config.mjs`.
- **Add social or legal links:** fill in the empty addresses in `src/data/links.ts`.
- **Change the FAQ:** edit `src/data/faqs.ts`. The first four always show.
- **Change restaurant names:** edit `testers` in `src/pages/home/_Home.astro`. Only list places that have agreed to be named.

© 2026 Napkiq & UniCord. All rights reserved. See [LICENSE](LICENSE).
