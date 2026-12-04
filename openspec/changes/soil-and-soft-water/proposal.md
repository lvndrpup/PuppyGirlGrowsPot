# Proposal

## Why

Issue #3 has two loose ends after `medium-and-style`. Soil was left out for lack of a source, and the issue's
cal-mag rules ("coco always, inert media depend on the water") were never built. The sources tie cal-mag to the
water, not the medium: CANNA's CalMag Agent is "for buffering soft water", for TERRA and COCO alike. A visitor on
RO or soft water who switches cal-mag off gets no warning today.

## What Changes

- **Soil as a medium**, feed pH 5.8–6.2, marked low confidence. CANNA gives 5.8–6.2 for TERRA, but as the pH of
  the soil, not the feed. GH's chart gives 5.5–6.5 for "soil, soilless, coco or hydroponic". The GH lines list it;
  the CANNA Coco line doesn't.
- **Soft-water cal-mag note** on the water card: when the starting water is soft (below 200 on the 500 scale,
  CANNA's EC 0.4) and every cal-mag bottle in the line is switched off, the card says to keep cal-mag on, with
  CANNA's source. It never changes a switch, a dose or a target.
- "Repeat grow week 4" stays as it is: Lavender's experience, decided on issue #3.

## Capabilities

### New Capabilities

### Modified Capabilities
- `growing-medium`: soil joins the media, with its pH and confidence.
- `water-adjustment`: the water card warns when the water is soft and cal-mag is off.

## Impact

`site/data/media.json`, the GH line files' `media` lists, `site/js/app.js` (water card), `site/index.html` (a spot
for the note), `tests/data.test.js`. No dose, PPM factor, target or fixture changes. Part of issue #3; system schedules stay planned there.
