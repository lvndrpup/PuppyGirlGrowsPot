# Design

```json
"hydroguard": { "name": "Hydroguard (Botanicare)", "color": "#4fc3a1", "ppmPerMlGal": null, "on": false,
  "dose": 2, "doseBasis": "perFill", "stages": ["grow", "bloom"], "mixSlot": "afterPh",
  "note": "...", "source": { "label": "...", "href": "https://..." } }
```

- **Two dose bases.** The page mixes one fill per week, so "per week" and "per fill" are the same number:
  `perFill` and `asNeeded` cover it.
- **Stages, not weeks,** because lines have different week counts.
- **Slots:** `water` (before anything), `beforePh` (after the line's bottles), `afterPh` (last). Merged into any
  line's `mixOrder` by the page.
- **`ppmPerMlGal: null`** means not measured: it adds nothing to the estimate and the mix says "PPM not counted".
  It is never written as 0.
- **Extras aren't scaled** by intensity, the nudge or the tap-water cut: no maker links them to feed strength.
- **On/off is global** (`settings.extras`), so an extra stays on when the line changes.
- `calc.js` gains `extraDoses(line, extras, on)`; `estimatedPpm` treats a null factor as nothing. N-P-K stays line
  bottles only (extras have no label analysis).

## Sources (checked 2026-12-03)
- Hydroguard: "Use 2ml per gallon", "with every watering during your entire growth cycle"
  ([Botanicare](https://www.botanicare.com/products/hydroguard)).
- FloraKleen: 10 mL per gallon in the flush week of GH's Flora Series Expert Drain To Waste chart.
