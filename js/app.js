/* ---------- Home: the play hub ---------- */
const STICKERS = [
  { desk: 'pos', word: 'review', tab: 'noun', before: 'Her ', after: ' was harsh' },
  { desk: 'tense', word: 'had already started', tab: 'past perfect', before: 'The film ', after: '' },
  { desk: 'voice', word: 'was written', tab: 'passive', before: 'The song ', after: ' in 1965' },
  { desk: 'proof', word: 'for', tab: 'fixed', before: 'We have lived here ', after: ' years', strike: 'since' }
];
function sticker(s, cls = '') {
  return h('span', { class: `stk stk-${s.desk} ${cls}` }, h('span', { class: 'stk-tab' }, s.tab), s.strike ? h('s', {}, s.strike) : null, h('span', { class: 'stk-word' }, s.word));
}
const inkySvg = (expr = 'happy', cls = '') => `<svg viewBox="0 0 60 74" aria-hidden="true" class="${cls}">${inky(expr, 0, 0, 1)}</svg>`;

/* Quick play remembers the last solo set-up */
const SoloPrefs = {
  get() { return Object.assign({ set: 'official', part: 'all', shuffle: true }, Store.get('soloPrefs', {})); },
  set(p) { Store.set('soloPrefs', Object.assign(this.get(), p)); }
};
function buildQueue({ set, part, shuffle: shuf }) {
  const pool = (SETS.find(x => x.id === set) || SETS[0]).pool();
  const desks = part === 'all' ? DESKS.map(d => d.id) : [part];
  const q = desks.flatMap(d => { const qs = pool.filter(x => x.desk === d); return shuf || set === 'mixed' ? shuffle(qs) : qs; });
  q.__shuffled = !!shuf;
  return q;
}
function estimateMin(queue) {
  const s = queue.reduce((t, q) => t + deskTime(deskOf(q.desk)) * 0.55 + 6, 0);
  return Math.max(1, Math.round(s / 60));
}
function quickPlay() {
  const p = SoloPrefs.get();
  endSession();
  playLocal({ mode: 'solo', names: [playerName() || 'Player'], queue: buildQueue(p) });
}

const MODE_TILES = [
  { id: 'rush', name: 'Rush', line: `${MICRO_IDS.length} microgames that keep speeding up`, tag: '1 player', ic: 'zap', run: () => pressesIntro(),
    art: () => h('div', { class: 'tile-art' }, h('div', { class: 'art-pots', html: inkPot(true) + inkPot(true) + inkPot(false) }), h('span', { class: 'art-cmd' }, 'Swat it')) },
  { id: 'solo', name: 'Solo', line: 'Choose the questions, parts and difficulty', tag: '1 player', ic: 'user', run: () => setupSolo(),
    art: () => h('div', { class: 'tile-art' }, h('p', { class: 'art-line' }, 'Her ', sticker(STICKERS[0], 'sm'), ' was harsh')) },
  { id: 'teams', name: 'Teams', line: 'Take turns on one screen and steal misses', tag: '2 to 4 teams', ic: 'users', run: () => setupTeams(),
    art: () => h('div', { class: 'tile-art' }, [['a', 'Blue', '1,240'], ['b', 'Pink', '1,105']].map(([t, n, v]) => h('span', { class: 'art-team team-' + t }, h('small', {}, n), h('b', {}, v)))) },
  { id: 'online', name: 'Online', line: 'Classic, Teams, Race or Survival with a room code', tag: 'Whole class', ic: 'radio', run: () => setupLive(),
    art: () => h('div', { class: 'tile-art' }, h('span', { class: 'art-code' }, 'KDRP')) }
];

function weekDots(d) {
  return h('div', { class: 'week', 'aria-label': 'Daily challenges this week' }, Array.from({ length: 7 }, (_, k) => {
    const dt = new Date(); dt.setDate(dt.getDate() - (6 - k));
    const kk = todayKey(dt), on = !!d.daily.scores[kk];
    return h('span', { class: 'day' + (on ? ' on' : '') + (k === 6 ? ' today' : ''), title: kk },
      h('i', {}, on ? icon('check') : null), h('small', {}, dt.toLocaleDateString('en-GB', { weekday: 'narrow' })));
  }));
}

