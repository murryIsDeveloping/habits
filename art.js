// All the drawings: valley, dog, chest and finds. Every function returns an SVG string.
// Drawings use no ids, so any number of them can share a page. Light always comes from the right.
const { FINDS, FIND_SETS, LANDMARKS, UNLOCKS, DOG_OPTIONS, valleySVG, landmarkSVG, dogSVG, chestSVG, parcelSVG, findSVG, unlockSVG, ornamentSVG } = (() => {

/* ---------- Drawing helpers ---------- */
// A colour is a hex value or a palette name from art.css, which shifts with the time of day.
const c = n => n[0] === '#' || n === 'none' ? n : `var(--a-${n})`;
const op = o => o === undefined ? '' : ` opacity="${o}"`;
const P = (d, f, o) => `<path d="${d}" fill="${c(f)}"${op(o)}/>`;
const L = (d, s, w = 2, o) => `<path d="${d}" stroke="${c(s)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${op(o)}/>`;
const E = (x, y, rx, ry, f, o) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c(f)}"${op(o)}/>`;
const C = (x, y, r, f, o) => E(x, y, r, r, f, o);
const R = (x, y, w, h, f, r = 0, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c(f)}"${op(o)}/>`;
const G = (x, y, s, inner, cls, rot) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''}${s === 1 ? '' : ` scale(${s})`}"${cls ? ` class="${cls}"` : ''}>${inner}</g>`;
const K = (cls, inner) => `<g class="${cls}">${inner}</g>`;
const shade = (x, y, rx, ry = rx * .16) => E(x, y, rx, ry, '#0b2440', .17);
const glow = (x, y, r, f = '#ffd773') => K('a-glow', C(x, y, r, f, .2) + C(x, y, r * .58, f, .3));
const num = n => Math.round(n * 10) / 10;

const flower = (x, y, f, h = 5) => L(`M${x} ${y}v${-h}`, 'leafd', 1.1) + C(x - 1.5, y - h, 1.5, f) + C(x + 1.5, y - h, 1.5, f) + C(x, y - h - 1.5, 1.5, f) + C(x, y - h + 1.4, 1.5, f) + C(x, y - h, 1, 'gold');
const tuft = (x, y, f = 'meadd') => L(`M${x - 2.5} ${y}q-.5 -3 -1.8 -4M${x} ${y}v-5.5M${x + 2.5} ${y}q.5 -3 1.8 -4`, f, 1.1);
const pine = (x, y, s = 1) => G(x, y, s, shade(0, 0, 8) + R(-1.5, -5, 3, 5, 'barkd') + P('M0 -30L10 -4H-10z', 'pine') + P('M0 -30L10 -4H1z', 'pinel') + P('M0 -30L7 -16Q0 -13 -7 -16z', 'pinel') + P('M0 -30L-7 -16Q-3 -14 0 -14z', 'pine'));
const bush = (x, y, s = 1) => G(x, y, s, shade(0, 0, 11) + P('M-11 0C-14 -7 -8 -11 -5 -9C-3 -15 6 -14 6 -9C11 -11 14 -5 11 0z', 'leafd') + P('M-3 0C-4 -7 0 -10 3 -9C6 -13 13 -8 11 0z', 'leaf') + C(5, -8, 2.2, 'leafl'));
const round = (x, y, s = 1) => G(x, y, s, shade(0, 0, 9) + L('M0 0V-12', 'bark', 3) + C(-3, -18, 9, 'leafd') + C(3, -20, 9.5, 'leaf') + C(6, -24, 4, 'leafl'));
const BUNT = ['red', 'gold', 'teal', 'pink', 'white'];
function strung(x1, y1, x2, y2, sag, n, each) {
  let s = L(`M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}`, 'woodd', .9);
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n, u = 1 - t;
    s += each(num(u * u * x1 + 2 * u * t * (x1 + x2) / 2 + t * t * x2), num(u * u * y1 + 2 * u * t * ((y1 + y2) / 2 + sag * 2) + t * t * y2), i);
  }
  return s;
}
const bunting = (x1, y1, x2, y2, sag, n) => strung(x1, y1, x2, y2, sag, n, (x, y, i) => P(`M${x - 2.4} ${y}h4.8l-2.4 5.4z`, BUNT[i % 5]));
const bulbs = (x1, y1, x2, y2, sag, n) => strung(x1, y1, x2, y2, sag, n, (x, y) => glow(x, y + 2, 5) + C(x, y + 1.6, 1.6, '#ffe08a'));
const lantern = (x, y, r = 9) => glow(x, y, r) + R(x - 2.6, y - 3.5, 5.2, 7, '#ffd873', 1) + P(`M${x - 3.6} ${y - 3.2}h7.2l-2 -2.8h-3.2z`, 'ink') + R(x - 3.2, y + 3, 6.4, 1.5, 'ink', .7);
const post = (x, y, h) => R(x - 1, y - h, 2, h, 'ink', 1) + E(x, y, 3, 1.1, 'ink') + lantern(x, y - h - 3);
const flag = (x, y, f, s = 1) => G(x, y, s, K('a-wave', P('M0 0C5 -2.5 8 2.5 14 0V9C8 11.5 5 6.5 0 9z', f)));
const heart = (x, y, s, f) => G(x, y, s, P('M0 3.6C-6 -.4 -3.4 -4.4 0 -1.6C3.4 -4.4 6 -.4 0 3.6z', f));
const windw = (x, y, w, h) => R(x - 1, y - 1, w + 2, h + 2, 'white', 1) + R(x, y, w, h, 'win', .5) + L(`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`, 'white', .9);

/* ---------- Landmarks ----------
   Each draws around its own base point (0,0) and reads st(k, art): shown from stage k. */
