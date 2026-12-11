(() => {
  const figure = document.querySelector('.landscape-figure');
  if (!figure) return;
  const viewport = figure.querySelector('.figure-viewport');
  const svg = figure.querySelector('svg');
  const tools = figure.querySelector('.map-explorer');
  const select = tools.querySelector('select');
  const output = tools.querySelector('output');
  let zoom = 1;
  const setZoom = value => {
    zoom = Math.max(1, Math.min(4, value));
    svg.style.width = `${zoom * 100}%`;
    figure.classList.toggle('map-zoomed', zoom > 1);
    output.value = `${Math.round(zoom * 100)}%`;
    tools.querySelector('[data-map-zoom="out"]').disabled = zoom === 1;
    tools.querySelector('[data-map-zoom="in"]').disabled = zoom === 4;
  };
  const markers = [...svg.querySelectorAll('[data-method]')];
  tools.addEventListener('click', event => {
    const action = event.target.closest('[data-map-zoom]')?.dataset.mapZoom;
    if (!action) return;
    setZoom(action === 'reset' ? 1 : zoom + (action === 'in' ? .5 : -.5));
    if (action === 'reset') {
      select.value = '';
      markers.forEach(marker => marker.setAttribute('opacity', '0'));
      viewport.scrollTo(0, 0);
    }
  });
  select.addEventListener('change', () => {
    markers.forEach(marker => marker.setAttribute('opacity', marker.dataset.method === select.value ? '1' : '0'));
    const target = markers.find(marker => marker.dataset.method === select.value);
    if (!target) return;
    setZoom(Math.max(zoom, matchMedia('(max-width:650px)').matches ? 3 : 1.5));
    requestAnimationFrame(() => {
      const rect = target.getBoundingClientRect();
      const box = viewport.getBoundingClientRect();
      viewport.scrollLeft += rect.left + rect.width / 2 - box.left - box.width / 2;
      viewport.scrollTop += rect.top + rect.height / 2 - box.top - box.height / 2;
    });
  });
  // Explicit roles preserve table navigation when rows reflow visually on phones.
  document.querySelectorAll('.manuscript-table,.arrangement-table').forEach(table => {
    table.setAttribute('role', 'table');
    table.querySelectorAll('thead,tbody').forEach(group => group.setAttribute('role', 'rowgroup'));
    table.querySelectorAll('tr').forEach(row => row.setAttribute('role', 'row'));
    table.querySelectorAll('th,td').forEach(cell => cell.setAttribute('role', cell.tagName === 'TD' ? 'cell' : cell.scope === 'col' ? 'columnheader' : 'rowheader'));
  });
  setZoom(1);
  tools.hidden = false;
})();
