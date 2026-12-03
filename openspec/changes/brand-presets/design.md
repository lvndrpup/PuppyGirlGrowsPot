# Design

## Line status and source

```json
"status": "manufacturer",
"source": { "publisher": "CANNA", "title": "CANNA COCO grow schedule (US)", "version": "V26.06",
            "url": "https://...", "retrieved": "2026-12-03", "hostedBy": "official",
            "units": "mL per US gallon, as printed", "ppmScale": "500 (EC × 500)" }
```

GH is `"tested"`: it is the schedule Lavender feeds with. Dose numbers are facts; the line cites the chart and
copies no artwork or wording.

## CANNA COCO

- Read from the official US chart image (V26.06, retrieved 2026-12-03). Doses are printed in mL/gal, so no
  conversion.
- 11 steps: Rooting (days 1–5), Vegetative I (days 6–25), Vegetative II weeks 1–2, Generative I–IV weeks 3–9, as
  G1–G4 and B1–B7. One schedule, keyed `medium`.
- Ranges on the chart (Cannazym 9.5–18.9, CannaBoost 7.5–15.0) use the lower dose, with the upper in the notes.
  CalMag Agent (0–4 mL/gal, by water) is left out and explained in the notes.
- PPM targets: CANNA's EC total × 500 ± 100. That total includes water at EC 0.4 (200 ppm), so the line says
  `"waterPpm": 200`; when the visitor's starting water is lower, the gauge says the estimate reads low by the
  difference. A test checks that the charted doses with 200 ppm water land inside every week's target. PPM factors from CANNA's EC column: A and B 35.5 each, PK 13/14 44,
  the rest 0. These are derived, and the notes say so.
- CANNA doesn't publish label analyses or densities, so the line has none, and the N-P-K cards say so.

## Switching lines

`loadLine(id)` fetches the line, checks it, loads its settings and redraws; controls are bound once. The last line
used is saved as `lineId`. Medium and style carry over when the new line lists them.
