/* ---------- Online: four room modes built on room presence only ---------- */
/* The room can take a while on phones: wait for the bridge, allow up to a minute, and never cache a failure */
let roomPromise = null;
function getRoom() {
  if (!roomPromise) {
    /* Outside claude.ai (GitHub Pages, a local copy) there is no bridge: go straight to peer-to-peer rooms */
    const standalone = window.top === window && !window.claude;
    const waitBridge = new Promise(res => {
      if (standalone) return res(false);
      const t0 = Date.now();
      const poll = () => { if (window.claude && typeof window.claude.use === 'function') res(true); else if (Date.now() - t0 > 10000) res(false); else setTimeout(poll, 200); };
      poll();
    });
    roomPromise = waitBridge.then(ok => ok ? Promise.race([Promise.resolve(window.claude.use('room')).catch(() => null), new Promise(r => setTimeout(() => r(null), 60000))]) : null)
      .then(room => room || (typeof PeerRoom !== 'undefined' && typeof Peer !== 'undefined' ? PeerRoom.use() : null))
      .then(room => { if (!room) roomPromise = null; return room; });
  }
  return roomPromise;
}
/* Keep a phone awake and in the room: wake lock, plus a resend of our state when the tab comes back */
function keepAlive(resend) {
  let lock = null, alive = true;
  const grab = async () => { try { if (alive && 'wakeLock' in navigator && document.visibilityState === 'visible') lock = await navigator.wakeLock.request('screen'); } catch {} };
  const onVis = () => { if (document.visibilityState === 'visible') { grab(); resend(); } };
  const onNet = () => resend();
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('online', onNet);
  window.addEventListener('pageshow', onNet);
  const beat = setInterval(resend, 15000);
  grab();
  return () => { alive = false; clearInterval(beat); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('online', onNet); window.removeEventListener('pageshow', onNet); try { lock && lock.release(); } catch {} };
}
const CODE_CHARS = 'BCDFGHJKLMNPQRSTVWXZ';
const makeCode = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
const cleanNick = v => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯]/g, '').trim().slice(0, 24) || 'Player';
const num = (v, d = 0) => (typeof v === 'number' && isFinite(v) ? v : d);
const REACTIONS = [['nice', 'Nice'], ['easy', 'Easy'], ['tricky', 'Tricky'], ['ouch', 'Ouch']];
const LIVE_MODES = {
  classic: { name: 'Classic', sub: 'The host screen shows each question and everyone answers on their own device', ic: 'radio', self: false },
  teams: { name: 'Teams', sub: 'Classic rules, Blue team against Pink team', ic: 'users', self: false },
  race: { name: 'Race', sub: 'Same questions for everyone, at your own pace, with live progress bars', ic: 'right', self: true },
  survival: { name: 'Survival', sub: 'Everyone plays Rush at the same time, and the last player standing wins', ic: 'layers', self: true }
};
const TEAMS = { a: 'Blue team', b: 'Pink team' };
const teamOf = (pr, key) => (pr && (pr.team === 'a' || pr.team === 'b') ? pr.team : hashStr(String(key)) % 2 ? 'b' : 'a');
const liveSort = mode => mode === 'survival' ? (a, b) => (b.round - a.round) || (b.score - a.score) : (a, b) => (b.score - a.score) || (b.done - a.done);
function rowFrom(pr, key) {
  return { key, name: cleanNick(pr.nick), score: num(pr.score), done: num(pr.done), lives: num(pr.lives, PRESSES.startLives), round: num(pr.round),
    out: pr.out === true, finished: pr.finished === true, team: teamOf(pr, key), last: num(pr.last, -1), ok: pr.ok === true, half: pr.half === true,
    ans: typeof pr.ans === 'string' ? pr.ans.slice(0, 140) : null, ms: num(pr.ms, null) };
}
function teamTotals(rows) {
  return ['a', 'b'].map(t => { const m = rows.filter(r => r.team === t); return { t, name: TEAMS[t], n: m.length, avg: m.length ? Math.round(m.reduce((s, r) => s + r.score, 0) / m.length) : 0 }; });
}
function teamBoard(rows) {
  const tt = teamTotals(rows), top = Math.max(1, ...tt.map(x => x.avg));
  return h('div', { class: 'team-board' }, tt.map(x => h('div', { class: 'team-row team-' + x.t },
    h('span', {}, x.name), h('span', { class: 'mono' }, `${x.n} player${x.n === 1 ? '' : 's'} · ${fmt(x.avg)} avg`),
    h('div', { class: 'bar' }, h('i', { style: `width:${(100 * x.avg / top).toFixed(1)}%` })))));
}
function progressRows(rows, mode, n, youKey) {
  if (!rows.length) return h('p', { class: 'why' }, 'Nobody has joined yet');
  return h('div', { class: 'race-list' }, rows.map((r, k) => h('div', { class: 'race-row' + (r.key === youKey ? ' you' : '') + (r.out ? ' is-out' : '') },
    h('b', { class: 'race-pos' }, String(k + 1)),
    h('span', { class: 'race-name' }, r.name, r.key === youKey ? ' (you)' : ''),
    mode === 'survival'
      ? h('span', { class: 'race-meta mono' }, r.out ? `Out · round ${r.round}` : `Round ${r.round}`, h('span', { class: 'lives' }, Array.from({ length: Math.max(r.lives, 0) }, () => h('i'))))
      : h('span', { class: 'race-meta mono' }, r.finished ? 'Finished' : `${r.done} / ${n}`),
    h('b', { class: 'race-score' }, fmt(r.score)),
    mode === 'race' ? h('div', { class: 'bar' }, h('i', { style: `width:${(100 * r.done / Math.max(1, n)).toFixed(1)}%` })) : null)));
}
/* Compact strip of rivals pinned to the bottom of the screen while you play */
function rivalsTicker() {
  const el = h('div', { class: 'rivals', 'aria-live': 'off' });
  document.body.append(el);
  return {
    update(rows, mode, n, youKey) {
      const others = rows.slice(0, 5);
      el.replaceChildren(h('span', { class: 'mono muted' }, 'Live'), ...others.map((r, k) => h('span', { class: 'rival' + (r.key === youKey ? ' you' : '') + (r.out ? ' is-out' : '') },
        h('b', {}, `${k + 1}`), r.key === youKey ? 'You' : r.name,
        h('span', { class: 'mono' }, mode === 'survival' ? (r.out ? 'out' : `R${r.round} · ${'●'.repeat(Math.max(0, r.lives))}`) : `${r.done}/${n}`))));
    },
    remove() { el.remove(); }
  };
}

