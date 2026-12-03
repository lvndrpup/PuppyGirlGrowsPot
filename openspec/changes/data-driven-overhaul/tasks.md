# Tasks

> For agents: build in this order, tick boxes as you go. Spec: `proposal.md` and `design.md` in this folder.
> Lavender chose native execution in one session, with one fresh-context review of the whole branch at the end.

**Global constraints** (from design.md): no build step and no npm packages in `site/`; no third-party requests
(no CDN, no Google Fonts, no analytics); every GH dose equals the live 2025-11-21 `feeding_schedules.json`;
scripts are `.js` ES modules; only `site/` is deployed; deploy cleanup off; Chart.js 4.6.2 pinned;
`bcomnes/deploy-to-neocities@v3.0.7`; OpenSpec via `npx @fission-ai/openspec@2.3.0`.

**Review focus** (inputs no spec scenario names, but a visitor will hit):
- Volume field empty, 0, negative or text → treated as the default (1 L), never NaN on screen. Test in 3.1.
- Every product switched off → table says so, PPM equals the starting water PPM, charts empty but no error. Test in 3.1, check in 4.
- `localStorage` holding junk, an old shape, or a product id that no longer exists → defaults, no crash. Test in 3.2.
- Starting PPM so high the tap reduction exceeds every CALiMAGic dose → doses clamp at 0, never negative. Test in 3.1.
- Offline first visit after the service worker installed, and a data file that 404s → page explains instead of an empty table. Checked in 4.

## 1. Repo and the honest "before"

- [x] 1.1 `git init`; add the live site as fetched on 2026-12-02 under `site/` (index.html, the schedule page, css/, js/main.js, datasets/), `.gitignore`, a short README. Commit on `main`: `chore: snapshot of the live site`.
- [x] 1.2 `gh repo create lvndrpup/PuppyGirlGrowsPot --public`, push `main`. Verify `gh repo view` shows it.
- [x] 1.3 Open the two issues: "Any brand's nutrients, with preset setups in a dropdown" and "Extras outside GH (water conditioner, algae control, other add-ons)". Verify `gh issue list` shows both.
- [x] 1.4 `git switch -c feat/data-driven-overhaul`. All later tasks commit here.

## 2. OpenSpec and agent files

