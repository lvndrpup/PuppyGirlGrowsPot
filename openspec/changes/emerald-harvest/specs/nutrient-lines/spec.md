## ADDED Requirements

### Requirement: Emerald Harvest
The site SHALL offer Emerald Harvest's 2-part (Cali Pro) and 3-part (Grow Micro Bloom) series from Emerald Harvest's own mL per US gallon chart, as printed, for every medium. They SHALL show no PPM target.

#### Scenario: 3-part at mid flower
- **WHEN** the visitor picks Emerald Harvest Grow Micro Bloom at bloom week 4
- **THEN** tonight's mix lists Micro 5, Grow 2, Bloom 10, Emerald Goddess 10, King Kola 12 and Honey Chome 8 mL/gal, Micro first

#### Scenario: The chart changes
- **WHEN** a dose in either line no longer matches its fixture in `tests/fixtures/`
- **THEN** `node --test` fails
