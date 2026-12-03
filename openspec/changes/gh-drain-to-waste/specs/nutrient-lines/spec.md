## ADDED Requirements

### Requirement: GH's drain-to-waste chart
The nutrients picker SHALL offer General Hydroponics' "Flora Series Simple Drain To Waste" chart as its own line, labelled as GH's chart and not tested here, with the PDF linked. Its doses SHALL equal the chart as pinned in `tests/fixtures/`. CALiMAGic SHALL start off, as GH adds it only for coco or reverse osmosis water. Its targets SHALL follow its own doses (`targetsFromSchedule`), and its notes SHALL say so in plain words, without comparing against GH's printed totals.

#### Scenario: Picking GH's chart
- **WHEN** the visitor picks "General Hydroponics Flora · GH's drain-to-waste chart" and week B6
- **THEN** tonight's mix lists FloraMicro 4 mL/gal, FloraBloom 8 mL/gal, Liquid KoolBloom 2.5 mL/gal and Floralicious Plus 1 mL/gal, and the gauge says "on target"
