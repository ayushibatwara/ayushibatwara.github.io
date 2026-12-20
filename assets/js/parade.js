// The "parade": doodled stick figures walk in and out along a strip of
// grass and flowers at the bottom of the page, each doing something
// (reading, typing, lifting, eating, cooking, singing, disco dancing,
// listening to music, sleepwalking).
// Figures are 100x100 SVGs animated with SMIL (works in Safari too); a small
// requestAnimationFrame loop moves them across the screen. The hand-drawn
// "line boil" swaps between three slightly different wobble filters.
(function () {
const SPL = ".45 0 .55 1";
const even = n => Array.from({length: n}, (_, i) => +(i / (n - 1)).toFixed(3)).join(";");
const splines = n => Array(n - 1).fill(SPL).join(";");
const animD = (vals, dur, kt) => `<animate attributeName="d" values="${vals.join(";")}" keyTimes="${kt || even(vals.length)}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keySplines="${splines(vals.length)}"/>`;
const L = (d, cls = "") => `<path class="ln ${cls}" d="${d}"/>`;
const AL = (vals, dur, kt, cls = "") => `<path class="ln ${cls}" d="${vals[0]}">${animD(vals, dur, kt)}</path>`;
const head = (cx, cy) => `<circle class="ln" cx="${cx}" cy="${cy}" r="7.5" fill="var(--paper)"/>`;
const move = (type, vals, dur, kt, extra = "") =>
  `<animateTransform attributeName="transform" type="${type}" values="${vals.join(";")}" keyTimes="${kt || even(vals.length)}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keySplines="${splines(vals.length)}" ${extra}/>`;
const fade = (vals, dur, kt, begin = "0s") => `<animate attributeName="opacity" values="${vals}" keyTimes="${kt}" dur="${dur}s" begin="${begin}" repeatCount="indefinite"/>`;

// shared walk: legs alternate, body bobs twice per stride
function walk(D, upper) {
  const fwd = "M49 62 L56 76 L61 92", back = "M49 62 L44 77 L36 91",
        plant = "M49 62 L49 77 L49 92", lift = "M49 62 L53 76 L48 88";
  return `<g>${move("translate", ["0 0", "0 -1.6", "0 0", "0 -1.6", "0 0"], D)}
    ${AL([fwd, plant, back, lift, fwd], D)}
    ${AL([back, lift, fwd, plant, back], D)}
    ${L("M52 30 L49 62")}
    ${upper}
  </g>`;
}
const swing = (D, phase = 0) => {
  const f = "M51 38 L58 50 L63 56", m = "M51 38 L51 52 L51 60", b = "M51 38 L44 50 L40 57";
  return AL(phase ? [b, m, f, m, b] : [f, m, b, m, f], D);
};
const DUMBBELL = `${L("M-6 0 L6 0")}${L("M-6 -3.5 L-6 3.5 M6 -3.5 L6 3.5", "thick")}`;
const zee = (x, y, s) => `<path class="ln" stroke-width="1.6" d="M${x} ${y} l${s} 0 l-${s} ${s * 1.2} l${s} 0"/>`;

const ACTS = {
  stroller: D => head(53, 22) + swing(D) + swing(D, 1),

  reader: D => {
    const t = 4.5, kt = "0;.6;.68;.76;1";
    return `${head(55, 24)}
      ${L("M51 38 L57 50 L65 47")}
      ${L("M51 38 L60 49 L69 46")}
      ${L("M61 40 L67 47 L74 39")}
      ${AL(["M67 47 L74 39", "M67 47 L74 39", "M67 47 L67 36", "M67 47 L61 40", "M67 47 L61 40"], t, kt)}`;
  },

  laptop: D => {
    const t = 7;
    const t1 = "M51 38 L61 45 L69 43", t2 = "M51 38 L61 44 L72 42",
          up = "M51 38 L63 31 L59 15", s1 = "M51 38 L63 31 L56 15", s2 = "M51 38 L63 31 L60 17";
    return `${head(54, 22)}
      ${L("M51 38 L56 51 L66 48")}
      ${L("M60 47 L81 47")}
      ${L("M81 47 L85 30")}
      <path class="ln accent" d="M82 41 L84 34" stroke-width="1.6">${fade("1;.3;1", 1.2, "0;.5;1")}</path>
      ${AL([t1, t2, t1, t2, t1, t2, t1, t2, t1, up, s1, s2, s1, s2, t1, t1], t,
           "0;.075;.15;.225;.3;.375;.45;.525;.6;.68;.72;.76;.8;.84;.92;1")}`;
  },

  lifter: D => {
    const t = 1.7, down = "M51 38 L49 51 L50 62", curl = "M51 38 L49 51 L57 41";
    return `${head(53, 22)}
      ${AL([down, curl, down], t)}
      ${AL([curl, down, curl], t)}
      <g>${move("translate", ["50 62", "57 41", "50 62"], t)}${DUMBBELL}</g>
      <g>${move("translate", ["57 41", "50 62", "57 41"], t)}${DUMBBELL}</g>
      <path class="ln" d="M64 13 q2.5 4 0 5.5 q-2.5 -1.5 0 -5.5" stroke-width="1.6">${fade("0;0;1;0", 3.4, "0;.5;.7;1")}</path>`;
  },

  eater: (D, dir) => {
    const t = 2.6, kt = "0;.3;.5;.72;1";
    const down = "M51 38 L59 47 L64 44 L66 46", up = "M51 38 L63 41 L61 30 L61 26";
    return `<g>${move("translate", ["0 0", "0 0", "0 -1", "0 0", "0 0"], t, kt)}${head(54, 22)}</g>
      ${L("M51 38 L57 51 L65 50")}
      ${L("M59 46 Q65 54 71 46 Z")}
      <path class="ln accent" d="M63 42 q2 -3 0 -6 M68 42 q2 -3 0 -6" stroke-width="1.5">${fade("1;.2;1", 1.6, "0;.5;1")}</path>
      ${AL([down, down, up, up, down], t, kt)}
      <text x="70" y="13" text-anchor="middle" ${dir < 0 ? 'transform="matrix(-1 0 0 1 140 0)"' : ""}>${fade("0;0;1;0;0", t, "0;.46;.58;.74;1")}nom</text>`;
  },

  cook: D => {
    const t = 2.2, kt = "0;.18;.45;.72;1";
    return `${head(53, 22)}
      ${swing(D, 1)}
      <g>${move("rotate", ["0 51 38", "0 51 38", "-10 51 38", "0 51 38", "0 51 38"], t, "0;.15;.25;.4;1")}
        ${L("M51 38 L59 46 L65 46")}
        ${L("M65 46 L71 46")}
        ${L("M71 46 Q78 52 85 46")}
      </g>
      <g>${move("translate", ["0 0", "0 0", "0 -26", "0 0", "0 0"], t, kt)}
        <g>${move("rotate", ["0 78 47", "0 78 47", "180 78 47", "360 78 47", "360 78 47"], t, kt)}
          <ellipse class="ln" cx="78" cy="47" rx="6" ry="1.8"/></g></g>`;
  },

  singer: D => {
    const t = 1.6;
    const note = (b, x0, wig) => `<g>${move("translate", [`${x0} 16`, `${x0 + 6 + wig} 2`, `${x0 + 14} -14`], 3.6, "0;.5;1", `begin="${b}s"`)}
      <g>${fade("0;1;1;0", 3.6, "0;.15;.65;1", b + "s")}
        <ellipse class="ln" cx="0" cy="0" rx="2.4" ry="1.7" transform="rotate(-20)" style="fill:currentColor" stroke-width="1.2"/>
        <path class="ln" stroke-width="1.5" d="M2.1 -.6 L2.1 -9.5 q3.5 1 4.5 4.5"/></g></g>`;
    return `<g>${move("rotate", ["-5 52 30", "6 52 30", "-5 52 30"], t)}
        ${head(53, 22)}
        <ellipse class="ln" cx="58.5" cy="25" rx="1.4" ry="1" stroke-width="1.5" style="fill:currentColor">
          <animate attributeName="ry" values="1;2.4;1.2;2.6;1" dur="${t}s" repeatCount="indefinite"/></ellipse>
        ${L("M51 38 L59 43 L61 33")}
        ${L("M61 33 L62 39")}
        <circle class="ln" cx="60.6" cy="30.6" r="2.3" style="fill:currentColor" stroke-width="1.4"/>
      </g>
      ${AL(["M51 38 L42 45 L35 41", "M51 38 L41 38 L33 29", "M51 38 L42 45 L35 41"], t)}
      ${note(0, 64, 0)}${note(1.2, 66, -3)}${note(2.4, 62, 3)}`;
  },

  // disco: hand on hip, the other arm snaps between pointing up at the sky
  // and down across the body, head bopping, sparkles on the beat
  disco: D => {
    const t = 1.1, kt = "0;.38;.5;.88;1";
    const up = "M51 38 L60 28 L69 15", down = "M51 38 L41 47 L31 57";
    const spark = (x, y, b) => `<path class="ln" stroke-width="1.4" d="M${x} ${y - 3} l0 6 M${x - 3} ${y} l6 0">${fade("0;1;0;0", t * 2, "0;.1;.3;1", b + "s")}</path>`;
    return `<g>${move("rotate", ["-6 52 30", "-6 52 30", "6 52 30", "6 52 30", "-6 52 30"], t, kt)}${head(53, 22)}</g>
      ${L("M51 38 L42 46 L48 55")}
      ${AL([up, up, down, down, up], t, kt)}
      ${spark(74, 10, 0)}${spark(66, 6, t)}${spark(26, 62, t * .5)}`;
  },

  // headphones on, head nodding to the beat, snapping fingers, notes drifting out
  headphones: D => {
    const t = .6;
    const note = (b, x0) => `<g>${move("translate", [`${x0} 14`, `${x0 + 8} -2`, `${x0 + 12} -16`], 3.2, "0;.5;1", `begin="${b}s"`)}
      <g>${fade("0;1;1;0", 3.2, "0;.15;.65;1", b + "s")}
        <ellipse class="ln" cx="0" cy="0" rx="2" ry="1.4" transform="rotate(-20)" style="fill:currentColor" stroke-width="1"/>
        <path class="ln" stroke-width="1.3" d="M1.8 -.5 L1.8 -8 q3 1 4 4"/></g></g>`;
    return `<g>${move("rotate", ["0 52 30", "9 52 30", "0 52 30"], t, "0;.35;1")}
        ${head(53, 22)}
        ${L("M45.5 21 Q53 8 60.5 21")}
        <ellipse class="ln" cx="45.5" cy="22.5" rx="2.2" ry="3.6" style="fill:currentColor" stroke-width="1.2"/>
        <ellipse class="ln" cx="60.5" cy="22.5" rx="2.2" ry="3.6" style="fill:currentColor" stroke-width="1.2"/>
      </g>
      ${swing(D, 1)}
      ${AL(["M51 38 L59 46 L62 38", "M51 38 L59 45 L64 40", "M51 38 L59 46 L62 38"], t)}
      ${note(0, 62)}${note(1.6, 64)}`;
  },

  sleepwalker: D => {
    const t = 2.4;
    const z = (b, s) => `<g>${move("translate", ["58 14", "72 -14"], 4, "0;1", `begin="${b}s"`)}<g>${fade("0;1;1;0", 4, "0;.2;.7;1", b + "s")}${zee(0, 0, s)}</g></g>`;
    return `${head(53, 22)}
      ${L("M47 17 Q54 8 66 13 L61 16 Q55 13 47 17")}
      <circle class="ln" cx="67" cy="13" r="1.8" stroke-width="1.6"/>
      ${AL(["M51 38 L64 37 L76 38", "M51 38 L64 39 L76 41", "M51 38 L64 37 L76 38"], t)}
      ${AL(["M51 40 L63 41 L74 43", "M51 40 L63 39 L74 40", "M51 40 L63 41 L74 43"], t)}
      ${z(0, 4)}${z(1.3, 5)}${z(2.6, 6)}`;
  },
};
const WALK_DUR = { sleepwalker: 1.7 };

/* ------------------------------------------------------------------ *
 *  The parade: figures enter from either edge, cross, and leave.
 * ------------------------------------------------------------------ */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let lane, walkers = [], queue = [], spawnIn = 0, last = 0;

function nextAct() {
  if (!queue.length) {
    queue = Object.keys(ACTS).sort(() => Math.random() - .5);
    // don't show the same figure twice in a row across shuffles
    if (walkers.length && queue[0] === walkers[walkers.length - 1].act) queue.push(queue.shift());
  }
  return queue.shift();
}

function makeWalker(act, x, dir) {
  const size = parseFloat(getComputedStyle(lane).getPropertyValue("--fig"));
  const D = (WALK_DUR[act] || 1.1) * (0.92 + Math.random() * 0.16);
  const el = document.createElement("div");
  el.className = "walker fig";
  // drawn twice: a thick paper-colored copy underneath (the "halo") knocks the
  // flowers out behind the lines, so the figure reads clearly in front of them
  const body = walk(D, ACTS[act](D, dir));
  el.innerHTML = `<svg viewBox="0 0 100 100" role="img" aria-label="stick figure ${act}"><g class="boil"><g class="halo">${body}</g>${body}</g></svg>`;
  lane.appendChild(el);
  // planted foot travels 25 units per half-stride, so the body moves 50 units per cycle: no moonwalking
  const w = { act, el, x, dir, size, speed: 0.5 * size / D };
  place(w);
  walkers.push(w);
  if (reduce) el.querySelector("svg").pauseAnimations();
  return w;
}
const place = w => w.el.style.transform = `translateX(${w.x}px) scaleX(${w.dir})`;

function spawn() {
  const W = lane.clientWidth, dir = Math.random() < .5 ? 1 : -1;
  const act = nextAct(), size = parseFloat(getComputedStyle(lane).getPropertyValue("--fig"));
  makeWalker(act, dir > 0 ? -size : W, dir);
}

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  const W = lane.clientWidth;
  for (const w of walkers) { w.x += w.dir * w.speed * dt; place(w); }
  walkers = walkers.filter(w => {
    const gone = w.dir > 0 ? w.x > W + 10 : w.x < -w.size - 10;
    if (gone) w.el.remove();
    return !gone;
  });
  const max = Math.max(2, Math.floor(W / 300));
  spawnIn -= dt;
  if (spawnIn <= 0 && walkers.length < max) { spawn(); spawnIn = 2.5 + Math.random() * 4; }
  requestAnimationFrame(tick);
}


/* ---- grass + squiggly flowers along the floor ---- */
const rnd = (a, b) => a + Math.random() * (b - a);
const PETALS = ["#f59ab3", "#ffd25e", "#8fc1f2", "#ff9a5c", "#c29ee8", "#ffffff"];
function flower(x, g) {
  const h = rnd(14, 30), sway = rnd(-5, 5), top = g - h;
  const r = rnd(3, 4.6), n = Math.random() < .5 ? 5 : 6, col = PETALS[Math.floor(Math.random() * PETALS.length)];
  let petals = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, px = x + sway + Math.cos(a) * r * 1.3, py = top + Math.sin(a) * r * 1.3;
    petals += `<ellipse class="ln" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r * .9).toFixed(1)}" ry="${(r * .6).toFixed(1)}" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})" style="fill:${col}"/>`;
  }
  const leaf = Math.random() < .7 ? `<path class="ln grass" d="M${x + sway * .3} ${g - h * .35} q${rnd(5, 8)} ${-rnd(3, 6)} ${rnd(8, 11)} ${-rnd(0, 3)} q-${rnd(4, 6)} ${rnd(4, 6)} -${rnd(8, 11)} ${rnd(0, 3) + 3}"/>` : "";
  // sway with SMIL rather than a CSS animation: CSS-animated transforms get
  // their own compositing layer, which can paint flowers over the figures
  const sw = rnd(3, 6), dur = rnd(2.6, 4).toFixed(2), pivot = `${x} ${g}`;
  return `<g>${reduce ? "" : `<animateTransform attributeName="transform" type="rotate" values="${-sw} ${pivot};${sw} ${pivot};${-sw} ${pivot}" dur="${dur * 2}s" begin="${rnd(-4, 0).toFixed(2)}s" repeatCount="indefinite" calcMode="spline" keySplines="${SPL};${SPL}"/>`}
    <path class="ln grass" d="M${x} ${g} C${x - 4} ${g - h * .35} ${x + sway + 4} ${g - h * .65} ${x + sway} ${top}"/>${leaf}${petals}
    <circle class="ln" cx="${x + sway}" cy="${top}" r="${(r * .55).toFixed(1)}" style="fill:#f2c14e"/></g>`;
}
function buildMeadow() {
  lane.querySelectorAll(".meadow").forEach(m => m.remove());
  const W = lane.clientWidth, H = 60, g = H - 14; // ground sits 14px above the bottom, like the floor line
  let blades = "", fl = "";
  for (let x = rnd(0, 4); x < W; x += rnd(3, 8)) {
    const h = rnd(4, 11), lean = rnd(-3, 3);
    blades += `M${x.toFixed(1)} ${g} q${(lean / 2).toFixed(1)} ${(-h / 2).toFixed(1)} ${lean.toFixed(1)} ${(-h).toFixed(1)} `;
  }
  for (let x = rnd(20, 90); x < W - 10; x += rnd(70, 190)) {
    fl += flower(x, g);
    if (Math.random() < .35) fl += flower(x + rnd(9, 15), g); // sometimes a little pair
  }
  // wobbly ground line
  let ground = `M0 ${g}`;
  for (let x = 40; x <= W + 40; x += 40) ground += ` Q${x - 20} ${(g + rnd(-1.2, 1.2)).toFixed(1)} ${x} ${g}`;
  const svg = cls => `<svg class="meadow ${cls}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  lane.insertAdjacentHTML("afterbegin", `${svg("back")}<g class="boil">${fl}</g></svg>`);
  lane.insertAdjacentHTML("beforeend", `${svg("front")}<g class="boil"><path class="ln" d="${ground}"/><path class="ln grass" d="${blades}"/></g></svg>`);
}
let meadowW = 0;
addEventListener("resize", () => { if (lane && Math.abs(lane.clientWidth - meadowW) > 40) { buildMeadow(); meadowW = lane.clientWidth; } });

function buildLane() {
  lane = document.createElement("div");
  lane.className = "lane floor";
  lane.setAttribute("aria-hidden", "true");
  document.body.appendChild(lane);
  // start mid-parade so the line isn't empty on load
  const W = lane.clientWidth, n = Math.max(2, Math.floor(W / 300)) - 1;
  for (let i = 0; i < n; i++) makeWalker(nextAct(), (W / n) * (i + .5) - 30, Math.random() < .5 ? 1 : -1);
  spawnIn = 1.5;
}

// wobble filters
const seeds = [1, 7, 13];
document.body.insertAdjacentHTML("afterbegin",
  `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${seeds.map((s, i) =>
    `<filter id="boil${i}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${s}"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>`).join("")}</defs></svg>`);
document.body.dataset.boil = 0;
let boilFrame = 0;
if (!reduce) setInterval(() => { document.body.dataset.boil = (boilFrame = (boilFrame + 1) % 3); }, 140);

buildLane();
buildMeadow(); meadowW = lane.clientWidth;
if (!reduce) requestAnimationFrame(t => { last = t; requestAnimationFrame(tick); });
})();
