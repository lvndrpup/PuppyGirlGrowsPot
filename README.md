# PuppyGirl Grows Pot

A hydro feeding calculator for the General Hydroponics Flora series, made for autoflowers grown in rockwool, with
manufacturer charts for other brands (CANNA COCO, CANNA AQUA, Heavy 16, House & Garden, Botanicare and Emerald Harvest so far).
Live at <https://puppygirlgrowspot.neocities.org>.

Tap any week on the chart of the whole grow and get tonight's mix, in mixing order, measured for your bucket, as a
checklist you tick off as you pour, or copy as text for your grow notes. Topping up instead? Say what's left and get the doses to bring it back to target. Nudge the feed hotter or cooler, switch off the bottles you don't use, set your
meter's scale (500, 700 or EC) and starting water, and see the estimated PPM and N-P-K against the week's target. Everything is remembered in
your browser, and the site works offline once you've visited.

## Where things stand
- Built: General Hydroponics Flora 10-part with its add-ons, GH's own Flora 3-part and 6-part charts, CANNA COCO, CANNA AQUA, Heavy 16, House & Garden Aqua Flakes, Botanicare Pure Blend Pro and Emerald Harvest 2- and 3-part (manufacturer charts; the last four in mL only, as they publish no PPM), GH's tip on which feed suits you, extras for any line (Hydroguard, FloraKleen, Purpinator, Terpinator, Athena Cleanse, a water conditioner), with a warning when two can't be used together, light / medium / aggressive schedules and a ±10%
  strength nudge, bottle switches, quick volumes and your bucket size, tap-water cal-mag adjustment and a soft-water
  cal-mag reminder, a PPM gauge, N-P-K, a week chart and an N-P-K chart, offline mode. Pick your medium (rockwool,
  coco coir, clay pebbles, DWC / NFT, soil) for a sourced pH target and tips, autoflower or photoperiod for the week plan, and drain to waste or recirculating for the watering tips.
- Planned: any brand with preset setups ([#1](https://github.com/lvndrpup/PuppyGirlGrowsPot/issues/1)), extras
  outside GH such as water conditioner or algae control ([#2](https://github.com/lvndrpup/PuppyGirlGrowsPot/issues/2)),
  system schedules (recirculating charts) from medium and grow style ([#3](https://github.com/lvndrpup/PuppyGirlGrowsPot/issues/3)).

## Working on it
- Everything the site serves is in `site/`: plain HTML, CSS and JavaScript, no build step.
- Growing media (pH, sources, tips) are in `site/data/media.json`; extras for any line in `site/data/extras.json`. Nutrient lines are JSON files in `site/data/lines/`. Adding a brand means adding a file; `node --test` checks it. A
  manufacturer's chart is `"status": "manufacturer"` with a `source` citing it; read the numbers off the chart image, not
  extracted PDF text.
- Tests: `node --test` (Node 20 or later, nothing to install).
- Preview: `npx -y http-server site -p 8137 -c-1`, then open <http://localhost:8137>.
- Work goes through OpenSpec (`openspec/`) and pull requests. Rules for people and agents: [AGENTS.md](AGENTS.md).
- Releases use [Semantic Versioning](https://semver.org), tagged `vX.Y.Z` on GitHub. What changed in each one:
  [CHANGELOG.md](CHANGELOG.md). How to cut one: AGENTS.md "Releasing".

## Deploying
Every push to `main` runs the tests, then publishes `site/` to Neocities. Files that exist only on Neocities are
never deleted. Deploying needs a Neocities API key, set up once:

1. On Neocities, sign in and open **Settings → Manage Site Settings → API**, then generate an API key.
2. On GitHub, open this repo's **Settings → Secrets and variables → Actions → New repository secret**.
3. Name it `NEOCITIES_API_TOKEN` and paste the key.

Until the secret exists, the deploy step is skipped with a notice, and the tests still run.

## License
None yet: all rights reserved.
