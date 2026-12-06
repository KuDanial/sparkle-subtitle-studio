/* Sparkle Subtitle Studio v1.3.0 — vanilla JS, no build step. */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const OVERLAY = document.documentElement.classList.contains('overlay-mode');
const REF_W = 1280; // size slider is in px at a 1280-wide stage; scaled for other widths

/* ------------------------------------------------------------------ settings */
// S = style settings (synced to overlay). P = dashboard-only preferences.
const DEFAULTS = {
  anim: 'jelly', display: 'bevel', align: 'center', maxWords: 4, lines: 2,
  hl: true, caps: false, strokeOn: false,
  font: 'Montserrat', localFont: '', size: 52, weight: 900, strokeWidth: 4, depth: 6,
  textColor: '#ffffff', highlightColor: '#ffd21a', strokeColor: '#000000', boxColor: '#14161a',
  textAlpha: 100, boxAlpha: 85, strokeAlpha: 100,
  motionBlur: 60, dual: false, subSize: 52, subColor: '#ffffff',
  x: 50, y: 78, lowRam: false, safeObs: true,
};
const PREF_DEFAULTS = { bg: 'alpha', freePos: true, accent: '#22d3ee', langs: ['ms'], showFillers: true, detectLaugh: true, detectUhh: true, translateTo: 'en', autoClear: 3, dict: '' };
const PRESET_EXCLUDE = ['x', 'y', 'lowRam', 'safeObs'];

const BUILTIN_PRESETS = [
  { name: 'Chrome Bevel (Yellow)', s: { display: 'bevel', anim: 'jelly', font: 'Montserrat', weight: 900, highlightColor: '#ffd21a', textColor: '#ffffff', strokeOn: false, size: 52, depth: 6 } },
  { name: 'Viral Pop (Lime)', s: { display: 'viral', anim: 'bounce', font: 'Montserrat', weight: 900, highlightColor: '#b6f23c', textColor: '#ffffff', strokeOn: true, strokeWidth: 6, size: 54, depth: 8, caps: true } },
  { name: 'Balloon Pink', s: { display: 'balloon', anim: 'pop', font: 'Fredoka', weight: 700, highlightColor: '#ffd21a', textColor: '#ffffff', boxColor: '#ff3d8b', boxAlpha: 100, strokeOn: true, strokeWidth: 3, strokeColor: '#7a0f3f', size: 50, depth: 5 } },
  { name: '3D Keycap (Cyan)', s: { display: 'keycap', anim: 'slide', font: 'Montserrat', weight: 800, highlightColor: '#22d3ee', textColor: '#ffffff', boxColor: '#2b3242', boxAlpha: 100, strokeOn: false, size: 46, depth: 6 } },
  { name: 'Cinematic Gold', s: { display: 'cinema', anim: 'zoom', font: 'Anton', weight: 700, highlightColor: '#ffcf4a', textColor: '#ffffff', strokeOn: false, size: 58, depth: 8, caps: true } },
  { name: 'Prism Neon', s: { display: 'prism', anim: 'whip', font: 'Montserrat', weight: 900, highlightColor: '#f472b6', textColor: '#ffffff', strokeOn: false, size: 52, depth: 7 } },
  { name: 'Sticker Pop (Lime)', s: { display: 'sticker', anim: 'jelly', font: 'Bangers', weight: 800, highlightColor: '#b6f23c', strokeOn: false, size: 48, depth: 4 } },
  { name: 'Stabilo Yellow', s: { display: 'stabilo', anim: 'pop', font: 'Montserrat', weight: 900, highlightColor: '#facc15', textColor: '#ffffff', strokeOn: true, strokeWidth: 6, size: 44, depth: 3 } },
  { name: 'Comic Outline', s: { display: 'outline', anim: 'bounce', font: 'Bangers', weight: 800, highlightColor: '#facc15', textColor: '#ffffff', strokeOn: true, strokeWidth: 6, size: 56, depth: 6 } },
  { name: 'Neon Karaoke', s: { display: 'karaoke', anim: 'slide', font: 'Fredoka', weight: 700, highlightColor: '#22d3ee', textColor: '#ffffff', strokeOn: true, strokeWidth: 5, size: 46, depth: 3 } },
];
const COLOR_PRESETS = {
  lime: { textColor: '#ffffff', highlightColor: '#b6f23c', strokeColor: '#000000', boxColor: '#14161a' },
  yellow: { textColor: '#ffffff', highlightColor: '#facc15', strokeColor: '#000000', boxColor: '#14161a' },
  cyan: { textColor: '#e6fbff', highlightColor: '#22d3ee', strokeColor: '#001a1f', boxColor: '#06161a' },
  pink: { textColor: '#ffffff', highlightColor: '#f472b6', strokeColor: '#2a0a1a', boxColor: '#1a0a12' },
  mono: { textColor: '#ffffff', highlightColor: '#ffffff', strokeColor: '#000000', boxColor: '#000000' },
};
const ANIM_NAMES = { jelly: 'Elastic Jelly', bounce: 'Elastic Bounce', pop: 'Pop Scale', slide: 'Slide Up', whip: 'Whip Pan', zoom: 'Push-in', flip: '3D Flip' };
const LANG_CODE = { en: 'en-US', ms: 'ms-MY', id: 'id-ID' };
const LANG_VARIANTS = { en: ['en-US'], ms: ['ms-MY', 'ms'], id: ['id-ID'] }; // fallbacks if a locale is rejected
const langVariant = { en: 0, ms: 0, id: 0 };
const LANG_ORDER = ['ms', 'en']; // one language at a time; Malay is the default

const load = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fb; } catch { return fb; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full/blocked */ } };

let S = { ...DEFAULTS, ...load('kss.settings', {}) };
let P = { ...PREF_DEFAULTS, ...load('kss.prefs', {}) };
let customPresets = load('kss.presets', []);
P.langs = [LANG_ORDER.includes((P.langs || [])[0]) ? P.langs[0] : 'ms'];
// built-in informal-Malay / mis-hearing corrections (editable in the Input Deck)
const DEFAULT_DICT = [
  'kau orang=korang', 'kamu orang=korang', 'kau org=korang',
  'tak apa=takpa', 'tidak apa=takpa',
  'taip taip=tap tap', 'tak tak=tap tap', 'tab tab=tap tap',
].join('\n');
if (P.v !== 5) { if (P.v !== 4) { P.showFillers = true; P.detectLaugh = true; P.detectUhh = true; P.dict = DEFAULT_DICT + (P.dict ? '\n' + P.dict : ''); } P.v = 5; save('kss.prefs', P); }

/* ------------------------------------------------------------------ elements */
const capBox = $('#capBox');
const canvas = $('#canvas');
const stage = $('#overlayStage');
if (OVERLAY) stage.appendChild(capBox);
const mainEl = document.createElement('div'); mainEl.className = 'cap-main';
const subEl = document.createElement('div'); subEl.className = 'cap-sub'; subEl.hidden = true;
const subTxt = document.createElement('span'); subEl.appendChild(subTxt);
capBox.append(mainEl, subEl);
const REDUCED = false; // broadcast tool: captions always animate, regardless of the OS reduced-motion setting

