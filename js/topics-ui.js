/* ---------- Topic pages, presenter slides and concept review cards ---------- */
function topicCount(t) { return topicQuestions(t).length; }

function topicTile(t, i = 0) {
  return h('button', { class: 'topic-tile', type: 'button', 'data-desk': t.desk, style: `--i:${i}`, onclick: () => { Sound.fx('key'); topicScreen(t.id); } },
    h('span', { class: 'topic-name' }, t.name), h('span', { class: 'topic-short' }, t.short),
    h('span', { class: 'topic-n mono' }, `${topicCount(t)} questions`, icon('right')));
}
function topicsSection(deskId) {
  const ts = TOPICS.filter(t => t.desk === deskId);
  return h('section', { class: 'card span-2 topics-card' },
    h('div', { class: 'card-head' }, h('h3', {}, 'Topics in this part'), h('p', { class: 'muted' }, 'Study one grammar point at a time, then practise only that point')),
    h('div', { class: 'topic-grid' }, ts.map(topicTile)));
}

function exampleList(t) {
  return h('div', { class: 'ex-list' }, t.examples.map(([s, why], i) =>
    h('div', { class: 'ex', style: `--i:${i}` }, h('p', { class: 'ex-s' }, markTarget(s)), h('p', { class: 'ex-why' }, why))));
}
function trapList(t) {
  return h('ul', { class: 'traps' }, t.traps.map(([wrong, right, why]) =>
    h('li', {}, h('span', { class: 'myth' }, icon('x'), wrong), h('span', { class: 'fact' }, icon('check'), right), why ? h('span', { class: 'trap-why' }, why) : '')));
}
function formTable(t) {
  return h('table', { class: 'key-table formula' }, h('tbody', {}, t.form.map(([a, b]) => h('tr', {}, h('td', { class: 'rule-name' }, a), h('td', { class: 'hl' }, b)))));
}

function startTopicPractice(t) {
  const qs = shuffle(topicQuestions(t)).slice(0, 10);
  if (!qs.length) return toast('No questions for this topic yet');
  qs.__shuffled = true;
  endSession();
  playLocal({ mode: 'solo', names: [playerName() || 'Player'], queue: qs });
}

function topicScreen(id) {
  const t = topicById(id) || TOPICS[0];
  history.replaceState(null, '', '#topic-' + t.id);
  const d = deskOf(t.desk);
  const sib = TOPICS.filter(x => x.desk === t.desk), k = sib.indexOf(t);
  const n = topicCount(t);
  const nav = h('div', { class: 'topic-nav' },
    k > 0 ? btn(sib[k - 1].name, () => topicScreen(sib[k - 1].id), 'chip-btn', 'left') : h('span'),
    k < sib.length - 1 ? btn(sib[k + 1].name, () => topicScreen(sib[k + 1].id), 'chip-btn', null, 'right') : h('span'));
  show([h('div', { class: 'page topic-page', 'data-desk': t.desk },
    h('div', { class: 'page-head' },
      h('p', { class: 'eyebrow' }, `Part ${d.n} · ${d.name} · topic ${k + 1} of ${sib.length}`),
      h('h1', {}, t.name), h('p', { class: 'play-sub' }, t.short)),
    h('div', { class: 'row' },
      btn(`Practise this topic · ${n}`, () => { Sound.fx('key'); startTopicPractice(t); }, 'btn btn-lg', 'play'),
      btn('Present to the class', () => { Sound.fx('key'); presentTopic(t.id); }, 'btn btn-lg ghost', 'users')),
    h('div', { class: 'learn-grid' },
      h('section', { class: 'card span-2 topic-rule' }, h('h3', {}, 'The rule'), h('p', { class: 'rule-text' }, t.rule), t.form ? formTable(t) : ''),
      h('section', { class: 'card' }, h('h3', {}, 'How to spot it'), h('ol', { class: 'steps' }, t.spot.map(s => h('li', {}, s)))),
      h('section', { class: 'card' }, h('h3', {}, 'Watch out'), trapList(t)),
      h('section', { class: 'card span-2' }, h('h3', {}, 'Examples'), exampleList(t))),
    nav,
    h('div', { class: 'foot-links' }, btn(`All ${d.name} topics`, () => learnScreen(t.desk), 'chip-btn', 'book')))]);
}

