// 紀錄、出題、每日練習：只有規則、沒有畫面，測試/性質檢查.cjs 直接拿這支來驗
/* ---------- 紀錄（只存在這支手機裡） ---------- */
// miss[題]＝{ n: 已經寫對幾天, d: 哪天要訂正, t: 哪天寫錯, w: [寫錯時的詞, 第幾個字] }；done[日期]＝{ y, x }；stamp[日期]＝第幾種章；log[日期]＝[一次就對, 做了幾題]
const LEVELS = { 1: ['低年級', '小一、小二的字，像「朋友」'], 97: ['國小・簡單', '常見的詞，像「友誼」'], 114: ['國小・挑戰', '最近 5 年比賽題，像「綽綽有餘」'], j114: ['國中', '國中組比賽題，像「哈雷彗星」'] };
const FRESH = { lv: '97', miss: {}, seen: {}, race: {}, done: {}, stamp: {}, snd: 1, bgm: 1, frog: 1, qn: {}, best: {}, at: {}, tick: 0, log: {}, won: 0, slow: 0, left: 0 }, S = {};
const plain = v => v && typeof v === 'object' && !Array.isArray(v);
const date = s => /^\d{4}-\d\d-\d\d$/.test(s), day = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const okWord = (w, q) => Array.isArray(w) && typeof w[0] === 'string' && w[0][w[1]] === q.ch;
function load(text) { // 紀錄壞掉、缺東西、或是舊版的，壞的那塊用新的，好的留著；手機日期調錯過的，訂正日最晚排到明天
  let o = {}; try { o = JSON.parse(text || '{}'); } catch (_) { } if (!plain(o)) o = {};
  for (const k in FRESH) { const f = FRESH[k], v = o[k]; S[k] = plain(f) ? plain(v) ? v : {} : typeof v === typeof f && v === v ? v : f; }
  if (!BANK[S.lv]) S.lv = '97'; if (!(S.frog >= .45 && S.frog <= 2.5)) S.frog = 1; if (!(S.tick >= 0)) S.tick = 0;
  for (const k in S.miss) { const m = S.miss[k], q = ITEM.get(k); if (!q || !plain(m) || !date(m.d)) delete S.miss[k]; else { if (m.d > day(1)) m.d = day(1); if (!date(m.t)) m.t = m.d; if (m.w && !okWord(m.w, q)) delete m.w; m.n = m.n ? 1 : 0; } }
  for (const k of ['seen', 'at']) for (const i in S[k]) if (!(S[k][i] >= 0)) delete S[k][i];
  for (const k of ['stamp', 'done', 'log', 'race']) for (const i in S[k]) if (k === 'race' ? !plain(S[k][i]) : !date(i) || (k === 'done' ? !plain(S[k][i]) : k === 'log' ? !Array.isArray(S[k][i]) : !(S[k][i] >= 0))) delete S[k][i];
}
const save = () => { try { localStorage.setItem('ziyin', JSON.stringify(S)); } catch (_) { } };

