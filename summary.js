// Scroll-paced summary spotlight. All manuscript text stays readable without JS.
(() => {
  const list = document.querySelector('.summary-list');
  const items = [...document.querySelectorAll('.summary-item')];
  if (!list || !items.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let hovered = null;
  let focused = null;
  let inView = true;
  let pointer = null;
  const words = items.map(item => {
    const lead = item.querySelector('.summary-takeaway');
    const walker = document.createTreeWalker(lead, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      for (const part of node.textContent.split(/(\s+)/)) {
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
    item.tabIndex = 0;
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
    const active = focused || hovered || items[nearest];
    items.forEach((item, i) => {
      item.classList.toggle('is-summary-active', item === active);
      const progress = Math.max(0, Math.min(1, (innerHeight * .88 - bounds[i].top) / (innerHeight * .38)));
      words[i].forEach((word, j) => word.classList.toggle('is-lit', reduced.matches || progress >= (j + 1) / words[i].length || item === focused || item === hovered));
    });
    if (pointer && !reduced.matches) {
      const rect = pointer.item.getBoundingClientRect();
      pointer.item.style.setProperty('--focus-x', `${Math.max(0, Math.min(100, (pointer.x - rect.left) / rect.width * 100))}%`);
      pointer.item.style.setProperty('--focus-y', `${Math.max(0, Math.min(100, (pointer.y - rect.top) / rect.height * 100))}%`);
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  items.forEach((item, i) => {
    item.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovered = item; schedule(); } });
    item.addEventListener('pointermove', event => { if (event.pointerType === 'mouse') { pointer = {item, x:event.clientX, y:event.clientY}; schedule(); } });
    item.addEventListener('pointerleave', () => { hovered = null; pointer = null; schedule(); });
    item.addEventListener('focusin', () => { focused = item; schedule(); });
    item.addEventListener('focusout', event => { if (!item.contains(event.relatedTarget)) { focused = null; schedule(); } });
    item.addEventListener('keydown', event => {
      if (event.target !== item || !['ArrowDown','ArrowUp'].includes(event.key)) return;
      const next = items[i + (event.key === 'ArrowDown' ? 1 : -1)];
      if (!next) return;
      event.preventDefault();
      next.focus({preventScroll:true});
      next.scrollIntoView({block:'center', behavior:reduced.matches ? 'instant' : 'smooth'});
    });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { inView = entries[0].isIntersecting; if (inView) schedule(); }, {rootMargin:'100px'}).observe(list);
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', schedule);
  schedule();
})();
