# feeding-chart Specification

## Purpose

Tells a grower how much of each product to add, week by week, and roughly what PPM the mix should land at.

## Requirements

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
The page SHALL let the visitor pick any week, in any order, and SHALL show that week's mix: each product that is
on, in mixing order, with its amount for the chosen volume, the pH step where the line puts it, and the week's
PPM target and estimate. The full chart of every week SHALL stay available on the same page.

#### Scenario: Picking a week
- **WHEN** the visitor picks Bloom week 2
- **THEN** the mix lists that week's products in mixing order with amounts, skipping products with no dose that week

### Requirement: Tick off as you pour
Each product in tonight's mix SHALL be a checkbox the visitor can tick as it goes in, with a progress bar and a
count. Ticks SHALL clear when the week or intensity changes or on "start over", and SHALL NOT be remembered
between visits.

#### Scenario: Pouring
- **WHEN** the visitor ticks Armor Si in a week with six products
- **THEN** Armor Si is crossed out and the count reads "1 of 6 in"

### Requirement: Strength nudge
The visitor SHALL be able to nudge every dose hotter or cooler in steps of 10%, from 50% to 150%, 100% by default.
The nudge SHALL scale every dose shown (mix, full chart, PPM estimate and N-P-K) and SHALL be remembered.
The schedules themselves SHALL NOT change.

#### Scenario: A hotter feed
- **WHEN** the visitor taps +10% once
- **THEN** every amount is 1.1 times the scheduled amount for the chosen volume

### Requirement: PPM gauge
Tonight's mix SHALL show a gauge with the week's target range and a marker at the estimated PPM, saying "on
target", "under" or "over", and a strip showing each product's share of the estimated PPM.

#### Scenario: Under target
- **WHEN** the estimate is below the week's target range
- **THEN** the marker sits left of the range and the text says "under"

### Requirement: N-P-K tonight
The page SHALL show the estimated N, P₂O₅ and K₂O of tonight's mix in ppm, and as a ratio, from each product's
label analysis and density in the line file: mL/gal × g/mL × label % × 10 ÷ 3.78541.

#### Scenario: Labels as listed
- **WHEN** the mix is 1 mL/gal of FloraMicro (5-0-1, 1.15 g/mL)
- **THEN** N is about 15.2 ppm, P₂O₅ 0 and K₂O about 3.0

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

### Requirement: Copy tonight's mix
Tonight's mix SHALL offer a button that copies the mix as plain text: a heading with the week, strength (with the
nudge only when it isn't 100%), volume and nutrient line, then one line per product in mixing order with its
amount, the pH step where the line puts it, and the estimated PPM with the week's target. It SHALL list exactly
what the checklist lists, and SHALL confirm the copy or, if the clipboard is blocked, show the text to copy by hand.

#### Scenario: Copying a mix
- **WHEN** the visitor taps "copy mix" in a week with FloraMicro 19 mL, then pH, then Rapid Start 5 mL
- **THEN** the clipboard holds the heading, "FloraMicro 19 mL", "then pH to" the medium's range, "Rapid Start 5 mL" and "≈ <estimate> ppm (target <low>–<high>)", in that order, and the button reads "copied!"

#### Scenario: Nudge in the heading
- **WHEN** the strength is medium with a +10% nudge
- **THEN** the heading shows "medium 110%"; at 100% it shows only "medium"

#### Scenario: Products not poured tonight
- **WHEN** a product is switched off, or switched on with no dose this week
- **THEN** it is not in the copied text

#### Scenario: Nothing to pour
- **WHEN** no product has a dose this week
- **THEN** the copied text is the heading and "Nothing to add this week: plain pH-adjusted water."

#### Scenario: Clipboard blocked
- **WHEN** the browser refuses clipboard access
- **THEN** the page shows the text in a selectable box and says to copy it by hand

### Requirement: Top up a reservoir
The page SHALL offer a top-up helper: how much is left in the reservoir, its PPM now in the meter's scale, and how
much water is being added, in tonight's volume unit. It SHALL scale this week's line bottles by one factor so the
whole reservoir lands at the middle of this week's target, counting the added water at the starting water PPM.
Every-fill extras SHALL be dosed for the
added water only.

#### Scenario: Topping up
- **WHEN** 2 gal are left at 300 ppm, 3 gal of 12 ppm water go in, and this week's target is 400–500
- **THEN** each line bottle is this week's mL per gallon × the same factor × 5 gal, and the reservoir lands at about 450

#### Scenario: Already strong enough
- **WHEN** the reservoir would land at or above the middle of the target with plain water
- **THEN** it says to add plain water and shows where the reservoir lands

#### Scenario: Missing numbers
- **WHEN** any of the three numbers is empty or not a number, or nothing is left and nothing is added
- **THEN** it asks for all three and shows no doses

### Requirement: Top-up warning
The top-up helper SHALL say that topping up can't fix an unbalanced reservoir and that a full change is due every
so often.

#### Scenario: Warning shown
- **WHEN** the top-up card is on the page
- **THEN** it carries the warning, whatever the numbers
