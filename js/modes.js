/* ---------- Career: XP, ranks, stats, achievements, hall of fame (stored in this browser) ---------- */
const Career = {
  data: Object.assign({ xp: 0, games: 0, answered: 0, correct: 0, since: todayKey(), perDesk: {}, best: { solo: 0, presses: 0, round: 0 },
    ach: {}, gallery: {}, hof: [], daily: { last: null, streak: 0, best: 0, scores: {} }, seen: {} }, Store.get('career', {})),
  save() { Store.set('career', this.data); },
  unlock(id) {
    if (this.data.ach[id]) return false;
    const a = ACHIEVEMENTS.find(x => x.id === id); if (!a) return false;
    this.data.ach[id] = todayKey(); this.data.xp += 50; this.save();
    Sound.fx('unlock'); toast(`Achievement · ${a.name}`, `${a.desc} · +50 XP`);
    return true;
  },
  addXp(n) { const before = rankFor(this.data.xp); this.data.xp += n; this.save(); const after = rankFor(this.data.xp); if (after.i > before.i) toast(`New rank · ${after.name}`, 'Your player card has been updated', 'award'); return { before, after }; },
  recordGame({ mode, name, log, score, best, lifelines = 0, full = false }) {
    const d = this.data;
    d.games++;
    log.forEach(l => { const k = d.perDesk[l.q.desk] || (d.perDesk[l.q.desk] = { r: 0, t: 0 }); k.t++; d.answered++; if (l.part === 1) { k.r++; d.correct++; } });
    const right = log.filter(l => l.part === 1).length, pct = log.length ? right / log.length : 0;
    if (mode !== 'teams') {
      d.best.solo = Math.max(d.best.solo, score);
      d.hof.push({ name, score, pct: Math.round(pct * 100), date: todayKey(), label: mode === 'daily' ? 'Daily' : mode === 'corrections' ? 'Retry' : full ? 'Full game' : 'Practice' });
      d.hof.sort((a, b) => b.score - a.score); d.hof = d.hof.slice(0, 10);
    }
    const xp = xpForScore(score);
    const ranks = this.addXp(xp);
    const hr = new Date().getHours();
    this.unlock('first');
    if (DESKS.some(dk => { const ls = log.filter(l => l.q.desk === dk.id); return ls.length === 10 && ls.every(l => l.part === 1); })) this.unlock('clean-desk');
    if (full && right === 40) this.unlock('spotless');
    if (best >= 10) this.unlock('streak10');
    if (log.some(l => l.part === 1 && l.ms != null && l.ms < 3000)) this.unlock('quick');
    if (full && !lifelines && pct >= 0.8) this.unlock('unaided');
    if (hr >= 22 || hr < 5) this.unlock('night');
    if (mode === 'teams') this.unlock('teams');
    this.save();
    return { xp, ...ranks };
  },
  recordDaily(score) {
    const dd = this.data.daily, key = todayKey();
    if (dd.last !== key) { dd.streak = dd.last && dayDiff(dd.last, key) === 1 ? dd.streak + 1 : 1; dd.last = key; }
    dd.best = Math.max(dd.best, dd.streak); dd.scores[key] = Math.max(dd.scores[key] || 0, score);
    this.save();
    if (dd.streak >= 3) this.unlock('daily3');
  },
  collect(sceneId) {
    const g = this.data.gallery; const isNew = !g[sceneId]; g[sceneId] = (g[sceneId] || 0) + 1; this.save();
    if (SCENE_IDS.every(id => g[id])) this.unlock('gallery');
    return isNew;
  },
  reset() { this.data = { xp: 0, games: 0, answered: 0, correct: 0, since: todayKey(), perDesk: {}, best: { solo: 0, presses: 0, round: 0 }, ach: {}, gallery: {}, hof: [], daily: { last: null, streak: 0, best: 0, scores: {} }, seen: {} }; this.save(); }
};
const playerName = () => Store.get('name', '') || '';

/* ---------- Play shell ---------- */
function progressStrip(queue, idx) {
  const strip = h('div', { class: 'strip', 'aria-label': `Question ${idx + 1} of ${queue.length}` });
  queue.forEach((q, i) => strip.append(h('i', { class: (i === idx ? 'now ' : '') + (i > 0 && queue[i - 1].desk !== q.desk ? 'gap' : '') })));
  return strip;
}
function playShell({ desk, counter, scoreLabel = 'Score', turnStrip = null, streak = true, strip = null, tools = null }) {
  const ref = {};
  ref.score = h('b', { 'data-v': 0 }, '0');
  ref.streak = h('b', {}, '0');
  ref.bar = h('div', { class: 'timer', role: 'presentation' }, h('i'));
  ref.timeLabel = h('span', { class: 'time-pill' }, '');
  ref.galley = h('article', { class: 'galley', 'data-desk': desk.id, 'aria-live': 'polite' });
  ref.note = h('div', { class: 'note', hidden: true, role: 'status' });
  ref.strip = strip;
  setTimeout(() => dockNote(ref.note), 0);
  ref.nodes = [
    h('div', { class: 'hud', 'data-desk': desk.id },
      h('div', { class: 'hud-left' },
        h('span', { class: 'part-badge' }, h('span', { class: 'part-num sm' }, String(desk.n)), h('span', { class: 'hud-desk' }, desk.name)),
        h('span', { class: 'hud-count' }, h('span', { class: 'sr-only' }, 'Question '), counter)),
      h('div', { class: 'hud-right' },
        streak ? h('div', { class: 'stat streak-stat' }, icon('flame'), h('span', { class: 'sr-only' }, 'Streak'), ref.streak) : null,
        h('div', { class: 'stat score-stat' }, h('span', { class: 'mono' }, scoreLabel), ref.score))),
    strip, turnStrip,
    h('div', { class: 'timer-row', 'data-desk': desk.id }, ref.bar, ref.timeLabel),
    ref.galley,
    tools ? h('div', { class: 'tools-row' }, tools) : null
  ];
  return ref;
}

function heat(el, n, bump = true) {
  const c = el.parentNode; if (!c) return;
  c.classList.toggle('hot', n >= 3);
  if (bump && n > 0 && !Settings.calm) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
}
function noteFor(q, res, sc, timedOut, extra) {
  const full = res.part === 1, half = res.part > 0 && res.part < 1;
  const label = full ? 'Correct' : timedOut ? 'Time is up' : half ? 'Half right' : 'Not quite';
  const stamp = h('span', { class: 'stamp ' + (full ? 'ok' : half ? 'half' : 'bad') }, label);
  const title = full ? `+${sc.pts} points` : sc.pts < 0 ? `−${-sc.pts} points` : half ? `+${sc.pts || 50} points for finding the error` : 'No points this time';
  const detail = full ? `100 base · ${sc.speed} speed${sc.bonus ? ` · ${sc.bonus} streak` : ''}${sc.mult > 1 ? ' · double points' : ''}` : null;
  return [h('div', { class: 'note-main' },
    h('div', { class: 'note-head' },
      h('span', { class: 'note-icon' }, icon(full ? 'check' : half ? 'half' : timedOut ? 'clock' : 'x')),
      h('div', {}, h('p', { class: 'verdict' }, stamp), h('p', { class: 'note-pts' }, title, detail ? h('span', { class: 'note-meta' }, ` · ${detail}`) : null))),
    extra ? h('p', { class: 'note-extra' }, extra) : null,
    !full ? h('p', { class: 'note-answer' }, 'Answer: ', h('b', { class: 'ok-text' }, Engine.correctText(q))) : null,
    h('p', { class: 'why', html: q.why }),
    !full ? topicReviewButton(q) : null)];
}

