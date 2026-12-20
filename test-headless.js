/* Wetlands — headless tests.
   Boots the real game (embedded three.js + game source) in a Node vm
   with stubbed DOM/WebGL/audio — the same technique as the studio
   audit harness — and verifies the V4 endless-marsh build:
   - clean boot and run start, zero runtime errors throughout
   - floating dots are real animated objects now: spore-pod spinners
     rotate, firefly glow blinks
   - the lantern loop still completes: bank 25 x 5, victory, finale
   - winning kindles a NEW Elder Grove deeper in the marsh and the
     next drift starts there with the lanterns re-rooted
   - sustained drift: the wisp travels far past the old 97-unit wall
     while terrain tiles, streaming props, spores and fireflies all
     keep up; a far teleport re-streams the world around the landing
   - the timer-out path still ends the run
   Run: node --experimental-vm-modules test-headless.js
*/
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const grab = id => {
  const m = html.match(new RegExp('<script type="text/plain" id="' + id + '">([\\s\\S]*?)</script>'));
  return m ? m[1] : '';
};
const threeSrc = grab('threeSrc');
const gameSrc = grab('gameSrc');
const loaderM = html.match(/<script type="module">([\s\S]*?)<\/script>/);
const loaderSrc = (loaderM ? loaderM[1] : '').replace('err && err.message ? err.message : err', '(err && err.stack ? err.stack : err)');

const errors = [];
const rec = (where, e) => errors.push({ where, msg: String(e && e.message || e).slice(0, 250) });

// universal GL proxy: constants -> ints, everything else -> function returning proxy/values
function universal(name) {
  const cache = new Map();
  let counter = 1;
  let versionConst = 7938; // GL_VERSION enum
  const fn = function () { return proxy; };
  const proxy = new Proxy(fn, {
    get(t, k) {
      if (k === Symbol.toPrimitive) return () => 0;
      if (typeof k !== 'string') return undefined;
      if (cache.has(k)) return cache.get(k);
      let v;
      if (k === 'VERSION') v = versionConst;
      else if (/^[A-Z][A-Z0-9_]+$/.test(k)) v = counter++;
      else if (k === 'drawingBufferWidth' || k === 'drawingBufferHeight') v = 1024;
      else if (k === 'getParameter') v = (p) => (p === versionConst ? 'WebGL 2.0' : 4096);
      else if (k === 'getExtension') v = () => proxy;
      else if (k === 'getShaderPrecisionFormat') v = () => ({ precision: 23, rangeMin: 127, rangeMax: 127 });
      else if (k === 'getProgramInfoLog' || k === 'getShaderInfoLog') v = () => '';
      else if (k === 'getUniformLocation' || k === 'createBuffer' || k === 'createProgram' || k === 'createShader' || k === 'createTexture' || k === 'createFramebuffer' || k === 'createRenderbuffer' || k === 'getAttribLocation') v = () => proxy;
      else if (k === 'checkFramebufferStatus') v = () => 36053;
      else if (k === 'getError') v = () => 0;
      else if (k === 'canvas') v = null;
      else v = function () { return proxy; };
      cache.set(k, v);
      return v;
    },
    set(t, k, v) { cache.set(k, v); return true; },
    apply() { return proxy; },
  });
  return proxy;
}

function makeCtx2d() {
  const grad = { addColorStop() {} };
  const base = { measureText: () => ({ width: 42 }), getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)), width: w, height: h }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), createLinearGradient: () => grad, createRadialGradient: () => grad, createPattern: () => ({}) , getLineDash: () => [] };
  return new Proxy(base, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'string') { t[k] = function () {}; return t[k]; } }, set(t, k, v) { t[k] = v; return true; } });
}