/* ------------------------------------------------------------------ transport */
const bc = 'BroadcastChannel' in window ? new BroadcastChannel('kss-v1') : null;
let lastTs = 0;
const seen = { settings: 0, caption: 0 };
let serverOK = location.protocol.startsWith('http');

function send(type, data) {
  const ts = Math.max(Date.now(), lastTs + 1);
  lastTs = ts;
  const msg = { type, ts, data };
  if (bc) bc.postMessage(msg);
  if (serverOK) {
    fetch('/api/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(msg) })
      .catch(() => { serverOK = false; setTimeout(() => { serverOK = location.protocol.startsWith('http'); }, 5000); });
  }
}

function receive(msg) {
  if (!msg || !msg.type || msg.ts <= (seen[msg.type] || 0)) return;
  if (msg.type === 'settings') { seen.settings = msg.ts; S = { ...S, ...msg.data }; applyStyle(); renderCaption(cur); }
  else if (msg.type === 'caption') { seen.caption = msg.ts; renderCaption(msg.data); }
}

/* ------------------------------------------------------------------ styling */
function rgba(hex, a) {
  const n = parseInt(String(hex).replace('#', ''), 16) || 0;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a / 100})`;
}
const rgbOf = (hex) => { const n = parseInt(String(hex).replace('#', ''), 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mixc = (a, b, t, al = 1) => { const A = rgbOf(a), B = rgbOf(b); return `rgba(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')},${al})`; };
const hexMix = (a, b, t) => '#' + rgbOf(a).map((v, i) => Math.round(v + (rgbOf(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
let isEmpty = true;

/* text-shadow list for the ::before layer of the 3D styles: outline ring + extrusion + drop shadow */
function backStack(sc, lite) {
  const k = S.display, d = Math.max(0, S.depth);
  if (!['bevel', 'prism', 'cinema', 'viral'].includes(k)) return 'none';
  const oc = rgba(S.strokeColor, S.strokeAlpha);
  const r = Math.max(1, (S.strokeOn ? S.strokeWidth : 4) * sc * (k === 'viral' ? 0.85 : 0.6));
  const n = lite ? 8 : 12, out = [];
  for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; out.push(`${(Math.cos(t) * r).toFixed(2)}px ${(Math.sin(t) * r).toFixed(2)}px 0 ${oc}`); }
  const hl = S.highlightColor;
  if (k === 'bevel') {
    const m = Math.max(1, Math.round(d * 1.3 * sc)) + Math.round(r);
    for (let i = 1; i <= m; i++) out.push(`0 ${i}px 0 ${mixc('#5d6575', '#0d1017', i / m)}`);
    if (!lite) out.push(`0 ${m + 4}px ${Math.round(10 * sc + 4)}px rgba(0,0,0,.55)`);
  } else if (k === 'prism') {
    const m = Math.max(1, Math.round(d * 1.6 * sc)) + Math.round(r);
    const c0 = hexMix(hl, '#000000', 0.25);
    for (let i = 1; i <= m; i++) out.push(`${(i * 0.8).toFixed(1)}px ${(i * 0.8).toFixed(1)}px 0 ${mixc(c0, '#05070b', i / m)}`);
    if (!lite) out.push(`${m}px ${m + 6}px ${Math.round(12 * sc + 4)}px rgba(0,0,0,.5)`);
  } else if (k === 'cinema') {
    const m = Math.max(2, Math.round(d * 2.6 * sc)) + Math.round(r);
    for (let i = 1; i <= m; i++) out.push(`${(-i * 0.3).toFixed(1)}px ${(i * 0.9).toFixed(1)}px 0 ${mixc('#9a6b1d', '#120d03', i / m, (1 - 0.8 * (i / m)).toFixed(2))}`);
    if (!lite) out.push(`0 0 ${Math.round(26 * sc + 6)}px rgba(255,196,80,.35)`);
  } else { // viral
    const a = d * 0.45 * sc, b = d * 0.9 * sc;
    out.push(`${(a * 0.5).toFixed(1)}px ${(a * 0.6).toFixed(1)}px 0 ${mixc(hl, '#000000', 0.55)}`);
    out.push(`${a.toFixed(1)}px ${(a * 1.2).toFixed(1)}px 0 #000`);
    out.push(`${b.toFixed(1)}px ${(b * 1.15).toFixed(1)}px 0 #000`);
  }
  return out.join(',');
}

function applyStyle() {
  const lite = S.lowRam || (OVERLAY && S.safeObs);
  const fam = S.localFont.trim() ? `"${S.localFont.trim().replace(/["\\]/g, '')}", "${S.font}"` : `"${S.font}"`;
  const st = capBox.style;
  const w = OVERLAY ? window.innerWidth : canvas.clientWidth;
  const sc = w / REF_W;
  st.setProperty('--cap-font', fam);
  st.setProperty('--size', S.size);
  st.setProperty('--weight', S.weight);
  st.setProperty('--tc', rgba(S.textColor, S.textAlpha));
  st.setProperty('--tcs', S.textColor);
  st.setProperty('--hl', S.highlightColor);
  st.setProperty('--sc', S.strokeOn ? rgba(S.strokeColor, S.strokeAlpha) : 'transparent');
  st.setProperty('--oc', rgba(S.strokeColor, S.strokeAlpha));
  st.setProperty('--sw', S.strokeOn ? S.strokeWidth : 0);
  st.setProperty('--bc', rgba(S.boxColor, S.boxAlpha));
  st.setProperty('--bcs', S.boxColor);
  st.setProperty('--depth', S.depth);
  st.setProperty('--subsize', S.subSize);
  st.setProperty('--subc', S.subColor);
  st.setProperty('--back', backStack(sc, lite));
  const just = { left: 'flex-start', center: 'center', right: 'flex-end' }[S.align] || 'center';
  st.setProperty('--just', just);
  st.setProperty('--ta', S.align);
  st.setProperty('--scale', sc.toFixed(4));
  st.left = S.x + '%';
  st.top = S.y + '%';
  const tx = { left: '0', center: '-50%', right: '-100%' }[S.align] || '-50%';
  st.transform = `translate(${tx}, -50%)`;
  capBox.className = `cap-box d-${S.display} a-${S.anim}${lite ? ' lite' : ''}${isEmpty && !OVERLAY ? ' placeholder' : ''}`;

  if (!OVERLAY) {
    $('#stFont').textContent = S.localFont.trim() || S.font;
    $('#stAnim').textContent = ANIM_NAMES[S.anim] || S.anim;
    $('#posPill').textContent = `Click / drag freely • X: ${S.x}% Y: ${S.y}%`;
    $('#hud').textContent = `CHUNK ${S.maxWords}W • ${S.lines}-LINE${S.dual ? ' • DUAL' : ''}`;
  }
}

/* ------------------------------------------------------------------ entry animations (Web Animations API)
   Every animation ends on an identity frame, so the CSS (active-word states, 3D tilt…) is never fought.
   Motion blur: isotropic CSS blur() for scale moves, directional SVG feGaussianBlur for slides/whips,
   stepping down to zero as the word settles — this is what makes the movement read as smooth. */
const BLUR_LEVELS = 7;
(function mountBlurFilters() {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
  const defs = document.createElementNS(NS, 'defs');
  for (const ax of ['x', 'y']) {
    for (let i = 1; i <= BLUR_LEVELS; i++) {
      const f = document.createElementNS(NS, 'filter');
      f.id = `kss-b${ax}${i}`;
      f.setAttribute('x', '-70%'); f.setAttribute('y', '-70%'); f.setAttribute('width', '240%'); f.setAttribute('height', '240%');
      f.setAttribute('color-interpolation-filters', 'sRGB');
      const g = document.createElementNS(NS, 'feGaussianBlur');
      const sd = (i * 1.6).toFixed(1);
      g.setAttribute('stdDeviation', ax === 'x' ? `${sd} 0` : `0 ${sd}`);
      f.appendChild(g); defs.appendChild(f);
    }
  }
  svg.appendChild(defs);
  (document.body || document.documentElement).appendChild(svg);
})();

// B(axis, fraction, maxLevel) → CSS filter value
const B = (ax, k, m) => {
  const lv = Math.round(k * m);
  if (lv <= 0) return 'none';
  return ax === 'i' ? `blur(${(lv * 1.2).toFixed(1)}px)` : `url(#kss-b${ax}${lv})`;
};
const OUT = 'cubic-bezier(.16,1,.3,1)', IN = 'cubic-bezier(.5,0,.9,.5)', EO = 'ease-out';
const ANIMS = {
  jelly: { dur: 700, f: (m) => [
    { offset: 0, transform: 'scale(.15,.15)', opacity: 0, filter: B('i', 1, m), easing: EO },
    { offset: .3, transform: 'scale(1.32,.76)', opacity: 1, filter: B('i', .5, m), easing: EO },
    { offset: .5, transform: 'scale(.88,1.15)', filter: B('i', .3, m), easing: EO },
    { offset: .7, transform: 'scale(1.06,.96)', filter: B('i', .12, m), easing: EO },
    { offset: .86, transform: 'scale(.99,1.01)', filter: 'none', easing: EO },
    { offset: 1, transform: 'scale(1,1)', opacity: 1, filter: 'none' }] },
  bounce: { dur: 760, f: (m) => [
    { offset: 0, transform: 'translateY(-1.6em) scale(.9,1.22)', opacity: 0, filter: B('y', 1, m), easing: IN },
    { offset: .4, transform: 'translateY(0) scale(1.14,.8)', opacity: 1, filter: B('y', .6, m), easing: EO },
    { offset: .57, transform: 'translateY(-.36em) scale(.96,1.07)', filter: B('y', .45, m), easing: IN },
    { offset: .74, transform: 'translateY(0) scale(1.05,.95)', filter: B('y', .2, m), easing: EO },
    { offset: .87, transform: 'translateY(-.1em) scale(1,1)', filter: B('y', .08, m), easing: IN },
    { offset: 1, transform: 'translateY(0)', opacity: 1, filter: 'none' }] },
  pop: { dur: 420, f: (m) => [
    { offset: 0, transform: 'scale(.3)', opacity: 0, filter: B('i', 1, m), easing: OUT },
    { offset: .55, transform: 'scale(1.2)', opacity: 1, filter: B('i', .3, m), easing: EO },
    { offset: 1, transform: 'scale(1)', opacity: 1, filter: 'none' }] },
  slide: { dur: 520, f: (m) => [
    { offset: 0, transform: 'translateY(.95em)', opacity: 0, filter: B('y', 1, m), easing: OUT },
    { offset: .25, transform: 'translateY(.4em)', opacity: .9, filter: B('y', .6, m), easing: OUT },
    { offset: .55, transform: 'translateY(.1em)', opacity: 1, filter: B('y', .28, m), easing: OUT },
    { offset: .8, transform: 'translateY(.02em)', filter: B('y', .1, m), easing: OUT },
    { offset: 1, transform: 'translateY(0)', opacity: 1, filter: 'none' }] },
  whip: { dur: 560, f: (m) => [
    { offset: 0, transform: 'translateX(-1.7em) skewX(-22deg)', opacity: 0, filter: B('x', 1, m), easing: OUT },
    { offset: .3, transform: 'translateX(-.5em) skewX(-10deg)', opacity: 1, filter: B('x', .65, m), easing: OUT },
    { offset: .6, transform: 'translateX(.1em) skewX(4deg)', filter: B('x', .25, m), easing: OUT },
    { offset: .82, transform: 'translateX(-.03em) skewX(-1.2deg)', filter: B('x', .08, m), easing: OUT },
    { offset: 1, transform: 'translateX(0) skewX(0)', opacity: 1, filter: 'none' }] },
  zoom: { dur: 680, f: (m) => [
    { offset: 0, transform: 'scale(2.5)', opacity: 0, filter: B('i', 1, m), easing: OUT },
    { offset: .35, transform: 'scale(1.35)', opacity: 1, filter: B('i', .55, m), easing: OUT },
    { offset: .7, transform: 'scale(.97)', filter: B('i', .15, m), easing: OUT },
    { offset: 1, transform: 'scale(1)', opacity: 1, filter: 'none' }] },
  flip: { dur: 680, f: (m) => [
    { offset: 0, transform: 'perspective(500px) rotateX(-95deg) translateY(.25em)', opacity: 0, filter: B('y', .9, m), easing: OUT },
    { offset: .45, transform: 'perspective(500px) rotateX(18deg)', opacity: 1, filter: B('y', .4, m), easing: OUT },
    { offset: .72, transform: 'perspective(500px) rotateX(-6deg)', filter: B('y', .12, m), easing: OUT },
    { offset: 1, transform: 'perspective(500px) rotateX(0deg)', opacity: 1, filter: 'none' }] },
};
function playEntry(n) {
  if (!n.animate || REDUCED) return;
  const def = ANIMS[S.anim] || ANIMS.jelly;
  const m = S.lowRam ? 0 : Math.round((S.motionBlur / 100) * BLUR_LEVELS);
  n.animate(def.f(m), { duration: def.dur, fill: 'backwards' });
}
function playSub() {
  if (!subEl.animate || REDUCED) return;
  const m = S.lowRam ? 0 : Math.round((S.motionBlur / 100) * BLUR_LEVELS);
  subEl.animate([
    { opacity: 0, transform: 'translateY(.45em)', filter: B('y', 1, m), easing: OUT },
    { opacity: 1, transform: 'translateY(0)', filter: 'none' }], { duration: 380, fill: 'backwards' });
}

/* ------------------------------------------------------------------ caption rendering */
let cur = { words: [], active: -1, c: 0, sub: '' };
let domWords = [];
let lineEls = [];

function renderSub() {
  const sub = S.dual && !isEmpty ? (cur.sub || '') : '';
  if (subTxt.textContent === sub) return;
  const was = !subTxt.textContent;
  subTxt.textContent = sub;
  subEl.hidden = !sub;
  if (sub && was) playSub();
}

function renderCaption(c) {
  cur = c || { words: [], active: -1, c: 0, sub: '' };
  const words = cur.words || [];
  const wasEmpty = isEmpty;
  isEmpty = words.length === 0;

  if (isEmpty) {
    domWords = []; lineEls = [];
    mainEl.textContent = OVERLAY ? '' : 'Drag me • press Test Phrase';
    renderSub();
    if (wasEmpty !== isEmpty || !OVERLAY) applyStyle();
    return;
  }
  if (wasEmpty) { mainEl.textContent = ''; lineEls = []; applyStyle(); }

  const per = Math.max(1, Math.ceil(S.maxWords / S.lines));
  const fresh = [];
  const nodes = words.map((t, i) => {
    let n = domWords[i];
    if (!n || n.dataset.c !== String(cur.c)) {
      n = document.createElement('span');
      n.className = 'w';
      n.dataset.c = String(cur.c);
      fresh.push(n);
    }
    if (n.textContent !== t) { n.textContent = t; n.dataset.t = t; }
    n.classList.toggle('on', i === cur.active);
    n.classList.toggle('hl', !!S.hl);
    n.classList.toggle('caps', !!S.caps);
    return n;
  });
  domWords = nodes;

  const lineCount = Math.ceil(nodes.length / per);
  while (lineEls.length < lineCount) {
    const d = document.createElement('div');
    d.className = 'cap-line';
    mainEl.appendChild(d);
    lineEls.push(d);
  }
  while (lineEls.length > lineCount) lineEls.pop().remove();
  lineEls.forEach((line, li) => {
    const slice = nodes.slice(li * per, li * per + per);
    slice.forEach((n, j) => { if (line.children[j] !== n) line.insertBefore(n, line.children[j] || null); });
    while (line.children.length > slice.length) line.lastElementChild.remove();
  });
  fresh.forEach(playEntry); // after insertion, same frame → no un-animated flash
  renderSub();
}

/* ------------------------------------------------------------------ caption session (dashboard) */
const session = { words: [], offset: 0 };
let clearTimer = null;
let lastEmitted = '';

// phrase-aware corrections: "kau orang=korang" (multi-word keys allowed, case-insensitive)
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
let dictCache = { src: null, list: [] };
function dictList() {
  if (dictCache.src === P.dict) return dictCache.list;
  const list = [];
  (P.dict || '').split('\n').forEach((l) => {
    const i = l.indexOf('=');
    if (i <= 0) return;
    const k = l.slice(0, i).trim().toLowerCase(), v = l.slice(i + 1).trim();
    if (!k) return;
    try { list.push({ k, v, re: new RegExp('(?<![\\p{L}\\p{N}])' + escRe(k).replace(/\s+/g, '\\s+') + '(?![\\p{L}\\p{N}])', 'giu') }); } catch { /* bad line */ }
  });
  list.sort((a, b) => b.k.length - a.k.length);
  dictCache = { src: P.dict, list };
  return list;
}
function applyDict(text) { dictList().forEach(({ re, v }) => { text = text.replace(re, () => v); }); return text; }
// hesitation sounds the recognizer may emit: uh, uhh, um, erm, eh, eee, emm, hmm, ahh...
const FILLER = /^(?:u+h+m*|u+m+|e+r+m*|e+h+m*|e+m+|e{2,}|a+h+|a{2,}|h*m{2,}|hm+|mm+)$/i;
const LAUGH_RE = /(?<![\p{L}])h[ae](?:\s*h[ae])+h?(?![\p{L}])/giu; // "ha ha", "hahaha", "hehe"
function canonFiller(w) {
  const c = w.toLowerCase().replace(/[^a-z]/g, '');
  if (c[0] === 'u') return c.includes('m') ? 'ummm' : 'uhhh';
  if (c[0] === 'e') return c.includes('r') ? 'ermm' : c.includes('m') ? 'emmm' : 'eeee';
  if (c[0] === 'a') return 'ahhh';
  return 'hmmm';
}
function splitWords(text) {
  text = applyDict(text.replace(LAUGH_RE, 'HAHAHA')).replace(/[-_=~*.·•]{3,}/g, ' '); // recognizer sometimes emits "-----" runs
  // drop tokens with no letter/digit at all (e.g. "-----" the recognizer can emit for unclear audio)
  return text.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).flatMap((w) => {
    const bare = w.replace(/[.,!?;:"'()…-]/g, '');
    if (FILLER.test(bare)) return P.showFillers ? [canonFiller(bare)] : [];
    return [w.length > 26 ? w.slice(0, 26) : w];
  });
}

/* ---- dual subtitle: translate the words currently on screen (debounced, cached) */
const subCache = new Map();
let subTimer = null, subLast = { c: -1, out: '' }, subWarned = false;
const translators = {};
function subLangs() {
  const src = micOn && curLang ? curLang : 'ms';
  let tgt = P.translateTo;
  if (tgt === src) tgt = src === 'ms' ? 'en' : 'ms';
  return { src, tgt };
}
async function translateText(text, src, tgt) {
  if ('Translator' in self) { // built-in on-device translator, only if the model is already installed
    try {
      const key = src + tgt;
      if (!translators[key]) {
        const av = await self.Translator.availability({ sourceLanguage: src, targetLanguage: tgt });
        if (av !== 'available') throw new Error('na');
        translators[key] = await self.Translator.create({ sourceLanguage: src, targetLanguage: tgt });
      }
      return await translators[key].translate(text);
    } catch { /* fall through to the online translator */ }
  }
  try {
    const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${src}&tl=${tgt}&dt=t&q=${encodeURIComponent(text)}`);
    if (r.ok) { const j = await r.json(); const out = (j[0] || []).map((x) => x[0]).join('').trim(); if (out) return out; }
  } catch { /* try next */ }
  try {
    const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${src}|${tgt}`);
    if (r.ok) { const j = await r.json(); const out = j && j.responseData && j.responseData.translatedText; if (out) return String(out).trim(); }
  } catch { /* give up */ }
  return null;
}
function queueSub(text, c) {
  clearTimeout(subTimer);
  subTimer = setTimeout(async () => {
    const { src, tgt } = subLangs();
    const out = await translateText(text, src, tgt);
    if (!out) {
      if (!subWarned) { subWarned = true; toast('Translation unavailable (no internet?). The second line will stay empty.'); }
      return;
    }
    subCache.set(tgt + '|' + text, out);
    if (subCache.size > 400) subCache.delete(subCache.keys().next().value);
    subLast = { c, out };
    if (chunkText() === text) emitCaption(true, true);
  }, 200);
}
function chunkText() {
  const vis = session.words.slice(session.offset);
  if (!vis.length) return '';
  const N = S.maxWords;
  return vis.slice(Math.floor((vis.length - 1) / N) * N).join(' ');
}

function emitCaption(force, keepTimer) {
  const vis = session.words.slice(session.offset);
  const N = S.maxWords;
  let chunk = [], active = -1, c = 0;
  if (vis.length) {
    c = Math.floor((vis.length - 1) / N);
    chunk = vis.slice(c * N);
    active = chunk.length - 1;
  }
  let sub = '';
  if (S.dual && chunk.length) {
    const text = chunk.join(' ');
    const k = subLangs().tgt + '|' + text;
    if (subCache.has(k)) sub = subCache.get(k);
    else { sub = subLast.c === c ? subLast.out : ''; queueSub(text, c); }
  }
  const data = { words: chunk, active, c, sub };
  const key = JSON.stringify(data);
  if (!force && key === lastEmitted) return;
  lastEmitted = key;
  renderCaption(data);
  send('caption', data);

  if (keepTimer) return;
  clearTimeout(clearTimer);
  if (chunk.length) clearTimer = setTimeout(clearCaptions, P.autoClear * 1000);
}
function clearCaptions() {
  clearTimeout(clearTimer);
  session.offset = session.words.length;
  emitCaption(true);
}

/* ------------------------------------------------------------------ toast */
let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ================================================================== OVERLAY-ONLY BOOT */
if (OVERLAY) {
  applyStyle();
  renderCaption(null);
  window.addEventListener('resize', applyStyle);
  window.addEventListener('storage', (e) => {
    if (e.key === 'kss.settings' && e.newValue) {
      try { S = { ...S, ...JSON.parse(e.newValue) }; applyStyle(); renderCaption(cur); } catch { /* ignore */ }
    }
  });
  if (bc) { bc.onmessage = (e) => receive(e.data); bc.postMessage({ type: 'hello' }); }
  if (serverOK && 'EventSource' in window) {
    const es = new EventSource('/api/stream');
    es.onmessage = (e) => { try { receive(JSON.parse(e.data)); } catch { /* ignore */ } };
  }
  return;
}

/* ================================================================== DASHBOARD */
if (bc) {
  bc.onmessage = (e) => {
    if (e.data && e.data.type === 'hello') { send('settings', S); send('caption', JSON.parse(lastEmitted || '{"words":[],"active":-1,"c":0}')); }
  };
}

let sendT = null;
function queueSettingsSend() {
  if (sendT) return;
  sendT = setTimeout(() => { sendT = null; send('settings', S); }, 40);
}
function settingsChanged() {
  save('kss.settings', S);
  applyStyle();
  renderCaption(cur);
  syncControls();
  queueSettingsSend();
  if (S.dual !== lastDual) { lastDual = S.dual; emitCaption(true, true); }
}
let lastDual = S.dual;
function prefsChanged() { save('kss.prefs', P); syncControls(); }

/* ---- control binding */
$$('[data-key]').forEach((el) => {
  const k = el.dataset.key;
  el.addEventListener('input', () => {
    if (el.type === 'checkbox') S[k] = el.checked;
    else if (el.type === 'range') S[k] = Number(el.value);
    else S[k] = el.value;
    if (['textColor', 'highlightColor', 'strokeColor', 'boxColor'].includes(k)) $('#colorPreset').value = 'custom';
    settingsChanged();
  });
});

function syncControls() {
  $$('[data-key]').forEach((el) => {
    const v = S[el.dataset.key];
    if (el.type === 'checkbox') el.checked = !!v;
    else if (el.type !== 'text' || document.activeElement !== el) el.value = v;
  });
  $$('[data-out]').forEach((o) => {
    const k = o.dataset.out;
    const u = ['textAlpha', 'boxAlpha', 'strokeAlpha', 'x', 'y', 'motionBlur', 'subSize'].includes(k) ? '%' : (['size', 'strokeWidth', 'depth'].includes(k) ? 'px' : '');
    o.textContent = (k === 'maxWords' ? S[k] + ' words' : S[k] + u);
  });
  $$('#alignSeg button').forEach((b) => b.classList.toggle('on', b.dataset.align === S.align));
  $$('#linesSeg button').forEach((b) => b.classList.toggle('on', Number(b.dataset.lines) === S.lines));
  $$('[data-toggle]').forEach((b) => b.classList.toggle('on', !!S[b.dataset.toggle]));
  $('#lowRamBtn').classList.toggle('on', S.lowRam);
  $('#freePosBtn').classList.toggle('on', P.freePos);
  $$('#bgSeg button').forEach((b) => b.classList.toggle('on', b.dataset.bg === P.bg));
  canvas.classList.remove('bg-alpha', 'bg-dark', 'bg-green');
  canvas.classList.add('bg-' + P.bg);
  $$('#langSeg button').forEach((b) => b.classList.toggle('on', P.langs.includes(b.dataset.lang)));
  $('#langSum').textContent = LANG_ORDER.filter((l) => P.langs.includes(l)).map((l) => l.toUpperCase()).join(' + ');
  $('#translateTarget').hidden = !S.dual;
  $('#subHint').hidden = !S.dual;
  $('#translateTo').value = P.translateTo;
  $('#autoClear').value = P.autoClear;
  $('#clearOut').textContent = Number(P.autoClear).toFixed(1) + 's';
  document.documentElement.style.setProperty('--acc', P.accent);
}

$$('#alignSeg button').forEach((b) => b.addEventListener('click', () => { S.align = b.dataset.align; settingsChanged(); }));
$$('#linesSeg button').forEach((b) => b.addEventListener('click', () => { S.lines = Number(b.dataset.lines); settingsChanged(); }));
$$('[data-toggle]').forEach((b) => b.addEventListener('click', () => { S[b.dataset.toggle] = !S[b.dataset.toggle]; settingsChanged(); }));
$('#lowRamBtn').addEventListener('click', () => { S.lowRam = !S.lowRam; settingsChanged(); });
$('#freePosBtn').addEventListener('click', () => { P.freePos = !P.freePos; prefsChanged(); });
$$('#bgSeg button').forEach((b) => b.addEventListener('click', () => { P.bg = b.dataset.bg; prefsChanged(); }));
$('#colorPreset').addEventListener('change', (e) => {
  const p = COLOR_PRESETS[e.target.value];
  if (p) { Object.assign(S, p); settingsChanged(); $('#colorPreset').value = e.target.value; }
});

/* ---- presets */
function presetKeys() { return Object.keys(DEFAULTS).filter((k) => !PRESET_EXCLUDE.includes(k)); }
function applyPreset(p) {
  const base = {};
  presetKeys().forEach((k) => { base[k] = DEFAULTS[k]; });
  Object.assign(S, base, p);
  settingsChanged();
}
function buildPresetSelect(selected) {
  const sel = $('#presetSelect');
  sel.innerHTML = '';
  const mk = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.appendChild(o); };
  mk('', 'Select a preset…');
  BUILTIN_PRESETS.forEach((p, i) => mk('b' + i, p.name));
  customPresets.forEach((p, i) => mk('c' + i, '★ ' + p.name));
  sel.value = selected || '';
}
$('#presetSelect').addEventListener('change', (e) => {
  const v = e.target.value;
  if (!v) return;
  const p = v[0] === 'b' ? BUILTIN_PRESETS[+v.slice(1)].s : customPresets[+v.slice(1)].s;
  applyPreset(p);
});
$$('[data-preset-slot]').forEach((b) => b.addEventListener('click', () => {
  const i = Number(b.dataset.presetSlot);
  applyPreset(BUILTIN_PRESETS[i].s);
  $('#presetSelect').value = 'b' + i;
}));
$('#savePresetBtn').addEventListener('click', () => {
  const s = {};
  presetKeys().forEach((k) => { s[k] = S[k]; });
  customPresets.push({ name: `Custom ${customPresets.length + 1}`, s });
  save('kss.presets', customPresets);
  buildPresetSelect('c' + (customPresets.length - 1));
  toast(`Saved as "Custom ${customPresets.length}"`);
});
$('#resetBtn').addEventListener('click', () => {
  S = { ...DEFAULTS };
  settingsChanged();
  $('#presetSelect').value = '';
  $('#colorPreset').value = 'custom';
  toast('Settings reset');
});

/* ---- fonts */
$('#syncFontBtn').addEventListener('click', async () => {
  if (!('queryLocalFonts' in window)) { toast('Local font listing needs Chrome/Edge — you can still type a font name manually.'); return; }
  try {
    const fonts = await window.queryLocalFonts();
    const fam = [...new Set(fonts.map((f) => f.family))].sort();
    const dl = $('#localFonts');
    dl.innerHTML = '';
    fam.forEach((f) => { const o = document.createElement('option'); o.value = f; dl.appendChild(o); });
    toast(`${fam.length} local fonts loaded — start typing in "Local Font Name".`);
  } catch { toast('Font access was denied.'); }
});

/* ---- position dragging */
let dragging = false;
function moveTo(e) {
  const r = canvas.getBoundingClientRect();
  let x = ((e.clientX - r.left) / r.width) * 100;
  let y = ((e.clientY - r.top) / r.height) * 100;
  x = Math.min(100, Math.max(0, x));
  y = Math.min(100, Math.max(0, y));
  const nearX = Math.abs(x - 50) < 4, nearY = Math.abs(y - 50) < 4;
  if (Math.abs(x - 50) < 1.5) x = 50;
  if (Math.abs(y - 50) < 1.5) y = 50;
  $('#guideV').classList.toggle('show', nearX);
  $('#guideH').classList.toggle('show', nearY);
  S.x = Math.round(x); S.y = Math.round(y);
  settingsChanged();
}
canvas.addEventListener('pointerdown', (e) => {
  if (!P.freePos || e.target.closest('button')) return;
  dragging = true;
  canvas.setPointerCapture(e.pointerId);
  moveTo(e);
});
canvas.addEventListener('pointermove', (e) => { if (dragging) moveTo(e); });
const endDrag = () => { dragging = false; $('#guideV').classList.remove('show'); $('#guideH').classList.remove('show'); };
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
if ('ResizeObserver' in window) new ResizeObserver(applyStyle).observe(canvas);

/* ---- overlay link */
const overlayUrl = `${location.origin.startsWith('http') ? location.origin : 'http://localhost:3000'}/overlay`;
$('#overlayUrl').value = overlayUrl;
$('#copyUrlBtn').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(overlayUrl); toast('Overlay link copied'); }
  catch { $('#overlayUrl').select(); toast('Press Ctrl+C to copy'); }
});
$('#launchOverlay').addEventListener('click', () => {
  window.open(overlayUrl, 'kss-overlay', 'width=1280,height=720');
});
$('#overlayUrl').addEventListener('focus', (e) => e.target.select());

