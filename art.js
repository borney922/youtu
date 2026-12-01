/* 有途 · 图案：图标、归归、头像、印章 */
'use strict';

const ICON_PATHS = {
  plane: '<path d="M10.5 3.8a1.5 1.5 0 0 1 3 0V9l7.5 4.5v2l-7.5-2.3V18l2 1.6V21L12 20l-3.5 1v-1.4l2-1.6v-4.8L3 15.5v-2L10.5 9z"/>',
  hat: '<path d="M2 15 L12 5 L22 15 Z M2 15 q10 4 20 0 M7.5 16 q4.5 6 9 0"/>',
  bridge: '<path d="M2 7 q10 3 20 0 M2 10 q10 3 20 0 M6 21 c0-4 -1.5-7 1-10.5 M9 21 c0-4 .5-6.5 1.5-9 M18 21 c0-4 1.5-7 -1-10.5 M15 21 c0-4 -.5-6.5 -1.5-9"/>',
  tuktuk: '<path d="M3 7 h12 q4.5 0 5.5 5.5 V17 H3 Z M15 7 v5.5 h5.5 M3 11 h9"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  gate: '<path d="M3 21 V9 h18 v12 M3 9 V6 h3 v3 M9 9 V6 h3 v3 M15 9 V6 h3 v3 M21 9 V6 M9.5 21 v-5 q2.5 -3.5 5 0 v5 M2 21 h20"/>',
  bike: '<circle cx="5.5" cy="16" r="3.5"/><circle cx="18.5" cy="16" r="3.5"/><path d="M5.5 16 L9.5 9 h6 l3 7 M9.5 9 L12.5 16 h-7 M15.5 9 l-1-3 h2.5 M8 6.5 h3"/>',
  wall: '<path d="M2 17 L7 12 L12 14 L17 9 L22 11 M2 21 L7 16 L12 18 L17 13 L22 15 M16 9.5 V5 h3 v5 M5 13.5 V10 h3 v2.5"/>',
  panda: '<circle cx="12" cy="13.5" r="7.5"/><circle cx="6" cy="7" r="2.3"/><circle cx="18" cy="7" r="2.3"/><ellipse cx="9" cy="13" rx="1.6" ry="2.2"/><ellipse cx="15" cy="13" rx="1.6" ry="2.2"/><path d="M11 17 h2"/>',
  towers: '<path d="M7 21 V8 l1.5-5 1.5 5 V21 M14 21 V8 l1.5-5 1.5 5 V21 M10 12 h4 M4 21 h16 M7 14 h3 M14 14 h3"/>',
  fuji: '<path d="M2 20 L9 8.5 q3 -2 6 0 L22 20 Z M9 8.5 l1.5 3 1.5-2 1.5 2 1.5-3"/>',
  temple: '<path d="M12 2.5 v3.5 M7 11 L12 6 L17 11 M4 15 L12 9 L20 15 M6 14 v7 h12 v-7 M10.5 21 v-3.5 h3 V21"/>',
  lantern: '<path d="M12 2 v2.5 M9 4.5 h6 M8 19 h8 M12 19 v3"/><ellipse cx="12" cy="11.8" rx="6.5" ry="7.2"/><path d="M12 4.6 q-3.5 7.2 0 14.4 q3.5 -7.2 0 -14.4"/>',
  house: '<path d="M3 11 L12 4 L21 11 M5.5 9.5 V20 h13 V9.5 M10 20 v-5 h4 v5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12 h18 M12 3 q-4.5 9 0 18 q4.5 -9 0 -18"/>',
  bowl: '<path d="M3 12 h18 q-1 7.5 -9 7.5 q-8 0 -9 -7.5 z M14.5 3 L11 11 M19 4.5 L13.5 11 M7 9 q-1-1.5 0-3 M10 9 q-1-1.5 0-3"/>',
  map: '<path d="M3 6.5 l6-2.5 6 2.5 6-2.5 v13.5 l-6 2.5 -6-2.5 -6 2.5 z M9 4 v13.5 M15 6.5 V20"/>',
  passport: '<path d="M6 3 h11.5 a1 1 0 0 1 1 1 v16 a1 1 0 0 1 -1 1 H6 a1 1 0 0 1 -1 -1 V4 a1 1 0 0 1 1 -1 z M9 17 h6"/><circle cx="11.8" cy="10" r="3.2"/>',
  plus: '<path d="M12 5 v14 M5 12 h14"/>',
  timeline: '<path d="M6 4 v16 M10 7 h9 M10 12 h7 M10 17 h8"/><circle cx="6" cy="7" r="1.6"/><circle cx="6" cy="12" r="1.6"/><circle cx="6" cy="17" r="1.6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21 q8 -9 16 0"/>',
  right: '<path d="M9 5 l7 7 -7 7"/>',
  left: '<path d="M15 5 l-7 7 7 7"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20 l-4.8-4.8"/>',
  camera: '<path d="M3 8 a2 2 0 0 1 2-2 h2.5 l1.5-2 h6 l1.5 2 H19 a2 2 0 0 1 2 2 v10 a2 2 0 0 1 -2 2 H5 a2 2 0 0 1 -2 -2 z"/><circle cx="12" cy="13" r="3.8"/>',
  calendar: '<path d="M4 6 h16 v14 H4 z M4 10 h16 M8 3.5 v4 M16 3.5 v4"/>',
  pin: '<path d="M12 21 s-7 -6.5 -7 -11 a7 7 0 0 1 14 0 c0 4.5 -7 11 -7 11 z"/><circle cx="12" cy="10" r="2.5"/>',
  share: '<path d="M12 3 v12 M7 7.5 l5-4.5 5 4.5 M5 12 v8 h14 v-8"/>',
  download: '<path d="M12 3 v12 M7 10.5 l5 4.5 5-4.5 M5 19.5 h14"/>',
  trash: '<path d="M4 7 h16 M9 7 V4 h6 v3 M6 7 l1 13 h10 l1-13"/>',
  check: '<path d="M4.5 12.5 l5 5 L20 7"/>',
  x: '<path d="M6 6 l12 12 M18 6 L6 18"/>',
  archive: '<path d="M3 4 h18 v4 H3 z M5 8 v12 h14 V8 M10 12 h4"/>',
  storage: '<path d="M4 5 h16 v5 H4 z M4 14 h16 v5 H4 z M7 7.5 h.01 M7 16.5 h.01"/>',
  palette: '<path d="M12 3 a9 9 0 0 0 0 18 c1.5 0 2-1 1.5-2.2 c-.6-1.4 .3-2.8 1.8-2.8 H18 a3 3 0 0 0 3-3 c0-5.5-4-10-9-10 z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  suitcase: '<path d="M4 8 h16 v12 H4 z M9 8 V5 h6 v3 M9 8 v12 M15 8 v12"/>',
  binoculars: '<circle cx="6.5" cy="15.5" r="3.5"/><circle cx="17.5" cy="15.5" r="3.5"/><path d="M3 15 L5 6 h3.5 l.5 4 h5 l.5-4 H18 l2 9 M10 15 h4"/>',
  stamp: '<path d="M9.5 3 h5 v5.5 l2.5 3 H7 l2.5-3 z M5 13 h14 v3.5 H5 z M5 20.5 h14"/>',
  edit: '<path d="M4 20 l1-4.5 L15.5 5 l3.5 3.5 L8.5 19 z M13.5 7 l3.5 3.5"/>',
  image: '<path d="M3.5 5 h17 v14 h-17 z M3.5 16 l5-5 4 4 2.5-2.5 5.5 5"/><circle cx="15.5" cy="9" r="1.6"/>',
  layers: '<path d="M12 3 L21 8 L12 13 L3 8 Z M3 12.5 L12 17.5 L21 12.5 M3 16.5 L12 21.5 L21 16.5"/>',
  wallet: '<path d="M3.5 7.5 h15 a2 2 0 0 1 2 2 v8.5 a2 2 0 0 1 -2 2 h-13 a2 2 0 0 1 -2 -2 z M3.5 7.5 l12 -3.5 v3.5 M15 13.8 h5.5"/>',
  bed: '<path d="M3 19 V6 M3 14 h18 v5 M21 14 v-2 a3 3 0 0 0 -3 -3 h-7 v5"/><circle cx="7" cy="11" r="1.8"/>',
  heart: '<path d="M12 20 s-8-5 -8-11 a4.5 4.5 0 0 1 8-2.5 a4.5 4.5 0 0 1 8 2.5 c0 6 -8 11 -8 11 z"/>',
  more: '<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>'
};

