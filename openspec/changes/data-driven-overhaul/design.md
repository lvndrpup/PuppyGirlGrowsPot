# Design

## Context

Today the site is two pages served as plain files from Neocities (free plan, no custom domain):
`index.html`, a landing page with one button, and `AutoFlower_Flora_Purpinator_Schedule.html`, the calculator.
The calculator is one HTML table with 10 hardcoded product rows and 13 week columns (4 grow, 9 bloom),
`js/main.js`, five CSS files and two JSON files under `datasets/`. Chart.js, html2canvas and jsPDF come from
CDNs, and Inter comes from Google Fonts.

The local Proton Drive copy is behind the live site: it has no `index.html`, and its Purpinator doses and
`Rapid Start` key are older. **The live site, as fetched on 2026-12-02, is the starting point.** HTML, CSS and
`nutrient_data.json` are identical in both copies.

See proposal.md for the motivation.

## Goals / Non-Goals / Anti-Goals

**Goals:** any product can be switched off; a new nutrient line is one data file; the numbers are right and
tested; the site deploys itself and works offline; the repo follows the same OpenSpec workflow as Packmate-OS.

**Non-Goals (now):** other brands, the preset dropdown, non-GH extras (all GitHub issues); custom domain;
accounts or sync; PDF export; dark mode; shareable links.

**Anti-Goals**, which would make this a failure even if it works:
- A dose changing without Lavender deciding it.
- Breaking the link people already have.
- A build step, or npm packages in the site.
- Visitor data going anywhere: no analytics, no CDNs, no Google Fonts.

## Approaches

1. **Plain files, driven by data (chosen).** No build step, as today. Every list on the page is generated from
   one JSON file per nutrient line. Maths is in its own module with Node tests.
2. **A framework with a build (Vite with Svelte or Preact).** Nicer components, but adds a build, dependencies
   and a build step in CI, for one page that Neocities can serve as plain files.
3. **Hide table rows with checkboxes.** Fastest, but keeps the four hardcoded lists, so every future brand means
   hand-editing HTML, which works against opening the site up.

Lavender agreed to the rebuild and handed over the how; option 1 is the builder's pick.

## Decisions

### Repo layout
```
site/                     exactly what Neocities serves
  index.html              the calculator
  AutoFlower_Flora_Purpinator_Schedule.html   redirect to ./
  not_found.html          Neocities' custom 404 file
  robots.txt  sitemap.xml  manifest.webmanifest  sw.js
  icons/                  favicon.svg, PNG icons, og.png (link preview)
  css/site.css            one stylesheet, keeping the pastel palette
  js/app.js               page: builds the mix, toggles, SVG charts and table; saves settings
  js/calc.js              maths only, no DOM, imported by the tests
  data/lines.json         the list of nutrient lines (one for now)
  data/lines/general-hydroponics.json
tests/                    node --test
openspec/  .claude/  .agents/  .github/
AGENTS.md  CLAUDE.md  README.md  CHANGELOG.md  package.json
```
Only `site/` is deployed, so specs, tests and agent files never reach Neocities. Scripts are ES modules with a
`.js` extension (not `.mjs`), because Neocities' MIME type for `.mjs` isn't guaranteed. A root `package.json`
with `"type": "module"` and no dependencies lets Node import them in tests.

### One data file per nutrient line
```json
{
  "id": "general-hydroponics",
  "name": "General Hydroponics Flora series",
  "weeks": [ { "label": "W1", "stage": "grow", "name": "Seedling / Clone", "ppm": [400, 500] }, … ],
  "products": {
    "armor-si": { "name": "Armor Si", "color": "#7fb4ff", "ppmPerMlGal": 18, "on": true,
                  "densityGPerMl": 1.3, "analysis": { "K2O": 4.0 } },
    "calimagic": { …, "calmag": { "caPpmPerMlGal": 96, "mgPpmPerMlGal": 29 } },
    "purpinator": { …, "on": false }
  },
  "mixOrder": ["armor-si", "calimagic", "floramicro", "floragro", "florabloom", "ripen",
               "liquid-koolbloom", "floralicious-plus", "purpinator", "ph", "rapid-start"],
  "schedules": { "light": { "armor-si": [13 doses in mL per US gal], … }, "medium": …, "aggressive": … }
}
```
- Weeks, PPM targets, colours and the `ppmPerMlGal` factors move out of HTML and `main.js` into this file.
  Each line has its own weeks, because other brands use other week counts.
- `"ph"` in `mixOrder` is the "measure and adjust pH (5.8–6.2)" step.
- `on` is the default for new visitors.
- `calmag` marks a product that the tap-water adjustment applies to, so a future brand's cal-mag works the same
  way.
- Density and guaranteed analysis are kept as data for a future nutrient breakdown, but the unused code that
  read them is deleted.
- `data/lines.json` is `[{ "id": "general-hydroponics", "name": "…" }]`. The page loads the first line. The
  dropdown from the issue will list this file.

