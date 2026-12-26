'use strict';
// The interface. Rules live in core.js, content in data.js, drawings in art.js, sound and motion in fx.js.
(() => {

const DAYS_BACK = RULES.daysBack;
const EFFORT = [[10, 'Small'], [20, 'Medium'], [30, 'Big'], [40, 'Huge']];
const GOAL_SIZES = [[100, 'Small'], [200, 'Medium'], [400, 'Big']];
const TREAT_SIZES = RULES.treatSizes;
const LENGTHS = { q: 'Quick', h: 'About an hour', d: 'Half a day' };
const METALS = ['', 'Bronze', 'Silver', 'Gold', 'Platinum'];
const PARTS = { am: 'Morning', day: 'Daytime', pm: 'Evening', '': 'Any time' };
const AGES = [['', 'Rather not say'], ['little', '0 to 4'], ['kid', '5 to 10'], ['teen', '11 or older']];
const SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], WEEK = [1, 2, 3, 4, 5, 6, 0];

const ICONS = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  more: '<path d="M6 12h.01M12 12h.01M18 12h.01"/>',
  left: '<path d="M14.5 6l-6 6 6 6"/>',
  right: '<path d="M9.5 6l6 6-6 6"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  shuffle: '<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c1.6 0 2.700-1 3.600-2.300M13.500 9.200C14.400 8 15.500 7 17 7h3M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.500 1.500M16.900 16.900l1.500 1.500M5.600 18.400l1.500-1.500M16.900 7.100l1.500-1.500"/>',
  bulb: '<path d="M9.5 18h5M10.500 21h3M9.500 15a6 6 0 1 1 5 0z"/>',
  flag: '<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>',
  chart: '<path d="M5 20v-6M12 20V5M19 20v-9"/>',
  flame: '<path d="M12 3c1 4 6 5.500 6 11a6 6 0 0 1-12 0c0-2.500 1.500-4 2.500-5 .5 1.500 1.200 2 2 2.500C10.500 8.500 10.500 5.500 12 3z"/>',
  layers: '<path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>',
  wheel: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17M3.500 12h17"/>',
  bolt: '<path d="M13 3L6 13.500h5L10 21l8-11h-5.500z"/>'
  , gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-4-6-1.500S9 7 12 7zM12 7c2-4 6-4 6-1.500S15 7 12 7z"/>',
  hill: '<path d="M3 19l6-11 4 7 2-3 6 7zM17 7.500h.01"/><circle cx="17" cy="6.500" r="2"/>',
  pen: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>',
  half: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3 2"/>'
  , pin: '<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>',
  bin: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'
};

/* ---------- Helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const say = t => esc(fill(String(t)));                 // names filled in, then made safe for HTML
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ico = n => svg(ICONS[n]);
const area = c => CATS[c] || CATS.mind;
const dot = c => `<span class="dot" style="--c:${area(c).color}">${svg(area(c).icon)}</span>`;
const plural = (n, w) => `${n.toLocaleString()} ${w}${n === 1 ? '' : 's'}`;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const dogName = () => S.names.dog || 'The dog';
const bar = (n, of, label) => `<div class="bar" ${label ? `role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${of}" aria-valuenow="${Math.min(n, of)}"` : 'aria-hidden="true"'}><i style="width:${of ? clamp(n / of * 100, 0, 100).toFixed(1) : 0}%"></i></div>`;
const nice = d => toDate(d).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: d.slice(0, 4) === today().slice(0, 4) ? undefined : 'numeric' });

// Changes only what is different, so bars and the sun glide from old to new and focus stays where it was.
// The valley has over a thousand shapes, so it is only parsed again when its drawing has changed.
const drawn = new Map();
let drawId = 0;
function art(html, attr, p) {
  if (!drawn.has(html)) { if (drawn.size > 12) drawn.clear(); drawn.set(html, ++drawId); }
  return `<div class="land" data-art="${drawn.get(html)}" data-p="${Math.round(p * 5) / 5}" ${attr}></div>`;
}
// Its light changes in fifths, just after the sun has moved. Doing both at once would stutter on a slow phone.
function lightArt(x) {
  const p = x.dataset.p, first = !x.style.getPropertyValue('--p');
  if (x._p === p) return;
  x._p = p; clearTimeout(x._pt);
  if (first || still()) x.style.setProperty('--p', p); else x._pt = setTimeout(() => x.style.setProperty('--p', p), 1000);
}
function drawArt(el) {
  for (const x of $$('[data-art]', el)) lightArt(x);
  for (const x of $$('[data-art]', el)) if (x._art !== x.dataset.art) {
    const html = [...drawn].find(d => String(d[1]) === x.dataset.art), copy = document.createElement('div');
    x._art = x.dataset.art;
    if (!html) continue;
    copy.innerHTML = html[0];
    if (!x.firstChild) x.replaceChildren(...copy.childNodes); else morph(x.firstChild, copy.firstChild);
  }
}
function morph(a, b) {
  if (a.isEqualNode(b)) return;
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !(name === 'style' && a._art)) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  if (b.hasAttribute('data-art') && a._art) return;
  const key = n => n.nodeType === 1 && n.getAttribute('data-key') || '';
  const next = [...b.childNodes], want = new Set(next.map(key).filter(Boolean));
  for (const n of [...a.childNodes]) if (key(n) && !want.has(key(n))) n.remove();
  let cur = a.firstChild;
  for (const n of next) {
    const k = key(n);
    let hit = null;
    if (k) hit = [...a.childNodes].find(x => key(x) === k) || null;
    else if (cur && !key(cur) && cur.nodeName === n.nodeName) hit = cur;
    if (!hit) { a.insertBefore(n, cur); continue; }
    while (cur && cur !== hit && !key(cur)) { const x = cur.nextSibling; cur.remove(); cur = x; }
    if (hit !== cur) a.insertBefore(hit, cur); else cur = cur.nextSibling;
    if (hit.nodeType === 1) morph(hit, n); else if (hit.nodeValue !== n.nodeValue) hit.nodeValue = n.nodeValue;
  }
  while (cur) { const x = cur.nextSibling; cur.remove(); cur = x; }
}
function paint(el, html) {
  const focus = document.activeElement, copy = el.cloneNode(false);
  const spot = focus && el.contains(focus) && focus.closest('[data-key]');
  const where = spot && spot.dataset.key;
  copy.innerHTML = html;
  morph(el, copy);
  drawArt(el);
  if (focus && focus.isConnected && el.contains(focus) && document.activeElement !== focus) focus.focus({ preventScroll: true });
  if (focus && focus !== document.body && !focus.isConnected || where && focus.disabled) refocus(el, where);
}
function refocus(el = $('#view'), where) {
  const box = where && $(`[data-key="${CSS.escape(where)}"]`, el);
  const to = box && $('button:not(:disabled), input', box) || $('[data-home]', el);
  if (to) to.focus({ preventScroll: true });
}

/* ---------- What is on screen ---------- */
let tab = 'today', day = today(), lastToday = day;
let valleyTab = 'valley', part = partNow();
let ideaCat = 'all', ideaTime = 'all', ideaSeed = 1, ideaMax = 30, moreGoals = false;
const lateDone = new Set();     // last night's habits ticked this morning, kept on the card so nothing jumps
let installEvent = null, pop = null, pose = '', poseTimer, dogAway = false;

function partNow() { const h = new Date().getHours(); return h >= 4 && h < 12 ? 'am' : h >= 12 && h < 18 ? 'day' : 'pm'; }
const late = () => { const h = new Date().getHours(); return h >= 21 || h < 4; };

function greeting() {
  const h = new Date().getHours();
  const g = h < 4 ? 'Still up' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  return g + (S.name ? `, ${esc(S.name)}` : '');
}
function dayName(d) {
  if (d === today()) return 'Today';
  if (d === addDays(today(), -1)) return 'Yesterday';
  return toDate(d).toLocaleDateString(undefined, { weekday: 'long' });
}

// How high the sun is. The regular list carries it most of the way and extras help too.
function sunAt(d) {
  const s = dayState(d);
  if (s.full) return 1;
  const extra = Math.max(0, s.count - s.dueDone);
  return Math.min(.93, (s.dueDone + extra * .5) / Math.max(s.due, 3));
}

/* ---------- Header ---------- */
const STARS = Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 61.8 + 4) % 100}%;top:${(i * i * 7.3 + 5) % 62}%"></i>`).join('');
const skyBits = p => `<div class="air" style="--p:${p.toFixed(3)}"><div class="layer dawn"></div><div class="layer noon"></div><div class="stars">${STARS}</div><div class="sun"></div></div>`;

function valley(compact) {
  const stages = {};
  for (const v of valleyInfo()) stages[v.cat] = v.stage;
  const sets = findsInfo().sets.filter(s => s.have >= s.total).map(s => s.id);
  return valleySVG({ stages, pop, unlocks: unlocksInfo().owned.map(u => u.id), ornaments: sets, stars: starsInfo().n, compact });
}
// He wears the newest thing he has earned, unless another was chosen.
function gearNow() {
  const mine = unlocksInfo().owned.filter(u => u.kind === 'dog').map(u => u.id);
  return mine.includes(S.seen.gear) ? S.seen.gear : S.seen.gear === 'none' ? '' : mine[mine.length - 1] || '';
}
function dogNow() {
  return dogSVG({ coat: S.dog.coat, ears: S.dog.ears, tail: S.dog.tail, size: dogInfo().size, gear: gearNow(),
    pose: pose || (late() ? 'sleep' : dayState(today()).full ? 'happy' : 'sit') });
}
function todayHead() {
  const L = levelInfo(), s = dayState(day), st = streakInfo(), P = sunAt(day);
  const run = st.now > 0 ? `${ico('flame')}${st.now} day streak` : st.goodDays ? `${ico('sun')}${plural(st.goodDays, 'good day')}` : '';
  const chestText = s.chest === 'ready' ? 'Open me' : s.chest === 'open' ? 'Opened' : '';
  return `<header class="sky main" data-key="head">${skyBits(P)}
    ${art(valley(true), 'aria-hidden="true"', P)}
    <div class="sky-in">
      <div class="top"><p>${greeting()}</p><button class="icon" data-act="settings" aria-label="Settings">${ico('gear')}</button></div>
      <h1 data-home tabindex="-1">Level <span id="lv">${L.level}</span></h1><p class="title">${esc(L.title)}</p>
      <div class="lvl" id="lvl">${bar(L.into, L.need, `Progress to level ${L.level + 1}`)}
      <p><span><span id="xp">${L.into.toLocaleString()}</span> / ${L.need.toLocaleString()} XP</span>${run ? `<span class="streak">${run}</span>` : ''}</p></div>
    </div>
    ${S.dog.hidden || dogAway || dogOut() ? '' : `<button class="dogspot" data-key="dog" data-act="dog" aria-label="${esc(dogName())}. Tap for a trick">${dogNow()}</button>`}
    <button class="chest ${s.chest}" data-key="chest" data-act="chest" aria-label="${s.chest === 'ready' ? "Open this day's chest" : s.chest === 'open' ? 'Chest opened' : `Chest: ${s.target - s.count} more to open it`}">
      ${chestSVG(s.chest === 'open')}<span class="pips" aria-hidden="true">${s.chest === 'locked' ? Array.from({ length: s.target }, (_, i) => `<i class="${i < s.count ? 'on' : ''}"></i>`).join('') : chestText}</span></button>
  </header>`;
}
const smallHead = (title, line, P = sunAt(today())) => `<header class="sky small" data-key="head">${skyBits(P)}
    ${art(valley(true), 'aria-hidden="true"', P)}<div class="sky-in"><h1 data-home tabindex="-1">${title}</h1><p class="title">${line}</p></div></header>`;

