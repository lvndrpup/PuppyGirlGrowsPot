# Changelog

What changed on the live site, newest first. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html); AGENTS.md "Releasing" says what
counts as major, minor and patch for this site.

## [Unreleased]
### Added
- Emerald Harvest's Cali Pro 2-part and Grow Micro Bloom 3-part charts as nutrients picks, from Emerald Harvest's
  own chart, for any medium. It prints no PPM targets, so they show mL only.

### Fixed
- Phase names under the week chart no longer run into each other on long charts: a name that would overlap the
  one before it is left out.

## [1.7.0] - 2026-12-03
### Added
- House & Garden Aqua Flakes (8-week chart) and Botanicare Pure Blend Pro (Standard Recipe) as nutrients picks,
  from each maker's own chart. Neither publishes PPM targets, so they show mL only, like Heavy 16.

### Fixed
- A long nutrients name no longer makes the page wider than a phone screen.

## [1.6.0] - 2026-12-03
### Added
- CANNA AQUA as a nutrients pick, from CANNA's official US chart (V26.06), for recirculating rockwool, clay pebbles
  or DWC / NFT. Targets are CANNA's own EC totals.
- Heavy 16 as a nutrients pick, from Heavy 16's own chart, for rockwool, coco coir or clay pebbles. Heavy 16 doses
  by mL and publishes no PPM, so for it the week chart shows mL per gallon, and there's no PPM gauge, target or
  top-up, with a note saying why.
