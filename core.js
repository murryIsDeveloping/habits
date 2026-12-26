'use strict';
/* Good Day: the rules. No page, no sound. Needs data.js. Uses FINDS, FIND_SETS, LANDMARKS and UNLOCKS
   from art.js when they exist, and only when a function is called.

   Names that start with _ are private to this file. The other files should not use or redeclare them.

   NOTES FOR THE UI (the contract in SPEC.md holds; these are details and additions)
   - RULES holds the numbers: goodDay, daysBack, fullBonus, treatSizes and so on.
   - Every `title` and `text` returned here is already filled with names and is NOT HTML-escaped.
     `raw` is the stored text with {kid} and friends. fill() on filled text changes nothing.
     upsert() turns filled text back into raw text where it can.
   - toggleItem kinds: 'habit', 'todo', 'quest' (id from questsFor). Options: {mini:true} for the two-minute version,
     {full:true} turns a finished two-minute version into the full one.
     Unticking a counted habit takes one tap off. Ticking it fills the count.
   - upsert(list, item): list is 'habits', 'todos', 'ideas', 'goals' or 'treats'. Item keys are t, c, x, also,
     and days, p, n, m (habit), w (idea), n, at (goal), pin (treat). title/raw, cat, xp, time work too.
     No id means new. The outcome also carries `item`.
   - Outcomes also carry: base (XP of the thing itself; xp is the whole change), saved (false when storage failed),
     unlocks (all unlocks passed), sets (all sets finished), item, amount.
   - Celebration fields fire once per real event. After undo and redo they stay quiet.
   - After an undone and redone tick, an opened chest comes back open with the same amount.
   - daysAway(): whole days missed since the last tick (0 if something is ticked today). 2 or more earns the welcome.
   - recapInfo(true) gives last week even if it was seen. markRecap() marks it seen.
   - Extra reads: chestsWaiting(), yesterdayLeft(), dogInfo(), badges(), backupDue(). Extra actions: setProfile(),
     markBackup(), snoozeBackup(), markRecap(), reloadState() (use it on the storage event).
   - S.seen keeps any other simple value the UI puts there (numbers, true/false, short text). Call save() after. */

const KEY = 'goodday.v1'; // where progress is saved on the phone
const RULES = {
  goodDay: 3, daysBack: 14, turnover: 4, morningEnds: 12,
  fullBonus: 25, questBonus: 20, momentBonus: 10, backBonus: 30, miniXp: 10,
  chest: [[50, 20], [30, 30], [15, 50], [5, 120]],     // [chance in 100, XP]
  dogXp: [20, 30, 40], findChance: 0.45, firstFinds: 3, // the first few good days always bring a find
  weight: { common: 6, uncommon: 3, rare: 1 },
  goalsFull: 2, todosFull: 8, stepsFull: 200, lowXp: 5, // daily limits on full XP. Past them things still count.
  stages: [1, 8, 25, 60, 120], roundAreas: 8,
  restStart: 1, restEvery: 7, restMax: 2,
  quests: 3, questGap: 14, adventures: 2, awayDays: 2,
  tricks: [['sit', 1], ['paw', 3], ['fetch', 7], ['roll', 14], ['spin', 21], ['howl', 30], ['basket', 45], ['frisbee', 60], ['highfive', 90], ['backflip', 120]],
  treatSizes: [[250, 'Small'], [1000, 'Medium'], [3000, 'Big'], [10000, 'Huge']]
};