/* ---------- Desk interstitial with a practice line the first time ---------- */
function interstitial(desk, onGo, sub) {
  const go = btn("Start this part", () => { Sound.fx('key'); onGo(); }, 'btn btn-xl', null, 'right');
  go.dataset.next = '1';
  const first = !Career.data.seen[desk.id];
  let practice = null;
  if (first) {
    const ex = EXAMPLES[desk.id];
    const note = h('div', { class: 'note inline', hidden: true });
    const ctrl = renderQuestion(ex, { onSubmit: a => { const res = Engine.grade(ex, a); ctrl.reveal(a, res); Sound.fx(res.part === 1 ? 'ok' : 'bad');
      note.replaceChildren(h('div', { class: 'note-main' }, h('div', { class: 'note-head' }, h('span', { class: 'note-icon' }, icon(res.part === 1 ? 'check' : 'x')),
        h('div', {}, h('p', { class: 'verdict' }, h('span', { class: 'stamp ' + (res.part === 1 ? 'ok' : 'bad') }, res.part === 1 ? 'That is how it works' : 'Close. Here is the answer')))), h('p', { class: 'why', html: ex.why })));
      note.hidden = false; go.focus(); } });
    practice = h('div', { class: 'practice' }, h('p', { class: 'eyebrow' }, 'Try one first · not scored'), h('article', { class: 'galley small', 'data-desk': desk.id }, ctrl.el, note));
    Career.data.seen[desk.id] = true; Career.save();
  }
  show([h('section', { class: 'interstitial', 'data-desk': desk.id },
    h('div', { class: 'inter-head' },
      h('span', { class: 'inter-num' }, String(desk.n)),
      h('div', {}, h('p', { class: 'eyebrow' }, `Part ${desk.n} of 4 · ${desk.cat}`), h('h2', { class: 'big' }, desk.name))),
    h('p', { class: 'deck' }, desk.brief),
    h('div', { class: 'inter-facts' },
      h('span', {}, icon('clock'), `${deskTime(desk)} seconds per question`),
      sub ? sub.split(' · ').map(x => h('span', {}, icon('users'), x)) : null),
    h('p', { class: 'inter-tip' }, icon('bulb'), cap(FORECAST[desk.id].replace(/^[^:]+: /, ''))),
    practice || h('div', { class: 'inter-review' }, conceptRotator(desk.id, { every: 8000 }).el), h('div', { class: 'row' }, go))], { keys: 'play' });
  if (!first) go.focus();
}

