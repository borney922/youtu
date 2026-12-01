/* 有途 · 核心：存储、状态、地图、首页、国家页、城市页、快速点亮 */
'use strict';
const VERSION = '1.0.0';
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
window.esc = esc;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad2 = (n) => String(n).padStart(2, '0');
const fmtD = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const today = () => fmtD(new Date());
const parseD = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dayDiff = (a, b) => Math.round((parseD(b) - parseD(a)) / 86400000);
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return fmtD(d); };
const WD = '日一二三四五六';
const dot = (s) => s.replace(/-/g, '.');
const md = (s) => s.slice(5).replace('-', '.');
const PACKS = ['CHN', 'VNM', 'KOR', 'THA', 'JPN', 'MYS', 'SGP'];
const THEMES = [['sea', '海蓝', '#2B5FA8', '#F6F1E6'], ['sand', '沙滩', '#B5562A', '#FAF3E6'], ['sunset', '日落', '#B83A2E', '#FFF3EC'], ['forest', '森林', '#2F6B45', '#F1F3EC'], ['kraft', '牛皮纸', '#9E3B29', '#EBDDC5']];
const CUR = { MYR: ['RM', '马币'], SGD: ['S$', '新币'], CNY: ['¥', '人民币'], JPY: ['¥', '日元'], KRW: ['₩', '韩元'], THB: ['฿', '泰铢'], VND: ['₫', '越南盾'], HKD: ['HK$', '港币'], TWD: ['NT$', '新台币'], USD: ['US$', '美元'], EUR: ['€', '欧元'], GBP: ['£', '英镑'], AUD: ['A$', '澳元'], IDR: ['Rp', '印尼盾'], PHP: ['₱', '菲律宾比索'] };
const STATUS = { visited: ['去过', 'v'], upcoming: ['即将启程', 'u'], wish: ['想去', 'w'] };

