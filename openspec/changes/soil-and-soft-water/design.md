# Design

## Context

Media live in `site/data/media.json`; a line lists the ones it suits in `media`. The water card is drawn by
`renderWater()` in `site/js/app.js`. Cal-mag products are the line products with a `calmag` field. Every
ingredient switch is saved, including untouched defaults, so the page can't tell a hand-set switch from a default.

## Goals / Non-Goals

**Goals:** soil as a sourced, low-confidence medium; a warning when soft water meets switched-off cal-mag.

**Non-Goals:** switching cal-mag on or off by medium or water; any dose change; a soil-specific feed chart.

## Decisions

### Warn, don't switch
Turning cal-mag on for soft water would overwrite switches the visitor set, because saved defaults and hand-set
switches look the same. A note can't undo anyone's choice. Rejected: a medium-based rule ("coco always"), since
CANNA's own cal-mag page decides by water, not by medium.

### Soft means below 200 on the 500 scale
CANNA's CalMag Agent page calls water soft below EC 0.4, which is 200 on the 500 scale. That makes the RO (12) and
soft tap (100) quick picks soft and hard tap (300) not. The threshold is a constant beside `WATER` in `app.js`,
with its source in a comment. It lives in the page, not `calc.js`: it changes no number.

### Soil's range
| Source | Says |
|---|---|
| [CANNA pH FAQ](https://www.canna.com.au/faq/389) | TERRA 5.8–6.2, as the pH of the substrate |
| [GH Flora chart](https://cdn.shopify.com/s/files/1/0670/9487/2241/files/General_Hydroponics_Floraseries_Drain_to_Waste_Feed_Chart.pdf?v=1736569846) | 5.5–6.5 for "soil, soilless, coco or hydroponic" |

5.8–6.2 sits inside both. Confidence is low: CANNA's figure is for the soil, not the feed water, and the common
6.0–7.0 soil advice has no primary source we found. Soil has no fixed `watering`; the visitor's pick stands.

## Risks / Trade-offs

- [A soil grower reads 5.8–6.2 as tight] → The adjustments list says it is low confidence and links both sources.
- [Hard-water growers with cal-mag off on purpose see nothing] → Intended: CANNA says hard water needs no cal-mag.

## Open Questions

- GH's CALiMAGic page reportedly says it is "highly critical" with RO, very soft water or coco. The site
  rate-limited the check. If it confirms during the build, add it as a second source on the note; the behaviour
  stays the same.