function ic(name, size, sw) {
  return '<svg class="ic" viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) +
    '" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.8) +
    '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || ICON_PATHS.pin) + '</svg>';
}

/* 归归 · 悠闲度假（渔夫帽、围巾、腰包） */
function starPts(cx, cy) {
  const p = [];
  for (let k = 0; k < 10; k++) {
    const r = k % 2 ? 3.6 : 8.5, a = (-90 + k * 36) * Math.PI / 180;
    p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
  }
  return p.join(' ');
}
function guigui(pose, size, label) {
  pose = pose || 'front';
  const raised = pose === 'upcoming' || pose === 'visited';
  const vb = pose === 'head' ? '24 22 112 94' : '0 0 180 170';
  let s = '<path d="M112 112 L158 132 L134 122 L152 150 L108 128 Z" fill="#1E3550"/>' +
    '<circle cx="78" cy="96" r="48" fill="#1E3550"/>' +
    '<path d="M32 92 q-10 26 12 42 q6 -20 2 -40 z" fill="#2E4D72"/>' +
    (raised ? '' : '<path d="M124 92 q10 26 -12 42 q-6 -20 -2 -40 z" fill="#2E4D72"/>') +
    '<ellipse cx="78" cy="116" rx="33" ry="28" fill="#FFF8EC"/>' +
    '<ellipse cx="78" cy="91" rx="14" ry="7.5" fill="#E0623A"/>' +
    '<ellipse cx="54" cy="86" rx="6" ry="3.5" fill="#F4A29A"/><ellipse cx="102" cy="86" rx="6" ry="3.5" fill="#F4A29A"/>';
  if (pose === 'dream') {
    s += '<polygon points="' + starPts(63, 72) + '" fill="#F2B544" stroke="#C98A12"/><polygon points="' + starPts(93, 72) + '" fill="#F2B544" stroke="#C98A12"/>';
  } else {
    s += '<circle cx="63" cy="72" r="6.5" fill="#14202E"/><circle cx="65.5" cy="69.5" r="2.2" fill="#fff"/>' +
      '<circle cx="93" cy="72" r="6.5" fill="#14202E"/><circle cx="95.5" cy="69.5" r="2.2" fill="#fff"/>';
  }
  s += '<path d="M71 81 L85 81 L78 91 Z" fill="#F2B544"/>' +
    '<path d="M66 142 v8 M61 150 h10 M90 142 v8 M85 150 h10" stroke="#F2B544" stroke-width="3.2" stroke-linecap="round"/>' +
    '<path d="M44 130 q34 10 70 0" stroke="#8B5A2B" stroke-width="2.5" fill="none"/>' +
    '<rect x="88" y="124" width="26" height="15" rx="6" fill="#C0763A"/>' +
    '<path d="M54 98 q24 12 48 0 l-1 9 q-23 11 -46 0 z" fill="#2E9C8F"/>' +
    '<path d="M98 104 l22 12 l-5 6 l-20 -12 z" fill="#2E9C8F"/>' +
    '<path d="M50 54 q0 -24 28 -24 q28 0 28 24 z" fill="#EAD9B0"/>' +
    '<rect x="50" y="46" width="56" height="7" fill="#2E9C8F"/>' +
    '<ellipse cx="78" cy="55" rx="38" ry="7" fill="#DCC79A"/>';
  if (pose === 'dream') {
    s += '<circle cx="116" cy="50" r="4" fill="#FFFDF8" stroke="#CFC4AE" stroke-width="1.5"/>' +
      '<circle cx="126" cy="39" r="6" fill="#FFFDF8" stroke="#CFC4AE" stroke-width="1.5"/>' +
      '<ellipse cx="150" cy="22" rx="28" ry="19" fill="#FFFDF8" stroke="#CFC4AE" stroke-width="1.5"/>' +
      '<path d="M131 34 l9 -13 6 7 5 -6 9 12 z" fill="#C9BCE8"/>' +
      '<path d="M142 14 L164 9" stroke="#2B5FA8" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M153 11 l-3 -7 M154 11 l2 7 M143 14 l-2 -4" stroke="#2B5FA8" stroke-width="2.4" stroke-linecap="round"/>';
  } else if (pose === 'upcoming') {
    s += '<path d="M136 66 v-24 h22 v24" stroke="#6B7280" stroke-width="4" fill="none" stroke-linejoin="round"/>' +
      '<rect x="126" y="66" width="44" height="64" rx="8" fill="#2E9C8F"/>' +
      '<path d="M138 76 v44 M158 76 v44" stroke="#1C6E64" stroke-width="3"/>' +
      '<rect x="140" y="92" width="16" height="10" rx="2" fill="#FFF8EC"/>' +
      '<circle cx="134" cy="136" r="5" fill="#3A3F47"/><circle cx="162" cy="136" r="5" fill="#3A3F47"/>' +
      '<path d="M118 86 q14 -6 22 -20 q-4 20 -18 30 z" fill="#2E4D72"/>';
  } else if (pose === 'visited') {
    s += '<g transform="rotate(-10 150 138)"><circle cx="150" cy="138" r="20" fill="none" stroke="#2B5FA8" stroke-width="3"/>' +
      '<circle cx="150" cy="138" r="14.5" fill="none" stroke="#2B5FA8" stroke-width="1.4"/>' +
      '<path d="M141 138 l6 6 l12 -12" stroke="#2B5FA8" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '<ellipse cx="136" cy="34" rx="11" ry="9" fill="#B5763A"/><rect x="132" y="40" width="8" height="16" fill="#B5763A"/>' +
      '<rect x="122" y="56" width="28" height="10" rx="3" fill="#8B5A2B"/>' +
      '<path d="M116 86 q16 -6 18 -24 q-4 22 -16 30 z" fill="#2E4D72"/>';
  }
  return '<svg class="gg" viewBox="' + vb + '" width="' + size + '" height="' + size + '" role="img" aria-label="' + (label || '归归') + '">' + s + '</svg>';
}