/* ---------- 存储：IndexedDB，不能用时退回 localStorage ---------- */
const Store = {
  idb: null, mem: null,
  async open() {
    try {
      this.idb = await new Promise((res, rej) => {
        const r = indexedDB.open('youtu', 1);
        r.onupgradeneeded = () => { const d = r.result; ['kv', 'trips', 'photos'].forEach((n) => { if (!d.objectStoreNames.contains(n)) d.createObjectStore(n); }); };
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      });
    } catch (e) {
      this.idb = null;
      try { this.mem = JSON.parse(localStorage.getItem('youtu') || ''); } catch (x) { this.mem = null; }
      if (!this.mem) this.mem = { kv: {}, trips: {}, photos: {} };
    }
  },
  req(store, mode, fn) {
    return new Promise((res, rej) => {
      const t = this.idb.transaction(store, mode); const r = fn(t.objectStore(store));
      t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  },
  get(st, k) { return this.idb ? this.req(st, 'readonly', (s) => s.get(k)) : Promise.resolve(this.mem[st][k]); },
  put(st, k, v) { if (this.idb) return this.req(st, 'readwrite', (s) => s.put(v, k)); this.mem[st][k] = v; return this.flush(); },
  del(st, k) { if (this.idb) return this.req(st, 'readwrite', (s) => s.delete(k)); delete this.mem[st][k]; return this.flush(); },
  all(st) { return this.idb ? this.req(st, 'readonly', (s) => s.getAll()) : Promise.resolve(Object.values(this.mem[st])); },
  keys(st) { return this.idb ? this.req(st, 'readonly', (s) => s.getAllKeys()) : Promise.resolve(Object.keys(this.mem[st])); },
  clear(st) { if (this.idb) return this.req(st, 'readwrite', (s) => s.clear()); this.mem[st] = {}; return this.flush(); },
  flush() { try { localStorage.setItem('youtu', JSON.stringify(this.mem)); } catch (e) { toast('手机空间不够，存不进去'); } return Promise.resolve(); }
};

/* ---------- 状态 ---------- */
const S = { set: null, trips: [], world: null, idx: {}, packs: {} };
const DEF = () => ({ theme: 'sea', home: { cc: 'MYS', st: '' }, cur: 'MYR', profile: { name: '', birth: '', avatar: 'id', photo: null, since: today() }, onboarded: false, customs: {}, view: 'asia', lastClean: '' });
let D = { place: {}, country: {}, stats: {} };

async function saveSet() { await Store.put('kv', 'set', S.set); }
async function saveTrip(t) {
  t.upd = Date.now();
  const i = S.trips.findIndex((x) => x.id === t.id);
  if (i < 0) S.trips.push(t); else S.trips[i] = t;
  await Store.put('trips', t.id, JSON.parse(JSON.stringify(t)));
  derive();
}
function tripPhotos(t) { const p = []; if (t.cover) p.push(t.cover); Object.values(t.days || {}).forEach((d) => { if (d.photo) p.push(d.photo); }); return p; }
async function deleteTrip(id) {
  const t = S.trips.find((x) => x.id === id); if (!t) return;
  for (const p of tripPhotos(t)) await Store.del('photos', p);
  S.trips = S.trips.filter((x) => x.id !== id);
  await Store.del('trips', id); derive();
}
function newTrip(o) {
  return Object.assign({ id: uid(), status: 'visited', quick: false, dateMode: 'none', start: '', end: '', ym: '', year: '', places: [], cover: null, memo: '',
    fx: { on: false, code: 'JPY', rate: '' }, transport: { amt: '', fx: false }, lodging: { amt: '', fx: false }, budget: { amt: '', fx: false }, days: {}, created: Date.now() }, o || {});
}

/* ---------- 地点 ---------- */
function ccOf(key) { return key.startsWith('cc:') ? key.slice(3) : key.startsWith('x-') ? ((S.set.customs[key] || {}).cc || '') : key.slice(0, 3); }
function cName(cc) { const c = S.world && S.world.countries[cc]; return c ? c[0] : cc; }
function cEn(cc) { const c = S.world && S.world.countries[cc]; return c ? c[1] : ''; }
function placeInfo(key) {
  if (key.startsWith('cc:')) { const cc = key.slice(3); return { key, cc, zh: cName(cc), en: cEn(cc), prov: '', country: true }; }
  if (key.startsWith('x-')) { const c = S.set.customs[key] || {}; return { key, cc: c.cc || '', zh: c.zh || '自己加的地方', en: '', prov: '', custom: true, x: c.x, y: c.y }; }
  const r = S.idx[key]; const cc = key.slice(0, 3);
  if (!r) return { key, cc, zh: key, en: '', prov: '' };
  return { key, cc, zh: r[1], en: r[2], prov: r[3], icon: r[4] || '' };
}
function iconFor(key) {
  const i = placeInfo(key); if (i.icon) return i.icon;
  const p = S.packs[i.cc]; if (p && !i.country) { const c = p.cities.find((x) => x[0] === key); if (c && c[6]) return c[6]; }
  return { CHN: 'lantern', JPN: 'fuji', KOR: 'temple', THA: 'temple', VNM: 'hat', MYS: 'towers', SGP: 'pin' }[i.cc] || (i.country ? 'globe' : 'pin');
}
function isHomeCity(key) { const h = S.set.home; if (!h.st) return false; const i = placeInfo(key); return i.cc === h.cc && i.prov === h.st; }

/* ---------- 日期 ---------- */
function tripKey(t) { return t.dateMode === 'exact' && t.start ? t.start : t.dateMode === 'month' && t.ym ? t.ym + '-01' : t.dateMode === 'year' && t.year ? t.year + '-01-01' : ''; }
function tripDays(t) { return t.dateMode === 'exact' && t.start ? dayDiff(t.start, t.end || t.start) + 1 : 0; }
function dateLabel(t) {
  if (t.dateMode === 'exact' && t.start) { const e = t.end || t.start; return dot(t.start) + (e !== t.start ? ' – ' + (e.slice(0, 4) === t.start.slice(0, 4) ? md(e) : dot(e)) : ''); }
  if (t.dateMode === 'month' && t.ym) return t.ym.slice(0, 4) + ' 年 ' + Number(t.ym.slice(5)) + ' 月';
  if (t.dateMode === 'year' && t.year) return t.year + ' 年';
  return '没写日期';
}
function shortDate(t) { const k = tripKey(t); return t.dateMode === 'exact' ? dot(k) : t.dateMode === 'month' ? k.slice(0, 7).replace('-', '.') : t.dateMode === 'year' ? k.slice(0, 4) : ''; }
function daysLeft(t) { return t.dateMode === 'exact' && t.start ? dayDiff(today(), t.start) : null; }
function tripAllPlaces(t) {
  const s = new Set(t.places || []);
  Object.values(t.days || {}).forEach((d) => (d.cities || []).forEach((k) => s.add(k)));
  return Array.from(s);
}
function tripCountries(t) { const s = []; tripAllPlaces(t).forEach((k) => { const c = ccOf(k); if (c && !s.includes(c)) s.push(c); }); return s; }
function tripTitle(t) { return tripCountries(t).map(cName).join('、') || '还没选地方'; }
function tripCities(t) { return tripAllPlaces(t).filter((k) => !k.startsWith('cc:')).map((k) => placeInfo(k).zh); }

/* ---------- 汇总 ---------- */
function derive() {
  const place = {}, country = {}, rank = { visited: 3, upcoming: 2, wish: 1 };
  const sorted = S.trips.slice().sort((a, b) => (tripKey(a) || '9999').localeCompare(tripKey(b) || '9999'));
  const bump = (m, k, t) => {
    const e = m[k] || (m[k] = { status: null, first: '', last: '', times: 0, trips: [] });
    if (!e.status || rank[t.status] > rank[e.status]) e.status = t.status;
    e.trips.push(t.id);
    if (t.status === 'visited') { if (t.quick) e.q = true; else e.full = (e.full || 0) + 1; e.times = e.full || (e.q ? 1 : 0); const d = shortDate(t); if (d) { if (!e.first) e.first = d; e.last = d; } }
  };
  for (const t of sorted) {
    const keys = tripAllPlaces(t), ccs = new Set();
    keys.forEach((k) => { if (!k.startsWith('cc:')) bump(place, k, t); ccs.add(ccOf(k)); });
    ccs.forEach((c) => c && bump(country, c, t));
  }
  const home = S.set.home.cc;
  const stats = {
    countries: Object.keys(country).filter((c) => c !== home && country[c].status === 'visited').length,
    cities: Object.keys(place).filter((k) => place[k].status === 'visited' && !isHomeCity(k)).length,
    trips: S.trips.filter((t) => t.status === 'visited' && !t.quick).length
  };
  const upcoming = S.trips.filter((t) => t.status === 'upcoming').sort((a, b) => (tripKey(a) || '9999').localeCompare(tripKey(b) || '9999'));
  D = { place, country, stats, upcoming };
}

/* ---------- 钱 ---------- */
const sym = (code) => (CUR[code] || ['', code])[0];
const homeSym = () => sym(S.set.cur);
function fmtN(n) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
function money(n, s) { return (s || homeSym()) + ' ' + fmtN(n); }
function toHome(e, t) {
  const a = parseFloat(e && e.amt); if (!(a > 0)) return null;
  if (!e.fx) return a;
  const r = parseFloat(t.fx && t.fx.rate); return t.fx && t.fx.on && r > 0 ? a / r : null;
}
function costSummary(t) {
  const fxSym = sym(t.fx.code);
  const one = (e) => { const a = parseFloat(e && e.amt); if (!(a > 0)) return null; const h = toHome(e, t); return { home: h, orig: e.fx ? fxSym + fmtN(a) : null, raw: a }; };
  const tr = one(t.transport), lo = one(t.lodging);
  let dHome = 0, dFx = 0, dMissing = false, any = false;
  Object.values(t.days || {}).forEach((d) => (d.spend || []).forEach((x) => { const a = parseFloat(x.amt); if (!(a > 0)) return; any = true; if (x.fx) dFx += a; const h = toHome(x, t); if (h == null) dMissing = true; else dHome += h; }));
  const daily = any ? { home: dHome, orig: dFx ? fxSym + fmtN(dFx) : null, missing: dMissing } : null;
  const total = [tr, lo, daily].reduce((s, x) => s + (x && x.home ? x.home : 0), 0);
  return { tr, lo, daily, total, has: !!(tr || lo || daily) };
}

/* ---------- 照片 ---------- */
let URLS = [];
function revokeURLs() { URLS.forEach((u) => URL.revokeObjectURL(u)); URLS = []; }
async function photoURL(id) {
  if (!id) return '';
  const v = await Store.get('photos', id); if (!v) return '';
  if (typeof v === 'string') return v;
  const u = URL.createObjectURL(v); URLS.push(u); return u;
}
async function hydrate(root) { for (const el of $$('[data-photo]', root)) { const u = await photoURL(el.dataset.photo); if (u) el.src = u; } }
async function compress(file, max) {
  max = max || 1080;
  let src;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) {
    src = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file); });
  }
  const w0 = src.width, h0 = src.height, k = Math.min(1, max / Math.max(w0, h0));
  const c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  if (src.close) src.close();
  let q = 0.8, b = null;
  for (let i = 0; i < 5; i++) { b = await new Promise((r) => c.toBlob(r, 'image/jpeg', q)); if (!b || b.size <= 110000) break; q -= 0.1; }
  c.width = c.height = 0;
  return b;
}
async function savePhoto(file, max) {
  const b = await compress(file, max); if (!b) return null;
  const id = 'p' + uid();
  if (Store.idb) await Store.put('photos', id, b);
  else await Store.put('photos', id, await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }));
  return id;
}
function pickPhoto(cb) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; toast('照片处理中…'); try { const id = await savePhoto(f); cb(id); } catch (e) { toast('这张照片读不到，换一张试试'); } };
  inp.click();
}
async function cleanPhotos(force) {
  if (!force && S.set.lastClean === today()) return;
  const used = new Set(); S.trips.forEach((t) => tripPhotos(t).forEach((p) => used.add(p)));
  if (S.set.profile.photo) used.add(S.set.profile.photo);
  const keys = await Store.keys('photos'); let n = 0;
  for (const k of keys) if (!used.has(k)) { await Store.del('photos', k); n++; }
  S.set.lastClean = today(); await saveSet(); return n;
}

