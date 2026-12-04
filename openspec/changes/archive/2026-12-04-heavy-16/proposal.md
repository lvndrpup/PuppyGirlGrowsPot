## Why

Issue #1 asks for any brand's nutrients, and Lavender picked Heavy 16 as one of the quick wins. Heavy 16's chart is official and in mL per US gallon, but Heavy 16 doses by mL only: its chart, website and calculator print no PPM or EC, and it says it is made "for mL per gallon dosing versus EC/PPM dosing". The page needs a PPM target for every week today, so it has to learn to show a line without PPM.

## What Changes

- A line MAY set `noPpm` to a short reason instead of PPM targets and factors. Its weeks then have no `ppm`, and its bottles' PPM factors are `null`.
- For such a line the page:
  - draws the week chart's bars as each week's mL per gallon, with no target band;
  - hides the PPM gauge and shows the reason in its place;
  - leaves the PPM line off the copied mix;
  - drops the target and estimate rows from the full chart;
  - hides the top-up helper, which aims for mid-target.
- New line `heavy-16` from Heavy 16's Heavy Feed chart (code 120419) on heavy16.com, for rockwool, coco coir and clay pebbles: Roots, Prime, Fire, Finish, Veg A/B and Bud A/B over week 0, two veg weeks, eight bud weeks and a flush. Its doses match the 2021-05-24 PDF.
- A fixture pins the chart's doses and its own totals.
- Left out: Heavy 16's DWC chart. The only copy found isn't on Heavy 16's site, so the line isn't offered for DWC / NFT.

## Capabilities

### New Capabilities

### Modified Capabilities
- `nutrient-lines`: lines without PPM, and Heavy 16.

## Impact

`site/js/app.js`, `site/js/calc.js` (`mixText`), `site/index.html` (legend and top-up ids), `site/data/lines/heavy-16.json`, `site/data/lines.json`, `site/sw.js`, `tests/data.test.js`, `tests/calc.test.js`, `tests/fixtures/heavy-16-2026-12-03.json`.
