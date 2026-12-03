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
