// Sound, touch and motion. Nothing here is needed for the app to work, so nothing here may throw.
const FX = (() => {
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880];  // C D E G A
  const COLORS = ['#ffc53a', '#f08c69', '#ec76a6', '#79c25d', '#4fb0d6', '#9474dc'];
  let ac = null, out = null;

  const opt = k => typeof S === 'undefined' || !S || !S.opts || S.opts[k] !== false;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const safe = f => (...a) => { try { return f(...a); } catch (e) { /* effects are optional */ } };
  const buzz = p => { if (opt('haptics') && navigator.vibrate) navigator.vibrate(p); };

  function audio() {
    if (!opt('sound')) return null;
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { /* older iPhones */ }
      ac = new AC();
      const soft = ac.createDynamicsCompressor();
      out = ac.createGain(); out.connect(soft); soft.connect(ac.destination);
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    const h = new Date().getHours();
    out.gain.value = h >= 20 || h < 6 ? .5 : 1;
    return ac;
  }
  // A soft wooden pluck: a sine body with a quiet overtone that fades first.
  function note(freq, at = 0, len = .3, vol = .2) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + .005 + at;
    for (const [mul, v, l] of [[1, vol, len], [2, vol * .3, len * .6], [4, vol * .1, len * .25]]) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = mul === 1 ? 'triangle' : 'sine'; o.frequency.value = freq * mul;
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t + l);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + l + .03);
    }
  }
  const step = n => SCALE[n % 5] * 2 ** Math.floor(n / 5);
  const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  return {
    unlock: safe(() => { audio(); }),
    // The day is a tune: each tick is the next note up. After ten it stays in the top octave.
    tick: safe((nth = 1) => { const n = Math.max(0, nth - 1); note(step(n < 10 ? n : 5 + n % 5)); buzz(15); }),
    // Workout timer: a short blip counting down, a longer one to go.
    cue: safe(go => { note(go ? 1046.5 : 659.25, 0, go ? .5 : .14, .2); buzz(go ? 60 : 15); }),
    full: safe(() => { [0, 2, 3, 5].forEach((n, i) => note(step(n), i * .09, .5, .16)); [0, 2, 3, 5, 7].forEach(n => note(step(n), .42, 1.6, .1)); buzz([20, 60, 40]); }),
    chest: safe(big => {
      note(196, 0, .14, .2); note(261.63, .09, .16, .18);
      (big ? [2, 3, 5, 6, 7, 8, 10] : [2, 3, 5, 7]).forEach((n, i) => note(step(n), .24 + i * .075, .55, .14));
      buzz([20, 60, 40]);
    }),
    level: safe(() => { [[0, 0], [2, .11], [3, .22], [5, .33]].forEach(([n, t]) => note(step(n), t, .4, .18)); [3, 5, 7, 8].forEach(n => note(step(n), .52, 1.8, .11)); buzz([20, 50, 20, 50, 60]); }),

    flyXP: safe((from, to, text) => {
      if (!from || !to || still()) return;
      const [x, y] = centre(from), [u, v] = centre(to), el = document.createElement('div');
      el.className = 'a-fly'; el.textContent = text; el.setAttribute('aria-hidden', 'true');
      document.body.append(el);
      const at = (a, b, s) => `translate(${a}px, ${b}px) translate(-50%, -50%) scale(${s})`;
      const run = el.animate([
        { transform: at(x, y, .5), opacity: 0 },
        { transform: at(x, y - 26, 1.15), opacity: 1, offset: .25, easing: 'cubic-bezier(.5, 0, .7, .4)' },
        { transform: at(u, v, .5), opacity: .2 }], { duration: 680, easing: 'ease-out' });
      run.onfinish = run.oncancel = () => el.remove();
    }),
    countUp: safe((el, from, to) => {
      if (!el) return;
      if (el._a) cancelAnimationFrame(el._a);
      const show = n => { el.textContent = Math.round(n).toLocaleString(); };
      if (still() || from === to || document.hidden) return show(to);
      const t0 = performance.now(), ms = Math.min(900, 350 + Math.abs(to - from) * 6);
      const go = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); show(from + (to - from) * (1 - (1 - k) ** 3)); el._a = k < 1 ? requestAnimationFrame(go) : 0; };
      show(from); el._a = requestAnimationFrame(go);
    }),
    burst: safe(el => {
      if (!el || still()) return;
      const [x, y] = centre(el), box = document.createElement('div');
      box.setAttribute('aria-hidden', 'true'); document.body.append(box);
      for (let i = 0; i < 26; i++) {
        const b = document.createElement('i'), a = i / 26 * Math.PI * 2 + Math.random() * .3, r = 60 + Math.random() * 90;
        b.className = 'a-bit'; b.style.background = COLORS[i % COLORS.length]; box.append(b);
        const at = (d, dy, s) => `translate(${x + Math.cos(a) * d - 4}px, ${y + Math.sin(a) * d + dy - 4}px) rotate(${d * 3}deg) scale(${s})`;
        b.animate([{ transform: at(8, 0, .4), opacity: 1 }, { transform: at(r, -10, 1), opacity: 1, offset: .5 }, { transform: at(r * 1.15, 60, .5), opacity: 0 }],
          { duration: 800 + Math.random() * 300, easing: 'cubic-bezier(.1, .7, .4, 1)', fill: 'forwards' });
      }
      setTimeout(() => box.remove(), 1200);
    })
  };
})();
