## ADDED Requirements

### Requirement: GH's 3- and 6-part Flora charts
The nutrients picker SHALL offer General Hydroponics' Flora 3-part and 6-part weekly charts as their own lines, labelled as GH's charts with the PDFs linked, each with light, medium and aggressive feeds and every bottle on. Their doses SHALL equal the charts as pinned in `tests/fixtures/`. Their targets SHALL follow their own doses (`targetsFromSchedule`). The tested line SHALL be named as GH's Flora 10-part chart.

#### Scenario: Picking the 3-part chart
- **WHEN** the visitor picks "General Hydroponics Flora 3-part", medium, week G1
- **THEN** tonight's mix lists FloraMicro, FloraGro and FloraBloom at 2 mL/gal each and nothing else

### Requirement: Feed guide
A line MAY give a `feedGuide` sentence for each of its feeds. The page SHALL show the chosen feed's sentence under the strength chips, and nothing when the line has none.

#### Scenario: Choosing aggressive
- **WHEN** the line is a GH Flora line and the visitor picks aggressive
- **THEN** the hint under the strength chips says aggressive suits 1 watering a day or less, large pots, slow drybacks and a few large plants
