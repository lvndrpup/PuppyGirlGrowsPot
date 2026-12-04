## Why

Issue #1 asks for any brand's nutrients. Emerald Harvest publishes an official chart in mL per US gallon, "suitable for all growing media in recirculating or drain-to-waste systems". Its EC / PPM notes column is blank, so it goes in as mL-only lines (`noPpm`), as Heavy 16, House & Garden and Botanicare do.

## What Changes

- Two lines from page 1 and page 2 of Emerald Harvest's English mL/gal chart (FC-MLG-2006-1117, V1):
  - `emerald-harvest-2-part`: Cali Pro Grow A/B and Bloom A/B.
  - `emerald-harvest-3-part`: Grow, Micro and Bloom.
- Both have Emerald Goddess, King Kola, Honey Chome and Root Wizard. There are 4 veg steps and 9 flowering weeks, and the lines are for every medium.
- Mixing order: the A part, or Micro, goes into fresh water first, as the chart says.
- Fixtures pin both charts.
- The week chart skips a phase name that would overlap the one before it. With 9 short phases, Emerald Harvest's names ran together.
- Left out: Cal-Mag (2–5 mL/gal "when needed") and Sturdy Stalk (plain-water days only). The notes mention both.

## Capabilities

### New Capabilities

### Modified Capabilities
- `nutrient-lines`: Emerald Harvest.

## Impact

Two line files, `site/js/app.js` (phase names), `site/data/lines.json`, `site/sw.js`, `tests/data.test.js`, two fixtures, CHANGELOG and README.
