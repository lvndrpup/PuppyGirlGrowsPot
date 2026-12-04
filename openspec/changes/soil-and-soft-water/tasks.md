# Tasks

## 1. Soil

- [x] 1.1 Add `soil` to `site/data/media.json` (pH 5.8–6.2, low, CANNA and GH sources) and to every GH line's `media`; extend `tests/data.test.js` with a soil check, and `node --test` passes
- [x] 1.2 Pick soil on a GH line in the preview: the pH step reads 5.8–6.2, the adjustments list says low confidence and links both sources

## 2. Soft-water cal-mag note

- [x] 2.1 Water card note when the starting water is below 200 (500 scale) and all cal-mag products are off, with CANNA's link (and GH's if its page confirms); check RO + off (note), RO + on (none), hard tap + off (none) in the preview, and that no switch or dose changes
- [x] 2.2 Page checked at 375 px and desktop, no console errors, keyboard focus visible on the new link

## 3. Wrap-up

- [x] 3.1 Update docs per the Definition of Done in AGENTS.md
- [x] 3.2 Review the branch with the adversarial-reviewer agent, then open a PR (open-pr skill)