/* ---------- 題目 ---------- */
const bank = (lv, kind) => BANK[lv][kind].map(([p, i, z]) => ({ p, i, z, kind, ch: p[i], key: kind + p + i, lv }));
const ITEM = new Map(); for (const lv in BANK) for (const k of 'yx') for (const q of bank(lv, k)) if (!ITEM.has(q.key)) ITEM.set(q.key, q);
try { load(localStorage.getItem('ziyin')); } catch (_) { load(); }
const shown = q => { const m = S.miss[q.key]; return m && m.w ? { ...q, p: m.w[0], i: m.w[1] } : q; }; // 錯字本裡：寫錯時的那個詞
function form(q) { // 這次用哪個詞考：還沒訂正＝寫錯的那個詞；其他每出一次就換一個詞（低年級不換）
  const m = S.miss[q.key]; if (m && !m.n) return shown(q);
  const alt = q.lv === '1' ? [] : (ALT[q.ch + q.z] || '').split(' ').filter(p => p && p !== q.p).map(p => [p, p.indexOf(q.ch)]), all = [[q.p, q.i], ...alt], old = m && m.w ? m.w[0] : ''; let k = (S.seen[q.key] || 0) % all.length; if (all[k][0] === old) k = (k + 1) % all.length;
  return { ...q, p: all[k][0], i: all[k][1] };
}
const saw = q => { S.seen[q.key] = (S.seen[q.key] || 0) + 1; S.at[q.key] = ++S.tick; };
const clash = (a, b) => a.ch === b.ch || a.p === b.p || a.kind === 'x' && (b.p.includes(a.ch) || a.p.includes(b.ch)); // 兩題不能放同一局：考同一個字、同一個詞，或一題的詞裡看得到另一題的答案
function pick(kind, n, skip = new Set()) { // 平均出：出過最少次的先出；寫錯過的每 5 題最多夾 1 題，而且離上次至少隔 20 題。skip＝剛出過的
  const all = bank(S.lv, kind).filter(q => !skip.has(q.key)), ago = q => S.tick - (S.at[q.key] ?? -999);
  const got = [], take = (L, max) => { const wait = []; for (const q of L) { if (got.length >= max) break; const f = form(q); got.some(g => clash(f, g)) ? wait.push(f) : got.push(f); } return wait; };
  take(all.filter(q => S.miss[q.key] && ago(q) >= 20).sort((a, b) => ago(b) - ago(a)), Math.max(1, n / 5 | 0)); const old = got.slice(), has = new Set(old.map(q => q.key));
  const wait = take(all.filter(q => !has.has(q.key)).map(q => [(S.seen[q.key] || 0) + Math.random() * .9 + (ago(q) < 20 ? 50 : 0), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]), n); // 會互相露答案的先跳過，題數不夠才補回來
  const rest = got.concat(wait.slice(0, n - got.length)).slice(old.length);
  const gap = Math.ceil(n / (old.length || 1)), out = shuffle(rest); old.forEach((q, i) => out.splice(Math.min(out.length, i * gap + 1 + (Math.random() * (gap - 1) | 0)), 0, q)); return out.slice(0, n);
}
function mark(q, ok, fixing) { // 寫錯進錯字本；要隔天再寫對一次才算過關
  const t = day(), m = S.miss[q.key], g = S.log[t] ??= [0, 0]; saw(q); g[1]++; if (ok) g[0]++;
  if (!ok) S.miss[q.key] = { n: 0, d: t, t, w: [q.p, q.i] }; else if (m && m.d <= t && (fixing || m.t !== t)) { if (m.n) { delete S.miss[q.key]; S.won++; } else Object.assign(m, { n: 1, d: day(1) }); }
  save();
}

/* ---------- 每天的練習：注音一局、國字一局、訂正，三件做完蓋一個章 ---------- */
const dueQ = () => { const t = day(); return Object.keys(S.miss).filter(k => S.miss[k].d <= t && ITEM.has(k)).map(k => form(ITEM.get(k))); };
const todo = () => { const d = S.done[day()] || {}; return [!d.y && '注音', !d.x && '國字', dueQ().length && '訂正'].filter(Boolean); };
function checkDay(kind) { // 回傳 true＝剛剛蓋了今天的章
  const t = day(); if (kind) (S.done[t] ??= {})[kind] = 1;
  const d = S.done[t], now = d && d.y && d.x && !dueQ().length && !(t in S.stamp); if (now) S.stamp[t] = Object.keys(S.stamp).length % 6; save(); return !!now;
}
const streak = () => { let n = 0, i = day() in S.stamp ? 0 : -1; while (day(i) in S.stamp) { n++; i--; } return n; };
const rate = from => { let a = 0, b = 0; for (let i = from; i > from - 7; i--) { const g = S.log[day(i)]; if (g) { a += g[0]; b += g[1]; } } return b ? Math.round(a / b * 100) : null; }; // 連續 7 天一次就對幾成
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }
