# growing-medium Specification

## Purpose

Fits the advice to how the visitor grows: the medium sets the pH and adds sourced tips, and the grow style picks
the week plan. Doses never change with the medium.

## Requirements

### Requirement: Media from data
Each growing medium SHALL be described once in `site/data/media.json`: a name, a feed pH range, a confidence
(`high`, `medium` or `low`), at least one source link, and notes that each carry a source link. Each nutrient line
SHALL list the media it suits in `media`, first being the default, and every id listed SHALL exist in
`media.json`.

#### Scenario: A line names a missing medium
- **WHEN** a line lists a medium that `media.json` doesn't have
- **THEN** `node --test` fails, and the page shows that the feeding data couldn't load

### Requirement: Rockwool pH
Rockwool SHALL have a feed pH range of 5.5–6.0, citing Grodan, CANNA and General Hydroponics.

#### Scenario: Mixing for rockwool
- **WHEN** the medium is rockwool
- **THEN** the pH step in tonight's mix reads "now pH to 5.5–6.0"

### Requirement: Pick a medium
The visitor SHALL be able to pick any medium the line lists. The pH step, the pH note and the medium's notes SHALL
follow the choice, which SHALL be remembered. A saved medium the line doesn't list SHALL fall back to the line's
first medium. Doses, PPM targets and the PPM estimate SHALL NOT change with the medium.

#### Scenario: Switching to coco
- **WHEN** the visitor picks coco coir
- **THEN** the pH step reads "now pH to 5.5–6.2", the grow notes show the coco notes, and every amount stays the same

### Requirement: Autoflower or photoperiod
The visitor SHALL be able to pick autoflower (the default) or photoperiod. The "adjustments in effect" list SHALL
show the line's week-plan note for that choice, and the choice SHALL be remembered.

#### Scenario: Photoperiod plants
- **WHEN** the visitor picks photoperiod
- **THEN** the adjustments list shows the line's photoperiod week plan and not the autoflower one

### Requirement: Adjustments in effect
The page SHALL list the adjustments the medium and style make (pH range, week plan), each with its source links
and, for the pH, how sure the source is.

#### Scenario: Medium-confidence pH
- **WHEN** the medium is clay pebbles
- **THEN** the list shows pH 5.5–6.5, says it is a medium-confidence range, and links its source

### Requirement: Watering
The "how you grow" card SHALL offer "drain to waste" (the default) or "recirculating", remembered in the browser. The choice SHALL add a one-line summary to "Adjustments in effect" and its sourced tips to the grow notes. A medium that is always recirculating (DWC / NFT) SHALL hide the choice and use recirculating. Doses SHALL NOT change with watering.

#### Scenario: Drain to waste
- **WHEN** the visitor grows in rockwool with "drain to waste"
- **THEN** the grow notes say to let 5–25% run off and to give plain pH-adjusted water once a week, each with a source link

#### Scenario: DWC
- **WHEN** the visitor picks DWC / NFT
- **THEN** the watering choice is hidden and the notes give the recirculating tips

### Requirement: Soil pH
Soil SHALL be a medium with a feed pH range of 5.8–6.2 and low confidence, citing CANNA's TERRA range and General
Hydroponics' chart. Every General Hydroponics line SHALL list it.

#### Scenario: Mixing for soil
- **WHEN** the visitor picks soil on a General Hydroponics line
- **THEN** the pH step in tonight's mix reads "now pH to 5.8–6.2", and every amount stays the same

#### Scenario: Soil's confidence
- **WHEN** the medium is soil
- **THEN** the adjustments list shows pH 5.8–6.2, says it is a low-confidence range, and links both sources
