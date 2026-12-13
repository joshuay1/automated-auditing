// Each sheet has ten columns of pixel art. Scroll position selects the frame.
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
    "motion/story/coordination.png?v=e5d01d28bbdd"
  ]
];
const byId=id=>document.getElementById(id);
const canvas=document.querySelector('.pic canvas'),ctx=canvas.getContext('2d',{alpha:false});
const clips=frames.map(([count,url])=>{
 const sheet=new Image();sheet.src=url;return {sheet,count};
});
const still=matchMedia('(prefers-reduced-motion: reduce)');
const captions=[...document.querySelectorAll('#words p')],hint=byId('advance').querySelector('span');
const clamp=v=>Math.min(1,Math.max(0,v)),ease=v=>clamp(v)*clamp(v)*(3-2*clamp(v));
let step=0,target=0,current=0,raf=0,prior=0,started=0,prev='',ready=false;
// The twelve intervals total twelve units. Give the evidence and audit scenes
// more space than the shorter questions. Scrolling and Continue use the same map.
const stops=[0,.92,1.90,2.98,4.12,5.26,6.31,7.39,8.50,9.38,10.18,11.07,12];
function sceneAt(y){
 const x=Math.max(0,y/step);
 const end=stops.findIndex(stop=>stop>x);
 if(end<0)return stops.length-1;
 return end-1+(x-stops[end-1])/(stops[end]-stops[end-1]);
}
let captionIndex=-1;
function paint(p){
 if(p>=4.5)return;
 // Hold the auditor's question until the monitoring sequence starts.
 const i=Math.min(4,Math.floor(p)+1);
 const {sheet,count}=clips[i];
 const n=Math.round(clamp(p-i+1)*(count-1)),key=i+'-'+n;
 if(!sheet.naturalWidth||prev===key)return;
 prev=key;
 const rect=[(n%10)*308,Math.floor(n/10)*156,308,156,0,0,308,156];
 ctx.imageSmoothingEnabled=false;ctx.drawImage(sheet,...rect);
 ctx.globalCompositeOperation="lighter";ctx.globalAlpha=.28;ctx.filter="blur(1px)";ctx.drawImage(sheet,...rect);
 ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;ctx.filter="none";
}

