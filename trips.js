/* 有途 · 旅行：选城市、记一趟旅行、每日行程、旅行详情、时间线、出发清单 */
'use strict';

/* ---------- 选城市（全屏） ---------- */
function picker(initial, onDone, opt) {
  opt = opt || {};
  const sel = (initial || []).slice();
  let q = '', tab = opt.cc && PACKS.includes(opt.cc) ? opt.cc : PACKS[0];
  const l = $('#layer');
  l.innerHTML = '<div class="full" role="dialog" aria-label="选城市"><div><div class="bar"><button class="linkbtn" id="pkX">取消</button><span class="t">选城市</span><button class="btn sm" id="pkOk" style="height:36px">完成</button></div>' +
    '<div class="page notab" style="padding-top:12px;padding-bottom:110px">' +
    '<label class="row card" style="padding:0 12px;height:46px;border:1.5px solid var(--ink)">' + ic('search', 18) + '<span class="sr">搜索</span><input id="pkQ" type="search" placeholder="城市或国家（中文或英文都可以）" style="flex:1;border:0;background:none;font-size:16px;outline:none"></label>' +
    '<div class="chips" id="pkTabs"></div><div id="pkList"></div></div>' +
    '<div style="position:fixed;left:50%;transform:translateX(-50%);bottom:0;width:100%;max-width:480px;background:var(--card);border-top:1px solid var(--line);padding:10px 16px calc(env(safe-area-inset-bottom) + 10px);z-index:21"><div class="small muted">已选 <span id="pkN"></span></div><div class="tags" id="pkSel" style="margin-top:6px"></div></div></div></div>';
  const row = (key, zh, sub) => '<button class="li" data-k="' + esc(key) + '"><span class="grow"><span>' + esc(zh) + '</span><br><span class="small muted">' + esc(sub) + '</span></span>' +
    (sel.includes(key) ? '<span style="width:26px;height:26px;border-radius:50%;background:var(--v);color:#fff;display:flex;align-items:center;justify-content:center">' + ic('check', 16, 2.4) + '</span>' : '<span style="width:26px;height:26px;border-radius:50%;border:1.5px solid var(--dash)"></span>') + '</button>';
  const draw = () => {
    $('#pkTabs').innerHTML = PACKS.concat(['OTHER']).map((c) => '<button class="chip ' + (c === tab && !q ? 'on' : '') + '" data-tab="' + c + '">' + (c === 'OTHER' ? '其他国家' : esc(cName(c))) + '</button>').join('');
    let h = '';
    if (q) {
      const ql = q.toLowerCase(); const res = [];
      for (const k in S.idx) { const r = S.idx[k]; if (r[1].includes(q) || r[2].toLowerCase().includes(ql)) res.push(row(k, r[1], [r[2], r[3], cName(k.slice(0, 3))].filter(Boolean).join(' · '))); if (res.length > 60) break; }
      Object.entries(S.set.customs).forEach(([k, c]) => { if (c.zh.includes(q)) res.push(row(k, c.zh, '自己加的 · ' + cName(c.cc))); });
      Object.entries(S.world.countries).forEach(([cc, n]) => { if (n[0].includes(q) || n[1].toLowerCase().includes(ql)) res.push(row('cc:' + cc, n[0] + '（整个国家）', n[1])); });
      h = '<div class="card list">' + (res.join('') || '<div class="empty">找不到「' + esc(q) + '」</div>') + '</div>' +
        '<button class="dashbtn" id="pkAdd" style="margin-top:10px">' + ic('plus', 16) + '<span style="flex:1">找不到？自己加「' + esc(q) + '」</span></button>';
    } else if (tab === 'OTHER') {
      h = '<div class="card list">' + Object.entries(S.world.countries).filter(([cc]) => !PACKS.includes(cc)).sort((a, b) => a[1][1].localeCompare(b[1][1])).map(([cc, n]) => row('cc:' + cc, n[0], n[1])).join('') + '</div>';
    } else {
      const list = Object.keys(S.idx).filter((k) => k.startsWith(tab + '-'));
      const cust = Object.entries(S.set.customs).filter(([, c]) => c.cc === tab);
      h = '<div class="card list">' + row('cc:' + tab, cName(tab) + '（只记国家）', cEn(tab)) + list.map((k) => { const r = S.idx[k]; return row(k, r[1], [r[2], r[3]].filter(Boolean).join(' · ')); }).join('') +
        cust.map(([k, c]) => row(k, c.zh, '自己加的')).join('') + '</div>';
    }
    $('#pkList').innerHTML = h;
    $('#pkN').textContent = sel.length + ' 个';
    $('#pkSel').innerHTML = sel.map((k) => '<span class="tag">' + esc(placeInfo(k).zh) + '<button class="x" data-rm="' + esc(k) + '" aria-label="移除">' + ic('x', 13) + '</button></span>').join('');
    const add = $('#pkAdd');
    if (add) add.addEventListener('click', () => {
      const ccs = PACKS.concat(Object.keys(S.world.countries).filter((c) => !PACKS.includes(c)));
      const o = document.createElement('div'); o.className = 'overlay'; o.style.zIndex = 25;
      o.innerHTML = '<div class="sheet"><span class="grab"></span><div class="xw" style="font-size:22px">自己加「' + esc(q) + '」</div><label class="field">在哪个国家<select class="in" id="pkC">' + ccs.map((c) => '<option value="' + c + '"' + (c === tab ? ' selected' : '') + '>' + esc(cName(c)) + '</option>').join('') + '</select></label><button class="btn" id="pkCg">加进去</button></div>';
      document.body.appendChild(o);
      o.addEventListener('click', (e) => { if (e.target === o) o.remove(); });
      $('#pkCg', o).addEventListener('click', async () => { const key = 'x-' + uid(); S.set.customs[key] = { cc: $('#pkC', o).value, zh: q }; await saveSet(); sel.push(key); o.remove(); q = ''; $('#pkQ').value = ''; draw(); });
    });
  };
  draw();
  $('#pkQ').addEventListener('input', (e) => { q = e.target.value.trim(); draw(); });
  $('#pkTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; tab = b.dataset.tab; q = ''; $('#pkQ').value = ''; draw(); });
  $('#pkList').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; const i = sel.indexOf(k); if (i < 0) sel.push(k); else sel.splice(i, 1); draw(); });
  $('#pkSel').addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (!b) return; sel.splice(sel.indexOf(b.dataset.rm), 1); draw(); });
  $('#pkX').addEventListener('click', () => { l.innerHTML = ''; });
  $('#pkOk').addEventListener('click', () => { l.innerHTML = ''; onDone(sel); });
}