/* ---------- Local game: solo, daily, corrections and teams ---------- */
function playLocal(cfg) {
  const { mode, names, queue, steals = false, doubleFinal = false } = cfg;
  const teams = mode === 'teams';
  const help = DIFFICULTY[Settings.difficulty].help;
  const players = names.map(name => ({ name, score: 0, streak: 0, best: 0, log: [], life: { half: help ? 1 : 0, time: help ? 1 : 0, skip: help ? 1 : 0 }, used: 0 }));
  const lastDesk = queue[queue.length - 1].desk;
  const S = { i: 0, lastDesk: null, marks: [] };
  sessionCleanup.push(() => document.removeEventListener('visibilitychange', onHide));
  let pauseFn = null;
  function onHide() { if (document.hidden && pauseFn) pauseFn(true); }
  document.addEventListener('visibilitychange', onHide);
  next();

  function next() {
    if (S.i >= queue.length) return results();
    const q = queue[S.i];
    if (q.desk !== S.lastDesk) { S.lastDesk = q.desk; return interstitial(deskOf(q.desk), ask, [teams ? 'teams take turns' : '', teams && doubleFinal && q.desk === lastDesk ? 'double points in this part' : ''].filter(Boolean).join(' · ')); }
    ask();
  }

  function turnStrip(active, steal = -1) {
    if (!teams) return null;
    return h('div', { class: 'turn', role: 'list', 'aria-label': 'Scoreboard' }, players.map((p, k) =>
      h('div', { class: k === active ? 'is-on' : k === steal ? 'is-steal' : '', role: 'listitem' },
        h('span', { class: 'mono' }, k === active ? `Playing · ${p.name}` : k === steal ? `Stealing · ${p.name}` : p.name), h('b', {}, fmt(p.score)))));
  }
  function stripEl() {
    const s = progressStrip(queue, S.i);
    S.marks.forEach((m, i) => s.children[i] && s.children[i].classList.add(m));
    return s;
  }

  function ask() {
    const q = queue[S.i];
    const desk = deskOf(q.desk);
    const pi = teams ? S.i % players.length : 0;
    const p = players[pi];
    const mult = teams && doubleFinal && q.desk === lastDesk ? 2 : 1;
    const toolBtns = {};
    const tools = h('div', { class: 'tools' });
    const ui = playShell({ desk, counter: `${S.i + 1} / ${queue.length}`, scoreLabel: teams ? p.name : 'Score', turnStrip: turnStrip(pi), strip: stripEl(), tools });
    ui.score.dataset.v = p.score; ui.score.textContent = fmt(p.score); ui.streak.textContent = p.streak; heat(ui.streak, p.streak, false);
    show(ui.nodes, { keys: 'play' });
    const total = deskTime(desk) * 1000;
    let finished = false, hinted = false;
    const ctrl = renderQuestion(q, { onSubmit: a => finish(a, false) });
    const cover = h('div', { class: 'cover', hidden: true });
    ui.galley.append(ctrl.el, ui.note, cover);
    if (mult > 1) ui.galley.prepend(h('p', { class: 'chip-line mono' }, 'Double points'));
    const timer = startTimer(total, Date.now() + total, ui.bar, ui.timeLabel, () => { const a = ctrl.partial(); ctrl.lock(); finish(a, true); });
    cleanup.push(() => timer.stop());

    const tool = (id, label, ic, title, run, enabled) => {
      const b = h('button', { class: 'tool', type: 'button', title, 'aria-label': title, disabled: !enabled }, icon(ic), h('span', {}, label));
      b.addEventListener('click', () => { if (finished || timer.paused) return; run(b); });
      toolBtns[id] = b; return b;
    };
    tools.append(
      tool('half', '50/50', 'half', `Remove half the wrong options (${p.life.half} left)`, b => { p.life.half--; p.used++; b.disabled = true; ctrl.halve(); Sound.fx('stamp'); }, p.life.half > 0),
      tool('time', '+10 s', 'clock', `Add ten seconds (${p.life.time} left)`, b => { p.life.time--; p.used++; b.disabled = true; timer.extend(10000); Sound.fx('stamp'); }, p.life.time > 0),
      tool('skip', 'Skip', 'skip', `Skip this question without breaking your streak (${p.life.skip} left)`, b => { p.life.skip--; p.used++; b.disabled = true; ctrl.lock(); finish(null, false, true); }, p.life.skip > 0),
      tool('hint', 'Rule card', 'book', help ? 'Open the rule card for this part (costs 25 points)' : 'Hints are off at this difficulty', () => {
        if (!hinted) { hinted = true; p.score = Math.max(0, p.score - 25); tweenNumber(ui.score, p.score); popPoints(ui.score, '−25', false); }
        timer.pause(); dialog(RULES[q.desk].title, ruleCard(q.desk), [{ label: 'Back to the question', run: () => {} }]);
        const resume = () => { if (!document.querySelector('.scrim')) { timer.resume(); } else setTimeout(resume, 150); };
        setTimeout(resume, 150);
      }, help),
      Speech.ok ? tool('listen', 'Listen', 'vol', 'Read the sentence aloud', () => Speech.say(ctrl.spoken()), true) : null,
      tool('pause', 'Pause', 'pause', 'Pause the clock', () => pauseFn(), true)
    );
    if (Settings.readAloud) setTimeout(() => Speech.say(ctrl.spoken()), 300);

    pauseFn = (auto = false) => {
      if (finished || timer.paused) return;
      timer.pause(); Speech.stop();
      const resume = btn('Resume', () => { cover.hidden = true; timer.resume(); }, 'btn', 'play');
      resume.dataset.next = '1';
      cover.replaceChildren(h('div', {}, h('p', { class: 'kicker' }, auto ? 'Paused while you were away' : 'Paused'), h('h3', {}, 'Taking a break'), h('p', { class: 'why' }, 'The sentence is hidden while the clock is stopped.'), h('div', { class: 'row' }, resume, btn('Leave the game', goHome, 'btn ghost'))));
      cover.hidden = false; resume.focus();
    };
    cleanup.push(() => { pauseFn = null; });

    function finish(a, timedOut, skipped = false) {
      if (finished) return; finished = true;
      timer.stop(); Speech.stop();
      Object.values(toolBtns).forEach(b => b && (b.disabled = true));
      const ms = timer.elapsed();
      const res = skipped ? { part: 0 } : Engine.grade(q, a);
      let sc = Engine.points(res.part, timedOut ? 0 : timer.frac(), p.streak);
      if (skipped) sc = { pts: 0, streak: p.streak, speed: 0, bonus: 0 };
      sc.pts *= mult; sc.mult = mult;
      const penalty = DIFFICULTY[Settings.difficulty].penalty || 0;
      if (penalty && !skipped && res.part === 0) sc.pts = -Math.min(penalty, p.score);
      if (teams && steals && !skipped && res.part < 1 && players.length > 1) return steal(a, res, timedOut, sc);
      settle(a, res, sc, timedOut, skipped, ms);
    }

    function steal(a0, res0, timedOut0, sc0) {
      const si = (pi + 1) % players.length, sp = players[si];
      p.streak = 0;
      p.log.push({ q, a: a0, part: res0.part, pts: sc0.pts, ms: null });
      p.score += sc0.pts;
      const old = screen.querySelector('.turn'); if (old) old.replaceWith(turnStrip(pi, si));
      Sound.fx('level'); shake(ui.galley);
      const ctrl2 = renderQuestion(q, { onSubmit: a => done(a, false) });
      ctrl.el.replaceWith(ctrl2.el);
      ui.galley.prepend(h('p', { class: 'chip-line mono steal' }, `Steal · ${sp.name} answers for half points`));
      const t2 = startTimer(10000, Date.now() + 10000, ui.bar, ui.timeLabel, () => { const a = ctrl2.partial(); ctrl2.lock(); done(a, true); });
      cleanup.push(() => t2.stop());
      function done(a, to) {
        t2.stop();
        const r = Engine.grade(q, a);
        const won = r.part === 1;
        const pts = won ? 50 * mult : 0;
        sp.score += pts;
        ctrl2.reveal(a, r);
        Sound.fx(won ? 'ok' : 'bad'); Sound.buzz(won ? 20 : [40, 40, 40]);
        if (won) popPoints(ui.score, `+${pts}`); else shake(ui.galley);
        S.marks[S.i] = won ? 'half' : 'bad';
        wrapUp(noteFor(q, { part: won ? 1 : 0 }, { pts, speed: 0, bonus: 0, mult: 1 }, to, won ? `${sp.name} stole it` : `Nobody got this one`).map(x => x), true);
        const strip = screen.querySelector('.turn'); if (strip) strip.replaceWith(turnStrip(pi));
      }
    }

    function settle(a, res, sc, timedOut, skipped, ms) {
      p.score += sc.pts; p.streak = sc.streak; p.best = Math.max(p.best, p.streak);
      p.log.push({ q, a, part: res.part, pts: sc.pts, ms: res.part === 1 ? ms : null, skipped });
      ctrl.reveal(a, res);
      const good = res.part === 1;
      Sound.fx(good ? 'ok' : 'bad'); Sound.buzz(good ? 20 : [40, 40, 40]);
      if (sc.pts > 0) popPoints(ui.score, `+${sc.pts}`);
      else if (sc.pts < 0) { popPoints(ui.score, `−${-sc.pts}`, false); shake(ui.galley); }
      else if (!skipped) shake(ui.galley);
      tweenNumber(ui.score, p.score); ui.streak.textContent = p.streak; heat(ui.streak, p.streak);
      S.marks[S.i] = good ? 'ok' : res.part > 0 ? 'half' : 'bad';
      if (ui.strip && ui.strip.children[S.i]) ui.strip.children[S.i].classList.add(S.marks[S.i]);
      const extra = skipped ? 'Skipped · streak kept' : p.streak >= 5 && good ? `On a roll · ${p.streak} in a row` : null;
      wrapUp(noteFor(q, skipped ? { part: 0 } : res, sc, timedOut, extra), false);
    }

    function wrapUp(noteNodes) {
      const last = S.i === queue.length - 1;
      const nextBtn = btn(last ? 'See my results' : 'Next question', () => { Sound.fx('key'); S.i++; next(); }, 'btn', null, 'right');
      nextBtn.dataset.next = '1';
      ui.note.replaceChildren(...noteNodes, h('div', {}, nextBtn));
      ui.note.hidden = false;
      if (teams) { tweenNumber(ui.score, p.score); }
      nextBtn.focus({ preventScroll: true });
      ui.note.scrollIntoView({ block: 'nearest', behavior: Settings.calm ? 'auto' : 'smooth' });
    }
  }

  function results() {
    pauseFn = null;
    const again = () => playLocal({ ...cfg, queue: reshuffle(queue) });
    if (teams) {
      players.forEach(pl => Career.recordGame({ mode: 'teams', name: pl.name, log: pl.log, score: pl.score, best: pl.best }));
      return teamResults(players, again);
    }
    const pl = players[0];
    const career = Career.recordGame({ mode, name: pl.name, log: pl.log, score: pl.score, best: pl.best, lifelines: pl.used, full: queue.length === 40 });
    if (mode === 'daily') Career.recordDaily(pl.score);
    frontPage(pl, { mode, again, career });
  }
}
function reshuffle(queue) {
  const desks = [...new Set(queue.map(q => q.desk))];
  const out = desks.flatMap(d => { const qs = queue.filter(q => q.desk === d); return queue.__shuffled ? shuffle(qs) : qs; });
  out.__shuffled = queue.__shuffled;
  return out;
}

