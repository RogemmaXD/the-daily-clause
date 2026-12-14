/* ---------- Question renderers: pos/tense (choice), voice (type blocks), proof (circle + fix) ---------- */
function renderQuestion(q, { interactive = true, onSubmit = () => {}, shuffleOptions = true, diff } = {}) {
  const root = h('div', { class: 'q q-' + q.desk + (q.kind ? ' q-' + q.kind : '') });
  root.diff = diff || (typeof Settings !== 'undefined' ? Settings.difficulty : 'staff');
  let locked = !interactive;
  const lock = () => { locked = true; root.classList.add('is-locked'); };
  const submit = a => { if (locked) return; lock(); onSubmit(a); };
  const make = q.kind === 'find' ? renderFind : q.right ? renderOptions
    : q.desk === 'voice' ? renderVoice : q.desk === 'proof' ? renderProof : renderChoice;
  const api = make(q, root, submit, () => locked, shuffleOptions);
  if (!interactive) root.classList.add('is-locked');
  return {
    el: root, lock,
    partial: () => (api.partial ? api.partial() : null),
    halve: () => api.halve && api.halve(),
    spoken: () => api.spoken(),
    reveal(a, res) { lock(); api.reveal(a, res); }
  };
}

function choiceButtons(opts, onPick) {
  return opts.map((o, i) => {
    const b = h('button', { class: 'sort', type: 'button', 'data-key': i + 1, 'data-value': o }, h('kbd', {}, i + 1), h('span', {}, cap(o)));
    b.addEventListener('click', () => onPick(o, b));
    return b;
  });
}

/* Word types students mix up most, closest first. Easy shows 4 options, Normal 6, Hard and Legend all 8. */
const POS_CONFUSE = {
  noun: ['verb', 'adjective', 'pronoun', 'adverb', 'determiner', 'preposition', 'conjunction'],
  pronoun: ['determiner', 'noun', 'conjunction', 'adjective', 'adverb', 'preposition', 'verb'],
  verb: ['noun', 'adjective', 'adverb', 'preposition', 'pronoun', 'conjunction', 'determiner'],
  adjective: ['adverb', 'noun', 'verb', 'determiner', 'pronoun', 'preposition', 'conjunction'],
  adverb: ['adjective', 'preposition', 'conjunction', 'verb', 'noun', 'determiner', 'pronoun'],
  preposition: ['conjunction', 'adverb', 'determiner', 'adjective', 'pronoun', 'verb', 'noun'],
  conjunction: ['preposition', 'adverb', 'pronoun', 'determiner', 'verb', 'adjective', 'noun'],
  determiner: ['pronoun', 'adjective', 'adverb', 'preposition', 'noun', 'conjunction', 'verb']
};
const POS_COUNT = { cub: 4, staff: 6, chief: 8, legend: 8 };
function posOptions(answer, diff, doShuffle = true) {
  const n = POS_COUNT[diff] || 8;
  if (n >= 8) return POS;
  const keep = new Set([answer, ...(POS_CONFUSE[answer] || []).slice(0, n - 1)]);
  const list = POS.filter(p => keep.has(p));
  return doShuffle ? list : list;
}

