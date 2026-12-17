"""Build the static Chinese edition; preserve source links, IDs, tables and SVG geometry."""
from pathlib import Path
from bs4 import BeautifulSoup, NavigableString
import json, re, hashlib, html
from zh_credits import add_writing_credit
ROOT=Path(__file__).resolve().parents[1]

def blocks(s):
    for e in s.select('main h1,main h2,main h3,main h4,main p,main li,main figcaption,main th,main td'):
        if e.find_parent('svg') or e.find_parent(class_='paper-authors') or 'paper-authors' in e.get('class',[]):continue
        if e.find(['p','li','h1','h2','h3','h4','figcaption']):continue
        if 'reference' in ' '.join(e.get('class',[])) or e.find_parent(class_='references'):continue
        if e.has_attr('data-zh-block') or e.get_text().strip():yield e

def decode(value, source):
    tokens=re.findall(r'⟦/?\d+/?⟧',value)
    expected=re.findall(r'⟦/?\d+/?⟧',source['source'])
    assert sorted(tokens)==sorted(expected),f"Inline markup mismatch in block {source['id']}: {tokens} != {expected}"
    stack=[]
    for token in tokens:
        if token.startswith('⟦/'):
            assert stack.pop()==int(token[2:-1]),f"Unbalanced markup {source['id']}"
        elif not token.endswith('/⟧'):stack.append(int(token[1:-1]))
    assert not stack
    def replace(m):
        token=m.group();i=int(re.search(r'\d+',token).group())
        tag=BeautifulSoup(source['tags'][i],'html.parser').find()
        if token.startswith('⟦/'):return '</'+tag.name+'>'
        if token.endswith('/⟧'):return str(tag)
        tag.clear();return str(tag).split('></',1)[0]+'>'
    return re.sub(r'⟦/?\d+/?⟧',replace,html.escape(value,quote=False))

