"""Structural and font checks for the complete static translation."""
from pathlib import Path
from bs4 import BeautifulSoup
from collections import Counter
from fontTools.ttLib import TTFont
import re,importlib.util
ROOT=Path(__file__).resolve().parents[1]
en=BeautifulSoup((ROOT/'index.html').read_text(),'html.parser');zh=BeautifulSoup((ROOT/'zh.html').read_text(),'html.parser')
assert zh.html['lang']=='zh-Hans'
for selector in ['main [id]','main a[href]','main table','main tr','main td','main th','main svg','main .note-ref']:
 a=en.select(selector);b=zh.select(selector);assert len(a)==len(b),(selector,len(a),len(b))
 if selector=='main [id]':assert [e['id'] for e in a]==[e['id'] for e in b]
 if selector=='main a[href]':assert [e['href'] for e in a]==[e['href'] for e in b]
# Every source anchor, figure shape and table relationship stays available.
for a,b in zip(en.select('main svg'),zh.select('main svg')):
 for shape in ['path','rect','circle','polygon','line','polyline','ellipse']:
  assert [e.attrs for e in a.select(shape)]==[e.attrs for e in b.select(shape)],shape
for a,b in zip(en.select('main table'),zh.select('main table')):
 assert [(e.name,e.get('scope'),e.get('colspan'),e.get('rowspan')) for e in a.select('th,td')]==[(e.name,e.get('scope'),e.get('colspan'),e.get('rowspan')) for e in b.select('th,td')]
for soup in [en,zh]:
 ids=[e['id'] for e in soup.select('[id]')];assert len(ids)==len(set(ids)),'Duplicate IDs'
 missing=[a['href'] for a in soup.select('a[href^="#"]') if a['href'][1:] not in ids]
 assert not missing,missing
assert not re.search(r'⟦/?\d',str(zh))
font=TTFont(ROOT/'assets/fonts/audit-cjk.woff2');cmap=font.getBestCmap()
alltext=zh.get_text()+BeautifulSoup((ROOT/'motion/pace-zh.html').read_text(),'html.parser').get_text()
missing=sorted({c for c in alltext if '\u3400'<=c<='\u9fff' and ord(c) not in cmap})
assert not missing,missing
assert all('aria-current' in s.select_one('.language-switch a[hreflang="'+lang+'"]') .attrs for s,lang in [(en,'en'),(zh,'zh-Hans')])
print('PASS: matching source anchors/links, table structure, three native SVG geometries; no broken internal links, duplicate IDs, placeholders or missing CJK glyphs.')
print('Counts:',{k:len(zh.select(k)) for k in ['main a[href]','main [id]','main table','main tr','main svg','main .note-ref']})
