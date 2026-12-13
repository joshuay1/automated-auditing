// Real links work without JavaScript; carry a reader's section across languages.
(() => {
  const links = [...document.querySelectorAll('.language-switch a')];
  const update = () => links.forEach(link => {
    const url = new URL(link.getAttribute('href'), location.href);
    url.hash = location.hash === '#translation-notes' ? '' : location.hash;
    link.href = url.href;
  });
  update();
  addEventListener('hashchange', update);
})();
