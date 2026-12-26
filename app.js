'use strict';

/* ---------- Settings ---------- */
const KEY = 'goodday.v1';       // where progress is saved on the phone
const GOOD_DAY = 3;             // check-offs needed for a day to count towards the streak
const FULL_BONUS = 25;          // XP for finishing the whole list
const DAYS_BACK = 14;           // how far back you can tick things you forgot
const EFFORT = [[10, 'Small'], [20, 'Medium'], [30, 'Big'], [40, 'Huge']];
const GOAL_XP = [[100, 'Small'], [200, 'Medium'], [400, 'Big']];
const TIMES = { q: 'Quick', h: 'About an hour', d: 'Half a day' };
const TIERS = ['', 'Bronze', 'Silver', 'Gold', 'Platinum'];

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
};

/* ---------- Helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const cat = c => CATS[c] || CATS.mind;
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ico = n => svg(ICONS[n]);
const catDot = c => `<span class="dot" style="--c:${cat(c).color}">${svg(cat(c).icon)}</span>`;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

const dstr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return dstr(d); };
const today = () => dstr(new Date());

/* ---------- Saved state ---------- */
const blank = () => ({ v: 1, started: false, name: '', habits: [], todos: [], ideas: [], goals: [], log: [], seen: { level: 1, badges: {} } });

function clean(raw) {
  // Used for both loading and importing, so a damaged backup cannot break the app.
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.log) || !Array.isArray(raw.habits)) return null;
  const list = a => (Array.isArray(a) ? a.filter(x => x && typeof x === 'object') : []);
  const base = x => ({ id: String(x.id || uid()), t: String(x.t || 'Untitled'), c: CATS[x.c] ? x.c : 'mind', x: clamp(Math.round(+x.x) || 10, 0, 1000) });
  const isDay = d => /^\d{4}-\d\d-\d\d$/.test(d);
  return {
    v: 1, started: !!raw.started, name: String(raw.name || '').slice(0, 30),
    habits: list(raw.habits).map(h => ({ ...base(h), days: Array.isArray(h.days) ? h.days.filter(d => ALL.includes(d)) : ALL })),
    todos: list(raw.todos).map(base),
    ideas: list(raw.ideas).map(i => ({ ...base(i), w: TIMES[i.w] ? i.w : 'h' })),
    goals: list(raw.goals).map(g => ({ ...base(g), n: clamp(Math.round(+g.n) || 1, 1, 9999), at: clamp(Math.round(+g.at) || 0, 0, 9999) })),
    log: list(raw.log).filter(l => isDay(l.d)).map(l => ({ k: ['habit', 'todo', 'goal', 'bonus'].includes(l.k) ? l.k : 'habit', ref: String(l.ref), d: l.d, t: String(l.t || ''), c: CATS[l.c] ? l.c : 'mind', x: clamp(+l.x || 0, 0, 1000) })),
    seen: { level: +(raw.seen && raw.seen.level) || 1, badges: Object.assign({}, raw.seen && raw.seen.badges) }
  };
}

function load() {
  let text = null;
  try { text = localStorage.getItem(KEY); return (text && clean(JSON.parse(text))) || blank(); }
  catch (e) {
    try { if (text) localStorage.setItem(KEY + '.damaged', text); } catch (_) { /* nothing more to do */ }
    return blank();
  }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Could not save. Your phone storage may be full.'); }
}

let S = load();
let tab = 'today';
let day = today();
let lastToday = day;
let ideaCat = 'all', ideaTime = 'all', ideaSeed = 1;
let picks = null;
let installEvent = null;

/* ---------- Game rules (all worked out from the log) ---------- */
const needFor = level => 60 + 25 * (level - 1);
function levelInfo() {
  let left = S.log.reduce((a, l) => a + l.x, 0), level = 1;
  const total = left;
  while (left >= needFor(level)) { left -= needFor(level); level++; }
  return { level, into: left, need: needFor(level), total, title: titleFor(level) };
}
const titleFor = lv => TITLES.filter(t => lv >= t[0]).pop()[1];
const acts = () => S.log.filter(l => l.k !== 'bonus');

function dayCounts() {
  const m = {};
  for (const l of acts()) m[l.d] = (m[l.d] || 0) + 1;
  return m;
}
function streaks(counts = dayCounts()) {
  const good = d => (counts[d] || 0) >= GOOD_DAY;
  let d = today(), now = 0;
  if (!good(d)) d = addDays(d, -1);
  while (good(d)) { now++; d = addDays(d, -1); }
  const days = Object.keys(counts).filter(good).sort();
  let best = 0, run = 0, prev = '';
  for (const x of days) { run = prev && addDays(prev, 1) === x ? run + 1 : 1; best = Math.max(best, run); prev = x; }
  return { now, best, goodDays: days.length };
}
const monday = s => addDays(s, -((toDate(s).getDay() + 6) % 7));