/* ---------- 记一趟旅行 / 编辑 ---------- */
let DRAFT = null;
function curOptions(sel) { return Object.keys(CUR).filter((c) => c !== S.set.cur).map((c) => '<option value="' + c + '"' + (c === sel ? ' selected' : '') + '>' + CUR[c][1] + ' ' + c + '</option>').join(''); }
function amtRow(label, icon, field, t) {
  const e = t[field];
  return '<label class="li" style="padding:8px 14px">' + ic(icon, 18) + '<span class="grow">' + label + '</span>' +
    (t.fx.on ? '<select data-f="' + field + '.fx" aria-label="' + label + '的货币" style="border:0;background:none;color:var(--muted);font-size:14px"><option value="0"' + (!e.fx ? ' selected' : '') + '>' + homeSym() + '</option><option value="1"' + (e.fx ? ' selected' : '') + '>' + sym(t.fx.code) + '</option></select>' : '<span class="small muted">' + homeSym() + '</span>') +
    '<input class="sm-in" data-f="' + field + '.amt" inputmode="decimal" placeholder="0.00" value="' + esc(e.amt) + '"></label>';
}
async function vEdit(id) {
  const q = qs();
  if (!DRAFT || DRAFT._for !== location.hash.split('?')[0] + (q.p || '')) {
    const t = id === 'new' ? newTrip({ status: q.s || 'visited', dateMode: 'exact', start: '', end: '' }) : JSON.parse(JSON.stringify(S.trips.find((x) => x.id === id) || null));
    if (!t) { location.replace('#/tl'); return; }
    if (id === 'new' && q.p) t.places = [q.p];
    if (q.s) t.status = q.s;
    if (t.quick) t.quick = false;
    DRAFT = t; DRAFT._for = location.hash.split('?')[0] + (q.p || ''); DRAFT._new = id === 'new';
  }
  const t = DRAFT;
  const n = tripDays(t);
  let h = '<div class="bar"><button class="linkbtn" data-a="editCancel">取消</button><span class="t">' + (t._new ? '记一趟旅行' : '编辑旅行') + '</span><button class="btn sm" data-a="editSave" style="height:36px">保存</button></div>' +
    '<div class="page notab" style="padding-top:14px;gap:18px">' +
    '<div><div class="label">状态</div><div class="seg">' + ['visited', 'upcoming', 'wish'].map((s) => '<button type="button" data-a="eSet" data-k="status" data-v="' + s + '" class="' + (t.status === s ? 'on' : '') + '" aria-pressed="' + (t.status === s) + '">' + ic(s === 'visited' ? 'stamp' : s === 'upcoming' ? 'suitcase' : 'heart', 16) + STATUS[s][0] + '</button>').join('') + '</div></div>' +
    '<div><div class="label">日期 <span class="small">（可不填）</span></div><div class="seg">' + [['exact', '确切日期'], ['month', '年月'], ['year', '年份'], ['none', '不记得']].map(([m, l]) => '<button type="button" data-a="eSet" data-k="dateMode" data-v="' + m + '" class="' + (t.dateMode === m ? 'on' : '') + '">' + l + '</button>').join('') + '</div>';
  if (t.dateMode === 'exact') h += '<div class="grid2" style="margin-top:10px"><label class="field">出发<input class="in" type="date" data-f="start" value="' + esc(t.start) + '"></label><label class="field">回来<input class="in" type="date" data-f="end" value="' + esc(t.end) + '"></label></div>' + (n ? '<div class="small muted" style="margin-top:6px">共 ' + n + ' 天</div>' : '');
  if (t.dateMode === 'month') h += '<label class="field" style="margin-top:10px">年月<input class="in" type="month" data-f="ym" value="' + esc(t.ym) + '"></label>';
  if (t.dateMode === 'year') h += '<label class="field" style="margin-top:10px">年份<select class="in" data-f="year">' + yearOptions(t.year) + '</select></label>';
  h += '</div>' +
    '<div><div class="label">去了哪些城市 <span class="small">（至少一个）</span></div><div class="tags">' +
    t.places.map((k) => '<span class="tag ' + (k.startsWith('cc:') ? '' : 'v') + '">' + esc(placeInfo(k).zh) + '<button class="x" data-a="eRmPlace" data-k="' + esc(k) + '" aria-label="移除">' + ic('x', 13) + '</button></span>').join('') +
    '<button class="chip" data-a="ePick" style="border:1.5px dashed var(--dash)">' + ic('plus', 15) + '加城市</button></div></div>' +
    '<section aria-label="货币" class="card" style="padding:0 14px">' +
    '<div class="row" style="min-height:52px"><span style="flex:1">用外币记账 <span class="small muted">（不开就全部用 ' + homeSym() + '）</span></span><button type="button" class="switch ' + (t.fx.on ? 'on' : '') + '" role="switch" aria-checked="' + t.fx.on + '" aria-label="用外币记账" data-a="eFx"></button></div>' +
    (t.fx.on ? '<label class="row" style="min-height:50px;border-top:1px solid var(--line)"><span style="flex:1">当地货币</span><select data-f="fx.code" style="border:0;background:none;font-size:15px">' + curOptions(t.fx.code) + '</select></label>' +
      '<label class="row" style="min-height:50px;border-top:1px solid var(--line)"><span style="flex:1">汇率</span><span class="small muted">1 ' + homeSym() + ' =</span><input class="sm-in" data-f="fx.rate" inputmode="decimal" placeholder="自己填" value="' + esc(t.fx.rate) + '"><span class="small muted">' + CUR[t.fx.code][1] + '</span></label>' : '') + '</section>' +
    '<section><div class="label">交通和住宿 <span class="small">（可不填）</span></div><div class="card list">' + amtRow('交通 <span class="small muted">机票、车票</span>', 'plane', 'transport', t) + amtRow('住宿', 'bed', 'lodging', t) +
    (t.status === 'upcoming' ? amtRow('每天预算', 'wallet', 'budget', t) : '') + '</div></section>' +
    '<div><div class="label">封面照片</div><div class="row">' + (t.cover ? '<img data-photo="' + t.cover + '" style="width:110px;height:110px;object-fit:cover;border-radius:14px" alt="封面">' : '') +
    '<button class="dashbtn" data-a="eCover" style="width:110px;height:110px;flex-direction:column;justify-content:center;text-align:center">' + ic('camera', 26) + (t.cover ? '换一张' : '加照片') + '</button>' +
    (t.cover ? '<button class="linkbtn" data-a="eCoverRm" style="font-size:14px">拿掉</button>' : '<span class="small muted" style="line-height:1.6">每天还可以各放 1 张。<br>自动压缩到约 100KB。</span>') + '</div></div>' +
    '<label class="field">回忆<textarea class="in" data-f="memo" rows="4" placeholder="吃了什么、看到什么、想记住的瞬间">' + esc(t.memo) + '</textarea></label>' +
    (t.dateMode === 'exact' && t.start ? '<div class="small muted" style="line-height:1.6">' + ic('calendar', 16) + ' 保存后，在旅行页可以写每日行程（地方、城市、美食、花费、照片）。</div>' : '<div class="small muted">填了确切日期，就能写每日行程。</div>') +
    (!t._new ? '<button class="btn danger" data-a="eDel">' + ic('trash', 18) + '删除这趟旅行</button>' : '') + '</div>';
  $('#app').innerHTML = h; hydrate($('#app'));
}
function editInput(e) {
  const f = e.target.dataset && e.target.dataset.f; if (!f || !DRAFT) return;
  const v = e.target.value; const [a, b] = f.split('.');
  if (b) DRAFT[a][b] = b === 'fx' ? v === '1' : v; else DRAFT[a] = v;
  if ((f === 'start' || f === 'end' || f === 'fx.code' || f === 'fx.fx') && e.type === 'change') { if (f === 'start' && (!DRAFT.end || DRAFT.end < DRAFT.start)) DRAFT.end = DRAFT.start; render(); }
}
Object.assign(ACT, {
  eSet: (el) => { DRAFT[el.dataset.k] = el.dataset.v; if (el.dataset.k === 'dateMode' && el.dataset.v === 'year' && !DRAFT.year && DRAFT.start) DRAFT.year = DRAFT.start.slice(0, 4); render(); },
  eFx: () => { DRAFT.fx.on = !DRAFT.fx.on; if (!DRAFT.fx.on) ['transport', 'lodging', 'budget'].forEach((k) => { DRAFT[k].fx = false; }); render(); },
  ePick: () => picker(DRAFT.places, (s) => { DRAFT.places = s; render(); }, { cc: DRAFT.places[0] ? ccOf(DRAFT.places[0]) : S.set.home.cc }),
  eRmPlace: (el) => { DRAFT.places = DRAFT.places.filter((k) => k !== el.dataset.k); render(); },
  eCover: () => pickPhoto(async (pid) => { if (DRAFT.cover && DRAFT._new) await Store.del('photos', DRAFT.cover); DRAFT.cover = pid; render(); }),
  eCoverRm: () => { DRAFT.cover = null; render(); },
  editCancel: () => { const t = DRAFT; DRAFT = null; location.hash = t && !t._new ? '#/trip/' + t.id : '#/'; },
  editSave: async () => {
    const t = DRAFT;
    if (!t.places.length) { toast('至少选一个城市或国家'); return; }
    if (t.dateMode === 'exact' && !t.start) { toast('填出发日期，或选「不记得」'); return; }
    if (t.dateMode === 'month' && !t.ym) { toast('填年月，或选「不记得」'); return; }
    if (t.dateMode === 'year' && !t.year) { toast('选年份，或选「不记得」'); return; }
    if (t.dateMode === 'exact' && t.end && t.end < t.start) { const x = t.start; t.start = t.end; t.end = x; }
    if (t.dateMode === 'exact' && !t.end) t.end = t.start;
    if (t.dateMode === 'exact' && dayDiff(t.start, t.end) > 365) { toast('一趟旅行最多记一年'); return; }
    const old = S.trips.find((x) => x.id === t.id);
    if (old && old.cover && old.cover !== t.cover) await Store.del('photos', old.cover);
    if (t.dateMode === 'exact') Object.keys(t.days).forEach((d) => { if (d < t.start || d > t.end) delete t.days[d]; });
    const clean = JSON.parse(JSON.stringify(t)); delete clean._for; delete clean._new;
    DRAFT = null; await saveTrip(clean); toast('存好了'); location.replace('#/trip/' + clean.id);
  },
  eDel: async () => {
    if (!(await confirmBox('删除这趟旅行？里面的每日行程和照片也会一起删除。', '删除', true))) return;
    if (!(await confirmBox('真的要删除吗？删了就找不回来。', '确定删除', true))) return;
    const id = DRAFT.id; DRAFT = null; await deleteTrip(id); toast('删除了'); location.replace('#/tl');
  }
});
route(/^#\/edit\/(.+)$/, vEdit);

/* ---------- 旅行详情（去过 / 即将启程 / 想去） ---------- */
function dayCard(t, date, day, plan) {
  const n = dayDiff(t.start, date) + 1; const d = parseD(date);
  const cities = (day.cities || []).map((k) => '<span class="pill v">' + ic('stamp', 12) + esc(placeInfo(k).zh) + (plan ? ' · 回来后盖章' : '') + '</span>').join(' ');
  const spend = (day.spend || []).filter((x) => parseFloat(x.amt) > 0);
  let sTxt = '';
  if (spend.length) {
    const fxS = spend.filter((x) => x.fx).reduce((s, x) => s + parseFloat(x.amt), 0);
    const hm = spend.reduce((s, x) => { const v = toHome(x, t); return v == null ? s : s + v; }, 0);
    sTxt = (fxS ? sym(t.fx.code) + fmtN(fxS) + ' · ' : '') + money(hm);
  }
  return '<a class="card day" href="#/day/' + t.id + '/' + date + '"><span class="stub"><span>DAY</span><b>' + n + '</b><span>' + md(date) + '</span><span>周' + WD[d.getDay()] + '</span></span><span class="body">' +
    (cities ? '<span class="tags" style="gap:6px">' + cities + '</span>' : '') +
    ((day.spots || []).length ? '<span class="ln">' + ic('pin', 16) + '<span>' + (plan ? '想去：' : '') + esc(day.spots.join('、')) + '</span></span>' : '') +
    ((day.food || []).length ? '<span class="tags" style="gap:6px">' + ic('bowl', 16) + (plan ? '<span class="small muted">想吃：</span>' : '') + day.food.map((f) => '<span class="tag food" style="height:24px;padding:0 8px;font-size:12px">' + esc(f) + '</span>').join('') + '</span>' : '') +
    (day.note ? '<span class="small muted">「' + esc(day.note) + '」</span>' : '') +
    '<span class="row" style="justify-content:space-between"><span class="small muted row" style="gap:4px">' + ic('wallet', 14) + (sTxt || (plan ? '还没写预算' : '没有记花费')) + '</span>' + (day.photo ? '<img class="thumb" data-photo="' + day.photo + '" alt="">' : '') + '</span></span></a>';
}
function dayEmpty(day) { return !day || (!(day.cities || []).length && !(day.spots || []).length && !(day.food || []).length && !day.note && !(day.spend || []).some((x) => parseFloat(x.amt) > 0) && !day.photo); }
function itinerary(t, plan) {
  if (!(t.dateMode === 'exact' && t.start)) return '<div class="small muted">填了确切日期，就能写' + (plan ? '每日计划' : '每日行程') + '。</div>';
  const n = Math.min(tripDays(t), 60); let h = '', run = [];
  const flush = () => {
    if (!run.length) return;
    h += '<a class="dashbtn" href="#/day/' + t.id + '/' + run[0] + '">' + ic('plus', 16) + '<span style="flex:1">' + md(run[0]) + (run.length > 1 ? ' – ' + md(run[run.length - 1]) + ' · 这 ' + run.length + ' 天' : ' · 这天') + '还没写</span><span style="color:var(--ink)">' + (plan ? '加计划' : '补写') + '</span></a>';
    run = [];
  };
  let written = 0;
  for (let i = 0; i < n; i++) {
    const d = addDays(t.start, i), day = t.days[d];
    if (dayEmpty(day)) { run.push(d); continue; }
    flush(); written++; h += dayCard(t, d, day, plan);
  }
  flush();
  return '<div class="sec-t"><span style="font-size:17px">' + (plan ? '每日计划' : '每日行程') + '</span><span class="small muted">写了 ' + written + ' / ' + n + ' 天 · 都可以不填</span></div><div class="col" style="gap:10px">' + h + '</div>';
}
function costCard(t, plan) {
  const c = costSummary(t);
  if (!c.has && !(plan && parseFloat(t.budget.amt) > 0)) return '';
  const line = (icon, label, x, tagTxt) => x ? '<div class="row" style="font-size:14px">' + ic(icon, 18) + '<span style="flex:1">' + label + '</span><span style="text-align:right">' +
    (x.home != null ? '<span class="xw" style="font-size:17px">' + money(x.home) + '</span>' : '<span class="small muted">填了汇率才能换算</span>') +
    (x.orig ? '<br><span class="small muted">' + x.orig + '</span>' : (x.home != null && t.fx.on ? '<br><span class="small muted">用 ' + homeSym() + ' 付</span>' : '')) + '</span>' + (tagTxt ? '<span class="pill" style="border:1px solid var(--u);color:var(--uT);height:20px">' + tagTxt + '</span>' : '') + '</div>' : '';
  let h = '<section class="card pad col" style="gap:10px" aria-label="花费"><div class="sec-t" style="margin:0"><span>' + (plan ? '已付 / 预算' : '花费') + '</span>' + (t.fx.on ? '<span class="small muted">用外币记账 · 1 ' + homeSym() + ' = ' + (t.fx.rate || '?') + ' ' + CUR[t.fx.code][1] + '</span>' : '') + '</div>' +
    line('plane', '交通', c.tr, plan ? '已付' : '') + line('bed', '住宿', c.lo, plan ? '已付' : '');
  if (plan && parseFloat(t.budget.amt) > 0) { const b = { home: toHome(t.budget, t), orig: t.budget.fx ? sym(t.fx.code) + fmtN(parseFloat(t.budget.amt)) : null }; h += line('wallet', '每天预算', b, '预算'); }
  else h += line('wallet', '每日花费', c.daily);
  if (!plan) h += '<div class="row hr" style="justify-content:space-between;padding-top:10px"><b>总共</b><span class="xw" style="font-size:26px">' + money(c.total) + '</span></div>' + (c.daily && c.daily.missing ? '<div class="small muted">有几笔外币还没换算（汇率没填）。</div>' : '');
  return h + '</section>';
}
async function vTrip(id) {
  const t = S.trips.find((x) => x.id === id); if (!t) { location.replace('#/tl'); return; }
  const cities = tripCities(t);
  let h = '<div class="page notab">' +
    '<div class="head"><button class="rbtn" data-a="back" aria-label="返回">' + ic('left', 20) + '</button><span class="sp"></span><a class="rbtn" href="#/edit/' + t.id + '" aria-label="编辑这趟旅行">' + ic('edit', 18) + '</a></div>';
  if (t.status === 'upcoming') {
    const dl = daysLeft(t);
    h += '<div class="row" style="align-items:center"><div style="flex:1"><div class="xw" style="font-size:32px;line-height:1.1">' + esc(tripTitle(t) + (cities.length ? ' · ' + cities[0] : '')) + '</div>' + statusPill('upcoming') +
      '<div class="muted" style="margin-top:6px">' + esc(dateLabel(t)) + (tripDays(t) ? ' · ' + tripDays(t) + ' 天' : '') + '</div>' +
      (dl != null && dl >= 0 ? '<div style="color:var(--uT);margin-top:4px">还有 <b class="xw" style="font-size:34px;font-weight:400">' + dl + '</b> 天出发</div>' : '') + '</div>' + guigui('upcoming', 120, '归归拖着行李箱') + '</div>' +
      '<div class="small" style="line-height:1.6;color:var(--uT);background:var(--soft);border-radius:12px;padding:10px 12px">这是行前计划。回来后按「盖章」，计划就直接变成回忆，再补上实际去了哪里、花了多少。</div>' +
      costCard(t, true) + '<section>' + itinerary(t, true) + '</section>' +
      '<button class="btn line" data-a="stampTrip" data-id="' + t.id + '">' + ic('stamp', 18) + '旅行结束，盖章</button>';
  } else if (t.status === 'wish') {
    h += '<div class="row" style="align-items:center"><div style="flex:1"><div class="xw" style="font-size:32px;line-height:1.1">' + esc(tripTitle(t)) + '</div>' + statusPill('wish') + '<div class="muted" style="margin-top:6px">' + esc(cities.join('、')) + '</div></div>' + guigui('dream', 120, '归归想去') + '</div>' +
      '<a class="btn" href="#/edit/' + t.id + '?s=upcoming">' + ic('calendar', 18) + '定日期，变成即将启程</a>';
  } else {
    h += '<div><div class="row" style="gap:8px"><span class="xw" style="font-size:34px;line-height:1.1">' + esc(tripTitle(t)) + '</span>' + statusPill('visited') + (t.quick ? '<span class="pill" style="border:1px dashed var(--dash)">快速点亮</span>' : '') + '</div>' +
      '<div class="muted" style="margin-top:4px">' + esc(dateLabel(t)) + (tripDays(t) ? ' · ' + tripDays(t) + ' 天' : '') + (cities.length ? ' · ' + esc(cities.join('、')) : '') + '</div></div>' +
      photoBlock(t.cover, '这趟的封面照片') + costCard(t, false) + '<section>' + itinerary(t, false) + '</section>';
  }
  if (t.memo) h += '<section class="card pad"><div class="small muted">整趟的回忆</div><div style="line-height:1.7;white-space:pre-wrap">' + esc(t.memo) + '</div></section>';
  if (t.quick) h += '<a class="btn line" href="#/edit/' + t.id + '">' + ic('edit', 18) + '补写成完整旅行</a>';
  h += '</div>';
  $('#app').innerHTML = h; hydrate($('#app'));
}
ACT.stampTrip = async (el) => { const t = S.trips.find((x) => x.id === el.dataset.id); t.status = 'visited'; await saveTrip(t); toast('盖章了'); render(); };
route(/^#\/trip\/(.+)$/, vTrip);

/* ---------- 编辑某一天 ---------- */
let DAY = null;
async function vDay(id, date) {
  const t = S.trips.find((x) => x.id === id); if (!t) { location.replace('#/tl'); return; }
  if (!DAY || DAY._k !== id + date) DAY = Object.assign({ cities: [], spots: [], food: [], note: '', spend: [], photo: null }, JSON.parse(JSON.stringify(t.days[date] || {})), { _k: id + date, _orig: (t.days[date] || {}).photo || null });
  const d = DAY, plan = t.status === 'upcoming', n = dayDiff(t.start, date) + 1, dd = parseD(date);
  const fxOn = t.fx.on;
  const sub = d.spend.reduce((s, x) => { const v = toHome(x, t); return v == null ? s : s + v; }, 0);
  const fxSum = d.spend.filter((x) => x.fx && parseFloat(x.amt) > 0).reduce((s, x) => s + parseFloat(x.amt), 0);
  const h = '<div class="bar"><button class="linkbtn" data-a="dayCancel">取消</button><div style="text-align:center"><div class="xw" style="font-size:22px;line-height:1.1">Day ' + n + '</div><div class="small muted">' + md(date) + ' 周' + WD[dd.getDay()] + ' · ' + esc(tripTitle(t)) + '</div></div><button class="btn sm" data-a="daySave" style="height:36px">完成</button></div>' +
    '<div class="page notab" style="padding-top:14px;gap:16px"><div class="small muted">每一项都可以不填，想起来再补。</div>' +
    '<div class="row">' + (d.photo ? '<img data-photo="' + d.photo + '" style="width:96px;height:96px;object-fit:cover;border-radius:14px" alt="这天的照片">' : '') + '<button class="dashbtn" data-a="dPhoto" style="width:96px;height:96px;flex-direction:column;justify-content:center;text-align:center">' + ic('camera', 24) + (d.photo ? '换一张' : '这天的照片') + '</button>' +
    (d.photo ? '<button class="linkbtn" data-a="dPhotoRm" style="font-size:14px">拿掉</button>' : '<span class="small muted" style="line-height:1.6">每天 1 张，可以不放。</span>') + '</div>' +
    '<div><div class="label">城市 <span class="small">· ' + (plan ? '回来盖章时一起点亮' : '选了会盖章、点亮地图') + '</span></div><div class="tags">' + d.cities.map((k) => '<span class="tag v">' + ic('stamp', 14) + esc(placeInfo(k).zh) + '<button class="x" data-a="dRm" data-l="cities" data-v="' + esc(k) + '" aria-label="移除">' + ic('x', 13) + '</button></span>').join('') +
    '<button class="chip" data-a="dPick" style="border:1.5px dashed var(--dash)">' + ic('plus', 15) + '加城市</button></div></div>' +
    tagEditor('spots', plan ? '想去的地方' : '地方', '景点、街区，只是文字，不盖章', '加一个地方', d.spots, '') +
    tagEditor('food', plan ? '想吃' : '美食', '以后会自动排进美食墙', '加一样美食', d.food, 'food') +
    '<label class="field">一句话<input class="in" data-d="note" value="' + esc(d.note) + '" maxlength="80"></label>' +
    '<section aria-label="当天花费"><div class="label">' + (plan ? '预计花费' : '当天花费') + (fxOn ? ' <span class="small">· 每一笔可以切换 ' + sym(t.fx.code) + ' 或 ' + homeSym() + '</span>' : '') + '</div><div class="card list">' +
    d.spend.map((x, i) => '<div class="li" style="padding:8px 10px 8px 14px"><input data-s="' + i + '.n" value="' + esc(x.n) + '" placeholder="买了什么" style="flex:1;min-width:0;border:0;background:none;font-size:15px" aria-label="项目">' +
      (fxOn ? '<button type="button" class="chip" data-a="dCur" data-i="' + i + '" style="height:30px;padding:0 10px">' + (x.fx ? sym(t.fx.code) : homeSym()) + '</button>' : '<span class="small muted">' + homeSym() + '</span>') +
      '<input class="sm-in" data-s="' + i + '.amt" inputmode="decimal" placeholder="0" value="' + esc(x.amt) + '" aria-label="金额"><button class="x" data-a="dSpRm" data-i="' + i + '" aria-label="删除这一笔" style="width:30px;height:30px;border:0;background:none;color:var(--muted)">' + ic('x', 14) + '</button></div>').join('') +
    '<button class="li" data-a="dSpAdd">' + ic('plus', 15) + '加一笔</button></div>' +
    '<div class="row" style="justify-content:space-between;margin-top:10px"><span>这天小计</span><span id="daySub">' + (fxSum ? '<span class="xw" style="font-size:20px">' + sym(t.fx.code) + fmtN(fxSum) + '</span> ' : '') + '<span class="' + (fxSum ? 'small muted' : 'xw') + '" style="' + (fxSum ? '' : 'font-size:20px') + '">' + (fxSum ? '≈ ' : '') + money(sub) + '</span></span></div></section></div>';
  $('#app').innerHTML = h; hydrate($('#app'));
  $$('[data-add]').forEach((inp) => inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(inp); } }));
}
function tagEditor(list, label, hint, ph, items, cls) {
  return '<div><div class="label">' + label + ' <span class="small">· ' + hint + '</span></div><div class="tags">' +
    items.map((s) => '<span class="tag ' + cls + '">' + esc(s) + '<button class="x" data-a="dRm" data-l="' + list + '" data-v="' + esc(s) + '" aria-label="移除">' + ic('x', 12) + '</button></span>').join('') +
    '<span class="row" style="flex:1;min-width:150px;gap:4px"><input data-add="' + list + '" placeholder="' + ph + '" maxlength="30" style="flex:1;min-width:0;height:34px;border:1.5px dashed var(--dash);border-radius:99px;background:none;padding:0 12px;font-size:15px" aria-label="' + ph + '"><button class="chip" data-a="dAdd" data-l="' + list + '" style="height:34px">加</button></span></div></div>';
}
function addTag(inp) { const v = inp.value.trim(); if (!v) return; const l = inp.dataset.add; if (!DAY[l].includes(v)) DAY[l].push(v); render().then(() => { const n = $('[data-add="' + l + '"]'); if (n) n.focus(); }); }
function dayInput(e) {
  if (!DAY) return; const el = e.target;
  if (el.dataset.d) DAY[el.dataset.d] = el.value;
  if (el.dataset.s) {
    const [i, k] = el.dataset.s.split('.'); DAY.spend[+i][k] = el.value;
    const t = S.trips.find((x) => DAY._k.startsWith(x.id)); const box = $('#daySub');
    if (t && box) {
      const sub = DAY.spend.reduce((s, x) => { const v = toHome(x, t); return v == null ? s : s + v; }, 0);
      const fxSum = DAY.spend.filter((x) => x.fx && parseFloat(x.amt) > 0).reduce((s, x) => s + parseFloat(x.amt), 0);
      box.innerHTML = (fxSum ? '<span class="xw" style="font-size:20px">' + sym(t.fx.code) + fmtN(fxSum) + '</span> <span class="small muted">≈ ' : '<span class="xw" style="font-size:20px">') + money(sub) + '</span>';
    }
  }
}
Object.assign(ACT, {
  dAdd: (el) => addTag($('[data-add="' + el.dataset.l + '"]')),
  dRm: (el) => { DAY[el.dataset.l] = DAY[el.dataset.l].filter((x) => x !== el.dataset.v); render(); },
  dPick: () => { const t = S.trips.find((x) => DAY._k.startsWith(x.id)); picker(DAY.cities, (s) => { DAY.cities = s; render(); }, { cc: t.places[0] ? ccOf(t.places[0]) : '' }); },
  dCur: (el) => { const x = DAY.spend[+el.dataset.i]; x.fx = !x.fx; render(); },
  dSpAdd: () => { const t = S.trips.find((x) => DAY._k.startsWith(x.id)); DAY.spend.push({ n: '', amt: '', fx: !!t.fx.on }); render().then(() => { const ins = $$('[data-s$=".n"]'); if (ins.length) ins[ins.length - 1].focus(); }); },
  dSpRm: (el) => { DAY.spend.splice(+el.dataset.i, 1); render(); },
  dPhoto: () => pickPhoto((pid) => { if (DAY.photo && DAY.photo !== DAY._orig) Store.del('photos', DAY.photo); DAY.photo = pid; render(); }),
  dPhotoRm: () => { if (DAY.photo && DAY.photo !== DAY._orig) Store.del('photos', DAY.photo); DAY.photo = null; render(); },
  dayCancel: () => { const id = DAY._k.slice(0, -10); if (DAY.photo && DAY.photo !== DAY._orig) Store.del('photos', DAY.photo); DAY = null; location.hash = '#/trip/' + id; },
  daySave: async () => {
    const date = DAY._k.slice(-10), id = DAY._k.slice(0, -10);
    const t = S.trips.find((x) => x.id === id);
    const d = { cities: DAY.cities, spots: DAY.spots, food: DAY.food, note: DAY.note.trim(), spend: DAY.spend.filter((x) => x.n.trim() || parseFloat(x.amt) > 0), photo: DAY.photo };
    if (DAY._orig && DAY._orig !== DAY.photo) await Store.del('photos', DAY._orig);
    if (dayEmpty(d)) delete t.days[date]; else t.days[date] = d;
    d.cities.forEach((k) => { if (!t.places.includes(k)) t.places.push(k); });
    DAY = null; await saveTrip(t); toast('存好了'); location.replace('#/trip/' + id);
  }
});
route(/^#\/day\/([^/]+)\/(\d{4}-\d{2}-\d{2})$/, vDay);

/* ---------- 时间线 ---------- */
async function vTimeline() {
  const f = qs().f || 'all';
  const chip = (k, l) => '<a class="chip ' + (f === k ? 'on' : '') + '" href="#/tl?f=' + k + '">' + l + '</a>';
  let h = '<div class="page"><div class="head"><span class="t">时间线</span><span class="sp"></span><span class="small muted">' + D.stats.trips + ' 趟旅行' + (D.upcoming.length ? ' · ' + D.upcoming.length + ' 趟即将启程' : '') + '</span></div>' +
    '<div class="chips">' + chip('all', '全部') + chip('v', '去过') + chip('u', '即将启程') + chip('w', '想去') + '</div>';
  const desc = (a, b) => (tripKey(b) || '').localeCompare(tripKey(a) || '');
  if (f === 'all' || f === 'u') {
    const ups = D.upcoming;
    h += ups.map((t) => { const dl = daysLeft(t); return '<a class="card pad row" style="border:1.5px solid var(--u)" href="#/trip/' + t.id + '">' + ic('suitcase', 26) + '<span style="flex:1"><b>' + esc(tripTitle(t) + (tripCities(t)[0] ? ' · ' + tripCities(t)[0] : '')) + '</b><br><span class="small muted">' + esc(dateLabel(t)) + (tripDays(t) ? ' · ' + tripDays(t) + ' 天' : '') + '</span></span>' + (dl != null && dl >= 0 ? '<span style="color:var(--uT)">还有 <b class="xw" style="font-size:26px;font-weight:400">' + dl + '</b> 天</span>' : '') + '</a>'; }).join('');
    if (f === 'u' && !ups.length) h += '<div class="empty">还没有即将启程的旅行。</div>';
  }
  if (f === 'all' || f === 'v') {
    const vis = S.trips.filter((t) => t.status === 'visited').sort(desc);
    const years = {}, early = [];
    vis.forEach((t) => { const k = tripKey(t); if (k) (years[k.slice(0, 4)] = years[k.slice(0, 4)] || []).push(t); else early.push(t); });
    Object.keys(years).sort().reverse().forEach((y) => {
      const ts = years[y], full = ts.filter((t) => !t.quick);
      const days = full.reduce((s, t) => s + tripDays(t), 0), spend = full.reduce((s, t) => s + costSummary(t).total, 0);
      h += '<section aria-label="' + y + ' 年"><div class="row" style="margin:4px 0 8px"><span class="xw" style="font-size:24px">' + y + '</span><span style="flex:1;border-top:1px dashed var(--dash)"></span><span class="small muted">' +
        [full.length ? full.length + ' 趟' : '', days ? days + ' 天' : '', spend ? money(spend) : ''].filter(Boolean).join(' · ') + '</span></div><div class="col">' + ts.map(ticket).join('') + '</div></section>';
    });
    if (early.length) h += '<section aria-label="更早以前"><div class="row" style="margin:4px 0 8px"><span class="xw" style="font-size:24px">更早以前</span><span style="flex:1;border-top:1px dashed var(--dash)"></span><span class="small muted">没写日期的</span></div><div class="col">' + early.map(ticket).join('') + '</div></section>';
    if (!vis.length && f === 'v') h += '<div class="empty">还没有去过的记录。</div>';
  }
  if (f === 'w') {
    const ws = S.trips.filter((t) => t.status === 'wish');
    h += ws.length ? '<div class="col">' + ws.map(ticket).join('') + '</div>' : '<div class="empty">还没有想去的地方。在地图上点一个地方，选「想去」吧。</div>';
  }
  if (!S.trips.length) h += '<div class="card pad row">' + guigui('dream', 90) + '<div style="flex:1;line-height:1.7">还没有旅行。按下面的 <b>＋</b> 记第一趟吧。</div></div>';
  h += '<a class="row muted" style="justify-content:center;min-height:40px;font-size:14px" href="#/plans">' + ic('suitcase', 16) + '出发清单（即将启程 / 想去）</a></div>' + tabbar('tl');
  $('#app').innerHTML = h; hydrate($('#app'));
}
route(/^#\/tl$/, vTimeline);

/* ---------- 出发清单 ---------- */
async function vPlans() {
  const ups = D.upcoming, wishes = S.trips.filter((t) => t.status === 'wish');
  let h = '<div class="page notab"><div class="head"><button class="rbtn" data-a="back" aria-label="返回">' + ic('left', 20) + '</button><span class="t">出发清单</span></div>' +
    '<section><div class="row" style="gap:4px;margin-bottom:6px">' + guigui('upcoming', 56) + '<b style="font-size:17px">即将启程</b><span class="small muted">· ' + ups.length + '</span></div><div class="col">';
  h += ups.map((t, i) => {
    const dl = daysLeft(t), nd = Object.keys(t.days || {}).length;
    return '<a class="card pad row" href="#/trip/' + t.id + '" style="' + (i === 0 ? 'border:1.5px solid var(--u)' : '') + '"><span style="flex:1"><span class="' + (i === 0 ? 'xw' : '') + '" style="' + (i === 0 ? 'font-size:24px' : 'font-weight:600') + '">' + esc(tripTitle(t) + (tripCities(t)[0] ? ' · ' + tripCities(t)[0] : '')) + '</span><br><span class="small muted">' + esc(dateLabel(t)) + (tripDays(t) ? ' · ' + tripDays(t) + ' 天' : '') + (nd ? ' · 已写 ' + nd + ' 天计划' : '') + '</span></span>' +
      (dl != null && dl >= 0 ? '<span style="color:var(--uT);text-align:center"><span class="small">还有</span><br><b class="xw" style="font-size:' + (i === 0 ? 44 : 26) + 'px;font-weight:400;line-height:1">' + dl + '</b><br><span class="small">天</span></span>' : '<span class="small muted">还没定日期</span>') + '</a>';
  }).join('') || '<div class="empty">还没有即将启程的旅行。</div>';
  h += '</div></section><section><div class="row" style="gap:4px;margin-bottom:6px">' + guigui('dream', 56) + '<b style="font-size:17px">想去</b><span class="small muted">· ' + wishes.length + '</span></div>';
  h += wishes.length ? '<div class="card list">' + wishes.map((t) => '<div class="li"><span style="width:12px;height:12px;border-radius:50%;border:1.5px dashed var(--wT);flex:none"></span><a class="grow" href="#/trip/' + t.id + '"><b>' + esc(tripCities(t).join('、') || tripTitle(t)) + '</b> <span class="small muted">' + esc(tripCities(t).length ? tripTitle(t) : '') + '</span></a><a class="chip" style="height:34px;border-color:var(--u);color:var(--uT)" href="#/edit/' + t.id + '?s=upcoming">' + ic('calendar', 14) + '定日期</a></div>').join('') + '</div>' : '<div class="empty">还没有想去的地方。</div>';
  h += '<div class="small muted" style="margin-top:8px">定了日期就会变成「即将启程」，开始倒数。</div></section></div>';
  $('#app').innerHTML = h;
}
route(/^#\/plans$/, vPlans);

document.addEventListener('input', (e) => { editInput(e); dayInput(e); });
document.addEventListener('change', editInput);
