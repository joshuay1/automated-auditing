"""Render the Simplified Chinese labels on the site's ten-column animation sheets.
Run with Pillow and the Noto Sans SC variable font used for subset-cjk.py.
"""
from pathlib import Path
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont, ImageColor
import sys
root=Path(__file__).resolve().parents[1]/'motion/story'
out=root/'zh'
out.mkdir(exist_ok=True)
bg='#030405'
mint,blue,gold,coral,purple,cream='#83f4c1','#8fc6ff','#ffcc78','#ff8969','#dda7ff','#fff3d4'
@lru_cache(None)
def font(size):
    f=ImageFont.truetype(sys.argv[1],size)
    f.set_variation_by_axes([540])
    return f

def shade(color,alpha):
    return tuple(round(a+max(0,min(1,alpha))*(b-a)) for a,b in zip(ImageColor.getrgb(bg),ImageColor.getrgb(color)))

def label(x,y,s,c,size=13,alpha=1):
    f=font(size)
    l,t,r,b=f.getbbox(s)
    draw.text((x-(r+l)//2,y-(t+b)//2),s,fill=shade(c,alpha),font=f)

def wipe(*box):
    draw.rectangle(box,fill=bg)

def strength(*box):
    return max(t[1] for t in tile.crop(box).getextrema())/255

def model():
    wipe(114,114,193,128)
    label(154,121,'新模型',mint)

def sources(k):
    for y,s,c in [(21,'团队消息',mint),(58,'代码',blue),(96,'GPU 任务',purple),(133,'审批',gold)]:
        a=strength(240,y-6,303,y+7)
        wipe(236,y-7,307,y+7)
        label(271,y,s,c,13,a)

def report(i):
    # Redact the name before the copy can cross the disclosure boundary.
    def record(x,copy):
        color=mint if copy else blue
        draw.rectangle((x-56,6,x+56,60),fill=bg,outline=color)
        draw.rectangle((x-55,7,x+55,22),fill='#0e3028' if copy else '#0a1c30')
        label(x,14,'V3 报告' if copy else 'V3 测试日志',color)
        label(x,32,'缺少测试结果',coral)
        label(x-18,49,'姓名',gold)
        label(x+19,49,'小林',cream)
        if copy and i>=14:
            end=x+1+round(39*min(1,(i-13)/16))
            draw.rectangle((x+1,42,end,55),fill='#193456')
            for dx in range(x+3,end-4,5):
                draw.line((dx,53,dx+4,44),fill='#5880aa')
            if i<29:draw.line((end,41,end,56),fill=mint,width=2)
    record(78,False)
    if i>=12:
        t=min(1,max(0,(i-36)/24))
        record(78+round(168*t*t*(3-2*t)),True)

def smooth(t):
    t=max(0,min(1,t))
    return t*t*(3-2*t)

@lru_cache(None)
def last_scale_frame():
    with Image.open(out/'scale.png') as sheet:
        return sheet.crop((9*308,6*156,10*308,7*156)).convert('RGB')

def confidential_log(i):
    # The previous scene contracts into an internal log behind the locked gate.
    if i<18:
        t=smooth(i/20)
        size=(round(308-186*t),round(156-77*t))
        tile.paste(last_scale_frame().resize(size,Image.Resampling.NEAREST),(round(12*t),round(20*t)))
    if i>=12:
        offset=round(round(120*(1-smooth((i-12)/13)))/3)
        wipe(12,124,307,155)
        label(87,132+offset,'公司内部',blue)
        label(246,132+offset,'审计人员',gold)
    if i>=18:
        y=round(12*(1-smooth((i-18)/12)))
        draw.rectangle((12,22+y,134,40+y),fill='#0d1e31')
        label(74,31+y,'内部日志',blue)
    if i>=21:
        y=16+round(9*(1-smooth((i-21)/9)))
        wipe(196,y+1,298,y+24)
        label(247,y+13,'核实承诺',gold)
    if i>=24:
        y=round(12*(1-smooth((i-18)/12)))
        wipe(40,46+y,133,66+y)
        label(66,55+y,'姓名',gold)
        label(105,55+y,'小林',cream)
    if i>=31:
        wipe(39,72,133,94)
        label(85,82,'源代码',purple)

def translate(n,i):
    if n in ('model','agent'):
        model()
    if n=='trace':
        # The old model label dissolves while the smaller model moves right.
        if i<=19:
            wipe(115,116,191,125)
            if i<12:label(154,121,'新模型',mint,13,(12-i)/5)
        if 12<=i<51:
            left=[150,151,152,154,157,159,162,165,168,171,174,177,180,183,187,190,193,196,200,203,206,209,212,216,219,222,224,227,230,232,235,237,239,241,243,245,247,249,250][i-12]
            wipe(left-2,117,max(left+39,289 if i>=38 else 0),129)
            if i>=19: label(left+19,123,'模型',mint,13,(i-18)/4)
        if i>=51:
            wipe(246,116,293,131)
            label(270,123,'模型',mint)
    if n=='scale':
        if i<14:
            wipe(247,116,293,130)
            label(270,123,'模型',mint,13,(14-i)/10)
        if 14<=i<21:wipe(246,118,292,128)
        if i>=12:sources(i)
    if n=='evidence':
        confidential_log(i)
    if n in ('version','investigation','privacy'):
        wipe(15,125,307,145)
        label(87,132,'公司内部',blue);label(246,132,'审计人员',gold)
    if n in ('version','investigation'):
        wipe(57,1,135,18)
        label(95,10,'发布版本',blue)
        wipe(7,74,75,108)
        label(44,89,'审计智能体',mint)
        if n=='version' or i<36:
            a=strength(196,15,297,43)
            wipe(196,16,296,44)
            label(246,30,'逐一核查各版本',gold,13,a)
        if n=='investigation' and i>=39:
            a=strength(201,5,289,24)
            wipe(201,6,290,24);label(246,15,'V3 异常',coral,13,a)
            if i>=49:
                a=strength(218,39,275,55)
                wipe(217,38,282,54);label(249,46,'结果呢？',gold,12,a)
    if n=='privacy':report(i)
    if n in ('tests','training','coordination'):
        first,last,bubble={
            'tests':('测试','发布版本','版本一致吗？'),
            'training':('承诺','训练','用哪些规则？'),
            'coordination':('甲国','乙国','超限了吗？')
        }[n]
        wipe(0,124,307,149)
        for x,s,c in [(41,first,blue),(115,'审计智能体',mint),(192,'审计人员',gold),(267,last,purple)]:
            label(x,132,s,c)
        if i<30:
            a=strength(154,28,241,38)
            wipe(150,26,245,40);label(197,33,bubble,gold,13,a)
        if n=='coordination' and i>=34:
            a=strength(160,1,198,14)
            wipe(158,0,198,13);label(178,7,'上限',gold,12,a)

for name in 'model agent trace scale evidence version investigation privacy tests training coordination'.split():
    sheet=Image.open(root/(name+'.png')).convert('RGB')
    assert sheet.width==3080 and sheet.height%156==0
    for index in range(10*(sheet.height//156)):
        x,y=308*(index%10),156*(index//10)
        tile=sheet.crop((x,y,x+308,y+156))
        draw=ImageDraw.Draw(tile)
        translate(name,index)
        sheet.paste(tile,(x,y))
    sheet.quantize(256,dither=Image.Dither.NONE).save(out/(name+'.png'),optimize=True)
