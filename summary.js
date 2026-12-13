(() => {
  const list = document.querySelector('.summary-list');
  const items = [...document.querySelectorAll('.summary-item')];
  if (!list || !items.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let inView = true;
  const chinese = document.documentElement.lang === 'zh-Hans';
  const segmenter = chinese && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh-Hans', {granularity: 'word'}) : null;
  const splitWords = text => !chinese ? text.split(/(\s+)/)
    : segmenter ? [...segmenter.segment(text)].map(item => item.segment) : Array.from(text);
  const words = items.map(item => {
    const lead = item.querySelector('.summary-takeaway');
    const walker = document.createTreeWalker(lead, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      for (const part of splitWords(node.textContent)) {
        if (!part || /^\s+$/.test(part)) fragment.append(document.createTextNode(part));
        else {
          const word = document.createElement('span');
          word.className = 'summary-word';
          word.textContent = part;
          fragment.append(word);
        }
      }
      node.replaceWith(fragment);
    }
    return [...lead.querySelectorAll('.summary-word')];
  });
  list.classList.add('summary-story');
  function update() {
    frame = 0;
    if (!inView || document.hidden) return;
    const center = innerHeight * .48;
    const bounds = items.map(item => item.getBoundingClientRect());
    let nearest = 0;
    bounds.forEach((rect, i) => {
      const distance = Math.abs(rect.top + Math.min(rect.height / 2, innerHeight * .3) - center);
      const current = bounds[nearest];
      if (distance < Math.abs(current.top + Math.min(current.height / 2, innerHeight * .3) - center)) nearest = i;
    });
    const active = items[nearest];
    items.forEach((item, i) => {
      item.classList.toggle('is-summary-active', item === active);
      const progress = Math.max(0, Math.min(1, (innerHeight * .88 - bounds[i].top) / (innerHeight * .38)));
      words[i].forEach((word, j) => word.classList.toggle('is-lit', reduced.matches || progress >= (j + 1) / words[i].length));
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { inView = entries[0].isIntersecting; if (inView) schedule(); }, {rootMargin:'100px'}).observe(list);
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', schedule);
  schedule();
})();
