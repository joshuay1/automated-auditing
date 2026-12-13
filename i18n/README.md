# Simplified Chinese edition

The full static edition is `zh.html`; `index.html` remains the English source.
The source snapshot is the December 12 Main website sync at Git commit
`4b746c5` (translation work December 12, 2026).

## Translation scope and editorial choices

- 713 prose, heading, caption and table blocks translated, plus navigation,
  accessibility labels, three additional minor headings and the animated illustration.
- All three inline SVG figures use selectable Chinese text. Their underlying
  geometry, marker classifications and source relationships remain unchanged.
- 111 reference entries and 49 Figure 2 source entries keep original author names,
  titles and publication/version metadata for retrieval. Descriptive Figure 2
  labels are translated; the originals remain available through the English page.
- Main content preserves 372 links, 124 IDs, eight tables / 58 rows and 16 note
  references. The language links preserve a section hash without requiring JS.
- Standard technical terms retain parenthetical English at key introductions;
  terminology choices and primary Chinese usage examples are linked in the
  page's collapsible footer (`terminology.html`). This is terminology verification,
  not a new factual/legal review of the English manuscript.
- Awkward or repeated source wording is rendered as fluent Chinese without
  strengthening claims (notably block 238's repetition and block 283's incomplete
  final construction). No source research finding is changed.
- `tamper-evident` is translated descriptively as 可显现篡改, distinct from
  tamper-proof; attestation of execution is distinct from correctness of judgment.
  `scheming` uses 蓄意谋划, informed by 谋划/策略性谋划; `sandbagging` uses
  刻意压低能力表现 (the SAIF appendix uses 故意失误). These are not claims that
  all Chinese communities use a single translation.

## Rebuild and maintain

The site itself has no build/runtime dependency. These scripts maintain the
checked-in static translation. Use Python 3.10+ and `scripts/requirements-i18n.txt`.

1. Edit `zh-Hans.txt` (one `block-id|translation` per line), `figures-zh.json`,
   `ui-zh.json` and `terminology.html`. Inline tokens preserve links and formatting;
   do not drop them. The builder rejects missing translations and unbalanced tokens.
2. Run `python scripts/refresh-assets.py`, then `python scripts/build-zh.py`.
   The builder rejects English blocks changed since the translation snapshot.
3. If visible Chinese text changes, download the licensed Noto Sans SC font from
   the URL in `font-provenance.json` into disposable `tmp/`, then run
   `python scripts/subset-cjk.py tmp/NotoSansSC.ttf`. The license is bundled.
4. Run `python scripts/verify-zh.py`, preview both languages at desktop and mobile
   widths in both themes, then run `git diff --check`.

When the English paper changes, compare the old `en-blocks.json` with the new
extraction from `scripts/extract-zh.py`; review and migrate affected translations
before replacing the snapshot. Do not blindly reuse numeric block IDs after
insertions or deletions. The explicit bibliographic IDs in `reference-blocks.json` and the expected block
count in the builder must be reviewed too. `motion/pace-zh.html` is the native Chinese counterpart
of `motion/pace.html`; update both if the original illustration changes.

No external font/CDN/translation service is needed by either page. Local Noto Sans
SC was subset and renamed Audit CJK under OFL-1.1; exact hashes are recorded in
`font-provenance.json`. The English page loads CJK glyphs only for the 中文 link.

## Verification on December 12, 2026

- Structural verification passed for every source link, ID, table relationship,
  note reference and figure shape; all internal links resolve.
- Browser checks passed at 1440, 768, 390 and 320 px in English and Chinese;
  no page-level horizontal overflow, JS exceptions or failed local resources.
- Light/dark modes, mobile contents, section-preserving language links,
  Chinese iframe labels and no-JavaScript language navigation passed.
- All visible Chinese glyphs are in the local font subset. Three native figures,
  hero, summary, table and animation were visually inspected.
- No independent human translation review is claimed.

The concurrent December 12 sync was incorporated before delivery: rewritten
Appendix B, restored manipulation Appendix D, related work moved to E, and
Figure 2 sources moved to F. The pilot-stage illustration removed by that sync
is absent in both editions. English source changes were retained in full.