function nameForm(onSave) {
  const input = h('input', { class: 'input', id: 'welcome-name', maxlength: '24', placeholder: 'Your name', autocomplete: 'off', 'aria-label': 'Your name' });
  const save = () => { const n = input.value.trim().slice(0, 24); if (!n) { input.focus(); shake(input); return; } Store.set('name', n); Sound.fx('ok'); onSave(n); };
  input.addEventListener('keydown', e => { if (e.key === 'Enter') save(); });
  return h('div', { class: 'name-form' }, input, btn('Save', save, 'btn btn-light'));
}

/* For teachers: everything needed to run a lesson from one place */
function classHub() {
  const card = (ic, title, text, run) => h('button', { class: 'hub-card', type: 'button', onclick: () => { Sound.fx('key'); run(); } }, icon(ic), h('b', {}, title), h('span', {}, text));
  return h('section', { class: 'class-hub' },
    h('div', { class: 'sec-head' }, h('h2', {}, 'In the classroom'), h('span', { class: 'mono' }, 'For teachers and a projector')),
    h('div', { class: 'hub-grid' },
      card('users', 'Present a topic', 'Big slides with the rule, examples, a common mistake and two class checks', presentPicker),
      card('radio', 'Host a live quiz', 'Students join on their phones with a room code. Results appear after each question', () => setupLive()),
      card('layers', 'Teams on one screen', 'Two to four teams take turns and can steal a missed question', () => setupTeams()),
      card('key', 'Answer key', 'All 40 official answers with explanations, ready to print', keyScreen)));
}
function presentPicker() {
  const d = dialog('Present a topic', h('div', { class: 'present-pick' }, DESKS.map(dk => h('div', {},
    h('h4', {}, `Part ${dk.n} · ${dk.name}`),
    h('div', { class: 'row wrap' }, TOPICS.filter(t => t.desk === dk.id).map(t => btn(t.name, () => { d.close(); presentTopic(t.id); }, 'chip-btn')))))), [], { wide: true });
}
function homeNodes() {
  const d = Career.data, rk = rankFor(d.xp), key = todayKey();
  const name = playerName();
  const prefs = SoloPrefs.get();
  const preview = buildQueue({ ...prefs, shuffle: false });
  const setName = (SETS.find(x => x.id === prefs.set) || SETS[0]).title;
  const partName = prefs.part === 'all' ? 'all four parts' : deskOf(prefs.part).name;

  const playBtn = btn('Play now', () => { Sound.fx('key'); quickPlay(); }, 'btn btn-xl btn-sun', 'play');
  playBtn.id = 'play-now';
  const hero = h('section', { class: 'play-card' },
    h('div', { class: 'play-copy' },
      h('p', { class: 'eyebrow' }, name ? `Hi, ${name} · C1 Advanced prep` : 'Cambridge C1 Advanced prep'),
      h('h1', {}, name ? 'Ready for a round?' : 'Get ready for C1 Advanced'),
      name ? h('p', { class: 'play-sub' }, `${setName} · ${partName} · ${preview.length} questions · about ${estimateMin(preview)} min`)
        : h('div', {}, h('p', { class: 'play-sub' }, 'Grammar games, Use of English practice and an arcade mode. What should we call you?'), nameForm(() => goHome())),
      h('div', { class: 'row' }, playBtn, btn('Change set-up', () => { Sound.fx('key'); setupSolo(); }, 'btn btn-glass', 'gear')),
      h('div', { class: 'play-rank' },
        h('span', { class: 'rank-badge' }, icon('award'), rk.name),
        h('div', { class: 'meter' }, h('i', { style: `width:${(rk.frac * 100).toFixed(1)}%` })),
        h('span', { class: 'mono' }, rk.next ? `${fmt(d.xp)} / ${fmt(rk.next.xp)} XP` : `${fmt(d.xp)} XP`))),
    h('div', { class: 'play-art', 'aria-hidden': 'true' },
      STICKERS.slice(0, 3).map((s, i) => h('span', { class: `float f${i + 1}` }, sticker(s))),
      h('div', { class: 'play-inky', html: inkySvg('happy', 'bob') })));

  const playedToday = d.daily.scores[key];
  const daily = h('button', { class: 'daily-card', type: 'button', onclick: () => { Sound.fx('key'); dailyScreen(); } },
    h('div', { class: 'daily-top' }, h('span', { class: 'ic-badge' }, icon('calendar')), h('div', {}, h('b', {}, 'Daily challenge'), h('span', { class: 'mono' }, playedToday ? `Today · ${fmt(playedToday)} points` : 'Ten questions, same for everyone'))),
    h('div', { class: 'streak-big' }, icon('flame'), h('b', {}, String(d.daily.streak)), h('span', {}, d.daily.streak === 1 ? 'day streak' : 'day streak')),
    weekDots(d),
    h('p', { class: 'daily-note' }, playedToday ? 'Streak safe for today. Replay as often as you like.' : 'One game a day keeps your streak alive.'),
    h('span', { class: 'cta' }, playedToday ? 'Beat your score' : "Play today's 10", icon('right')));

  const tiles = MODE_TILES.map((m, i) => {
    const b = h('button', { class: `mode-tile t-${m.id}`, type: 'button', style: `--i:${i}` },
      m.art(),
      h('div', { class: 'tile-body' }, h('div', { class: 'tile-head' }, h('span', { class: 'ic-badge' }, icon(m.ic)), h('h3', {}, m.name), h('span', { class: 'tag' }, m.tag)), h('p', {}, m.line)));
    b.addEventListener('click', () => { Sound.fx('key'); m.run(); });
    return b;
  });

  const parts = DESKS.map((dk, i) => {
    const k = d.perDesk[dk.id] || { r: 0, t: 0 };
    const pct = k.t ? Math.round(100 * k.r / k.t) : 0;
    const b = h('button', { class: 'part-tile', type: 'button', 'data-desk': dk.id, style: `--i:${i}` },
      h('span', { class: 'part-num' }, String(dk.n)),
      h('div', { class: 'part-txt' }, h('b', {}, dk.name), h('span', {}, k.t ? `${k.r} of ${k.t} right so far` : `${ALL_QUESTIONS.filter(q => q.desk === dk.id).length} questions · ${dk.time} s each`)),
      ring(pct, k.t ? `${pct}%` : 'New'),
      h('span', { class: 'part-go' }, 'Practise', icon('chev')));
    b.addEventListener('click', () => { Sound.fx('key'); practisePart(dk.id); });
    return b;
  });

  const uoe = UoeStore.get();
  const examBanner = h('section', { class: 'exam-banner' },
    h('div', { class: 'eb-copy' },
      h('p', { class: 'eyebrow' }, 'Cambridge C1 Advanced'),
      h('h2', {}, 'Use of English trainer'),
      h('p', {}, 'The four Use of English parts in exam format, with marks and an explanation for every gap.')),
    h('div', { class: 'eb-parts' }, [1, 2, 3, 4].map(n => {
      const r = uoe[n];
      const b = h('button', { type: 'button', class: 'eb-part p' + n }, h('b', {}, String(n)), h('span', {}, UOE[n].name), h('small', {}, r ? `best ${r.best}/${r.max}` : 'new'));
      b.addEventListener('click', () => { Sound.fx('key'); uoePart(n); });
      return b;
    })),
    btn('Open the trainer', () => { Sound.fx('key'); examScreen(); }, 'btn btn-sun', null, 'right'));

  return [h('div', { class: 'home' },
    h('div', { class: 'home-top' }, hero, daily),
    examBanner,
    h('div', { class: 'sec-head' }, h('h2', {}, 'Game modes'), h('span', { class: 'mono' }, `${ALL_QUESTIONS.length} questions · ${MICRO_IDS.length} microgames`)),
    h('div', { class: 'mode-grid' }, tiles),
    h('div', { class: 'sec-head' }, h('h2', {}, 'Practise one part'), btn('Open the guide', () => learnScreen('pos'), 'link-btn', null, 'right')),
    h('div', { class: 'part-grid' }, parts),
    classHub(),
    h('div', { class: 'foot-links' },
      btn('Rules and scoring', rulesScreen, 'chip-btn', 'book'),
      btn('Answer key for the teacher', keyScreen, 'chip-btn', 'key'),
      btn('Keyboard shortcuts', shortcutsDialog, 'chip-btn', 'keyboard'),
      btn('Settings', settingsDialog, 'chip-btn', 'gear')))];
}