/* ---------- 界面小工具 ---------- */
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 1800); }
function layer(html, cls) { const l = $('#layer'); l.innerHTML = '<div class="overlay ' + (cls || '') + '" data-a="layerBg">' + html + '</div>'; return l.firstChild; }
function closeLayer() { $('#layer').innerHTML = ''; }
function confirmBox(msg, ok, danger) {
  return new Promise((res) => {
    const o = layer('<div class="dialog" role="dialog"><div style="font-size:16px;line-height:1.6">' + msg + '</div><div class="grid2"><button class="btn line sm" data-r="0">取消</button><button class="btn sm ' + (danger ? 'danger' : '') + '" data-r="1">' + (ok || '好') + '</button></div></div>', 'center');
    o.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b || e.target === o) { closeLayer(); res(!!(b && b.dataset.r === '1')); } });
  });
}
function back(fallback) { if (history.length > 1) history.back(); else location.hash = fallback || '#/'; }
function tabbar(on) {
  const t = (h, i, l, k) => '<a href="' + h + '" class="' + (on === k ? 'on' : '') + '">' + ic(i, 24) + '<span>' + l + '</span></a>';
  return '<nav class="tabbar" aria-label="主要导航">' + t('#/', 'map', '地图', 'map') + t('#/pp', 'passport', '护照', 'pp') +
    '<a href="#/edit/new" aria-label="记一趟旅行"><span class="plus" style="display:flex;align-items:center;justify-content:center">' + ic('plus', 26, 2.4) + '</span></a>' +
    t('#/tl', 'timeline', '时间线', 'tl') + t('#/me', 'user', '我的', 'me') + '</nav>';
}
function statusPill(st) { return '<span class="pill ' + STATUS[st][1] + '">' + STATUS[st][0] + '</span>'; }
function legend(withHome) {
  return '<div class="legend"><span><i class="dot" style="background:var(--v)"></i>去过</span><span><i class="dot" style="background:var(--u)"></i>即将启程</span><span><i class="dot" style="background:var(--w)"></i>想去</span>' +
    (withHome ? '<span><i class="dot" style="background:var(--home)"></i>家</span>' : '') + '</div>';
}
function photoBlock(id, label) { return id ? '<img class="photo" data-photo="' + id + '" alt="照片">' : '<div class="photo-ph">' + ic('image', 30) + (label || '还没有照片') + '</div>'; }

