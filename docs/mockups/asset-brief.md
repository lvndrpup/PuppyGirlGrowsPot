# Asset brief: icons, stickers and decals for PuppyGirl Grows Pot

Paste the prompt below into Gemini. Put what comes back in `docs/mockups/assets-inbox/`; Claude picks, trims and
optimises the ones that get used before anything goes into `site/`. The look it has to match is "Blend" in the
Lavender teal palette (`docs/mockups/feed-prototype.html`, design.md "Look").

## Prompt for Gemini

> Make a set of small web graphics for a cute, cosy, old-web style site called **PuppyGirl Grows Pot**: a
> hydroponic nutrient feeding calculator people use on their phones while mixing a bucket of plant food.
>
> **The look:** soft pastel shapes with a **thick dark-violet outline (#35296e)** and a **flat, hard offset
> shadow in teal (#3fb3a6)** down and to the right, like a sticker sitting on the page. Flat colour, no gradients
> except a tiny white gloss highlight, no soft blurry shadows. Think 2000s personal-website charm, but clean.
>
> **Palette only** (plus white and transparency): ink #35296e, teal #3fb3a6, soft teal #b8ebe4, lavender
> #a391f7, deep lavender #7a5ce6, pale lilac #e2d8ff, page lilac #eee8ff, mint #63d7be, pink #ff9fc8,
> deep pink #c2307a.
>
> **Rules:** one puppy or paw motif per item at most. No words or letters on anything. No emoji style. No brand
> logos, no real product bottles or labels, no realistic cannabis leaves, no smoking imagery, no photos.
> Readable when small. Every item a **separate PNG with a transparent background** (SVG too if you can), named
> exactly as listed, all in the same style as each other.
>
> 1. **Grow-phase icons**, 64×64 and 128×128, one per phase of a plant's life:
>    `phase-seedling` (sprout with two leaves in a rockwool cube), `phase-early-growth`, `phase-late-growth`
>    (bushier), `phase-early-bloom` (first small buds), `phase-mid-bloom`, `phase-late-bloom` (heavy buds),
>    `phase-ripen` (buds with a little sparkle), `phase-flush` (a clean water drop). Use mint for growth phases
>    and pink for bloom phases, so the two stages read apart at a glance.
> 2. **Small UI icons**, 32×32 and 64×64, simple enough to read at 20 px beside a heading. One per section
>    of the page: `icon-calendar` (pick a week), `icon-bucket` (feed, and the "my bucket" size),
>    `icon-water-tap` (your water), `icon-beaker` (tonight's mix), `icon-npk` (three small stacked
>    granules or drops in mint, lavender and orange, for N-P-K), `icon-chart` (a small rising line chart),
>    `icon-ingredients` (two or three plain unlabelled nutrient bottles together), `icon-sparkle` (coming
>    later), `icon-notebook` (grow notes). And for inside the page: `icon-ph-drop` (the "now pH" step),
>    `icon-check` (ticked off), `icon-paw`, `icon-gauge`, `icon-arrow-up` and `icon-arrow-down` (over and
>    under target), `icon-party` (a tiny confetti burst for "all in!").
> 3. **Stickers** with a white die-cut border, about 256×256: `sticker-space-puppy` (a small puppy in a
>    round space helmet tending a seedling in a rockwool cube), `sticker-paw-heart`, `sticker-rockwool-cube`
>    (a cute cube with a sprout), `sticker-moon-and-stars`, `sticker-water-drop-friend`, `sticker-bucket`.
> 4. **Dividers and decals:** `divider-paw-trail` and `divider-stars` (800×24, repeat seamlessly left to
>    right), and `washi-tape` strips in lavender, teal and pink (200×40, slightly torn ends).
> 5. **Background tiles**, 64×64, repeating seamlessly: `tile-dots-lilac` (soft lavender dots on #eee8ff),
>    `tile-stars-lilac` (tiny teal and lavender stars on #eee8ff), `tile-grid-lilac` (faint grid on #eee8ff).
> 6. **Mascot**, 512×512: `mascot-space-puppy`, the same character as the sticker, waving, for the "page not
>    found" page and link previews.

## Prompt for the top-up card icon

> Make one small web icon, `icon-topup`, in the same sticker style as the rest of the set: soft pastel flat
> shapes, a **thick dark-violet outline (#35296e)**, a **flat hard teal offset shadow (#3fb3a6)** down and to the
> right, a white die-cut border, flat colour with only a tiny white gloss highlight. It sits beside the heading
> "top up a reservoir" on a hydroponic feeding calculator, so it must read at 20 px.
>
> **Subject:** a plain, wide, part-full reservoir tub seen slightly from the front, with a clear fill line about
> two-thirds up, and a single water drop (soft teal #b8ebe4 with a mint #63d7be edge) falling into it from above,
> with a small upward arrow or a little "+" splash in lavender #a391f7 to say "adding more". Tub in pale lilac
> #e2d8ff with deep lavender #7a5ce6 for its rim.
>
> **Palette only** (plus white): ink #35296e, teal #3fb3a6, soft teal #b8ebe4, lavender #a391f7, deep lavender
> #7a5ce6, pale lilac #e2d8ff, mint #63d7be, pink #ff9fc8.
>
> **Rules:** no face, no eyes, no mouth, no characters. No words, letters or numbers. No brand logos, no product
> bottles, no plants. No gradients, no soft shadows. One centred object on a plain white background, square,
> 1024×1024.

## Limits that matter on our side

- Neocities' free plan serves png, gif, svg, webp and ico, so all of these work.
- Each file should stay under about 50 KB so the page stays fast on phone data; Claude will compress what we keep.
- No text in images, so nothing needs a text alternative beyond a short description.
- The page has no emojis now; these icons go where the section titles and steps had them.
- No 88×31 buttons for now; the footer stays plain.
- Only use what Gemini's terms let you publish, and keep this prompt with the files so we know where they came
  from.

## What came back and what's used
Meshy turned the Gemini sheet into 38 separate 1024×1024 PNGs on white (kept outside the repo, too big to commit).
The nine section-title icons are in `site/icons/icon-*.png`, made with
`powershell -File docs/mockups/cut-icon.ps1 <in.png> <out.png> 64`: it removes the white page around the outline,
trims, and saves a square transparent PNG (Windows' built-in imaging, nothing to install). Add `-Wide` to keep
the trimmed shape, with the size as the width: that made `tape-*.png` (240 wide) and the first `divider-stars.png` (480 wide; now 960 wide, cut from `Meshy_AI_divider_stars.png` at its own proportions).
Also used: `sticker-moon.png` (footer) and `icon-party.png` ("all in!"), both 128 px. The moon was later swapped
for a version with the face removed, and `icon-watering-can.png`, `icon-rockwool.png` and `icon-water-drop.png`
replaced the bucket, the leaf and the tap (Meshy, on a grey page with specks, which the script also cuts; a WebP
source needs converting to PNG first). `icon-topup.png` came from the top-up prompt above. The phase icons, other
stickers, mascot, paw divider and tiles aren't used yet; the star tile is too busy behind the cards.
