## Why

GH's current feed-chart hub offers three Flora charts: 3-part (Basic), 6-part (Performance) and 10-part (Professional). The site's tested schedule turned out to be GH's 10-part chart, while the Simple Drain To Waste chart added just before is an older one. Lavender asked for the three current charts, GH's "which feed suits you" guide, and Purpinator moved into the extras next to a new Terpinator.

## What Changes

- The tested line keeps its id and doses, is named "General Hydroponics Flora 10-part (tested here)", and links GH's 10-part PDF.
- New lines `gh-flora-3-part` and `gh-flora-6-part`: GH's charts, light, medium and aggressive, 13 weeks, `status: "manufacturer"`, every bottle on, targets from their own doses ± 10%. Pinned by `tests/fixtures/gh-flora-3-and-6-part-2026-12-03.json`.
- The Simple Drain To Waste line (unreleased) is removed; the watering setting stays.
- GH's feed guide (waterings a day, pot size, drybacks, plant count) shows under the strength chips for the chosen feed, from a line's `feedGuide`.
- Extras can give a dose per week label (`byWeek`). Purpinator moves from the 10-part line to the extras (off, GH's chart low end: 2 / 6 / 20 mL/gal); a saved Purpinator switch carries over. Terpinator is added (off, 5 / 10 / 15 / 25 mL/gal, PPM not counted). Extras with a label analysis count toward N-P-K.
- **Dose change, on purpose:** Purpinator's doses go from Lavender's ramp (1.5 → 15 mL/gal from B2) to GH's chart. The live-site fixture comparison now leaves Purpinator out.

## Capabilities

### New Capabilities

### Modified Capabilities
- `nutrient-lines`: GH's 3- and 6-part charts, and the feed guide.
- `extras`: doses per week; Purpinator and Terpinator; extras in N-P-K.

## Impact

`site/data/lines/*.json`, `site/data/lines.json`, `site/data/extras.json`, `site/js/calc.js`, `site/js/app.js`, `site/js/settings.js`, `site/index.html`, `site/sw.js`, tests and fixtures.
