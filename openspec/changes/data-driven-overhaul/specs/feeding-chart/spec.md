# Spec Delta

## Purpose

Tells a grower how much of each product to add, week by week, and roughly what PPM the mix should land at.

## ADDED Requirements

### Requirement: Schedule from the line's data
The page SHALL build its weeks, PPM targets, products and doses from the selected nutrient line's data file,
for the chosen intensity (light, medium or aggressive). Nothing about a product or week SHALL be hardcoded in
the page.

#### Scenario: Changing intensity
- **WHEN** the visitor switches from light to aggressive
- **THEN** every dose shown changes to the aggressive schedule, and the estimated PPM and charts follow

#### Scenario: A new line file
- **WHEN** a valid line file is added to `site/data/lines/` and listed in `site/data/lines.json`
- **THEN** it can be shown without changing HTML, CSS or JavaScript

### Requirement: Doses carried over
The General Hydroponics schedules SHALL equal the live site's `feeding_schedules.json` of 2025-11-21 for every
product, week and intensity.

#### Scenario: Pinned by a test
- **WHEN** `node --test` runs
- **THEN** it fails if any GH dose differs from `tests/fixtures/live-2025-11-21-feeding_schedules.json`

### Requirement: This week's mix
The page SHALL let the visitor pick a week and SHALL show that week's mix: each product that is on, in mixing
order, with its amount for the chosen volume, the pH step where the line puts it, and the week's PPM target and
estimate. The full chart of every week SHALL stay available on the same page.

#### Scenario: Picking a week
- **WHEN** the visitor picks Bloom week 2
- **THEN** the mix lists that week's products in mixing order with amounts, skipping products with no dose that week

### Requirement: Estimated PPM
For each week, the estimated PPM (500 scale) SHALL be the starting water PPM plus, over products that are on,
dose in mL/gal × that product's `ppmPerMlGal`.

#### Scenario: Light week 1 with the defaults
- **WHEN** the line is GH, intensity light, starting PPM 12, Floralicious Plus and Purpinator off
- **THEN** week 1's estimate is 431 (430.8 rounded)

#### Scenario: Every product off
- **WHEN** the visitor switches every product off
- **THEN** every week's estimate equals the starting water PPM, and the page says no products are on

### Requirement: Data errors are visible
If the line list or a line file can't be loaded or is malformed, the page SHALL say so in plain words instead of
showing an empty or partial chart.

#### Scenario: Missing file
- **WHEN** `site/data/lines/general-hydroponics.json` returns 404
- **THEN** the page shows a message that the feeding data couldn't load, and no chart
