/* ---------- Learn: a short guide for each part, then practice ---------- */
const LEARN = {
  pos: {
    key: 'A word’s type depends on its job in this sentence. The same word can be a noun in one sentence and a verb in the next.',
    steps: ['Find the word it is attached to', 'Ask what job it does there', 'Check the clues: an article before it, an -ly ending, a noun after it'],
    examples: [
      ['They [water] the plants every morning.', 'verb', 'It is the action that “they” do.'],
      ['Can I have a glass of [water]?', 'noun', '“A glass of” is followed by a thing.'],
      ['The [fast] train leaves at nine.', 'adjective', 'It describes the noun “train”.'],
      ['She drives too [fast].', 'adverb', 'It describes how she drives.'],
      ['[Few] people came to the meeting.', 'determiner', 'It comes before a noun and tells you how many.'],
      ['I waited [until] midnight.', 'preposition', 'It is followed by a noun: midnight.'],
      ['I waited [until] she called.', 'conjunction', 'It is followed by a whole clause: she called.'],
      ['The man [who] called you is here.', 'pronoun', 'It stands for “the man” and starts a relative clause.']
    ],
    traps: [
      ['“Hard” and “fast” are always adjectives', 'They are adverbs after a verb: work hard, run fast.'],
      ['“That” is always a determiner', 'In “the book that you lent me” it replaces the noun, so it is a pronoun.'],
      ['Words after “the” are always nouns', 'Not if a noun follows: in “the old house” old is an adjective.'],
      ['“Since” and “before” have one type', 'Before a noun they are prepositions, before a clause they are conjunctions.']
    ]
  },
  tense: {
    key: 'Look at the helper verbs before the main verb. Had, have been, will have and was tell you most of the tense on their own.',
    steps: ['Underline every helper verb', 'Check the main verb: base, -ing or past participle', 'Match the pattern to the timeline'],
    timeline: [
      { when: 'Past', items: ['Past Simple · I worked', 'Past Continuous · I was working', 'Past Perfect · I had worked', 'Past Perfect Continuous · I had been working'] },
      { when: 'Now', items: ['Present Simple · I work', 'Present Continuous · I am working', 'Present Perfect · I have worked', 'Present Perfect Continuous · I have been working'] },
      { when: 'Future', items: ['Future Simple · I will work', 'Future Continuous · I will be working', 'Future Perfect · I will have worked', 'Future Perfect Continuous · I will have been working'] }
    ],
    examples: [
      ['The film [had already started] when we arrived.', 'Past Perfect Simple', 'had + past participle: finished before another past moment.'],
      ['She [has been studying] for six years.', 'Present Perfect Continuous', 'have/has been + -ing: started in the past and still going.'],
      ['This time tomorrow I [will be flying] to Lima.', 'Future Continuous', 'will be + -ing: in progress at a future moment.'],
      ['The train [leaves] at 6:15 tomorrow.', 'Present Simple', 'Timetables use the Present Simple, even for the future.']
    ],
    traps: [
      ['“Tomorrow” means the verb is future', 'Timetables and plans use present tenses: the train leaves, I am meeting her.'],
      ['Been always means Present Perfect', 'Count the helpers: had been + -ing is Past Perfect Continuous.'],
      ['Past Simple and Present Perfect are the same', 'Past Simple needs a finished time (yesterday); Present Perfect connects to now.']
    ]
  },
  voice: {
    key: 'To go from active to passive, the object becomes the subject, the tense stays the same, and the main verb becomes a past participle after a form of be.',
    steps: ['Find the object and move it to the front', 'Keep the tense and add be in that tense', 'Use the past participle, then add by + agent only if it matters'],
    formula: [
      ['Present Simple', 'They clean the room.', 'The room is cleaned.', 'The room is not cleaned.'],
      ['Present Continuous', 'They are cleaning the room.', 'The room is being cleaned.', 'The room is not being cleaned.'],
      ['Present Perfect', 'They have cleaned the room.', 'The room has been cleaned.', 'The room has not been cleaned.']
    ],
    examples: [
      ['Engineers [are repairing] the bridge.', 'The bridge is being repaired by engineers.', 'Present Continuous keeps being.'],
      ['Someone [has stolen] my bike.', 'My bike has been stolen.', 'Someone is unknown, so the agent goes.'],
      ['The letters [are not checked] by the manager.', 'The manager does not check the letters.', 'Back to active: the agent becomes the subject.']
    ],
    traps: [
      ['Change the tense when you change the voice', 'The tense never changes. Only the form of be shows it.'],
      ['Always add “by someone”', 'Leave the agent out when it is unknown, obvious or general.'],
      ['Use -ing after being', 'After being you still need a past participle: being repaired, not being repairing.']
    ]
  },
  proof: {
    key: 'Each sentence has exactly one error. Read it once for meaning, then once more for agreement, word form and the small words around the verb.',
    steps: ['Read for meaning first', 'Check subject and verb agreement', 'Check fixed patterns: for/since, despite, look forward to'],
    examples: [
      ['I have lived here [since] five years.', 'for', 'For goes with a length of time, since with a starting point.'],
      ['If I [would have known], I would have helped.', 'had known', 'The if clause of the third conditional uses had + past participle.'],
      ['She gave me some useful [advices].', 'advice', 'Advice is uncountable: no plural and no a/an.'],
      ['I look forward to [see] you.', 'seeing', 'To here is a preposition, so it takes -ing.'],
      ['[Despite of] the rain, we went out.', 'Despite', 'Despite never takes of. In spite of does.'],
      ['Everybody [have] finished.', 'has', 'Everybody is singular, so the verb is singular.']
    ],
    traps: [
      ['Long sentences hide more than one error', 'There is only ever one. When you find it, stop and fix it.'],
      ['The error is always the verb', 'It is often a small word: a preposition, an article or a plural -s.'],
      ['Inversion is always wrong', 'After hardly, never and rarely at the start, the auxiliary comes before the subject.']
    ]
  }
};