/* ---------- Small helpers ---------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const dstr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); }; // noon, so clock changes never shift the date
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return dstr(d); };
const today = () => { const d = new Date(); if (d.getHours() < RULES.turnover) d.setDate(d.getDate() - 1); return dstr(d); };
const _mondays = new Map(); // asked for every log entry, so remembered
const monday = s => { let m = _mondays.get(s); if (!m) _mondays.set(s, m = addDays(s, -((toDate(s).getDay() + 6) % 7))); return m; };
const _diff = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const _own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const _day = d => typeof d === 'string' && /^20\d\d-\d\d-\d\d$/.test(d) && dstr(toDate(d)) === d;
const _str = (s, max) => (typeof s === 'string' || typeof s === 'number' ? String(s) : '').slice(0, max);
const _int = (v, a, b, or) => { const n = Math.round(+v); return Number.isFinite(n) ? clamp(n, a, b) : or; };
const _obj = o => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
const _list = a => (Array.isArray(a) ? a.filter(x => x && typeof x === 'object') : []);
const _name = s => _str(s, 200).replace(/[{}\u0000-\u001f]/g, '').trim().slice(0, 30);
const _art = (get, or) => { try { return get() || or; } catch (e) { return or; } }; // art.js may be missing
const _finds = () => _art(() => FINDS, []);
const _unlocks = () => _art(() => UNLOCKS, []);

// Chance comes from a saved seed, so the same day always gives the same result.
function _hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; }
function _rnd(tag) {
  let a = _hash(S.seed + '|' + tag);
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const _pick = (list, r) => list[Math.floor(r() * list.length)];
function _weighted(list, weight, r) {
  let n = r() * list.reduce((a, i) => a + weight(i), 0);
  for (const i of list) { n -= weight(i); if (n < 0) return i; }
  return list[list.length - 1];
}
const _shuffle = (list, r) => list.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

/* ---------- Names and age ---------- */
function fill(text) {
  const s = String(text ?? '').replace(/\{(kid|partner|dog)\}/g, (_, k) => S.names[k] || FALLBACK[k]);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const _fits = o => !o || !o.kid || o.kid.split(' ').some(k => k === 'any' || k === S.kidAge);
const _aboutDog = i => i.c === 'dog' || i.t.includes('{dog}'); // never offered unasked when the dog is hidden
const _tid = (p, t) => p + _hash(t).toString(36);

/* ---------- Saved state ---------- */
function _also(a, c) { return Array.isArray(a) ? [...new Set(a)].filter(k => typeof k === 'string' && _own(CATS, k) && k !== c) : []; }
function _base(x) {
  const c = _own(CATS, x.c) ? x.c : 'mind', o = { id: x.id, t: _str(x.t, 200).trim() || 'Untitled', c, x: _int(x.x, 0, 1000, 10) || 10 };
  const also = _also(x.also, c);
  if (also.length) o.also = also;
  return o;
}
const _CLEAN = {
  habits: h => {
    const o = { ..._base(h), days: Array.isArray(h.days) ? ALL.filter(d => h.days.includes(d)) : [...ALL], p: ['am', 'day', 'pm'].includes(h.p) ? h.p : '', on: _day(h.on) ? h.on : '' };
    const n = _int(h.n, 1, 50, 1), m = _str(h.m, 200).trim();
    if (n > 1) o.n = n;
    if (m) o.m = m;
    if (_day(h.skip)) o.skip = h.skip;
    return o;
  },
  todos: t => { const o = _base(t); if (t.q) o.q = _str(t.q, 40); return o; },
  ideas: i => ({ ..._base(i), w: ['q', 'h', 'd'].includes(i.w) ? i.w : 'h' }),
  goals: g => { const n = _int(g.n, 1, 9999, 1), at = _int(g.at, 0, n, 0); return { ..._base(g), n, at, base: _int(g.base, 0, at, at) }; },
  treats: t => { const o = { id: t.id, t: _str(t.t, 200).trim() || 'Treat', x: _int(t.x, 1, 100000, 250) }; if (t.pin) o.pin = true; return o; }
};
const _startTreats = () => TREAT_IDEAS.map(([t, x]) => ({ id: uid(), t, x }));

function clean(raw) {
  // Used for both loading and importing, so a damaged backup cannot break the app.
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.log) || !Array.isArray(raw.habits)) return null;
  const items = (a, how) => {
    const used = new Set();
    return _list(a).map(x => {
      const id = _str(x.id, 80), ok = /^[\w:.-]+$/.test(id) && !(id in {}) && !used.has(id), use = ok ? id : uid();
      used.add(use);
      return how({ ...x, id: use });
    });
  };
  const days = (o, how) => {
    const out = {};
    for (const [k, v] of Object.entries(_obj(o))) if (_day(k)) { const r = how(v, k); if (r !== undefined) out[k] = r; }
    return out;
  };
  const seen = _obj(raw.seen), nums = (o, max) => {
    const out = {};
    for (const [k, v] of Object.entries(_obj(o))) if (/^[\w:.-]{1,100}$/.test(k) && !(k in {})) out[k] = _int(v, 0, max, 0);
    return out;
  };
  const extra = {};
  for (const [k, v] of Object.entries(seen)) if (/^\w{1,40}$/.test(k) && !(k in {}) && (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= 200))) extra[k] = v;
  const names = _obj(raw.names), dog = _obj(raw.dog), opts = _obj(raw.opts);
  const log = _list(raw.log).filter(l => _day(l.d)).map(l => {
    const c = _own(CATS, l.c) ? l.c : 'mind', also = _also(l.also, c);
    const o = { k: ['habit', 'todo', 'goal', 'bonus', 'quest', 'step', 'adv'].includes(l.k) ? l.k : 'habit', ref: _str(l.ref, 120), d: l.d, t: _str(l.t, 200), c, x: _int(l.x, 0, 1000, 0) };
    if (also.length) o.also = also;
    if (l.mini) o.mini = 1;
    if (l.low) o.low = 1;
    if (l.q) o.q = _str(l.q, 40);
    if (o.k === 'step') { o.i = _int(l.i, 1, 9999, 1); o.m = _int(l.m, 1, o.i, 1); }
    return o;
  });
  const quest = q => { const b = _base(q), id = _str(q.id, 40); return id ? { ...b, id } : null; };
  return {
    v: 1, started: !!raw.started, name: _name(raw.name),
    habits: items(raw.habits, _CLEAN.habits), todos: items(raw.todos, _CLEAN.todos),
    ideas: items(raw.ideas, _CLEAN.ideas), goals: items(raw.goals, _CLEAN.goals), log,
    seed: _str(raw.seed, 60), since: _day(raw.since) ? raw.since : '',
    names: { kid: _name(names.kid), partner: _name(names.partner), dog: _name(names.dog) },
    kidAge: ['little', 'kid', 'teen'].includes(raw.kidAge) ? raw.kidAge : '',
    dog: { coat: _int(dog.coat, 0, 20, 0), ears: _int(dog.ears, 0, 20, 0), tail: _int(dog.tail, 0, 20, 0), hidden: !!dog.hidden },
    finds: (() => {
      const out = {};
      for (const [k, v] of Object.entries(_obj(raw.finds))) if (_day(k[0] === 'w' ? k.slice(1) : k)) {
        if (typeof v === 'string' && /^[\w-]{1,40}$/.test(v)) out[k] = v; else if (typeof v === 'number') out[k] = _int(v, 0, 100, 0);
      }
      return out;
    })(),
    chestOpen: days(raw.chestOpen, v => (v ? 1 : undefined)),
    counts: days(raw.counts, v => nums(v, 50)),
    due: days(raw.due, v => (Array.isArray(v) ? v.filter(i => typeof i === 'string').map(i => i.slice(0, 80)) : _int(v, 0, 500, undefined))),
    quests: days(raw.quests, v => {
      const l = _list(_obj(v).l).map(quest).filter(Boolean).slice(0, RULES.quests);
      if (!l.length) return undefined;
      const o = { l };
      if (v.swap) o.swap = 1;
      if (Array.isArray(v.out)) o.out = v.out.filter(i => typeof i === 'string').map(i => i.slice(0, 40));
      return o;
    }),
    weeks: days(raw.weeks, (v, k) => {
      const w = _obj(v), id = _str(w.id, 40);
      if (!id || monday(k) !== k) return undefined;
      const { t, c } = _base(w), track = _str(w.track, 40);
      return { id, t, c, n: _int(w.n, 1, 50, 3), x: _int(w.x, 0, 1000, 100), track: track === 'areas' || (track.startsWith('days:') && _own(CATS, track.slice(5))) ? track : 'tap', taps: _int(w.taps, 0, 50, 0) };
    }),
    adv: (() => {
      const out = {};
      for (const [k, v] of Object.entries(_obj(raw.adv))) if (/^[\w-]{1,40}$/.test(k) && !(k in {})) {
        const a = _obj(v);
        out[k] = { at: _int(a.at, 0, 50, 0), on: _day(a.on) ? a.on : '', end: _day(a.end) ? a.end : '', name: _str(a.name, 100), c: _own(CATS, a.c) ? a.c : 'explore' };
      }
      return out;
    })(),
    moments: (() => {
      const m = {};
      for (const x of _list(raw.moments)) { const t = _str(x.t, 140).trim(); if (_day(x.d) && t) m[x.d] = t; }
      return Object.keys(m).sort().map(d => ({ d, t: m[d] }));
    })(),
    mates: items(raw.mates, m => ({ id: m.id, name: _name(m.name) || 'Friend', every: [14, 30, 90].includes(m.every) ? m.every : 30, last: _day(m.last) ? m.last : '', prev: _day(m.prev) ? m.prev : '', ref: _str(m.ref, 80) })),
    treats: Array.isArray(raw.treats) ? items(raw.treats, _CLEAN.treats) : _startTreats(),
    bought: items(raw.bought, b => ({ id: b.id, t: _str(b.t, 200) || 'Treat', x: _int(b.x, 0, 100000, 0), d: _day(b.d) ? b.d : today(), used: _day(b.used) ? b.used : '' })),
    opts: { sound: opts.sound !== false, haptics: opts.haptics !== false },
    lastBackup: _day(raw.lastBackup) ? raw.lastBackup : '',
    seen: { ...extra, level: _int(seen.level, 1, 9999, 1), badges: nums(seen.badges, 9), stages: nums(seen.stages, 9), did: nums(seen.did, 1) }
  };
}
const _blank = () => clean({ log: [], habits: [] });

function load() {
  let text = null;
  try { text = localStorage.getItem(KEY); const s = text && clean(JSON.parse(text)); if (s) return s; if (!text) return _blank(); }
  catch (e) { /* kept below */ }
  try { if (text) localStorage.setItem(KEY + '.damaged', text); } catch (_) { /* nothing more to do */ }
  return _blank();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; }
}

let S = load();
let _snapped = '';

function _boot() {
  // Gives new and old saves the parts they lack. Runs after every load, restore and reset.
  _snapped = '';
  if (!S.seed) {
    S.seed = uid() + uid();
    // An older save: the dog arrives with something for the last three good days, and nothing old is celebrated again.
    const c = dayCounts(), good = Object.keys(c).filter(d => c[d] >= RULES.goodDay && d <= today()).sort();
    S.since = good.length ? good[Math.max(0, good.length - RULES.firstFinds)] : today();
    const pm = ['In bed on time', 'Read a bedtime story together', 'No phone for the last hour of the day'];
    for (const h of S.habits) if (!h.p && pm.includes(h.t)) h.p = 'pm';
    S.seen.level = Math.max(S.seen.level, levelInfo().level);
    for (const b of badges()) S.seen.badges[b.id] = Math.max(S.seen.badges[b.id] || 0, b.tier);
    for (const v of valleyInfo()) S.seen.stages[v.cat] = v.stage;
    if (S.log.some(l => l.k === 'bonus' && l.ref === 'bonus' && l.d === today())) S.seen.did['full:' + today()] = 1;
    _snap();
    if (S.started || S.log.length) save();
  }
  if (!S.since) S.since = today();
  _snap();
}
function replaceState(obj) {
  let next = null;
  try { next = clean(obj); } catch (e) { /* not a backup */ }
  if (!next) return false;
  S = next; S.started = true;
  _boot(); save();
  return true;
}
function resetState() { S = _blank(); _boot(); return save(); }
function reloadState() { S = load(); _boot(); }

/* ---------- What was due each day ---------- */
const _liveDue = d => { const wd = toDate(d).getDay(); return S.habits.filter(h => h.days.includes(wd) && h.on <= d && h.skip !== d).map(h => h.id); };
function _snap() {
  // Writes down what was due on each finished day, so later edits to the list do not rewrite history.
  const td = today();
  if (_snapped === td) return;
  _snapped = td;
  const last = Object.keys(S.due).filter(d => d <= td).sort().pop();
  if (last && last < td) for (let d = addDays(last, 1); d < td; d = addDays(d, 1)) S.due[d] = _liveDue(d);
  S.due[td] = _liveDue(td);
  const old = addDays(td, -21), older = addDays(td, -70);
  for (const d in S.due) if (d < old && Array.isArray(S.due[d])) S.due[d] = S.due[d].length;
  for (const m of [S.counts, S.chestOpen]) for (const d in m) if (d < old) delete m[d];
  for (const m of [S.quests, S.weeks]) for (const d in m) if (d < older) delete m[d];
  for (const k in S.seen.did) { const d = (k.match(/20\d\d-\d\d-\d\d/) || [])[0]; if (d && d < old) delete S.seen.did[k]; }
}
const _dueNow = () => { S.due[today()] = _liveDue(today()); };
function _dueN(d) { // null when the day is from before the app kept track
  if (d === today()) return _liveDue(d).length;
  const v = S.due[d];
  return v === undefined ? null : Array.isArray(v) ? v.length : v;
}
const _target = d => { const n = _dueN(d); return n === null ? RULES.goodDay : clamp(n, 1, RULES.goodDay); };
const _good = (d, counts) => (counts[d] || 0) >= _target(d);
const _inReach = d => _day(d) && d <= today() && d >= addDays(today(), -RULES.daysBack);

