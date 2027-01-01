// 四種玩法的場景和角色。全部是程式畫的 SVG／像素圖，沒有外部圖片。
// 同一張圖會放好幾次，漸層編號每次都換新的，免得互相蓋掉
let uidN = 0;
const uid = s => { const n = ++uidN; return s.replace(/id="(\w+)"/g, `id="$1-${n}"`).replace(/url\(#(\w+)\)/g, `url(#$1-${n})`); };
const svg = (vb, body, cls = '') => `<svg class="${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const scene = body => `<svg class="bg" viewBox="0 0 390 480" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

/* ---------- 1 像素 ---------- */
const PIX = {
  m1: ["........", ".......K", "......KG", "....KKGG", "...KGGGG", "..KGHGGG", "..KHGGGG", ".KGGGWWG", ".KGGGWKG", "KGGGGWKG", "KGGPGGGG", "KGGGGGKK", "KGGGGKWK", "KGGGGGKK", ".KGGGGGG", "..KKKKKK"],
  m2: ["..K.....", ".KGK....", ".KGGKKKK", ".KGGGGGG", "KGGGGGGG", "KGGWWWGG", "KGGWKWGG", "KGGWWWGG", "KGPGGGGG", "KGGGKWKW", "KGGGKKKK", ".KGGGGGG", ".KGGHHHH", ".KGGHHHH", ".KGKKGGG", "..K..KKK"],
  m3: ["...Y...Y", "...YY.YY", "...YYYYY", "..KKKKKK", ".KGGGGGG", "KGGGGGGG", "KGKKGGGG", "KGWWKGGG", "KGWKWGGG", "KGGWWGGG", "KGPGGGKK", "KGGGKWWW", "KGGGKKKK", ".KGGGGGG", ".KGKKKGG", "..K...KK"],
  hero: ["................", ".....RRRRRR.....", "....RRRRRRRR....", "...RRWRRRRRRRR..", "...KSSSSSSSK....", "...KSKSSKSSK....", "...KSKSSKSSK....", "...KSPSSSPSK....", "....KSSWSSK.....", "...KTTTTTTTK....", "..KTTTTTTTTTSS..", "..KTTYYYTTTTSS..", "...KTTTTTTTK....", "...KVVVVVVVK....", "...KVVKKKVVK....", "...KKK...KKK...."]
};
const PCOL = { K: '#1d1a33', W: '#fff', P: '#ff8fa8', Y: '#ffd23e', B: '#6a4ad1', S: '#ffd2a6', R: '#e5484d', N: '#8a5a33', C: '#6ff0ff', T: '#2fb67c', V: '#3a5bd0' };
function sprite(key, main = '#46c46a', light = '#a4f0a0') {
  const rows = PIX[key], c = document.createElement('canvas'); c.width = c.height = 16;
  const x = c.getContext('2d');
  rows.forEach((r, j) => {
    const full = r.length === 8 ? r + [...r].reverse().join('') : r;
    [...full].forEach((ch, i) => { if (ch === '.') return; x.fillStyle = ch === 'G' ? main : ch === 'H' ? light : PCOL[ch]; x.fillRect(i, j, 1, 1); });
  });
  return c;
}
function pixelBg() {
  const c = document.createElement('canvas'); c.width = 130; c.height = 160;
  const x = c.getContext('2d'), R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  ['#4f6fe0', '#5b82ea', '#6d9af2', '#86b4f8', '#a7cffb'].forEach((col, i) => R(col, 0, i * 25, 130, 26));
  [[12, 66], [70, 52], [98, 78], [40, 92]].forEach(([a, b]) => { R('#fff', a, b, 20, 4); R('#fff', a + 4, b - 3, 11, 3); R('#d9eafe', a + 2, b + 4, 15, 2); });
  for (let i = 0; i < 130; i += 2) { const h = 12 + Math.round(7 * Math.sin(i / 13) + 4 * Math.sin(i / 5)); R('#5aa27a', i, 128 - h, 2, h + 6); }
  for (let i = 0; i < 130; i += 2) { const h = 6 + Math.round(4 * Math.sin(i / 9 + 2)); R('#3f8763', i, 130 - h, 2, h + 4); }
  // 城堡
  R('#1d1a33', 0, 84, 25, 48); R('#b9b4d6', 0, 86, 23, 46); R('#8f88b8', 17, 86, 6, 46);
  for (let i = 0; i < 24; i += 8) { R('#1d1a33', i, 78, 7, 8); R('#cfcbe6', i, 80, 5, 7); }
  R('#1d1a33', 5, 108, 12, 24); R('#8a5a33', 7, 110, 8, 22); R('#ffd23e', 12, 120, 2, 2);
  R('#1d1a33', 8, 92, 6, 8); R('#ffe98a', 9, 93, 4, 6);
  R('#1d1a33', 10, 60, 1, 20); R('#e5484d', 11, 60, 11, 7); R('#ffd23e', 14, 62, 3, 3);
  R('#8f88b8', 2, 102, 5, 1); R('#8f88b8', 9, 104, 5, 1);
  // 地面
  R('#1d1a33', 0, 131, 130, 1); R('#7ed957', 0, 132, 130, 5); R('#4fa83d', 0, 137, 130, 3); R('#8a5a33', 0, 140, 130, 20);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 130; i += 13) { R('#6d4526', i + (j % 2) * 6, 143 + j * 6, 6, 2); R('#a87245', (i + 8 + j * 4) % 130, 146 + j * 5, 3, 1); }
  for (let i = 4; i < 130; i += 17) { R('#b6f58a', i, 132, 2, 2); }
  [[40, 130], [75, 130], [118, 130]].forEach(([a, b]) => { R('#4fa83d', a, b - 3, 1, 4); R('#ffd23e', a - 1, b - 5, 3, 2); });
  return c;
}

/* ---------- 2 夜市 ---------- */
const lantern = (x, y, on, c = '#e63b2e') => `<g transform="translate(${x} ${y})"><path d="M0-14V-7" stroke="#f0c76a" stroke-width="2"/><ellipse rx="13" ry="11" cy="4" fill="${on ? c : '#5a2f35'}"/><path d="M-6-5C-10 1-10 7-6 13M6-5c4 6 4 12 0 18M0-7v22" stroke="${on ? '#ff8a5c' : '#472329'}" stroke-width="1.6" fill="none"/><rect x="-6" y="-8" width="12" height="3" fill="#f0c76a"/><rect x="-6" y="13" width="12" height="3" fill="#f0c76a"/>${on ? '<ellipse rx="5" ry="6" cy="3" cx="-3" fill="#ffd9a0" opacity=".7"/>' : ''}</g>`;
function stall(x, lit, a, b, goods) {
  const s = lit ? 1 : .42, body = lit ? '#a5502c' : '#3a2b33';
  let aw = ''; for (let i = 0; i < 6; i++) aw += `<path d="M${i * 18} 0h18v20a9 9 0 0 1-18 0z" fill="${i % 2 ? '#fff4dc' : a}"/>`;
  return `<g transform="translate(${x} 332)"><rect x="5" y="18" width="98" height="62" fill="${lit ? '#ffcf6b' : '#1c2a30'}"/>
  ${lit ? '<path d="M5 80 20 30h68l15 50z" fill="#ffe7a6" opacity=".8"/>' : ''}
  <g opacity="${s}">${goods}</g>
  <rect y="70" width="108" height="40" fill="${body}"/><rect y="70" width="108" height="6" fill="${lit ? '#d97b45' : '#4a3741'}"/><path d="M10 84h88M10 96h88" stroke="${lit ? '#7c3a20' : '#2d2129'}" stroke-width="2"/>
  <rect x="3" y="0" width="5" height="72" fill="#2a1a1c"/><rect x="100" y="0" width="5" height="72" fill="#2a1a1c"/>
  <g opacity="${lit ? 1 : .38}">${aw}</g><rect y="-7" width="108" height="9" rx="2" fill="${lit ? b : '#3a2b33'}"/></g>`;
}
const goods = [
  `<g transform="translate(18 64)">${[0, 1, 2, 3].map(i => `<g transform="translate(${i * 21} 0)"><path d="M0-38V6" stroke="#caa26a" stroke-width="2.5"/>${[0, 1, 2].map(j => `<circle cy="${-32 + j * 11}" r="6.5" fill="#d8242f"/><circle cx="-2" cy="${-34 + j * 11}" r="2" fill="#ffb3a8"/>`).join('')}</g>`).join('')}</g>`,
  `<g transform="translate(54 62)"><path d="M-32-6h64l-7 20h-50z" fill="#2b2f36"/><ellipse cy="-6" rx="32" ry="7" fill="#50565f"/><ellipse cy="-7" rx="26" ry="5" fill="#f5b942"/><path d="M-14-16c-5-8 5-9 0-18M2-16c-5-8 5-9 0-18M17-16c-5-8 5-9 0-18" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/></g>`,
  `<g transform="translate(16 66)">${['#ff8f3a', '#8fd14f', '#e84a6b', '#ffd23e'].map((c, i) => `<g transform="translate(${i * 24} 0)"><path d="M-9-28H9L6 6H-6z" fill="${c}"/><rect x="-10" y="-32" width="20" height="5" rx="2" fill="#fff"/><path d="M2-32 7-46" stroke="#e63b2e" stroke-width="3"/><circle cx="-2" cy="-4" r="2" fill="#2a1a1c"/><circle cx="3" cy="-1" r="2" fill="#2a1a1c"/></g>`).join('')}</g>`];
const person = (x, c, h = 0) => `<g transform="translate(${x} ${452 + h})"><path d="M-13 30c0-26 2-36 13-36s13 10 13 36z" fill="${c}"/><circle cy="-15" r="10" fill="#f2c199"/><path d="M-10-15a10 10 0 0 1 20 0c-4-4-14-5-20 0z" fill="#2a1a1c"/></g>`;
const catFix = `<g class="catfix"><path d="M-22 92 -10-18M22 92 10-18M-20 74h40M-18 52h36M-16 30h32M-13 8h27" stroke="#d99b52" stroke-width="5" stroke-linecap="round"/><path d="M20 26c24 4 24-20 14-26" stroke="#f3a13c" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-20 34c-2-34 6-40 20-40s22 8 20 40z" fill="#2f7f8c"/><path d="M-11-4v20h22V-4" fill="#f0c76a"/><circle cy="-22" r="21" fill="#f3a13c"/><path d="M-20-28-19-48-5-40zM20-28 19-48 5-40z" fill="#f3a13c"/><path d="M-22-28a22 19 0 0 1 44 0z" fill="#ffd23e"/><rect x="-25" y="-30" width="50" height="5" rx="2" fill="#e0a91f"/><circle cx="-7" cy="-18" r="2.8" fill="#2a1a1c"/><circle cx="7" cy="-18" r="2.8" fill="#2a1a1c"/><path d="M-4-11q4 4 8 0" stroke="#2a1a1c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M15 8 31-20" stroke="#f3a13c" stroke-width="8" stroke-linecap="round"/><path d="M27-20l10 4 6-16-10-4z" fill="#9aa7ad"/></g>`;
function nightScene(n, alt = 0) {
  let win = ''; for (let i = 0; i < 34; i++) { const x = (i * 61) % 390, y = 190 + (i * 37) % 120; win += `<rect x="${x}" y="${y}" width="7" height="9" fill="${i % 3 ? '#1b5152' : '#e7b44c'}" opacity="${i % 3 ? .9 : .65}"/>`; }
  const out = scene(`<defs><linearGradient id="ns" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#082526"/><stop offset=".7" stop-color="#11504d"/><stop offset="1" stop-color="#2a6a58"/></linearGradient></defs>
  <rect width="390" height="480" fill="url(#ns)"/><circle cx="205" cy="138" r="20" fill="#ffe9b0"/><circle cx="213" cy="132" r="17" fill="#0c3334"/>
  <path d="M0 240h40v-50h54v34h40v-60h62v42h46v-28h58v50h40v-34h50v300H0z" fill="#0c3a3a"/>${win}
  <path d="M0 270h70v-26h60v40h70v-30h80v26h110v220H0z" fill="#0a2e30"/>
  <path d="M-5 262Q100 312 195 272T395 262" stroke="#f0c76a" stroke-width="2" fill="none" opacity=".7"/>
  ${[[30, 290], [92, 304], [160, 300], [232, 288], [300, 288], [360, 288]].map(([x, y], i) => lantern(x, y, i < n * 2)).join('')}
  <rect y="430" width="390" height="50" fill="#20383a"/><path d="M0 442h390M0 462h390" stroke="#2c4d4e" stroke-width="2"/>
  ${n ? '<ellipse cx="195" cy="452" rx="190" ry="16" fill="#e7a24c" opacity=".28"/>' : ''}
  ${stall(8, n > 0, '#e63b2e', '#ffd23e', goods[(0 + alt) % 3])}${stall(141, n > 1, '#1f9a7c', '#e63b2e', goods[(1 + alt) % 3])}${stall(274, n > 2, '#f08a24', '#2fc0c9', goods[(2 + alt) % 3])}
  ${n > 0 ? person(40, '#3d6fb4') + person(78, '#d9567a', 6) : ''}${n > 1 ? person(168, '#e7b44c') + person(214, '#7c4bb0', 5) : ''}${n > 2 ? person(300, '#3aa07c', 4) + person(340, '#e0623a') : ''}`);
  return alt ? out.replace(/#082526|#11504d|#2a6a58|#0c3a3a|#0a2e30|#1b5152|#0c3334/g, c => ({ "#082526": "#150f2e", "#11504d": "#3a2763", "#2a6a58": "#7a4a86", "#0c3a3a": "#2a1c4a", "#0a2e30": "#1e1438", "#1b5152": "#4d3b7c", "#0c3334": "#21173f" })[c]) : out;
}

/* ---------- 4 漫畫 ---------- */
const racer = (ghost) => { const k = ghost ? '#2b6fd6' : '#111', f = (c) => ghost ? '#bfe0ff' : c; return svg('-80 -70 170 130', `<g stroke="${k}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
 ${ghost ? '' : '<path d="M-58 32-78 22l8 12-10 8 14 2-4 10z" fill="#ffd400"/><path d="M-56 34-68 30l5 8-6 6 14-2z" fill="#e8262a"/>'}
 <path d="M-56 26H50q22 0 30 12-12 10-30 10H-50z" fill="${f('#e8262a')}"/><path d="M-30 37H40" stroke-width="4"/><path d="M-56 26-64 12h20l10 14z" fill="${f('#ffd400')}"/>
 <path d="M-16 26-4-2 14 10 34 24" fill="none" stroke-width="17"/><path d="M-16 24-4-2 14 10 32 22" fill="none" stroke="${f('#1a62d6')}" stroke-width="9"/>
 <path d="M-20-2C-22-28-2-40 14-34L20-6-2 10z" fill="${f('#1a62d6')}"/><path d="M-4-30l10 22" stroke-width="3"/>
 <path d="M8-22 40-12" stroke-width="15"/><path d="M8-22 40-12" stroke="${f('#1a62d6')}" stroke-width="7"/><circle cx="42" cy="-12" r="7" fill="${f('#fff')}"/>
 <path d="M4-40C-20-44-34-34-56-42c8 14 20 12 24 14 12 4 24 0 36-4z" fill="${f('#ffd400')}"/>
 <circle cx="22" cy="-46" r="20" fill="${f('#fff')}"/><path d="M20-56h22q3 12-4 18H20q-6-9 0-18z" fill="${ghost ? '#8fc4f5' : '#17b4e8'}"/><path d="M26-52h8" stroke="#fff" stroke-width="3"/><path d="M4-54q14-14 30-8" stroke="${ghost ? k : '#e8262a'}" stroke-width="5" fill="none"/></g>`); };
const raceScene = () => scene(`<defs><pattern id="dot" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="4.5" cy="4.5" r="2.5" fill="#0aa0d8"/></pattern><pattern id="dot2" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="4" cy="4" r="2" fill="#f08a00"/></pattern></defs>
 <rect width="390" height="480" fill="#5fd3f7"/>${Array.from({ length: 12 }, (_, i) => `<path d="M195 330 ${195 + 600 * Math.cos(i * Math.PI / 6)} ${330 + 600 * Math.sin(i * Math.PI / 6)} ${195 + 600 * Math.cos(i * Math.PI / 6 + .26)} ${330 + 600 * Math.sin(i * Math.PI / 6 + .26)}z" fill="#a8ebff"/>`).join('')}<rect width="390" height="250" fill="url(#dot)" opacity=".7"/>
 <g stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M-10 360v-70h40v-40h46v50h22v-76l24-16 24 16v80h40v-46h50v30h22v-82h44v60h30v-36h40v46h40v90z" fill="#ffd400"/></g><path d="M-10 360v-34h408v34z" fill="url(#dot2)"/>
 <g fill="#111">${[[40, 268], [56, 268], [40, 286], [56, 286], [116, 250], [130, 250], [116, 272], [130, 272], [266, 262], [284, 262], [266, 284], [284, 284], [346, 284], [362, 284]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="10"/>`).join('')}</g>
 <rect y="356" width="390" height="124" fill="#3b3b46"/><path d="M0 356h390" stroke="#111" stroke-width="6"/><path d="M0 366h390" stroke="#fff" stroke-width="4"/>
 <g class="roadline">${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 80 - 80} 420h46l-6 9h-46z" fill="#ffd400" stroke="#111" stroke-width="3"/>`).join('')}</g><path d="M0 474h390" stroke="#111" stroke-width="12"/>`);
const burst = (t, c = '#ffd400') => svg('-110 -75 220 150', `<path d="M${Array.from({ length: 28 }, (_, i) => { const r = i % 2 ? .66 : 1 - (i % 4 ? .1 : 0), a = i * Math.PI / 14; return `${(104 * r * Math.cos(a)).toFixed(0)} ${(70 * r * Math.sin(a)).toFixed(0)}`; }).join('L')}z" fill="${c}" stroke="#111" stroke-width="6" stroke-linejoin="round"/><text text-anchor="middle" y="17" font-size="46" font-weight="900" fill="#e8262a" stroke="#111" stroke-width="7" paint-order="stroke" font-family="Noto Sans TC,sans-serif" transform="rotate(-8)">${t}</text>`);

/* ---------- 6 黏土 ---------- */
const clayGrad = (id, a, b, c) => `<radialGradient id="${id}" cx=".35" cy=".25" r=".95"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
const face = `<circle cx="-13" cy="-25" r="5" fill="#2e2030"/><circle cx="13" cy="-25" r="5" fill="#2e2030"/><circle cx="-11.5" cy="-27" r="1.7" fill="#fff"/><circle cx="14.5" cy="-27" r="1.7" fill="#fff"/>`;
const clayBear = svg('-65 -75 130 135', `<defs>${clayGrad('cb', '#ffb98a', '#e9844a', '#b85a28')}${clayGrad('cw', '#fff', '#ffe9d4', '#e0b795')}${clayGrad('cr', '#ff8d86', '#e23f45', '#a5212d')}</defs>
 <ellipse cy="52" rx="46" ry="7" fill="#8a5a12" opacity=".3"/><circle cx="-27" cy="-54" r="13" fill="url(#cb)"/><circle cx="27" cy="-54" r="13" fill="url(#cb)"/><ellipse cx="-20" cy="44" rx="17" ry="11" fill="url(#cb)"/><ellipse cx="20" cy="44" rx="17" ry="11" fill="url(#cb)"/><ellipse cy="16" rx="42" ry="33" fill="url(#cb)"/><path d="M-41 20q41 18 82 0l-3 14q-38 15-76 0z" fill="url(#cr)"/><path d="M-9 30h18l-4 22h-10z" fill="url(#cr)"/>
 <ellipse cx="-42" cy="4" rx="11" ry="17" fill="url(#cb)" transform="rotate(24 -42 4)"/><ellipse cx="42" cy="4" rx="11" ry="17" fill="url(#cb)" transform="rotate(-24 42 4)"/><ellipse cy="-28" rx="39" ry="33" fill="url(#cb)"/><ellipse cy="-14" rx="17" ry="12" fill="url(#cw)"/>${face}<ellipse cy="-19" rx="6" ry="4" fill="#2e2030"/><path d="M-5-10q5 5 10 0" stroke="#2e2030" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="-16" cy="-48" rx="9" ry="4" fill="#fff" opacity=".45" transform="rotate(-20 -16 -48)"/>`);
const clayFrog = svg('-65 -75 130 135', `<defs>${clayGrad('cf', '#c9f08a', '#79c74a', '#3f8a2b')}${clayGrad('cy', '#fffbe0', '#fff0a8', '#d9be5a')}${clayGrad('cu', '#8dc6ff', '#3c86e0', '#1f56a8')}</defs>
 <ellipse cy="52" rx="46" ry="7" fill="#8a5a12" opacity=".3"/><ellipse cx="-23" cy="44" rx="19" ry="10" fill="url(#cf)"/><ellipse cx="23" cy="44" rx="19" ry="10" fill="url(#cf)"/><ellipse cy="16" rx="41" ry="32" fill="url(#cf)"/><ellipse cy="12" rx="25" ry="20" fill="url(#cy)"/><path d="M-41 20q41 18 82 0l-3 14q-38 15-76 0z" fill="url(#cu)"/><path d="M-9 30h18l-4 22h-10z" fill="url(#cu)"/>
 <ellipse cx="-42" cy="4" rx="10" ry="17" fill="url(#cf)" transform="rotate(24 -42 4)"/><ellipse cx="42" cy="4" rx="10" ry="17" fill="url(#cf)" transform="rotate(-24 42 4)"/><ellipse cy="-24" rx="42" ry="28" fill="url(#cf)"/><circle cx="-21" cy="-50" r="15" fill="url(#cf)"/><circle cx="21" cy="-50" r="15" fill="url(#cf)"/><circle cx="-21" cy="-51" r="9" fill="#fff"/><circle cx="21" cy="-51" r="9" fill="#fff"/><circle cx="-20" cy="-50" r="5" fill="#2e2030"/><circle cx="20" cy="-50" r="5" fill="#2e2030"/><path d="M-20-20q20 14 40 0" stroke="#2e2030" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="-28" cy="-18" rx="6" ry="4" fill="#ff8d86" opacity=".7"/><ellipse cx="28" cy="-18" rx="6" ry="4" fill="#ff8d86" opacity=".7"/>`);
const ring = `<svg class="bg" viewBox="0 0 390 170" preserveAspectRatio="none" aria-hidden="true"><defs>${clayGrad('rg', '#fff3c4', '#f7cf72', '#d99c36')}${clayGrad('rr', '#ffb0a6', '#ee5b52', '#b7302f')}</defs><rect width="390" height="170" fill="#5bb7ee"/><ellipse cx="195" cy="104" rx="190" ry="62" fill="#2f86c4" opacity=".45"/><ellipse cx="195" cy="94" rx="186" ry="62" fill="url(#rr)"/><ellipse cx="195" cy="88" rx="166" ry="52" fill="url(#rg)"/><path d="M195 40v96" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/><ellipse cx="110" cy="58" rx="34" ry="7" fill="#fff" opacity=".4" transform="rotate(-10 110 58)"/></svg>`;
