# crt.rw — plan (for approval)

**Verdict:** The site is in good shape structurally (clean titles, canonicals, schema, alt text on all 628 images, redirects already used for old URLs). The biggest wins are **speed** (one 355 KB stylesheet, 84–90% unused on every page), **a shorter, continuous home/service flow with one booking path**, and **cleaning 6 dead or thin URLs out of the index**. No rebuild needed: keep the static HTML + admin overlay.

Nothing below is done yet. Approve, edit or reject each phase.

## 0. Alain's decisions (2026-12-08) — these override anything below

| Topic | Decision | What it means for the build |
|---|---|---|
| Retire pages | Yes: Launch bundle, Brand starter kit, Website launch, Digital Axis, Thesis portraits → redirect stubs. | **Monthly content plan stays** (see Retainer). |
| Ever Retreat | Rename to `/work-ever-retreat/` | Old URL → redirect stub. A small alias in `site.js` maps the new URL to the admin's existing case-study key, so **nothing needs changing in /admin**. |
| Work naming | Client-handle rule: `work-<client handle>[-<project>]`; people's events: `work-<type>-<first names>` | Rename only the clearly wrong slugs: `work-mutoni-s-thesis-presentation` → `work-ever-retreat`, `work-client-acquisition-ai-workshop` → `work-6figureclub-ai-workshop` (both redirect, both aliased). Rule written into CLAUDE.md for all new work. An "@handle" label on cards that lists all of a client's projects only pays off once clients have 2+ projects (none do today), so it's parked. |
| Redesign | Same look, tighter flow | Keep the current colours, fonts and components. Shorten pages and apply one rhythm: hero → logos → services → work → one review → close. |
| Booking | **WhatsApp first**, Book second | Main button everywhere = "WhatsApp" (magenta), secondary = "Book" (outline). The WhatsApp click is tracked (already). The form stays the place for detailed requests and saved leads. |
| Priority | Business → Events → Print → Weddings | Menu, home sections and footer in that order. Home hero speaks to companies. |
| Weddings | Last in menu, own section | Stay on crt.rw (they rank and book), one small home mention, no wedding imagery in the home hero. |
| Proof | Client logos right under the hero + a **retainer offer** as the main business offer | Remove the "100+ projects / 10+ years" numbers (Business and About). No sector grouping of case studies. Monthly content plan becomes the headline business offer — **you need to switch it on in /admin → Offers** (and check its price/content); I won't touch Supabase. |
| Cleanup | Delete old look (`site.classic.css`, `site.studio.css`, `?look=old` switch); simplify the deploy file (move `overlay/` + `patch/` into `docs/`) | Approved. |
| Search Console | Recommended: share it (not a blocker) | Export *Performance → Pages, last 3 months* as CSV. Until then every indexed URL is treated as ranking: redirects everywhere, no title changes on pages with traffic you can't see. |
| `build_offers.py` | Recommended: retire it | After this plan only 2 baked offer pages remain (wedding early booking, monthly content). They're edited by hand like every other page, and new offers use `/offer/?o=<id>` from the admin. One less tool to keep in sync. If you still have the script, adding it to the repo is harmless but not needed. |

---

## 1. What I found