/* 护照头像 */
const AVATARS = {
  id: ['证件照', '#DCE8F5'], cool: ['墨镜', '#F3E3C3'], sleep: ['飞机上睡觉', '#E7E2F3'], selfie: ['自拍', '#FCE3D6'],
  hat: ['越南斗笠', '#E2F0EA'], panda: ['熊猫帽', '#EAF0E4'], spring: ['春 · 花环', '#FDE8EF'], winter: ['冬 · 毛帽', '#E3EEF6']
};
function avatar(kind, w) {
  const a = AVATARS[kind] || AVATARS.id;
  const leftEye = kind !== 'cool' && kind !== 'sleep';
  const rightEye = leftEye && kind !== 'selfie';
  let s = '<rect width="120" height="150" rx="10" fill="' + a[1] + '"/>' +
    '<circle cx="60" cy="110" r="46" fill="#1E3550"/><ellipse cx="60" cy="132" rx="32" ry="26" fill="#FFF8EC"/>' +
    '<ellipse cx="60" cy="104" rx="13" ry="7" fill="#E0623A"/>' +
    '<ellipse cx="39" cy="97" rx="5.5" ry="3.2" fill="#F4A29A"/><ellipse cx="81" cy="97" rx="5.5" ry="3.2" fill="#F4A29A"/>' +
    (leftEye ? '<circle cx="46" cy="84" r="5.5" fill="#14202E"/><circle cx="48" cy="82" r="1.9" fill="#fff"/>' : '') +
    (rightEye ? '<circle cx="74" cy="84" r="5.5" fill="#14202E"/><circle cx="76" cy="82" r="1.9" fill="#fff"/>' : '') +
    '<path d="M53 93 L67 93 L60 102 Z" fill="#F2B544"/>';
  if (kind === 'id') s += '<path d="M39 74 l11 2.5 M81 74 l-11 2.5" stroke="#14202E" stroke-width="2.4" stroke-linecap="round"/>';
  if (kind === 'cool') s += '<path d="M34 80 q0 -4 4 -4 h15 q4 0 4 4 v2 q0 9 -11.5 9 q-11.5 0 -11.5 -9 z M63 80 q0 -4 4 -4 h15 q4 0 4 4 v2 q0 9 -11.5 9 q-11.5 0 -11.5 -9 z" fill="#14202E" stroke="#D6AE55" stroke-width="2"/><path d="M57 79 q3 -2.5 6 0" stroke="#D6AE55" stroke-width="2" fill="none"/><path d="M96 52 l3 -8 3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 z" fill="#D6AE55"/>';
  if (kind === 'sleep') s += '<rect x="30" y="76" width="60" height="16" rx="8" fill="#C9BCE8"/><path d="M38 84 q8 5 16 0 M66 84 q8 5 16 0" stroke="#5B4B91" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M30 108 q30 26 60 0" stroke="#2E9C8F" stroke-width="12" fill="none" stroke-linecap="round"/><text x="90" y="56" font-size="14" fill="#5B4B91">z</text><text x="100" y="44" font-size="11" fill="#5B4B91">z</text><text x="108" y="34" font-size="8" fill="#5B4B91">z</text>';
  if (kind === 'selfie') s += '<path d="M70 84 q4 -4 8 0" stroke="#14202E" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M98 124 q18 -22 4 -52 q-8 2 -9 10 q8 18 -7 32 z" fill="#2E4D72"/><rect x="90" y="44" width="20" height="30" rx="4" fill="#3A3F47"/><circle cx="100" cy="52" r="3" fill="#8FB3D9"/><path d="M22 50 l2 -6 2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 z" fill="#F2B544"/>';
  if (kind === 'hat') s += '<path d="M34 76 q26 34 52 0" stroke="#B7A273" stroke-width="1.5" fill="none"/><path d="M20 74 L60 38 L100 74 Z" fill="#E9D8B4" stroke="#C9B48A" stroke-width="1.5" stroke-linejoin="round"/><path d="M60 38 L46 74 M60 38 L74 74" stroke="#D4C190"/>';
  if (kind === 'panda') s += '<circle cx="36" cy="44" r="9" fill="#1F2A37"/><circle cx="84" cy="44" r="9" fill="#1F2A37"/><path d="M30 76 q0 -40 30 -40 q30 0 30 40 z" fill="#fff" stroke="#D9CFBC" stroke-width="1.5"/><ellipse cx="52" cy="58" rx="4.5" ry="5.5" fill="#1F2A37"/><ellipse cx="68" cy="58" rx="4.5" ry="5.5" fill="#1F2A37"/><ellipse cx="60" cy="66" rx="3" ry="2" fill="#1F2A37"/>';
  if (kind === 'spring') {
    [[40, 64], [52, 57], [68, 57], [80, 64]].forEach(([x, y]) => {
      s += '<circle cx="' + x + '" cy="' + (y - 4) + '" r="3.6" fill="#F4A2B8"/><circle cx="' + x + '" cy="' + (y + 4) + '" r="3.6" fill="#F4A2B8"/><circle cx="' + (x - 4) + '" cy="' + y + '" r="3.6" fill="#F4A2B8"/><circle cx="' + (x + 4) + '" cy="' + y + '" r="3.6" fill="#F4A2B8"/><circle cx="' + x + '" cy="' + y + '" r="3" fill="#F2B544"/>';
    });
    s += '<path d="M36 66 q24 -14 48 0" stroke="#7BAE6A" stroke-width="2" fill="none"/>';
  }
  if (kind === 'winter') s += '<path d="M32 76 q0 -38 28 -38 q28 0 28 38 z" fill="#B83A2E"/><rect x="30" y="70" width="60" height="10" rx="5" fill="#EFE7DA"/><circle cx="60" cy="36" r="7" fill="#EFE7DA"/><path d="M34 108 q26 14 52 0 l-1 10 q-25 12 -50 0 z" fill="#2E9C8F"/><path d="M74 114 l6 22 l8 -2 l-4 -22 z" fill="#2E9C8F"/>';
  return '<svg viewBox="0 0 120 150" width="' + w + '" height="' + Math.round(w * 1.25) + '" role="img" aria-label="' + a[0] + '归归">' + s + '</svg>';
}

