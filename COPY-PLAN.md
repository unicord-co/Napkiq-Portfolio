# Napkiq website copy plan

Status on 30 December 2026: the first rewrite is done and is in commit `127669f`. Nothing under "Next" has been started.

## Goal

Rewrite every word on the site so that it tells one story, invites the reader to do something, and uses the words restaurant owners search for.

## The story

One Saturday night, told through table 4.

1. **You've worked this Saturday.** The owner recognises their own bad night.
2. **Follow table 4.** Meera books at 2 pm, sits down at 8 pm, and Farhan's party arrives for the same table at 9:30 pm.
3. **You're running the floor.** The reader solves the clash in the demo.
4. **For guests, then for restaurants.** What each side will be able to do.
5. **What does your Saturday night look like?** The reader tells us about their restaurant.

## Writing rules

- Speak to the owner as "you". Use short, everyday words.
- Ask a question where the reader can answer it by tapping, dragging or scrolling.
- Always say that Napkiq is still being built and is not on sale.
- Do not invent features, prices, customer quotes or numbers.
- Keep "coming later" features apart from the first version.

## Search terms

These were chosen by judgement. They have not been checked against search volume data.

| Where | Main terms |
| --- | --- |
| Home title | restaurant table booking, billing software |
| Home main heading and opening text | restaurant, restaurant operating platform |
| Guest section | table booking |
| Restaurant section | live floor map, double booking, bill |
| FAQ | cafés, cloud kitchens, QSRs, restaurant management software, Zomato and Swiggy |
| Early access title | early access, restaurant management software |

## Done

| Area | File | Change |
| --- | --- | --- |
| Home page | `src/pages/index.astro` | All headings, story steps, features and FAQ rewritten. Two FAQs added: table clashes, and Zomato and Swiggy. |
| Early access | `src/pages/products/napkiq/early-access.astro` | Introduction, questions, error messages and thank-you message rewritten. |
| Header and footer | `src/layouts/Site.astro`, `src/components/Footer.astro` | Links and closing line rewritten. |
| Demo | `src/lib/floor.ts`, `src/scripts/demo.ts` | Table descriptions, buttons and results rewritten. |
| Refund slider | `src/scripts/home.ts` | Labels rewritten. |

## Next, once approved

- [ ] Review the new copy and mark any line that doesn't sound like Napkiq.
- [ ] Confirm that every restaurant under "Now testing Napkiq" has agreed to be named.
- [ ] Confirm the final web address, then add canonical links, a sitemap and a link preview image.
- [ ] Check the search terms against real search data.
- [ ] Decide whether to add separate pages for cafés, cloud kitchens and QSRs.