/* ---- misc UI */
const ACCENTS = ['#22d3ee', '#3b82f6', '#facc15', '#34d399', '#f472b6'];
$('#themeBtn').addEventListener('click', () => {
  P.accent = ACCENTS[(ACCENTS.indexOf(P.accent) + 1) % ACCENTS.length];
  prefsChanged();
});
$('#helpBtn').addEventListener('click', () => {
  const d = $('#helpDlg');
  if (d.showModal) d.showModal(); else d.setAttribute('open', '');
});
[['#fillers', 'showFillers'], ['#detLaugh', 'detectLaugh'], ['#detUhh', 'detectUhh']].forEach(([sel, key]) => {
  $(sel).checked = !!P[key];
  $(sel).addEventListener('change', (e) => { P[key] = e.target.checked; save('kss.prefs', P); });
});
$('#autoClear').addEventListener('input', (e) => { P.autoClear = Number(e.target.value); prefsChanged(); });
$('#dictText').value = P.dict;
$('#dictText').addEventListener('input', (e) => { P.dict = e.target.value; save('kss.prefs', P); });
$$('#langSeg button').forEach((b) => b.addEventListener('click', () => {
  P.langs = [b.dataset.lang];
  prefsChanged();
  if (micOn) { langIdx = 0; stopRecOnly(); } // onend restarts with the new language
}));