/* ---------- The one card at the top of Today ---------- */
const dogOut = () => part === 'pm' && momentDone() && dayState(today()).good;   // he only goes exploring when he will bring something back
const momentDone = () => S.moments.some(m => m.d === today());
const card = (key, title, text, inner = '') => `<div class="card now" data-key="card-${key}"><div class="card-t"><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}</div>${inner}</div>`;
const easiest = () => {
  const open = rowsFor(today()).filter(r => r.kind === 'habit' && !r.done && r.miniText && r.n < 2);
  const good = open.filter(r => !r.p || r.p === part);
  return (good.length ? good : open)[0] || null;
};

// Yesterday's evening habits, all on one card. Only after a day with something in it, and gone for good once closed.
function lastNight() {
  const y = addDays(today(), -1);
  if (!yesterdayLeft().length || S.seen.lateSkip === today() || !dayCounts()[y] || S.seen.did['back:' + today()]) return '';
  const all = rowsFor(y).filter(r => r.kind === 'habit' && r.p === 'pm' && (!r.done || lateDone.has(r.id))), some = all.slice(0, all.length > 4 ? 3 : 4);
  return `<div class="card now late" data-key="card-late"><div class="card-t"><h2>Last night</h2></div><button class="btn plain" data-act="lateskip" aria-label="Close last night">Close</button>
    <ul>${some.map(r => `<li data-key="late-${esc(r.id)}"><button class="tick" data-act="late" data-id="${esc(r.id)}" aria-pressed="${r.done}"><span class="box">${ico('check')}</span><span class="txt">${esc(r.title)}</span></button></li>`).join('')}
    ${all.length > some.length ? `<li data-key="late-more"><button class="tick" data-act="day" data-n="-1"><span class="txt">${all.length - some.length} more on yesterday\u2019s list</span>${ico('right')}</button></li>` : ''}</ul></div>`;
}
const chestName = d => { const w = dayWord(d); return /^\d|\d$/.test(w) ? `The chest from ${w}` : `${cap(w)}\u2019s chest`; };
// A chest from an earlier day waits here until it is opened. The one in the header is always the day on screen.
function waitingChest() {
  const w = chestsWaiting().filter(d => d !== today()).reverse();
  if (day !== today() || !w.length) return '';
  return `<button class="slim waiting" data-key="waiting" data-act="chest" data-d="${w[0]}"><span class="mini-chest" aria-hidden="true">${chestSVG(false)}</span><span class="txt"><b>${chestName(w[0])} is ready</b>${w.length > 1 ? `<small>${w.length - 1} more after this one</small>` : ''}</span><span class="tag">Open</span></button>`;
}

function nowCard() {
  if (day !== today()) return '';
  const s = dayState(day), st = streakInfo(), easy = easiest();
  const easyBtn = r => `<button class="btn main wide" data-act="mini" data-id="${esc(r.id)}">${ico('check')}<span>${esc(r.miniText)}</span></button>`;
  if (daysAway() >= 2) {
    const kept = [`level ${levelInfo().level}`, st.goodDays ? plural(st.goodDays, 'good day') : '', findsInfo().owned.size ? plural(findsInfo().owned.size, 'find') : ''].filter(Boolean);
    return card('back', 'Good to see you', `${cap(kept.join(', '))}, all still here. One small thing is plenty.`, easy ? easyBtn(easy) : '');
  }
  if (part === 'am' && st.usedYesterday && !s.count && S.seen.restOk !== today()) return card('rest', 'Yesterday was a rest day', `Your ${st.now}-day run is safe.`, '<button class="btn main" data-act="restok">Good</button>');
  if (part === 'am' && lateDone.size) { const L = lastNight(); if (L) return L; }   // half way through it: leave it under his thumb
  const n = pendingFinds();
  if (n) return card('finds', S.dog.hidden ? 'A parcel has arrived' : `${esc(cap(dogName()))} is back`, S.dog.hidden ? 'Something turned up overnight.' : n > 1 ? 'And carrying quite a lot.' : 'And carrying something.', `<button class="btn main" data-act="finds">Have a look</button>`);
  if (part === 'am') {
    const L = lastNight();
    if (L) return L;
    const R = recapInfo();
    if (R) return card('recap', 'Your week, looking good', 'Three short cards.', '<button class="btn main" data-act="recap">See it</button>');
    const m = memoryFor(day);
    if (m) return card('memory', m.label, `\u201c${esc(m.t)}\u201d`);
    if (easy && !s.count) return card('easy', 'An easy one to start', '', easyBtn(easy));
  }
  if (part === 'pm') {
    if (!momentDone()) return `<form class="card now" data-key="card-moment" id="moment"><div class="card-t"><h2><label for="best">Best bit of today?</label></h2></div>
      <div class="line"><input id="best" name="t" maxlength="140" autocomplete="off" placeholder="One line is enough"><button class="btn main" type="submit">Save</button></div></form>`;
    return card('night', S.dog.hidden ? 'That is today, saved' : `${esc(cap(dogName()))} is ${s.good ? 'off exploring' : 'having a night in'}`, 'See you in the morning.');
  }
  if (s.full) return card('full', 'That\u2019s a full day', 'Go enjoy it.');
  // Every second day, or when no habit has a short version left, a quest gets the spot.
  const Q = questsFor(day), quest = Q.find(q => !q.done);
  if (quest && (!easy || toDate(day).getDate() % 2 && !Q.some(q => q.done))) return card('quest', 'A small quest', '', `<button class="btn main wide" data-act="quest" data-id="${esc(quest.id)}">${ico('check')}<span>${say(quest.title)}</span></button>`);
  if (easy) return card('two', 'Got two minutes?', '', easyBtn(easy));
  return s.good ? card('good', 'A good day already', 'Anything else is a bonus.') : '';
}

/* ---------- Today ---------- */
function rowHTML(r) {
  const id = esc(r.id), k = r.kind, t = say(r.title), counted = r.n > 1;
  const small = [area(r.cat).name, k === 'todo' ? 'one-off' : '', r.mini ? 'two-minute version' : '', counted ? `${r.count} of ${r.n}` : ''].filter(Boolean).join(', ');
  return `<li class="row ${r.done ? 'done' : ''}" style="--c:${area(r.cat).color}" data-key="${k}-${id}">
    <button class="tick" data-act="${counted ? 'count' : 'toggle'}" data-k="${k}" data-id="${id}" data-n="1" ${counted ? `aria-label="${t}, ${r.count} of ${r.n}. Add one"` : `aria-pressed="${r.done}"`}>
      <span class="box" ${counted ? `style="--f:${(r.count / r.n * 360).toFixed(0)}deg"` : ''}>${counted && !r.done ? (r.count ? `<b>${r.count}</b>` : ico('plus')) : ico('check')}</span>
      <span class="txt"><b>${t}</b><small>${small}</small></span><span class="xp">+${r.xp}</span></button>
    ${counted && r.count ? `<button class="icon" data-act="count" data-id="${id}" data-n="-1" aria-label="Take one off ${t}">${ico('minus')}</button>` : ''}
    ${r.gone ? '' : `<button class="icon" data-act="more" data-k="${k}" data-id="${id}" aria-label="More about ${t}">${ico('more')}</button>`}</li>`;
}
function listHTML(rows) {
  const at = ['am', 'day', 'pm'].indexOf(part), order = [['am', 'day', 'pm'][at], '', ...[1, 2].map(i => ['am', 'day', 'pm'][(at + i) % 3])];
  const groups = order.map(p => [p, rows.filter(r => (r.p || '') === p)]).filter(g => g[1].length);
  return groups.map(([p, list]) => `<div data-key="g-${p || 'any'}">${groups.length > 1 ? `<h3 class="group">${PARTS[p]}</h3>` : ''}<ul class="rows">${list.map(rowHTML).join('')}</ul></div>`).join('');
}
function questHTML(q, i) {
  const t = say(q.title);
  return `<li class="row quest ${q.done ? 'done' : ''}" style="--c:${area(q.cat).color}" data-key="q-${i}">
    <button class="tick" data-act="quest" data-id="${esc(q.id)}" aria-pressed="${!!q.done}"><span class="box">${ico('check')}</span><span class="txt"><b>${t}</b><small>${area(q.cat).name}</small></span><span class="xp">+${q.xp}</span></button>
    ${q.canSwap ? `<button class="icon" data-act="swap" data-i="${i}" aria-label="Swap this quest: ${t}">${ico('shuffle')}</button>` : ''}</li>`;
}
function weekLine() {
  const w = weekInfo();
  if (!w.chosen) return `<button class="slim" data-key="week" data-act="week"><span class="dot sun-dot">${ico('flag')}</span><span class="txt"><b>Pick this week\u2019s challenge</b><small>Three to choose from</small></span>${ico('right')}</button>`;
  return `<button class="slim" data-key="week" data-act="tab" data-v="goals">${dot(w.chosen.cat)}<span class="txt"><b>${say(w.chosen.title)}</b><small>${w.done ? 'Done this week' : `This week, ${w.n} of ${w.target}`}</small>${bar(w.n, w.target)}</span>${ico(w.done ? 'check' : 'right')}</button>`;
}
function treatLine() {
  const t = S.treats.find(x => x.pin), left = spendInfo().left;
  if (!t) return '';
  return `<button class="slim" data-key="treat" data-act="treats"><span class="dot sun-dot">${ico('gift')}</span><span class="txt"><b>${say(t.t)}</b><small>${left >= t.x ? 'Ready when you are' : `${left.toLocaleString()} of ${t.x.toLocaleString()} XP`}</small>${bar(left, t.x)}</span>${ico('right')}</button>`;
}
function backupLine() {
  if (!backupDue()) return '';
  return `<div class="card soft" data-key="backup"><p>A quick backup keeps all this safe.</p><div class="btns"><button class="btn" data-act="export">Save a backup</button><button class="btn plain" data-act="later">Not now</button></div></div>`;
}
function viewToday() {
  const rows = rowsFor(day), s = dayState(day), isToday = day === today();
  const Q = isToday ? questsFor(day) : [], qDone = Q.filter(q => q.done).length;
  return todayHead() + `<section class="first" data-key="list">
      ${waitingChest()}${nowCard()}
      <div class="daynav" data-key="nav">
        <button class="icon" data-act="day" data-n="-1" aria-label="Previous day" ${day <= addDays(today(), -DAYS_BACK) ? 'disabled' : ''}>${ico('left')}</button>
        <h2>${dayName(day)} <span>${nice(day)}</span></h2>
        <button class="icon" data-act="day" data-n="1" aria-label="Next day" ${isToday ? 'disabled' : ''}>${ico('right')}</button>
        ${s.due ? `<p class="sum">${s.dueDone} of ${s.due}</p>` : ''}
      </div>
      ${rows.length ? `<div data-key="rows">${listHTML(rows)}</div>` : `<p class="empty" data-key="none">${isToday ? 'Nothing planned. Rest, or add something small.' : 'Nothing on the list for this day.'}</p>`}
      <div class="btns" data-key="adds"><button class="btn main" data-act="add">${ico('plus')}${isToday ? 'Add something' : 'Log something I did'}</button>
      <button class="btn" data-act="habits">All habits</button></div>
    </section>
    ${Q.length ? `<section data-key="quests"><div class="head"><h2>Three small quests</h2><span class="muted">${qDone === Q.length ? 'All done' : `${qDone} of ${Q.length}, +20 for all`}</span></div>
      <ul class="rows">${Q.map((q, i) => questHTML(q, i)).join('')}</ul></section>` : ''}
    ${isToday ? `<section data-key="slims"><div class="slims">${weekLine()}${treatLine()}${backupLine()}</div></section>` : ''}`;
}

