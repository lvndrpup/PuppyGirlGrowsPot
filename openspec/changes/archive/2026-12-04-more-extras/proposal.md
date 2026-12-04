## Why

Issue #2 asks for extras from any brand. Hydroguard, FloraKleen, Purpinator and Terpinator are in; the issue's starter list still has other brands' bottles, a kind for each extra, and warnings for bottles that don't go together.

## What Changes

- New extras, all off to start, each with the maker's own dose:
  - Athena Cleanse: 2 mL/gal every fill, from Athena's chart.
  - A chloramine-rated water conditioner: as needed, at the bottle's own dose, sourced to a water utility.
- Every extra has a `kind`: conditioner, cleaner, microbes, enzyme, additive or flush.
- An extra MAY list `clashes` with a kind. When both are in the same fill, a gentle note shows under tonight's mix. Cleanse lists microbes, so it and Hydroguard together get a note.
- An as-needed extra MAY have no dose (`null`): the "when needed" list says "your bottle's dose".
- Left out: CANNAZYM, already a bottle in the CANNA COCO line (an extra's id can't match a line's product). Left for later: UC Roots and hydrogen peroxide (no maker's dose found), and Cal-Mag Plus (needs a measured PPM factor). The silica warning isn't needed, because GH's line already puts Armor Si first.

## Capabilities

### New Capabilities

### Modified Capabilities
- `extras`: kinds, clashes, no-dose as-needed extras and new bottles.

## Impact

`site/data/extras.json`, `site/js/app.js`, `site/index.html`, `tests/data.test.js`.
