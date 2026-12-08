# Progress — crt.rw revision

## Goal
Minimal design with one continuous page flow, only useful pages, more bookings, better Kigali SEO, faster mobile, easier upkeep.

## Status (2026-12-08)
- [x] Research: how the site is built, page inventory, CMS dependencies, booking flow, SEO, speed, mobile screenshots.
- [x] Setup: CLAUDE.md, progress.md, planning/PLAN.md (this PR).
- [x] Plan approved (2026-12-08).
- [x] Phase 1 (PR, branch `claude/phase1-cleanup`): 5 pages retired with redirects, 2 work URLs renamed, sitemap, WhatsApp-first buttons, stats removed, schema, old look deleted, deploy file simplified. **Waiting for merge.**
- [x] Phase 2 (PR, branch `claude/phase2-templates-speed`): one template per post category (work, offers, services) built from /admin at deploy + daily; CSS 66 → 58 KB gzip with identical rendering. **Waiting for merge.**
- [ ] Phase 2 leftovers: minify site.js at deploy (84 → 54 KB gzip, tested; needs Alain's OK to change the deploy file); work-page gallery images (2000 px originals); admin 'Services' section (needs admin work, approval).
- [ ] Phase 3: minimal continuous redesign, page by page, on a preview branch.

## Decisions
- 2026-12-08: Keep the hand-written static setup (no generator/framework): it works with the admin's runtime overlay, costs nothing to host, and a migration would break `page_edits`.
- 2026-12-08 (Alain): retire 5 pages, keep Monthly content plan as the main business offer, client-handle naming for work, same look tighter flow, WhatsApp first, Business → Events → Print → Weddings, logos up top, no results numbers, delete old look, simplify deploy file. Full table: planning/PLAN.md §0.
- 2026-12-08 (Alain): offers, work and services are posts, not pages: one template per category, new admin items never get a hand-made page. Built at deploy + daily so every post has its own indexable URL.
- 2026-12-08: A real CSS split per template waits for Phase 3 (the redesign rewrites those styles anyway; doing it twice wastes time).
- 2026-12-08: Removed pages always get a redirect stub (noindex + canonical + meta refresh) and leave the sitemap.

## Open questions for Alain
See "Decisions I need" at the end of planning/PLAN.md.

## Next steps
1. Alain: merge Phase 1; in /admin switch ON the Monthly content plan offer, and change hero buttons to WhatsApp (Hero → cta / cta_link) and put the business slide first.
2. Phase 2: CSS/JS diet (speed).
3. Phase 3: home + hubs tighter flow (corporate first).