/* Presenter: big slides for a projector. Arrow keys or the buttons move between them. */
function presentTopic(id) {
  const t = topicById(id) || TOPICS[0];
  history.replaceState(null, '', '#present-' + t.id);
  const d = deskOf(t.desk);
  const sample = shuffle(topicQuestions(t)).slice(0, 2);
  const slides = [
    () => [h('p', { class: 'eyebrow' }, `Part ${d.n} · ${d.name}`), h('h1', { class: 'slide-title' }, t.name), h('p', { class: 'slide-lead' }, t.short)],
    () => [h('p', { class: 'eyebrow' }, 'The rule'), h('p', { class: 'slide-lead' }, t.rule), t.form ? formTable(t) : ''],
    () => [h('p', { class: 'eyebrow' }, 'How to spot it'), h('ol', { class: 'slide-list' }, t.spot.map(s => h('li', {}, s)))],
    () => [h('p', { class: 'eyebrow' }, 'Examples'), h('div', { class: 'slide-ex' }, t.examples.map(([s, why]) => h('div', {}, h('p', { class: 'ex-s' }, markTarget(s)), h('p', { class: 'ex-why' }, why))))],
    () => [h('p', { class: 'eyebrow' }, 'Common mistake'), trapList(t)],
    ...sample.map((q, i) => () => {
      const ctrl = renderQuestion(q, { onSubmit: a => { ctrl.reveal(a, Engine.grade(q, a)); why.hidden = false; } });
      const why = h('div', { class: 'slide-why', hidden: true }, h('p', { html: q.why || '' }));
      const reveal = btn('Show the answer', () => { ctrl.reveal(null); why.hidden = false; reveal.hidden = true; }, 'btn ghost', 'bulb');
      return [h('p', { class: 'eyebrow' }, `Class check ${i + 1} of ${sample.length}`), ctrl.el, h('div', { class: 'row' }, reveal), why];
    })
  ];
  let k = 0;
  const stage = h('div', { class: 'slide' });
  const count = h('span', { class: 'mono' });
  const prev = btn('Back', () => go(k - 1), 'btn ghost', 'left');
  const next = btn('Next', () => (k === slides.length - 1 ? topicScreen(t.id) : go(k + 1)), 'btn', null, 'right');
  const bar = h('div', { class: 'slide-dots' }, slides.map((_, i) => h('i', { 'data-i': i })));
  function go(n) {
    k = Math.max(0, Math.min(slides.length - 1, n));
    stage.replaceChildren(...slides[k]().filter(Boolean));
    stage.classList.remove('is-in'); void stage.offsetWidth; stage.classList.add('is-in');
    count.textContent = `${k + 1} / ${slides.length}`;
    prev.disabled = k === 0;
    next.firstChild.textContent = k === slides.length - 1 ? 'Finish' : 'Next';
    bar.querySelectorAll('i').forEach((x, i) => x.classList.toggle('is-on', i <= k));
  }
  const onKey = e => {
    if (e.target.closest('input,textarea')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); if (k < slides.length - 1) go(k + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(k - 1); }
  };
  show([h('div', { class: 'present', 'data-desk': t.desk }, bar, stage,
    h('div', { class: 'slide-foot' }, prev, h('span', { class: 'mono' }, 'Arrow keys work too · ', count), next))], { leave: 'Close' });
  document.addEventListener('keydown', onKey);
  cleanup.push(() => document.removeEventListener('keydown', onKey));
  go(0);
}

