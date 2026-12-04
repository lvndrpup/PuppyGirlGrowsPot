## ADDED Requirements

### Requirement: Lines without PPM
A line whose maker publishes no PPM or EC SHALL say why in `noPpm`, give no week targets, and give `null` PPM factors. The page SHALL then show no PPM estimate, target or top-up for it, and SHALL show the week chart in mL per gallon and the reason in place of the gauge. It SHALL never make up a target.

#### Scenario: Picking a line without PPM
- **WHEN** the visitor picks Heavy 16
- **THEN** the week chart shows mL per gallon with no target band, tonight's mix shows Heavy 16's reason instead of the gauge, and the top-up card is hidden

#### Scenario: Back to a line with PPM
- **WHEN** the visitor then picks CANNA AQUA
- **THEN** the gauge, targets, legend and top-up card come back

#### Scenario: Copying the mix
- **WHEN** the visitor copies tonight's mix for a line without PPM
- **THEN** the text ends at the last step, with no PPM line

### Requirement: Heavy 16
The site SHALL offer Heavy 16 from Heavy 16's own Heavy Feed chart (120419), in mL per US gallon as printed, for rockwool, coco coir and clay pebbles.

#### Scenario: Bud week 4
- **WHEN** the visitor picks Heavy 16 at bloom week 4
- **THEN** tonight's mix lists Roots 1, Prime 4, Fire 3, Finish 2.5, Bud A 10 and Bud B 10 mL per gallon, in that order

#### Scenario: The chart changes
- **WHEN** a dose in the line no longer matches `tests/fixtures/heavy-16-2026-12-03.json`, or a bottle's doses no longer add up to the chart's total
- **THEN** `node --test` fails
