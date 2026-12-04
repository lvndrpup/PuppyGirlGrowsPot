## Why

Issue #1 asks for any brand's nutrients. The research for it (December 2026) found CANNA AQUA the quickest to add: CANNA's official US chart (V26.06) is in mL per US gallon, has the same layout as the CANNA COCO chart already on the site, and prints EC targets. CANNA made AQUA for recirculating systems, which suits rockwool, clay pebbles and DWC / NFT.

## What Changes

- New line `canna-aqua` from CANNA's US AQUA chart V26.06: AQUA VEGA A and B, AQUA FLORES A and B, Rhizotonic, Cannazym, CannaBoost and PK 13/14, 11 steps (Rooting, Vegetative I, two Vegetative II weeks, seven Generative weeks), one schedule.
- PPM targets are CANNA's EC total × 500 ± 100, and the chart assumes water at EC 0.2 (100 ppm).
- PPM factors are worked out from CANNA's EC column (VEGA 37, FLORES 35, PK 13/14 44 ppm per mL/gal), so the chart as printed lands inside every week's target.
- A fixture pins the chart's doses and EC totals.
- Fix: phase names under the week chart that are wider than their weeks (CANNA's "generative ii" under one week) overlapped. They now drop "(days …)" and shorten the first word ("gen ii"); the full name stays in each week's tooltip.
- Left out: CANNA CalMag Agent (0–4 mL/gal, depends on the water), as in CANNA COCO. Heavy 16, the other quick win, prints no PPM or EC anywhere, so it needs the page to handle a line without targets first. That is a separate change.

## Capabilities

### New Capabilities

### Modified Capabilities
- `nutrient-lines`: CANNA AQUA as a line.

## Impact

`site/data/lines/canna-aqua.json`, `site/data/lines.json`, `site/sw.js`, `tests/data.test.js`, `tests/calc.test.js`, `tests/fixtures/canna-aqua-2026-12-03.json`. `site/js/app.js` (the phase-name fix). Otherwise the page already handles CANNA's layout.