function badges() {
  const log = acts(), st = streaks();
  const weeks = {};
  for (const l of log) (weeks[monday(l.d)] ||= new Set()).add(l.c);
  const all = Object.keys(CATS).length;
  const list = [
    { id: 'streak', name: 'On a Roll', icon: ICONS.flame, color: '#d9482f', n: st.best, tiers: [3, 7, 30, 100], what: 'good days in a row' },
    { id: 'good', name: 'Good Days', icon: ICONS.sun, color: '#b87400', n: st.goodDays, tiers: [1, 10, 50, 200], what: `days with ${GOOD_DAY}+ done` },
    { id: 'full', name: 'Full Sun', icon: ICONS.check, color: '#1f8757', n: S.log.filter(l => l.k === 'bonus').length, tiers: [1, 10, 50, 150], what: 'full lists finished' },
    { id: 'total', name: 'Little by Little', icon: ICONS.layers, color: '#3d62dd', n: log.length, tiers: [10, 100, 500, 2000], what: 'things done' },
    { id: 'goals', name: 'Goal Getter', icon: ICONS.flag, color: '#c93f86', n: log.filter(l => l.k === 'goal').length, tiers: [1, 3, 10, 25], what: 'goals reached' },
    { id: 'extra', name: 'Say Yes', icon: ICONS.bolt, color: '#7452cc', n: log.filter(l => l.k === 'todo').length, tiers: [1, 10, 50, 150], what: 'one-off things done' },
    { id: 'round', name: 'All-Rounder', icon: ICONS.wheel, color: '#0c7c8c', n: Object.values(weeks).filter(w => w.size === all).length, tiers: [1, 4, 12, 26], what: `weeks with all ${all} areas` }
  ];
  for (const [id, c] of Object.entries(CATS))
    list.push({ id: 'cat-' + id, name: c.name, icon: c.icon, color: c.color, n: log.filter(l => l.c === id).length, tiers: [5, 25, 100, 300], what: `${c.name.toLowerCase()} things done` });
  for (const b of list) b.tier = b.tiers.filter(t => b.n >= t).length;
  return list;
}

/* ---------- The list for a day ---------- */
function rowsFor(d) {
  const isToday = d === today(), wd = toDate(d).getDay();
  const logs = S.log.filter(l => l.d === d && (l.k === 'habit' || l.k === 'todo'));
  const done = (k, id) => logs.some(l => l.k === k && l.ref === id);
  const rows = [];
  for (const h of S.habits) if (h.days.includes(wd) || done('habit', h.id)) rows.push({ k: 'habit', ...h, done: done('habit', h.id) });
  const closed = new Set(S.log.filter(l => l.k === 'todo').map(l => l.ref));
  for (const t of S.todos) if (done('todo', t.id) || (isToday && !closed.has(t.id))) rows.push({ k: 'todo', ...t, done: done('todo', t.id) });
  // Things done that day whose habit has since been deleted
  for (const l of logs) if (!rows.some(r => r.k === l.k && r.id === l.ref)) rows.push({ k: l.k, id: l.ref, t: l.t, c: l.c, x: l.x, done: true, gone: true });
  return rows;
}

function toggle(k, id) {
  const row = rowsFor(day).find(r => r.k === k && r.id === id);
  if (!row) return;
  if (row.done) S.log = S.log.filter(l => !(l.k === k && l.ref === id && l.d === day));
  else S.log.push({ k, ref: id, d: day, t: row.t, c: row.c, x: row.x });
  const rows = rowsFor(day), nDone = rows.filter(r => r.done).length;
  const had = S.log.some(l => l.k === 'bonus' && l.d === day);
  let full = false;
  if (!row.done && !had && nDone >= GOOD_DAY && nDone === rows.length) {
    S.log.push({ k: 'bonus', ref: 'bonus', d: day, t: 'Finished the whole list', c: 'calm', x: FULL_BONUS });
    full = true;
  } else if (row.done && had) S.log = S.log.filter(l => !(l.k === 'bonus' && l.d === day));
  if (!row.done && navigator.vibrate) navigator.vibrate(full ? [20, 60, 40] : 15);
  render(row.done ? null : `${k}:${id}`);
  const btn = [...document.querySelectorAll('[data-act=toggle]')].find(b => b.dataset.k === k && b.dataset.id === id);
  if (btn) btn.focus({ preventScroll: true });
  celebrate(full ? `Whole list done. +${FULL_BONUS} bonus XP` : '');
}

function celebrate(message = '') {
  // Compares the score with what was last celebrated, so undoing a tick never leaves a badge behind.
  const L = levelInfo(), won = [];
  for (const b of badges()) {
    if (b.tier > (S.seen.badges[b.id] || 0)) won.push(b);
    S.seen.badges[b.id] = b.tier;
  }
  const up = L.level > S.seen.level;
  S.seen.level = L.level;
  save();
  if (up) levelParty(L, won, message);
  else {
    const parts = message ? [message] : [];
    if (won.length) parts.push(`New badge: ${won.map(b => `${b.name} (${TIERS[b.tier]})`).join(', ')}`);
    if (parts.length) toast(parts.join('. '));
  }
}

