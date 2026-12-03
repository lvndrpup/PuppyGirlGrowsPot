## ADDED Requirements

### Requirement: Watering
The "how you grow" card SHALL offer "drain to waste" (the default) or "recirculating", remembered in the browser. The choice SHALL add a one-line summary to "Adjustments in effect" and its sourced tips to the grow notes. A medium that is always recirculating (DWC / NFT) SHALL hide the choice and use recirculating. Doses SHALL NOT change with watering.

#### Scenario: Drain to waste
- **WHEN** the visitor grows in rockwool with "drain to waste"
- **THEN** the grow notes say to let 5–25% run off and to give plain pH-adjusted water once a week, each with a source link

#### Scenario: DWC
- **WHEN** the visitor picks DWC / NFT
- **THEN** the watering choice is hidden and the notes give the recirculating tips
