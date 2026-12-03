# Tasks

## 1. Text of the mix

- [ ] 1.1 Add tests in `tests/calc.test.js` for `mixText`: heading with and without the nudge, mixing order with the pH line, nothing to pour; verify they fail first
- [ ] 1.2 Add `mixText` to `site/js/calc.js` and verify `node --test` passes

## 2. Copy button

- [ ] 2.1 Add the "copy mix" button and the fallback box to tonight's mix in `site/index.html` and `site/css/site.css`
- [ ] 2.2 Wire it in `site/js/app.js` from the same steps as the checklist: clipboard write, "copied!" for 2 s, fallback box when blocked
- [ ] 2.3 Check in a browser at 375 px and desktop width: copied text matches the checklist, fallback box works with the clipboard stubbed to fail, no console errors, focus visible

## 3. Wrap up

- [ ] 3.1 Update docs per the Definition of Done in AGENTS.md (CHANGELOG entry; README if it lists features)
- [ ] 3.2 Review the branch with the adversarial-reviewer agent, then open a PR (open-pr skill)
