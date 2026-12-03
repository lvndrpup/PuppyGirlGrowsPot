# charts Specification

## Purpose

Shows the whole grow at a glance: where each week's mix sits against its target, and how N, P and K shift.

## Requirements

### Requirement: Week chart picks the week
The page SHALL chart every week, grouped under GROW and BLOOM labels with the phase names (seedling, early,
late, ripen, flush and so on) under the week numbers. Each week SHALL show its PPM target range and the
estimated PPM of the visitor's mix, with a ▲ or ▼ marker when the estimate is above or below the target.
Tapping a week, or pressing Enter or Space on it, SHALL select it. Bars SHALL use one colour, so colour never
means both "stage" and "off target".

#### Scenario: Jumping ahead
- **WHEN** the visitor taps bloom week 5 while on grow week 2
- **THEN** bloom week 5 is selected and tonight's mix shows its doses

#### Scenario: Toggling a product
- **WHEN** the visitor switches a product off
- **THEN** the estimated bars drop where that product had a dose

### Requirement: N-P-K through the grow
The page SHALL chart the estimated N, P₂O₅ and K₂O of the visitor's mix for every week, with the selected week
marked and a legend. Tapping a week on it SHALL select that week.

#### Scenario: Strength nudge
- **WHEN** the visitor nudges the strength to 120%
- **THEN** every point on the N-P-K chart is 1.2 times what it was

### Requirement: No chart library
The charts SHALL be drawn by the site's own code, with no chart library.

#### Scenario: Offline
- **WHEN** the page is opened offline after an earlier visit
- **THEN** both charts still draw
