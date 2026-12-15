// Preserve shared anchors and map sections that use different IDs by edition.
(() => {
  const chinese = document.documentElement.lang === 'zh-Hans';
  const pairs = [
    ['section-4-3-1','h.iyew9c64vnge'],
    ['section-4-3-2','h.yethtcni7lgf'],
    ['section-4-3-3','h.ekzx56mebkbq'],
    ['section-4-3-4','h.3nqzsuohgv3q'],
    ['h.4sdtzkjfawts-34','h.de7uvf1bx7ny'],
    ['h.ulbe0sp5dmvo','h.kp1d11r1a7xa']
  ];
  const ids = new Map(pairs.map(([en,zh]) => chinese ? [zh,en] : [en,zh]));
  if (chinese) {
    ids.set('translation-notes','reader');
    ids.set('h.kx4s09gjufdm','note-1');
  } else {
    ids.set('h.oxtew6y2i7rd','h.whslgvnh97go');
    // The Chinese edition discusses the claim categories in Section 2.2.
    const catalog = document.getElementById('h.wn340jrbr3w4');
    if (catalog) {
      ids.set(catalog.id,'h.2goncu9ckmnx');
      for (let el=catalog.nextElementSibling; el && el.tagName!=='H2'; el=el.nextElementSibling) {
        if (el.tagName==='H3') ids.set(el.id,'h.2goncu9ckmnx');
      }
    }
    document.querySelectorAll('h2[id^="section-a-"]').forEach(el=>ids.set(el.id,'h.uyu9mlymdams'));
  }
  const links = [...document.querySelectorAll('.language-switch a')];
  const update = () => links.forEach(link => {
    const url = new URL(link.getAttribute('href'), location.href);
    url.hash = ids.get(location.hash.slice(1)) || location.hash;
    link.href = url.href;
  });
  update();
  addEventListener('hashchange', update);
})();
