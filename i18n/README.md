# Simplified Chinese edition

The Chinese reader uses the December 14 translation and the live English byline.
The two releases have different appendix numbering. Keep citation targets and tables in
`zh-layout.html` aligned with the numbered paragraphs in `zh-Hans.txt`.
The translated edition uses 审计智能体 as its headline and defines 自动化审计 in the introduction.
The existing English block export is a reference for the earlier edition.

Edit the prose in `zh-Hans.txt`, preserving paired markup tokens. The builder
uses the inline elements in each layout block in document order. Entries in
`reference-blocks.json` retain original titles and links in the layout.
Edit the animation text in `story-zh.json`, figure labels in `figures-zh.json`,
and glossary in `terminology.html`. Run `python scripts/refresh-assets.py`,
`python scripts/build-zh.py` and `python scripts/verify-zh.py`. When the font
needs new characters, run `python scripts/subset-cjk.py path/to/NotoSansSC.ttf`
and refresh the font version in style.css before rebuilding.