/* ---------- Everything worked out from the log ---------- */
const needFor = level => 60 + 25 * (level - 1);
const titleFor = lv => TITLES.filter(t => lv >= t[0]).pop()[1];
const _total = () => S.log.reduce((a, l) => a + l.x, 0);
function levelInfo() {
  let left = _total(), level = 1;
  const total = left;
  while (left >= needFor(level)) { left -= needFor(level); level++; }
  return { level, into: left, need: needFor(level), total, title: titleFor(level) };
}
function acts() { // things he did. Several steps on one goal in a day count as one thing.
  const had = new Set();
  for (const l of S.log) if (l.k === 'goal') had.add(l.d + l.ref);
  return S.log.filter(l => {
    if (l.k === 'bonus') return false;
    if (l.k !== 'step') return true;
    if (had.has(l.d + l.ref)) return false;
    had.add(l.d + l.ref);
    return true;
  });
}
const _credits = l => (l.also ? [l.c, ...l.also] : [l.c]);
function dayCounts() {
  const m = {};
  for (const l of acts()) m[l.d] = (m[l.d] || 0) + 1;
  return m;
}
function streakInfo() {
  _snap();
  const counts = dayCounts(), td = today(), first = Object.keys(counts).filter(d => d <= td).sort()[0];
  let now = 0, best = 0, goodDays = 0, rest = RULES.restStart, usedYesterday = false, ended = 0;
  if (first) for (let d = first; d <= td; d = addDays(d, 1)) {
    usedYesterday = d === td && usedYesterday;
    if (_good(d, counts)) {
      goodDays++;
      if (!now) rest = Math.max(rest, RULES.restStart);
      best = Math.max(best, ++now);
      if (goodDays % RULES.restEvery === 0) rest = Math.min(RULES.restMax, rest + 1);
    } else if (d < td && now && !(_dueN(d) === 0 && !counts[d])) {
      if (rest > 0) { rest--; usedYesterday = true; }
      else { ended = now; now = 0; }
    }
  }
  return { now, best, goodDays, rest, usedYesterday, endedAt: now ? 0 : ended };
}
function _areaCounts(list = acts()) {
  const n = {};
  for (const l of list) for (const c of _credits(l)) n[c] = (n[c] || 0) + 1;
  return n;
}
const _stageOf = n => RULES.stages.filter(t => n >= t).length;
function _stageText(c, stage) {
  const l = _art(() => LANDMARKS[c], null), t = l && l.stages && l.stages[stage - 1];
  return t ? fill(t) : `${CATS[c].name} has grown.`;
}
function valleyInfo() {
  const n = _areaCounts();
  return Object.keys(CATS).map(c => {
    const stage = _stageOf(n[c] || 0), l = _art(() => LANDMARKS[c], null);
    return { cat: c, n: n[c] || 0, stage, next: RULES.stages[stage] || null, name: (l && l.name) || CATS[c].name, text: stage ? _stageText(c, stage) : '', nextText: stage < RULES.stages.length ? (l && l.next && l.next[stage]) || '' : '' };
  });
}

const _BICON = {
  flame: '<path d="M12 3c1 4 6 5.5 6 11a6 6 0 0 1-12 0c0-2.5 1.5-4 2.5-5 .5 1.5 1.2 2 2 2.5C10.5 8.5 10.5 5.5 12 3z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M5.6 18.4l1.5-1.5M16.9 7.1l1.5-1.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  layers: '<path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>',
  flag: '<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>',
  bolt: '<path d="M13 3L6 13.5h5L10 21l8-11h-5.5z"/>',
  wheel: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/>',
  star: '<path d="M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
  map: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14"/>',
  gem: '<path d="M7 4h10l4 5-9 11L3 9zM3 9h18"/>'
};
function badges() {
  const log = acts(), st = streakInfo(), weeks = {}, area = _areaCounts(log), n = k => log.filter(l => l.k === k).length;
  const bonus = r => S.log.filter(l => l.k === 'bonus' && l.ref === r).length;
  for (const l of log) for (const c of _credits(l)) (weeks[monday(l.d)] ||= new Set()).add(c);
  const list = [
    { id: 'streak', name: 'On a Roll', icon: _BICON.flame, color: '#d9482f', n: st.best, tiers: [3, 7, 30, 100], what: 'day run of good days' },
    { id: 'good', name: 'Good Days', icon: _BICON.sun, color: '#b87400', n: st.goodDays, tiers: [1, 10, 50, 200], what: 'good days' },
    { id: 'full', name: 'Full Sun', icon: _BICON.check, color: '#1f8757', n: bonus('bonus'), tiers: [1, 10, 50, 150], what: 'full lists finished' },
    { id: 'total', name: 'Little by Little', icon: _BICON.layers, color: '#3d62dd', n: log.length, tiers: [10, 100, 500, 2000], what: 'things done' },
    { id: 'goals', name: 'Goal Getter', icon: _BICON.flag, color: '#c93f86', n: n('goal'), tiers: [1, 3, 10, 25], what: 'goals reached' },
    { id: 'extra', name: 'Say Yes', icon: _BICON.bolt, color: '#7452cc', n: n('todo') + n('quest'), tiers: [1, 10, 50, 150], what: 'extras and quests done' },
    { id: 'round', name: 'All-Rounder', icon: _BICON.wheel, color: '#0c7c8c', n: Object.values(weeks).filter(w => w.size >= RULES.roundAreas).length, tiers: [1, 4, 12, 26], what: `weeks with ${RULES.roundAreas} different areas` },
    { id: 'quests', name: 'Three for Three', icon: _BICON.star, color: '#96650f', n: bonus('quest'), tiers: [1, 5, 20, 60], what: 'days with all three quests done' },
    { id: 'weeks', name: 'Week Maker', icon: _BICON.flag, color: '#4f5d75', n: bonus('week'), tiers: [1, 4, 12, 26], what: 'weekly challenges finished' },
    { id: 'moments', name: 'Worth Keeping', icon: _BICON.pen, color: '#b01e46', n: S.moments.length, tiers: [1, 10, 50, 150], what: 'good moments written down' },
    { id: 'adv', name: 'Adventurer', icon: _BICON.map, color: '#66750f', n: Object.values(S.adv).filter(a => a.end).length, tiers: [1, 3, 6, 9], what: 'adventures finished' },
    { id: 'finds', name: 'Collector', icon: _BICON.gem, color: '#bf5a12', n: _owned().size, tiers: [3, 12, 24, 48], what: 'finds collected' }
  ];
  for (const [id, c] of Object.entries(CATS))
    list.push({ id: 'cat-' + id, name: c.name, icon: c.icon, color: c.color, n: area[id] || 0, tiers: [5, 25, 100, 300], what: `${c.name.toLowerCase()} things done` });
  for (const b of list) b.tier = b.tiers.filter(t => b.n >= t).length;
  return list;
}

