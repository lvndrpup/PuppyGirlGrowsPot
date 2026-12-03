# nutrient-toggles Specification

## Purpose

Lets a grower leave out products they don't use, so the mix, PPM estimate and charts match their real setup.

## Requirements

### Requirement: Switch any product on or off
Every product in the line SHALL have an on/off switch, shown in mixing order with its colour. A product that is
off SHALL be left out of this week's mix, the full chart, the legend, the mixing order, the estimated PPM, the N-P-K
and the charts.

#### Scenario: Turning Armor Si off
- **WHEN** the visitor switches Armor Si off
- **THEN** it disappears from the mix, the full chart and N-P-K, and every week's estimated PPM drops by its dose × 18

### Requirement: Defaults
A first-time visitor SHALL see each product as its line file's `on` value says. For General Hydroponics,
Floralicious Plus and Purpinator SHALL start off and every other product on.

#### Scenario: First visit
- **WHEN** someone opens the page with no saved settings
- **THEN** Floralicious Plus and Purpinator are off and the other eight products are on

### Requirement: Choices remembered
The page SHALL save each visitor's on/off choices, per line, in the browser, and restore them on the next visit.
Saved choices for products a line no longer has SHALL be ignored; products new to a line SHALL take their default.
Unreadable saved settings SHALL fall back to the defaults without an error.

#### Scenario: Coming back
- **WHEN** the visitor switches Purpinator on and reloads the page
- **THEN** Purpinator is still on

#### Scenario: Corrupt storage
- **WHEN** the saved settings are not valid JSON
- **THEN** the page loads with the defaults
