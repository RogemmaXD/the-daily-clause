/* ---------- Rush mode: second batch of microgame content (doubles every pool) and four new pools ---------- */
MG_TAGGED.push(
  'The/det tired/adj players/n walked/v slowly/adv towards/prep the/det bus/n ./p',
  'I/pron always/adv drink/v green/adj tea/n after/prep lunch/n ./p',
  'Their/det new/adj neighbours/n are/v very/adv friendly/adj ./p',
  'She/pron opened/v the/det heavy/adj door/n and/conj stepped/v inside/adv ./p',
  'Every/det morning/n ,/p my/det dog/n waits/v patiently/adv by/prep the/det gate/n ./p',
  'We/pron visited/v an/det ancient/adj temple/n in/prep Kyoto/n ./p',
  'He/pron sometimes/adv forgets/v his/det keys/n at/prep work/n ./p',
  'The/det loud/adj music/n kept/v us/pron awake/adj until/prep midnight/n ./p',
  'Because/conj she/pron trained/v hard/adv ,/p she/pron won/v the/det final/adj race/n ./p',
  'Those/det tiny/adj birds/n build/v nests/n under/prep our/det roof/n ./p',
  'Maria/n quietly/adv closed/v the/det window/n before/prep dinner/n ./p',
  'They/pron painted/v the/det old/adj fence/n yesterday/adv ./p'
);
MG_SWAT.push(
  { text: 'He|*don’t*|play|tennis|anymore|.', fix: 'He doesn’t play tennis anymore.' },
  { text: 'We|*was*|very|tired|after|the|trip|.', fix: 'We were very tired after the trip.' },
  { text: 'She|has|*ate*|all|the|cookies|.', fix: 'She has eaten all the cookies.' },
  { text: 'I|*must to*|finish|this|today|.', fix: 'I must finish this today.' },
  { text: 'There|*isn’t*|any|apples|left|.', fix: 'There aren’t any apples left.' },
  { text: 'My|parents|*lives*|near|the|beach|.', fix: 'My parents live near the beach.' },
  { text: 'I|have|lived|here|*since*|three|years|.', fix: 'I have lived here for three years.' },
  { text: 'He|is|*boring*|in|this|class|and|wants|to|leave|.', fix: 'He is bored in this class and wants to leave.' },
  { text: 'This|test|was|*more easy*|than|the|last|one|.', fix: 'This test was easier than the last one.' },
  { text: 'The|letter|was|*sended*|yesterday|.', fix: 'The letter was sent yesterday.' },
  { text: 'She|*didn’t*|came|to|class|today|.', fix: 'She didn’t come to class today.' },
  { text: 'Can|you|give|me|*an*|information|?', fix: 'Can you give me some information?' },
  { text: 'I’m|good|*in*|maths|.', fix: 'I’m good at maths.' }
);
Object.entries({
  n: ['courage', 'village', 'opinion', 'honesty', 'ceiling', 'evidence', 'friendship', 'luggage'],
  v: ['disappear', 'breathe', 'complain', 'deliver', 'forgive', 'pretend', 'remain', 'arrive'],
  adj: ['shiny', 'nervous', 'generous', 'fragile', 'polite', 'tiny', 'famous', 'delicious'],
  adv: ['always', 'soon', 'nearly', 'quietly', 'abroad', 'recently', 'badly', 'almost'],
  prep: ['without', 'against', 'throughout', 'except', 'upon', 'via'],
  conj: ['while', 'whether', 'nor', 'whereas'],
  pron: ['herself', 'everyone', 'something', 'whoever', 'ours', 'theirs', 'each other', 'none'],
  det: ['a', 'my', 'their', 'our', 'your']
}).forEach(([k, ws]) => ws.forEach(w => { if (!Object.values(MG_WORDS).some(list => list.includes(w))) MG_WORDS[k].push(w); }));
MG_SORT.push(
  { s: 'The children are building a sandcastle.', passive: false },
  { s: 'My uncle repairs old radios.', passive: false },
  { s: 'Someone has opened the window.', passive: false },
  { s: 'The orchestra played Beethoven last night.', passive: false },
  { s: 'Our teacher will mark the tests tomorrow.', passive: false },
  { s: 'The cat is chasing a butterfly.', passive: false },
  { s: 'They haven’t found the keys yet.', passive: false },
  { s: 'Lightning struck the old oak tree.', passive: false },
  { s: 'The parcel was delivered this morning.', passive: true },
  { s: 'Rice is grown in many parts of Asia.', passive: true },
  { s: 'The road is being repaired this week.', passive: true },
  { s: 'The winner will be announced on Friday.', passive: true },
  { s: 'My bike has been stolen.', passive: true },
  { s: 'The cake was eaten before the party started.', passive: true },
  { s: 'These photos were taken in Iceland.', passive: true },
  { s: 'The match has been cancelled because of the rain.', passive: true }
);
MG_STAMP.push(
  { s: 'I have been working here for two years.', ok: true },
  { s: 'She’s good at drawing portraits.', ok: true },
  { s: 'There are fewer students this year.', ok: true },
  { s: 'He asked me where I lived.', ok: true },
  { s: 'The film was so boring that I fell asleep.', ok: true },
  { s: 'We were told to wait outside.', ok: true },
  { s: 'Neither the bus nor the train was on time.', ok: true },
  { s: 'I wish I had studied harder.', ok: true },
  { s: 'She explained me the answer.', ok: false, fix: 'She explained the answer to me.' },
  { s: 'I’m boring in this lesson.', ok: false, fix: 'I’m bored in this lesson.' },
  { s: 'He has gone to Paris last year.', ok: false, fix: 'He went to Paris last year.' },
  { s: 'Is more cold today than yesterday.', ok: false, fix: 'It is colder today than yesterday.' },
  { s: 'The police is looking for the thief.', ok: false, fix: 'The police are looking for the thief.' },
  { s: 'She made me to clean my room.', ok: false, fix: 'She made me clean my room.' },
  { s: 'I didn’t saw anything.', ok: false, fix: 'I didn’t see anything.' },
  { s: 'Despite of the rain, we went out.', ok: false, fix: 'Despite the rain, we went out.' }
);
MG_PLUG.push(
  { s: 'The bridge ___ built in 1890.', o: ['was', 'were', 'is'] },
  { s: 'The new stadium is being ___ right now.', o: ['built', 'build', 'building'] },
  { s: 'My phone ___ been repaired.', o: ['has', 'have', 'is'] },
  { s: 'Breakfast is ___ from seven to ten.', o: ['served', 'serve', 'serving'] },
  { s: 'The thieves ___ caught last night.', o: ['were', 'was', 'have'] },
  { s: 'The results will ___ announced tomorrow.', o: ['be', 'been', 'being'] },
  { s: 'This room ___ not been cleaned for weeks.', o: ['has', 'have', 'is'] },
  { s: 'The cars ___ washed every Saturday.', o: ['are', 'is', 'were being'] },
  { s: 'The letter hasn’t ___ sent yet.', o: ['been', 'being', 'be'] },
  { s: 'Our homework ___ being checked now.', o: ['is', 'are', 'has'] },
  { s: 'Spanish ___ spoken in more than twenty countries.', o: ['is', 'are', 'has'] },
  { s: 'The windows were ___ by the storm.', o: ['broken', 'broke', 'breaking'] }
);
MG_TRAIN.push(
  { s: 'Right now, the baby [is sleeping].', o: ['Present Continuous', 'Present Simple'] },
  { s: 'I [have lost] my keys again.', o: ['Present Perfect Simple', 'Past Simple'] },
  { s: 'She [was reading] when the lights went out.', o: ['Past Continuous', 'Past Perfect Continuous'] },
  { s: 'We [had finished] dinner before they arrived.', o: ['Past Perfect Simple', 'Past Simple'] },
  { s: 'Water [boils] at 100 degrees.', o: ['Present Simple', 'Present Continuous'] },
  { s: 'Next year I [will study] in Canada.', o: ['Future Simple', 'Future Continuous'] },
  { s: 'They [have been playing] for three hours.', o: ['Present Perfect Continuous', 'Present Perfect Simple'] },
  { s: 'He [visited] his grandmother last Sunday.', o: ['Past Simple', 'Present Perfect Simple'] },
  { s: 'By 2030 they [will have built] the new line.', o: ['Future Perfect Simple', 'Future Simple'] },
  { s: 'I [will be working] at eight tomorrow.', o: ['Future Continuous', 'Future Simple'] },
  { s: 'She [had been crying] before I came in.', o: ['Past Perfect Continuous', 'Past Continuous'] },
  { s: 'We [are meeting] Tom at five today.', o: ['Present Continuous', 'Present Simple'] }
);
MG_ODD.push(
  { w: ['happy', 'proud', 'tall', 'quickly'], why: '<b>Quickly</b> is an adverb; the others are adjectives.' },
  { w: ['under', 'behind', 'across', 'because'], why: '<b>Because</b> is a conjunction; the others are prepositions.' },
  { w: ['ourselves', 'nobody', 'mine', 'every'], why: '<b>Every</b> is a determiner; the others are pronouns.' },
  { w: ['disappear', 'deliver', 'forgive', 'courage'], why: '<b>Courage</b> is a noun; the others are verbs.' },
  { w: ['ugly', 'lonely', 'silly', 'softly'], why: '<b>Softly</b> is an adverb; <i>ugly, lonely, silly</i> are adjectives ending in -ly.' },
  { w: ['and', 'or', 'but', 'with'], why: '<b>With</b> is a preposition; the others are coordinating conjunctions.' },
  { w: ['village', 'opinion', 'honesty', 'polite'], why: '<b>Polite</b> is an adjective; the others are nouns.' },
  { w: ['soon', 'recently', 'abroad', 'famous'], why: '<b>Famous</b> is an adjective; the others are adverbs.' },
  { w: ['my', 'their', 'every', 'herself'], why: '<b>Herself</b> is a pronoun; the others are determiners.' },
  { w: ['breathe', 'pretend', 'remain', 'fragile'], why: '<b>Fragile</b> is an adjective; the others are verbs.' }
);

