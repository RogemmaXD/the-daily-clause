/* ---------- Rush tutorials: how each microgame works, plus practice with no lives ---------- */
const MICRO_TUT = {
  tap: { skill: 'Parts of speech', how: ['Read the command: it names one word type', 'Tap every word of that type in the sentence', 'The counter shows how many are left'], tip: 'Ask what the word does in this sentence. “Fast” is an adjective in “a fast train” but an adverb in “she drives fast”.', controls: 'Tap or click the words' },
  swat: { skill: 'Error correction', how: ['One word in the sentence is wrong', 'Find it and tap it before the time runs out'], tip: 'Check the verb first: agreement, tense and the form after modals or “to”. Then check prepositions.', controls: 'Tap or click the wrong word' },
  catch: { skill: 'Parts of speech', how: ['Words fall from the top', 'Move the tray under three words of the right type', 'Let every other word fall past'], tip: 'Look at endings: -tion and -ness for nouns, -ous and -ful for adjectives, -ly often for adverbs.', controls: 'Drag on the field, or use the left and right arrow keys' },
  sort: { skill: 'Active and passive', how: ['A sentence appears on the card', 'Send it left if it is active, right if it is passive', 'Two sentences per round'], tip: 'Passive needs a form of “be” (or “get”) plus a past participle: is made, has been sold, is being built.', controls: 'Swipe the card, tap a side, or press the arrow keys' },
  stamp: { skill: 'Error correction', how: ['Read the sentence once, carefully', 'Stamp it Correct or Wrong'], tip: 'At C1 many errors hide in structures: inversion, “suggest + -ing”, “despite + noun”, “by” for deadlines.', controls: 'Tap a stamp, or press 1 or 2' },
  plug: { skill: 'Auxiliaries and passive forms', how: ['One small word is missing', 'Pick the auxiliary that completes the sentence'], tip: 'After “to” use the base form (to be), after “have” the past participle (have been), and “being” after “is” in the continuous passive.', controls: 'Tap an option, or press 1 to 3' },
  train: { skill: 'Verb tenses', how: ['The verb phrase in the sentence is highlighted', 'Send it down the track with the right tense name'], tip: 'Look for the time words: “by” points to a perfect form, “this time next week” to the future continuous.', controls: 'Tap a track, or press the left and right arrow keys' },
  odd: { skill: 'Parts of speech', how: ['Four words, three share a word type', 'Tap the one that does not belong'], tip: 'Do not trust the ending alone: “lovely” and “friendly” end in -ly but are adjectives.', controls: 'Tap a word, or press 1 to 4' },
  irreg: { skill: 'Irregular verbs', how: ['The command asks for the past simple or the past participle', 'Pick the right form of the verb in brackets'], tip: 'Past simple: “Yesterday I went”. Past participle after “have” or in the passive: “I have gone”, “it was written”.', controls: 'Tap an option, or press 1 to 3' },
  agree: { skill: 'Subject and verb agreement', how: ['Read the subject before the gap', 'Pick the singular or plural verb'], tip: '“News”, “economics” and “furniture” take a singular verb. “The police” and “people” take a plural one. With “neither ... nor”, the verb agrees with the nearer subject.', controls: 'Tap an option, or press 1 or 2' },
  prep: { skill: 'Prepositions', how: ['A time or place phrase has a gap', 'Pick in, on or at'], tip: 'At for points (at 6 pm, at the airport), on for days and surfaces (on Monday, on the wall), in for longer periods and enclosed spaces (in July, in the kitchen).', controls: 'Tap an option, or press 1 to 3' },
  order: { skill: 'Word order', how: ['The sentence is broken into pieces', 'Tap them in the right order, from first to last'], tip: 'Find the subject and the verb first. In inversion the auxiliary comes before the subject: “Never have I ...”.', controls: 'Tap the pieces, or press their numbers' },
  form: { skill: 'Use of English Part 3 · Word formation', how: ['The word in capitals is the stem', 'Pick the form that fits the gap: noun, adjective, adverb or verb', 'Check if it needs a negative prefix'], tip: 'Read the whole sentence first. After an article you need a noun; before a noun, an adjective; next to a verb, an adverb. Watch for a negative meaning: un-, in-, dis-, mis-.', controls: 'Tap an option, or press 1 to 3' },
  colloc: { skill: 'Use of English Part 1 · Collocations', how: ['One word of a fixed phrase is missing', 'Pick the word that naturally goes with the others'], tip: 'Learn phrases as blocks: make a decision, pay attention, take into account, strictly prohibited, a slim chance.', controls: 'Tap an option, or press 1 to 3' },
  invert: { skill: 'Inversion', how: ['The sentence starts with a negative or limiting word', 'Pick the words in the right order'], tip: 'After never, rarely, hardly, no sooner, not only, little and under no circumstances, put the auxiliary before the subject: “Never have I seen ...”. “Had I known” means “If I had known”.', controls: 'Tap an option, or press 1 to 3' },
  phrasal: { skill: 'Use of English Part 1 · Phrasal verbs', how: ['A phrasal verb is missing', 'Pick the particle that gives the right meaning'], tip: 'The particle changes the meaning: put off (delay), put up with (tolerate), take after (look like), take over (take control).', controls: 'Tap an option, or press 1 to 3' },
  link: { skill: 'Linkers', how: ['A linking word is missing', 'Pick the one that fits the grammar and the meaning'], tip: 'Despite and in spite of take a noun or -ing. Although takes a full clause. However and nevertheless start a new sentence. Unless means “if not”.', controls: 'Tap an option, or press 1 to 3' },
  cond: { skill: 'Conditionals and wishes', how: ['The sentence talks about an unreal or imagined situation', 'Pick the verb form that fits'], tip: 'Past regrets: wish + past perfect. Present wishes: wish + past simple. Mixed conditional: if + past perfect, would + base form now. It is high time + past simple.', controls: 'Tap an option, or press 1 to 3' },
  key: { skill: 'Use of English Part 4 · Key word transformation', how: ['Read the first sentence', 'Complete the second sentence so it means the same', 'The answer must use the key word, unchanged'], tip: 'In the exam you write 3 to 6 words, including the key word, and you can earn two marks. Check that the meaning, the tense and the key word all stay the same.', controls: 'Tap an option, or press 1 to 3' }
};