/* ---------- The list for a day ---------- */
const _logOf = (k, id, d) => S.log.find(l => l.k === k && l.ref === id && l.d === d);
function rowsFor(d) {
  _snap();
  const isToday = d === today(), wd = toDate(d).getDay(), snap = isToday ? null : S.due[d];
  const listed = h => (Array.isArray(snap) ? snap.includes(h.id) : h.days.includes(wd) && h.on <= d);
  const due = new Set(isToday ? _liveDue(d) : Array.isArray(snap) ? snap : S.habits.filter(listed).map(h => h.id));
  const rows = [], logs = S.log.filter(l => l.d === d && (l.k === 'habit' || l.k === 'todo')), shown = new Set();
  const add = (kind, i, l) => {
    const n = (kind === 'habit' && i.n) || 1, got = _int(_obj(S.counts[d])[i.id], 0, n, 0);
    shown.add(kind + i.id);
    rows.push({
      kind, id: i.id, title: fill(i.t), raw: i.t, cat: i.c, xp: l ? l.x : i.x, done: !!l, mini: !!(l && l.mini), n, count: n > 1 ? (l && !l.mini ? n : got) : l ? 1 : 0,
      p: i.p || '', also: i.also || [], due: kind === 'habit' && due.has(i.id), miniText: i.m ? fill(i.m) : '', gone: false
    });
  };
  for (const h of S.habits) { const l = logs.find(x => x.k === 'habit' && x.ref === h.id); if (l || listed(h)) add('habit', h, l); }
  const closed = new Set(S.log.filter(l => l.k === 'todo').map(l => l.ref));
  for (const t of S.todos) { const l = logs.find(x => x.k === 'todo' && x.ref === t.id); if (l || (isToday && !closed.has(t.id))) add('todo', t, l); }
  // Things done that day whose habit has since been deleted
  for (const l of logs) if (!shown.has(l.k + l.ref)) { add(l.k, { id: l.ref, t: l.t, c: l.c, x: l.x, also: l.also }, l); rows[rows.length - 1].gone = true; }
  return rows;
}
const _hasBonus = (ref, d) => S.log.some(l => l.k === 'bonus' && l.ref === ref && l.d === d);
function dayState(d) {
  _snap();
  const counts = dayCounts(), target = _target(d), count = counts[d] || 0, good = count >= target;
  const v = d === today() ? _liveDue(d) : S.due[d], done = new Set(S.log.filter(l => l.k === 'habit' && l.d === d).map(l => l.ref));
  const ids = Array.isArray(v) ? v : v === undefined ? _liveDue(d) : null;
  const due = ids ? ids.length : v, dueDone = ids ? ids.filter(i => done.has(i)).length : Math.min(v, done.size);
  const full = _hasBonus('bonus', d) || (due > 0 && dueDone === due);
  const chest = _hasBonus('chest', d) ? 'open' : good && d >= S.since && _inReach(d) ? 'ready' : 'locked';
  return { target, count, good, due, dueDone, full, chest, pips: Math.min(count, target) };
}
function chestsWaiting() {
  const out = [];
  for (let d = addDays(today(), -RULES.daysBack); d <= today(); d = addDays(d, 1)) if (d >= S.since && dayState(d).chest === 'ready') out.push(d);
  return out;
}
function yesterdayLeft() { // evening habits from yesterday, offered in the morning only
  const h = new Date().getHours();
  if (h < RULES.turnover || h >= RULES.morningEnds) return [];
  return rowsFor(addDays(today(), -1)).filter(r => r.kind === 'habit' && r.p === 'pm' && !r.done);
}
function daysAway() {
  const td = today(), days = acts().map(l => l.d).filter(d => d <= td), last = days.reduce((a, d) => (d > a ? d : a), '');
  return last && last < td ? _diff(last, td) - 1 : 0;
}

/* ---------- Bonuses. On an add they are only given, on an undo only taken back, and only for the day touched ---------- */
function _bonus(ref, d, cond, x, t, added) {
  const has = _hasBonus(ref, d);
  if (added && cond && !has) S.log.push({ k: 'bonus', ref, d, t, c: 'calm', x });
  else if (!added && !cond && has) S.log = S.log.filter(l => !(l.k === 'bonus' && l.ref === ref && l.d === d));
}
const _chestXp = d => _weighted(RULES.chest, c => c[0], _rnd('chest' + d))[1];
function _settle(d, added, touchedHabit) {
  const td = today();
  const st = dayState(d), ids = d === td ? _liveDue(d) : S.due[d], did = id => _logOf('habit', id, d);
  const list = Array.isArray(ids) ? ids : ids === undefined ? _liveDue(d) : [];
  if (added || touchedHabit) _bonus('bonus', d, list.length > 0 && list.every(did), RULES.fullBonus, 'Finished the whole list', added);
  _bonus('chest', d, st.good && !!S.chestOpen[d], _chestXp(d), 'Chest', added);
  const q = S.quests[d];
  _bonus('quest', d, !!q && q.l.length === RULES.quests && q.l.every(i => _questLog(i, d)), RULES.questBonus, 'All three quests', added);
  const f = S.finds[d];
  if (typeof f === 'number') _bonus('dog', d, st.good, f, 'Brought back overnight', added);
  if (d === td || !added) {
    let back = !!S.seen.did['back:' + d];
    if (added && !back && st.count) {
      const last = acts().reduce((a, l) => (l.d < d && l.d > a ? l.d : a), '');
      back = !!last && _diff(last, d) > RULES.awayDays;
    }
    _bonus('back', d, back && st.count > 0, RULES.backBonus, 'Good to see you', added);
  }
  _settleWeek(d, added);
}
const _weekWon = m => S.log.find(l => l.k === 'bonus' && l.ref === 'week' && monday(l.d) === m);
function _settleWeek(d, added) {
  const m = monday(d), w = S.weeks[m];
  if (!w) return;
  const won = _weekWon(m), met = _weekN(w, m) >= w.n, f = S.finds['w' + m];
  if (added && met && !won) {
    S.log.push({ k: 'bonus', ref: 'week', d, t: w.t, c: 'calm', x: w.x });
    if (typeof f === 'number') S.log.push({ k: 'bonus', ref: 'wdog', d, t: 'Brought back overnight', c: 'calm', x: f });
  } else if (!added && !met && won) S.log = S.log.filter(l => !(l.k === 'bonus' && (l.ref === 'week' || l.ref === 'wdog') && monday(l.d) === m));
}

/* ---------- Outcomes ---------- */
const _once = key => (S.seen.did[key] ? false : (S.seen.did[key] = 1, true));
// The day an outcome belongs to, for use inside a sentence.
function dayWord(d) {
  const ago = _diff(d, today());
  return ago === 0 ? 'today' : ago === 1 ? 'yesterday' : toDate(d).toLocaleDateString(undefined, ago < 7 ? { weekday: 'long' } : { day: 'numeric', month: 'long' });
}
const _blankOutcome = () => ({ ok: false, added: false, xp: 0, base: 0, levelUp: null, unlocks: [], badges: [], stages: [], full: false, chestReady: false, quests: null, week: false, back: false, setDone: null, sets: [], message: '', saved: true });
const _no = message => ({ ..._blankOutcome(), message: message || '' });

// change() makes the change and returns false if it could not, or an object: { base, days:[touched], habit, message, ...extra }
function _act(d, added, change) {
  _snap();
  const before = _total(), r = change();
  if (!r) return _no();
  const { base = 0, days = [d], habit = false, message = '', ...extra } = r;
  _dueNow();
  for (const x of new Set(days)) _settle(x, added, habit);
  const o = { ..._blankOutcome(), ok: true, added, base };
  if (added) {
    const L = levelInfo();
    if (L.level > S.seen.level) {
      o.unlocks = _unlocks().filter(u => u.level > S.seen.level && u.level <= L.level);
      o.levelUp = { level: L.level, title: L.title, unlock: o.unlocks[o.unlocks.length - 1] || null };
      S.seen.level = L.level;
    }
    for (const v of valleyInfo()) if (v.stage > (S.seen.stages[v.cat] || 0)) { o.stages.push({ cat: v.cat, stage: v.stage, text: v.text }); S.seen.stages[v.cat] = v.stage; }
    const own = _owned();
    for (const s of _art(() => FIND_SETS, [])) {
      const all = _finds().filter(f => f.set === s.id);
      if (all.length && all.every(f => own.has(f.id)) && _once('set:' + s.id)) o.sets.push({ id: s.id, name: s.name });
    }
    o.setDone = o.sets[0] || null;
    for (const b of badges()) if (b.tier > (S.seen.badges[b.id] || 0)) { o.badges.push(b); S.seen.badges[b.id] = b.tier; }
    const st = dayState(d), q = S.quests[d];
    if (_hasBonus('bonus', d)) o.full = _once('full:' + d);
    if (st.chest === 'ready') o.chestReady = _once('chest:' + d);
    if (q) {
      for (const i of q.l) if (_questLog(i, d) && _once(`q:${d}:${i.id}`)) o.quests = 'one';
      if (_hasBonus('quest', d) && _once('qall:' + d)) o.quests = 'all';
    }
    if (_weekWon(monday(d))) o.week = _once('week:' + monday(d));
    if (_hasBonus('back', d)) o.back = _once('back:' + d);
  }
  o.xp = _total() - before;
  o.day = d;
  o.message = [message, o.full && (d === today() ? 'Whole list done. That is a full day. Go enjoy it.' : `Everything on the list for ${dayWord(d)} is done.`), o.week && 'Weekly challenge done, and a find is waiting.', o.setDone && `${o.setDone.name} set complete.`,
    o.quests === 'all' && 'All three quests done.', o.back && 'Good to see you. One small thing is plenty.', o.chestReady && !o.full && (d === today() ? 'A good day. The chest is ready.' : `That makes ${dayWord(d)} a good day, and its chest is ready.`),
    ...o.stages.map(s => (/[.!?]$/.test(s.text) ? s.text : s.text + '.')), o.badges.length && `New badge: ${o.badges.map(b => b.name).join(', ')}.`].filter(Boolean).slice(0, 3).join(' ');
  Object.assign(o, extra);
  o.saved = save();
  return o;
}