/* ================================================================== status / air badge */
let micOn = false, simOn = false;
function updateAir() {
  const b = $('#airBadge');
  const on = micOn || simOn;
  b.textContent = micOn ? 'ON-AIR' : simOn ? 'TEST' : 'OFFLINE';
  b.className = 'badge ' + (on ? 'on' : 'off');
  $('.live-dot').style.opacity = on ? 1 : .35;
  $('#micBtn').classList.toggle('live', micOn);
  $('#micBtnText').textContent = (micOn ? 'STOP ' : 'START ') + SRC_LABEL[source];
  $('#wave').classList.toggle('live', micOn);
  $('#keepAlive').textContent = micOn ? 'KEEPALIVE' : '';
}

/* ================================================================== test simulation */
const PHRASES = [
  'Selamat datang ke siaran langsung kami hari ini',
  'Jangan lupa tekan butang suka dan ikuti saya',
  'Hari ini kita akan cuba sesuatu yang baru, korang mesti suka',
  'Terima kasih sebab sentiasa support saya',
];
let phraseIdx = 0, simTimer = null;
function runSim(text) {
  if (micOn) { toast('Stop the mic first to run a test.'); return; }
  stopSim();
  session.words = []; session.offset = 0;
  const ws = splitWords(text);
  let i = 0;
  simOn = true; updateAir();
  const step = () => {
    i++;
    session.words = ws.slice(0, i);
    emitCaption(true);
    if (i >= ws.length) { simTimer = null; simOn = false; updateAir(); return; }
    simTimer = setTimeout(step, 320);
  };
  step();
}
function stopSim() { clearTimeout(simTimer); simTimer = null; simOn = false; updateAir(); }
function nextPhrase() { const p = PHRASES[phraseIdx % PHRASES.length]; phraseIdx++; return p; }
$('#testPhraseBtn').addEventListener('click', () => runSim(nextPhrase()));
$('#testTextBtn').addEventListener('click', () => runSim(nextPhrase()));
$('#clearBtn').addEventListener('click', () => { stopSim(); clearCaptions(); });
$('#sendForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('#sendInput').value.trim();
  if (v) { runSim(v); $('#sendInput').value = ''; }
});

