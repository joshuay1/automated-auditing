"""Structural and font checks for the complete static translation."""
from pathlib import Path
from bs4 import BeautifulSoup
from collections import Counter
from copy import copy
from fontTools.ttLib import TTFont
import re,importlib.util,hashlib,json
ROOT=Path(__file__).resolve().parents[1]
en=BeautifulSoup((ROOT/'index.html').read_text(),'html.parser');zh=BeautifulSoup((ROOT/'zh.html').read_text(),'html.parser')
assert zh.html['lang']=='zh-Hans'
# Validate the static link cards as a crawler would, without running the page scripts.
for page,lang,locale in [(en,'en','en_US'),(zh,'zh','zh_CN')]:
 def meta(key):
  attr='property' if key.startswith('og:') else 'name'
  tag,=page.select(f'head meta[{attr}="{key}"]')
  return tag['content']
 assert meta('og:url')==page.select_one('link[rel="canonical"]')['href']
 assert meta('og:locale')==locale
 assert meta('twitter:card')=='summary_large_image'
 assert meta('description')==meta('og:description')==meta('twitter:description')
 headline=page.select_one('#cover h1').get_text(strip=True)
 assert all(headline in meta(k) for k in ('og:title','twitter:title','og:image:alt'))
 assert meta('og:image:alt')==meta('twitter:image:alt')
 path=f'assets/share/automated-auditing-{lang}.png'
 assert meta('og:image')==meta('twitter:image')=='https://automatedauditing.ai/'+path
 png=(ROOT/path).read_bytes()
 assert meta('og:image:type')=='image/png' and png.startswith(b'\x89PNG\r\n\x1a\n')
 assert [int.from_bytes(png[i:i+4],'big') for i in (16,20)]==[int(meta('og:image:'+k)) for k in ('width','height')]==[1200,630]
# The two intros share timing, image dimensions and a direct path to the paper.
for page in (en,zh):
 assert page.select_one('#reader') and page.select_one('#bridge a[href="#h.vhnnxsiemctf"]')
 assert page.select_one('#intro .skip[href="#h.vhnnxsiemctf"]')
 links,=page.select('.paper-options')
 assert page.select_one('.paper-title > .paper-options + h1')
 assert links.select_one('.paper-kind').get_text(strip=True)==('White paper' if page is en else '白皮书')
 link,=links.select('a.paper-arxiv')
 assert links.select_one('a[href="#get-involved"]')
 signup,=page.select('article .summary-list + #get-involved')
 form,=signup.select('form')
 assert form['method']=='post' and form['action'].startswith('https://docs.google.com/forms/d/e/') and form['action'].endswith('/formResponse')
 assert form['action']==en.select_one('#get-involved form')['action']
 fields=form.select('input,textarea')
 assert len(fields)==len({field['name'] for field in fields})==6
 assert not form.select('[required]') and len(form.select('button[type="submit"]'))==1
 assert {field['id'] for field in fields}=={label['for'] for label in form.select('label')}
 assert form.select_one('input[type="email"]')['name']=='entry.2021744972'
 assert len(form.select('details:not([open]) :is(input,textarea)'))==5
 assert {field['id']:field['name'] for field in fields}=={field['id']:field['name'] for field in en.select('#get-involved form :is(input,textarea)')}
 assert page.select_one('.involve-end a[href="#get-involved"]')
 assert not page.select('#get-involved a, .involve-end a[href^="mailto:"]')
 involved='Stay involved' if page is en else '参与交流'
 assert signup.select_one('#involve-heading').get_text(strip=True)==involved
 assert all(a.get_text(strip=True).strip('↓↑')==involved for a in page.select('a[href="#get-involved"]'))
 assert link['href']=='https://arxiv.org/abs/2612.23541'
 assert link.get_text(strip=True)==('Read on arXiv' if page is en else '在 arXiv 阅读英文原文')
 assert link.select_one('svg[aria-hidden="true"] .page-turn')
 pdf,=page.select('#reader .header-links a[href="https://arxiv.org/pdf/2612.23541"]')
 assert pdf.get_text(strip=True)==('View PDF' if page is en else '查看 PDF')
 assert page.select_one('.paper-authors + details.story-fold:not([open]) + h2')
 assert page.select_one('.story-fold > summary#explore + #illustrated')
 assert len(page.select('#still-story img'))==16
 stills=page.select('#still-story img')
 for img in stills:
  path,_,version=img['src'].partition('?v=')
  assert (ROOT/path).is_file(),path
  if version:assert version==hashlib.sha256((ROOT/path).read_bytes()).hexdigest()[:12]
 names=[span.get_text() for span in page.select('#orgs span')]
 assert names[:7]==['MIT','Oxford AIGI','Anthropic','OpenAI','AVERI','Redwood Research','Caesura Research']
 assert stills[1]['alt'].splitlines()==[page.select_one('#credits h2').get_text(),*names]
 assert stills[4]['alt']==page.select_one('#question').get_text()+' '+page.select('#words p')[2].get_text()
 assert stills[6]['alt']==page.select('#words p')[4].get_text()
 assert stills[-1]['alt']==' '.join(p.get_text() for p in page.select('#bridge p'))
 assert not page.select_one('#contents[open]')
 assert len(page.select('#words p'))==11
 assert page.select_one('#intro .story-language')['hreflang']!=page.html['lang']