/* ---------- Ticking ---------- */
function _logTodo(t, d) {
  const today8 = S.log.filter(l => l.k === 'todo' && l.d === d && !l.low && !l.q).length, low = !t.q && today8 >= RULES.todosFull && t.x > RULES.lowXp;
  const l = { k: 'todo', ref: t.id, d, t: t.t, c: t.c, x: low ? RULES.lowXp : t.x };
  if (t.also) l.also = t.also;
  if (low) l.low = 1;
  if (t.q) l.q = t.q;
  S.log.push(l);
  return l.x;
}
function _logHabit(h, d, mini) {
  const l = { k: 'habit', ref: h.id, d, t: h.t, c: h.c, x: mini ? Math.min(RULES.miniXp, h.x) : h.x };
  if (h.also) l.also = h.also;
  if (mini) l.mini = 1;
  S.log.push(l);
  return l.x;
}
const _drop = l => { S.log = S.log.filter(x => x !== l); return -l.x; };
const _setCount = (d, id, n) => { (S.counts[d] ||= {})[id] = n; };

function toggleItem(kind, id, d = today(), { mini = false, full = false } = {}) {
  if (!_inReach(d)) return _no();
  if (kind === 'quest') return _toggleQuest(id, d);
  if (kind !== 'habit' && kind !== 'todo') return _no();
  const row = rowsFor(d).find(r => r.kind === kind && r.id === id);
  if (!row) return _no();
  if (kind === 'todo') return _act(d, !row.done, () => ({ base: row.done ? _drop(_logOf('todo', id, d)) : _logTodo(S.todos.find(t => t.id === id), d) }));
  const h = S.habits.find(x => x.id === id), old = _logOf('habit', id, d);
  if (old && full && old.mini && h) return _act(d, true, () => { const was = _drop(old); if (h.n) _setCount(d, id, h.n); return { base: was + _logHabit(h, d), habit: true }; });
  if (old) return _act(d, false, () => { if (h && h.n && !old.mini) _setCount(d, id, h.n - 1); return { base: _drop(old), habit: true }; });
  return _act(d, true, () => { if (h.n && !mini) _setCount(d, id, h.n); return { base: _logHabit(h, d, mini), habit: true }; });
}
function bumpCount(id, d = today(), by = 1) {
  const h = S.habits.find(x => x.id === id), row = h && _inReach(d) && rowsFor(d).find(r => r.kind === 'habit' && r.id === id);
  if (!row || !h.n) return _no();
  const now = row.count, next = clamp(now + (by < 0 ? -1 : 1), 0, h.n), old = _logOf('habit', id, d);
  if (next === now) return _no();
  return _act(d, next > now, () => {
    _setCount(d, id, next);
    let base = 0;
    if (next === h.n) { if (old) base += _drop(old); base += _logHabit(h, d); }
    else if (old && !old.mini) base = _drop(old);
    return { base, habit: true, count: next, n: h.n };
  });
}
function logPast(item, d = today()) {
  if (!_inReach(d)) return _no();
  const i = _norm('todos', item);
  if (!i.t || (i.id && S.log.some(l => l.k === 'todo' && l.ref === i.id))) return _no();
  return _act(d, true, () => {
    let t = S.todos.find(x => x.id === i.id);
    if (!t) { t = _CLEAN.todos({ ...i, id: i.id || uid() }); S.todos.push(t); }
    return { base: _logTodo(t, d), item: t };
  });
}
function openChest(d = today()) {
  if (dayState(d).chest !== 'ready') return { ..._no(), amount: _hasBonus('chest', d) ? _chestXp(d) : 0 };
  return _act(d, true, () => { S.chestOpen[d] = 1; return { base: _chestXp(d), amount: _chestXp(d) }; });
}

/* ---------- Daily quests ---------- */
const _questLog = (q, d) => S.log.find(l => l.d === d && ((l.k === 'quest' && l.ref === q.id) || (l.k === 'todo' && l.q === q.id)));
function _questPool(d) {
  const off = WORKDAYS.includes(toDate(d).getDay()) ? 'weekend' : 'work', used = new Set(), open = new Set(S.todos.map(t => t.t));
  for (const k in S.quests) if (k <= d && k > addDays(d, -RULES.questGap)) for (const id of [...S.quests[k].l.map(q => q.id), ...(S.quests[k].out || [])]) used.add(id);
  const make = ([t, c, x], o, first) => ({ id: _tid('q', t), t, c, x, o: o || {}, first });
  return [...QUESTS.map(q => make(q, q[3], true)), ...IDEAS.filter(i => i[3] === 'q').map(i => make(i, i[4], false))]
    .filter(q => _fits(q.o) && q.o.when !== off && !used.has(q.id) && !open.has(q.t) && !(S.dog.hidden && _aboutDog(q)));
}
function _chooseQuest(pool, area, r) {
  const own = pool.filter(q => q.c === area), best = own.filter(q => q.first), q = _pick(best.length ? best : own, r);
  return q && _base({ ...q, also: q.o.also });
}
function _makeQuests(d) {
  const r = _rnd('quest' + d), pool = _questPool(d), last = {}, l = [];
  for (const a of acts()) if (a.d < d) for (const c of _credits(a)) if (!last[c] || a.d > last[c]) last[c] = a.d;
  const order = _shuffle(Object.keys(CATS), r).sort((a, b) => (last[a] || '').localeCompare(last[b] || ''));
  const add = areas => { for (const c of areas) { const q = !l.some(x => x.c === c) && _chooseQuest(pool, c, r); if (q) { l.push(q); return; } } };
  add(order); // the area left alone longest
  while (l.length < RULES.quests) { const n = l.length; add(_shuffle(order, r)); if (l.length === n) break; }
  return l;
}
function questsFor(d = today()) {
  _snap();
  if (d === today() && !S.quests[d]) { const l = _makeQuests(d); if (l.length) { S.quests[d] = { l }; if (S.started) save(); } }
  const q = S.quests[d];
  return q ? q.l.map((i, index) => {
    const log = _questLog(i, d), done = !!log;
    return { index, id: i.id, title: fill(i.t), raw: i.t, cat: i.c, xp: log ? log.x : i.x, also: i.also || [], done, added: S.todos.some(t => t.q === i.id && (done || !S.log.some(l => l.k === 'todo' && l.ref === t.id))), canSwap: d === today() && !q.swap && !done };
  }) : [];
}
function _toggleQuest(id, d) {
  const q = (questsFor(d), S.quests[d] && S.quests[d].l.find(i => i.id === id));
  if (!q) return _no();
  const old = _questLog(q, d);
  if (old) return _act(d, false, () => ({ base: _drop(old) }));
  return _act(d, true, () => {
    const t = S.todos.find(x => x.q === id && !S.log.some(l => l.k === 'todo' && l.ref === x.id));
    if (t) return { base: _logTodo(t, d) };
    const l = { k: 'quest', ref: id, d, t: q.t, c: q.c, x: q.x };
    if (q.also) l.also = q.also;
    S.log.push(l);
    return { base: q.x };
  });
}
function swapQuest(index) {
  const d = today(), list = questsFor(d), now = list[index], q = S.quests[d];
  if (!now || !now.canSwap) return _no();
  const r = _rnd('swap' + d), pool = _questPool(d), others = q.l.filter((_, i) => i !== index).map(i => i.c);
  let next = null;
  for (const c of _shuffle(Object.keys(CATS), r)) if (!others.includes(c) && c !== now.cat && (next = _chooseQuest(pool, c, r))) break;
  if (!next) return _no();
  return _act(d, false, () => {
    q.out = [...(q.out || []), now.id]; q.swap = 1; q.l[index] = next;
    S.todos = S.todos.filter(t => t.q !== now.id || S.log.some(l => l.k === 'todo' && l.ref === t.id));
    return { days: [] };
  });
}