- [x] 2.1 `npx @fission-ai/openspec@2.3.0 init --tools claude,agents --scope project`; write `openspec/config.yaml` context and rules. Verify the `openspec-*` skills exist under `.claude/skills/` and `.agents/skills/`.
- [x] 2.2 Write spec deltas under `specs/` for `feeding-chart`, `nutrient-toggles`, `volume-scaling`, `water-adjustment`, `charts`, `site-hosting`. Verify `openspec validate data-driven-overhaul --strict` passes.
- [x] 2.3 `AGENTS.md` (from Packmate-OS, adapted, plus qew's YAGNI / dependency / fail-loudly rules), `CLAUDE.md`, `.claude/agents/adversarial-reviewer.md`, `.claude/skills/open-pr/SKILL.md`, `.claude/hooks/guard-main.sh`, `.claude/settings.json`, `.github/pull_request_template.md`, `CHANGELOG.md`. Commit `chore: openspec and agent rules`.

## 3. Data, maths and tests

**Interfaces** (`site/js/calc.js`, pure, no DOM):
- `GAL_TO_L = 3.78541`
- `toLitres(gal: number): number`, `toGallons(l: number): number`
- `cleanVolume(value: unknown, fallback = 1): number`: positive finite number, otherwise fallback
- `scaledDose(mlPerGal: number, volume: number, unit: 'L'|'gal'): number`
- `tapReduction(startPpm: number, calmag: {caPpmPerMlGal, mgPpmPerMlGal}): number`: min(startPpm·0.52/ca, startPpm·0.17/mg)
- `weekDoses(line, intensity, on: Set<string>, opts: {startPpm, tapAdjust}): Record<id, number[]>` (mL/gal per week, off products absent, calmag products reduced and clamped at 0 when tapAdjust)
- `estimatedPpm(line, doses, startPpm): number[]`: startPpm + Σ dose·ppmPerMlGal, per week

**Interfaces** (`site/js/settings.js`): `loadSettings(line, storage): Settings`, `saveSettings(settings, storage)`, key `pggp:settings:v1`, default `{ lineId, intensity: 'light', week: 0, volume: 1, unit: 'L', startPpm: 12, tapAdjust: false, on: {[lineId]: {[productId]: boolean}} }`, on/off defaults from each product's `on`.

- [x] 3.1 Write `site/data/lines.json` and `site/data/lines/general-hydroponics.json` (weeks and PPM ranges from the live HTML; products, colours, `ppmPerMlGal` from `BASE_PPM`; density and analysis from `nutrient_data.json`; schedules from live `feeding_schedules.json`; mixOrder per design.md; Floralicious Plus and Purpinator `on: false`). Copy live `feeding_schedules.json` to `tests/fixtures/live-2025-11-21-feeding_schedules.json`.
- [x] 3.2 Write failing tests `tests/calc.test.js`, `tests/settings.test.js`, `tests/data.test.js`: unit round trip; `cleanVolume('', 0, -2, 'x')` → 1; scaled dose for 1 gal = dose and for 1 L = dose/3.78541; PPM for light W1 with defaults = 12 + 1.7·115 + 1.7·63 + 1.7·46 + 1·38 = 430.8; all off → [12 × 13]; tapReduction(12) = 0.065 to 3 dp; huge startPpm → CALiMAGic all 0; junk storage → defaults; unknown product id ignored; every schedule length = weeks length; mixOrder = products + `ph` exactly once; GH schedules equal the fixture (fixture's `RapidStart` = `rapid-start`). Run `node --test` → FAIL.
- [x] 3.3 Implement `calc.js` and `settings.js`. Run `node --test` → all pass. Commit `feat: nutrient line data, maths and tests`.

## 4. Page in the chosen style

- [x] 4.1 Lavender picks a direction from the mockups in `docs/mockups/` (Blend in Lavender teal; see design.md "Look"). Add a "Look" section to design.md.
- [x] 4.2 `site/index.html`, `site/css/site.css`, `site/js/app.js`, vendored `site/js/vendor/chart.umd.min.js` (4.6.2): setup controls, product switches in mixing order, this week's mix, full chart, water card, two charts; settings saved. Remove the old `css/`, `js/main.js`, `datasets/`.
- [x] 4.3 Check in the in-app browser at 375 px and desktop: toggles round trip after reload, all products off, empty volume, tap adjust on, no console errors, no requests off-site. Commit `feat: rebuild the calculator page`.

## 5. Neocities extras and deploy

- [x] 5.1 (offline not checkable in the in-app browser, which blocks service workers; check on the live site) Old link redirect page, `not_found.html`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, `sw.js` (stale-while-revalidate), icons and `og.png`, meta tags. Check offline reload in the browser and the redirect.
- [x] 5.2 `.github/workflows/site.yml`: `node --test` on PRs and pushes; on push to `main`, deploy `site/` with `bcomnes/deploy-to-neocities@v3.0.7`, `cleanup: false`, skipped with a notice when `NEOCITIES_API_TOKEN` is missing. Commit `feat: offline, previews and auto-deploy`.

## 6. Docs and PR

- [x] 6.1 Update docs per the Definition of Done in AGENTS.md (README, CHANGELOG, how to add the secret). Verify `openspec validate --strict` and `node --test` pass.
- [x] 6.2 Review the branch with the adversarial-reviewer agent, fix its findings, then open a PR (open-pr skill). Lavender merges.

## 7. Feed page from the phone prototype

- [x] 7.1 Tests first: `weekDoses` strength (100 or left out = as scheduled, 120 = ×1.2, non-positive or non-number throws); `npk(line, doses, week)` = Σ mL/gal × densityGPerMl × analysis % × 10 / 3.78541 for N, P2O5, K2O; every product has `densityGPerMl` and `analysis`; settings default and validate `strength` (50–150, steps of 10, else 100), `bucket` (else 3.5) and `bucketUnit` (gal or L). Then implement in `calc.js` and `settings.js`.
- [x] 7.2 Rebuild `index.html`, `app.js`, `site.css` from `docs/mockups/feed-prototype.html` (Blend, Lavender teal): week chart picker, feed, tonight's mix with gauge and tick-off, N-P-K now and through the grow, water quick picks, my bottles, later card, full chart and grow notes. Remove `site/js/vendor/` and its `sw.js` cache entry.
- [x] 7.3 Check at 375 px and desktop: no sideways scroll, no console errors besides the blocked service worker, week picking by tap and keyboard, ticks, nudge, bucket size, every bottle off.
