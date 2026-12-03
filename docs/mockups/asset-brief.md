# Asset brief: buttons, stickers and decals for PuppyGirl Grows Pot

Paste the prompt below into Gemini. Put what comes back in `docs/mockups/assets-inbox/`; Claude picks, trims and
optimises the ones that get used before anything goes into `site/`.

## Prompt for Gemini

> Make a set of small web graphics for a pastel, old-web (Neocities-style) site called **PuppyGirl Grows Pot**,
> a hydroponic nutrient feeding calculator. Tagline: "✧ your lil space puppy grower friend ✧ awrf awrf! :3".
> The tone is cute and cosy but tasteful: one puppy or paw motif per item at most, no text jokes, nothing gross.
>
> **Palette only** (plus white and transparency): lavender #a391f7, deep lavender #6d4fd8, pink #ff9fc8,
> deep pink #c2307a, mint #63d7be, ink #2d2250, cream #f8f7ff, night #241a4d.
> **Style:** clean flat shapes or crisp pixel art, thick soft outlines, a little gloss. Readable when small.
> **No** brand logos, no real product bottles or labels (General Hydroponics etc.), no realistic cannabis
> leaves or smoking imagery, no photos.
>
> Deliver each item as a **separate PNG with a transparent background** (SVG too if you can), named as listed:
>
> 1. **88×31 buttons** (exactly 88×31 px, also a 2× version at 176×62): `btn-puppygirlgrowspot` (the site's own
>    button, for others to link with), `btn-on-neocities`, `btn-grown-in-rockwool`, `btn-hydro-powered`,
>    `btn-ph-your-water`, `btn-best-viewed-on-a-phone`.
> 2. **Growth-stage icons**, 64×64 and 128×128, same style as each other: `stage-seed`, `stage-sprout`,
>    `stage-veg`, `stage-bloom`, `stage-ripen`, `stage-flush` (a water drop), `stage-harvest` (scissors).
> 3. **Small UI icons**, 32×32 and 64×64: `icon-paw`, `icon-ph-drop`, `icon-bucket`, `icon-beaker`,
>    `icon-check`, `icon-sparkle`, `icon-star`, `icon-arrow-left`, `icon-arrow-right`, `icon-settings`.
> 4. **Stickers** (with a white die-cut border), about 256×256: `sticker-space-puppy` (a small puppy in a space
>    helmet tending a seedling), `sticker-paw-heart`, `sticker-seedling-pot`, `sticker-moon-and-stars`,
>    `sticker-water-drop-friend`.
> 5. **Decals and dividers**: `divider-paw-trail` (800×24, repeatable left to right), `divider-stars` (800×24),
>    `washi-tape` strips in lavender, pink and mint (200×40).
> 6. **Background tiles** that repeat seamlessly, 64×64: `tile-stars-night` (on #241a4d), `tile-dots-cream`
>    (on #f8f7ff), `tile-grid-lavender`.
> 7. **Mascot**, 512×512: `mascot-space-puppy`, the same character as the sticker, waving, for the 404 page and
>    link previews.

## Limits that matter on our side

- Neocities' free plan serves png, gif, svg, webp and ico, so all of these work.
- Each file should stay under about 50 KB (88×31 buttons under 5 KB) so the page stays fast on phone data;
  Claude will compress what we keep.
- Anything with words on it needs a text alternative on the page, so prefer icons without text except the
  88×31 buttons.
- Only use what Gemini's terms let you publish, and keep the prompt with the files so we know where they came from.