/* ---------- Views ---------- */
function sky(p, inner, small) {
  let stars = '';
  for (let i = 0; i < 22; i++) stars += `<i style="left:${(i * 61.8 + 4) % 100}%;top:${(i * i * 7.3 + 5) % 62}%"></i>`;
  return `<header class="sky ${small ? 'small' : ''}" style="--p:${p.toFixed(3)}">
    <div class="layer dawn"></div><div class="layer noon"></div><div class="stars">${stars}</div>
    <div class="sun"></div>
    <svg class="hills" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true">
      <path class="h1" d="M0 52C60 18 110 20 165 44S290 66 400 20V90H0z"/>
      <path class="h2" d="M0 66C80 40 150 78 230 60S350 44 400 56V90H0z"/>
    </svg>
    <div class="sky-in">${inner}</div></header>`;
}
const progress = d => { const r = rowsFor(d); return r.length ? r.filter(x => x.done).length / r.length : 0; };

function dayName(d) {
  if (d === today()) return 'Today';
  if (d === addDays(today(), -1)) return 'Yesterday';
  return toDate(d).toLocaleDateString(undefined, { weekday: 'long' });
}
function greeting() {
  const h = new Date().getHours();
  const g = h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  return g + (S.name ? `, ${esc(S.name)}` : '');
}

function viewToday(just) {
  const rows = rowsFor(day), done = rows.filter(r => r.done).length, isToday = day === today();
  const L = levelInfo(), counts = dayCounts(), st = streaks(counts), n = counts[day] || 0;
  const date = toDate(day).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
  const streakText = n >= GOOD_DAY ? 'Counts as a good day' : `${GOOD_DAY - n} more to make it a good day`;
  const row = r => `<li class="row ${r.done ? 'done' : ''} ${just === `${r.k}:${r.id}` ? 'just' : ''}" style="--c:${cat(r.c).color}">
      <button class="tick" data-act="toggle" data-k="${r.k}" data-id="${esc(r.id)}" aria-pressed="${r.done}">
        <span class="box">${ico('check')}</span>
        <span class="txt"><b>${esc(r.t)}</b><small>${cat(r.c).name}${r.k === 'todo' ? ', one-off' : ''}</small></span>
        <span class="xp">+${r.x}</span>
      </button>
      ${r.gone ? '' : `<button class="icon" data-act="edit-${r.k}" data-id="${esc(r.id)}" aria-label="Edit ${esc(r.t)}">${ico('more')}</button>`}
    </li>`;
  return sky(rows.length ? done / rows.length : 0, `
      <div class="top"><p>${greeting()}</p><button class="icon" data-act="settings" aria-label="Settings">${ico('gear')}</button></div>
      <h1>Level ${L.level}</h1><p class="title">${L.title}</p>
      <div class="lvl"><div class="bar" role="progressbar" aria-label="Progress to level ${L.level + 1}" aria-valuemin="0" aria-valuemax="${L.need}" aria-valuenow="${L.into}"><i style="width:${(L.into / L.need * 100).toFixed(1)}%"></i></div>
      <p><span>${L.into} / ${L.need} XP</span><span class="streak">${ico('flame')}${st.now} day streak</span></p></div>`) + `
    <section>
      <div class="daynav">
        <button class="icon" data-act="day" data-n="-1" aria-label="Previous day" ${day <= addDays(today(), -DAYS_BACK) ? 'disabled' : ''}>${ico('left')}</button>
        <div><h2>${dayName(day)}</h2><p>${date}</p></div>
        <button class="icon" data-act="day" data-n="1" aria-label="Next day" ${isToday ? 'disabled' : ''}>${ico('right')}</button>
      </div>
      ${rows.length ? `<p class="sum"><b>${done} of ${rows.length} done</b><span>${streakText}</span></p>
      <ul class="rows">${rows.map(row).join("")}</ul>`
      : `<p class="empty">${isToday ? 'Nothing on the list yet. Add something small to get started.' : 'Nothing on the list for this day.'}</p>`}
      <div class="btns"><button class="btn main" data-act="add">${ico('plus')}${isToday ? 'Add something' : 'Log something I did'}</button>
      <button class="btn" data-act="habits">All habits</button></div>
    </section>
    ${isToday ? `<section><div class="head"><h2>Fancy an extra?</h2><button class="btn tiny" data-act="repick">${ico('shuffle')}Swap</button></div>
      <ul class="rows">${suggestions().map(ideaRow).join('')}</ul></section>` : ''}`;
}

