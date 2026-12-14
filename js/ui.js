/* ---------- DOM helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v; // only our own static strings
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
const btn = (label, onClick, cls = 'btn', ic = null, icAfter = null) =>
  h('button', { class: cls, type: 'button', onclick: onClick }, ic ? icon(ic) : null, label, icAfter ? icon(icAfter) : null);

const ICONS = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  star: '<path d="M11.5 2.9a.6.6 0 0 1 1 0l2.6 5.3 5.8.8a.6.6 0 0 1 .3 1l-4.2 4.1 1 5.8a.6.6 0 0 1-.8.6L12 17.8l-5.2 2.7a.6.6 0 0 1-.8-.6l1-5.8-4.2-4.1a.6.6 0 0 1 .3-1l5.8-.8z"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  grad: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  edit: '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.7V17c0 .6-.5 1-1 1.2-1.2.5-2 2-2 3.8"/><path d="M14 14.7V17c0 .6.5 1 1 1.2 1.2.5 2 2 2 3.8"/><path d="M18 2H6v7a6 6 0 0 0 12 0z"/>',
  vol: '<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.8"/>',
  left: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  right: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
  radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
  key: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  again: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  play: '<path d="M6 3 20 12 6 21z"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  layers: '<path d="M12.8 2.2a2 2 0 0 0-1.7 0L2.6 6.1a1 1 0 0 0 0 1.8l8.6 3.9a2 2 0 0 0 1.7 0l8.6-3.9a1 1 0 0 0 0-1.8z"/><path d="m22 17.6-9.2 4.2a2 2 0 0 1-1.7 0L2 17.6"/><path d="m22 12.6-9.2 4.2a2 2 0 0 1-1.7 0L2 12.6"/>',
  skip: '<path d="M5 4 15 12 5 20z"/><path d="M19 5v14"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  half: '<circle cx="12" cy="6" r="2"/><path d="M5 12h14"/><circle cx="12" cy="18" r="2"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  keyboard: '<path d="M10 8h.01"/><path d="M12 12h.01"/><path d="M14 8h.01"/><path d="M16 12h.01"/><path d="M18 8h.01"/><path d="M6 8h.01"/><path d="M7 16h10"/><path d="M8 12h.01"/><rect width="20" height="16" x="2" y="4" rx="2"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  news: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8z"/>'
};
function icon(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'icon'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = ICONS[name] || '';
  return s;
}
function pencil(el) {
  if (el.querySelector(':scope > .pencil')) return;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', 'pencil'); s.setAttribute('viewBox', '0 0 100 40'); s.setAttribute('preserveAspectRatio', 'none');
  s.innerHTML = '<path pathLength="1" vector-effect="non-scaling-stroke" d="M10 24C4 12 34 3 60 4c26 1 38 9 35 20-3 11-34 15-56 13C15 35 1 28 8 16c4-6 14-9 24-10"/>';
  el.append(s);
}
const fmt = n => Math.round(n).toLocaleString('en-US');
const shuffle = arr => shuffleWith(arr, Math.random);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const deskOf = id => DESKS.find(d => d.id === id);
const qById = id => ALL_QUESTIONS.find(q => q.id === id);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const dateLine = () => new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const ordinal = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

/* ---------- Persistent storage (this browser only) ---------- */
const Store = {
  get(key, fallback) { try { const v = localStorage.getItem('dc2-' + key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('dc2-' + key, JSON.stringify(value)); } catch {} }
};
const DEFAULT_SETTINGS = { sound: true, music: true, volume: 0.8, theme: 'day', large: false, calm: false, difficulty: 'staff', readAloud: false, haptics: true };
const Settings = Object.assign({}, DEFAULT_SETTINGS, Store.get('settings', {}));
function saveSettings() { Store.set('settings', Settings); applySettings(); }
function applySettings() {
  document.documentElement.dataset.theme = Settings.theme === 'night' ? 'night' : 'day';
  document.body.classList.toggle('large', !!Settings.large);
  document.body.classList.toggle('calm', !!Settings.calm);
  Sound.setVolume(Settings.volume);
  if (!Settings.music) Music.stop();
}
const DIFFICULTY = {
  cub: { name: 'Easy', time: 1.5, help: true, note: 'Half as much time again, lifelines on' },
  staff: { name: 'Normal', time: 1, help: true, note: 'Standard time, lifelines on' },
  chief: { name: 'Hard', time: 0.75, help: false, note: 'A quarter less time, no lifelines or hints' },
  legend: { name: 'Legend', time: 0.5, help: false, penalty: 50, note: 'Half the time, no help, wrong answers cost 50' }
};
const deskTime = desk => Math.round(desk.time * DIFFICULTY[Settings.difficulty].time);

/* ---------- Sound: synthesized effects, adaptive music, haptics ---------- */
const Sound = {
  ctx: null, master: null,
  ac() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.master = this.ctx.createGain(); this.master.gain.value = Settings.volume; this.master.connect(this.ctx.destination);
      } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  },
  setVolume(v) { if (this.master) this.master.gain.value = v; },
  tone(freq, dur, type = 'sine', vol = 0.12, when = 0, out = null) {
    const c = this.ac(); if (!c) return;
    const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out || this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, freq, vol, when = 0, out = null) {
    const c = this.ac(); if (!c) return;
    const buf = c.createBuffer(1, Math.max(1, c.sampleRate * dur), c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    s.buffer = buf; s.connect(f).connect(g).connect(out || this.master); s.start(c.currentTime + when);
  },
  fx(name) {
    if (!Settings.sound) return;
    switch (name) {
      case 'key': return this.noise(0.03, 2400, 0.5);
      case 'ok': this.tone(1318, 0.5, 'sine', 0.1); return this.tone(1975, 0.6, 'sine', 0.06, 0.06);
      case 'bad': return this.tone(110, 0.22, 'square', 0.05);
      case 'tick': return this.tone(880, 0.05, 'triangle', 0.04);
      case 'win': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.08, i * 0.07)); return;
      case 'fail': [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.035, i * 0.11)); return;
      case 'level': [523, 784, 1046, 1568].forEach((f, i) => this.tone(f, 0.18, 'square', 0.04, i * 0.06)); return;
      case 'stamp': this.noise(0.08, 300, 0.9); return this.tone(90, 0.12, 'sine', 0.2);
      case 'unlock': [784, 988, 1318].forEach((f, i) => this.tone(f, 0.4, 'sine', 0.07, i * 0.09)); return;
    }
  },
  buzz(ms) { if (Settings.haptics && navigator.vibrate) { try { navigator.vibrate(ms); } catch {} } }
};