function connecting(text) {
  const note = h('p', { class: 'why', hidden: true }, 'Still connecting. On a phone this can take up to a minute, so keep this screen open.');
  show([h('section', { class: 'panel live-wait' }, h('p', { class: 'kicker' }, 'Online'), h('h2', {}, text), h('div', { class: 'waiting' }, h('span', { class: 'dot live' }), h('span', { class: 'mono' }, 'Connecting')), note,
    h('div', { class: 'inter-review' }, conceptRotator(null, { every: 8000 }).el))], { leave: 'Cancel' });
  const t = setTimeout(() => { note.hidden = false; }, 6000);
  cleanup.push(() => clearTimeout(t));
}
function liveUnavailable(reason) {
  show([h('section', { class: 'panel' }, h('p', { class: 'kicker' }, 'Online'), h('h2', {}, 'Online play is not available on this screen'),
    h('p', { class: 'notice' }, 'The room could not connect. Check that this device is online and that the school network allows video calls, then try again. Everyone should keep the game page open while you play.'),
    reason ? h('p', { class: 'mono', style: 'margin:-8px 0 24px' }, `Reason: ${reason}`) : null,
    h('p', { class: 'deck' }, 'Solo, Teams on one screen and Rush work everywhere, with no connection needed.'),
    h('div', { class: 'row' }, btn('Try again', setupLive, 'btn btn-sun', 'again'), btn('Play solo', setupSolo, 'btn ghost', 'user'), btn('Teams on one screen', setupTeams, 'btn ghost', 'users')))]);
}

function setupLive() {
  history.replaceState(null, '', '#live');
  const code = h('input', { class: 'input code-input', id: 'code', maxlength: '4', placeholder: 'ABCD', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'characters', spellcheck: 'false', inputmode: 'text', enterkeyhint: 'go' });
  code.addEventListener('input', () => { const v = code.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); if (v !== code.value) code.value = v; err.textContent = ''; });
  const name = h('input', { class: 'input', id: 'nick', maxlength: '24', placeholder: 'Your name', autocomplete: 'nickname', enterkeyhint: 'go', value: playerName() });
  const last = Store.get('lastRoom', null);
  const rejoin = last && Date.now() - last.at < 3 * 3600e3 && /^[A-Z]{4}$/.test(last.code)
    ? btn(`Rejoin room ${last.code}`, () => { Sound.fx('key'); joinLive(last.code, cleanNick(name.value || last.nick)); }, 'btn btn-glass rejoin-btn', 'again') : null;
  const err = h('p', { class: 'mono err' });
  const join = btn('Join the room', () => {
    const c = code.value.trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(c)) { err.textContent = 'Room codes have four letters'; code.focus(); return; }
    const n = cleanNick(name.value);
    Store.set('name', n); Sound.fx('key'); joinLive(c, n);
  }, 'btn btn-lg', null, 'right');
  code.addEventListener('keydown', e => { if (e.key === 'Enter') join.click(); });
  name.addEventListener('keydown', e => { if (e.key === 'Enter') join.click(); });

  let mode = Store.get('liveMode', 'classic');
  if (!LIVE_MODES[mode]) mode = 'classic';
  const picker = deskPicker();
  const deskBox = h('div', {}, ...picker.el);
  const auto = h('input', { type: 'checkbox', id: 'auto' }), plays = h('input', { type: 'checkbox', id: 'plays', checked: true });
  auto.className = 'switch'; const autoRow = h('label', { class: 'check toggle-row' }, auto, h('span', {}, 'Move on by itself eight seconds after each answer'));
  plays.className = 'switch'; const playRow = h('label', { class: 'check toggle-row' }, plays, h('span', {}, 'I play too, on this screen'));
  const modeBtns = Object.entries(LIVE_MODES).map(([k, m]) => {
    const b = h('button', { class: 'pick mode-' + k, type: 'button' }, h('b', {}, m.name), h('span', {}, m.sub));
    b.addEventListener('click', () => { Sound.fx('key'); mode = k; Store.set('liveMode', k); paint(); });
    return { k, b };
  });
  const paint = () => {
    modeBtns.forEach(({ k, b }) => b.setAttribute('aria-pressed', String(k === mode)));
    deskBox.hidden = mode === 'survival';
    autoRow.hidden = LIVE_MODES[mode].self;
    playRow.hidden = !LIVE_MODES[mode].self;
  };
  paint();
  const host = btn('Open the room', () => {
    Sound.fx('key');
    hostLive({ mode, queue: mode === 'survival' ? [] : picker.queue(), auto: auto.checked, plays: LIVE_MODES[mode].self && plays.checked, nick: cleanNick(name.value || playerName()) });
  }, 'btn btn-lg btn-sun', 'radio');
  show([h('section', { class: 'setup t-online' },
    h('div', { class: 'setup-head' }, h('span', { class: 'ic-badge lg' }, icon('radio')), h('div', {}, h('p', { class: 'eyebrow' }, 'Online'), h('h1', {}, 'Play together on your own devices'),
      h('p', { class: 'play-sub' }, 'One person opens a room and shares the four-letter code. Everyone else joins with it.'))),
    h('div', { class: 'live-setup' },
      h('div', { class: 'join-card' }, h('h3', {}, icon('users'), 'Join a room'),
        h('div', { class: 'field' }, h('label', { for: 'code' }, 'Room code'), code),
        h('div', { class: 'field' }, h('label', { for: 'nick' }, 'Your name'), name), join, err, rejoin,
        h('p', { class: 'join-tip' }, icon('bulb'), 'On a phone, open the game link in Safari or Chrome and keep the screen on while you play.')),
      h('div', { class: 'host-card' }, h('h3', {}, icon('radio'), 'Host a room'),
        h('fieldset', { class: 'group' }, h('legend', { class: 'legend' }, 'Mode'), h('div', { class: 'mode-picks' }, modeBtns.map(x => x.b))),
        deskBox, difficultyPicker(), autoRow, playRow, h('div', { class: 'row' }, host))))]);
  if (!matchMedia('(pointer: coarse)').matches) code.focus();
}

