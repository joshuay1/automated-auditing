(() => {
  const scene=document.querySelector('.pace-scene');
  if(!scene)return;
  let complete=false,playedFor=0,parentVisible=window.parent===window;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const printView=new URLSearchParams(location.search).get('view')==='print';
  const duration=4800;
  const evidence=[...scene.querySelectorAll('[data-arrival]')];
  let shown=-1;
  let elapsed=0,last=0,running=false,frame=0,visible=false,printing=printView;
  function render(){
    const stage=reduced.matches||printing?3:Math.min(3,Math.floor(elapsed/(duration/4)));
    scene.dataset.stage=String(stage);
    const count=reduced.matches||printing?evidence.length:Math.min(evidence.length,2+Math.floor(evidence.length*Math.pow(elapsed/duration,1.6)));
    if(count!==shown){evidence.forEach((item,i)=>item.style.opacity=i<count?'1':'0');shown=count;}
    scene.style.setProperty('--paper-speed',`${0.9-stage*0.2}s`);
  }
  function stop(){
    running=false;cancelAnimationFrame(frame);scene.classList.remove('is-running');
  }
  function tick(now){
    if(!running)return;
    if(!last)last=now;
    if(reduced.matches||printing||document.hidden){render();stop();return;}
    elapsed=(elapsed+now-last)%duration;last=now;render();
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    render();scene.dataset.playback=complete?'complete':visible&&parentVisible?'playing':'offscreen';
    if(visible&&!document.hidden&&!printing&&!reduced.matches&&!complete&&parentVisible){
      if(!running){
        running=true;last=0;scene.classList.add('is-running');
        frame=requestAnimationFrame(tick);
      }
    }else stop();
  }
  if(!('IntersectionObserver' in window)){printing=true;render();return;}
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:.25}).observe(scene);
  window.addEventListener('message',event=>{
    if(event.source!==parent||event.data?.type!=='illustration-visibility')return;
    parentVisible=event.data.visible===true;sync();
  });
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  window.addEventListener('beforeprint',()=>{printing=true;sync();});
  window.addEventListener('afterprint',()=>{printing=printView;sync();});
  render();
})();

(() => {
      let lastHeight=0;
      const report=()=>{
        const height=Math.ceil(document.body.getBoundingClientRect().height);
        if(height!==lastHeight){lastHeight=height;parent.postMessage({type:'illustration-height',height},'*');}
      };
      window.addEventListener('message',event=>{
        if(event.source!==parent||event.data?.type!=='illustration-theme')return;
        if(['light','dark'].includes(event.data.theme))document.documentElement.dataset.theme=event.data.theme;
      });
      parent.postMessage({type:'illustration-ready'},'*');
      if('ResizeObserver' in window)new ResizeObserver(report).observe(document.body);
      window.addEventListener('resize',report);
      window.addEventListener('load',report);
      document.fonts.ready.then(report);
      report();
    })();
