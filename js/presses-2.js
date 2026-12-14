/* ---------- Rush, part two: six more microgames ---------- */
const MG_PARTICIPLES = [
  ['go', 'went', 'gone'], ['write', 'wrote', 'written'], ['take', 'took', 'taken'], ['begin', 'began', 'begun'],
  ['choose', 'chose', 'chosen'], ['forget', 'forgot', 'forgotten'], ['bring', 'brought', 'brought'], ['speak', 'spoke', 'spoken'],
  ['steal', 'stole', 'stolen'], ['drive', 'drove', 'driven'], ['swim', 'swam', 'swum'], ['throw', 'threw', 'thrown'],
  ['fly', 'flew', 'flown'], ['break', 'broke', 'broken'], ['ride', 'rode', 'ridden'], ['hide', 'hid', 'hidden'],
  ['teach', 'taught', 'taught'], ['catch', 'caught', 'caught'], ['wear', 'wore', 'worn'], ['grow', 'grew', 'grown'],
  ['freeze', 'froze', 'frozen'], ['shake', 'shook', 'shaken'], ['bite', 'bit', 'bitten'], ['seek', 'sought', 'sought']
];
const MG_VOICE_BITS = {
  passive: ['is made', 'was written', 'has been sent', 'are being built', 'is spoken', 'were stolen', 'has been found', 'is being cleaned', 'was given', 'have been sold'],
  active: ['makes', 'wrote', 'has sent', 'are building', 'speaks', 'stole', 'has found', 'is cleaning', 'gave', 'have sold']
};
const MG_PHRASAL_MEAN = [
  ['put off', 'postpone'], ['call off', 'cancel'], ['give up', 'stop trying'], ['look into', 'investigate'],
  ['turn down', 'refuse'], ['come across', 'find by chance'], ['make up', 'invent'], ['set up', 'establish'],
  ['carry out', 'do or perform'], ['run out of', 'have none left'], ['put up with', 'tolerate'], ['bring up', 'mention or raise'],
  ['take after', 'resemble a relative'], ['get over', 'recover from'], ['figure out', 'understand'], ['break down', 'stop working']
];
/* a happened first, b second */
const MG_FIRST = [
  { s: 'When we arrived, the film had already started.', a: 'the film started', b: 'we arrived' },
  { s: 'She had finished her essay before the deadline passed.', a: 'she finished her essay', b: 'the deadline passed' },
  { s: 'By the time the police came, the thief had escaped.', a: 'the thief escaped', b: 'the police came' },
  { s: 'I realised that I had left my keys at home.', a: 'I left my keys', b: 'I realised' },
  { s: 'After he had saved enough money, he bought a car.', a: 'he saved money', b: 'he bought a car' },
  { s: 'The guests had gone when I finally got home.', a: 'the guests left', b: 'I got home' },
  { s: 'Hardly had she sat down when the phone rang.', a: 'she sat down', b: 'the phone rang' },
  { s: 'They were exhausted because they had been running for hours.', a: 'they were running', b: 'they were exhausted' },
  { s: 'Once you have read the instructions, start the test.', a: 'you read the instructions', b: 'you start the test' },
  { s: 'He will have left by the time you get there.', a: 'he leaves', b: 'you get there' },
  { s: 'No sooner had the match begun than it started to rain.', a: 'the match began', b: 'it started to rain' },
  { s: 'I only understood the joke after she had explained it.', a: 'she explained it', b: 'I understood the joke' }
];
const BALLOON_TAGS = ['n', 'v', 'adj', 'adv'];

