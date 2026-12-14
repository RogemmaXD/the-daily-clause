/* ---------- Exam tab: Cambridge C1 Advanced, Use of English Parts 1 to 4 ---------- */
const UoeNorm = {
  base(s) {
    return String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[“”"]/g, '')
      .replace(/\bcannot\b/g, 'can not').replace(/\bcan't\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/\bshan't\b/g, 'shall not')
      .replace(/n't\b/g, ' not').replace(/'ve\b/g, ' have').replace(/'re\b/g, ' are').replace(/'m\b/g, ' am').replace(/'ll\b/g, ' will')
      .replace(/[.,!?;:]/g, ' ').replace(/\s+/g, ' ').trim();
  },
  /* 'd can be had or would: return both readings */
  variants(s) {
    const b = UoeNorm.base(s);
    return b.includes("'d") ? [b.replace(/'d\b/g, ' had'), b.replace(/'d\b/g, ' would')].map(x => x.replace(/\s+/g, ' ').trim()) : [b];
  },
  words(s) { return UoeNorm.base(s).replace(/'d\b/g, ' had').split(' ').filter(Boolean).length; }
};

/* Part 1 to 3 item: right or wrong. Part 4 item: 0, 1 or 2 marks with a note. */
function gradeUoe(part, item, answer) {
  if (part === 1) return { marks: answer === item.a ? 1 : 0 };
  const vs = UoeNorm.variants(answer || '');
  if (part === 2 || part === 3) {
    const ok = item.a.some(a => vs.includes(UoeNorm.base(a)));
    return { marks: ok ? 1 : 0 };
  }
  if (!vs[0]) return { marks: 0, note: 'No answer' };
  const key = UoeNorm.base(item.k);
  if (!vs.some(v => (' ' + v + ' ').includes(' ' + key + ' '))) return { marks: 0, note: `The key word “${item.k}” is missing or changed` };
  const n = UoeNorm.words(answer);
  if (n > 6) return { marks: 0, note: `${n} words. The limit is six, including the key word` };
  if (vs.some(v => item.a.includes(v))) return { marks: 2 };
  const has = alts => alts.some(a => vs.some(v => (' ' + v + ' ').includes(' ' + a + ' ')));
  const half = item.p.filter(has).length;
  return { marks: Math.min(1, half), note: half ? 'One part is right' : null };
}

const UoeStore = {
  get() { return Store.get('uoe', {}); },
  save(part, got, max) {
    const d = UoeStore.get(), r = d[part] || { best: 0, max, plays: 0 };
    r.plays++; r.last = got; r.max = max; if (got / max >= r.best / (r.max || max)) r.best = got;
    d[part] = r; Store.set('uoe', d);
  }
};

function examScreen() {
  history.replaceState(null, '', '#exam');
  const rec = UoeStore.get();
  const partCard = n => {
    const P = UOE[n], r = rec[n];
    const count = n === 4 ? '6 sentences' : `${P.texts.length} texts · 8 gaps each`;
    const card = h('button', { type: 'button', class: 'uoe-card p' + n, 'data-part': n },
      h('span', { class: 'uoe-num' }, String(n)),
      h('span', { class: 'uoe-name' }, h('small', {}, P.short), P.name),
      h('span', { class: 'uoe-focus' }, P.focus),
      h('span', { class: 'uoe-meta' }, `${count} · ${P.marks === 2 ? 'up to 2 marks each' : '1 mark each'}`),
      h('span', { class: 'uoe-best' }, r ? `Last ${r.last}/${r.max} · best ${r.best}/${r.max}` : 'Not tried yet', icon('chev')));
    card.addEventListener('click', () => { Sound.fx('key'); uoePart(n); });
    return card;
  };
  const mock = btn('Mock test: all four parts', () => { Sound.fx('key'); uoeMock(); }, 'btn btn-xl btn-sun', 'trophy');
  show([h('div', { class: 'page exam' },
    h('section', { class: 'exam-hero' },
      h('div', {},
        h('p', { class: 'eyebrow' }, 'Cambridge C1 Advanced'),
        h('h1', {}, 'Use of English trainer'),
        h('p', { class: 'deck' }, 'Parts 1 to 4 of the Reading and Use of English paper, in the same format as the exam. Write or choose your answers, then check them for marks and a short explanation of every gap.'),
        h('div', { class: 'row' }, mock)),
      h('ul', { class: 'exam-facts' },
        h('li', {}, h('b', {}, '30'), h('span', {}, 'questions in Parts 1 to 4')),
        h('li', {}, h('b', {}, '36'), h('span', {}, 'marks: Part 4 counts double')),
        h('li', {}, h('b', {}, '45'), h('span', {}, 'minutes is a sensible target for these four parts')))),
    h('div', { class: 'sec-head' }, h('h2', {}, 'Practise one part'), h('span', { class: 'mono' }, 'All texts are original')),
    h('div', { class: 'uoe-grid' }, [1, 2, 3, 4].map(partCard)),
    h('section', { class: 'card exam-tips' }, h('h3', {}, icon('bulb'), 'Exam tips'),
      h('ul', {},
        h('li', {}, h('b', {}, 'Read the whole text first. '), 'The title and the first sentence tell you the topic, and many gaps depend on the sentence before or after.'),
        h('li', {}, h('b', {}, 'Part 2 is about grammar. '), 'Most answers are short words: prepositions, articles, pronouns, auxiliaries and linkers.'),
        h('li', {}, h('b', {}, 'Part 3: check the whole word. '), 'You may need a prefix and a suffix, a plural, or a negative. Spelling must be correct.'),
        h('li', {}, h('b', {}, 'Part 4: count your words. '), 'Three to six, the key word unchanged, and contractions count as two words.'))))], { tab: 'exam' });
}

/* Runs one part. done(result) is used by the mock test; without it the part ends on its own results. */
function uoePart(n, done) {
  const P = UOE[n];
  const lastIdx = Store.get('uoeLast' + n, -1);
  let unit;
  if (n === 4) unit = { title: 'Six transformations', items: shuffle(P.items).slice(0, 6) };
  else { const i = (lastIdx + 1) % P.texts.length; Store.set('uoeLast' + n, i); unit = P.texts[i]; }
  const max = unit.items.length * P.marks;
  const answers = unit.items.map(() => (n === 1 ? null : ''));
  let checked = false, active = 0;
  const t0 = Date.now();
  const clock = h('span', { class: 'uoe-clock mono' }, '0:00');
  const tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000);
  cleanup.push(() => clearInterval(tick));

  const gapEls = [];
  const body = h('div', { class: 'uoe-body' });
  const side = h('aside', { class: 'uoe-side' });
  const progress = h('span', { class: 'mono' });
  const paintProgress = () => { const k = answers.filter(a => a !== null && a !== '').length; progress.textContent = `${k} of ${unit.items.length} answered`; };

  if (n === 4) {
    body.append(h('ol', { class: 'kwt-list' }, unit.items.map((it, i) => {
      const [a, b] = it.s2.split('___');
      const inp = h('input', { class: 'gap-in wide', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': `Answer ${i + 1}`, placeholder: '3 to 6 words' });
      const count = h('span', { class: 'kwt-count mono' }, '0 words');
      inp.addEventListener('input', () => { answers[i] = inp.value; const w = inp.value.trim() ? UoeNorm.words(inp.value) : 0; count.textContent = `${w} word${w === 1 ? '' : 's'}`; count.classList.toggle('over', w > 6); paintProgress(); });
      gapEls[i] = inp;
      return h('li', { class: 'kwt' },
        h('p', { class: 'kwt-s1' }, h('span', { class: 'kwt-n' }, String(i + 1)), it.s1),
        h('span', { class: 'key-word' }, it.k),
        h('p', { class: 'kwt-s2' }, a, inp, b),
        h('div', { class: 'kwt-foot' }, count),
        h('div', { class: 'kwt-fb', hidden: true }));
    })));
  } else {
    const article = h('article', { class: 'uoe-text' }, h('h3', {}, unit.title));
    unit.text.split('\n').forEach(par => {
      const p = h('p', {});
      par.split(/(\{\d\})/).forEach(chunk => {
        const m = chunk.match(/^\{(\d)\}$/);
        if (!m) { if (chunk) p.append(chunk); return; }
        const i = +m[1] - 1, it = unit.items[i];
        let el;
        if (n === 1) {
          el = h('button', { type: 'button', class: 'gap-btn', 'data-i': i }, h('span', { class: 'gap-n' }, String(i + 1)), h('span', { class: 'gap-v' }, ' '));
          el.addEventListener('click', () => { if (!checked) setActive(i); });
        } else {
          el = h('span', { class: 'gap-wrap' }, h('span', { class: 'gap-n' }, String(i + 1)),
            h('input', { class: 'gap-in', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': `Gap ${i + 1}`, 'data-i': i }),
            n === 3 ? h('span', { class: 'stem-chip' }, it.w) : null);
          const inp = el.querySelector('input');
          inp.addEventListener('input', () => { answers[i] = inp.value; paintProgress(); });
          inp.addEventListener('focus', () => setActive(i, true));
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const nx = gapEls[i + 1]; if (nx) nx.querySelector('input').focus(); else checkBtn.focus(); } });
        }
        gapEls[i] = el;
        p.append(el);
      });
      article.append(p);
    });
    body.append(article);
  }

  const optBox = h('div', { class: 'opt-box' });
  function setActive(i, quiet) {
    active = i;
    gapEls.forEach((g, k) => g.classList && g.classList.toggle('is-active', k === i));
    if (n !== 1) return;
    const it = unit.items[i];
    optBox.replaceChildren(h('p', { class: 'opt-head' }, `Gap ${i + 1}`), h('div', { class: 'opt-list' }, it.o.map((o, k) => {
      const b = h('button', { type: 'button', class: 'opt sort' + (answers[i] === k ? ' is-picked' : ''), 'data-key': k + 1 }, h('kbd', {}, 'ABCD'[k]), h('span', {}, o));
      b.addEventListener('click', () => {
        answers[i] = k; Sound.fx('key');
        gapEls[i].querySelector('.gap-v').textContent = o; gapEls[i].classList.add('filled');
        paintProgress();
        const nx = answers.findIndex((a, j) => a === null && j > i);
        const first = answers.findIndex(a => a === null);
        setActive(nx >= 0 ? nx : first >= 0 ? first : i);
      });
      return b;
    })));
    if (!quiet) gapEls[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  const checkBtn = btn('Check my answers', () => check(), 'btn btn-lg', 'check');
  const result = h('div', { class: 'uoe-result', hidden: true });
  side.append(
    h('div', { class: 'card uoe-how' }, h('p', { class: 'eyebrow' }, `${P.short} · ${P.name}`), h('p', {}, P.how), h('p', { class: 'mono muted' }, `Suggested time: about ${P.mins} minutes`)),
    result);

  function check() {
    if (checked) return;
    checked = true; optBox.replaceChildren(); clearInterval(tick); checkBtn.disabled = true;
    const res = unit.items.map((it, i) => gradeUoe(n, it, answers[i]));
    const got = res.reduce((s, r) => s + r.marks, 0);
    UoeStore.save(n, got, max);
    Career.addXp(got * 12);
    res.forEach((r, i) => {
      const it = unit.items[i], g = gapEls[i];
      const right = n === 1 ? it.o[it.a] : it.a[0];
      const cls = r.marks === P.marks ? 'ok' : r.marks > 0 ? 'half' : 'bad';
      if (n === 4) {
        g.disabled = true;
        const li = g.closest('.kwt'); li.classList.add('is-' + cls);
        const fb = li.querySelector('.kwt-fb'); fb.hidden = false;
        fb.append(h('p', { class: 'kwt-marks' }, `${r.marks} of 2 marks`, r.note ? h('span', {}, ` · ${r.note}`) : null),
          h('p', {}, 'Model answer: ', h('b', {}, it.m || it.a[0])), h('p', { class: 'muted' }, it.why));
      } else {
        g.classList.add('is-' + cls);
        if (n !== 1) g.querySelector('input').disabled = true;
        else g.disabled = true;
        if (cls !== 'ok') g.append(h('span', { class: 'gap-fix' }, right));
      }
    });
    const pct = Math.round(100 * got / max);
    const verdict = pct >= 80 ? 'Excellent: exam-ready on this part' : pct >= 60 ? 'Good: around the level a C1 pass usually needs' : pct >= 40 ? 'Getting there: review the explanations below' : 'Keep practising: read every explanation below';
    const list = n === 4 ? null : h('ol', { class: 'uoe-why' }, unit.items.map((it, i) => {
      const right = n === 1 ? it.o[it.a] : it.a.join(' / ');
      return h('li', { class: res[i].marks ? 'ok' : 'bad' }, h('b', {}, right), h('span', {}, it.why));
    }));
    const next = btn(done ? (n < 4 ? 'Next part' : 'See my mock result') : n === 4 ? 'Six more' : 'Next text', () => done ? done({ part: n, got, max }) : uoePart(n), 'btn btn-sun', null, 'right');
    next.dataset.next = '1';
    result.hidden = false;
    result.replaceChildren(h('div', { class: 'card uoe-score' },
      h('p', { class: 'eyebrow' }, 'Your score'),
      h('p', { class: 'uoe-big' }, h('b', {}, String(got)), ` / ${max}`),
      h('div', { class: 'bar' }, h('i', { style: `width:${pct}%` })),
      h('p', { class: 'uoe-verdict' }, verdict),
      h('div', { class: 'row' }, next, done ? null : btn('All parts', examScreen, 'btn ghost'))),
      ...(list ? [h('div', { class: 'card' }, h('h3', {}, 'Answers and explanations'), list)] : []));
    Sound.fx(pct >= 60 ? 'win' : 'ok');
    if (pct >= 80) confetti();
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
    next.focus({ preventScroll: true });
  }

  const head = h('div', { class: 'uoe-head' },
    h('div', {}, h('p', { class: 'eyebrow' }, done ? `Mock test · Part ${n} of 4` : `Use of English · ${P.short}`), h('h2', {}, P.name)),
    h('div', { class: 'uoe-status' }, progress, clock));
  const bar = h('div', { class: 'uoe-bar' }, n === 1 ? optBox : h('span', { class: 'mono' }, n === 4 ? 'Key word unchanged, 3 to 6 words' : 'One word in each gap'), checkBtn);
  show([h('div', { class: 'page uoe part-' + n }, head, h('div', { class: 'uoe-layout' }, h('div', { class: 'uoe-main' }, body, bar), side))],
    { keys: done ? 'play' : undefined, leave: done ? 'Leave the mock test' : undefined });
  paintProgress();
  if (n === 1) setActive(0, true);
}

function uoeMock() {
  const results = [];
  const step = n => uoePart(n, r => { results.push(r); if (n < 4) step(n + 1); else mockResults(results); });
  step(1);
}
function mockResults(results) {
  const got = results.reduce((s, r) => s + r.got, 0), max = results.reduce((s, r) => s + r.max, 0), pct = Math.round(100 * got / max);
  const d = Store.get('uoeMock', { best: 0, plays: 0 }); d.plays++; d.best = Math.max(d.best, got); Store.set('uoeMock', d);
  show([h('div', { class: 'page exam-results' },
    h('section', { class: 'res-hero' }, h('p', { class: 'eyebrow' }, 'Mock test · Use of English'),
      h('h2', {}, pct >= 60 ? 'A solid C1 performance' : 'A useful practice run'),
      h('p', { class: 'res-score' }, `${got} / ${max}`),
      h('p', { class: 'deck' }, `${pct}% of the marks. A score of about 60% across the whole Reading and Use of English paper is a common target for a C1 pass. Best on this device: ${d.best} / ${max}.`)),
    h('div', { class: 'res-tiles' }, results.map(r => h('div', { class: 'res-tile' }, h('span', {}, `Part ${r.part}`), h('b', {}, `${r.got}/${r.max}`), h('small', {}, UOE[r.part].name)))),
    h('div', { class: 'res-actions row' }, btn('Another mock test', uoeMock, 'btn btn-sun', 'again'), btn('All parts', examScreen, 'btn ghost')))]);
  if (pct >= 60) confetti();
}