/* ================================================================== speech recognition */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, langIdx = 0, rotateNext = false, curLang = null;
let baseWords = [], segs = [], translated = {}, finalDone = new Set(), skipSegs = 0;
let noSpeechCount = 0, lastRotate = 0, restartLog = [];

function activeLangs() { return LANG_ORDER.filter((l) => P.langs.includes(l)); }

function setLiveText() {
  const langs = activeLangs();
  const auto = langs.length > 1 ? ' (auto)' : '';
  $('#liveText').textContent = micOn
    ? `Live • ${langs.map((l) => l.toUpperCase()).join('+')}${auto} • listening ${curLang ? curLang.toUpperCase() : ''}`
    : 'Idle';
  $('#stLang').textContent = micOn && curLang ? curLang.toUpperCase() + auto : '—';
}

function rebuild() {
  const text = segs.map((s) => s.t).slice(skipSegs).join(' ');
  session.words = baseWords.concat(splitWords(text));
  emitCaption();
}

function startRec() {
  if (!micOn) return;
  const langs = activeLangs();
  langIdx %= langs.length;
  curLang = langs[langIdx];

  // restart storm guard
  const now = Date.now();
  restartLog = restartLog.filter((t) => now - t < 6000);
  restartLog.push(now);
  if (restartLog.length > 12) { toast('Speech recognition keeps restarting — stopping the mic.'); stopMic(); return; }

  if (session.offset >= session.words.length) { session.words = []; session.offset = 0; }
  baseWords = session.words.slice();
  segs = []; translated = {}; finalDone = new Set(); skipSegs = 0; detReset();

  rec = new SR();
  rec.continuous = true;
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  const variants = LANG_VARIANTS[curLang] || [LANG_CODE[curLang]];
  rec.lang = variants[langVariant[curLang] % variants.length];
  const mine = rec;

  rec.onresult = (e) => {
    if (mine !== rec) return;
    noSpeechCount = 0;
    det.lastResultAt = Date.now();
    segs = [];
    console.log('[KSS raw]', rec && rec.lang, JSON.stringify(Array.from(e.results).map((r) => r[0].transcript)));
    for (let i = 0; i < e.results.length; i++) segs.push({ t: e.results[i][0].transcript, final: e.results[i].isFinal });
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal && !finalDone.has(i)) { finalDone.add(i); onFinal(i, e.results[i][0].transcript, e.results[i][0].confidence); }
    }
    rebuild();
  };
  rec.onerror = (e) => {
    if (mine !== rec) return;
    if (e.error === 'no-speech') {
      noSpeechCount++;
      if (noSpeechCount >= 2 && activeLangs().length > 1) { rotateNext = true; noSpeechCount = 0; }
    } else if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
      toast('Microphone permission denied. Allow it in the address bar and try again.');
      stopMic();
    } else if (e.error === 'language-not-supported') {
      const vs = LANG_VARIANTS[curLang] || [];
      if (langVariant[curLang] + 1 < vs.length) {
        langVariant[curLang]++; // try the next locale code (e.g. ms-MY -> ms)
      } else {
        toast(`${curLang.toUpperCase()} is not supported by this browser's recognizer (tried ${vs.join(', ')}).`);
        rotateNext = true;
      }
    } else if (e.error === 'audio-capture') {
      toast('No microphone found or it is in use by another app. Check Windows Settings → Privacy → Microphone and the default input device.');
    } else if (e.error === 'network') {
      toast(navigator.brave
        ? 'Brave blocks the speech service. Open this page in Microsoft Edge or Google Chrome instead.'
        : 'Speech service unreachable. Check your internet/VPN/firewall, or try Microsoft Edge.');
    }
  };
  rec.onend = () => {
    if (mine !== rec) return;
    if (!micOn) return;
    if (rotateNext) { langIdx++; rotateNext = false; }
    setTimeout(startRec, 150);
  };
  try {
    if (recTrack && recTrack.readyState === 'ended') { stopMic(); return; }
    if (recTrack) rec.start(recTrack); else rec.start();
  } catch { setTimeout(startRec, 400); }
  setLiveText();
}

