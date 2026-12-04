## ADDED Requirements

### Requirement: CANNA AQUA
The site SHALL offer CANNA AQUA from CANNA's official US chart (V26.06), with its doses in mL per US gallon as printed, and targets of CANNA's EC total × 500 ± 100 ppm. Its media SHALL be rockwool, clay pebbles and DWC / NFT.

#### Scenario: Picking CANNA AQUA
- **WHEN** the visitor picks CANNA AQUA, at bloom week 4, with water at 100 ppm
- **THEN** tonight's mix lists AQUA FLORES A and B at 12.9 mL/gal each and PK 13/14 at 5.7 mL/gal, and the estimate is on target (1150–1350 ppm)

#### Scenario: The chart changes
- **WHEN** a dose or target in the line no longer matches `tests/fixtures/canna-aqua-2026-12-03.json`
- **THEN** `node --test` fails