/* ---------- Weekly challenge ---------- */
const _inWeek = (l, m) => l.d >= m && l.d <= addDays(m, 6);
const _weekLike = id => { const w = WEEKLY.find(x => _tid('w', x[0]) === id); return w && w[4] && w[4].like; };
function _weekN(w, m) {
  const list = acts().filter(l => _inWeek(l, m));
  if (w.track === 'tap') { // days with the matching habit count by themselves
    const like = _weekLike(w.id);
    return w.taps + (like ? new Set(list.filter(l => l.k === 'habit' && like.test(l.t)).map(l => l.d)).size : 0);
  }
  if (w.track === 'areas') return new Set(list.flatMap(_credits)).size;
  const a = w.track.slice(5);
  return new Set(list.filter(l => _credits(l).includes(a)).map(l => l.d)).size;
}
function _weekOption([t, c, n, x, o = {}], m) {
  const track = o.track || 'tap';
  let target = n;
  if (track !== 'tap') { // sized to his own last four weeks
    const first = S.log.reduce((a, l) => (!a || l.d < a ? l.d : a), '');
    let want = n * 0.8;
    if (first && first <= addDays(m, -14)) {
      const weeks = clamp(Math.floor(_diff(first, m) / 7), 1, 4);
      let sum = 0;
      for (let i = 1; i <= weeks; i++) sum += _weekN({ track }, addDays(m, -7 * i));
      want = clamp(sum / weeks * 1.15, n * 0.6, n * 1.6);
    }
    target = clamp(Math.round(want), 2, track === 'areas' ? 8 : 6);
  }
  return { id: _tid('w', t), t: target === n ? t : t.replace(new RegExp(`\\b${n}\\b`), target), c, n: target, x, track };
}
function _weekOptions(m) {
  const past = new Set();
  for (let i = 1; i <= 4; i++) { const w = S.weeks[addDays(m, -7 * i)]; if (w) past.add(w.id); }
  const pool = WEEKLY.filter(w => _fits(w[4]) && !past.has(_tid('w', w[0])) && !(S.dog.hidden && _aboutDog({ t: w[0], c: w[1] })));
  const out = [];
  for (const w of _shuffle(pool, _rnd('week' + m))) if (out.length < 3 && !out.some(o => o[1] === w[1])) out.push(w);
  return out.map(w => _weekOption(w, m));
}
function weekInfo() {
  _snap();
  const m = monday(today()), w = S.weeks[m], show = o => ({ id: o.id, title: fill(o.t), cat: o.c, n: o.n, xp: o.x, track: o.track });
  if (!w) return { chosen: null, options: _weekOptions(m).map(show), n: 0, target: 0, done: false, monday: m };
  return { chosen: show(w), options: [], n: Math.min(_weekN(w, m), w.n), target: w.n, done: !!_weekWon(m), monday: m, taps: w.taps, auto: !!_weekLike(w.id) };
}
function chooseWeek(id) {
  const m = monday(today()), o = !S.weeks[m] && _weekOptions(m).find(x => x.id === id);
  if (!o) return _no();
  return _act(today(), true, () => { S.weeks[m] = { ...o, taps: 0 }; return {}; }); // what he already did this week counts
}
function bumpWeek(by = 1) {
  const w = S.weeks[monday(today())];
  if (!w || w.track !== 'tap') return _no();
  const own = _weekN(w, monday(today())) - w.taps, next = clamp(w.taps + (by < 0 ? -1 : 1), 0, Math.max(w.taps, w.n - own)), up = next > w.taps;
  if (next === w.taps) return _no();
  return _act(today(), up, () => { w.taps = next; return { count: next, n: w.n }; });
}

/* ---------- Adventures ---------- */
const _adventure = id => ADVENTURES.find(a => a.id === id);
const _running = () => ADVENTURES.filter(a => _own(S.adv, a.id) && !S.adv[a.id].end);
function adventureInfo() {
  const show = a => {
    const s = _own(S.adv, a.id) ? S.adv[a.id] : { at: 0, on: '', end: '' }, next = a.steps[s.at];
    return { id: a.id, name: a.name, cat: a.c, c: a.c, about: fill(a.about), at: Math.min(s.at, a.steps.length), total: a.steps.length, bonus: a.bonus, next: next && !s.end ? { title: fill(next[0]), xp: next[1] } : null, done: a.steps.slice(0, s.at).map(x => fill(x[0])), day: s.end };
  };
  const active = _running();
  return {
    active: active.map(show), canStart: active.length < RULES.adventures,
    available: ADVENTURES.filter(a => !_own(S.adv, a.id) && _fits(a) && !(S.dog.hidden && a.c === 'dog')).map(show),
    finished: Object.entries(S.adv).filter(([, a]) => a.end).map(([id, a]) => ({ id, name: a.name, cat: a.c, c: a.c, day: a.end })).sort((a, b) => a.day.localeCompare(b.day))
  };
}
function startAdventure(id) {
  const a = _adventure(id);
  if (!a || _own(S.adv, id) || _running().length >= RULES.adventures) return _no();
  return _act(today(), false, () => { S.adv[id] = { at: 0, on: today(), end: '', name: a.name, c: a.c }; return { days: [] }; });
}
function stepAdventure(id) {
  const a = _adventure(id), s = a && _own(S.adv, id) && S.adv[id], d = today();
  if (!s || s.end || !a.steps[s.at]) return _no();
  return _act(d, true, () => {
    const [t, x] = a.steps[s.at];
    S.log.push({ k: 'adv', ref: `${id}:${s.at}`, d, t, c: a.c, x });
    s.at++;
    const last = s.at >= a.steps.length;
    if (last) { s.end = d; S.log.push({ k: 'bonus', ref: 'adv:' + id, d, t: a.name, c: 'calm', x: a.bonus }); }
    return { base: x, finished: last ? { id, name: a.name, cat: a.c } : null, message: last ? `Adventure finished: ${a.name}. +${a.bonus} XP.` : '' };
  });
}
function undoAdventure(id) { // takes back the last step, or puts away an adventure that has none
  const s = _own(S.adv, id) && S.adv[id];
  if (!s) return _no();
  return _act(today(), false, () => {
    if (!s.at) { delete S.adv[id]; return { days: [] }; }
    s.at--; s.end = '';
    const l = S.log.find(x => x.k === 'adv' && x.ref === `${id}:${s.at}`);
    S.log = S.log.filter(x => x !== l && !(x.k === 'bonus' && x.ref === 'adv:' + id));
    return { base: l ? -l.x : 0, days: l ? [l.d] : [] };
  });
}

/* ---------- Goals ---------- */
// Half the XP is shared across the steps, the rest comes with the last one. The total is always the goal's XP.
const _goalLog = id => S.log.find(l => l.k === 'goal' && l.ref === id);
const _stepXp = (g, i) => { const half = Math.floor(g.x / 2); return Math.max(1, Math.round(i * half / g.n) - Math.round((i - 1) * half / g.n)); };
function _syncGoal(g, d) {
  const days = [], before = _total();
  g.at = clamp(g.at, 0, g.n); g.base = Math.min(g.base, g.at);
  const top = g.at >= g.n ? g.n - 1 : g.at; // the last step is paid by the goal itself
  let covered = g.base;
  for (const l of S.log.filter(x => x.k === 'step' && x.ref === g.id)) {
    Object.assign(l, { t: g.t, c: g.c });
    if (l.i > top) {
      days.push(l.d);
      const keep = Math.max(0, l.m - (l.i - top));
      if (!keep) { S.log = S.log.filter(x => x !== l); continue; }
      for (let i = top + 1; i <= l.i; i++) l.x = Math.max(0, l.x - _stepXp(g, i));
      l.i = top; l.m = keep;
    }
    covered = Math.max(covered, l.i);
  }
  if (top > covered) {
    const spent = S.log.filter(l => l.k === 'step' && l.d === d).reduce((a, l) => a + l.x, 0);
    let x = 0;
    for (let i = covered + 1; i <= top; i++) x += _stepXp(g, i);
    if (spent + x > RULES.stepsFull) x = Math.max(Math.min(RULES.lowXp, x), RULES.stepsFull - spent);
    S.log.push({ k: 'step', ref: g.id, d, t: g.t, c: g.c, x: Math.min(x, 1000), i: top, m: top - covered });
    days.push(d);
  }
  const had = _goalLog(g.id), rest = Math.max(1, g.x - S.log.filter(l => l.k === 'step' && l.ref === g.id).reduce((a, l) => a + l.x, 0));
  if (g.at >= g.n) {
    if (had) Object.assign(had, { t: g.t, c: g.c, x: had.low ? had.x : rest });
    else {
      const low = S.log.filter(l => l.k === 'goal' && l.d === d && !l.low).length >= RULES.goalsFull && rest > RULES.lowXp;
      const l = { k: 'goal', ref: g.id, d, t: g.t, c: g.c, x: low ? RULES.lowXp : rest };
      if (low) l.low = 1;
      S.log.push(l); days.push(d);
    }
  } else if (had) { S.log = S.log.filter(l => l !== had); days.push(had.d); }
  return { days, base: _total() - before, reached: !had && g.at >= g.n };
}
function stepGoal(id, by = 1) {
  const g = S.goals.find(x => x.id === id), next = g ? clamp(g.at + (by < 0 ? -1 : 1), 0, g.n) : 0;
  if (!g || next === g.at) return _no();
  const up = next > g.at;
  return _act(today(), up, () => { g.at = next; const r = _syncGoal(g, today()); return { ...r, item: g, message: r.reached ? `Goal reached: ${fill(g.t)}.` : '' }; });
}

