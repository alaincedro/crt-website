# crt.rw — CRT Media Agency website

Static site for CRT Media Agency (Kigali): photography, video, branding, social media, websites, print, events, weddings.

## DEPLOY RULE (read first)
- `main` is LIVE. `.github/workflows/pages.yml` publishes `docs/` to GitHub Pages (crt.rw) on **every push to main**.
- Work only on a branch, open a PR, and let Alain merge. Never push or merge to `main`.
- Only `docs/`, `overlay/` and `patch/` are published. `planning/`, `CLAUDE.md`, `progress.md` are not.

## How the site works
- **Hand-written static HTML, no build step.** Each page is `docs/<slug>/index.html` (minified, one line). Edits are made directly in the HTML, usually across many files at once with a script.
- **Styles:** `docs/site.min.css` (current "new look", ~355 KB, one file for all pages).
  - `site.studio.css` is a byte-identical copy that nothing references (safe to delete).
  - `site.classic.css` = the old look. An inline `<head>` script swaps to it when `?look=old` was used (stored in `localStorage.crtLook`). `<html class="look-new">` turns on the new look.
- **Behaviour:** `docs/site.js` (~3,250 lines, every page): menu, booking/enquiry form → Supabase `leads` + WhatsApp, prices, offers, case studies, analytics (GA4 `G-J6F328BM6H`, Meta Pixel, Cloudflare), cookie banner, CMS layer.
- **CMS = runtime overlay, not a generator.** `/admin` (Supabase-backed) saves to table `site_content`. `site.js` fetches it in the browser and patches the static HTML:
  - `page_edits` — text/img/link swaps matched by **page path + exact original text/src/href**. If you change a page's wording, image path or URL, the matching admin edit silently stops applying.
  - `cms_seo` (titles/descriptions per path), `cms_offers` (offer cards, offer bar, `live` on/off), `cms_hero`, `cms_availability`, `prices`/`packages`, `case_studies`, `work_categories`, `client_list`, `testimonials`, `site_settings` (contact, announcement).
  - `docs/data/*.json` are the built-in fallbacks for the same data.
- **Deploy-time injections** (in the workflow): `overlay/*.css|js` are linked into the home page only (reviews carousel); `patch/deck.js` is added to every `work-*` page and `case/`; `?v=` on site.min.css/site.js/crt-config.js is stamped with the commit SHA (cache-busting).
- **Redirects:** GitHub Pages has no server redirects. A removed URL keeps a tiny `index.html` stub: `<meta name="robots" content="noindex">` + `<link rel="canonical">` to the target + `<meta http-equiv="refresh" content="0; url=../target/index.html">` + a plain link. Examples: `contact/`, `shop/`, `deals/`, `guides/`, `*-prices-kigali/`.
- **Templates (noindex, keep):** `offer/?o=<id>` (any offer), `case/` (case study viewer), `review/` (review form), `404.html`.
- `docs/crt-config.js` holds the Supabase URL + **publishable** key (safe to be public). Never add the service_role key anywhere.
- Offer pages `offer-*` were baked by `tools/build_offers.py`, which is **not in this repo** (lives with Alain).
- The `alaincedro/crt` repo is an abandoned earlier deploy attempt (zip uploads, now empty). Not a source.

## Conventions
- **Work page naming:** `work-<client handle>[-<project>]` (handle = the client's short name, like a social username: `work-oryx-energies`, `work-6figureclub-ai-workshop`). Private clients: `work-<type>-<first names>` (`work-wedding-jones-nadia`). Never rename a live work URL without a redirect stub and a `site.js` alias to its admin case-study key.
- **Positioning:** corporate first. Order everywhere: Business → Events → Print → Weddings. Main button = WhatsApp, secondary = Book. No results numbers.
- Page URL = folder slug; internal links are relative (`../book/index.html`). Canonicals are absolute `https://crt.rw/<slug>/`.
- Every indexable page: unique `<title>`, meta description, canonical, OG tags, JSON-LD (`ProfessionalService` + `BreadcrumbList`; work pages `CreativeWork`).
- New or removed page → update `docs/sitemap.xml`, the menu/footer links, and leave a redirect stub for removed URLs.
- Images: WebP, sized variants (`-600`, `-800`), `alt` on every image, `loading="lazy"` below the fold. Big media lives on Supabase Storage.
- Brand: navy `#26335f`, magenta, gold (from the logo). Copy style: short, plain, no promise lines.

## Commands
- Local preview: `cd docs && python3 -m http.server 8780` → http://localhost:8780/
- Screenshots: Playwright is preinstalled (`require('playwright')`). Check mobile (iPhone 13) and desktop (1440) for every visual change.
- Page inventory: `grep -o '<loc>[^<]*' docs/sitemap.xml`.

## Do not touch
- Supabase data, `docs/admin/` (the dashboard and its SQL), secrets, DNS/`CNAME`, `.github/workflows/` (without asking).
- URLs that are indexed or linked externally: never delete a page folder, replace it with a redirect stub.
