# Automated Auditing

Static white-paper reading page. No installation or build is required.

Open `index.html`, or serve this folder with `python3 -m http.server 8000`.
For GitHub Pages, publish this folder as a new repository and select the main
branch, root folder, in the repository's Pages settings.

All fonts, scripts, styles and illustrations are local. Research citations link
to external sources. No analytics, backend, credentials or draft-source files
are included. The font license notices are retained in `assets/fonts/`.

## Working together

Open an issue for suggested changes, or fork this repository and submit a pull
request. Coauthors with write access can create a branch here and open a pull
request into `main`. Review changes before merging; `main` is the published page.

Edit `index.html` for the text and inline SVG figures, `style.css` for typography
and layout, and `motion/pace.html` / `motion/pace.js` for the looping animation.
Keep tables as HTML tables and preserve citation links and section anchors.
Keep animation playback automatic with no pause or replay buttons.

Preview locally, check desktop and mobile layouts, and run `git diff --check`
before submitting. If you change a stylesheet or script, update its `?v=` value
in the HTML so returning readers receive the new version.
