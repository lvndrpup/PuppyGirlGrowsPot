# Design

## Context

Research for issue #3 (December 2026) compared manufacturer and grower-guide pH advice by medium. Checked
against the sources themselves:

| Source | Says |
|---|---|
| [Grodan Grow Guide, ch. 6](https://www.grodan101.com/siteassets/downloads/grow-guide/chapter-6---growing-in-grodan-products.pdf) (2024) | Feed EC 1.5 mS/cm or more at pH 5.5–6.5. Runoff 5–15% in veg, 15–25% in flower. |
| [Grodan: saturating starter plugs](https://editserver.grodan.com/en-usa/blog/saturating-starter-plugs-for-successful-root-development) (2024) | Soak plugs and cubes in solution at EC 1.5+ and pH 5.5. |
| [CANNA UK: run-to-waste on inert substrates](https://www.canna-uk.com/articles/using-run-waste-systems-inert-substrates) (2007) | Mix the feed at pH 5.5–5.8; keep the tank between 5.2 and 6.2. |
| [CANNA COCO](https://www.canna-uk.com/canna-coco) | Coco feed at pH 5.2–6.2. |
| [GH Flora Series Expert Drain To Waste chart](https://cdn.shopify.com/s/files/1/0670/9487/2241/files/General_Hydroponics_Floraseries_Drain_to_Waste_Feed_Chart.pdf?v=1736569846) | pH 5.5–6.5 for "soil, soilless, coco or hydroponic". Runoff 5–25%. |

## Decisions

### Media are their own data, not a factor on the schedule
Medium knowledge (pH, runoff) is the same whatever the brand, so it lives once in `site/data/media.json`, keyed
by id:

```json
{ "rockwool": { "name": "Rockwool", "phTarget": [5.5, 6.0], "confidence": "high",
    "sources": [{ "label": "...", "href": "https://..." }],
    "notes": [{ "text": "...", "href": "https://..." }] } }
```

A line lists the media it suits, first = default: `"media": ["rockwool", "coco", ...]`. The line's `medium` and
`phTarget` go: pH now comes from the medium only. Doses stay as the line has them for every medium: no manufacturer
publishes per-medium factors for the Flora series, so a factor would be invented.

### pH per medium
| Medium | pH | Confidence | Why |
|---|---|---|---|
| Rockwool | 5.5–6.0 | high | Inside Grodan's and GH's 5.5–6.5, centred on CANNA's 5.5–5.8 mix and Grodan's 5.5 soak |
| Coco coir | 5.5–6.2 | high | Where CANNA's 5.2–6.2 and GH's 5.5–6.5 overlap |
| Clay pebbles | 5.5–6.5 | medium | GH's range for any medium; no pebble-specific source |
| Water culture (DWC / NFT) | 5.5–6.5 | medium | GH's range for any medium; no system-specific source checked |

Soil is left out: no sourced range found.

### The pH note is generated
"Target pH ..." was free text in the line's notes, so it could drift from the data. The page now writes it from
the medium's `phTarget`.

### Autoflower or photoperiod
The line's two week-plan notes move into `weekPlan: { "auto": "...", "photo": "..." }`; the "adjustments in effect" list
shows the one for the visitor's choice. The wording is unchanged. GH's chart says to repeat grow week 2 or 3 for extra growth;
the line says week 4. That is grow advice, so it is left for Lavender (issue #3).

### Settings
`medium` (one of the line's media, else its first) and `style` (`auto` by default, or `photo`) are saved with
the other settings.

### Fail loudly
`media.json` failing to load, or a line naming a medium that isn't in it, shows the data error message, and
`tests/data.test.js` fails on it.

## Risks / Trade-offs
- Visitors who mixed at 6.0–6.2 for rockwool will now be told 5.5–6.0. That is the point of the change.
- A second fetch on load (`media.json`); cached offline like the line files.
