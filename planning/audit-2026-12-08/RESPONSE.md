# Audit 2026-12-08: what was done

Source: audit + handoff from the "Website comparison feedback prompt" session (benchmarked against 250brands and 63.rw).
Verdict: technically clean, strategically weak for corporate buyers (no process, no results, little proof on Business).

| Item | Decision | Result |
|---|---|---|
| C11 JSON-LD on 9 pages | Done | WebPage + BreadcrumbList (+ Service on business, events, print, weddings); all parse |
| C12 titles ≤60 | Partly | Static home/weddings shortened; the live titles of /, /offers/, /print/, /weddings/ come from admin → Pages (SEO): Alain pastes the new ones |
| C13 print labels | Done | axe 0 |
| C14 deck SVG names | Done | slides named from their heading; axe 0 |
| C15 rmb.png 100 KB | Done | 9 KB, same file name (admin list keeps working) |
| C16 oversized images | Done | Book cover srcset; CMS covers use -800 copies; deploy adds phone/laptop copies to every admin photo on any page |
| C17 old work URLs | Done | Review links mapped through CRT_MOVED; work pages already clean |
| C9 cookie bar | Done | one line, 47 px = 7% of an iPhone 13 screen (was 11%) |
| C10 hero overlap | Not reproduced | every slide at 1280/1440/1920 leaves 40-200 px clear; no change |
| C3 wedding offer | Alain chose "Book in December", ends 2026-12-31 | admin text handed over (the offer page is built from admin) |
| C6/C7 Business proof + images | Done | logos, 3 business cases (RMW, ORYX, Old Mutual), 2 reviews; King's Memo / Car Biz / crt.rw phone images (also on home) |
| C8 headline | Alain: keep | unchanged |
| C5 3 steps | Done, without promises (Alain) | Talk / Plan / Make & deliver on home and Business |
| C4 outcome line | Done as optional, facts only (Alain) | field `outcome`; fill docs/data/outcomes.json (admin field later) |
| C19 About facts | Alain: drop the founding year | foundingDate removed; no numbers |
| C1/C2 hero, C18 Car Biz reels | Alain / not checked here | admin hero text handed over; reels left for a separate check |
