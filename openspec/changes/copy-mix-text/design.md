# Design

## Context

`update()` in `site/js/app.js` already builds the checklist's `steps` (products in mixing order with their scaled
amounts, plus the pH step) and the PPM estimate and target. The copied text must match that list exactly, so it is
built from the same values rather than worked out again.

## Goals / Non-Goals

**Goals:** the text is built by a pure function that `node --test` can check; the copy works on phones.

**Non-Goals:** sharing through the system share sheet, copying the full chart, or other formats (CSV, markdown).

## Decisions

- **`mixText({ week, intensity, strength, volume, line, steps, ppm, lo, hi })` in `site/js/calc.js`**, returning
  a string with `\n` between lines. `steps` are `{ name, ml }` or `{ ph: '5.5–6.0' }`, with `ml` already formatted
  by the page's `fmtMl`, so the text shows the same numbers as the checklist. calc.js already holds the page's
  DOM-free logic and has tests; a new module would add a file to the offline cache for one function.
- **One line per product** rather than the issue's single comma-separated line: it reads better in notes apps.
- **`navigator.clipboard.writeText`**, with a hidden `readonly` textarea shown and selected when it rejects or is
  missing. No `document.execCommand('copy')`: it is deprecated, and the visible box is a clear fallback.
- The button's text changes to "copied!" for 2 s; the change is announced through an `aria-live` region.

## Risks / Trade-offs

- [The text drifts from the checklist] → both come from the same `steps` array built once in `update()`.
- [Clipboard needs a secure context] → Neocities serves HTTPS and the preview runs on localhost; the fallback box
  covers anything else.