/* ---------- Finds ---------- */
function _owned() {
  const counts = dayCounts(), out = new Set();
  for (const [k, v] of Object.entries(S.finds)) if (typeof v === 'string' && (k[0] === 'w' ? _weekWon(k.slice(1)) : _good(k, counts))) out.add(v);
  return out;
}
function _waiting() {
  _snap();
  if (!_finds().length) return [];
  const counts = dayCounts(), td = today(), out = [];
  for (const d of Object.keys(counts)) if (d >= S.since && d < td && S.finds[d] === undefined && _good(d, counts)) out.push({ key: d, d });
  for (const m in S.weeks) { const won = S.finds['w' + m] === undefined && _weekWon(m); if (won) out.push({ key: 'w' + m, d: won.d, week: true }); }
  return out.sort((a, b) => a.d.localeCompare(b.d) || a.key.localeCompare(b.key));
}
const pendingFinds = () => _waiting().length;
function _rollFind(w) {
  const r = _rnd('find' + w.key), taken = new Set(Object.values(S.finds)), left = _finds().filter(f => !taken.has(f.id));
  const daily = Object.keys(S.finds).filter(k => k[0] !== 'w').sort(), lastTwo = daily.filter(k => k < w.d).slice(-2);
  const sure = w.week || daily.length < RULES.firstFinds || (lastTwo.length === 2 && lastTwo.every(k => typeof S.finds[k] === 'number'));
  const lucky = r() < RULES.findChance;
  if (left.length && (sure || lucky)) return _weighted(left, f => RULES.weight[f.rarity] || 1, r).id;
  return _pick(RULES.dogXp, r);
}
function collectFinds() {
  const list = _waiting(), items = [];
  if (!list.length) return { outcome: _no(), items };
  const outcome = _act(today(), true, () => {
    for (const w of list) {
      const got = S.finds[w.key] = _rollFind(w);
      if (typeof got === 'number') {
        S.log.push({ k: 'bonus', ref: w.week ? 'wdog' : 'dog', d: w.d, t: 'Brought back overnight', c: 'calm', x: got });
        items.push({ xp: got, day: w.d, week: !!w.week });
      } else items.push({ find: _finds().find(f => f.id === got), day: w.d, week: !!w.week });
    }
    return { days: [] };
  });
  return { outcome, items };
}
function findsInfo() {
  const owned = _owned();
  return { owned, sets: _art(() => FIND_SETS, []).map(s => { const all = _finds().filter(f => f.set === s.id); return { id: s.id, name: s.name, have: all.filter(f => owned.has(f.id)).length, total: all.length }; }) };
}

/* ---------- Moments ---------- */
function saveMoment(d, text) {
  const t = _str(text, 1000).replace(/\s+/g, ' ').trim().slice(0, 140);
  if (!t || !_inReach(d)) return _no();
  return _act(d, true, () => {
    S.moments = [...S.moments.filter(m => m.d !== d), { d, t }].sort((a, b) => a.d.localeCompare(b.d));
    const had = _hasBonus('moment', d);
    _bonus('moment', d, true, RULES.momentBonus, 'Good moment', true);
    return { base: had ? 0 : RULES.momentBonus, days: [] };
  });
}
function deleteMoment(d) {
  if (!S.moments.some(m => m.d === d)) return _no();
  return _act(d, false, () => { S.moments = S.moments.filter(m => m.d !== d); _bonus('moment', d, false, 0, '', false); return { base: -RULES.momentBonus, days: [] }; });
}
function memoryFor(d = today()) {
  const [y, m, day] = d.split('-').map(Number), back = n => { const x = dstr(new Date(y, m - 1 - n, day, 12)); return +x.slice(8) === day ? x : ''; };
  const tries = [];
  for (let n = 1; n <= 10; n++) tries.push([back(12 * n), n === 1 ? 'One year ago today' : `${n} years ago today`]);
  tries.push([back(6), 'Six months ago today'], [back(3), 'Three months ago today'], [back(1), 'One month ago today'], [addDays(d, -7), 'One week ago today']);
  for (const [x, label] of tries) { const hit = x && S.moments.find(o => o.d === x); if (hit) return { d: hit.d, t: hit.t, label }; }
  return null;
}

/* ---------- Treats ---------- */
function spendInfo() {
  const earned = _total(), spent = S.bought.reduce((a, b) => a + b.x, 0);
  return { earned, spent, left: Math.max(0, earned - spent) };
}
function buyTreat(id) {
  const t = S.treats.find(x => x.id === id);
  if (!t || spendInfo().left < t.x) return _no();
  return _act(today(), false, () => { const b = { id: uid(), t: t.t, x: t.x, d: today(), used: '' }; S.bought.push(b); return { days: [], item: b }; });
}
function enjoyTreat(id) {
  const b = S.bought.find(x => x.id === id);
  if (!b || b.used) return _no();
  return _act(today(), false, () => { b.used = today(); return { days: [], item: b }; });
}
function undoTreat(id) { // the same day only
  const b = S.bought.find(x => x.id === id);
  if (!b || b.d !== today()) return _no();
  return _act(today(), false, () => { S.bought = S.bought.filter(x => x !== b); return { days: [] }; });
}

/* ---------- Keep in touch ---------- */
function saveMate({ id, name, every }) {
  const n = _name(name), m = S.mates.find(x => x.id === id), e = [14, 30, 90].includes(every) ? every : 30;
  if (!n) return false;
  if (m) Object.assign(m, { name: n, every: e }); else S.mates.push({ id: uid(), name: n, every: e, last: '', prev: '', ref: '' });
  save();
  return true;
}
function removeMate(id) { S.mates = S.mates.filter(m => m.id !== id); return save(); }
function talkedTo(id) { // a second tap on the same day takes it back
  const m = S.mates.find(x => x.id === id), d = today();
  if (!m) return _no();
  if (m.last === d) {
    const ref = m.ref, on = S.log.some(l => l.k === 'todo' && l.ref === ref && l.d === d);
    m.last = m.prev; m.prev = ''; m.ref = '';
    const o = on ? toggleItem('todo', ref, d) : { ..._blankOutcome(), ok: true };
    S.todos = S.todos.filter(t => t.id !== ref);
    save();
    return o;
  }
  const ref = uid();
  Object.assign(m, { prev: m.last, last: d, ref });
  return logPast({ id: ref, t: `Caught up with ${m.name}`, c: 'friends', x: 10 }, d);
}

/* ---------- Adding, editing, deleting ---------- */