/* Accuracy ring used on part tiles and results */
function ring(pct, label, size = 56) {
  const r = 22, c = 2 * Math.PI * r;
  return h('span', { class: 'ring', style: `--size:${size}px` },
    h('span', { html: `<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="${r}" class="ring-bg"/><circle cx="28" cy="28" r="${r}" class="ring-fg" stroke-dasharray="${c.toFixed(1)}" style="--off:${(c * (1 - pct / 100)).toFixed(1)};--full:${c.toFixed(1)}"/></svg>` }),
    h('b', {}, label));
}

function practisePart(deskId) {
  endSession();
  const qs = shuffle(BANK.concat(VARIETY).filter(q => q.desk === deskId)).slice(0, 10);
  qs.__shuffled = true;
  playLocal({ mode: 'solo', names: [playerName() || 'Player'], queue: qs });
}

function goHome() {
  endSession();
  Music.stop();
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  show(homeNodes(), { tab: 'play' });
}

/* ---------- Daily tab ---------- */
function dailyScreen() {
  history.replaceState(null, '', '#daily');
  const d = Career.data, key = todayKey(), today = d.daily.scores[key];
  const recent = Object.entries(d.daily.scores).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7);
  const go = btn(today ? 'Play again' : "Play today's challenge", () => { Sound.fx('key'); startDaily(); }, 'btn btn-xl btn-sun', 'play');
  show([h('div', { class: 'page' },
    h('section', { class: 'daily-hero' },
      h('div', {}, h('p', { class: 'eyebrow' }, new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })),
        h('h1', {}, 'Daily challenge'),
        h('p', { class: 'play-sub' }, `Ten questions picked from all ${ALL_QUESTIONS.length}, the same for everyone today. Play every day to grow your streak.`),
        h('div', { class: 'row' }, go)),
      h('div', { class: 'daily-side' },
        h('div', { class: 'streak-big xl' }, icon('flame'), h('b', {}, String(d.daily.streak)), h('span', {}, 'day streak')),
        weekDots(d),
        h('p', { class: 'mono' }, `Best streak · ${d.daily.best} days`))),
    h('div', { class: 'two-col' },
      h('section', { class: 'card' }, h('h3', {}, 'Today'),
        today ? h('div', { class: 'big-stat' }, h('b', {}, fmt(today)), h('span', {}, 'points, your best today'))
          : h('p', { class: 'why' }, 'Not played yet. One try is enough to keep your streak, and you can replay to beat your score.')),
      h('section', { class: 'card' }, h('h3', {}, 'Recent days'),
        recent.length ? h('ol', { class: 'list-rows' }, recent.map(([k, v]) => h('li', {}, h('span', {}, new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })), h('b', {}, fmt(v)))))
          : h('p', { class: 'why' }, 'Your daily scores will appear here.'))))], { tab: 'daily' });
}