/* ---------- 地图 ---------- */
const HIT = {};
function hitGrid(name, v) {
  if (HIT[name]) return HIT[name];
  const g = new Array(v.cols * v.rows).fill(null); const re = /M(\d+) (\d+)h0/g;
  for (const iso in v.dots) { let m; re.lastIndex = 0; while ((m = re.exec(v.dots[iso]))) g[+m[2] * v.cols + +m[1]] = iso; }
  return (HIT[name] = g);
}
function colorOf(st) { return st === 'visited' ? 'var(--v)' : st === 'upcoming' ? 'var(--u)' : st === 'wish' ? 'var(--w)' : 'var(--land)'; }
function countryColor(iso, opt) {
  if (iso === S.set.home.cc) return 'var(--home)';
  const e = D.country[iso]; if (!e) return 'var(--land)';
  if (opt && opt.noWish && e.status === 'wish') return 'var(--land)';
  if (opt && opt.noUp && e.status === 'upcoming') return 'var(--land)';
  return colorOf(e.status);
}
function worldSVG(name, maxW, maxH, opt) {
  const v = S.world.views[name]; const k = Math.min(maxW / v.cols, maxH / v.rows);
  const groups = {};
  for (const iso in v.dots) { const c = countryColor(iso, opt); (groups[c] = groups[c] || []).push(v.dots[iso]); }
  let s = '<g fill="none" stroke-linecap="round" stroke-width="0.66">';
  ['var(--land)', 'var(--w)', 'var(--u)', 'var(--v)', 'var(--home)'].forEach((c) => { if (groups[c]) s += '<path style="stroke:' + c + '" d="' + groups[c].join('') + '"/>'; });
  s += '</g>';
  for (const iso in v.markers) {
    const c = countryColor(iso, opt); if (c === 'var(--land)') continue;
    const [x, y] = v.markers[iso];
    s += '<circle cx="' + x + '" cy="' + y + '" r="0.75" fill="none" style="stroke:' + c + '" stroke-width="0.32"/><circle cx="' + x + '" cy="' + y + '" r="0.32" style="fill:' + c + '"/>';
  }
  return '<svg data-view="' + name + '" viewBox="-0.5 -0.5 ' + v.cols + ' ' + v.rows + '" width="' + Math.round(v.cols * k) + '" height="' + Math.round(v.rows * k) + '" role="img" aria-label="足迹地图，点国家打开国家页">' + s + '</svg>';
}
function worldHit(name, gx, gy) {
  const v = S.world.views[name]; const g = hitGrid(name, v);
  let best = null, bd = 9;
  for (const iso in v.markers) { const [x, y] = v.markers[iso]; const d = (x - gx) ** 2 + (y - gy) ** 2; if (d < 2.3 && d < bd) { bd = d; best = iso; } }
  if (best) return best;
  const cx = Math.round(gx), cy = Math.round(gy);
  for (let r = 0; r <= 1; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= v.cols || y >= v.rows) continue;
    const iso = g[y * v.cols + x]; if (iso) return iso;
  }
  return null;
}
function svgPoint(svg, e) {
  const r = svg.getBoundingClientRect(); const vb = svg.viewBox.baseVal;
  return [(e.clientX - r.left) / r.width * vb.width + vb.x, (e.clientY - r.top) / r.height * vb.height + vb.y];
}
async function loadPack(cc) {
  if (S.packs[cc]) return S.packs[cc];
  const r = await fetch('map-' + cc + '.json'); if (!r.ok) throw new Error('pack');
  return (S.packs[cc] = await r.json());
}
function packSVG(p, maxW, maxH) {
  const k = Math.min(maxW / p.cols, maxH / p.rows), ppu = k;
  const L = 11 / ppu;
  let s = p.dots ? '<path fill="none" stroke-linecap="round" stroke-width="0.74" style="stroke:var(--land)" d="' + p.dots + '"/>' : '';
  let marks = '', labels = '';
  const homeCC = S.set.home;
  const all = p.cities.map((c) => ({ key: c[0], zh: c[1], x: c[4], y: c[5], prov: c[3] }));
  Object.entries(S.set.customs).forEach(([key, c]) => { if (c.cc === p.cc && c.x != null) all.push({ key, zh: c.zh, x: c.x, y: c.y }); });
  let homeDone = false;
  all.forEach((c) => {
    const e = D.place[c.key];
    if (!e) {
      if (homeCC.cc === p.cc && homeCC.st && c.prov === homeCC.st && !homeDone) {
        homeDone = true;
        marks += '<circle cx="' + c.x + '" cy="' + c.y + '" r="0.85" style="fill:var(--home)"/>';
        labels += '<text x="' + (c.x + 1.2) + '" y="' + (c.y + L * 0.35) + '" font-size="' + L + '" class="lbl">家</text>';
      } else s += '<circle cx="' + c.x + '" cy="' + c.y + '" r="0.3" fill="none" style="stroke:var(--dash)" stroke-width="0.14"/>';
      return;
    }
    const col = colorOf(e.status);
    marks += e.status === 'wish' ? '<circle cx="' + c.x + '" cy="' + c.y + '" r="0.72" style="fill:var(--card);stroke:var(--wT)" stroke-width="0.24" stroke-dasharray="0.4 0.3"/>' : '<circle cx="' + c.x + '" cy="' + c.y + '" r="0.72" style="fill:' + col + '"/>';
    labels += '<text x="' + (c.x + 1.1) + '" y="' + (c.y + L * 0.35) + '" font-size="' + L + '" class="lbl">' + esc(c.zh) + '</text>';
  });
  return '<svg data-pack="' + p.cc + '" viewBox="-0.5 -0.5 ' + p.cols + ' ' + p.rows + '" width="' + Math.round(p.cols * k) + '" height="' + Math.round(p.rows * k) + '" role="img" aria-label="' + esc(p.zh) + '地图，点城市可以快速点亮">' +
    '<style>.lbl{fill:var(--ink);font-weight:600;paint-order:stroke;stroke:var(--card);stroke-width:' + (L * 0.22).toFixed(2) + 'px}</style>' + s + marks + labels + '</svg>';
}
function packHit(p, gx, gy) {
  let best = null, bd = 2.4 * 2.4;
  p.cities.forEach((c) => { const d = (c[4] - gx) ** 2 + (c[5] - gy) ** 2; if (d < bd) { bd = d; best = c[0]; } });
  Object.entries(S.set.customs).forEach(([key, c]) => { if (c.cc === p.cc && c.x != null) { const d = (c.x - gx) ** 2 + (c.y - gy) ** 2; if (d < bd) { bd = d; best = key; } } });
  if (best) return { key: best };
  const re = new RegExp('M' + Math.round(gx) + ' ' + Math.round(gy) + 'h0');
  if (p.dots && re.test(p.dots)) return { land: true, x: Math.round(gx * 10) / 10, y: Math.round(gy * 10) / 10 };
  return null;
}
const mapW = () => Math.min(window.innerWidth, 480);

