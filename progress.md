# Progress — crt.rw revision

## Goal
Minimal design with one continuous page flow, only useful pages, more bookings, better Kigali SEO, faster mobile, easier upkeep.

## Status (2026-12-09)
- [x] Research, setup, plan, Phase 1 (clean-up), Phase 2 (one template per post type, built at deploy + daily), Phase 2b (minify, photo copies): live.
- [x] Audit v5 technical (PRs #21, #22): CSS split per page type, 1200×630 share images, /work/ card loading, Privacy/Terms image: live.
- [x] **Final plan locked 2026-12-09** (`planning/FINAL-PLAN.md`), approved by Alain ("2, go ahead").
- [x] Final plan Phase 1 technical: PR #24 (branch `claude/final-tech`).
- [x] Final plan Phase 2 design + type system: PR #23 (branch `claude/audit-v5-design`, includes #24). Checked: 49 pages × 390/768/1440, no JS errors, 404s or sideways scroll; hero contrast ≥5.7:1; phone LCP ≤2.5 s on the 46 pages measured; home 543 KB.
- [x] **Live 2026-12-09** (PR #23, includes #24; deploy run 48286756635 green; crt.rw home and a case page checked on phone and desktop).
- [ ] 30-day design freeze until 2027-01-08 (reopen only for a bug, click-count numbers or new work).
- [ ] Alain/team: click-count baseline (last 14 days WhatsApp / Call / Book from /admin, button counts: only the team can read it); a Rwanda Mining Week photo with people; a ≥3000 px Payaza original if one exists; About page behind-the-scenes photos.
- [ ] Monthly content plan: Alain wants changes before switching it on. Admin 'Services' section: not decided.

## Decisions
- 2026-12-08: Keep the hand-written static setup (no generator/framework): it works with the admin's runtime overlay, costs nothing to host, and a migration would break `page_edits`.
- 2026-12-08 (Alain): retire 5 pages, keep Monthly content plan as the main business offer, client-handle naming for work, same look tighter flow, WhatsApp first, Business → Events → Print → Weddings, logos up top, no results numbers, delete old look, simplify deploy file. Full table: planning/PLAN.md §0.
- 2026-12-08 (Alain): offers, work and services are posts, not pages: one template per category, new admin items never get a hand-made page. Built at deploy + daily so every post has its own indexable URL.
- 2026-12-08: A real CSS split per template waits for Phase 3 (the redesign rewrites those styles anyway; doing it twice wastes time).
- 2026-12-09 (final plan): no cookie bar (tracking on, opt-out on /privacy/); gold only in the logo; 7-size type system enforced at deploy; footer with the closing call to action on every page; no floating bar.
- 2026-12-08: Removed pages always get a redirect stub (noindex + canonical + meta refresh) and leave the sitemap.

## Open questions for Alain
See "Decisions I need" at the end of planning/PLAN.md.

## Next steps
1. Alain: merge Phase 1; in /admin switch ON the Monthly content plan offer, and change hero buttons to WhatsApp (Hero → cta / cta_link) and put the business slide first.
2. Phase 2: CSS/JS diet (speed).
3. Phase 3: home + hubs tighter flow (corporate first).
