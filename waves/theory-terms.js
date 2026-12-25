(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
  const mathInline = tex => String.raw`\( ${tex} \)`;
  const glossaryGroups = Array.isArray(window.WAVES_GLOSSARY) ? window.WAVES_GLOSSARY : [];
  const glossaryEntries = glossaryGroups.flatMap(group => group.entries.map(entry => ({ ...entry, category: group.category })));

  // Short and inflected forms used in the lessons. The glossary remains the source of definitions.
  const aliasExtras = {
    'Механічні коливання': ['коливання', 'коливань', 'коливанню', 'коливаннями', 'механічні коливання', 'механічних коливань'],
    'Положення рівноваги': ['рівноваги'],
    'Збурення': ['збурення', 'збурень'],
    'Джерело коливань (хвилі)': ['джерело коливань', 'джерела коливань', 'джерел коливань', 'джерело хвилі', 'джерела хвилі'],
    'Механічна хвиля': ['хвиля', 'хвилі', 'хвиль', 'хвилю', 'хвилею', 'хвилями', 'хвилях', 'механічні хвилі', 'механічної хвилі', 'механічних хвиль'],
    'Пружність (пружні властивості середовища)': ['пружність', 'пружності', 'пружні', 'пружного', 'пружному', 'пружним', 'пружними', 'пружних'],
    'Інертність': ['інертність', 'інертності', 'інертністю'],
    'Деформація': ['деформація', 'деформації', 'деформаціям', 'деформацію'],
    'Вакуум': ['вакуум', 'вакууму', 'вакуумом'],
    'Хвильовий імпульс': ['хвильовий імпульс', 'хвильового імпульсу', 'хвильові імпульси'],
    'Енергія хвилі': ['енергія', 'енергії', 'енергію'],
    'Імпульс (механічний)': ['імпульс', 'імпульси', 'імпульсу', 'імпульсів'],
    'Поперечна хвиля': ['поперечна хвиля', 'поперечні хвилі', 'поперечної хвилі', 'поперечних хвиль', 'поперечною хвилею'],
    'Поздовжня хвиля': ['поздовжня хвиля', 'поздовжні хвилі', 'поздовжної хвилі', 'поздовжних хвиль', 'поздовжньою хвилею'],
    'Поперечні об’ємні хвилі': ['поперечні об’ємні хвилі', 'поперечних об’ємних хвиль', 'поперечним об’ємним хвилям'],
    'Поверхнева хвиля': ['поверхнева хвиля', 'поверхневі хвилі', 'поверхневої хвилі', 'поверхневих хвиль'],
    'Плоска хвиля': ['плоска хвиля', 'плоскі хвилі', 'плоских хвиль'],
    'Сферична хвиля': ['сферична хвиля', 'сферичні хвилі', 'сферичних хвиль'],
    'Біжуча хвиля': ['біжуча хвиля', 'біжучі хвилі', 'біжучої хвилі', 'біжучих хвиль'],
    'Стояча хвиля': ['стояча хвиля', 'стоячі хвилі', 'стоячої хвилі', 'стоячих хвиль', 'стоячою хвилею'],
    'Електромагнітні хвилі': ['електромагнітні хвилі', 'електромагнітних хвиль'],
    'Згущення': ['згущення', 'згущень', 'згущенню', 'згущеннями'],
    'Розрідження': ['розрідження', 'розріджень', 'розрідженню', 'розрідженнями'],
    'Амплітуда коливань (A)': ['амплітуда', 'амплітуди', 'амплітудою', 'амплітуду'],
    'Період коливань (T)': ['період', 'періоди', 'періодом', 'періоду'],
    'Частота коливань (ν)': ['частота', 'частоти', 'частотою', 'частоту', 'частоті', 'частот', 'частотами'],
    'Довжина хвилі (λ)': ['довжина', 'довжини', 'довжиною', 'довжину', 'довжині', 'довжинам', 'довжин'],
    'Швидкість поширення хвилі (v)': ['швидкість', 'швидкості', 'швидкістю', 'швидкостями'],
    'Фаза коливань (φ)': ['фаза', 'фази', 'фазою', 'фазу'],
    'Фронт хвилі': ['фронт', 'фронти', 'фронтом', 'фронту'],
    'Промінь хвилі': ['промінь', 'променя', 'променю', 'променем'],
    'Вторинні (елементарні) хвилі': ['вторинні хвилі', 'вторинних хвиль', 'елементарні хвилі'],
    'Падаюча хвиля (падаючий промінь)': ['падаюча хвиля', 'падаючих хвиль', 'падаючий промінь'],
    'Відбита хвиля (відбитий промінь)': ['відбита хвиля', 'відбитих хвиль', 'відбитий промінь'],
    'Відбивання хвиль': ['відбивання', 'відбиванням', 'відбивань'],
    'Нормаль': ['нормаль', 'нормалі', 'нормаллю', 'нормальним'],
    'Відлуння (луна)': ['відлуння', 'відлунню', 'відлунням', 'луна'],
    'Заломлення хвиль (заломлена хвиля)': ['заломлення', 'заломленням', 'заломленою'],
    'Дифракція хвиль': ['дифракція', 'дифракції', 'дифракцію', 'дифракцією'],
    'Інтерференція хвиль': ['інтерференція', 'інтерференції', 'інтерференцію', 'інтерференцією'],
    'Когерентні джерела хвиль': ['когерентні джерела', 'когерентних джерел', 'когерентні'],
    'Інтерференційний максимум': ['інтерференційний максимум', 'інтерференційного максимуму', 'максимум', 'максимуми'],
    'Інтерференційний мінімум': ['інтерференційний мінімум', 'інтерференційного мінімуму', 'мінімум', 'мінімуми'],
    'Вузол стоячої хвилі': ['вузол', 'вузли', 'вузла', 'вузлам'],
    'Пучність стоячої хвилі': ['пучність', 'пучності', 'пучностей', 'пучностями', 'пучностях'],
    'Землетрус': ['землетрус', 'землетруси', 'землетрусу', 'землетрусів'],
    'Сейсмічні хвилі': ['сейсмічні хвилі', 'сейсмічних хвиль', 'сейсмічними хвилями'],
    'Звук (звукові хвилі)': ['звук', 'звуки', 'звуку', 'звуків', 'звукові хвилі', 'звукових хвиль', 'звуковими хвилями'],
    'Джерело звуку': ['джерело звуку', 'джерела звуку', 'джерел звуку'],
    'Висота звуку': ['висота', 'висоти', 'висотою'],
    'Гучність звуку': ['гучність', 'гучності', 'гучністю'],
    'Інтенсивність звуку': ['інтенсивність', 'інтенсивності', 'інтенсивністю'],
    'Інфразвук': ['інфразвук', 'інфразвуку', 'інфразвуком'],
    'Ультразвук': ['ультразвук', 'ультразвуку', 'ультразвуком', 'ультразвукові хвилі', 'ультразвукових хвиль'],
    'Сейсмограф': ['сейсмограф', 'сейсмографи', 'сейсмографів', 'сейсмографами'],
    'Хвильова ванна': ['хвильова ванна', 'хвильової ванни', 'хвильовій ванні', 'хвильовою ванною'],
    'Хвильова машина': ['хвильова машина', 'хвильової машини', 'хвильовій машині', 'хвильовою машиною'],
    'Ультразвукова діагностика (УЗД)': ['ультразвукова діагностика', 'ультразвукової діагностики', 'УЗД'],
    'Дефектоскопія': ['дефектоскопія', 'дефектоскопії', 'дефектоскопію', 'дефектоскопією'],
    'Сонар': ['сонар', 'сонара', 'сонару', 'сонаром'],
    'Ехолот': ['ехолот', 'ехолота', 'ехолоту', 'ехолотом'],
    'Вібраційна діагностика': ['вібраційна діагностика', 'вібраційної діагностики', 'вібраційній діагностиці']
  };

  const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const aliases = [];
  const seenAliases = new Set();

  function addAlias(entry, value) {
    const alias = String(value || '').trim().replace(/\s+/g, ' ');
    if (alias.length < 2) return;
    const key = alias.toLocaleLowerCase('uk');
    if (seenAliases.has(key)) return;
    seenAliases.add(key);
    aliases.push({ alias, entry });
  }

  glossaryEntries.forEach(entry => {
    const fullTerm = entry.term;
    addAlias(entry, fullTerm);
    const withoutParenthetical = fullTerm.replace(/\s*\([^)]*\)/g, '').trim();
    if (withoutParenthetical !== fullTerm && !fullTerm.startsWith('Графік')) addAlias(entry, withoutParenthetical);
    for (const match of fullTerm.matchAll(/\(([^)]+)\)/g)) {
      const alternative = match[1].trim();
      if (/[а-яіїєґ]/i.test(alternative) && (alternative.includes(' ') || /^[A-ZІЇЄҐ]{2,}$/.test(alternative))) addAlias(entry, alternative);
    }
    if (fullTerm.includes('/')) fullTerm.split('/').forEach(part => addAlias(entry, part));
    (aliasExtras[fullTerm] || []).forEach(alias => addAlias(entry, alias));
  });

  aliases.sort((a, b) => b.alias.length - a.alias.length || b.entry.term.length - a.entry.term.length);

  function aliasToSource(alias) {
    return escapeRegExp(alias)
      .replace(/['’]/g, `['’]`)
      .replace(/\s+/g, '\\s+');
  }

  const theoryTermRegex = aliases.length ? new RegExp(`(?<![\\p{L}\\p{N}])${aliases.map(item => `(${aliasToSource(item.alias)})`).join('|')}(?![\\p{L}\\p{N}])`, 'giu') : null;
  let termCardSequence = 0;

  function typesetMath(root) {
    if (!root || !window.MathJax || !window.MathJax.Hub) return;
    window.MathJax.Hub.Queue(['Typeset', window.MathJax.Hub, root]);
  }

  function createTermCard(entry, id) {
    const card = document.createElement('span');
    card.className = 'theory-term-card';
    card.id = id;
    card.hidden = true;
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', entry.term);
    const formula = entry.formula ? `<span class="formula theory-term-card-formula">${mathInline(entry.formula)}</span>` : '';
    card.innerHTML = `<strong class="theory-term-card-title">${escapeHTML(entry.term)}</strong><span class="theory-term-card-category">${escapeHTML(entry.category || '')}</span><span class="theory-term-card-definition">${escapeHTML(entry.definition)}</span>${formula}`;
    return card;
  }

  function createTerm(matchedText, entry) {
    const wrapper = document.createElement('span');
    wrapper.className = 'theory-term';
    wrapper.dataset.term = entry.term;
    const label = document.createElement('span');
    label.className = 'theory-term-label';
    label.textContent = matchedText;
    const cardId = `theory-term-card-${++termCardSequence}`;
    label.id = `${cardId}-label`;
    label.tabIndex = 0;
    label.setAttribute('role', 'button');
    label.setAttribute('aria-label', `Пояснення терміна «${entry.term}»`);
    label.setAttribute('aria-expanded', 'false');
    label.setAttribute('aria-controls', cardId);
    const card = createTermCard(entry, cardId);
    card.setAttribute('aria-labelledby', label.id);
    wrapper.append(label, card);
    return wrapper;
  }

  function highlightTextNode(node) {
    const value = node.nodeValue;
    if (!value || !theoryTermRegex) return;
    theoryTermRegex.lastIndex = 0;
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    let match;
    while ((match = theoryTermRegex.exec(value))) {
      const groupIndex = match.slice(1).findIndex(group => group !== undefined);
      const item = aliases[groupIndex];
      if (!item || match.index < cursor) continue;
      if (match.index > cursor) fragment.appendChild(document.createTextNode(value.slice(cursor, match.index)));
      fragment.appendChild(createTerm(match[0], item.entry));
      cursor = match.index + match[0].length;
    }
    if (!cursor) return;
    if (cursor < value.length) fragment.appendChild(document.createTextNode(value.slice(cursor)));
    node.replaceWith(fragment);
  }

  function closeAll(except = null) {
    $$('.theory-term.is-open').forEach(term => {
      if (term === except) return;
      term.classList.remove('is-open');
      const label = $('.theory-term-label', term);
      const card = $('.theory-term-card', term);
      if (label) label.setAttribute('aria-expanded', 'false');
      if (card) card.hidden = true;
    });
  }

  function highlight(root) {
    if (!root || !theoryTermRegex) return;
    closeAll();
    const skipped = 'script, style, svg, math, img, a, button, input, textarea, select, code, pre, .formula, .formula-line, .formula-inline, .math-inline, .theory-image-gallery, .theory-figure, .table-scroll, .theory-term';
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent || parent.closest(skipped)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(highlightTextNode);
  }

  function positionCard(term) {
    const card = $('.theory-term-card', term);
    if (!card) return;
    const margin = 12;
    card.style.transform = 'none';
    card.style.left = '0px';
    card.style.top = 'calc(100% + 10px)';
    card.style.bottom = 'auto';
    const termRect = term.getBoundingClientRect();
    let cardRect = card.getBoundingClientRect();
    let delta = 0;
    if (cardRect.right > window.innerWidth - margin) delta = window.innerWidth - margin - cardRect.right;
    if (cardRect.left + delta < margin) delta = margin - cardRect.left;
    card.style.transform = `translateX(${delta}px)`;
    cardRect = card.getBoundingClientRect();
    if (cardRect.bottom > window.innerHeight - margin && termRect.top > cardRect.height + 20) {
      card.style.top = 'auto';
      card.style.bottom = 'calc(100% + 10px)';
    }
  }

  function toggleCard(term) {
    if (!term) return;
    const card = $('.theory-term-card', term);
    const label = $('.theory-term-label', term);
    if (!card || !label) return;
    const willOpen = card.hidden;
    closeAll(term);
    term.classList.toggle('is-open', willOpen);
    label.setAttribute('aria-expanded', String(willOpen));
    card.hidden = !willOpen;
    if (willOpen) {
      positionCard(term);
      typesetMath(card);
    }
  }

  const lessonText = $('#lessonText');
  if (lessonText) {
    lessonText.addEventListener('click', event => {
      if (event.target.closest('.theory-term-card')) return;
      const term = event.target.closest('.theory-term');
      if (!term) return;
      event.preventDefault();
      event.stopPropagation();
      toggleCard(term);
    });
    lessonText.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const label = event.target.closest('.theory-term-label');
      if (!label) return;
      event.preventDefault();
      event.stopPropagation();
      toggleCard(label.closest('.theory-term'));
    });
  }

  document.addEventListener('click', event => {
    if (!event.target.closest('.theory-term')) closeAll();
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const openTerm = $('.theory-term.is-open');
    if (!openTerm) return;
    const label = $('.theory-term-label', openTerm);
    closeAll();
    if (label) label.focus();
  });

  window.addEventListener('resize', () => closeAll());
  window.WAVESTheoryTerms = { highlight, closeAll };
})();