function markTarget(text) {
  const p = parseTarget(text);
  return [p.before, h('mark', {}, p.target), p.after];
}

function learnScreen(deskId = Store.get('learnTab', 'pos')) {
  history.replaceState(null, '', '#learn');
  if (!LEARN[deskId]) deskId = 'pos';
  Store.set('learnTab', deskId);
  const d = deskOf(deskId), L = LEARN[deskId];
  const tabs = h('div', { class: 'part-tabs', role: 'tablist', 'aria-label': 'Parts' }, DESKS.map(x =>
    h('button', { class: 'part-tab', type: 'button', role: 'tab', 'data-desk': x.id, 'aria-selected': String(x.id === deskId), onclick: () => { Sound.fx('key'); learnScreen(x.id); } },
      h('span', { class: 'part-num sm' }, String(x.n)), x.name)));

  let extra = null;
  if (L.timeline) extra = h('section', { class: 'card' }, h('h3', {}, 'The twelve tenses on one line'),
    h('div', { class: 'timeline' }, L.timeline.map(col => h('div', { class: 'tl-col' }, h('b', { class: 'tl-when' }, col.when), col.items.map(t => { const [n, e] = t.split(' · '); return h('p', { class: 'tl-item' }, h('span', {}, n), h('em', {}, e)); })))));
  if (L.formula) extra = h('section', { class: 'card' }, h('h3', {}, 'Active to passive, three tenses'),
    h('div', { class: 'table-wrap' }, h('table', { class: 'key-table formula' }, h('thead', {}, h('tr', {}, ['Tense', 'Active', 'Passive', 'Negative'].map(t => h('th', {}, t)))),
      h('tbody', {}, L.formula.map(r => h('tr', {}, r.map((c, i) => h('td', { class: i === 0 ? 'rule-name' : i > 1 ? 'hl' : '' }, c))))))));

  const exTitle = deskId === 'voice' ? 'Worked examples' : deskId === 'proof' ? 'Errors to know' : 'Same word, different job';
  const examples = h('section', { class: 'card span-2' }, h('h3', {}, exTitle), h('div', { class: 'ex-list' }, L.examples.map(([t, a, why], i) =>
    h('div', { class: 'ex', style: `--i:${i}` }, h('p', { class: 'ex-s' }, markTarget(t)), h('p', { class: 'ex-a' }, icon(deskId === 'proof' ? 'edit' : 'right'), h('b', {}, a)), h('p', { class: 'ex-why' }, why)))));

  const traps = h('section', { class: 'card' + (L.timeline || L.formula ? '' : ' span-2') }, h('h3', {}, 'Watch out'), h('ul', { class: 'traps' }, L.traps.map(([myth, fact]) =>
    h('li', {}, h('span', { class: 'myth' }, icon('x'), myth), h('span', { class: 'fact' }, icon('check'), fact)))));

  show([h('div', { class: 'page learn' },
    h('div', { class: 'page-head' }, h('p', { class: 'eyebrow' }, 'Learn'), h('h1', {}, 'Grammar guide'), h('p', { class: 'play-sub' }, 'A short guide for each part of the game, then practice that counts towards your stats.')),
    tabs,
    h('section', { class: 'learn-hero', 'data-desk': deskId },
      h('div', {}, h('p', { class: 'eyebrow' }, `Part ${d.n} · ${d.cat}`), h('h2', {}, d.name), h('p', { class: 'learn-key' }, L.key),
        h('ol', { class: 'steps' }, L.steps.map(s => h('li', {}, s))),
        h('div', { class: 'row' },
          btn(`Practise 10 from the bank`, () => { Sound.fx('key'); practisePart(deskId); }, 'btn btn-lg', 'play'),
          btn('Play the official 10', () => { Sound.fx('key'); endSession(); playLocal({ mode: 'solo', names: [playerName() || 'Player'], queue: QUESTIONS.filter(q => q.desk === deskId) }); }, 'btn btn-lg ghost'))),
      h('div', { class: 'learn-facts' },
        h('div', {}, h('b', {}, `${d.time} s`), h('span', {}, 'per question')),
        h('div', {}, h('b', {}, String(ALL_QUESTIONS.filter(q => q.desk === deskId).length)), h('span', {}, 'questions')),
        h('div', {}, h('b', {}, String(TOPICS.filter(t => t.desk === deskId).length)), h('span', {}, 'topics')),
        h('div', {}, h('b', {}, String(RULES[deskId].rows.length)), h('span', {}, 'rules')))),
    h('div', { class: 'learn-grid' },
      topicsSection(deskId),
      h('section', { class: 'card span-2' }, h('h3', {}, RULES[deskId].title), ruleCard(deskId)),
      extra, extra ? traps : null, examples, extra ? null : traps),
    h('div', { class: 'foot-links' }, btn('Answer key for the teacher', keyScreen, 'chip-btn', 'key'), btn('Rules and scoring', rulesScreen, 'chip-btn', 'book')))], { tab: 'learn' });
}