/* ---------- Results ---------- */
const FORECAST = {
  pos: 'Word types: check what each word is doing in this sentence, not what it usually is.',
  tense: 'Time travel: find the helpers first. Had, have been and will have tell you the tense.',
  voice: 'Voice swap: keep the tense, move the object to the front, add the past participle.',
  proof: 'Spot the error: read the sentence twice, once for meaning and once for agreement.'
};
function miniMast(label = 'Results') {
  return [h('div', { class: 'res-top' }, h('span', { class: 'res-logo', html: inkySvg() }), h('b', {}, 'The Daily Clause'), h('span', { class: 'mono' }, label))];
}
function deskReport(log) {
  const rows = DESKS.filter(d => log.some(l => l.q.desk === d.id)).map(d => {
    const items = log.filter(l => l.q.desk === d.id);
    const right = items.filter(l => l.part === 1).length;
    return { d, right, total: items.length, pts: items.reduce((s, l) => s + l.pts, 0) };
  });
  const best = rows.reduce((a, b) => (b.right / b.total > a.right / a.total ? b : a), rows[0]);
  const worst = rows.reduce((a, b) => (b.right / b.total < a.right / a.total ? b : a), rows[0]);
  const el = h('div', { class: 'part-bars' }, rows.map((r, i) => h('div', { class: 'bar-row', 'data-desk': r.d.id, style: `--i:${i}` },
    h('span', { class: 'bar-name' }, h('span', { class: 'part-num sm' }, String(r.d.n)), r.d.name), h('span', { class: 'mono' }, `${r.right}/${r.total} · ${fmt(r.pts)} pts`),
    h('div', { class: 'bar' }, h('i', { style: `width:${(100 * r.right / r.total).toFixed(1)}%` })))));
  return { el, best, worst };
}
function shortQ(q) {
  if (q.kind === 'find') return `find the ${q.answer} in “${q.text}”`;
  if (q.kind === 'form') return `“${q.text.replace('___', '(' + q.verb + ')')}”`;
  if (q.kind === 'judge') return `choose the correct sentence (${(topicsFor(q)[0] || {}).name || 'errors'})`;
  if (q.desk === 'pos' || q.desk === 'tense') { const p = parseTarget(q.text); return `“${p.target}” in “${p.before}${p.target}${p.after}”`; }
  if (q.desk === 'voice') return `“${q.source}”`;
  return `“${plainProof(q)}”`;
}
function copyButton(label, getText) {
  const b = btn(label, async () => {
    try { await navigator.clipboard.writeText(getText()); b.lastChild.textContent = 'Copied'; }
    catch { dialog('Copy this text', h('pre', { class: 'share-pre' }, getText()), [{ label: 'Done' }]); }
    setTimeout(() => (b.lastChild.textContent = label), 1800);
  }, 'btn ghost', 'copy');
  b.replaceChildren(icon('copy'), h('span', {}, label));
  return b;
}
function frontPage(p, { mode, again, career }) {
  const n = p.log.length, right = p.log.filter(l => l.part === 1).length, pct = right / n;
  const name = p.name || 'Player';
  const stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.4 ? 1 : 0;
  const head = pct >= 0.9 ? `${name} aced it` : pct >= 0.7 ? `Strong game, ${name}` : pct >= 0.4 ? `${name} is getting there` : `${name}, time for a rematch`;
  const rep = deskReport(p.log);
  const missed = p.log.filter(l => l.part < 1);
  const times = p.log.filter(l => l.ms != null).map(l => l.ms);
  const avg = times.length ? (times.reduce((a, b) => a + b, 0) / times.length / 1000).toFixed(1) : null;
  const label = mode === 'daily' ? `Daily challenge · ${todayKey()}` : mode === 'corrections' ? 'Retry round' : 'Results';
  const rk = career.after;
  const scoreEl = h('b', { class: 'res-score', 'data-v': 0 }, '0');
  const playBtn = btn(mode === 'daily' ? 'Play a full game' : 'Play again', mode === 'daily' ? setupSolo : again, 'btn btn-lg', 'again');
  const actions = [playBtn,
    missed.length ? btn(`Retry the ${missed.length} I missed`, () => playLocal({ mode: 'corrections', names: [p.name], queue: missed.map(l => l.q) }), 'btn btn-lg ghost', 'undo') : null,
    copyButton('Copy result', () => shareText({ title: mode === 'daily' ? `The Daily Clause · daily ${todayKey()}` : 'The Daily Clause', date: dateLine(), log: p.log, score: p.score })),
    btn('Home', goHome, 'btn ghost', 'home')];
  Sound.fx('win');
  const tile = (ic, v, l) => h('div', { class: 'res-tile' }, icon(ic), h('b', {}, v), h('span', {}, l));
  show([h('article', { class: 'results grade-' + stars },
    h('section', { class: 'res-hero' },
      h('p', { class: 'eyebrow' }, label),
      h('div', { class: 'stars', 'aria-label': `${stars} of 3 stars` }, [0, 1, 2].map(i => h('span', { class: 'star' + (i < stars ? ' on' : ''), style: `--i:${i}` }, icon('star')))),
      h('div', { class: 'res-inky', html: inkySvg(pct >= 0.4 ? 'happy' : 'sad', 'bob') }),
      h('h2', { class: 'headline' }, head),
      h('p', { class: 'res-score-line' }, scoreEl, h('span', {}, 'points')),
      h('div', { class: 'res-xp' }, h('span', { class: 'rank-badge' }, icon('award'), `+${career.xp} XP · ${rk.name}`),
        h('div', { class: 'meter' }, h('i', { style: `--w:${(rk.frac * 100).toFixed(1)}%` })),
        h('span', { class: 'mono' }, rk.next ? `${fmt(rk.next.xp - Career.data.xp)} XP to ${rk.next.name}` : 'Top rank reached'))),
    h('div', { class: 'res-tiles' },
      tile('target', `${Math.round(pct * 100)}%`, 'accuracy'),
      tile('check', `${right}/${n}`, 'correct'),
      tile('flame', String(p.best), 'best streak'),
      tile('clock', avg ? `${avg} s` : '—', 'per right answer')),
    h('div', { class: 'res-grid' },
      h('section', { class: 'card' }, h('h3', {}, 'By part'), rep.el,
        h('div', { class: 'grid-mini', 'aria-label': 'Result grid' }, p.log.map((l, i) => h('i', { class: l.part === 1 ? 'ok' : l.part > 0 ? 'half' : 'bad', title: deskOf(l.q.desk).name, style: `--i:${i}` }))),
        rep.worst && rep.worst.right < rep.worst.total ? h('div', { class: 'tip' }, icon('bulb'), h('p', {}, FORECAST[rep.worst.d.id])) : null),
      h('section', { class: 'card' }, h('h3', {}, missed.length ? `To review · ${missed.length}` : 'To review'),
        missed.length ? h('ul', { class: 'corr' }, missed.map(l => h('li', { 'data-desk': l.q.desk },
          h('span', { class: 'corr-part' }, deskOf(l.q.desk).name), h('span', { class: 'corr-q' }, shortQ(l.q)), h('span', { class: 'corr-a' }, icon('check'), Engine.correctText(l.q)))))
          : h('p', { class: 'why' }, 'Nothing. Every answer was right.'))),
    h('div', { class: 'res-actions' }, actions))]);
  setTimeout(() => tweenNumber(scoreEl, p.score, 1100), 250);
  if (stars >= 1) confetti();
  playBtn.focus({ preventScroll: true });
}
function standingsList(rows, youKey) {
  return h('ol', { class: 'standings' }, rows.map(r => h('li', { class: r.key && r.key === youKey ? 'you' : '' }, h('span', {}, r.name, r.key && r.key === youKey ? ' (you)' : '', r.move ? h('span', { class: 'mono move' }, r.move) : null), h('b', {}, fmt(r.score)))));
}
function teamResults(players, again) {
  const rows = players.slice().sort((a, b) => b.score - a.score);
  const tie = rows.length > 1 && rows[0].score === rows[1].score;
  const head = tie ? 'Two teams share first place' : `${rows[0].name} wins`;
  Sound.fx('win');
  show([h('article', { class: 'results grade-3' },
    h('section', { class: 'res-hero' }, h('p', { class: 'eyebrow' }, 'Teams · final standings'), h('div', { class: 'res-inky', html: inkySvg('happy', 'bob') }), h('h2', { class: 'headline' }, head),
      podium(rows.map(r => ({ name: r.name, score: r.score })))),
    h('div', { class: 'res-grid' },
      h('section', { class: 'card' }, h('h3', {}, 'Standings'), standingsList(rows.map(r => ({ name: r.name, score: r.score })))),
      h('section', { class: 'card' }, h('h3', {}, 'Accuracy by team'), h('div', { class: 'part-bars' }, rows.map((r, i) => {
        const right = r.log.filter(l => l.part === 1).length;
        return h('div', { class: 'bar-row', style: `--i:${i}` }, h('span', { class: 'bar-name' }, r.name), h('span', { class: 'mono' }, `${right}/${r.log.length} · best streak ${r.best}`),
          h('div', { class: 'bar' }, h('i', { style: `width:${r.log.length ? (100 * right / r.log.length).toFixed(1) : 0}%` })));
      })))),
    h('div', { class: 'res-actions' }, btn('Rematch', again, 'btn btn-lg', 'again'), btn('Home', goHome, 'btn ghost', 'home')))]);
  confetti();
}
function podium(rows) {
  const top = rows.slice(0, 3);
  if (!top.length) return null;
  const order = [1, 0, 2].filter(i => top[i]);
  return h('div', { class: 'podium', 'aria-label': 'Podium' }, order.map(i => h('div', { class: `step s${i + 1}` },
    h('span', { class: 'p-name' }, top[i].name), h('span', { class: 'mono' }, fmt(top[i].score)), h('div', { class: 'block' }, h('b', {}, ordinal(i + 1))))));
}
/* Sticker confetti, once, on finished games */
function confetti() {
  if (Settings.calm) return;
  const layer = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < 46; i++) {
    const s = h('i');
    s.style.left = `${Math.random() * 100}%`;
    s.style.setProperty('--d', `${1.6 + Math.random() * 1.4}s`);
    s.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
    s.style.setProperty('--x', `${Math.random() * 120 - 60}px`);
    s.style.animationDelay = `${Math.random() * 0.4}s`;
    if (i % 7 === 0) s.className = 'red';
    layer.append(s);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 3600);
}