| Area | Finding |
|---|---|
| How pages are made | Hand-written static HTML in `docs/<slug>/index.html`, no build step. The admin (Supabase) does **not** generate pages: `site.js` fetches `site_content` in the browser and patches text, images, links, SEO, offers, prices, case studies on top of the HTML. |
| Main risk | Admin `page_edits` match by **page path + exact old text/image/link**. Renaming a URL or rewriting copy silently drops those edits. Today only 3 live edits exist (home images), so the risk is small now — but every redesign must re-check them. |
| `alaincedro/crt` | An abandoned earlier deploy attempt (two zip uploads, later deleted). Empty. Not a source; can be archived. |
| patch/ & overlay/ | Injected by the deploy workflow: reviews carousel CSS/JS on home; `deck.js` on all work pages. Left over from the "upload docs.zip" era. |
| Look toggle | `?look=old` swaps to `site.classic.css` (old design). `site.studio.css` is an unused copy of `site.min.css`. |
| Offer pages | Built by `tools/build_offers.py`, which isn't in the repo. 4 of 5 offers are switched **off** in the admin but their pages are still in the sitemap. |
| Pages | 69 folders: 31 work pages, 11 core pages, 4 service pages, 6 offer pages, 4 templates, 13 redirect stubs/other. 53 URLs in sitemap. |
| Booking flow | Header: WhatsApp. Every page ends with Book + WhatsApp. `/book/` form → saves lead in Supabase → opens WhatsApp prefilled. Also `/call/` (20-min call booking) and `/offers/` "Book them together". Works, but there are **4 entry points with different wording** (Book your date, Book, Book them together, Book your project, Get a custom quote, Book a call). |
| SEO | Good: unique titles with "Kigali", descriptions, canonicals, OG, `ProfessionalService` + `BreadcrumbList` + `CreativeWork` schema. Gaps: no `geo`/`openingHours`/`priceRange`/`aggregateRating` in schema, no FAQ content, service pages are thin (~1 screen of text), offer pages that say "offer ended" are indexed, a deleted case study (Digital Axis) is still indexed, one slug/content mismatch (`work-mutoni-s-thesis-presentation` = Ever Retreat). |
| Speed (datacenter test, real Kigali 4G will be 3–5× slower) | Home ~1.7 MB, 42 requests, LCP ~1.0 s. `site.min.css` 355 KB (66 KB gzip) render-blocking, **84–90% unused** per page. `site.js` 83 KB gzip on every page. GA4 + Meta Pixel + Cloudflare analytics. Case study pages up to 3–4 MB. |
| Mobile | No horizontal overflow on any key page. Issues: cookie banner covers mid-screen content; home service rows and offers "Ways to book" are sideways-scroll rows cut off at the edge; home is long (5,100 px) with two overlapping work sections ("Selected projects" + "Recent work"); reviews take ~1,000 px. |
| Couldn't verify | Which URLs actually rank or have backlinks (needs Google Search Console access). I assumed every indexed URL might, so every removal gets a redirect. |

Screenshots (live site, iPhone 13): [home](screenshots/mobile-home.jpg) · [work](screenshots/mobile-work.jpg) · [business](screenshots/mobile-business.jpg) · [events](screenshots/mobile-events.jpg) · [weddings](screenshots/mobile-weddings.jpg) · [offers](screenshots/mobile-offers.jpg) · [book](screenshots/mobile-book.jpg) · [print](screenshots/mobile-print.jpg)

---

## 2. Pages: keep / merge / remove

Goal: **one hub per audience** (Business, Events, Weddings, Print) → proof (Work) → one booking page.