const allIdeas = () => [
  ...S.ideas.map(i => ({ t: i.t, c: i.c, x: i.x, w: i.w, own: i.id })),
  ...IDEAS.map(([t, c, x, w]) => ({ t, c, x, w }))
];
function openTodo(t) {
  const td = today();
  return S.todos.find(o => o.t === t && !S.log.some(l => l.k === 'todo' && l.ref === o.id && l.d !== td));
}
function suggestions() {
  // One idea from each of the three areas you have left alone the longest.
  if (picks && picks.d === today()) return picks.list;
  const last = {};
  for (const l of acts()) if (!last[l.c] || l.d > last[l.c]) last[l.c] = l.d;
  const order = Object.keys(CATS).map(c => [last[c] || '', Math.random(), c]).sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]);
  const old = picks ? picks.list.map(i => i.t) : [];
  const pool = allIdeas().filter(i => !openTodo(i.t) && !old.includes(i.t));
  const list = [];
  for (const [, , c] of order) {
    const m = pool.filter(i => i.c === c);
    if (m.length && list.length < 3) list.push(m[Math.floor(Math.random() * m.length)]);
  }
  picks = { d: today(), list };
  return list;
}
function ideaRow(i) {
  const o = openTodo(i.t), done = o && S.log.some(l => l.k === 'todo' && l.ref === o.id);
  return `<li class="row idea" style="--c:${cat(i.c).color}">${catDot(i.c)}
    <span class="txt"><b>${esc(i.t)}</b><small>${TIMES[i.w]}, +${i.x} XP</small></span>
    ${i.own ? `<button class="icon" data-act="edit-idea" data-id="${esc(i.own)}" aria-label="Edit ${esc(i.t)}">${ico('more')}</button>` : ''}
    ${done ? '<span class="tag">Done</span>' : `<button class="btn tiny ${o ? 'on' : ''}" data-act="take" data-t="${esc(i.t)}" aria-label="${o ? 'Remove from' : 'Add to'} today: ${esc(i.t)}">${o ? 'Added' : 'Add'}</button>`}</li>`;
}