/* 印章：shape = circle | rect | oval | postmark | postage；tone = v | u | w */
function stamp(o) {
  const size = o.size || 100, tone = o.tone || 'v', shape = o.shape || 'circle';
  const rot = o.rot == null ? 0 : o.rot;
  const fs = (n) => Math.max(8, Math.round(size * n));
  const esc = window.esc || ((x) => x);
  const label = esc(o.label || ''), en = esc(o.en || ''), date = esc(o.date || '');
  const enHtml = en ? '<span class="st-en" style="font-size:' + fs(0.07) + 'px">' + en + '</span>' : '';
  const iconHtml = o.icon ? ic(o.icon, Math.round(size * 0.26), 1.7) : '';
  if (shape === 'postmark') {
    return '<span class="stamp st-' + tone + '" style="transform:rotate(' + rot + 'deg)"><span class="st-ring" style="width:' + size + 'px;height:' + size + 'px;border-width:2px;border-style:solid;border-radius:50%">' +
      '<span class="st-en" style="font-size:' + fs(0.07) + 'px">' + en + '</span>' +
      '<span class="st-label st-bar" style="font-size:' + fs(0.17) + 'px">' + label + '</span>' +
      '<span class="st-date" style="font-size:' + fs(0.085) + 'px">' + date + '</span></span>' +
      '<svg width="' + Math.round(size * 0.5) + '" height="' + Math.round(size * 0.36) + '" viewBox="0 0 60 40" preserveAspectRatio="none" aria-hidden="true" style="margin-left:-4px"><path d="M0 6 q7.5 -5 15 0 t15 0 t15 0 t15 0 M0 15 q7.5 -5 15 0 t15 0 t15 0 t15 0 M0 24 q7.5 -5 15 0 t15 0 t15 0 t15 0 M0 33 q7.5 -5 15 0 t15 0 t15 0 t15 0" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></span>';
  }
  if (shape === 'postage') {
    return '<span class="stamp st-' + tone + ' st-postage" style="width:' + Math.round(size * 0.84) + 'px;height:' + size + 'px;transform:rotate(' + rot + 'deg)"><span class="st-inner">' +
      iconHtml + '<span class="st-label" style="font-size:' + fs(0.17) + 'px">' + label + '</span><span class="st-date" style="font-size:' + fs(0.085) + 'px">' + date + '</span></span></span>';
  }
  let w = size, h = size, r = '50%';
  if (shape === 'rect') { h = Math.round(size * 0.8); r = '6px'; }
  if (shape === 'oval') { w = Math.round(size * 1.3); h = Math.round(size * 0.8); }
  const border = tone === 'w' ? '2px dashed' : Math.max(3, Math.round(size * 0.04)) + 'px double';
  return '<span class="stamp st-' + tone + '" style="transform:rotate(' + rot + 'deg)"><span class="st-ring" style="width:' + w + 'px;height:' + h + 'px;border:' + border + ';border-radius:' + r + '">' +
    iconHtml + '<span class="st-label" style="font-size:' + fs(0.17) + 'px">' + label + '</span>' + enHtml +
    '<span class="st-date" style="font-size:' + fs(0.085) + 'px">' + date + '</span></span></span>';
}
const SHAPES = ['circle', 'rect', 'oval', 'postage'];
function shapeFor(key) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return { shape: SHAPES[h % SHAPES.length], rot: (h % 13) - 6 };
}
