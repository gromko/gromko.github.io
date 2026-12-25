(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const fmt = (value, digits = 1) => Number(value).toFixed(digits).replace('.', ',');
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
  const mathInline = tex => String.raw`\( ${tex} \)`;
  function typesetMath(root) {
    if (!root || !window.MathJax || !window.MathJax.Hub) return;
    window.MathJax.Hub.Queue(['Typeset', window.MathJax.Hub, root]);
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function scrollToControlSection(sectionId) {
    const target = document.getElementById(sectionId);
    if (!target) return;
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    $$('[data-scroll-control]').forEach(button => {
      const active = button.dataset.scrollControl === sectionId;
      button.classList.toggle('is-active', active);
      if (active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  // ---------- Navigation ----------
  const pageNames = ['theory', 'formulas', 'glossary', 'machine', 'interference', 'diffraction', 'problems'];
  let currentPage = 'theory';

  function openPage(name, shouldScroll = true, sectionId = null) {
    if (!pageNames.includes(name)) return;
    currentPage = name;
    $$('[data-page-section]').forEach(section => {
      const active = section.dataset.pageSection === name;
      section.hidden = !active;
      section.classList.toggle('is-active', active);
    });
    $$('.nav-link').forEach(link => {
      const active = link.dataset.page === name;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    updateLessonBackToTop();
    if (shouldScroll) {
      if (sectionId) requestAnimationFrame(() => scrollToControlSection(sectionId));
      else $('#app').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
    if (name === 'machine') requestAnimationFrame(() => drawMachine());
    if (name === 'interference') requestAnimationFrame(() => drawInterference());
    if (name === 'diffraction') requestAnimationFrame(() => { drawDiffraction(); drawDiffractionGraph(); });
    if (name === 'theory') requestAnimationFrame(() => drawTheory());
    if (name === 'formulas') requestAnimationFrame(() => typesetMath($('#page-formulas')));
    if (name === 'glossary') requestAnimationFrame(() => {
      renderGlossary($('#glossarySearch') ? $('#glossarySearch').value : '');
      typesetMath($('#page-glossary'));
    });
  }

  $$('[data-open-page]').forEach(button => {
    button.addEventListener('click', () => openPage(button.dataset.openPage, true, button.dataset.openSection || null));
  });
  $$('[data-scroll-control]').forEach(button => {
    button.addEventListener('click', () => scrollToControlSection(button.dataset.scrollControl));
  });
  $$('[data-scroll-splash]').forEach(button => {
    button.addEventListener('click', () => $('#splash').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }));
  });

  const lessonBackToTop = $('#lessonBackToTop');
  if (lessonBackToTop) lessonBackToTop.addEventListener('click', () => scrollToLessonStart());

  function renderGlossary(query = '') {
    const list = $('#glossaryList');
    if (!list) return;
    const groups = Array.isArray(window.WAVES_GLOSSARY) ? window.WAVES_GLOSSARY : [];
    const normalizedQuery = String(query).trim().toLocaleLowerCase('uk');
    const total = groups.reduce((sum, group) => sum + group.entries.length, 0);
    let visible = 0;
    list.innerHTML = groups.map(group => {
      const entries = group.entries.filter(entry => {
        if (!normalizedQuery) return true;
        return [group.category, entry.term, entry.definition, entry.formula || '']
          .join(' ').toLocaleLowerCase('uk').includes(normalizedQuery);
      });
      visible += entries.length;
      if (!entries.length) return '';
      const cards = entries.map(entry => {
        const formula = entry.formula ? `<div class="formula glossary-formula">${mathInline(entry.formula)}</div>` : '';
        return `<article class="glossary-entry"><h4>${escapeHTML(entry.term)}</h4><p>${escapeHTML(entry.definition)}</p>${formula}</article>`;
      }).join('');
      return `<section class="glossary-group"><h3 class="glossary-category">${escapeHTML(group.category)}</h3><div class="glossary-grid">${cards}</div></section>`;
    }).join('') || '<p class="glossary-empty">За вашим запитом термінів не знайдено.</p>';
    const count = $('#glossaryCount');
    if (count) count.textContent = `Показано: ${visible} із ${total}`;
  }

  const glossarySearch = $('#glossarySearch');
  if (glossarySearch) {
    glossarySearch.addEventListener('input', event => {
      renderGlossary(event.target.value);
      typesetMath($('#glossaryList'));
    });
  }

  // ---------- Theory course ----------
  const fallbackLessons = [
    {
      title: 'Що таке механічна хвиля?',
      text: 'Механічна хвиля — це поширення коливань у пружному середовищі. Під час руху хвилі частинки середовища коливаються біля своїх положень рівноваги, а енергія передається далі без перенесення речовини на значні відстані.',
      note: 'Головна ідея: хвиля переносить енергію, а не потік речовини.',
      type: 'intro'
    },
    {
      title: 'Поперечні хвилі',
      text: 'У поперечній хвилі частинки середовища коливаються перпендикулярно до напрямку поширення хвилі. На малюнку частинки рухаються вгору й униз, тоді як хвиля поширюється праворуч.',
      note: 'Напрямок коливань частинок ⊥ напрямку поширення хвилі.',
      type: 'transverse'
    },
    {
      title: 'Поздовжні хвилі',
      text: 'У поздовжній хвилі частинки коливаються вздовж напрямку поширення хвилі. Чергуються згущення й розрідження середовища: у згущеннях частинки розташовані ближче одна до одної, у розрідженнях — далі.',
      note: 'Звук у повітрі — приклад поздовжньої хвилі.',
      type: 'longitudinal'
    },
    {
      title: 'Основні характеристики хвиль',
      text: 'Амплітуда A показує найбільше відхилення від положення рівноваги. Довжина хвилі λ — відстань між сусідніми однофазними точками. Період T — час одного повного коливання, частота ν — кількість коливань за секунду, а швидкість v — як швидко поширюється хвиля. Натискайте на позначення на малюнку.',
      note: 'Вимірюйте величини в СІ: метр (м), секунда (с), герц (Гц), метр за секунду (м/с).',
      type: 'characteristics'
    }
  ];

  const theoryChapters = window.WAVES_THEORY && Array.isArray(window.WAVES_THEORY.chapters)
    ? window.WAVES_THEORY.chapters : [];
  const courseChapters = theoryChapters.length ? theoryChapters : [{
    number: '01', title: 'Основні теми', shortTitle: 'Основні теми',
    sections: fallbackLessons.map(lesson => ({
      title: lesson.title, shortTitle: lesson.title, kind: 'lesson', html: '',
      text: lesson.text, note: lesson.note, type: lesson.type
    }))
  }];
  const lessons = courseChapters.flatMap((chapter, chapterIndex) => chapter.sections.map((section, sectionIndex) => ({
    ...section,
    chapterIndex,
    sectionIndex,
    chapterNumber: chapter.number,
    chapterTitle: chapter.title,
    chapterShortTitle: chapter.shortTitle || chapter.title
  })));
  lessons.forEach((lesson, index) => { lesson.globalIndex = index; });
  const canvasTheoryTypes = ['intro', 'transverse', 'longitudinal'];
  let currentLesson = Math.max(0, lessons.findIndex(lesson => lesson.number));
  const visitedLessons = new Set([currentLesson]);
  let theoryTime = 0;
  let theoryPlaying = !reducedMotion;

  const characteristicInfo = {
    amplitude: {
      title: 'Амплітуда A',
      text: 'Амплітуда — це найбільше відхилення частинки від положення рівноваги. Вимірюється в метрах (м). Чим більша амплітуда, тим більше енергії переносить хвиля.'
    },
    wavelength: {
      title: 'Довжина хвилі λ',
      text: 'Довжина хвилі — це відстань між двома сусідніми гребенями, западинами або іншими однофазними точками. Вимірюється в метрах (м).'
    },
    period: {
      title: 'Період T',
      text: 'Період — час, за який частинка здійснює одне повне коливання. Вимірюється в секундах (с). Чим менший період, тим частіше коливається частинка.'
    },
    frequency: {
      title: 'Частота ν',
      text: `Частота — кількість повних коливань за одну секунду. Вимірюється в герцах (Гц): 1 Гц = 1 коливання за секунду. Формула: ${mathInline(String.raw`\nu = \dfrac{1}{T}`)}.`
    },
    speed: {
      title: 'Швидкість v',
      text: `Швидкість поширення хвилі показує, яку відстань хвиля проходить за одиницю часу. Вимірюється в м/с. Формула: ${mathInline(String.raw`v = \dfrac{\lambda}{T} = \lambda\nu`)}.`
    }
  };

  function lessonWord(count) {
    const lastTwo = count % 100;
    const last = count % 10;
    if (last === 1 && lastTwo !== 11) return 'тема';
    if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'теми';
    return 'тем';
  }

  function updateCourseProgress() {
    const count = visitedLessons.size;
    const total = lessons.length;
    $('#courseProgressText').textContent = `${count} / ${total} ${lessonWord(total)}`;
    $('#courseProgressBar').style.width = `${total ? count / total * 100 : 0}%`;
  }

  function theoryCanvasMarkup(type) {
    const captions = {
      intro: ['Частинки коливаються', 'Енергія поширюється →'],
      transverse: ['Коливання частинок ↕', 'Поширення хвилі →'],
      longitudinal: ['Згущення й розрідження', 'Поширення хвилі →']
    };
    return `<div class="theory-stage"><canvas id="theoryCanvas" aria-label="Анімована ілюстрація: ${lessons[currentLesson].title}"></canvas></div>
      <div class="canvas-caption"><span>${captions[type][0]}</span><span>${captions[type][1]}</span></div>
      <div class="demo-controls"><button class="button button-small" type="button" id="theoryToggle">${theoryPlaying ? 'Пауза' : 'Запустити'}</button><button class="button button-small" type="button" id="theoryReset">Спочатку</button><span class="demo-hint">Спостерігайте за однією частинкою</span></div>`;
  }

  function characteristicsMarkup() {
    // The wavelength bracket joins two adjacent crests of the same wave.
    const left = 48;
    const right = 638;
    const base = 151;
    const amplitude = 82;
    const cycles = 2;
    const firstCrest = left + (right - left) / (4 * cycles);
    const secondCrest = firstCrest + (right - left) / cycles;
    const wavelengthMiddle = (firstCrest + secondCrest) / 2;
    let path = '';
    for (let i = 0; i <= 160; i += 1) {
      const x = left + i / 160 * (right - left);
      const y = base - amplitude * Math.sin(i / 160 * Math.PI * 2 * cycles);
      path += `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    return `<div class="characteristic-stage">
      <svg viewBox="0 0 690 300" role="img" aria-label="Графік хвилі з інтерактивними позначеннями амплітуди та довжини хвилі">
        ${[55, 90, 125, 160, 195, 230, 265].map(y => `<line class="svg-grid-line" x1="35" y1="${y}" x2="655" y2="${y}"/>`).join('')}
        <line class="svg-axis" x1="35" y1="${base}" x2="655" y2="${base}"/>
        <line class="svg-axis" x1="48" y1="35" x2="48" y2="270"/>
        <path class="svg-wave" d="${path}"/>
        <line class="svg-guide" x1="${firstCrest}" y1="69" x2="${firstCrest}" y2="${base}"/>
        <line class="svg-measure" x1="${firstCrest}" y1="69" x2="${firstCrest}" y2="${base}"/>
        <path class="svg-measure" d="M ${firstCrest - 6} 78 L ${firstCrest} 69 L ${firstCrest + 6} 78 M ${firstCrest - 6} 142 L ${firstCrest} 151 L ${firstCrest + 6} 142" fill="none"/>
        <g class="svg-hotspot" data-characteristic="amplitude" role="button" tabindex="0" aria-label="Пояснення амплітуди">
          <circle class="hotspot-circle" cx="${firstCrest}" cy="102" r="17"/><text x="${firstCrest}" y="107" text-anchor="middle">A</text>
        </g>
        <text class="svg-muted" x="57" y="45">положення</text><text class="svg-muted" x="57" y="60">рівноваги</text>
        <line class="svg-measure-light" x1="${firstCrest}" y1="267" x2="${secondCrest}" y2="267"/>
        <path class="svg-measure-light" d="M ${firstCrest + 9} 261 L ${firstCrest} 267 L ${firstCrest + 9} 273 M ${secondCrest - 9} 261 L ${secondCrest} 267 L ${secondCrest - 9} 273" fill="none"/>
        <g class="svg-hotspot" data-characteristic="wavelength" role="button" tabindex="0" aria-label="Пояснення довжини хвилі">
          <circle class="hotspot-circle" cx="${wavelengthMiddle}" cy="267" r="17"/><text x="${wavelengthMiddle}" y="272" text-anchor="middle">λ</text>
        </g>
        <text class="svg-muted" x="${firstCrest - 10}" y="291">гребень</text><text class="svg-muted" x="${secondCrest - 60}" y="291">наступний гребень</text>
        <text class="svg-muted" x="450" y="45">Натисніть A або λ</text>
        <text class="svg-muted" x="450" y="65">Т, ν, v — у кнопках нижче</text>
        <path class="svg-measure-light" d="M 470 91 L 620 91 M 470 86 L 470 96 M 620 86 L 620 96" fill="none"/>
        <text class="svg-muted" x="485" y="115">напрямок поширення →</text>
      </svg>
      <div class="characteristic-chips" aria-label="Характеристики хвилі">
        ${Object.entries(characteristicInfo).map(([key, info], index) => `<button class="characteristic-chip${index === 0 ? ' is-active' : ''}" type="button" data-characteristic="${key}">${info.title}</button>`).join('')}
      </div>
      <div class="characteristic-explanation" id="characteristicExplanation" aria-live="polite"><strong>${characteristicInfo.amplitude.title}</strong>${characteristicInfo.amplitude.text}</div>
    </div>`;
  }

  function showCharacteristic(key) {
    const info = characteristicInfo[key];
    if (!info) return;
    $$('[data-characteristic]').forEach(element => element.classList.toggle('is-active', element.dataset.characteristic === key));
    const explanation = $('#characteristicExplanation');
    if (explanation) {
      explanation.innerHTML = `<strong>${info.title}</strong>${info.text}`;
      typesetMath(explanation);
    }
  }

  function renderTheoryNavigation() {
    const navigation = $('#lessonNavigation');
    if (!navigation) return;
    const activeLesson = lessons[currentLesson];
    navigation.innerHTML = courseChapters.map((chapter, chapterIndex) => {
      const activeChapter = activeLesson && activeLesson.chapterIndex === chapterIndex;
      const items = chapter.sections.map((section, sectionIndex) => {
        const index = lessons.findIndex(lesson => lesson.chapterIndex === chapterIndex && lesson.sectionIndex === sectionIndex);
        const active = index === currentLesson;
        return `<button class="lesson-tab${active ? ' is-active' : ''}" type="button" data-lesson="${index}"${active ? ' aria-current="true"' : ''}><span class="lesson-tab-number">${String(index + 1).padStart(2, '0')}</span><span>${escapeHTML(section.shortTitle || section.title)}</span></button>`;
      }).join('');
      return `<details class="lesson-chapter"${activeChapter ? ' open' : ''}><summary><span class="lesson-chapter-number">${escapeHTML(chapter.number)}</span><span>${escapeHTML(chapter.shortTitle || chapter.title)}</span><span class="lesson-chapter-toggle" aria-hidden="true"><img class="chapter-book-closed" src="media/closed-book.svg" alt=""><img class="chapter-book-open" src="media/open-book.svg" alt=""></span></summary><div class="lesson-subsections">${items}</div></details>`;
    }).join('');
    $$('.lesson-chapter', navigation).forEach(chapter => {
      chapter.addEventListener('toggle', () => {
        if (!chapter.open) return;
        $$('.lesson-chapter', navigation).forEach(other => {
          if (other !== chapter) other.open = false;
        });
      });
    });
  }

  function scrollToLessonStart() {
    const card = $('.lesson-card');
    if (!card) return;
    const header = $('.app-header');
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const top = card.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  }

  function updateLessonBackToTop() {
    const button = $('#lessonBackToTop');
    const card = $('.lesson-card');
    if (!button || !card) return;
    const cardRect = card.getBoundingClientRect();
    const cardVisible = cardRect.top < window.innerHeight && cardRect.bottom > 0;
    button.hidden = currentPage !== 'theory' || !cardVisible;
  }

  // ---------- Theory gallery videos ----------
  const theoryGalleryVideos = {
    'media/theory/illustration-01.jpg': {
      id: 'cDCtiCMK44c',
      title: 'Коливання вертикальної пружини',
      url: 'https://www.youtube.com/shorts/cDCtiCMK44c'
    },
    'media/theory/illustration-02.jpg': {
      id: 'ZveeQePGkNg',
      title: 'Коливання маятника',
      url: 'https://www.youtube.com/shorts/ZveeQePGkNg?feature=share'
    },
    'media/theory/illustration-04.jpg': {
      id: 'IuEQ72zSXio',
      title: 'Хвилі на мотузці',
      url: 'https://www.youtube.com/shorts/IuEQ72zSXio?feature=share'
    },
    'media/theory/illustration-06.jpg': {
      id: 'TS1Pbkkaf6Y',
      title: 'Круглі хвилі на поверхні води',
      url: 'https://www.youtube.com/shorts/TS1Pbkkaf6Y'
    }
  };
  const videoModal = $('#videoModal');
  const videoModalFrame = $('#videoModalFrame');
  const videoModalTitle = $('#videoModalTitle');
  let videoModalTrigger = null;

  function addTheoryGalleryVideos(root) {
    $$('.theory-image-gallery', root).forEach(gallery => {
      const image = $('.theory-image img', gallery);
      const figure = image ? image.closest('.theory-image') : null;
      if (!image || !figure || $('.theory-video-button', figure)) return;
      const video = theoryGalleryVideos[image.getAttribute('src') || ''];
      if (!video) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'theory-video-button';
      button.dataset.videoId = video.id;
      button.dataset.videoTitle = video.title;
      button.dataset.videoUrl = video.url;
      button.setAttribute('aria-label', `Переглянути відео: ${video.title}`);
      button.title = `Відео: ${video.title}`;
      const icon = document.createElement('img');
      icon.src = 'media/play-video.png';
      icon.alt = '';
      icon.setAttribute('aria-hidden', 'true');
      button.appendChild(icon);
      figure.appendChild(button);
    });
  }

  function openTheoryVideo(button) {
    if (!videoModal || !videoModalFrame || !videoModalTitle) return;
    const title = button.dataset.videoTitle || 'Відео';
    const id = button.dataset.videoId;
    const url = button.dataset.videoUrl;
    if (!id || !url) return;
    if (window.WAVESTheoryTerms) window.WAVESTheoryTerms.closeAll();
    videoModalTrigger = button;
    videoModalTitle.textContent = title;
    videoModalFrame.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    iframe.title = title;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    iframe.setAttribute('allowfullscreen', '');
    const external = document.createElement('a');
    external.className = 'video-modal-external';
    external.href = url;
    external.target = '_blank';
    external.rel = 'noopener';
    external.textContent = 'Відкрити відео на YouTube ↗';
    videoModalFrame.append(iframe, external);
    videoModal.hidden = false;
    document.body.classList.add('video-modal-open');
    requestAnimationFrame(() => {
      const closeButton = $('#videoModalClose');
      if (closeButton) closeButton.focus();
    });
  }

  function closeTheoryVideo() {
    if (!videoModal || videoModal.hidden) return;
    videoModal.hidden = true;
    if (videoModalFrame) videoModalFrame.innerHTML = '';
    document.body.classList.remove('video-modal-open');
    const trigger = videoModalTrigger;
    videoModalTrigger = null;
    if (trigger && trigger.isConnected) trigger.focus();
  }

  const theoryVideoClose = $('#videoModalClose');
  if (theoryVideoClose) theoryVideoClose.addEventListener('click', closeTheoryVideo);
  if (videoModal) {
    videoModal.addEventListener('click', event => {
      if (event.target === videoModal) closeTheoryVideo();
    });
  }
  const theoryLessonText = $('#lessonText');
  if (theoryLessonText) {
    theoryLessonText.addEventListener('click', event => {
      const button = event.target.closest('.theory-video-button');
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      openTheoryVideo(button);
    });
  }
  document.addEventListener('keydown', event => {
    if (!videoModal || videoModal.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeTheoryVideo();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = $$('button, a[href], iframe', videoModal).filter(element => !element.disabled);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  function renderLesson(index, shouldScroll = false) {
    currentLesson = clamp(index, 0, lessons.length - 1);
    const lesson = lessons[currentLesson];
    if (window.WAVESTheoryTerms) window.WAVESTheoryTerms.closeAll();
    visitedLessons.add(currentLesson);
    $('#lessonCounter').textContent = lesson.chapterNumber
      ? `Розділ ${lesson.chapterNumber} · Тема ${lesson.number || lesson.sectionIndex + 1}`
      : `Тема ${currentLesson + 1} з ${lessons.length}`;
    $('#lessonTitle').textContent = lesson.title;
    const text = $('#lessonText');
    text.classList.toggle('is-rich', Boolean(lesson.html));
    text.classList.toggle('is-summary', lesson.kind === 'summary');
    text.classList.toggle('is-questions', lesson.kind === 'questions');
    text.classList.toggle('is-tasks', lesson.kind === 'tasks');
    text.classList.toggle('is-experiments', lesson.kind === 'experiments');
    if (lesson.html) text.innerHTML = lesson.html;
    else text.textContent = lesson.text || '';
    addTheoryGalleryVideos(text);
    if (window.WAVESTheoryTerms) window.WAVESTheoryTerms.highlight(text);
    typesetMath(text);
    const note = $('#lessonNote');
    note.textContent = lesson.note || '';
    note.hidden = !lesson.note;
    const visual = $('#lessonVisual');
    let visualMarkup = '';
    if (lesson.visualHtml) visualMarkup = lesson.visualHtml;
    else if (lesson.type === 'characteristics') visualMarkup = characteristicsMarkup();
    else if (canvasTheoryTypes.includes(lesson.type)) visualMarkup = theoryCanvasMarkup(lesson.type);
    visual.innerHTML = visualMarkup;
    visual.hidden = !visualMarkup;
    typesetMath(visual);
    $('#lessonStatus').textContent = 'Вивчено';
    renderTheoryNavigation();
    $('#previousLesson').disabled = currentLesson === 0;
    $('#nextLesson').textContent = currentLesson === lessons.length - 1 ? 'Повторити курс ↺' : 'Вперед →';
    updateCourseProgress();
    if (canvasTheoryTypes.includes(lesson.type)) {
      const toggle = $('#theoryToggle');
      const reset = $('#theoryReset');
      if (toggle) toggle.addEventListener('click', event => {
        theoryPlaying = !theoryPlaying;
        event.currentTarget.textContent = theoryPlaying ? 'Пауза' : 'Запустити';
      });
      if (reset) reset.addEventListener('click', () => { theoryTime = 0; drawTheory(); });
    } else if (lesson.type === 'characteristics') {
      $$('[data-characteristic]', visual).forEach(element => {
        element.addEventListener('click', () => showCharacteristic(element.dataset.characteristic));
        element.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            showCharacteristic(element.dataset.characteristic);
          }
        });
      });
      showCharacteristic('amplitude');
    }
    requestAnimationFrame(() => {
      drawTheory();
      if (shouldScroll) scrollToLessonStart();
    });
  }

  $('#lessonNavigation').addEventListener('click', event => {
    const tab = event.target.closest('[data-lesson]');
    if (tab) renderLesson(Number(tab.dataset.lesson));
  });
  $('#previousLesson').addEventListener('click', () => renderLesson(currentLesson - 1, true));
  $('#nextLesson').addEventListener('click', () => renderLesson(currentLesson === lessons.length - 1 ? 0 : currentLesson + 1, true));

  // ---------- Canvas helpers ----------
  function prepareCanvas(canvas) {
    if (!canvas || !canvas.isConnected) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return null;
    const dpr = window.devicePixelRatio || 1;
    const width = Math.round(rect.width * dpr);
    const height = Math.round(rect.height * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const context = canvas.getContext('2d');
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);
    return { context, width: rect.width, height: rect.height };
  }

  function drawGrid(context, width, height, color = 'rgba(169,197,213,.09)') {
    context.strokeStyle = color;
    context.lineWidth = 1;
    for (let x = 25; x < width; x +=  40) {
      context.beginPath(); context.moveTo(x, 0); context.lineTo(x, height); context.stroke();
    }
    for (let y = 25; y < height; y += 40) {
      context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke();
    }
  }

  function drawArrow(context, x1, y1, x2, y2, color = '#8de1e9') {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    context.strokeStyle = color;
    context.fillStyle = color;
    context.lineWidth = 1.5;
    context.beginPath(); context.moveTo(x1, y1); context.lineTo(x2, y2); context.stroke();
    context.beginPath();
    context.moveTo(x2, y2);
    context.lineTo(x2 - 8 * Math.cos(angle - Math.PI / 6), y2 - 8 * Math.sin(angle - Math.PI / 6));
    context.lineTo(x2 - 8 * Math.cos(angle + Math.PI / 6), y2 - 8 * Math.sin(angle + Math.PI / 6));
    context.closePath(); context.fill();
  }

  function drawTheory() {
    if (currentPage !== 'theory') return;
    const lesson = lessons[currentLesson];
    if (!canvasTheoryTypes.includes(lesson.type)) return;
    const prepared = prepareCanvas($('#theoryCanvas'));
    if (!prepared) return;
    const { context: ctx, width: W, height: H } = prepared;
    ctx.fillStyle = '#0c2b40'; ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H);
    const pad = 35;
    const length = 10;
    const ppm = (W - pad * 2) / length;
    const centerY = H / 2 + 10;
    const amplitude = Math.min(62, H * .22);
    const wavelength = 3.2;
    const phase = theoryTime * 1.7;
    const pointX = index => pad + index / 100 * (W - pad * 2);
    const displacement = x => amplitude * Math.sin((x / ppm) / wavelength * Math.PI * 2 - phase);

    ctx.strokeStyle = 'rgba(169,197,213,.28)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad, centerY); ctx.lineTo(W - pad, centerY); ctx.stroke();
    if (lesson.type !== 'longitudinal') {
      ctx.strokeStyle = '#55d6e2'; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i <= 180; i += 1) {
        const x = pad + i / 180 * (W - pad * 2);
        const y = centerY - displacement(x - pad);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    const rows = lesson.type === 'longitudinal' ? 4 : 1;
    for (let row = 0; row < rows; row += 1) {
      const y = rows === 1 ? centerY : centerY + (row - (rows - 1) / 2) *  30;
      for (let i = 0; i <= 100; i += 1) {
        const baseX = pad + i / 100 * (W - pad * 2);
        const d = displacement(baseX - pad);
        const x = lesson.type === 'longitudinal' ? baseX + d * .28 : baseX;
        const particleY = lesson.type === 'longitudinal' ? y : y - d;
        const hot = i === 22;
        ctx.fillStyle = hot ? '#e58a2b' : '#8de1e9';
        ctx.beginPath(); ctx.arc(x, particleY, hot ? 5 : 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (lesson.type === 'longitudinal') {
      ctx.fillStyle = '#ffc47e'; ctx.font = '12px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('згущення', W * .32,  30);
      ctx.fillText('розрідження', W * .68,  30);
    }
    const tracerX = pointX(22);
    ctx.strokeStyle = 'rgba(229,138,43,.65)'; ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.moveTo(tracerX, 35); ctx.lineTo(tracerX, H - 25); ctx.stroke(); ctx.setLineDash([]);
    drawArrow(ctx, W - 125, 25, W -  40, 25);
    ctx.fillStyle = '#8baabd'; ctx.font = '11px "Segoe UI", sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('напрямок поширення', W - pad, 18);
  }

  // ---------- Wave machine ----------
  const machine = {
    mode: 'both', kind: 'cont', A: .2, lambda: 2.5, T: 2, N: 110, speed: 1,
    paused: reducedMotion, t: 0, lambdaMark: true, tracer: true
  };

  function machineDisplacement(x, time, amplitude) {
    const velocity = machine.lambda / machine.T;
    const localTime = time - x / velocity;
    if (localTime < 0) return 0;
    if (machine.kind === 'pulse' && localTime > machine.T) return 0;
    return amplitude * Math.sin(2 * Math.PI * localTime / machine.T);
  }

  function updateMachineReadouts() {
    $('#machineF').textContent = fmt(1 / machine.T, 2);
    $('#machineV').textContent = fmt(machine.lambda / machine.T, 2);
    $('#machineTime').textContent = fmt(machine.t, 1);
    $('#machineAValue').textContent = `${fmt(machine.A, 2)} м`;
    $('#machineLambdaValue').textContent = `${fmt(machine.lambda, 1)} м`;
    $('#machineTValue').textContent = `${fmt(machine.T, 1)} с`;
    $('#machineNValue').textContent = String(machine.N);
    $('#machineSpeedValue').textContent = `${fmt(machine.speed, 2)}×`;
    $('#machineCanvas').classList.toggle('is-single', machine.mode !== 'both');
  }

  function drawMachinePanel(ctx, type, x0, y0, W, H) {
    const pad = 28;
    const length = 10;
    const ppm = (W - pad * 2) / length;
    const centerY = y0 + H / 2 + 8;
    const amplitudePixels = Math.min(H * .22, machine.A * ppm * 1.3);
    const amplitudeMeters = amplitudePixels / ppm;
    const tracerIndex = Math.round(machine.N * .18);
    const tracerX = pad + (tracerIndex + .5) / machine.N * length * ppm;
    ctx.fillStyle = '#8baabd'; ctx.font = '600 13px "Segoe UI", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(type === 'trans' ? 'Поперечна хвиля' : 'Поздовжня хвиля', pad, y0 + 24);
    ctx.textAlign = 'right'; ctx.font = '11px "Segoe UI", sans-serif';
    ctx.fillText(type === 'trans' ? 'коливання ↕  ·  поширення →' : 'коливання ↔  ·  поширення →', W - pad, y0 + 24);
    ctx.strokeStyle = 'rgba(169,197,213,.25)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad, centerY); ctx.lineTo(W - pad, centerY); ctx.stroke();

    if (machine.tracer) {
      ctx.strokeStyle = 'rgba(229,138,43,.65)'; ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.moveTo(tracerX, y0 + 39); ctx.lineTo(tracerX, y0 + H -  30); ctx.stroke(); ctx.setLineDash([]);
    }

    if (type === 'trans') {
      ctx.strokeStyle = 'rgba(85,214,226,.65)'; ctx.lineWidth = 1.7; ctx.beginPath();
      for (let i = 0; i <= 180; i += 1) {
        const x = i / 180 * length;
        const px = pad + x * ppm;
        const py = centerY - machineDisplacement(x, machine.t, amplitudeMeters) * ppm;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    const rows = type === 'trans' ? 1 : 4;
    for (let row = 0; row < rows; row += 1) {
      const rowY = rows === 1 ? centerY : centerY + (row - (rows - 1) / 2) * Math.min(25, H / 8);
      for (let i = 0; i < machine.N; i += 1) {
        const x = (i + .5) / machine.N * length;
        const displacement = machineDisplacement(x, machine.t, amplitudeMeters);
        const px = type === 'trans' ? pad + x * ppm : pad + (x + displacement) * ppm;
        const py = type === 'trans' ? rowY - displacement * ppm : rowY;
        const hot = machine.tracer && i === tracerIndex;
        ctx.fillStyle = hot ? '#e58a2b' : '#8de1e9';
        ctx.beginPath(); ctx.arc(px, py, hot ? 5 : 2.8, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (type === 'long') {
      ctx.fillStyle = '#ffc47e'; ctx.font = '11px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('згущення', W * .32, y0 + 48);
      ctx.fillText('розрідження', W * .7, y0 + 48);
    }
    if (machine.lambdaMark) {
      const start = pad + ppm;
      const end = start + machine.lambda * ppm;
      const y = y0 + H - 17;
      ctx.strokeStyle = '#8de1e9'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(start, y); ctx.lineTo(end, y); ctx.moveTo(start, y - 5); ctx.lineTo(start, y + 5); ctx.moveTo(end, y - 5); ctx.lineTo(end, y + 5); ctx.stroke();
      ctx.fillStyle = '#8de1e9'; ctx.font = '11px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`λ = ${fmt(machine.lambda, 1)} м`, (start + end) / 2, y - 8);
    }
  }

  function drawMachine() {
    if (currentPage !== 'machine') return;
    const prepared = prepareCanvas($('#machineCanvas'));
    if (!prepared) return;
    const { context: ctx, width: W, height: H } = prepared;
    ctx.fillStyle = '#0c2b40'; ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H);
    const modes = machine.mode === 'both' ? ['trans', 'long'] : [machine.mode];
    const panelHeight = H / modes.length;
    modes.forEach((mode, index) => drawMachinePanel(ctx, mode, 0, index * panelHeight, W, panelHeight));
    if (modes.length > 1) {
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.moveTo(0, panelHeight); ctx.lineTo(W, panelHeight); ctx.stroke();
    }
    updateMachineReadouts();
  }

  $$('[data-machine-mode]').forEach(button => button.addEventListener('click', () => {
    machine.mode = button.dataset.machineMode;
    machine.t = 0;
    $$('[data-machine-mode]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    updateMachineReadouts(); drawMachine();
  }));
  $$('[data-machine-kind]').forEach(button => button.addEventListener('click', () => {
    machine.kind = button.dataset.machineKind;
    machine.t = 0;
    $$('[data-machine-kind]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    drawMachine();
  }));
  const machineSliders = [
    ['machineA', 'A'], ['machineLambda', 'lambda'], ['machineT', 'T'], ['machineN', 'N'], ['machineSpeed', 'speed']
  ];
  machineSliders.forEach(([id, key]) => {
    $( `#${id}` ).addEventListener('input', event => {
      machine[key] = Number(event.target.value);
      if (key === 'lambda' || key === 'T') machine.t = 0;
      updateMachineReadouts(); drawMachine();
    });
  });
  $('#machinePause').addEventListener('click', event => {
    machine.paused = !machine.paused;
    event.currentTarget.textContent = machine.paused ? 'Продовжити' : 'Пауза';
  });
  $('#machineReset').addEventListener('click', () => { machine.t = 0; drawMachine(); });
  $('#machineLambdaMark').addEventListener('change', event => { machine.lambdaMark = event.target.checked; drawMachine(); });
  $('#machineTracer').addEventListener('change', event => { machine.tracer = event.target.checked; drawMachine(); });

  // ---------- Interference simulator ----------
  const interferenceDefaults = Object.freeze({
    mode: 'water', lambda: 10, d: 30, phase: 0, A1: 1, A2: 1,
    maxima: true, minima: true, rings: false, grid: true, decay: false,
    s1: null, s2: null
  });
  const interference = {
    ...interferenceDefaults, t: 0, paused: reducedMotion,
    fieldCanvas: document.createElement('canvas'), fieldImage: null,
    worldH: 60, drag: null
  };
  const INTERFERENCE_WORLD_W = 100;
  const INTERFERENCE_MIN_D = 10, INTERFERENCE_MAX_D = 60, INTERFERENCE_MARGIN = 3;

  function setInterferencePixel(data, offset, mode, value) {
    let red, green, blue;
    if (mode === 'intensity') {
      const light = clamp(value, 0, 1);
      red = 5 + 220 * light; green = 20 + 225 * light; blue = 35 + 220 * light;
    } else if (mode === 'colour') {
      if (value >= 0) {
        red = 12 + 233 * value; green = 43 + 150 * value; blue = 64 - 53 * value;
      } else {
        const cold = -value;
        red = 12 + 44 * cold; green = 43 + 146 * cold; blue = 64 + 184 * cold;
      }
    } else {
      const crest = Math.max(0, value), trough = Math.max(0, -value);
      red = 12 + 105 * crest - 5 * trough;
      green = 43 + 170 * crest - 20 * trough;
      blue = 64 + 160 * crest - 25 * trough;
    }
    data[offset] = red; data[offset + 1] = green; data[offset + 2] = blue; data[offset + 3] = 255;
  }

  function interferenceClampPoint(point, worldH) {
    return {
      x: clamp(point.x, INTERFERENCE_MARGIN, INTERFERENCE_WORLD_W - INTERFERENCE_MARGIN),
      y: clamp(point.y, INTERFERENCE_MARGIN, worldH - INTERFERENCE_MARGIN)
    };
  }

  function interferenceGeometry(worldH) {
    const s1 = interference.s1, s2 = interference.s2;
    const dx = s2.x - s1.x, dy = s2.y - s1.y;
    const length = Math.hypot(dx, dy);
    const ux = length > .0001 ? dx / length : 1, uy = length > .0001 ? dy / length : 0;
    return {
      s1, s2, d: Math.max(length, .0001), cx: (s1.x + s2.x) / 2, cy: (s1.y + s2.y) / 2,
      ux, uy, vx: -uy, vy: ux, worldW: INTERFERENCE_WORLD_W, worldH
    };
  }

  function prepareInterferenceSources(worldH) {
    const previousH = interference.worldH || worldH;
    if (!interference.s1 || !interference.s2) {
      const cy = worldH / 2;
      interference.s1 = { x: 50 - interference.d / 2, y: cy };
      interference.s2 = { x: 50 + interference.d / 2, y: cy };
    } else if (Math.abs(previousH - worldH) > .01) {
      const ratio = worldH / previousH;
      interference.s1.y *= ratio; interference.s2.y *= ratio;
    }
    interference.worldH = worldH;
    interference.s1 = interferenceClampPoint(interference.s1, worldH);
    interference.s2 = interferenceClampPoint(interference.s2, worldH);
    const actual = Math.hypot(interference.s2.x - interference.s1.x, interference.s2.y - interference.s1.y);
    const nextD = clamp(actual, INTERFERENCE_MIN_D, INTERFERENCE_MAX_D);
    if (Math.abs(nextD - interference.d) > .05) {
      interference.d = Math.round(nextD * 10) / 10;
      const slider = $('#interferenceD');
      if (slider) slider.value = interference.d;
      updateInterferenceReadouts();
    }
    return interferenceGeometry(worldH);
  }

  function fitInterferencePair(p1, p2, worldH) {
    let shiftX = 0, shiftY = 0;
    const minX = Math.min(p1.x, p2.x), maxX = Math.max(p1.x, p2.x);
    const minY = Math.min(p1.y, p2.y), maxY = Math.max(p1.y, p2.y);
    if (minX < INTERFERENCE_MARGIN) shiftX = INTERFERENCE_MARGIN - minX;
    if (maxX + shiftX > INTERFERENCE_WORLD_W - INTERFERENCE_MARGIN) shiftX = INTERFERENCE_WORLD_W - INTERFERENCE_MARGIN - maxX;
    if (minY < INTERFERENCE_MARGIN) shiftY = INTERFERENCE_MARGIN - minY;
    if (maxY + shiftY > worldH - INTERFERENCE_MARGIN) shiftY = worldH - INTERFERENCE_MARGIN - maxY;
    return [
      interferenceClampPoint({ x: p1.x + shiftX, y: p1.y + shiftY }, worldH),
      interferenceClampPoint({ x: p2.x + shiftX, y: p2.y + shiftY }, worldH)
    ];
  }

  function setInterferenceDistance(distance) {
    interference.d = distance;
    if (!interference.s1 || !interference.s2) return;
    const geometry = interferenceGeometry(interference.worldH);
    const p1 = { x: geometry.cx - geometry.ux * distance / 2, y: geometry.cy - geometry.uy * distance / 2 };
    const p2 = { x: geometry.cx + geometry.ux * distance / 2, y: geometry.cy + geometry.uy * distance / 2 };
    [interference.s1, interference.s2] = fitInterferencePair(p1, p2, interference.worldH);
  }

  function moveInterferenceSource(key, desired, worldH) {
    if (!interference.s1 || !interference.s2) return;
    const otherKey = key === 's1' ? 's2' : 's1';
    const other = interference[otherKey];
    let point = interferenceClampPoint(desired, worldH);
    for (let i = 0; i < 4; i += 1) {
      point = interferenceClampPoint(point, worldH);
      const dx = point.x - other.x, dy = point.y - other.y;
      const distance = Math.hypot(dx, dy);
      const target = clamp(distance, INTERFERENCE_MIN_D, INTERFERENCE_MAX_D);
      if (Math.abs(target - distance) < .01) break;
      const ux = distance > .001 ? dx / distance : 1, uy = distance > .001 ? dy / distance : 0;
      point = { x: other.x + ux * target, y: other.y + uy * target };
    }
    interference[key] = point;
    const actual = Math.hypot(interference.s2.x - interference.s1.x, interference.s2.y - interference.s1.y);
    interference.d = clamp(Math.round(actual * 10) / 10, INTERFERENCE_MIN_D, INTERFERENCE_MAX_D);
  }

  function drawInterferenceHyperbola(ctx, q, geometry, scale, color, dashed) {
    const { d, cx, cy, ux, uy, vx, vy, worldW, worldH } = geometry;
    const maxDimension = Math.max(worldW, worldH) * 2;
    const point = (X, Y) => ({ x: cx + X * ux + Y * vx, y: cy + X * uy + Y * vy });
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = 1.25; ctx.setLineDash(dashed ? [5, 5] : []);
    if (Math.abs(q) < .0001) {
      const a = point(0, -maxDimension), b = point(0, maxDimension);
      ctx.beginPath(); ctx.moveTo(a.x * scale, a.y * scale); ctx.lineTo(b.x * scale, b.y * scale); ctx.stroke();
    } else if (Math.abs(q) >= d - .0001) {
      const sign = Math.sign(q), a = point(sign * d / 2, 0), b = point(sign * maxDimension, 0);
      ctx.beginPath(); ctx.moveTo(a.x * scale, a.y * scale); ctx.lineTo(b.x * scale, b.y * scale); ctx.stroke();
    } else {
      const a = Math.abs(q) / 2, c = d / 2;
      const b = Math.sqrt(Math.max(0, c * c - a * a));
      const sign = Math.sign(q);
      ctx.beginPath();
      for (let i = 0; i <= 180; i += 1) {
        const u = -3.2 + 6.4 * i / 180;
        const p = point(sign * a * Math.cosh(u), b * Math.sinh(u));
        if (i === 0) ctx.moveTo(p.x * scale, p.y * scale); else ctx.lineTo(p.x * scale, p.y * scale);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawInterferenceContours(ctx, W, H, worldW, worldH, geometry) {
    const scale = W / worldW, d = geometry.d, lambda = interference.lambda, offset = interference.phase / 360;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    const drawSet = minimum => {
      const shift = offset + (minimum ? .5 : 0);
      const first = Math.ceil(-d / lambda - shift) - 1;
      const last = Math.floor(d / lambda - shift) + 1;
      for (let m = first; m <= last; m += 1) {
        const q = (m + shift) * lambda;
        if (Math.abs(q) <= d + .0001) {
          drawInterferenceHyperbola(ctx, q, geometry, scale,
            minimum ? 'rgba(141,225,233,.72)' : 'rgba(255,196,87,.76)', minimum);
        }
      }
    };
    if (interference.maxima) drawSet(false);
    if (interference.minima) drawSet(true);
    ctx.restore();
  }

  function drawInterference() {
    if (currentPage !== 'interference') return;
    const prepared = prepareCanvas($('#interferenceCanvas'));
    if (!prepared) return;
    const { context: ctx, width: W, height: H } = prepared;
    const worldW = INTERFERENCE_WORLD_W, worldH = worldW * H / W;
    const geometry = prepareInterferenceSources(worldH);
    const fieldWidth = 280;
    const fieldHeight = clamp(Math.round(fieldWidth * H / W), 140, 320);
    const field = interference.fieldCanvas, fieldContext = field.getContext('2d');
    if (field.width !== fieldWidth || field.height !== fieldHeight) {
      field.width = fieldWidth; field.height = fieldHeight; interference.fieldImage = null;
    }
    if (!interference.fieldImage) interference.fieldImage = fieldContext.createImageData(fieldWidth, fieldHeight);
    const image = interference.fieldImage, data = image.data;
    const lambda = interference.lambda;
    const phase = interference.phase * Math.PI / 180;
    const k = 2 * Math.PI / lambda, omega = 2 * Math.PI * 25 / lambda;
    const timePhase = omega * interference.t;
    let offset = 0;
    for (let py = 0; py < fieldHeight; py += 1) {
      const y = (py + .5) / fieldHeight * worldH;
      for (let px = 0; px < fieldWidth; px += 1) {
        const x = (px + .5) / fieldWidth * worldW;
        const r1 = Math.hypot(x - geometry.s1.x, y - geometry.s1.y);
        const r2 = Math.hypot(x - geometry.s2.x, y - geometry.s2.y);
        const decay1 = interference.decay ? 1 / Math.sqrt(Math.max(r1, 4) / 4) : 1;
        const decay2 = interference.decay ? 1 / Math.sqrt(Math.max(r2, 4) / 4) : 1;
        const a1 = interference.A1 * decay1, a2 = interference.A2 * decay2;
        let value;
        if (interference.mode === 'intensity') {
          const psi = k * (r1 - r2) - phase;
          value = (a1 * a1 + a2 * a2 + 2 * a1 * a2 * Math.cos(psi)) / Math.max(.0001, (a1 + a2) * (a1 + a2));
        } else {
          const u = a1 * Math.sin(timePhase - k * r1) + a2 * Math.sin(timePhase - k * r2 - phase);
          value = clamp(u / Math.max(.0001, a1 + a2), -1, 1);
        }
        setInterferencePixel(data, offset, interference.mode, value);
        offset += 4;
      }
    }
    fieldContext.putImageData(image, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(field, 0, 0, W, H);
    const scale = W / worldW;

    if (interference.grid) {
      ctx.strokeStyle = 'rgba(169,197,213,.18)'; ctx.lineWidth = 1;
      for (let x = 0; x <= worldW; x += 10) {
        ctx.beginPath(); ctx.moveTo(x * scale, 0); ctx.lineTo(x * scale, H); ctx.stroke();
      }
      for (let y = 0; y <= worldH; y += 10) {
        ctx.beginPath(); ctx.moveTo(0, y * scale); ctx.lineTo(W, y * scale); ctx.stroke();
      }
    }

    if (interference.rings && interference.mode !== 'intensity') {
      const maxRadius = Math.hypot(worldW, worldH), spacing = (25 * interference.t) % lambda;
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1;
      [geometry.s1, geometry.s2].forEach(source => {
        for (let radius = spacing; radius < maxRadius; radius += lambda) {
          if (radius < 2) continue;
          ctx.beginPath(); ctx.arc(source.x * scale, source.y * scale, radius * scale, 0, Math.PI * 2); ctx.stroke();
        }
      });
    }

    drawInterferenceContours(ctx, W, H, worldW, worldH, geometry);
    const drawSource = (source, label, color, active) => {
      const px = source.x * scale, py = source.y * scale;
      if (active) {
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(px, py, 13, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(12,43,64,.88)'; ctx.strokeStyle = color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, active ? 10 : 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color; ctx.font = '700 12px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(label, px, py - 15);
    };
    drawSource(geometry.s1, 'S₁', '#8de1e9', interference.drag && interference.drag.key === 's1');
    drawSource(geometry.s2, 'S₂', '#ffc47e', interference.drag && interference.drag.key === 's2');
  }

  function updateInterferenceReadouts() {
    $('#interferenceLambdaValue').textContent = `${fmt(interference.lambda, 1)} см`;
    $('#interferenceDValue').textContent = `${fmt(interference.d, 1)} см`;
    $('#interferencePhaseValue').textContent = `${interference.phase}°`;
    $('#interferenceA1Value').textContent = fmt(interference.A1, 1);
    $('#interferenceA2Value').textContent = fmt(interference.A2, 1);
    $('#interferencePause').textContent = interference.paused ? 'Продовжити' : 'Пауза';
  }

  function syncInterferenceControls() {
    $('#interferenceLambda').value = interference.lambda;
    $('#interferenceD').value = interference.d;
    $('#interferencePhase').value = interference.phase;
    $('#interferenceA1').value = interference.A1;
    $('#interferenceA2').value = interference.A2;
    $('#interferenceMaxima').checked = interference.maxima;
    $('#interferenceMinima').checked = interference.minima;
    $('#interferenceRings').checked = interference.rings;
    $('#interferenceGrid').checked = interference.grid;
    $('#interferenceDecay').checked = interference.decay;
    $$('[data-interference-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.interferenceMode === interference.mode)));
    updateInterferenceReadouts();
  }

  $$('[data-interference-mode]').forEach(button => button.addEventListener('click', () => {
    interference.mode = button.dataset.interferenceMode;
    $$('[data-interference-mode]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    updateInterferenceReadouts(); drawInterference();
  }));
  [['interferenceLambda', 'lambda'], ['interferenceD', 'd'], ['interferencePhase', 'phase'], ['interferenceA1', 'A1'], ['interferenceA2', 'A2']].forEach(([id, key]) => {
    $(`#${id}`).addEventListener('input', event => {
      if (key === 'd') setInterferenceDistance(Number(event.target.value));
      else interference[key] = Number(event.target.value);
      updateInterferenceReadouts(); drawInterference();
    });
  });
  [['interferenceMaxima', 'maxima'], ['interferenceMinima', 'minima'], ['interferenceRings', 'rings'], ['interferenceGrid', 'grid'], ['interferenceDecay', 'decay']].forEach(([id, key]) => {
    $(`#${id}`).addEventListener('change', event => { interference[key] = event.target.checked; drawInterference(); });
  });
  $('#interferencePause').addEventListener('click', () => {
    interference.paused = !interference.paused;
    updateInterferenceReadouts(); drawInterference();
  });
  $('#interferenceReset').addEventListener('click', () => {
    Object.assign(interference, interferenceDefaults, { t: 0, paused: reducedMotion, drag: null });
    syncInterferenceControls(); drawInterference();
  });

  function interferencePointerWorld(event) {
    const canvas = $('#interferenceCanvas'), rect = canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return null;
    const worldH = INTERFERENCE_WORLD_W * rect.height / rect.width;
    return {
      x: (event.clientX - rect.left) / rect.width * INTERFERENCE_WORLD_W,
      y: (event.clientY - rect.top) / rect.height * worldH,
      worldH
    };
  }

  function interferenceSourceAt(event) {
    const point = interferencePointerWorld(event);
    if (!point) return null;
    const canvas = $('#interferenceCanvas'), rect = canvas.getBoundingClientRect();
    const px = event.clientX - rect.left, py = event.clientY - rect.top;
    const candidates = ['s1', 's2'].map(key => {
      const source = interference[key];
      const x = source.x / INTERFERENCE_WORLD_W * rect.width, y = source.y / point.worldH * rect.height;
      return { key, distance: Math.hypot(px - x, py - y) };
    }).sort((a, b) => a.distance - b.distance);
    return candidates[0].distance <= 28 ? candidates[0].key : null;
  }

  const interferenceCanvas = $('#interferenceCanvas');
  interferenceCanvas.addEventListener('pointerdown', event => {
    const point = interferencePointerWorld(event);
    if (!point) return;
    prepareInterferenceSources(point.worldH);
    const key = interferenceSourceAt(event);
    if (!key) return;
    interference.drag = { key, pointerId: event.pointerId };
    interferenceCanvas.setPointerCapture(event.pointerId);
    interferenceCanvas.classList.add('is-dragging');
    event.preventDefault();
  });
  interferenceCanvas.addEventListener('pointermove', event => {
    if (!interference.drag || interference.drag.pointerId !== event.pointerId) return;
    const point = interferencePointerWorld(event);
    if (!point) return;
    moveInterferenceSource(interference.drag.key, point, point.worldH);
    $('#interferenceD').value = interference.d;
    updateInterferenceReadouts(); drawInterference();
    event.preventDefault();
  });
  const endInterferenceDrag = event => {
    if (!interference.drag || interference.drag.pointerId !== event.pointerId) return;
    interference.drag = null;
    interferenceCanvas.classList.remove('is-dragging');
    if (interferenceCanvas.hasPointerCapture(event.pointerId)) interferenceCanvas.releasePointerCapture(event.pointerId);
    drawInterference();
  };
  interferenceCanvas.addEventListener('pointerup', endInterferenceDrag);
  interferenceCanvas.addEventListener('pointercancel', endInterferenceDrag);
  interferenceCanvas.addEventListener('lostpointercapture', () => {
    interference.drag = null;
    interferenceCanvas.classList.remove('is-dragging');
  });

  // ---------- Diffraction simulator ----------
  const diffractionDefaults = Object.freeze({
    mode: 'water', lambda: 10, slits: 2, spacing: 18, width: 3, grid: true, decay: false
  });
  const diffraction = {
    ...diffractionDefaults, t: 0, paused: reducedMotion,
    fieldCanvas: document.createElement('canvas'), fieldImage: null, screenValues: []
  };
  const DIFFRACTION_WORLD_W = 120;

  function diffractionSlitLabel(count) {
    return count <= 4 ? `${count} отвори` : `${count} отворів`;
  }

  function diffractionGeometry(worldH) {
    const count = diffraction.slits;
    const maxSpacing = (DIFFRACTION_WORLD_W - 24) / Math.max(1, count - 1);
    const spacing = Math.min(diffraction.spacing, maxSpacing);
    const center = DIFFRACTION_WORLD_W / 2;
    const slots = Array.from({ length: count }, (_, index) => center + (index - (count - 1) / 2) * spacing);
    return {
      count, spacing, slots, center, slitWidth: diffraction.width,
      gratingY: worldH * .62, screenY: 0,
      worldW: DIFFRACTION_WORLD_W, worldH
    };
  }

  function diffractionEnvelope(x, y, geometry) {
    const dx = x - geometry.center, dy = y - geometry.gratingY;
    const radius = Math.max(Math.hypot(dx, dy), .001);
    const sinTheta = clamp(dx / radius, -1, 1);
    const z = Math.PI * geometry.slitWidth * sinTheta / diffraction.lambda;
    return Math.abs(z) < .0001 ? 1 : Math.sin(z) / z;
  }

  function diffractionIntensityAt(x, y, geometry) {
    if (y > geometry.gratingY) return .45;
    const k = 2 * Math.PI / diffraction.lambda;
    let real = 0, imaginary = 0;
    for (const slot of geometry.slots) {
      const radius = Math.hypot(x - slot, y - geometry.gratingY);
      const amplitude = diffraction.decay ? 1 / Math.sqrt(Math.max(radius, 4) / 4) : 1;
      real += amplitude * Math.cos(k * radius);
      imaginary += amplitude * Math.sin(k * radius);
    }
    const envelope = diffractionEnvelope(x, y, geometry);
    return clamp((real * real + imaginary * imaginary) * envelope * envelope / (geometry.count * geometry.count), 0, 1);
  }

  function diffractionFieldValue(x, y, geometry, timePhase, k) {
    if (y > geometry.gratingY) {
      return diffraction.mode === 'intensity' ? .45 : Math.sin(timePhase + k * (y - geometry.gratingY));
    }
    if (diffraction.mode === 'intensity') return diffractionIntensityAt(x, y, geometry);
    let displacement = 0;
    for (const slot of geometry.slots) {
      const radius = Math.hypot(x - slot, y - geometry.gratingY);
      const amplitude = diffraction.decay ? 1 / Math.sqrt(Math.max(radius, 4) / 4) : 1;
      displacement += amplitude * Math.sin(timePhase - k * radius);
    }
    return displacement * diffractionEnvelope(x, y, geometry) / geometry.count;
  }

  function diffractionScreenValues(geometry) {
    const count = 240, values = [];
    for (let i = 0; i < count; i += 1) {
      const x = (i + .5) / count * geometry.worldW;
      values.push(diffractionIntensityAt(x, geometry.screenY, geometry));
    }
    diffraction.screenValues = values;
    return values;
  }

  function drawDiffractionGrating(ctx, geometry, scale) {
    const y = geometry.gratingY * scale, height = Math.max(6, 3 * scale);
    let cursor = 0;
    ctx.fillStyle = '#d8c59a'; ctx.strokeStyle = '#8c7a54'; ctx.lineWidth = 1;
    for (const slot of geometry.slots) {
      const left = Math.max(cursor, slot - geometry.slitWidth / 2);
      const right = slot + geometry.slitWidth / 2;
      if (left > cursor) {
        ctx.fillRect(cursor * scale, y, (left - cursor) * scale, height);
        ctx.strokeRect(cursor * scale, y, (left - cursor) * scale, height);
      }
      cursor = Math.max(cursor, right);
    }
    if (cursor < geometry.worldW) {
      ctx.fillRect(cursor * scale, y, (geometry.worldW - cursor) * scale, height);
      ctx.strokeRect(cursor * scale, y, (geometry.worldW - cursor) * scale, height);
    }
    ctx.fillStyle = '#d9edf3'; ctx.font = '11px "Segoe UI", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('ґратка', 8, y - 8);
  }

  function drawDiffractionScreen(ctx, geometry, scale, values) {
    const y = geometry.screenY * scale, height = Math.max(12, geometry.worldH * .12 * scale);
    const width = geometry.worldW * scale, count = values.length, slice = width / count;
    for (let i = 0; i < count; i += 1) {
      const light = clamp(values[i], 0, 1);
      ctx.fillStyle = `rgb(${Math.round(5 + 220 * light)},${Math.round(20 + 225 * light)},${Math.round(35 + 220 * light)})`;
      ctx.fillRect(i * slice, y, slice + 1, height);
    }
    ctx.strokeStyle = 'rgba(217,237,243,.65)'; ctx.lineWidth = 1; ctx.strokeRect(0, y, width, height);
    ctx.fillStyle = 'rgba(5, 25, 40, .72)';
    ctx.fillRect(6, y + 6, 62, Math.min(20, Math.max(12, height - 12)));
    ctx.fillStyle = '#d9edf3'; ctx.font = '11px "Segoe UI", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Екран', 12, y + height / 2 + 4);
  }

  function drawDiffraction() {
    if (currentPage !== 'diffraction') return;
    const prepared = prepareCanvas($('#diffractionCanvas'));
    if (!prepared) return;
    const { context: ctx, width: W, height: H } = prepared;
    const worldW = DIFFRACTION_WORLD_W, worldH = worldW * H / W;
    const geometry = diffractionGeometry(worldH);
    const fieldWidth = 240;
    const fieldHeight = clamp(Math.round(fieldWidth * H / W), 130, 280);
    const field = diffraction.fieldCanvas, fieldContext = field.getContext('2d');
    if (field.width !== fieldWidth || field.height !== fieldHeight) {
      field.width = fieldWidth; field.height = fieldHeight; diffraction.fieldImage = null;
    }
    if (!diffraction.fieldImage) diffraction.fieldImage = fieldContext.createImageData(fieldWidth, fieldHeight);
    const image = diffraction.fieldImage, data = image.data;
    const lambda = diffraction.lambda, k = 2 * Math.PI / lambda;
    const omega = 2 * Math.PI * 25 / lambda, timePhase = omega * diffraction.t;
    let offset = 0;
    for (let py = 0; py < fieldHeight; py += 1) {
      const y = (py + .5) / fieldHeight * worldH;
      for (let px = 0; px < fieldWidth; px += 1) {
        const x = (px + .5) / fieldWidth * worldW;
        const value = diffractionFieldValue(x, y, geometry, timePhase, k);
        setInterferencePixel(data, offset, diffraction.mode, value);
        offset += 4;
      }
    }
    fieldContext.putImageData(image, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(field, 0, 0, W, H);
    const scale = W / worldW;

    if (diffraction.grid) {
      ctx.strokeStyle = 'rgba(169,197,213,.18)'; ctx.lineWidth = 1;
      for (let x = 0; x <= worldW; x += 10) {
        ctx.beginPath(); ctx.moveTo(x * scale, 0); ctx.lineTo(x * scale, H); ctx.stroke();
      }
      for (let y = 0; y <= worldH; y += 10) {
        ctx.beginPath(); ctx.moveTo(0, y * scale); ctx.lineTo(W, y * scale); ctx.stroke();
      }
    }

    drawDiffractionGrating(ctx, geometry, scale);
    const values = diffractionScreenValues(geometry);
    drawDiffractionScreen(ctx, geometry, scale, values);
    ctx.fillStyle = '#ffc47e'; ctx.fillRect(0, H - 4, W, 4);
    ctx.fillStyle = '#d9edf3'; ctx.font = '11px "Segoe UI", sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('падаюча хвиля ↑', W - 10, H - 24);
    ctx.textAlign = 'left'; ctx.fillText('джерело', 8, H - 10);
  }

  function drawDiffractionGraph() {
    if (currentPage !== 'diffraction') return;
    const prepared = prepareCanvas($('#diffractionGraphCanvas'));
    if (!prepared) return;
    const { context: ctx, width: W, height: H } = prepared;
    const values = diffraction.screenValues.length ? diffraction.screenValues : [0];
    const pad = { left: 38, right: 16, top: 14, bottom: 27 };
    const plotW = Math.max(10, W - pad.left - pad.right), plotH = Math.max(10, H - pad.top - pad.bottom);
    ctx.fillStyle = '#f4f7fb'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(98,125,152,.18)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i += 1) {
      const y = pad.top + plotH * i / 4;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + plotW, y); ctx.stroke();
      ctx.fillStyle = '#627d98'; ctx.font = '10px "Segoe UI", sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(fmt(1 - i / 4, 2), pad.left - 7, y + 3);
    }
    for (let i = 0; i <= 4; i += 1) {
      const x = pad.left + plotW * i / 4;
      ctx.beginPath(); ctx.moveTo(x, pad.top); ctx.lineTo(x, pad.top + plotH); ctx.stroke();
    }
    const point = (index, value) => ({
      x: pad.left + index / Math.max(1, values.length - 1) * plotW,
      y: pad.top + (1 - clamp(value, 0, 1)) * plotH
    });
    ctx.beginPath(); ctx.moveTo(pad.left, pad.top + plotH);
    values.forEach((value, index) => { const p = point(index, value); ctx.lineTo(p.x, p.y); });
    ctx.lineTo(pad.left + plotW, pad.top + plotH); ctx.closePath();
    ctx.fillStyle = 'rgba(55,196,212,.16)'; ctx.fill();
    ctx.beginPath();
    values.forEach((value, index) => { const p = point(index, value); if (index === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
    ctx.strokeStyle = '#147d92'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#627d98'; ctx.font = '10px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('позиція на екрані →', pad.left + plotW / 2, H - 6);
    ctx.textAlign = 'left'; ctx.fillText('I', 10, pad.top + 9);
  }

  function updateDiffractionReadouts() {
    $('#diffractionLambdaValue').textContent = `${fmt(diffraction.lambda, 1)} см`;
    $('#diffractionSlitsValue').textContent = diffractionSlitLabel(diffraction.slits);
    $('#diffractionSpacingValue').textContent = `${fmt(diffraction.spacing, 1)} см`;
    $('#diffractionWidthValue').textContent = `${fmt(diffraction.width, 1)} см`;
    $('#diffractionBadge').textContent = diffractionSlitLabel(diffraction.slits);
    $('#diffractionPause').textContent = diffraction.paused ? 'Продовжити' : 'Пауза';
  }

  function syncDiffractionControls() {
    $('#diffractionLambda').value = diffraction.lambda;
    $('#diffractionSlits').value = diffraction.slits;
    $('#diffractionSpacing').value = diffraction.spacing;
    $('#diffractionWidth').value = diffraction.width;
    $('#diffractionGrid').checked = diffraction.grid;
    $('#diffractionDecay').checked = diffraction.decay;
    $$('[data-diffraction-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.diffractionMode === diffraction.mode)));
    updateDiffractionReadouts();
  }

  $$('[data-diffraction-mode]').forEach(button => button.addEventListener('click', () => {
    diffraction.mode = button.dataset.diffractionMode;
    $$('[data-diffraction-mode]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    updateDiffractionReadouts(); drawDiffraction(); drawDiffractionGraph();
  }));
  [['diffractionLambda', 'lambda'], ['diffractionSlits', 'slits'], ['diffractionSpacing', 'spacing'], ['diffractionWidth', 'width']].forEach(([id, key]) => {
    $(`#${id}`).addEventListener('input', event => {
      diffraction[key] = Number(event.target.value);
      updateDiffractionReadouts(); drawDiffraction(); drawDiffractionGraph();
    });
  });
  [['diffractionGrid', 'grid'], ['diffractionDecay', 'decay']].forEach(([id, key]) => {
    $(`#${id}`).addEventListener('change', event => { diffraction[key] = event.target.checked; drawDiffraction(); drawDiffractionGraph(); });
  });
  $('#diffractionPause').addEventListener('click', () => {
    diffraction.paused = !diffraction.paused;
    updateDiffractionReadouts(); drawDiffraction();
  });
  $('#diffractionReset').addEventListener('click', () => {
    Object.assign(diffraction, diffractionDefaults, { t: 0, paused: reducedMotion });
    syncDiffractionControls(); drawDiffraction(); drawDiffractionGraph();
  });

  // ---------- Problems ----------
  function waveDiagram({ amplitude = false, wavelength = false, chips = [], label = 'Графік хвилі', waves = 2 } = {}) {
    const left = 45;
    const right = 595;
    const base = 135;
    const amplitudePixels = 42;
    const width = right - left;
    const wavelengthPixels = width / waves;
    const firstCrest = left + wavelengthPixels / 4;
    const secondCrest = firstCrest + wavelengthPixels;
    let path = '';
    for (let i = 0; i <= 180; i += 1) {
      const x = left + i / 180 * width;
      const y = base - amplitudePixels * Math.sin(i / 180 * Math.PI * 2 * waves);
      path += `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    const gridMarkup = amplitude ? `
      ${[51, 72, 93, 114, 135, 156, 177, 198].map(y => `<line class="svg-grid-line svg-grid-strong" x1="30" y1="${y}" x2="610" y2="${y}"/>`).join('')}
      ${[45, 155, 265, 375, 485, 595].map(x => `<line class="svg-grid-line svg-grid-strong" x1="${x}" y1="50" x2="${x}" y2="205"/>`).join('')}
    ` : wavelength ? `
      ${[55, 85, 115, 145, 175, 205].map(y => `<line class="svg-grid-line svg-grid-strong" x1="30" y1="${y}" x2="610" y2="${y}"/>`).join('')}
      ${[45, 113.75, 182.5, 251.25, 320, 388.75, 457.5, 526.25, 595].map(x => `<line class="svg-grid-line svg-grid-strong" x1="${x}" y1="50" x2="${x}" y2="205"/>`).join('')}
    ` : `
      ${[55, 85, 115, 145, 175, 205].map(y => `<line class="svg-grid-line" x1="30" y1="${y}" x2="610" y2="${y}"/>`).join('')}
    `;
    const yAxisLabels = amplitude ? `
      <text class="svg-axis-title" x="38" y="42" text-anchor="end">y, м</text>
      ${[
        { y: 72, value: '0,6' },
        { y: 93, value: '0,4' },
        { y: 114, value: '0,2' },
        { y: 135, value: '0' },
        { y: 156, value: '−0,2' },
        { y: 177, value: '−0,4' },
        { y: 198, value: '−0,6' }
      ].map(({ y, value }) => `<text class="svg-axis-value" x="38" y="${y + 4}" text-anchor="end">${value}</text>`).join('')}
    ` : '';
    const xAxisLabels = wavelength ? `
      <text class="svg-axis-title" x="610" y="42" text-anchor="end">x, м</text>
      ${[
        { x: 45, value: '0' },
        { x: 182.5, value: '1' },
        { x: 320, value: '2' },
        { x: 457.5, value: '3' },
        { x: 595, value: '4' }
      ].map(({ x, value }) => `<text class="svg-axis-value" x="${x}" y="${base + 22}" text-anchor="middle">${value}</text>`).join('')}
    ` : '';
    const chipMarkup = chips.map((chip, index) => {
      const x = 45 + (index % 3) * 180;
      const y = 12 + Math.floor(index / 3) * 27;
      const chipWidth = Math.max(115, chip.length * 7 + 20);
      return `<rect class="svg-chip" x="${x}" y="${y}" width="${chipWidth}" height="22" rx="5"/><text class="svg-chip-text" x="${x + 10}" y="${y + 15}">${chip}</text>`;
    }).join('');
    return `<svg viewBox="0 0 640 230" role="img" aria-label="${label}">
      ${gridMarkup}
      <line class="svg-axis" x1="30" y1="${base}" x2="610" y2="${base}"/><line class="svg-axis" x1="45" y1="50" x2="45" y2="205"/>
      ${yAxisLabels}
      <path class="svg-wave" d="${path}"/>${chipMarkup}
      ${xAxisLabels}
      <text class="svg-muted" x="510" y="224">напрямок →</text>
    </svg>`;
  }

  const tasks = [
    {
      id: 'p1', level: 'beginner', difficulty: 'Початковий', title: 'Амплітуда за графіком', unit: 'м', answer: .4, tolerance: .001,
      condition: 'На графіку зображено поперечну хвилю. Визначте <b>амплітуду коливань</b> частинок середовища.',
      diagram: waveDiagram({ amplitude: true, label: 'Графік поперечної хвилі з амплітудою' }),
      explanation: `Амплітуда — це найбільше відхилення від положення рівноваги. На графіку вершина хвилі піднялася на <b>${mathInline(String.raw`0{,}4\ \text{м}`)}</b> над віссю, тому <b>${mathInline(String.raw`A = 0{,}4\ \text{м}`)}</b>.`
    },
    {
      id: 'p2', level: 'beginner', difficulty: 'Початковий', title: 'Довжина хвилі за малюнком', unit: 'м', answer: 2, tolerance: .001,
      condition: 'Визначте <b>довжину хвилі λ</b> за відстанню між двома сусідніми гребенями на малюнку.',
      diagram: waveDiagram({ wavelength: true, label: 'Малюнок хвилі з відстанню між гребенями' }),
      explanation: `Довжина хвилі — це відстань між сусідніми гребенями (або западинами). За малюнком ця відстань дорівнює <b>${mathInline(String.raw`2\ \text{м}`)}</b>, отже <b>${mathInline(String.raw`\lambda = 2\ \text{м}`)}</b>.`
    },
    {
      id: 'p3', level: 'medium', difficulty: 'Середній', title: 'Швидкість за періодом', unit: 'м/с', answer: 5, tolerance: .001,
      condition: `Довжина хвилі <b>${mathInline(String.raw`\lambda = 2{,}5\ \text{м}`)}</b>, період коливань <b>${mathInline(String.raw`T = 0{,}5\ \text{с}`)}</b>. Визначте <b>швидкість поширення хвилі</b>.`,
      diagram: waveDiagram({ chips: ['λ = 2,5 м', 'T = 0,5 с', 'v = ?'], label: 'Хвиля з даними про довжину і період' }),
      explanation: `Використаємо формулу <b>${mathInline(String.raw`v = \dfrac{\lambda}{T}`)}</b>. Підставимо значення: <b>${mathInline(String.raw`v = \dfrac{2{,}5}{0{,}5} = 5\ \text{м/с}`)}</b>.`
    },
    {
      id: 'p4', level: 'medium', difficulty: 'Середній', title: 'Швидкість через частоту', unit: 'м/с', answer: 6, tolerance: .001,
      condition: `Частота коливань <b>${mathInline(String.raw`\nu = 4\ \text{Гц}`)}</b>, довжина хвилі <b>${mathInline(String.raw`\lambda = 1{,}5\ \text{м}`)}</b>. Знайдіть <b>швидкість хвилі</b>.`,
      diagram: waveDiagram({ chips: ['ν = 4 Гц', 'λ = 1,5 м', 'v = ?'], label: 'Хвиля з даними про частоту і довжину' }),
      explanation: `Швидкість хвилі дорівнює добутку довжини хвилі на частоту: <b>${mathInline(String.raw`v = \lambda\nu`)}</b>. Отже, <b>${mathInline(String.raw`v = 1{,}5 \cdot 4 = 6\ \text{м/с}`)}</b>.`
    },
    {
      id: 'p5', level: 'advanced', difficulty: 'Достатній', title: 'Період після двох дій', unit: 'с', answer: .5, tolerance: .001,
      condition: `Хвиля поширилася відстанню <b>${mathInline(String.raw`12\ \text{м}`)}</b> за <b>${mathInline(String.raw`3\ \text{с}`)}</b>. Довжина хвилі становить <b>${mathInline(String.raw`2\ \text{м}`)}</b>. Визначте <b>період коливань</b>.`,
      diagram: waveDiagram({ chips: ['s = 12 м', 't = 3 с', 'λ = 2 м', 'T = ?'], label: 'Схема поширення хвилі на відстань 12 метрів' }),
      explanation: `Спочатку знайдемо швидкість: <b>${mathInline(String.raw`v = \dfrac{s}{t} = \dfrac{12}{3} = 4\ \text{м/с}`)}</b>. Потім період: <b>${mathInline(String.raw`T = \dfrac{\lambda}{v} = \dfrac{2}{4} = 0{,}5\ \text{с}`)}</b>.`
    },
    {
      id: 'p6', level: 'advanced', difficulty: 'Високий', title: 'Кількість повних хвиль', unit: 'хвиль', answer: 6, tolerance: .001,
      condition: `Джерело коливається з періодом <b>${mathInline(String.raw`T = 0{,}25\ \text{с}`)}</b>, а хвиля поширюється зі швидкістю <b>${mathInline(String.raw`v = 8\ \text{м/с}`)}</b>. Скільки <b>повних довжин хвилі</b> укладеться у відрізку <b>${mathInline(String.raw`12\ \text{м}`)}</b>?`,
      diagram: waveDiagram({ chips: ['v = 8 м/с', 'T = 0,25 с', 's = 12 м', 'N = ?'], label: 'Схема хвиль на відрізку довжиною 12 метрів', waves: 3 }),
      explanation: `Спочатку знайдемо довжину хвилі: <b>${mathInline(String.raw`\lambda = vT = 8 \cdot 0{,}25 = 2\ \text{м}`)}</b>. Потім кількість повних хвиль: <b>${mathInline(String.raw`N = \dfrac{s}{\lambda} = \dfrac{12}{2} = 6`)}</b>. Відповідь: <b>${mathInline(String.raw`6\ \text{хвиль}`)}</b>.`
    }
  ];
  const solvedTasks = new Set();
  let currentLevel = 'beginner';

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem('waves-solved-tasks') || '[]');
      if (Array.isArray(saved)) saved.forEach(id => { if (tasks.some(task => task.id === id)) solvedTasks.add(id); });
    } catch (_) { /* Storage can be unavailable for local files. */ }
  }
  function saveProgress() {
    try { localStorage.setItem('waves-solved-tasks', JSON.stringify(Array.from(solvedTasks))); } catch (_) { /* Non-essential. */ }
  }

  function updateProblemProgress() {
    const count = solvedTasks.size;
    $('#scoreText').textContent = `${count} / ${tasks.length}`;
    $('#progressPercent').textContent = `${Math.round(count / tasks.length * 100)}%`;
    $('#problemProgressBar').style.width = `${count / tasks.length * 100}%`;
  }

  function taskCard(task, index) {
    const solved = solvedTasks.has(task.id);
    return `<article class="task-card" id="task-${task.id}" data-task-id="${task.id}">
      <div class="task-card-header"><div class="task-card-title"><span class="task-number">${index + 1}</span><h3>${task.title}</h3></div><span class="task-difficulty difficulty-${task.level}">${task.difficulty}${solved ? ' ✓' : ''}</span></div>
      <div class="task-card-body">
        <div class="task-visual">${task.diagram}</div>
        <div class="task-condition"><strong>Умова</strong><p>${task.condition}</p></div>
        <form class="answer-form" data-answer-form="${task.id}" novalidate>
          <label for="answer-${task.id}">Ваша відповідь</label>
          <div class="answer-row"><div class="answer-input-wrap"><input id="answer-${task.id}" name="answer" type="text" inputmode="decimal" autocomplete="off" placeholder="Введіть число" aria-describedby="feedback-${task.id}"><span class="answer-unit">${task.unit}</span></div><button class="button button-primary" type="submit">Перевірити</button></div>
          <div class="task-feedback" id="feedback-${task.id}" aria-live="polite"></div>
          <div class="task-explanation" id="explanation-${task.id}"><strong>Правильне розв’язання</strong><p>${task.explanation}</p></div>
        </form>
      </div>
      <div class="task-card-footer"><span>Рівень: ${task.difficulty}</span><span>${solved ? 'Задача розв’язана ✓' : 'Спробуйте самостійно'}</span></div>
    </article>`;
  }

  function renderTasks() {
    const levelTasks = tasks.filter(task => task.level === currentLevel);
    $('#tasksContainer').innerHTML = levelTasks.map((task, index) => taskCard(task, tasks.indexOf(task))).join('');
    typesetMath($('#tasksContainer'));
    $('#taskIndex').innerHTML = levelTasks.map(task => `<button class="task-index-button${solvedTasks.has(task.id) ? ' is-solved' : ''}" type="button" data-scroll-task="task-${task.id}"><span class="task-index-number"><span>${tasks.indexOf(task) + 1}</span></span><span>${task.title}</span></button>`).join('');
    $$('[data-answer-form]').forEach(form => form.addEventListener('submit', event => checkAnswer(event, form.dataset.answerForm)));
    $$('[data-scroll-task]').forEach(button => button.addEventListener('click', () => {
      const card = document.getElementById(button.dataset.scrollTask);
      if (card) card.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    }));
    updateProblemProgress();
  }

  function checkAnswer(event, taskId) {
    event.preventDefault();
    const task = tasks.find(item => item.id === taskId);
    const card = document.getElementById(`task-${taskId}`);
    const input = $(`#answer-${taskId}`);
    const feedback = $(`#feedback-${taskId}`);
    const explanation = $(`#explanation-${taskId}`);
    const raw = input.value.trim().replace(/\s/g, '').replace(',', '.');
    const value = Number(raw);
    feedback.className = 'task-feedback is-visible';
    explanation.classList.add('is-visible');
    if (!raw || !Number.isFinite(value)) {
      feedback.classList.add('is-empty');
      feedback.textContent = 'Введіть числову відповідь, наприклад: 0,5';
      explanation.classList.remove('is-visible');
      input.focus();
      return;
    }
    const correct = Math.abs(value - task.answer) <= task.tolerance;
    if (correct) {
      solvedTasks.add(task.id); saveProgress();
      feedback.classList.add('is-correct'); feedback.textContent = 'Правильно! Ви розв’язали задачу ✓';
      explanation.classList.remove('is-incorrect');
    } else {
      solvedTasks.delete(task.id); saveProgress();
      feedback.classList.add('is-incorrect'); feedback.textContent = 'Поки не точно. Перевірте формулу й одиниці вимірювання.';
      explanation.classList.add('is-incorrect');
    }
    card.querySelector('.task-difficulty').textContent = `${task.difficulty}${correct ? ' ✓' : ''}`;
    card.querySelector('.task-card-footer span:last-child').textContent = correct ? 'Задача розв’язана ✓' : 'Спробуйте самостійно';
    const indexButton = $(`[data-scroll-task="task-${taskId}"]`);
    if (indexButton) indexButton.classList.toggle('is-solved', correct);
    updateProblemProgress();
  }

  $$('.level-tab').forEach(tab => tab.addEventListener('click', () => {
    currentLevel = tab.dataset.level;
    $$('.level-tab').forEach(item => {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
    });
    renderTasks();
  }));
  $('#resetProgress').addEventListener('click', () => {
    solvedTasks.clear(); saveProgress(); renderTasks();
  });

  // ---------- Animation loop ----------
  let previousTime = performance.now();
  function animate(now) {
    const delta = Math.min((now - previousTime) / 1000, .05);
    previousTime = now;
    if (currentPage === 'theory' && theoryPlaying && canvasTheoryTypes.includes(lessons[currentLesson].type)) {
      theoryTime += delta;
      drawTheory();
    }
    if (currentPage === 'machine' && !machine.paused) {
      machine.t += delta * machine.speed;
      const velocity = machine.lambda / machine.T;
      if (machine.kind === 'pulse' && machine.t > 10 / velocity + machine.T + 1) machine.t = 0;
      drawMachine();
    }
    if (currentPage === 'interference' && !interference.paused) {
      interference.t += delta;
      if (interference.mode !== 'intensity') drawInterference();
    }
    if (currentPage === 'diffraction' && !diffraction.paused) {
      diffraction.t += delta;
      if (diffraction.mode !== 'intensity') drawDiffraction();
    }
    requestAnimationFrame(animate);
  }

  window.addEventListener('scroll', updateLessonBackToTop, { passive: true });

  // Redraw a paused model after a viewport change as well.
  window.addEventListener('resize', () => {
    if (currentPage === 'theory') drawTheory();
    if (currentPage === 'machine') drawMachine();
    if (currentPage === 'interference') drawInterference();
    if (currentPage === 'diffraction') { drawDiffraction(); drawDiffractionGraph(); }
    updateLessonBackToTop();
  });

  // ---------- Initialize ----------
  renderGlossary();
  loadProgress();
  renderLesson(currentLesson);
  renderTasks();
  updateMachineReadouts();
  syncInterferenceControls();
  syncDiffractionControls();
  const initialPage = location.hash.replace('#', '');
  if (pageNames.includes(initialPage)) {
    openPage(initialPage, false);
    $('#app').scrollIntoView({ behavior: 'auto', block: 'start' });
  }
  updateLessonBackToTop();
  requestAnimationFrame(updateLessonBackToTop);
  requestAnimationFrame(animate);
})();