function story(p){
 const q=p;
 const lift=ease((q-.09)/.48);
 byId('opening').style.opacity=1-lift;
 byId('question').style.textTransform='none';
 byId('question').classList.toggle('solo',lift>.8);
 byId('opening').style.transform='translateY('+(-lift*46)+'%)';
 byId('content').querySelector('h2').style.transform='translateY('+(lift*19-17*ease((q-4.28)/.33)*(1-ease((q-6.05)/.31)))+'%)';
 const heading=byId('question');
 const label=q<4.5?'Can oversight keep up?':q<5.5?'automated auditing':'Continuous monitoring';
 const fade=still.matches?1:ease(Math.min(Math.abs(q-4.5),Math.abs(q-5.5))/.14);
 byId('proposal').style.opacity=q>=4.5&&q<5.5?fade:0;
 if(heading.textContent!==label)heading.textContent=label;
 const nextCaption=Math.min(captions.length-1,Math.round(q));
 const turn=ease((q-6.14)/.24);
 heading.style.opacity=(1-ease(turn/.54))*fade;
 byId('question').style.transform='translateY('+(-turn*50)+'%)';
 byId('international').style.opacity=ease((q-6.20)/.18);
 byId('international').style.transform='translateY('+(22-42*turn)+'%)';
 // Keep just one caption visible, even if a swipe stops halfway.
 if(nextCaption!==captionIndex){
   captions.forEach((el,i)=>{
     el.style.opacity=i===nextCaption?1:0;
     el.classList.toggle('arriving',i===nextCaption && captionIndex!==-1);
   });
   captionIndex=nextCaption;
 }
 paint(q);
}
let reviewID=-1,reviewStart=0,reviewFrame=0,reviewKey='',previousScene=false;
const snapshot=document.createElement('canvas');
snapshot.width=308;snapshot.height=156;
const snapshotPen=snapshot.getContext('2d');
function renderReview(now){
 reviewFrame=0;
 if(reviewID<0)return;
 const age=Math.max(0,now-reviewStart),progress=still.matches?1:clamp(age/(reviewID<2?4400:3150));
 const {sheet,count}=clips[5+reviewID];
 const n=Math.round(progress*(count-1)),key=reviewID+':'+n;
 if(reviewKey!==key||age<260){
   ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1;
   ctx.drawImage(sheet,(n%10)*308,Math.floor(n/10)*156,308,156,0,0,308,156);
   if(previousScene&&!still.matches&&age<240){
     ctx.globalAlpha=1-ease(age/240);ctx.drawImage(snapshot,0,0);ctx.globalAlpha=1;
   }
   prev='example'+key;reviewKey=key;
 }
 if(progress<1)reviewFrame=requestAnimationFrame(renderReview);
}
function chooseReview(a){
 // Start each check on arrival, so it continues while the reader pauses.
 const id=a<3.5?-1:a<4.5?0:a<5.4?1:a<6.38?-1:Math.min(4,Math.max(2,Math.round(a)-5));
 if(reviewID===id&&(!still.matches||!reviewFrame))return;
 cancelAnimationFrame(reviewFrame);reviewFrame=0;
 previousScene=reviewID>=0 || (id===0 && !!prev);
 if(previousScene)snapshotPen.drawImage(canvas,0,0);
 reviewID=id;reviewStart=performance.now();reviewKey='';
 if(id>=0)renderReview(reviewStart);
}
const titleFilm=new Image();
titleFilm.src='motion/story/cover.png?v=398398745f35';
let lastCover=-1;
const coverPen=byId('front').getContext('2d');
function coverDraw(t){
 const i=Math.round(59*clamp(t));
 if(i!==lastCover&&titleFilm.naturalWidth){
   coverPen.drawImage(titleFilm,i%10*288,Math.floor(i/10)*98,288,98,0,0,288,98);lastCover=i;
 }
}
const layers=[byId('cover'),byId('credits'),byId('content')];
const rows=[...byId('orgs').children];
function display(p){
 const u=still.matches?Math.round(p):p;
 const a=u<=2?u:u<6?2+(u-2)/4:u-3;
 const introIn=ease((a-.16)/.40),out=ease((a-1.29)/.43);
 const opacities=[1-introIn,introIn*(1-out),ease((a-1.42)/.42)];
 layers.forEach((el,i)=>{
   el.style.opacity=opacities[i];
   el.style.transform='translateY('+[-7*introIn,6*(1-introIn)-6*out,5*(1-opacities[2])][i]+'svh)';
 });
 rows.forEach((row,i)=>{
   const visible=ease((a-.28-.072*i)/.185);
   row.style.transform='translateY('+(1-visible)*.86+'em)';
   row.style.opacity=visible;
 });
 byId('track').firstElementChild.style.transform='scaleX('+(.025+.975*u/12)+')';
 const label=u<.5?'Scroll to explore':u>8.5&&u<9.5?'See examples':'Continue';
 if(hint.textContent!==label)hint.textContent=label;
 chooseReview(a);
 if(a<1.4)return;
 const section=clamp((a-5)/2);
 const scene=a<5?a-2:a>7?a-3:3+.40*ease(section*2)+.60*ease((section-.50)*2);
 story(Math.max(0,u<6?u-2:scene+3));
 if(a>5){
   byId('question').style.opacity=1-ease((a-5.1)/.31);
   byId('international').style.opacity=ease((a-5.24)/.33);
 }
 const spread=ease((a-6.04)/.57);
 const opacity=1-ease((a-5.1)/.29)+ease((a-6.41)/.42);
 canvas.parentElement.style.opacity=opacity;
 byId('words').style.opacity=1-ease((a-5.08)/.25)+ease((a-6.59)/.30);
 if(a>5){
   const title=byId('international');
   const {dx,dy,scale,boxHeight}=titleLayout;


   title.style.transform='translate('+dx*(1-spread)+'px,'+(dy*(1-spread)-boxHeight*.20*spread)+'px) scale('+(1+(scale-1)*(1-spread))+')';

 }

 if(a<2)paint(clamp((a-1.4)/.6)-1);
}
let coverFrame=0,titleLayout,finishTimeout=0,settling=false,below=false;
const bottomBar=document.querySelector('#intro .bottom');
let anchor=0,offset=0,stageHeight=0,exiting=false;
// Resume from the image the reader paused on, blending back into the timeline.
function visualPosition(){
 if(still.matches)return Math.round(target);
 if(settling)return Math.round(target);
 if(!offset)return target;
 const dir=Math.sign(target-anchor);
 const distance=Math.abs(Math.round(anchor)+dir-anchor);
 const weight=dir?clamp(1-Math.abs(target-anchor)/distance):1;
 if(!weight)offset=0;
 return target+offset*weight;
}
function playCover(now){
 if(!started)started=now;
 const t=(still.matches||target>.18)?1:(now-started)/2400;
 coverDraw(t);
 if(t<1)coverFrame=requestAnimationFrame(playCover);
}
// Only interpolate artwork. The page retains the browser's native scroll position.
function tick(now){
 raf=0;
 if(!ready||below)return;
 const dt=Math.max(1,Math.min(48,now-(prior||now-16)));prior=now;
 const goal=visualPosition();
 const diff=goal-current;
 if(still.matches||Math.abs(diff)<.003||Math.abs(diff)>1.25)current=goal;
 else current+=diff*(1-Math.exp(-dt/(settling?95:56)));
 display(current);
 if(current!==goal)raf=requestAnimationFrame(tick);
}
function schedule(){if(!raf&&ready&&!below)raf=requestAnimationFrame(tick)}
function finish(){
 if(below||still.matches)return;
 settling=true;schedule();
}
function update(force=false){
 const pos=window.scrollY;
 const past=pos>12*step+stageHeight;
 if(exiting || (!past && (below || pos>12*step))){
   const fade=clamp((pos-12*step)/(.14*stageHeight));
   bottomBar.style.opacity=1-fade;
   bottomBar.inert=fade>.7;
   exiting=!past && fade>0;
 }
 if(past){
   if(!below){below=true;cancelAnimationFrame(reviewFrame);reviewID=-1;reviewFrame=0;clearTimeout(finishTimeout);}
   offset=0;current=target=12;return;
 }
 const reenter=below;below=false;
 const value=sceneAt(pos);
 if(!reenter&&force!==true&&target===value)return;
 if(settling){
   anchor=target;
   const drift=current-anchor;
   offset=Math.sign(drift)===Math.sign(Math.round(anchor)-anchor)?drift:0;
 }
 if(reenter||force===true)offset=0;
 target=value;settling=false;
 clearTimeout(finishTimeout);
 if(!still.matches && target!==Math.round(target))finishTimeout=setTimeout(finish,155);
 schedule();
}
function measure(){
 const el=byId('international'),box=el.parentElement,content=byId('content');
 stageHeight=byId('stage').offsetHeight;
 step=(byId('intro').offsetHeight-stageHeight)/12;
 titleLayout={dx:(content.clientWidth-box.offsetWidth)/2-box.offsetLeft,
  dy:content.clientHeight/2-box.offsetTop-box.offsetHeight*.69,
  scale:Math.min(1.32,content.clientWidth*.91/el.scrollWidth+.18),boxHeight:box.offsetHeight};
 update(true);
}
function go(){
 const next=Math.round(sceneAt(scrollY))+1;
 if(next>12){byId('reader').focus({preventScroll:true});byId('reader').scrollIntoView({behavior:still.matches?'instant':'smooth'});return}
 window.scrollTo({top:stops[next]*step,behavior:still.matches?'instant':'smooth'});
}
byId('advance').onclick=go;
window.addEventListener('scroll',update,{passive:true});
window.addEventListener('resize',measure,{passive:true});
window.addEventListener('pageshow',measure);
still.addEventListener('change',measure);
document.fonts.ready.then(measure);
measure();
Promise.all([titleFilm.decode(),...clips.map(c=>c.sheet.decode())]).then(()=>{
 ready=true;measure();current=target;if(!below)display(current);
 coverFrame=requestAnimationFrame(playCover);
}).catch(()=>{byId('intro').hidden=true;byId('bridge').hidden=true;document.querySelector('#reader .wordmark').hidden=true});

})();
