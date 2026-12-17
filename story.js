// Each sheet has ten columns of pixel art. Scroll selects a scene, then its animation finishes independently.
(() => {
const intro=document.getElementById('intro');
const wrap=document.getElementById('illustrated');
const startStory=document.getElementById('explore');
const fold=startStory.parentElement;
const summary=fold.nextElementSibling;
fold.addEventListener('toggle',()=>{
 if(fold.open){
  scene=-1;
  measure();
  schedule();
 }else{
  visible=false;
  cancelAnimationFrame(film);
  if(location.hash==='#illustrated')history.replaceState(null,'',location.pathname+location.search);
 }
});
function closeStory(event){
 event?.preventDefault();
 fold.open=false;
 summary.focus({preventScroll:true});
 window.scrollTo({top:summary.getBoundingClientRect().top+scrollY-24,behavior:'instant'});
}
for(const link of wrap.querySelectorAll('a[href^="#"]'))link.addEventListener('click',closeStory);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&fold.open&&scrollY<top+wrap.offsetHeight){
  if(scrollY>=top-2)closeStory();
  else {fold.open=false;startStory.focus({preventScroll:true})}
 }
});
if(location.hash==='#illustrated')fold.open=true;
const still=document.getElementById('still-story');still.hidden=true;intro.hidden=false;
const headings=JSON.parse(intro.dataset.headings||'null')||[
 'Can oversight keep up?', 'Automated auditing', 'Continuous monitoring',
 'What leaves the company?', 'What could automated auditing verify?'
];
const actions=JSON.parse(intro.dataset.actions||'null')||['Scroll to explore','See examples','Continue'];
const sheets=JSON.parse(intro.dataset.sheets||'{}');
document.getElementById('bridge').hidden=false;
const frames=[
  [
    60,
    "motion/story/model.png?v=1e774c6f4222"
  ],
  [
    70,
    "motion/story/agent.png?v=2e4a9d3eaeb0"
  ],
  [
    70,
    "motion/story/trace.png?v=2329680e82c1"
  ],
  [
    70,
    "motion/story/scale.png?v=00b0c1230e0b"
  ],
  [
    70,
    "motion/story/evidence.png?v=4f7f2df279c3"
  ],
  [
    100,
    "motion/story/version.png?v=a21dfa4bdeee"
  ],
  [
    100,
    "motion/story/investigation.png?v=2f36bcba42bf"
  ],
  [
    80,
    "motion/story/privacy.png?v=098ec33d7355"
  ],
  [
    90,
    "motion/story/tests.png?v=51cb39b40ab1"
  ],
  [
    90,
    "motion/story/training.png?v=e2b12271a69b"
  ],
  [
    90,
    "motion/story/coordination.png?v=f7e15e8d35c0"
  ]
];
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=n=>clamp(n)**2*(3-2*clamp(n));
function load(src){
 const image=new Image();
 image.src=src;
 return image;
}
const reels=frames.map(([count,src])=>{
 const name=src.split('/').pop().split('?')[0];
 const url=sheets[name]?'motion/story/zh/'+name+'?v='+sheets[name]:src;
 return {count,sheet:load(url)};
});
const titleFilm=load('motion/story/cover.png?v=398398745f35');
const coverPen=$('front').getContext('2d',{willReadFrequently:true});
const canvas=document.querySelector('#intro .pic canvas');
const pen=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
const captions=[...document.querySelectorAll('#words p')];
const headline=$('question');
const hint=$('advance').querySelector('span');
const cards=[$('cover'),$('credits'),$('content'),$('proposal'),$('verification')];
const bridge=$('bridge');
const closing=[...bridge.children];
const paperStart=[];
const shortcut=document.querySelector('#intro .shortcut');
// Use the final audit panel as a sprite sheet so the same pair closes the story.
const sky=document.createElement('canvas');
sky.setAttribute('aria-hidden','true');
sky.className='night-sky';
bridge.prepend(sky);
const ctx=sky.getContext('2d');
let seed=427;
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const stars=Array.from({length:180},()=>[random(),random(),random(),random()]);
let lastDraw=-100,nightFrame=0,travel=0,visible=false;
function renderSky(ms){
 nightFrame=0;
 if(!visible||!ctx)return;
 if(!reduced.matches&&ms-lastDraw<95){nightFrame=requestAnimationFrame(renderSky);return}
 lastDraw=ms;
 const w=sky.width,h=sky.height,mid=Math.floor(w/2);
 const tick=reduced.matches?0:Math.floor(ms/100);
 const drift=reduced.matches?0:Math.round(18*travel);
 const ground=h-Math.floor(parseFloat(getComputedStyle(bridge).paddingBottom)*h/sky.clientHeight*.39);
 const reach=Math.min(mid-7,235),bend= Math.min(h-ground-6,Math.round(reach*.16));
 const line=x=>ground+Math.round(bend*(x/reach)**2);
 const dot=(x,y,c,width=1,height=1)=>{ctx.fillStyle=c;ctx.fillRect(x,y,width,height)};
 ctx.clearRect(0,0,w,h);
 ctx.imageSmoothingEnabled=false;
 const hues=['#83f4c1','#ffcc78','#91caff','#dda7ff'];
 for(const [u,v,depth,phase] of stars.slice(0,Math.min(180,Math.ceil(w*h/1200)))){
  const x=Math.floor(u*w),y=Math.floor((v*h+drift*depth)%h);
  if(y>ground-6||Math.abs(x-mid)<Math.min(w*.465,216)&&y>h*.23&&y<ground-53)continue;
  const beat=(tick+Math.floor(phase*60))%60;
  const c=beat<6?hues[Math.floor(depth*4)]:(depth>.63?'#416689':'#1b3445');
  dot(x,y,c);
  if(beat<5&&depth>.45){
   const r=beat===2?2:1;
   dot(x-r,y,c,2*r+1);dot(x,y-r,c,1,2*r+1);dot(x,y,'#fff6df');
  }
 }
 // Small four-point glints echo the cover artwork.
 const topBand=Math.round(stageHeight*.245*h/sky.clientHeight);
 for(const [i,part] of [.1,.36,.71,.91].entries()){
  const x=Math.round(w*part),y=topBand+[-2,-15,-7,3][i];
  const beat=(tick+11*i)%42;
  const c=beat<10?hues[i]:'#416689';
  const r=beat<5?2:1;
  dot(x-r,y,c,2*r+1);dot(x,y-r,c,1,2*r+1);dot(x,y,hues[i]);
 }
 // A stepped sunrise, with the same single-pixel highlights as the cover.
 const pulse=Math.round(2*Math.sin(tick*.19));
 for(let x=-reach;x<=reach;x++){
  const dx=Math.abs(x),edge=line(x),px=mid+x;
  const radius=21+pulse;
  if(dx<=radius){
   const height=Math.round(Math.sqrt(radius*radius-x*x)*.78);
   for(let j=1;j<=height;j++){
    const dist=Math.hypot(x,j*1.28);
    if(dist<10)dot(px,ground-j,j>5?'#fff6df':'#ffcc78');
    else if(dist<13)dot(px,ground-j,'#a0562b');
    else if((j+x)%2===0)dot(px,ground-j,dist<17?'#663623':'#35221d');
   }
  }
  const tail=reach-dx;
  if(tail<20&&tail%4<2)continue;
  dot(px,edge-2,dx<32?'#296b61':'#143453',1,6);
  dot(px,edge,dx<29?'#fff6df':dx<88?'#83f4c1':dx<reach*.8?'#91caff':'#387db2');
  dot(px,edge+1,dx<56?'#41ae92':'#265581');
  if((dx+1)%5<3)dot(px,edge+5,'#143453');
  if((dx+8)%16<10)dot(px,edge+8,'#0a1c30');
 }
 const sheet=reels[reels.length-1];
 const final=sheet.count-1,sx=(final%10)*308,sy=Math.floor(final/10)*156;
 const gap=Math.min(78,Math.round(reach*.49));
 // Lift the audit team, magnifier and record from the existing artwork.
 ctx.globalCompositeOperation='lighten';
 ctx.drawImage(sheet.sheet,sx+101,sy+71,44,41,mid-gap-14,line(gap)-41,44,41);
 ctx.drawImage(sheet.sheet,sx+153,sy+65,51,47,mid+gap-39,line(gap)-47,51,47);
 ctx.globalCompositeOperation='source-over';
 // The agent's indicator blinks in time with the little verification marks.
 if(tick%26<5)dot(mid-gap-1,line(gap)-41,'#ffcc78',2,2);
 if(!reduced.matches)nightFrame=requestAnimationFrame(renderSky);
}
function sizeSky(){
 const pad=parseFloat(getComputedStyle(bridge).paddingBottom);
 const pixel=Math.min(pad/86,Math.max(1.25,Math.min(innerWidth/466,innerHeight/390,3)));
 sky.width=Math.round(sky.clientWidth/pixel);
 sky.height=Math.round(sky.clientHeight/pixel);
}
let lastOffset=null;
// Reveal each line as it enters. The title is fully visible well before it reaches the top.
function ending(offset){
 const v=innerHeight;
 const t=Math.min(v*2+bridge.offsetHeight,Math.max(0,offset));
 if(t===lastOffset)return;
 lastOffset=t;
 travel=clamp(t/(v+bridge.offsetHeight));
 visible=t>0&&t<v+bridge.offsetHeight;
 sky.style.opacity=smooth((t/v-.08)/.45);
 if(visible&&!nightFrame)nightFrame=requestAnimationFrame(renderSky);
 const roll=reduced.matches?0:smooth((t/v-.91)/.375);
 bridge.style.setProperty('--tilt',roll*33+'deg');
 bridge.style.setProperty('--distance',-roll*160+'px');
 const positions=closing.map(el=>stageHeight-offset+el.offsetTop);
 for(const el of paperStart)positions.push(el.getBoundingClientRect().top-(parseFloat(el.style.getPropertyValue('--rise'))||0));
 const fade=smooth((t/v-.26)/.47);
 $('intro').style.setProperty('--scene-opacity',1-fade);
 shortcut.inert=fade>.95;
 positions.forEach((y,i)=>{
  const inStory=i<closing.length;
  const el=inStory?closing[i]:paperStart[i-closing.length];
  const enter=smooth((v-y)/(v*(inStory ? .15 : .22)));
  const leave=inStory?smooth((.08*v-y)/(.13*v)):0;
  el.style.setProperty('--reveal',enter*(1-leave));
  el.style.setProperty('--rise',((1-enter)*(inStory?16:25)-leave*12)+'px');
 });
}
// Native scrolling selects a scene. Its short transition completes on a clock,
// even if the scroll stops partway through a swipe. Units are fractions of
// the original scroll distance. Both title cards have their own reading time.
const stops=[0,1,1.84,2.67,3.5,4.33,5.16,6,6.86,7.73,8.6,9.44,10.27,11.13,12];
const last=stops.length-1;
const track=$('track');
const meter=document.createElement('div');
meter.className='meter';
meter.setAttribute('role','progressbar');
meter.setAttribute('aria-label',document.documentElement.lang.startsWith('zh')?'导读进度':'Story progress');
meter.setAttribute('aria-valuemin','1');
meter.setAttribute('aria-valuemax',String(stops.length));
const counter=document.createElement('span');
counter.innerHTML='<b></b><small> / '+stops.length+'</small>';
track.before(meter);
meter.append(counter,track);
const ticks=stops.map(()=>document.createElement('i'));
track.replaceChildren(...ticks);
function markScene(i){
 counter.firstChild.textContent=String(i+1).padStart(2,'0');
 meter.setAttribute('aria-valuenow',String(i+1));
 ticks.forEach((tick,k)=>tick.className=k<i?'done':k===i?'current':'');
}
let length=0,entry=0,played=0;
let scene=-1,step=1,top=0,stageHeight=0,ready=false,raf=0,film=0,shown='';
let start=0,from=-1;
const cardFor=i=>i<2?i:i===7?3:i===11?4:2;
const captionFor=i=>i<7?i-2:i<11?i-3:i-4;
function frameTime(i){
 if(i===0)return 1900;
 if(i===2)return 650;
 if(i>2&&i<7)return 420;
 if(i===8||i===9)return 2050;
 if(i===10)return 1800;
 return 1650;
}
// Use the source animation's pixel grid and translate its ink colours for daylight.
const light=()=>document.documentElement.dataset.theme==='light';
const inks=new Map(Object.entries({
 '83f4c1':'08745c','ffcc78':'975613','8fc6ff':'285fa4','91caff':'285fa4',
 'dda7ff':'7947a0','ff8969':'b63b26','fff3d4':'42301f','fff6df':'243633',
 'b1f8f5':'006b74','ffe0a7':'ae6424','f7913d':'d0772c','45ae8c':'389481'
}).map(([a,b])=>[parseInt(a,16),parseInt(b,16)]));
function paintPalette(c){
 const day=light();
 if(!day)return;
 if(location.protocol==='file:'){
  c.canvas.style.filter=day?'invert(1) hue-rotate(180deg)':'none';
  return;
 }
 const image=c.getImageData(0,0,c.canvas.width,c.canvas.height),d=image.data;
 for(let i=0;i<d.length;i+=4){
  const key=d[i]*65536+d[i+1]*256+d[i+2];
  if(key===0x030405||key===0){
   d[i]=250;d[i+1]=251;d[i+2]=248;
  }else if(day){
   let rgb=inks.get(key);
   if(rgb===undefined){
    const hi=Math.max(d[i],d[i+1],d[i+2]),lo=Math.min(d[i],d[i+1],d[i+2]);
    const channel=v=>Math.round(Math.max(0,Math.min(255,248-hi*.54-lo*.32-(hi-v)*.72)));
    rgb=(channel(d[i])<<16)|(channel(d[i+1])<<8)|channel(d[i+2]);
    inks.set(key,rgb);
   }
   d[i]=rgb>>16;d[i+1]=(rgb>>8)&255;d[i+2]=rgb&255;
  }
 }
 c.putImageData(image,0,0);
}
// An open book echoes the horizon, with a ribbon and light travelling along the pages.
const paper=document.querySelector('.paper-options');
const book=paper.querySelector('canvas');
const ink=book?.getContext('2d');
const arxivLink=paper.querySelector('.paper-arxiv');
const pdfLink=paper.querySelector('.paper-pdf');
let bookTimer,bookVisible=false;
function drawBook(){
 clearTimeout(bookTimer);
 if(!bookVisible||document.hidden||!ink)return;
 const w=Math.round(paper.clientWidth/2),h=Math.round(paper.clientHeight/2),mid=Math.floor(w/2);
 if(book.width!==w)book.width=w;
 if(book.height!==h)book.height=h;
 ink.clearRect(0,0,w,h);
 const tick=reduced.matches?0:Math.floor(performance.now()/135);
 const [mint,blue,gold,white,dust,shade]=light()?
  ['#08664e','#376ea4','#ac5a16','#624118','#7d9ca6','#9fc8c0']:
  ['#83f4c1','#91caff','#ffcc78','#fff6df','#42607b','#28665e'];
 function dot(x,y,c,a=1,dx=1,dy=1){
  ink.globalAlpha=a;ink.fillStyle=c;ink.fillRect(x,y,dx,dy);
 }
 const span=Math.min(134,Math.max(1,Math.floor(w*.385))),base=h-14;
 const clear=arxivLink.offsetWidth/4+5,lower=pdfLink.offsetWidth/4+2;
 const labelBottom=arxivLink.offsetHeight/2+2;
 for(const [u,v,d,p] of stars.slice(0,Math.ceil(w*.31))){
  const x=Math.floor(u*w),y=Math.floor(v*(h-20))+2;
  if(Math.abs(x-mid)<(y<labelBottom?clear:lower))continue;
  dot(x,y,(tick+Math.floor(p*55))%55<4?mint:dust,.37+d*.63);
 }
 for(const [i,u] of [.065,.19,.29,.69,.81,.935].entries()){
  const x=Math.round(w*u),y=[23,9,30,31,12,25][i];
  if(Math.abs(x-mid)<(y<labelBottom?clear:lower))continue;
  const hue=[gold,mint,blue][i%3],size=(tick+11*i)%37<5?2:1;
  dot(x-size,y,hue,.8,2*size+1);dot(x,y-size,hue,.8,1,2*size+1);dot(x,y,white);
 }
 // Each leaf curves toward the spine. The cover extends past the page edges.
 for(let x=0;x<=span+9;x++){
  const u=Math.min(1,x/span);
  const y=base-Math.round(14*(2*u-u*u)-4*u**5);
  const bottom=base+9-Math.round(9*(2*u-u*u));
  for(const sign of [-1,1]){
   const px=mid+sign*x;
   dot(px,bottom,blue,.72,1,2);
   if(x>span+7)continue;
   dot(px,y+2,shade,.36,1,bottom-y-2);
   for(let k=1;k<=3;k++){
    if(x<=span+k*2)dot(px,y+2*k+Math.round(k*u),k===1?mint:blue,.6-k*.1);
   }
   if(x>span)continue;
   const shine=(tick+sign*13)%54/40;
   const lit=!reduced.matches&&Math.abs(u-shine)<.05;
   dot(px,y,x<4||lit?white:u<.65?mint:blue);
   dot(px,y+1,mint,.54);
  }
 }
 // The edge of a leaf rises from the right and settles on the left.
 const phase=tick%58;
 if(phase>0&&phase<14){
  const angle=Math.PI*phase/14,extent=Math.round(span*Math.cos(angle));
  const length=Math.abs(extent),rise=Math.sin(angle);
  if(!length)dot(mid,base-13,white,.85,1,13);
  for(let i=1;i<=length;i++){
   const u=i/length,px=mid+i*Math.sign(extent);
   const rest=14*(2*u-u*u)-4*u**5;
   const lift=13*u+5*Math.sin(Math.PI*u);
   const edge=base-Math.round(rest*(1-rise)+rise*lift);
   dot(px,edge,blue,.18,1,Math.max(1,base-edge));
   dot(px,edge,phase<7?white:mint,.9);
  }
 }
 // A split gold bookmark on the right-hand page.
 const tag=Math.round(span*.61);
 for(let x=0;x<9;x++){
  const px=mid+tag+x,top=base-11;
  dot(px,top,x<2?white:gold,1,1,17-Math.min(x,8-x));
 }
 dot(mid-3,base+8,mint,1,7,2);
 if(!reduced.matches)bookTimer=setTimeout(drawBook,135);
}
new IntersectionObserver(([entry])=>{bookVisible=entry.isIntersecting;drawBook()}).observe(paper);
new ResizeObserver(drawBook).observe(paper);
document.addEventListener('visibilitychange',drawBook);
// Draw a shallow version of the ending's stepped sunrise at the reader's width.
const horizon=startStory.querySelector('canvas');
const brush=horizon.getContext('2d');
let sunriseTimer,nearby=false;
function sunrise(){
 clearTimeout(sunriseTimer);
 if(!nearby||document.hidden)return;
 const w=horizon.width=Math.round(startStory.clientWidth/2);
 const h=horizon.height=79,m=Math.floor(w/2);
 const tick=reduced.matches?0:Math.floor(performance.now()/130);
 const day=light();
 const [mint,blue,gold,white,skyInk]=day?
 ['#197c65','#4779a5','#bc7023','#8c4e16','#97b3b5']:
 ['#83f4c1','#91caff','#ffcc78','#fff6df','#42607b'];
 function dot(x,y,color,a=1,width=1,height=1){
  brush.globalAlpha=a;brush.fillStyle=color;brush.fillRect(x,y,width,height);
 }
 for(const [u,v,d,p] of stars.slice(0,Math.ceil(w*.42))){
  const x=Math.floor(u*w),y=Math.floor(v*61)+3;
  if(Math.abs(x-m)<(y<29?Math.min(66,m*.75):28))continue;
  const pulse=(tick+Math.floor(p*49))%49;
  dot(x,y,pulse<5?mint:skyInk,.5+d*.48);
 }
 for(const [i,u] of [.073,.23,.35,.65,.78,.92].entries()){
  const x=Math.round(w*u),y=[24,43,32,45,36,15][i];
  const size=(tick+i*13)%36<6?2:1;
  const hue=[gold,blue,mint][i%3];
  dot(x-size,y,hue,.78,size*2+1);dot(x,y-size,hue,.78,1,size*2+1);dot(x,y,hue);
 }
 const r=14+Math.round(Math.sin(tick*.18));
 for(let x=-m;x<m;x++){
  const dx=Math.abs(x),u=dx/m,edge=59+Math.round(14*u*u);
  const a=Math.min(1,(1-u)*4);
  if(dx<r){
   const height=Math.round(Math.sqrt(r*r-x*x)*.68);
   for(let j=1;j<=height;j++){
    const dist=Math.hypot(x,1.45*j);
    if(dist<6)dot(m+x,59-j,dist<4?white:gold);
    else if((x+j)%2===0)dot(m+x,59-j,gold,(r-dist)/r);
   }
  }
  if(u>.82&&dx%5<2)continue;
  dot(m+x,edge,dx<17?gold:u<.55?mint:blue,a);
  dot(m+x,edge+1,mint,.45*a);
  if(dx%5<3)dot(m+x,edge+4,blue,.28*a);
  if(dx%13<5)dot(m+x,edge+7,blue,.15*a);
 }
 if(!reduced.matches)sunriseTimer=setTimeout(sunrise,130);
}
new IntersectionObserver(([entry])=>{nearby=entry.isIntersecting;sunrise()}).observe(startStory);
new ResizeObserver(sunrise).observe(startStory);
document.addEventListener('visibilitychange',sunrise);
new MutationObserver(()=>{
 drawBook();sunrise();shown='';
 if(ready&&fold.open){scene=-1;schedule()}
}).observe(document.documentElement,{attributeFilter:['data-theme']});