function _norm(list, i) { // accepts the short keys used in storage and the long ones used in the reads
  const o = { ...i };
  if (o.t === undefined) o.t = o.raw !== undefined ? o.raw : o.title;
  if (o.c === undefined && o.cat !== undefined) o.c = o.cat;
  if (o.x === undefined && o.xp !== undefined) o.x = o.xp;
  if (o.w === undefined && o.time !== undefined) o.w = o.time;
  o.t = _str(o.t, 200).trim();
  if (o.t && !o.t.includes('{') && list !== 'treats') { // keep {kid} in the text when it was only filled in for showing
    const old = o.id && _own(S, list) && S[list].find(x => x.id === o.id), known = old ? [old.t] : [...IDEAS, ...QUESTS, ...GOAL_IDEAS, ...STARTERS].map(r => r[0]);
    o.t = known.find(t => t.includes('{') && fill(t) === o.t) || o.t;
  }
  return o;
}
function upsert(list, item) {
  if (!_own(_CLEAN, list) || !item) return _no();
  const i = _norm(list, item), d = today(), at = S[list].findIndex(x => x.id === i.id), old = at >= 0 ? S[list][at] : null;
  if (!i.t && !(old && item.t === undefined)) return _no('Give it a name first.');
  if (list === 'habits' && Array.isArray(i.days) && !i.days.length) return _no('Pick at least one day.');
  if (!i.t) i.t = old.t;
  return _act(d, true, () => {
    const id = old ? old.id : i.id && /^[\w:.-]{1,80}$/.test(i.id) && !(i.id in {}) ? i.id : uid(), raw = { ...old, ...i, id };
    if (list === 'habits') {
      // A habit added after the day is already good is a bonus today, and due from tomorrow.
      const st = dayState(d), wd = toDate(d).getDay();
      if (!old) raw.on = d;
      if ((!old || !old.days.includes(wd)) && (st.good || st.full)) raw.skip = d;
    }
    if (list === 'todos' && !old && !raw.q) { const q = S.quests[d] && S.quests[d].l.find(x => x.t === raw.t && !_questLog(x, d)); if (q) raw.q = q.id; }
    if (list === 'goals' && !old) raw.base = undefined;
    const next = _CLEAN[list](raw);
    if (old) S[list][at] = next; else S[list].push(next);
    if (next.pin) for (const t of S.treats) if (t !== next) delete t.pin;
    if (list === 'todos') for (const l of S.log) if (l.k === 'todo' && l.ref === id) { Object.assign(l, { t: next.t, c: next.c, x: l.low ? Math.min(RULES.lowXp, next.x) : next.x }); if (next.also) l.also = next.also; else delete l.also; }
    if (list === 'goals') {
      const r = _syncGoal(next, d);
      for (const x of r.days) _settle(x, false, false);
      return { base: r.base, days: [d], item: next, message: r.reached ? `Goal reached: ${fill(next.t)}.` : '' };
    }
    return { item: next };
  });
}
function removeItem(list, id) { // what was already done keeps its XP
  if (!_own(_CLEAN, list) || !S[list].some(x => x.id === id)) return _no();
  return { ..._act(today(), true, () => { S[list] = S[list].filter(x => x.id !== id); return {}; }), added: false };
}

/* ---------- Setup and profile ---------- */
function _profile(p) {
  if (p.name !== undefined) S.name = _name(p.name);
  const names = _obj(p.names);
  for (const k of ['kid', 'partner', 'dog']) if (names[k] !== undefined) S.names[k] = _name(names[k]);
  if (p.kidAge !== undefined) S.kidAge = ['little', 'kid', 'teen'].includes(p.kidAge) ? p.kidAge : '';
  const dog = _obj(p.dog), opts = _obj(p.opts);
  for (const k of ['coat', 'ears', 'tail']) if (dog[k] !== undefined) S.dog[k] = _int(dog[k], 0, 20, 0);
  if (dog.hidden !== undefined) S.dog.hidden = !!dog.hidden;
  for (const k of ['sound', 'haptics']) if (opts[k] !== undefined) S.opts[k] = !!opts[k];
}
function setProfile(p) { return _act(today(), false, () => { _profile(_obj(p)); return { days: [] }; }); }
function finishSetup(p = {}) { // habits: ids or indexes from startersList(), or habit objects
  return _act(today(), false, () => {
    _profile(p);
    if (Array.isArray(p.habits)) {
      const list = _allStarters();
      S.habits = p.habits.map(h => {
        const s = typeof h === 'object' ? h && { ..._norm('habits', h), id: h.id && !/^s\d+$/.test(h.id) ? h.id : uid() } : list[+String(h).replace(/^s/, '')];
        return s && _CLEAN.habits(typeof h === 'object' ? s : { id: uid(), t: s.raw, c: s.cat, x: s.xp, days: s.days, p: s.p, n: s.n, m: s.m, also: s.also });
      }).filter(Boolean).map(h => ({ ...h, on: today() }));
    }
    if (!S.log.length) S.since = today();
    // Quests picked before the names and age were known are picked again.
    const q = S.quests[today()];
    if (q && !q.swap && !q.l.some(i => _questLog(i, today()))) delete S.quests[today()];
    S.started = true;
    return { days: [] };
  });
}
const _allStarters = () => STARTERS.map(([t, c, x, days, on, m, o = {}], i) => ({ id: 's' + i, index: i, title: fill(t), raw: t, cat: c, xp: x, days: [...days], on: !!on, m: m || '', mini: m ? fill(m) : '', group: o.g || '', p: o.p || '', n: o.n || 1, also: o.also || [], opt: o }));
const startersList = () => _allStarters().filter(s => _fits(s.opt));
function ideasList() {
  const closed = new Set(S.log.filter(l => l.k === 'todo' && l.d !== today()).map(l => l.ref)), done = new Set(S.log.filter(l => l.k === 'todo' && l.d === today()).map(l => l.ref));
  const open = new Map(S.todos.filter(t => !closed.has(t.id)).map(t => [t.t, t.id])), day = WORKDAYS.includes(new Date(toDate(today())).getDay()) ? 'work' : 'weekend';
  const show = (id, t, c, x, w, o, own) => ({ id, title: fill(t), raw: t, cat: c, xp: x, time: w, also: o.also || [], when: o.when || '', suits: !o.when || o.when === day, own, added: open.has(t), todoId: open.get(t) || null, done: done.has(open.get(t)) });
  return [...S.ideas.map(i => show(i.id, i.t, i.c, i.x, i.w, i, true)), ...IDEAS.filter(i => _fits(i[4])).map(([t, c, x, w, o]) => show(_tid('i', t), t, c, x, w, o || {}, false))];
}
const goalIdeasList = () => GOAL_IDEAS.filter(g => _fits(g[4]) && !S.goals.some(x => x.t === g[0])).map(([t, c, n, x]) => ({ id: _tid('g', t), title: fill(t), raw: t, cat: c, n, xp: x }));

/* ---------- Levels, dog, looking back ---------- */
function unlocksInfo() {
  const lv = Math.max(levelInfo().level, 1), all = _unlocks();
  return { owned: all.filter(u => u.level <= lv), next: all.filter(u => u.level > lv).sort((a, b) => a.level - b.level)[0] || null, all };
}
function starsInfo() { const n = Math.max(0, levelInfo().level - 20); return { n, constellations: Math.floor(n / 7), inNext: n % 7, toNext: 7 - n % 7 }; }
function dogInfo() {
  const good = streakInfo().goodDays, next = RULES.tricks.find(t => t[1] > good);
  return { good, size: good >= 30 ? 2 : good >= 10 ? 1 : 0, tricks: RULES.tricks.filter(t => t[1] <= good).map(t => t[0]), next: next ? { id: next[0], at: next[1], left: next[1] - good } : null };
}
function recapInfo(again = false) {
  _snap();
  const m = monday(today()), from = addDays(m, -7), to = addDays(m, -1);
  if (!again && S.seen.recap === m) return null;
  const all = acts(), list = all.filter(l => l.d >= from && l.d <= to);
  if (!list.length) return null;
  const counts = dayCounts(), was = _areaCounts(all.filter(l => l.d < from)), now = _areaCounts(all.filter(l => l.d <= to)), stages = [];
  for (const c of Object.keys(CATS)) for (let s = _stageOf(was[c] || 0) + 1; s <= _stageOf(now[c] || 0); s++) stages.push({ cat: c, stage: s, text: _stageText(c, s) });
  // Only ever compared with his own weeks, and only when this one was the best.
  const weeks = {};
  for (const l of all) if (l.d < from) { const w = weeks[monday(l.d)] ||= { all: 0 }; w.all++; for (const c of _credits(l)) w[c] = (w[c] || 0) + 1; }
  const past = Object.values(weeks), mine = _areaCounts(list);
  let best = '';
  if (past.length >= 2) {
    if (past.every(w => w.all < list.length)) best = 'Your fullest week yet.';
    else for (const c of Object.keys(CATS)) if (!best && mine[c] >= 3 && past.every(w => (w[c] || 0) < mine[c])) best = `Your best ${CATS[c].name.toLowerCase()} week yet.`;
  }
  const top = Object.keys(mine).sort((a, b) => mine[b] - mine[a])[0];
  return {
    monday: from, from, to, things: list.length, goodDays: Object.keys(counts).filter(d => d >= from && d <= to && _good(d, counts)).length,
    xp: S.log.filter(l => l.d >= from && l.d <= to).reduce((a, l) => a + l.x, 0), stages, best, top: { cat: top, n: mine[top] }, week: !!_weekWon(from),
    moments: S.moments.filter(x => x.d >= from && x.d <= to)
  };
}
function markRecap() { S.seen.recap = monday(today()); return save(); }
function backupDue() { // about once a month, once there is something to lose
  const last = [S.lastBackup, S.seen.backupAsk || '', S.since].filter(_day).sort().pop();
  return acts().length >= 20 && !!last && _diff(last, today()) >= 30;
}
function markBackup() { S.lastBackup = today(); return save(); }
function snoozeBackup() { S.seen.backupAsk = today(); return save(); }

_boot();