function microTutorial(id = MICRO_IDS[0]) {
  history.replaceState(null, '', '#rush-tutorial');
  const [name, line] = MICRO_INFO[id], t = MICRO_TUT[id], idx = MICRO_IDS.indexOf(id);
  const prevId = MICRO_IDS[(idx - 1 + MICRO_IDS.length) % MICRO_IDS.length], nextId = MICRO_IDS[(idx + 1) % MICRO_IDS.length];
  let relaxed = Store.get('tutRelaxed', true), round = null, tries = 0, wins = 0;
  const seen = Store.get('microSeen', {}); seen[id] = true; Store.set('microSeen', seen);

  const fuse = h('div', { class: 'timer fuse' }, h('i'));
  const fuseLabel = h('span', { class: 'sr-only' });
  const stage = h('div', { class: 'tut-stage' });
  const tally = h('span', { class: 'tut-tally mono' }, 'No tries yet');
  const speedSw = h('input', { type: 'checkbox', id: 'tut-relaxed', class: 'switch' }); speedSw.checked = relaxed;
  speedSw.addEventListener('change', () => { relaxed = speedSw.checked; Store.set('tutRelaxed', relaxed); });

  const start = () => {
    if (round) round.stop();
    round = practiceRound(id, stage, fuse, fuseLabel, relaxed, (won, lesson) => {
      tries++; if (won) wins++;
      tally.textContent = `${wins} of ${tries} right`;
      Sound.fx(won ? 'ok' : 'fail');
      const again = btn(won ? 'Another one' : 'Try another', start, 'btn', 'again'); again.dataset.next = '1';
      stage.replaceChildren(h('div', { class: 'tut-result ' + (won ? 'ok' : 'bad') },
        h('p', { class: 'tut-verdict' }, icon(won ? 'check' : 'alert'), won ? 'Nice, you got it' : 'Not this time'),
        lesson ? h('p', { class: 'lesson', html: lesson }) : null,
        h('div', { class: 'row center' }, again)));
      again.focus();
    });
  };
  const onKey = e => { if (round && round.key && round.key(e)) e.preventDefault(); };
  document.addEventListener('keydown', onKey);
  cleanup.push(() => { document.removeEventListener('keydown', onKey); if (round) round.stop(); });

  const startBtn = btn('Start practice', start, 'btn btn-lg btn-sun', 'play'); startBtn.dataset.next = '1';
  stage.append(h('div', { class: 'tut-ready' }, h('p', {}, 'No lives and no score here. Play as many rounds as you like.'), startBtn));

  show([h('section', { class: 'tut page' + (MICRO[id].c1 ? ' is-c1' : '') },
    h('div', { class: 'tut-head' },
      h('div', {},
        h('p', { class: 'eyebrow' }, `Tutorial · ${idx + 1} of ${MICRO_IDS.length}`, MICRO[id].c1 ? h('span', { class: 'c1-tag' }, 'C1') : null),
        h('h2', {}, name), h('p', { class: 'deck' }, line)),
      h('div', { class: 'tut-nav' },
        btn(MICRO_INFO[prevId][0], () => microTutorial(prevId), 'btn btn-glass', 'left'),
        btn(MICRO_INFO[nextId][0], () => microTutorial(nextId), 'btn btn-glass', null, 'right'))),
    h('div', { class: 'tut-grid' },
      h('div', { class: 'card tut-how' },
        h('p', { class: 'tut-skill' }, icon('grad'), t.skill),
        h('h3', {}, 'How to play'),
        h('ol', { class: 'steps' }, t.how.map((x, i) => h('li', { style: `--i:${i}` }, h('span', { class: 'step-n' }, String(i + 1)), h('span', {}, x)))),
        h('p', { class: 'tut-controls' }, icon('target'), t.controls),
        h('div', { class: 'tut-tip' }, h('b', {}, icon('bulb'), 'Grammar tip'), h('p', {}, t.tip))),
      h('div', { class: 'card tut-play' },
        h('div', { class: 'row spread' }, h('h3', {}, 'Practice'), tally),
        h('label', { class: 'tut-switch', for: 'tut-relaxed' }, speedSw, h('span', {}, 'Relaxed timer, twice as long')),
        fuse, fuseLabel, stage)),
    h('div', { class: 'foot-links' },
      btn('All microgames', pressesIntro, 'chip-btn', 'layers'),
      btn('Start Rush', () => { endSession(); runPresses(); }, 'chip-btn', 'zap')))]);
  startBtn.focus();
}

