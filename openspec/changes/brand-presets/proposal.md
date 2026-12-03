# Proposal

## Why

Issue #1: the calculator only knows General Hydroponics. Other growers use other brands, and each brand publishes its
own chart. The data model was built for this (one file per line), but the page only ever loaded the first line.

## What Changes

- **Nutrient line dropdown** in "how you grow", from `site/data/lines.json`. The choice is remembered; each line
  keeps its own bottle switches.
- **Manufacturer charts are labelled.** A line says `"status": "tested"` or `"manufacturer"`. Manufacturer lines
  cite the chart (publisher, title, version, link, date retrieved) and the page shows "Manufacturer's chart, not
  tested here" with the link.
- **CANNA COCO** from CANNA's official US chart (V26.06, mL per US gallon), checked against the chart image.
- **Lines with one schedule** work (most brands publish one): the strength chips show only what the line has.
- **N-P-K without label data**: a line whose bottles have no label analysis says N-P-K isn't available instead of
  guessing 0.

## Out of scope

- More brands (Athena, House & Garden, Fox Farm, Jack's 321, Advanced Nutrients): follow-up PRs, each checked
  against its chart image. Powders (grams) come with the first powder line.
- Build-your-own line.