function renderChoice(q, root, submit, isLocked, shuffleOptions) {
  const p = parseTarget(q.text);
  root.append(
    h('p', { class: 'instr mono' }, q.desk === 'pos' ? 'What type of word is the highlighted one' : 'Name the tense of the highlighted verb phrase'),
    h('p', { class: 'sentence' }, p.before, h('span', { class: 'target' }, p.target), p.after)
  );
  const opts = q.desk === 'pos' ? posOptions(q.answer, root.diff, shuffleOptions) : (shuffleOptions ? shuffle(q.options) : q.options);
  const btns = choiceButtons(opts, (o, b) => { if (isLocked()) return; Sound.fx('key'); b.classList.add('is-picked'); submit(o); });
  root.append(h('div', { class: 'case-grid ' + (opts.length > 6 ? 'is-8' : opts.length > 4 ? 'is-6' : 'is-4'), role: 'group', 'aria-label': 'Answer options' }, btns));
  const isRight = o => o.toLowerCase() === q.answer.toLowerCase();
  return {
    spoken: () => `${p.before}${p.target}${p.after}`,
    halve() {
      const wrong = shuffle(btns.filter(b => !isRight(b.dataset.value) && !b.disabled));
      wrong.slice(0, Math.floor(wrong.length / 2) + (opts.length > 4 ? 1 : 0)).forEach(b => { b.disabled = true; b.classList.add('is-out'); });
    },
    reveal(a) {
      btns.forEach(b => {
        const o = b.dataset.value; b.disabled = true;
        if (isRight(o)) { b.classList.add('is-right'); if (a != null && a !== o) pencil(b); }
        else if (o === a) b.classList.add('is-wrong');
      });
    }
  };
}

function renderVoice(q, root, submit, isLocked) {
  const from = q.to === 'passive' ? 'active' : 'passive';
  root.append(
    h('p', { class: 'instr mono' }, `${q.tense} · ${q.pol} · rewrite in the ${q.to} voice`),
    h('p', { class: 'source-label mono' }, `Original, ${from} voice`),
    h('p', { class: 'source' }, q.source)
  );
  const needed = new Set(q.answers.flat().map(x => x.toLowerCase()));
  const pool = root.diff === 'cub' ? q.tiles.filter(t => needed.has(t.toLowerCase())) : q.tiles;
  const tiles = shuffle(pool).map(text => ({ text, el: null }));
  let placed = [];
  const stick = h('div', { class: 'stick', 'aria-label': 'Your sentence', 'aria-live': 'polite' });
  const preview = h('p', { class: 'preview' });
  const caseEl = h('div', { class: 'case', role: 'group', 'aria-label': 'Word stickers' });
  const setBtn = btn('Check my sentence', () => { if (placed.length) submit(placed.map(i => tiles[i].text)); }, 'btn', null, 'right');
  const clearBtn = btn('Clear', () => { if (isLocked()) return; placed = []; draw(); }, 'btn ghost', 'undo');
  setBtn.dataset.submit = '1';
  tiles.forEach((t, i) => {
    t.el = h('button', { class: 'tile', type: 'button' }, t.text);
    t.el.addEventListener('click', () => { if (isLocked() || placed.includes(i)) return; Sound.fx('key'); placed.push(i); draw(); });
    caseEl.append(t.el);
  });
  function draw() {
    const kids = placed.map((ti, k) => {
      const b = h('button', { class: 'tile', type: 'button', 'aria-label': `Remove ${tiles[ti].text}` }, k === 0 ? cap(tiles[ti].text) : tiles[ti].text);
      b.addEventListener('click', () => { if (isLocked()) return; Sound.fx('key'); placed.splice(k, 1); draw(); });
      return b;
    });
    stick.replaceChildren(...(kids.length ? kids : [h('span', { class: 'ph' }, 'Tap the stickers below to build your sentence')]));
    tiles.forEach((t, i) => { const used = placed.includes(i); t.el.classList.toggle('is-used', used); if (!t.el.classList.contains('is-out')) t.el.disabled = used; });
    preview.textContent = placed.length ? sentenceFrom(placed.map(i => tiles[i].text)) : '';
    setBtn.disabled = !placed.length; clearBtn.disabled = !placed.length;
  }
  draw();
  root.undo = () => { if (isLocked() || !placed.length) return; placed.pop(); Sound.fx('key'); draw(); };
  root.append(stick, caseEl, h('div', { class: 'voice-actions' }, preview, h('div', { class: 'row' }, clearBtn, setBtn)));
  const fixBox = h('div', { class: 'fix', hidden: true });
  root.append(fixBox);
  return {
    spoken: () => q.source,
    partial: () => (placed.length ? placed.map(i => tiles[i].text) : null),
    halve() {
      tiles.forEach((t, i) => { if (!needed.has(t.text.toLowerCase()) && !placed.includes(i)) { t.el.disabled = true; t.el.classList.add('is-out'); } });
    },
    reveal(a, res) {
      [...root.querySelectorAll('button')].forEach(b => (b.disabled = true));
      setBtn.hidden = true; clearBtn.hidden = true;
      if (res && res.part === 1) { stick.classList.add('is-right'); return; }
      if (a) stick.classList.add('is-wrong');
      fixBox.hidden = false;
      fixBox.replaceChildren(h('p', { class: 'mono' }, a ? 'Corrected line' : 'Correct line'), h('p', { class: 'fix-line' }, sentenceFrom(q.answers[0])));
    }
  };
}