/* ---------- 快速点亮 ---------- */
function quickOf(key) { return S.trips.find((t) => t.quick && t.places.length === 1 && t.places[0] === key); }
function yearOptions(sel) {
  const y = new Date().getFullYear(); let o = '<option value="">不记得</option>';
  for (let i = y + 1; i >= 1960; i--) o += '<option value="' + i + '"' + (String(i) === String(sel) ? ' selected' : '') + '>' + i + '</option>';
  return o;
}
function quickSheet(key, extra) {
  const info = placeInfo(key), q = quickOf(key);
  let st = (q && q.status) || (extra && extra.status) || 'visited';
  const draw = () => {
    const sh = shapeFor(key);
    const html = '<div class="sheet" role="dialog" aria-label="快速点亮' + esc(info.zh) + '"><span class="grab"></span>' +
      '<div class="row"><div style="flex:1;min-width:0"><div class="xw" style="font-size:30px;line-height:1.1">' + esc(info.zh) + '</div><div class="small muted">' +
      esc([info.en && info.en.toUpperCase(), info.prov, info.country ? '' : cName(info.cc)].filter(Boolean).join(' · ')) + '</div></div>' +
      stamp({ shape: info.country ? 'postmark' : sh.shape, rot: sh.rot, size: 84, tone: STATUS[st][1], label: info.zh, en: info.en, date: STATUS[st][0], icon: iconFor(key) }) + '</div>' +
      '<div class="stbtns" role="radiogroup" aria-label="状态">' +
      ['visited', 'upcoming', 'wish'].map((s) => '<button type="button" role="radio" aria-checked="' + (s === st) + '" class="' + STATUS[s][1] + (s === st ? ' on' : '') + '" data-st="' + s + '">' + ic(s === 'visited' ? 'stamp' : s === 'upcoming' ? 'suitcase' : 'heart', 20) + STATUS[s][0] + '</button>').join('') + '</div>' +
      '<label class="row card pad" style="min-height:50px"><span style="flex:1">大概哪一年 <span class="small muted">（可不填）</span></span><select id="qYear" style="border:0;background:none;font-size:16px">' + yearOptions(q ? q.year : '') + '</select></label>' +
      '<button class="btn" id="qGo">' + ic('stamp', 18) + (q ? '更新' : '点亮') + esc(info.zh) + '</button>' +
      '<a class="row muted" style="justify-content:center;min-height:36px;font-size:14px" href="#/edit/new?p=' + encodeURIComponent(key) + '&s=' + st + '">想写详细一点？记成一趟完整旅行 ' + ic('right', 14) + '</a>' +
      (q ? '<button class="linkbtn" id="qDel" style="color:#B03A2E;font-size:14px">取消点亮</button>' : '') +
      (!info.country && !info.custom ? '<a class="row muted" style="justify-content:center;min-height:32px;font-size:13px" href="#/city/' + encodeURIComponent(key) + '">看' + esc(info.zh) + '的城市页</a>' : '') + '</div>';
    const o = layer(html);
    o.querySelectorAll('[data-st]').forEach((b) => b.addEventListener('click', () => { st = b.dataset.st; draw(); }));
    $('#qGo', o).addEventListener('click', async () => {
      const y = $('#qYear', o).value;
      const t = q || newTrip({ quick: true, places: [key] });
      t.status = st; t.year = y; t.dateMode = y ? 'year' : 'none';
      await saveTrip(t); closeLayer(); toast(st === 'visited' ? '盖章了' : '点亮了'); render();
    });
    const del = $('#qDel', o); if (del) del.addEventListener('click', async () => { await deleteTrip(q.id); closeLayer(); toast('已取消'); render(); });
  };
  draw();
}
function customSheet(cc, x, y) {
  const o = layer('<div class="sheet" role="dialog" aria-label="加一个小众地方"><span class="grab"></span><div class="xw" style="font-size:24px">在这里加一个地方</div>' +
    '<label class="field">名字<input class="in" id="cName" placeholder="例如：湄康蓬村" maxlength="30"></label>' +
    '<button class="btn" id="cGo">加进去，接着选状态</button></div>');
  $('#cName', o).focus();
  $('#cGo', o).addEventListener('click', async () => {
    const n = $('#cName', o).value.trim(); if (!n) { toast('先写名字'); return; }
    const key = 'x-' + uid(); S.set.customs[key] = { cc, zh: n, x, y }; await saveSet(); quickSheet(key);
  });
}

/* ---------- 首页 ---------- */
async function vHome() {
  const v = S.set.view === 'world' ? 'world' : 'asia';
  const up = D.upcoming.find((t) => daysLeft(t) != null && daysLeft(t) >= 0);
  const recent = S.trips.filter((t) => t.status === 'visited' && !t.quick).sort((a, b) => (tripKey(b) || '').localeCompare(tripKey(a) || '')).slice(0, 2);
  const st = D.stats;
  const empty = !S.trips.length;
  let h = '<div class="page" style="padding-bottom:110px">' +
    '<div class="head">' + guigui('head', 38) + '<span class="t">有途</span><span class="sp"></span>' +
    (up ? '<a class="chip nowrap" style="border:1.5px solid var(--u);color:var(--uT)" href="#/trip/' + up.id + '">' + ic('suitcase', 16) + esc(placeInfo(up.places[0] || '').zh || tripTitle(up)) + ' 还有 <b class="xw" style="font-size:20px">' + daysLeft(up) + '</b> 天</a>'
      : '<a class="rbtn" href="#/share" aria-label="分享地图">' + ic('share', 20) + '</a>') + '</div>' +
    '<section class="map bleed" aria-label="足迹地图"><div id="wmap">' + worldSVG(v, mapW(), v === 'asia' ? 330 : 240) + '</div>' +
    '<span class="badge">' + (v === 'asia' ? '亚洲' : '世界') + ' · 点国家看看</span>' +
    '<button class="chip corner" data-a="toggleView">' + ic('globe', 16) + (v === 'asia' ? '看整个世界' : '回到亚洲') + '</button></section>' +
    legend(true) +
    '<div class="chips" aria-label="国家地图">' + PACKS.map((c) => '<a class="chip" href="#/c/' + c + '">' + (c === S.set.home.cc ? ic('house', 15) : '') + esc(cName(c)) + '</a>').join('') + '</div>' +
    '<section class="card stats" aria-label="统计">' + [[st.countries, '国家'], [st.cities, '城市'], [st.trips, '趟旅行']].map((x, i) =>
      '<div><span class="ring" style="transform:rotate(' + [-6, 4, -3][i] + 'deg)' + (i === 2 ? ';border-color:var(--ink);color:var(--ink)' : '') + '">' + x[0] + '</span><span class="small muted">' + x[1] + '</span></div>').join('') + '</section>';
  if (empty) {
    h += '<section class="card pad row" style="align-items:center">' + guigui('dream', 96, '归归在想去哪里') + '<div style="flex:1;line-height:1.7">点地图上的国家，或按下面的 <b>＋</b>，盖下第一个章吧。<br><span class="small muted">以前去过的地方，可以在国家页「一次补很多地方」。</span></div></section>';
  } else {
    h += '<section><div class="sec-t"><span>最近的旅行</span><a class="small muted" href="#/tl">全部</a></div><div class="col">' +
      (recent.length ? recent.map(ticket).join('') : '<div class="empty">还没有完整的旅行记录。按 ＋ 记一趟吧。</div>') + '</div></section>';
  }
  h += '</div>' + tabbar('map');
  $('#app').innerHTML = h; hydrate($('#app'));
  $('#wmap svg').addEventListener('click', (e) => { const [x, y] = svgPoint(e.currentTarget, e); const iso = worldHit(v, x, y); if (iso) location.hash = '#/c/' + iso; });
}
function ticket(t) {
  const k = tripKey(t);
  const stub = t.dateMode === 'exact' ? '<b>' + k.slice(8) + '</b><span class="small muted">' + k.slice(0, 7).replace('-', '.') + '</span>'
    : t.dateMode === 'month' ? '<b>' + Number(k.slice(5, 7)) + '月</b><span class="small muted">' + k.slice(0, 4) + '</span>'
      : t.dateMode === 'year' ? '<b style="font-size:18px">' + k.slice(0, 4) + '</b>' : '<b class="muted">?</b>';
  const cities = tripCities(t);
  const n = tripDays(t);
  const meta = t.quick ? '快速点亮' : [n ? n + ' 天' : '', Object.keys(t.days || {}).length ? '每日行程 ' + Object.keys(t.days).length + ' 天' : ''].filter(Boolean).join(' · ') || dateLabel(t);
  return '<a class="card ticket' + (t.quick ? ' dash' : '') + '" href="#/trip/' + t.id + '"><span class="stub">' + stub + '</span><span class="main"><b>' + esc(tripTitle(t) + (cities.length ? ' · ' + cities.slice(0, 3).join('、') + (cities.length > 3 ? '…' : '') : '')) + '</b><span class="small muted">' + esc(meta) + '</span></span>' +
    '<span style="display:flex;align-items:center;padding-right:10px">' + (t.cover ? '<img class="thumb" data-photo="' + t.cover + '" alt="">' : '<span class="thumb-ph">' + ic(iconFor(t.places[0] || 'cc:' + (tripCountries(t)[0] || '')), 22) + '</span>') + '</span></a>';
}

