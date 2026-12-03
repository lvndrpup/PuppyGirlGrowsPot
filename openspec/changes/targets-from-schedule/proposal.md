## Why

The Flora line's doses and its weekly PPM targets came from two separate tables on the old site and disagree (issue #14). Feeding the schedule exactly as written shows "off target" in many weeks: late bloom (B6–B7) is under even at aggressive, and the grow weeks run over. Lavender chose to trust the doses, which are what people pour, and make the target follow them.

## What Changes

- A line MAY say `"targetsFromSchedule": <percent>`. Its PPM target for a week is then the schedule's own estimate for the chosen feed (light, medium or aggressive) at 100%, with the line's default bottles, plus or minus that percent, rounded to 10 ppm.
- The estimate behind the target counts nutrients only, no starting water, so hard tap water still reads over.
- A week where the schedule adds nothing (the flush) keeps the target written in the file.
- General Hydroponics Flora sets it to 10. CANNA COCO keeps its manufacturer targets.
- No dose changes. The week chart, gauge, full chart, copied mix and top-up all use the new target.

## Capabilities

### New Capabilities

### Modified Capabilities
- `nutrient-lines`: adds targets that follow the schedule.

## Impact

`site/js/calc.js` (`weekTargets`), `site/js/app.js`, `site/data/lines/general-hydroponics.json`, `tests/calc.test.js`, `tests/data.test.js`. Doses and `tests/fixtures/` are unchanged.
