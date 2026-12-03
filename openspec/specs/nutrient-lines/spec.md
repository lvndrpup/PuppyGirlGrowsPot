# nutrient-lines Specification

## Purpose

Lets a grower pick their nutrient brand, and says plainly where each schedule comes from.

## Requirements

### Requirement: Pick a nutrient line
The page SHALL offer every line in `site/data/lines.json` in a dropdown and show the chosen one, remembering the
choice. Each line SHALL keep its own bottle switches. A saved line that no longer exists SHALL fall back to the
first line.

#### Scenario: Switching to CANNA COCO
- **WHEN** the visitor picks CANNA COCO
- **THEN** the weeks, bottles, doses, PPM targets, mixing order and notes are CANNA's, and the medium is coco coir

### Requirement: Where a schedule comes from
Every line SHALL say whether it is a tested schedule or a manufacturer's chart. A manufacturer's chart SHALL cite
its publisher, title, version, link and the date it was retrieved, and the page SHALL show "Manufacturer's chart,
not tested here" with that link.

#### Scenario: Manufacturer badge
- **WHEN** the line is CANNA COCO
- **THEN** the page shows "Manufacturer's chart, not tested here: CANNA COCO grow schedule (US), V26.06" as a link

### Requirement: Lines with fewer schedules
A line MAY have one, two or three of the light, medium and aggressive schedules. The page SHALL offer only those it
has and SHALL fall back to the first one it has, never to one it lacks.

#### Scenario: One schedule
- **WHEN** a saved intensity is aggressive and the line has only medium
- **THEN** the page uses medium and shows only the medium chip

### Requirement: N-P-K needs label data
If any bottle in tonight's mix has no label analysis, the N-P-K cards SHALL say N-P-K isn't available for the line
instead of showing numbers.

#### Scenario: CANNA COCO
- **WHEN** the line is CANNA COCO
- **THEN** the N-P-K card says it needs label analyses that CANNA COCO doesn't have

### Requirement: Charts that assume a starting water
A line MAY give `waterPpm`, the starting water its targets include. When the visitor's starting PPM is lower, the
page SHALL say the estimate reads low by the difference.

#### Scenario: RO water with CANNA COCO
- **WHEN** the line is CANNA COCO and the starting PPM is 12
- **THEN** the gauge says CANNA's targets assume about 200 ppm water and the estimate reads about 188 ppm low

### Requirement: Targets that follow the schedule
A line MAY give `targetsFromSchedule`, a percent. Each week's PPM target SHALL then be the estimated PPM of that week's schedule for the chosen feed, at 100% strength with the line's default bottles and no starting water, plus or minus that percent, rounded to the nearest 10 ppm. A week whose schedule adds no PPM SHALL keep the target written in the line's file. Lines without it SHALL use their written targets.

#### Scenario: Flora feed by the book
- **WHEN** the visitor picks General Hydroponics Flora, medium, week B6, at 100% with RO water and the default bottles
- **THEN** the gauge says "on target"

#### Scenario: Flush week
- **WHEN** the visitor picks the Flora flush week
- **THEN** the target is the file's 0–200

#### Scenario: Stronger feed, higher target
- **WHEN** the visitor switches the Flora feed from light to aggressive
- **THEN** each week's target rises with the aggressive schedule's estimate

### Requirement: GH's 3- and 6-part Flora charts
The nutrients picker SHALL offer General Hydroponics' Flora 3-part and 6-part weekly charts as their own lines, labelled as GH's charts with the PDFs linked, each with light, medium and aggressive feeds and every bottle on. Their doses SHALL equal the charts as pinned in `tests/fixtures/`. Their targets SHALL follow their own doses (`targetsFromSchedule`). The tested line SHALL be named as GH's Flora 10-part chart.

#### Scenario: Picking the 3-part chart
- **WHEN** the visitor picks "General Hydroponics Flora 3-part", medium, week G1
- **THEN** tonight's mix lists FloraMicro, FloraGro and FloraBloom at 2 mL/gal each and nothing else

### Requirement: Feed guide
A line MAY give a `feedGuide` sentence for each of its feeds. The page SHALL show the chosen feed's sentence under the strength chips, and nothing when the line has none.

#### Scenario: Choosing aggressive
- **WHEN** the line is a GH Flora line and the visitor picks aggressive
- **THEN** the hint under the strength chips says aggressive suits 1 watering a day or less, large pots, slow drybacks and a few large plants
