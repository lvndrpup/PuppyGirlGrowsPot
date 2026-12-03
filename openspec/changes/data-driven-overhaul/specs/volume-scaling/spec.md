# Spec Delta

## Purpose

Turns per-gallon doses into the amounts for the grower's actual reservoir or watering can.

## ADDED Requirements

### Requirement: Volume in litres or US gallons
The visitor SHALL be able to enter a volume in litres or US gallons, with 1 US gallon = 3.78541 L, and every
amount shown SHALL be in mL for that volume. Changing one field SHALL update the other.

#### Scenario: One gallon
- **WHEN** the volume is 1 US gallon
- **THEN** each amount equals the schedule's mL/gal dose

#### Scenario: One litre
- **WHEN** the volume is 1 L
- **THEN** each amount equals the mL/gal dose ÷ 3.78541

### Requirement: Bad volume input
An empty, zero, negative or non-numeric volume SHALL be treated as the default of 1 L, and the page SHALL never
show NaN or a negative amount.

#### Scenario: Cleared field
- **WHEN** the visitor clears the volume field
- **THEN** amounts are shown for 1 L

### Requirement: Remembered
Volume, unit, intensity and the chosen week SHALL be saved in the browser with the other settings. A first visit
SHALL start at light intensity and 1 L.

#### Scenario: Coming back
- **WHEN** the visitor sets 5 gal and reloads
- **THEN** the volume is still 5 gal