/* ---------- 国家页 ---------- */
async function vCountry(cc) {
  const hasPack = PACKS.includes(cc);
  const ce = D.country[cc];
  const isHome = cc === S.set.home.cc;
  let h = '<div class="page">' +
    '<div class="head"><button class="rbtn" data-a="back" aria-label="返回">' + ic('left', 20) + '</button><span class="t">' + esc(cName(cc)) + '</span><span class="en">' + esc(cEn(cc)) + '</span><span class="sp"></span>' + (isHome ? '<span class="pill h">家</span>' : '') + '</div>' +
    '<div class="chips">' + PACKS.map((c) => '<a class="chip ' + (c === cc ? 'on' : '') + '" href="#/c/' + c + '">' + esc(cName(c)) + '</a>').join('') + '</div>';
  if (hasPack) h += '<section class="map bleed" id="pmap" style="min-height:120px;display:flex;align-items:center;justify-content:center"><span class="muted small">地图包下载中…</span></section>' +
    '<div class="legend"><span><i class="dot" style="background:var(--v)"></i>去过</span><span><i class="dot" style="background:var(--u)"></i>即将启程</span><span><i class="dot" style="border:1.5px dashed var(--wT)"></i>想去</span><span>点城市可以快速点亮</span></div>';
  else h += '<div class="card pad small muted" style="line-height:1.7">' + esc(cName(cc)) + '的地图包以后再加。现在可以直接点亮整个国家，或自己加城市。</div>';
  // 国家章
  if (ce && !isHome) {
    const st = ce.status;
    h += '<section class="card pad row">' +
      '<span style="position:relative">' + stamp({ shape: 'postmark', rot: -5, size: 100, tone: STATUS[st][1], label: cName(cc), en: cEn(cc), date: ce.first || STATUS[st][0], icon: iconFor('cc:' + cc) }) +
      (ce.times > 1 ? '<span class="pill v" style="position:absolute;right:-4px;top:0">第 ' + ce.times + ' 次</span>' : '') + '</span>' +
      '<div class="grid2" style="flex:1;gap:8px 4px">' +
      [['第一次', ce.first || '—'], ['最近一次', ce.last || '—'], ['去过', ce.times + ' 次'], ['城市', Object.keys(D.place).filter((k) => ccOf(k) === cc && D.place[k].status === 'visited').length + ' 座']]
        .map((x) => '<div><div class="small muted">' + x[0] + '</div><div class="xw" style="font-size:17px">' + x[1] + '</div></div>').join('') + '</div></section>';
  }
  h += '<div class="grid2"><a class="btn line sm" style="width:100%" href="' + (hasPack ? '#/batch/' + cc : '#') + '"' + (hasPack ? '' : ' data-a="countryMark" data-cc="' + cc + '"') + '>' + (hasPack ? '一次补很多地方' : '点亮' + esc(cName(cc))) + '</a>' +
    '<a class="btn sm" style="width:100%" href="#/edit/new?p=' + encodeURIComponent('cc:' + cc) + '">记一趟旅行</a></div>';
  if (!hasPack) h += '<button class="dashbtn" data-a="addCustomCity" data-cc="' + cc + '">' + ic('plus', 16) + '<span style="flex:1">自己加一个城市</span></button>';
  // 城市印章
  const keys = Object.keys(D.place).filter((k) => ccOf(k) === cc).sort((a, b) => ({ visited: 0, upcoming: 1, wish: 2 }[D.place[a].status] - { visited: 0, upcoming: 1, wish: 2 }[D.place[b].status]));
  h += '<section><div class="sec-t"><span>城市印章 · ' + keys.filter((k) => D.place[k].status === 'visited').length + ' 座</span>' + (keys.length ? '<span class="small muted">点印章看城市页</span>' : '') + '</div>';
  if (keys.length) h += '<div class="stamps">' + keys.map((k) => { const i = placeInfo(k), e = D.place[k], sh = shapeFor(k); return '<a href="#/city/' + encodeURIComponent(k) + '" aria-label="' + esc(i.zh) + '">' + stamp({ shape: sh.shape, rot: sh.rot, size: 92, tone: STATUS[e.status][1], label: i.zh, en: i.en, date: e.first || STATUS[e.status][0], icon: iconFor(k) }) + '</a>'; }).join('') + '</div>';
  else h += '<div class="empty">' + (hasPack ? '在地图上点一个城市，就能盖第一个章。' : '还没有城市。') + '</div>';
  h += '</section>';
  const trips = S.trips.filter((t) => !t.quick && tripCountries(t).includes(cc)).sort((a, b) => (tripKey(b) || '').localeCompare(tripKey(a) || ''));
  if (trips.length) h += '<section><div class="sec-t"><span>在' + esc(cName(cc)) + '的旅行 · ' + trips.length + ' 趟</span></div><div class="col">' + trips.map(ticket).join('') + '</div></section>';
  h += '</div>' + tabbar('map');
  $('#app').innerHTML = h; hydrate($('#app'));
  if (hasPack) {
    const box = $('#pmap');
    try {
      const p = await loadPack(cc);
      if (!box.isConnected) return;
      if (!p.dots) { box.innerHTML = '<div style="padding:16px">' + stamp({ shape: 'postmark', size: 110, tone: D.place[p.cities[0][0]] ? STATUS[D.place[p.cities[0][0]].status][1] : 'v', label: p.zh, en: p.en, date: '点我盖章', icon: 'pin' }) + '</div>'; box.style.cursor = 'pointer'; box.addEventListener('click', () => quickSheet(p.cities[0][0])); return; }
      box.innerHTML = packSVG(p, mapW(), 360); box.style.display = 'block'; box.style.padding = '8px 0';
      const svg = $('svg', box);
      svg.addEventListener('click', (e) => { const [x, y] = svgPoint(svg, e); const r = packHit(p, x, y); if (!r) return; if (r.key) quickSheet(r.key); else customSheet(cc, r.x, r.y); });
    } catch (e) { box.innerHTML = '<span class="small muted" style="padding:20px;text-align:center">地图包要联网下载一次，之后就能离线用。<br>请连上网再打开。</span>'; }
  }
}