function stopRecOnly() { try { rec && rec.stop(); } catch { /* already stopped */ } }

function onFinal(i, text, conf) {
  if (recOn) srt.push({ at: Date.now() - recStart, text: text.trim() });
  // low confidence with several languages enabled → try the next one
  if (conf > 0 && conf < 0.55 && activeLangs().length > 1 && Date.now() - lastRotate > 4000) {
    lastRotate = Date.now();
    rotateNext = true;
    stopRecOnly();
  }
}

$('#translateTo').addEventListener('change', (e) => { P.translateTo = e.target.value; subCache.clear(); subWarned = false; prefsChanged(); emitCaption(true, true); });

/* ---- mic level meter */
/* ---- sound-event detection: laughter + sustained "uhh" (audio heuristics, experimental).
   A sound is only injected if the recognizer returned NO text for it ~1.1s later, so normal
   speech (which the recognizer transcribes) never triggers it. */
const det = { floor: 0.004, env: 0, above: false, start: 0, max: 0, sum: 0, sq: 0, n: 0, peaks: [], lastLaugh: 0, lastUhh: 0, lastResultAt: 0 };
function detReset() { Object.assign(det, { env: 0, above: false, peaks: [] }); }
function injectToken(text) {
  if (!micOn) return;
  const words = session.words.slice();
  words.push(text);
  baseWords = words;
  skipSegs = segs.length;
  session.words = words;
  emitCaption(true);
}
function confirmSound(startedAt, text) {
  setTimeout(() => { if (micOn && det.lastResultAt < startedAt) injectToken(text); }, 1100);
}
function checkLaugh(now) {
  const ps = det.peaks.filter((p) => now - p.e < 2000);
  if (ps.length < 4 || now - det.lastLaugh < 3000) return;
  const last = ps.slice(-4);
  for (let i = 0; i < last.length; i++) {
    if (last[i].e - last[i].s > 320) return;
    if (i) { const gap = last[i].s - last[i - 1].e; if (gap < 40 || gap > 330) return; }
  }
  det.lastLaugh = now;
  confirmSound(last[0].s, 'HAHAHA');
}
function detectTick(rms, now) {
  if (source !== 'mic' || (!P.detectLaugh && !P.detectUhh)) return;
  if (rms < det.floor * 2) det.floor = Math.max(0.003, det.floor * 0.97 + rms * 0.03);
  det.env = det.env * 0.55 + rms * 0.45;
  const e = det.env, thr = Math.max(0.035, det.floor * 4);
  if (!det.above && e > thr) { det.above = true; det.start = now; det.max = e; det.sum = 0; det.sq = 0; det.n = 0; }
  if (!det.above) return;
  det.max = Math.max(det.max, e); det.sum += e; det.sq += e * e; det.n++;
  if (e >= thr * 0.7) return;
  det.above = false; // a burst just ended
  const dur = now - det.start, mean = det.sum / det.n;
  const cv = Math.sqrt(Math.max(0, det.sq / det.n - mean * mean)) / mean;
  det.peaks.push({ s: det.start, e: now, amp: det.max });
  det.peaks = det.peaks.filter((p) => now - p.e < 2200);
  if (P.detectUhh && dur >= 600 && cv < 0.3 && now - det.lastUhh > 2500) { det.lastUhh = now; confirmSound(det.start, 'uhhh'); }
  else if (P.detectLaugh) checkLaugh(now);
}