async function hostLive({ mode = 'classic', queue = [], auto = false, plays = false, nick = 'Host' }) {
  endSession();
  connecting('Opening a room');
  const room = await getRoom();
  if (!document.querySelector('.live-wait')) return; // left while connecting
  if (!room) return liveUnavailable();
  let code = makeCode(), r;
  for (let tries = 0; ; tries++) {
    try { r = await room.join('dc-' + code.toLowerCase(), { hub: true }); break; }
    catch (e) { if (e && e.code === 'room_taken' && tries < 4) { code = makeCode(); continue; } return liveUnavailable(e && e.code); }
  }
  if (!document.querySelector('.live-wait')) { r.leave().catch(() => {}); return; }
  let alive = true;
  const self = LIVE_MODES[mode].self;
  const H = { role: 'host', code, mode, phase: 'lobby', i: -1, n: mode === 'survival' ? 0 : queue.length, order: queue.map(q => q.id), seq: 0, endsIn: 0,
    seed: makeCode() + Date.now().toString(36), diff: Settings.difficulty, plays: !!plays, nick, score: 0, done: 0, lives: PRESSES.startLives, round: 0, out: false, finished: false, streak: 0 };
  const push = () => { H.seq++; r.presence({ ...H }).catch(() => {}); };
  push();
  sessionCleanup.push(keepAlive(() => r.presence({ ...H }).catch(() => {})));
  let players = [], view = null, timer = null, autoT = null, prevRank = {}, ticker = null;
  const seenReact = {};
  const unsub = r.onPeers(ch => {
    players = ch.peers.filter(p => !p.sameTab && p.presence && p.presence.role === 'player').map(p => {
      const pr = p.presence;
      const rc = pr.react && typeof pr.react === 'object' ? pr.react : null;
      if (rc && REACTIONS.some(x => x[0] === rc.k) && num(rc.t) && seenReact[p.peer] !== rc.t) {
        if (seenReact[p.peer] !== undefined) floatReaction(rc.k, cleanNick(pr.nick));
        seenReact[p.peer] = rc.t;
      }
      return rowFrom(pr, p.peer);
    });
    tick();
  });
  sessionCleanup.push(() => { alive = false; unsub(); timer && timer.stop(); clearTimeout(autoT); ticker && ticker.remove(); r.leave().catch(() => {}); });
  Career.unlock('live');
  lobby();

  function everyone() { return players.concat(H.plays ? [rowFrom(H, 'me')] : []).sort(liveSort(mode)); }
  function tick() {
    view && view.update();
    if (ticker) ticker.update(everyone(), mode, H.n, 'me');
    if (H.phase === 'race' || H.phase === 'survival') {
      const all = everyone();
      const over = all.length && all.every(x => (mode === 'survival' ? x.out : x.finished));
      if (over) setTimeout(() => { if (alive && H.phase !== 'final') final(); }, 900);
    }
  }
  function floatReaction(k, who) {
    if (Settings.calm) return;
    const label = (REACTIONS.find(x => x[0] === k) || [])[1];
    const el = h('div', { class: 'react-float' }, h('span', { class: 'react-stamp' }, label), h('span', { class: 'mono' }, who));
    el.style.left = `${10 + Math.random() * 80}%`;
    document.body.append(el);
    setTimeout(() => el.remove(), 2600);
  }
  function rosterEl() {
    if (!players.length) return h('p', { class: 'why', style: 'margin-top:16px' }, 'Nobody has joined yet. Share the code and ask everyone to open the game, choose Online and type it in.');
    if (mode === 'teams') return h('div', { class: 'roster-teams' }, ['a', 'b'].map(t => h('div', { class: 'team-col team-' + t }, h('p', { class: 'kicker' }, TEAMS[t]),
      h('div', { class: 'roster' }, players.filter(p => p.team === t).map(p => h('span', {}, p.name))))));
    return h('div', { class: 'roster' }, players.map(p => h('span', {}, p.name)));
  }
  function lobby() {
    const start = btn(self ? `Start the ${LIVE_MODES[mode].name.toLowerCase()}` : 'Start the game', () => { Sound.fx('key'); begin(); }, 'btn', null, 'right');
    const rosterBox = h('div'), countEl = h('span', { class: 'mono' });
    show([h('section', { class: 'panel wide lobby' }, h('p', { class: 'kicker' }, `${LIVE_MODES[mode].name} · host`),
      h('h2', {}, 'Join with this code'),
      h('div', { class: 'row', style: 'margin:16px 0 8px' }, h('span', { class: 'code-chip' }, code)),
      h('p', { class: 'deck' }, `On a phone or laptop, open the game link, tap Play, then Online, and type this code with your name. ${LIVE_MODES[mode].sub}.`),
      h('div', { class: 'row spread rule-top' }, h('span', { class: 'row tight' }, h('span', { class: 'dot live' }), countEl), start),
      rosterBox,
      h('div', { class: 'wait-grid' },
        h('div', {}, h('h3', {}, 'How students join'), joinSteps()),
        h('div', {}, h('h3', {}, 'Review while people join'), conceptRotator(null, { every: 10000 }).el)))], { leave: 'Close the room' });
    view = { update() {
      const what = mode === 'survival' ? `difficulty ${DIFFICULTY[H.diff].name}` : `${queue.length} questions`;
      countEl.textContent = `${players.length} player${players.length === 1 ? '' : 's'} in the room${H.plays ? ' plus you' : ''} · ${what}${auto && !self ? ' · moves on by itself' : ''}`;
      rosterBox.replaceChildren(rosterEl());
    } };
    view.update();
  }
  function begin() {
    if (!self) return ask(0);
    H.phase = mode; push();
    if (!H.plays) return monitor();
    ticker = rivalsTicker(); tick();
    const publish = () => { push(); tick(); };
    if (mode === 'race') raceRunner({ queue, diff: H.diff, state: H, publish, leave: 'Close the room', onDone: monitor });
    else runPresses({ seed: H.seed, diff: H.diff, noPause: true, onUpdate: S => { H.score = S.score; H.lives = S.lives; H.round = S.round; publish(); },
      onOver: S => { H.score = S.score; H.round = S.round; H.lives = 0; H.out = true; H.finished = true; publish(); monitor(); } });
  }
  function monitor() {
    if (!alive || H.phase === 'final') return;
    ticker && ticker.remove(); ticker = null;
    const list = h('div'), head = h('span', { class: 'mono' });
    const end = btn('End and show results', () => { Sound.fx('key'); final(); }, 'btn ghost', 'x');
    show([h('section', { class: 'panel wide' }, h('p', { class: 'kicker' }, `${LIVE_MODES[mode].name} · room ${code}`),
      h('h2', {}, mode === 'survival' ? 'Who is still standing' : 'The race so far'),
      h('div', { class: 'row spread rule-top' }, h('span', { class: 'row tight' }, h('span', { class: 'dot live' }), head), end), list)], { leave: 'Close the room' });
    view = { update() {
      const all = everyone();
      const left = mode === 'survival' ? all.filter(x => !x.out).length : all.filter(x => !x.finished).length;
      head.textContent = mode === 'survival' ? `${left} of ${all.length} still playing` : `${all.length - left} of ${all.length} finished`;
      list.replaceChildren(progressRows(all, mode, H.n, 'me'));
    } };
    view.update();
  }
  function ranked() {
    return players.slice().sort((a, b) => b.score - a.score).map((p, k) => {
      const before = prevRank[p.key], move = before ? before - (k + 1) : 0;
      return { ...p, move: move > 0 ? `↑${move}` : move < 0 ? `↓${-move}` : '' };
    });
  }
  function distribution(q, i) {
    const filed = players.filter(p => p.last === i);
    const total = Math.max(1, players.length);
    const bar = (label, n, cls = '') => h('div', { class: 'dist-row ' + cls }, h('span', {}, label), h('span', { class: 'mono' }, n), h('div', { class: 'bar' }, h('i', { style: `width:${(100 * n / total).toFixed(1)}%` })));
    if (q.kind || q.right) {
      const rv = rightValue(q).toLowerCase();
      const opts = q.kind === 'find' ? [q.word] : q.options;
      const rows = opts.map(o => ({ o, n: filed.filter(p => p.ans && String(p.ans).toLowerCase() === o.toLowerCase()).length }))
        .filter(x => x.n || x.o.toLowerCase() === rv);
      const other = filed.filter(p => p.ans && !opts.some(o => o.toLowerCase() === String(p.ans).toLowerCase())).length;
      return h('div', { class: 'dist' }, rows.map(x => bar(x.o.length > 44 ? x.o.slice(0, 42) + '…' : cap(x.o), x.n, x.o.toLowerCase() === rv ? 'is-right' : '')),
        other ? bar('Other words', other) : null, bar('No answer', players.length - filed.filter(p => p.ans).length, 'muted'));
    }
    if (q.desk === 'pos' || q.desk === 'tense') {
      const opts = q.desk === 'pos' ? POS : q.options;
      const rows = opts.map(o => ({ o, n: filed.filter(p => p.ans && p.ans.toLowerCase() === o.toLowerCase()).length }))
        .filter(x => x.n || x.o.toLowerCase() === q.answer.toLowerCase());
      return h('div', { class: 'dist' }, rows.map(x => bar(cap(x.o), x.n, x.o.toLowerCase() === q.answer.toLowerCase() ? 'is-right' : '')),
        bar('No answer', players.length - filed.filter(p => p.ans).length, 'muted'));
    }
    const ok = filed.filter(p => p.ok).length, half = filed.filter(p => !p.ok && p.half).length;
    return h('div', { class: 'dist' }, bar('Correct', ok, 'is-right'), q.desk === 'proof' ? bar('Found the error only', half) : null,
      bar('Wrong', filed.length - ok - half), bar('No answer', players.length - filed.length, 'muted'));
  }
  function ask(i) {
    if (!alive) return;
    clearTimeout(autoT);
    const q = queue[i], desk = deskOf(q.desk), total = deskTime(desk) * 1000;
    prevRank = {}; players.slice().sort((a, b) => b.score - a.score).forEach((p, k) => (prevRank[p.key] = k + 1));
    H.phase = 'question'; H.i = i; H.endsIn = total; push();
    const ui = playShell({ desk, counter: `${i + 1} / ${queue.length}`, scoreLabel: 'Room', streak: false, strip: progressStrip(queue, i) });
    ui.score.textContent = code;
    const filed = h('b', { class: 'big-num' }, '0');
    const sideHead = h('p', { class: 'kicker' }, 'Answered so far');
    const board = h('div', { style: 'margin-top:20px' });
    const side = h('aside', { class: 'live-side' }, sideHead, filed, board);
    const ctrl = renderQuestion(q, { interactive: false, shuffleOptions: false, diff: 'legend' });
    ui.galley.append(ctrl.el, ui.note);
    const nodes = ui.nodes.slice();
    nodes[nodes.indexOf(ui.galley)] = h('div', { class: 'live-grid' }, ui.galley, side);
    show(nodes, { leave: 'Close the room' });
    if (Settings.readAloud) Speech.say(ctrl.spoken());
    let revealed = false;
    timer = startTimer(total, Date.now() + total, ui.bar, ui.timeLabel, () => reveal());
    view = { update() {
      const n = players.filter(p => p.last === i).length;
      filed.textContent = `${n} / ${players.length}`;
      if (mode === 'teams') board.replaceChildren(teamBoard(players));
      if (!revealed && players.length && n === players.length) setTimeout(() => { if (!revealed && H.i === i) { timer.stop(); reveal(); } }, 700);
    } };
    view.update();
    function reveal() {
      if (revealed || !alive) return; revealed = true;
      H.phase = 'reveal'; H.endsIn = 0; push();
      ctrl.reveal(null, null); Sound.fx('ok');
      timer.stop(); ui.bar.firstChild.style.transform = 'scaleX(0)'; ui.bar.classList.remove('is-low');
      ui.timeLabel.classList.remove('is-low'); ui.timeLabel.textContent = 'Answer revealed';
      const last = i === queue.length - 1;
      const go = () => { Sound.fx('key'); last ? final() : ask(i + 1); };
      const nextBtn = btn(last ? 'Show the results' : 'Next question', go, 'btn', null, 'right');
      nextBtn.dataset.next = '1';
      const distBox = h('div');
      ui.note.replaceChildren(h('div', {}, h('p', { class: 'verdict' }, 'Answer: ', h('span', { class: 'ok-text' }, Engine.correctText(q))), h('p', { class: 'why', html: '<b>Why.</b> ' + q.why }), distBox), h('div', {}, nextBtn));
      ui.note.hidden = false;
      if (auto) autoT = setTimeout(() => { if (alive && H.i === i && H.phase === 'reveal') go(); }, 8000);
      view = { update() {
        const ok = players.filter(p => p.last === i && p.ok);
        filed.textContent = `${ok.length} / ${players.length}`;
        sideHead.textContent = 'Correct';
        const fast = ok.filter(p => p.ms != null).sort((a, b) => a.ms - b.ms)[0];
        distBox.replaceChildren(h('h3', { class: 'sub small' }, 'How the room answered'), distribution(q, i),
          fast ? h('p', { class: 'mono fastest' }, icon('clock'), `Fastest · ${fast.name} · ${(fast.ms / 1000).toFixed(1)} s`) : null);
        board.replaceChildren(...[mode === 'teams' ? teamBoard(players) : null, h('p', { class: 'kicker ink' }, 'Top players'), players.length ? standingsList(ranked().slice(0, 6)) : h('p', { class: 'why' }, 'Nobody has answered yet')].filter(Boolean));
      } };
      view.update();
    }
  }
  function final() {
    if (H.phase === 'final') return;
    clearTimeout(autoT); timer && timer.stop(); ticker && ticker.remove(); ticker = null;
    H.phase = 'final'; push();
    const rows = everyone();
    Sound.fx('win');
    show(resultsCard({ mode, code, rows, youKey: H.plays ? 'me' : null, n: H.n }).concat(h('div', { class: 'row', style: 'margin-top:24px' }, btn('Close the room', goHome, 'btn ghost'))), { leave: 'Close the room' });
    if (rows.length) confetti();
    view = null;
  }
}

