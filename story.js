// Each sheet has ten columns of pixel art. Scroll selects a scene, then its animation finishes independently.
(() => {
document.getElementById('intro').hidden=false;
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
const reels=frames.map(([count,src])=>({count,sheet:load(src)}));
const titleFilm=load('motion/story/cover.png?v=398398745f35');
const coverPen=$('front').getContext('2d');
const canvas=document.querySelector('#intro .pic canvas');
const pen=canvas.getContext('2d',{alpha:false});
const captions=[...document.querySelectorAll('#words p')];
const headline=$('question');
const hint=$('advance').querySelector('span');
const cards=[$('cover'),$('credits'),$('content'),$('proposal'),$('verification')];
const endTitle=document.querySelector('#bridge b');
// Native scrolling selects a scene. Its short transition completes on a clock,
// even if the scroll stops partway through a swipe. Units are fractions of
// the original scroll distance. Both title cards have their own reading time.
const stops=[0,.88,1.82,2.84,3.89,4.96,5.91,6.68,7.65,8.69,9.43,10.25,11.08,12];
const last=stops.length-1;
let scene=-1,step=1,top=0,stageHeight=0,ready=false,raf=0,film=0,shown='';
let start=0,from=-1;
const cardFor=i=>i<2?i:i===7?3:i===10?4:2;
const captionFor=i=>i<7?i-2:i<10?i-3:i-4;
function frameTime(i){
 if(i===0)return 1900;
 if(i===2)return 650;
 if(i>2&&i<7)return 420;
 if(i===8||i===9)return 2850;
 return 2150;
}
function animate(now){
 film=0;
 const duration=frameTime(scene);
 const t=reduced.matches?1:clamp((now-start)/duration);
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
  shown=key;
 }
 if(t<1)film=requestAnimationFrame(animate);
}
function switchTo(i){
 cancelAnimationFrame(film);film=0;
 from=scene;scene=i;start=performance.now();
 const active=cardFor(i);
 cards.forEach((card,k)=>{
  card.classList.toggle('active',k===active);
  card.setAttribute('aria-hidden',String(k!==active));
 });
 $('stage').dataset.scene=i;
 hint.textContent=i===0?'Scroll to explore':i===10?'See examples':'Continue';
 const inside=active===2;
 captions.forEach((caption,k)=>{
  const visible=inside&&k===captionFor(i);
  caption.classList.toggle('active',visible);
  caption.setAttribute('aria-hidden',String(!visible));
 });
 if(inside){
  const label=i<=6?'Can oversight keep up?':i===8?'Automated auditing':i===9?'Continuous monitoring':'What could automated auditing verify?';
  if(headline.textContent!==label)headline.textContent=label;
  $('opening').hidden=i!==2;
  headline.classList.toggle('examples',i>10);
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
 if(!ready)return;
 const y=scrollY,offset=y-top-last*step;
 const p=position(y);
 const bottom=document.querySelector('#intro .bottom');
 bottom.style.opacity=1-clamp(offset/(.13*stageHeight));
 bottom.inert=offset>.1*stageHeight;
 $('track').firstElementChild.style.transform='scaleX('+(.025+.975*p/last)+')';
 // A little hysteresis prevents bouncing at a boundary on a trackpad.
 if(scene<0||Math.abs(p-scene)>.55)switchTo(Math.round(p));
 if(offset>0||endTitle.firstElementChild.style.transform){
  const v=innerHeight;
  const yTitle=endTitle.getBoundingClientRect().top;
  const enter=reduced.matches?1:smooth((v-yTitle)/(.37*v));
  const leave=reduced.matches?0:smooth((.37*v-yTitle)/(.32*v));
  const depth=leave*leave;
  const word=endTitle.firstElementChild;
  word.style.transform='perspective(620px) translateY('+((1-enter)*38-58*depth)+'%) translateZ('+((1-enter)*120-540*depth)+'px) rotateX('+((1-enter)*18+depth*52)+'deg)';
  word.style.opacity=enter*(1-leave);
 }
}
function schedule(){if(!raf)raf=requestAnimationFrame(update)}
function measure(){
 top=$('intro').getBoundingClientRect().top+scrollY;
 stageHeight=$('stage').offsetHeight;
 step=($('intro').offsetHeight-stageHeight)/stops[last];
 schedule();
}
$('advance').onclick=()=>{
 const next=(scene<0?Math.round(position(scrollY)):scene)+1;
 const behavior=reduced.matches?'instant':'smooth';
 if(next>last){
  $('reader').focus({preventScroll:true});
  $('reader').scrollIntoView({behavior});
 }else window.scrollTo({top:top+stops[next]*step,behavior});
};
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',measure,{passive:true});
addEventListener('pageshow',measure);
reduced.addEventListener('change',()=>{scene=-1;measure()});
document.fonts.ready.then(measure);
measure();
Promise.all([titleFilm.decode(),...reels.map(r=>r.sheet.decode())]).then(()=>{
 ready=true;measure();update();
}).catch(()=>{$('intro').hidden=true;$('bridge').hidden=true;document.querySelector('#reader .wordmark').hidden=true});
})();