/* Bouncy loop; tempo follows the Rush level */
const Music = {
  on: false, bpm: 112, step: 0, next: 0, timer: null, bus: null,
  CHORDS: [[130.81, [261.63, 329.63, 392]], [110, [220, 261.63, 329.63]], [87.31, [174.61, 220, 261.63]], [98, [196, 246.94, 293.66]]],
  start(bpm) {
    if (!Settings.music) return;
    const c = Sound.ac(); if (!c) return;
    this.bpm = bpm || this.bpm;
    if (this.on) return;
    this.on = true; this.step = 0; this.next = c.currentTime + 0.05;
    this.bus = c.createGain(); this.bus.gain.value = 0.55; this.bus.connect(Sound.master);
    this.timer = setInterval(() => this.schedule(), 25);
  },
  setBpm(bpm) { this.bpm = bpm; },
  stop() { if (!this.on) return; this.on = false; clearInterval(this.timer); const b = this.bus; if (b && Sound.ctx) { b.gain.setTargetAtTime(0, Sound.ctx.currentTime, 0.05); setTimeout(() => b.disconnect(), 400); } },
  schedule() {
    const c = Sound.ctx; if (!c) return;
    while (this.next < c.currentTime + 0.12) {
      const s = this.step % 8, bar = Math.floor(this.step / 8) % 4, [root, triad] = this.CHORDS[bar], when = this.next - c.currentTime;
      if (s === 0) Sound.tone(root, 0.22, 'triangle', 0.16, when, this.bus);
      if (s === 4) Sound.tone(root * 1.5, 0.22, 'triangle', 0.13, when, this.bus);
      if (s === 2 || s === 6) triad.forEach(f => Sound.tone(f, 0.09, 'square', 0.018, when, this.bus));
      if (s % 2 === 1) Sound.noise(0.02, 7000, 0.12, when, this.bus);
      if (s === 7 && bar === 3) Sound.tone(triad[2] * 2, 0.1, 'triangle', 0.04, when, this.bus);
      this.next += 60 / this.bpm / 2; this.step++;
    }
  }
};

/* ---------- Read aloud (browser speech, when available) ---------- */
const Speech = {
  ok: typeof window.speechSynthesis !== 'undefined',
  say(text) {
    if (!this.ok) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[\[\]*|_]/g, ' ').replace(/\s+/g, ' ').trim());
      u.lang = 'en-GB'; u.rate = 0.95;
      speechSynthesis.speak(u);
    } catch {}
  },
  stop() { try { this.ok && speechSynthesis.cancel(); } catch {} }
};

