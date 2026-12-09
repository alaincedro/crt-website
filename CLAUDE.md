# crt.rw — CRT Media Agency website

Static site for CRT Media Agency (Kigali): photography, video, branding, social media, websites, print, events, weddings.

## WORKING RULE (Alain, 2026-12-08)
- Do every step you can yourself. When a step is blocked (a permission check, the admin, an account, a choice only Alain can make), do everything up to it, start the action (open the PR, draft the text, prepare the file) and hand Alain the one remaining step with a direct link.
- Anything that must keep happening (photo sizes, minifying, building posts) goes into the deploy, never done by hand once.

## DEPLOY RULE (read first)
- `main` is LIVE. `.github/workflows/pages.yml` publishes `docs/` to GitHub Pages (crt.rw) on **every push to main**.
- Work on a branch and open a PR; never push to `main` directly. Alain gave permission (2026-12-08) to deploy and publish: after checking the work (mobile + desktop screenshots, no JS errors), merge your own PR, then check the deploy run and the live site.
- Only `docs/` is published. `planning/`, `CLAUDE.md`, `progress.md` are not.

## How the site works
- **Static HTML in `docs/`, plus one small build step for admin posts.** Fixed pages (home, hubs, book, about…) are hand-written `docs/<slug>/index.html`. **Posts are not hand-made pages**: each category has ONE template and its items come from /admin:
  - Work case studies → `tools/templates/work.html` (data: Supabase `case_studies`)
  - Offers → `tools/templates/offer.html` (data: `cms_offers`)
  - Services → `tools/templates/service.html` (data: `docs/data/services.json`, or `cms_services` once the admin has a Services section)
  - `tools/build_posts.py` fills them (read-only from Supabase), rebuilds the /work/ grid, sitemap and redirects. The deploy runs it on every push to main **and daily**, so a post published in /admin goes live at its own URL by the next run. Run it locally before committing template changes: `python3 tools/build_posts.py`. Never hand-edit a generated post page: change the template or the data.
  - To change a post's design, edit its template (and `site.js`, which draws the full work/offer page in the browser).
- **Styles:** `docs/site.min.css` (one file for all pages; 314 KB / 58 KB gzip after the 2026-12-08 clean-up: dead selectors removed, duplicate rules merged).
  - `<html class="look-new">` turns on the current look (the old look and its `?look=old` switch were removed 2026-12-08).
  - **Final design (locked 2026-12-09, `planning/FINAL-PLAN.md`; frozen 30 days after release: reopen only for a bug, click-count numbers or new work).** The last block of site.min.css ("Final plan") holds it: home hero `.hero-v3`, `.how3`, services list `.svl`, reviews carousel `.rv-car`, footer `.ft4`, case opening `section.cs3-hero.cv`, /work/ chips.
  - **Type system:** only 7 sizes: `var(--t-display|title1|title2|lead|body|small|label)` (fluid 390→1440 px). The deploy fails on any other font-size in site.min.css (`type_check` in build_posts.py). Min 15 px readable text; 12 px only for caps labels. Weights 400 / 600–650 / 700.
  - **Colour:** deep navy `#19213e` text, brand navy `#26335f`, magenta `#d4195a` for buttons and links only, grey `#5b6478`, light grey `#f5f5f7`. No gold in the interface (logo only), no coloured words in headlines.
  - **Footer** is the same on every page (`<footer class="footer ft ft4">`, closing line + 4 columns); no separate navy "Tell us what you’re making" box, no floating Chat/Call/Book bar.
- **Behaviour:** `docs/site.js` (~3,250 lines, every page): menu, booking/enquiry form → Supabase `leads` + WhatsApp, prices, offers, case studies, analytics (GA4 `G-J6F328BM6H`, Meta Pixel, Cloudflare), cookie banner, CMS layer.
- **CMS = runtime overlay, not a generator.** `/admin` (Supabase-backed) saves to table `site_content`. `site.js` fetches it in the browser and patches the static HTML:
  - `page_edits` — text/img/link swaps matched by **page path + exact original text/src/href**. If you change a page's wording, image path or URL, the matching admin edit silently stops applying.
  - `cms_seo` (titles/descriptions per path), `cms_offers` (offer cards, offer bar, `live` on/off), `cms_hero`, `cms_availability`, `prices`/`packages`, `case_studies`, `work_categories`, `client_list`, `testimonials`, `site_settings` (contact, announcement).
  - `docs/data/*.json` are the built-in fallbacks for the same data.
