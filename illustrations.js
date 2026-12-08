// Theme and size messages are exchanged only with this page's own frames.
(() => {
  const frames = [...document.querySelectorAll('.scroll-illustration iframe')];
  const sendTheme = frame => frame.contentWindow?.postMessage({
    type: 'illustration-theme', theme: document.documentElement.dataset.theme
  }, '*');
  const visibility = new Map(frames.map(frame => [frame, false]));
  const sendVisibility = frame => frame.contentWindow?.postMessage({
    type: 'illustration-visibility', visible: visibility.get(frame) && !document.hidden
  }, '*');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    visibility.set(entry.target, entry.isIntersecting); sendVisibility(entry.target);
  }), { threshold: .15 });
  frames.forEach(frame => {
    observer.observe(frame);
    frame.addEventListener('load', () => { sendTheme(frame); sendVisibility(frame); });
  });
  document.addEventListener('visibilitychange', () => frames.forEach(sendVisibility));
  new MutationObserver(() => frames.forEach(sendTheme)).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
  window.addEventListener('message', event => {
    const frame = frames.find(item => item.contentWindow === event.source);
    if (!frame) return;
    if (event.data?.type === 'illustration-ready') { sendTheme(frame); sendVisibility(frame); return; }
    if (event.data?.type !== 'illustration-height') return;
    const height = event.data.height;
    if (!Number.isFinite(height) || height < 80 || height > 1200) return;
    frame.style.height = `${Math.ceil(height)}px`;
  });
  frames.forEach(sendTheme);
})();