/* ---------- Ideas ---------- */
function ideaRow(i) {
  const t = esc(i.title);
  return `<li class="row idea" style="--c:${area(i.cat).color}" data-key="${esc(i.id)}">${dot(i.cat)}
    <span class="txt"><b>${t}</b><small>${LENGTHS[i.time] || 'Any length'}, +${i.xp} XP</small></span>
    ${i.own ? `<button class="icon" data-act="edit" data-k="idea" data-id="${esc(i.id)}" aria-label="Edit ${t}">${ico('more')}</button>` : ''}
    ${i.done ? '<span class="tag">Done</span>' : `<button class="btn tiny ${i.added ? 'on' : ''}" data-act="take" data-id="${esc(i.id)}" aria-label="${i.added ? 'Remove from' : 'Add to'} today: ${t}">${i.added ? 'Added' : 'Add'}</button>`}</li>`;
}
const SEC = makeSections({ $, esc, say, ico, dot, bar, plural, still, armed, sheet: $('#sheet'), render: () => render(), after: (...a) => after(...a), openSheet: (...a) => openSheet(...a), closeSheet: () => closeSheet(), smallHead });
const chip = (act, v, cur, label) => `<button class="chip" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${label}</button>`;
function viewIdeas() {
  const inside = SEC.view();
  if (inside) return inside;
  const rnd = s => { let h = ideaSeed; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const list = ideasList().filter(i => (ideaCat === 'all' || i.cat === ideaCat || i.also.includes(ideaCat)) && (ideaTime === 'all' || i.time === ideaTime))
    .sort((a, b) => !!b.own - !!a.own || b.suits - a.suits || rnd(a.raw) - rnd(b.raw));
  return smallHead('Ideas', 'Good ways to spend some time') + `<section data-key="ideas">
    ${SEC.tiles()}
    <div class="chips">${chip('icat', 'all', ideaCat, 'Everything')}${Object.entries(CATS).map(([k, c]) => chip('icat', k, ideaCat, c.name)).join('')}</div>
    <div class="chips">${chip('itime', 'all', ideaTime, 'Any length')}${Object.entries(LENGTHS).map(([k, n]) => chip('itime', k, ideaTime, n)).join('')}</div>
    <div class="btns"><button class="btn" data-act="reshuffle">${ico('shuffle')}Shuffle</button><button class="btn" data-act="new" data-k="idea">${ico('plus')}Save my own idea</button></div>
    ${list.length ? `<ul class="rows">${list.slice(0, ideaMax).map(ideaRow).join('')}</ul>` : '<p class="empty">No ideas match those filters. Try a different length.</p>'}
    ${list.length > ideaMax ? '<div class="btns"><button class="btn" data-act="moreideas">Show more</button></div>' : ''}</section>`;
}

/* ---------- Goals ---------- */
function weekCard() {
  const w = weekInfo();
  if (!w.chosen) return `<div class="card" data-key="week"><h3>Pick one for this week</h3><p>Everything since Monday counts, whenever you choose.</p><div class="btns"><button class="btn main" data-act="week">See the three</button></div></div>`;
  const c = w.chosen, tap = c.track === 'tap';
  return `<div class="card" data-key="week" style="--c:${area(c.cat).color}"><div class="gt">${dot(c.cat)}<b>${say(c.title)}</b></div>${bar(w.n, w.target)}
    <div class="gb"><span>${w.done ? 'Done. +100 XP and a find' : `${w.n} of ${w.target}, worth 100 XP and a find`}</span>${tap ? stepper('weekstep', '', w.n, w.target, w.taps) : ''}</div>
    ${w.done || tap && !w.auto ? '' : `<p class="note">${tap ? 'Ticking the matching habit counts. Add any other times here.' : 'Counts itself as you tick things off.'}</p>`}</div>`;
}
const stepper = (act, id, at, n, own = at) => `<button class="icon ring" data-act="${act}" data-n="-1" data-id="${esc(id)}" aria-label="Take one off" ${own <= 0 ? 'disabled' : ''}>${ico('minus')}</button>
      <button class="icon ring" data-act="${act}" data-n="1" data-id="${esc(id)}" aria-label="Add one" ${at >= n ? 'disabled' : ''}>${ico(at + 1 >= n ? 'check' : 'plus')}</button>`;
function adventureCard(a) {
  return `<li class="goal" style="--c:${area(a.cat).color}" data-key="adv-${a.id}"><div class="gt">${dot(a.cat)}<b>${say(a.name)}</b><span class="muted">${a.at} of ${a.total}</span></div>${bar(a.at, a.total)}
    ${a.next ? `<p class="step">${say(a.next.title)}</p><div class="btns"><button class="btn main" data-act="advstep" data-id="${a.id}">${ico('check')}Did it, +${a.next.xp}</button>${a.at ? `<button class="btn plain" data-act="advundo" data-id="${a.id}">Undo last</button>` : ''}</div>`
    : ''}</li>`;
}
const goalDone = g => S.log.some(l => l.k === 'goal' && l.ref === g.id);
function goalCard(g) {
  const d = goalDone(g), t = say(g.t);
  return `<li class="goal ${d ? 'done' : ''}" style="--c:${area(g.c).color}" data-key="goal-${esc(g.id)}"><div class="gt">${dot(g.c)}<b>${t}</b>
      <button class="icon" data-act="edit" data-k="goal" data-id="${esc(g.id)}" aria-label="Edit ${t}">${ico('more')}</button></div>
      ${bar(g.at, g.n)}<div class="gb"><span>${d ? 'Reached' : `${g.at.toLocaleString()} of ${g.n.toLocaleString()}, worth ${g.x} XP`}</span>${stepper('step', g.id, g.at, g.n)}</div></li>`;
}
function viewGoals() {
  const open = S.goals.filter(g => !goalDone(g)), done = S.goals.filter(goalDone), A = adventureInfo();
  const sug = goalIdeasList();
  return smallHead('Goals', 'Bigger things to work towards') + `<section data-key="wk"><h2>This week</h2>${weekCard()}</section>
    <section data-key="adv"><div class="head"><h2>Adventures</h2>${A.canStart && A.available.length ? '<button class="btn tiny" data-act="adventures">Start one</button>' : ''}</div>
      ${A.active.length ? `<ul class="goals">${A.active.map(adventureCard).join('')}</ul>` : '<p class="empty">A few steps over a few weeks, with a keepsake at the end. No rush, they never expire.</p>'}</section>
    <section data-key="goals"><h2>Your goals</h2>
      ${open.length ? `<ul class="goals">${open.map(goalCard).join('')}</ul>` : `<p class="empty">${done.length ? 'No open goals. What is next?' : 'Write your own, or start from one below.'}</p>`}
      <div class="btns"><button class="btn main" data-act="new" data-k="goal">${ico('plus')}New goal</button></div></section>
    ${done.length ? `<section data-key="reached"><h2>Reached</h2><ul class="goals">${done.map(goalCard).join('')}</ul></section>` : ''}
    ${A.finished.length ? `<section data-key="advdone"><h2>Adventures finished</h2>${keeps(A.finished)}</section>` : ''}
    ${sug.length ? `<section data-key="sug"><h2>Worth aiming for</h2><ul class="rows">${sug.slice(0, moreGoals ? 99 : 5).map(i => `<li class="row idea" data-key="${esc(i.id)}">${dot(i.cat)}<span class="txt"><b>${esc(i.title)}</b><small>+${i.xp} XP along the way</small></span><button class="btn tiny" data-act="takegoal" data-id="${esc(i.id)}" aria-label="Add goal: ${esc(i.title)}">Add</button></li>`).join('')}</ul>
      ${sug.length > 5 && !moreGoals ? '<div class="btns"><button class="btn" data-act="moregoals">Show more</button></div>' : ''}</section>` : ''}`;
}

/* ---------- Valley ---------- */
const nextPiece = v => esc(LANDMARKS[v.cat].next[v.stage]);
function valleyPage() {
  const L = levelInfo(), next = unlocksInfo().next, star = starsInfo();
  return `<section data-key="v-land"><h2>What you have grown</h2><ul class="rows">${valleyInfo().map(v => {
      
      return `<li data-key="${v.cat}"><button class="slim" data-act="landmark" data-v="${v.cat}">${dot(v.cat)}<span class="txt"><b>${esc(v.name)}</b><small>${v.next ? `${v.next - v.n} more for ${nextPiece(v)}` : 'Fully grown'}</small></span><span class="pips stage" aria-label="${v.stage} of 5 pieces">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= v.stage ? 'on' : ''}"></i>`).join('')}</span></button></li>`;
    }).join('')}</ul>
    ${next ? `<p class="note">Level ${next.level} adds ${esc(next.name.toLowerCase())}. You are on level ${L.level}.</p>` : ''}${star.n ? `<p class="note">${plural(star.n, 'star')} of your own in the night sky.</p>` : ''}</section>`;
}
function findsPage() {
  const F = findsInfo();
  return `<section data-key="v-finds"><div class="head"><h2>Finds</h2><span class="muted">${F.owned.size} of ${FINDS.length}</span></div>
    <p class="note">${S.dog.hidden ? 'Something turns up' : `${esc(cap(dogName()))} brings something back`} the morning after a good day.</p>
    ${F.sets.map(s => `<h3>${esc(s.name)} <span class="muted">${s.have} of ${s.total}</span></h3><ul class="finds">${FINDS.filter(f => f.set === s.id).map(f => F.owned.has(f.id)
      ? `<li><button data-act="find" data-id="${f.id}">${findSVG(f.id, {})}<span>${esc(f.name)}</span></button></li>`
      : `<li class="unknown"><div>${findSVG(f.id, { silhouette: true })}<span>Not yet</span></div></li>`).join('')}</ul>`).join('')}
    ${keepsakes()}</section>`;
}
const keeps = K => `<ul class="keeps">${K.map(a => `<li style="--c:${area(a.cat).color}"><span class="medal">${svg(area(a.cat).icon)}</span><span>${say(a.name)}</span></li>`).join('')}</ul>`;
const keepsakes = () => { const K = adventureInfo().finished; return K.length ? `<h3>Keepsakes</h3>${keeps(K)}` : ''; };
function treatsPage() {
  const sp = spendInfo(), ready = S.bought.filter(b => !b.used), used = S.bought.filter(b => b.used).slice(-5).reverse();
  const row = t => `<li class="goal" data-key="t-${esc(t.id)}"><div class="gt"><b>${say(t.t)}</b><button class="icon" data-act="pin" data-id="${esc(t.id)}" aria-pressed="${!!t.pin}" aria-label="Show ${say(t.t)} on Today">${ico('pin')}</button><button class="icon" data-act="edit" data-k="treat" data-id="${esc(t.id)}" aria-label="Edit ${say(t.t)}">${ico('more')}</button></div>${bar(sp.left, t.x)}
      <div class="gb"><span>${t.x.toLocaleString()} XP</span><button class="btn tiny ${sp.left >= t.x ? 'main' : ''}" data-act="buy" data-id="${esc(t.id)}" ${sp.left < t.x ? 'disabled' : ''}>${sp.left >= t.x ? 'Get it' : `${(t.x - sp.left).toLocaleString()} to go`}</button></div></li>`;
  return `<section data-key="v-treats"><div class="head"><h2>Treats</h2><span class="muted"><b id="spend">${sp.left.toLocaleString()}</b> XP to spend</span></div>
    <p class="note">Real rewards from you to you. Spending never lowers your level.</p>
    ${ready.length ? `<ul class="tickets">${ready.map(b => `<li class="ticket" data-key="b-${esc(b.id)}"><b>${say(b.t)}</b><span>Ready</span><div class="btns"><button class="btn main" data-act="enjoy" data-id="${esc(b.id)}">Enjoyed it</button>${b.d === today() ? `<button class="btn plain" data-act="untreat" data-id="${esc(b.id)}">Undo</button>` : ''}</div></li>`).join('')}</ul>` : ''}
    ${S.treats.length ? `<ul class="goals">${[...S.treats].sort((a, b) => a.x - b.x).map(row).join('')}</ul>` : ''}
    <div class="btns"><button class="btn main" data-act="new" data-k="treat">${ico('plus')}New treat</button></div>
    ${used.length ? `<h3>Enjoyed</h3><ul class="plainlist">${used.map(b => `<li>${say(b.t)}</li>`).join('')}</ul>` : ''}</section>`;
}
function momentsPage() {
  const M = [...S.moments].sort((a, b) => b.d.localeCompare(a.d));
  return `<section data-key="v-moments"><h2>Moments</h2>${M.length ? `<ul class="moments">${M.map(m => `<li data-key="m-${m.d}"><small>${nice(m.d)}</small><p>${esc(m.t)}</p><button class="icon" data-act="delmoment" data-d="${m.d}" aria-label="Delete this moment, ${nice(m.d)}">${ico('bin')}</button></li>`).join('')}</ul>`
    : '<p class="empty">Each evening there is room for one line about the best bit of the day. They gather here.</p>'}
    <p class="note">Kept only on this phone, and in your backups.</p></section>`;
}
function statsPage() {
  const L = levelInfo(), counts = dayCounts(), st = streakInfo(), B = badges(), td = today(), start = addDays(monday(td), -7 * 13);
  let cells = '';
  for (let i = 0; i < 98; i++) {
    const d = addDays(start, i), n = counts[d] || 0;
    cells += d > td ? '<i class="off"></i>' : `<i class="l${n >= 6 ? 3 : n >= 3 ? 2 : n ? 1 : 0}" title="${d}: ${n} done"></i>`;
  }
  const since = addDays(td, -29), recent = {};
  for (const l of acts()) if (l.d >= since) for (const c of new Set([l.c, ...(l.also || [])])) recent[c] = (recent[c] || 0) + 1;
  const max = Math.max(1, ...Object.values(recent)), low = Object.keys(CATS).filter(c => !recent[c]);
  const stat = (n, t) => `<div><b>${n.toLocaleString()}</b><span>${t}</span></div>`;
  return `<section data-key="v-stats"><div class="stats">${stat(st.goodDays, 'good days')}${st.now ? stat(st.now, 'day streak') : ''}${stat(st.best, 'best streak')}${stat(L.total, 'total XP')}</div>
    <p class="note">${st.rest ? `${plural(st.rest, 'rest day')} in hand. A missed day uses one by itself.` : 'Seven good days earn a rest day, which covers a missed one.'}</p>
    ${recapInfo(true) ? '<div class="btns"><button class="btn" data-act="recap">See last week</button></div>' : ''}</section>
    <section data-key="v-badges"><div class="head"><h2>Badges</h2><span class="muted">${B.reduce((a, b) => a + b.tier, 0)} of ${B.reduce((a, b) => a + b.tiers.length, 0)}</span></div>
    <ul class="badges">${B.map(b => {
      const next = b.tiers[b.tier];
      return `<li class="badge t${b.tier}" style="--c:${b.color}"><div class="medal">${svg(b.icon)}</div><b>${b.name}</b><span>${b.tier ? METALS[b.tier] : 'To come'}</span>${bar(b.n, next || b.n || 1)}<small>${next ? `${b.n} / ${next}` : b.n} ${b.what}</small></li>`;
    }).join('')}</ul></section>
    <section data-key="v-heat"><h2>Last 14 weeks</h2><div class="heat" role="img" aria-label="${plural(st.goodDays, 'good day')} so far">${cells}</div>
    <p class="key"><i class="l0"></i>None<i class="l1"></i>1 or 2<i class="l2"></i>3 to 5<i class="l3"></i>6 or more</p></section>
    <section data-key="v-bal"><h2>Balance, last 30 days</h2><ul class="bal">${Object.entries(CATS).map(([k, c]) => `<li style="--c:${c.color}">${dot(k)}<span>${c.name}</span>${bar(recent[k] || 0, max)}<b>${recent[k] || 0}</b></li>`).join('')}</ul>
    ${low.length ? `<div class="btns"><button class="btn" data-act="ideasfor" data-v="${low[0]}">Find ${/^[aeiou]/i.test(area(low[0]).name) ? 'an' : 'a'} ${area(low[0]).name.toLowerCase()} idea</button></div>` : ''}</section>`;
}
function viewValley() {
  const P = sunAt(today());
  return `<header class="sky wide" data-key="head">${skyBits(P)}<div class="sky-in"><h1 data-home tabindex="-1">Your valley</h1></div>${art(valley(false), 'data-act="land"', P)}</header>
    <section class="subnav" data-key="sub"><div class="chips">${[['valley', 'Valley'], ['finds', 'Finds'], ['treats', 'Treats'], ['moments', 'Moments'], ['stats', 'Stats']].map(([v, l]) => chip('vtab', v, valleyTab, l)).join('')}</div></section>`
    + { valley: valleyPage, finds: findsPage, treats: treatsPage, moments: momentsPage, stats: statsPage }[valleyTab]();
}

function render() {
  const now = today();
  if (now !== lastToday) { if (day === lastToday) day = now; lastToday = now; dogAway = false; lateDone.clear(); }
  paint($('#view'), { today: viewToday, ideas: viewIdeas, goals: viewGoals, valley: viewValley }[tab]());
  paint($('#tabs'), [['today', 'sun', 'Today'], ['ideas', 'bulb', 'Ideas'], ['goals', 'flag', 'Goals'], ['valley', 'hill', 'Valley']]
    .map(([k, i, n]) => `<button data-act="tab" data-v="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ico(i)}<span>${n}</span></button>`).join(''));
}

