(() => {
  const scene = document.querySelector('.margin-audit');
  const article = document.querySelector('#paper article');
  if (!scene || !article) return;
  const reader = document.getElementById('reader');
  const openingFigure = article.querySelector('.manuscript-figure');
  const openingAnimation = article.querySelector('.audit-scene');
  if (!openingFigure) return;
  const headings = [...article.querySelectorAll('h2,h3,h4')];
  const summaryHeading = document.getElementById('h.vhnnxsiemctf');
  const firstSummaryItem = article.querySelector('.summary-item');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const actors = [...scene.querySelectorAll('[data-audit-agent]')].map(node => ({
    node, body: node.querySelector('[data-actor-body]'),
    feet: [...node.querySelectorAll('[data-foot]')],
    paper: node.querySelector('[data-actor-paper]'),
    note: node.querySelector('[data-actor-note]'),
    writing: node.querySelector('[data-actor-writing]')
  }));
  const signal = scene.querySelector('[data-audit-signal]');
  const signalKinds = [...scene.querySelectorAll('[data-signal-kind]')];
  const evidenceTray = scene.querySelector('[data-evidence-tray]');
  const evidence = [...scene.querySelectorAll('[data-evidence]')];
  const report = scene.querySelector('[data-audit-report]');
  const reportLines = [...scene.querySelectorAll('[data-report-line]')];
  const gateCue = scene.querySelector('[data-gate-cue]');
  const gapCue = scene.querySelector('[data-gap-cue]');
  const clamp = value => Math.max(0, Math.min(1, value));
  const home = [[65,177],[164,205],[44,405],[181,450]];
  const shared = [[58,450],[164,450],[58,511],[164,511]];
  // Each pose is a quiet task at an existing object, not another prop.
  const modes = {
    collect: {pose:home, icon:'collect', speakers:[0,1]},
    scope: {pose:[[91,405],[136,245],[44,405],[181,450]], icon:'scope', speakers:[2,0]},
    claims: {pose:[[80,245],[136,245],[44,405],[181,450]], icon:'compare', speakers:[0,1]},
    autonomy: {pose:[[65,177],[134,450],[44,405],[181,450]], icon:'investigate', speakers:[3,1]},
    privacy: {pose:[[112,292],[134,450],[58,420],[181,450]], icon:'privacy', speakers:[1,3], gate:true},
    logging: {pose:[[65,177],[136,245],[44,405],[181,450]], icon:'trace', speakers:[0,1]},
    trace: {pose:[[60,292],[78,180],[44,405],[181,450]], icon:'trace', speakers:[1,0]},
    custody: {pose:[[80,245],[164,205],[44,405],[181,450]], icon:'privacy', speakers:[0,1], gate:true},
    compare: {pose:[[80,245],[136,245],[44,405],[181,450]], icon:'compare', speakers:[1,0]},
    review: {pose:[[80,245],[164,205],[78,180],[181,450]], icon:'report', speakers:[0,2]},
    independent: {pose:[[65,177],[134,450],[44,405],[181,450]], icon:'report', speakers:[1,3]},
    pilot: {pose:[[65,177],[134,450],[136,245],[181,450]], icon:'compare', speakers:[2,0]},
    verify: {pose:[[65,177],[136,245],[60,292],[181,450]], icon:'trace', speakers:[2,1]},
    risks: {pose:[[60,292],[164,205],[58,420],[181,450]], icon:'challenge', speakers:[0,1], gap:true},
    challenge: {pose:[[91,405],[136,245],[44,405],[181,450]], icon:'challenge', speakers:[2,0], gap:true},
    participation: {pose:shared, icon:'compare', speakers:[2,3]},
    report: {pose:shared, icon:'report', speakers:[]}
  };
  // Matched by section number so revised wording and chapter lengths do not
  // change the meaning of the scene. The reading line is 35% down the viewport.
  const sections = {
    '2':'scope', '2.1':'scope', '2.2':'claims', '2.3':'autonomy', '2.4':'privacy',
    '3':'logging', '3.1':'logging', '3.1.1':'logging', '3.1.2':'trace', '3.1.3':'custody',
    '3.2':'privacy', '3.3':'compare', '3.4':'review', '3.5':'independent',
    '4':'pilot', '4.1':'pilot', '4.2':'compare', '4.3':'verify', '4.4':'risks',
    '5':'challenge', '5.1':'risks', '5.2':'privacy', '5.3':'compare',
    '5.4':'challenge', '5.5':'verify', '5.6':'participation', '6':'report'
  };
  let room = false, active = false, frame = 0, clock = 0, target = 0;
  let start = Infinity, heroFadeStart = 0, heroEnd = 0, hero = false;
  let milestones = [], reportIndex = Infinity, lastTime = 0;

  function updateStory() {
    hero = scrollY < heroEnd && (!reader || reader.getBoundingClientRect().top < innerHeight * .2);
    active = room && (hero || scrollY > start);
    scene.hidden = !active;
    scene.classList.toggle('is-visible', active);
    scene.style.setProperty('--audit-emergence', hero ? 1-clamp((scrollY-heroFadeStart)/(heroEnd-heroFadeStart)) : clamp((scrollY-start)/240));
    target = hero ? clamp(scrollY/Math.max(1,heroEnd))*.5 : 0;
    if (!hero) for (let i = 1; i < milestones.length; i++) {
      const a = milestones[i-1], b = milestones[i];
      if (scrollY < a.y) break;
      target = i - 1 + clamp((scrollY-a.y)/(b.y-a.y));
      if (scrollY <= b.y) break;
    }
    if (!active) {
      cancelAnimationFrame(frame); frame = 0; lastTime = 0; clock = target;
    }
  }

  function position(route, phase) {
    const last = route[route.length-1];
    if (phase >= last[0]) return {x:last[1],y:last[2],walking:false};
    const end = route.findIndex(point => point[0] > phase);
    const a = route[Math.max(0,end-1)], b = route[end < 0 ? route.length-1 : end];
    const t = clamp((phase-a[0])/(b[0]-a[0] || 1));
    const ease = t*t*(3-2*t);
    return {x:a[1]+(b[1]-a[1])*ease,y:a[2]+(b[2]-a[2])*ease,walking:a[1]!==b[1] || a[2]!==b[2]};
  }

  function travel(from, to, phase, actor, crossings) {
    // Humans and agents share the gate, taking turns when paths cross.
    const slot = crossings.indexOf(actor);
    const span = .6 / Math.max(1,crossings.length);
    const begin = .02 + Math.max(0,slot)*span;
    const times = slot>=0 && crossings.length>1
      ? [begin,begin+span*.27,begin+span*.60,begin+span]
      : [actor===1?.12:.04,.28,.44,.62];
    const route = [[0,...from],[times[0],...from]];
    if ((from[1] < 330) !== (to[1] < 330)) {
      const entering = to[1] < 330;
      route.push([times[1],112,entering?363:292],[times[2],112,entering?292:363]);
    }
    route.push([times[3],...to],[1,...to]);
    return position(route,phase);
  }

  function paint() {
    const last = milestones.length-1;
    const story = hero ? 0 : clamp(clock/Math.max(1,last));
    const index = Math.min(Math.floor(clock),last);
    const beat = milestones[index] || {key:'1',mode:'collect'};
    const mode = modes[hero?'collect':beat.mode];
    const previous = modes[milestones[Math.max(0,index-1)]?.mode || 'collect'].pose;
    const phase = hero ? clock : clock-index;
    const ending = hero ? 0 : clamp(clock-reportIndex);
    const destinations = hero ? modes.claims.pose : mode.pose;
    const origins = hero ? home : previous;
    const crossings = destinations.map((to,i)=>(origins[i][1]<330)!==(to[1]<330)?i:-1).filter(i=>i>=0);
    const points = destinations.map((to,i) => travel(origins[i],to,phase,i,crossings));
    for (let pass = 0; pass < 8; pass++) {
      for (let i = 0; i < points.length; i++) for (let j = i+1; j < points.length; j++) {
        const a = points[i], b = points[j];
        const dx = (b.x-a.x)/42, dy = (b.y-a.y)/52;
        const distance = Math.hypot(dx,dy);
        if (distance >= 1) continue;
        const push = (1-distance)/2;
        const nx = distance > .01 ? dx/distance : 1;
        const ny = distance > .01 ? dy/distance : 0;
        a.x -= nx*push*42; a.y -= ny*push*52;
        b.x += nx*push*42; b.y += ny*push*52;
      }
      points.forEach((p,i) => {
        p.x = Math.max(38,Math.min(182,p.x));
        p.y = Math.max(i===3?376:122,Math.min(520,p.y));
        if (p.y>=310 && p.y<=374) p.x = Math.max(103,Math.min(121,p.x));
      });
    }
    actors.forEach((actor,i) => {
      const p = points[i], stride = p.walking ? Math.sin(clock*120+i*2) : 0;
      actor.node.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      actor.body.setAttribute('transform',`translate(0 ${p.walking?-Math.abs(stride)*1.5:0})`);
      actor.feet[0].setAttribute('transform',`translate(0 ${stride*2})`);
      actor.feet[1].setAttribute('transform',`translate(0 ${-stride*2})`);
      if (actor.paper) actor.paper.setAttribute('opacity',!hero && clock>.1 && p.y<310?'1':'0');
      if (actor.note) actor.note.setAttribute('opacity',!hero && p.y>374 && !ending?'1':'0');
      actor.writing.setAttribute('opacity',clamp((ending-.4)/.15));
      actor.writing.setAttribute('transform',`translate(0 ${ending>.4 && ending<1?Math.sin(clock*90+i)*1.2:0})`);
    });
    // One wordless exchange after arriving at the section's task.
    const turn = phase>=.64 && phase<.78 ? 0 : phase>=.80 && phase<.96 ? 1 : -1;
    const speaker = !hero && turn>=0 ? mode.speakers[turn] : undefined;
    if (speaker !== undefined) {
      const a = turn===0?.64:.80, b = turn===0?.78:.96;
      const x = Math.max(34,Math.min(186,points[speaker].x));
      const y = points[speaker].y-55;
      signal.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      signal.setAttribute('opacity',Math.min(1,(phase-a)*45,(b-phase)*45));
      signal.dataset.speaker = String(speaker);
    } else {
      signal.setAttribute('opacity','0'); signal.setAttribute('transform','translate(0 0)'); signal.dataset.speaker='';
    }
    signalKinds.forEach(icon => icon.setAttribute('opacity',icon.dataset.signalKind===mode.icon?'1':'0'));
    const cue = !hero ? Math.sin(Math.PI*phase)**2 : 0;
    if (gateCue) gateCue.setAttribute('opacity',mode.gate?cue*.7:0);
    if (gapCue) gapCue.setAttribute('opacity',mode.gap?cue*.8:0);
    evidenceTray.setAttribute('opacity',hero?0:clamp(clock/.15));
    evidence.forEach((card,i) => card.setAttribute('opacity',hero?0:clamp((clock-(.2+i))/.2)));
    report.setAttribute('opacity',clamp((ending-.15)/.2));
    reportLines.forEach((line,i) => line.setAttribute('opacity',ending===1?1:clamp((ending-(.4+i*.2))/.2)));
    scene.dataset.phase = phase.toFixed(3);
    scene.dataset.section = hero?'opening':beat.key;
    scene.dataset.stage = hero?'collect':beat.mode;
    scene.dataset.progress = story.toFixed(4);
    scene.dataset.evidenceCount = hero?0:[.4,1.4].filter(edge=>clock>=edge).length;
  }

  function tick(now) {
    frame=0;
    if (!active || reduced.matches || document.hidden) {lastTime=0;return;}
    const dt=lastTime?Math.min(50,now-lastTime):16;
    lastTime=now;
    clock+=(target-clock)*(1-Math.exp(-dt/90));
    const moving=Math.abs(target-clock)>.00001;
    if (!moving) {clock=target;lastTime=0;}
    paint();
    if (moving) frame=requestAnimationFrame(tick);
  }
  function wake() {
    if (active && !reduced.matches && !document.hidden && !frame) frame=requestAnimationFrame(tick);
  }
  function layout() {
    const right=article.getBoundingClientRect().right;
    const available=innerWidth-right-64;
    room=innerWidth>=1320 && innerHeight>=650 && available>=160 && !reduced.matches;
    const summaryTop=(summaryHeading||firstSummaryItem)?.getBoundingClientRect().top+scrollY;
    const firstItemTop=(firstSummaryItem||summaryHeading)?.getBoundingClientRect().top+scrollY;
    heroFadeStart=Number.isFinite(summaryTop)?Math.max(0,summaryTop-innerHeight*.65):0;
    heroEnd=Number.isFinite(firstItemTop)?Math.max(heroFadeStart+160,firstItemTop-innerHeight*.35):0;
    start=Math.max(openingFigure.getBoundingClientRect().bottom,openingAnimation?.getBoundingClientRect().bottom||0)+scrollY+80;
    milestones=[{y:start,key:'1',mode:'collect'}];
    for (const heading of headings) {
      const label=heading.textContent.trim();
      const key=label.match(/^(\d+(?:\.\d+)*)\.?\s/)?.[1];
      const mode=sections[key];
      if (!mode && heading.id!=='h.83y1x9fv8rld') continue;
      const y=heading.getBoundingClientRect().top+scrollY-innerHeight*.35;
      if (y>milestones[milestones.length-1].y) milestones.push({y,key:key||'references',mode:mode||'report'});
      if (heading.id==='h.83y1x9fv8rld') break;
    }
    reportIndex=milestones.findIndex(beat=>beat.key==='6');
    if (reportIndex<0) reportIndex=Infinity;
    if (milestones[milestones.length-1].key!=='references') milestones.push({y:Math.max(start+1,article.getBoundingClientRect().bottom+scrollY-innerHeight),key:'references',mode:'report'});
    if (room) {
      const width=Math.min(220,available);
      scene.style.width=`${width}px`;scene.style.left=`${right+32+(available-width)/2}px`;
    }
    updateStory();clock=target;
    if (active) paint();
  }
  addEventListener('scroll',()=>{updateStory();wake();},{passive:true});
  addEventListener('resize',layout);
  reduced.addEventListener('change',layout);
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {cancelAnimationFrame(frame);frame=0;lastTime=0;}
    else {layout();wake();}
  });
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(article);
  layout();
})();
