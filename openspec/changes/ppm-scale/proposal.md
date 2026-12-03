## Why

Pen meters read on different scales. A 500-scale (NaCl) pen and a 700-scale (KCl) pen give very different numbers for the same water, and EC meters read mS/cm. Every target and estimate on the page is on the 500 scale, so a grower with another meter sees "on target" when they aren't (issue #11).

## What Changes

- A "meter" choice on the water card: 500, 700 or EC. It's remembered in the browser, and 500 is the default.
- Targets, estimates, the gauge, the week chart, the full chart, the copied mix text and the water card all show PPM in the chosen scale. The starting water PPM is typed in that scale too.
- Each line's data says which scale its targets are on (`"ppmScale": 500`). General Hydroponics' own Flora charts print PPM on the 500 scale, and CANNA's targets are EC × 500. The data check fails on any other value, because the maths assumes 500.
- N-P-K stays in mg/L (real ppm of each nutrient), because it is not a meter reading.
- No dose or PPM factor changes. Saved settings keep working: the starting PPM is still stored on the 500 scale.

## Capabilities

### New Capabilities

### Modified Capabilities
- `water-adjustment`: adds the meter scale choice.

## Impact

`site/js/calc.js` (conversion, mix text), `site/js/settings.js`, `site/js/app.js`, `site/index.html`, both line JSON files, and tests.