/* ---------- Screens ---------- */
const screen = $('#screen');
let cleanup = [];
let sessionCleanup = [];
let currentKeys = null;
function endSession() { sessionCleanup.forEach(fn => { try { fn(); } catch {} }); sessionCleanup = []; }
function show(nodes, { leave = null, keys = null, tab = null } = {}) {
  cleanup.forEach(fn => { try { fn(); } catch {} }); cleanup = [];
  Speech.stop();
  currentKeys = keys;
  const b = document.body;
  b.classList.toggle('compact', !tab);
  b.classList.toggle('in-game', !!keys);
  document.querySelectorAll('.nav-btn').forEach(x => x.setAttribute('aria-current', x.dataset.tab === tab ? 'page' : 'false'));
  const label = leave || (keys ? 'Leave' : 'Back');
  const lb = $('#leave-btn'); lb.replaceChildren(icon(keys ? 'x' : 'left'), h('span', {}, label)); lb.setAttribute('aria-label', label);
  if (typeof paintChips === 'function') paintChips();
  sheetHost().replaceChildren();
  const box = h('div', { class: 'screen-in' + (tab ? ' is-tab' : '') }, nodes);
  screen.replaceChildren(box);
  window.scrollTo({ top: 0 });
  return box;
}

/* Feedback sheets live outside the screen so nothing transformed can trap them */
function sheetHost() {
  let el = document.getElementById('sheet-host');
  if (!el) { el = h('div', { id: 'sheet-host' }); document.body.append(el); }
  return el;
}
function dockNote(note) {
  const mo = new MutationObserver(() => { if (!note.hidden && note.parentNode !== sheetHost()) sheetHost().append(note); });
  mo.observe(note, { attributes: true, attributeFilter: ['hidden'] });
  cleanup.push(() => mo.disconnect());
}

/* ---------- Feedback: toasts, point pop-ups, counters, dialogs ---------- */
function toast(title, body, ic = 'award') {
  const t = h('div', { class: 'toast', role: 'status' }, icon(ic), h('div', {}, h('b', {}, title), body ? h('span', {}, body) : null));
  $('#toasts').append(t);
  setTimeout(() => t.classList.add('out'), 3200);
  setTimeout(() => t.remove(), 3600);
}
function popPoints(anchor, text, good = true) {
  if (!anchor) return;
  const r = anchor.getBoundingClientRect();
  const p = h('div', { class: 'pop ' + (good ? 'good' : 'bad') }, text);
  p.style.left = `${r.left + r.width / 2}px`; p.style.top = `${r.top + window.scrollY}px`;
  document.body.append(p);
  setTimeout(() => p.remove(), 1000);
}
function tweenNumber(el, to, dur = 600) {
  const from = Number(el.dataset.v || 0); el.dataset.v = to;
  if (Settings.calm || from === to) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function shake(el) { if (!el || Settings.calm) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function dialog(title, body, actions, { wide = false } = {}) {
  const prev = document.activeElement;
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey, true); prev && prev.focus && prev.focus(); };
  const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  const x = h('button', { class: 'icon-btn dlg-x', type: 'button', 'aria-label': 'Close', onclick: close }, icon('x'));
  const box = h('div', { class: 'dlg' + (wide ? ' wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'dlg-head' }, h('h2', {}, title), x), h('div', { class: 'dlg-body' }, body),
    actions && actions.length ? h('div', { class: 'dlg-foot' }, actions.map(a => { const b = btn(a.label, () => { if (a.keep !== true) close(); a.run && a.run(); }, a.cls || 'btn'); return b; })) : null);
  const wrap = h('div', { class: 'scrim', onclick: e => { if (e.target === wrap) close(); } }, box);
  document.body.append(wrap);
  document.addEventListener('keydown', onKey, true);
  setTimeout(() => (box.querySelector('.dlg-body button, .dlg-foot .btn') || x).focus(), 30);
  return { close, box };
}

/* ---------- Timer with pause, extend and deadline (Date.now clock) ---------- */
function startTimer(totalMs, deadline, bar, label, onEnd) {
  let raf = 0, done = false, lastSec = null, pausedAt = null, total = totalMs;
  const frame = () => {
    if (pausedAt !== null) return;
    const left = Math.max(0, deadline - Date.now());
    bar.firstChild.style.transform = `scaleX(${Math.min(1, left / total)})`;
    const sec = Math.ceil(left / 1000);
    if (sec !== lastSec) {
      lastSec = sec; label.textContent = `${sec} s`;
      const low = left <= 5000 && left > 0;
      bar.classList.toggle('is-low', low); label.classList.toggle('is-low', low);
      if (low) Sound.fx('tick');
    }
    if (left <= 0) { if (!done) { done = true; onEnd(); } return; }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return {
    stop() { done = true; cancelAnimationFrame(raf); },
    frac: () => Math.max(0, Math.min(1, (deadline - (pausedAt ?? Date.now())) / total)),
    elapsed: () => total - Math.max(0, deadline - (pausedAt ?? Date.now())),
    pause() { if (done || pausedAt !== null) return; pausedAt = Date.now(); cancelAnimationFrame(raf); },
    resume() { if (done || pausedAt === null) return; deadline += Date.now() - pausedAt; pausedAt = null; raf = requestAnimationFrame(frame); },
    extend(ms) { if (done) return; deadline += ms; total += ms; lastSec = null; },
    get paused() { return pausedAt !== null; }
  };
}