const LM = {
  family(n, st) {
    if (n === 1) return st(1, shade(0, 0, 13) + E(0, 0, 11, 3.4, 'soil') + L('M7 0V-22', 'woodl', 1.8) + L('M0 0C-1 -12 1 -20 0 -31', 'bark', 2.6) + L('M0 -13Q4 -11 7 -14', 'red', 1.6)
      + P('M0 -20C-12 -18 -14 -25 -13 -29C-5 -30 0 -26 0 -20z', 'leaf') + P('M0 -24C11 -22 14 -29 13 -34C5 -35 0 -31 0 -24z', 'leafl') + P('M0 -28C-7 -31 -7 -38 -2 -43C4 -39 5 -33 0 -28z', 'leaf'));
    const trunk = shade(-4, 0, 34, 5) + P('M-19 0C-11 -4 -12 -26 -14 -42H4C2 -26 3 -5 12 0C2 2 -9 2 -19 0z', 'barkd') + P('M-5 1C-1 -10 -4 -26 -4 -42H4C2 -26 3 -5 12 0C6 1.4 1 1.4 -5 1z', 'bark') + L('M-10 -30C-20 -36 -28 -38 -37 -37', 'barkd', 4.5);
    const crown = P('M-44 -42C-52 -54 -42 -66 -34 -64C-34 -80 -16 -88 -6 -81C6 -90 24 -82 24 -69C36 -67 38 -50 28 -44C22 -38 10 -39 4 -42C-6 -36 -18 -37 -22 -41C-30 -36 -40 -37 -44 -42z', 'leafd')
      + P('M-24 -48C-32 -58 -22 -68 -15 -66C-13 -79 2 -82 9 -76C19 -78 26 -68 23 -62C33 -58 31 -46 22 -46C12 -42 2 -46 -3 -48C-10 -43 -20 -44 -24 -48z', 'leaf')
      + P('M2 -66C1 -75 13 -76 15 -69C22 -68 22 -60 15 -60C9 -57 2 -60 2 -66z', 'leafl') + C(-22, -70, 3.4, 'leaf') + C(-36, -55, 3, 'leaf') + C(-14, -57, 2.6, 'leafl') + C(25, -52, 2.4, 'leafl');
    const swing = G(-30, -38, 1, K('a-swing', L('M-5 0V26M5 0V26', 'woodl', 1.1) + R(-7.5, 25, 15, 3, 'red', 1.5)));
    const house = L('M31 0V-30M9 -30V-20', 'woodd', 2.6) + L('M14 0L15.5 -30M20.5 0L20.5 -30M14.3 -6H20.5M14.6 -12H20.5M15 -18H20.5M15.2 -24H20.5', 'woodl', 1.5)
      + R(4, -33, 32, 4, 'woodd', 1) + R(8, -52, 24, 19, 'wood') + R(8, -52, 6, 19, 'woodd') + L('M14 -47H32M14 -42H32M14 -37H32', 'woodd', .6, .6) + P('M4 -50L20 -64L36 -50z', 'roofd') + P('M12 -57L20 -64L36 -50H17z', 'roof')
      + P('M16 -33V-42a4 4 0 0 1 8 0V-33z', 'barkd') + L('M5 -33V-39M36 -33V-39M31 -39H36', 'woodl', 1.4);
    const slide = P('M33 -33C44 -32 44 -8 58 -3L57 1C38 -2 39 -24 32 -29z', 'gold') + L('M33 -34C45 -33 45 -9 59 -4', 'goldd', 1.8) + L('M20 -64V-80', 'woodl', 1.6) + flag(20.6, -80, 'red', .9) + L('M-6 -82V-94', 'woodl', 1.5) + flag(-5.4, -94, 'gold', .75);
    const party = R(26, -47, 4.5, 7, '#ffe08a', 1) + glow(28, -43, 10) + R(17.6, -44, 4.8, 5.5, '#ffe08a', 1) + glow(20, -41, 9) + bunting(-46, -30, -14, -34, 5, 6) + L('M-46 0V-31', 'woodl', 1.8) + bunting(-14, -34, 8, -34, 3, 4) + lantern(-24, -32, 8);
    return st(2, trunk + (n > 2 ? '' : crown) + swing) + (n > 2 ? st(3, crown + house) : '') + st(4, slide) + st(5, party);
  },

  // Drawn on the big hill, whose own shape is part of the land (see MOUND)
  move: (n, st) => st(1, P('M-34 2C-14 -8 26 -10 34 -20C40 -28 2 -34 -12 -42C-22 -49 14 -58 12 -66C11 -72 6 -76 6 -84L8.6 -84C9 -77 17 -72 17 -65C17 -55 -8 -50 -3 -44C6 -36 48 -31 43 -18C38 -6 6 -5 -14 3z', 'path') + P('M-34 2C-14 -8 26 -10 34 -20C36 -23 33 -26 28 -28C38 -25 45 -23 43 -18C38 -6 6 -5 -14 3z', '#fff', .16))
    + st(2, shade(-40, 2, 6, 1.4) + R(-41.5, -24, 3, 26, 'woodd', 1) + P('M-52 -23H-34L-30 -19.5L-34 -16H-52z', 'woodl') + P('M-30 -14H-46L-50 -10.7L-46 -7.5H-30z', 'wood') + L('M-48 -19.5H-37M-44 -10.7H-34', 'barkd', 1.2))
    + st(3, P('M22 -44C26 -36 14 -30 16 -22C18 -14 30 -10 30 3H40C38 -10 28 -16 26 -22C25 -30 34 -36 28 -45z', 'water') + L('M25 -40C27 -34 19 -29 21 -22C23 -15 34 -8 35 1', 'waterl', 1.3) + P('M4 -17Q22 -30 40 -21V-16Q22 -25 4 -12z', 'woodd') + L('M4 -17Q22 -30 40 -21', 'wood', 2.4) + L('M6 -18V-25M14 -22V-29M23 -24.5V-31M32 -23.5V-30M39 -21V-28', 'woodl', 1.6) + L('M6 -25Q22 -36 39 -28', 'woodl', 1.7))
    + st(4, G(-8, 4, 1, shade(-3, -84, 10, 1.8) + E(-3, -86, 8, 3.2, 'stoned') + E(-3, -90.5, 6.4, 2.8, 'stone') + E(-3.4, -94.6, 4.8, 2.4, 'stoned') + E(-2.6, -98, 3.4, 2, 'stonel') + E(4, -85, 3, 1.8, 'stonel')))
    + st(5, L('M9 -83V-116', 'woodl', 2) + C(9, -116.6, 1.7, 'gold') + flag(10, -115, 'red', 1.35)),

  health(n, st) {
    const row = (y, w, f) => [-3, -2, -1, 0, 1, 2, 3].map(i => f(i * w, y, i)).join('');
    const bed = shade(-2, 1, 43, 6) + P('M-32 -17H28L38 1H-42z', 'woodd') + P('M-30 -15.5H26L34 -1.4H-38z', 'soil') + L('M-33 -11.4H29M-35 -6.6H31.5', 'soild', 1.8) + R(-42, .4, 80, 3, 'wood', 1);
    const sprouts = row(-12, 8.4, (x, y) => P(`M${x} ${y}c-3 0 -4 -2 -4 -3.6c2.6 0 4 1.4 4 3.6c0 -2.2 1.4 -3.6 4 -3.6c0 1.6 -1 3.6 -4 3.6z`, 'leafl')) + row(-6, 9, (x, y) => P(`M${x} ${y}c-3 0 -4 -2 -4 -3.6c2.6 0 4 1.4 4 3.6c0 -2.2 1.4 -3.6 4 -3.6c0 1.6 -1 3.6 -4 3.6z`, 'leafl'));
    const veg = row(-11, 8.6, (x, y, i) => i % 2 ? L(`M${x} ${y}V${y - 15}`, 'woodl', 1.1) + P(`M${x - 4} ${y}c-2 -5 0 -12 4 -13c4 1 6 8 4 13z`, 'leaf') + C(x - 1.8, y - 4, 1.9, 'red') + C(x + 2, y - 7.6, 1.8, 'red') + C(x + 1.5, y - 2.5, 1.6, 'orange') : L(`M${x} ${y}q-1 -5 -4 -7M${x} ${y}v-8M${x} ${y}q1 -5 4 -7`, 'leafl', 1.6) + P(`M${x - 2} ${y - .6}h4l-2 3.6z`, 'orange'))
      + [-27, -8, 13].map(x => E(x, -4, 6, 4, 'leafd') + E(x + .8, -4.8, 4.4, 3, 'leaf') + E(x + 1.6, -5.3, 2.2, 1.6, 'leafl')).join('') + [2, 24].map(x => E(x, -4, 5.4, 4.2, 'orange') + E(x, -4, 2.3, 4.2, '#ffb25c', .7) + L(`M${x} -8q0 -2 2 -2.5`, 'leafd', 1.4)).join('');
    const tree = G(-31, -17, 1, shade(0, 0, 11) + L('M0 0C-1 -8 1 -13 0 -20', 'bark', 4) + P('M-15 -20C-20 -30 -12 -38 -7 -36C-3 -44 9 -43 10 -35C18 -34 19 -22 12 -18C4 -14 -10 -14 -15 -20z', 'leafd') + P('M-5 -22C-9 -30 -2 -36 3 -35C10 -39 17 -30 14 -25C15 -19 0 -17 -5 -22z', 'leaf') + C(9, -32, 2.8, 'leafl') + [[-9, -26], [-2, -32], [6, -24], [12, -28], [-3, -20]].map(([x, y]) => C(x, y, 2.2, 'red') + C(x + .7, y - .7, .7, '#fff', .6)).join(''));
    const house = G(17, -17, 1, shade(0, 0, 22, 3) + P('M-20 0V-17L-3 -31H14L22 -17V0z', 'glass', .85) + P('M-20 -17L-3 -31L-1 -17V0H-20z', 'win', .55) + R(-15, -9, 9, 2, 'woodd') + E(-12.5, -11, 3, 3, 'leaf') + E(-7, -11, 2.5, 3, 'leafl') + R(4, -8, 14, 2, 'woodd') + E(7, -10.6, 3, 3.4, 'leaf') + E(12, -11, 3, 4, 'leafl') + C(13, -12, 1.4, 'pink')
      + L('M-20 0V-17L-3 -31H14L22 -17V0zM-3 -31L-1 -17V0M-20 -17H22M10 -17V0M4 -31L10 -17M-10.5 -17V0', 'white', 1.6)) + glow(20, -28, 15);
    return st(5, house) + st(4, tree) + st(1, bed) + (n === 2 ? st(2, sprouts) : '') + st(3, veg);
  },

  mind(n, st) {
    const lib = G(0, -9, 1, shade(0, 0, 27, 4) + R(-23, -27, 46, 27, 'wall') + R(-23, -27, 11, 27, 'walld') + P('M-28 -26L0 -45L28 -26z', 'blued') + P('M-6 -41L0 -45L28 -26H4z', 'blue') + C(0, -33, 4.2, 'win') + L('M0 -36.5V-29.5M-3.6 -33H3.6', 'white', .8)
      + R(-5, -17, 10, 17, 'blued', 1) + C(3, -8, .8, 'gold') + windw(-18, -20, 8, 10) + windw(10, -20, 8, 10) + R(-9, -25.5, 18, 6.5, 'gold', 1) + P('M0 -20.3C-2 -21.4 -4.500 -21.4 -6.5 -20.6V-23.6C-4.500 -24.4 -2 -24.4 0 -23.2C2 -24.4 4.500 -24.4 6.5 -23.600V-20.600C4.500 -21.4 2 -21.4 0 -20.3z', 'white') + L('M0 -23V-20.600', 'blued', .8) + glow(-14, -15, 9) + glow(14, -15, 9));
    return st(4, lib) + st(1, shade(-2, 1, 18, 2.6) + L('M-14 0V-7M10 0V-7', 'ink', 2) + R(-18, -9, 32, 3.4, 'wood', 1.5) + R(-17, -19, 30, 3.4, 'woodl', 1.5) + R(-17, -14.4, 30, 3, 'wood', 1.4) + L('M-14 -8V-18M10 -8V-18', 'ink', 1.6) + (n < 3 ? G(-1, -9.4, 1, P('M0 0C-3 -1.6 -6 -1.6 -8 -.8V-4.8C-6 -5.6 -3 -5.6 0 -4C3 -5.6 6 -5.6 8 -4.8V-.8C6 -1.6 3 -1.6 0 0z', 'white') + L('M0 -4V0', 'stone', .8)) : ''))
      + st(2, post(-26, 1, 29))
      + st(3, shade(24, 2, 5, 1.2) + R(22.8, -14, 2.6, 16, 'woodd') + R(16, -29, 16, 15, 'red', 1) + R(17.8, -26, 12.4, 10, 'barkd') + ['gold', 'teal', 'white', 'pink', 'blue'].map((f, i) => R(18.2 + i * 2.35, -25 + i % 2, 2, 9 - i % 2, f, .3)).join('') + P('M13.5 -28L24 -35L34.5 -28z', 'redd') + P('M20 -32.3L24 -35L34.5 -28H24z', 'red'))
      + st(5, G(-9, 9, 1, shade(0, 0, 9, 1.8) + L('M0 -13L-7 0M0 -13L7 0M0 -13V-1', 'woodd', 1.8) + `<g transform="translate(0 -14) rotate(-36)">${R(-9, -3, 13, 6, 'purple', 1.5) + R(4, -3.8, 10, 7.6, 'gold', 1.5) + R(13, -4.4, 3, 8.8, 'goldd', 1) + R(-12, -1.8, 4, 3.6, 'ink', 1)}</g>`));
  },

  calm(n, st) {
    if (n === 1) return st(1, E(0, -2, 25, 6.5, 'mead3') + E(0, -2, 21, 5, 'waterd') + E(1, -1.6, 18, 3.8, 'water') + L('M-8 -3H2M4 -1H10', 'waterl', 1.2) + tuft(-23, 1, 'leafd') + tuft(22, 3, 'leafd'));
    const reed = (x, y, h) => L(`M${x} ${y}V${y - h}`, 'leafd', 1.5) + R(x - 1.5, y - h - 6, 3, 7.5, 'bark', 1.5) + L(`M${x + 1} ${y}q3 -5 5 -9M${x - 1} ${y}q-3 -5 -5 -8`, 'leaf', 1.5);
    const pad = (x, y, s) => E(x, y, 5 * s, 2 * s, 'leaf') + P(`M${x} ${y}l${5 * s} ${-1.8 * s}v${1.5 * s}z`, 'waterd');
    const lily = (x, y) => P(`M${x} ${y}c-5 0 -6 -3 -5.5 -4.6c1.5 0 2.5 .6 3 1.6c-.2 -2 1 -3.6 2.5 -4.6c1.5 1 2.7 2.6 2.5 4.6c.5 -1 1.5 -1.6 3 -1.6c.5 1.6 -.5 4.6 -5.5 4.6z`, 'pink') + P(`M${x} ${y}c-2 -2 -1.5 -4 0 -5.5c1.5 1.5 2 3.5 0 5.5z`, 'white');
    return st(2, E(0, -9, 50, 15.5, 'mead3') + P('M-46 -9C-46 -18 -24 -23 0 -22C26 -23 46 -18 46 -9C46 0 24 5 0 5C-26 5 -46 1 -46 -9z', 'waterd') + P('M-41 -8C-41 -15 -22 -19 2 -18.5C26 -19 43 -15 43 -8C43 -1 22 3 0 3C-24 3 -41 0 -41 -8z', 'water') + L('M-20 -14H-6M-2 -15.5H4M12 -3H26M-28 -4H-20', 'waterl', 1.4) + reed(-40, -10, 14) + reed(-35, -12, 20) + reed(-45, -7, 9) + E(42, -14, 5, 3.4, 'stone') + E(43, -15, 3.2, 1.8, 'stonel') + E(36, -17.5, 3.4, 2.2, 'stoned'))
      + st(3, L('M8 -1V-9M22 1V-7M18 -14V-9M30 -8V-12', 'woodd', 2.2) + P('M36 -1L30 7L5 -7.5L13 -13z', 'wood') + P('M30 7L5 -7.5V-5L29.5 9.4z', 'woodd') + L('M11 -4L19 -9.5M17 -.5L25 -6.5M23 3L31 -3.5', 'woodd', .9))
      + st(4, G(-14, -6, 1, E(0, 1, 16, 3, '#1b4f7a', .3) + L('M7 -4L17 3', 'woodl', 1.6) + E(17.5, 3.3, 2.6, 1.3, 'woodl') + P('M-16 -7C-6 -4.5 6 -4.5 15 -7C14 0 9 2 0 2C-9 2 -14 0 -16 -7z', 'redd') + P('M-2 2C-1 -2 -1 -4 -1 -5.2C5 -5.2 10 -5.8 15 -7C14 0 9 2 -2 2z', 'red') + P('M-16 -7C-6 -4.5 6 -4.5 15 -7C6 -9 -7 -9 -16 -7z', 'woodd') + L('M-6 -7V-5.4M4 -7V-5.4', 'woodl', 2), 'a-boat'))
      + st(5, pad(-30, -13, 1) + pad(-31, 0, 1.1) + pad(6, 1.5, 1) + pad(2, -14.5, .9) + pad(37, -9.5, .9) + lily(-30, -1) + lily(3, -15.5) + lily(37, -10.5)
        + [[-26, -30, 1], [-8, -36, 2], [14, -29, 1], [30, -34, 2], [40, -24, 1], [-42, -36, 2]].map(([x, y, k]) => K('a-fly' + k, glow(x, y, 5, '#f4f08a') + C(x, y, 1.3, '#fff6a8'))).join(''));
  },

  home(n, st) {
    const lamp = (x, y) => R(x - .7, y - 9, 1.4, 9, 'ink') + glow(x, y - 10.5, 8) + C(x, y - 10.5, 2.2, '#ffe08a') + R(x - 2, y - 13.5, 4, 1.5, 'ink', .6);
    return st(5, P('M-10 0C-10 7 -22 8 -20 19H-7C-11 10 0 8 1 0z', 'path') + L('M-9 4H-2M-15 8.5H-7M-18 13.5H-10', 'pathd', 1.2))
      + st(2, R(4, -57, 8, 18, 'stoned') + R(7.5, -57, 4.5, 18, 'stone') + R(2.5, -59, 11, 3.6, 'stonel', 1) + ["", " a-smoke2", " a-smoke3"].map((q, i) => G(8, -62, 1, K("a-smoke" + q, C(0, 0, 3.4 - i * .4, "cloud")))).join(""))
      + st(4, shade(28, 0, 18, 3) + P('M13 0V-22L28 -36L43 -22V0z', 'wall') + P('M13 0V-22L19 -27.6V0z', 'walld') + L('M10 -19L28 -36.5L46 -19', 'roofd', 5) + L('M28 -36.5L46 -19', 'roof', 5) + windw(24, -17, 10, 9) + C(29, -25, 2.6, 'win') + glow(29, -12, 11) + R(23, -7, 12, 2.6, 'woodd', .6) + C(25.5, -8, 1.6, 'pink') + C(29, -8.4, 1.6, 'red') + C(32.5, -8, 1.6, 'pink'))
      + st(1, shade(-5, 0, 27, 4) + R(-27, -25, 44, 25, n > 1 ? 'wall' : 'woodl') + R(-27, -25, 8, 25, n > 1 ? 'walld' : 'wood') + (n > 1 ? '' : L('M-19 -19H17M-19 -13H17M-19 -7H17', 'wood', .8)) + P('M-33 -23L-24 -44H12L22 -23z', 'roofd') + P('M-22 -25.5L-14 -44H12L22 -23H-20z', 'roof') + L('M-12 -38H9M-15 -31.5H12', 'roofd', 1, .55)
        + P('M-11 0V-13a4.5 4.5 0 0 1 9 0V0z', 'teald') + C(-4, -7, .9, 'gold') + windw(4, -17, 9, 9) + windw(-23.5, -17, 7, 9) + glow(8.5, -12, 10))
      + st(3, P('M-20 -1H4L7 3H-23z', 'woodl') + R(-23, 3, 30, 2.4, 'woodd', .5) + L('M-19 0V-19M3 0V-19', 'white', 2) + P('M-24 -17L-19 -25H4L9 -17z', 'blued') + P('M-12 -17L-8 -25H4L9 -17z', 'blue') + glow(-7, -12, 8) + C(-14, -14, 1.5, '#ffe08a'))
      + st(5, lamp(-26, 11) + lamp(2, 13) + lamp(-31, 20) + lamp(-2, 21) + flower(9, 7, 'pink') + flower(13, 9, 'gold') + flower(17, 6, 'pink') + flower(-33, 7, 'red') + flower(-37, 9, 'white') + G(28, 4, .75, bush(0, 0)) + G(39, 4, .65, bush(0, 0)));
  },

  friends(n, st) {
    const stones = [[-10, -2], [-5, .8], [1, 1.7], [7, .8], [11, -2]];
    const logs = G(-26, -1, 1, shade(0, 1, 11, 2) + R(-10, -8, 18, 8, 'bark', 4) + E(8, -4, 3.2, 4, 'woodl') + E(8, -4, 1.5, 2, 'wood')) + G(25, -1, 1, shade(0, 1, 11, 2) + R(-8, -8, 18, 8, 'bark', 4) + E(-8, -4, 3.2, 4, 'woodl') + E(-8, -4, 1.5, 2, 'wood'));
    const table = G(0, -19, 1, shade(0, 1, 32, 3) + L('M-24 0L-20 -10M24 0L20 -10', 'woodd', 2.6) + R(-30, -4.5, 60, 3, 'wood', 1) + R(-29, -13, 58, 4, 'woodl', 1.5) + P('M-14 -13H14V-6L10 -8L6 -6L2 -8L-2 -6L-6 -8L-10 -6L-14 -8z', 'white') + P('M-14 -13H14V-10H-14z', 'red', .85) + E(-22, -14.5, 4.5, 2.2, 'gold') + P('M-26 -15h8c0 -4 -8 -4 -8 0z', 'orange') + R(-5, -19, 3.4, 6, 'teal', 1) + R(-4.2, -21, 1.8, 2.5, 'teal') + E(5, -14.5, 5, 1.8, 'cloud') + C(3.5, -16, 1.8, 'red') + C(6.5, -16, 1.8, 'lime') + C(5, -17.5, 1.7, 'purple') + R(17, -17.5, 3, 4.5, 'glass', .5) + R(22, -17.5, 3, 4.5, 'glass', .5) + R(17, -15.5, 3, 2.5, 'pink', .5) + R(22, -15.5, 3, 2.5, 'gold', .5));
    return st(5, L('M-40 -8V-50M40 -8V-50', 'woodd', 2.4) + bulbs(-40, -49, 0, -48, 6, 6) + bulbs(0, -48, 40, -49, 6, 6) + L('M0 -20V-49', 'woodd', 2) + flag(.8, -58, 'pink', .7) + L('M0 -48V-58', 'woodd', 1.6)) + st(4, table)
      + st(1, shade(0, 0, 16, 4.5) + E(0, -1.5, 13, 4.2, 'soild') + E(0, -2, 9, 2.5, '#3b2c33', .6) + [[-9, -4], [-3, -5.3], [4, -5.3], [10, -4]].map(([x, y]) => E(x, y, 3.2, 2.2, 'stoned')).join(''))
      + st(2, glow(0, -9, 24, '#ff9d4a') + L('M-8 0L7 -5M8 0L-7 -5', 'barkd', 3.4) + K('a-flame', P('M-8 -3C-11 -11 -4 -13 -4 -20C2 -18 1 -13 3 -12C5 -13 5 -16 5 -17C10 -12 10 -6 8 -3C4 0 -4 0 -8 -3z', 'orange') + P('M-4.5 -3C-6 -8 -1 -9 -1 -14C3 -11 6 -7 4 -3C2 -1 -2 -1 -4.5 -3z', '#ffd85a')))
      + st(1, stones.map(([x, y], i) => E(x, y, 3.6, 2.6, i % 2 ? 'stone' : 'stonel')).join('')) + st(3, logs);
  },

  partner(n, st) {
    const rose = (x, y, r = 2.1) => C(x, y, r, 'pink') + C(x + .4, y - .4, r * .45, 'pinkd');
    const vine = L('M-22 0C-26 -14 -18 -24 -22 -40C-8 -46 8 -46 22 -40', 'leafd', 4) + L('M22 -2C26 -12 19 -20 22 -40', 'leafd', 3.6) + [[-23, -10], [-21, -20], [-22, -31], [-19, -41], [-10, -44], [0, -45], [10, -44], [19, -41], [22, -32], [21, -22], [24, -12]].map(([x, y], i) => C(x + (i % 2 ? 1.6 : -1.6), y, 3.4, 'leaf') + (i % 2 ? '' : C(x + 2, y - 1.6, 2.2, 'leafl'))).join('') + [[-24, -14], [-20, -26], [-22, -37], [-13, -45], [-4, -43], [5, -46], [14, -43], [21, -37], [22, -26], [23, -15]].map(([x, y]) => rose(x, y)).join('');
    return st(3, shade(0, 0, 28, 3.5) + L('M-16 -2V-36M16 -2V-36', 'walld', 2) + R(-23.5, -41, 3, 41, 'white', .5) + R(20.5, -41, 3, 41, 'white', .5) + R(-28, -42, 56, 3.4, 'white', 1) + [-24, -16, -8, 0, 8, 16, 24].map(x => R(x - 1.2, -45.5, 2.4, 5, 'walld', .6)).join(''))
      + st(1, shade(0, 1, 17, 2.6) + L('M-12 0V-6M12 0V-6', 'teald', 2.2) + P('M-15 -9V-19C-15 -23 -5 -25 0 -21C5 -25 15 -23 15 -19V-9z', 'teal') + heart(0, -15, 1.1, 'white') + R(-17, -10, 34, 3.6, 'teald', 1.5) + L('M-16 -9V-14M16 -9V-14', 'teald', 2.2) + R(-12.5, -13.5, 7, 4.5, 'pink', 1.5) + R(5.5, -13.5, 7, 4.5, 'gold', 1.5))
      + st(2, [-29, 29].map(x => G(x, 1, .85, bush(0, 0)) + rose(x - 5, -5) + rose(x + 1, -8) + rose(x + 6, -4)).join(''))
      + st(4, vine)
      + st(5, lantern(0, -34, 11) + L('M0 -40V-38', 'ink', 1) + G(2, 12, 1, shade(0, 0, 17, 2.6) + L('M-15 0V-10M-15 -5H-9V0M15 0V-10M15 -5H9V0', 'woodd', 1.8) + L('M0 0V-8M-4 0H4', 'ink', 1.8) + P('M-8 -10.5H8L10 -4.5C6 -3 3 -5.5 0 -4C-3 -5.5 -6 -3 -10 -4.5z', 'white') + E(0, -10.5, 8.5, 2, '#fff') + glow(0, -15, 12) + R(-.8, -14, 1.6, 4, 'white') + P('M0 -18c1.8 2 1.4 3.6 0 3.8c-1.4 -.2 -1.8 -1.8 0 -3.8z', '#ffc53a') + P('M-6 -14.5h3l-1.5 2.5z', 'pink') + P('M3 -14.5h3l-1.5 2.5z', 'pink')));
  },

  dog(n, st) {
    const ball = (x, y, r = 3) => C(x, y, r, 'lime') + L(`M${x - r * .5} ${y - r * .85}q${r * .9} ${r * .85} 0 ${r * 1.7}`, 'white', .8);
    return st(1, G(-16, -4, 1, shade(0, 1, 19, 3) + R(-15, -20, 30, 20, 'wood') + R(-15, -20, 8, 20, 'woodd') + L('M-7 -14H15M-7 -7H15', 'woodd', .7, .6) + P('M-20 -18L0 -36L20 -18z', 'blued') + P('M-5 -31.5L0 -36L20 -18H3z', 'blue') + P('M-6 0V-10a7 7 0 0 1 14 0V0z', 'ink') + P('M-4 0C-3 -3 7 -3 8 0z', 'red') + G(1, -22.5, .8, R(-4, -1.5, 8, 3, 'white', 1.5) + C(-4, -1.6, 1.8, 'white') + C(-4, 1.6, 1.8, 'white') + C(4, -1.6, 1.8, 'white') + C(4, 1.6, 1.8, 'white'))))
      + st(3, G(29, -14, 1, shade(0, 1, 15, 2.5) + P('M-14 0V-6a7.5 9 0 0 1 9 -8H9a7 8 0 0 1 6 8V0z', 'orange') + P('M-2 0V-14H3V0zM9 0V-14c3 .5 5 2 5.5 4V0z', 'gold') + E(-7.5, -6, 6.6, 8, 'redd') + E(-7.5, -5.5, 4.6, 6, '#3a2430')))
      + st(2, G(13, 3, 1, shade(0, 0, 16, 2) + L('M-13 0V-19M13 0V-19', 'white', 2.6) + L('M-16 0H-10M10 0H16', 'white', 2.2) + L('M-12 -13H12', 'red', 2.6) + L('M-6 -13H-1M5 -13H9', 'white', 2.6) + L('M-12 -7H12', 'gold', 2.2) + C(-13, -20, 2, 'red') + C(13, -20, 2, 'red')))
      + st(4, G(-22, 9, 1, E(0, 0, 13, 4, 'soil') + E(1, .6, 8.5, 2.4, 'soild') + P('M-17 1C-17 -5 -9 -7 -7 -1C-9 2 -14 3 -17 1z', 'soil') + C(-6, -7, 1.2, 'soil') + C(-10, -9, .9, 'soil') + C(-3, -9.5, 1, 'soil') + `<g transform="translate(4 -3) rotate(-38)">${R(-5, -1.3, 10, 2.6, 'white', 1) + C(-5, -1.5, 1.9, 'white') + C(-5, 1.5, 1.9, 'white') + C(5, -1.5, 1.9, 'white') + C(5, 1.5, 1.9, 'white')}</g>`))
      + st(5, G(33, 9, 1, shade(0, 0, 15, 2.5) + ball(-10, -3) + ball(-3.5, -3) + ball(3, -3) + ball(9.5, -3) + ball(-7, -8) + ball(-.5, -8) + ball(6, -8) + ball(-3.5, -13) + ball(3, -13) + ball(-.3, -18) + ball(18, -2.6, 2.6)));
  },

  work(n, st) {
    const spokes = [0, 45, 90, 135].map(a => `<g transform="rotate(${a})">${R(-1, -17, 2, 34, 'woodl')}</g>`).join('') + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a})">${R(-4, -20, 8, 4, 'woodd', .6)}</g>`).join('');
    return st(4, G(-6, 0, 1, R(-14, -52, 28, 28, 'wall') + R(-14, -52, 8, 28, 'walld') + L('M-6 -38H14M4 -52V-26', 'woodd', 1.8) + P('M-19 -50L0 -68L19 -50z', 'redd') + P('M-5 -63L0 -68L19 -50H3z', 'roof') + windw(-3.5, -49, 8, 8) + glow(.5, -45, 9) + L('M0 -60H-19M-17 -60V-50', 'woodd', 1.6) + R(-20, -51, 6, 5, 'woodl', .6)))
      + st(1, shade(2, 0, 28, 4) + R(-22, -25, 46, 25, 'wood') + R(-22, -25, 10, 25, 'woodd') + L('M-4 -25V0M4 -25V0M12 -25V0', 'woodd', .8, .6) + P('M-27 -23L-19 -39H20L29 -23z', 'stoned') + P('M-12 -23L-6 -39H20L29 -23z', 'stone') + L('M2 -38L-1 -24M10 -38L10 -24M17 -38L20 -24', 'stoned', .9, .7) + R(-9, -17, 13, 17, 'barkd') + R(-8, -16, 5.5, 16, 'woodl') + L('M-7.5 -15L-3.5 -1', 'wood', 1) + windw(9.5, -17, 10, 8))
      + st(2, glow(14.5, -13, 13) + R(10.5, -16, 8, 6, '#ffe08a') + L('M14.5 -17V-9M9.5 -13H19.5', 'white', .9) + L('M-10 -21H-17M-15 -21V-18', 'ink', 1.3) + R(-13, -31.5, 22, 8, 'gold', 1.5) + L('M-9 -27.5H-3', 'ink', 1.5) + R(-4, -29.6, 3.6, 4.2, 'ink', .6) + C(4, -27.5, 2.2, 'ink') + C(4, -27.5, .9, 'gold') + L('M4 -30.5V-24.5M1 -27.5H7', 'ink', 1))
      + st(3, G(24, 6, 1, shade(0, 0, 15, 2.2) + L('M-10 0V-8M10 0V-8', 'woodd', 2.2) + R(-13, -10, 26, 3, 'woodl', .8) + R(6, -14, 5, 4, 'red', .8) + R(-9, -12, 11, 2, 'wood', .5) + L('M-3 -14L3 -12.5', 'stonel', 1.6)) + G(-1, 8, 1, shade(0, 0, 10, 1.6) + [[-6, -2.5], [0, -2.5], [6, -2.5], [-3, -7], [3, -7], [0, -11.5]].map(([x, y]) => C(x, y, 2.9, 'bark') + C(x, y, 1.8, 'woodl')).join('')))
      + st(5, P('M-52 8C-48 3 -24 3 -18 8C-20 13 -46 13 -52 8z', 'waterd') + P('M-48 8C-44 5 -26 5 -22 8C-24 11 -44 11 -48 8z', 'waterl', .7) + G(-34, -11, 1, K('a-turn', C(0, 0, 18, 'none') + `<circle r="16" stroke="${c('wood')}" stroke-width="3.6"/><circle r="10" stroke="${c('woodd')}" stroke-width="1.6"/>` + spokes) + C(0, 0, 3.2, 'ink') + C(0, 0, 1.3, 'gold')) + P('M-50 9C-46 5.5 -24 5.5 -19 9C-24 12 -46 12 -50 9z', 'water') + R(-58, -33, 23, 3.4, 'woodd', .6) + R(-58, -34.5, 23, 2, 'waterl', .8) + P('M-37 -34.5C-49 -33 -52 -14 -51 7H-46C-48 -10 -46 -28 -37 -31z', 'waterl', .85) + L('M-56 -30V7', 'woodd', 2));
  },

  explore(n, st) {
    const stripes = P('M0 -40C-24 -40 -24 -14 -5 0H5C24 -14 24 -40 0 -40z', 'red') + P('M0 -40C-15 -40 -15 -14 -3.3 0H3.3C15 -14 15 -40 0 -40z', 'gold') + P('M0 -40C-6 -40 -6 -14 -1.3 0H1.3C6 -14 6 -40 0 -40z', 'red') + P('M-17.6 -26C-8 -21 8 -21 17.6 -26C17.5 -23 16.8 -20.5 15.5 -18C6 -14 -6 -14 -15.5 -18C-16.8 -20.5 -17.5 -23 -17.6 -26z', 'white', .9) + P('M4 -39.5C22 -36 22 -14 5 0C14 -14 14 -34 4 -39.5z', '#fff', .18);
    const balloon = stripes + L('M-4.5 0L-3.5 7M4.5 0L3.5 7', 'barkd', .9) + R(-5, 6.5, 10, 7, 'wood', 1.5) + R(-5.5, 6, 11, 2.2, 'woodl', 1) + glow(0, 2, 7, '#ff9d4a');
    return st(1, shade(0, 1, 25, 3.5) + P('M-26 0L-6 -27L10 0z', 'orange') + P('M-6 -27L14 -24L30 -2L10 0z', 'gold') + P('M-14 0L-6 -25L1 0z', 'ink') + P('M-6 -25L1 0H6z', '#ffb066') + L('M-6 -27L-6 -30M14 -24V-27M-26 0L-30 2M30 -2L34 0', 'woodd', 1.4) + glow(-7, -6, 10))
      + st(2, G(-37, 3, 1, shade(0, 0, 9, 1.5) + L('M-7 0V-18M7 0V-18', 'woodd', 2) + R(-10, -22, 20, 13, 'woodl', 1) + R(-8.3, -20.3, 16.6, 9.6, 'white', .5) + P('M-8 -14C-4 -18 -2 -13 2 -16S6 -18 8.3 -17V-10.7H-8z', 'leafl') + L('M-6 -12Q-2 -15 1 -13T5 -18', 'red', 1) + P('M-12 -21.5L0 -27L12 -21.5z', 'woodd')))
      + st(3, G(16, 8, 1, shade(0, 0, 23, 2) + L('M-12 0L-8 -6M-8 0L-12 -6M12 0L8 -6M8 0L12 -6', 'woodd', 1.6) + P('M-24 -9C-12 -4 12 -4 24 -9C16 -1.5 -16 -1.5 -24 -9z', 'teald') + P('M-24 -9C-12 -12.5 12 -12.5 24 -9C12 -6 -12 -6 -24 -9z', 'teal') + E(0, -9.3, 6, 1.5, 'ink') + L('M-14 -14L16 -7', 'woodl', 1.3) + E(-15, -14.3, 3, 1.5, 'gold', 1) + E(17, -6.7, 3, 1.5, 'gold')))
      + (n === 4 ? st(4, G(46, -11, 1, shade(0, 15, 9, 1.8) + balloon + L('M-5 13L-12 16M5 13L12 16', 'woodl', .9))) : '')
      + st(5, G(56, -66, 1, K('a-bob', G(0, 0, 1.15, balloon))) + G(-4, -76, 1, K('a-bob', G(0, 0, .42, balloon))));
  }
};
// How far each landmark reaches at full size: used for tap areas and single pictures
const BOX = { family: [-54, -98, 116, 102], move: [-104, -120, 208, 124], health: [-48, -62, 96, 68], mind: [-36, -56, 76, 68], calm: [-54, -44, 108, 54], home: [-42, -84, 92, 108], friends: [-46, -62, 92, 68], partner: [-40, -50, 80, 66], dog: [-42, -44, 98, 58], work: [-62, -72, 104, 86], explore: [-52, -116, 132, 128] };
// A little less for tapping, so tall things do not cover their neighbours
const TAP = { family: [-44, -84, 96, 90], move: [-60, -100, 120, 104], health: [-46, -50, 92, 56], mind: [-34, -50, 72, 58], calm: [-52, -28, 104, 38], home: [-36, -56, 84, 66], friends: [-44, -46, 88, 52], partner: [-36, -46, 72, 60], dog: [-40, -40, 92, 54], work: [-50, -56, 92, 68], explore: [-48, -34, 88, 48] };