/* ---------- 城市页 ---------- */
async function vCity(key) {
  const i = placeInfo(key), e = D.place[key];
  const trips = e ? e.trips.map((id) => S.trips.find((t) => t.id === id)).filter(Boolean) : [];
  const full = trips.filter((t) => !t.quick).sort((a, b) => (tripKey(b) || '').localeCompare(tripKey(a) || ''));
  let photo = null, memo = '';
  for (const t of full) {
    for (const [d, day] of Object.entries(t.days || {})) if (!photo && day.photo && (day.cities || []).includes(key)) photo = day.photo;
    if (!photo && t.cover) photo = t.cover;
    if (!memo && t.memo) memo = t.memo;
  }
  const st = e ? e.status : null, sh = shapeFor(key);
  const enLong = (i.en || '').length > 16;
  let h = '<div class="page">' +
    '<div class="head"><button class="rbtn" data-a="back" aria-label="返回">' + ic('left', 20) + '</button><a class="small muted" href="#/c/' + i.cc + '">' + esc(cName(i.cc)) + '</a></div>' +
    '<div class="row" style="align-items:center"><div style="flex:1;min-width:0"><div class="xw" style="font-size:40px;line-height:1.1">' + esc(i.zh) + '</div>' +
    (i.en ? '<div class="small muted" style="letter-spacing:.05em;font-size:' + (enLong ? 11 : 12) + 'px;text-transform:uppercase">' + esc(i.en) + '</div>' : '') +
    '<div class="small muted">' + esc([i.prov, cName(i.cc)].filter(Boolean).join(' · ')) + '</div></div>' +
    stamp({ shape: sh.shape, rot: sh.rot, size: 110, tone: st ? STATUS[st][1] : 'w', label: i.zh, en: i.en, date: (e && e.first) || (st ? STATUS[st][0] : '还没去'), icon: iconFor(key) }) + '</div>' +
    '<div class="card grid3" style="gap:0">' + [['第一次', (e && e.first) || '—'], ['去过', ((e && e.times) || 0) + ' 次'], ['状态', st ? STATUS[st][0] : '还没点亮']].map((x, n) => '<div style="padding:10px 0;text-align:center;' + (n === 1 ? 'border-left:1px solid var(--line);border-right:1px solid var(--line)' : '') + '"><div class="small muted">' + x[0] + '</div><div class="xw" style="font-size:17px">' + x[1] + '</div></div>').join('') + '</div>' +
    '<button class="btn line" data-a="quick" data-k="' + esc(key) + '">' + ic('stamp', 18) + (st ? '改状态 / 年份' : '快速点亮') + '</button>' +
    photoBlock(photo, '记旅行时放的照片会出现在这里') +
    (memo ? '<section class="card pad"><div class="small muted">回忆</div><div style="line-height:1.7;white-space:pre-wrap">' + esc(memo) + '</div></section>' : '');
  if (full.length) h += '<section><div class="sec-t"><span>去' + esc(i.zh) + '的旅行</span></div><div class="col">' + full.map(ticket).join('') + '</div></section>';
  h += '</div>' + tabbar('map');
  $('#app').innerHTML = h; hydrate($('#app'));
}

