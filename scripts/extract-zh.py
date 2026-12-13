from bs4 import BeautifulSoup, NavigableString, Tag
from pathlib import Path
import json,hashlib,re
root=Path(__file__).resolve().parents[1]
s=BeautifulSoup((root/'index.html').read_text(),'html.parser')
blocks=[]
for e in s.select('main h1,main h2,main h3,main h4,main p,main li,main figcaption,main th,main td'):
 if e.find_parent('svg') or e.find_parent(class_='paper-authors') or 'paper-authors' in e.get('class',[]):continue
 if e.find(['p','li','h1','h2','h3','h4','figcaption']):continue
 # Bibliographic entries preserve original titles and author names for retrieval.
 if 'reference' in ' '.join(e.get('class',[])) or e.find_parent(class_='references'):continue
 text=e.get_text().strip()
 if not text:continue
 tags=[]
 def encode(n):
  if isinstance(n,NavigableString):return str(n)
  i=len(tags);tags.append(str(n))
  if n.name in ['br','img']:return f'⟦{i}/⟧'
  return f'⟦{i}⟧'+''.join(encode(x) for x in n.contents)+f'⟦/{i}⟧'
 content=''.join(encode(x) for x in e.contents).strip()
 blocks.append({'id':len(blocks),'tag':e.name,'anchor':e.get('id'),'source':content,'html':e.decode_contents(),'tags':tags})
(root/'i18n/en-blocks.json').write_text(json.dumps(blocks,ensure_ascii=False,indent=2)+'\n')
print('blocks',len(blocks),'source chars',sum(len(x['source']) for x in blocks))
