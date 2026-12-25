(() => {
  'use strict';

  const container = document.getElementById('testsContainer');
  if (!container) return;

  const typeLabels = {
    single: 'Один правильний варіант',
    multiple: 'Кілька правильних відповідей',
    matching: 'Встановлення відповідності'
  };
  const hints = {
    single: 'Оберіть один варіант',
    multiple: 'Оберіть усі правильні відповіді',
    matching: 'Заповніть усі рядки'
  };
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
  const mathInline = tex => String.raw`<span class="formula-inline">\( ${tex} \)</span>`;
  const mathBlock = tex => String.raw`<span class="formula-line">\[ ${tex} \]</span>`;
  function typesetMath(root) {
    if (!root || !window.MathJax || !window.MathJax.Hub) return;
    window.MathJax.Hub.Queue(['Typeset', window.MathJax.Hub, root]);
  }
  // <m> and <mb> are safe, explicit markers for inline and centered formulas.
  const plainText = value => String(value ?? '').replace(/<\/?m[b]?>/g, '');
  const formatText = value => String(value ?? '').split(/(<m>[\s\S]*?<\/m>|<mb>[\s\S]*?<\/mb>)/g).map(part => {
    if (part.startsWith('<mb>')) return mathBlock(part.slice(4, -5));
    if (part.startsWith('<m>')) return mathInline(part.slice(3, -4));
    return escapeHTML(part);
  }).join('');

  const topics = [
    {
      id: 'nature',
      title: 'Природа виникнення й поширення хвиль',
      tests: [
        {
          id: 'nature-single', type: 'single',
          question: 'Що переносить механічна хвиля під час поширення?',
          options: [
            { id: 'matter', text: 'Речовину на велику відстань' },
            { id: 'energy', text: 'Енергію та імпульс' },
            { id: 'particles', text: 'Лише частинки середовища' },
            { id: 'vacuum', text: 'Вакуум' }
          ],
          answer: ['energy'],
          explanation: 'Частинки середовища коливаються біля положень рівноваги, а хвиля переносить енергію та імпульс. Речовина в цілому разом із хвилею не переноситься (розділ 1.4 посібника).'
        },
        {
          id: 'nature-multiple', type: 'multiple',
          question: 'Які умови необхідні для виникнення механічної хвилі?',
          options: [
            { id: 'source', text: 'Джерело коливань' },
            { id: 'medium', text: 'Матеріальне середовище' },
            { id: 'interaction', text: 'Взаємодія та пружні властивості частинок середовища' },
            { id: 'vacuum', text: 'Вакуум' },
            { id: 'no-interaction', text: 'Відсутність взаємодії між частинками' }
          ],
          answer: ['source', 'medium', 'interaction'],
          explanation: 'Для механічної хвилі потрібні джерело коливань, матеріальне середовище, взаємодія частинок і їхні пружні властивості. У вакуумі механічна хвиля, зокрема звук, поширюватися не може (розділ 1.2 посібника).'
        },
        {
          id: 'nature-matching', type: 'matching',
          question: 'Встановіть відповідність між поняттям і його змістом.',
          left: [
            { id: 'wave', text: 'Механічна хвиля' },
            { id: 'elasticity', text: 'Пружність' },
            { id: 'inertia', text: 'Інертність' }
          ],
          right: [
            { id: 'propagation', text: 'Поширення коливань у пружному середовищі' },
            { id: 'restore', text: 'Відновлення форми після деформації' },
            { id: 'resistance', text: 'Протидія зміні швидкості руху' }
          ],
          match: { wave: 'propagation', elasticity: 'restore', inertia: 'resistance' },
          explanation: 'Пружність повертає тіло до положення рівноваги, інертність зумовлює продовження руху, а механічна хвиля поширює збурення в пружному середовищі (розділи 1.1–1.3 посібника).'
        }
      ]
    },
    {
      id: 'types',
      title: 'Типи механічних хвиль',
      tests: [
        {
          id: 'types-single', type: 'single',
          question: 'У якій хвилі утворюються згущення й розрідження середовища?',
          options: [
            { id: 'transverse', text: 'У поперечній хвилі' },
            { id: 'longitudinal', text: 'У поздовжній хвилі' },
            { id: 'surface', text: 'У поверхневій хвилі' },
            { id: 'electromagnetic', text: 'В електромагнітній хвилі' }
          ],
          answer: ['longitudinal'],
          explanation: 'У поздовжній хвилі напрямок коливань частинок збігається з напрямком поширення хвилі. При цьому утворюються згущення й розрідження; звук у повітрі є прикладом такої хвилі (розділ 2.2 посібника).'
        },
        {
          id: 'types-multiple', type: 'multiple',
          question: 'Які твердження про механічні хвилі правильні?',
          options: [
            { id: 'crests', text: 'У поперечній хвилі утворюються гребені й западини' },
            { id: 'compressions', text: 'У поздовжній хвилі утворюються згущення й розрідження' },
            { id: 'solids', text: 'Поперечні об’ємні хвилі можуть поширюватися у твердих тілах' },
            { id: 'liquids', text: 'Поперечні об’ємні хвилі за звичайних умов поширюються в об’ємі рідин' },
            { id: 'carried', text: 'Частинки середовища переносяться разом із хвилею' }
          ],
          answer: ['crests', 'compressions', 'solids'],
          explanation: 'Поперечні хвилі мають гребені й западини, поздовжні — згущення й розрідження. Поперечні об’ємні хвилі можливі лише в твердих тілах, оскільки рідини й гази не чинять пружного опору статичній зсувній деформації. Частинки лише коливаються біля рівноваги (розділи 2.1–2.4 посібника).'
        },
        {
          id: 'types-matching', type: 'matching',
          question: 'Встановіть відповідність між типом хвилі та характерною ознакою.',
          left: [
            { id: 'transverse', text: 'Поперечні хвилі' },
            { id: 'longitudinal', text: 'Поздовжні хвилі' },
            { id: 'surface', text: 'Поверхневі хвилі' }
          ],
          right: [
            { id: 'perpendicular', text: 'Коливання перпендикулярно до поширення' },
            { id: 'compressions', text: 'Згущення й розрідження вздовж поширення' },
            { id: 'orbits', text: 'Рух частинок по колах або еліпсах' }
          ],
          match: { transverse: 'perpendicular', longitudinal: 'compressions', surface: 'orbits' },
          explanation: 'Поперечні хвилі коливаються перпендикулярно до поширення, поздовжні утворюють згущення й розрідження, а частинки поверхневих хвиль можуть рухатися по колах або еліпсах (розділи 2.1, 2.2 і 2.5 посібника).'
        }
      ]
    },
    {
      id: 'characteristics',
      title: 'Основні характеристики хвиль',
      tests: [
        {
          id: 'characteristics-single', type: 'single',
          question: String.raw`Яка формула зв’язує швидкість хвилі <m>v</m>, її довжину <m>\lambda</m> і частоту <m>\nu</m>?`,
          options: [
            { id: 'correct', text: String.raw`<m>v = \lambda\nu</m>` },
            { id: 'wrong-1', text: String.raw`<m>v = \dfrac{\lambda}{\nu}</m>` },
            { id: 'wrong-2', text: String.raw`<m>\nu = v\lambda</m>` },
            { id: 'wrong-3', text: String.raw`<m>\lambda = \dfrac{\nu}{v}</m>` }
          ],
          answer: ['correct'],
          explanation: String.raw`За один період <m>T</m> хвиля проходить одну довжину <m>\lambda</m>, тому <mb>v = \dfrac{\lambda}{T}</mb>. Оскільки <m>\nu = \dfrac{1}{T}</m>, отримуємо <m>v = \lambda\nu</m> (розділ 3.3 посібника).`
        },
        {
          id: 'characteristics-multiple', type: 'multiple',
          question: String.raw`Які величини можна визначити за графіком залежності зміщення однієї частинки від часу <m>y(t)</m>?`,
          options: [
            { id: 'amplitude', text: 'Амплітуду' },
            { id: 'period', text: 'Період' },
            { id: 'frequency', text: 'Частоту' },
            { id: 'wavelength', text: 'Довжину хвилі' },
            { id: 'speed', text: 'Швидкість хвилі без додаткових даних' }
          ],
          answer: ['amplitude', 'period', 'frequency'],
          explanation: String.raw`За графіком <m>y(t)</m> визначають амплітуду, період <m>T</m> і частоту <m>\nu = \dfrac{1}{T}</m>. Довжину хвилі визначають за графіком <m>y(x)</m>, а для швидкості потрібні додаткові дані (розділ 3.6 посібника).`
        },
        {
          id: 'characteristics-matching', type: 'matching',
          question: 'Встановіть відповідність між величиною та її змістом.',
          left: [
            { id: 'amplitude', text: 'Амплітуда A' },
            { id: 'period', text: 'Період T' },
            { id: 'frequency', text: 'Частота ν' },
            { id: 'wavelength', text: 'Довжина хвилі λ' }
          ],
          right: [
            { id: 'displacement', text: 'Найбільше відхилення від положення рівноваги' },
            { id: 'time', text: 'Час одного повного коливання' },
            { id: 'count', text: 'Кількість повних коливань за одиницю часу' },
            { id: 'distance', text: 'Відстань між найближчими точками однакової фази' }
          ],
          match: { amplitude: 'displacement', period: 'time', frequency: 'count', wavelength: 'distance' },
          explanation: 'Амплітуда характеризує розмах коливань, період — тривалість одного коливання, частота — кількість коливань за час, а довжина хвилі — відстань між однофазними точками (розділи 3.1–3.2 посібника).'
        }
      ]
    },
    {
      id: 'phenomena',
      title: 'Хвильові явища',
      tests: [
        {
          id: 'phenomena-single', type: 'single',
          question: 'Яке співвідношення виражає закон відбивання хвиль?',
          options: [
            { id: 'correct', text: String.raw`<m>\angle\alpha = \angle\beta</m>` },
            { id: 'wrong-1', text: String.raw`<m>\angle\alpha + \angle\beta = 90^\circ</m>` },
            { id: 'wrong-2', text: String.raw`<m>\angle\alpha = 2\angle\beta</m>` },
            { id: 'wrong-3', text: String.raw`<m>\angle\alpha = \angle\gamma</m>` }
          ],
          answer: ['correct'],
          explanation: String.raw`Кут відбивання <m>\beta</m> дорівнює куту падіння <m>\alpha</m>: <mb>\angle\alpha = \angle\beta</mb>. Обидва кути вимірюють від нормалі до межі, а падаючий промінь, відбитий промінь і нормаль лежать в одній площині (розділ 4.3 посібника).`
        },
        {
          id: 'phenomena-multiple', type: 'multiple',
          question: 'Які твердження про хвильові явища правильні?',
          options: [
            { id: 'frequency', text: 'Під час переходу в інше середовище частота залишається незмінною' },
            { id: 'diffraction', text: 'Дифракція особливо помітна, коли розмір отвору порівнянний з довжиною хвилі' },
            { id: 'coherent', text: 'Для стійкої інтерференції джерела мають бути когерентними' },
            { id: 'wrong-frequency', text: 'Під час переходу в інше середовище частота обов’язково змінюється' },
            { id: 'wrong-maximum', text: String.raw`Інтерференційний максимум виникає за різниці ходу <m>\Delta d = \left(m + \dfrac{1}{2}\right)\lambda</m>` }
          ],
          answer: ['frequency', 'diffraction', 'coherent'],
          explanation: String.raw`Частота задається джерелом і не змінюється на межі середовищ. Дифракція помітна за порівнянних розмірів отвору й довжини хвилі; когерентні джерела мають однакову частоту та сталу різницю фаз. Максимум відповідає <m>\Delta d = m\lambda</m>, а мінімум — <m>\Delta d = \left(m + \dfrac{1}{2}\right)\lambda</m> (розділи 3.5, 4.5 і 4.6 посібника).`
        },
        {
          id: 'phenomena-matching', type: 'matching',
          question: 'Встановіть відповідність між явищем і його описом.',
          left: [
            { id: 'reflection', text: 'Відбивання' },
            { id: 'refraction', text: 'Заломлення' },
            { id: 'diffraction', text: 'Дифракція' },
            { id: 'interference', text: 'Інтерференція' }
          ],
          right: [
            { id: 'return', text: 'Повернення хвилі від межі або перешкоди' },
            { id: 'direction', text: 'Зміна напрямку поширення на межі середовищ' },
            { id: 'obstacle', text: 'Огинання перешкод і проходження крізь отвори' },
            { id: 'superposition', text: 'Підсилення або послаблення при накладанні хвиль' }
          ],
          match: { reflection: 'return', refraction: 'direction', diffraction: 'obstacle', interference: 'superposition' },
          explanation: 'Відбивання повертає хвилю від межі, заломлення змінює напрямок на межі середовищ, дифракція огинає перешкоди, а інтерференція є наслідком накладання хвиль (розділи 4.3–4.6 посібника).'
        }
      ]
    },
    {
      id: 'application',
      title: 'Хвилі в природі й техніці',
      tests: [
        {
          id: 'application-single', type: 'single',
          question: 'Чому S-хвилі не проходять крізь рідке зовнішнє ядро Землі?',
          options: [
            { id: 'correct', text: 'Рідини не чинять пружного опору зсувним деформаціям' },
            { id: 'wrong-1', text: 'S-хвилі є електромагнітними' },
            { id: 'wrong-2', text: 'У рідині частота S-хвиль дорівнює нулю' },
            { id: 'wrong-3', text: 'S-хвилі не переносять енергію' }
          ],
          answer: ['correct'],
          explanation: 'S-хвилі є поперечними об’ємними хвилями. Їх поширення потребує пружного опору зсуву, якого рідини не мають. Тому S-хвилі не проходять крізь рідке зовнішнє ядро, а поздовжні P-хвилі можуть поширюватися і в рідинах (розділ 5.1 посібника).'
        },
        {
          id: 'application-multiple', type: 'multiple',
          question: 'Які методи використовують відбите звукове або ультразвукове випромінювання?',
          options: [
            { id: 'echo', text: 'Ехолот для визначення глибини водойми' },
            { id: 'defect', text: 'Ультразвукова дефектоскопія для виявлення дефектів' },
            { id: 'distance', text: 'Ультразвукове визначення відстані до об’єкта' },
            { id: 'period', text: 'Вимірювання частоти коливань за періодом' },
            { id: 'vacuum', text: 'Поширення звуку у вакуумі' }
          ],
          answer: ['echo', 'defect', 'distance'],
          explanation: String.raw`Ехолот, дефектоскопія та ультразвукові далекоміри використовують відбитий сигнал. Відстань або глибина обчислюють за формулою <mb>s = \dfrac{vt}{2}</mb>, бо сигнал проходить шлях туди й назад. У вакуумі звук не поширюється (розділи 5.2–5.4 посібника).`
        },
        {
          id: 'application-matching', type: 'matching',
          question: 'Встановіть відповідність між приладом або методом та його призначенням.',
          left: [
            { id: 'ultrasound', text: 'УЗД' },
            { id: 'echo', text: 'Ехолот' },
            { id: 'defectoscopy', text: 'Дефектоскопія' },
            { id: 'seismograph', text: 'Сейсмограф' }
          ],
          right: [
            { id: 'organs', text: 'Дослідження внутрішніх органів і тканин' },
            { id: 'depth', text: 'Визначення глибини водойми' },
            { id: 'defects', text: 'Виявлення тріщин і інших дефектів матеріалів' },
            { id: 'earth', text: 'Реєстрація сейсмічних хвиль' }
          ],
          match: { ultrasound: 'organs', echo: 'depth', defectoscopy: 'defects', seismograph: 'earth' },
          explanation: 'УЗД досліджує органи й тканини, ехолот визначає глибину водойм, дефектоскопія виявляє приховані дефекти, а сейсмограф реєструє сейсмічні хвилі (розділи 5.1–5.4 посібника).'
        }
      ]
    }
  ];

  const allTests = topics.flatMap(topic => topic.tests);
  const completed = new Set();
  const storageKey = 'waves-control-tests';

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved)) saved.forEach(id => {
        if (allTests.some(test => test.id === id)) completed.add(id);
      });
    } catch (_) { /* Storage can be unavailable for local files. */ }
  }

  function saveProgress() {
    try { localStorage.setItem(storageKey, JSON.stringify(Array.from(completed))); } catch (_) { /* Non-essential. */ }
  }

  function correctAnswerText(test) {
    if (test.type === 'matching') {
      return test.left.map(item => {
        const right = test.right.find(option => option.id === test.match[item.id]);
        return `${item.text} → ${right ? right.text : ''}`;
      }).join('; ');
    }
    return test.options.filter(option => test.answer.includes(option.id)).map(option => option.text).join('; ');
  }

  function optionsMarkup(test) {
    const inputType = test.type === 'single' ? 'radio' : 'checkbox';
    return `<fieldset class="test-options" aria-labelledby="question-${test.id}">
      <legend class="sr-only">Варіанти відповіді</legend>
      ${test.options.map(option => `<label class="test-option" data-option="${option.id}">
        <input type="${inputType}" name="${test.id}" value="${option.id}">
        <span>${formatText(option.text)}</span>
      </label>`).join('')}
    </fieldset>`;
  }

  function matchingMarkup(test) {
    return `<div class="matching-list">${test.left.map(item => `<label class="matching-row">
      <span>${formatText(item.text)}</span>
      <select data-match-left="${item.id}" aria-label="Відповідь для: ${escapeHTML(plainText(item.text))}">
        <option value="">Оберіть відповідність</option>
        ${test.right.map(option => `<option value="${option.id}">${escapeHTML(plainText(option.text))}</option>`).join('')}
      </select>
    </label>`).join('')}</div>`;
  }

  function testCard(test) {
    const isCompleted = completed.has(test.id);
    return `<article class="test-card${isCompleted ? ' is-completed' : ''}" data-test-id="${test.id}" data-test-type="${test.type}">
      <div class="test-card-header"><span class="test-type">${typeLabels[test.type]}</span><span class="test-status" data-test-status>${isCompleted ? 'Пройдено ✓' : 'Не пройдено'}</span></div>
      <form data-test-form="${test.id}" novalidate>
        <p class="test-question" id="question-${test.id}">${formatText(test.question)}</p>
        ${test.type === 'matching' ? matchingMarkup(test) : optionsMarkup(test)}
        <div class="test-actions"><button class="button button-primary button-small" type="submit">Перевірити</button><span class="test-hint">${hints[test.type]}</span></div>
        <div class="test-feedback" id="feedback-${test.id}" aria-live="polite"></div>
        <div class="test-explanation" id="explanation-${test.id}"><strong>Пояснення</strong><p>${formatText(test.explanation)}</p><p class="test-correct-answer"><b>Правильна відповідь:</b> ${formatText(correctAnswerText(test))}</p></div>
      </form>
    </article>`;
  }

  function renderTests() {
    container.innerHTML = topics.map((topic, topicIndex) => `<section class="test-topic" data-topic="${topic.id}" aria-labelledby="topic-${topic.id}">
      <div class="test-topic-header"><span class="test-topic-number">${String(topicIndex + 1).padStart(2, '0')}</span><div><h4 id="topic-${topic.id}">${escapeHTML(topic.title)}</h4></div><span class="test-topic-progress" data-topic-progress="${topic.id}">0 / 3</span></div>
      <div class="test-list">${topic.tests.map(testCard).join('')}</div>
    </section>`).join('');
    updateProgress();
    typesetMath(container);
  }

  function updateProgress() {
    const progressText = document.getElementById('testsProgressText');
    const progressBar = document.getElementById('testsProgressBar');
    if (progressText) progressText.textContent = `${completed.size} / ${allTests.length}`;
    if (progressBar) progressBar.style.width = `${completed.size / allTests.length * 100}%`;
    topics.forEach(topic => {
      const count = topic.tests.filter(test => completed.has(test.id)).length;
      const element = document.querySelector(`[data-topic-progress="${topic.id}"]`);
      if (element) element.textContent = `${count} / ${topic.tests.length}`;
    });
  }

  function markAnswers(form, test) {
    if (test.type === 'matching') {
      form.querySelectorAll('[data-match-left]').forEach(select => {
        const correct = select.value === test.match[select.dataset.matchLeft];
        select.classList.toggle('is-correct', correct);
        select.classList.toggle('is-wrong', !correct);
      });
      return;
    }
    form.querySelectorAll('.test-option').forEach(label => {
      const input = label.querySelector('input');
      const correctOption = test.answer.includes(input.value);
      label.classList.toggle('is-correct', correctOption);
      label.classList.toggle('is-wrong', input.checked && !correctOption);
    });
  }

  function checkTest(form) {
    const test = allTests.find(item => item.id === form.dataset.testForm);
    if (!test) return;
    const card = form.closest('.test-card');
    const feedback = form.querySelector('.test-feedback');
    const explanation = form.querySelector('.test-explanation');
    let answers;
    let complete = true;

    if (test.type === 'matching') {
      answers = Array.from(form.querySelectorAll('[data-match-left]')).map(select => select.value);
      complete = answers.every(Boolean);
    } else {
      answers = Array.from(form.querySelectorAll('input:checked')).map(input => input.value);
      complete = answers.length > 0;
      if (test.type === 'single' && answers.length !== 1) complete = false;
    }

    if (!complete) {
      feedback.className = 'test-feedback is-visible is-empty';
      feedback.textContent = test.type === 'matching' ? 'Заповніть усі відповідності перед перевіркою.' : 'Оберіть відповідь перед перевіркою.';
      explanation.classList.remove('is-visible');
      return;
    }

    const correct = test.type === 'matching'
      ? Array.from(form.querySelectorAll('[data-match-left]')).every(select => select.value === test.match[select.dataset.matchLeft])
      : answers.length === test.answer.length && test.answer.every(id => answers.includes(id));

    if (correct) completed.add(test.id);
    else completed.delete(test.id);
    saveProgress();
    updateProgress();

    card.classList.toggle('is-completed', correct);
    card.querySelector('[data-test-status]').textContent = correct ? 'Пройдено ✓' : 'Не пройдено';
    feedback.className = `test-feedback is-visible ${correct ? 'is-correct' : 'is-incorrect'}`;
    feedback.textContent = correct ? 'Правильно! Тест пройдено ✓' : 'Поки не точно. Перегляньте пояснення й спробуйте ще раз.';
    explanation.classList.add('is-visible');
    typesetMath(explanation);
    markAnswers(form, test);
  }

  container.addEventListener('submit', event => {
    const form = event.target.closest('[data-test-form]');
    if (!form) return;
    event.preventDefault();
    checkTest(form);
  });

  const resetButton = document.getElementById('resetTests');
  if (resetButton) resetButton.addEventListener('click', () => {
    completed.clear();
    saveProgress();
    renderTests();
  });

  loadProgress();
  renderTests();
})();
