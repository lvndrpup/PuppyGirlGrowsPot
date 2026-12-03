# Spec Delta

## Purpose

Shows the whole grow at a glance: where the feed strength sits against its targets, and how each product ramps.

## ADDED Requirements

### Requirement: PPM chart
The page SHALL chart, for every week, the PPM target's low and high and the estimated PPM.

#### Scenario: Toggling a product
- **WHEN** the visitor switches a product off
- **THEN** the estimated PPM line drops where that product had a dose

### Requirement: Dose chart
The page SHALL chart each product that is on, in its colour, with the dose for the chosen volume for every
week, as scheduled (or tap-adjusted for cal-mag when that is on).

#### Scenario: CALiMAGic follows its schedule
- **WHEN** the adjustment is off
- **THEN** CALiMAGic's line matches its scheduled doses, including the weeks it's 0

### Requirement: Charts load from the site
The chart library SHALL be served from the site itself at a pinned version.

#### Scenario: Offline
- **WHEN** the page is opened offline after an earlier visit
- **THEN** both charts still draw
