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

### Requirement: Meter scale
The water card SHALL offer the meter's scale: 500, 700 or EC, remembered in the browser, 500 by default. Each
line's data SHALL say its targets are on the 500 scale, and the data check SHALL fail otherwise. Doses SHALL NOT
change with the scale.

#### Scenario: Default
- **WHEN** a visitor arrives with nothing saved
- **THEN** the meter scale is 500 and every number reads as before

#### Scenario: Remembered
- **WHEN** the visitor picks EC and comes back later
- **THEN** the scale is still EC

### Requirement: Readings in the meter's scale
Every PPM target and estimate on the page, in the copied mix text and on the water card SHALL show in the chosen
scale: 700 is the 500-scale value × 1.4 in whole ppm, and EC is the 500-scale value ÷ 500 in mS/cm to two
decimals. The starting water SHALL be typed and shown in the chosen scale and stored on the 500 scale. N-P-K
SHALL stay in mg/L.

#### Scenario: 700-scale meter
- **WHEN** the scale is 700 and this week's target is 400–500 on the 500 scale
- **THEN** the target shows as 560–700 ppm

#### Scenario: EC meter
- **WHEN** the scale is EC and the estimate is 473 on the 500 scale
- **THEN** the estimate shows as 0.95 EC

#### Scenario: Starting water in the meter's scale
- **WHEN** the scale is 700 and the visitor types 140 as their starting water
- **THEN** it is stored as 100 on the 500 scale, and the doses match 100 on the 500 scale

### Requirement: Soft water needs cal-mag
When the starting water is below 200 on the 500 scale (EC 0.4) and the line has cal-mag products but all of them
are switched off, the water card SHALL say soft water needs cal-mag, with links to CANNA's and GH's sources. It SHALL NOT
change any switch, dose, target or estimate.

#### Scenario: RO water, cal-mag off
- **WHEN** the starting PPM is 12 and CALiMAGic is switched off
- **THEN** the water card says soft or RO water needs cal-mag, links both sources, and CALiMAGic stays off

#### Scenario: Cal-mag on
- **WHEN** the starting PPM is 12 and CALiMAGic is switched on
- **THEN** the water card shows no cal-mag warning

#### Scenario: Hard tap water
- **WHEN** the starting PPM is 300 and CALiMAGic is switched off
- **THEN** the water card shows no cal-mag warning
