# Changelog

What changed on the live site, newest first. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]
### Added
- Pick your week and get that week's mix in mixing order, measured for your water, with the PPM target and estimate.
- Switch any nutrient on or off. Floralicious Plus and Purpinator start off. Your choices are remembered.
- Works offline after one visit, and can be added to a phone's home screen.
- Link previews, icons, a 404 page, `robots.txt` and a sitemap.
- "Adjust CALiMAGic for my water" now lowers CALiMAGic every week by what your starting water already covers.

### Changed
- The calculator is now the homepage; the old schedule address redirects there.
- The site now says it is for rockwool (it used to say coco coir). Doses and pH target are unchanged.
- New look: lavender and teal, with soft pastel bubbles inside outlined old-web windows. The full 13-week chart is
  one tap away. On a computer the mouse pointer is a paw print.
- Weeks are labelled G1–G4 and B1–B9 instead of W1–W4 and W1–W9.
- No requests to other sites: Chart.js is served from the site, and Google Fonts and two unused PDF libraries are gone.

### Fixed
- The estimated PPM now includes Armor Si and Liquid KoolBloom, so it reads higher in the weeks that use them.
  The doses themselves are unchanged.
- The dose chart shows CALiMAGic's real schedule instead of one flat line.
- The water card showed its note twice.
