/* ---------- Art: Inky the ink drop, the press, and the misprint scenes ---------- */
/* Scenes sit on a fixed sheet of newsprint so they read the same in day and night themes. */
const ART = { ink: '#262b3d', inkHi: '#3d4566', paper: '#faf7f0', paper2: '#efe8da', rule: '#d8cfbf', red: '#b0261c', coffee: '#6b4a2f', metal: '#3a3833', wood: '#8a6a4a' };

function inky(expr = 'happy', x = 0, y = 0, s = 1, cls = '', extra = '') {
  const eyes = expr === 'dizzy'
    ? `<path d="M19 40l8 8M27 40l-8 8M33 40l8 8M41 40l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`
    : `<ellipse cx="23" cy="44" rx="5" ry="6" fill="#fff"/><ellipse cx="37" cy="44" rx="5" ry="6" fill="#fff"/>
       <circle cx="${expr === 'shock' ? 23 : 24}" cy="${expr === 'sad' ? 47 : 45}" r="2.4" fill="${ART.ink}"/><circle cx="${expr === 'shock' ? 37 : 38}" cy="${expr === 'sad' ? 47 : 45}" r="2.4" fill="${ART.ink}"/>`;
  const mouth = {
    happy: `<path d="M24 54q6 6 12 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    shock: `<ellipse cx="30" cy="57" rx="3.6" ry="4.6" fill="#fff"/>`,
    sad: `<path d="M24 58q6-5 12 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    dizzy: `<path d="M23 57q3-3 6 0t6 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
  }[expr] || '';
  return `<g class="inky ${cls}" transform="translate(${x} ${y}) scale(${s})">
    <g class="inky-body">
      <ellipse cx="22" cy="69" rx="6" ry="3" fill="${ART.ink}"/><ellipse cx="38" cy="69" rx="6" ry="3" fill="${ART.ink}"/>
      <path d="M30 2C30 2 7 31 7 46a23 23 0 0 0 46 0C53 31 30 2 30 2Z" fill="${ART.ink}"/>
      <path d="M20 22c-4 6-7 12-7 18" stroke="${ART.inkHi}" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${eyes}${mouth}${extra}
    </g></g>`;
}

function inkPot(full = true) {
  return `<svg class="pot ${full ? 'full' : 'empty'}" viewBox="0 0 20 24" aria-hidden="true">
    <rect x="6" y="1" width="8" height="5" rx="1.5" class="pot-cap"/>
    <path d="M4 8h12a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V10a2 2 0 0 1 2-2Z" class="pot-body"/>
    <rect x="2" y="13" width="16" height="4" class="pot-label"/></svg>`;
}

function stage(inner, label = '') {
  return `<svg viewBox="0 0 320 200" class="scene" role="img" aria-label="${label}">
    <rect x="0" y="0" width="320" height="200" rx="10" fill="${ART.paper}"/>
    <rect x="0" y="160" width="320" height="40" fill="${ART.paper2}"/>
    <g fill="${ART.rule}"><rect x="24" y="22" width="150" height="10" rx="2"/><rect x="24" y="40" width="210" height="5" rx="2"/><rect x="24" y="50" width="190" height="5" rx="2"/><rect x="24" y="60" width="200" height="5" rx="2"/></g>
    ${inner}</svg>`;
}