| Page | Purpose | Decision | Where content goes / how URL is kept |
|---|---|---|---|
| `/` | Home | **Keep, shorten** | Merge "Selected projects" + "Recent work" into one work strip; 2 reviews instead of 4. |
| `/business/` | Business hub | **Keep** (main business landing) | Gains short summaries + top 3 FAQs from the 4 service pages. |
| `/commercial-photography-video/`, `/branding-graphic-design/`, `/social-media-content/`, `/web-digital/` | Service pages | **Keep** (they target "branding Kigali", "website design Kigali" etc. — the best SEO pages) | Make them fuller (process, price-from, 3 FAQs, 3 work examples) rather than merging. |
| `/events/`, `/weddings/`, `/print/` | Audience hubs | **Keep** | — |
| `/work/` + 30 `work-*` | Proof + long-tail SEO | **Keep** | Fix the 3 below. |
| `/work-digital-axis/` | Case study **deleted in admin**, still in sitemap, orphaned | **Remove** | Redirect stub → `/work/`, drop from sitemap. |
| `/work-thesis-defense-portraits/` | noindex, orphan | **Remove** | Redirect stub → `/work-alice-s-graduation/` (same service). |
| `/work-mutoni-s-thesis-presentation/` | Ever Retreat case, wrong slug | **Rename** (optional) | New `/work-ever-retreat/`; old URL becomes a redirect stub; admin case-study key needs the same rename (you'd do that in /admin — I won't touch Supabase). |
| `/offers/` | All offers + prices | **Keep** | — |
| `/offer-wedding-early-booking/` | Live offer | **Keep while live** | — |
| `/offer-launch-bundle/`, `/offer-brand-starter-kit/`, `/offer-website-launch/` | Offers switched off in admin | **Remove from index** | Redirect stubs → `/offers/` (same as the 2 already retired). If you switch one back on, `/offer/?o=<id>` shows it without a new page. |
| `/offer-monthly-content/` | Retainer | **Keep — main business offer** | Linked from home + Business. Switch it on in /admin. |
| `/book/` | Booking form | **Keep — the one booking page** | Gains a "Prefer a quick call first?" option. |
| `/call/` | Book a 20-min call | **Keep page, de-emphasise** (it's a working calendar tool, 2 links) | Linked from Book + footer only. Out of the main CTAs. |
| `/about/` | Team, story | **Keep** | — |
| `/privacy/`, `/terms/` | Legal | **Keep** | — |
| `/offer/`, `/case/`, `/review/`, `404` | Templates/utility (noindex) | **Keep** | — |
| 8 existing redirect stubs (`contact`, `shop`, `deals`, `guides`, `build`, 3× `*-prices-kigali`, 2 offers) | Old URLs | **Keep as-is** | Already correct (noindex + canonical + refresh). |

Net: indexable pages 53 → 47, nothing loses its URL.

---

## 3. Minimal, continuous design direction

One rhythm on every page, so pages feel like one flow instead of stacked blocks:

1. **Hero** — one line headline, one sub-line, one button (Book), real photo. No carousel dots.
2. **Proof strip** — client logos, one row, greyscale.
3. **What we do** — a vertical list on mobile (no sideways scroll rows that cut off), 2–3 columns on desktop.
4. **Work** — one grid, 6 items, "All work ›".
5. **One review** (rotating) instead of four stacked.
6. **Close** — the existing navy "Tell us what you're making" block (Book + WhatsApp).
7. **Footer.**

Specs: one container width (1200 px desktop, 16 px mobile gutter); section spacing 96 px desktop / 64 px mobile; same background throughout (white), navy only for the closing block and footer, magenta only for the main button; type scale H1 40/56 px, H2 28/40 px, body 17 px; cards with one radius (16 px). Cookie banner: a slim bottom bar, not mid-screen.

Built page by page on a branch, with mobile + desktop screenshots before/after for each.

---

## 4. Ranked fixes

| # | Fix | Goal | Effort | Impact |
|---|---|---|---|---|
| 1 | Remove/redirect the 6 dead/thin URLs above; update sitemap (fresh `lastmod`) | SEO, upkeep | S | Med |
| 2 | Split CSS: shared core (~40–60 KB) + per-section extras; drop `site.studio.css`; retire the old-look toggle + `site.classic.css` once you're happy with the new look | Speed | M | **High** |
| 3 | Load `site.js` features per page (booking code only on `/book/`, case-study code only on work pages); keep the admin overlay on all pages | Speed | M | High |
| 4 | Home: merge the two work sections, 1 review, vertical service list on mobile, cookie bar at bottom | Bookings, design | S | High |
| 5 | One CTA wording everywhere: **"WhatsApp"** (primary) + **"Book"** (secondary); same on offers | Bookings | S | Med |
| 6 | Schema: add `geo`, `openingHoursSpecification`, `priceRange`, `aggregateRating` from real reviews, `hasOfferCatalog`; `FAQPage` on service pages | SEO | S | Med |
| 7 | Service pages: 3 FAQs + 3 work examples + "from" price each (content from offers/prices) | SEO, bookings | M | Med |
| 8 | Work pages: serve smaller gallery images (≤1200 px wide, `srcset`), preload hero image | Speed | M | Med |
| 9 | Rename Ever Retreat URL (optional) | SEO | S | Low |
| 10 | Move `overlay/` + `patch/` into `docs/` and simplify the workflow (needs your OK: touches the deploy file) | Upkeep | S | Low |

Suggested order: Phase 1 = #1, #5, #6 · Phase 2 = #2, #3, #8 · Phase 3 = #4 + design direction, page by page · then #7, #9, #10.

---

## 5. Decisions I need

1. **Approve the page table** (especially: retire the 4 switched-off offer pages? remove Digital Axis + thesis portraits?).
2. **Old-look toggle**: OK to delete `site.classic.css` and the `?look=old` switch once Phase 3 is approved? (Saves upkeep, no visitor impact.)
3. **Ever Retreat rename**: do it (you then rename the case study key in /admin), or leave the URL?
4. **CTA wording**: "Book" + "WhatsApp" everywhere — OK?
5. **Workflow file** (#10): allowed to touch `.github/workflows/pages.yml`, or leave it?
6. **Search Console**: can you share which pages get impressions/clicks (export of Pages report)? It decides how careful to be with copy changes on ranking pages.
7. Could you add `tools/build_offers.py` to the repo (or confirm it's retired)?