- **Deploy step** (workflow, on every merge + daily): copies `docs/`, runs `tools/build_posts.py --images .imgcache` (every admin photo gets 800/1400 px WebP copies under `/img/w/`, cached between runs; phones load the small copy, full-screen view the original), minifies `site.js` with terser (repo keeps the readable source; falls back to it if terser fails), and stamps `?v=` on site.min.css, site.js, crt-config.js, reviews.css/js, deck.js with the commit SHA (cache-busting). `docs/overlay/reviews.*` (reviews carousel) is linked from the home page; `docs/patch/deck.js` from every work page and `case/` — add the `<script src="../patch/deck.js?v=0000000" defer>` tag to any new work page.
- **Admin fixes in code:** `CRT_FIXES` at the top of `site.js` (between `/*FIXES*/` and `/*END*/`) corrects admin content (SEO titles, offers, hero, case-study titles via `{"col":"case_studies","match":{"key":slug}}`) without writing to Supabase. Each fix applies only while the admin still holds the old value (`when`), so a later admin edit wins. `tools/build_posts.py` applies the same list to built pages. To change admin content from code, add an entry there.
- **Deploy also does (2026-12-09, automatic for new content):**
  - `build_posts.py` (only when `--out` isn't `docs/`): internal links become clean folder URLs (`../book/`, never `book/index.html`); PNG favicons + `site.webmanifest` links added; straight apostrophes in visible text become curly, and the build fails if one is left. Source files keep `index.html` links so the site still opens from a folder; site.js cleans links it draws at runtime.
  - `build_posts.py`: offer and hero photos from /admin get 800/1400 px copies too; the static photo list on work pages waits (`data-dsrc`).
  - `css_split.js`: saves the admin offers into `/offers/`, and every hero that site.js lays out as a cover (`section.cv`) into its page, so they show before the script runs; the full stylesheet loads at low priority.
- **Gallery photos after the third** are deferred (`crtDefer` in site.js: `data-dsrc`/`data-dsrcset`, loaded after the page's load event when near the screen). Code that reads a tile's address must use `crtDsrc(img)`. Covers on phones use the 800 px copy (`CRT_COVER_SIZES`).
- **Renamed work URLs:** `CRT_MOVED` at the top of `site.js` maps the admin case-study key to the new URL slug (Ever Retreat, 6 Figure Club). The page keeps `data-case3`/`data-slug` = the admin key.
- **Redirects:** GitHub Pages has no server redirects. A removed URL keeps a tiny `index.html` stub: `<meta name="robots" content="noindex">` + `<link rel="canonical">` to the target + `<meta http-equiv="refresh" content="0; url=../target/index.html">` + a plain link. Examples: `contact/`, `shop/`, `deals/`, `guides/`, `*-prices-kigali/`.
- **Templates (noindex, keep):** `offer/?o=<id>` (any offer), `case/` (case study viewer), `review/` (review form), `404.html`.
- `docs/crt-config.js` holds the Supabase URL + **publishable** key (safe to be public). Never add the service_role key anywhere.
- Offer pages `offer-*` are edited by hand (the old `tools/build_offers.py` is retired). New offers use `/offer/?o=<id>` from the admin.
- The `alaincedro/crt` repo is an abandoned earlier deploy attempt (zip uploads, now empty). Not a source.

## Conventions
- **Work page naming:** `work-<client handle>[-<project>]` (handle = the client's short name, like a social username: `work-oryx-energies`, `work-6figureclub-ai-workshop`). Private clients: `work-<type>-<first names>` (`work-wedding-jones-nadia`). Never rename a live work URL without a redirect stub and a `site.js` alias to its admin case-study key.
- **Positioning:** corporate first. Order everywhere: Business → Events → Print → Weddings. Main button = WhatsApp, secondary = Book. No results numbers.
- Page URL = folder slug; internal links are relative (`../book/index.html`). Canonicals are absolute `https://crt.rw/<slug>/`.
- Every indexable page: unique `<title>`, meta description, canonical, OG tags, JSON-LD (`ProfessionalService` + `BreadcrumbList`; work pages `CreativeWork`).
- New or removed page → update `docs/sitemap.xml`, the menu/footer links, and leave a redirect stub for removed URLs.
- Images: WebP, sized variants (`-600`, `-800`), `alt` on every image, `loading="lazy"` below the fold. Big media lives on Supabase Storage.
- Brand: navy `#26335f` / deep navy `#19213e`, magenta (buttons and links). Gold stays in the logo only. Copy style: short, plain, no promise lines.

## Commands
- Build posts: `python3 tools/build_posts.py` (add `--offline` to use docs/data/case-studies.json only). Never run `--images` into `docs/`: the photo copies are made at deploy, not committed.
- Local preview: `cd docs && python3 -m http.server 8780` → http://localhost:8780/
- Screenshots: Playwright is preinstalled (`require('playwright')`). Check mobile (iPhone 13) and desktop (1440) for every visual change.
- Page inventory: `grep -o '<loc>[^<]*' docs/sitemap.xml`.

## Do not touch
- Supabase data, `docs/admin/` (the dashboard and its SQL), secrets, DNS/`CNAME`, `.github/workflows/` (without asking).
- Hero slides (text + button) come from /admin → Hero (`cms_hero`); change them there, not in the HTML.
- URLs that are indexed or linked externally: never delete a page folder, replace it with a redirect stub.
