# Spec Delta

## ADDED Requirements

### Requirement: Soil pH
Soil SHALL be a medium with a feed pH range of 5.8–6.2 and low confidence, citing CANNA's TERRA range and General
Hydroponics' chart. Every General Hydroponics line SHALL list it.

#### Scenario: Mixing for soil
- **WHEN** the visitor picks soil on a General Hydroponics line
- **THEN** the pH step in tonight's mix reads "now pH to 5.8–6.2", and every amount stays the same

#### Scenario: Soil's confidence
- **WHEN** the medium is soil
- **THEN** the adjustments list shows pH 5.8–6.2, says it is a low-confidence range, and links both sources