/* ---- audio sources: Microphone | Website/PC (tab or system audio) | Mix */
let source = P.source || 'mic';
let audioCtx = null, meterRAF = 0, streams = [], recTrack = null, starting = false;
const SRC_LABEL = { mic: 'MIC', web: 'CAPTURE', mix: 'MIX' };
const SRC_HINT = {
  mic: 'Listens to your microphone.',
  web: 'Captions sound from a browser tab or your whole PC (YouTube, Discord, Google Meet). When the picker opens, choose a tab or screen and tick "Also share audio".',
  mix: 'Your microphone and desktop sound together. Use headphones, otherwise the mic re-hears the desktop audio.',
};
const AudioCtor = window.AudioContext || window.webkitAudioContext;

async function acquireAudio() {
  if (source === 'mic') {
    const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
    streams.push(mic);
    return { meterStream: mic, track: null }; // null = recognizer uses the default mic
  }
  const disp = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 1 }, audio: true });
  streams.push(disp);
  const at = disp.getAudioTracks()[0];
  if (!at) throw new Error('noaudio');
  at.addEventListener('ended', () => { if (micOn) { toast('Audio sharing stopped.'); stopMic(); } });
  if (source === 'web') return { meterStream: new MediaStream([at]), track: at };
  const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true } });
  streams.push(mic);
  audioCtx = new AudioCtor();
  const dest = audioCtx.createMediaStreamDestination();
  audioCtx.createMediaStreamSource(new MediaStream([at])).connect(dest);
  audioCtx.createMediaStreamSource(mic).connect(dest);
  return { meterStream: dest.stream, track: dest.stream.getAudioTracks()[0] };
}