/* ---------- Header ---------- */
function paintSoundBtns() {
  document.querySelectorAll('.sound-toggle').forEach(b => {
    const on = !!Settings.sound;
    b.replaceChildren(icon('vol'), h('span', {}, on ? 'Sound on' : 'Sound off'));
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
  });
}
function paintChips() {
  const d = Career.data, rk = rankFor(d.xp);
  const s = $('#streak-chip'), x = $('#xp-chip');
  if (s) { s.replaceChildren(icon('flame'), h('b', {}, String(d.daily.streak))); s.title = `${d.daily.streak} day streak`; s.classList.toggle('lit', d.daily.streak > 0); }
  if (x) { x.replaceChildren(icon('award'), h('b', {}, rk.name), h('span', { class: 'xp-mini' }, h('i', { style: `width:${(rk.frac * 100).toFixed(0)}%` }))); x.title = `${fmt(d.xp)} XP`; }
}
function requestLeave() {
  if (currentKeys === 'play' || currentKeys === 'presses') {
    const p = screen.querySelector('.tool[aria-label="Pause the clock"]:not(:disabled), .presses [aria-label="Pause"]');
    if (p) p.click();
    dialog('Leave this game?', h('p', { class: 'why' }, 'Your score in this game will not be saved.'),
      [{ label: 'Keep playing', cls: 'btn ghost' }, { label: 'Leave', cls: 'btn red', run: goHome }]);
    return;
  }
  goHome();
}
const TABS = { play: goHome, daily: () => { endSession(); dailyScreen(); }, exam: () => { endSession(); examScreen(); }, learn: () => { endSession(); learnScreen(); }, profile: () => { endSession(); profileScreen(); } };
function initHeader() {
  paintSoundBtns();
  $('.logo-mark').innerHTML = inkySvg();
  document.querySelectorAll('.sound-toggle').forEach(b => b.addEventListener('click', () => {
    Settings.sound = !Settings.sound; Settings.music = Settings.sound; saveSettings(); paintSoundBtns(); Sound.fx('key');
    if (Settings.music && document.body.classList.contains('in-presses')) Music.start();
  }));
  document.querySelectorAll('.settings-btn').forEach(b => { b.replaceChildren(icon('gear'), h('span', {}, 'Settings')); b.addEventListener('click', settingsDialog); });
  const NAV = { play: ['home', 'Play'], daily: ['calendar', 'Daily'], exam: ['edit', 'C1 exam'], learn: ['grad', 'Learn'], profile: ['user', 'Profile'] };
  document.querySelectorAll('.nav-btn').forEach(b => {
    const [ic, label] = NAV[b.dataset.tab];
    b.replaceChildren(icon(ic), h('span', {}, label));
    b.addEventListener('click', () => { Sound.fx('key'); TABS[b.dataset.tab](); });
  });
  $('#home-link').addEventListener('click', () => (document.body.classList.contains('in-game') ? requestLeave() : goHome()));
  $('#leave-btn').addEventListener('click', requestLeave);
  $('#xp-chip').addEventListener('click', () => TABS.profile());
  $('#streak-chip').addEventListener('click', () => TABS.daily());
}