/* ---------- 一次补很多地方 ---------- */
async function vBatch(cc) {
  let p;
  try { p = await loadPack(cc); } catch (e) { $('#app').innerHTML = '<div class="page"><div class="empty">要先联网下载' + esc(cName(cc)) + '的地图包。</div><button class="btn line" data-a="back">返回</button></div>'; return; }
  const sel = {};
  p.cities.forEach((c) => { const q = quickOf(c[0]); if (q) sel[c[0]] = q.status; });
  const orig = Object.assign({}, sel);
  let query = '';
  const draw = () => {
    const rows = p.cities.filter((c) => !query || c[1].includes(query) || c[2].toLowerCase().includes(query.toLowerCase()) || (c[3] || '').includes(query));
    $('#blist').innerHTML = rows.map((c) => {
      const e = D.place[c[0]], full = e && e.trips.some((id) => { const t = S.trips.find((x) => x.id === id); return t && !t.quick; });
      return '<div class="li"><span class="grow"><span>' + esc(c[1]) + '</span>' + (full ? ' <span class="small" style="color:var(--v)">已有旅行</span>' : '') + '<br><span class="small muted">' + esc([c[2], c[3]].filter(Boolean).join(' · ')) + '</span></span><span class="tri">' +
        ['visited', 'upcoming', 'wish'].map((s) => '<button type="button" aria-pressed="' + (sel[c[0]] === s) + '" class="' + STATUS[s][1] + (sel[c[0]] === s ? ' on' : '') + '" data-k="' + c[0] + '" data-s="' + s + '">' + ['去过', '即将', '想去'][['visited', 'upcoming', 'wish'].indexOf(s)] + '</button>').join('') + '</span></div>';
    }).join('') || '<div class="empty">找不到。可以回地图上点位置，自己加。</div>';
    const changed = Object.keys(sel).filter((k) => sel[k] !== orig[k]);
    const cnt = { visited: 0, upcoming: 0, wish: 0 }; changed.forEach((k) => sel[k] && cnt[sel[k]]++);
    $('#bsum').innerHTML = '<span class="muted">已选 ' + changed.length + ' 个</span><br>' + ['visited', 'upcoming', 'wish'].filter((s) => cnt[s]).map((s) => STATUS[s][0] + ' ' + cnt[s]).join(' · ');
  };
  $('#app').innerHTML = '<div class="bar"><button class="linkbtn" data-a="back">取消</button><span class="t">一次补很多地方</span><span style="width:40px"></span></div>' +
    '<div class="page notab" style="padding-top:14px;padding-bottom:120px"><div class="small muted" style="line-height:1.6">适合补以前去过、记不清细节的地方。每个城市点一下要哪一种，不用填日期。再点一次就取消。</div>' +
    '<div class="chips">' + PACKS.filter((c) => c !== 'SGP').map((c) => '<a class="chip ' + (c === cc ? 'on' : '') + '" href="#/batch/' + c + '">' + esc(cName(c)) + '</a>').join('') + '</div>' +
    '<label class="row card" style="padding:0 12px;height:46px">' + ic('search', 18) + '<span class="sr">搜索城市</span><input id="bq" type="search" placeholder="搜城市或省州（中文或英文）" style="flex:1;border:0;background:none;font-size:16px;outline:none"></label>' +
    '<div class="card list" id="blist"></div></div>' +
    '<div style="position:fixed;left:50%;transform:translateX(-50%);bottom:0;width:100%;max-width:480px;background:var(--card);border-top:1px solid var(--line);padding:12px 16px calc(env(safe-area-inset-bottom) + 12px);display:flex;align-items:center;gap:12px;z-index:5"><div id="bsum" style="flex:1;font-size:13px;line-height:1.5"></div><button class="btn sm" id="bgo">' + ic('stamp', 16) + '一起点亮</button></div>';
  draw();
  $('#bq').addEventListener('input', (e) => { query = e.target.value.trim(); draw(); });
  $('#blist').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; sel[k] = sel[k] === b.dataset.s ? null : b.dataset.s; draw(); });
  $('#bgo').addEventListener('click', async () => {
    const changed = Object.keys(sel).filter((k) => sel[k] !== orig[k]); if (!changed.length) { toast('还没选城市'); return; }
    for (const k of changed) {
      const q = quickOf(k);
      if (!sel[k]) { if (q) await deleteTrip(q.id); continue; }
      const t = q || newTrip({ quick: true, places: [k] }); t.status = sel[k]; await saveTrip(t);
    }
    toast('点亮了 ' + changed.filter((k) => sel[k]).length + ' 个地方'); location.hash = '#/c/' + cc;
  });
}

/* ---------- 路由与事件 ---------- */
const ROUTES = [];
function route(re, fn) { ROUTES.push([re, fn]); }
route(/^#\/?$/, vHome); route(/^#\/c\/(\w+)$/, vCountry); route(/^#\/city\/(.+)$/, vCity); route(/^#\/batch\/(\w+)$/, vBatch);
function qs() { const q = (location.hash.split('?')[1] || ''); const o = {}; q.split('&').forEach((p) => { if (!p) return; const [a, b] = p.split('='); o[a] = decodeURIComponent(b || ''); }); return o; }
let lastHash = '';
async function render() {
  closeLayer(); revokeURLs();
  const h = location.hash || '#/';
  if (!S.set.onboarded && !h.startsWith('#/welcome')) { location.replace('#/welcome'); return; }
  const path = h.split('?')[0];
  for (const [re, fn] of ROUTES) {
    const m = path.match(re);
    if (m) {
      const same = path === lastHash; lastHash = path;
      try { await fn(...m.slice(1).map(decodeURIComponent)); } catch (e) { console.error(e); $('#app').innerHTML = '<div class="page"><div class="empty">这一页出了点问题：' + esc(e.message) + '</div><a class="btn line" href="#/">回首页</a></div>'; }
      if (!same) window.scrollTo(0, 0);
      return;
    }
  }
  location.replace('#/');
}
const ACT = {
  back: () => back(),
  layerBg: (el, e) => { if (e.target === el) closeLayer(); },
  toggleView: async () => { S.set.view = S.set.view === 'world' ? 'asia' : 'world'; await saveSet(); render(); },
  quick: (el) => quickSheet(el.dataset.k),
  countryMark: (el, e) => { e.preventDefault(); quickSheet('cc:' + el.dataset.cc); },
  addCustomCity: (el) => {
    const cc = el.dataset.cc;
    const o = layer('<div class="sheet"><span class="grab"></span><div class="xw" style="font-size:24px">加一个城市</div><label class="field">名字<input class="in" id="ccn" maxlength="30"></label><button class="btn" id="ccg">加进去</button></div>');
    $('#ccg', o).addEventListener('click', async () => { const n = $('#ccn', o).value.trim(); if (!n) return; const key = 'x-' + uid(); S.set.customs[key] = { cc, zh: n }; await saveSet(); quickSheet(key); });
  }
};
document.addEventListener('click', (e) => { const el = e.target.closest('[data-a]'); if (!el) return; const f = ACT[el.dataset.a]; if (f) f(el, e); });
window.addEventListener('hashchange', render);

/* ---------- 启动 ---------- */
async function boot() {
  await Store.open();
  S.set = Object.assign(DEF(), (await Store.get('kv', 'set')) || {});
  document.documentElement.dataset.theme = S.set.theme;
  S.trips = (await Store.all('trips')) || [];
  try {
    const [w, c] = await Promise.all([fetch('world.json').then((r) => r.json()), fetch('cities.json').then((r) => r.json())]);
    S.world = w;
    for (const cc in c) c[cc].forEach((r) => { S.idx[r[0]] = r; });
  } catch (e) { $('#app').innerHTML = '<div class="page"><div class="empty">第一次打开需要联网，下载地图资料。<br>请连上网后重新打开。</div></div>'; return; }
  derive();
  await render();
  checkEnded();
  cleanPhotos(false);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
async function checkEnded() {
  if (!S.set.onboarded) return;
  const t0 = today();
  for (const t of S.trips.filter((x) => x.status === 'upcoming' && x.dateMode === 'exact' && x.start && (x.end || x.start) < t0)) {
    const ok = await confirmBox('「' + esc(tripTitle(t)) + '」' + esc(dateLabel(t)) + ' 的旅行结束了，要盖章改成「去过」吗？', '盖章');
    t.status = ok ? 'visited' : 'wish'; await saveTrip(t); render();
  }
}
