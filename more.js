/* 有途 · 护照本、美食、分享图、我的（设置）、第一次打开、备份 */
'use strict';

/* ---------- 护照本 ---------- */
function stampList() {
  const out = [];
  const ts = S.trips.filter((t) => t.status !== 'wish').sort((a, b) => (tripKey(a) || '0000').localeCompare(tripKey(b) || '0000'));
  const quickCC = new Set();
  ts.forEach((t) => {
    const tone = STATUS[t.status][1];
    const date = t.status === 'upcoming' ? (t.start ? md(t.start) + ' 出发' : '即将启程') : shortDate(t) || '—';
    tripCountries(t).forEach((cc) => { if (t.quick) { if (quickCC.has(cc + t.status)) return; quickCC.add(cc + t.status); } if (cc !== S.set.home.cc) out.push({ shape: 'postmark', rot: -5, tone, label: cName(cc), en: cEn(cc), date, icon: iconFor('cc:' + cc), size: 84 }); });
    tripAllPlaces(t).filter((k) => !k.startsWith('cc:')).forEach((k) => { const i = placeInfo(k), sh = shapeFor(k + t.id); out.push({ shape: sh.shape, rot: sh.rot, tone, label: i.zh, en: i.en, date, icon: iconFor(k), size: 96, year: (tripKey(t) || '').slice(0, 4) }); });
  });
  return out;
}
function ppNo() { const s = S.set.profile.since || today(); let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return 'YT-' + s.slice(0, 4) + '-' + String(h).padStart(4, '0'); }
function avatarHtml(w) { const p = S.set.profile; return p.photo ? '<img data-photo="' + p.photo + '" alt="头像" style="width:' + w + 'px;height:' + Math.round(w * 1.25) + 'px;object-fit:cover;border-radius:8px">' : avatar(p.avatar, w); }
async function vPassport() {
  const stamps = stampList();
  const visa = Math.max(1, Math.ceil(stamps.length / 6));
  const total = 2 + visa;
  let p = Math.min(Math.max(+qs().p || 0, 0), total - 1);
  const pr = S.set.profile, st = D.stats;
  let page = '';
  if (p === 0) {
    page = '<div class="pp-page pp-cover"><div style="display:flex;flex-direction:column;align-items:center;gap:8px"><div style="font-size:12px;letter-spacing:.4em">旅 行 护 照</div><div class="xw" style="font-size:54px;line-height:1">有途</div><div style="font-size:10px;letter-spacing:.3em">TRAVEL PASSPORT</div></div>' +
      '<div style="width:132px;height:132px;border:2px solid #D6AE55;border-radius:50%;display:flex;align-items:center;justify-content:center"><div style="width:112px;height:112px;border-radius:50%;background:#F6F1E6;display:flex;align-items:center;justify-content:center">' + guigui('head', 96) + '</div></div>' +
      '<div style="font-size:13px;color:#F6F1E6">共 <b class="xw" style="font-size:18px;color:#D6AE55;font-weight:400">' + total + '</b> 页 · <b class="xw" style="font-size:18px;color:#D6AE55;font-weight:400">' + stamps.length + '</b> 个章</div></div>';
  } else if (p === 1) {
    const ascii = /^[A-Za-z ]+$/.test(pr.name) ? pr.name.toUpperCase().replace(/ /g, '<') : 'GUIGUI';
    const mrz1 = ('P<YOUTU<<' + ascii + '<'.repeat(40)).slice(0, 36), mrz2 = (ppNo().replace(/-/g, '') + '<<' + S.set.home.cc + '<<' + (pr.since || '').replace(/-/g, '').slice(2) + '<'.repeat(40)).slice(0, 36);
    page = '<div class="pp-page" style="justify-content:space-between"><div><div class="row" style="justify-content:space-between;padding-bottom:8px;border-bottom:1px solid var(--line)"><span class="xw" style="font-size:18px">有途旅行护照</span><span style="font-size:9px;letter-spacing:.15em" class="muted">YOUTU TRAVEL PASSPORT</span></div>' +
      '<div class="row" style="align-items:flex-start;gap:14px;margin-top:12px"><button data-a="ppEdit" style="border:0;background:none;padding:0;display:flex;flex-direction:column;align-items:center;gap:4px" aria-label="换照片">' + avatarHtml(96) + '<span style="font-size:10px" class="muted">点一下换照片</span></button>' +
      '<div class="col" style="flex:1;gap:7px">' + [['姓名 · NAME', pr.name || '[你的名字]'], ['生日 · BIRTHDAY', pr.birth ? dot(pr.birth) : '可以不填'], ['家 · HOME', cName(S.set.home.cc) + (S.set.home.st ? ' · ' + S.set.home.st : '')], ['开始旅行 · SINCE', dot(pr.since || today())], ['护照号 · NO.', ppNo()]]
        .map((f, i) => '<div><div style="font-size:9px;letter-spacing:.06em" class="muted">' + f[0] + '</div><div style="font-size:14px;' + (i === 4 ? 'font-family:Courier New,monospace;color:#B83A2E' : '') + (i === 1 && !pr.birth ? ';color:var(--muted)' : '') + '">' + esc(f[1]) + '</div></div>').join('') + '</div></div></div>' +
      '<div class="grid3" style="text-align:center;padding:8px 0;border-top:1px dashed var(--line);border-bottom:1px dashed var(--line)">' + [[st.countries, '国家'], [st.cities, '城市'], [st.trips, '趟旅行']].map((x, i) => '<div><div class="xw" style="font-size:24px;line-height:1;color:' + (i < 2 ? 'var(--v)' : 'var(--ink)') + '">' + x[0] + '</div><div class="small muted">' + x[1] + '</div></div>').join('') + '</div>' +
      '<div class="mrz" aria-hidden="true">' + esc(mrz1) + '<br>' + esc(mrz2) + '</div></div>';
  } else {
    const n = p - 2, list = stamps.slice(n * 6, n * 6 + 6);
    const yr = list.map((s) => s.year).filter(Boolean);
    page = '<div class="pp-page" style="padding:12px 10px"><div class="row small muted" style="justify-content:space-between;letter-spacing:.15em;padding:0 4px 6px;border-bottom:1px dashed var(--line);font-size:10px"><span>VISAS · 签证</span><span>' + (yr.length ? yr[0] + (yr[yr.length - 1] !== yr[0] ? ' – ' + yr[yr.length - 1] : '') : '') + '</span></div>' +
      (list.length ? '<div class="pp-stamps">' + list.map(stamp).join('') + '</div>' : '<div class="empty" style="flex:1;display:flex;align-items:center">去过的地方会在这里盖章。<br>每次入境都盖一个新的。</div>') +
      '<div style="text-align:center;font-size:10px" class="muted">— ' + (n + 1) + ' —</div></div>';
  }
  const h = '<div class="page"><div class="head"><span class="t">护照</span><span class="sp"></span>' + (p === 1 ? '<button class="chip" data-a="ppEdit">' + ic('edit', 14) + '编辑资料</button>' : '<span class="small muted">第 ' + (p + 1) + ' 页 / ' + total + '</span>') + '</div>' +
    '<div class="seg"><button class="on" aria-current="page">' + ic('stamp', 16) + '印章</button><a href="#/food" style="display:flex;align-items:center;justify-content:center;gap:4px;font-size:14px">' + ic('bowl', 16) + '美食</a></div>' +
    '<div id="ppw">' + page + '</div>' +
    '<div class="row" style="justify-content:space-between"><a class="rbtn" style="width:44px;height:44px;' + (p === 0 ? 'opacity:.35;pointer-events:none' : '') + '" href="#/pp?p=' + (p - 1) + '" aria-label="上一页">' + ic('left', 18) + '</a>' +
    '<span class="dots-nav">' + Array.from({ length: Math.min(total, 8) }, (_, i) => '<i class="' + (i === Math.min(p, 7) ? 'on' : '') + '"></i>').join('') + '</span>' +
    '<a class="rbtn" style="width:44px;height:44px;' + (p === total - 1 ? 'opacity:.35;pointer-events:none' : '') + '" href="#/pp?p=' + (p + 1) + '" aria-label="下一页">' + ic('right', 18) + '</a></div>' +
    (p === 0 ? '<a class="btn" href="#/pp?p=1">翻开护照</a>' : '<div class="small muted" style="text-align:center">左右滑动翻页 · 一页 6 个章</div>') + '</div>' + tabbar('pp');
  $('#app').innerHTML = h; hydrate($('#app'));
  let x0 = null; const w = $('#ppw');
  w.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  w.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) < 50) return; const np = p + (dx < 0 ? 1 : -1); if (np >= 0 && np < total) location.replace('#/pp?p=' + np); });
}
ACT.ppEdit = () => {
  const pr = JSON.parse(JSON.stringify(S.set.profile));
  const draw = () => {
    const o = layer('<div class="sheet" role="dialog" aria-label="编辑护照资料"><span class="grab"></span><div class="xw" style="font-size:24px">护照资料</div>' +
      '<div class="label" style="margin:0">头像</div><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;justify-items:center">' +
      Object.keys(AVATARS).map((k) => '<button data-av="' + k + '" style="border:2px solid ' + (!pr.photo && pr.avatar === k ? 'var(--ink)' : 'transparent') + ';border-radius:12px;background:none;padding:2px" aria-label="' + AVATARS[k][0] + '">' + avatar(k, 60) + '</button>').join('') + '</div>' +
      '<button class="btn line sm" id="avPh" style="width:100%">' + ic('camera', 16) + (pr.photo ? '换自己的照片' : '用自己的照片') + '</button>' +
      '<label class="field">名字<input class="in" id="pfN" maxlength="24" value="' + esc(pr.name) + '" placeholder="你的名字"></label>' +
      '<label class="field">生日（可以不填）<input class="in" type="date" id="pfB" value="' + esc(pr.birth) + '"></label>' +
      '<label class="field">开始旅行的日子<input class="in" type="date" id="pfS" value="' + esc(pr.since) + '"></label>' +
      '<div class="small muted">这些资料只存在你的手机里。</div><button class="btn" id="pfGo">保存</button></div>');
    const keep = () => { pr.name = $('#pfN', o).value.trim(); pr.birth = $('#pfB', o).value; pr.since = $('#pfS', o).value || today(); };
    o.querySelectorAll('[data-av]').forEach((b) => b.addEventListener('click', () => { keep(); pr.avatar = b.dataset.av; pr.photo = null; draw(); }));
    $('#avPh', o).addEventListener('click', () => { keep(); pickPhoto((id) => { pr.photo = id; draw(); }); });
    $('#pfGo', o).addEventListener('click', async () => { keep(); S.set.profile = pr; await saveSet(); await cleanPhotos(true); closeLayer(); toast('存好了'); render(); });
  };
  draw();
};
route(/^#\/pp$/, vPassport);

/* ---------- 美食 ---------- */
async function vFood() {
  const items = [];
  S.trips.forEach((t) => Object.entries(t.days || {}).forEach(([d, day]) => (day.food || []).forEach((f) => {
    const k = (day.cities || [])[0] || t.places.find((x) => !x.startsWith('cc:')) || t.places[0];
    items.push({ f, place: k ? placeInfo(k).zh : '', cc: k ? ccOf(k) : '', d, t: t.id, plan: t.status !== 'visited' });
  })));
  items.sort((a, b) => b.d.localeCompare(a.d));
  const byC = {}; items.filter((x) => !x.plan).forEach((x) => (byC[x.cc] = byC[x.cc] || []).push(x));
  let h = '<div class="page"><div class="head"><span class="t">护照</span><span class="sp"></span><span class="small muted">美食 ' + items.filter((x) => !x.plan).length + ' 样</span></div>' +
    '<div class="seg"><a href="#/pp" style="display:flex;align-items:center;justify-content:center;gap:4px;font-size:14px">' + ic('stamp', 16) + '印章</a><button class="on" aria-current="page">' + ic('bowl', 16) + '美食</button></div>' +
    '<div class="small muted">在每日行程里写的美食，会自动排到这里。以后会加美食照片。</div>';
  const ccs = Object.keys(byC);
  if (!ccs.length) h += '<div class="card pad row">' + guigui('front', 90) + '<div style="flex:1;line-height:1.7">还没有美食。写每日行程时，在「美食」加一样吧。</div></div>';
  ccs.forEach((cc) => {
    h += '<section><div class="sec-t"><span>' + esc(cName(cc)) + '</span><span class="small muted">' + byC[cc].length + ' 样</span></div><div class="grid2">' +
      byC[cc].map((x) => '<a class="card pad col" style="gap:4px" href="#/trip/' + x.t + '"><span class="row" style="gap:6px;color:#B5562A">' + ic('bowl', 18) + '<b style="color:var(--ink)">' + esc(x.f) + '</b></span><span class="small muted">' + esc(x.place) + ' · ' + md(x.d) + '</span></a>').join('') + '</div></section>';
  });
  h += '</div>' + tabbar('pp');
  $('#app').innerHTML = h;
}
route(/^#\/food$/, vFood);

/* ---------- 分享图 ---------- */
const SH = { map: 'asia', size: 'v', stats: true, gg: true, wish: false, up: true };
let SHARE_BLOB = null, SHARE_URL = '';
function cssv(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
function svgImg(svg) { return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); }); }
function drawDots(ctx, x0, y0, w, h, opt) {
  const col = (v) => cssv(v.slice(4, -1));
  if (opt.map === 'asia' || opt.map === 'world') {
    const v = S.world.views[opt.map]; const k = Math.min(w / v.cols, h / v.rows);
    const ox = x0 + (w - v.cols * k) / 2, oy = y0 + (h - v.rows * k) / 2, r = k * 0.33;
    for (const iso in v.dots) {
      ctx.fillStyle = col(countryColor(iso, { noWish: !opt.wish, noUp: !opt.up }));
      const re = /M(\d+) (\d+)h0/g; let m;
      while ((m = re.exec(v.dots[iso]))) { ctx.beginPath(); ctx.arc(ox + (+m[1] + 0.5) * k, oy + (+m[2] + 0.5) * k, r, 0, 6.2832); ctx.fill(); }
    }
    for (const iso in v.markers) { const c = countryColor(iso, { noWish: !opt.wish, noUp: !opt.up }); if (c === 'var(--land)') continue; const [x, y] = v.markers[iso]; ctx.strokeStyle = col(c); ctx.lineWidth = k * 0.3; ctx.beginPath(); ctx.arc(ox + (x + 0.5) * k, oy + (y + 0.5) * k, k * 0.75, 0, 6.2832); ctx.stroke(); }
    return;
  }
  const p = S.packs[opt.map]; if (!p) return;
  const k = Math.min(w / p.cols, h / p.rows), ox = x0 + (w - p.cols * k) / 2, oy = y0 + (h - p.rows * k) / 2;
  ctx.fillStyle = cssv('--land'); const re = /M(\d+) (\d+)h0/g; let m;
  while ((m = re.exec(p.dots))) { ctx.beginPath(); ctx.arc(ox + (+m[1] + 0.5) * k, oy + (+m[2] + 0.5) * k, k * 0.31, 0, 6.2832); ctx.fill(); }
  ctx.font = '600 ' + Math.round(Math.max(22, k * 1.6)) + 'px -apple-system, "PingFang SC", sans-serif';
  p.cities.forEach((c) => {
    const e = D.place[c[0]]; if (!e || (e.status === 'wish' && !opt.wish) || (e.status === 'upcoming' && !opt.up)) return;
    const x = ox + (c[4] + 0.5) * k, y = oy + (c[5] + 0.5) * k;
    ctx.fillStyle = col(colorOf(e.status)); ctx.beginPath(); ctx.arc(x, y, k * 0.75, 0, 6.2832); ctx.fill();
    ctx.fillStyle = cssv('--ink'); ctx.fillText(c[1], x + k * 1.1, y + k * 0.5);
  });
}
async function drawShare() {
  if (!/^(asia|world)$/.test(SH.map)) { try { await loadPack(SH.map); } catch (e) { SH.map = 'asia'; } }
  try { await document.fonts.load('100px "ZCOOL XiaoWei"', '我的足迹国家城市趟旅行有途0123456789'); } catch (e) {}
  const W = 1080, H = SH.size === 'v' ? 1920 : 1080;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const XW = '"ZCOOL XiaoWei", serif', SANS = '-apple-system, "PingFang SC", sans-serif';
  const st = D.stats, gold = '#D6AE55';
  const title = SH.map === 'asia' || SH.map === 'world' ? '我的足迹' : '我的' + cName(SH.map);
  const ggi = SH.gg ? await svgImg(guigui(SH.size === 'v' ? 'visited' : 'head', 300)) : null;
  if (SH.size === 'v') {
    x.fillStyle = cssv('--paper'); x.fillRect(0, 0, W, H);
    x.fillStyle = cssv('--ink'); x.font = '120px ' + XW; x.fillText(title, 80, 250);
    x.fillStyle = cssv('--muted'); x.font = '34px ' + SANS; x.fillText('MY FOOTPRINTS · ' + new Date().getFullYear(), 84, 320);
    if (ggi) x.drawImage(ggi, W - 360, 90, 300, 300);
    x.fillStyle = cssv('--card'); x.fillRect(0, 420, W, 900);
    drawDots(x, 30, 440, W - 60, 860, SH);
    if (SH.stats) {
      [[st.countries, '国家'], [st.cities, '城市'], [st.trips, '趟旅行']].forEach((s, i) => {
        const cx = 180 + i * 360; x.textAlign = 'center';
        x.fillStyle = i < 2 ? cssv('--v') : cssv('--ink'); x.font = '150px ' + XW; x.fillText(String(s[0]), cx, 1530);
        x.fillStyle = cssv('--muted'); x.font = '38px ' + SANS; x.fillText(s[1], cx, 1595);
      });
      x.textAlign = 'left';
    }
    const lg = [['去过', '--v'], SH.up ? ['即将启程', '--u'] : null, SH.wish ? ['想去', '--w'] : null, ['家', '--home']].filter(Boolean);
    let lx = (W - lg.length * 210) / 2 + 20; x.font = '34px ' + SANS;
    lg.forEach((l) => { x.fillStyle = cssv(l[1]); x.beginPath(); x.arc(lx, 1700, 14, 0, 6.2832); x.fill(); x.fillStyle = cssv('--muted'); x.fillText(l[0], lx + 28, 1712); lx += 210; });
    x.fillStyle = cssv('--muted'); x.font = '36px ' + SANS; x.textAlign = 'center'; x.fillText('有途 · 旅行足迹', W / 2, 1850); x.textAlign = 'left';
  } else {
    x.fillStyle = cssv('--ink'); x.fillRect(0, 0, W, H);
    x.fillStyle = gold; x.font = '100px ' + XW; x.fillText(title, 70, 170);
    if (SH.stats) { x.fillStyle = cssv('--paper'); x.font = '38px ' + SANS; x.fillText(st.countries + ' 个国家 · ' + st.cities + ' 座城市 · ' + st.trips + ' 趟旅行', 74, 240); }
    if (ggi) { x.fillStyle = cssv('--paper'); x.beginPath(); x.arc(W - 160, 150, 100, 0, 6.2832); x.fill(); x.drawImage(ggi, W - 245, 65, 170, 170); }
    x.fillStyle = cssv('--paper'); x.beginPath(); if (x.roundRect) x.roundRect(60, 300, W - 120, 640, 36); else x.rect(60, 300, W - 120, 640); x.fill();
    drawDots(x, 90, 320, W - 180, 600, SH);
    x.fillStyle = gold; x.font = '40px ' + XW; x.textAlign = 'right'; x.fillText('有途', W - 70, 1020); x.textAlign = 'left';
    x.fillStyle = cssv('--paper'); x.font = '30px ' + SANS; x.fillText('旅行足迹', 70, 1020);
  }
  SHARE_BLOB = await new Promise((r) => c.toBlob(r, 'image/png'));
  c.width = c.height = 0;
  if (SHARE_URL) URL.revokeObjectURL(SHARE_URL);
  SHARE_URL = URL.createObjectURL(SHARE_BLOB);
  const im = $('#shImg'); if (im) im.src = SHARE_URL;
}
async function vShare() {
  const visitedPacks = PACKS.filter((c) => D.country[c] && c !== 'SGP');
  const maps = [['asia', '亚洲'], ['world', '世界']].concat(visitedPacks.map((c) => [c, cName(c)]));
  const tog = (k, l) => '<label class="li"><span class="grow">' + l + '</span><input type="checkbox" data-sh="' + k + '"' + (SH[k] ? ' checked' : '') + ' style="width:22px;height:22px;accent-color:var(--ink)"></label>';
  $('#app').innerHTML = '<div class="bar"><button class="linkbtn" data-a="back">关闭</button><span class="t">分享我的地图</span><span style="width:40px"></span></div>' +
    '<div class="page notab" style="padding-top:14px">' +
    '<div><div class="label">用哪张地图</div><div class="chips">' + maps.map((m) => '<button class="chip ' + (SH.map === m[0] ? 'on' : '') + '" data-shmap="' + m[0] + '">' + esc(m[1]) + '</button>').join('') + '</div></div>' +
    '<div><div class="label">尺寸</div><div class="seg"><button data-shsize="v" class="' + (SH.size === 'v' ? 'on' : '') + '">竖长 9:16</button><button data-shsize="s" class="' + (SH.size === 's' ? 'on' : '') + '">正方形 1:1</button></div></div>' +
    '<div class="card list">' + tog('stats', '显示统计数字') + tog('gg', '显示归归') + tog('up', '显示「即将启程」') + tog('wish', '显示「想去」') + '</div>' +
    '<img id="shImg" class="share-prev" alt="分享图预览" style="' + (SH.size === 'v' ? 'max-width:260px;margin:0 auto' : 'max-width:320px;margin:0 auto') + '">' +
    '<div class="grid2"><button class="btn line" data-a="shSave">' + ic('download', 18) + '存到相册</button><button class="btn" data-a="shShare">' + ic('share', 18) + '分享</button></div>' +
    '<div class="small muted" style="text-align:center">只在改选项和按按钮时画一次，不会一直耗电。</div></div>';
  drawShare();
}
document.addEventListener('click', (e) => shareClick(e));
function shareClick(e) {
  if (!location.hash.startsWith('#/share')) return;
  const m = e.target.closest('[data-shmap]'), s = e.target.closest('[data-shsize]');
  if (m) { SH.map = m.dataset.shmap; vShare(); } else if (s) { SH.size = s.dataset.shsize; vShare(); }
}
document.addEventListener('change', (e) => { const k = e.target.dataset && e.target.dataset.sh; if (k) { SH[k] = e.target.checked; drawShare(); } });
async function shareOut(save) {
  if (!SHARE_BLOB) return;
  const f = new File([SHARE_BLOB], 'youtu-' + today() + '.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: '我的足迹' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = SHARE_URL; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  if (save) toast('如果没有自动存，长按预览图选「存储图像」');
}
ACT.shSave = () => shareOut(true);
ACT.shShare = () => shareOut(false);
route(/^#\/share$/, vShare);

/* ---------- 我的（设置） ---------- */
function stateOptions(cc, sel) {
  const s = []; Object.keys(S.idx).forEach((k) => { if (k.startsWith(cc + '-')) { const p = S.idx[k][3]; if (p && !s.includes(p)) s.push(p); } });
  return '<option value="">不选</option>' + s.map((p) => '<option' + (p === sel ? ' selected' : '') + '>' + esc(p) + '</option>').join('');
}
function countryOptions(sel) {
  const rest = Object.entries(S.world.countries).filter(([c]) => !PACKS.includes(c)).sort((a, b) => a[1][1].localeCompare(b[1][1]));
  return '<optgroup label="常用">' + PACKS.map((c) => '<option value="' + c + '"' + (c === sel ? ' selected' : '') + '>' + esc(cName(c)) + '</option>').join('') + '</optgroup><optgroup label="其他国家">' +
    rest.map(([c, n]) => '<option value="' + c + '"' + (c === sel ? ' selected' : '') + '>' + esc(n[0]) + '</option>').join('') + '</optgroup>';
}
async function vMe() {
  const pr = S.set.profile, h0 = S.set.home;
  let h = '<div class="page"><a class="row" href="#/pp?p=1" style="gap:12px">' + avatarHtml(44) + '<div style="flex:1"><div class="xw" style="font-size:28px;line-height:1.1">' + esc(pr.name || '我的') + '</div><div class="small muted">有途 · 资料只存在这台手机里</div></div>' + ic('right', 18) + '</a>' +
    '<section><div class="label">主题色</div><div class="card pad grid3" style="grid-template-columns:repeat(5,minmax(0,1fr));justify-items:center">' +
    THEMES.map((t) => '<button data-a="setTheme" data-v="' + t[0] + '" aria-pressed="' + (S.set.theme === t[0]) + '" style="border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;padding:0"><span class="swatch ' + (S.set.theme === t[0] ? 'on' : '') + '"><span style="background:' + t[2] + ';border:6px solid ' + t[3] + '"></span></span>' + t[1] + '</button>').join('') + '</div></section>' +
    '<section><div class="label">家</div><div class="card list">' +
    '<label class="li">' + ic('house', 20) + '<span class="grow">国家<br><span class="small muted">统计时另外算</span></span><select data-home="cc" style="border:0;background:none;font-size:15px;max-width:150px">' + countryOptions(h0.cc) + '</select></label>' +
    '<label class="li"><span style="width:20px"></span><span class="grow">州 / 省<br><span class="small muted">可选；只有这里画小房子，其他地方算国内旅行</span></span><select data-home="st" style="border:0;background:none;font-size:15px;max-width:120px">' + stateOptions(h0.cc, h0.st) + '</select></label></div></section>' +
    '<section><div class="label">记账</div><div class="card list"><label class="li">' + ic('wallet', 20) + '<span class="grow">主要货币<br><span class="small muted">所有总数都用它显示；每趟旅行可另开外币</span></span><select data-cur="1" style="border:0;background:none;font-size:15px">' +
    Object.keys(CUR).map((c) => '<option value="' + c + '"' + (c === S.set.cur ? ' selected' : '') + '>' + CUR[c][0] + ' ' + CUR[c][1] + '</option>').join('') + '</select></label></div></section>' +
    '<section><div class="label">地图包 <span class="small">（打开国家页才下载，不用可以删）</span></div><div class="card list" id="packList"><div class="li small muted">检查中…</div></div></section>' +
    '<section><div class="label">空间</div><div class="card pad col" id="space"><span class="small muted">计算中…</span></div></section>' +
    '<section><div class="label">备份 <span class="small">（换手机或清理前，先导出备份）</span></div><div class="grid2"><button class="btn sm" style="width:100%" data-a="exportBk">' + ic('archive', 16) + '导出备份文件</button><button class="btn line sm" style="width:100%" data-a="importBk">' + ic('download', 16) + '从备份恢复</button></div></section>' +
    '<section class="small muted" style="line-height:1.8;text-align:center">有途 v' + VERSION + '<br>地图资料：Natural Earth（公共领域）<br>一直从主屏幕图标打开；不要清除网站数据。</section></div>' + tabbar('me');
  $('#app').innerHTML = h; hydrate($('#app'));
  // 地图包
  let cached = [];
  try { if (window.caches) { const ch = await caches.open('youtu-packs'); cached = (await ch.keys()).map((r) => r.url.split('/').pop()); } } catch (e) {}
  const pl = $('#packList'); if (!pl) return;
  pl.innerHTML = '<div class="li">' + ic('globe', 20) + '<span class="grow">世界 <span class="small muted">内置</span></span></div>' + PACKS.map((c) => {
    const has = cached.includes('map-' + c + '.json') || !!S.packs[c];
    return '<div class="li">' + ic(iconFor('cc:' + c), 20) + '<span class="grow">' + esc(cName(c)) + ' <span class="small muted">' + (has ? '已下载' : '还没下载') + '</span></span>' +
      (has ? '<button class="x" data-a="packDel" data-cc="' + c + '" aria-label="删除' + esc(cName(c)) + '地图包" style="width:40px;height:40px;border:0;background:none;color:var(--muted)">' + ic('trash', 18) + '</button>' : '<a class="chip" href="#/c/' + c + '" style="height:32px">' + ic('download', 14) + '下载</a>') + '</div>';
  }).join('');
  // 空间
  let used = '';
  try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); used = (e.usage / 1048576).toFixed(1) + ' MB'; } } catch (e) {}
  const nPhotos = (await Store.keys('photos')).length;
  const sp = $('#space'); if (!sp) return;
  sp.innerHTML = '<div class="row" style="justify-content:space-between"><span>照片</span><span class="xw" style="font-size:17px">' + nPhotos + ' 张</span></div>' +
    '<div class="row" style="justify-content:space-between"><span>旅行记录</span><span class="xw" style="font-size:17px">' + S.trips.length + ' 条</span></div>' +
    (used ? '<div class="row" style="justify-content:space-between"><span>这个 App 一共用了约</span><span class="xw" style="font-size:17px">' + used + '</span></div>' : '') +
    '<button class="btn line sm" style="width:100%" data-a="clearCache">' + ic('storage', 16) + '清除缓存</button><span class="small muted">清掉没用到的照片，以及 App 文件和字体的缓存（下次联网会重新下载）。你的记录不会删。</span>';
}
document.addEventListener('change', async (e) => {
  const el = e.target; if (!el.dataset) return;
  if (el.dataset.home) { if (el.dataset.home === 'cc') { S.set.home = { cc: el.value, st: '' }; } else S.set.home.st = el.value; await saveSet(); derive(); render(); }
  if (el.dataset.cur) { S.set.cur = el.value; await saveSet(); render(); }
});
Object.assign(ACT, {
  setTheme: async (el) => { S.set.theme = el.dataset.v; document.documentElement.dataset.theme = S.set.theme; await saveSet(); render(); },
  packDel: async (el) => {
    const cc = el.dataset.cc; if (!(await confirmBox('删除' + esc(cName(cc)) + '的地图包？你的记录不会删，下次打开国家页会重新下载。', '删除', true))) return;
    try { const ch = await caches.open('youtu-packs'); const ks = await ch.keys(); for (const r of ks) if (r.url.endsWith('map-' + cc + '.json')) await ch.delete(r); } catch (e) {}
    delete S.packs[cc]; toast('删除了'); render();
  },
  clearCache: async () => {
    if (!(await confirmBox('清除缓存？会清掉没用到的照片和 App 文件缓存，你的旅行记录不会删。', '清除'))) return;
    const n = await cleanPhotos(true);
    try { for (const k of await caches.keys()) if (k !== 'youtu-packs') await caches.delete(k); } catch (e) {}
    toast('清好了' + (n ? '，删了 ' + n + ' 张没用到的照片' : '')); render();
  },
  exportBk: async () => {
    toast('正在准备备份…');
    const photos = {};
    for (const k of await Store.keys('photos')) {
      const v = await Store.get('photos', k);
      photos[k] = typeof v === 'string' ? v : await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(v); });
    }
    const data = JSON.stringify({ app: 'youtu', v: 1, at: new Date().toISOString(), set: S.set, trips: S.trips, photos });
    const f = new File([data], 'youtu-backup-' + today().replace(/-/g, '') + '.json', { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: '有途备份' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const u = URL.createObjectURL(f); const a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3000);
  },
  importBk: () => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      let d; try { d = JSON.parse(await f.text()); } catch (e) { toast('这不是有途的备份文件'); return; }
      if (!d || d.app !== 'youtu' || !Array.isArray(d.trips)) { toast('这不是有途的备份文件'); return; }
      if (!(await confirmBox('用这个备份恢复？手机上现在的记录会被备份里的内容取代。（备份里有 ' + d.trips.length + ' 条记录）', '恢复', true))) return;
      if (!(await confirmBox('确定吗？现在的记录会被取代。', '确定恢复', true))) return;
      await Store.clear('trips'); await Store.clear('photos');
      for (const t of d.trips) await Store.put('trips', t.id, t);
      for (const k in d.photos || {}) { const v = d.photos[k]; await Store.put('photos', k, Store.idb ? await (await fetch(v)).blob() : v); }
      const set = Object.assign(DEF(), d.set || {}, { onboarded: true }); await Store.put('kv', 'set', set);
      toast('恢复好了'); setTimeout(() => location.replace(location.pathname + '#/'), 600); setTimeout(() => location.reload(), 700);
    };
    inp.click();
  }
});
route(/^#\/me$/, vMe);

/* ---------- 第一次打开 ---------- */
async function vWelcome() {
  const step = +qs().step || 0;
  let h;
  if (step === 0) {
    h = '<div class="page notab" style="min-height:100vh;justify-content:space-between;align-items:center;padding-top:calc(env(safe-area-inset-top) + 60px)">' +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:10px">' + guigui('front', 220) + '<div class="xw" style="font-size:60px;line-height:1">有途</div><div class="muted" style="font-size:16px">把去过的地方，一个个盖上章。</div></div>' +
      '<div class="col" style="align-self:stretch;gap:10px">' + [['map', '地图装在手机里，没网也能用'], ['heart', '资料只存在你的手机，不上传'], ['stamp', '免费，不用订阅']].map((x) => '<div class="row" style="color:var(--v)">' + ic(x[0], 20) + '<span style="color:var(--ink)">' + x[1] + '</span></div>').join('') + '</div>' +
      '<div class="col" style="align-self:stretch;align-items:center"><a class="btn" href="#/welcome?step=1">开始</a><button class="linkbtn" data-a="importBk" style="font-size:14px">我有备份文件，要恢复</button></div></div>';
  } else if (step === 1) {
    const hm = S.set.home;
    h = '<div class="page notab" style="padding-top:calc(env(safe-area-inset-top) + 30px);gap:16px"><div class="row small muted" style="justify-content:space-between"><span>第 1 步 / 共 2 步</span></div>' +
      '<div><div class="xw" style="font-size:32px;line-height:1.2">你的家在哪里？</div><div class="muted" style="line-height:1.6;margin-top:6px">家会用小房子标出来，统计时另外算。国家必填，州可以不选。</div></div>' +
      '<div class="card list" role="radiogroup" aria-label="选择家">' + PACKS.map((c) => '<button class="li" role="radio" aria-checked="' + (hm.cc === c) + '" data-a="wHome" data-cc="' + c + '"><span class="grow" style="font-weight:' + (hm.cc === c ? 600 : 400) + '">' + esc(cName(c)) + ' <span class="small muted">' + esc(cEn(c)) + '</span></span>' + (hm.cc === c ? '<span class="row" style="gap:4px;color:var(--homeT)">' + ic('house', 18) + '我的家</span>' : '') + '</button>').join('') +
      '<label class="li"><span class="grow">其他国家</span><select data-home="cc" style="border:0;background:none;font-size:15px;max-width:160px">' + countryOptions(PACKS.includes(hm.cc) ? '' : hm.cc).replace('<optgroup label="常用">', '<option value="">选一个</option><optgroup label="常用">') + '</select></label></div>' +
      '<label class="li card" style="border-radius:14px"><span class="grow">州 / 省 <span class="small muted">（可选）</span></span><select data-home="st" style="border:0;background:none;font-size:15px">' + stateOptions(hm.cc, hm.st) + '</select></label>' +
      '<div class="small muted" style="line-height:1.6">选了州，只有那个州画小房子，其他地方就算国内旅行。</div>' +
      '<a class="btn" href="#/welcome?step=2" style="margin-top:auto">下一步</a></div>';
  } else {
    h = '<div class="page notab" style="padding-top:calc(env(safe-area-inset-top) + 30px);gap:16px"><div class="small muted">第 2 步 / 共 2 步</div><div class="xw" style="font-size:32px;line-height:1.2">选一个配色</div><div class="muted">以后在「我的」里随时可以换。</div>' +
      '<div class="col">' + THEMES.map((t) => '<button class="card pad row" data-a="setTheme" data-v="' + t[0] + '" style="' + (S.set.theme === t[0] ? 'border:2px solid var(--ink)' : '') + ';text-align:left"><span style="width:44px;height:44px;border-radius:50%;background:' + t[2] + ';border:7px solid ' + t[3] + ';box-shadow:0 0 0 1px var(--line)"></span><span style="flex:1;font-size:17px">' + t[1] + '</span>' + (S.set.theme === t[0] ? ic('check', 20, 2.4) : '') + '</button>').join('') + '</div>' +
      '<button class="btn" data-a="wDone">开始用有途</button></div>';
  }
  $('#app').innerHTML = h;
}
Object.assign(ACT, {
  wHome: async (el) => { S.set.home = { cc: el.dataset.cc, st: '' }; await saveSet(); render(); },
  wDone: async () => { S.set.onboarded = true; if (!S.set.profile.since) S.set.profile.since = today(); await saveSet(); derive(); location.replace('#/'); }
});
route(/^#\/welcome$/, vWelcome);

boot();