/* ---------- Concept review cards for loading and waiting screens ---------- */
function conceptCard(item) {
  if (item.kind === 'tip') return h('div', { class: 'concept is-tip' },
    h('p', { class: 'eyebrow' }, 'Study tip'), h('h3', {}, item.title), h('p', { class: 'concept-rule' }, item.text));
  const t = item.t, d = deskOf(t.desk);
  const [ex, exWhy] = t.examples[0];
  const trap = t.traps[0];
  return h('div', { class: 'concept', 'data-desk': t.desk },
    h('p', { class: 'eyebrow' }, `Quick review · Part ${d.n}`),
    h('h3', {}, t.name),
    h('p', { class: 'concept-rule' }, t.rule.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.')),
    h('p', { class: 'concept-ex' }, markTarget(ex), h('span', { class: 'muted' }, ` · ${exWhy}`)),
    trap ? h('p', { class: 'concept-trap' }, h('s', {}, trap[0]), icon('right'), h('b', {}, trap[1])) : '');
}
/* A card that changes every few seconds; the student can also step through by hand */
function conceptRotator(desk, { every = 9000, start } = {}) {
  const deck = shuffle(conceptDeck(desk));
  let k = start != null ? start % deck.length : 0, timer = null;
  const host = h('div', { class: 'concept-host', 'aria-live': 'polite' });
  const fill = h('i');
  const meter = h('div', { class: 'concept-meter' }, fill);
  const ctrl = h('div', { class: 'concept-ctrl' },
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Previous card', onclick: () => step(-1) }, icon('left')),
    meter,
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Next card', onclick: () => step(1) }, icon('right')));
  function paint() {
    host.replaceChildren(conceptCard(deck[k]));
    fill.style.animation = 'none'; void fill.offsetWidth; fill.style.animation = `concept-fill ${every}ms linear forwards`;
  }
  function step(n) { k = (k + n + deck.length) % deck.length; paint(); restart(); }
  function restart() { clearInterval(timer); timer = setInterval(() => { if (!host.isConnected) return stop(); k = (k + 1) % deck.length; paint(); }, every); }
  const stop = () => clearInterval(timer);
  paint(); restart();
  return { el: h('div', { class: 'concept-box' }, host, ctrl), stop };
}

/* "Review this topic" from the feedback after an answer */
function topicReviewButton(q) {
  const t = topicsFor(q).find(x => !(x.id === 'pv-neg' && q.pol !== 'negative')) || null;
  if (!t) return null;
  return btn(`Review: ${t.name}`, () => {
    Sound.fx('key');
    dialog(t.name, h('div', { class: 'topic-dialog' },
      h('p', { class: 'rule-text' }, t.rule), t.form ? formTable(t) : '',
      h('h4', {}, 'How to spot it'), h('ul', { class: 'steps' }, t.spot.map(s => h('li', {}, s))),
      h('h4', {}, 'Example'), h('p', { class: 'ex-s' }, markTarget(t.examples[0][0]))), [{ label: 'Got it' }], { wide: true });
  }, 'chip-btn', 'book');
}

/* Warm-up: one unscored question at a time, for waiting rooms */
function warmupBox() {
  const box = h('div', { class: 'warmup' });
  const pool = ALL_QUESTIONS.filter(q => q.kind || q.desk === 'tense' || q.desk === 'pos');
  function next() {
    const q = pool[Math.floor(Math.random() * pool.length)];
    const why = h('p', { class: 'why', hidden: true, html: q.why || '' });
    const more = btn('Another question', next, 'chip-btn', 'again');
    more.hidden = true;
    const ctrl = renderQuestion(q, { onSubmit: a => { const r = Engine.grade(q, a); ctrl.reveal(a, r); Sound.fx(r.part === 1 ? 'ok' : 'bad'); why.hidden = false; more.hidden = false; } });
    box.replaceChildren(h('article', { class: 'galley small', 'data-desk': q.desk }, ctrl.el, why), h('div', { class: 'row' }, more));
  }
  next();
  return box;
}
const JOIN_STEPS = ['Open the game link on a phone or laptop', 'Tap Play, then Online', 'Type the room code and your name', 'Wait here. The game starts on every screen at once'];
function joinSteps() { return h('ol', { class: 'join-steps' }, JOIN_STEPS.map(s => h('li', {}, s))); }
