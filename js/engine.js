/* ---------- Parsing helpers ---------- */
function parseTarget(text) {
  const m = /^(.*?)\[(.+?)\](.*)$/.exec(text);
  return m ? { before: m[1], target: m[2], after: m[3] } : { before: text, target: '', after: '' };
}
const PUNCT = /^[.,!?;:]$/;
function parseProof(text) {
  let err = -1;
  const tokens = text.split('|').map((raw, i) => {
    const isErr = raw.startsWith('*') && raw.endsWith('*');
    if (isErr) err = i;
    const t = isErr ? raw.slice(1, -1) : raw;
    return { t, punct: PUNCT.test(t) };
  });
  return { tokens, err };
}
function sentenceFrom(parts) {
  const s = parts.join(' ').trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) + '.' : '';
}
function plainProof(text, withFix) {
  const { tokens, err } = parseProof(text.text || text);
  return tokens.map((tk, i) => (i === err && withFix ? withFix : tk.t))
    .reduce((acc, tk, i) => acc + (i === 0 || PUNCT.test(tk) ? '' : ' ') + tk, '');
}

/* ---------- Engine: grading and scoring ---------- */
/* The value a correct player submits: used by live result bars */
function rightValue(q) {
  if (q.kind === 'find') return q.word;
  if (q.right) return q.right;
  return q.answer;
}
const Engine = {
  grade(q, a) {
    if (a == null) return { part: 0 };
    if (q.kind === 'find') return { part: String(a).toLowerCase() === q.word.toLowerCase() ? 1 : 0 };
    if (q.right) return { part: a === q.right ? 1 : 0 };
    switch (q.desk) {
      case 'pos':
      case 'tense':
        return { part: String(a).toLowerCase() === q.answer.toLowerCase() ? 1 : 0 };
      case 'voice': {
        const norm = arr => arr.map(s => s.toLowerCase()).join(' ');
        const got = norm(a);
        return { part: q.answers.some(ans => norm(ans) === got) ? 1 : 0 };
      }
      case 'proof': {
        const { err } = parseProof(q.text);
        if (a.pick !== err) return { part: 0, found: false };
        return { part: a.fix === q.fix ? 1 : 0.5, found: true };
      }
      default: return { part: 0 };
    }
  },
  /* 100 for a full answer, up to +50 for speed, +20 per earlier answer in the streak (max +60).
     Proofreading: finding the error alone is worth 50 and ends the streak. */
  points(part, timeFrac, streakBefore) {
    if (part <= 0) return { pts: 0, streak: 0, speed: 0, bonus: 0 };
    if (part < 1) return { pts: 50, streak: 0, speed: 0, bonus: 0 };
    const speed = Math.round(50 * Math.max(0, Math.min(1, timeFrac)));
    const bonus = Math.min(60, 20 * streakBefore);
    return { pts: 100 + speed + bonus, streak: streakBefore + 1, speed, bonus };
  },
  correctText(q) {
    if (q.kind === 'find') return `${q.word} (${q.answer})`;
    if (q.right) return q.right;
    if (q.desk === 'pos') return q.answer.charAt(0).toUpperCase() + q.answer.slice(1);
    if (q.desk === 'tense') return q.answer;
    if (q.desk === 'voice') return sentenceFrom(q.answers[0]);
    return plainProof(q, q.fix);
  }
};

/* ---------- Seeded randomness (daily edition, reproducible shuffles) ---------- */
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffleWith(arr, rand) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function todayKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
/* Ten headlines, the same for everyone on a given date: 3 + 3 + 2 + 2, in desk order */
function dailyQueue(key) {
  const rand = rng(hashStr('daily:' + key));
  const per = { pos: 3, tense: 3, voice: 2, proof: 2 };
  return DESKS.flatMap(d => shuffleWith((typeof ALL_QUESTIONS !== 'undefined' ? ALL_QUESTIONS : QUESTIONS).filter(q => q.desk === d.id), rand).slice(0, per[d.id]));
}
function dayDiff(a, b) { return Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 86400000); }

/* ---------- Career ---------- */
const RANKS = [
  { xp: 0, name: 'Starter' }, { xp: 300, name: 'Learner' }, { xp: 900, name: 'Explorer' },
  { xp: 2000, name: 'Pro' }, { xp: 4000, name: 'Expert' }, { xp: 7000, name: 'Grammar ace' }
];
function rankFor(xp) {
  let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
  const cur = RANKS[i], next = RANKS[i + 1] || null;
  return { i, name: cur.name, next, frac: next ? (xp - cur.xp) / (next.xp - cur.xp) : 1 };
}
const xpForScore = score => Math.round(score / 10);

const ACHIEVEMENTS = [
  { id: 'first', name: 'First game', desc: 'Finish any game' },
  { id: 'clean-desk', name: 'Clean sweep', desc: 'Score 10 of 10 in one part of a game' },
  { id: 'spotless', name: 'Spotless', desc: 'Score 40 of 40 in a full game' },
  { id: 'streak10', name: 'Hot streak', desc: 'Get 10 correct answers in a row' },
  { id: 'quick', name: 'Quick draw', desc: 'Answer correctly in under 3 seconds' },
  { id: 'unaided', name: 'No help needed', desc: 'Finish a full game at 80% or more without lifelines' },
  { id: 'night', name: 'Night owl', desc: 'Finish a game between 10 pm and 5 am' },
  { id: 'daily3', name: 'Daily habit', desc: 'Play the daily challenge three days in a row' },
  { id: 'presses10', name: 'Warming up', desc: 'Survive 10 rounds of Rush' },
  { id: 'boss', name: 'Boss beaten', desc: 'Win a boss round in Rush' },
  { id: 'presses30', name: 'Unstoppable', desc: 'Reach round 30 of Rush' },
  { id: 'gallery', name: 'Full collection', desc: 'Collect every blooper in the gallery' },
  { id: 'live', name: 'Online', desc: 'Play an online game' },
  { id: 'teams', name: 'Team player', desc: 'Finish a team game' }
];

/* ---------- Share grid: one square per question ---------- */
function shareText({ title, date, log, score }) {
  const sq = l => (l.part === 1 ? '■' : l.part > 0 ? '◧' : '□');
  const lines = DESKS.filter(d => log.some(l => l.q.desk === d.id))
    .map(d => `${d.name.padEnd(13)} ${log.filter(l => l.q.desk === d.id).map(sq).join('')}`);
  return [`${title} · ${date}`, ...lines, `${score.toLocaleString('en-US')} points`].join('\n');
}

/* ---------- Rush pacing ---------- */
const PRESSES = { roundsPerLevel: 5, bossEvery: 10, baseMs: 5200, minFactor: 0.45, startLives: 3, maxLives: 4 };
const pressLevel = round => 1 + Math.floor(round / PRESSES.roundsPerLevel);
const pressSpeed = level => Math.max(PRESSES.minFactor, Math.pow(0.88, level - 1));
const pressBpm = level => Math.min(200, 112 + (level - 1) * 10);
const isBossRound = round => round > 0 && round % PRESSES.bossEvery === 0;
