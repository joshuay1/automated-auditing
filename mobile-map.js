// The same method IDs link the narrow plot to the original figure's labels.
(() => {
  const panel = document.querySelector('.method-picker');
  if (!panel) return;
  const figure = panel.closest('figure');
  const plot = figure.querySelector('.phone-plot');
  const select = panel.querySelector('select');
  const label = panel.querySelector('output');
  const ring = plot.querySelector('.method-focus');
  const choices = [...plot.querySelectorAll('[data-point]')].map(point => {
    const id = point.dataset.point;
    const source = figure.querySelector('.map-highlight[data-method="' + id + '"] title');
    const {e: x, f: y} = point.transform.baseVal.getItem(0).matrix;
    return {id, x, y, transform: point.getAttribute('transform'), name: source.textContent.trim()};
  });
  const locale = document.documentElement.lang;
  const ordered = [...choices].sort((a, b) => a.name.localeCompare(b.name, locale));
  for (const {name, id} of ordered) select.add(new Option(name, id));

  function highlight(method) {
    select.value = method.id;
    label.textContent = method.name;
    ring.setAttribute('transform', method.transform);
    ring.removeAttribute('display');
  }
  select.addEventListener('change', () => highlight(ordered[select.selectedIndex]));
  plot.addEventListener('click', event => {
    const matrix = plot.getScreenCTM();
    if (!matrix) return;
    const tap = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    let closest, radius = 24;
    for (const point of choices) {
      const distance = Math.hypot(point.x - tap.x, point.y - tap.y);
      if (distance < radius) {
        closest = point;
        radius = distance;
      }
    }
    if (closest) highlight(closest);
  });
  highlight(choices.find(point => point.id === '46') || choices[0]);
  panel.hidden = false;
})();
