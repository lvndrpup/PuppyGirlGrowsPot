# Spec Delta

## ADDED Requirements

### Requirement: Soft water needs cal-mag
When the starting water is below 200 on the 500 scale (EC 0.4) and the line has cal-mag products but all of them
are switched off, the water card SHALL say soft water needs cal-mag, with a link to CANNA's source. It SHALL NOT
change any switch, dose, target or estimate.

#### Scenario: RO water, cal-mag off
- **WHEN** the starting PPM is 12 and CALiMAGic is switched off
- **THEN** the water card says soft or RO water needs cal-mag, links the source, and CALiMAGic stays off

#### Scenario: Cal-mag on
- **WHEN** the starting PPM is 12 and CALiMAGic is switched on
- **THEN** the water card shows no cal-mag warning

#### Scenario: Hard tap water
- **WHEN** the starting PPM is 300 and CALiMAGic is switched off
- **THEN** the water card shows no cal-mag warning
