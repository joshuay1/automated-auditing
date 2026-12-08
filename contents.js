// Native anchor links remain usable without JavaScript.
(() => {
  const rail = document.querySelector('.reading-rail');
  const panel = rail?.querySelector('details');
  if (!panel) return;
  const nav = rail.querySelector('nav');
  const links = [...nav.querySelectorAll('a[data-section]')];
  const entries = links.map(link => ({ link, heading: document.getElementById(link.dataset.section) })).filter(x => x.heading);
  const mobile = matchMedia('(max-width: 1099px)');
  const currentLabel = rail.querySelector('.toc-current');
  let active = null, queued = false;
  rail.classList.add('enhanced');
  const resize = () => { panel.open = !mobile.matches; schedule(); };
  function update() {
    queued = false;
    const offset = mobile.matches ? 100 : 72;
    let selected = entries[0];
    for (const entry of entries) {
      if (entry.heading.getBoundingClientRect().top <= offset) selected = entry;
      else break;
    }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 3) selected = entries.at(-1);
    if (selected === active) return;
    active = selected;
    for (const entry of entries) entry.link.removeAttribute('aria-current');
    nav.querySelectorAll('.is-current-section').forEach(group => group.classList.remove('is-current-section'));
    selected.link.setAttribute('aria-current', 'location');
    selected.link.closest('.toc-group')?.classList.add('is-current-section');
    currentLabel.textContent = selected.link.textContent;
    // Keep the active link visible without fighting a reader browsing the menu.
    if (!mobile.matches && !rail.matches(':hover') && !rail.contains(document.activeElement)) {
      const a = selected.link.getBoundingClientRect(), b = nav.getBoundingClientRect();
      if (a.top < b.top + 12 || a.bottom > b.bottom - 12) nav.scrollTop += a.top - b.top - b.height / 3;
    }
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  nav.addEventListener('click', event => {
    const link = event.target.closest('a[data-section]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (mobile.matches) panel.open = false;
    const target = document.getElementById(link.dataset.section);
    requestAnimationFrame(() => { target?.focus({ preventScroll: true }); schedule(); });
  });
  // Header/footer Contents links open the menu on narrow screens.
  document.querySelectorAll('a[href="#contents"]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault(); panel.open = true; panel.querySelector('summary').focus();
  }));
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobile.matches) { panel.open = false; panel.querySelector('summary').focus(); }
  });
  panel.querySelector('summary').addEventListener('click', event => { if (!mobile.matches) event.preventDefault(); });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  mobile.addEventListener('change', resize);
  new ResizeObserver(schedule).observe(document.querySelector('main'));
  document.fonts.ready.then(schedule);
  resize();
})();
