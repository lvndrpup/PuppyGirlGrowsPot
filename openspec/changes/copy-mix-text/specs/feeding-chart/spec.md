# Spec Delta

## ADDED Requirements

### Requirement: Copy tonight's mix
Tonight's mix SHALL offer a button that copies the mix as plain text: a heading with the week, strength (with the
nudge only when it isn't 100%), volume and nutrient line, then one line per product in mixing order with its
amount, the pH step where the line puts it, and the estimated PPM with the week's target. It SHALL list exactly
what the checklist lists, and SHALL confirm the copy or, if the clipboard is blocked, show the text to copy by hand.

#### Scenario: Copying a mix
- **WHEN** the visitor taps "copy mix" in a week with FloraMicro 19 mL, then pH, then Rapid Start 5 mL
- **THEN** the clipboard holds the heading, "FloraMicro 19 mL", "then pH to" the medium's range, "Rapid Start 5 mL" and "≈ <estimate> ppm (target <low>–<high>)", in that order, and the button reads "copied!"

#### Scenario: Nudge in the heading
- **WHEN** the strength is medium with a +10% nudge
- **THEN** the heading shows "medium 110%"; at 100% it shows only "medium"

#### Scenario: Products not poured tonight
- **WHEN** a product is switched off, or switched on with no dose this week
- **THEN** it is not in the copied text

#### Scenario: Nothing to pour
- **WHEN** no product has a dose this week
- **THEN** the copied text is the heading and "Nothing to add this week: plain pH-adjusted water."

#### Scenario: Clipboard blocked
- **WHEN** the browser refuses clipboard access
- **THEN** the page shows the text in a selectable box and says to copy it by hand
