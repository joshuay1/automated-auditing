"""Render the 1200 x 630 link cards from the illustrated introduction's assets.

Run with Playwright for Python and Chromium installed. The static website and
the normal Chinese build do not need a browser or Playwright.
"""
from base64 import b64encode
from pathlib import Path
from os import getenv
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets/share'


def asset(name):
    mime = 'image/png' if name.endswith('.png') else 'font/woff2'
    data = b64encode((ROOT / name).read_bytes()).decode('ascii')
    return f'url(data:{mime};base64,{data})'


STYLE = f"""
@font-face {{font-family:Screen;src:{asset('assets/fonts/story.woff2')}}}
@font-face {{font-family:Manrope;src:{asset('assets/fonts/manrope.woff2')};font-weight:200 800}}
@font-face {{font-family:AuditCJK;src:{asset('assets/fonts/audit-cjk.woff2')};font-weight:100 900}}
* {{margin:0}}
body {{background:#030405;text-align:center;overflow:hidden}}
h1,p {{position:absolute;left:0;right:0;z-index:1}}
h1 {{top:44px;color:#83f4c1;font:400 95px/.94 Screen,monospace;letter-spacing:-.029em}}
p {{top:506px;color:#fff6df;font:530 35px/1.2 Manrope,sans-serif;letter-spacing:-.02em}}
/* Final cover frame, column 10 of row 6. Use the original pixel grid. */
.art {{position:absolute;left:456px;top:312px;width:288px;height:98px;
  background:{asset('motion/story/cover.png')} -2592px -490px no-repeat;
  transform:scale(3);image-rendering:pixelated}}
:lang(zh-Hans) h1 {{top:75px;font:750 108px/1 AuditCJK,sans-serif;letter-spacing:.01em}}
:lang(zh-Hans) .art {{top:292px}}
:lang(zh-Hans) p {{top:510px;font:550 31px/1.3 Manrope,AuditCJK,sans-serif;letter-spacing:.01em}}
"""
CARDS = [
    ('en', 'Automated<br>Auditing', 'Expanding Independent Oversight<br>of Frontier AI Companies'),
    ('zh-Hans', '审计智能体', '用 AI 加强对前沿人工智能企业的独立监督'),
]


def main():
    OUT.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=getenv('CHROMIUM_PATH'))
        for lang, title, subtitle in CARDS:
            page = browser.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=1)
            page.set_content(f'<!doctype html><html lang="{lang}"><style>{STYLE}</style><body></body>')
            page.evaluate('Promise.all([...document.fonts].map(f=>f.load())).then(()=>true)')
            page.evaluate('markup=>{document.body.innerHTML=markup}',
                          f'<h1>{title}</h1><div class="art"></div><p>{subtitle}</p>')
            page.evaluate('''async () => {
                const sheet = new Image()
                sheet.src = getComputedStyle(document.querySelector('.art')).backgroundImage.slice(5, -2)
                await sheet.decode()
            }''')
            page.evaluate('document.fonts.ready')
            # Some clients show a square center crop, so keep all copy inside it.
            for selector in ['h1', 'p']:
                assert page.locator(selector).evaluate('''el => {
                    const range = document.createRange()
                    range.selectNodeContents(el)
                    const r = range.getBoundingClientRect()
                    return r.left >= 300 && r.right <= 900 && r.top > 20 && r.bottom < 610
                }'''), f'Text outside safe area in {lang} {selector}'
            page.screenshot(path=OUT / f'automated-auditing-{lang[:2]}.png')
            page.close()
        browser.close()


if __name__ == '__main__':
    main()
