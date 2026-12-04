## MODIFIED Requirements

### Requirement: Extras from data
Extras SHALL be described once in `site/data/extras.json`, usable with every line, each with a dose in mL per US
gallon or per week label (`byWeek`), `perFill` or `asNeeded`, the stages it's used in, a mixing slot, a note and a
source link. An extra MAY give a label density and analysis, and then counts toward N-P-K. An extra's id SHALL NOT
match a product id in any line.

#### Scenario: A clash
- **WHEN** an extra has the same id as a line's product
- **THEN** `node --test` fails

#### Scenario: Purpinator by week
- **WHEN** the visitor switches Purpinator on, with 1 gal of water, at bloom week 6
- **THEN** tonight's mix lists Purpinator at 20 mL and it counts toward the PPM estimate and N-P-K

## ADDED Requirements

### Requirement: Kinds of extras
Every extra SHALL have a kind: conditioner, cleaner, microbes, enzyme, additive or flush.

#### Scenario: Unknown kind
- **WHEN** an extra has no kind, or one not in that list
- **THEN** `node --test` fails

### Requirement: The bottle's own dose
Only an `asNeeded` extra MAY have no dose (`null`), when the dose is the bottle's own. The "when needed" list SHALL
say "your bottle's dose" for it, and it SHALL never be taken as 0.

#### Scenario: Water conditioner
- **WHEN** the visitor switches the water conditioner on
- **THEN** the "when needed" list shows it with "your bottle's dose" and the chloramine note

### Requirement: Extras that don't go together
An extra MAY list kinds it clashes with, each with a note. When an extra and one of those kinds are both in tonight's
fill, the note SHALL show under tonight's mix as a warning, set apart from the plain notes. It SHALL NOT switch
either bottle off; the visitor does that.

#### Scenario: Cleanse with Hydroguard
- **WHEN** Athena Cleanse and Hydroguard are both on
- **THEN** a warning under tonight's mix says not to use Cleanse with Hydroguard, as it kills its live microbes, and
  to switch one off
