# Automated Auditing

Static white-paper reading page. No installation or build is required.

Open `index.html`, or serve this folder with `python3 -m http.server 8000`.
Custom domain: https://automatedauditing.ai/ (DNS setup required before it serves the site).
Published through GitHub Pages
from this repository’s `main` branch, root folder.

All fonts, scripts, styles and illustrations are local. Research citations link
to external sources. Font license notices are retained in `assets/fonts/`.

## Working together

Open an issue for suggested changes, or fork this repository and submit a pull
request. Coauthors with write access can create a branch here and open a pull
request into `main`. Review changes before merging; `main` is the published page.

Edit `index.html` for the text and inline SVG figures, `style.css` for typography
and layout, `margin-audit.js` for the scrolling side investigation, and
`illustrations.js` for the six inline animations. Each scene uses a local
sheet of 360 × 156 pixel tiles in `motion/scenes/` with ten columns at 24 fps.
Use the scene name, language and theme in its filename. Include the final
frame at the duration given by `data-seconds`. It doubles as the reduced
motion illustration. Bump the illustrations.js version when replacing art.
Keep tables as HTML tables and preserve citation links and section anchors.
Keep animation playback automatic with no pause or replay buttons.

Preview locally, check desktop and mobile layouts, and run `git diff --check`
before submitting. If you change a stylesheet or script, update its `?v=` value
in the HTML so returning readers receive the new version.

## Manuscript sync

Content reflects the current collaborative Main draft, including its proposed
text, the revised example auditing scopes, and the auditor manipulation appendix.
Preserve the original web figure design: inline SVG, pixel typography, theme
colours and diagram geometry. At widths up to 650 CSS pixels, each figure uses its vertical
SVG in the same figure element. Keep both layouts and their labels in
`i18n/figures-zh.json` in sync. The mobile plot uses the original method IDs
and names via `mobile-map.js`. Run `python3 scripts/build-zh.py` and
`python3 scripts/verify-zh.py` after edits. Keep tables as row-and-column HTML tables on every
screen size; do not convert them into cards or stacked labelled entries. Mobile
body text is 16 px. Draft syncs update content without redesigning these elements.
Editorial Before/After comparisons are omitted. Table 1 keeps its web-specific
caption because the site uses explicit status symbols.

## Simplified Chinese edition

`zh.html` contains the complete Simplified Chinese edition with native translated
figures and an understated English / 中文 switch. Translation sources, terminology
references, source-version checks and maintenance instructions are in
[i18n/README.md](i18n/README.md). Keep both editions synchronized when editing the paper.

## English introduction

The introductory scenes and credits are in `index.html`. The scroll timing and
artwork paths are in `story.js`. Each image in `motion/story/` contains ten
frames per row. Use `story.css` for the introduction and reading layout,
and `reader.js` for the collapsed contents and simplified figure controls.
The source manuscript stays in `main`. The Chinese build omits elements
marked `data-english-only`. Link to `/#reader` to skip the introduction.
