## 1. Lines without PPM

- [x] 1.1 Data checks: `noPpm` lines have no week PPM, `null` factors, no `targetsFromSchedule` or `waterPpm` (`tests/data.test.js`)
- [x] 1.2 Week chart in mL per gallon with no target band, legend to match (`site/js/app.js`, `site/index.html`)
- [x] 1.3 Gauge hidden and the reason shown, colour bar by mL, no "PPM not counted" tags
- [x] 1.4 No PPM line in the copied mix (`mixText`, with a test)
- [x] 1.5 Full chart without target and estimate rows; top-up card hidden

## 2. Heavy 16

- [x] 2.1 `site/data/lines/heavy-16.json` from Heavy 16's chart 120419, listed in `lines.json` and cached in `sw.js`
- [x] 2.2 Fixture and test, with the chart's own totals

## 3. Docs and checks

- [x] 3.1 CHANGELOG (Unreleased) and README
- [x] 3.2 Check the page at 375 px and desktop, switching between Heavy 16 and a PPM line
