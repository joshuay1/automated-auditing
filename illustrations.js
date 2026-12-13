(() => {
  const root = document.documentElement;
  const lang = root.lang.startsWith('zh') ? 'zh' : 'en';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fps = 24, columns = 10;
  const scenes = new Map();
  const version = new URL(document.currentScript.src).search;

  for (const canvas of document.querySelectorAll('canvas[data-scene]')) {
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    const last = Math.round(Number(canvas.dataset.seconds) * fps);
    scenes.set(canvas, {canvas, ctx, last, visible: false, elapsed: 0, raf: 0});
    canvas.hidden = false;
  }

  function stop(scene) {
    cancelAnimationFrame(scene.raf);
    scene.raf = 0;
    scene.previous = null;
    scene.sheet = null;
  }

  // Draw only the current tile. Retain the last frame for reading.
  function draw(scene, index) {
    if (scene.drawn === index) return;
    const {width, height} = scene.canvas;
    scene.ctx.drawImage(scene.sheet, index % columns * width,
      Math.floor(index / columns) * height, width, height, 0, 0, width, height);
    scene.drawn = index;
  }

  function refresh(scene) {
    if (!scene.visible || document.hidden) return;
    const {canvas, last} = scene;
    const theme = root.dataset.theme === 'light' ? 'light' : 'dark';
    const src = 'motion/scenes/' + canvas.dataset.scene + '-' + lang + '-' + theme + '.webp' + version;
    const still = reduced.matches || !observer;
    if (scene.src === src && scene.still === still && (scene.sheet || scene.drawn === last)) return;
    stop(scene);
    if (scene.still !== still) scene.elapsed = 0;
    scene.still = still;
    scene.src = src;
    scene.drawn = -1;
    const image = new Image();
    scene.sheet = image;
    function tick(now) {
      if (scene.sheet !== image) return;
      if (scene.previous != null) scene.elapsed += Math.min(120, now - scene.previous);
      scene.previous = now;
      const frame = still ? last : Math.min(last, Math.floor(scene.elapsed * fps / 1000));
      draw(scene, frame);
      if (frame === last) stop(scene);
      else scene.raf = requestAnimationFrame(tick);
    }
    image.onload = () => {
      if (scene.sheet === image) scene.raf = requestAnimationFrame(tick);
    };
    image.onerror = () => {
      if (scene.sheet !== image) return;
      stop(scene);
      canvas.hidden = true;
      observer?.unobserve(canvas);
      scene.visible = false;
      syncMargin();
    };
    image.src = src;
  }

  // Keep the side investigation quiet beside an inline scene.
  function syncMargin() {
    root.classList.toggle('inline-scene-visible', [...scenes.values()].some(s => s.visible));
  }

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = scenes.get(entry.target);
      scene.visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
      if (scene.visible) refresh(scene);
      else {
        stop(scene);
        if (!entry.isIntersecting) {
          scene.elapsed = 0;
          scene.drawn = -1;
          scene.ctx.clearRect(0, 0, scene.canvas.width, scene.canvas.height);
        }
      }
    }
    syncMargin();
  }, {threshold: [0, 0.35]}) : null;

  scenes.forEach(scene => {
    if (observer) observer.observe(scene.canvas);
    else { scene.visible = true; refresh(scene); }
  });
  const update = () => scenes.forEach(refresh);
  new MutationObserver(update).observe(root, {attributes: true, attributeFilter: ['data-theme']});
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) scenes.forEach(stop);
    else update();
  });
})();