/* ---------- Setup screens ---------- */
const SETS = [
  { id: 'official', title: 'Official 40', sub: 'The project questions', pool: () => QUESTIONS },
  { id: 'bank', title: 'Practice bank', sub: '80 new questions', pool: () => BANK },
  { id: 'variety', title: 'Variety pack', sub: 'New formats: tap the word, fill the gap, pick the sentence', pool: () => VARIETY },
  { id: 'mixed', title: 'Everything', sub: `All ${ALL_QUESTIONS.length}, shuffled`, pool: () => ALL_QUESTIONS },
  { id: 'hard', title: 'Hard only', sub: 'The trickiest items', pool: () => ALL_QUESTIONS.filter(q => q.hard) }
];
/* Chip group: one choice, painted with aria-pressed */
function chipGroup(label, options, current, onPick, cls = '') {
  let val = current;
  const items = options.map(o => {
    const b = h('button', { class: 'choice', type: 'button', 'data-desk': o.desk || null, 'aria-pressed': 'false' },
      o.desk ? h('span', { class: 'dot-c' }) : null, h('span', { class: 'choice-t' }, o.title), h('span', { class: 'choice-n' }, ''));
    b.addEventListener('click', () => { Sound.fx('key'); val = o.id; paint(); onPick(o.id); });
    return { o, b };
  });
  const paint = () => items.forEach(({ o, b }) => b.setAttribute('aria-pressed', String(o.id === val)));
  paint();
  return { el: h('fieldset', { class: 'group ' + cls }, h('legend', { class: 'legend' }, label), h('div', { class: 'choices' }, items.map(x => x.b))), items, paint };
}
function deskPicker(onChange = () => {}) {
  const prefs = SoloPrefs.get();
  let chosen = prefs.part, set = SETS.some(x => x.id === prefs.set) ? prefs.set : 'official';
  const count = d => SETS.find(x => x.id === set).pool().filter(q => d === 'all' || q.desk === d).length;
  const sets = chipGroup('Questions', SETS.map(x => ({ id: x.id, title: x.title })), set, v => { set = v; SoloPrefs.set({ set: v }); Store.set('set', v); paint(); onChange(); }, 'sets');
  const parts = chipGroup('Parts', [{ id: 'all', title: 'All four' }, ...DESKS.map(d => ({ id: d.id, title: d.name, desk: d.id }))], chosen, v => { chosen = v; SoloPrefs.set({ part: v }); paint(); onChange(); }, 'parts');
  const paint = () => {
    sets.items.forEach(({ o, b }) => { b.querySelector('.choice-n').textContent = String(SETS.find(x => x.id === o.id).pool().length); });
    parts.items.forEach(({ o, b }) => { b.querySelector('.choice-n').textContent = String(count(o.id)); });
  };
  paint();
  const shuf = h('input', { type: 'checkbox', checked: prefs.shuffle !== false, class: 'switch' });
  shuf.addEventListener('change', () => { SoloPrefs.set({ shuffle: shuf.checked }); onChange(); });
  return {
    el: [sets.el, parts.el, h('label', { class: 'check toggle-row' }, shuf, h('span', {}, 'Shuffle the questions in each part'))],
    queue: () => buildQueue({ set, part: chosen, shuffle: shuf.checked }),
    summary: () => ({ n: count(chosen), set: SETS.find(x => x.id === set).title })
  };
}
function difficultyPicker(onChange = () => {}) {
  const note = h('p', { class: 'choice-note' }, DIFFICULTY[Settings.difficulty].note);
  const g = chipGroup('Difficulty', Object.entries(DIFFICULTY).map(([k, d]) => ({ id: k, title: d.name })), Settings.difficulty, k => {
    Settings.difficulty = k; saveSettings(); note.textContent = DIFFICULTY[k].note; onChange();
  }, 'diff');
  g.el.append(note);
  return g.el;
}
function setupScreen({ id, ic, eyebrow, title, sub, body, go, summary }) {
  const sum = h('p', { class: 'setup-sum' });
  const paintSum = () => sum.replaceChildren(...summary());
  paintSum();
  const view = show([h('section', { class: `setup t-${id}` },
    h('div', { class: 'setup-head' }, h('span', { class: 'ic-badge lg' }, icon(ic)), h('div', {}, h('p', { class: 'eyebrow' }, eyebrow), h('h1', {}, title), h('p', { class: 'play-sub' }, sub))),
    h('div', { class: 'setup-body' }, body),
    h('div', { class: 'setup-bar' }, sum, go))]);
  return { paintSum, view };
}
function setupSolo() {
  const name = h('input', { class: 'input', id: 'byline', maxlength: '24', placeholder: 'Your name', autocomplete: 'off', value: playerName() });
  let ui;
  const picker = deskPicker(() => ui && ui.paintSum());
  const go = btn('Start', () => {
    const n = name.value.trim().slice(0, 24) || 'Player';
    Store.set('name', n); Sound.fx('key'); endSession();
    playLocal({ mode: 'solo', names: [n], queue: picker.queue() });
  }, 'btn btn-xl btn-sun', 'play');
  ui = setupScreen({ id: 'solo', ic: 'user', eyebrow: 'Solo', title: 'Set up your game', sub: 'Your choices are remembered, so next time Play now starts straight away.',
    body: [h('div', { class: 'field' }, h('label', { for: 'byline' }, 'Playing as'), name), ...picker.el, difficultyPicker(() => ui && ui.paintSum())],
    go, summary: () => { const s = picker.summary(); return [h('b', {}, `${s.n} questions`), ` · ${s.set} · ${DIFFICULTY[Settings.difficulty].name}`]; } });
}
function setupTeams() {
  const defaults = ['Blue team', 'Yellow team', 'Green team', 'Pink team'];
  let count = 2, ui;
  const inputs = defaults.map((d, i) => h('input', { class: 'input team-in ti-' + i, maxlength: '20', value: d, 'aria-label': `Team ${i + 1} name` }));
  const box = h('div', { class: 'team-names' });
  const cnt = chipGroup('How many teams', [2, 3, 4].map(n => ({ id: n, title: `${n} teams` })), count, n => { count = n; paint(); ui && ui.paintSum(); }, 'count');
  const paint = () => box.replaceChildren(...inputs.slice(0, count));
  paint();
  const picker = deskPicker(() => ui && ui.paintSum());
  const steals = h('input', { type: 'checkbox', checked: true, class: 'switch' });
  const dbl = h('input', { type: 'checkbox', checked: true, class: 'switch' });
  const go = btn('Start the game', () => {
    const names = inputs.slice(0, count).map((x, i) => x.value.trim().slice(0, 20) || defaults[i]);
    Sound.fx('key'); endSession();
    playLocal({ mode: 'teams', names, queue: picker.queue(), steals: steals.checked, doubleFinal: dbl.checked });
  }, 'btn btn-xl btn-sun', 'play');
  ui = setupScreen({ id: 'teams', ic: 'users', eyebrow: 'Teams on one screen', title: 'Two to four teams, one projector', sub: 'Teams take turns, one question each. Miss one and the next team can steal it.',
    body: [cnt.el, h('fieldset', { class: 'group' }, h('legend', { class: 'legend' }, 'Team names'), box), ...picker.el,
      h('fieldset', { class: 'group' }, h('legend', { class: 'legend' }, 'House rules'),
        h('label', { class: 'check toggle-row' }, steals, h('span', {}, 'Steals: a missed question passes to the next team for half points, 10 seconds')),
        h('label', { class: 'check toggle-row' }, dbl, h('span', {}, 'The last part counts double'))),
      difficultyPicker(() => ui && ui.paintSum())],
    go, summary: () => { const s = picker.summary(); return [h('b', {}, `${count} teams`), ` · ${s.n} questions · ${DIFFICULTY[Settings.difficulty].name}`]; } });
}
function startDaily() {
  const n = playerName() || 'Player';
  endSession();
  playLocal({ mode: 'daily', names: [n], queue: dailyQueue(todayKey()) });
}

