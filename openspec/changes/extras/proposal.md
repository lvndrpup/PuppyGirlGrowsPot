# Proposal

## Why

Issue #2: growers add bottles that aren't part of their nutrient line (a root inoculant, a flush, water treatment),
and some aren't dosed weekly. The page can't show them.

## What Changes

- **Shared extras** in `site/data/extras.json`, usable with every line, each with its label dose (mL/gal), how it's
  dosed (`perFill` or `asNeeded`), the stages it's used in, where it goes in the mixing order, a note and a source.
- **Every-fill extras** join tonight's mix at their slot, the full chart and the PPM estimate. Extras with no known
  PPM factor say "PPM not counted".
- **As-needed extras** show in a "when needed" list under tonight's mix, measured for your water, and stay out of the
  PPM and charts.
- **Switches** under "my ingredients" → "extras", off by default, the same for every line.
- **Starter list:** Hydroguard (Botanicare, 2 mL/gal every watering) and FloraKleen (GH, 10 mL/gal as a flush), each
  from its maker.

## Out of scope

- Water conditioner, hydrogen peroxide, UC Roots, Cal-Mag Plus, Athena Cleanse: no checked label dose or PPM factor
  yet. Follow-ups on #2.
- Warnings between extras (oxidisers vs microbes): none of the shipped extras clash yet.
