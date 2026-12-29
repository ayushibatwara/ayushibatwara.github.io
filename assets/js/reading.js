// The Reading page: the books listed in content/reading.md become three piles
// on a desk (currently reading, favorites, past reads). Clicking a book lays
// out the quotes saved from it below the desk, with its footnote and any
// thoughts on a quote as sidenotes, the same as every markdown page.
// Quotes come from content/writing/quotes.md: a quote belongs to a book when
// the title in its attribution matches the book's title. Quotes that match
// no book (talks, articles) go in the "talks & articles" folder.

// Spine colors, taken from the real books. A book not listed here gets a
// plain oat spine; add a line to give it its own color. `short` is an
// optional shorter title for the spine.
const SPINES = {
  "The Seven Husbands of Evelyn Hugo": { bg: "#0b5a2e", fg: "#f4efe2", short: "Seven Husbands of Evelyn Hugo" },
  "The Boys in the Boat": { bg: "#a3262a", fg: "#ffffff" },
  "West with Giraffes": { bg: "#ede7d2", fg: "#1f2c4a" },
  "The Lion Women of Tehran": { bg: "#0e6e52", fg: "#f4efe2" },
  "The Vegetarian": { bg: "#cf1a0f", fg: "#ffffff" },
  "Why Fish Don't Exist": { bg: "#0a466a", fg: "#ecdcaa" },
  "How to Win Friends & Influence People": { bg: "#c4222c", fg: "#ffffff", short: "How to Win Friends" },
  "Breakfast with Pops": { bg: "#e8742a", fg: "#ffffff" },
  "Superforecasting": { bg: "#121212", fg: "#c79b55" },
};
const PLAIN_SPINE = { bg: "#d9cdb8", fg: "#2a2a2a" };
const TALKS_SPINE = { bg: "#ead6a4", fg: "#5a4320" };
const PILE_LABELS = ["currently reading", "favorites", "past reads"];

const titleKey = (t) =>
  t.toLowerCase().replace(/&/g, "and").replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const spineFor = (title) => {
  const k = titleKey(title);
  for (const [t, s] of Object.entries(SPINES)) if (titleKey(t) === k) return s;
  return PLAIN_SPINE;
};
const escapeHTML = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// a small, stable pseudo-random number in [0, 1) per (string, salt)
function jitter(str, salt) {
  let h = 2166136261 ^ salt;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

const SIDENOTE = /\^\[((?:[^\[\]]|\[[^\]]*\])*)\]/;

// content/reading.md: everything before the first list is the intro; each
// list after that is one pile, in order. The "Currently reading:"-style
// lines that introduce the lists become the pile labels below the desk.
function parseReading(md) {
  const intro = [];
  const piles = [];
  let pile = null;
  const lines = md.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const item = line.match(/^\s*[-*]\s+\*(.+?)\*\s+by\s+(.*)$/);
    if (item) {
      if (!pile) piles.push((pile = []));
      let rest = item[2];
      const note = rest.match(SIDENOTE);
      if (note) rest = rest.replace(note[0], "");
      pile.push({ title: item[1].trim(), author: rest.trim(), note: note ? note[1].trim() : "", quotes: [] });
      continue;
    }
    if (!line.trim()) {
      pile = null;
      continue;
    }
    // a "Some of my favorites:" line right before a list: it's a label
    if (/:\s*$/.test(line) && /^\s*[-*]\s/.test(lines.slice(i + 1).find((l) => l.trim()) || "")) continue;
    if (!piles.length) intro.push(line);
  }
  return { intro: intro.join("\n"), piles };
}

// content/writing/quotes.md: ```typst #quote(...)[text] ``` blocks, each
// optionally followed by a ^[note].
function parseQuotes(md) {
  md = md.replace(/<!--[\s\S]*?-->/g, "");
  const out = [];
  const block =
    /```typst\s*\n\s*#quote\(\s*block:\s*true,\s*attribution:\s*\[([\s\S]*?)\]\s*\)\s*\[([\s\S]*?)\]\s*\n\s*```(\^\[((?:[^\[\]]|\[[^\]]*\])*)\])?/g;
  for (const m of md.matchAll(block)) {
    const [who, rest = ""] = m[1].split(/\s\\\s/);
    const [date = "", ...src] = rest.split("·");
    const source = src.join("·").trim();
    out.push({
      author: who.trim(),
      date: date.trim(),
      source, // e.g. "_West with Giraffes_" or "The Gateway"
      sourceTitle: source.replace(/^_|_$/g, "").trim(),
      text: m[2].trim().replace(/^"|"$/g, "").replace(/\s*\n\s*/g, " "),
      note: m[4] ? m[4].trim() : "",
    });
  }
  return out;
}

function shortDate(d) {
  const t = new Date(d);
  if (isNaN(t)) return d;
  return "saved " + t.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toLowerCase();
}

// a slightly wobbly hand-drawn line for the desk
function deskLine(seed) {
  const r = (n) => (Math.sin(seed * 9.13 + n * 2.7) + Math.sin(seed * 3.7 + n * 5.1)) * 0.8;
  let d = "M2 6", x = 2;
  for (let n = 1; x < 998; n++) {
    x = Math.min(998, x + 60 + r(n) * 8);
    d += ` L${x.toFixed(1)} ${(6 + r(n)).toFixed(1)}`;
  }
  return `<svg class="desk-line" viewBox="0 0 1000 12" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="${d}"/></svg>`;
}

