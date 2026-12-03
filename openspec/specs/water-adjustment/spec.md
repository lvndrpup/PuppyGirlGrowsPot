# water-adjustment Specification

## Purpose

Accounts for minerals already in the grower's water, so hard tap water doesn't get more cal-mag than it needs.

## Requirements

### Requirement: Starting water PPM
The visitor SHALL be able to enter their starting water PPM (500 scale), 12 by default for RO or distilled
water. It SHALL be added to every week's estimated PPM.

#### Scenario: Tap water
- **WHEN** the starting PPM is 200
- **THEN** every week's estimate is 188 higher than with the default of 12

### Requirement: Water card
The water card SHALL sit right after the feed settings, with quick picks for RO (12), soft tap (100) and hard tap
(300) water marked as rough guides. It SHALL say roughly how much calcium (starting PPM × 0.52) and magnesium
(starting PPM × 0.17) the water already has, as estimates.

#### Scenario: Default water
- **WHEN** the starting PPM is 12
- **THEN** the card says the water has roughly 6 ppm calcium and 2 ppm magnesium

### Requirement: Cal-mag reduction
The reduction for each cal-mag product SHALL be the smaller of (starting PPM × 0.52) ÷ its calcium PPM per
mL/gal and (starting PPM × 0.17) ÷ its magnesium PPM per mL/gal. The water card SHALL show it while the
adjustment is on.

#### Scenario: Default water, adjustment on
- **WHEN** the starting PPM is 12 and the adjustment is on
- **THEN** the card says CALiMAGic is cut by 0.07 mL per gallon

### Requirement: Adjust cal-mag for tap water
When the visitor ticks the hard tap water adjustment, every week's dose of each product marked `calmag` SHALL
become its scheduled dose minus the reduction, never below 0, in this week's mix, the full chart, the estimated
PPM and N-P-K. It SHALL be off by default.

#### Scenario: Very hard water
- **WHEN** the adjustment is on and the starting PPM is 2000
- **THEN** CALiMAGic is 0 in every week, and nothing shows a negative amount
