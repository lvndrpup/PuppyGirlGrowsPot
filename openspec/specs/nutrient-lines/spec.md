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

### Requirement: CANNA AQUA
The site SHALL offer CANNA AQUA from CANNA's official US chart (V26.06), with its doses in mL per US gallon as printed, and targets of CANNA's EC total × 500 ± 100 ppm. Its media SHALL be rockwool, clay pebbles and DWC / NFT.

#### Scenario: Picking CANNA AQUA
- **WHEN** the visitor picks CANNA AQUA, at bloom week 4, with water at 100 ppm
- **THEN** tonight's mix lists AQUA FLORES A and B at 12.9 mL/gal each and PK 13/14 at 5.7 mL/gal, and the estimate is on target (1150–1350 ppm)

#### Scenario: The chart changes
- **WHEN** a dose or target in the line no longer matches `tests/fixtures/canna-aqua-2026-12-03.json`
- **THEN** `node --test` fails

### Requirement: Lines without PPM
A line whose maker publishes no PPM or EC SHALL say why in `noPpm`, give no week targets, and give `null` PPM factors. The page SHALL then show no PPM estimate, target or top-up for it, and SHALL show the week chart in mL per gallon and the reason in place of the gauge. It SHALL never make up a target.

#### Scenario: Picking a line without PPM
- **WHEN** the visitor picks Heavy 16
- **THEN** the week chart shows mL per gallon with no target band, tonight's mix shows Heavy 16's reason instead of the gauge, and the top-up card is hidden

#### Scenario: Back to a line with PPM
- **WHEN** the visitor then picks CANNA AQUA
- **THEN** the gauge, targets, legend and top-up card come back

#### Scenario: Copying the mix
- **WHEN** the visitor copies tonight's mix for a line without PPM
- **THEN** the text ends at the last step, with no PPM line

### Requirement: Heavy 16
The site SHALL offer Heavy 16 from Heavy 16's own Heavy Feed chart (120419), in mL per US gallon as printed, for rockwool, coco coir and clay pebbles.

#### Scenario: Bud week 4
- **WHEN** the visitor picks Heavy 16 at bloom week 4
- **THEN** tonight's mix lists Roots 1, Prime 4, Fire 3, Finish 2.5, Bud A 10 and Bud B 10 mL per gallon, in that order

#### Scenario: The chart changes
- **WHEN** a dose in the line no longer matches `tests/fixtures/heavy-16-2026-12-03.json`, or a bottle's doses no longer add up to the chart's total
- **THEN** `node --test` fails

### Requirement: House & Garden
The site SHALL offer House & Garden Aqua Flakes from House & Garden's own 8 Week Feed Chart, in mL per US gallon as printed, with the A & B dose for each of A and B, pH after A and B, and the chart's optional bottles off to start. It SHALL show no PPM target.

#### Scenario: Flower week 5
- **WHEN** the visitor picks House & Garden Aqua Flakes at bloom week 5
- **THEN** tonight's mix lists Aqua Flakes A and B at 9 mL/gal each, then the pH step, then Drip Clean 0.4, Bud-XL 3.8 and Top Booster 4 mL/gal

### Requirement: Botanicare Pure Blend Pro
The site SHALL offer Botanicare Pure Blend Pro from Botanicare's own 2025 Grow & Bloom chart, Standard Recipe, in mL per US gallon as printed. It SHALL show no PPM target.

#### Scenario: Flowering week 4
- **WHEN** the visitor picks Botanicare Pure Blend Pro at bloom week 4
- **THEN** tonight's mix lists Pure Blend Pro Bloom at 30 mL/gal and Sweet at 6 mL/gal

### Requirement: Long nutrients names fit a phone
A nutrients name SHALL NOT make the page wider than the screen at 375 px.

#### Scenario: House & Garden at 375 px
- **WHEN** the visitor picks House & Garden Aqua Flakes on a 375 px screen
- **THEN** the page doesn't scroll sideways