### Maths (`calc.js`)
- **Volume:** 1 US gal = 3.78541 L. The table shows mL for the chosen volume, in L or gal.
- **Estimated PPM (500 scale)** for a week = starting water PPM + Σ, over products that are switched on,
  dose (mL/gal) × `ppmPerMlGal`. Concentration doesn't depend on volume.
- **Tap-water CALiMAGic:** tap Ca ≈ start PPM × 0.52 and Mg ≈ start PPM × 0.17, as today. Reduction (mL/gal) =
  min(Ca ÷ `caPpmPerMlGal`, Mg ÷ `mgPpmPerMlGal`); this is the same result today's code gives for week 3.
  When "Adjust CALiMAGic for tap water" is ticked, every week's CALiMAGic dose becomes
  max(0, scheduled − reduction), in the table, the PPM estimate and the chart. Off by default.

### Bugs fixed
- The estimated PPM leaves out Armor Si, Liquid KoolBloom and Floralicious Plus, because their names don't match
  between the JSON keys and the hardcoded factors. Fixed by ids in one file.
- The dose chart draws CALiMAGic as one flat tap-adjusted line, ignoring the schedule.
- The "Adjust CALiMAGic for tap water" checkbox does nothing.
- The water card prints its note twice.
- A stray URL sits inside the instructions list.
- Chart.js loads as "latest" from a CDN, so any release can break the page.
- A `DOMContentLoaded` listener is nested inside another one and never fires.

### Page
- One page, top to bottom, built from the phone prototype Lavender picked on 2026-12-03
  (`docs/mockups/feed-prototype.html`), because Lavender mostly mixes with a phone in hand and doesn't follow the
  weeks strictly: header (name and the "lil space puppy grower friend" line), **pick a week** (a chart of every
  week under GROW and BLOOM labels with phase names; tap any week, back or ahead), **feed** (intensity, a ±10%
  strength nudge from 50 to 150%, quick volumes 1 L / 1 gal / 5 gal / my bucket), **your water** (starting PPM with RO /
  soft / hard quick picks, roughly how much calcium and magnesium it already has, the cal-mag cut), **tonight's
  mix** (PPM gauge, each ingredient's share of the PPM, a tick-off checklist in mixing order with the pH step),
  **N-P-K tonight** and **N-P-K through the grow**, **my ingredients** (on/off switches), a **later** card pointing at issues #1–#3, then the full chart behind a
  button and the grow notes (kept at the bottom at Lavender's choice).
- Charts are inline SVG drawn by `app.js`, so the site has no chart library; Chart.js was removed with
  Lavender's OK. Bars use one ink colour, so pink only ever means "bloom". No emojis in
  section titles or steps; the generated icons in `docs/mockups/asset-brief.md` can fill those spots later.
- N-P-K comes from each product's `analysis` (label %) and `densityGPerMl` in the line file: mL/gal × g/mL ×
  % × 10 ÷ 3.78541 = mg/L, as N, P₂O₅ and K₂O. It assumes label percentages are by weight, the usual way.
  `tests/data.test.js` fails if a product lacks either.
- Ticks in the checklist are not saved: they're for one bucket.
- Defaults for a first visit: light intensity, 100% strength, 1 L, bucket 3.5 gal, starting water PPM 12, tap
  adjustment off.
- The overview notes carry over: pH target, the photoperiod / autoflower note, and the Spectrum Analytic
  calcium article as a proper link.
- The table scrolls sideways on phones with the product column kept in view.
- Real `<label>`s, visible focus, colours with enough contrast for text.
- Settings saved in `localStorage` under one versioned key: line, intensity, strength, week, volume, unit,
  bucket and its unit, starting PPM, tap adjustment, and on/off per product per line. A corrupt or old value falls back to the defaults.
- If a data file fails to load, the page says so in plain words instead of showing an empty table.
- System font stack instead of Google Fonts.

### Look
**"Blend" in the Lavender teal palette**, picked by Lavender on 2026-12-03 after the phone prototypes in
`docs/mockups/feed-prototype.html` (an earlier pick, Grow Quest from `docs/mockups/style-directions.html`, was
replaced). Blend puts soft pastel bubbles inside old-web windows: thick ink outlines, flat offset shadows, a dotted
page, and each card's heading as a title bar. Palette: page `#eee8ff` with `#9d86f055` dots, ink `#35296e`,
teal shadows `#3fb3a6`, selected `#7a5ce6`, title bars `#b8ebe4` → `#e2d8ff`. Bottle colours stay as they are
in the line data. Mouse users get a paw-print pointer (`pointer: fine` only). Kept tasteful: the original header
tagline, no ticker, animated sparkles or extra puppy jokes (Lavender found those over the top), and a plain footer
with no 88×31 buttons for now; they can come back with the generated assets. All of it is in `site/css/site.css`.
Weeks sit on a path from seed to flush, the current week is ringed, the mix is numbered bubbles, and the full chart
is behind a "show the whole chart" button. The prototype's new behaviour (week chart picker, strength nudge,
tick-off, quick volumes, PPM gauge, N-P-K) is not part of this change; it gets its own.

### Neocities, as far as the free plan goes
- **Auto-deploy:** a GitHub Actions workflow runs the tests on every pull request. On a push to `main` it runs
  them again and then deploys `site/` with `bcomnes/deploy-to-neocities`, pinned to a release. Cleanup stays
  off, so files only on Neocities are never deleted. The token is a repo secret, `NEOCITIES_API_TOKEN`, which
  Lavender creates in Neocities and adds to GitHub by hand. Until it exists, the deploy step is skipped with a
  notice instead of failing.
- **Offline and install:** `manifest.webmanifest` and `sw.js`. The service worker caches the page, styles,
  scripts and data, and serves them stale-while-revalidate, so an update shows on the next visit.
- **Previews and icons:** title, description, canonical URL, Open Graph and Twitter tags with a 1200×630
  `og.png`; `favicon.svg`, 192 and 512 PNG icons, and a 180 PNG Apple touch icon.
- **404:** a themed `not_found.html` linking home.
- **Discovery:** `robots.txt` and `sitemap.xml`.
- **Old link:** `AutoFlower_Flora_Purpinator_Schedule.html` redirects to `./` with a meta refresh and a plain link.
- All file types used (html, css, js, json, svg, png, webmanifest, txt, xml) are allowed on the free plan.

### Tests
`node --test`, no dependencies:
- `calc`: L ↔ gal, scaled doses, estimated PPM with products on and off, the tap adjustment including the clamp
  at 0, and a starting PPM of 0.
- `data`, for every file in `data/lines/`: every schedule has one dose per week, every scheduled product exists,
  `mixOrder` lists every product exactly once plus `ph`, every product has a colour and a PPM factor, every
  `lines.json` entry has a file.
- **Doses pinned:** the GH schedules equal the live `feeding_schedules.json` from 2025-11-21, kept as a test
  fixture. Changing a dose means changing that fixture on purpose.

The finished page is also checked in the in-app browser at phone and desktop widths, including offline and a
toggle round trip.

### OpenSpec and agent files
- `openspec init` with the same tools as Packmate-OS, which generates the `openspec-*` skills under `.claude/`
  and `.agents/`. `openspec/config.yaml` gets this project's context and rules. The CLI runs through
  `npx @fission-ai/openspec@2.3.0` instead of a global install.
- This change becomes the first OpenSpec change. Its spec deltas cover the six capabilities in proposal.md.
  Once merged, archiving it creates `openspec/specs/`.
- `AGENTS.md` is adapted from Packmate-OS's: where to look, commands, workflow (OpenSpec, every change by pull
  request, Conventional Commit titles, review from a fresh context), Definition of Done, ask-before-touching,
  repo notes. It also takes three rules from qew's `CLAUDE.md`: YAGNI, no dependency without a stated reason,
  and fail loudly on malformed data. Android-only parts are dropped.