function startMeter(stream) {
  if (!stream) return;
  try {
    if (!audioCtx) audioCtx = new AudioCtor();
    const an = audioCtx.createAnalyser();
    an.fftSize = 512;
    audioCtx.createMediaStreamSource(stream).connect(an);
    const buf = new Uint8Array(an.fftSize);
    // setInterval (not rAF) so detection keeps running when the tab is in the background
    meterRAF = setInterval(() => {
      an.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
      const rms = Math.sqrt(sum / buf.length);
      const gain = Number($('#meterGain').value) / 100;
      $('#meterFill').style.width = Math.min(100, rms * 220 * gain) + '%';
      if (source === 'mic') detectTick(rms, Date.now()); // laugh/uhh detection only makes sense on your own voice
    }, 25);
  } catch { /* meter just stays idle */ }
}
function stopAudio() {
  clearInterval(meterRAF);
  streams.forEach((st) => st.getTracks().forEach((t) => t.stop()));
  streams = []; recTrack = null;
  if (audioCtx) audioCtx.close().catch(() => {});
  audioCtx = null;
  $('#meterFill').style.width = '0';
}
$('#meterGain').addEventListener('input', (e) => { $('#meterGainOut').textContent = e.target.value + '%'; });

/* ---- start / stop */
async function startMic() {
  if (!SR) { toast('Speech recognition is not available. Use Chrome or Edge on desktop.'); return; }
  if (starting) return;
  if (/firefox/i.test(navigator.userAgent)) toast('Firefox speech recognition is experimental and gives garbage for Malay. Use Microsoft Edge or Google Chrome.');
  starting = true;
  stopSim();
  let a = { meterStream: null, track: null };
  try { a = await acquireAudio(); }
  catch (e) {
    if (source !== 'mic') {
      stopAudio(); starting = false;
      toast(e.message === 'noaudio'
        ? 'No audio was shared. In the picker choose a tab or screen and tick "Also share audio".'
        : 'Audio capture was cancelled or blocked.');
      return;
    } // mic: recognition can still work without the meter
  }
  starting = false;
  recTrack = a.track;
  micOn = true; langIdx = 0; rotateNext = false; noSpeechCount = 0; restartLog = [];
  updateAir();
  startMeter(a.meterStream);
  startRec();
}
function stopMic() {
  micOn = false;
  const r = rec; rec = null;
  try { r && r.abort(); } catch { /* ignore */ }
  stopAudio();
  if (recOn) toggleRec();
  updateAir(); setLiveText();
}
function syncSource() {
  $$('#srcTabs button').forEach((b) => b.classList.toggle('on', b.dataset.src === source));
  $('#srcHint').textContent = SRC_HINT[source];
  updateAir();
}
$$('#srcTabs button').forEach((b) => b.addEventListener('click', () => {
  if (starting || b.dataset.src === source) return;
  if (micOn) stopMic();
  source = b.dataset.src;
  P.source = source;
  prefsChanged();
  syncSource();
}));
$('#micBtn').addEventListener('click', () => (micOn ? stopMic() : startMic()));

/* ---- REC → SRT */
let recOn = false, recStart = 0, srt = [];
function fmt(ms) {
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
}
function toggleRec() {
  if (!recOn) {
    if (!micOn) { toast('Start the mic first, then press REC.'); return; }
    recOn = true; recStart = Date.now(); srt = [];
    $('#recBtn').classList.add('on');
    toast('Recording transcript…');
  } else {
    recOn = false;
    $('#recBtn').classList.remove('on');
    if (!srt.length) { toast('Nothing was transcribed.'); return; }
    const out = srt.map((s, i) => {
      const start = i ? srt[i - 1].at : Math.max(0, s.at - 2000);
      const end = Math.max(s.at, start + 500);
      return `${i + 1}\n${fmt(start)} --> ${fmt(end)}\n${s.text}\n`;
    }).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([out], { type: 'text/plain' }));
    a.download = `sparkle-subtitles-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.srt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Saved .srt file');
  }
}
$('#recBtn').addEventListener('click', toggleRec);

/* ---- boot */
buildPresetSelect('');
syncControls();
syncSource();
applyStyle();
renderCaption(null);
updateAir();
send('settings', S);
setInterval(() => send('settings', S), 10000); // lets a restarted server / late overlay recover
window.addEventListener('beforeunload', () => {
  if (serverOK && navigator.sendBeacon) {
    navigator.sendBeacon('/api/event', JSON.stringify({ type: 'caption', ts: lastTs + 1, data: { words: [], active: -1, c: 0 } }));
  }
});
})();