let elSeq = 0;
class El {
  constructor(tag) {
    this.tagName = (tag || 'div').toUpperCase(); this.children = []; this.style = {}; this.dataset = {};
    this.classList = { add() {}, remove() {}, toggle() {}, contains: () => false };
    this._listeners = {}; this.width = 300; this.height = 150; this.clientWidth = 300; this.clientHeight = 150;
    this.textContent = ''; this.innerHTML = ''; this.value = ''; this._ctx = null; this._uid = ++elSeq;
    if (this.tagName === 'SCRIPT') this.textContent = '';
  }
  getContext(kind) { if (!this._ctx) this._ctx = (kind && kind !== '2d') ? universal('gl') : makeCtx2d(); return this._ctx; }
  addEventListener(t, fn) { (this._listeners[t] = this._listeners[t] || []).push(fn); }
  removeEventListener() {}
  appendChild(c) { this.children.push(c); return c; }
  removeChild(c) { return c; }
  setAttribute() {} getAttribute() { return null; }
  getBoundingClientRect() { return { x: 0, y: 0, top: 0, left: 0, right: this.width, bottom: this.height, width: this.width, height: this.height }; }
  querySelector() { return new El('div'); } querySelectorAll() { return []; }
  focus() {} blur() {} click() { (this._listeners.click || []).forEach(f => { try { f({ preventDefault() {} }); } catch (e) { rec('el-click', e); } }); }
  play() { return Promise.resolve(); } pause() {}
  setPointerCapture() {} releasePointerCapture() {}
}
const scriptTexts = { threeSrc, gameSrc };
const byId = {};
const docListeners = {};
const documentStub = {
  getElementById(id) {
    if (!byId[id]) { const e = new El(id === 'threeSrc' || id === 'gameSrc' ? 'script' : 'div'); e.id = id; if (scriptTexts[id] !== undefined) e.textContent = scriptTexts[id]; byId[id] = e; }
    return byId[id];
  },
  querySelector(sel) { if (typeof sel === 'string' && sel.startsWith('#')) return documentStub.getElementById(sel.slice(1)); if (!documentStub._qs) documentStub._qs = {}; if (!documentStub._qs[sel]) documentStub._qs[sel] = new El('div'); return documentStub._qs[sel]; }, querySelectorAll(sel) { return [documentStub.querySelector(sel)]; },
  createElement(t) { return new El(t); }, createElementNS(ns, t) { return new El(t); },
  addEventListener(t, fn) { (docListeners[t] = docListeners[t] || []).push(fn); }, removeEventListener() {},
  body: new El('body'), documentElement: new El('html'), head: new El('head'),
  hidden: false, visibilityState: 'visible', readyState: 'complete',
  getElementsByTagName() { return []; }, getElementsByClassName() { return []; },
};

let rafQueue = []; let timers = []; let nowMs = 0; let timerSeq = 0;
const audioEvents = [];
class FakeAudioContext { constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 44100; this.destination = {}; audioEvents.push('ctx'); }
  createOscillator() { return { type: '', frequency: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() { audioEvents.push('osc-start'); }, stop() {}, disconnect() {} }; }
  createGain() { return { gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }, connect() {}, disconnect() {} }; }
  createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len) }; }
  createBufferSource() { return { buffer: null, loop: false, connect() {}, start() { audioEvents.push('buf-start'); }, stop() {}, playbackRate: { value: 1 } }; }
  createBiquadFilter() { return { type: '', frequency: { value: 0 }, Q: { value: 0 }, connect() {}, disconnect() {} }; }
  createDynamicsCompressor() { return { connect() {}, disconnect() {} }; }
  resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } close() { return Promise.resolve(); }
  decodeAudioData() { return Promise.resolve({}); } }

