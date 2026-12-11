# Automated Auditing

Static white-paper reading page. No installation or build is required.

Open `index.html`, or serve this folder with `python3 -m http.server 8000`.
Published at https://joshuacyang.com/automated-auditing/ through GitHub Pages
from this repository’s `main` branch, root folder.

All fonts, scripts, styles and illustrations are local. Research citations link
to external sources. Font license notices are retained in `assets/fonts/`.

## Working together

Open an issue for suggested changes, or fork this repository and submit a pull
request. Coauthors with write access can create a branch here and open a pull
request into `main`. Review changes before merging; `main` is the published page.

Edit `index.html` for the text and inline SVG figures, `style.css` for typography
and layout, `margin-audit.js` for the scrolling side investigation, and
`motion/pace.html` / `motion/pace.js` for the looping animation.
Keep tables as HTML tables and preserve citation links and section anchors.
Keep animation playback automatic with no pause or replay buttons.

Preview locally, check desktop and mobile layouts, and run `git diff --check`
before submitting. If you change a stylesheet or script, update its `?v=` value
in the HTML so returning readers receive the new version.

## Manuscript sync

Content reflects the collaborative Main draft checked on December 11, 2026,
including its proposed text. The site uses the latest “After” figures: Figure 1
v53, Figure 2 v72, and Figure 3 v19, stored in `assets/figures/`. Figures 1 and 3
use the manuscript’s rendered PNGs to preserve font metrics across browsers;
Figure 2’s SVG embeds its font. Editorial comparison labels and superseded
“Before” figures are omitted. Table 1 keeps its web-specific caption because
the site uses explicit status symbols rather than the draft’s shading scale.
