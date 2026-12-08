(() => {
  const scene = document.querySelector('.margin-audit');
  const article = document.querySelector('#paper article');
  if (!scene || !article) return;
  const openingFigure = article.querySelector('.manuscript-figure');
  const openingAnimation = article.querySelector('.illustration-pace');
  if (!openingFigure) return;
  const headings = [...article.querySelectorAll('h2')];
  const summaryHeading = headings.find(node => /^Summary$/i.test(node.textContent.trim()));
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
  const clamp = value => Math.max(0, Math.min(1, value));
  const routes = [
    [[0,65,177],[.07,65,177],[.16,80,245],[.24,80,245],[.30,112,292],[.36,112,363],[.43,91,405],[.54,91,405],[.61,112,363],[.68,112,292],[.72,65,245],[.82,65,177],[1,65,177]],
    [[0,164,205],[.07,164,205],[.16,136,245],[.24,136,245],[.40,164,205],[.70,164,205],[.74,112,292],[.78,112,363],[.82,134,450],[.90,134,450],[.93,112,363],[.97,112,292],[1,164,205]],
    [[0,44,405],[.54,44,405],[.7,58,420],[.85,44,405],[1,44,405]],
    [[0,181,450],[.3,170,425],[.6,181,450],[1,181,450]]
  ];
  const encounters = [[.17,.20,0],[.20,.23,1],[.43,.485,0],[.485,.54,2],[.82,.86,1],[.86,.90,3]];
  const stages = ['collect','trace','compare','investigate','challenge','report'];
  const stageEdges = [0,.15,.34,.6,.78,.9];
  const evidenceEdges = [.18,.5];
  let room = false;
  let active = false;
  let frame = 0;
  let clock = 0;
  let target = 0;
  let progress = 0;
  let start = Infinity;
  let heroFadeStart = 0;
  let heroEnd = 0;
  let hero = false;
  let milestones = [];
  let lastTime = 0;

  function updateStory() {
    hero = scrollY < heroEnd;
    active = room && (hero || scrollY > start);
    scene.hidden = !active;
    scene.classList.toggle('is-visible', active);
    scene.style.setProperty('--audit-emergence', hero ? 1-clamp((scrollY-heroFadeStart)/(heroEnd-heroFadeStart)) : clamp((scrollY-start)/240));
    let next = 0;
    if (!hero) for (let i = 1; i < milestones.length; i++) {
      const a = milestones[i-1], b = milestones[i];
      if (scrollY < a.y) break;
      next = a.p + (b.p-a.p) * clamp((scrollY-a.y)/(b.y-a.y));
      if (scrollY <= b.y) break;
    }
    progress = next;
    target = hero ? Math.max(0,scrollY) : progress * 23100;
    if (!active) {
      cancelAnimationFrame(frame); frame = 0; lastTime = 0; clock = target;
    }
  }

  function position(route, phase) {
    const last = route[route.length-1];
    if (phase >= last[0]) return {x:last[1],y:last[2],walking:false};
    const end = route.findIndex(point => point[0] > phase);
    const a = route[Math.max(0, end - 1)];
    const b = route[end < 0 ? route.length - 1 : end];
    const t = Math.max(0, Math.min(1, (phase - a[0]) / (b[0] - a[0] || 1)));
    const ease = t * t * (3 - 2 * t);
    return {x:a[1] + (b[1] - a[1]) * ease, y:a[2] + (b[2] - a[2]) * ease, walking:a[1] !== b[1] || a[2] !== b[2]};
  }

  function paint() {
    const story = hero ? 0 : clamp(clock / 23100);
    const phase = ((hero ? clock : Math.min(clock, .78 * 23100)) / 4200) % 1;
    const gathering = clamp((story - .78) / .16);
    const stage = stageEdges.reduce((current, edge, i) => story >= edge ? i : current, 0);
    const points = routes.map((route,i) => {
      const start = position(route, phase);
      if (!gathering) return start;
      const paths = [
        [[0,start.x,start.y],[.15,112,292],[.38,112,363],[.7,58,450],[1,58,450]],
        [[0,start.x,start.y],[.25,start.x,start.y],[.47,112,292],[.72,112,363],[1,164,450]],
        [[0,start.x,start.y],[.45,58,511],[1,58,511]],
        [[0,start.x,start.y],[.55,164,511],[1,164,511]]
      ];
      return position(paths[i], gathering);
    });
    for (let pass = 0; pass < 8; pass++) {
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const a = points[i], b = points[j];
          const dx = (b.x - a.x) / 42, dy = (b.y - a.y) / 52;
          const distance = Math.hypot(dx, dy);
          if (distance >= 1) continue;
          const push = (1 - distance) / 2;
          const nx = distance > .01 ? dx / distance : 1;
          const ny = distance > .01 ? dy / distance : 0;
          a.x -= nx * push * 42; a.y -= ny * push * 52;
          b.x += nx * push * 42; b.y += ny * push * 52;
        }
      }
      points.forEach((p,i) => {
        p.x = Math.max(38,Math.min(182,p.x));
        p.y = Math.max(i < 2 ? 122 : 376,Math.min(520,p.y));
        if (i < 2 && p.y >= 310 && p.y <= 374) p.x = Math.max(103,Math.min(121,p.x));
      });
    }
    actors.forEach((actor, i) => {
      const p = points[i];
      const stride = p.walking ? Math.sin(clock / 20 + i * 2) : 0;
      actor.node.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      actor.body.setAttribute('transform', `translate(0 ${p.walking ? -Math.abs(stride) * 1.5 : 0})`);
      actor.feet[0].setAttribute('transform', `translate(0 ${stride * 2})`);
      actor.feet[1].setAttribute('transform', `translate(0 ${-stride * 2})`);
      if (actor.paper) actor.paper.setAttribute('opacity', story > .06 && p.y < 310 ? '1' : '0');
      if (actor.note) actor.note.setAttribute('opacity', story > .4 && story < .9 && p.y > 374 ? '1' : '0');
      actor.writing.setAttribute('opacity',clamp((story-.94)/.02));
      actor.writing.setAttribute('transform',`translate(0 ${story > .94 && story < 1 ? Math.sin(clock/24+i)*1.2 : 0})`);
    });
    const encounter = encounters.find(([a,b]) => phase >= a && phase < b);
    if (encounter && !gathering) {
      const [a,b,i] = encounter;
      const x = Math.max(34,Math.min(186,points[i].x));
      const y = points[i].y-55;
      signal.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      signal.setAttribute('opacity', Math.min(1,(phase-a)*140,(b-phase)*140));
      signal.dataset.speaker = String(i);
    } else {
      signal.setAttribute('opacity','0');
      signal.setAttribute('transform','translate(0 0)');
      signal.dataset.speaker = '';
    }
    signalKinds.forEach((icon,i) => icon.setAttribute('opacity',i===stage?'1':'0'));
    evidenceTray.setAttribute('opacity', clamp((story-.03)/.03));
    evidence.forEach((card,i) => card.setAttribute('opacity', clamp((story-evidenceEdges[i])/.025)));
    report.setAttribute('opacity', clamp((story-.91)/.03));
    reportLines.forEach((line,i) => line.setAttribute('opacity', clamp((story-(.94+i*.02))/.02)));
    scene.dataset.phase = phase.toFixed(3);
    scene.dataset.stage = stages[stage];
    scene.dataset.progress = story.toFixed(4);
    scene.dataset.evidenceCount = evidenceEdges.filter(edge => story >= edge+.025).length;
  }

  function tick(now) {
    frame = 0;
    if (!active || reduced.matches || document.hidden) { lastTime = 0; return; }
    const dt = lastTime ? Math.min(50, now - lastTime) : 16;
    lastTime = now;
    clock += (target - clock) * (1 - Math.exp(-dt / 90));
    const moving = Math.abs(target - clock) > .3;
    if (!moving) { clock = target; lastTime = 0; }
    paint();
    if (moving) frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (active && !reduced.matches && !document.hidden && !frame) frame = requestAnimationFrame(tick);
  }

  function layout() {
    const right = article.getBoundingClientRect().right;
    const available = innerWidth - right - 64;
    room = innerWidth >= 1320 && innerHeight >= 650 && available >= 160 && !reduced.matches;
    const summaryTop = (summaryHeading || firstSummaryItem)?.getBoundingClientRect().top + scrollY;
    const firstItemTop = (firstSummaryItem || summaryHeading)?.getBoundingClientRect().top + scrollY;
    heroFadeStart = Number.isFinite(summaryTop) ? Math.max(0,summaryTop-innerHeight*.65) : 0;
    heroEnd = Number.isFinite(firstItemTop) ? Math.max(heroFadeStart+160,firstItemTop-innerHeight*.35) : 0;
    start = Math.max(openingFigure.getBoundingClientRect().bottom, openingAnimation?.getBoundingClientRect().bottom || 0) + scrollY + 80;
    milestones = [{y:start,p:0}];
    const stops = [[/^2\./,.15],[/^3\./,.34],[/^4\./,.6],[/^5\./,.78],[/^6\./,.9],[/^References$/i,1]];
    for (const [pattern,p] of stops) {
      const heading = headings.find(node => pattern.test(node.textContent.trim()));
      if (!heading) continue;
      const y = heading.getBoundingClientRect().top + scrollY - innerHeight*.35;
      if (y > milestones[milestones.length-1].y) milestones.push({y,p});
    }
    if (milestones[milestones.length-1].p < 1) milestones.push({y:Math.max(start+1,article.getBoundingClientRect().bottom+scrollY-innerHeight),p:1});
    if (room) {
      const width = Math.min(220, available);
      scene.style.width = `${width}px`;
      scene.style.left = `${right + 32 + (available - width) / 2}px`;
    }
    updateStory();
    clock = target;
    if (active) paint();
  }

  addEventListener('scroll', () => {
    updateStory();
    wake();
  }, {passive:true});
  addEventListener('resize', layout);
  reduced.addEventListener('change', layout);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; lastTime = 0; }
    else { layout(); wake(); }
  });
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(article);
  layout();
})();
