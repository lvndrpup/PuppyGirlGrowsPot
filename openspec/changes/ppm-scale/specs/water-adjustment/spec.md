## ADDED Requirements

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