- `CLAUDE.md` is `@AGENTS.md` plus Claude Code specifics, as in Packmate-OS.
- Adapted from Packmate-OS for a static site: the `adversarial-reviewer` agent, the `open-pr` skill, the PR
  template, and the `guard-main` hook with the deny rules for pushing to `main`.
- Not carried over: release/versioning workflows, ADRs, glossary, the Guided output style. They can come later
  if the project grows into them.

### Git and GitHub
1. `git init`. The first commit on `main` is the live site as fetched, under `site/`, plus a short README. It
   is the honest "before".
2. Create `lvndrpup/PuppyGirlGrowsPot` (public) and push.
3. Open two issues: "Any brand's nutrients, with preset setups in a dropdown" and "Extras outside GH (water
   conditioner, algae control, other add-ons)".
4. Everything else lands on `feat/data-driven-overhaul` and reaches `main` through a pull request, reviewed
   from a fresh context. Lavender merges it.
5. After the merge: deploy (once the secret is set), then archive the change in a small follow-up PR.

## Risks / Trade-offs

- [Visitors see an old cached page after a deploy] → Stale-while-revalidate updates on the next visit. If that's
  too slow, a cache version bump can come later.
- [The estimated PPM jumps on the live site] → Expected, because of the fix. The CHANGELOG says so.
- [Old files linger on Neocities] → Harmless. Cleanup can be turned on later, once Lavender has checked what is
  only on Neocities.
- [System fonts look slightly different from Inter] → Accepted for no third-party calls. Self-hosting Inter
  would be the fix if it bothers Lavender.

## Builder's calls (Lavender: check these)

- Ripen goes after FloraBloom in the mixing order; it isn't in today's list at all.
- What the tap-water checkbox does (Maths, above). Today it does nothing.
- System fonts instead of Inter.
- `datasets/` is renamed to `data/`, and the five CSS files are merged into one.
- Stale-while-revalidate for offline.
- No license file. The repo is public, but all rights stay reserved until Lavender picks a license.

## Left to the builder

Exact markup and styles within the pastel palette; how the icons and `og.png` are drawn; the wording of the
README and CHANGELOG; and the exact `openspec/config.yaml` rules, mirroring Packmate-OS's style.