const blobRegistry = new Map(); let blobSeq = 0;
class FakeBlob { constructor(parts) { this._text = (parts || []).map(p => typeof p === 'string' ? p : '').join(''); } }
const lsStore = {};
const sandbox = {
  console: { log() {}, warn() {}, error: (...a) => rec('console.error', a.join(' ')), info() {}, debug() {} },
  document: documentStub,
  localStorage: { getItem: k => (k in lsStore ? lsStore[k] : null), setItem: (k, v) => { lsStore[k] = String(v); }, removeItem: k => { delete lsStore[k]; }, clear() {} },
  sessionStorage: { getItem: () => null, setItem() {}, removeItem() {}, clear() {} },
  navigator: { userAgent: 'Mozilla/5.0 (audit-harness)', maxTouchPoints: 0, language: 'en-US', onLine: true, vibrate() {} },
  location: { href: 'https://games.sensicode99.com/wetlands/play.html', reload() {}, assign() {}, search: '', hash: '', pathname: '/wetlands/play.html' },
  performance: { now: () => nowMs },
  requestAnimationFrame(fn) { rafQueue.push(fn); return rafQueue.length; }, cancelAnimationFrame() {},
  setTimeout(fn, ms) { const id = ++timerSeq; timers.push({ id, fn, at: nowMs + (ms || 0), interval: 0 }); return id; },
  setInterval(fn, ms) { const id = ++timerSeq; timers.push({ id, fn, at: nowMs + (ms || 16), interval: ms || 16 }); return id; },
  clearTimeout(id) { timers = timers.filter(t => t.id !== id); }, clearInterval(id) { timers = timers.filter(t => t.id !== id); },
  AudioContext: FakeAudioContext, webkitAudioContext: FakeAudioContext,
  Image: class { set src(v) { this._src = v; if (this.onload) { try { this.onload(); } catch (e) { rec('img', e); } } } get src() { return this._src; } },
  Audio: class { play() { return Promise.resolve(); } pause() {} load() {} addEventListener() {} },
  fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({}), text: () => Promise.resolve(''), blob: () => Promise.resolve({}), arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) }),
  XMLHttpRequest: class { open() {} send() {} setRequestHeader() {} addEventListener() {} },
  Blob: FakeBlob,
  URL: { createObjectURL(b) { const u = 'blob:fake-' + (++blobSeq); blobRegistry.set(u, b._text || ''); return u; }, revokeObjectURL() {} },
  devicePixelRatio: 1, innerWidth: 1280, innerHeight: 800,
  addEventListener(t, fn) { (sandbox._wl = sandbox._wl || {}); (sandbox._wl[t] = sandbox._wl[t] || []).push(fn); },
  removeEventListener() {}, dispatchEvent() { return true; },
  getComputedStyle: () => ({ getPropertyValue: () => '' }),
  matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
  OffscreenCanvas: class { constructor(w, h) { this.width = w; this.height = h; } getContext() { return universal('gl'); } },
  Event: class { constructor(t, o) { this.type = t; Object.assign(this, o || {}); } },
  KeyboardEvent: class { constructor(t, o) { this.type = t; Object.assign(this, o || {}); } },
  CustomEvent: class { constructor(t, o) { this.type = t; Object.assign(this, o || {}); } },
  alert() {}, confirm: () => true, prompt: () => '',
};
sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;

const context = vm.createContext(sandbox);

async function linker(specifier, referencingModule) {
  if (specifier.startsWith('blob:')) {
    const code = blobRegistry.get(specifier);
    if (code === undefined) throw new Error('unknown blob ' + specifier);
    return makeModule(code, specifier);
  }
  throw new Error('unhandled import: ' + specifier);
}
function makeModule(code, id) {
  return new vm.SourceTextModule(code, {
    context, identifier: id,
    importModuleDynamically: async (spec) => {
      const mod = await linker(spec, null);
      if (mod.status === 'unlinked') await mod.link(linker);
      if (mod.status === 'linked') await mod.evaluate();
      return mod;
    },
  });
}


/* ============================ test driver ============================ */
let passed = 0, failed = 0;
function ok(cond, label) {
  if (cond) { passed++; }
  else { failed++; console.error('FAIL: ' + label); }
}

