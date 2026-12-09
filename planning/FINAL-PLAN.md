# crt.rw final plan (locked 2026-12-09, approved by Alain: "2, go ahead, don't break anything")
Source: audit session message 2026-12-09. Build exactly this. Don't improvise design choices; ask Alain if impossible.
Freeze rule: after release, design frozen 30 days (reopen only for bug / click-count numbers / new work).

## Process
- PR #23 (branch claude/audit-v5-design) = DESIGN PR, reworked. Keep: alignment, 4 projects, curly apostrophes, full stops, orphan control, cookie change (no bar, opt-out on /privacy/). Replace hero (11-14), remove gold (16), drop services photo cards + Websites mockup (20 replaces them; restore crt-rw/card*.webp from main).
- TECH PR = separate branch from main (Phase 1 leftovers). Both merge together after ONE review.
- CMS must not undo it: cms_hero / page_edits overlay in site.js must render the new hero (one photo, bottom gradient, no navy filter, no gold, no extra text). Constrain in site.js, never docs/admin/.
- Baseline: note last 14 days WhatsApp/Call/Book click counts (button-count dashboard) before changing.
- Tests before review: 0 console errors, 0 horizontal scroll, every page LCP <=2.5 s (mobile, median of 3), hero contrast >=4.5:1 measured over photo, no face cut at 390/768/1440.
- ONE set of before/after screenshots at 390, 768, 1440.
- Team-only items (don't block): RMW photo with people (press-wall stays), Payaza >=3000 px original, services without a price show no price.

## Phase 1 technical
3 ORYX case: no decoding=async on hero img, no entry animation on hero -> LCP <=2.5 s
4 /work/: preload first card, no duplicate loading attr, lazy after first 4 (mostly done PR #22; verify)
5 Gallery pages: lazy after 3 images, 800w on phones; /offers/ image variants. Every page <=1.5 MB, home <=1 MB
6 Clean URLs: every internal link -> /book/ never /book/index.html. 0 links containing index.html
8 Favicon 32/192/512 + web manifest, all 200
9 Curly apostrophes + build check that FAILS on straight ' between letters in visible text
10 Project titles sentence case ("Alice and Jessica's graduation")

## Phase 2 design
11 Hero: one full-bleed photo under white header. Mobile height calc(100svh - 60px) min 560; desktop calc(100vh - 64px) max 900. NO navy filter. Bottom gradient only rgba(11,15,28): mobile .92 0% -> .80 22% -> .55 38% -> 0 56%; desktop .90 0% -> .72 18% -> .40 30% -> 0 44%. Text centred at bottom, padding-bottom 36 mobile / 44 desktop.
12 H1 "Photos, video and branding." (Display, white). Subline "For businesses and events in Kigali, Rwanda and beyond." (Lead, white 88%, max 32ch mobile, balance). No gold/coloured words. Actions: magenta pill "Chat on WhatsApp" 52px + white text link "See the work >"; stacked mobile gap 14, row desktop gap 28. No eyebrow. Grey offer bar removed from HOMEPAGE only (offer stays in services list + Offers menu link).
13 Photo: Payaza. >=900: cover, 50% 30%. 700-899: same crop, hero height min(85svh,90vw). <700: img box 122% of hero height anchored bottom, object-position 44% 100%. Largest original. fetchpriority high + preload.
14 Homepage header: logo + menu only while hero on screen; header WhatsApp button fades in (150ms) once hero is out of view. Other pages keep it. REMOVE floating Chat/Call/Book bar everywhere.
15 Case pages: one "Chat on WhatsApp" button + text link "or book a 20-minute call". Remove separate Book button.
16 Gold #edb232 removed from interface (logo only). Magenta #d4195a = buttons + links only. Prices/offers = #19213e weight 600. Palette: #19213e, #26335f, magenta, white, #f5f5f7, photos. No coloured words in headlines.
17 Case page opening: best photo full width (16:9 desktop, 4:5 mobile), then headline on white. No navy gradient block; navy only in footer.
18 Type system everywhere. Section spacing 96 desktop / 64 mobile.
19 Home projects: 4 = ORYX, Old Mutual, SanlamAllianz, RMW. Titles aligned with image edge. "Selected projects" left + "All work >" same line.
20 Home services: text list, no photo cards. 6 rows (Weddings removed from home), 1px dividers navy 12%. Row: name Title 2 navy; one-line description Body #5b6478; "From ... RWF" Body #19213e 600 tabular right-aligned; ">" arrow. Rows 112px desktop / 88 mobile; whole row is link. Desktop hover: 160x120 thumbnail fades in at right (150ms), row bg #f5f5f7. Under list: link "Not sure what you need? Tell us >". Prices from each service page; none -> no price.
21 Under client logos one line: "Captivating artworks that truly captured the essence of our event." Rwanda Mines Board
22 /work/: filter = one sideways-scrolling row, 40px chips, no outer box. CRT-website card leaves the grid (stays linked from Websites page).
23 Desktop: hero text, logo, sections share one container edge.
24 Testimonials: horizontal, 2 per view desktop, 1 mobile with next peeking 24px. Swipe + arrows + dots. Card: strongest sentence Title 2 navy, rest Body, name/role/company. Quotes verbatim + full stop. Auto-advance 8s, pause on hover/touch/focus, stop forever after first interaction, none with reduced motion, visible pause button.
25 Remove navy "Tell us what you're making" CTA box. Footer opens with that line, Title 1, #19213e, centred, one WhatsApp pill 52px + link "or book a 20-minute call >".
26 Footer: bg #f5f5f7, no gradient/glow; 1px #d2d2d7 divider between CTA and links. Container 1240, 4 equal cols, gap 32, padding 80 top / 32 bottom. Col headings Label 12px caps +.08em #5b6478. Links Small 15px #19213e, 10px row gap, magenta hover. Col1: logo 28px full colour, "Photos, video and branding. Made in Kigali." Small #5b6478, 4 round 36px navy-outline icons (Instagram x3, X). Col2 CONTACT: WhatsApp · +250 796 356 035 · hello@crt.rw · Book a 20-minute call. Col3 SERVICES: the 6 services. Col4 STUDIO: Norrsken House, Kigali · Kigali time HH:MM · About CRT · Leave a review. Bottom bar: 1px #d2d2d7, Small #5b6478: "© 2026 CRT Media Agency · Privacy · Terms" left, "Back to top ↑" right. Mobile: CTA, CONTACT as 48px rows, icon row, SERVICES + STUDIO accordions, bottom bar.
27 How we work: white bg, no grey band, no circles. H2 Title 1 left. 3 steps ordered list: desktop 3 cols gap 32, mobile stacked. Step: 1px top line #d2d2d7, number 01/02/03 (Small 600 #5b6478 tabular), name Title 2 navy, existing sentence Body #5b6478 max 34ch. Padding 24 top desktop; 20 top/28 bottom mobile. Section 96/64.

## Type system (fluid clamp 390->1440)
Display 40->64 700 lh1.05 ls-.012em (hero H1, case H1)
Title 1 30->44 700 lh1.1 ls-.01em (section headings, footer CTA)
Title 2 22->30 650 lh1.2 ls-.005em (service names, card titles, testimonial pull)
Lead 18->22 400 lh1.4 (hero subline, intros)
Body 17 400 lh1.5 (running text, quotes)
Small 15 400 lh1.45 ls+.005em (meta, footer links, captions, prices in cards)
Label 12 CAPS 600 lh1.3 ls+.08em (footer headings, chip counts, tags) - only uppercase style
Buttons/links 17 600 ls0. Nav links Small 500.
Rules: only tokens --t-display --t-title1 --t-title2 --t-lead --t-body --t-small --t-label; build check fails on any other font-size in site.min.css. Weights 400/600-650/700 only, no light, no italics. Body <=65ch, lead <=40ch, display <=16ch. Headings balance, paragraphs pretty. Sentence case. Prices tabular-nums. Colours: #19213e headings+body on light; #5b6478 secondary; white/88% on dark; magenta links/buttons only. Min 15px readable; 12px only caps labels.
clamp formula: clamp(MIN, calc(MIN + (MAX-MIN)*(100vw - 390px)/1050), MAX)

## Rejected (closed)
Showreel hero, audience switcher, price configurator, Book as primary, viewfinder corners, phone bar, review form, results slot, forcing 3 radii, FR/RW version.