/* ---------- What follows a tap that changed something ---------- */
function setPose(p, ms = 1500) { pose = p; clearTimeout(poseTimer); poseTimer = setTimeout(() => { pose = ''; if (tab === 'today') render(); }, ms); }

function after(o, from, { cat, quiet } = {}) {
  if (!o || o.ok === false) { render(); if (o && o.message) toast(o.message); return; }
  const was = shown, L = levelInfo(), barOld = $('#lvl .bar i');
  const wOld = barOld && barOld.parentNode.getBoundingClientRect().width ? barOld.getBoundingClientRect().width / barOld.parentNode.getBoundingClientRect().width * 100 : 0;
  const at = from && from.isConnected ? from : null;
  pop = o.stages.length ? o.stages[0].cat : null;
  if (o.added) setPose(o.full ? 'run' : 'happy');
  if (o.added && at && o.xp > 0) FX.flyXP(at, $('#lvl .bar') || $('h1'), `+${o.xp}`);
  render();
  pop = null;
  shown = { level: L.level, into: L.into, total: L.total };
  const xp = $('#xp'), i = $('#lvl .bar i');
  if (xp && was.level === L.level) FX.countUp(xp, was.into, L.into);
  if (i && L.level > was.level && !still()) i.animate([{ width: wOld + '%' }, { width: '100%', offset: .45, easing: 'steps(1)' }, { width: '0%', offset: .46, easing: 'ease-out' }, { width: i.style.width }], { duration: 1100, easing: 'ease-in' });
  if (o.added && !still()) {
    const box = at && at.isConnected && $('.box', at);
    if (box) box.animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.25)', offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
    const g = cat && !o.stages.length && $(`.sky .land [data-cat="${cat}"]`);
    const at0 = g && (g.getAttribute('transform') || '').match(/translate\((\S+) (\S+)\)(?: scale\((\S+)\))?/);
    if (at0) { // the piece he just fed gives a small stretch from its base
      const t = s => `translate(${at0[1]}px, ${at0[2]}px) scale(${(at0[3] || 1) * s[0]}, ${(at0[3] || 1) * s[1]})`;
      g.animate([{ transform: t([1, 1]) }, { transform: t([1.12, 1.24]), offset: .35 }, { transform: t([1.04, .94]), offset: .65 }, { transform: t([1, 1]) }], { duration: 650, easing: 'ease-out' });
    }
  }
  if (o.added && !quiet) FX.tick(dayState(o.day || day).count);
  celebrate(o);
}
let shown = { level: 1, into: 0, total: 0 };
const remember = () => { const L = levelInfo(); shown = { level: L.level, into: L.into, total: L.total }; };

