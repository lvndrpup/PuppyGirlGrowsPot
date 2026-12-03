## Why

Most growers top up a part-empty reservoir between full changes instead of mixing fresh. The page only says what goes into fresh water, so they guess at a top-up (issue #13).

## What Changes

- A "top up a reservoir" card: how much is left, its PPM now (in the meter's scale), and how much water is going in.
- It gives this week's mix, scaled so the whole reservoir lands in the middle of this week's target. The rule: keep this week's ratio between bottles and scale every line bottle by the same amount. The new water counts at the starting water PPM. Every-fill extras are dosed for the added water only, as for any fresh water.
- If the reservoir already lands at or above the middle once the water is in, it says to add plain water and where that lands.
- A plain warning: topping up can't fix an unbalanced reservoir, and a full change is due every so often.
- Nothing is remembered: a reservoir's level changes every time. No dose or data changes.

## Capabilities

### New Capabilities

### Modified Capabilities
- `feeding-chart`: adds the top-up helper.

## Impact

`site/js/calc.js` (`topUp`), `site/js/app.js`, `site/index.html`, `tests/calc.test.js`. Builds on the meter scale change (`ppm-scale`).