function viewIdeas() {
  const rnd = s => { let h = ideaSeed; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const list = allIdeas().filter(i => (ideaCat === 'all' || i.c === ideaCat) && (ideaTime === 'all' || i.w === ideaTime))
    .sort((a, b) => !!b.own - !!a.own || rnd(a.t) - rnd(b.t));
  const chip = (act, v, cur, label) => `<button class="chip" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${label}</button>`;
  return sky(progress(today()), '<h1>Ideas</h1><p class="title">Good ways to spend some time</p>', true) + `<section>
    <div class="chips">${chip('icat', 'all', ideaCat, 'Everything')}${Object.entries(CATS).map(([k, c]) => chip('icat', k, ideaCat, c.name)).join('')}</div>
    <div class="chips">${chip('itime', 'all', ideaTime, 'Any length')}${Object.entries(TIMES).map(([k, n]) => chip('itime', k, ideaTime, n)).join('')}</div>
    <div class="btns"><button class="btn" data-act="reshuffle">${ico('shuffle')}Shuffle</button><button class="btn" data-act="add-idea">${ico('plus')}Save my own idea</button></div>
    ${list.length ? `<ul class="rows">${list.map(ideaRow).join('')}</ul>` : '<p class="empty">No ideas match those filters. Try a different length.</p>'}</section>`;
}

function viewGoals() {
  const isDone = g => S.log.some(l => l.k === 'goal' && l.ref === g.id);
  const card = g => {
    const d = isDone(g);
    return `<li class="goal ${d ? 'done' : ''}" style="--c:${cat(g.c).color}"><div class="gt">${catDot(g.c)}<b>${esc(g.t)}</b>
      <button class="icon" data-act="edit-goal" data-id="${esc(g.id)}" aria-label="Edit ${esc(g.t)}">${ico('more')}</button></div>
      <div class="bar"><i style="width:${clamp(g.at / g.n * 100, 0, 100)}%"></i></div>
      <div class="gb"><span>${d ? `Reached. +${g.x} XP` : `${g.at} of ${g.n}, worth ${g.x} XP`}</span>
      <button class="icon ring" data-act="step" data-n="-1" data-id="${esc(g.id)}" aria-label="Take one off" ${g.at <= 0 ? 'disabled' : ''}>${ico('minus')}</button>
      <button class="icon ring" data-act="step" data-n="1" data-id="${esc(g.id)}" aria-label="Add one" ${g.at >= g.n ? 'disabled' : ''}>${ico(g.at + 1 >= g.n ? 'check' : 'plus')}</button></div></li>`;
  };
  const open = S.goals.filter(g => !isDone(g)), done = S.goals.filter(isDone);
  const sug = GOAL_IDEAS.filter(([t]) => !S.goals.some(g => g.t === t));
  return sky(progress(today()), '<h1>Goals</h1><p class="title">The bigger things you are working towards</p>', true) + `<section>
    ${open.length ? `<ul class="goals">${open.map(card).join('')}</ul>` : `<p class="empty">${done.length ? 'No open goals. What is next?' : 'No goals yet. Write your own or start from one below.'}</p>`}
    <div class="btns"><button class="btn main" data-act="add-goal">${ico('plus')}New goal</button></div></section>
    ${done.length ? `<section><h2>Reached</h2><ul class="goals">${done.map(card).join('')}</ul></section>` : ''}
    ${sug.length ? `<section><h2>Worth aiming for</h2><ul class="rows">${sug.map(([t, c, , x]) => `<li class="row idea">${catDot(c)}<span class="txt"><b>${esc(t)}</b><small>+${x} XP when you get there</small></span><button class="btn tiny" data-act="take-goal" data-t="${esc(t)}" aria-label="Add goal: ${esc(t)}">Add</button></li>`).join('')}</ul></section>` : ''}`;
}

function viewProgress() {
  const L = levelInfo(), counts = dayCounts(), st = streaks(counts), B = badges(), td = today();
  const start = addDays(monday(td), -7 * 13);
  let cells = '';
  for (let i = 0; i < 98; i++) {
    const d = addDays(start, i), n = counts[d] || 0;
    cells += d > td ? '<i class="off"></i>' : `<i class="l${n >= 6 ? 3 : n >= GOOD_DAY ? 2 : n ? 1 : 0}" title="${d}: ${n} done"></i>`;
  }
  const since = addDays(td, -29), recent = {};
  for (const l of acts()) if (l.d >= since) recent[l.c] = (recent[l.c] || 0) + 1;
  const max = Math.max(1, ...Object.values(recent));
  const low = Object.keys(CATS).filter(c => !recent[c]);
  const stat = (n, t) => `<div><b>${n}</b><span>${t}</span></div>`;
  const earned = B.reduce((a, b) => a + b.tier, 0);
  return sky(progress(td), `<h1>Progress</h1><p class="title">Level ${L.level}, ${L.title}</p>`, true) + `<section>
    <div class="stats">${stat(st.now, 'day streak')}${stat(st.best, 'best streak')}${stat(st.goodDays, 'good days')}${stat(L.total.toLocaleString(), 'total XP')}</div></section>
    <section><div class="head"><h2>Badges</h2><span class="muted">${earned} of ${B.length * 4}</span></div>
    <ul class="badges">${B.map(b => {
      const next = b.tiers[b.tier];
      return `<li class="badge t${b.tier}" style="--c:${b.color}"><div class="medal">${svg(b.icon)}</div><b>${b.name}</b>
        <span>${b.tier ? TIERS[b.tier] : 'Not yet'}</span><div class="bar"><i style="width:${next ? clamp(b.n / next * 100, 0, 100) : 100}%"></i></div>
        <small>${next ? `${b.n} / ${next}` : b.n} ${b.what}</small></li>`;
    }).join('')}</ul></section>
    <section><h2>Last 14 weeks</h2><div class="heat" role="img" aria-label="${plural(st.goodDays, 'good day')} so far">${cells}</div>
    <p class="key"><i class="l0"></i>None<i class="l1"></i>1 to ${GOOD_DAY - 1}<i class="l2"></i>${GOOD_DAY} to 5<i class="l3"></i>6 or more</p></section>
    <section><h2>Balance, last 30 days</h2><ul class="bal">${Object.entries(CATS).map(([k, c]) => `<li style="--c:${c.color}">${catDot(k)}<span>${c.name}</span><div class="bar"><i style="width:${(recent[k] || 0) / max * 100}%"></i></div><b>${recent[k] || 0}</b></li>`).join('')}</ul>
    ${low.length && low.length < 8 ? `<div class="btns"><button class="btn" data-act="neglected" data-v="${low[0]}">Find a ${CATS[low[0]].name} idea</button></div>` : ''}</section>`;
}

function render(just) {
  const now = today();
  if (now !== lastToday) { if (day === lastToday) day = now; lastToday = now; }
  $('#view').innerHTML = { today: viewToday, ideas: viewIdeas, goals: viewGoals, progress: viewProgress }[tab](just);
  $('#tabs').innerHTML = [['today', 'sun', 'Today'], ['ideas', 'bulb', 'Ideas'], ['goals', 'flag', 'Goals'], ['progress', 'chart', 'Progress']]
    .map(([k, i, n]) => `<button data-act="tab" data-v="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ico(i)}<span>${n}</span></button>`).join('');
}
const update = () => { save(); render(); };

/* ---------- Sheets ---------- */
const sheet = $('#sheet'), party = $('#party');
function openSheet(title, body, noClose) {
  sheet.innerHTML = `<div class="sh"><h2 tabindex="-1" autofocus>${title}</h2>${noClose ? '' : '<button class="btn tiny" data-act="close">Close</button>'}</div>${body}`;
  sheet.dataset.lock = noClose ? '1' : '';
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
const closeSheet = () => sheet.close();
sheet.addEventListener('cancel', e => { if (sheet.dataset.lock) e.preventDefault(); });
for (const d of [sheet, party]) d.addEventListener('click', e => { if (e.target === d && !d.dataset.lock) d.close(); });

const radios = (name, opts, cur) => `<div class="chips wrap">${opts.map(([v, l]) => `<label class="chip"><input type="radio" name="${name}" value="${v}" ${String(v) === String(cur) ? 'checked' : ''}>${l}</label>`).join('')}</div>`;
const catField = c => `<fieldset><legend>Area of life</legend>${radios('c', Object.entries(CATS).map(([k, v]) => [k, v.name]), c)}</fieldset>`;
const xpOpts = (list, cur) => (list.some(o => o[0] === cur) ? list : [...list, [cur, 'Current']]).map(([v, l]) => [v, `${l}, ${v} XP`]);

function form(kind, item) {
  // kind: habit, todo, idea or goal. Without an item it adds a new one.
  const isNew = !item, i = item || { t: '', c: 'family', x: kind === 'goal' ? 200 : 20, days: ALL, n: 1, at: 0, w: 'h' };
  const list = kind === 'goal' ? GOAL_XP : EFFORT, plan = kind === 'habit' || kind === 'todo';
  const names = { habit: 'habit', todo: 'one-off', idea: 'idea', goal: 'goal' };
  const order = [1, 2, 3, 4, 5, 6, 0], short = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const days = `<fieldset id="days" ${isNew ? 'hidden' : ''}><legend>Which days</legend><div class="chips wrap">${order.map(d => `<label class="chip"><input type="checkbox" name="days" value="${d}" ${i.days && i.days.includes(d) ? 'checked' : ''}>${short[d]}</label>`).join('')}</div></fieldset>`;
  openSheet(isNew ? (plan ? 'Add something' : `New ${names[kind]}`) : `Edit ${names[kind]}`, `
    <form data-kind="${kind}" data-id="${isNew ? '' : esc(i.id)}">
      <label class="field">What is it?<input name="t" required maxlength="90" autocomplete="off" value="${esc(i.t)}" placeholder="${kind === 'goal' ? 'e.g. Read 12 books' : 'e.g. Walk to the park together'}"></label>
      ${plan && isNew ? `<fieldset><legend>How often</legend>${radios('rep', [['once', 'Just once'], ['habit', 'Regular habit']], 'once')}</fieldset>` : ''}
      ${plan && (isNew || kind === 'habit') ? days : ''}
      ${catField(i.c)}
      ${kind === 'goal' ? `<div class="two"><label class="field">How many to reach it<input name="n" type="number" inputmode="numeric" min="1" max="9999" required value="${i.n}"></label>
        <label class="field">Done so far<input name="at" type="number" inputmode="numeric" min="0" max="9999" required value="${i.at}"></label></div>` : ''}
      ${kind === 'idea' ? `<fieldset><legend>How long</legend>${radios('w', Object.entries(TIMES), i.w)}</fieldset>` : ''}
      <fieldset><legend>How much effort</legend>${radios('x', xpOpts(list, i.x), i.x)}</fieldset>
      <p class="err" role="alert"></p>
      <div class="btns"><button class="btn main" type="submit">${isNew ? 'Add' : 'Save'}</button>
      ${isNew ? '' : `<button class="btn danger" type="button" data-act="delete" data-kind="${kind}" data-id="${esc(i.id)}">Delete</button>`}</div>
    </form>`);
}
sheet.addEventListener('change', e => { if (e.target.name === 'rep') $('#days').hidden = e.target.value === 'once'; });

const LISTS = { habit: 'habits', todo: 'todos', idea: 'ideas', goal: 'goals' };
sheet.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, fd = new FormData(f);
  if (f.id === 'setup') return finishSetup(fd);
  if (f.id === 'prefs') { S.name = String(fd.get('name')).trim().slice(0, 30); closeSheet(); return update(); }
  const t = String(fd.get('t')).trim();
  if (!t) { $('.err', f).textContent = 'Give it a name first.'; return; }
  const kind = fd.get('rep') === 'habit' ? 'habit' : f.dataset.kind === 'habit' && !f.dataset.id ? 'todo' : f.dataset.kind;
  const o = { t, c: fd.get('c'), x: +fd.get('x') };
  if (kind === 'habit') {
    o.days = fd.getAll('days').map(Number);
    if (!o.days.length) { $('.err', f).textContent = 'Pick at least one day.'; return; }
  }
  if (kind === 'idea') o.w = fd.get('w');
  if (kind === 'goal') { o.n = clamp(Math.round(+fd.get('n')) || 1, 1, 9999); o.at = clamp(Math.round(+fd.get('at')) || 0, 0, o.n); }
  let item = S[LISTS[kind]].find(x => x.id === f.dataset.id);
  if (item) Object.assign(item, o); else { item = { id: uid(), ...o }; S[LISTS[kind]].push(item); }
  if (item && f.dataset.id && kind === 'todo') S.log.forEach(l => { if (l.k === 'todo' && l.ref === item.id) Object.assign(l, { t: o.t, c: o.c, x: o.x }); });
  closeSheet();
  if (kind === 'goal') { syncGoal(item); return; }
  if (kind === 'todo' && !f.dataset.id && day !== today()) return logPast(item);
  update();
});
function logPast(item) {
  if (S.log.some(l => l.ref === item.id)) return;
  S.log.push({ k: 'todo', ref: item.id, d: day, t: item.t, c: item.c, x: item.x });
  render(); celebrate();
}

