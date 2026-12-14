"""Keep the Chinese reader's contribution credit with its static byline."""

import re

# The English reader uses this same list until the source byline carries the marks.
WRITING_TEAM = (
    'Azza Bouleimen', 'Dave Banerjee', 'Filippo Staffoni',
    'Madeleine Lee', 'Sraavya Sambara', 'Yasmine Frizlen',
)

def add_writing_credit(html):
    start = html.index('<p class="paper-authors">')
    end = html.index('</p>', start)
    byline = html[start:end]
    for name in WRITING_TEAM:
        pattern = rf'({re.escape(name)} \([^()]+\))(?!†)'
        byline = re.sub(pattern, r'\1†', byline)
        assert re.search(rf'{re.escape(name)} \([^()]+\)†', byline), name
    html = html[:start] + byline + html[end:]
    start = html.index('id="note-1"')
    end = html.index('id="note-2"', start)
    note = html[start:end]
    if '†' not in note:
        at = note.index('</p>') + len('</p>')
        note = (note[:at] +
                '\n<p>† 撰写团队。标有 † 的作者对稿件的起草和修订作出了重要贡献。</p>' +
                note[at:])
    return html[:start] + note + html[end:]
