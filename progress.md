# Progress — crt.rw revision

## Goal
Minimal design with one continuous page flow, only useful pages, more bookings, better Kigali SEO, faster mobile, easier upkeep.

## Status (2026-12-08)
- [x] Research: how the site is built, page inventory, CMS dependencies, booking flow, SEO, speed, mobile screenshots.
- [x] Setup: CLAUDE.md, progress.md, planning/PLAN.md (this PR).
- [ ] **Waiting for Alain's approval of planning/PLAN.md.** Nothing redesigned or removed yet.
- [ ] Phase 1: quick fixes (SEO, sitemap, orphan/redirect cleanup, unused files).
- [ ] Phase 2: CSS/JS diet (speed).
- [ ] Phase 3: minimal continuous redesign, page by page, on a preview branch.

## Decisions
- 2026-12-08: Keep the hand-written static setup (no generator/framework): it works with the admin's runtime overlay, costs nothing to host, and a migration would break `page_edits`.
- 2026-12-08 (Alain): retire 5 pages, keep Monthly content plan as the main business offer, client-handle naming for work, same look tighter flow, WhatsApp first, Business → Events → Print → Weddings, logos up top, no results numbers, delete old look, simplify deploy file. Full table: planning/PLAN.md §0.
- 2026-12-08: Removed pages always get a redirect stub (noindex + canonical + meta refresh) and leave the sitemap.

## Open questions for Alain
See "Decisions I need" at the end of planning/PLAN.md.

## Next steps
1. Alain approves / edits the page table and phases.
2. Phase 1 on a new branch → PR → review screenshots → merge.