function renderProof(q, root, submit, isLocked, shuffleOptions) {
  const { tokens, err } = parseProof(q.text);
  root.append(h('p', { class: 'instr mono' }, 'Step 1 · Tap the word or phrase that contains the error'));
  const line = h('p', { class: 'sentence proof-line' });
  const toks = [];
  let pick = null;
  tokens.forEach((tk, i) => {
    if (tk.punct) { line.append(tk.t); return; }
    if (i > 0) line.append(' ');
    const b = h('button', { class: 'tok', type: 'button' }, tk.t);
    b.addEventListener('click', () => {
      if (isLocked() || pick !== null) return;
      pick = i; Sound.fx('key'); pencil(b);
      toks.forEach(x => x && (x.disabled = true));
      if (i === err) showFixes(); else submit({ pick, fix: null });
    });
    toks[i] = b; line.append(b);
  });
  root.append(line);
  const fixes = h('div', { class: 'fixes', hidden: true });
  let fixBtns = [];
  root.append(fixes);
  function showFixes() {
    fixes.hidden = false;
    fixBtns = choiceButtons(shuffleOptions ? shuffle(q.options) : q.options, (o, b) => { if (isLocked()) return; Sound.fx('key'); b.classList.add('is-picked'); submit({ pick, fix: o }); });
    fixBtns.forEach(b => (b.lastChild.textContent = b.dataset.value));
    fixes.replaceChildren(h('p', { class: 'instr mono' }, 'Step 2 · Good catch. Now choose the correction'), h('div', { class: 'case-grid is-4' }, fixBtns));
  }
  return {
    spoken: () => plainProof(q),
    partial: () => (pick !== null ? { pick, fix: null } : null),
    halve() {
      if (pick === null) {
        const decoys = shuffle(toks.map((b, i) => (b && i !== err ? b : null)).filter(Boolean));
        decoys.slice(0, Math.ceil(decoys.length / 2)).forEach(b => { b.disabled = true; b.classList.add('is-out'); });
      } else {
        const wrong = fixBtns.find(b => b.dataset.value !== q.fix && !b.disabled);
        if (wrong) { wrong.disabled = true; wrong.classList.add('is-out'); }
      }
    },
    reveal(a) {
      toks.forEach(x => x && (x.disabled = true));
      toks[err].classList.add('is-wrong');
      toks[err].after(h('span', { class: 'ins' }, q.fix));
      fixBtns.forEach(b => {
        b.disabled = true;
        const o = b.dataset.value;
        if (o === q.fix) b.classList.add('is-right'); else if (a && a.fix === o) b.classList.add('is-wrong');
      });
    }
  };
}