function extras(o, skipLevel) {
  // Everything else worth saying about one tap, most interesting first.
  const out = [];
  if (o.finished || /^Goal reached/.test(o.message || '')) out.push(o.message.split('. ')[0]);
  if (o.levelUp && !skipLevel) out.push(`Level ${o.levelUp.level}`);
  for (const s of o.sets || []) out.push(`${s.name} set complete. It has a place in your valley now`);
  if (o.week) out.push('Weekly challenge done. A find is waiting');
  if (o.quests === 'all') out.push('All three quests, +20 XP');
  for (const s of o.stages) out.push(s.text);
  for (const b of o.badges) out.push(`New badge: ${b.name}, ${METALS[b.tier]}`);
  if (o.back) out.push('Good to have you here, +30 XP');
  return out.map(s => String(s).replace(/\.$/, ''));
}
function celebrate(o) {
  if (o.full) return fullDay(o);
  if (o.levelUp) return levelParty(o);
  if (o.message) toast(o.message);
}

/* ---------- Big moments ---------- */
const sheet = $('#sheet'), party = $('#party');
const bits = () => `<div class="burst" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<i style="--a:${i * 360 / 28}deg;--r:${110 + (i * 53) % 90}px;--c:${Object.values(CATS)[i % Object.keys(CATS).length].color};--w:${(i % 5) * 40}ms"></i>`).join('')}</div>`;
function showParty(html, kind = '') {
  party.className = kind;
  party.innerHTML = html;
  if (!party.open) party.showModal();
}
const lines = a => a.length ? `<ul class="lines">${a.slice(0, 4).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
const levelLines = o => { const u = o.levelUp; return [titleFor(u.level) !== titleFor(u.level - 1) ? `New title: ${u.title}` : '', o.unlocks.length ? `New: ${o.unlocks.map(x => x.name.toLowerCase()).join(', ')}` : ''].filter(Boolean); };

const gifts = o => o.unlocks.length ? `<div class="gifts" aria-hidden="true">${o.unlocks.slice(-3).map(u => `<span>${unlockSVG(u.id)}</span>`).join('')}</div>` : '';
function levelParty(o) {
  FX.level();
  const L = levelInfo();
  showParty(`${bits()}<div class="bigsun">${o.levelUp.level}</div><h2 tabindex="-1" autofocus>Level ${o.levelUp.level}</h2><p>${esc(o.levelUp.title)}. ${(L.need - L.into).toLocaleString()} XP to the next one.</p>
    ${gifts(o)}${lines([...levelLines(o), ...extras(o, true), ...(o.chestReady ? [`${chestName(o.day)} is ready`] : [])])}<div class="btns"><button class="btn main" data-act="party-close">Keep going</button></div>`);
}
function fullDay(o) {
  FX.full();
  const d = o.day || day, now = d === today(), ready = dayState(d).chest === 'ready';
  showParty(`<div class="sky dawnrise" style="--p:1">${skyBits(1)}<div class="land" aria-hidden="true">${valley(false)}</div>${S.dog.hidden ? '' : `<div class="partydog" aria-hidden="true">${dogNowAs('happy')}</div>`}</div>
    <div class="fulltext"><h2 tabindex="-1" autofocus>${now ? 'That\u2019s a full day' : `${cap(dayWord(d))} is complete`}</h2><p>${now ? 'Everything on your list, done. Go enjoy it.' : 'That finishes the whole list from that day.'}</p>
    ${lines([...(o.levelUp ? [`Level ${o.levelUp.level}, ${o.levelUp.title}`, ...levelLines(o).slice(-1)] : []), ...extras(o, true)])}
    <div class="btns">${ready ? `<button class="btn sunny" data-act="chest" data-d="${d}">Open ${now ? 'the chest' : 'its chest'}</button>` : ''}<button class="btn ${ready ? 'clear' : 'sunny'}" data-act="party-close">Lovely</button></div></div>`, 'fullscreen');
}
const dogNowAs = p => { const keep = pose; pose = p; const s = dogNow(); pose = keep; return s; };

function openTheChest(b) {
  const d = (b && b.d) || day, s = dayState(d);
  if (s.chest === 'open') return toast('This one is open. A new chest comes with every good day.');
  if (s.chest !== 'ready') return toast(s.count ? `${s.target - s.count} more to open the chest.` : `The chest opens with ${plural(s.target, 'good thing')}.`);
  const o = openChest(d);
  if (!o || o.ok === false) return after(o);
  const big = o.amount >= 100;
  showParty(`<div class="chestbox" id="cb">${chestSVG(false)}</div><h2 tabindex="-1" autofocus>${chestName(d)}</h2><p class="amount" aria-live="polite">&nbsp;</p><div id="chestmore"></div>
    <div class="btns"><button class="btn main" data-act="party-close">Nice</button></div>`, 'chestparty');
  const reveal = () => {
    if (!party.open || !$('#cb')) return;
    FX.chest(big);
    $('#cb').className = 'chestbox open'; $('#cb').innerHTML = (big ? bits() : '') + chestSVG(true);
    $('.amount', party).innerHTML = `+<span id="am">${o.amount}</span> XP`;
    FX.countUp($('#am'), 0, o.amount);
    const L = levelInfo();
    $('#chestmore').innerHTML = lines([...(big ? ['A big one'] : []), ...(o.levelUp ? [`Level ${o.levelUp.level}, ${o.levelUp.title}`, ...levelLines(o).slice(-1)] : [`${(L.need - L.into).toLocaleString()} XP to level ${L.level + 1}`]), ...extras(o, true)]);
  };
  setTimeout(reveal, still() ? 0 : 750);
  chestPending = true;
}
let chestPending = false;
party.addEventListener('close', () => {
  if (party.open) return;                  // already showing the next thing
  party.innerHTML = ''; party.className = '';
  if (chestPending) { chestPending = false; after({ ok: true, added: false, xp: 0, levelUp: null, badges: [], stages: [], message: '' }); }
  else render();
  if (document.activeElement === document.body) refocus($('#view'), 'nav');
});

function findsParty() {
  const r = collectFinds();
  if (!r) return render();
  const o = r.outcome, items = r.items;
  if (!items.length) return render();
  FX.chest(items.some(i => i.find && i.find.rarity === 'rare'));
  const m = memoryFor(today());
  showParty(`${`<div class="finddog" aria-hidden="true">${S.dog.hidden ? parcelSVG() : dogNowAs('happy')}</div>`}<h2 tabindex="-1" autofocus>${items.length > 1 ? 'Look at all this' : 'Look what turned up'}</h2>
    <ul class="haul ${items.length > 1 ? 'many' : ''}">${items.map((i, n) => {
      if (!i.find) return `<li style="--w:${n * 120}ms"><b class="xpbig">+${i.xp}</b><span>XP, dug up somewhere</span></li>`;
      const f = i.find;
      return `<li style="--w:${n * 120}ms" class="r-${f.rarity}">${findSVG(f.id, {})}<b>${esc(f.name)}</b><span>${esc(f.line)}</span>${f.rarity === 'common' ? '' : `<em>${cap(f.rarity)}</em>`}</li>`;
    }).join('')}</ul>
    ${lines([...(o.levelUp ? [`Level ${o.levelUp.level}, ${o.levelUp.title}`] : []), ...extras(o, true)])}
    ${m ? `<p class="mem"><b>${m.label}</b>\u201c${esc(m.t)}\u201d</p>` : ''}
    <div class="btns"><button class="btn main" data-act="party-close">Let\u2019s go</button></div>`, 'findparty');
  chestPending = true;
}
const findOf = f => typeof f === 'string' ? FINDS.find(x => x.id === f) : f;

let recapAt = 0;
function recapParty(n = 0) {
  const R = recapInfo(true); if (!R) return;
  recapAt = n;
  const W = weekInfo(), pages = [
    () => `<h2 tabindex="-1" autofocus>Your week</h2><div class="stats three"><div><b>${R.things}</b><span>things done</span></div><div><b>${R.goodDays}</b><span>good days</span></div><div><b>${R.xp.toLocaleString()}</b><span>XP</span></div></div>${lines([R.best, `Most often: ${area(R.top.cat).name.toLowerCase()}, ${plural(R.top.n, "time")}`, ...R.stages.map(s => s.text), R.week ? 'Weekly challenge done' : ''].filter(Boolean))}`,
    () => `<h2 tabindex="-1" autofocus>The best bits</h2>${R.moments.length ? `<ul class="mems">${R.moments.map(m => `<li>\u201c${esc(m.t)}\u201d</li>`).join('')}</ul>` : '<p>Write a line in the evenings and they will be waiting here.</p>'}`,
    () => `<h2 tabindex="-1" autofocus>${W.chosen ? 'This week' : 'Pick this week\u2019s challenge'}</h2>${W.chosen ? `<p>${say(W.chosen.title)}</p>` : weekChoices(W)}`];
  markRecap();
  showParty(`${pages[n]()}<p class="dots" aria-label="Card ${n + 1} of 3">${[0, 1, 2].map(i => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</p>
    <div class="btns">${n < 2 ? '<button class="btn main" data-act="recapnext">Next</button><button class="btn plain" data-act="party-close">Skip</button>' : `<button class="btn ${W.chosen ? 'main' : 'plain'}" data-act="party-close">${W.chosen ? 'Done' : 'Choose later'}</button>`}</div>`, 'recap');
}
const weekChoices = W => `<ul class="choices">${W.options.map(o => `<li><button class="slim" data-act="choose" data-id="${esc(o.id)}">${dot(o.cat)}<span class="txt"><b>${say(o.title)}</b></span></button></li>`).join('')}</ul>`;

/* ---------- Sheets ---------- */
function openSheet(title, body, noClose) {
  sheet.innerHTML = `<div class="sh"><h2 tabindex="-1" autofocus>${title}</h2>${noClose ? '' : '<button class="btn tiny" data-act="close">Close</button>'}</div>${body}`;
  sheet.dataset.lock = noClose ? '1' : '';
  if (!sheet.open) sheet.showModal(); else $('h2', sheet).focus();
  sheet.scrollTop = 0;
}
const closeSheet = () => { sheet.dataset.lock = ''; sheet.close(); };
sheet.addEventListener('cancel', e => { if (sheet.dataset.lock) e.preventDefault(); });
sheet.addEventListener('close', () => {
  if (S.started && !S.seen.intro) { S.seen.intro = 1; save(); }   // closing the welcome counts as having seen it
  if (!sheet.open && !party.open && document.activeElement === document.body) refocus();
});
for (const d of [sheet, party]) d.addEventListener('click', e => { if (e.target === d && !d.dataset.lock) d.close(); });

const radios = (name, opts, cur) => `<div class="chips wrap">${opts.map(([v, l]) => `<label class="chip"><input type="radio" name="${name}" value="${v}" ${String(v) === String(cur) ? 'checked' : ''}>${l}</label>`).join('')}</div>`;
const group = (legend, inner, attr = '') => `<fieldset ${attr}><legend>${legend}</legend>${inner}</fieldset>`;
const sizes = (list, cur) => (list.some(o => o[0] === cur) ? list : [...list, [cur, 'Current']]).map(([v, l]) => [v, `${l}, ${v.toLocaleString()} XP`]);
const LISTS = { habit: 'habits', todo: 'todos', idea: 'ideas', goal: 'goals', treat: 'treats' };
const find = (kind, id) => S[LISTS[kind]].find(x => x.id === id);

function form(kind, item, regular) {
  const isNew = !item, plan = kind === 'habit' || kind === 'todo';
  const i = item || { t: '', c: 'family', x: { goal: 200, treat: 1000 }[kind] || 20, days: ALL, n: kind === 'goal' ? 1 : 0, at: 0, w: 'h', p: '', m: '', pin: !S.treats.some(t => t.pin) };
  const isHabit = kind === 'habit' || regular;
  const names = { habit: 'habit', todo: 'one-off', idea: 'idea', goal: 'goal', treat: 'treat' };
  const hints = { goal: 'e.g. Read 12 books', treat: 'e.g. A morning of fishing' };
  const list = kind === 'goal' ? GOAL_SIZES : kind === 'treat' ? TREAT_SIZES : EFFORT;
  const xpField = group(kind === 'treat' ? 'How big a treat' : 'How much effort', radios('x', sizes(list, i.x), i.x));
  openSheet(isNew ? (plan ? 'Add something' : `New ${names[kind]}`) : `Edit ${names[kind]}`, `
    <form id="edit" data-kind="${kind}" data-id="${isNew ? '' : esc(i.id)}">
      <label class="field">What is it?<input name="t" required maxlength="90" autocomplete="off" value="${say(i.t)}" placeholder="${hints[kind] || 'e.g. Walk to the park together'}"></label>
      ${plan && isNew ? group('How often', radios('rep', [['once', 'Just once'], ['habit', 'Regular habit']], isHabit ? 'habit' : 'once')) : ''}
      ${plan && (isNew || kind === 'habit') ? group('Which days', `<div class="chips wrap days">${WEEK.map(d => `<label class="chip"><input type="checkbox" name="days" value="${d}" ${i.days.includes(d) ? 'checked' : ''}>${SHORT[d]}</label>`).join('')}</div>`, `class="only-habit" ${isHabit ? '' : 'hidden'}`) : ''}
      ${kind === 'treat' ? '' : group('Area of life', radios('c', Object.entries(CATS).map(([k, v]) => [k, v.name]), i.c))}
      ${kind === 'goal' ? `<div class="two"><label class="field">How many to reach it<input name="n" type="number" inputmode="numeric" min="1" max="9999" required value="${i.n}"></label>
        <label class="field">Done so far<input name="at" type="number" inputmode="numeric" min="0" max="9999" required value="${i.at}"></label></div>` : ''}
      ${kind === 'idea' ? group('How long', radios('w', Object.entries(LENGTHS), i.w)) : ''}
      ${plan ? `<details><summary>More options</summary><div class="only-habit" ${isHabit ? '' : 'hidden'}>${group('Best time', radios('p', [['', 'Any time'], ['am', 'Morning'], ['day', 'Daytime'], ['pm', 'Evening']], i.p || ''))}
        <label class="field">Times a day<input name="n" type="number" inputmode="numeric" min="1" max="30" value="${i.n > 1 ? i.n : 1}"></label>
        <label class="field">Two-minute version (optional)<input name="m" maxlength="90" autocomplete="off" value="${say(i.m || '')}" placeholder="e.g. Read one page"></label></div>${xpField}</details>` : xpField}
      ${kind === 'treat' ? '<p class="note">Keep treats for extras. Family time should not need a ticket.</p>' : ''}
      <p class="err" role="alert"></p>
      <div class="btns"><button class="btn main" type="submit">${isNew ? 'Add' : 'Save'}</button>
      ${isNew ? '' : `<button class="btn danger" type="button" data-act="delete" data-kind="${kind}" data-id="${esc(i.id)}">Delete</button>`}</div>
      ${!isNew && kind !== 'treat' && kind !== 'idea' ? '<p class="note">Deleting keeps any XP already earned.</p>' : ''}
    </form>`);
}
sheet.addEventListener('change', e => {
  if (e.target.name === 'rep') $$('.only-habit', sheet).forEach(x => { x.hidden = e.target.value === 'once'; });
  if (e.target.closest('.looks')) { const p = $('#doglook', sheet); if (p) p.innerHTML = dogSVG({ ...lookFrom(new FormData(e.target.form)), size: 1, pose: 'happy' }); }
  if (e.target.name === 'kidAge' && $('#setup', sheet)) draft.kidAge = e.target.value;
  if (e.target.name === 'sound' || e.target.name === 'haptics') { setProfile({ opts: { [e.target.name]: e.target.checked } }); FX.unlock(); if (e.target.checked) FX.tick(3); }
});
addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, fd = new FormData(f), text = k => String(fd.get(k) || '').trim();
  if (f.id === 'moment') {
    if (!text('t')) return $('input', f).focus();
    const o = saveMoment(today(), text('t'));
    if (!S.dog.hidden && !still() && dayState(today()).good) {
      setPose('run', 1400); render();
      const d = $('.dogspot'); if (d) d.classList.add('off');
      dogTrot(d, () => after(o, null));
      return;
    }
    return after(o, null);
  }
  if (f.id === 'setup') return setupNext(fd);
  if (f.id === 'people') {
    S.seen.intro = 1;
    if (fd.get('gear')) S.seen.gear = String(fd.get('gear'));
    setProfile({ name: text('name'), names: { kid: text('kid'), partner: text('partner'), dog: text('dog') }, kidAge: text('kidAge'), dog: { ...lookFrom(fd), hidden: !fd.get('showdog') } }); closeSheet(); render(); return;
  }
  if (f.id === 'remind') return calendar(text('time'));
  if (f.id !== 'edit') return;
  const bad = m => { $('.err', f).textContent = m; };
  let t = text('t');
  if (!t) return bad('Give it a name first.');
  const old = f.dataset.id && find(f.dataset.kind, f.dataset.id);
  if (old && t === fill(old.t)) t = old.t;                 // keeps {kid} and friends, so a new name reaches it later
  const kind = fd.get('rep') === 'habit' ? 'habit' : fd.get('rep') === 'once' ? 'todo' : f.dataset.kind;
  const o = { t, x: +fd.get('x') };
  if (kind !== 'treat') o.c = fd.get('c');
  if (kind === 'habit') {
    o.days = fd.getAll('days').map(Number);
    if (!o.days.length) return bad('Pick at least one day.');
    o.p = text('p'); const n = Math.round(+fd.get('n')) || 1; o.n = n > 1 ? clamp(n, 2, 30) : 0;
    o.m = text('m'); if (old && o.m === fill(old.m || '')) o.m = old.m || '';
  }
  if (kind === 'idea') o.w = fd.get('w');
  if (kind === 'goal') { o.n = clamp(Math.round(+fd.get('n')) || 1, 1, 9999); o.at = clamp(Math.round(+fd.get('at')) || 0, 0, o.n); }
  if (kind === 'treat' && !old) o.pin = !S.treats.some(x => x.pin);
  closeSheet();
  if (kind === 'todo' && !old && day !== today() && tab === 'today') return after(logPast(o, day));
  after(upsert(LISTS[kind], old ? { ...old, ...o } : o));
});

