# volume-scaling Specification

## Purpose

Turns per-gallon doses into the amounts for the grower's actual reservoir or watering can.

## Requirements

### Requirement: Quick volumes and my bucket
The visitor SHALL be able to pick 1 L, 1 US gallon, 5 US gallons, or their own bucket size, entered in litres
or US gallons (3.5 gal by default). Every amount shown SHALL be in mL for that volume, with 1 US gallon =
3.78541 L. Changing the bucket size while it is picked SHALL update the amounts.

#### Scenario: One gallon
- **WHEN** the volume is 1 US gallon
- **THEN** each amount equals the schedule's mL/gal dose

#### Scenario: One litre
- **WHEN** the volume is 1 L
- **THEN** each amount equals the mL/gal dose ÷ 3.78541

### Requirement: Bad volume input
An empty, zero, negative or non-numeric bucket size SHALL keep the last good size, and the page SHALL never show
NaN or a negative amount.

#### Scenario: Cleared bucket field
- **WHEN** the visitor clears the bucket field
- **THEN** amounts stay at the last good bucket size

### Requirement: Remembered
Volume, unit, bucket size, intensity, strength and the chosen week SHALL be saved in the browser with the other
settings. A first visit SHALL start at light intensity, 100% strength and 1 L.

#### Scenario: Coming back
- **WHEN** the visitor sets 5 gal and reloads
- **THEN** the volume is still 5 gal
