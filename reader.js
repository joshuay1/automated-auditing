const chineseReader=document.documentElement.lang==='zh-Hans';
// Keep the source paper and the translation pipeline independent of the reading controls.
(() => {
  const reader=document.querySelector('body > header');
  const contents=document.getElementById('contents');
  const rail=contents.closest('.reading-rail');
  document.body.id='start';
  const home=reader.querySelector('.wordmark');
  home.textContent=chineseReader?'↑ 导读':'↑ Intro';
  home.href='#start';
  reader.querySelector('.language-switch [aria-current="page"]').remove();
  reader.querySelector('.language-switch span').remove();
  contents.open=false;
  contents.querySelectorAll('.toc-current,.toc-subsections').forEach(node=>node.remove());
  contents.querySelectorAll('[data-section="paper"],[data-section^="section-a-"]').forEach(link=>link.closest('li').remove());
  home.after(contents);
  rail.remove();
  document.querySelector('.method-picker')?.remove();
  document.querySelector('.method-focus')?.remove();
  const appendix=chineseReader?'附录 F':'Appendix F';
  const caption=Array.from(document.querySelectorAll(".figure-caption")).find(node=>node.textContent.includes(chineseReader?"图中方法的来源":"Sources for the plotted methods"));
  const last=caption?.lastChild;
  if (last?.nodeType===Node.TEXT_NODE && last.data.includes(appendix)){
    const name=last.splitText(last.data.lastIndexOf(appendix));
    name.splitText(appendix.length);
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

// Reuse the manuscript byline so the names and the affiliation list stay in sync.
(() => {
  const byline = document.querySelector('.paper-authors');
  const reference = byline?.querySelector('#ref-1');
  const note = document.querySelector('#note-1 > div');
  if (!reference || !note) return;

  const groups = [...byline.querySelectorAll('.author-group')];
  const profiles = new Map([...byline.querySelectorAll('a.author-link')].map(link =>
    [link.textContent.trim(), link]
  ));
  const entries = groups.map(group => {
    const copy = group.cloneNode(true);
    copy.querySelector('.note-ref')?.remove();
    const text = copy.textContent.trim();
    const people = [...text.matchAll(/(?!\s)([^(),]+) \(([^()]+)\)([*†§]?)/g)];
    // Keep the complete original byline if the manuscript format changes.
    return people.length && people.map(match => match[0]).join(', ') === text ? people : null;
  });
  if (!groups.length || entries.includes(null)) return;

  // Preserve the published byline order. Prefer manuscript markers on the next sync.
  const writers = new Set([
    'Azza Bouleimen', 'Dave Banerjee', 'Filippo Staffoni',
    'Madeleine Lee', 'Sraavya Sambara', 'Yasmine Frizlen'
  ]);
  const tagged = entries.flat().some(([, , , mark]) => mark === '†');
  const writingTeam = [];
  const list = document.createElement('ul');
  list.className = 'author-affiliations';
  groups.forEach((group, i) => {
    group.replaceChildren();
    entries[i].forEach(([,name,org,mark], j) => {
      const person = document.createElement('span');
      const authorName = document.createElement('span');
      if (!tagged && writers.has(name)) mark = '†';
      if (mark === '†') writingTeam.push(name);
      const profile = profiles.get(name);
      authorName.append(profile ?? name, mark);
      person.append(authorName);
      // Independent is a contributor status, not an institution.
      if (org !== 'Independent') {
        const institution = document.createElement('span');
        institution.className = 'institution';
        institution.textContent = ' (' + org + ')';
        person.append(institution);
      }
      if (j) group.append(', ');
      group.append(person);

      const row = document.createElement('li');
      const author = document.createElement('strong');
      const affiliation = document.createElement('span');
      author.append(profile?.cloneNode(true) ?? name);
      affiliation.textContent = chineseReader && org==='Independent' ? '独立研究者' : org;
      row.append(author, affiliation);
      list.append(row);
    });
  });

  const credits = document.createElement('div');
  credits.className = 'credit-note';
  const roles = chineseReader ? ['* 同等贡献','† 撰写团队','§ 资深作者'] :
    ['* Equal contribution', '† Writing team', '§ Senior authors'];
  for (const label of roles) {
    const key = document.createElement('span');
    key.textContent = label;
    credits.append(key);
  }
  reference.removeAttribute('aria-label');
  reference.classList.remove('note-ref');
  reference.textContent = chineseReader ? '作者贡献' : 'Author contributions';
  credits.append(reference);
  byline.classList.add('compact-byline');
  byline.after(credits);

  if (writingTeam.length && !note.textContent.includes('†')) {
    const credit = document.createElement('p');
    const names = new Intl.ListFormat('en-GB').format(writingTeam);
    credit.textContent = chineseReader ? '† 撰写团队。标有 † 的作者对稿件的起草和修订作出了重要贡献。' : '† Writing team. ' + names +
      ' contributed substantially to drafting and revising the manuscript.';
    note.querySelector('p')?.after(credit);
  }

  const heading = document.createElement('h3');
  heading.textContent = chineseReader ? '作者及所属机构' : 'Authors and affiliations';
  const back = document.createElement('a');
  back.href = '#ref-1';
  back.textContent = chineseReader ? '返回作者名单' : 'Back to authors';
  note.append(heading, list, back);
})();

// Email is only used for updates. Keep any collapsed feedback draft out of a signup.
(() => {
  const form = document.querySelector('.updates-form');
  if (!form) return;
  const email = form.querySelector('input[type=email]');
  const feedback = form.querySelector('details');
  const fields = [...feedback.querySelectorAll('input,textarea')];
  const button = form.querySelector('button');
  const subscribe = chineseReader ? '订阅' : 'Subscribe';
  const send = chineseReader ? '发送反馈' : 'Send feedback';
  const both = chineseReader ? '发送反馈并订阅' : 'Send feedback and subscribe';
  function sync() {
    fields.forEach(field => { field.disabled = !feedback.open; });
    const hasFeedback = feedback.open && fields.some(field => field.value.trim());
    email.setCustomValidity(email.value || hasFeedback ? '' : chineseReader
      ? '请输入电子邮件地址或分享想法。' : 'Enter an email for updates or share your thoughts.');
    button.textContent = hasFeedback && email.value ? both :
      feedback.open && !email.value ? send : subscribe;
  }
  form.addEventListener('input', sync);
  feedback.addEventListener('toggle', sync);
  window.addEventListener('pageshow', sync);
  sync();
})();