// parse-check the game source independently
let gameParse = 'ok';
try { new vm.SourceTextModule(gameSrc, { context, identifier: 'gameSrc-check' }); } catch (e) { gameParse = 'FAIL: ' + e.message; }
ok(gameParse === 'ok', 'game source parses (' + gameParse + ')');

const loader = makeModule(loaderSrc, 'loader');
try {
  await loader.link(linker);
  await loader.evaluate();
} catch (e) { rec('loader-eval', e); }
await new Promise(r => setImmediate(r));
((sandbox._wl || {}).load || []).forEach(fn => { try { fn({}); } catch (e) { rec('win:load', e); } });
await new Promise(r => setImmediate(r));
await new Promise(r => setImmediate(r));

const W = sandbox.__WET;
ok(!!sandbox.__wetReady && !!W, 'game booted (__wetReady)');
ok(errors.length === 0, 'no errors during boot' + (errors.length ? ' - first: ' + JSON.stringify(errors[0]) : ''));

function step(frames, dtMs) {
  dtMs = dtMs || 33.333;
  for (let f = 0; f < frames; f++) {
    nowMs += dtMs;
    const due = timers.filter(t => t.at <= nowMs); timers = timers.filter(t => t.at > nowMs);
    due.forEach(t => { try { t.fn(); } catch (e) { rec('timer', e); } if (t.interval) { t.at = nowMs + t.interval; timers.push(t); } });
    const q = rafQueue; rafQueue = [];
    q.forEach(fn => { try { fn(nowMs); } catch (e) { rec('raf', e); } });
  }
}
function key(code, down) {
  const ev = { code: code, repeat: false, preventDefault() {} };
  const list = (sandbox._wl || {})[down ? 'keydown' : 'keyup'] || [];
  list.forEach(fn => { try { fn(ev); } catch (e) { rec('key', e); } });
}

/* ---- start a run ---- */
byId['startBtn'].click();
await new Promise(r => setImmediate(r));
ok(W.started && W.running, 'run started');
step(30);
ok(W.sporeActive >= 20, 'spores live at start (' + W.sporeActive + ')');

/* ---- the dots are objects now, and they move ---- */
const pods0 = W.sporePods, flies0 = W.fireflies;
step(45);
const pods1 = W.sporePods, flies1 = W.fireflies;
let spinMoved = 0;
for (let i = 0; i < Math.min(pods0.length, pods1.length); i++) spinMoved = Math.max(spinMoved, Math.abs(pods1[i].spin - pods0[i].spin));
ok(spinMoved > 0.2, 'spore pod spinners rotate (max delta ' + spinMoved.toFixed(2) + ' rad)');
ok(pods1.length > 0 && pods1[0].kids >= 3, 'spore pods are built objects (core + glow + mote ring = ' + (pods1[0] ? pods1[0].kids : 0) + ' children)');
let blinkMoved = 0;
for (let i = 0; i < Math.min(flies0.length, flies1.length); i++) blinkMoved = Math.max(blinkMoved, Math.abs(flies1[i].o - flies0[i].o));
ok(flies1.length >= 10, 'fireflies exist as objects (' + flies1.length + ')');
ok(blinkMoved > 0.05, 'firefly glow blinks (max delta opacity ' + blinkMoved.toFixed(2) + ')');

/* ---- the lantern loop still completes ---- */
for (let li = 0; li < 5; li++) {
  W.setCarried(25);
  W.depositAt(li);
  step(6);
  ok(W.lanternBanked[li] === 25, 'lantern ' + (li + 1) + ' banked 25 (got ' + W.lanternBanked[li] + ')');
}
ok(W.lanternsLit === 5, 'all five lanterns lit');
ok(W.victory === true, 'victory flagged');
step(300); /* the finale runs ~7 simulated seconds */
ok(W.running === false, 'run ended after the finale');
ok((byId['endTitle'].innerHTML || '').indexOf('GLOWS AGAIN') >= 0, 'win screen shown');

