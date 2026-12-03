# Proposal

## Why

Growers keep a log of what went into each reservoir: in a notes app, a grow diary or a message to a friend. Today
they have to retype tonight's mix by hand. One tap that copies it as plain text makes logging quick and avoids
typos in the amounts (issue #12).

## What Changes

- A "copy mix" button in tonight's mix, next to "start over".
- It copies a short plain-text summary of exactly what the checklist shows: a heading (week, strength, volume,
  nutrient line), one line per product in mixing order with its amount, the pH step where the line puts it, and
  the PPM estimate against the week's target.
- The button confirms with "copied!". If the browser blocks the clipboard, the text is shown in a box the visitor
  can select and copy by hand.
- No new data, no dose changes.

## Capabilities

### New Capabilities

### Modified Capabilities
- `feeding-chart`: adds a requirement to copy this week's mix as text.

## Impact

- `site/js/calc.js`: one pure function that builds the text, tested in `tests/calc.test.js`.
- `site/index.html`, `site/js/app.js`, `site/css/site.css`: the button, the fallback box, and wiring.
- No new files for the offline cache, no dependencies, no off-site requests.