assert en.select_one('#orgs').get_text()==zh.select_one('#orgs').get_text()
# Both editions inherit author affiliations and contribution marks from the paper.
assert en.select_one('.paper-authors').get_text()==zh.select_one('.paper-authors').get_text().replace('†','')
def author_links(page):
 links = [(a.get_text(), a['href']) for a in page.select('.paper-authors a.author-link')]
 assert links and all(url.startswith('https://') for _, url in links)
 assert len(links) == len({name for name, _ in links})
 return links
assert author_links(en) == author_links(zh)
assert len(en.select('main h5'))==len(zh.select('main h5'))
for original, translated in zip(en.select('main h5'), zh.select('main h5')):
 assert original.get_text(strip=True)!=translated.get_text(strip=True),original['id']
for page in (zh,):
 assert page.select_one('main .figure-caption a[href="#h.6qdidsfva6pj"]')
 assert all(p.select_one('strong') for p in page.select('main .figure-caption'))
manifest=json.loads(zh.select_one('#intro')['data-sheets'])
for name in re.findall(r'motion/story/([a-z]+[.]png)',(ROOT/'story.js').read_text()):
 if name=='cover.png':continue
 en_sheet=ROOT/'motion/story'/name
 zh_sheet=(en_sheet.parent/'zh'/name).read_bytes()
 assert hashlib.sha256(zh_sheet).hexdigest()[:12]==manifest[name],name
 assert en_sheet.read_bytes()[16:24]==zh_sheet[16:24],name

# Check the edition against the layout it was translated from.
layout=BeautifulSoup((ROOT/'i18n/zh-layout.html').read_text(),'html.parser')
# Figure 1 is shared directly from the English page, including its SVG marker IDs.
workflow,=en.select('article .audit-workflow')
layout.find(id=workflow['id']).replace_with(copy(workflow))
for selector,attr in [('article [id]', 'id'),('article a[href]', 'href')]:
 def values(s):
  return [e[attr] for e in s.select(selector) if not e.find_parent(class_='paper-authors') and not e.find_parent(class_='paper-options') and not e.find_parent(id='illustrated') and e.get('id') not in ('illustrated','explore')]
 assert values(layout)==values(zh), selector
for page in (en,zh):
 assert len(page.select('main .web-manuscript-art'))==len(page.select('main .phone-figure svg'))==3
 wide,phone=page.select('.audit-workflow svg')
 for diagram in (wide,phone):
  assert all(diagram.find(id=ref) for ref in diagram['aria-labelledby'].split())
  for arrow in diagram.select('[marker-end]'):
   ref=arrow['marker-end'].removeprefix('url(#').removesuffix(')')
   assert diagram.find('marker',id=ref),ref
 markers=page.select('.map-highlight[data-method]')
 points=page.select('.phone-plot [data-point]')
 assert len(markers)==len(points)==49
 assert [m['data-method'] for m in markers]==[p['data-point'] for p in points]
 for marker,point in zip(markers,points):
  x=70+(float(marker['cx'])-180)*281/910
  y=39+(float(marker['cy'])-60)*310/790
  assert point['transform']==f'translate({round(x,2)} {round(y,2)})'
# Every source anchor, figure shape and table relationship stays available.
for a,b in zip(en.select('main svg'),zh.select('main svg')):
 for shape in ['path','rect','circle','polygon','line','polyline','ellipse']:
  assert [e.attrs for e in a.select(shape)]==[e.attrs for e in b.select(shape)],shape
for a,b in zip(layout.select('article table'),zh.select('main table'),strict=True):
 assert [(e.name,e.get('scope'),e.get('colspan'),e.get('rowspan')) for e in a.select('th,td')]==[(e.name,e.get('scope'),e.get('colspan'),e.get('rowspan')) for e in b.select('th,td')]
for soup in [en,zh]:
 ids=[e['id'] for e in soup.select('[id]')];assert len(ids)==len(set(ids)),'Duplicate IDs'
 missing=[a['href'] for a in soup.select('a[href^="#"]') if a['href'][1:] not in ids]
 assert not missing,missing
assert not re.search(r'⟦/?\d',str(zh))
font=TTFont(ROOT/'assets/fonts/audit-cjk.woff2');cmap=font.getBestCmap()
alltext=(ROOT/'i18n/story-zh.json').read_text()+(ROOT/'reader.js').read_text()+zh.get_text()+BeautifulSoup((ROOT/'motion/pace-zh.html').read_text(),'html.parser').get_text()
missing=sorted({c for c in alltext if '\u3400'<=c<='\u9fff' and ord(c) not in cmap})
assert not missing,missing
assert all('aria-current' in s.select_one('.language-switch a[hreflang="'+lang+'"]') .attrs for s,lang in [(en,'en'),(zh,'zh-Hans')])
print('PASS: matching translation layout anchors/links, table structure, desktop and mobile SVG geometries; no broken internal links, duplicate IDs, placeholders or missing CJK glyphs.')
print('Counts:',{k:len(zh.select(k)) for k in ['main a[href]','main [id]','main table','main tr','main svg','main .note-ref']})
