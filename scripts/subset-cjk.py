"""Subset a local, licensed Noto Sans SC variable font for both Chinese pages."""
from pathlib import Path
from bs4 import BeautifulSoup
from fontTools import subset
from fontTools.ttLib import TTFont
import sys,hashlib,json
root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1])
text=''.join(BeautifulSoup((root/p).read_text(),'html.parser').get_text() for p in ['zh.html','motion/pace-zh.html'])
text+=(root/'i18n/story-zh.json').read_text()
text+='导读向下滚动查看示例继续资深作者作者贡献返回作者名单独立研究者'
text+='浅色模式深色模式切换至语言中文'+''.join(chr(i) for i in range(32,127))
font=TTFont(source);options=subset.Options();options.flavor='woff2';options.name_IDs=['*'];options.name_legacy=True;options.name_languages=['*']
subsetter=subset.Subsetter(options=options);subsetter.populate(text=text);subsetter.subset(font);font.flavor='woff2'
# Keep a separate family name for this site-specific subset.
for record in font['name'].names:
 if record.nameID in (1,4,6,16):record.string=('AuditCJK' if record.nameID==6 else 'Audit CJK').encode(record.getEncoding())
font.save(root/'assets/fonts/audit-cjk.woff2')
(root/'i18n/font-provenance.json').write_text(json.dumps({'family':'Noto Sans SC','subset_family':'Audit CJK','source':'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf','retrieved':'2026-12-12','source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'license':'assets/fonts/OFL-NotoSansSC.txt','subset_sha256':hashlib.sha256((root/'assets/fonts/audit-cjk.woff2').read_bytes()).hexdigest(),'characters':len(set(text))},indent=2)+'\n')
print('CJK font subset saved')
