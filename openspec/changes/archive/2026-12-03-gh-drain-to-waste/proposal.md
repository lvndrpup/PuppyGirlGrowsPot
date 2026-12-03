## Why

Issue #3 left one part open: GH publishes a drain-to-waste Flora chart, which fits hand-watered rockwool, and the site didn't offer it. Reading the PDF showed the site's Flora schedule is Lavender's own tested schedule, not GH's recirculating chart, so a "recirculating vs drain-to-waste" switch on the same doses doesn't exist. Lavender chose to add GH's Simple Drain To Waste chart as its own pick, and a watering setting on the "how you grow" card.

## What Changes

- New line `gh-flora-drain-to-waste`: GH's "Flora Series Simple Drain To Waste" chart (page 2 of GH's drain-to-waste PDF), 12 weeks, one schedule, `status: "manufacturer"` with the PDF cited. Bottles: FloraMicro, Gro, Bloom, Liquid KoolBloom, Floralicious Plus, Rapid Start, and CALiMAGic (5 mL/gal for the first two weeks, GH's tip for coco or RO water, so it starts off). Pinned by `tests/fixtures/gh-simple-drain-to-waste-2026-12-03.json`.
- Its targets follow its own doses ± 10% (`targetsFromSchedule`), as Lavender chose for the tested schedule in #14: this site's PPM factors estimate about 1.4–1.5 × GH's printed totals. The line's note says plainly that the target comes from the chart's doses; GH's printed totals aren't repeated, since they read lower than real mixes and would only worry people.
- The flush week's FloraKleen stays the existing "as needed" extra; the Expert chart (Diamond Nectar, FloraBlend, Flora Nectar, dry KoolBloom) is left out.
- A "watering" setting: drain to waste (default) or recirculating, remembered. It adds a summary to "Adjustments in effect" and sourced tips to the grow notes. DWC / NFT is always recirculating, so the setting hides for it.
- The tested schedule's doses are unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `nutrient-lines`: adds GH's drain-to-waste chart.
- `growing-medium`: adds the watering setting.

## Impact

`site/data/lines/gh-flora-drain-to-waste.json`, `site/data/lines.json`, `site/data/watering.json`, `site/data/media.json`, `site/js/app.js`, `site/js/settings.js`, `site/index.html`, `site/sw.js`, tests and a new fixture.

> **Superseded in part (2026-12-03):** before release, `gh-flora-charts` replaced the Simple Drain To Waste line with GH's current 3-, 6- and 10-part Flora charts, so this change keeps only the watering setting.
