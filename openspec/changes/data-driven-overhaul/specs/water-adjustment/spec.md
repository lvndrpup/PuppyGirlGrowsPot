# Spec Delta

## Purpose

Accounts for minerals already in the grower's water, so hard tap water doesn't get more cal-mag than it needs.

## ADDED Requirements

### Requirement: Starting water PPM
The visitor SHALL be able to enter their starting water PPM (500 scale), 12 by default for RO or distilled
water. It SHALL be added to every week's estimated PPM.

#### Scenario: Tap water
- **WHEN** the starting PPM is 200
- **THEN** every week's estimate is 188 higher than with the default of 12

### Requirement: Water card
The page SHALL show the water's approximate calcium (starting PPM × 0.52) and magnesium (starting PPM × 0.17),
and how much the cal-mag product could be reduced: the smaller of calcium ÷ the product's calcium PPM per mL/gal
and magnesium ÷ its magnesium PPM per mL/gal. It SHALL show its note once.

#### Scenario: Default water
- **WHEN** the starting PPM is 12
- **THEN** the card shows about 6.2 ppm calcium, 2.0 ppm magnesium, and a reduction of 0.07 mL/gal

### Requirement: Adjust cal-mag for tap water
When the visitor ticks "Adjust CALiMAGic for tap water", every week's dose of each product marked `calmag` SHALL
become its scheduled dose minus the reduction, never below 0, in this week's mix, the full chart, the estimated
PPM and the dose chart. It SHALL be off by default.

#### Scenario: Very hard water
- **WHEN** the adjustment is on and the starting PPM is 2000
- **THEN** CALiMAGic is 0 in every week, and nothing shows a negative amount
