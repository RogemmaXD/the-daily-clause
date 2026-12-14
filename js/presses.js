/* ---------- Rush: rapid grammar microgames, three ink pots, rising tempo ---------- */
const MICRO = {
  tap:   { scene: 'letters', time: 1.6, cmd: () => null },
  swat:  { scene: 'pencil',  time: 1.2, cmd: () => 'Swat the mistake' },
  catch: { scene: 'spill',   time: 1.6, cmd: () => null },
  sort:  { scene: 'plane',   time: 1.3, cmd: () => 'Active or passive' },
  stamp: { scene: 'press',   time: 1.0, cmd: () => 'Stamp it' },
  plug:  { scene: 'coffee',  time: 1.0, cmd: () => 'Plug the gap' },
  train: { scene: 'press',   time: 1.1, cmd: () => 'Switch the track' },
  odd:   { scene: 'letters', time: 1.0, cmd: () => 'Odd one out' },
  irreg: { scene: 'pencil',  time: 1.0, cmd: () => 'Irregular verbs' },
  agree: { scene: 'coffee',  time: 0.9, cmd: () => 'Make it agree' },
  prep:  { scene: 'plane',   time: 0.9, cmd: () => 'In, on or at' },
  order: { scene: 'letters', time: 1.5, cmd: () => 'Build the sentence' },
  form:  { scene: 'pencil',  time: 1.4, cmd: () => 'Form the word', c1: true },
  colloc:{ scene: 'coffee',  time: 1.2, cmd: () => 'Word partners', c1: true },
  invert:{ scene: 'plane',   time: 1.3, cmd: () => 'Flip it', c1: true },
  phrasal:{ scene: 'spill',  time: 1.2, cmd: () => 'Phrasal verbs', c1: true },
  link:  { scene: 'letters', time: 1.2, cmd: () => 'Link it', c1: true },
  cond:  { scene: 'clock',   time: 1.3, cmd: () => 'What if', c1: true },
  key:   { scene: 'press',   time: 1.9, cmd: () => 'Key word', c1: true }
};
const MICRO_INFO = {
  tap: ['Tap them all', 'Find every word of one type'], swat: ['Swat the mistake', 'One word is wrong, hit it'],
  catch: ['Catch the words', 'Move the tray under the right type'], sort: ['Active or passive', 'Send each line to its side'],
  stamp: ['Stamp it', 'Correct or wrong, one stamp'], plug: ['Plug the gap', 'Choose the missing auxiliary'],
  train: ['Switch the track', 'Send the verb to its tense'], odd: ['Odd one out', 'Three words match, one does not'],
  irreg: ['Irregular verbs', 'Pick the past or the participle'], agree: ['Make it agree', 'Singular or plural verb'],
  prep: ['In, on or at', 'The right preposition of time and place'], order: ['Build the sentence', 'Tap the pieces in order'],
  form: ['Form the word', 'Change the capital word to fit the gap'], colloc: ['Word partners', 'Pick the word that goes with the phrase'],
  invert: ['Flip it', 'Inversion after never, hardly, not only'], phrasal: ['Phrasal verbs', 'Pick the phrasal verb that fits'],
  link: ['Link it', 'Despite, although, unless and friends'], cond: ['What if', 'Conditionals, wishes and hypotheticals'],
  key: ['Key word', 'Rewrite the sentence with the key word']
};
const MICRO_IDS = Object.keys(MICRO);
const POSSESSIVES = ['my', 'your', 'his', 'her', 'its', 'our', 'their'];
let MR = Math.random;
const mpick = arr => arr[Math.floor(MR() * arr.length)];
const mshuffle = arr => shuffleWith(arr, MR);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* Each builder prepares a round and returns { cmd, sub, mount(arena, api) }.
   api: { win(), lose(lesson), done() } and mount returns optional { tick(dt), key(e) }. */