/* One microgame round outside Rush. Returns { stop, key }. */
function practiceRound(id, stage, fuse, fuseLabel, relaxed, onEnd) {
  MR = Math.random;
  const game = BUILD[id]();
  const arena = h('div', { class: 'arena arena-' + id });
  stage.replaceChildren(h('div', { class: 'tut-cmd' }, h('b', {}, game.cmd), h('span', { class: 'mono' }, game.sub)), arena);
  let settled = false, raf = 0, lastT = performance.now(), active = {}, timer = null;
  const end = (won, lesson) => {
    if (settled) return; settled = true;
    if (timer) timer.stop(); cancelAnimationFrame(raf); active = {};
    setTimeout(() => onEnd(won, lesson), won ? 300 : 450);
  };
  const api = { speed: relaxed ? 1.35 : 1, win: () => end(true), lose: lesson => end(false, lesson) };
  active = game.mount(arena, api) || {};
  const total = Math.round(PRESSES.baseMs * MICRO[id].time * (relaxed ? 2 : 1) * DIFFICULTY[Settings.difficulty].time);
  timer = startTimer(total, Date.now() + total, fuse, fuseLabel, () => { if (active.timeout) active.timeout(); else api.lose(); });
  const loop = () => { raf = requestAnimationFrame(t => { if (settled || !active.tick) return; const dt = Math.min(60, t - lastT); lastT = t; active.tick(dt); loop(); }); };
  if (active.tick) loop();
  return {
    stop() { settled = true; if (timer) timer.stop(); cancelAnimationFrame(raf); },
    key(e) { return !settled && active.key ? active.key(e) : false; }
  };
}