function syncGoal(g) {
  const had = S.log.find(l => l.k === 'goal' && l.ref === g.id), reached = g.at >= g.n;
  if (reached && !had) S.log.push({ k: 'goal', ref: g.id, d: today(), t: g.t, c: g.c, x: g.x });
  else if (!reached && had) S.log = S.log.filter(l => l !== had);
  else if (had) Object.assign(had, { t: g.t, c: g.c, x: g.x });
  render();
  celebrate(reached && !had ? `Goal reached. +${g.x} XP` : '');
}

function habitsSheet() {
  const names = d => d.length === 7 ? 'Every day' : [1, 2, 3, 4, 5, 6, 0].filter(x => d.includes(x)).map(x => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][x]).join(', ');
  openSheet('All habits', (S.habits.length ? `<ul class="rows">${S.habits.map(h => `<li class="row idea">${catDot(h.c)}<span class="txt"><b>${esc(h.t)}</b><small>${names(h.days)}</small></span><button class="btn tiny" data-act="edit-habit" data-id="${esc(h.id)}" aria-label="Edit ${esc(h.t)}">Edit</button></li>`).join('')}</ul>` : '<p class="empty">No habits yet.</p>')
    + `<div class="btns"><button class="btn main" data-act="add-habit">${ico('plus')}New habit</button></div>`);
}

