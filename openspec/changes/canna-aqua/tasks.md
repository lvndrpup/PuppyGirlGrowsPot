## 1. Line

- [x] 1.1 Add `site/data/lines/canna-aqua.json` from CANNA's US AQUA chart V26.06, and list it in `site/data/lines.json`
- [x] 1.2 Cache it offline in `site/sw.js`

## 2. Tests

- [x] 2.1 Pin the chart in `tests/fixtures/canna-aqua-2026-12-03.json` and compare it in `tests/data.test.js`
- [x] 2.2 Check the chart as printed lands on target every week (`tests/calc.test.js`)

## 3. Docs and checks

- [x] 3.1 CHANGELOG (Unreleased) and README
- [x] 3.2 Check the page at 375 px and desktop
- [x] 3.3 Shorten phase names under the week chart that are too wide for their weeks (`site/js/app.js`)