/* ---------- Keyboard ---------- */
document.addEventListener('keydown', e => {
  if (document.querySelector('.scrim')) return;
  if (e.target.matches('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '?') { e.preventDefault(); shortcutsDialog(); return; }
  if (/^[1-8]$/.test(e.key)) {
    const scope = screen.querySelector('.cover:not([hidden])') ? null
      : screen.querySelector('.q:not(.is-locked) .fixes:not([hidden])') || screen.querySelector('.q:not(.is-locked)') || screen.querySelector('.arena');
    const b = scope && scope.querySelector(`.sort[data-key="${e.key}"]:not(:disabled)`);
    if (b) { e.preventDefault(); b.click(); }
  } else if (e.key === 'Enter') {
    if (e.target.tagName === 'BUTTON') return;
    const b = screen.querySelector('.cover:not([hidden]) [data-next]') || document.querySelector('#sheet-host [data-next]:not(:disabled)') || screen.querySelector('[data-next]:not(:disabled)') || screen.querySelector('.q:not(.is-locked) [data-submit]:not(:disabled)');
    if (b) { e.preventDefault(); b.click(); }
  } else if (e.key === 'Backspace' && currentKeys !== 'presses') {
    const q = screen.querySelector('.q-voice:not(.is-locked)');
    if (q && q.undo) { e.preventDefault(); q.undo(); }
  } else if (e.key === 'Escape' && currentKeys === 'play') {
    const p = screen.querySelector('.tool[aria-label="Pause the clock"]:not(:disabled)');
    if (p) { e.preventDefault(); p.click(); }
  }
});

/* ---------- Boot ---------- */
applySettings();
initHeader();
const ROUTES = { '#answer-key': keyScreen, '#rules': rulesScreen, '#study': () => learnScreen('pos'), '#learn': () => learnScreen('pos'), '#daily': dailyScreen, '#exam': examScreen, '#profile': profileScreen, '#presses': pressesIntro, '#rush-tutorial': () => microTutorial(), '#live': setupLive };
function routeFor(hash) {
  if (hash.startsWith('#topic-')) return () => topicScreen(hash.slice(7));
  if (hash.startsWith('#present-')) return () => presentTopic(hash.slice(9));
  return ROUTES[hash];
}
(routeFor(location.hash) || goHome)();
window.addEventListener('hashchange', () => { const r = routeFor(location.hash); if (r) { endSession(); r(); } });
