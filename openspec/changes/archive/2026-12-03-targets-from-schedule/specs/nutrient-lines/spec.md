## ADDED Requirements

### Requirement: Targets that follow the schedule
A line MAY give `targetsFromSchedule`, a percent. Each week's PPM target SHALL then be the estimated PPM of that week's schedule for the chosen feed, at 100% strength with the line's default bottles and no starting water, plus or minus that percent, rounded to the nearest 10 ppm. A week whose schedule adds no PPM SHALL keep the target written in the line's file. Lines without it SHALL use their written targets.

#### Scenario: Flora feed by the book
- **WHEN** the visitor picks General Hydroponics Flora, medium, week B6, at 100% with RO water and the default bottles
- **THEN** the gauge says "on target"

#### Scenario: Flush week
- **WHEN** the visitor picks the Flora flush week
- **THEN** the target is the file's 0–200

#### Scenario: Stronger feed, higher target
- **WHEN** the visitor switches the Flora feed from light to aggressive
- **THEN** each week's target rises with the aggressive schedule's estimate