function landmark(cat, n, pop) {
  const st = (k, art) => n >= k ? (pop && k === n ? K('a-pop', art) : art) : '';
  return n > 0 ? LM[cat](n, st) : '';
}
const plot = (w = 24) => E(0, -2, w, w * .24, 'mead3', .55) + E(3, -2.3, w * .6, w * .13, 'mead3', .7);

/* ---------- Level unlocks and set ornaments ---------- */
const sheep = (x, y, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">${shade(0, 0, 7, 1.2) + L('M-3 -3V0M3 -3V0', 'ink', 1.4) + C(-4, -5.5, 3, 'white') + C(0, -7, 3.8, 'white') + C(4, -5.5, 3, 'white') + E(0, -4.2, 5, 2.6, 'white') + E(7, -7, 2.3, 2.9, 'ink') + E(5.6, -8.8, 1.5, .8, 'ink')}</g>`;
const ITEM = {
  lantern: () => shade(0, 0, 6, 1.2) + L('M0 0V-24Q0 -29 5 -29H7', 'woodd', 2.2) + L('M7 -29V-26', 'ink', 1) + G(7, -20, 1.25, lantern(0, 0, 12)),
  birdhouse: () => shade(0, 0, 5, 1.2) + R(-1.2, -22, 2.4, 22, 'woodd') + R(-6, -34, 12, 13, 'teal', 1) + R(-6, -34, 3.5, 13, 'teald', 1) + P('M-9 -32L0 -40L9 -32z', 'red') + C(.8, -28.5, 2.4, 'ink') + L('M.8 -24.5H4', 'woodl', 1.2) + E(6, -25.5, 2.6, 1.9, 'gold') + C(8, -27, 1.5, 'gold') + P('M9.3 -27.5l2 .6l-2 .6z', 'orange'),
  rug: () => P('M-20 -8L14 -10L22 2L-15 4z', 'red') + P('M-9 -8.6L-2 -9L5 2.9L-4 3.4zM5.5 -9.5L10 -9.7L17.5 2.2L12.5 2.5z', 'white', .55) + P('M-18 -4.2L17.5 -5L19 -2.5L-16.5 -1z', 'white', .4) + R(-9, -11, 11, 7, 'woodl', 1.2) + L('M-7.5 -11Q-3.5 -18 .5 -11', 'woodd', 1.5) + L('M-9 -8H2', 'wood', 1) + E(9, -3.5, 4, 1.5, 'white') + C(8, -4.8, 1.5, 'red') + C(10.3, -4.6, 1.4, 'lime'),
  kite: () => K('a-bob', L('M0 12C-6 24 6 30 -2 46', 'white', .7) + P('M0 -14L10 0L0 13L-10 0z', 'pink') + P('M0 -14L10 0H0z', 'gold') + P('M0 0H10L0 13z', 'orange') + P('M0 -14V0H-10z', 'purple') + L('M0 13C-5 18 4 22 -2 28', 'white', .9) + P('M-4 17l3.5 1l-1.5 3zM3.5 22l-3.5 0l2 3z', 'gold')),
  wildflowers: () => [[-20, 0, 'pink'], [-14, 3, 'gold'], [-9, -1, 'purple'], [-3, 3, 'red'], [2, -1, 'white'], [8, 3, 'pink'], [13, 0, 'gold'], [19, 3, 'purple'], [-17, 6, 'white'], [5, 7, 'gold'], [14, 7, 'red'], [-6, 7, 'pink']].map(([x, y, f], i) => flower(x, y, f, 6 + i % 3 * 1.5)).join(''),
  windmill: () => shade(0, 0, 12, 2) + P('M-9 0L-6 -34H6L9 0z', 'walld') + P('M-1 0L-1 -34H6L9 0z', 'wall') + P('M-7.5 -33C-7 -41 7 -41 7.5 -33z', 'roof') + P('M-3 0V-7a3 3 0 0 1 6 0V0z', 'woodd') + R(-1.5, -22, 4, 5, 'win', 1) + G(1, -34, 1, K('a-turn', [0, 90, 180, 270].map(a => `<g transform="rotate(${a})">${R(-.7, -23, 1.4, 23, 'woodd') + R(.7, -23, 5.5, 16, 'white', .5) + L('M.7 -18H6M.7 -13H6', 'walld', .8)}</g>`).join('')) + C(0, 0, 2, 'woodd')),
  vane: () => shade(0, 0, 5, 1) + L('M0 0V-32', 'ink', 1.8) + L('M-7 -21H7', 'ink', 1.3) + C(-8, -21, 1.5, 'gold') + C(8, -21, 1.5, 'gold') + L('M-11 -29H9', 'gold', 1.6) + P('M9 -32L15 -29L9 -26z', 'gold') + P('M-5 -30C-8 -36 -5 -38 -3 -35C0 -34 1 -36 1 -40C5 -41 6 -38 7 -37L5 -36C6 -31 2 -29.5 -5 -30z', 'red') + C(3.5, -38.6, .6, 'ink'),
  stones: () => [[-16, 1, 6], [-5, -2, 5.5], [6, 1, 6], [17, -2, 5.5]].map(([x, y, r]) => E(x, y + 1.5, r, 2.6, 'stoned') + E(x, y, r, 2.6, 'stonel') + L(`M${x - 2} ${y - .5}h3`, 'stone', .8)).join(''),
  hammock: () => round(-24, 0, 1.25) + round(24, 0, 1.25) + L('M-23 -14C-12 -4 12 -4 23 -14', 'white', 1) + P('M-17 -10C-8 -4.5 8 -4.5 17 -10C10 2 -10 2 -17 -10z', 'teal') + P('M-9 -6.6C-6 -5.7 -3 -5.3 0 -5.3L-1 -.9C-5 -1 -7 -2 -9 -3.4zM6 -5.7C9 -6.4 11 -7.3 13 -8L10 -3.5L5 -1.6z', 'white', .75),
  sheep: () => sheep(-13, 0) + sheep(4, 5, true) + sheep(18, -1),
  beehives: () => [-9, 9].map((x, i) => shade(x, 0, 8, 1.4) + L(`M${x - 5} 0v-4M${x + 5} 0v-4`, 'woodd', 1.8) + R(x - 7, -11, 14, 7, i ? 'white' : 'gold', 1) + R(x - 6.5, -17, 13, 6.5, i ? 'pink' : 'white', 1) + P(`M${x - 8} -17h16l-2 -3.5h-12z`, 'woodd') + R(x - 3, -6.5, 6, 1.5, 'ink', .7)).join('') + [[-1, -25, 1], [16, -24, 2], [-17, -20, 2]].map(([x, y, k]) => K('a-fly' + k, E(x, y, 1.9, 1.4, 'gold') + E(x - .3, y - 1.8, 1.4, 1, 'white', .9) + L(`M${x} ${y - 1}v2`, 'ink', .8))).join(''),
  train: () => [0, 1].map(i => R(-31 + i * 14, -9, 12, 7, i ? 'gold' : 'teal', 1) + R(-29.5 + i * 14, -7.5, 3.5, 2.6, 'win', .4) + R(-24.5 + i * 14, -7.5, 3.5, 2.6, 'win', .4)).join('') + R(-3, -12, 7, 10, 'red', 1) + R(-1.5, -10, 4, 3, 'win', .5) + R(3, -8, 11, 6, 'red', 1.5) + R(10, -12.5, 2.6, 5, 'ink', .5) + R(-4, -13, 9, 1.6, 'ink', .6) + [-28, -22, -14, -8, -.5, 5, 11].map(x => C(x, -1.5, 1.7, 'ink')).join('') + C(10, -16, 2, 'cloud', .9) + C(6, -19.5, 2.8, 'cloud', .7) + C(0, -23, 3.6, 'cloud', .45),
  lighthouse: () => shade(0, 0, 10, 1.8) + K('a-glow', P('M0 -44L-62 -56V-34z', '#ffe28a', .38) + P('M0 -44L62 -54V-32z', '#ffe28a', .38)) + P('M-7 0L-4.5 -38H4.5L7 0z', 'white') + P('M-7 0L-4.5 -38H-1L-2 0z', 'walld') + P('M-6.4 -9.5L-5.9 -17H5.9L6.4 -9.5zM-5.3 -26L-4.9 -32.5H4.9L5.3 -26z', 'red') + R(-6, -40, 12, 2.4, 'ink', .8) + R(-3.5, -47.5, 7, 7.5, '#ffe28a') + L('M0 -47V-40', 'ink', .8) + P('M-5 -47C-4 -53 4 -53 5 -47z', 'redd') + glow(0, -44, 12) + P('M-2 0V-4.5a2 2 0 0 1 4 0V0z', 'ink'),
  // Ornaments, one for each finished set
  heron: () => shade(0, 0, 6, 1) + L('M-1 0V-13M3 0V-6L1 -13', 'orange', 1.2) + P('M-13 -11C-9 -20 0 -24 7 -20C9 -15 4 -11 -2 -11C-6 -11 -9 -9 -13 -11z', 'stone') + P('M-13 -11C-8 -17 -2 -18 3 -17C1 -12 -7 -12 -13 -11z', 'stoned') + L('M5 -19C10 -23 2 -27 5 -34', 'cloud', 3) + E(6, -35, 3.4, 2.6, 'white') + P('M8.5 -36.5L18 -34L8.5 -33.5z', 'gold') + L('M5 -37Q0 -38 -3 -35', 'ink', 1.3) + C(7, -35.6, .7, 'ink'),
  deer: () => shade(0, 0, 11, 1.6) + L('M-8 0V-12M-4 0V-12M6 0V-12M9.5 0V-12', 'bark', 2) + P('M-11 -12C-12 -19 -4 -20 2 -19C6 -19 8 -22 9 -28L15 -27C14 -20 14 -12 9 -11C2 -10 -8 -9 -11 -12z', 'wood') + C(-5, -16, 1, 'white') + C(-1, -14.5, 1, 'white') + C(1, -17, .9, 'white') + E(-11.5, -14, 1.8, 2.4, 'white') + E(14, -29, 4.5, 3, 'wood') + C(18, -28.5, 1.2, 'ink') + C(14, -30, .8, 'ink') + E(9, -31, 2.6, 1.3, 'wood') + L('M11 -32C9 -37 11 -41 9 -43M10.5 -37L6.5 -39M13 -32C14 -37 17 -39 17 -43M14.5 -37L19 -38', 'woodl', 1.5),
  beachhut: () => [['teal', -13], ['pink', 2]].map(([f, x]) => shade(x + 6, 0, 8, 1.4) + R(x, -15, 12.5, 15, 'white') + [0, 5, 10].map(i => R(x + i, -15, 2.5, 15, f)).join('') + P(`M${x - 2} -14L${x + 6.25} -23L${x + 14.5} -14z`, f) + R(x + 4, -9, 4.5, 9, 'ink', .5)).join('') + G(22, 1, 1, L('M0 0V-17', 'white', 1.4) + P('M-9 -13C-7 -21 7 -21 9 -13C6 -15 3 -15 0 -13C-3 -15 -6 -15 -9 -13z', 'red') + P('M-3 -14.5C-2 -20 2 -20 3 -14.5C2 -14.5 1 -14 0 -13C-1 -14 -2 -14.5 -3 -14.5z', 'white')),
  moongate: () => shade(0, 0, 16, 2.2) + `<circle cx="0" cy="-17" r="15" stroke="${c('stoned')}" stroke-width="5.5"/><circle cx="1" cy="-17" r="15" stroke="${c('stone')}" stroke-width="3.5"/>` + R(-13, -3.5, 26, 3.5, 'stoned', 1) + P('M4 -28A11 11 0 1 0 9 -9A14 14 0 0 1 4 -28z', '#fff1b8') + glow(-2, -17, 20, '#cfd8ff') + C(4, -20, 1, '#fff') + C(6, -14, .7, '#fff'),
  scarecrow: () => shade(0, 0, 7, 1.2) + L('M0 0V-26M-13 -20H13', 'woodd', 2.2) + P('M-12 -23H12V-17H6V-7H-6V-17H-12z', 'blue') + P('M-6 -14h4v4h-4z', 'gold') + P('M-15 -23l3 .5v5l-3.5 .5l1.5 -3zM15 -23l-3 .5v5l3.5 .5l-1.5 -3zM-6 -7l1.5 4l1.5 -3l1.5 3l1.5 -3l1.5 3l1.5 -3l1.5 3l1.5 -4z', 'gold') + C(0, -28, 5, 'woodl') + C(-1.8, -28.5, .8, 'ink') + C(2, -28.5, .8, 'ink') + L('M-2 -26Q0 -24.5 2.2 -26', 'ink', .9) + P('M-8 -31H8L4 -33V-38H-4V-33z', 'woodd') + R(-4, -34, 8, 1.6, 'red'),
  arch: () => shade(0, 0, 19, 2.6) + P('M-17 0V-26C-17 -40 17 -41 17 -25V-14L12 -11L11 0H7V-22C7 -31 -8 -31 -8 -22V0z', 'stoned') + P('M-8 -31C2 -37 17 -35 17 -25V-14L12 -11L11 0H9V-22C9 -30 0 -32 -8 -31z', 'stone') + L('M-17 -8H-8M-17 -17H-8M10 -19H17M-12 -31L-7 -26M2 -35L1 -29', 'stoned', 1) + P('M-18 0C-20 -10 -15 -14 -17 -22C-12 -18 -11 -8 -12 0z', 'leaf') + C(-15, -24, 3, 'leaf') + C(-11, -34, 3, 'leafl') + C(-6, -36, 2.5, 'leaf') + P('M14 0l2 -5l6 1l1 4z', 'stonel'),
  rocker: () => shade(0, 1, 15, 2) + L('M-14 -3Q0 4 14 -3', 'red', 2.6) + L('M-8 -1L-6 -10M8 -1L6 -10', 'woodd', 2.4) + P('M-9 -10C-11 -18 -4 -17 1 -17C5 -17 5 -23 8 -27L17 -22L15 -18L11 -19C10 -12 9 -9 4 -9z', 'white') + P('M8 -27C2 -26 1 -20 2 -16L6 -18z', 'orange') + L('M-9 -14C-14 -14 -14 -9 -13 -6', 'orange', 2.6) + P('M-5 -17.5H3V-12H-5z', 'red') + C(11, -23, .9, 'ink') + P('M8 -27l1 -3l2 3.5z', 'white'),
  goat: () => P('M-20 0C-16 -8 -8 -12 0 -10C8 -14 18 -6 20 0z', 'stoned') + P('M0 -10C8 -14 18 -6 20 0H2z', 'stone') + L('M-5 -11V-17M-1.5 -11V-17M5 -11V-17M8 -12V-17', 'cloud', 1.8) + P('M-8 -16C-9 -24 0 -23 6 -23C8 -26 9 -28 13 -29L17 -26L13 -23C12 -17 10 -15 6 -15z', 'white') + L('M11 -29C9 -34 5 -34 3 -32M13 -29.5C12 -35 8 -37 6 -36', 'woodd', 1.5) + L('M14 -23V-20', 'cloud', 1.5) + C(13.5, -26.5, .7, 'ink')
};

const UNLOCKS = [
  { level: 2, id: 'ball', name: 'Tennis ball', kind: 'dog' }, { level: 3, id: 'bandana-red', name: 'Red bandana', kind: 'dog' },
  { level: 4, id: 'lantern', name: 'Garden lantern', kind: 'valley' }, { level: 5, id: 'birdhouse', name: 'Birdhouse', kind: 'valley' },
  { level: 6, id: 'rug', name: 'Picnic rug', kind: 'valley' }, { level: 7, id: 'bandana-blue', name: 'Blue bandana', kind: 'dog' },
  { level: 8, id: 'kite', name: 'Kite', kind: 'valley' }, { level: 9, id: 'wildflowers', name: 'Wildflowers', kind: 'valley' },
  { level: 10, id: 'windmill', name: 'Windmill', kind: 'valley' }, { level: 11, id: 'star-collar', name: 'Star collar', kind: 'dog' },
  { level: 12, id: 'vane', name: 'Weather vane', kind: 'valley' }, { level: 13, id: 'stones', name: 'Stepping stones', kind: 'valley' },
  { level: 14, id: 'hammock', name: 'Hammock', kind: 'valley' }, { level: 15, id: 'sheep', name: 'Three sheep', kind: 'valley' },
  { level: 16, id: 'raincoat', name: 'Yellow raincoat', kind: 'dog' }, { level: 17, id: 'beehives', name: 'Beehives', kind: 'valley' },
  { level: 18, id: 'scarf', name: "Explorer's scarf", kind: 'dog' }, { level: 19, id: 'train', name: 'Little train', kind: 'valley' },
  { level: 20, id: 'lighthouse', name: 'Lighthouse', kind: 'valley' }
];

/* ---------- The valley ---------- */
const MOUND = P('M-100 6C-66 0 -52 -34 -32 -58C-18 -76 -6 -86 6 -85C20 -84 26 -66 42 -50C58 -32 70 -4 104 6z', 'hill') + P('M6 -85C20 -84 26 -66 42 -50C58 -32 70 -4 104 6H84C74 -8 36 -24 26 -44C18 -58 18 -74 6 -85z', 'mead', .55) + P('M-32 -58C-18 -76 -6 -86 6 -85C-6 -76 -8 -62 -20 -54C-26 -50 -30 -52 -32 -58z', 'hill2', .7);

// Where everything stands: [x, y, scale]. Drawn from back to front in this order.
const FULL = {
  w: 400, h: 290,
  land: { explore: [112, 114, .62], move: [322, 154, 1], home: [150, 160, .92], work: [234, 164, .78], family: [44, 210, .98], partner: [198, 213, .82], mind: [122, 213, .88], friends: [330, 215, .86], calm: [196, 268, .98], dog: [64, 270, .95], health: [338, 274, 1] },
  far: { train: [50, 92, .7], lighthouse: [377, 98, .66], windmill: [192, 124, .8] },
  back: { sheep: [262, 118, .6], goat: [287, 100, .5], deer: [58, 112, .55] },
  mid: { hammock: [376, 180, .6], beehives: [88, 172, .62], vane: [100, 176, .6] },
  near: { arch: [243, 238, .6], moongate: [16, 240, .66], birdhouse: [84, 222, .72], scarecrow: [388, 240, .7], lantern: [160, 226, .76] },
  bank: { stones: [266, 222, .8] },
  front: { rug: [130, 240, .62], beachhut: [252, 284, .6], heron: [252, 262, .64], wildflowers: [140, 280, .75], rocker: [16, 284, .66] },
  sky: { kite: [214, 44, 1] }
};
const SLIM = {
  w: 400, h: 150,
  land: { explore: [72, 65, .42], move: [336, 84, .68], home: [112, 80, .6], work: [212, 80, .54], family: [32, 107, .62], mind: [82, 110, .56], partner: [142, 108, .54], calm: [198, 116, .6], friends: [258, 108, .56], health: [320, 113, .6], dog: [378, 112, .5] },
  far: { train: [34, 53, .44], lighthouse: [388, 52, .42], windmill: [160, 66, .52] },
  back: { sheep: [264, 72, .42], goat: [312, 48, .34], deer: [246, 69, .38] },
  mid: { hammock: [386, 82, .42], beehives: [64, 88, .45], vane: [140, 80, .42] },
  near: { arch: [169, 100, .36], birdhouse: [58, 106, .46], scarecrow: [352, 112, .46], lantern: [112, 110, .5], moongate: [10, 128, .42] },
  bank: { stones: [238, 120, .5] },
  front: { beachhut: [288, 122, .4], heron: [228, 116, .46], wildflowers: [122, 122, .5], rug: [286, 112, .4], rocker: [60, 122, .42] },
  sky: { kite: [196, 18, .6] }
};
const ORNAMENT = { pond: 'heron', woods: 'deer', beach: 'beachhut', night: 'moongate', garden: 'scarecrow', old: 'arch', toys: 'rocker', trail: 'goat' };

function starsArt(n, w, h) {
  // Seven to a constellation, each in its own patch of sky, joined as they fill in
  const SHAPE = [[[2, 16], [9, 10], [16, 14], [23, 8], [31, 11], [35, 20], [27, 22]], [[4, 4], [11, 9], [17, 16], [14, 24], [23, 22], [30, 15], [36, 18]], [[3, 20], [8, 12], [16, 6], [24, 9], [29, 17], [22, 23], [13, 20]], [[2, 8], [12, 4], [20, 10], [28, 5], [37, 9], [32, 18], [22, 20]]];
  let s = '';
  for (let k = 0; k * 7 < n && k < 28; k++) {
    const sh = SHAPE[k % 4], cols = 7, u = w / cols, cx = (k * 3 + 1) % cols * u + 4, cy = 3 + Math.floor(k / cols) * h * .22 + (k * 5 % 3) * h * .03, z = u / 46;
    const pts = sh.slice(0, Math.min(7, n - k * 7)).map(([x, y]) => [num(cx + x * z), num(cy + y * z)]);
    if (pts.length > 1) s += L('M' + pts.map(p => p.join(' ')).join('L'), '#fff', .6, .5);
    s += pts.map(([x, y], i) => P(`M${x} ${y - 3.2}L${x + .8} ${y - .8}L${x + 3.2} ${y}L${x + .8} ${y + .8}L${x} ${y + 3.2}L${x - .8} ${y + .8}L${x - 3.2} ${y}L${x - .8} ${y - .8}z`, i % 3 ? '#fff' : '#ffe9a8')).join('');
  }
  return s ? K('a-stars', s) : '';
}

function valleySVG(o = {}) {
  const V = o.compact ? SLIM : FULL, { w, h } = V, stages = o.stages || {};
  const have = new Set([...(o.unlocks || []), ...(o.ornaments || []).map(id => ORNAMENT[id])]);
  const items = group => Object.entries(V[group]).filter(([id]) => have.has(id) && !(id === 'vane' && stages.home > 0)).map(([id, [x, y, s]]) => G(x, y, s, ITEM[id](), 'a-item'));
  const put = cat => {
    const [x, y, s] = V.land[cat], n = Math.max(0, Math.min(5, stages[cat] | 0)), t = TAP[cat];
    const roof = cat === 'home' && have.has('vane') ? G(-17, -41, .5, ITEM.vane()) : '';
    return `<g data-cat="${cat}" transform="translate(${x} ${y}) scale(${s})"><rect x="${t[0]}" y="${t[1]}" width="${t[2]}" height="${t[3]}" fill="none" pointer-events="all"/>${n ? roof + landmark(cat, n, o.pop === cat) : cat === 'move' ? '' : plot(cat === 'calm' ? 30 : 24)}</g>`;
  };
  const mound = G(...V.land.move, MOUND);
  let s = starsArt(o.stars | 0, w, h);
    const cloud = (x, y, z) => G(x, y, z, P('M-20 0C-28 0 -28 -9 -20 -9C-19 -17 -7 -18 -4 -12C1 -17 11 -14 10 -7C18 -9 21 0 14 0z', '#fff'));
  if (!o.compact) s += K('a-day', cloud(66, 66, 1) + cloud(262, 74, .8) + cloud(368, 58, .9) + cloud(168, 40, .7));
  s += items('sky').join('');
  if (o.compact) {
    s += P('M0 60C30 46 62 44 96 52S160 60 196 52S262 38 300 46 370 40 400 46V150H0z', 'far') + P('M0 72C30 62 60 58 96 64S170 74 214 66S330 62 400 60V150H0z', 'far2') + pine(6, 72, .5) + pine(16, 69, .6) + pine(178, 72, .5) + pine(188, 73, .62) + items('far').join('')
      + P('M0 74C24 62 58 62 84 70S150 78 230 92V150H0z', 'hill2') + mound + items('back').join('') + pine(92, 73, .5) + pine(276, 80, .55) + pine(268, 82, .42) + put('explore')
      + P('M0 86C40 74 100 76 160 80S330 84 400 80V150H0z', 'mead') + put('move')
      + P('M228 80C246 86 252 92 238 100S226 118 244 150H268C250 120 252 112 260 102S262 84 236 80z', 'waterd') + P('M230 80C248 86 254 92 242 100S232 118 250 150H263C247 120 248 112 256 102S256 84 234 80z', 'water')
      + put('home') + put('work') + items('mid').join('')
      + P('M0 116C60 106 120 112 180 118S330 110 400 116V150H0z', 'mead2') + P('M238 100C224 108 226 118 244 150H268C250 120 252 112 260 102z', 'waterd') + P('M242 100C230 108 232 118 250 150H263C247 120 248 112 256 102z', 'water')
      + [[26, 134], [104, 130], [174, 134], [300, 128], [356, 130]].map(([x, y]) => tuft(x, y)).join('') + items('near').join('') + items('bank').join('') + ['family', 'mind', 'partner', 'calm', 'friends', 'health', 'dog'].map(put).join('') + items('front').join('');
  } else {
    s += P('M0 112C34 86 66 82 100 94S160 112 200 98 256 78 300 88 368 76 400 84V290H0z', 'far') + P('M0 122C44 104 86 98 122 106S190 126 236 114S330 100 400 104V290H0z', 'far2')
      + pine(178, 117, .62) + pine(188, 118, .8) + pine(208, 117, .7) + pine(222, 118, .55) + pine(382, 112, .7) + pine(393, 114, .9) + items('far').join('')
      + P('M0 126C30 114 62 108 100 113S176 136 250 160V290H0z', 'hill2') + mound + items('back').join('') + pine(34, 128, .8) + pine(46, 126, 1) + pine(22, 131, .62) + pine(256, 140, .8) + pine(268, 143, 1) + pine(246, 141, .6) + pine(386, 150, .95) + pine(374, 151, .7) + put('explore')
      + P('M0 152C60 134 140 138 210 144S330 156 400 148V290H0z', 'hill') + P('M0 172C60 148 150 152 220 156S340 162 400 158V290H0z', 'mead') + put('move')
      + P('M196 146C224 150 266 158 268 172S246 194 246 212S262 242 262 290H300C292 254 274 228 276 213S300 182 294 168S236 148 206 145z', 'waterd') + P('M200 146C230 150 272 158 274 172S252 194 252 212S268 242 270 290H292C286 252 268 228 270 213S292 182 287 169S232 149 204 145.5z', 'water') + L('M264 163Q279 167 279 174M261 204Q258 212 262 220M274 250Q281 264 281 278', 'waterl', 1.5)
      + bush(226, 192, .55) + bush(233, 194, .4) + bush(302, 190, .5) + E(285, 192, 4, 2.6, 'stone') + E(290, 193, 2.6, 1.8, 'stonel')
      + put('home') + put('work') + items('mid').join('')
      + P('M0 222C60 206 130 212 190 220S330 206 400 216V290H0z', 'mead2')
      + E(258, 244, 4.5, 3, 'stone') + E(254, 246, 3, 2, 'stoned') + E(300, 268, 5, 3.2, 'stone') + E(305, 270, 3, 2, 'stonel') + bush(286, 238, .5)
      + [[20, 228], [98, 238], [148, 246], [306, 230], [366, 224], [30, 258], [120, 256], [300, 252], [392, 256], [112, 282], [310, 286]].map(([x, y]) => tuft(x, y)).join('') + [[36, 234], [154, 236], [300, 226], [8, 220], [104, 252], [360, 230]].map(([x, y]) => C(x, y, 1.3, 'white') + C(x + 5, y + 2, 1.2, 'gold')).join('')
      + ['family', 'partner', 'mind', 'friends'].map(put).join('') + items('near').join('')
      + P('M0 270C40 258 100 270 160 277S330 266 400 272V290H0z', 'mead3', .55)
      + P('M246.4 208L246 212C246 230 262 242 262 290H300C292 254 274 228 276 213L276.9 208z', 'waterd') + P('M252.4 208L252 212C252 230 268 242 270 290H292C286 252 268 228 270 213L270.900 208z', 'water') + L('M274 250Q281 264 281 278', 'waterl', 1.5)
      + items('bank').join('') + ['calm', 'dog', 'health'].map(put).join('') + items('front').join('');
  }
  return `<svg class="a-art a-valley${o.compact ? ' a-slim' : ''}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
}
const single = (b, inner) => `<svg class="a-art" viewBox="${b.join(' ')}" aria-hidden="true">${inner}</svg>`;
const landmarkSVG = (cat, n) => LM[cat] ? single(BOX[cat], (cat === 'move' ? MOUND : '') + (n > 0 ? landmark(cat, Math.min(5, n)) : plot())) : '';
const ornamentSVG = id => ITEM[ORNAMENT[id]] ? single(id === 'beach' ? [-19, -44, 54, 54] : [-26, -46, 52, 52], ITEM[ORNAMENT[id]]()) : '';
function unlockSVG(id) {
  const u = UNLOCKS.find(x => x.id === id);
  if (!u) return '';
  if (u.kind === 'dog') return GEAR_ART[id] ? `<svg class="a-dog" viewBox="0 0 48 48" aria-hidden="true">${GEAR_ART[id]()}</svg>` : '';
  const b = { kite: [-26, -20, 52, 52], lighthouse: [-28, -54, 56, 58], train: [-36, -38, 54, 54], windmill: [-29, -60, 60, 64], stones: [-26, -26, 52, 52], rug: [-26, -32, 52, 52], wildflowers: [-26, -30, 52, 52], sheep: [-26, -30, 52, 52], hammock: [-42, -62, 84, 84] }[id] || [-26, -44, 52, 52];
  return single(b, ITEM[id]());
}

const LANDMARKS = {
  family: { name: 'The big tree', stages: ['A little tree has been planted', 'The tree is big enough for a swing', 'There is a treehouse in the tree', 'The treehouse has a slide and flags', 'The treehouse is lit up with bunting'], next: ['the first sapling', 'the swing', 'the treehouse', 'the slide', 'the lights and bunting'] },
  partner: { name: 'The garden seat', stages: ['There is a garden seat for two', 'Roses are growing by the seat', 'The seat has a pergola', 'Roses have climbed the pergola', 'The table for two is lit by lantern'], next: ['the seat for two', 'the rose bushes', 'the pergola', 'the climbing roses', 'the table for two'] },
  dog: { name: 'The dog run', stages: ['There is a kennel in the valley', 'There is a jump to leap over', 'There is a tunnel to run through', 'Someone has dug up the lawn', 'There is a glorious pile of balls'], next: ['the kennel', 'the jump', 'the tunnel', 'the digging patch', 'the ball pile'] },
  move: { name: 'The hill trail', stages: ['A path winds up the hill', 'The trail has a signpost', 'A bridge crosses the hill stream', 'There is a cairn at the summit', 'Your flag flies from the summit'], next: ['the footpath', 'the signpost', 'the bridge', 'the summit cairn', 'the summit flag'] },
  health: { name: 'The kitchen garden', stages: ['The garden bed is dug', 'The first sprouts are up', 'The vegetables are ready to pick', 'The apple tree has fruit', 'The garden has a greenhouse'], next: ['the garden bed', 'the sprouts', 'the vegetables', 'the apple tree', 'the greenhouse'] },
  mind: { name: 'The reading spot', stages: ['There is a bench to read on', 'The reading bench has a lamp', 'There is a little book box', 'The valley has a small library', 'There is a telescope for clear nights'], next: ['the bench', 'the lamp', 'the book box', 'the library', 'the telescope'] },
  calm: { name: 'The pond', stages: ['A puddle has formed', 'The puddle is now a pond', 'The pond has a jetty', 'There is a rowing boat on the pond', 'The pond has lilies and fireflies'], next: ['the first water', 'the pond', 'the jetty', 'the rowing boat', 'the lilies and fireflies'] },
  home: { name: 'The cottage', stages: ['There is a hut in the valley', 'Smoke is curling from the chimney', 'The cottage has a porch', 'The cottage has a second room', 'The garden path is lit'], next: ['the hut', 'the chimney', 'the porch', 'the second room', 'the lit path'] },
  friends: { name: 'The fire circle', stages: ['A ring of stones is ready', 'The campfire is burning', 'There are log seats by the fire', 'There is a long table for everyone', 'String lights hang over the table'], next: ['the ring of stones', 'the campfire', 'the log seats', 'the long table', 'the string lights'] },
  work: { name: 'The workshop', stages: ['The workshop is standing', 'The workshop has a sign and a light on', 'There is a workbench and timber', 'The workshop has an upstairs', 'The water mill is turning'], next: ['the workshop', 'the sign and light', 'the workbench', 'the upstairs room', 'the water mill'] },
  explore: { name: 'The lookout', stages: ['A tent is pitched on the hill', 'The camp has a map board', 'There is a kayak ready to go', 'A hot-air balloon has arrived', 'The balloons are flying'], next: ['the tent', 'the map board', 'the kayak', 'the hot-air balloon', 'the balloon flight'] }
};

/* ---------- The dog ---------- */
const COATS = [
  { id: 'golden', name: 'Golden', a: '#e9aa55', b: '#c98336', l: '#fde8bf' },
  { id: 'chocolate', name: 'Chocolate', a: '#93603f', b: '#6d432c', l: '#d9ab80' },
  { id: 'black', name: 'Black and white', a: '#444860', b: '#2e3148', l: '#fbf5ea' },
  { id: 'cream', name: 'Cream', a: '#f7ead2', b: '#dcc29b', l: '#fffcf5' },
  { id: 'tan', name: 'Black and tan', a: '#d18a47', b: '#9c5f2c', l: '#fff4df', m: '#3f4259' },
  { id: 'grey', name: 'Grey', a: '#9aa6ba', b: '#74819a', l: '#f1f4f8', m: '#7f8ca5' }
];
const DOG_OPTIONS = {
  coats: COATS.map(k => ({ id: k.id, name: k.name, swatch: k.a })),
  ears: [{ id: 'floppy', name: 'Floppy' }, { id: 'pointy', name: 'Pointy' }, { id: 'folded', name: 'Folded' }],
  tails: [{ id: 'fluffy', name: 'Fluffy' }, { id: 'curly', name: 'Curly' }, { id: 'short', name: 'Short' }],
  sizes: [{ from: 0, name: 'Pup' }, { from: 10, name: 'Young dog' }, { from: 30, name: 'Grown dog' }],
  // from = good days needed; id is the pose to pass to dogSVG
  tricks: [{ from: 1, id: 'sit', name: 'Sit' }, { from: 3, id: 'paw', name: 'Give a paw' }, { from: 7, id: 'fetch', name: 'Fetch' }, { from: 14, id: 'roll', name: 'Roll over' }, { from: 21, id: 'spin', name: 'Spin' }, { from: 30, id: 'howl', name: 'Howl' }, { from: 45, id: 'basket', name: 'Carry a basket' }, { from: 60, id: 'frisbee', name: 'Frisbee' }, { from: 90, id: 'highfive', name: 'High five' }, { from: 120, id: 'backflip', name: 'Backflip' }]
};
const pick = (list, v) => Math.max(0, typeof v === 'number' ? Math.min(list.length - 1, v | 0) : list.findIndex(x => x.id === v));

const tennis = (x, y, r) => C(x, y, r, '#cfe54a') + P(`M${x} ${y + r}A${r} ${r} 0 0 0 ${x + r} ${y}Q${x + r * .3} ${y + r * .3} ${x} ${y + r}z`, '#a9c22e') + L(`M${x - r * .45} ${y - r * .88}Q${x + r * .5} ${y} ${x - r * .45} ${y + r * .88}`, '#fff', Math.max(1, r * .2));
const star5 = (x, y, r, f) => P('M' + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; return `${num(x + Math.cos(a) * q)} ${num(y + Math.sin(a) * q)}`; }).join('L') + 'z', f);

function dogHead(k, ears, mood) {
  const { a, b, l, m } = k, top = m || a, dark = k.id === 'black';
  const ear = [
    s => `<g transform="scale(${s} 1)">${P('M10 -18C20 -21 27 -12 27 0C27 10 23 15 18 13C13 10 16 -2 10 -10z', m || b)}</g>`,
    s => `<g transform="scale(${s} 1)">${P('M4 -16C8 -26 16 -33 19 -32C23 -30 22 -14 18 -5z', m || (s < 0 ? b : a)) + P('M9.5 -17C12 -23 16 -27 17.5 -26.5C19 -24 18.5 -16 16.5 -11z', '#e9a19a')}</g>`,
    s => `<g transform="scale(${s} 1)">${P('M5 -16C8 -24 14 -28 18 -27C22 -22 22 -12 19 -5z', a === top ? b : m) + P('M12 -26C18 -30 27 -23 27 -12C22 -12 15 -16 12 -26z', m || a) + P('M12 -26C15 -16 22 -12 27 -12C21 -9 13 -13 12 -26z', b, .6)}</g>`
  ][ears];
  const skull = P('M-20 1C-21 -14 -11 -21 0 -21S21 -14 20 1C20 13 11 19 0 19S-20 13 -20 1z', top)
    + (m ? P('M-20 1C-20 -4 -16 -7 -11 -6C-6 -5 -4 -1 0 -1S6 -5 11 -6C16 -7 20 -4 20 1C20 13 11 19 0 19S-20 13 -20 1z', a) + E(-7.5, -9.5, 2.6, 1.8, a) + E(7.5, -9.5, 2.6, 1.8, a) : '')
    + P('M20 1C20 13 11 19 0 19C-4 19 -8 18.3 -11 17C2 17 12 10 13 -16C18 -12 20 -6 20 1z', '#fff', .1);
  const muzzle = P(`M0 ${m ? -4 : -19}C3 ${m ? -4 : -19} 3.5 -6 5 -2C11 0 14 5 13 10C12 16 6 19 0 19S-12 16 -13 10C-14 5 -11 0 -5 -2C-3.5 -6 -3 ${m ? -4 : -19} 0 ${m ? -4 : -19}z`, l);
  const ink = '#2b2438', lid = dark || m ? '#f4e6cf' : ink;
  const eye = x => mood === 'closed' ? L(`M${x - 3.5} -3q3.5 3.2 7 0`, m ? ink : lid, 1.9) : mood === 'happy' ? L(`M${x - 3.6} -1.5q3.6 -5 7.2 0`, m ? ink : lid, 2.1)
    : G(x, -3, 1, `<g class="a-blink">${(dark ? E(0, 0, 4.3, 4.7, '#a9764a') : '') + E(0, 0, 3.3, 3.9, ink) + C(1.2, -1.4, 1.25, '#fff') + C(-1, 1.5, .6, '#fff', .7)}</g>`);
  const mouth = mood === 'open' || mood === 'happy' ? P('M-5.5 10.5Q0 13.5 5.5 10.5Q5 17.5 0 17.5T-5.5 10.5z', '#6b2838') + P('M-3 13.5Q0 12.5 3 13.5V18a3 3 0 0 1 -6 0z', '#f4889a') + L('M0 13.5V17.5', '#d8637a', .8) + L('M-6.5 9.5Q-3.5 12.5 0 10Q3.5 12.5 6.5 9.5', ink, 1.5)
    : mood === 'howl' ? E(0, 14, 3.3, 3.8, '#6b2838') + E(0, 15.8, 2.2, 1.6, '#f4889a') + L('M0 7V10', ink, 1.3) : L('M-5.5 10Q-2.8 12.8 0 10Q2.8 12.8 5.5 10M0 7V10', ink, 1.5);
  const nose = P('M-4.6 3.5C-4.6 1.2 4.6 1.2 4.6 3.5C4.6 6 1.8 7.8 0 7.8S-4.6 6 -4.6 3.5z', ink) + E(1.3, 3.3, 1.5, .7, '#fff', .5);
  const cheeks = E(-13, 5.5, 3, 1.9, '#ee7d7d', .3) + E(13, 5.5, 3, 1.9, '#ee7d7d', .3);
  return (ears ? ear(-1) + ear(1) : '') + skull + muzzle + cheeks + eye(-8.5) + eye(8.5) + mouth + nose + (ears ? '' : ear(-1) + ear(1));
}

const TAIL = [
  k => P('M3 3C-7 5 -21 -4 -24 -22C-25 -30 -18 -31 -15 -25C-12 -17 -4 -12 4 -8z', k.m || k.a) + P('M-24 -22C-25 -30 -18 -31 -15 -25C-13.5 -21 -11 -18.5 -8 -16C-13 -13 -20 -12 -24 -22z', k.l),
  k => L('M1 -1C-10 -1 -18 -10 -13 -18C-8 -25 3 -20 -1 -13C-3 -10 -7 -11 -8 -13', k.m || k.a, 7.5) + L('M-1.5 -12.5C-3.5 -10.5 -6.5 -11.2 -7.7 -13', k.l, 5),
  k => L('M1 0C-4 -2 -8 -6 -9 -11', k.m || k.a, 8.5) + C(-9, -11, 4.2, k.l)
];
// What it can wear. The neck point is the origin; w is how wide the neck is.
const WEAR = {
  'bandana-red': w => bandana(w, '#e04f38', '#b43a2c'), 'bandana-blue': w => bandana(w, '#3f74d4', '#2c549f'),
  'star-collar': w => L(`M${-w} -3Q0 7 ${w} -3`, '#4b3a8f', 5) + star5(0, 6, 6.5, '#ffc53a') + star5(0, 6, 3, '#ffe39a'),
  scarf: w => L(`M${-w} -3Q0 7 ${w} -3`, '#1f949c', 7.5) + P('M-7 1L-15 20L-6 22L0 4z', '#1f949c') + P('M-9.7 7.5L-11.3 11.5L-3.2 13.3L-2 9z', '#ffc53a') + P('M-13.5 16.2L-15 20L-6 22L-5 18.2z', '#ffc53a') + L(`M${w * .3} 1.8L${w * .55} .2`, '#ffc53a', 7),
  collar: w => L(`M${-w} -3Q0 7 ${w} -3`, '#d5503a', 4.2) + C(0, 5.5, 3.4, '#ffc53a')
};
const bandana = (w, f, d) => P(`M${-w - 1} -5Q0 5 ${w + 1} -5L${w} 0Q${w * .5} 5 1 19Q${-w * .6} 6 ${-w} 0z`, f) + P(`M${-w - 1} -5Q0 5 ${w + 1} -5L${w} 0Q0 9 ${-w} 0z`, d) + C(-3, 8, 1.2, '#fff', .85) + C(3.5, 7.5, 1.2, '#fff', .85) + C(.5, 12.5, 1.2, '#fff', .85);
const onDark = f => `<g transform="translate(24 19) scale(1.3)">${f}</g>`;
const GEAR_ART = {
  ball: () => tennis(24, 25, 15), 'bandana-red': () => onDark(WEAR['bandana-red'](13)), 'bandana-blue': () => onDark(WEAR['bandana-blue'](13)), 'star-collar': () => onDark(WEAR['star-collar'](14)), scarf: () => onDark(WEAR.scarf(13)),
  raincoat: () => P('M10 40C6 26 12 12 20 9H30C38 13 42 27 38 40z', '#ffc53a') + P('M10 40C6 26 12 12 20 9C16 18 15 30 17 40z', '#e3a01f') + P('M17 11C18 4 31 4 32 11C28 15 21 15 17 11z', '#e3a01f') + L('M25 14V40', '#e3a01f', 1.5) + C(28.5, 21, 1.7, '#fff') + C(28.5, 28, 1.7, '#fff') + C(28.5, 35, 1.7, '#fff')
};

function dogSVG(o = {}) {
  const k = COATS[pick(COATS, o.coat)], ears = pick(DOG_OPTIONS.ears, o.ears), tail = TAIL[pick(DOG_OPTIONS.tails, o.tail)];
  const size = Math.max(0, Math.min(2, o.size === undefined ? 2 : o.size | 0)), pose = o.pose || 'sit', gear = o.gear, back = k.m || k.a;
  const { a, b, l } = k, coat = gear === 'raincoat', Y = '#ffc53a', YD = '#e3a01f';
  const HS = [1.26, 1.1, 1][size];
  const head = (x, y, mood, rot = 0) => G(x, y - (HS - 1) * 14, HS, dogHead(k, ears, mood), '', rot);
  const neck = (x, y, w, rot = 0) => G(x, y + (HS - 1) * 4, 1, coat ? L(`M${-w} -3Q0 7 ${w} -3`, YD, 6) : (WEAR[gear] || WEAR.collar)(w), '', rot);
  const wag = (x, y, rot, cls = '') => G(x, y, 1, `<g class="a-wag ${cls}">${tail(k)}</g>`, '', rot);
  const leg = (d, f, x, y, rot) => L(d, f, 10.5) + G(x, y, 1, E(1.5, 0, 7.2, 4.6, f === b ? b : l) + (f === b ? E(2.5, .5, 5.5, 3.6, l, .55) : L('M2 -1.5V2M5 -1V1.8', b, 1, .55)), '', rot);
  const ground = (x, r) => E(x, 101, r, 4, '#0b2440', .18);
  let s = '', cls = '';

  const sit = (mood, paw, tilt = 0) => ground(56, 34) + wag(33, 90, -22, 'a-calmwag') + `<g class="a-breathe" style="transform-origin:60px 100px">`
    + P('M54 48C40 58 28 70 28 87C28 97 36 101 48 101H76C86 101 88 92 86 80C85 66 86 56 80 46z', a)
    + (k.m ? P('M54 48C40 58 28 70 28 87C28 93 31 97 36 99C34 82 44 66 62 58z', k.m) : '')
    + (paw ? '' : L('M81 68V94', b, 10.5) + E(83.5, 97, 7, 4.4, b) + E(84.5, 97.5, 5.5, 3.6, l, .55))
    + (coat ? P('M54 48C40 58 27 70 27 86C34 92 46 92 60 88C70 90 82 88 87 82C85 66 86 56 80 46z', Y) + P('M54 48C40 58 27 70 27 86C31 89.5 36 91 42 91C40 76 48 62 64 54z', YD) + C(77, 66, 1.6, '#fff') + C(77, 76, 1.6, '#fff') : P('M62 52C58 64 62 76 71 80C80 76 85 64 81 50z', l))
    + P('M33 98C28 82 38 72 50 75C61 78 62 92 58 101H46C40 101 35 101 33 98z', b, .45) + P('M35 99C31 84 40 75 50 77.5C59 80 60 93 56.5 101H44z', k.m || a) + E(50, 98.5, 11.5, 4.3, l)
    + L('M68 72V94', a, 10.5) + E(70, 97, 7.4, 4.6, l) + L('M70.5 95.5V99M73.5 96V99', b, 1, .55) + '</g>'
    + (paw === 'paw' ? L('M80 68L98 72', a, 10) + G(101, 71.5, 1, E(0, 0, 5.8, 5.2, l) + L('M2 -2.5L4 -2.5M2.5 0H5M2 2.5H4', b, 1, .6), '', -8) : paw === 'high' ? L('M79 68L98 50', a, 10) + G(101, 46, 1, C(0, 0, 6.4, l) + C(0, 1, 2.2, '#e9a19a') + C(-3, -3, 1.1, '#e9a19a') + C(.3, -4, 1.1, '#e9a19a') + C(3.4, -2.6, 1.1, '#e9a19a')) + L('M104 33L106 28M112 38L117 35M114 47L119 48', '#ffc53a', 2.6) : '')
    + neck(70, 53, 13) + head(68, 33, mood, tilt);

  const stand = (mood, extra = '') => ground(60, 40) + `<g ${cls ? `class="${cls}"` : ''}>` + wag(28, 56, 6)
    + leg('M39 74L37 94', b, 37, 97) + leg('M76 74V94', b, 76, 97)
    + P('M22 60C22 48 34 47 50 49C64 51 72 44 84 47C94 52 94 74 82 79C68 84 52 80 42 81C28 81 22 72 22 60z', a) + (k.m ? P('M22 60C22 48 34 47 50 49C64 51 72 44 84 47C86 60 74 66 58 65C42 64 30 66 25 71C23 68 22 64 22 60z', k.m) : '')
    + (coat ? P('M29 50C35 47 42 48 50 49C64 51 72 44 84 47C93 52 93 72 84 77C68 84 52 80 34 79C28 70 27 58 29 50z', Y) + P('M34 79C28 70 27 58 29 50C31 49 33 48.5 35 48.3C34 60 36 68 42 73C54 78 70 78 84 77C68 84 52 80 34 79z', YD) : P('M78 56C76 68 80 78 86 77C95 70 95 56 90 51z', l))
    + P('M24 62C24 52 40 52 44 62C46 72 42 80 34 82C28 80 24 72 24 62z', k.m || a) + leg('M32 74L28 94', a, 28, 97) + leg('M84 74L86 94', a, 86, 97)
    + neck(87, 53, 12) + head(88, 33, mood) + extra + '</g>';

  const run = (mood, extra = '') => `<g>` + wag(24, 60, 14)
    + L('M38 70C32 78 26 82 20 88', b, 10) + G(17, 90, 1, E(0, 0, 6.5, 4.2, b), '', -40) + L('M78 68C86 76 92 80 98 86', b, 10) + G(101, 88, 1, E(0, 0, 6.5, 4.2, b), '', 35)
    + P('M20 62C20 50 34 50 50 52C64 53 74 44 86 48C95 54 92 72 80 75C66 78 52 74 40 77C27 78 20 72 20 62z', a) + (k.m ? P('M20 62C20 50 34 50 50 52C64 53 74 44 86 48C86 60 74 65 58 64C42 63 30 66 24 71C21 69 20 66 20 62z', k.m) : '')
    + (coat ? P('M27 53C33 50 42 51 50 52C64 53 74 44 86 48C94 54 92 70 82 74C66 78 52 74 32 77C26 70 25 60 27 53z', Y) + P('M32 77C26 70 25 60 27 53L33 51.5C32 62 35 68 42 71C54 74 70 74 84 73C66 78 52 74 32 77z', YD) : P('M80 58C78 68 80 74 84 73C94 68 95 56 91 52z', l))
    + E(33, 64, 11, 12, k.m || a) + L('M32 70C24 74 18 76 11 78', a, 10.5) + G(7, 79.5, 1, E(0, 0, 7, 4.6, l), '', -22) + L('M84 66C93 68 99 70 106 70', a, 10.5) + G(110, 70, 1, E(0, 0, 7, 4.6, l), '', 4)
    + neck(88, 54, 12, -8) + head(90, 34, mood, 4) + extra + '</g>';

  if (pose === 'sleep') {
    s = ground(58, 46) + `<g class="a-breathe" style="transform-origin:58px 100px">` + P('M14 86C14 66 32 58 54 58C76 58 96 68 98 84C99 96 90 101 76 101H34C20 101 14 96 14 86z', a) + (k.m ? P('M14 86C14 66 32 58 54 58C70 58 84 63 92 72C72 68 36 68 20 97C16 95 14 91 14 86z', k.m) : '')
      + (coat ? P('M20 72C28 62 40 58 54 58C68 58 80 62 89 69C90 82 86 92 80 97C60 90 40 90 24 97C16 90 16 80 20 72z', Y) : '')
      + P('M20 99C12 82 24 68 40 71C54 74 56 90 48 101H34C28 101 23 101 20 99z', b, .4) + P('M22 99C15 84 26 71 40 74C52 77 53 91 46 101H34z', k.m || a) + '</g>'
      + E(50, 98, 9, 4, l) + E(96, 98.5, 10, 4, l) + E(66, 99, 9, 3.6, l) + head(80, 82, 'closed', 7)
      + (tail === TAIL[0] ? P('M18 92C16 104 34 105 50 102C56 100 55 95 49 95C38 96 30 94 28 88z', k.m || a) + P('M40 103C46 103 51 102 53 100C55 97 53 95 49 95C45 95.5 41 95.5 38 95z', l) : tail === TAIL[1] ? L('M18 92C14 102 28 104 32 98', k.m || a, 7) : L('M17 92L12 97', k.m || a, 8))
      + ['M100 50h7l-7 8h7', 'M110 36h5l-5 6h5'].map(d => L(d, '#fff', 2.2, .85)).join('');
  } else if (pose === 'roll') {
    s = ground(56, 44) + wag(18, 92, -58) + P('M14 86C14 74 26 70 42 71C58 72 70 70 80 74C90 80 88 101 72 101H34C20 101 14 96 14 86z', k.m || a) + (coat ? P('M26 76C30 72 36 71 42 71C58 72 70 70 80 74C88 80 87 101 72 101H34C26 96 23 84 26 76z', Y) : '') + P('M22 80C30 70 62 70 76 76C78 86 62 90 48 90C34 90 22 88 22 80z', l)
      + L('M28 80C26 70 24 64 28 58', b, 10) + E(30, 55, 6.5, 4.8, l) + L('M38 80C38 68 38 62 42 56', a, 10.5) + E(44.5, 53, 6.8, 5, l) + L('M64 80C64 68 62 64 58 60', b, 9.5) + E(55, 58.5, 6, 4.6, l) + L('M74 80C75 68 74 62 70 56', a, 10) + E(67, 53.5, 6.5, 4.8, l)
      + head(92, 82, 'happy', 164);
  } else if (pose === 'howl') {
    s = sit('howl', '', -24).replace(/<g transform="translate\(68/, '<g transform="translate(70') + L('M100 14q4 -3 3 -8M107 20q7 -4 6 -13', '#ffc53a', 2.6);
  } else if (pose === 'paw') s = sit('open', 'paw', -5);
  else if (pose === 'highfive') s = sit('happy', 'high', -8);
  else if (pose === 'run') s = ground(58, 40) + `<g class="a-hop">${run('open')}</g>`;
  else if (pose === 'happy') { cls = 'a-hop'; s = stand('happy') + L('M56 30L51 25M52 40L45 39M118 24L120 19', '#ffc53a', 2.8); }
  else if (pose === 'stand') s = stand('calm');
  else if (pose === 'fetch') s = stand('calm', tennis(88, 47 + (HS - 1) * 8, 7.5));
  else if (pose === 'basket') s = stand('happy', G(88, 48, 1, L('M-12 13C-12 -4 12 -4 12 13', '#935b38', 3) + E(-5, 11, 4.5, 4, '#e04f38') + E(3, 10.5, 4.5, 4, '#79c25d') + P('M-15 12H15L12 27H-12z', '#d9a565') + L('M-14 17H14M-13 22H13M-6 12L-5 27M6 12L5 27', '#b37c40', 1.3)));
  else if (pose === 'spin') { cls = 'a-doing-spin'; s = L('M12 90C2 100 30 109 64 108S116 98 106 88M106 88l-7 1M106 88l2 7', '#ffc53a', 3, .9).replace('<path', '<path class="a-swirl"') + stand('happy').replace('style="', 'style="').replace('class="a-doing-spin"', 'class="a-doing-spin" style="transform-origin:60px 80px"'); }
  else if (pose === 'frisbee') s = ground(54, 28) + `<g transform="rotate(-16 60 70) translate(-6 -8)">${run('open')}</g>` + G(101, 30, 1, E(0, 0, 15, 5, '#22a0a8') + E(0, -1.5, 14, 3.8, '#4cc4cb') + E(0, -1.5, 7, 1.7, '#22a0a8'), '', -14);
  else if (pose === 'backflip') s = ground(60, 26) + `<g class="a-doing-flip" style="transform-origin:58px 64px"><g transform="rotate(180 58 64) translate(0 14)">${run('happy')}</g></g>` + L('M8 66C10 34 36 10 66 12M8 66l-5 -6M8 66l7 -4', '#ffc53a', 3, .9);
  else s = sit(pose === 'sit' ? 'calm' : 'open');
  if (gear === 'ball' && !['fetch', 'frisbee', 'backflip', 'run'].includes(pose)) s += tennis(pose === 'sleep' ? 112 : 107, 95, 6.5);

  const z = [.72, .86, 1][size];
  return `<svg class="a-dog a-dog-${pose}" viewBox="-4 -8 132 116" aria-hidden="true"><g transform="translate(${num(60 * (1 - z))} ${num(101 * (1 - z))}) scale(${z})">${s}</g></svg>`;
}

/* ---------- Chest and parcel ---------- */
function chestSVG(open) {
  const W = '#b4703f', WD = '#8a5030', WL = '#cf8d54', M = '#ffc53a', MD = '#d9921f';
  const box = P('M12 46H84V74C84 78 82 80 78 80H18C14 80 12 78 12 74z', W) + P('M12 46H26V80H18C14 80 12 78 12 74z', WD) + L('M26 57.5H84M26 68.5H84', WD, 1.5, .7) + R(20, 46, 8, 34, M) + R(20, 46, 3, 34, MD) + R(68, 46, 8, 34, M) + R(68, 46, 3, 34, MD) + P('M12 71H84V74C84 78 82 80 78 80H18C14 80 12 78 12 74z', '#5b3323', .25);
  const lid = P('M12 46V38C12 22 24 16 36 16H60C72 16 84 22 84 38V46z', W) + P('M12 46V38C12 22 24 16 36 16C29 22 26 32 26 46z', WD) + P('M42 16H60C68 16 76 19 80 26C70 21 56 21 42 21z', WL) + P('M20 46V28C20 23 25 18 29 17V46z', M) + P('M20 46V28C20 26 21.5 23.5 23 22V46z', MD) + P('M76 46V28C76 23 71 18 67 17V46z', M) + P('M68 46V17.2L71 18.7V46z', MD) + R(10, 42, 76, 6, M, 2) + R(10, 45.5, 76, 2.5, MD, 1);
  if (!open) return `<svg class="a-chest" viewBox="0 0 96 88" aria-hidden="true">${E(48, 81, 40, 4.5, '#0b2440', .18) + box + lid + R(39, 38, 18, 18, MD, 4) + R(40.5, 38, 15, 16.5, M, 3.5) + C(48, 45, 2.6, '#6b4020') + P('M46.7 45h2.6l.9 6h-4.4z', '#6b4020')}</svg>`;
  const rays = [-64, -40, -18, 4, 26, 48, 68].map((r, i) => `<g transform="translate(48 44) rotate(${r})">${P(`M-3 0L-6.5 ${i % 2 ? -36 : -46}H6.5L3 0z`, '#ffe28a', .55)}</g>`).join('');
  return `<svg class="a-chest" viewBox="0 0 96 88" aria-hidden="true">${E(48, 81, 40, 4.5, '#0b2440', .18)
    + `<g transform="translate(0 -4)">${P('M14 40L8 26C6 14 18 6 32 6H64C78 6 90 14 88 26L82 40z', WD) + P('M18 38L14 26C13 17 22 11 33 11H63C74 11 83 17 82 26L78 38z', '#5b3323') + P('M20 40L14.5 27C14 19 19 13.5 25 12L29 40zM76 40L81.5 27C82 19 77 13.5 71 12L67 40z', MD)}</g>`
    + `<g class="a-rays" style="transform-origin:48px 44px">${rays}</g>` + E(48, 45, 33, 6, '#fff3bf') + E(48, 45.5, 26, 4, '#fff')
    + star5(48, 32, 10, M) + star5(48, 32, 5, '#ffe9a8') + star5(28, 38, 5.5, '#ec76a6') + star5(69, 37, 6, '#4fb0d6') + C(38, 24, 2, '#fff') + C(62, 20, 2.5, '#fff') + C(58, 41, 3, '#79c25d')
    + box + R(10, 44, 76, 5, M, 2) + R(10, 46.5, 76, 2.5, MD, 1) + R(41, 50, 14, 9, MD, 3) + C(48, 54, 2.2, '#6b4020')}</svg>`;
}
// For when the dog is hidden: the morning find arrives in this instead
const parcelSVG = () => `<svg class="a-chest" viewBox="0 0 96 88" aria-hidden="true">${E(48, 81, 36, 4.5, '#0b2440', .18) + R(16, 30, 64, 50, '#d9a565', 4) + P('M20 30H30V80H20C18 80 16 78 16 76V34C16 32 18 30 20 30z', '#b9834a') + R(43, 30, 10, 50, '#e04f38') + R(16, 50, 64, 9, '#e04f38') + P('M48 30C34 32 26 24 30 17C36 11 46 18 48 30zM48 30C62 32 70 24 66 17C60 11 50 18 48 30z', '#e04f38') + P('M47 28C40 28 34 24 35 20.5C39 18 45 22 47 28zM49 28C56 28 62 24 61 20.5C57 18 51 22 49 28z', '#a83426') + C(48, 30, 5, '#f0705a')}</svg>`;

/* ---------- Finds ----------
   To add one: a row here and a drawing with the same id in FIND_ART (48 by 48). */
const FIND_SETS = [
  { id: 'pond', name: 'Pond' }, { id: 'woods', name: 'Woods' }, { id: 'beach', name: 'Beach' }, { id: 'night', name: 'Night sky' },
  { id: 'garden', name: 'Garden' }, { id: 'old', name: 'Old things' }, { id: 'toys', name: 'Toys and games' }, { id: 'trail', name: 'Trail' }
];
const FINDS = [
  ['feather', 'pond', 0, 'Heron feather', 'It was just lying there. Mostly.'],
  ['pebble', 'pond', 0, 'Skipping stone', 'Good for four skips. I fetched it after every one.'],
  ['snail', 'pond', 0, 'Snail', 'We raced home. It was closer than I would like.'],
  ['lily', 'pond', 0, 'Water lily', 'I am still a bit wet. Worth it.'],
  ['frog', 'pond', 1, 'Calm frog', 'He came willingly. We have an understanding.'],
  ['bottle', 'pond', 2, 'Message in a bottle', 'The message says "good dog". I am fairly sure.'],
  ['acorn', 'woods', 0, 'Acorn', 'A squirrel dropped it. I was nearby, barking.'],
  ['pinecone', 'woods', 0, 'Pine cone', 'Crunchy. Not food. I checked twice.'],
  ['mushroom', 'woods', 0, 'Spotty mushroom', 'I did not lick it. Please write that down.'],
  ['leaf', 'woods', 0, 'Autumn leaf', 'I chased nine hundred. This one gave up.'],
  ['egg', 'woods', 1, 'Blue eggshell', 'Already empty. The bird is out and doing well.'],
  ['stick', 'woods', 2, 'The perfect stick', 'I have trained my whole life for this.'],
  ['shell', 'beach', 0, 'Scallop shell', 'Put it to your ear. That is me, panting.'],
  ['starfish', 'beach', 0, 'Starfish', 'Five legs. Think of the running.'],
  ['seaglass', 'beach', 0, 'Sea glass', 'The sea chewed this for years. Respect.'],
  ['seaweed', 'beach', 0, 'Seaweed', 'I wore it home. People stared. Good.'],
  ['crab', 'beach', 1, 'Small crab', 'He waved. With the pinchy bit. Friends now.'],
  ['pearl', 'beach', 2, 'Pearl', 'The tiniest ball in the world. I was very careful.'],
  ['moonstone', 'night', 0, 'Moonstone', 'A bit of moon fell off. I told no one but you.'],
  ['fireflies', 'night', 0, 'Jar of fireflies', 'They asked for a lift. We let them out after.'],
  ['moth', 'night', 0, 'Velvet moth', 'It sat on my nose for an hour. I did not move.'],
  ['glowstar', 'night', 0, 'Glow star', 'Somebody\'s ceiling is missing this.'],
  ['starmap', 'night', 1, 'Star map', 'There is a dog up there. I found him first.'],
  ['fallenstar', 'night', 2, 'Fallen star', 'Still warm. I made a wish. It was about cheese.'],
  ['carrot', 'garden', 0, 'Wonky carrot', 'I dug this up. It was already planted, it turns out.'],
  ['sunflower', 'garden', 0, 'Sunflower', 'Taller than me. I had to ask it nicely.'],
  ['ladybird', 'garden', 0, 'Ladybird', 'She rode on my ear and gave directions.'],
  ['strawberry', 'garden', 0, 'Strawberry', 'There were two. There was a long walk home.'],
  ['gnome', 'garden', 1, 'Garden gnome', 'He has not blinked once. Excellent guard.'],
  ['clover', 'garden', 2, 'Four-leaf clover', 'I looked at every clover. Every single one.'],
  ['key', 'old', 0, 'Rusty key', 'It opens something. Probably the biscuit tin.'],
  ['button', 'old', 0, 'Brass button', 'Some coat, somewhere, is a little draughty.'],
  ['teacup', 'old', 0, 'Chipped teacup', 'I drank from it. Very fancy. Little paw out.'],
  ['bell', 'old', 0, 'Little bell', 'You heard me coming for a mile. Sorry.'],
  ['watch', 'old', 1, 'Pocket watch', 'It says dinner. It always says dinner.'],
  ['crown', 'old', 2, 'Tiny crown', 'It was too small for me. Try it on.'],
  ['ball', 'toys', 0, 'Lost tennis ball', 'It was not lost. It was waiting for me.'],
  ['marble', 'toys', 0, 'Marble', 'I nearly swallowed it. I did not. Growth.'],
  ['jigsaw', 'toys', 0, 'Jigsaw piece', 'Somebody is so close to finishing.'],
  ['car', 'toys', 0, 'Toy car', 'I finally caught one.'],
  ['duck', 'toys', 1, 'Rubber duck', 'It squeaks. I am sorry in advance.'],
  ['robot', 'toys', 2, 'Wind-up robot', 'He walks. I walk. We walked home together.'],
  ['boot', 'trail', 0, 'Old boot', 'Smells incredible. I will hear no arguments.'],
  ['mitten', 'trail', 0, 'Lost mitten', 'I know a paw warmer when I see one.'],
  ['berries', 'trail', 0, 'Blackberries', 'Purple tongue? No idea what you mean.'],
  ['torch', 'trail', 0, 'Torch', 'I chased the light for a while. No luck yet.'],
  ['compass', 'trail', 1, 'Compass', 'North is that way. Home is this way. Easy.'],
  ['fossil', 'trail', 2, 'Fossil', 'Very old. Not a bone. I am over it.']
].map(([id, set, r, name, line]) => ({ id, set, rarity: ['common', 'uncommon', 'rare'][r], name, line }));

const eyes = (x, y, gap, r = 1.4) => [x - gap, x + gap].map(q => C(q, y, r, '#2b2438') + C(q + r * .35, y - r * .35, r * .36, '#fff')).join('');
const smile = (x, y, w, s = '#2b2438') => L(`M${x - w} ${y}Q${x} ${y + w * 1.1} ${x + w} ${y}`, s, 1.3);
const FIND_ART = {
  feather: () => P('M10 41C6 24 16 9 40 5C43 21 32 36 14 37z', '#8fa3c2') + P('M10 41C20 26 30 15 40 5C43 21 32 36 14 37z', '#b9c8de') + P('M40 5C43 11 42 17 40 21L30 15z', '#4c5f86') + L('M7 44C14 30 26 16 37 8', '#5d7196', 1.8) + L('M17 28L12 25M22 22L18 17M23 33L20 26M30 27L27 18', '#6c81a5', 1.3),
  pebble: () => E(24, 28, 19, 12, '#7f8ba3') + P('M7 24C10 14 38 13 42 25C40 33 12 33 7 24z', '#a9b4c7') + E(30, 20.5, 6, 2.5, '#d3dae6') + L('M9 27C18 33 32 33 41 26', '#eef1f6', 2),
  snail: () => P('M5 40C10 34 14 33 24 33C32 33 34 30 35 24C36 18 43 19 43 25C43 34 38 41 28 41H8C5 41 4 41 5 40z', '#e6c08a') + L('M37 21L35 13M41 21L43 13', '#e6c08a', 2) + C(35, 12.5, 1.9, '#2b2438') + C(43.2, 12.5, 1.9, '#2b2438') + C(20, 23, 14, '#c56a44') + C(21.5, 22, 10.5, '#e58f5c') + L('M20 24C17 22 20 17 24 19C30 22 26 31 19 30C11 28 11 16 20 13', '#a04e2f', 2.4) + smile(40.5, 27, 2),
  lily: () => E(24, 36, 21, 8, '#2f8a55') + P('M24 36L45 32C44 29 41 28 38 27z', '#a5dcee') + E(24, 35, 16, 5, '#4fae66') + P('M24 34C10 34 6 25 7 20C13 20 17 22 19 26C17 17 20 11 24 7C28 11 31 17 29 26C31 22 35 20 41 20C42 25 38 34 24 34z', '#ec76a6') + P('M24 34C18 28 18 16 24 9C30 16 30 28 24 34z', '#f9b3cd') + P('M24 34C16 33 11 28 11 23C18 24 22 28 24 34zM24 34C32 33 37 28 37 23C30 24 26 28 24 34z', '#f492b8') + E(24, 31, 4, 2.6, '#ffc53a'),
  frog: () => E(24, 40, 16, 3, '#0b2440', .15) + P('M5 39C3 30 10 27 14 30L34 30C38 27 45 30 43 39C40 42 33 41 32 38H16C15 41 8 42 5 39z', '#3f9450') + P('M9 27C9 17 16 14 24 14S39 17 39 27C39 36 33 39 24 39S9 36 9 27z', '#62b858') + E(24, 32, 10, 6.5, '#d8efa6') + C(15, 13, 5.5, '#62b858') + C(33, 13, 5.5, '#62b858') + C(15, 12.5, 3.8, '#fff') + C(33, 12.5, 3.8, '#fff') + P('M11.2 12.5h7.6a3.8 3.8 0 0 1 -7.6 0zM29.2 12.5h7.6a3.8 3.8 0 0 1 -7.6 0z', '#2b2438') + L('M14 23Q24 30 34 23', '#2d6b3a', 1.7) + C(13, 25, 2, '#f08c8c', .6) + C(35, 25, 2, '#f08c8c', .6),
  bottle: () => `<g transform="rotate(38 24 24)">${R(20, 0, 8, 7, '#b4703f', 1.5) + P('M19.5 6H28.5V13C33 16 35 19 35 24V42C35 45 33 46.5 31 46.5H17C15 46.5 13 45 13 42V24C13 19 15 16 19.5 13z', '#7fcfc6') + R(17, 22, 14, 19, '#fdf0cf', 2) + L('M20 27H28M20 31H28M20 35H25', '#b08e55', 1.5) + R(15.5, 27, 17, 4, '#e04f38', 1, .9) + L('M31.5 20V41', '#e4fbf7', 2, .8) + R(18.5, 6, 11, 3, '#57aaa2', 1)}</g>`,
  acorn: () => P('M10 21H38C38 33 31 38 24 44C17 38 10 33 10 21z', '#c98a45') + P('M25 21H38C38 33 31 38 24 44C29 36 29 28 25 21z', '#e2aa62') + P('M7 21C6 11 15 9 24 9S42 11 41 21C41 24 38 24 36 24H12C10 24 7 24 7 21z', '#7f5535') + L('M12 14L18 21M19 10.5L27 21M28 10L35 20M36 14L30 22M28 10L18 21M20 10.5L11 20', '#a5754b', 1.4) + L('M24 9C24 6 26 4 28 3', '#7f5535', 3.2),
  pinecone: () => P('M24 4C34 10 40 22 36 33C33 41 28 44 24 44S15 41 12 33C8 22 14 10 24 4z', '#6e4631') + [[24, 9, 5], [18, 15, 5], [30, 15, 5], [14.5, 22, 5], [24, 21, 5.5], [33.5, 22, 5], [16, 30, 5.5], [24, 28.5, 5.5], [32, 30, 5.5], [20, 37, 5.5], [28.5, 37, 5.5]].map(([x, y, r]) => P(`M${x - r} ${y - 1}Q${x} ${y - 4} ${x + r} ${y - 1}Q${x + r * .6} ${y + 5} ${x} ${y + 6}Q${x - r * .6} ${y + 5} ${x - r} ${y - 1}z`, '#b57f52') + P(`M${x - r} ${y - 1}Q${x} ${y - 4} ${x + r} ${y - 1}Q${x} ${y + 1.5} ${x - r} ${y - 1}z`, '#dcae7c')).join(''),
  mushroom: () => P('M17 25H31C30 32 33 37 34 41C34 45 14 45 14 41C15 37 18 32 17 25z', '#fbf0dc') + P('M17 25H22C21 33 19 39 20 44C16 44 14 43 14 41C15 37 18 32 17 25z', '#e2cfae') + P('M4 25C4 12 13 5 24 5S44 12 44 25C44 29 38 29 24 29S4 29 4 25z', '#d9402f') + P('M24 5C35 5 44 12 44 25C44 28 40 28.7 34 28.9C38 20 34 10 24 5z', '#f0624c') + E(15, 15, 4, 3.5, '#fff') + E(28, 12, 4.5, 3.5, '#fff') + E(23, 22, 3.5, 2.8, '#fff') + E(37, 20, 3, 3.5, '#fff') + E(9.5, 23.5, 2.5, 2, '#fff'),
  leaf: () => P('M24 3L29 12L36 9L35 17L45 19L38 25L41 32L31 31L25 37L18 31L7 33L10 26L3 20L13 18L12 9L19 13z', '#e4742f') + P('M24 3L29 12L36 9L35 17L45 19L38 25L41 32L31 31L25 37z', '#f59b42') + L('M24 9L25 45M25 30L36 20M25 30L13 21M25 22L31 14M24.5 22L17 15', '#a84b1d', 1.7),
  egg: () => P('M8 28C8 28 9 44 24 44S40 28 40 28L35 23L30 29L25 22L19 29L14 23z', '#6fc3d6') + P('M29 27.7L30 29L35 23L40 28C40 28 39 44 24 44C33 40 33 33 29 27.7z', '#9adbe8') + P('M8 28L14 23L19 29L25 22L30 29L35 23L40 28C36 32 12 32 8 28z', '#f3fbfd') + `<g transform="translate(3 -3) rotate(-14 24 14)">${P('M13 19C14 10 19 4 24 4S34 10 35 19L30 15L26 20L22 15L18 20z', '#6fc3d6') + P('M26 4.3C31 6 34 12 35 19L30 15z', '#9adbe8') + C(21, 10, 1.3, '#47809a') + C(27, 9, 1, '#47809a')}</g>` + [[16, 36], [22, 40], [29, 36], [34, 34], [24, 35]].map(([x, y]) => C(x, y, 1.3, '#47809a')).join(''),
  stick: () => L('M6 41L42 8', '#7a4f33', 7) + L('M8 38.5L42 7.5', '#b17b4e', 3.2) + L('M24 24L20 10', '#7a4f33', 5) + L('M24.5 22L21 11', '#b17b4e', 2) + L('M31 18L42 21', '#7a4f33', 4) + P('M20 11C13 11 11 5 12 2C19 2 22 6 20 11z', '#6cbf5a') + P('M42 21C46 24 46 30 44 32C39 30 38 25 42 21z', '#6cbf5a') + star5(9, 17, 4.5, '#ffc53a') + star5(33, 38, 5.5, '#ffc53a') + star5(18, 44, 2.6, '#ffd976'),
  shell: () => P('M18 38H30L33 44H15z', '#e0806a') + P('M24 41C10 36 3 27 5 16C9 13 11 13 13 13C14 9 17 7 20 8C22 5 26 5 28 8C31 7 34 9 35 13C37 13 39 13 43 16C45 27 38 36 24 41z', '#f5a58a') + P('M24 41L28 8C31 7 34 9 35 13C37 13 39 13 43 16C45 27 38 36 24 41z', '#fbc3aa') + L('M24 40V8M23 39L13 14M25 39L35 14M21 39L6 19M27 39L42 19', '#d9745c', 1.7),
  starfish: () => L('M24 25L24 9M24 25L40 20M24 25L34 40M24 25L14 40M24 25L8 20', '#e8743b', 11) + C(24, 25, 10, '#e8743b') + L('M25 24L25 10M25 24L39.5 20M25 24L34 38.5', '#f99a5b', 4) + [[24, 10], [24, 15], [38, 20.5], [33, 22], [33, 37.5], [30, 33], [15, 37.5], [18, 33], [10, 20.5], [15, 22]].map(([x, y]) => C(x, y, 1.1, '#ffe0bd')).join('') + eyes(24, 23.5, 3.5, 1.5) + smile(24, 27, 2.5),
  seaglass: () => P('M7 28C5 18 14 13 21 14C28 14 30 21 28 29C26 36 9 37 7 28z', '#58c0a6') + P('M10 24C11 18 17 16 21 17C18 20 14 21 10 24z', '#b4ecdc') + P('M25 13C28 5 39 4 42 11C45 18 40 26 34 25C27 25 23 19 25 13z', '#5a9fe0') + P('M31 9C35 6 40 8 40 13C37 11 34 10 31 9z', '#bcdcfb') + P('M26 35C28 28 38 26 42 32C46 39 40 45 33 44C27 44 24 40 26 35z', '#f0b64a') + P('M31 32C35 30 39 31 40 35C37 33 34 33 31 32z', '#fde3a8'),
  seaweed: () => L('M24 45C18 36 28 30 22 21C18 14 24 9 22 3', '#2c7a55', 5) + L('M23 44C14 38 14 31 10 26C7 21 11 17 8 12', '#3f9a62', 4.5) + L('M25 44C33 39 31 32 37 26C41 21 36 16 40 10', '#3f9a62', 4.5) + [[10, 26], [14, 34], [8.5, 17], [37, 26], [33, 34], [38.5, 17], [23, 24], [22, 12], [24, 34]].map(([x, y]) => C(x, y, 3.2, '#74c077') + C(x + .9, y - .9, 1, '#d0f0c0')).join('') + E(24, 45, 8, 2.5, '#e3c98f'),
  crab: () => L('M12 31L4 34M12 35L6 41M36 31L44 34M36 35L42 41', '#c23f2c', 3) + L('M12 26C6 24 6 19 9 16M36 26C42 24 42 19 39 16', '#c23f2c', 3.5) + P('M9 17C2 16 2 6 9 4L9 10L14 6C17 12 14 17 9 17zM39 17C46 16 46 6 39 4L39 10L34 6C31 12 34 17 39 17z', '#e6573d') + L('M19 22V15M29 22V15', '#c23f2c', 2.2) + E(24, 31, 15, 10.5, '#e6573d') + P('M24 20.5C33 20.5 39 25 39 31C39 35 36 38 33 40C36 32 33 24 24 20.5z', '#f67d5e') + C(19, 13.5, 3.6, '#fff') + C(29, 13.5, 3.6, '#fff') + C(19.5, 13.5, 2, '#2b2438') + C(29.5, 13.5, 2, '#2b2438') + smile(24, 31, 4.5, '#7e2418'),
  pearl: () => P('M4 25C6 11 15 5 24 5S42 11 44 25C36 29 12 29 4 25z', '#8a7fb0') + P('M8 23C10 13 17 9 24 9S38 13 40 23C32 26 16 26 8 23z', '#d9cdf0') + L('M24 24V10M17 24L14 13M31 24L34 13', '#b9aadb', 1.5) + P('M3 30C12 26 36 26 45 30C43 39 34 44 24 44S5 39 3 30z', '#6f6496') + E(24, 30.5, 18, 4.5, '#f3c6d3') + C(24, 26, 7.5, '#fffaf2') + P('M17 28C18 34 29 35 31 28C28 31 21 31 17 28z', '#d9d3e8') + C(26.5, 23.5, 2.2, '#fff') + L('M35 8V3M32.5 5.5H37.5M42 13V10M40.5 11.5H43.5', '#ffc53a', 1.5),
  moonstone: () => P('M8 30L12 14L25 6L39 13L42 29L31 42L15 41z', '#8fa0dc') + P('M25 6L39 13L42 29L31 42L28 24z', '#b7c4f3') + P('M12 14L25 6L28 24L15 41L8 30z', '#7687c9') + P('M12 14L25 6L28 24z', '#dfe6ff') + P('M28 24L42 29L31 42L15 41z', '#97a7e4') + L('M39 7V1M36 4H42M7 9V5M5 7H9', '#ffc53a', 1.6),
  fireflies: () => R(14, 4, 20, 7, '#9a6a44', 2) + R(14, 8, 20, 3, '#7a4f33', 1) + P('M13 11H35C39 14 40 18 40 22V39C40 43 38 45 34 45H14C10 45 8 43 8 39V22C8 18 9 14 13 11z', '#4a6b8c') + P('M13 14H35C37 16 37.5 19 37.5 22V39C37.5 41 36 42.5 34 42.5H14C12 42.5 10.5 41 10.5 39V22C10.5 19 11 16 13 14z', '#2f4a70') + [[18, 22], [30, 27], [20, 35], [31, 18], [29, 37]].map(([x, y]) => C(x, y, 5, '#ffe86b', .3) + C(x, y, 2.3, '#fff3a0')).join('') + L('M13.5 20V37', '#b9d4ea', 2, .7),
  moth: () => P('M23 20C16 7 5 7 3 11C3 20 8 27 20 27z', '#7a6bb0') + P('M25 20C32 7 43 7 45 11C45 20 40 27 28 27z', '#9a8bd0') + P('M21 26C11 26 8 33 11 38C16 41 22 36 23 29zM27 26C37 26 40 33 37 38C32 41 26 36 25 29z', '#c7b8ec') + C(12, 16, 3.5, '#ffd976') + C(36, 16, 3.5, '#ffd976') + C(12, 16, 1.6, '#4b3a7a') + C(36, 16, 1.6, '#4b3a7a') + C(15, 33, 1.8, '#7a6bb0') + C(33, 33, 1.8, '#7a6bb0') + L('M22 13C21 8 17 6 15 6M26 13C27 8 31 6 33 6', '#4b3a7a', 1.5) + E(24, 25, 3.6, 11, '#4b3a7a') + C(24, 15.5, 4, '#5e4b93') + C(22.5, 15, .9, '#fff') + C(25.5, 15, .9, '#fff'),
  glowstar: () => C(24, 25, 22, '#c9f27a', .28) + P('M24 5C26 5 28 14 30 16C32 18 42 17 43 19C44 21 36 27 35 30C34 33 38 41 36 42C34 44 27 38 24 38S14 44 12 42C10 41 14 33 13 30C12 27 4 21 5 19C6 17 16 18 18 16C20 14 22 5 24 5z', '#b7e85f') + P('M24 5C26 5 28 14 30 16C32 18 42 17 43 19C44 21 36 27 35 30C34 33 38 41 36 42C34 44 27 38 24 38C31 32 31 16 24 5z', '#d7f799') + eyes(24, 24, 4.5, 1.8) + smile(24, 28, 3),
  starmap: () => P('M4 11L17 6L31 11L44 6V37L31 42L17 37L4 42z', '#2f3f86') + P('M17 6L31 11V42L17 37z', '#42559f') + L('M10 16L15 26L23 20L33 25L39 14M23 20L24 32', '#9fb1f0', 1.2) + star5(10, 16, 3, '#ffe28a') + star5(15, 26, 2.6, '#fff') + star5(23, 20, 3.2, '#ffe28a') + star5(33, 25, 2.8, '#fff') + star5(39, 14, 3, '#ffe28a') + star5(24, 32, 2.6, '#fff') + P('M37 29A5 5 0 1 0 41 35A5.5 5.5 0 0 1 37 29z', '#ffe28a'),
  fallenstar: () => P('M44 3L20 20L28 28z', '#ff9d5c', .8) + P('M34 3L15 22L22 26zM45 14L24 26L27 34z', '#ffc53a', .7) + star5(18, 29, 16, '#ffb52a') + P('M18 13L22.5 24.5L33 24L25 31.5L28 42L18 36z', '#ffd45e') + eyes(18, 28, 4, 1.7) + smile(18, 32, 2.7) + C(11.5, 31.5, 1.7, '#f0705a', .5) + C(24.5, 31.5, 1.7, '#f0705a', .5),
  carrot: () => P('M27 20C22 6 27 2 30 3C32 8 31 14 30 19zM29 20C33 8 40 5 43 7C42 13 36 18 31 21zM30 21C36 17 44 18 45 21C42 25 35 25 30 23z', '#58ad55') + P('M22 17C28 14 36 21 33 27C28 34 22 33 18 37C15 40 12 43 6 44C4 44 4 42 5 40C8 36 7 34 11 29C14 25 15 20 22 17z', '#f0802f') + P('M31 20C34 23 34 26 33 27C28 34 22 33 18 37C15 40 12 43 6 44C15 38 26 32 31 20z', '#ff9f4d') + L('M17 23L22 26M12 30L16 32M25 29L29 31M18 34L20 36', '#c05e1b', 1.7),
  sunflower: () => L('M24 26V46', '#3f9450', 3.6) + P('M24 40C15 42 10 37 10 33C17 31 23 34 24 40zM24 43C32 44 38 40 38 36C31 34 26 38 24 43z', '#5bb35a') + Array.from({ length: 12 }, (_, i) => `<g transform="translate(24 17) rotate(${i * 30})">${E(0, -11.5, 3.4, 5.5, i % 2 ? '#ffc53a' : '#f5a623')}</g>`).join('') + C(24, 17, 8, '#7a4a2c') + C(24, 17, 5.5, '#95603b') + [[22, 15], [26, 15], [24, 18.5], [21, 19], [27, 19]].map(([x, y]) => C(x, y, .9, '#5a341d')).join(''),
  ladybird: () => L('M9 22L4 19M8 29H3M10 36L5 40M39 22L44 19M40 29H45M38 36L43 40', '#2b2438', 2.4) + L('M19 9C18 5 15 4 13 4M29 9C30 5 33 4 35 4', '#2b2438', 1.9) + C(24, 14, 9, '#35304a') + E(24, 28, 17, 16, '#dc3f30') + P('M24 12C34 12 41 19 41 28S34 44 24 44C35 36 35 20 24 12z', '#f2634c') + P('M10 19C14 10 34 10 38 19C32 22 16 22 10 19z', '#35304a') + L('M24 20V44', '#35304a', 2) + [[16, 27, 3], [32, 27, 3], [17, 36, 2.6], [31, 36, 2.6]].map(([x, y, r]) => C(x, y, r, '#35304a')).join('') + C(18.5, 14.5, 2.5, '#fff') + C(29.5, 14.5, 2.5, '#fff') + C(18.8, 14.5, 1.2, '#2b2438') + C(29.2, 14.5, 1.2, '#2b2438'),
  strawberry: () => P('M24 45C13 40 5 28 7 19C9 11 19 12 24 14C29 12 39 11 41 19C43 28 35 40 24 45z', '#dc3b3b') + P('M29 13C35 12 40 14 41 19C43 28 35 40 24 45C33 34 35 22 29 13z', '#f26057') + P('M24 13L10 16C9 10 15 8 19 9L16 5C21 4 24 6 24 9C24 6 27 4 32 5L29 9C33 8 39 10 38 16z', '#4ba653') + L('M24 9V3', '#3a8745', 2.6) + [[15, 22], [23, 21], [32, 22], [18, 29], [27, 28], [34, 29], [23, 35], [30, 34], [18, 35.5]].map(([x, y]) => E(x, y, 1, 1.6, '#ffe39a')).join(''),
  gnome: () => E(24, 44, 15, 2.5, '#0b2440', .15) + P('M12 44C10 34 14 27 24 27S38 34 36 44z', '#3f74d4') + P('M14 43C14 40 22 40 22 44H13zM26 44C26 40 34 40 35 44z', '#5a3a2a') + P('M13 24C11 34 18 41 24 41S37 34 35 24z', '#fff') + P('M29 24H35C37 34 30 41 24 41C30 37 31 30 29 24z', '#e6ebf5') + P('M24 2C30 6 36 17 37 24C33 27 15 27 11 24C12 17 18 6 24 2z', '#dc3f30') + P('M24 2C30 6 36 17 37 24C35.5 25.3 32 26 28 26.2C32 18 29 9 24 2z', '#f2634c') + P('M15 24.5C20 27 28 27 33 24.5C34 30 30 31 24 30S14 30 15 24.5z', '#f6c9a5') + C(24, 29, 3, '#eba287') + eyes(24, 26.5, 5, 1.3) + P('M24 32C19 30 16 32 14 35C18 37 22 36 24 33C26 36 30 37 34 35C32 32 29 30 24 32z', '#fff') + L('M17 35Q22 35 24 33Q26 35 31 35', '#ccd5e6', 1),
  clover: () => L('M25 25C26 34 29 40 35 45', '#3a8745', 3.4) + [0, 90, 180, 270].map((r, i) => `<g transform="translate(24 22) rotate(${r + 8})">${P('M0 0C-13 -5 -12 -18 -5 -18C-2 -18 0 -16 0 -14C0 -16 2 -18 5 -18C12 -18 13 -5 0 0z', i % 2 ? '#4fae5a' : '#66c266') + L('M0 -3V-11', '#a6e294', 1.7)}</g>`).join('') + L('M41 41V36M38.5 38.5H43.5M7 41V38M5.5 39.5H8.5', '#ffc53a', 1.6),
  key: () => `<circle cx="14" cy="14" r="8" stroke="#a5613a" stroke-width="5.5"/>` + L('M20 20L41 41', '#a5613a', 5) + L('M33 33L27 39M39 39L34 44', '#a5613a', 4.5) + `<path d="M9 9A7.5 7.5 0 0 1 21 13" stroke="#d8955f" stroke-width="2.2" stroke-linecap="round"/>` + L('M22 21L40 39', '#d8955f', 1.7),
  button: () => C(24, 25, 20, '#b57a1f') + C(24, 23.5, 20, '#e5ae3c') + C(24, 23.5, 14.5, '#c48a25') + C(24, 24.5, 13.5, '#efc058') + [[19.5, 20], [28.5, 20], [19.5, 29], [28.5, 29]].map(([x, y]) => C(x, y, 2.7, '#7c5012')).join('') + L('M20 20L28 29M28 20L20 29', '#d9503f', 1.8) + L('M10 15C13 9 19 6 25 6', '#fbe3a1', 2.2),
  teacup: () => E(23, 42, 20, 4, '#c5d2e8') + E(23, 40.5, 17, 3, '#e6edf8') + `<path d="M37 21C46 18 47 33 34 33" stroke="#dfe7f4" stroke-width="4" stroke-linecap="round"/>` + P('M6 15H22L25 19L28 15H40C40 30 34 40 23 40S6 30 6 15z', '#f4f7fc') + P('M6 15H13C13 28 16 36 22 40C12 39 6 29 6 15z', '#d3ddee') + [[14, 26], [24, 29], [33, 25]].map(([x, y]) => C(x - 1.8, y, 2, '#ec76a6') + C(x + 1.8, y, 2, '#ec76a6') + C(x, y - 2, 2, '#ec76a6') + C(x, y + 2, 2, '#ec76a6') + C(x, y, 1.3, '#ffc53a')).join('') + L('M6 15.5H21.5M28.5 15.5H40', '#5a86d6', 2) + L('M17 10C15 7 19 6 17 3M25 10C23 7 27 6 25 3', '#b9c8de', 1.8),
  bell: () => L('M24 10V7', '#b57a1f', 3) + `<circle cx="24" cy="6" r="3.5" stroke="#d9503f" stroke-width="2.4"/>` + C(24, 40, 4.5, '#9a651a') + P('M24 9C34 9 36 17 37 26C37.5 32 40 34 42 37H6C8 34 10.5 32 11 26C12 17 14 9 24 9z', '#e0a535') + P('M27 9.3C34.5 10.5 36 18 37 26C37.5 32 40 34 42 37H31C33 28 33 15 27 9.3z', '#f3c769') + R(4, 35, 40, 4.5, '#c48a25', 2.2) + L('M18 15C16 19 16 24 15.5 28', '#fbe3a1', 2.4) + L('M3 18C1 22 1 25 2 28M45 18C47 22 47 25 46 28', '#f0a53a', 1.8),
  watch: () => `<circle cx="24" cy="6" r="3.6" stroke="#c48a25" stroke-width="2.4"/>` + R(21.5, 8, 5, 5, '#c48a25', 1) + C(24, 28, 17.5, '#b57a1f') + C(24, 27, 17, '#e9b548') + C(24, 27, 13.5, '#fffaf0') + L('M24 15.5V18M24 36V38.5M12.5 27H15M33 27H35.5', '#6b5a3a', 1.6) + L('M24 27V19.5M24 27L29 30', '#2b2438', 2.2) + C(24, 27, 1.7, '#d9503f') + L('M29.5 5C36 5 38 9 44 7', '#c48a25', 2),
  crown: () => P('M6 38L3 14L15 24L24 7L33 24L45 14L42 38z', '#e5a92f') + P('M24 7L33 24L45 14L42 38H27C31 28 29 17 24 7z', '#ffd05a') + R(6, 34, 36, 7, '#c98a1f', 2) + C(24, 7, 3.2, '#e8566f') + C(3.8, 13.5, 2.7, '#4fb0d6') + C(44.2, 13.5, 2.7, '#4fb0d6') + C(24, 37.5, 2.4, '#e8566f') + C(14, 37.5, 1.9, '#8fe0c0') + C(34, 37.5, 1.9, '#8fe0c0') + P('M24 19L27.5 25L24 31L20.5 25z', '#9474dc'),
  ball: () => tennis(24, 25, 18.5) + L('M11 40l-3 3M8 34l-4 1', '#b9c33a', 1.6),
  marble: () => C(24, 24, 19, '#2f7fc0') + P('M9 12C20 14 30 22 34 40C41 36 43 30 43 24C38 14 24 6 14 8C12 9 10 11 9 12z', '#f5a02f') + P('M14 8C26 10 36 20 39 36C41.5 33 43 28 43 24C41 14 32 5 22 5C19 5 16 6.5 14 8z', '#f9dd6a') + P('M6 19C15 22 24 30 26 43C22 43.5 18 42 15 40.5C14 32 11 26 5.2 21z', '#e25a7c') + E(16, 14, 5, 3.2, '#fff', .75) + L('M13 38C17 41 23 42 28 41', '#9fd3f5', 1.8),
  jigsaw: () => P('M7 13H18C15 5 28 3 26 13H38V24C47 21 48 34 38 32V43H27C30 35 17 34 19 43H7V32C15 35 15 21 7 24z', '#2f9aa3') + P('M26 13H38V24C47 21 48 34 38 32V43H27C28 40 27 38.5 25.5 37.5C31 30 31 21 25 14.5C25.7 14.2 26 13.6 26 13z', '#54bcc2') + P('M11 17H17C16 18.5 13 19 11 19z', '#b5e7ea') + star5(24, 26, 4.5, '#ffd976'),
  car: () => E(24, 40, 20, 2.6, '#0b2440', .15) + P('M13 14C14 11 16 10 19 10H29C32 10 34 11 36 14L40 22H9z', '#b93527') + P('M15.5 20L18 14H24V20zM26.5 14H30C32 14 33 15 34 16.5L36 20H26.5z', '#c5ecf5') + P('M4 27C4 23 6 21 10 21H38C43 21 45 24 45 28V34C45 36 44 37 42 37H7C5 37 4 36 4 34z', '#e6503a') + P('M4 32H45V34C45 36 44 37 42 37H7C5 37 4 36 4 34z', '#b93527') + E(42.5, 27, 2, 2.5, '#ffe28a') + R(8, 25.5, 22, 2.6, '#fff', 1.3) + [13.5, 35].map(x => C(x, 36.5, 6, '#2b2438') + C(x, 36.5, 2.8, '#cfd7e4')).join(''),
  duck: () => P('M5 28C9 31 12 29 15 27H30C35 27 42 25 45 21C46 34 39 43 25 43C13 43 5 38 5 28z', '#f5b51f') + P('M45 21C46 34 39 43 25 43C34 39 37 33 36 26C40 25 43 23.5 45 21z', '#ffd45e') + C(18, 17, 11.5, '#ffc93c') + P('M18 5.5C25 5.5 29.5 11 29.5 17S25 28 20 28.3C26 23 26 11 18 5.5z', '#ffdd7a') + P('M8 16C2 16 1 19 1.5 21C5 23 9 22 10 20z', '#ee6f2d') + C(14, 14.5, 2.2, '#2b2438') + C(14.7, 13.8, .8, '#fff') + P('M23 31C28 29 35 31 36 34C33 39 24 38 23 31z', '#e39b12') + L('M4 45C9 43 12 46 17 45S28 43 33 45S41 44 44 45', '#7cc7e6', 2.2),
  robot: () => L('M24 8V4', '#7d889c', 2) + C(24, 3.5, 2.6, '#e6503a') + R(38, 28, 5, 3, '#c98a1f') + `<circle cx="44" cy="26" r="2.6" stroke="#e5a92f" stroke-width="1.9"/><circle cx="44" cy="32.5" r="2.6" stroke="#e5a92f" stroke-width="1.9"/>` + L('M12 28L6 33M36 27L37 27', '#7d889c', 3) + C(6, 34, 3, '#4f5b73') + R(15, 39, 6, 6, '#4f5b73', 1.5) + R(27, 39, 6, 6, '#4f5b73', 1.5) + R(11, 8, 26, 15, '#58b7bd', 4) + R(29, 8, 8, 15, '#83d2d4', 4) + R(14, 11, 20, 9, '#23364f', 3) + C(19.5, 15.5, 2.5, '#ffe28a') + C(28.5, 15.5, 2.5, '#ffe28a') + R(12, 24.5, 24, 16, '#e6503a', 3) + R(29, 24.5, 7, 16, '#f67d5e', 3) + R(16, 28, 10, 7, '#fff3d6', 1.5) + L('M21 34L23.5 30', '#e6503a', 1.5) + C(30.5, 30, 1.6, '#ffc53a') + C(30.5, 35, 1.6, '#83d2d4'),
  boot: () => P('M12 5H29V24C33 28 43 27 44 34V39H12z', '#9a5f38') + P('M22 5H29V24C33 28 43 27 44 34V39H36C36 30 24 32 22 22z', '#b97a4a') + P('M10 38H45V41C45 43 44 44 42 44H28L26 42H22V44H12C11 44 10 43 10 42z', '#4a3428') + R(10.5, 3, 20, 5, '#e0b07a', 2) + L('M22 13L30 12M22 18L30 17M23 23L31 23', '#ffe3b0', 2) + P('M13 24C16 23 18 26 17 29C15 30 13 29 12 28z', '#7a4628') + L('M36 25C38 22 42 23 41 19', '#7bbf62', 1.6) + C(41, 18, 2, '#9bd97b'),
  mitten: () => P('M15 34C9 28 9 14 14 8C19 3 30 3 33 9C35 13 35 17 35 20C37 16 42 15 44 18C45 22 40 29 35 34z', '#d94a5c') + P('M27 5C30 6 32 7 33 9C35 13 35 17 35 20C37 16 42 15 44 18C45 22 40 29 35 34H28C32 24 32 12 27 5z', '#f0707c') + R(12, 33, 26, 11, '#fbf0dc', 3) + L('M17 35V42M22 35V42M27 35V42M32 35V42', '#dcc9a6', 1.8) + L('M23 13V25M17.5 16L28.5 22M28.5 16L17.5 22', '#fff', 2) + L('M12.5 28L15 26', '#fff', 1.5),
  berries: () => P('M24 14C15 14 10 9 9 4C17 2 24 6 24 14zM25 14C32 14 38 10 40 4C32 1 25 6 25 14z', '#58ad55') + L('M24 14V7', '#3a8745', 2) + [[17, 21], [25, 19], [32, 22], [13, 27], [21, 27], [29, 28], [36, 28], [17, 34], [25, 35], [33, 34], [21, 40.5], [29, 40.5]].map(([x, y], i) => C(x, y, 5.4, i % 3 ? '#5b3a86' : '#45296d') + C(x + 1.6, y - 1.7, 1.6, '#b79ae0')).join(''),
  torch: () => P('M29 14L45 2V22L33 20z', '#ffe28a', .65) + `<g transform="translate(3 5) rotate(-40 24 24) scale(.86)">${P('M31 12.5H38C40 12.5 41 14 41 16V32C41 34 40 35.5 38 35.5H31L25 30H4C2 30 1 28.5 1 27V21C1 19.5 2 18 4 18H25z', '#e6503a') + P('M1 26H25L31 31H41V32C41 34 40 35.5 38 35.5H31L25 30H4C2 30 1 28.5 1 27z', '#b93527') + E(41, 24, 3, 11.5, '#fff6cf') + R(10, 16.5, 8, 3.5, '#ffc53a', 1.5) + L('M5 21V27', '#ffb3a3', 1.6) + L('M47 24H52M46 14L50 10M46 34L50 38', '#ffc53a', 2.2)}</g>`,
  compass: () => R(21, 1, 6, 6, '#c48a25', 2) + C(24, 26, 19.5, '#b57a1f') + C(24, 25, 19, '#e9b548') + C(24, 25, 15, '#f7fbff') + L('M24 11.5V14M24 36V38.5M10.5 25H13M35 25H37.5', '#6c7a94', 1.8) + `<g transform="rotate(35 24 25)">${P('M24 13L28 25H20z', '#e04f38') + P('M24 37L20 25H28z', '#5a6b8c')}</g>` + C(24, 25, 2, '#2b2438') + L('M10 20C12 14 17 10 22 9', '#fbe3a1', 1.8),
  fossil: () => P('M5 26C4 14 12 5 25 4C37 5 45 14 44 27C43 38 34 45 23 44C12 43 6 36 5 26z', '#a59883') + P('M25 4C37 5 45 14 44 27C43 38 34 45 23 44C36 37 38 16 25 4z', '#c2b69f') + `<path d="M24 26C22 23 26 20 29 23C33 28 26 34 20 31C12 27 14 14 25 13C37 13 40 27 34 34C30 38.5 24 39.5 19 38" stroke="#6f6250" stroke-width="4.5" stroke-linecap="round"/><path d="M24 26C22 23 26 20 29 23C33 28 26 34 20 31C12 27 14 14 25 13C37 13 40 27 34 34" stroke="#efe3c8" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.5 3"/>`
};
function findSVG(id, { silhouette } = {}) {
  if (!FIND_ART[id]) return '';
  let s = FIND_ART[id]();
  if (silhouette) s = s.replace(/<(ellipse|path|rect)[^>]*opacity="[^"]*"[^>]*\/>/g, '').replace(/(fill|stroke)="#[^"]*"/g, '$1="var(--a-sil)"');
  return `<svg class="a-find" viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`;
}
return { FINDS, FIND_SETS, LANDMARKS, UNLOCKS, DOG_OPTIONS, valleySVG, landmarkSVG, dogSVG, chestSVG, parcelSVG, findSVG, unlockSVG, ornamentSVG };
})();