const BUILD = {
  tap() {
    const src = mpick(MG_TAGGED);
    const toks = src.split(' ').map(t => { const k = t.lastIndexOf('/'); return { w: t.slice(0, k), tag: t.slice(k + 1) }; });
    const hasPoss = toks.some(t => t.tag === 'det' && POSSESSIVES.includes(t.w.toLowerCase()));
    const tags = MG_TAP_TARGETS.filter(tg => toks.some(t => t.tag === tg) && !(tg === 'pron' && hasPoss));
    const tag = mpick(tags);
    const need = toks.filter(t => t.tag === tag).length;
    const name = POS_NAMES[tag];
    return {
      cmd: `Tap every ${name}`, sub: need === 1 ? 'There is one' : `There are ${need}`,
      mount(arena, api) {
        let found = 0;
        const answer = toks.filter(t => t.tag === tag).map(t => t.w).join(', ');
        const line = h('p', { class: 'mg-line' }, toks.map((t, i) => {
          if (t.tag === 'p') return h('span', { class: 'mg-p' }, t.w);
          const b = h('button', { class: 'tk', type: 'button' }, t.w);
          b.addEventListener('click', () => {
            if (b.disabled) return;
            b.disabled = true;
            if (t.tag === tag) { b.classList.add('is-hit'); pencil(b); Sound.fx('key'); if (++found === need) api.win(); }
            else { b.classList.add('is-miss'); api.lose(`“${esc(t.w)}” is a ${POS_NAMES[t.tag]}. The ${name}${need > 1 ? 's were' : ' was'}: <b>${esc(answer)}</b>`); }
          });
          return [i ? ' ' : '', b];
        }));
        arena.append(h('p', { class: 'mg-count mono' }, `${need} to find`), line);
        return { timeout: () => api.lose(`The ${name}${need > 1 ? 's were' : ' was'}: <b>${esc(answer)}</b>`) };
      }
    };
  },
  swat() {
    const item = mpick(MG_SWAT), pp = parseProof(item.text);
    return {
      cmd: 'Swat the mistake', sub: 'One word is wrong',
      mount(arena, api) {
        const lesson = `It should read: <b>${esc(item.fix)}</b>`;
        const line = h('p', { class: 'mg-line' }, pp.tokens.map((t, i) => {
          if (t.punct) return h('span', { class: 'mg-p' }, t.t);
          const b = h('button', { class: 'tk', type: 'button' }, t.t);
          b.addEventListener('click', () => {
            if (i === pp.err) { b.classList.add('is-hit'); pencil(b); api.win(); }
            else { b.classList.add('is-miss'); api.lose(`“${esc(t.t)}” was fine. ${lesson}`); }
          });
          return [i ? ' ' : '', b];
        }));
        arena.append(line);
        return { timeout: () => api.lose(lesson) };
      }
    };
  },
  catch() {
    const tag = mpick(MG_CATCH_TARGETS), name = POS_NAMES[tag];
    const others = Object.keys(MG_WORDS).filter(k => k !== tag);
    return {
      cmd: `Catch 3 ${name === 'adverb' ? 'adverbs' : name + 's'}`, sub: 'Move the tray, let the rest fall',
      mount(arena, api) {
        const field = h('div', { class: 'catch-field' });
        const tray = h('div', { class: 'tray' }, h('span', { class: 'mono' }, '0 / 3'));
        field.append(tray);
        arena.append(field, h('p', { class: 'mono mg-hint' }, 'Drag, or use the arrow keys'));
        let x = 0.5, got = 0, spawnIn = 0, falling = [], ended = false, n = 0;
        const place = () => { tray.style.left = `${x * 100}%`; };
        place();
        const move = e => { const r = field.getBoundingClientRect(); x = Math.max(0.08, Math.min(0.92, (e.clientX - r.left) / r.width)); place(); };
        field.addEventListener('pointermove', move);
        field.addEventListener('pointerdown', move);
        const spawn = () => {
          const target = n === 0 || Math.random() < 0.5;
          const k = target ? tag : pick(others);
          const w = pick(MG_WORDS[k]);
          const el = h('span', { class: 'fall' }, w);
          const fx = 0.12 + Math.random() * 0.76;
          el.style.left = `${fx * 100}%`;
          field.append(el);
          falling.push({ el, x: fx, y: 0, k, w });
          n++;
        };
        const speed = api.speed;
        return {
          tick(dt) {
            if (ended) return;
            spawnIn -= dt;
            if (spawnIn <= 0) { spawn(); spawnIn = 720 * speed; }
            const fall = dt / (2300 * speed);
            for (const f of falling.slice()) {
              f.y += fall;
              f.el.style.top = `${f.y * 86}%`;
              if (f.y >= 0.9 && !f.done) {
                f.done = true;
                if (Math.abs(f.x - x) < 0.13) {
                  f.el.remove(); falling.splice(falling.indexOf(f), 1);
                  if (f.k === tag) { got++; tray.firstChild.textContent = `${got} / 3`; Sound.fx('key'); tray.classList.remove('bump'); void tray.offsetWidth; tray.classList.add('bump'); if (got >= 3) { ended = true; api.win(); } }
                  else { ended = true; f.el.classList.add('is-miss'); api.lose(`“${esc(f.w)}” is a ${POS_NAMES[f.k]}, not a ${name}`); }
                }
              }
              if (f.y > 1.05) { f.el.remove(); falling.splice(falling.indexOf(f), 1); }
            }
          },
          key(e) {
            if (e.key === 'ArrowLeft') { x = Math.max(0.08, x - 0.1); place(); return true; }
            if (e.key === 'ArrowRight') { x = Math.min(0.92, x + 0.1); place(); return true; }
          },
          timeout: () => { ended = true; api.lose(`Only ${got} of 3 ${name}s caught. Examples: <b>${esc(MG_WORDS[tag].slice(0, 3).join(', '))}</b>`); }
        };
      }
    };
  },
  sort() {
    const items = mshuffle(MG_SORT).slice(0, 2);
    return {
      cmd: 'Active or passive', sub: 'Two lines. Swipe, tap or use the arrows',
      mount(arena, api) {
        let k = 0;
        const card = h('div', { class: 'sort-card' });
        const left = h('button', { class: 'bin sort', type: 'button', 'data-key': 1 }, icon('left'), h('span', {}, 'Active'));
        const right = h('button', { class: 'bin sort', type: 'button', 'data-key': 2 }, h('span', {}, 'Passive'), icon('right'));
        const paint = () => { card.replaceChildren(h('span', { class: 'mono' }, `${k + 1} of 2`), h('p', {}, items[k].s)); card.className = 'sort-card'; };
        paint();
        const choose = passive => {
          const it = items[k];
          card.classList.add(passive ? 'fly-r' : 'fly-l');
          if (passive !== it.passive) return api.lose(`“${esc(it.s)}” is ${it.passive ? '<b>passive</b>: be + past participle' : '<b>active</b>: the subject does the action'}`);
          Sound.fx('key');
          if (++k >= items.length) return api.win();
          setTimeout(paint, 160);
        };
        left.addEventListener('click', () => choose(false));
        right.addEventListener('click', () => choose(true));
        let sx = null;
        card.addEventListener('pointerdown', e => { sx = e.clientX; });
        card.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) choose(dx > 0); });
        arena.append(h('div', { class: 'sort-row' }, left, card, right));
        return {
          key(e) { if (e.key === 'ArrowLeft') { choose(false); return true; } if (e.key === 'ArrowRight') { choose(true); return true; } },
          timeout: () => api.lose(`“${esc(items[k].s)}” is ${items[k].passive ? 'passive' : 'active'}`)
        };
      }
    };
  },
  stamp() {
    const it = mpick(MG_STAMP);
    return {
      cmd: 'Stamp it', sub: 'Correct or wrong',
      mount(arena, api) {
        const lesson = it.ok ? 'This line was correct.' : `Correct form: <b>${esc(it.fix)}</b>`;
        const sheet = h('div', { class: 'stamp-sheet' }, h('p', {}, it.s));
        const mk = (ok, label, key) => {
          const b = h('button', { class: 'stamp-btn sort ' + (ok ? 'is-ok' : 'is-bad'), type: 'button', 'data-key': key }, h('span', {}, label));
          b.addEventListener('click', () => {
            sheet.append(h('span', { class: 'stamp-mark ' + (ok ? 'ok' : 'bad') }, label)); Sound.fx('stamp');
            if (ok === it.ok) api.win(); else api.lose(lesson);
          });
          return b;
        };
        arena.append(sheet, h('div', { class: 'row center' }, mk(true, 'Correct', 1), mk(false, 'Wrong', 2)));
        return { timeout: () => api.lose(lesson) };
      }
    };
  },
  plug() {
    const it = mpick(MG_PLUG), right = it.o[0];
    return {
      cmd: 'Plug the gap', sub: 'Pick the missing word',
      mount(arena, api) {
        const [a, b] = it.s.split('___');
        const gap = h('span', { class: 'mg-gap' }, '  ');
        arena.append(h('p', { class: 'mg-line' }, a, gap, b));
        const opts = mshuffle(it.o).map((o, i) => {
          const el = h('button', { class: 'tile sort', type: 'button', 'data-key': i + 1 }, h('kbd', {}, i + 1), h('span', {}, o));
          el.addEventListener('click', () => {
            gap.textContent = o; gap.classList.add('filled');
            if (o === right) api.win(); else { gap.classList.add('is-miss'); api.lose(`<b>${esc(a + right + b)}</b>`); }
          });
          return el;
        });
        arena.append(h('div', { class: 'row center' }, opts));
        return { timeout: () => api.lose(`<b>${esc(a + right + b)}</b>`) };
      }
    };
  },
  train() {
    const it = mpick(MG_TRAIN), p = parseTarget(it.s);
    const opts = mshuffle(it.o);
    return {
      cmd: 'Switch the track', sub: 'Send the verb to its tense',
      mount(arena, api) {
        const engine = h('div', { class: 'train' }, h('span', { class: 'mg-ink' }, p.target));
        arena.append(h('p', { class: 'mg-line' }, p.before, h('span', { class: 'mg-ink' }, p.target), p.after));
        const tracks = opts.map((o, i) => {
          const el = h('button', { class: 'track sort', type: 'button', 'data-key': i + 1 }, h('kbd', {}, i ? '→' : '←'), h('span', {}, o));
          el.addEventListener('click', () => {
            engine.classList.add(i ? 'go-r' : 'go-l');
            if (o === it.o[0]) api.win(); else api.lose(`“${esc(p.target)}” is <b>${esc(it.o[0])}</b>`);
          });
          return el;
        });
        arena.append(h('div', { class: 'yard' }, engine, h('div', { class: 'tracks' }, tracks)));
        return {
          key(e) { if (e.key === 'ArrowLeft') { tracks[0].click(); return true; } if (e.key === 'ArrowRight') { tracks[1].click(); return true; } },
          timeout: () => api.lose(`“${esc(p.target)}” is <b>${esc(it.o[0])}</b>`)
        };
      }
    };
  },
  odd() {
    const it = mpick(MG_ODD), odd = it.w[3];
    return {
      cmd: 'Odd one out', sub: 'Three share a part of speech',
      mount(arena, api) {
        const tiles = mshuffle(it.w).map((w, i) => {
          const el = h('button', { class: 'tile big sort', type: 'button', 'data-key': i + 1 }, h('kbd', {}, i + 1), h('span', {}, w));
          el.addEventListener('click', () => { if (w === odd) { el.classList.add('is-hit'); api.win(); } else { el.classList.add('is-miss'); api.lose(it.why); } });
          return el;
        });
        arena.append(h('div', { class: 'odd-grid' }, tiles));
        return { timeout: () => api.lose(it.why) };
      }
    };
  },
  irreg() {
    const [base, past, pp] = mpick(MG_IRREG), wantPP = MR() < 0.6, right = wantPP ? pp : past;
    const fake = base.endsWith('e') ? base + 'd' : base + 'ed';
    const pool = [right, wantPP ? past : pp, fake, base].filter((x, i, a) => a.indexOf(x) === i && (x !== right || i === 0));
    const opts = mshuffle(pool.slice(0, 3));
    const lesson = `<b>${esc(base)} · ${esc(past)} · ${esc(pp)}</b>`;
    return {
      cmd: wantPP ? 'Past participle' : 'Past simple', sub: `of “${base}”`,
      mount(arena, api) {
        arena.append(h('p', { class: 'mg-line' }, wantPP ? 'I have ' : 'Yesterday I ', h('span', { class: 'mg-gap' }, '  '), h('span', { class: 'mg-hint' }, ` (${base})`)));
        const gap = arena.querySelector('.mg-gap');
        arena.append(h('div', { class: 'row center' }, opts.map((o, i) => {
          const el = h('button', { class: 'tile big sort', type: 'button', 'data-key': i + 1 }, h('kbd', {}, i + 1), h('span', {}, o));
          el.addEventListener('click', () => { gap.textContent = o; gap.classList.add('filled'); if (o === right) { el.classList.add('is-hit'); api.win(); } else { el.classList.add('is-miss'); gap.classList.add('is-miss'); api.lose(lesson); } });
          return el;
        })));
        return { timeout: () => api.lose(lesson) };
      }
    };
  },
  agree() { return gapGame(mpick(MG_AGREE), 'Make it agree', 'Singular or plural'); },
  form() { const it = mpick(MG_FORM); return gapGame(it, 'Form the word', `Use ${it.w}`, it.w); },
  colloc() { return gapGame(mpick(MG_COLLOC), 'Word partners', 'Which word goes with it'); },
  invert() { return gapGame(mpick(MG_INVERT), 'Flip it', 'Watch the word order'); },
  phrasal() { return gapGame(mpick(MG_PHRASAL), 'Phrasal verbs', 'Pick the one that fits'); },
  link() { return gapGame(mpick(MG_LINK), 'Link it', 'Pick the linker'); },
  cond() { return gapGame(mpick(MG_COND), 'What if', 'Pick the verb form'); },
  key() {
    const it = mpick(MG_KEY), right = it.o[0], [a, b] = it.s.split('___');
    const lesson = `<b>${esc(a + right + b)}</b>`;
    return {
      cmd: 'Key word', sub: `Use “${it.k}”`,
      mount(arena, api) {
        const gap = h('span', { class: 'mg-gap' }, '  ');
        arena.append(h('div', { class: 'key-card' },
          h('p', { class: 'key-a' }, it.a),
          h('span', { class: 'key-word' }, it.k),
          h('p', { class: 'mg-line key-b' }, a, gap, b)));
        arena.append(h('div', { class: 'key-opts' }, mshuffle(it.o).map((o, i) => {
          const el = h('button', { class: 'tile sort', type: 'button', 'data-key': i + 1 }, h('kbd', {}, i + 1), h('span', {}, o));
          el.addEventListener('click', () => { gap.textContent = o; gap.classList.add('filled'); if (o === right) { el.classList.add('is-hit'); api.win(); } else { el.classList.add('is-miss'); gap.classList.add('is-miss'); api.lose(lesson); } });
          return el;
        })));
        return { timeout: () => api.lose(lesson) };
      }
    };
  },
  prep() { return gapGame(mpick(MG_PREP), 'In, on or at', 'Time and place'); },
  order() {
    const parts = mpick(MG_ORDER), tiles = mshuffle(parts.map((t, i) => ({ t, i })));
    const lesson = `<b>${esc(parts.join(' '))}${/^(How|Where|What|When|Why|Who)/.test(parts[0]) ? '?' : '.'}</b>`;
    return {
      cmd: 'Build the sentence', sub: `${parts.length} pieces, in order`,
      mount(arena, api) {
        let next = 0;
        const line = h('p', { class: 'mg-line order-line' }, h('span', { class: 'mg-gap' }, '  '));
        arena.append(line);
        arena.append(h('div', { class: 'row center order-tiles' }, tiles.map((p, k) => {
          const el = h('button', { class: 'tile sort', type: 'button', 'data-key': k + 1 }, h('kbd', {}, k + 1), h('span', {}, p.t));
          el.addEventListener('click', () => {
            if (el.disabled) return;
            if (p.i === next) {
              el.disabled = true; el.classList.add('is-used'); next++; Sound.fx('key');
              line.lastChild.before(h('span', { class: 'order-word' }, p.t));
              if (next === parts.length) { line.lastChild.remove(); api.win(); }
            } else { el.classList.add('is-miss'); api.lose(lesson); }
          });
          return el;
        })));
        return { timeout: () => api.lose(lesson) };
      }
    };
  }
};
/* Colour each microgame by the part of the exam it trains */
function microDesk(id) {
  const sk = ((MICRO_TUT[id] || {}).skill || '').toLowerCase();
  if (/speech/.test(sk)) return 'pos';
  if (/tense|irregular|narrative|conditional/.test(sk)) return 'tense';
  if (/passive|auxiliar/.test(sk)) return 'voice';
  return 'proof';
}
function gapGame(it, cmd, sub, stem) {
  const right = it.o[0], [a, b] = it.s.split('___'), opts = mshuffle(it.o);
  const full = (a + right + b).replace(/^./, c => c.toUpperCase());
  return {
    cmd, sub,
    mount(arena, api) {
      const gap = h('span', { class: 'mg-gap' }, '  ');
      arena.append(h('p', { class: 'mg-line' }, a, gap, b, stem ? h('span', { class: 'stem' }, stem) : null));
      arena.append(h('div', { class: 'row center' }, opts.map((o, i) => {
        const el = h('button', { class: 'tile big sort', type: 'button', 'data-key': i + 1 }, h('kbd', {}, i + 1), h('span', {}, o));
        el.addEventListener('click', () => { gap.textContent = o; gap.classList.add('filled'); if (o === right) { el.classList.add('is-hit'); api.win(); } else { el.classList.add('is-miss'); gap.classList.add('is-miss'); api.lose(`<b>${esc(full)}</b>`); } });
        return el;
      })));
      return { timeout: () => api.lose(`<b>${esc(full)}</b>`) };
    }
  };
}