/* New pools */
/* base, past simple, past participle */
const MG_IRREG = [
  ['begin', 'began', 'begun'], ['break', 'broke', 'broken'], ['bring', 'brought', 'brought'], ['build', 'built', 'built'],
  ['buy', 'bought', 'bought'], ['catch', 'caught', 'caught'], ['choose', 'chose', 'chosen'], ['come', 'came', 'come'],
  ['drink', 'drank', 'drunk'], ['drive', 'drove', 'driven'], ['eat', 'ate', 'eaten'], ['fall', 'fell', 'fallen'],
  ['feel', 'felt', 'felt'], ['fly', 'flew', 'flown'], ['forget', 'forgot', 'forgotten'], ['freeze', 'froze', 'frozen'],
  ['give', 'gave', 'given'], ['go', 'went', 'gone'], ['grow', 'grew', 'grown'], ['hide', 'hid', 'hidden'],
  ['know', 'knew', 'known'], ['leave', 'left', 'left'], ['lose', 'lost', 'lost'], ['ride', 'rode', 'ridden'],
  ['ring', 'rang', 'rung'], ['rise', 'rose', 'risen'], ['run', 'ran', 'run'], ['see', 'saw', 'seen'],
  ['sell', 'sold', 'sold'], ['shake', 'shook', 'shaken'], ['sing', 'sang', 'sung'], ['speak', 'spoke', 'spoken'],
  ['steal', 'stole', 'stolen'], ['swim', 'swam', 'swum'], ['take', 'took', 'taken'], ['teach', 'taught', 'taught'],
  ['tear', 'tore', 'torn'], ['think', 'thought', 'thought'], ['throw', 'threw', 'thrown'], ['wake', 'woke', 'woken'],
  ['wear', 'wore', 'worn'], ['write', 'wrote', 'written']
];
/* subject-verb agreement: ___ gap; first option is correct */
const MG_AGREE = [
  { s: 'The news ___ good today.', o: ['is', 'are'] }, { s: 'My jeans ___ too tight.', o: ['are', 'is'] },
  { s: 'Everybody ___ the answer.', o: ['knows', 'know'] }, { s: 'The police ___ arrived.', o: ['have', 'has'] },
  { s: 'Mathematics ___ my favourite subject.', o: ['is', 'are'] }, { s: 'Neither of them ___ ready.', o: ['is', 'are'] },
  { s: 'There ___ a lot of people outside.', o: ['are', 'is'] }, { s: 'The children ___ in the garden.', o: ['are', 'is'] },
  { s: 'One of my friends ___ in Berlin.', o: ['lives', 'live'] }, { s: 'Ten kilometres ___ a long way to walk.', o: ['is', 'are'] },
  { s: 'My family and I ___ going to the beach.', o: ['are', 'is'] }, { s: 'Each student ___ a locker.', o: ['has', 'have'] },
  { s: 'The furniture ___ very old.', o: ['is', 'are'] }, { s: 'These scissors ___ sharp.', o: ['are', 'is'] },
  { s: 'Somebody ___ left the door open.', o: ['has', 'have'] }, { s: 'The people next door ___ very loud.', o: ['are', 'is'] }
];
/* in / on / at; first option is correct */
const MG_PREP = [
  { s: '___ Monday', o: ['on', 'in', 'at'] }, { s: '___ July', o: ['in', 'on', 'at'] }, { s: '___ 6 pm', o: ['at', 'on', 'in'] },
  { s: '___ 2010', o: ['in', 'on', 'at'] }, { s: '___ night', o: ['at', 'in', 'on'] }, { s: '___ the morning', o: ['in', 'on', 'at'] },
  { s: '___ my birthday', o: ['on', 'in', 'at'] }, { s: '___ the weekend', o: ['at', 'in', 'on'] }, { s: '___ Christmas Day', o: ['on', 'at', 'in'] },
  { s: '___ the airport', o: ['at', 'on', 'in'] }, { s: '___ the kitchen', o: ['in', 'on', 'at'] }, { s: '___ the wall', o: ['on', 'in', 'at'] },
  { s: '___ the bus', o: ['on', 'in', 'at'] }, { s: '___ a car', o: ['in', 'on', 'at'] }, { s: '___ home', o: ['at', 'in', 'on'] },
  { s: '___ the second floor', o: ['on', 'in', 'at'] }, { s: '___ Peru', o: ['in', 'on', 'at'] }, { s: '___ the bus stop', o: ['at', 'on', 'in'] },
  { s: '___ the 21st century', o: ['in', 'on', 'at'] }, { s: '___ time for class', o: ['on', 'in', 'at'] }
];
/* chunks in the correct order */
const MG_ORDER = [
  ['She', 'has never', 'been', 'to Japan'], ['The bridge', 'was', 'built', 'in 1932'], ['I', 'am', 'looking forward to', 'the trip'],
  ['We', 'have', 'already', 'finished'], ['How long', 'have you', 'lived', 'here'], ['They', 'were', 'watching', 'a film'],
  ['My keys', 'have', 'been', 'stolen'], ['He', 'rarely', 'eats', 'meat'], ['The results', 'will be', 'published', 'tomorrow'],
  ['If it rains', 'we', 'will', 'stay home'], ['Where', 'did you', 'buy', 'that jacket'], ['She', 'is', 'good at', 'chess'],
  ['The museum', 'is', 'being', 'renovated'], ['I', 'had', 'already', 'left']
];
