# PuppyGirl Grows Pot

A hydro feeding calculator for the General Hydroponics Flora series, made for autoflowers grown in rockwool.
Live at <https://puppygirlgrowspot.neocities.org>.

Pick your week and get that week's mix, in mixing order, measured for your water. Switch off the nutrients you
don't use, set your starting water PPM, and see the estimated PPM against the week's target. Everything is
remembered in your browser, and the site works offline once you've visited.

## Where things stand
- Built: General Hydroponics Flora series with its add-ons, light / medium / aggressive schedules, nutrient
  switches, volume in L or US gal, tap-water cal-mag adjustment, PPM and dose charts, offline mode.
- Planned: any brand with preset setups ([#1](https://github.com/lvndrpup/PuppyGirlGrowsPot/issues/1)), extras
  outside GH such as water conditioner or algae control ([#2](https://github.com/lvndrpup/PuppyGirlGrowsPot/issues/2)),
  adjustments for medium and grow style such as rockwool ([#3](https://github.com/lvndrpup/PuppyGirlGrowsPot/issues/3)).

## Working on it
- Everything the site serves is in `site/`: plain HTML, CSS and JavaScript, no build step.
- Nutrient lines are JSON files in `site/data/lines/`. Adding a brand means adding a file; `node --test` checks it.
- Tests: `node --test` (Node 20 or later, nothing to install).
- Preview: `npx -y http-server site -p 8137 -c-1`, then open <http://localhost:8137>.
- Work goes through OpenSpec (`openspec/`) and pull requests. Rules for people and agents: [AGENTS.md](AGENTS.md).

## License
None yet: all rights reserved.