// a rounded mug for the currently-reading pile; the steam waves as it rises
function mug() {
  const wisp = (x, dur, delay) => {
    const a = `M${x} 27 C${x - 9} 21 ${x + 9} 15 ${x} 10 C${x - 8} 5 ${x + 7} 1 ${x} -4`,
      b = `M${x} 27 C${x + 9} 21 ${x - 9} 15 ${x} 10 C${x + 8} 5 ${x - 7} 1 ${x} -4`,
      t = `dur="${dur}s" begin="${delay}s" repeatCount="indefinite"`;
    return `<path class="steam" d="${a}" opacity="0"><animate attributeName="d" values="${a};${b};${a}" ${t}/><animate attributeName="opacity" values="0;1;0" ${t}/><animateTransform attributeName="transform" type="translate" values="0 4;0 -4" ${t}/></path>`;
  };
  return `<svg class="mug" viewBox="0 -8 62 79.5" aria-hidden="true">
    ${wisp(22, 3.2, 0)}${wisp(31, 3.6, -1.2)}${wisp(40, 3.0, -2.1)}
    <path class="cup" d="M10 34 C10 56 16 70 31 70 C46 70 52 56 52 34 Z"/>
    <ellipse class="cup" cx="31" cy="34" rx="21" ry="4.5"/>
    <path d="M51 41 C62 38 63 56 49 57"/></svg>`;
}

function bookButton(b, i) {
  const s = b.spine;
  const width = Math.round(205 + jitter(b.title, 1) * 70);
  const height = Math.round(25 + jitter(b.title, 2) * 9);
  const x = Math.round(jitter(b.title, 3) * 22 - 11);
  const r = ((jitter(b.title, 4) * 5) | 0) * 0.6 - 1.2;
  const last = b.author.split(/\s+/).pop();
  return `<button class="book${b.folder ? " folder" : ""}" data-i="${i}" aria-pressed="false"
    style="--bg:${s.bg};--fg:${s.fg};min-width:${width}px;height:${height}px;transform:translateX(${x}px) rotate(${r}deg)">
    <span class="book-title">${escapeHTML(s.short || b.title)}</span><small>${escapeHTML(b.folder ? "various" : last)}</small></button>`;
}

// The markdown for one book, as if it were a page of its own: the title
// carries the book's footnote, each quote carries its own note.
function bookMarkdown(b) {
  const out = [`## ${b.title}${b.note ? `^[${b.note}]` : ""}`];
  if (!b.folder) out.push(`<p class="book-by">${escapeHTML(b.author)}</p>`);
  if (!b.quotes.length)
    out.push(b.current ? "*Still reading. No quotes yet.*" : "*No quotes saved from this one.*");
  for (const q of b.quotes) {
    const text = q.text.replace(/(^|\W)_(.+?)_(?=\W|$)/g, "$1<em>$2</em>");
    const from = b.folder ? `${q.author} · ${q.source} · ` : "";
    out.push(`> \u201C${text}\u201D${q.note ? `^[${q.note}]` : ""}\n>\n> <span class="quote-date">${from}${shortDate(q.date)}</span>`);
  }
  return out.join("\n\n");
}

async function renderReading(article, md) {
  const { intro, piles } = parseReading(md);
  let quotes = [];
  try {
    const res = await fetch("/content/writing/quotes.md");
    if (res.ok) quotes = parseQuotes(await res.text());
  } catch {}

  const books = [];
  piles.forEach((pile, p) =>
    pile.forEach((b) => {
      b.spine = spineFor(b.title);
      b.current = p === 0;
      books.push(b);
    })
  );
  const talks = { title: "Talks & articles", author: "", folder: true, note: "", quotes: [], spine: TALKS_SPINE };
  for (const q of quotes) {
    const book = books.find((b) => titleKey(b.title) === titleKey(q.sourceTitle));
    (book || talks).quotes.push(q);
  }
  if (talks.quotes.length) {
    if (!piles[2]) piles[2] = [];
    piles[2].push(talks);
    books.push(talks);
  }

  const desk = piles
    .map(
      (pile, p) => `<div class="pile-wrap">
        <div class="pile">${p === 0 ? mug() : ""}${pile.map((b) => bookButton(b, books.indexOf(b))).join("")}</div>
        ${deskLine(p + 9)}<div class="pile-label">${PILE_LABELS[p] || ""}</div></div>`
    )
    .join("");

  article.innerHTML = `${marked.parse(convertSidenotes(intro))}<div class="desk">${desk}</div><div class="book-quotes"></div>`;
  const panel = article.querySelector(".book-quotes");
  let open = null;

  const choose = (btn) => {
    if (open) open.setAttribute("aria-pressed", "false");
    open = btn && btn !== open ? btn : null;
    if (!open) {
      panel.innerHTML = "";
      layoutSidenotes(article);
      return;
    }
    open.setAttribute("aria-pressed", "true");
    panel.innerHTML = marked.parse(convertSidenotes(bookMarkdown(books[+open.dataset.i])));
    layoutSidenotes(article);
    const top = panel.getBoundingClientRect().top;
    if (top > innerHeight - 160) scrollBy({ top: top - innerHeight / 2, behavior: "smooth" });
  };
  article.querySelectorAll(".book").forEach((btn) => btn.addEventListener("click", () => choose(btn)));
  layoutSidenotes(article);
  window.addEventListener("resize", () => layoutSidenotes(article));
}