- More extras, all off to start: Athena Cleanse (2 mL per gallon every fill, from Athena's chart, added after pH
  with the other extras) and a chloramine-rated water conditioner (when needed, at your bottle's dose).
- A warning under tonight's mix when two extras can't be used together, like Cleanse with Hydroguard's live microbes.
- Soil as a medium on the GH charts: pH 5.8–6.2, marked low confidence, with CANNA's and GH's ranges linked.
- On soft or RO water (below 200 ppm), the water card reminds you to keep cal-mag on if you've switched it off,
  citing CANNA and GH. It never changes your switches.

### Fixed
- CANNA's phase names under the week chart no longer run into each other: a name too wide for its weeks is
  shortened ("gen ii"), and the full name is still on each week.

## [1.5.0] - 2026-12-03
### Added
- GH's own Flora 3-part and 6-part charts as nutrients picks, labelled as GH's charts with the PDFs linked, each
  with light, medium and aggressive. Targets follow each chart's own doses.
- Under the light / medium / aggressive buttons, GH's tip on which feed suits you: how often you water, pot size,
  how fast the pots dry and how many plants.
- Terpinator as an extra (off to start), dosed by GH's chart week by week, flush included.
- Switching on an extra that adds PPM, like Purpinator, raises that week's target by the same amount, so a mix by
  the book still reads "on target".
- "Watering" on the how-you-grow card: drain to waste or recirculating, remembered. The grow notes follow it:
  runoff and a weekly plain-water feed, or changing the reservoir every 7–10 days. DWC / NFT is always recirculating.

### Changed
- The tested schedule is now named "General Hydroponics Flora 10-part", since it's GH's 10-part chart, with
  GH's PDF linked. Its other doses are unchanged.
- **Dose change:** Purpinator moved from the Flora bottles to the extras, dosed by GH's Purpinator chart (2 mL/gal
  in grow, 6 in bloom weeks 1–5, 20 from bloom week 6 through the flush, as GH's chart says) instead of the
  old ramp of 1.5 to 15. If you had it on, it stays on. It now counts toward N-P-K.
- Coco's runoff tip moved to the drain-to-waste notes, so it now shows for every medium watered that way.
- New icons: a watering can for "feed", a rockwool cube for "how you grow", a water drop for "your water" and a
  tub with a drop for "top up a reservoir", and the footer moon no longer has a face.

### Fixed
- The stars under the title are no longer squashed: a clean, wider cut of the star divider at its real
  proportions, sharp on high-resolution screens.

## [1.4.0] - 2026-12-03
### Added
- A little sparkle pops over each bottle as you tick it off in tonight's mix, and the party popper for
  "all in!" is bigger. Both stay still if your device asks for less motion.

### Changed
- General Hydroponics Flora's PPM targets now follow its own schedule: each week's target is what the schedule
  mixes to, plus or minus 10%, and it moves with light, medium or aggressive. Before, the targets came from a
  separate table that disagreed with the doses, so a feed by the book often showed "off target" (late bloom read
  far under). Doses are unchanged. CANNA COCO keeps CANNA's own targets.
- The hard tap water switch is easier to see: a bigger box in its own outlined row that fills in when it's on,
  with a bold "✓ On" note saying how much cal-mag it takes off. In tonight's mix, a cut cal-mag shows a
  "hard water cut" badge and its usual dose struck through next to the new one. Doses are unchanged.
- The stars under the title are wider, so they no longer look crammed.

## [1.3.0] - 2026-12-03
### Added
- "copy mix" copies tonight's mix as plain text for your grow notes or a message: week, strength, volume,
  each bottle in mixing order with its amount, the pH step and the PPM estimate. If your browser blocks copying,
  the text shows in a box to copy yourself.
- Pick your meter's scale on the water card: 500, 700 or EC. Targets, estimates, the gauge, the charts, the
  copied mix and your starting water all show in it. Doses don't change; 500 is still the default.
- "top up a reservoir": say how much is left, its PPM now and how much water you're adding, and get this week's
  mix scaled so the whole reservoir lands in the middle of the target, with a reminder to change it all every so often.

## [1.2.0] - 2026-12-03
### Added
- A little plant icon on the "how you grow" card.
- Scrapbook touches: a row of stars under the title, washi tape holding a few cards to the page, a sleepy moon
  in the footer, and a party popper when everything in tonight's mix is ticked off. Phones get a little less tape.

### Changed
- On a phone's home screen the app is now called "Puppy Grows" (it was "Grows Pot"). An installed icon on Android
  usually updates on its own within a day; on an iPhone, remove it and add it again.
- On a wide screen the page is now a dashboard: the week chart and your settings on the left, tonight's mix and its
  N-P-K on the right, staying in view while you scroll. Text grows a little on big monitors. Phones look the same.

### Fixed
- After an update the page could show new parts with old ones from the offline copy, like giant section icons.
  It now loads fresh when you are online, and uses the saved copy when there is no signal or it hangs for 3 seconds.

## [1.1.0] - 2026-12-03
### Added
- Little icons on each section title: calendar, bucket, tap, beaker, N-P-K drops, chart, bottles, sparkles and notebook.
- Extras for any nutrients: Hydroguard (every fill) and FloraKleen (when needed), off until you switch them on.
  Every-fill extras join tonight's mix and the chart; when-needed ones are listed under the mix.
- Pick your nutrients: General Hydroponics Flora series, or CANNA COCO from CANNA's official US chart (V26.06).
  Manufacturer charts are labelled "not tested here" and link their source. Your choice and each line's switches
  are remembered.
- "How you grow": pick rockwool, coco coir, clay pebbles or DWC / NFT, and autoflower or photoperiod. The pH
  target, grow notes and week plan follow, with each source and how sure it is. Doses stay the same for every medium.

### Changed
- Rockwool pH target is now 5.5–6.0 (it was 5.8–6.2, a coco range), from Grodan, CANNA and General Hydroponics.
  The grow notes link each source. Doses are unchanged.
- Grow notes add sourced rockwool tips: soak new cubes at pH 5.5, and how much runoff to aim for.

### Fixed
- Tonight's mix now lists ingredients that are switched on but have nothing to pour tonight, and why: none
  this week, or your water already covers it. Before, they just went missing.

## [1.0.0] - 2026-12-03
The first numbered release: the rebuilt calculator. The site before it was never versioned.

### Added
- Pick any week, back or ahead, by tapping it on a chart of the whole grow, grouped into grow and bloom.
- Tonight's mix in mixing order, measured for your water, as a checklist you tick off as you pour.
- A PPM gauge showing where your mix lands against the week's target, and each bottle's share of it.
- Feed a little hotter or cooler with a ±10% nudge (50–150%), on top of light / medium / aggressive.
- Quick volumes (1 L, 1 gal, 5 gal) and your own bucket size.
- N-P-K of tonight's mix, and a chart of N, P and K through the grow, from the bottle labels.
- Quick picks for RO, soft and hard tap water.
- Switch any nutrient on or off. Floralicious Plus and Purpinator start off. Your choices are remembered.
- Works offline after one visit, and can be added to a phone's home screen.
- Link previews, icons, a 404 page, `robots.txt` and a sitemap.
- "Adjust CALiMAGic for my water" now lowers CALiMAGic every week by what your starting water already covers.

### Changed
- The calculator is now the homepage; the old schedule address redirects there.
- The site now says it is for rockwool (it used to say coco coir). Doses and pH target are unchanged.
- New look: lavender and teal, with soft pastel bubbles inside outlined old-web windows. The full 13-week chart is
  one tap away. On a computer the mouse pointer is a paw print.
- Weeks are labelled G1–G4 and B1–B9 instead of W1–W4 and W1–W9.
- No requests to other sites, and no outside code: the site draws its own charts, and Chart.js, Google Fonts and
  two unused PDF libraries are gone.

### Fixed
- The estimated PPM now includes Armor Si and Liquid KoolBloom, so it reads higher in the weeks that use them.
  The doses themselves are unchanged.
- The water card showed its note twice.

[Unreleased]: https://github.com/lvndrpup/PuppyGirlGrowsPot/compare/v1.7.0...HEAD
[1.7.0]: https://github.com/lvndrpup/PuppyGirlGrowsPot/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/lvndrpup/PuppyGirlGrowsPot/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/lvndrpup/PuppyGirlGrowsPot/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/lvndrpup/PuppyGirlGrowsPot/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/lvndrpup/PuppyGirlGrowsPot/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/lvndrpup/PuppyGirlGrowsPot/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/lvndrpup/PuppyGirlGrowsPot/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/lvndrpup/PuppyGirlGrowsPot/releases/tag/v1.0.0
