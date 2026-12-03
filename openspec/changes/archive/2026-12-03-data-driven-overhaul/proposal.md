# Proposal

## Why

PuppyGirl Grows Pot (puppygirlgrowspot.neocities.org) is Lavender's coco-coir feeding calculator for the
General Hydroponics Flora series, made for autoflowers. About 2,300 hits so far. Lavender no longer uses
Floralicious Plus or Purpinator, but the page can't leave products out: the product list is hardcoded in four
places (table rows, legend, chart, data file). Some numbers are also wrong (see design.md, "Bugs fixed").

Lavender wants the site to stay General Hydroponics-focused for now, with room to open up later: anyone's
nutrients, ready-made setups for common brands in a dropdown, and non-GH extras such as water conditioner
or algae control. Those later steps are GitHub issues, not part of this change, but this change must make them
cheap: adding a brand should mean adding a data file, not editing HTML.

## What Changes

- **Toggleable nutrients.** Every product can be switched on or off. Off products leave the table, legend,
  mixing order, PPM estimate and charts. Choices are remembered in the browser. Floralicious Plus and
  Purpinator start off.
- **Driven by one data file per nutrient line.** Products, colours, PPM factors, mixing order, weeks, PPM
  targets and the light / medium / aggressive schedules all come from `data/lines/general-hydroponics.json`.
  A list of lines (`data/lines.json`) is what the future brand dropdown will read.
- **Same doses.** Every dose carries over exactly from the live site as of 2025-11-21, pinned by a test.
- **Bugs fixed** in the PPM estimate, the dose chart and the water card.
- **The calculator becomes the homepage.** The old `AutoFlower_Flora_Purpinator_Schedule.html` link redirects
  there.
- **Neocities, as far as the free plan goes:** auto-deploy from GitHub, works offline, installable to a phone
  home screen, link previews, icons, a themed 404 page, robots.txt and a sitemap.
- **No third parties.** Charts are drawn by the site itself (no Chart.js); the two unused PDF libraries and the
  Google Fonts call are removed.
- **Project setup:** a public GitHub repo, OpenSpec (like Packmate-OS), and agent rules adapted from
  Packmate-OS's `AGENTS.md`.
- **Out of scope:** other brands and the preset dropdown (issue), non-GH extras (issue), a custom domain
  (needs a paid Neocities plan), accounts or sync, PDF export, dark mode, shareable links.

## Capabilities

### New Capabilities
- `feeding-chart`: the week-by-week dose table, intensities, PPM targets and the estimated PPM.
- `nutrient-toggles`: switching products on and off, defaults, and remembering choices.
- `volume-scaling`: litres and US gallons, and which unit the table shows.
- `water-adjustment`: starting water PPM and the CALiMAGic tap-water adjustment.
- `charts`: the PPM target chart and the dose chart.
- `site-hosting`: homepage, old-link redirect, offline use, install, previews, 404 and deployment.

### Modified Capabilities
None. This is the first change, so there are no specs yet.

## Impact

- **Visitors:** same doses, same pastel look, the calculator on the first page. The estimated PPM row reads
  higher than before in weeks with Armor Si or Liquid KoolBloom: that's the bug fix, not a dose change.
- **Neocities:** files move (`datasets/` becomes `data/`, `js/main.js` is replaced). Old files are left in
  place (deploy cleanup off) and are harmless. Deploying needs a Neocities API key that Lavender adds as a
  GitHub secret by hand.
- **Repo:** `lvndrpup/PuppyGirlGrowsPot`, public. The Proton Drive folder is left untouched as a backup.