function pressesIntro() {
  history.replaceState(null, '', '#presses');
  const d = Career.data;
  const games = MICRO_IDS.map(id => MICRO_INFO[id]);
  const go = btn('Start Rush', () => { Sound.fx('key'); endSession(); runPresses(); }, 'btn btn-xl btn-sun', 'play');
  go.dataset.next = '1';
  show([h('section', { class: 'presses-intro t-rush' },
    h('div', { class: 'pi-main' },
      h('p', { class: 'eyebrow' }, 'Arcade mode'),
      h('h2', { class: 'big' }, 'Rush'),
      h('p', { class: 'deck' }, `${MICRO_IDS.length} grammar microgames, a few seconds each, ${MICRO_IDS.filter(id => MICRO[id].c1).length} of them at Cambridge C1 level. You have three ink pots and lose one with every miss. Every five rounds it gets faster, and every tenth round is a boss round.${Settings.difficulty === 'legend' ? ' Legend starts two speeds faster.' : ''}`),
      h('div', { class: 'pi-facts' },
        h('span', {}, h('span', { class: 'pi-pots', html: inkPot(true) + inkPot(true) + inkPot(true) }), '3 lives'),
        h('span', {}, icon('zap'), 'Faster every 5 rounds'),
        h('span', {}, icon('trophy'), d.best.presses ? `Best · ${fmt(d.best.presses)} · round ${d.best.round}` : 'No runs yet')),
      h('div', { class: 'row' }, go, btn('Tutorials', () => microTutorial(MICRO_IDS[0]), 'btn btn-lg btn-glass', 'grad'))),
    h('div', { class: 'pi-art', html: SCENES.press.svg() })),
    h('section', { class: 'card' },
      h('div', { class: 'row spread' }, h('h3', {}, icon('zap'), `The ${games.length} microgames`), h('span', { class: 'mono muted' }, 'Tap one to learn it and practise with no lives')),
      h('ul', { class: 'mg-list' }, MICRO_IDS.map((id, i) => {
        const seen = Store.get('microSeen', {})[id];
        const b = h('button', { type: 'button', class: 'mg-item' + (MICRO[id].c1 ? ' is-c1' : '') },
          h('b', {}, MICRO_INFO[id][0], MICRO[id].c1 ? h('span', { class: 'c1-tag' }, 'C1') : null), h('span', {}, MICRO_INFO[id][1]),
          h('span', { class: 'mg-go' }, seen ? 'Practise' : 'How to play', icon('chev')));
        b.addEventListener('click', () => { Sound.fx('key'); microTutorial(id); });
        return h('li', { style: `--i:${i}` }, b);
      }))),
    h('div', { class: 'foot-links' }, btn('Blooper gallery', profileScreen, 'chip-btn', 'layers'))]);
  go.focus();
}

