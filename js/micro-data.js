/* ---------- Stop the Presses: microgame pools ---------- */
const POS_NAMES = { n: 'noun', pron: 'pronoun', v: 'verb', adj: 'adjective', adv: 'adverb', prep: 'preposition', conj: 'conjunction', det: 'determiner' };

/* word/tag tokens; p = punctuation */
const MG_TAGGED = [
  'The/det nervous/adj editor/n quickly/adv checked/v the/det final/adj page/n ./p',
  'She/pron and/conj her/det brother/n live/v near/prep the/det old/adj harbour/n ./p',
  'We/pron waited/v patiently/adv outside/prep the/det small/adj theatre/n ./p',
  'Although/conj it/pron rained/v ,/p the/det brave/adj runners/n finished/v the/det race/n ./p',
  'My/det cousin/n writes/v short/adj stories/n for/prep a/det local/adj newspaper/n ./p',
  'They/pron rarely/adv visit/v their/det grandparents/n in/prep winter/n ./p',
  'The/det curious/adj cat/n jumped/v onto/prep the/det wooden/adj table/n ./p',
  'He/pron speaks/v English/n fluently/adv but/conj writes/v it/pron slowly/adv ./p',
  'Several/det students/n solved/v the/det difficult/adj problem/n without/prep help/n ./p',
  'You/pron can/v borrow/v my/det umbrella/n if/conj it/pron rains/v ./p',
  'Our/det team/n played/v brilliantly/adv during/prep the/det final/adj match/n ./p',
  'Nobody/pron noticed/v the/det tiny/adj mistake/n in/prep the/det headline/n ./p'
];
const MG_TAP_TARGETS = ['n', 'v', 'adj', 'adv', 'pron', 'prep'];

/* one error per line, marked with * */
const MG_SWAT = [
  { text: 'She|*don’t*|like|spicy|food|.', fix: 'She doesn’t like spicy food.' },
  { text: 'They|*was*|late|for|the|meeting|.', fix: 'They were late for the meeting.' },
  { text: 'I|have|*went*|there|twice|.', fix: 'I have gone there twice.' },
  { text: 'He|can|*sings*|really|well|.', fix: 'He can sing really well.' },
  { text: 'We|didn’t|*went*|to|school|yesterday|.', fix: 'We didn’t go to school yesterday.' },
  { text: 'There|*is*|many|people|here|.', fix: 'There are many people here.' },
  { text: 'My|sister|*have*|two|cats|.', fix: 'My sister has two cats.' },
  { text: 'The|news|*are*|surprising|today|.', fix: 'The news is surprising today.' },
  { text: 'I|am|*interesting*|in|history|.', fix: 'I am interested in history.' },
  { text: 'She|is|*more*|taller|than|me|.', fix: 'She is taller than me.' },
  { text: 'If|it|*will rain*|,|we|will|stay|home|.', fix: 'If it rains, we will stay home.' },
  { text: 'The|book|was|*wrote*|by|a|famous|author|.', fix: 'The book was written by a famous author.' },
  { text: 'This|is|the|*most good*|film|this|year|.', fix: 'This is the best film this year.' }
];

/* words with one clear part of speech, for falling-word catches and odd-one-out */
const MG_WORDS = {
  n: ['freedom', 'knowledge', 'kitchen', 'journey', 'decision', 'happiness', 'library', 'government'],
  v: ['explain', 'arrive', 'decide', 'borrow', 'describe', 'persuade', 'imagine', 'ignore'],
  adj: ['enormous', 'careful', 'beautiful', 'honest', 'dangerous', 'ancient', 'curious', 'brilliant'],
  adv: ['quickly', 'rarely', 'seldom', 'carefully', 'honestly', 'often', 'extremely', 'gently'],
  prep: ['among', 'beneath', 'towards', 'during', 'despite', 'beside', 'onto', 'into'],
  conj: ['although', 'unless', 'whereas', 'because', 'whenever', 'and', 'but', 'or'],
  pron: ['themselves', 'somebody', 'whom', 'ourselves', 'anyone', 'mine', 'yours', 'nobody'],
  det: ['every', 'the', 'an', 'several']
};
const MG_CATCH_TARGETS = ['n', 'v', 'adj', 'adv', 'prep', 'pron'];

const MG_SORT = [
  { s: 'The chef prepares every dish by hand.', passive: false },
  { s: 'Our neighbours are painting their fence.', passive: false },
  { s: 'Someone has taken my seat.', passive: false },
  { s: 'The students wrote the report last week.', passive: false },
  { s: 'The wind destroyed the old barn.', passive: false },
  { s: 'My grandmother knitted this scarf.', passive: false },
  { s: 'The company will launch a new phone.', passive: false },
  { s: 'They had already sold the tickets.', passive: false },
  { s: 'The bridge was built in 1932.', passive: true },
  { s: 'The windows are cleaned every Friday.', passive: true },
  { s: 'A new hospital is being built downtown.', passive: true },
  { s: 'The results have been published online.', passive: true },
  { s: 'The thief was caught by the police.', passive: true },
  { s: 'Dinner will be served at eight.', passive: true },
  { s: 'The letters had been opened.', passive: true },
  { s: 'English is spoken here.', passive: true }
];

