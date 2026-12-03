# Tasks

> Built as two stacked PRs: data and rockwool pH first, then the pickers.

## 1. Media data and rockwool pH (PR: feat/medium-data)

- [x] 1.1 Add `site/data/media.json` (rockwool, coco, clay pebbles, water culture) with sources and notes
- [x] 1.2 GH line: `media` replaces `medium` and `phTarget`; drop the hand-written pH note
- [x] 1.3 `tests/data.test.js`: media fields, sources, and every line's media exist
- [x] 1.4 Page loads `media.json`, takes the pH from the line's first medium, writes the pH note and medium notes with links
- [x] 1.5 Add `data/media.json` to `site/sw.js` and bump the cache
- [x] 1.6 Check in a browser at 375 px and desktop width

## 2. Pickers and adjustments (PR: feat/medium-picker)

- [ ] 2.1 Settings: `medium` and `style`, validated, with tests
- [ ] 2.2 GH line: `weekPlan` with the two existing notes, unchanged wording; data test for it
- [ ] 2.3 Medium and style pickers; "adjustments in effect" list
- [ ] 2.4 Check in a browser at 375 px and desktop width

## 3. Wrap-up

- [ ] 3.1 Update docs per the Definition of Done in AGENTS.md
- [ ] 3.2 Review the branch with the adversarial-reviewer agent, then open a PR (open-pr skill)