function setupSheet() {
  openSheet('Pick your habits', `<form id="setup"><p>Each one you tick off earns XP. Start with a handful you can really keep up. You can change them any time.</p>
    <label class="field">Your first name (optional)<input name="name" maxlength="30" autocomplete="given-name"></label>
    <fieldset><legend>Regular habits</legend><div class="picks">${STARTERS.map(([t, c, , , on], i) => `<label>${catDot(c)}<span>${esc(t)}</span><input type="checkbox" name="s" value="${i}" ${on ? 'checked' : ''}></label>`).join('')}</div></fieldset>
    <div class="btns stick"><button class="btn main" type="submit">Start</button></div></form>
    <p class="muted">Moving from another phone? <button class="link" data-act="import">Restore a backup</button></p>`, true);
}
function finishSetup(fd) {
  S.name = String(fd.get('name')).trim();
  S.habits = fd.getAll('s').map(i => { const [t, c, x, days] = STARTERS[i]; return { id: uid(), t, c, x, days: [...days] }; });
  S.started = true;
  sheet.dataset.lock = '';
  closeSheet(); update();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

function settingsSheet() {
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  openSheet('Settings', `<form id="prefs"><label class="field">Your first name<input name="name" maxlength="30" value="${esc(S.name)}" autocomplete="given-name"></label>
    <div class="btns"><button class="btn main" type="submit">Save</button></div></form>
    ${installed ? '' : `<h3>Put it on your home screen</h3>${installEvent ? `<div class="btns"><button class="btn" data-act="install">Install app</button></div>` : '<p>iPhone: open this page in Safari, tap Share, then Add to Home Screen. Android: open it in Chrome, tap the menu, then Add to Home screen or Install app.</p>'}`}
    <h3>Backup</h3><p>Your progress is saved only on this phone. Save a backup now and then, and before you change phones.</p>
    <div class="btns"><button class="btn" data-act="export">Save a backup</button><button class="btn" data-act="import">Restore a backup</button></div>
    <h3>Start over</h3><p>Deletes every habit, goal, badge and all XP.</p>
    <div class="btns"><button class="btn danger" data-act="reset">Delete everything</button></div>`);
}

function exportData() {
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }));
  a.href = url; a.download = `good-day-backup-${today()}.json`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function importData() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    let next = null;
    try { next = clean(JSON.parse(await inp.files[0].text())); } catch (e) { /* handled below */ }
    if (!next) return toast('That file is not a Good Day backup.');
    S = next; S.started = true; picks = null; day = today();
    sheet.dataset.lock = ''; if (sheet.open) closeSheet();
    update(); toast('Backup restored.');
  };
  inp.click();
}