Object.assign(MICRO, {
  pop:   { scene: 'plane',   time: 1.5, cmd: () => 'Pop it' },
  mole:  { scene: 'press',   time: 1.6, cmd: () => 'Whack the passive' },
  pairs: { scene: 'letters', time: 2.2, cmd: () => 'Memory pairs' },
  spell: { scene: 'pencil',  time: 1.7, cmd: () => 'Spell it' },
  match: { scene: 'coffee',  time: 1.8, cmd: () => 'Match the meaning', c1: true },
  first: { scene: 'clock',   time: 1.3, cmd: () => 'What happened first' }
});
Object.assign(MICRO_INFO, {
  pop: ['Pop it', 'Pop the balloons of one word type'], mole: ['Whack the passive', 'Hit only the passive verb forms'],
  pairs: ['Memory pairs', 'Match each verb with its past participle'], spell: ['Spell it', 'Spell the irregular form letter by letter'],
  match: ['Match the meaning', 'Connect each phrasal verb to its meaning'], first: ['What happened first', 'Read the tenses to order two events']
});
MICRO_IDS.push('pop', 'mole', 'pairs', 'spell', 'match', 'first');
Object.assign(MICRO_TUT, {
  pop: { skill: 'Parts of speech', how: ['Balloons with words float up', 'Pop the three balloons of the word type in the command', 'Popping a wrong balloon costs an ink pot'], tip: 'Use endings as a first clue: -ous and -ful for adjectives, -tion and -ness for nouns, -ly for most adverbs.', controls: 'Tap or click a balloon' },
  mole: { skill: 'Active and passive', how: ['Verb phrases pop out of the holes', 'Whack three passive forms: be + past participle', 'Leave the active forms alone'], tip: 'A passive always has a form of be before the participle: is made, has been sent, are being built.', controls: 'Tap or click a word' },
  pairs: { skill: 'Irregular verbs', how: ['Six cards lie face down', 'Turn two at a time to find a verb and its past participle', 'Match all three pairs before the fuse burns out'], tip: 'Say the three forms out loud as a chant: write, wrote, written. The rhythm helps them stick.', controls: 'Tap or click a card' },
  spell: { skill: 'Irregular verbs', how: ['The command gives a verb and asks for one of its forms', 'Tap the letters in the right order', 'A wrong letter shakes and does not count'], tip: 'Double consonants are the usual trap: written, bitten, forgotten.', controls: 'Tap letters, or type them on a keyboard' },
  match: { skill: 'Phrasal verbs (C1)', how: ['Three phrasal verbs on the left, three meanings on the right', 'Tap a verb, then its meaning', 'A wrong link costs an ink pot'], tip: 'Learn phrasal verbs with a typical object: call off a meeting, carry out research, put up with noise.', controls: 'Tap a verb, then a meaning' },
  first: { skill: 'Narrative tenses', how: ['Read the sentence with two events', 'Tap the event that happened first'], tip: 'The Past Perfect (had + participle) marks the earlier event. With no sooner and hardly, the inverted clause comes first.', controls: 'Tap a card, or press 1 or 2' }
});