/* Tap-the-word question: every word in the sentence is a button */
function renderFind(q, root, submit, isLocked) {
  root.append(
    h('p', { class: 'instr mono' }, `Tap the ${q.answer} in this sentence`),
    h('p', { class: 'find-hint' }, (topicById(q.answer) || {}).short || '')
  );
  const line = h('p', { class: 'sentence proof-line find-line' });
  const toks = [];
  q.text.split(' ').forEach((raw, i) => {
    const m = raw.match(/^([\w’'-]+)(\W*)$/);
    const word = m ? m[1] : raw, tail = m ? m[2] : '';
    if (i > 0) line.append(' ');
    const b = h('button', { class: 'tok', type: 'button', 'data-value': word }, word);
    b.addEventListener('click', () => { if (isLocked()) return; Sound.fx('key'); pencil(b); submit(word); });
    toks.push(b); line.append(b); if (tail) line.append(tail);
  });
  root.append(line);
  const isRight = w => w.toLowerCase() === q.word.toLowerCase();
  return {
    spoken: () => q.text,
    halve() {
      const wrong = shuffle(toks.filter(b => !isRight(b.dataset.value) && !b.disabled));
      wrong.slice(0, Math.ceil(wrong.length / 2)).forEach(b => { b.disabled = true; b.classList.add('is-out'); });
    },
    reveal(a) {
      toks.forEach(b => {
        b.disabled = true;
        if (isRight(b.dataset.value)) b.classList.add('is-right');
        else if (a && b.dataset.value === a) b.classList.add('is-wrong');
      });
    }
  };
}

/* Four-option formats: verb form in a gap (form), sentence in the other voice (pick), correct sentence (judge) */
function renderOptions(q, root, submit, isLocked, shuffleOptions) {
  if (q.kind === 'form') {
    const [a, b] = q.text.split('___');
    root.append(h('p', { class: 'instr mono' }, 'Choose the verb form that fits the gap'),
      h('p', { class: 'sentence' }, a, h('span', { class: 'gap-slot' }, `(${q.verb})`), b));
  } else if (q.kind === 'pick') {
    const from = q.to === 'passive' ? 'active' : 'passive';
    root.append(h('p', { class: 'instr mono' }, `${q.tense} · ${q.pol} · choose the ${q.to} version`),
      h('p', { class: 'source-label mono' }, `Original, ${from} voice`), h('p', { class: 'source' }, q.source));
  } else {
    root.append(h('p', { class: 'instr mono' }, 'Three of these sentences have a mistake. Choose the correct one'),
      h('p', { class: 'find-hint' }, `Topic: ${(topicsFor(q)[0] || {}).name || 'Common errors'}`));
  }
  const opts = shuffleOptions ? shuffle(q.options) : q.options;
  const btns = choiceButtons(opts, (o, b) => { if (isLocked()) return; Sound.fx('key'); b.classList.add('is-picked'); submit(o); });
  btns.forEach(b => (b.lastChild.textContent = b.dataset.value));
  root.append(h('div', { class: 'case-grid ' + (q.kind === 'form' ? 'is-4' : 'is-list'), role: 'group', 'aria-label': 'Answer options' }, btns));
  return {
    spoken: () => q.kind === 'pick' ? q.source : q.kind === 'form' ? q.text.replace('___', q.verb) : 'Choose the correct sentence',
    halve() {
      shuffle(btns.filter(b => b.dataset.value !== q.right && !b.disabled)).slice(0, 2).forEach(b => { b.disabled = true; b.classList.add('is-out'); });
    },
    reveal(a) {
      btns.forEach(b => {
        const o = b.dataset.value; b.disabled = true;
        if (o === q.right) { b.classList.add('is-right'); if (a != null && a !== o) pencil(b); }
        else if (o === a) b.classList.add('is-wrong');
      });
    }
  };
}

/* Rule card used by study mode and the in-game hint */
function ruleCard(deskId) {
  const r = RULES[deskId];
  return h('div', { class: 'rule-card' },
    h('p', { class: 'why', style: 'margin:0 0 12px' }, r.intro),
    h('table', { class: 'key-table rules' }, h('tbody', {}, r.rows.map(([a, b, c]) =>
      h('tr', {}, h('td', { class: 'rule-name' }, a), h('td', {}, b), h('td', { class: 'exp', html: c }))))));
}