function dogTrot(el, done) {
  if (!el) return done();
  const a = el.animate([{ transform: 'none' }, { transform: 'translate(-160px, -14px) scale(.7)', opacity: 1, offset: .8 }, { transform: 'translate(-230px, -22px) scale(.5)', opacity: 0 }], { duration: 1300, easing: 'ease-in', fill: 'forwards' });
  a.onfinish = a.oncancel = done;
}

function moreSheet(kind, id) {
  if (kind !== 'habit') return form(kind, find(kind, id));
  const h = find('habit', id), r = rowsFor(day).find(x => x.kind === 'habit' && x.id === id);
  if (!h) return;
  if (!h.m || h.n && h.x <= 10 || !r || r.done) return form('habit', h);
  const fit = h.c === 'move' && day === today() && /workout|strength|exercise|train/i.test(h.t);
  openSheet(say(h.t), `<p class="muted">Short on time? A small version still counts.</p>
    <div class="btns col">${fit ? `<button class="btn wide" data-act="gofit">${ico('bolt')}<span>Do a guided 20 minute workout</span></button>` : ''}<button class="btn main wide" data-act="mini" data-id="${esc(id)}">${ico('check')}<span>${say(h.m)}, +10</span></button>
    <button class="btn" data-act="edit" data-k="habit" data-id="${esc(id)}">Edit this habit</button></div>`);
}
const daysText = d => d.length === 7 ? 'Every day' : WEEK.filter(x => d.includes(x)).map(x => SHORT[x]).join(', ');
function habitsSheet() {
  const have = new Set(S.habits.map(h => h.t)), more = startersList().filter(s => !have.has(s.raw));
  openSheet('All habits', (S.habits.length ? `<ul class="rows">${S.habits.map(h => `<li class="row idea">${dot(h.c)}<span class="txt"><b>${say(h.t)}</b><small>${daysText(h.days)}${h.p ? `, ${PARTS[h.p].toLowerCase()}` : ''}</small></span><button class="btn tiny" data-act="edit" data-k="habit" data-id="${esc(h.id)}" aria-label="Edit ${say(h.t)}">Edit</button></li>`).join('')}</ul>` : '<p class="empty">No habits yet.</p>')
    + `<div class="btns"><button class="btn main" data-act="newhabit">${ico('plus')}New habit</button></div>
    ${more.length ? `<h3>Worth a try</h3><ul class="rows">${more.map(s => `<li class="row idea">${dot(s.cat)}<span class="txt"><b>${esc(s.title)}</b><small>${daysText(s.days)}, +${s.xp}</small></span><button class="btn tiny" data-act="takehabit" data-id="${s.id}" aria-label="Add habit: ${esc(s.title)}">Add</button></li>`).join('')}</ul>` : ''}`);
}

