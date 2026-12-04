## Why

Issue #1 asks for any brand's nutrients. House & Garden and Botanicare both publish official charts in mL per US gallon, but neither prints PPM or EC targets. Now that the page handles lines without PPM (the `heavy-16` change), both can go in as they are.

## What Changes

- New line `house-and-garden` from House & Garden's 8 Week Feed Chart (uploaded July 2025, image only), for rockwool and clay pebbles. It has Aqua Flakes A and B, using the chart's "Aqua Flakes/Cocos/Hydro A & B" dose for each part, and the liquid additives. pH comes after A and B, as the chart's mixing steps say.
  - Algen Extract and Nitrogen Boost are optional on the chart, so they start off.
  - Ranges use the low end.
  - Left out: the gram-dosed powders and Shooting Powder (Top Shooter is its liquid twin), and Magic Green, a foliar spray.
- New line `botanicare-pure-blend-pro` from Botanicare's Pure Blend Pro Grow & Bloom chart, 2025-04-28, Standard Recipe: PBPro Grow, PBPro Bloom and Sweet. It's for rockwool, coco coir, clay pebbles and DWC / NFT. The Expert Recipe isn't included.
- Both use `noPpm`, so they show mL only, and fixtures pin their doses.
- Fix: a long nutrients name stretched the page past 375 px. The dropdown and the cards can now shrink.

## Capabilities

### New Capabilities

### Modified Capabilities
- `nutrient-lines`: House & Garden and Botanicare.

## Impact

`site/data/lines/house-and-garden.json`, `site/data/lines/botanicare-pure-blend-pro.json`, `site/data/lines.json`, `site/sw.js`, `site/css/site.css`, `tests/data.test.js`, two fixtures.