function levelParty(L, won, message) {
  let bits = '';
  for (let i = 0; i < 28; i++) bits += `<i style="--a:${i * 360 / 28}deg;--r:${110 + (i * 53) % 90}px;--c:${Object.values(CATS)[i % 8].color};--w:${(i % 5) * 40}ms"></i>`;
  const newTitle = titleFor(L.level) !== titleFor(L.level - 1);
  party.innerHTML = `<div class="burst" aria-hidden="true">${bits}</div><div class="bigsun">${L.level}</div><h2>Level ${L.level}</h2>
    <p>${newTitle ? `New title: <b>${L.title}</b>` : `${L.title}. ${L.need - L.into} XP to level ${L.level + 1}.`}</p>
    ${message ? `<p>${esc(message)}</p>` : ''}${won.length ? `<p>New badge: ${won.map(b => `<b>${b.name}</b> (${TIERS[b.tier]})`).join(', ')}</p>` : ''}
    <div class="btns"><button class="btn main" data-act="party-close">Keep going</button></div>`;
  if (!party.open) party.showModal();
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  if (el.showPopover) { if (el.matches(':popover-open')) el.hidePopover(); el.showPopover(); } // keeps it above open sheets
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.classList.remove('show'); if (el.hidePopover) el.hidePopover(); }, 4500);
}

/* ---------- Taps ---------- */
const find = (list, id) => S[list].find(x => x.id === id);
const ACT = {
  tab: b => { tab = b.v; day = today(); render(); scrollTo(0, 0); },
  toggle: b => toggle(b.k, b.id),
  day: b => { const d = addDays(day, +b.n); if (d <= today() && d >= addDays(today(), -DAYS_BACK)) { day = d; render(); } },
  add: () => form('todo'),
  'add-habit': () => { form('habit'); const r = $('input[name=rep][value=habit]', sheet); r.checked = true; $('#days').hidden = false; },
  'add-idea': () => form('idea'),
  'add-goal': () => form('goal'),
  'edit-habit': b => form('habit', find('habits', b.id)),
  'edit-todo': b => form('todo', find('todos', b.id)),
  'edit-idea': b => form('idea', find('ideas', b.id)),
  'edit-goal': b => form('goal', find('goals', b.id)),
  habits: habitsSheet, settings: settingsSheet, close: closeSheet,
  'party-close': () => party.close(),
  repick: () => { if (picks) picks.d = ''; render(); },
  reshuffle: () => { ideaSeed = Math.floor(Math.random() * 1e9); render(); },
  icat: b => { ideaCat = b.v; keepScroll(); },
  itime: b => { ideaTime = b.v; keepScroll(); },
  neglected: b => { tab = 'ideas'; ideaCat = b.v; ideaTime = 'all'; render(); scrollTo(0, 0); },
  take: b => {
    const o = openTodo(b.t), i = allIdeas().find(x => x.t === b.t);
    if (o) S.todos = S.todos.filter(x => x !== o); else S.todos.push({ id: uid(), t: i.t, c: i.c, x: i.x });
    update();
  },
  'take-goal': b => { const [t, c, n, x] = GOAL_IDEAS.find(g => g[0] === b.t); S.goals.push({ id: uid(), t, c, n, x, at: 0 }); update(); },
  step: b => { const g = find('goals', b.id); g.at = clamp(g.at + +b.n, 0, g.n); syncGoal(g); },
  delete: (b, el) => {
    if (!armed(el, 'Tap again to delete')) return;
    const k = b.kind;
    S[LISTS[k]] = S[LISTS[k]].filter(x => x.id !== b.id);
    // Habit history keeps its XP. Deleting a one-off or a goal takes its XP with it.
    if (k === 'todo' || k === 'goal') S.log = S.log.filter(l => !(l.k === k && l.ref === b.id));
    if (k === 'idea') picks = null;
    closeSheet(); render(); celebrate();
  },
  export: exportData, import: importData,
  reset: (b, el) => { if (!armed(el, 'Tap again to delete it all')) return; S = blank(); picks = null; save(); render(); setupSheet(); },
  install: async () => { const e = installEvent; installEvent = null; closeSheet(); if (e) e.prompt(); }
};
function armed(el, text) {
  if (el.dataset.armed) return true;
  el.dataset.armed = '1'; el.textContent = text;
  return false;
}
function keepScroll() {
  const xs = [...document.querySelectorAll('#view .chips')].map(c => c.scrollLeft);
  render();
  document.querySelectorAll('#view .chips').forEach((c, i) => { c.scrollLeft = xs[i]; });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled && ACT[b.dataset.act]) ACT[b.dataset.act](b.dataset, b);
});

/* ---------- Start ---------- */
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });
document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== lastToday) { picks = null; render(); } });
addEventListener('storage', e => { if (e.key === KEY) { S = load(); render(); } });
render();
if (!S.started) setupSheet();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