Object.assign(BUILD, {
  pop() {
    const tag = mpick(BALLOON_TAGS), name = POS_NAMES[tag];
    const good = mshuffle(MG_WORDS[tag]).slice(0, 3);
    const bad = mshuffle(BALLOON_TAGS.filter(t => t !== tag).flatMap(t => MG_WORDS[t].slice(0, 4))).slice(0, 4);
    const words = mshuffle([...good.map(w => ({ w, ok: true })), ...bad.map(w => ({ w, ok: false }))]);
    return {
      cmd: `Pop the ${name}s`, sub: 'Three balloons. Leave the rest',
      mount(arena, api) {
        let got = 0, done = false;
        const sky = h('div', { class: 'sky' });
        const counter = h('p', { class: 'mono sky-count' }, `0 / 3 ${name}s`);
        const bs = words.map((it, i) => {
          const b = h('button', { class: 'balloon', type: 'button', style: `--hue:${(i * 47) % 360};left:calc((100% - 96px) * ${(i / (words.length - 1)).toFixed(3)})` }, h('span', {}, it.w));
          it.el = b; it.y = 16 + ((i * 37) % 90) + MR() * 8; it.v = 9 + MR() * 6; it.sway = MR() * 6.28;
          b.addEventListener('click', () => {
            if (done || b.classList.contains('is-popped')) return;
            b.classList.add('is-popped'); burst(b, it.ok);
            if (!it.ok) { done = true; return api.lose(`“${esc(it.w)}” is not a ${name}. The ${name}s were <b>${esc(good.join(', '))}</b>`); }
            Sound.fx('key'); got++; counter.textContent = `${got} / 3 ${name}s`;
            if (got === 3) { done = true; api.win(); }
          });
          return b;
        });
        sky.append(...bs);
        arena.append(counter, sky);
        let t = 0;
        return {
          tick(dt) {
            t += dt / 1000;
            words.forEach(it => {
              it.y -= it.v * dt / 1000 * (1.4 / Math.max(0.5, (api.speed || 1)));
              if (it.y < -20) it.y = 108;
              it.el.style.transform = `translate(${Math.sin(t * 1.6 + it.sway) * 10}px, ${it.y * 3.2}px)`;
            });
          },
          timeout: () => api.lose(`The ${name}s were <b>${esc(good.join(', '))}</b>`)
        };
      }
    };
  },
  mole() {
    const pas = mshuffle(MG_VOICE_BITS.passive).slice(0, 4), act = mshuffle(MG_VOICE_BITS.active).slice(0, 5);
    const pool = mshuffle([...pas.map(w => ({ w, ok: true })), ...act.map(w => ({ w, ok: false }))]);
    return {
      cmd: 'Whack the passive', sub: 'Three hits: be + past participle',
      mount(arena, api) {
        let hits = 0, done = false, k = 0, clock = 0;
        const holes = Array.from({ length: 6 }, () => h('div', { class: 'hole' }));
        const counter = h('p', { class: 'mono sky-count' }, '0 / 3');
        arena.append(counter, h('div', { class: 'holes' }, holes));
        function popUp() {
          const free = holes.filter(x => !x.firstChild);
          if (!free.length) return;
          const hole = free[Math.floor(MR() * free.length)];
          const it = pool[k++ % pool.length];
          const m = h('button', { class: 'mole', type: 'button' }, it.w);
          m.addEventListener('click', () => {
            if (done || m.classList.contains('is-hit')) return;
            m.classList.add(it.ok ? 'is-hit' : 'is-miss'); burst(m, it.ok);
            if (!it.ok) { done = true; return api.lose(`“${esc(it.w)}” is active. Passive needs <b>be + past participle</b>`); }
            Sound.fx('key'); hits++; counter.textContent = `${hits} / 3`;
            setTimeout(() => m.remove(), 200);
            if (hits === 3) { done = true; api.win(); }
          });
          hole.append(m);
          setTimeout(() => { if (!done && m.isConnected && !m.classList.contains('is-hit')) { m.classList.add('is-down'); setTimeout(() => m.remove(), 180); } }, 1500 * Math.max(0.6, (api.speed || 1)));
        }
        popUp(); popUp();
        return {
          tick(dt) { clock += dt; const gap = 620 * Math.max(0.6, (api.speed || 1)); if (clock > gap) { clock = 0; popUp(); } },
          timeout: () => api.lose(`Passive forms: <b>${esc(pas.slice(0, 3).join(', '))}</b>`)
        };
      }
    };
  },
  pairs() {
    const verbs = mshuffle(MG_PARTICIPLES.filter(v => v[0] !== v[2])).slice(0, 3);
    const cards = mshuffle(verbs.flatMap((v, i) => [{ t: v[0], p: i }, { t: v[2], p: i }]));
    return {
      cmd: 'Memory pairs', sub: 'Verb and past participle',
      mount(arena, api) {
        let open = [], matched = 0, busy = false;
        const grid = h('div', { class: 'pairs' }, cards.map((c, i) => {
          const b = h('button', { class: 'pcard sort', type: 'button', 'data-key': i + 1, 'aria-label': `Card ${i + 1}` }, h('span', { class: 'pc-back' }, String(i + 1)), h('span', { class: 'pc-face' }, c.t));
          c.el = b;
          b.addEventListener('click', () => {
            if (busy || b.classList.contains('is-open')) return;
            b.classList.add('is-open'); b.setAttribute('aria-label', c.t); Sound.fx('key'); open.push(c);
            if (open.length < 2) return;
            const [x, y] = open; open = [];
            if (x.p === y.p) {
              x.el.classList.add('is-done'); y.el.classList.add('is-done'); burst(y.el, true);
              if (++matched === 3) api.win();
            } else {
              busy = true;
              setTimeout(() => { [x, y].forEach(z => { z.el.classList.remove('is-open'); z.el.setAttribute('aria-label', 'Card'); }); busy = false; }, 560);
            }
          });
          return b;
        }));
        arena.append(grid);
        return { timeout: () => api.lose(verbs.map(v => `<b>${esc(v[0])} → ${esc(v[2])}</b>`).join(' · ')) };
      }
    };
  },
  spell() {
    const v = mpick(MG_PARTICIPLES), useP = MR() < 0.65, target = useP ? v[2] : v[1];
    const extra = mshuffle('aeinorstw'.split('').filter(ch => !target.includes(ch))).slice(0, 2);
    const letters = mshuffle([...target.split(''), ...extra]);
    return {
      cmd: `Spell the ${useP ? 'past participle' : 'past simple'}`, sub: `of “${v[0]}”`,
      mount(arena, api) {
        let pos = 0;
        const slots = target.split('').map(() => h('span', { class: 'slot' }));
        const tiles = letters.map(ch => {
          const b = h('button', { class: 'letter', type: 'button' }, ch);
          b.addEventListener('click', () => press(ch, b));
          return b;
        });
        function press(ch, b) {
          if (pos >= target.length) return;
          if (!b) b = tiles.find(t => !t.disabled && t.textContent === ch);
          if (!b || b.disabled) return;
          if (ch !== target[pos]) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); Sound.fx('bad'); return; }
          b.disabled = true; b.classList.add('is-used');
          slots[pos].textContent = ch; slots[pos].classList.add('is-in'); pos++;
          Sound.fx('key');
          if (pos === target.length) api.win();
        }
        arena.append(h('div', { class: 'slots' }, slots), h('div', { class: 'letters' }, tiles));
        return {
          key(e) { if (/^[a-z]$/i.test(e.key)) { press(e.key.toLowerCase()); return true; } },
          timeout: () => api.lose(`${esc(v[0])} → <b>${esc(v[1])}</b> → <b>${esc(v[2])}</b>`)
        };
      }
    };
  },
  match() {
    const set = mshuffle(MG_PHRASAL_MEAN).slice(0, 3);
    const right = mshuffle(set.slice());
    return {
      cmd: 'Match the meaning', sub: 'Three phrasal verbs',
      mount(arena, api) {
        let sel = null, done = 0;
        const L = set.map(([v]) => h('button', { class: 'mt-l', type: 'button' }, v));
        const R = right.map(([, m]) => h('button', { class: 'mt-r', type: 'button' }, m));
        L.forEach((b, i) => b.addEventListener('click', () => {
          if (b.disabled) return;
          L.forEach(x => x.classList.remove('is-sel')); b.classList.add('is-sel'); sel = i; Sound.fx('key');
        }));
        R.forEach((b, j) => b.addEventListener('click', () => {
          if (sel === null || b.disabled) return;
          const [v, m] = set[sel];
          if (right[j][1] !== m) { b.classList.add('is-miss'); return api.lose(`<b>${esc(v)}</b> means <b>${esc(m)}</b>`); }
          L[sel].disabled = true; b.disabled = true; L[sel].classList.replace('is-sel', 'is-done'); b.classList.add('is-done');
          b.dataset.n = L[sel].dataset.n = String(++done); burst(b, true); sel = null;
          if (done === 3) api.win();
        }));
        arena.append(h('div', { class: 'match' }, h('div', {}, L), h('div', {}, R)));
        return { timeout: () => api.lose(set.map(([v, m]) => `<b>${esc(v)}</b> = ${esc(m)}`).join(' · ')) };
      }
    };
  },
  first() {
    const it = mpick(MG_FIRST);
    const opts = mshuffle([it.a, it.b]);
    return {
      cmd: 'What happened first', sub: 'Read the tenses',
      mount(arena, api) {
        const lesson = `First: <b>${esc(it.a)}</b>. Then: ${esc(it.b)}.`;
        arena.append(h('p', { class: 'mg-line' }, it.s), h('div', { class: 'tl-track' }, h('span', { class: 'mono' }, 'earlier'), h('i'), h('span', { class: 'mono' }, 'later')),
          h('div', { class: 'row center' }, opts.map((o, i) => {
            const b = h('button', { class: 'tile big sort', type: 'button', 'data-key': i + 1 }, h('kbd', {}, i + 1), h('span', {}, o));
            b.addEventListener('click', () => { if (o === it.a) { b.classList.add('is-hit'); api.win(); } else { b.classList.add('is-miss'); api.lose(lesson); } });
            return b;
          })));
        return { timeout: () => api.lose(lesson) };
      }
    };
  }
});

/* Small particle burst from an element: ink drops for a hit, grey for a miss */
function burst(el, good = true) {
  if (Settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = el.getBoundingClientRect();
  const host = h('div', { class: 'burst' + (good ? '' : ' is-bad'), style: `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px` });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, d = 36 + Math.random() * 30;
    host.append(h('i', { style: `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--d:${Math.random() * 80}ms` }));
  }
  document.body.append(host);
  setTimeout(() => host.remove(), 700);
}
