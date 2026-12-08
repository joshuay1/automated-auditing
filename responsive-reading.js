// Progressive mobile reading controls; original SVGs and semantic tables remain intact.
(() => {
  const narrow = matchMedia('(max-width: 650px)');
  let serial = 0, opener, savedOverflow;
  const dialog = document.createElement('dialog');
  dialog.className = 'reading-dialog';
  dialog.setAttribute('aria-labelledby', 'reader-dialog-title');
  dialog.innerHTML = '<div class="reader-dialog-header"><h2 id="reader-dialog-title"></h2><button type="button" class="reader-close">Close</button></div><div class="reader-canvas" tabindex="0" role="region" aria-label="Expanded content. Scroll to explore."></div>';
  document.body.append(dialog);
  const canvas = dialog.querySelector('.reader-canvas');
  function openReader(source, title, button) {
    const clone = source.cloneNode(true), ids = new Map();
    clone.querySelectorAll('[id]').forEach(el => ids.set(el.id, `reader-${++serial}-${el.id}`));
    if (clone.id) ids.set(clone.id, `reader-${++serial}-${clone.id}`);
    [clone, ...clone.querySelectorAll('*')].forEach(el => {
      for (const attr of [...el.attributes]) {
        let value = attr.value;
        if (attr.name === 'id') value = ids.get(value) || value;
        else if (['aria-labelledby', 'aria-describedby'].includes(attr.name)) value = value.split(' ').map(id => ids.get(id) || id).join(' ');
        else {
          value = value.replace(/url\(#([^)]*)\)/g, (all, id) => `url(#${ids.get(id) || id})`);
          if (attr.name === 'href' && value.startsWith('#') && ids.has(value.slice(1))) value = `#${ids.get(value.slice(1))}`;
        }
        el.setAttribute(attr.name, value);
      }
    });
    opener = button;
    dialog.querySelector('h2').textContent = title;
    canvas.replaceChildren(clone);
    dialog.classList.add('reader-table');
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    canvas.scrollLeft = canvas.scrollTop = 0;
    dialog.querySelector('.reader-close').focus();
  }
  canvas.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (target && !canvas.contains(target)) {
      event.preventDefault();
      dialog.close();
      requestAnimationFrame(() => {
        target.scrollIntoView({ block: 'start' });
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        history.replaceState(null, '', link.getAttribute('href'));
      });
    }
  });
  dialog.querySelector('.reader-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = savedOverflow || '';
    canvas.replaceChildren(); opener?.focus({ preventScroll: true });
  });
  function button(label, action) {
    const el = document.createElement('button'); el.type = 'button'; el.textContent = label;
    el.addEventListener('click', action); return el;
  }
  function watch(viewport, update) {
    let pending = false;
    const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } };
    viewport.addEventListener('scroll', schedule, { passive: true });
    new ResizeObserver(schedule).observe(viewport);
    narrow.addEventListener('change', schedule);
    document.fonts.ready.then(schedule); schedule();
  }
  document.querySelectorAll('.manuscript-table-wrap,.comparison-wrap').forEach((wrap, index) => {
    const viewport = wrap.querySelector('.manuscript-table-scroll,.comparison-scroll'), table = viewport.querySelector('table');
    wrap.classList.add('responsive-table');
    const toolbar = document.createElement('div'); toolbar.className = 'reading-tools table-tools';
    const expand = button('Expand table', () => openReader(table, `Table ${index + 1}`, expand));
    toolbar.append(expand); viewport.before(toolbar);
    watch(viewport, () => {
      const max = viewport.scrollWidth - viewport.clientWidth;
      toolbar.hidden = max < 2;
      wrap.classList.toggle('more-left', viewport.scrollLeft >= 2);
      wrap.classList.toggle('more-right', viewport.scrollLeft < max - 2);
    });
  });
})();