function resultsCard({ mode, code, rows, youKey, n }) {
  const tt = mode === 'teams' ? teamTotals(rows) : null;
  let head;
  if (tt) head = tt[0].avg === tt[1].avg ? 'The teams finish level' : `${(tt[0].avg > tt[1].avg ? tt[0] : tt[1]).name} wins`;
  else if (!rows.length) head = 'Nobody played this round';
  else head = rows[0].key === youKey ? 'You win the room' : `${rows[0].name} wins the room`;
  const meta = mode === 'survival' ? r => `round ${r.round}` : mode === 'race' ? r => `${r.done}/${n}` : null;
  return [h('article', { class: 'paper' },
    h('p', { class: 'kicker' }, `${LIVE_MODES[mode].name} · room ${code} · ${rows.length} player${rows.length === 1 ? '' : 's'}`),
    h('h2', { class: 'headline' }, head),
    tt ? teamBoard(rows) : podium(rows),
    h('div', { class: 'cols one' }, h('section', {}, h('h3', {}, 'Final standings'),
      standingsList(rows.map(r => ({ ...r, move: meta ? meta(r) : '' })), youKey))))];
}

/* Self-paced run through a fixed list of questions, used by Race */
function raceRunner({ queue, diff, state, publish, onDone, leave }) {
  const D = DIFFICULTY[diff] || DIFFICULTY.staff;
  let i = state.done || 0;
  next();
  function next() {
    if (i >= queue.length) { state.finished = true; publish(); return onDone(); }
    const q = queue[i], desk = deskOf(q.desk), total = Math.round(desk.time * D.time) * 1000;
    const ui = playShell({ desk, counter: `${i + 1} / ${queue.length}`, strip: progressStrip(queue, i) });
    ui.score.dataset.v = state.score; ui.score.textContent = fmt(state.score); ui.streak.textContent = state.streak || 0;
    const ctrl = renderQuestion(q, { onSubmit: a => fin(a, false) });
    ui.galley.append(ctrl.el, ui.note);
    show(ui.nodes, { leave, keys: 'play' });
    let done = false;
    const timer = startTimer(total, Date.now() + total, ui.bar, ui.timeLabel, () => { const a = ctrl.partial(); ctrl.lock(); fin(a, true); });
    cleanup.push(() => timer.stop());
    function fin(a, to) {
      if (done) return; done = true; timer.stop();
      const res = Engine.grade(q, a);
      const sc = Engine.points(res.part, to ? 0 : timer.frac(), state.streak || 0);
      if (D.penalty && res.part === 0) sc.pts = -Math.min(D.penalty, state.score);
      state.score += sc.pts; state.streak = sc.streak; state.done = i + 1;
      publish();
      ctrl.reveal(a, res);
      const good = res.part === 1;
      Sound.fx(good ? 'ok' : 'bad'); Sound.buzz(good ? 20 : [40, 40, 40]);
      if (sc.pts > 0) popPoints(ui.score, `+${sc.pts}`); else shake(ui.galley);
      tweenNumber(ui.score, state.score); ui.streak.textContent = state.streak;
      const last = i === queue.length - 1;
      const nb = btn(last ? 'Finish' : 'Next question', () => { Sound.fx('key'); i++; next(); }, 'btn', null, 'right');
      nb.dataset.next = '1';
      ui.note.replaceChildren(...noteFor(q, res, sc, to), h('div', {}, nb));
      ui.note.hidden = false;
      nb.focus({ preventScroll: true });
    }
  }
}

