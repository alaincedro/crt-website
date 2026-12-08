# crt.rw re-audit v2 (2026-12-08, after PR #8)

Source: the "Website comparison feedback prompt" session. Verdict: technically good (0 serious axe issues, JSON-LD everywhere, no console errors or broken links); design is now the bottleneck: the photography is shown small and mixed with ad graphics, and the home hero is a photo of a banner wall. /work/ is the best-designed page.

Alain's decisions (2026-12-08): agreed items; technical fixes publish at once, design changes are shown to him (before/after, phone + desktop) before publishing. Hero: one business slide, full width, still editable in Admin → Hero.

| Item | Status |
|---|---|
| T1 "More work" cards use 800/1400 copies | done (copies named after the Supabase path; site.js finds them: crtSized) |
| T2 video stills use an 800 px copy | done |
| T3 social page title ≤60 | done (page + admin fix) |
| C16 leftovers (print cover, branding/social covers, zora card) | done; covers get srcset + sizes 50vw |
| D10 Business social card | real Car Biz photo (Kia), no cropped ad text |
| Growth Africa logos 20 KB at 900 px | 480 px, 5–6 KB |
| D1 hero, D2 type scale, D3 gold, D4/D5 home grids, D6 logos, D7 testimonials, D8 bars, D11 CTA drafts, D12 spacing | design branch, to Alain for OK |
| D9 About photos | needs photos from Alain |