const MG_STAMP = [
  { s: 'She has lived here since 2019.', ok: true },
  { s: 'If I had known, I would have come.', ok: true },
  { s: 'Neither of my friends was invited.', ok: true },
  { s: 'The report has been finished.', ok: true },
  { s: 'I’m looking forward to meeting you.', ok: true },
  { s: 'He suggested taking a taxi.', ok: true },
  { s: 'Everybody has a role to play.', ok: true },
  { s: 'The museum is being renovated.', ok: true },
  { s: 'He don’t know the answer.', ok: false, fix: 'He doesn’t know the answer.' },
  { s: 'I have seen her yesterday.', ok: false, fix: 'I saw her yesterday.' },
  { s: 'She is used to work late.', ok: false, fix: 'She is used to working late.' },
  { s: 'The news are on at six.', ok: false, fix: 'The news is on at six.' },
  { s: 'We discussed about the problem.', ok: false, fix: 'We discussed the problem.' },
  { s: 'I am agree with you.', ok: false, fix: 'I agree with you.' },
  { s: 'The cake was ate by the dog.', ok: false, fix: 'The cake was eaten by the dog.' },
  { s: 'If it will rain, we stay home.', ok: false, fix: 'If it rains, we will stay home.' }
];

/* ___ marks the gap; first option is correct */
const MG_PLUG = [
  { s: 'The road ___ being repaired right now.', o: ['is', 'are', 'has'] },
  { s: 'My keys ___ been stolen.', o: ['have', 'has', 'are'] },
  { s: 'The emails have not ___ answered yet.', o: ['been', 'being', 'be'] },
  { s: 'Lunch ___ served at noon every day.', o: ['is', 'are', 'has'] },
  { s: 'The suspects ___ being questioned by the police.', o: ['are', 'is', 'have'] },
  { s: 'This song ___ written in 1975.', o: ['was', 'is', 'has'] },
  { s: 'The new library ___ just been opened.', o: ['has', 'have', 'is'] },
  { s: 'The tickets are ___ sold online right now.', o: ['being', 'been', 'be'] },
  { s: 'Our flight ___ been delayed.', o: ['has', 'have', 'is'] },
  { s: 'The windows ___ not cleaned very often.', o: ['are', 'is', 'have'] },
  { s: 'The rules ___ explained before every match.', o: ['are', 'is', 'has'] },
  { s: 'The documents have ___ checked twice.', o: ['been', 'being', 'be'] }
];

/* [verb] marks the verb phrase; first tense is correct */
const MG_TRAIN = [
  { s: 'She [has been working] all day.', o: ['Present Perfect Continuous', 'Past Perfect Continuous'] },
  { s: 'They [had left] before we arrived.', o: ['Past Perfect Simple', 'Present Perfect Simple'] },
  { s: 'At noon tomorrow I [will be travelling].', o: ['Future Continuous', 'Future Perfect Simple'] },
  { s: 'We [were watching] TV when it happened.', o: ['Past Continuous', 'Past Simple'] },
  { s: 'He [has just finished] his homework.', o: ['Present Perfect Simple', 'Past Simple'] },
  { s: 'The film [starts] at eight tonight.', o: ['Present Simple', 'Present Continuous'] },
  { s: 'By Friday, I [will have finished].', o: ['Future Perfect Simple', 'Future Continuous'] },
  { s: 'She [writes] for a local newspaper.', o: ['Present Simple', 'Present Continuous'] },
  { s: 'They [are building] a new school.', o: ['Present Continuous', 'Present Perfect Continuous'] },
  { s: 'I [had been studying] for hours.', o: ['Past Perfect Continuous', 'Past Continuous'] },
  { s: 'He [lost] his keys yesterday.', o: ['Past Simple', 'Present Perfect Simple'] },
  { s: 'By May, we [will have been living] here for a year.', o: ['Future Perfect Continuous', 'Future Perfect Simple'] }
];

/* four words, the last is the odd one; why explains it */
const MG_ODD = [
  { w: ['quickly', 'slowly', 'happily', 'lovely'], why: '<b>Lovely</b> ends in -ly but it is an adjective.' },
  { w: ['freedom', 'kitchen', 'journey', 'arrive'], why: '<b>Arrive</b> is a verb; the others are nouns.' },
  { w: ['beneath', 'during', 'among', 'although'], why: '<b>Although</b> is a conjunction; the others are prepositions.' },
  { w: ['enormous', 'honest', 'brave', 'gently'], why: '<b>Gently</b> is an adverb; the others are adjectives.' },
  { w: ['themselves', 'somebody', 'whom', 'several'], why: '<b>Several</b> is a determiner; the others are pronouns.' },
  { w: ['explain', 'persuade', 'ignore', 'happiness'], why: '<b>Happiness</b> is a noun; the others are verbs.' },
  { w: ['unless', 'whereas', 'because', 'despite'], why: '<b>Despite</b> is a preposition; the others are conjunctions.' },
  { w: ['friendly', 'careful', 'ancient', 'often'], why: '<b>Often</b> is an adverb; <i>friendly</i> is an adjective.' },
  { w: ['every', 'the', 'an', 'they'], why: '<b>They</b> is a pronoun; the others are determiners.' },
  { w: ['decision', 'knowledge', 'library', 'describe'], why: '<b>Describe</b> is a verb; the others are nouns.' }
];