function runPresses(opts = {}) {
  const dkey = opts.diff && DIFFICULTY[opts.diff] ? opts.diff : Settings.difficulty;
  const diff = DIFFICULTY[dkey].time;
  const boost = dkey === 'legend' ? 2 : 0;
  const seed = opts.seed || String(Math.random());
  const S = { round: 0, lives: PRESSES.startLives, score: 0, level: 1 + boost, last: null, wins: 0, bossWins: 0, misprints: [], combo: 0, active: null, paused: false, over: false };
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let raf = 0, lastT = 0;

  const pots = h('div', { class: 'pots', 'aria-label': 'Ink pots left' });
  const roundEl = h('b', {}, '1'), levelEl = h('b', {}, '1'), scoreEl = h('b', { 'data-v': 0 }, '0');
  const fuse = h('div', { class: 'timer fuse' }, h('i'));
  const fuseLabel = h('span', { class: 'sr-only' });
  const stageEl = h('div', { class: 'p-stage' });
  const comboEl = h('b', {}, '×1');
  const trackEl = h('div', { class: 'p-track', 'aria-hidden': 'true' }, Array.from({ length: PRESSES.bossEvery }, (_, i) => h('i', { class: i === PRESSES.bossEvery - 1 ? 'is-boss' : '' })));
  const comboMult = () => Math.min(3, 1 + Math.floor((S.combo || 0) / 3) * 0.5);
  const paintCombo = () => { const m = comboMult(); comboEl.textContent = `×${m}`; comboEl.parentNode && comboEl.parentNode.classList.toggle('is-hot', m > 1); };
  const paintTrack = () => { const pos = ((S.round - 1) % PRESSES.bossEvery); trackEl.querySelectorAll('i').forEach((x, i) => { x.classList.toggle('is-done', i < pos); x.classList.toggle('is-now', i === pos); }); };
  const cover = h('div', { class: 'cover', hidden: true });
  const paintPots = (broke = -1) => pots.replaceChildren(...Array.from({ length: Math.max(S.lives, PRESSES.startLives) }, (_, i) => {
    const w = h('span', { class: 'pot-wrap' + (i === broke ? ' breaking' : '') , html: inkPot(i < S.lives) }); return w;
  }));
  paintPots();
  const pauseBtn = h('button', { class: 'tool', type: 'button', 'aria-label': 'Pause', title: 'Pause (Esc)' }, icon('pause'));
  pauseBtn.addEventListener('click', () => pause());

  show([h('section', { class: 'presses' },
    h('div', { class: 'p-hud' },
      pots,
      h('div', { class: 'hud-right' },
        h('div', { class: 'stat' }, h('span', { class: 'mono' }, 'Round'), roundEl),
        h('div', { class: 'stat' }, h('span', { class: 'mono' }, 'Speed'), levelEl),
        h('div', { class: 'stat' }, h('span', { class: 'mono' }, 'Score'), scoreEl),
        h('div', { class: 'stat combo-stat' }, h('span', { class: 'mono' }, 'Combo'), comboEl),
        pauseBtn)),
    fuse, fuseLabel, trackEl, h('div', { class: 'p-wrap' }, stageEl, cover))], { keys: 'presses', leave: 'Stop and leave' });
  document.body.classList.add('in-presses');

  const onKey = e => {
    if (S.over) return;
    if (e.key === 'Escape' && !document.querySelector('.scrim')) { e.preventDefault(); S.paused ? resume() : pause(); return; }
    if (S.paused) return;
    if (S.active && S.active.key && S.active.key(e)) e.preventDefault();
  };
  const onHide = () => { if (document.hidden) pause(true); };
  document.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', onHide);
  const stopAll = () => {
    timers.forEach(clearTimeout); timers.clear(); cancelAnimationFrame(raf);
    if (S.timer) S.timer.stop();
    document.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onHide);
    document.body.classList.remove('in-presses');
    Music.stop();
  };
  cleanup.push(stopAll);
  Music.start(pressBpm(S.level));
  levelEl.textContent = S.level;
  nextRound();

  function pause(auto = false) {
    if (S.paused || S.over || !S.timer || opts.noPause) return;
    S.paused = true; S.timer.pause(); Music.stop();
    const resumeB = btn('Resume', resume, 'btn', 'play'); resumeB.dataset.next = '1';
    cover.replaceChildren(h('div', {}, h('p', { class: 'kicker' }, auto ? 'Paused while you were away' : 'Paused'), h('h3', {}, 'Taking a break'),
      h('div', { class: 'row center' }, resumeB, btn('Stop and leave', goHome, 'btn ghost'))));
    cover.hidden = false; resumeB.focus();
  }
  function resume() {
    if (!S.paused) return;
    S.paused = false; cover.hidden = true; Music.start(pressBpm(S.level)); lastT = performance.now();
    if (S.timer) S.timer.resume();
    if (S.active && S.active.tick) loop();
  }

  function nextRound() {
    if (S.over) return;
    S.round++;
    const lvl = pressLevel(S.round - 1) + boost;
    roundEl.textContent = S.round; paintTrack();
    if (lvl > S.level) { S.level = lvl; levelEl.textContent = lvl; return levelUp(() => startRound()); }
    startRound();
  }
  function levelUp(then) {
    Music.setBpm(pressBpm(S.level)); Sound.fx('level'); Sound.buzz([30, 40, 30]);
    const tp = TOPICS[Math.floor(Math.random() * TOPICS.length)], trap = tp.traps[0];
    stageEl.replaceChildren(h('div', { class: 'faster' }, h('p', { class: 'kicker' }, `Speed ${S.level}`), h('h2', { class: 'big' }, 'Faster'),
      h('div', { class: 'faster-tip', 'data-desk': tp.desk }, h('p', { class: 'eyebrow' }, `Remember · ${tp.name}`), h('p', {}, h('s', {}, trap[0])), h('p', {}, h('b', {}, trap[1])))));
    later(then, 2600);
  }

  function startRound() {
    const boss = isBossRound(S.round);
    MR = rng(hashStr(seed + ':' + S.round));
    let id = 'boss', game;
    if (boss) game = bossGame();
    else {
      id = mpick(MICRO_IDS.filter(x => x !== S.last)); S.last = id;
      game = BUILD[id]();
    }
    const speed = pressSpeed(S.level);
    const seenAll = Store.get('microSeen', {}), first = !boss && !seenAll[id];
    if (first) { seenAll[id] = true; Store.set('microSeen', seenAll); }
    const cardMs = Math.max(700, 1150 * speed) * (boss ? 1.6 : 1) + (first ? 2200 : 0);
    stageEl.replaceChildren(h('div', { class: 'command' + (boss ? ' boss' : '') + (first ? ' is-new' : ''), 'data-desk': boss ? null : microDesk(id) },
      boss ? h('p', { class: 'kicker' }, 'Boss round') : h('p', { class: 'kicker mono' }, first ? `Round ${S.round} · new microgame` : `Round ${S.round}`),
      h('h2', { class: 'cmd' }, game.cmd), h('p', { class: 'mono' }, game.sub),
      first ? h('p', { class: 'cmd-how' }, MICRO_TUT[id].how.join('. ') + '.') : null));
    Sound.fx(boss ? 'level' : 'key');
    later(() => play(id, game, speed, boss), cardMs);
  }

  function bossGame() {
    const q = mpick(ALL_QUESTIONS.filter(x => x.desk === 'voice'));
    return {
      cmd: 'Swap the voice', sub: 'Win it to get an ink pot back', q,
      mount(arena, api) {
        const ctrl = renderQuestion(q, { onSubmit: a => { const r = Engine.grade(q, a); ctrl.reveal(a, r); r.part === 1 ? api.win() : api.lose(`<b>${esc(Engine.correctText(q))}</b>`); } });
        arena.append(h('article', { class: 'galley small' }, ctrl.el));
        return { timeout: () => { ctrl.lock(); api.lose(`<b>${esc(Engine.correctText(q))}</b>`); }, key(e) { if (e.key === 'Backspace' && ctrl.el.undo) { ctrl.el.undo(); return true; } } };
      }
    };
  }

  function play(id, game, speed, boss) {
    const arena = h('div', { class: 'arena arena-' + id });
    stageEl.replaceChildren(h('p', { class: 'arena-cmd mono' }, game.cmd), arena);
    let settled = false;
    const api = {
      speed,
      win() { if (settled) return; settled = true; finish(true); },
      lose(lesson) { if (settled) return; settled = true; finish(false, lesson); }
    };
    const total = boss ? Math.round(Math.max(20000, 32000 * Math.sqrt(speed)) * diff) : Math.round(PRESSES.baseMs * speed * MICRO[id].time * diff);
    S.active = game.mount(arena, api) || {};
    S.timer = startTimer(total, Date.now() + total, fuse, fuseLabel, () => { S.timedOut = true; if (S.active && S.active.timeout) S.active.timeout(); else api.lose(); });
    S.timedOut = false;
    if (S.active.tick) { lastT = performance.now(); loop(); }

    function finish(won, lesson) {
      S.timer.stop(); cancelAnimationFrame(raf);
      const timedOut = S.timedOut;
      S.active = null;
      later(() => (won ? winBeat(boss) : loseBeat(boss ? 'spill' : timedOut ? 'clock' : MICRO[id].scene, lesson)), won ? 260 : 380);
    }
  }
  function loop() {
    raf = requestAnimationFrame(t => {
      if (S.paused || !S.active || !S.active.tick) return;
      const dt = Math.min(60, t - lastT); lastT = t;
      S.active.tick(dt);
      if (S.active) loop();
    });
  }

  function winBeat(boss) {
    S.combo = (S.combo || 0) + 1;
    const mult = comboMult();
    const pts = Math.round((boss ? 500 : 100 * S.level) * mult);
    S.score += pts; S.wins++; paintCombo();
    burst(stageEl, true);
    if (opts.onUpdate) opts.onUpdate(S);
    tweenNumber(scoreEl, S.score); popPoints(scoreEl, `+${pts}`);
    Sound.fx(boss ? 'win' : 'ok'); Sound.buzz(20);
    let extra = null;
    if (boss) {
      S.bossWins++; Career.unlock('boss');
      if (S.lives < PRESSES.maxLives) { S.lives++; paintPots(); extra = 'Ink pot refilled'; } else extra = 'Pots already full';
    }
    stageEl.replaceChildren(h('div', { class: 'beat win' }, h('div', { class: 'beat-art', html: boss ? winScene() : `<svg viewBox="0 0 60 74" class="mini-inky" aria-hidden="true">${inky('happy', 0, 0, 1, 'a-hop')}</svg>` }),
      h('p', { class: 'kicker' }, boss ? 'Boss beaten' : S.combo >= 3 ? `${S.combo} in a row` : 'Nice'), h('p', { class: 'beat-pts' }, `+${fmt(pts)}`), mult > 1 ? h('p', { class: 'mono' }, `Combo ×${mult}`) : null, extra ? h('p', { class: 'mono' }, extra) : null));
    if (S.round === 10) Career.unlock('presses10');
    if (S.round === 30) Career.unlock('presses30');
    later(nextRound, boss ? 1800 : Math.max(520, 820 * pressSpeed(S.level)));
  }
  function loseBeat(sceneId, lesson) {
    S.lives--; S.combo = 0; paintCombo();
    if (opts.onUpdate) opts.onUpdate(S);
    const sc = SCENES[sceneId];
    const isNew = Career.collect(sceneId);
    S.misprints.push(sceneId);
    paintPots(S.lives);
    Sound.fx('fail'); Sound.buzz([60, 40, 60]); Music.setBpm(pressBpm(S.level) * 0.8);
    const art = h('div', { class: 'beat-art scene-wrap' + (Settings.calm ? ' static' : ''), html: sc.svg() });
    const cont = btn(S.lives > 0 ? 'Keep going' : 'See my score', () => { clearTimeout(auto); timers.delete(auto); go(); }, 'btn', null, 'right');
    cont.dataset.next = '1';
    stageEl.replaceChildren(h('div', { class: 'beat lose' }, art,
      h('div', { class: 'beat-text' },
        h('p', { class: 'kicker' }, isNew ? 'New blooper for the gallery' : 'Oops'),
        h('h2', {}, sc.name), h('p', { class: 'mono muted' }, sc.note),
        lesson ? h('p', { class: 'lesson', html: lesson }) : null,
        h('p', { class: 'mono' }, S.lives > 0 ? `${S.lives} ink pot${S.lives === 1 ? '' : 's'} left` : 'Out of ink'), cont)));
    const go = () => { if (S.over) return; Music.setBpm(pressBpm(S.level)); S.lives > 0 ? nextRound() : gameOver(); };
    const auto = later(go, lesson ? 4200 : 2600);
    shake(stageEl);
  }

  function gameOver() {
    S.over = true; stopAll();
    if (opts.onOver) return opts.onOver(S);
    const d = Career.data, best = S.score > d.best.presses;
    d.best.presses = Math.max(d.best.presses, S.score); d.best.round = Math.max(d.best.round, S.round);
    Career.save();
    const xp = Career.addXp(xpForScore(S.score));
    const head = S.round >= 30 ? 'An unstoppable run'
      : S.round >= 15 ? 'A long, loud run'
      : S.round >= 8 ? 'A decent run'
      : 'The ink ran out early';
    const counts = {}; S.misprints.forEach(id => (counts[id] = (counts[id] || 0) + 1));
    const share = () => `The Daily Clause · Rush\nRound ${S.round} · ${fmt(S.score)} points\n${'■'.repeat(S.wins)}${'□'.repeat(S.misprints.length)}`;
    const again = btn('Run it again', () => { Sound.fx('key'); runPresses(); }, 'btn', 'again');
    again.dataset.next = '1';
    show([h('article', { class: 'paper' }, ...miniMast('Rush'),
      h('p', { class: 'kicker' }, `Final score · ${fmt(S.score)} points${best ? ' · new personal best' : ''}`),
      h('h2', { class: 'headline' }, head),
      h('div', { class: 'cols' },
        h('section', {}, h('p', { class: 'lede' }, `${S.wins} round${S.wins === 1 ? '' : 's'} won, top speed ${S.level}, and the last ink pot ran out on round ${S.round}.` + (S.bossWins ? ` ${S.bossWins} boss round${S.bossWins === 1 ? '' : 's'} beaten.` : '')),
          h('div', { class: 'xp-box' }, h('span', { class: 'mono' }, `+${xpForScore(S.score)} XP · ${xp.after.name}`), h('div', { class: 'bar' }, h('i', { style: `width:${(xp.after.frac * 100).toFixed(1)}%` })))),
        h('section', {}, h('h3', {}, 'Run report'),
          h('table', { class: 'score-table' }, [['Rounds reached', S.round], ['Rounds won', S.wins], ['Top speed', S.level], ['Best on this device', fmt(d.best.presses)]].map(([a, b]) => h('tr', {}, h('td', {}, a), h('td', { class: 'num' }, String(b)))))),
        h('section', {}, h('h3', {}, 'Bloopers this run'),
          h('div', { class: 'mini-gallery' }, Object.keys(counts).map(id => h('figure', {}, h('div', { class: 'static', html: SCENES[id].svg() }), h('figcaption', { class: 'mono' }, `${SCENES[id].name}${counts[id] > 1 ? ` ×${counts[id]}` : ''}`))))))),
      h('div', { class: 'row', style: 'margin-top:24px' }, again, copyButton('Copy result', share), btn('Blooper gallery', profileScreen, 'btn ghost', 'layers'), btn('Home', goHome, 'btn ghost'))], { keys: 'results' });
    again.focus();
    if (best && S.score > 0) confetti();
  }
}