/* ---- play again: a new grove kindles deeper in the marsh ---- */
const g0 = W.grovePos;
byId['againBtn'].click();
await new Promise(r => setImmediate(r));
step(10);
const g1 = W.grovePos;
const groveJump = Math.hypot(g1.x - g0.x, g1.z - g0.z);
ok(groveJump > 150, 'grove relocated after victory (moved ' + Math.round(groveJump) + ' units)');
const lp = W.lanternPos;
let lanternsNearGrove = 0;
for (let i = 0; i < lp.length; i++) if (Math.hypot(lp[i].x - g1.x, lp[i].z - g1.z) < 75) lanternsNearGrove++;
ok(lanternsNearGrove === 5, 'all five lanterns re-rooted at the new grove (' + lanternsNearGrove + '/5)');
ok(Math.hypot(W.playerPos.x - g1.x, W.playerPos.z - (g1.z + 10)) < 2, 'new drift starts at the new grove');
ok(W.lanternsLit === 0, 'lanterns reset for the new drift');

/* ---- sustained drift: no wall, and the world streams ---- */
const startX = W.playerPos.x, startZ = W.playerPos.z;
const recycled0 = W.stream.recycled;
key('KeyW', true);
step(2400); /* 80 simulated seconds at full glide */
key('KeyW', false);
const drifted = Math.hypot(W.playerPos.x - startX, W.playerPos.z - startZ);
ok(drifted > 300, 'sustained drift travels far past the old 97-unit wall (' + Math.round(drifted) + ' units)');
ok(W.running === true, 'run still alive after the long drift');
const st = W.stream;
ok(st.props > 400, 'streaming props registered (' + st.props + ')');
ok(st.recycled - recycled0 > 50, 'props recycled around the moving wisp (' + (st.recycled - recycled0) + ')');
const ptx = Math.floor(W.playerPos.x / 120), ptz = Math.floor(W.playerPos.z / 120);
let tilesOk = st.tiles.length === 9;
for (let i = 0; i < st.tiles.length; i++) if (Math.abs(st.tiles[i].tx - ptx) > 1 || Math.abs(st.tiles[i].tz - ptz) > 1) tilesOk = false;
ok(tilesOk, 'all 9 terrain tiles hug the wisp after the drift');
ok(W.sporeActive >= 20, 'spores still seed around the wisp (' + W.sporeActive + ')');
const flies = W.fireflies;
let fliesNear = 0;
for (let i = 0; i < flies.length; i++) if (Math.hypot(flies[i].x - W.playerPos.x, flies[i].z - W.playerPos.z) < 80) fliesNear++;
ok(fliesNear === flies.length, 'fireflies keep up with the drift (' + fliesNear + '/' + flies.length + ')');

/* ---- a far teleport: the world re-streams around the landing ---- */
W.teleport(g1.x + 5000, g1.z - 3000);
step(30);
const st2 = W.stream;
const ptx2 = Math.floor(W.playerPos.x / 120), ptz2 = Math.floor(W.playerPos.z / 120);
let tilesOk2 = st2.tiles.length === 9;
for (let i = 0; i < st2.tiles.length; i++) if (Math.abs(st2.tiles[i].tx - ptx2) > 1 || Math.abs(st2.tiles[i].tz - ptz2) > 1) tilesOk2 = false;
ok(tilesOk2, 'terrain re-streams around a far teleport');
ok(W.sporeActive >= 20, 'spores re-seed after teleport (' + W.sporeActive + ')');

/* ---- the timer-out path still ends the run ---- */
W.setTime(0.2);
step(40);
ok(W.running === false, 'run ends on time out');
ok((byId['endTitle'].innerHTML || '').indexOf('SLEEPS') >= 0, 'time-out screen shown');

ok(errors.length === 0, 'zero runtime errors across the whole suite' + (errors.length ? ' - first: ' + JSON.stringify(errors[0]) : ''));
console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
