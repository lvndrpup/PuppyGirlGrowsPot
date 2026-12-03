## ADDED Requirements

### Requirement: Top up a reservoir
The page SHALL offer a top-up helper: how much is left in the reservoir, its PPM now in the meter's scale, and how
much water is being added, in tonight's volume unit. It SHALL scale this week's line bottles by one factor so the
whole reservoir lands at the middle of this week's target, counting the added water at the starting water PPM.
Every-fill extras SHALL be dosed for the
added water only.

#### Scenario: Topping up
- **WHEN** 2 gal are left at 300 ppm, 3 gal of 12 ppm water go in, and this week's target is 400–500
- **THEN** each line bottle is this week's mL per gallon × the same factor × 5 gal, and the reservoir lands at about 450

#### Scenario: Already strong enough
- **WHEN** the reservoir would land at or above the middle of the target with plain water
- **THEN** it says to add plain water and shows where the reservoir lands

#### Scenario: Missing numbers
- **WHEN** any of the three numbers is empty or not a number, or nothing is left and nothing is added
- **THEN** it asks for all three and shows no doses

### Requirement: Top-up warning
The top-up helper SHALL say that topping up can't fix an unbalanced reservoir and that a full change is due every
so often.

#### Scenario: Warning shown
- **WHEN** the top-up card is on the page
- **THEN** it carries the warning, whatever the numbers