def main():
    s=BeautifulSoup((ROOT/'index.html').read_text(),'html.parser')
    # The Chinese release has its own section order, tables and citations.
    layout=BeautifulSoup((ROOT/'i18n/zh-layout.html').read_text(),'html.parser')
    layout.select_one('.paper-authors').replace_with(s.select_one('.paper-authors').extract())
    # Figure 1 shares both responsive layouts with the English edition.
    workflow=s.select_one('.audit-workflow').extract()
    layout.find(id=workflow['id']).replace_with(workflow)
    options=s.select_one('.paper-options').extract()
    fold=s.select_one('.story-fold').extract()
    illustrated=fold.select_one('#illustrated')
    s.article.replace_with(layout.article.extract())
    s.select_one('.toc-list').replace_with(layout.select_one('.toc-list').extract())
    translations={}
    for line in (ROOT/'i18n/zh-Hans.txt').read_text().splitlines():
        k,v=line.split('|',1);assert int(k) not in translations;translations[int(k)]=v
    refs=set(json.loads((ROOT/'i18n/reference-blocks.json').read_text()))
    nodes=list(blocks(s))
    assert set(translations)==set(range(len(nodes)))-refs,'Missing or extra translation blocks'
    for i,e in enumerate(nodes):
        if i in refs:
            e['lang']='en'
            continue
        assert int(e.attrs.pop('data-zh-block'))==i
        tags=[str(tag) for tag in e.find_all(True)]
        source={'id':i,'tags':tags,'source':''.join(f'⟦{k}⟧⟦/{k}⟧' for k in range(len(tags)))}
        fragment=BeautifulSoup(decode(translations[i],source),'html.parser')
        e.clear();e.extend(list(fragment.contents))
    s.html['lang']='zh-Hans'
    paper_title = s.select_one('.paper-title h1')
    name = paper_title.select_one('.title-prefix').get_text().split('（')[0]
    subtitle = paper_title.contents[-1].strip()
    story=json.loads((ROOT/'i18n/story-zh.json').read_text())
    headline = story['labels']['#cover h1']
    s.title.string=f'{headline} | Automated Auditing'
    # The English head supplies the card format and dimensions for both editions.
    description='这份白皮书探讨独立审计人员如何借助 AI 核实前沿人工智能企业是否履行安全承诺。可在 arXiv 阅读英文原文。'
    image='https://automatedauditing.ai/assets/share/automated-auditing-zh.png'
    alt=f'《{headline}》白皮书封面。审计人员与审计智能体共同核查一份打了勾的文件。'
    s.select_one('meta[name="description"]')['content']=description
    for key,value in {
        'og:site_name':headline,
        'og:title':f'{headline}：{subtitle}',
        'og:description':description,
        'og:url':'https://automatedauditing.ai/zh.html',
        'og:locale':'zh_CN',
        'og:locale:alternate':'en_US',
        'og:image':image,
        'og:image:alt':alt,
        'twitter:title':f'{headline} | 白皮书',
        'twitter:description':description,
        'twitter:image':image,
        'twitter:image:alt':alt,
    }.items():
        attr='property' if key.startswith('og:') else 'name'
        s.select_one(f'meta[{attr}="{key}"]')['content']=value
    # Update the existing navigation from stable section anchors.
    for link in s.select('a[data-section]'):
        target=s.find(id=link['data-section'])
        link.string='概览' if link['data-section']=='paper' else target.get_text(' ',strip=True)
    paper_title.insert_before(options)
    ui=json.loads((ROOT/'i18n/ui-zh.json').read_text())
    for t in list(s.find_all(string=True)):
        if t.find_parent(['script','style','svg']):continue
        if str(t).strip() in ui:t.replace_with(str(t).replace(str(t).strip(),ui[str(t).strip()]))
    for e in s.select('[aria-label], [title]'):
        if e.get('id')=='intro' or e.find_parent(id='intro'):continue
        for attr in ['aria-label','title']:
            value=e.get(attr)
            if not value:continue
            if re.fullmatch(r'Note \d+',value):e[attr]='注释 '+value.split()[-1]
            elif re.fullmatch(r'Back to note \d+ reference',value):e[attr]='返回注释 '+re.search(r'\d+',value).group()+' 的引用位置'
            else:
                assert value in ui,f'Untranslated {attr}: {value}'
                e[attr]=ui[value]
    # Reuse the same stage and controls, leaving institution names as supplied.
    assert name == headline
    assert subtitle == story['labels']['#cover p']
    s.select_one('article > h2').insert_before(fold)
    fold.select_one('.fold-down').string='展开动画'
    fold.select_one('.fold-up').string='收起动画'
    illustrated.select_one('.static-back').string='跳至白皮书 ↓'
    for img,alt in zip(illustrated.select('#still-story img'),story['stillAlt'],strict=True):
        src=img['src'].split('?')[0].replace('/en/','/zh/')
        img['src']=src+'?v='+hashlib.sha256((ROOT/src).read_bytes()).hexdigest()[:12] if '?' in img['src'] else src
        img['alt']=alt
    for selector,text in story['labels'].items():
        node=s.select_one(selector)
        node.clear()
        node.extend(list(BeautifulSoup(text,'html.parser').contents))
    for node,text in zip(s.select('#words p'),story['captions'],strict=True):
        node.clear()
        node.extend(list(BeautifulSoup(text,'html.parser').contents))
    intro=s.select_one('#intro')
    intro['aria-label']='动画导读'
    intro.select_one('.pic canvas')['aria-label']=story['alt']
    for key in ['headings','actions']:
        intro['data-'+key]=json.dumps(story[key],ensure_ascii=False)
    versions={}
    for path in sorted((ROOT/'motion/story/zh').glob('*.png')):
        versions[path.name]=hashlib.sha256(path.read_bytes()).hexdigest()[:12]
    assert len(versions)==11
    intro['data-sheets']=json.dumps(versions)
    lang=intro.select_one('.story-language')
    lang['lang']=lang['hreflang']='en'
    lang['href']='index.html'
    lang.string='English'
    intro.select_one('.skip').string='跳至白皮书 ↓'
    s.select_one('#bridge a').contents[0].replace_with('阅读白皮书 ')
    specs=json.loads((ROOT/'i18n/figures-zh.json').read_text())
    for svg,key in zip(workflow.select('svg'),('labels','phoneLabels'),strict=True):
        svg.title.string=specs[0]['title']
        svg.desc.string=specs[0]['desc']
        for node,label in zip(svg.select('text'),specs[0][key],strict=True):
            # Keep shorter Chinese labels centered on the same block or arrow.
            spans=node.select('tspan')
            lines=label.split('|')
            if len(lines)==1 and len(spans)>1:
                node['y']=str(float(node['y'])+sum(float(t['dy']) for t in spans)/2)
                for t in spans[1:]:t.decompose()
            for span,line in zip(node.select('tspan'),lines,strict=True):
                span.string=line
    for svg,spec in zip(s.select('main svg.web-manuscript-art')[1:],specs[1:],strict=True):
        svg.find('title').string=spec['title'];svg.find('desc').string=spec['desc']
        texts=svg.select('text');assert len(texts)==len(spec['labels'])
        for j,(t,label) in enumerate(zip(texts,spec['labels'])):
            original=t.get_text(' ',strip=True)
            t['data-en']=original
            size=spec.get('sizes',{}).get(str(j),20 if int(t.get('font-size','18'))<22 else 25)
            t['style']=f'font-size:{size}px'
            x=t['x'];t.clear()
            for k,line in enumerate(label.split('|')):
                span=s.new_tag('tspan');span['x']=x;span['dy']='0' if k==0 else str(spec.get('leading',26));span.string=line
                t.append(span)
        for title in svg.select('title')[1:]:
            original=title.get_text();title.string=ui.get(original,original)
        svg['data-locale']='zh-Hans'
    for figure,spec in zip(s.select('main .phone-figure svg')[1:],specs[1:],strict=True):
        figure.find('title').string=spec['title']
        figure.find('desc').string=spec['desc']
        for node,label in zip(figure.select('text'),spec['phoneLabels'],strict=True):
            spans=node.select('tspan')
            leading=spans[1]['dy'] if len(spans)>1 else '20'
            node['font-size']='16' if float(node['font-size'])>20 else '14'
            node.clear()
            for k,line in enumerate(label.split('|')):
                span=s.new_tag('tspan',attrs={'x':node['x'],'dy':leading if k else '0'})
                span.string=line
                node.append(span)
    # Source labels in the Figure 2 bibliography retain the original paper titles.
    figure_sources = s.find(id="h.6qdidsfva6pj")
    for e in figure_sources.find_next_siblings("p"):
        label=e.find('strong')
        if label and label.get_text().rstrip(':') in ui:
            label.string=ui[label.get_text().rstrip(':')]+ '：';label['lang']='zh-Hans'
    title=s.select_one('.title-prefix')
    if title:
        title.clear();title.append(name);term=s.new_tag('span',attrs={'class':'title-english','lang':'en'});term.string='(Automated Auditing)';title.append(term)
    for e in s.select('link[rel="alternate"], link[rel="canonical"]'):e.decompose()
    for lang,url in [('en','index.html'),('zh-Hans','zh.html'),('x-default','index.html')]:
        s.head.append(s.new_tag('link',attrs={'rel':'alternate','hreflang':lang,'href':'https://automatedauditing.ai/'+url}))
    s.head.append(s.new_tag('link',attrs={'rel':'canonical','href':'https://automatedauditing.ai/zh.html'}))
    css=s.new_tag('link',attrs={'rel':'stylesheet','href':'zh.css'});s.head.append(css)
    for a in s.select('.language-switch a'):
        a.attrs.pop('aria-current',None)
        if a.get('hreflang')=='zh-Hans':a['aria-current']='page'
    s.select_one('footer').append(BeautifulSoup((ROOT/'i18n/terminology.html').read_text(),'html.parser'))
    for el in s.select('script[src],link[rel="stylesheet"],iframe[src]'):
        attr='href' if el.name=='link' else 'src';path=el[attr].split('?')[0]
        if (ROOT/path).exists():el[attr]=path+'?v='+hashlib.sha256((ROOT/path).read_bytes()).hexdigest()[:12]
    (ROOT/'zh.html').write_text(add_writing_credit(str(s))+'\n')
    print(f'Built zh.html: {len(translations)} translated blocks + {len(refs)} original bibliographic entries; 3 figures with desktop and mobile layouts.')

if __name__=='__main__':main()
