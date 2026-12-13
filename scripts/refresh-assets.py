"""Refresh asset version keys without reformatting the English source."""
from pathlib import Path
import hashlib,re
root=Path(__file__).resolve().parents[1]
for name in ['index.html','motion/pace-zh.html']:
 p=root/name
 def version(m):
  tag=m[0]
  def attribute(a):
   path=a[2].split('?')[0];asset=p.parent/path
   if asset.is_file():return a[1]+path+'?v='+hashlib.sha256(asset.read_bytes()).hexdigest()[:12]+a[3]
   return a[0]
  return re.sub(r'((?:src|href)=")([^"#]+)(")',attribute,tag)
 text=p.read_text()
 text=re.sub(r'href="(index|zh)\.html(?:\?v=[a-f0-9]+)?"',r'href="\1.html"',text)
 p.write_text(re.sub(r'<(?:script|link|iframe)\b[^>]*>',version,text))
