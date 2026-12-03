# extras Specification

## Purpose

Adds bottles from outside the nutrient line, such as root inoculants and flushes, to any line.

## Requirements

### Requirement: Extras from data
Extras SHALL be described once in `site/data/extras.json`, usable with every line, each with a positive label dose
in mL per US gallon, `perFill` or `asNeeded`, the stages it's used in, a mixing slot, a note and a source link. An
extra's id SHALL NOT match a product id in any line.

#### Scenario: A clash
- **WHEN** an extra has the same id as a line's product
- **THEN** `node --test` fails

### Requirement: Every-fill extras
An extra that is on and dosed `perFill` SHALL appear in tonight's mix at its slot in the mixing order, measured for the
chosen volume, in the weeks whose stage it lists, and in the full chart and the PPM estimate. Its dose SHALL NOT change
with intensity, the nudge or the tap-water cut.

#### Scenario: Hydroguard on
- **WHEN** the visitor switches Hydroguard on, with 1 gal of water
- **THEN** tonight's mix lists Hydroguard at 2 mL after the pH step, marked "PPM not counted", and the PPM estimate is unchanged

### Requirement: As-needed extras
An extra that is on and dosed `asNeeded` SHALL appear only in a "when needed" list under tonight's mix, with its dose
for the chosen volume, its note and its source, and SHALL NOT change the PPM estimate or the charts.

#### Scenario: FloraKleen on
- **WHEN** the visitor switches FloraKleen on, with 1 gal of water
- **THEN** the "when needed" list shows FloraKleen at 10 mL, and the mix and PPM are unchanged

### Requirement: Extras switches
Each extra SHALL have an on/off switch under "extras", off by default, remembered in the browser and the same for
every line.

#### Scenario: Changing line
- **WHEN** Hydroguard is on and the visitor switches to another line
- **THEN** Hydroguard is still on
