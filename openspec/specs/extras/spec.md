# extras Specification

## Purpose

Adds bottles from outside the nutrient line, such as root inoculants and flushes, to any line.

## Requirements

### Requirement: Extras from data
Extras SHALL be described once in `site/data/extras.json`, usable with every line, each with a positive label dose
in mL per US gallon or a dose per week label (`byWeek`, 0 for a label it doesn't list), `perFill` or `asNeeded`, the
stages it's used in, a mixing slot, a note and a source link. An extra MAY give a label density and analysis, and then
counts toward N-P-K. An extra's id SHALL NOT match a product id in any line.

#### Scenario: A clash
- **WHEN** an extra has the same id as a line's product
- **THEN** `node --test` fails

#### Scenario: Purpinator by week
- **WHEN** the visitor switches Purpinator on, with 1 gal of water, at bloom week 6
- **THEN** tonight's mix lists Purpinator at 20 mL and it counts toward the PPM estimate and N-P-K

### Requirement: Every-fill extras
An extra that is on and dosed `perFill` SHALL appear in tonight's mix at its slot in the mixing order, measured for the
chosen volume, in the weeks whose stage it lists, and in the full chart and the PPM estimate. Its PPM SHALL be added to
each week's target too, so switching it on doesn't read as off target. Its dose SHALL NOT change with intensity, the
nudge or the tap-water cut.

#### Scenario: Hydroguard on
- **WHEN** the visitor switches Hydroguard on, with 1 gal of water
- **THEN** tonight's mix lists Hydroguard at 2 mL after the pH step, marked "PPM not counted", and the PPM estimate is unchanged

#### Scenario: Purpinator on stays on target
- **WHEN** the visitor feeds the 10-part chart by the book with Purpinator on, at bloom week 6
- **THEN** the gauge says "on target"

### Requirement: As-needed extras
An extra that is on and dosed `asNeeded` SHALL appear only in a "when needed" list under tonight's mix, with its dose
for the chosen volume, its note and its source, and SHALL NOT change the PPM estimate or the charts.

#### Scenario: FloraKleen on
- **WHEN** the visitor switches FloraKleen on, with 1 gal of water
- **THEN** the "when needed" list shows FloraKleen at 10 mL, and the mix and PPM are unchanged

### Requirement: Extras switches
Each extra SHALL have an on/off switch under "extras", off by default, remembered in the browser and the same for
every line. A bottle that moved from a line to the extras SHALL keep the switch the visitor had saved for it.

#### Scenario: Changing line
- **WHEN** Hydroguard is on and the visitor switches to another line
- **THEN** Hydroguard is still on

#### Scenario: Purpinator was on
- **WHEN** the visitor had Purpinator switched on as a GH bottle before it moved
- **THEN** the Purpinator extra is on
