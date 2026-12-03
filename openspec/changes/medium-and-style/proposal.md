# Proposal

## Why

The GH line says it is for rockwool, but its pH target is still the coco range (5.8–6.2). Lavender asked in
issue #3 for a sourced rockwool pH. The page also can't say anything about other media or about autoflowers vs
photoperiod plants, beyond two fixed notes.

## What Changes

- **Media as data.** A brand-independent `site/data/media.json` holds, per growing medium, its feed pH range, how
  sure we are of it, where it comes from, and sourced notes (runoff, soaking cubes). Each line lists the media it
  suits in a `media` field, replacing the single `medium` and the line's own `phTarget`.
- **Rockwool pH 5.5–6.0.** Inside Grodan's and GH's 5.5–6.5 and around CANNA's 5.5–5.8 mixing range.
- **Medium picker.** The visitor picks rockwool, coco, clay pebbles or water culture (DWC / NFT); the pH step,
  the pH note and the medium notes follow, each with its source. Remembered in the browser.
- **Autoflower or photoperiod picker.** Shows the matching week-plan note from the line.
- **"Adjustments in effect"** lists what the medium and style changed, with sources and how sure we are.

## Out of scope

- Doses. No dose, PPM factor or PPM target changes. GH's drain-to-waste chart runs at about half the line's PPM
  targets; whether to switch is Lavender's call (noted on issue #3).
- Per-medium dose factors: they would invent doses no manufacturer publishes.
- Soil: no sourced pH range found yet.
- System schedules (recirculating vs drain-to-waste) and other brands (#1), extras (#2).