/* ---------- Setup, people and settings ---------- */
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const lookFrom = fd => ({ gear: String(fd.get('gear') || '').replace('none', ''), coat: +fd.get('coat') || 0, ears: +fd.get('ears') || 0, tail: +fd.get('tail') || 0 });
const looks = cur => `<div class="looks"><div id="doglook" aria-hidden="true">${dogSVG({ ...cur, gear: S.started ? gearNow() : '', size: 1, pose: 'happy' })}</div>${[['coat', 'coats', 'Coat'], ['ears', 'ears', 'Ears'], ['tail', 'tails', 'Tail']].map(([k, list, label]) => group(label, radios(k, DOG_OPTIONS[list].map((n, i) => [i, esc(n.name)]), cur[k]))).join('')}${wear()}</div>`;
const wear = () => {
  const mine = unlocksInfo().owned.filter(u => u.kind === 'dog');
  return S.started && mine.length ? group('Wearing', radios('gear', [['none', 'Just a collar'], ...mine.map(u => [u.id, esc(u.name)])], gearNow() || 'none')) : '';
};
const nameField = (k, label, v) => `<label class="field">${label}<input name="${k}" maxlength="30" autocomplete="off" autocapitalize="words" value="${esc(v || '')}"></label>`;
const peopleFields = v => nameField('name', 'Your first name', v.name) + nameField('kid', 'Your daughter', v.names.kid)
  + group('How old is she?', radios('kidAge', AGES, v.kidAge)) + nameField('partner', 'Your partner', v.names.partner) + nameField('dog', 'Your dog', v.names.dog);

let draft = null, setupStep = 0;
function setupSheet(step = 0) {
  setupStep = step;
  draft ||= { name: '', names: { kid: '', partner: '', dog: '' }, kidAge: '', dog: { coat: 0, ears: 0, tail: 0 }, picks: null };
  const foot = (label, back) => `<div class="btns stick">${back !== undefined ? `<button class="btn" type="button" data-act="setup" data-n="${back}">Back</button>` : ''}<button class="btn main" type="submit">${label}</button></div>`;
  if (step === 0 && installed()) step = setupStep = 1;
  if (step === 0) openSheet('First, put it on your phone', `<form id="setup"><p>It works like an app, even offline. Do this first, because on iPhone the installed app keeps its own progress.</p>
      ${installEvent ? '<div class="btns"><button class="btn" type="button" data-act="install">Install Good Day</button></div>' : ''}
      <div class="how"><h3>iPhone</h3><ol><li>Open this page in Safari.</li><li>Tap Share.</li><li>Tap Add to Home Screen.</li></ol><h3>Android</h3><ol><li>Open this page in Chrome.</li><li>Tap the menu.</li><li>Tap Install app or Add to Home screen.</li></ol></div>
      <p>Then open Good Day from your home screen.</p>${foot('Carry on here')}</form><p class="muted">Moving from another phone? <button class="link" data-act="import">Restore a backup</button></p>`, true);
  if (step === 1) openSheet('Who is in your day?', `<form id="setup"><p>All optional. Names stay on this phone and make the ideas yours.</p>${peopleFields(draft)}${foot('Next', installed() ? undefined : 0)}</form>
      ${installed() ? '<p class="muted">Moving from another phone? <button class="link" data-act="import">Restore a backup</button></p>' : ''}`, true);
  if (step === 2) openSheet(draft.names.dog ? `What does ${esc(draft.names.dog)} look like?` : 'Meet your dog', `<form id="setup"><p>${esc(draft.names.dog || 'The dog')} lives in your valley and brings things back after good days.</p>${looks(draft.dog)}${foot('Next', 1)}</form>`, true);
  if (step === 3) {
    S.names = { ...S.names, ...draft.names }; S.kidAge = draft.kidAge;      // so names show in the list below
    const list = startersList(), groups = [...new Set(list.map(s => s.group))];
    openSheet('Pick your habits', `<form id="setup"><p>A handful you can keep up is best. You can change them any time.</p>
      ${groups.map(g => group(g, `<div class="picks">${list.filter(s => s.group === g).map(s => `<label>${dot(s.cat)}<span>${esc(s.title)}</span><input type="checkbox" name="s" value="${s.id}" ${(draft.picks ? draft.picks.includes(s.id) : s.on) ? 'checked' : ''}></label>`).join('')}</div>`)).join('')}${foot('Start', 2)}</form>`, true);
  }
}
function keepDraft(fd) {
  if (setupStep === 1) { draft.name = String(fd.get('name')).trim(); for (const k of ['kid', 'partner', 'dog']) draft.names[k] = String(fd.get(k)).trim(); draft.kidAge = String(fd.get('kidAge') || ''); }
  if (setupStep === 2) draft.dog = lookFrom(fd);
  if (setupStep === 3) draft.picks = fd.getAll('s');
}
function setupNext(fd) {
  keepDraft(fd);
  if (setupStep < 3) return setupSheet(setupStep + 1);
  const o = finishSetup({ name: draft.name, names: draft.names, kidAge: draft.kidAge, dog: draft.dog, habits: draft.picks });
  S.seen.intro = 1; save();
  draft = null; closeSheet(); part = partNow(); day = today(); tab = 'today'; remember(); render(); scrollTo(0, 0);
  if (o && o.ok === false && o.message) toast(o.message);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
function peopleSheet(first) {
  openSheet(first ? 'Your valley has a dog now' : 'Your people', `<form id="people">${first ? '<p>Everything you have done has grown a valley, and all your XP is still here. Add names if you like. They stay on this phone.</p>' : '<p>Names stay on this phone and in your backups.</p>'}
    ${peopleFields(S)}<h3>The dog in the app</h3>${looks(S.dog)}
    <label class="switch"><span>Show the dog</span><input type="checkbox" name="showdog" ${S.dog.hidden ? '' : 'checked'}></label>
    <div class="btns stick"><button class="btn main" type="submit">${first ? 'Let\u2019s go' : 'Save'}</button></div></form>`);
}
function settingsSheet() {
  const people = [S.name, S.names.kid, S.names.partner, S.names.dog].filter(Boolean).map(esc).join(', ');
  openSheet('Settings', `<button class="slim" data-act="people"><span class="txt"><b>Your people</b><small>${people || 'Add names for your daughter, partner and dog'}</small></span>${ico('right')}</button>
    <label class="switch"><span>Sound</span><input type="checkbox" name="sound" ${S.opts.sound ? 'checked' : ''}></label>
    ${navigator.vibrate ? `<label class="switch"><span>Vibration</span><input type="checkbox" name="haptics" ${S.opts.haptics ? 'checked' : ''}></label>` : ''}
    ${installed() ? '' : `<h3>Put it on your home screen</h3>${installEvent ? '<div class="btns"><button class="btn" data-act="install">Install app</button></div>' : '<p>iPhone: open this page in Safari, tap Share, then Add to Home Screen. Android: open it in Chrome, tap the menu, then Install app or Add to Home screen.</p>'}`}
    <h3>A daily reminder</h3><p>Makes a repeating calendar entry. Delete it from your calendar to stop it.</p>
    <form id="remind" class="line"><input type="time" name="time" value="20:00" required aria-label="Reminder time"><button class="btn" type="submit">Add to calendar</button></form>
    <h3>Backup</h3><p>Your habits, names and moments are saved only on this phone. Save a backup now and then, and before you change phones.</p>
    <div class="btns"><button class="btn" data-act="export">Save a backup</button><button class="btn" data-act="import">Restore a backup</button></div>
    <h3>Start over</h3><p>Deletes every habit, goal, find, moment and all XP.</p>
    <div class="btns"><button class="btn danger" data-act="reset">Delete everything</button></div>`);
}

/* ---------- Files in and out ---------- */
// Share first: downloads from an installed iPhone app are unreliable.
async function hand(name, type, text) {
  const file = new File([text], name, { type });
  if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ files: [file] }); return true; }
    catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a'), url = URL.createObjectURL(file);
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return true;
}
async function exportData() {
  const before = S.lastBackup;
  S.lastBackup = today();
  if (await hand(`good-day-backup-${today()}.json`, 'application/json', JSON.stringify(S, null, 1))) { save(); toast('Backup made. Keep it somewhere safe.'); }
  else S.lastBackup = before;
  render();
}
function importData() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => { let raw = null; try { raw = JSON.parse(await inp.files[0].text()); } catch (e) { /* handled below */ } restore(raw); };
  inp.click();
}
function restore(raw) {
  if (!raw || !replaceState(raw)) return toast('That file is not a Good Day backup.');
  S.started = true; draft = null; day = today(); remember();
  if (sheet.open) closeSheet();
  render(); toast('Backup restored.');
}
function calendar(time) {
  const [h, m] = (time || '20:00').split(':'), stamp = today().replace(/-/g, '');
  hand('good-day-reminder.ics', 'text/calendar', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Good Day//EN', 'BEGIN:VEVENT', `UID:goodday-${uid()}`, `DTSTAMP:${stamp}T000000Z`, `DTSTART:${stamp}T${h}${m}00`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY', 'SUMMARY:Good Day', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Good Day', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'))
    .then(ok => ok && toast('Open the file to add it to your calendar.'));
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  if (el.showPopover) { if (el.matches(':popover-open')) el.hidePopover(); el.showPopover(); } // keeps it above open sheets
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.classList.remove('show'); if (el.hidePopover && el.matches(':popover-open')) el.hidePopover(); }, 3800);
}

