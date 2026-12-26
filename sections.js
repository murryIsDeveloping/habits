'use strict';
// Fitness, Romance, and Family and friends. app.js passes in the helpers it needs.
function makeSections({ $, esc, say, ico, dot, bar, plural, still, render, after, openSheet, closeSheet, armed, smallHead, sheet }) {
  const LIST = {
    fitness: { name: 'Fitness', line: '20 minutes at home, no gear', c: 'move' },
    romance: { name: 'Romance', line: 'Small things that keep love strong', c: 'partner' },
    people: { name: 'Family and friends', line: 'Time and attention for your people', c: 'family' }
  };
  const PLACES = { home: 'At home', out: 'Going out' }, EVERY = [[14, 'Every fortnight'], [30, 'Every month'], [90, 'Every few months']];
  let open = '', place = 'home';
  const at = { romance: Math.floor(Math.random() * QUESTIONS.romance.length), family: Math.floor(Math.random() * QUESTIONS.family.length), home: 0, out: 0 };

  /* ---------- Shared bits ---------- */
  const back = '<div class="btns backrow"><button class="btn tiny" data-act="section" data-v="">' + ico('left') + 'All ideas</button></div>';
  const tiles = () => `<div class="tiles">${Object.entries(LIST).map(([k, s]) => `<button class="tile" data-act="section" data-v="${k}" data-key="tile-${k}">${dot(s.c)}<b>${s.name}</b></button>`).join('')}</div>`;
  const loggedToday = t => S.log.some(l => l.k === 'todo' && l.ref === t.id && l.d === today());
  const onList = text => S.todos.find(t => t.t === text && (loggedToday(t) || !S.log.some(l => l.k === 'todo' && l.ref === t.id)));
  function line(text, xp, c) {
    const t = onList(text), name = say(text);
    return `<li class="row idea" data-key="try-${esc(text)}"><span class="txt"><b>${name}</b><small>+${xp} XP</small></span>${t && loggedToday(t) ? '<span class="tag">Done</span>'
      : `<button class="btn tiny ${t ? 'on' : ''}" data-act="tryline" data-t="${esc(text)}" data-x="${xp}" data-c="${c}" aria-label="${t ? 'Remove from' : 'Add to'} today: ${name}">${t ? 'Added' : 'Add'}</button>`}</li>`;
  }
  const guideRows = list => `<div class="slims">${list.map(g => `<button class="slim" data-act="guide" data-id="${g.id}" data-key="g-${g.id}">${dot(g.c)}<span class="txt"><b>${g.name}</b></span>${ico('right')}</button>`).join('')}</div>`;
  const allGuides = () => Object.values(GUIDES).flat();
  const guideBody = g => `<p class="lead">${esc(g.text)}</p><h3>Try one</h3><ul class="rows">${g.try.map(([t, x]) => line(t, x, g.c)).join('')}</ul>`;
  let guideOpen = '';
  const ask = (k, title) => `<div class="card asker" data-key="ask-${k}"><h3>${title}</h3><p class="q">${esc(QUESTIONS[k][at[k]])}</p><div class="btns"><button class="btn" data-act="nextq" data-v="${k}">${ico('shuffle')}Another</button></div></div>`;

  /* ---------- Fitness ---------- */
  const level = () => clamp(Number(S.seen.fit) || 0, 0, FIT_LEVELS.length - 1);
  const count = w => Number(S.seen['wo_' + w.id]) || 0, last = w => String(S.seen['wl_' + w.id] || '');
  const nextUp = () => [...WORKOUTS].filter(w => w.id !== 'kid').sort((a, b) => last(a).localeCompare(last(b)))[0]; // longest ago first
  function viewFitness() {
    const n = nextUp(), done = WORKOUTS.some(w => last(w) === today());
    return `<section data-key="fit">${back}
      <div class="card pick" data-key="pick"><div class="figbox">${figure(n.moves[0], true)}</div><div><h2>${done ? 'Done for today' : say(n.name)}</h2><p>${done ? `Nice work. Next time: ${say(n.name).toLowerCase()}.` : n.about}</p></div>
        ${done ? '' : `<div class="btns"><button class="btn main" data-act="workout" data-id="${n.id}">Start, 20 min</button><button class="btn" data-act="woinfo" data-id="${n.id}">See the moves</button></div>`}</div>
      <h3 id="fitlv">How hard today?</h3><div class="chips wrap" role="group" aria-labelledby="fitlv">${FIT_LEVELS.map(([s, name], i) => `<button class="chip" data-act="fitlevel" data-v="${i}" aria-pressed="${i === level()}">${name}</button>`).join('')}</div>
      <p class="note">${FIT_LEVELS[level()][0]} seconds of work, ${60 - FIT_LEVELS[level()][0]} seconds of rest.</p>
      <h3>All workouts</h3><div class="slims">${WORKOUTS.map(w => `<button class="slim" data-act="woinfo" data-id="${w.id}" data-key="w-${w.id}">${dot(w.c)}<span class="txt"><b>${say(w.name)}</b><small>${w.about}${count(w) ? ` Done ${plural(count(w), 'time')}.` : ''}</small></span>${ico('right')}</button>`).join('')}</div>
      <p class="note">Two or three of these a week, with a rest day between, is plenty. Stop if something hurts. If you have an injury or a health condition, check with your doctor first.</p>
      <div class="btns"><button class="btn" data-act="ideasfor" data-v="move">More ways to move</button></div></section>`;
  }
  function infoSheet(id) {
    const w = WORKOUTS.find(x => x.id === id);
    openSheet(say(w.name), `<p class="muted">${w.about} Warm up for 3 minutes, do these five moves three times, then stretch for 2.</p>
      <div class="btns"><button class="btn main" data-act="workout" data-id="${id}">Start, 20 min</button></div>
      <ul class="moves">${w.moves.map(m => `<li><div class="figbox">${figure(m)}</div><div><b>${MOVES[m].name}</b><p>${MOVES[m].how}</p><p><b>Easier:</b> ${MOVES[m].easy}</p></div></li>`).join('')}</ul>`);
  }

  // Draws a stick figure. It moves between two poses unless reduced motion is on or `flat` is set.
  function figure(id, flat) {
    const m = MOVES[id], P = m.poses.map(p => {
      const [a, arm = '', leg = '', arm2 = '', leg2 = ''] = p.split('/').map(s => s.trim()), [head, s, h] = a.split(' ');
      return { head: head.split(','), body: `${s} ${h}`, arm: `${s} ${arm}`, leg: `${h} ${leg}`, arm2: `${s} ${arm2 || arm}`, leg2: `${h} ${leg2 || leg}` };
    });
    const A = P[0], B = P[1], move = B && !flat && !still(), Z = flat && B ? B : A, dur = m.quick ? '0.9s' : '2.6s';
    const ease = 'calcMode="spline" keyTimes="0;.5;1" keySplines=".4 0 .6 1;.4 0 .6 1" repeatCount="indefinite"';
    const anim = (name, a, b) => move && a !== b ? `<animate attributeName="${name}" values="${a};${b};${a}" dur="${dur}" ${ease}/>` : '';
    const limb = (k, cls) => `<polyline class="${cls}" points="${Z[k]}">${anim('points', A[k], (B || A)[k])}</polyline>`;
    const prop = m.prop === 'chair' ? '<path class="prop" d="M22 46h17M24 46v17M37 46v17M22 46V26"/>' : m.prop === 'wall' ? '<path class="prop" d="M34 4v59"/>' : '';
    return `<svg class="fig" viewBox="0 0 100 70" aria-hidden="true"><path class="floor" d="M4 66h92"/>${prop}${limb('arm2', 'far')}${limb('leg2', 'far')}${limb('body', 'near')}${limb('leg', 'near')}${limb('arm', 'near')}
      <circle class="skull" cx="${Z.head[0]}" cy="${Z.head[1]}" r="5">${anim('cx', A.head[0], (B || A).head[0])}${anim('cy', A.head[1], (B || A).head[1])}</circle></svg>`;
  }

  /* ---------- The workout player ---------- */
  const box = document.createElement('dialog');
  box.id = 'workout'; document.body.append(box);
  let run = null, timer = 0, lock = null;
  function plan(w) {
    const on = FIT_LEVELS[level()][0], P = [];
    for (const m of WARMUP) P.push({ m, s: 30, k: 'Warm up' });
    for (let r = 1; r <= 3; r++) for (const m of w.moves) P.push({ m, s: on, k: `Round ${r} of 3`, work: 1 }, { m: '', s: 60 - on, k: 'Rest' });
    for (const m of w.cool) P.push({ m, s: 30, k: 'Stretch' });
    P.forEach((p, i) => { p.next = (P.slice(i + 1).find(x => x.m) || {}).m || ''; });
    return P;
  }
  function start(id) {
    const w = WORKOUTS.find(x => x.id === id);
    if (sheet.open) closeSheet();
    run = { w, P: plan(w), i: 0, left: 0, spent: 0, paused: false, t: Date.now(), said: 0 };
    run.left = run.P[0].s;
    box.showModal(); stage(); hold();
    clearInterval(timer); timer = setInterval(tick, 200);
  }
  async function hold() { // keeps the screen on where the phone allows it
    try { if (navigator.wakeLock && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); if (!run) lock.release(); } } catch (e) { lock = null; }
  }
  function stop() { clearInterval(timer); run = null; if (lock) lock.release().catch(() => {}); if (window.speechSynthesis) speechSynthesis.cancel(); }
  function talk(text) {
    if (!S.seen.fitVoice || !window.speechSynthesis) return;
    speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }
  function stage(quiet) {
    const p = run.P[run.i], show = p.m || p.next, m = MOVES[show], rest = !p.m;
    run.said = Math.ceil(run.left);
    box.className = rest ? 'rest' : '';
    box.innerHTML = `<div class="wo-top"><button class="btn tiny" data-act="woquit">Finish early</button><span>${p.k}</span><button class="btn tiny" data-act="wovoice" aria-pressed="${!!S.seen.fitVoice}">Voice ${S.seen.fitVoice ? 'on' : 'off'}</button></div>
      <div class="wo-fig">${figure(show)}</div>
      <h2 tabindex="-1" autofocus>${rest ? `Rest. Next: ${m.name.toLowerCase()}` : m.name}</h2><p class="wo-how">${m.how}${p.work && m.easy ? ` <span>Easier: ${m.easy}</span>` : ''}</p>
      <div class="wo-time" role="timer"></div><p class="wo-side" id="woside"></p>
      <div class="wo-bar">${bar(run.i, run.P.length)}</div>
      <div class="wo-btns"><button class="icon ring" data-act="woback" aria-label="Back" ${run.i ? '' : 'disabled'}>${ico('left')}</button><button class="btn main" data-act="wopause">${run.paused ? 'Carry on' : 'Pause'}</button><button class="icon ring" data-act="woskip" aria-label="Skip">${ico('right')}</button></div>`;
    clock();
    if (!quiet) { FX.cue(!rest); talk(rest ? `Rest. Next, ${m.name}` : m.name); }
  }
  function clock() {
    const p = run.P[run.i], n = Math.max(0, Math.ceil(run.left)), el = $('.wo-time', box), side = $('#woside', box);
    if (el.textContent !== String(n)) el.textContent = n;
    const swap = p.m && MOVES[p.m].sides ? (run.left > p.s / 2 ? 'First side' : 'Swap sides') : '';
    if (side.textContent !== swap) { side.textContent = swap; if (swap === 'Swap sides') { FX.cue(true); talk(swap); } }
  }
  function tick() {
    if (!run) return;
    const now = Date.now(), dt = Math.min(2, (now - run.t) / 1000);
    run.t = now;
    if (run.paused) return;
    run.left -= dt; run.spent += dt;
    const n = Math.ceil(run.left);
    if (n < run.said && n > 0 && n <= 3) FX.cue(false);
    run.said = n;
    if (run.left <= 0) go(1); else clock();
  }
  function go(by) {
    if (run.i + by >= run.P.length) return finish(true);
    run.i = Math.max(0, run.i + by); run.left = run.P[run.i].s;
    const focus = document.activeElement && document.activeElement.dataset.act;
    stage();
    const same = focus && $(`[data-act=${focus}]:not(:disabled)`, box);
    if (same) same.focus();
  }
  function pause(on) {
    if (!run || run.paused === on) return;
    run.paused = on; run.t = Date.now();
    $('[data-act=wopause]', box).textContent = on ? 'Carry on' : 'Pause';
    const f = $('.wo-fig svg', box); if (f && f.pauseAnimations) on ? f.pauseAnimations() : f.unpauseAnimations();
    if (!on) hold();
  }
  function finish(whole) {
    const w = run.w, mins = Math.round(run.spent / 60);
    stop();
    whole = whole && mins >= 10; // skipping most of it counts as a short one
    if (!whole && mins < 2) { box.close(); render(); return; }
    // If "exercise" is already on today's list, this ticks that instead of counting the same effort twice.
    const habit = whole && w.c === 'move' && rowsFor(today()).find(r => r.kind === 'habit' && r.cat === 'move' && !r.done && !(r.n > 1) && /workout|strength|exercise|train/i.test(r.title));
    if (whole) { S.seen['wo_' + w.id] = count(w) + 1; S.seen['wl_' + w.id] = today(); save(); }
    const o = habit ? toggleItem('habit', habit.id, today()) : logPast({ t: whole ? `${w.name}, 20 minutes` : `Short workout, ${plural(mins, 'minute')}`, c: w.c, x: whole ? 30 : 10, also: w.also }, today());
    box.close();
    if (o && o.ok !== false && !o.message) o.message = habit ? `Workout done. Ticked "${habit.title}"` : `Workout done, +${o.base || (whole ? 30 : 10)} XP`;
    if (o) o.day = o.day || today();
    after(o);
  }
  box.addEventListener('cancel', e => { e.preventDefault(); pause(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); }); // a locked phone pauses, it does not skip ahead

  /* ---------- Romance, family and friends ---------- */
  function dateCard() {
    const L = DATES.filter(d => d[2] === place), [t, x] = L[at[place] % L.length];
    return `<div class="card" data-key="date"><h3>Date idea</h3><div class="chips wrap">${Object.entries(PLACES).map(([k, n]) => `<button class="chip" data-act="dateplace" data-v="${k}" aria-pressed="${k === place}">${n}</button>`).join('')}</div>
      <ul class="rows">${line(t, x, 'partner')}</ul><div class="btns"><button class="btn" data-act="nextdate">${ico('shuffle')}Another</button></div></div>`;
  }
  const viewRomance = () => `<section data-key="rom">${back}${ask('romance', 'Ask tonight')}${dateCard()}</section>
    <section data-key="romg"><h2>What helps</h2>${guideRows(GUIDES.romance)}<div class="btns"><button class="btn" data-act="ideasfor" data-v="partner">All partner ideas</button></div></section>`;
  const ago = d => {
    if (!d) return 'Say hello when you get a moment';
    const n = Math.round((toDate(today()) - toDate(d)) / 864e5);
    return n < 1 ? 'Caught up today' : n === 1 ? 'Caught up yesterday' : n < 14 ? `Caught up ${n} days ago` : n < 60 ? `Caught up ${Math.round(n / 7)} weeks ago` : `Caught up ${Math.round(n / 30)} months ago`;
  };
  const wait = m => m.last ? (toDate(today()) - toDate(m.last)) / 864e5 / m.every : 2; // 1 means it is about time
  const viewPeople = () => {
    const M = [...S.mates].sort((a, b) => wait(b) - wait(a));
    return `<section data-key="fam">${back}<h2>Family</h2>${ask('family', 'Ask over dinner')}<div class="gap"></div>${guideRows(GUIDES.family)}<div class="btns"><button class="btn" data-act="ideasfor" data-v="family">All family ideas</button></div></section>
    <section data-key="mates"><h2>Keep in touch</h2><p class="muted">${M.length ? 'Whoever has waited longest is at the top.' : 'Add a few people you would hate to lose touch with. It stays on this phone.'}</p>
      ${M.length ? `<ul class="rows">${M.map(m => `<li class="row idea" data-key="m-${esc(m.id)}"><span class="txt"><b>${esc(m.name)}</b><small>${ago(m.last)}</small></span>
        <button class="icon" data-act="mate" data-id="${esc(m.id)}" aria-label="Edit ${esc(m.name)}">${ico('more')}</button><button class="btn tiny ${m.last === today() ? 'on' : ''}" data-act="talked" data-id="${esc(m.id)}" aria-pressed="${m.last === today()}" aria-label="Caught up with ${esc(m.name)}">${m.last === today() ? 'Done' : 'Caught up'}</button></li>`).join('')}</ul>` : ''}
      <div class="btns"><button class="btn main" data-act="mate">${ico('plus')}Add someone</button></div></section>
    <section data-key="frg"><h2>Being a good friend</h2>${guideRows(GUIDES.friends)}<div class="btns"><button class="btn" data-act="ideasfor" data-v="friends">All friend ideas</button></div></section>`;
  };
  function mateSheet(id) {
    const m = S.mates.find(x => x.id === id) || { id: '', name: '', every: 30 };
    openSheet(m.id ? 'Edit' : 'Add someone', `<form id="mateform" data-id="${esc(m.id)}"><label class="field">Name<input name="name" maxlength="30" required autocomplete="off" autocapitalize="words" value="${esc(m.name)}"></label>
      <fieldset><legend>How often would you like to talk?</legend><div class="chips wrap">${EVERY.map(([v, l]) => `<label class="chip"><input type="radio" name="every" value="${v}" ${v === m.every ? 'checked' : ''}>${l}</label>`).join('')}</div></fieldset>
      <div class="btns"><button class="btn main" type="submit">${m.id ? 'Save' : 'Add'}</button>${m.id ? `<button class="btn danger" type="button" data-act="matedel" data-id="${esc(m.id)}">Remove</button>` : ''}</div></form>`);
  }
  document.addEventListener('submit', e => {
    if (e.target.id !== 'mateform') return;
    e.preventDefault(); e.stopPropagation();
    const f = new FormData(e.target);
    if (!saveMate({ id: e.target.dataset.id, name: f.get('name'), every: +f.get('every') })) return;
    closeSheet(); render();
  }, true);

  const views = { fitness: viewFitness, romance: viewRomance, people: viewPeople };
  const show = v => { open = v; if (sheet.open) closeSheet(); render(); scrollTo(0, 0); const h = $('#view [data-home]'); if (h) h.focus({ preventScroll: true }); };
  return {
    tiles, start, close: () => { open = ''; },
    view: () => open ? smallHead(LIST[open].name, LIST[open].line) + views[open]() : '',
    ACT: {
      section: b => show(b.v),
      guide: b => { guideOpen = b.id; const g = allGuides().find(x => x.id === b.id); openSheet(g.name, `<div id="guide">${guideBody(g)}</div>`); },
      tryline: b => {
        const t = onList(b.t), o = t ? removeItem('todos', t.id) : upsert('todos', { t: b.t, c: b.c, x: +b.x });
        after(o);
        const g = $('#guide', sheet);
        if (sheet.open && g) { g.innerHTML = guideBody(allGuides().find(x => x.id === guideOpen)); const n = [...g.querySelectorAll('[data-act=tryline]')].find(x => x.dataset.t === b.t); if (n) n.focus(); }
      },
      nextq: b => { at[b.v] = (at[b.v] + 1) % QUESTIONS[b.v].length; render(); },
      nextdate: () => { at[place]++; render(); }, dateplace: b => { place = b.v; render(); },
      mate: b => mateSheet(b.id), matedel: (b, el) => { if (armed(el, 'Tap again to remove')) { removeMate(b.id); closeSheet(); render(); } },
      talked: (b, el) => after(talkedTo(b.id), el),
      fitlevel: b => { S.seen.fit = +b.v; save(); render(); }, woinfo: b => infoSheet(b.id), workout: b => start(b.id),
      wopause: () => pause(!run.paused), woskip: () => go(1), woback: () => go(-1),
      wovoice: (b, el) => { S.seen.fitVoice = !S.seen.fitVoice; save(); el.textContent = `Voice ${S.seen.fitVoice ? 'on' : 'off'}`; el.setAttribute('aria-pressed', !!S.seen.fitVoice); if (!S.seen.fitVoice && window.speechSynthesis) speechSynthesis.cancel(); else talk('Voice on'); },
      woquit: (b, el) => { pause(true); if (armed(el, 'Tap to finish')) finish(false); }
    }
  };
}
