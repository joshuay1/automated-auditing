// Keep the source paper and the translation pipeline independent of the reading controls.
(() => {
  const reader=document.querySelector('body > header');
  const contents=document.getElementById('contents');
  const rail=contents.closest('.reading-rail');
  document.body.id='start';
  const home=reader.querySelector('.wordmark');
  home.textContent='↑ Intro';
  home.href='#start';
  const english=reader.querySelector('.language-switch a[lang="en"]');
  english.nextElementSibling.remove();
  english.remove();
  contents.open=false;
  contents.querySelectorAll('.toc-current,.toc-subsections').forEach(node=>node.remove());
  contents.querySelectorAll('[data-section="paper"],[data-section^="section-a-"]').forEach(link=>link.closest('li').remove());
  home.after(contents);
  rail.remove();
  document.querySelector('.method-picker')?.remove();
  document.querySelector('.method-focus')?.remove();
  const caption=Array.from(document.querySelectorAll(".figure-caption")).find(node=>node.textContent.includes("Sources for the plotted methods"));
  const last=caption?.lastChild;
  if (last?.nodeType===Node.TEXT_NODE && last.data.includes('Appendix F.')){
    const name=last.splitText(last.data.lastIndexOf('Appendix F.'));
    name.splitText('Appendix F'.length);
    const link=document.createElement('a');
    link.href='#h.6qdidsfva6pj';
    name.replaceWith(link);
    link.append(name);
  }
})();
(() => {
  const panel = document.getElementById('contents');
  const reader = document.getElementById('reader');
  const trigger = panel.querySelector('summary');
  function close() { panel.open=false; }
  window.addEventListener('pageshow',close);
  panel.addEventListener('keydown', event => {
    if (event.key==='Escape' && panel.open) {
      close();
      trigger.focus({preventScroll:true});
    }
  });
  panel.querySelector('nav').addEventListener('click',event=>{
    const link=event.target.closest('a[data-section]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    close();
    const target=document.getElementById(link.dataset.section);
    requestAnimationFrame(()=>target?.focus({preventScroll:true}));
  });
  document.addEventListener('click',event=>{
    if (panel.open && !panel.contains(event.target) && !event.target.closest('a[href="#contents"]')) close();
  });
  document.querySelectorAll('a[href="#contents"]').forEach(link=>link.addEventListener('click',event=>{
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    panel.open=true;
    reader.scrollIntoView({block:'start'});
    trigger.focus({preventScroll:true});
  }));
  document.querySelector('.skip').addEventListener('click',close);
})();