/* ---------- Study, profile, rules, answer key ---------- */
function studyScreen(deskId = 'pos') { learnScreen(deskId); }
function pressPass() {
  const d = Career.data, rk = rankFor(d.xp), name = playerName() || 'Player';
  const edit = btn('Change name', () => {
    const f = nameForm(() => { dlg.close(); profileScreen(); });
    f.querySelector('input').value = playerName();
    const dlg = dialog('Your name', h('div', {}, h('p', { class: 'why' }, 'Shown on your results and in online rooms.'), f), []);
  }, 'chip-btn on-dark', 'edit');
  return h('div', { class: 'pass' },
    h('div', { class: 'pass-photo', html: inkySvg('happy', 'bob') }),
    h('div', { class: 'pass-info' },
      h('p', { class: 'eyebrow' }, 'Player card'),
      h('p', { class: 'pass-name' }, name),
      h('span', { class: 'rank-badge' }, icon('award'), rk.name),
      h('div', { class: 'meter' }, h('i', { style: `--w:${(rk.frac * 100).toFixed(1)}%` })),
      h('p', { class: 'mono' }, rk.next ? `${fmt(d.xp)} XP · ${fmt(rk.next.xp - d.xp)} to ${rk.next.name}` : `${fmt(d.xp)} XP · top rank`),
      edit),
    h('div', { class: 'pass-foot' }, h('span', {}, `Since ${d.since}`), h('span', {}, `${d.games} games`), h('span', {}, `${Object.keys(d.ach).length}/${ACHIEVEMENTS.length} badges`)));
}
function profileScreen() {
  history.replaceState(null, '', '#profile');
  const d = Career.data;
  const acc = d.answered ? Math.round(100 * d.correct / d.answered) : 0;
  const ach = h('div', { class: 'ach-grid' }, ACHIEVEMENTS.map((a, i) => {
    const got = d.ach[a.id];
    return h('div', { class: 'ach' + (got ? ' got' : ''), style: `--i:${i}` }, h('span', { class: 'ach-ic' }, icon(got ? 'award' : 'lock')), h('div', {}, h('b', {}, a.name), h('span', {}, got ? `${a.desc} · ${got}` : a.desc)));
  }));
  const gallery = h('div', { class: 'gallery' }, SCENE_IDS.map(id => {
    const n = d.gallery[id];
    return h('figure', { class: 'g-item' + (n ? '' : ' locked') }, n ? h('div', { class: 'static', html: SCENES[id].svg() }) : h('div', { class: 'g-lock' }, icon('lock')),
      h('figcaption', {}, h('b', {}, n ? SCENES[id].name : 'Not collected'), h('span', { class: 'mono' }, n ? `Seen ${n}×` : 'Lose a round in Rush')));
  }));
  const hof = d.hof.length ? h('div', { class: 'table-wrap' }, h('table', { class: 'key-table' }, h('thead', {}, h('tr', {}, ['#', 'Player', 'Mode', 'Accuracy', 'Score', 'Date'].map(t => h('th', {}, t)))),
    h('tbody', {}, d.hof.map((r, i) => h('tr', {}, h('td', {}, i + 1), h('td', {}, r.name), h('td', {}, r.label), h('td', { class: 'num' }, `${r.pct}%`), h('td', { class: 'num' }, fmt(r.score)), h('td', { class: 'mono' }, r.date))))))
    : h('p', { class: 'why' }, 'No games played on this device yet');
  const reset = btn('Reset progress', () => dialog('Reset all progress', h('p', { class: 'why' }, 'This clears your XP, achievements, gallery, hall of fame and daily streak on this device. It cannot be undone.'),
    [{ label: 'Keep my progress', cls: 'btn ghost' }, { label: 'Reset', cls: 'btn red', run: () => { Career.reset(); profileScreen(); } }]), 'chip-btn', 'again');
  const stat = (ic, label, v, sub) => h('div', { class: 'stat-big' }, h('span', { class: 'ic-badge' }, icon(ic)), h('b', {}, v), h('span', {}, label), h('small', {}, sub));
  show([h('div', { class: 'page profile' },
    h('div', { class: 'profile-top' }, pressPass(),
      h('div', { class: 'stat-cols' },
        stat('target', 'Accuracy', `${acc}%`, `${fmt(d.correct)} of ${fmt(d.answered)} questions`),
        stat('trophy', 'Best game', fmt(d.best.solo), 'points'),
        stat('zap', 'Best Rush', fmt(d.best.presses), `round ${d.best.round}`),
        stat('flame', 'Daily streak', String(d.daily.streak), `best ${d.daily.best}`))),
    h('div', { class: 'two-col' },
      h('section', { class: 'card' }, h('h3', {}, 'Accuracy by part'), h('div', { class: 'part-bars' }, DESKS.map((dk, i) => { const k = d.perDesk[dk.id] || { r: 0, t: 0 }; return h('div', { class: 'bar-row', 'data-desk': dk.id, style: `--i:${i}` }, h('span', { class: 'bar-name' }, h('span', { class: 'part-num sm' }, String(dk.n)), dk.name), h('span', { class: 'mono' }, k.t ? `${Math.round(100 * k.r / k.t)}% · ${k.r}/${k.t}` : 'Not played'), h('div', { class: 'bar' }, h('i', { style: `width:${k.t ? (100 * k.r / k.t).toFixed(1) : 0}%` }))); }))),
      h('section', { class: 'card' }, h('h3', {}, 'Hall of fame on this device'), hof)),
    h('section', { class: 'card' }, h('h3', {}, `Achievements · ${Object.keys(d.ach).length} of ${ACHIEVEMENTS.length}`), ach),
    h('section', { class: 'card' }, h('h3', {}, `Blooper gallery · ${SCENE_IDS.filter(id => d.gallery[id]).length} of ${SCENE_IDS.length}`), gallery),
    h('div', { class: 'foot-links' }, h('span', { class: 'mono' }, 'Progress is saved in this browser only.'), reset))], { tab: 'profile' });
}
function rulesScreen() {
  history.replaceState(null, '', '#rules');
  const row = (a, b) => h('tr', {}, h('td', {}, a), h('td', {}, b));
  show([h('section', { class: 'panel doc' }, h('p', { class: 'eyebrow' }, 'How it works'), h('h2', {}, 'Rules and scoring'),
    h('p', { class: 'deck' }, 'The official game has four parts with ten questions each, and there is a practice bank of 80 more. Every question is timed, and every answer comes with a short explanation.'),
    h('h3', { class: 'sub' }, 'The four parts'),
    h('table', { class: 'score-table' }, DESKS.map(d => h('tr', {}, h('td', {}, h('b', {}, d.name), h('br'), h('span', { class: 'why small' }, d.brief)), h('td', {}, `${d.time} s`)))),
    h('h3', { class: 'sub' }, 'Scoring'),
    h('table', { class: 'score-table' }, [['Correct answer', '100'], ['Speed bonus, scaled by time left', 'up to 50'], ['Streak bonus, for each correct answer in a row before this one', '+20, up to 60'],
      ['Spot the error: error found but wrong correction', '50, streak ends'], ['Wrong answer or time up', '0, streak ends'], ['Legend difficulty: wrong answer', '−50'], ['Best possible question', '210'],
      ['Rule card hint', '−25, once per question'], ['Team steal', '50'], ['Last part in a team game, if switched on', '×2']].map(([a, b]) => row(a, b))),
    h('h3', { class: 'sub' }, 'Lifelines, one of each per game'),
    h('table', { class: 'score-table' }, [['50/50', 'Removes half the wrong options or decoy stickers'], ['+10 s', 'Adds ten seconds to the clock'], ['Skip', 'Moves on without points and keeps your streak']].map(([a, b]) => row(a, b))),
    h('h3', { class: 'sub' }, 'Rush'),
    h('p', { class: 'why' }, 'Five-second grammar microgames, one after another, from a pool of nineteen, seven of them at Cambridge C1 level. Each one has a tutorial with practice and no lives. You start with three ink pots and lose one for every miss. Every five rounds the game gets faster, and every tenth round is a boss round: win it and you get an ink pot back. On Legend it starts two speeds faster.'),
    h('h3', { class: 'sub' }, 'Online'),
    h('table', { class: 'score-table' }, Object.values(LIVE_MODES).map(m => row(m.name, m.sub))),
    h('h3', { class: 'sub' }, 'Difficulty'),
    h('table', { class: 'score-table' }, Object.values(DIFFICULTY).map(d => row(d.name, d.note))))]);
}
function keyScreen() {
  history.replaceState(null, '', '#answer-key');
  const groups = DESKS.map(d => {
    const qs = QUESTIONS.filter(q => q.desk === d.id);
    return h('section', { class: 'card key-group', 'data-desk': d.id }, h('p', { class: 'eyebrow' }, `Part ${d.n} · ${d.cat}`), h('h3', {}, h('span', { class: 'part-num sm' }, String(d.n)), d.name),
      h('table', { class: 'key-table' },
        h('thead', {}, h('tr', {}, h('th', {}, '#'), h('th', {}, 'Question'), h('th', {}, 'Answer'), h('th', { class: 'exp-col' }, 'Why'))),
        h('tbody', {}, qs.map((q, k) => {
          let qText;
          if (q.desk === 'voice') qText = [h('span', { class: 'mono' }, `${q.tense} · ${q.pol} · to ${q.to}`), h('br'), q.source];
          else if (q.desk === 'proof') qText = plainProof(q);
          else { const p = parseTarget(q.text); qText = [p.before, h('b', {}, p.target), p.after]; }
          const pp = parseProof(q.text || '');
          return h('tr', {}, h('td', {}, (d.n - 1) * 10 + k + 1), h('td', {}, qText),
            h('td', { class: 'ans' }, q.desk === 'proof' ? `${pp.tokens[pp.err].t} → ${q.fix}` : Engine.correctText(q)),
            h('td', { class: 'exp exp-col', html: q.why }));
        }))));
  });
  const text = () => DESKS.map(d => `${d.cat.toUpperCase()}\n` + QUESTIONS.filter(q => q.desk === d.id).map((q, k) => {
    const n = (d.n - 1) * 10 + k + 1;
    if (q.desk === 'voice') return `${n}. (${q.tense}, ${q.pol}, to ${q.to}) ${q.source}\n   Answer: ${Engine.correctText(q)}`;
    if (q.desk === 'proof') return `${n}. ${plainProof(q)}\n   Answer: ${plainProof(q, q.fix)}`;
    const p = parseTarget(q.text); return `${n}. ${p.before}[${p.target}]${p.after}\n   Answer: ${Engine.correctText(q)}`;
  }).join('\n')).join('\n\n');
  show([h('div', { class: 'page' }, h('div', { class: 'page-head row spread' },
      h('div', {}, h('p', { class: 'eyebrow' }, 'For the teacher'), h('h1', {}, 'Answer key · 40 questions')), copyButton('Copy as text', text)),
    ...groups)]);
}