const SCENES = {
  spill: {
    name: 'Ink, interrupted', note: 'The ink pot tipped and Inky went for a slide',
    svg: () => stage(`
      <ellipse class="a-grow" cx="200" cy="172" rx="110" ry="14" fill="${ART.ink}" opacity=".92"/>
      <g class="a-tip" style="transform-origin:262px 170px"><rect x="246" y="118" width="32" height="44" rx="6" fill="${ART.ink}"/><rect x="254" y="108" width="16" height="12" rx="3" fill="${ART.metal}"/><rect x="246" y="134" width="32" height="10" fill="${ART.red}"/></g>
      <g class="a-slide">${inky('dizzy', 120, 96, 0.9)}</g>`, 'An ink pot tips over and Inky slips in the puddle')
  },
  press: {
    name: 'Flattened', note: 'The roller came down before the sentence was right',
    svg: () => stage(`
      <g class="a-squash" style="transform-origin:160px 166px">${inky('shock', 130, 96, 0.95)}</g>
      <g class="a-drop"><rect x="70" y="0" width="180" height="18" fill="${ART.metal}"/><rect x="60" y="18" width="200" height="40" rx="20" fill="${ART.metal}"/><rect x="76" y="26" width="168" height="6" rx="3" fill="#57544c"/><circle cx="80" cy="38" r="8" fill="#57544c"/><circle cx="240" cy="38" r="8" fill="#57544c"/></g>`, 'A press roller flattens Inky like a pancake')
  },
  coffee: {
    name: 'Coffee break', note: 'One elbow, one mug, one soggy Inky',
    svg: () => stage(`
      <path class="a-splash" d="M90 100c30-20 90-30 140-4 20 10 30 40 6 56-30 18-110 16-150 2-24-10-24-40 4-54Z" fill="${ART.coffee}" opacity=".85" style="transform-origin:90px 120px"/>
      <g class="a-tip-l" style="transform-origin:60px 160px"><rect x="36" y="108" width="40" height="52" rx="6" fill="#efe8da" stroke="${ART.metal}" stroke-width="3"/><path d="M76 120h8a10 10 0 0 1 0 20h-8" stroke="${ART.metal}" stroke-width="3" fill="none"/><rect x="40" y="114" width="32" height="10" fill="${ART.coffee}"/></g>
      ${inky('shock', 196, 90, 0.9, 'a-drip', `<path d="M18 22q12-8 24 0" stroke="${ART.coffee}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/><path d="M21 24v8M39 24v6" stroke="${ART.coffee}" stroke-width="3" stroke-linecap="round"/>`)}`, 'A coffee mug spills over the page and Inky')
  },
  plane: {
    name: 'Crash landing', note: 'Inky folded the answer into a plane. It did not fly',
    svg: () => stage(`
      <g><path d="M244 122h52l-6 46h-40Z" fill="${ART.metal}"/><path d="M240 118h60" stroke="${ART.metal}" stroke-width="6" stroke-linecap="round"/><path d="M256 134v26M270 134v26M284 134v26" stroke="#57544c" stroke-width="3"/></g>
      <g class="a-dive"><path d="M0 30 70 0 40 34Z" fill="#fff" stroke="${ART.metal}" stroke-width="2"/><path d="M0 30 40 34 34 48Z" fill="${ART.paper2}" stroke="${ART.metal}" stroke-width="2"/>${inky('shock', 24, -34, 0.55)}</g>`, 'Inky rides a paper plane that nosedives into the bin')
  },
  letters: {
    name: 'Lost the plot', note: 'The letters fell off the sign one by one',
    svg: () => stage(`
      <g font-family="Newsreader, Georgia, serif" font-size="44" font-weight="500" fill="${ART.ink}">
        <text class="a-fall f1" x="40" y="70">N</text><text class="a-fall f2" x="74" y="70">E</text><text class="a-fall f3" x="104" y="70">W</text><text class="a-fall f4" x="146" y="70">S</text></g>
      <g>${inky('sad', 200, 92, 0.9)}<rect x="180" y="70" width="70" height="40" rx="3" fill="#fff" stroke="${ART.metal}" stroke-width="2"/><path d="M215 110v20" stroke="${ART.metal}" stroke-width="3"/></g>`, 'The headline letters fall off and Inky holds an empty sign')
  },
  pencil: {
    name: 'Broke the red pencil', note: 'Pressed too hard on the wrong word',
    svg: () => stage(`
      <g class="a-snap-l" style="transform-origin:160px 120px"><rect x="40" y="112" width="120" height="16" fill="${ART.red}"/><rect x="40" y="112" width="18" height="16" fill="#e7b8a6"/></g>
      <g class="a-snap-r" style="transform-origin:160px 120px"><rect x="160" y="112" width="90" height="16" fill="${ART.red}"/><path d="M250 112l26 8-26 8Z" fill="#e7c9a0"/><path d="M268 117l8 3-8 3Z" fill="${ART.ink}"/></g>
      ${inky('shock', 136, 124, 0.6)}`, 'A giant red pencil snaps in two')
  },
  clock: {
    name: 'Out of time', note: 'The alarm rang. Inky fainted',
    svg: () => stage(`
      <g class="a-ring" style="transform-origin:90px 120px"><circle cx="90" cy="120" r="36" fill="#fff" stroke="${ART.metal}" stroke-width="5"/><path d="M90 120V96M90 120l16 8" stroke="${ART.ink}" stroke-width="4" stroke-linecap="round"/><circle cx="62" cy="86" r="10" fill="${ART.red}"/><circle cx="118" cy="86" r="10" fill="${ART.red}"/><path d="M74 156l-8 8M106 156l8 8" stroke="${ART.metal}" stroke-width="5" stroke-linecap="round"/></g>
      <g class="a-faint" style="transform-origin:220px 166px">${inky('dizzy', 190, 96, 0.9)}</g>`, 'An alarm clock rings and Inky faints')
  }
};
const SCENE_IDS = Object.keys(SCENES);

function winScene() {
  return `<svg viewBox="0 0 320 200" class="scene" role="img" aria-label="Inky jumps for joy">
    <rect width="320" height="200" rx="10" fill="${ART.paper}"/><rect y="160" width="320" height="40" fill="${ART.paper2}"/>
    <g class="a-jump">${inky('happy', 130, 70, 1)}
      <g transform="translate(176 66) rotate(8)"><rect width="92" height="58" rx="2" fill="#fff" stroke="${ART.metal}" stroke-width="2"/>
      <text x="46" y="20" text-anchor="middle" font-family="UnifrakturMaguntia, serif" font-size="13" fill="${ART.ink}">Daily Clause</text>
      <rect x="10" y="28" width="72" height="5" rx="2" fill="${ART.rule}"/><rect x="10" y="38" width="60" height="5" rx="2" fill="${ART.rule}"/></g></g>
    <g class="a-stamp" style="transform-origin:76px 52px"><rect x="22" y="34" width="108" height="34" rx="4" fill="none" stroke="#2d6a48" stroke-width="3"/><text x="76" y="57" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" fill="#2d6a48">Passed</text></g></svg>`;
}

function pressHero() {
  return `<svg viewBox="0 0 560 440" class="hero-art" role="img" aria-label="Inky the ink drop runs an old printing press that prints The Daily Clause">
    <rect x="20" y="20" width="520" height="400" rx="16" fill="${ART.paper}"/>
    <rect x="20" y="340" width="520" height="80" fill="${ART.paper2}"/>
    <g fill="${ART.rule}"><rect x="52" y="52" width="120" height="6" rx="3"/><rect x="52" y="66" width="80" height="6" rx="3"/></g>
    <g>
      <rect x="96" y="300" width="300" height="44" rx="6" fill="${ART.metal}"/>
      <rect x="112" y="150" width="22" height="160" fill="${ART.metal}"/><rect x="358" y="150" width="22" height="160" fill="${ART.metal}"/>
      <rect x="100" y="132" width="292" height="26" rx="6" fill="${ART.metal}"/>
      <circle cx="246" cy="232" r="70" fill="#4a4740"/><circle cx="246" cy="232" r="58" fill="${ART.metal}"/>
      <g stroke="#57544c" stroke-width="8" stroke-linecap="round"><path d="M246 178v108"/><path d="M192 232h108"/><path d="M208 194l76 76"/><path d="M284 194l-76 76"/></g>
      <circle cx="246" cy="232" r="14" fill="${ART.red}"/>
      <rect x="150" y="286" width="196" height="16" rx="8" fill="#57544c"/>
      <path d="M392 140l60-60" stroke="${ART.metal}" stroke-width="10" stroke-linecap="round"/><circle cx="456" cy="76" r="14" fill="${ART.red}"/>
    </g>
    <g class="a-sheet">
      <g transform="translate(300 300) rotate(-6)">
        <rect width="190" height="120" rx="3" fill="#fff" stroke="${ART.rule}" stroke-width="2"/>
        <text x="95" y="30" text-anchor="middle" font-family="UnifrakturMaguntia, serif" font-size="22" fill="${ART.ink}">The Daily Clause</text>
        <path d="M14 40h162M14 43h162" stroke="${ART.ink}" stroke-width="1"/>
        <rect x="14" y="52" width="120" height="9" rx="2" fill="${ART.ink}"/>
        <g fill="${ART.rule}"><rect x="14" y="70" width="76" height="4" rx="2"/><rect x="14" y="80" width="70" height="4" rx="2"/><rect x="14" y="90" width="74" height="4" rx="2"/><rect x="100" y="70" width="76" height="4" rx="2"/><rect x="100" y="80" width="66" height="4" rx="2"/><rect x="100" y="90" width="72" height="4" rx="2"/></g>
        <path d="M96 48c-6 4-40 6-48 2" stroke="${ART.red}" stroke-width="2" fill="none" stroke-linecap="round"/>
      </g>
    </g>
    ${inky('happy', 380, 66, 1.05)}
  </svg>`;
}
