# PuppyGirl Grows Pot

A hydro (rockwool) nutrient feeding calculator, live at <https://puppygirlgrowspot.neocities.org>. Plain static files,
no build step, hosted on Neocities' free plan and deployed from GitHub. Stack details and hosting limits are in
the `context:` block of `openspec/config.yaml`.

## Where to look

| What | Where |
|---|---|
| Everything Neocities serves (only this folder is deployed) | `site/` |
| The page: setup, switches, this week's mix, chart, water card, charts | `site/index.html`, `site/js/app.js`, `site/css/site.css` |
| Maths: volume, doses, estimated PPM, tap-water cal-mag adjustment (no DOM) | `site/js/calc.js` |
| Saved visitor settings (`localStorage`) | `site/js/settings.js` |
| Nutrient lines: products, colours, PPM factors, mixing order, weeks, schedules, week plan | `site/data/lines/*.json`, listed in `site/data/lines.json` |
| Growing media: pH target, sources, tips | `site/data/media.json` |
| Extras for any line: dose, every fill or when needed, slot, source | `site/data/extras.json` |
| Watering (drain to waste, recirculating): summary and sourced tips | `site/data/watering.json` |
| Offline cache, install, previews, 404, old-link redirect | `site/sw.js`, `site/manifest.webmanifest`, `site/not_found.html`, `site/AutoFlower_Flora_Purpinator_Schedule.html` |
| Tests, and the pinned live doses | `tests/`, `tests/fixtures/` |
| Tests on PRs, deploy to Neocities on `main` | `.github/workflows/site.yml` |
| What the site must do | `openspec/specs/` (one spec per capability) |
| What's in progress | `openspec/changes/*/tasks.md`; planned scope in GitHub issues #1 (any brand), #2 (non-GH extras) and #3 (medium and grow style) |
| Style sketches | `docs/mockups/` |

Archive a change with `npx @fission-ai/openspec@2.3.0 archive <name>` once it's built and merged, in the order
changes were built, because a later change can rewrite an earlier one's requirements (the later one wins).

## Commands
- Tests: `node --test` (Node 20 or later, no install step)
- One test file: `node --test tests/calc.test.js`
- Preview: `npx -y http-server site -p 8137 -c-1`, then open <http://localhost:8137>. The service worker needs
  `localhost` or HTTPS, not `file://`.
- OpenSpec: `npx @fission-ai/openspec@2.3.0 <command>`, e.g. `validate --strict`, `list`, `archive <name>`

## Workflow
- Non-trivial changes go through OpenSpec: explore -> propose -> apply -> archive (`openspec/changes/`).
  Typos, copy edits and one-line fixes can skip it.
- **Every change reaches `main` through a pull request.** Never commit or push to `main`: merging deploys the
  live site. Branch (`git switch -c <type>/<short-name>`), push with `-u`, then open a PR with
  `gh pr create --body-file <file>` filled from `.github/pull_request_template.md`.
- PR titles use Conventional Commits (`feat: ...`, `fix: ...`, `docs: ...`). They become the squash commit.
- Before opening a PR, get a review from a fresh context (not the session that wrote the code). A PR that
  changes only the wording of docs can skip it; say so in the PR.
- Agents merge their own PRs: once the review's findings are fixed or answered and CI's `test` check passes,
  squash-merge with `gh pr merge <n> --squash --delete-branch`. Merging deploys the live site, so don't merge
  on red CI, with an open 🔴 finding, or a dose change Lavender hasn't OK'd.

## Releasing
Versions follow [Semantic Versioning](https://semver.org): `MAJOR.MINOR.PATCH`, tagged `vX.Y.Z`. For this site:
- **Major:** something people rely on stops working: saved settings reset, an old link breaks, a feature goes.
- **Minor:** something new: a feature, a nutrient line, a medium.
- **Patch:** fixes, wording and look. A dose change is at least a patch and is called out in its changelog entry.

Lavender decides when to release. A release is its own PR (`chore: release vX.Y.Z`):
1. In `CHANGELOG.md`, rename `## [Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD`, add a new empty `## [Unreleased]`
   above it, and update the compare links at the bottom.
2. Set `VERSION` in `site/sw.js` (this also renames the offline cache) and the footer's `id="version"` link in
   `site/index.html`. `tests/version.test.js` fails until all three match.
3. Merge it once CI passes, then tag and publish in one step:
   `gh release create vX.Y.Z --target <full merge commit SHA> --title vX.Y.Z --notes-file <that version's changelog section>`.

## Engineering rules
- YAGNI: add no feature, option, abstraction or file without a current requirement. Issues #1, #2 and #3 are the
  planned directions: don't make them harder, but don't build them early either.
- No dependency without saying why and which version. The site itself has none: its charts are plain SVG drawn
  by `site/js/app.js`. Dev tools run through `npx` with a pinned version.
- Data is the source of truth. A product, week, colour or schedule never gets hardcoded in HTML or JavaScript;
  it goes in the line's JSON file.
- Fail loudly on malformed data: a data file that doesn't load or doesn't pass the checks shows a plain message
  on the page, and `tests/data.test.js` fails on it. Never guess a missing dose as 0.
- No requests to other sites from the page: no CDNs, fonts from elsewhere, analytics or trackers.

## Definition of Done
- `node --test` passes; show the command and its output.
- Doses: no dose changes unless Lavender asked for it. A dose change updates `tests/fixtures/` on purpose and
  says so in the PR.
- Page touched: checked in a browser at 375 px and at desktop width, no console errors, no off-site requests,
  and keyboard focus visible.
- `site/sw.js`'s cache list includes every file the page needs offline.
- User-visible change: entry under `## [Unreleased]` in `CHANGELOG.md`, and `README.md` if what the site does
  changes.
- Setup, commands or workflow changed: update `README.md` and this file.
- The final message and the PR "Docs" line list the docs updated, or say `no docs impact: <reason>`.

## Ask before touching
- Doses and PPM factors in `site/data/lines/` and anything in `tests/fixtures/` (grow advice people act on)
- `.github/workflows/` deploy settings, especially turning on deploy cleanup, which deletes files on Neocities
- The `NEOCITIES_API_TOKEN` secret: only Lavender creates or changes it
- Adding any library to the site itself
- Never add a dependency without saying why and which version.

## Repo notes
- `.claude/skills/openspec-*` and `.agents/skills/openspec-*` are the same OpenSpec skills for different tools,
  generated by `openspec init`/`openspec update`. Keep both; don't hand-edit them.
- Specs (what the site must do) live in OpenSpec; docs explain and link to them, never copy them.
- Neocities serves `page.html` at `/page` too, and its custom 404 page must be named `not_found.html`.
- Allowed file types on the free plan include html, css, js, json, svg, png, webmanifest, txt and xml. Check
  before adding another type.