/* ---------- Settings and shortcuts ---------- */
function settingsDialog() {
  const toggle = (key, label, sub) => {
    const input = h('input', { type: 'checkbox', checked: !!Settings[key] });
    input.addEventListener('change', () => { Settings[key] = input.checked; saveSettings(); paintSoundBtns(); if (key === 'music' && input.checked && document.querySelector('.presses')) Music.start(); });
    return h('label', { class: 'set-row' }, h('span', {}, h('b', {}, label), sub ? h('span', { class: 'mono muted' }, sub) : null), input);
  };
  const vol = h('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(Settings.volume), 'aria-label': 'Volume' });
  vol.addEventListener('input', () => { Settings.volume = Number(vol.value); saveSettings(); });
  vol.addEventListener('change', () => Sound.fx('ok'));
  const theme = h('div', { class: 'seg' }, [['day', 'Day'], ['night', 'Night']].map(([k, l]) => {
    const b = h('button', { type: 'button', 'aria-pressed': String(Settings.theme === k) }, l);
    b.addEventListener('click', () => { Settings.theme = k; saveSettings(); theme.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
    return b;
  }));
  const diff = h('div', { class: 'seg' }, Object.entries(DIFFICULTY).map(([k, d]) => {
    const b = h('button', { type: 'button', 'aria-pressed': String(Settings.difficulty === k) }, d.name);
    b.addEventListener('click', () => { Settings.difficulty = k; saveSettings(); diff.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
    return b;
  }));
  dialog('Settings', h('div', { class: 'settings' },
    h('p', { class: 'mono legend' }, 'Sound'),
    toggle('sound', 'Sound effects', 'Clicks, bells and pops'),
    toggle('music', 'Music', 'Bouncy loop in Rush'),
    h('label', { class: 'set-row' }, h('span', {}, h('b', {}, 'Volume')), vol),
    toggle('haptics', 'Vibration', 'On phones that support it'),
    h('p', { class: 'mono legend' }, 'Reading'),
    h('div', { class: 'set-row' }, h('span', {}, h('b', {}, 'Theme')), theme),
    toggle('large', 'Large type', 'Bigger text everywhere'),
    toggle('calm', 'Reduce motion', 'No shakes, confetti or animated scenes'),
    Speech.ok ? toggle('readAloud', 'Read sentences aloud', 'Each sentence is spoken when it appears') : null,
    h('p', { class: 'mono legend' }, 'Game'),
    h('div', { class: 'set-row' }, h('span', {}, h('b', {}, 'Difficulty')), diff)), [{ label: 'Done' }]);
}
function shortcutsDialog() {
  const rows = [['1 – 8', 'Choose an option'], ['Enter', 'Next question, or check your sentence'], ['Backspace', 'Remove the last sticker'], ['Esc', 'Pause, or close a window'],
    ['← →', 'Sort or move the tray in Rush'], ['?', 'Show this list']];
  dialog('Keyboard shortcuts', h('table', { class: 'score-table' }, rows.map(([k, v]) => h('tr', {}, h('td', {}, k.split(' ').map(x => (x.length <= 9 && x !== '–' ? h('kbd', { class: 'kc' }, x) : ` ${x} `))), h('td', {}, v)))), [{ label: 'Done' }]);
}