async function joinLive(code, nick) {
  endSession();
  connecting(`Joining room ${code}`);
  const room = await getRoom();
  if (!document.querySelector('.live-wait')) return; // left while connecting
  if (!room) return liveUnavailable();
  let r;
  try { r = await room.join('dc-' + code.toLowerCase()); } catch (e) { return liveUnavailable(e && e.code); }
  if (!document.querySelector('.live-wait')) { r.leave().catch(() => {}); return; }
  let alive = true;
  const me = { role: 'player', nick, team: null, score: 0, last: -1, ok: null, half: false, pts: 0, streak: 0, ans: null, ms: null, react: null,
    done: 0, lives: PRESSES.startLives, round: 0, out: false, finished: false };
  const sendMe = () => r.presence({ ...me }).catch(() => {});
  sendMe();
  Store.set('lastRoom', { code, nick, at: Date.now() });
  sessionCleanup.push(keepAlive(sendMe));
  let rankEl = null, lastState = {}, lastSeq = null, peers = [], mounted = -1, ctrl = null, ui = null, timer = null, started = false, ticker = null, view = null, waitExtras = null;
  let answered = -1, myA = null, myRes = null, mySc = null, best = 0, hostSeen = false, rankBefore = 0;
  const waitTimer = setTimeout(() => { if (!hostSeen && alive) waiting('Nobody is hosting yet', `Nobody has opened room ${code} right now. Check the code, or stay on this screen until the host opens it.`); }, 6000);
  const unsub = r.onPeers(ch => {
    peers = ch.peers;
    const hosts = peers.filter(p => !p.sameTab && p.presence && p.presence.role === 'host' && p.presence.code === code);
    if (!hosts.length) {
      if (hostSeen && !started) waiting('The host went quiet', 'Your score is safe on this device. Stay here and the game picks up when the host reconnects.');
      return;
    }
    hostSeen = true;
    const host = hosts[0], st = host.presence;
    refresh();
    if (st.seq === lastSeq) return;
    lastSeq = st.seq;
    handle(st, host.updatedAt);
  });
  sessionCleanup.push(() => { alive = false; clearTimeout(waitTimer); unsub(); timer && timer.stop(); ticker && ticker.remove(); r.leave().catch(() => {}); });
  waiting('You are in', `Room ${code} · waiting for the host to start.`);

  function mode() { return LIVE_MODES[lastState.mode] ? lastState.mode : 'classic'; }
  function rows() {
    const out = peers.filter(p => !p.sameTab && p.presence && (p.presence.role === 'player' || (p.presence.role === 'host' && p.presence.plays && p.presence.code === code)))
      .map(p => rowFrom(p.presence, p.peer));
    out.push(rowFrom(me, 'me'));
    return out.sort(liveSort(mode()));
  }
  function refresh() {
    if (ticker) ticker.update(rows(), mode(), num(lastState.n), 'me');
    view && view.update();
    if (rankEl) {
      const k = rows().sort((a, b) => b.score - a.score), pos = k.findIndex(x => x.key === 'me') + 1;
      const mv = rankBefore && pos ? rankBefore - pos : 0;
      rankEl.textContent = pos ? `You are ${ordinal(pos)} of ${k.length}${mv > 0 ? ` · up ${mv}` : mv < 0 ? ` · down ${-mv}` : ''}` : '';
    }
  }
  function reactBar() {
    let lastT = 0;
    return h('div', { class: 'reacts', 'aria-label': 'Send a reaction to the host screen' }, h('span', { class: 'mono muted' }, 'React'), REACTIONS.map(([k, label]) => {
      const b = h('button', { class: 'react-btn', type: 'button' }, label);
      b.addEventListener('click', () => {
        const t = Date.now(); if (t - lastT < 1500) return; lastT = t;
        me.react = { k, t }; sendMe(); Sound.fx('stamp');
        b.classList.add('sent'); setTimeout(() => b.classList.remove('sent'), 600);
      });
      return b;
    }));
  }
  function teamPicker() {
    if (mode() !== 'teams') return null;
    if (!me.team) { me.team = teamOf(null, nick + code); sendMe(); }
    const wrap = h('div', { class: 'row team-pick' });
    const paint = () => wrap.replaceChildren(...['a', 'b'].map(t => {
      const b = h('button', { class: 'pick team-' + t, type: 'button', 'aria-pressed': String(me.team === t) }, h('b', {}, TEAMS[t]));
      b.addEventListener('click', () => { me.team = t; sendMe(); Sound.fx('key'); paint(); });
      return b;
    }));
    paint();
    return h('div', {}, h('p', { class: 'mono legend' }, 'Your team'), wrap);
  }

  function waiting(title, text) {
    rankEl = null; view = null;
    const m = LIVE_MODES[mode()];
    if (!waitExtras) waitExtras = h('div', { class: 'wait-grid' },
      h('div', {}, h('h3', {}, 'Warm up'), warmupBox()),
      h('div', {}, h('h3', {}, 'Quick review'), conceptRotator(null, { every: 10000 }).el));
    show([h('section', { class: 'panel wide' }, h('p', { class: 'kicker' }, `${m.name} · room ${code} · ${nick}`), h('h2', {}, title), h('p', { class: 'deck' }, text),
      teamPicker(),
      h('div', { class: 'waiting' }, h('span', { class: 'dot live' }), h('span', { class: 'mono' }, `${fmt(me.score)} points so far`)), m.self ? null : reactBar(),
      started ? null : waitExtras)], { leave: 'Leave the room' });
  }
  function doneWaiting() {
    ticker && ticker.remove(); ticker = null;
    const list = h('div');
    show([h('section', { class: 'panel wide' }, h('p', { class: 'kicker' }, `${LIVE_MODES[mode()].name} · room ${code}`),
      h('h2', {}, mode() === 'survival' ? `Out on round ${me.round}` : 'You finished'),
      h('p', { class: 'deck' }, `${fmt(me.score)} points. The results appear here when everyone is done.`), list)], { leave: 'Leave the room' });
    view = { update() { list.replaceChildren(progressRows(rows(), mode(), num(lastState.n), 'me')); } };
    view.update();
  }
  function startSelf(st) {
    if (started) return; started = true;
    clearTimeout(waitTimer);
    ticker = rivalsTicker(); refresh();
    const publish = () => { sendMe(); refresh(); };
    if (st.mode === 'race') {
      const queue = (Array.isArray(st.order) ? st.order : []).map(qById).filter(Boolean);
      raceRunner({ queue, diff: st.diff, state: me, publish, leave: 'Leave the room', onDone: doneWaiting });
    } else {
      runPresses({ seed: String(st.seed || code), diff: st.diff, noPause: true,
        onUpdate: S => { me.score = S.score; me.lives = S.lives; me.round = S.round; publish(); },
        onOver: S => { me.score = S.score; me.round = S.round; me.lives = 0; me.out = true; me.finished = true; publish(); Career.addXp(xpForScore(S.score)); doneWaiting(); } });
    }
  }
  function file(i, q, a, timedOut) {
    if (answered === i) return;
    answered = i; timer && timer.stop();
    myA = a; myRes = Engine.grade(q, a);
    mySc = Engine.points(myRes.part, timedOut ? 0 : timer.frac(), me.streak);
    const pen = (DIFFICULTY[lastState.diff] || {}).penalty;
    if (pen && myRes.part === 0) mySc.pts = -Math.min(pen, me.score);
    me.score += mySc.pts; me.streak = mySc.streak; best = Math.max(best, me.streak);
    me.last = i; me.ok = myRes.part === 1; me.half = myRes.part > 0 && myRes.part < 1; me.pts = mySc.pts;
    me.ans = typeof a === 'string' ? a : null;
    me.ms = me.ok && !timedOut ? Math.round(timer.elapsed()) : null;
    sendMe();
    ctrl.lock();
    ui.score.textContent = fmt(me.score);
    ui.note.replaceChildren(h('div', { class: 'waiting', style: 'margin:0' }, h('span', { class: 'dot live' }), h('span', {}, timedOut ? 'Time is up. Waiting for the answer' : 'Sent. Waiting for the others')));
    ui.note.hidden = false;
  }
  function mount(i, interactive, deadline) {
    const q = qById((lastState.order || [])[i]);
    if (!q) return null;
    const desk = deskOf(q.desk);
    ui = playShell({ desk, counter: `${i + 1} / ${num(lastState.n, 40)}` });
    ui.score.textContent = fmt(me.score); ui.streak.textContent = me.streak;
    ctrl = renderQuestion(q, { interactive, diff: lastState.diff, onSubmit: a => file(i, q, a, false) });
    ui.galley.append(ctrl.el, ui.note);
    show(ui.nodes, { leave: 'Leave the room', keys: 'play' });
    mounted = i;
    if (interactive) timer = startTimer(deskTime(desk) * 1000, deadline, ui.bar, ui.timeLabel, () => { const a = ctrl.partial(); ctrl.lock(); file(i, q, a, true); });
    else { ui.bar.firstChild.style.transform = 'scaleX(0)'; ui.timeLabel.textContent = 'Answer revealed'; }
    return q;
  }
  function handle(st, at) {
    lastState = st;
    clearTimeout(waitTimer);
    const i = num(st.i, -1);
    if (st.phase === 'lobby') return waiting('You are in', `Room ${code} · ${LIVE_MODES[mode()].name} · waiting for the host to start.`);
    if (st.phase === 'final') return finalScreen();
    if ((st.phase === 'race' && st.mode === 'race') || (st.phase === 'survival' && st.mode === 'survival')) return startSelf(st);
    if (st.phase === 'question') {
      if (mounted === i) return;
      timer && timer.stop();
      rankBefore = rows().sort((a, b) => b.score - a.score).findIndex(x => x.key === 'me') + 1;
      const deadline = num(at, Date.now()) + num(st.endsIn, 0);
      if (deadline - Date.now() < 1000) { mount(i, false); answered = i; myA = null; myRes = { part: 0 }; mySc = Engine.points(0, 0, 0); me.streak = 0; return; }
      mount(i, true, deadline);
      return;
    }
    if (st.phase === 'reveal') {
      let q = qById((st.order || [])[i]);
      if (mounted !== i) { q = mount(i, false); answered = -2; }
      if (!q || !ctrl) return;
      if (answered !== i && answered !== -2) file(i, q, ctrl.partial(), true);
      const res = answered === -2 ? null : myRes;
      ctrl.reveal(answered === -2 ? null : myA, res);
      const good = res && res.part === 1;
      Sound.fx(good ? 'ok' : 'bad'); Sound.buzz(good ? 20 : [40, 40, 40]);
      if (good && mySc) popPoints(ui.score, `+${mySc.pts}`);
      ui.streak.textContent = me.streak;
      rankEl = h('p', { class: 'mono rank-line' });
      const notes = res ? noteFor(q, res, mySc || { pts: 0 }, myA == null) : [h('div', {}, h('p', { class: 'verdict' }, 'You joined mid-question'), h('p', { class: 'why', html: '<b>Why.</b> ' + q.why }))];
      ui.note.replaceChildren(...notes, h('div', {}, rankEl, h('p', { class: 'mono', style: 'margin:4px 0 12px' }, 'The host moves to the next question'), reactBar()));
      ui.note.hidden = false;
      refresh();
    }
  }
  function finalScreen() {
    timer && timer.stop(); ticker && ticker.remove(); ticker = null; view = null;
    const all = rows();
    const pos = all.findIndex(x => x.key === 'me') + 1;
    Career.unlock('live');
    if (!LIVE_MODES[mode()].self) Career.addXp(xpForScore(me.score));
    if (mode() === 'teams') Career.unlock('teams');
    Sound.fx('win');
    show(resultsCard({ mode: mode(), code, rows: all, youKey: 'me', n: num(lastState.n) }).concat(
      h('p', { class: 'mono', style: 'margin-top:16px' }, `You finished ${ordinal(pos || all.length)} · ${fmt(me.score)} points${best ? ` · best streak ${best}` : ''}`),
      h('div', { class: 'row', style: 'margin-top:16px' }, btn('Leave the room', goHome, 'btn ghost'))), { leave: 'Leave the room' });
    const won = mode() === 'teams' ? (() => { const tt = teamTotals(all); return tt.find(x => x.t === me.team).avg > tt.find(x => x.t !== me.team).avg; })() : pos === 1;
    if (won) confetti();
  }
}