function animate(now){
 film=0;
 const duration=frameTime(scene);
 // Let a continuing swipe finish the illustration before the next scene.
 const distance=Math.abs(position(scrollY)-entry);
 const t=played=reduced.matches?1:Math.max(played,clamp((now-start)/duration),scene>=8?smooth(distance/.73):0);
 const index=captionFor(scene);
 const reverse=scene>=2&&scene<6&&from===scene+1;
 const clip=scene===0?{count:60,sheet:titleFilm}:reels[index+(reverse?1:0)];
 const frame=Math.round((reverse?1-t:t)*(clip.count-1));
 const key=scene+':'+frame+':'+reverse;
 if(key!==shown){
  const c=scene===0?coverPen:pen;
  const {width:w,height:h}=c.canvas;
  c.imageSmoothingEnabled=false;
  c.drawImage(clip.sheet,(frame%10)*w,Math.floor(frame/10)*h,w,h,0,0,w,h);
  paintPalette(c);
  shown=key;
 }
 if(t<1)film=requestAnimationFrame(animate);
}
function switchTo(i){
 cancelAnimationFrame(film);film=0;
 from=scene;scene=i;start=performance.now();
 entry=position(scrollY);played=0;markScene(i);
 const active=cardFor(i);
 cards.forEach((card,k)=>{
  card.classList.toggle('active',k===active);
  card.setAttribute('aria-hidden',String(k!==active));
 });
 $('stage').dataset.scene=i;
 hint.textContent=actions[i===0?0:i===11?1:2];
 const inside=active===2;
 captions.forEach((caption,k)=>{
  const visible=inside&&k===captionFor(i);
  caption.classList.toggle('active',visible);
  caption.setAttribute('aria-hidden',String(!visible));
 });
 if(inside){
  headline.parentElement.setAttribute('aria-hidden',String(i!==4));
  $('opening').hidden=true;
 }
 if(inside||i===0){
  animate(start);
  if(inside&&!reduced.matches&&(i>=8||i===2)&&from!==-1){
   canvas.animate([{opacity:.3},{opacity:1}],{duration:145,easing:'ease-out'});
  }
 }
}
function position(y){
 const x=Math.max(0,(y-top)/step);
 const end=stops.findIndex(s=>s>x);
 if(end<0)return last;
 return end-1+(x-stops[end-1])/(stops[end]-stops[end-1]);
}
function update(){
 raf=0;
 if(!ready||!fold.open)return;
 const y=scrollY,offset=y-top-length;
 const p=position(y);
 const bottom=document.querySelector('#intro .bottom');
 bottom.style.opacity=1-clamp(offset/(.13*stageHeight));
 bottom.inert=offset>.1*stageHeight;
 // Ignore small reversals at scene boundaries without intercepting the gesture.
 if(scene<0||Math.abs(p-scene)>.62)switchTo(Math.round(p));
 const fraction=scene===0?p/.62:scene===last?(p-last+.38)/.38:p-scene+.38;
 track.style.setProperty('--fill',.33+.67*clamp(fraction));
 ending(offset);
}
function schedule(){if(!raf)raf=requestAnimationFrame(update)}
function measure(){if(!fold.open)return;
 lastOffset=null;
 sizeSky();
 top=$('intro').getBoundingClientRect().top+scrollY;
 stageHeight=$('stage').offsetHeight;
 length=intro.offsetHeight-stageHeight;
 step=length/(stops[last]+.35);
 schedule();
}
$('advance').onclick=()=>{
 const next=(scene<0?Math.round(position(scrollY)):scene)+1;
 const behavior=reduced.matches?'instant':'smooth';
 if(next>last){
  bridge.querySelector('a').focus({preventScroll:true});
  window.scrollTo({top:top+length+stageHeight*.91,behavior});
 }else window.scrollTo({top:top+stops[next]*step,behavior});
};
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',measure,{passive:true});
addEventListener('pageshow',measure);
reduced.addEventListener('change',()=>{drawBook();sunrise();scene=-1;measure()});
document.fonts.ready.then(measure);
measure();
// Wait for the sheets to load. Decoding every large frame sheet at once can
// exhaust browser memory when readers switch languages. Canvas decodes on draw.
function loaded(image){
 return new Promise((resolve,reject)=>{
  if(image.complete){
   if(image.naturalWidth)resolve();
   else reject();
   return;
  }
  image.addEventListener('load',resolve,{once:true});
  image.addEventListener('error',reject,{once:true});
 });
}
Promise.all([loaded(titleFilm),...reels.map(r=>loaded(r.sheet))]).then(()=>{
 ready=true;measure();update();
}).catch(()=>{still.hidden=false;$('intro').hidden=true;$('bridge').hidden=true;document.querySelector('#reader .wordmark').hidden=true});
})();