/* ---------- Taps ---------- */
function armed(el, text) {
  if (el.dataset.armed) return true;
  el.dataset.armed = '1'; el.textContent = text;
  return false;
}
const ACT = {
  ...SEC.ACT,
  tab: b => { SEC.close(); tab = b.v; day = today(); ideaMax = 30; render(); scrollTo(0, 0); },
  toggle: (b, el) => { const r = rowsFor(day).find(x => x.kind === b.k && x.id === b.id); after(toggleItem(b.k, b.id, day), el, { cat: r && r.cat }); },
  count: (b, el) => { const r = rowsFor(day).find(x => x.id === b.id), o = bumpCount(b.id, day, +b.n); after(o, el, { cat: r && r.cat }); if (o && o.ok !== false && !o.added && +b.n > 0) { FX.tick(1); setPose('happy', 900); } },
  mini: (b, el) => { const r = rowsFor(day).find(x => x.kind === 'habit' && x.id === b.id); if (sheet.open) closeSheet(); after(toggleItem('habit', b.id, day, { mini: true }), el, { cat: r && r.cat }); },
  late: (b, el) => { lateDone.add(b.id); after(toggleItem('habit', b.id, addDays(today(), -1)), el); },
  lateskip: () => { S.seen.lateSkip = today(); save(); render(); },
  restok: () => { S.seen.restOk = today(); save(); render(); },
  day: b => { const d = addDays(day, +b.n); if (d <= today() && d >= addDays(today(), -DAYS_BACK)) { day = d; render(); } },
  chest: openTheChest, finds: findsParty,
  dog: () => { if (pose) return; const T = dogInfo().tricks; if (!T.length) T.push('happy'); setPose(T[Math.floor(Math.random() * T.length)], 1900); render(); },
  recap: () => recapParty(0), recapnext: () => recapParty(recapAt + 1),
  week: () => openSheet('This week\u2019s challenge', `<p class="muted">Pick one. Everything since Monday counts, and it stays for the week.</p>${weekChoices(weekInfo())}`),
  choose: b => { const o = chooseWeek(b.id); if (sheet.open) closeSheet(); if (party.open) party.close(); after(o); },
  step: (b, el) => { const g = find('goal', b.id); after(stepGoal(b.id, +b.n), el, { cat: g && g.c }); },
  weekstep: (b, el) => after(bumpWeek(+b.n), el),
  adventures: () => openSheet('Start an adventure', `<ul class="goals">${adventureInfo().available.map(a => `<li class="goal" style="--c:${area(a.c).color}"><div class="gt">${dot(a.c)}<b>${say(a.name)}</b><span class="muted">${a.total} steps</span></div><p class="step">${say(a.about)}</p><div class="btns"><button class="btn" data-act="advstart" data-id="${a.id}" aria-label="Start ${say(a.name)}">Start</button></div></li>`).join('')}</ul>`),
  advstart: b => { const o = startAdventure(b.id); closeSheet(); after(o); },
  advstep: (b, el) => after(stepAdventure(b.id), el), advundo: b => after(undoAdventure(b.id)),
  gofit: () => { closeSheet(); tab = 'ideas'; SEC.ACT.section({ v: 'fitness' }); },
  add: () => form('todo'), new: b => form(b.k), newhabit: () => form('todo', null, true),
  more: b => moreSheet(b.k, b.id), edit: b => form(b.k, find(b.k, b.id)),
  habits: habitsSheet, settings: settingsSheet, people: () => peopleSheet(), close: closeSheet,
  'party-close': () => party.close(),
  setup: b => { keepDraft(new FormData($('#setup'))); setupSheet(+b.n); },
  reshuffle: () => { ideaSeed = Math.floor(Math.random() * 1e9); render(); },
  icat: b => { ideaCat = b.v; ideaMax = 30; render(); }, itime: b => { ideaTime = b.v; ideaMax = 30; render(); },
  moreideas: () => { ideaMax += 60; render(); }, moregoals: () => { moreGoals = true; render(); },
  ideasfor: b => { SEC.close(); if (sheet.open) closeSheet(); tab = 'ideas'; ideaCat = b.v; ideaTime = 'all'; render(); scrollTo(0, 0); },
  vtab: b => { valleyTab = b.v; render(); }, treats: () => { tab = 'valley'; valleyTab = 'treats'; render(); scrollTo(0, 0); },
  land: (b, el, e) => { const g = e.target.closest('[data-cat]'); if (g) ACT.landmark({ v: g.dataset.cat }); },
  landmark: b => {
    const v = valleyInfo().find(x => x.cat === b.v), L = LANDMARKS[b.v], c = area(b.v);
    openSheet(esc(L.name), `<div class="bigland">${landmarkSVG(b.v, v.stage)}</div><p class="muted">${v.n ? `${plural(v.n, 'thing')} done for ${c.name.toLowerCase()}. ` : ''}${v.next ? `${v.next - v.n} more for ${nextPiece(v)}.` : 'Fully grown.'}</p>
      <ol class="stages">${L.stages.map((t, i) => `<li class="${i < v.stage ? 'on' : ''}" style="--c:${c.color}">${i < v.stage ? ico('check') : ''}<span>${i < v.stage ? esc(t) : i === v.stage ? `Next: ${esc(L.next[i])}` : 'Something new'}</span></li>`).join('')}</ol>
      <div class="btns"><button class="btn main" data-act="ideasfor" data-v="${b.v}">See ${c.name.toLowerCase()} ideas</button></div>`);
  },
  find: b => { const f = findOf(b.id); openSheet(esc(f.name), `<div class="bigfind">${findSVG(f.id, {})}<p>${esc(f.line)}</p><p class="muted">${cap(f.rarity)}</p></div>`); },
  take: b => {
    const i = ideasList().find(x => x.id === b.id);
    after(i.added ? removeItem('todos', i.todoId) : upsert('todos', { t: i.raw, c: i.cat, x: i.xp, also: i.also }));
  },
  takegoal: b => { const i = goalIdeasList().find(g => g.id === b.id); after(upsert('goals', { t: i.raw, c: i.cat, n: i.n, x: i.xp, at: 0 })); },
  takehabit: b => { const s = startersList().find(x => x.id === b.id); after(upsert('habits', { t: s.raw, c: s.cat, x: s.xp, days: s.days, p: s.p, n: s.n, m: s.m, also: s.also })); habitsSheet(); },
  pin: b => { const on = !find('treat', b.id).pin; for (const t of S.treats) if (on && t.id === b.id) t.pin = true; else delete t.pin; save(); render(); },
  buy: (b, el) => {
    if (!armed(el, 'Tap again to get it')) { setTimeout(() => { delete el.dataset.armed; if (el.isConnected && tab === 'valley') render(); }, 3500); return; }
    delete el.dataset.armed;
    const was = spendInfo().left, o = buyTreat(b.id);
    after(o, null, { quiet: 1 });
    if (o && o.ok !== false) { FX.chest(false); FX.countUp($('#spend'), was, spendInfo().left); FX.burst($('.ticket')); }
  },
  enjoy: b => after(enjoyTreat(b.id)), untreat: b => after(undoTreat(b.id)),
  quest: (b, el) => { const q = questsFor(today()).find(x => x.id === b.id); after(toggleItem('quest', b.id, today()), el, { cat: q && q.cat }); },
  swap: b => after(swapQuest(+b.i)),
  delmoment: (b, el) => { if (armed(el, 'Delete?')) after(deleteMoment(b.d)); },
  delete: (b, el) => { if (!armed(el, 'Tap again to delete')) return; const o = removeItem(LISTS[b.kind], b.id); closeSheet(); after(o); },
  export: exportData, import: importData, later: () => { snoozeBackup(); render(); },
  reset: (b, el) => { if (!armed(el, 'Tap again to delete it all')) return; resetState(); draft = null; tab = 'today'; day = today(); remember(); render(); setupSheet(); },
  install: async () => { const e = installEvent; installEvent = null; if (e) e.prompt(); if (!$('#setup')) closeSheet(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  FX.unlock();
  if (b && !b.disabled && ACT[b.dataset.act]) ACT[b.dataset.act](b.dataset, b, e);
});

/* ---------- Start ---------- */
function wake() {
  // Back from the background: the hour or the day may have moved on.
  if (today() !== lastToday) dogAway = false;
  part = partNow(); render();
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; if (setupStep === 0 && $('#setup')) setupSheet(0); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
addEventListener('pageshow', e => { if (e.persisted) wake(); });
addEventListener('storage', e => { if (e.key === KEY) { reloadState(); remember(); render(); } });
window.GoodDay = { render, wake, restore };
remember(); render();
if (!S.started) setupSheet();
else if (!S.seen.intro) peopleSheet(true);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
