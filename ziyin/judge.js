// 手寫判字：一筆一筆比位置和走向，再跟「長得最像的別字」比，像別字就不算對。
// 資料：CHARS[字] = { m: 筆畫中線, near: [[別字, 筆畫中線], …] }，座標 0–99，y 向下，每筆 7 點
const NP = 7, len = (x, y) => Math.sqrt(x * x + y * y); // Math.hypot 慢好幾倍
function even(s, n = NP) {
  const d = [0]; for (let i = 1; i < s.length; i++) d.push(d[i - 1] + len(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
  const L = d[d.length - 1] || 1, out = []; let j = 0;
  for (let k = 0; k < n; k++) { const t = L * k / (n - 1); while (j < s.length - 2 && d[j + 1] < t) j++; const a = s[j], b = s[j + 1] || a, w = Math.min(1, Math.max(0, (t - d[j]) / ((d[j + 1] - d[j]) || 1))); out.push([a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]); }
  return out;
}
function norm(st) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const s of st) for (const p of s) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const w = x1 - x0, h = y1 - y0, m = Math.max(w, h) || 1, sx = Math.max(w, m * .35), sy = Math.max(h, m * .35), ox = (sx - w) / 2, oy = (sy - h) / 2;
  return st.map(s => even(s.map(p => [(p[0] - x0 + ox) / sx, (p[1] - y0 + oy) / sy])));
}
function dist(A, B) { // 兩組筆畫的平均距離，越小越像
  const P = []; for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) { let s = 0; for (let k = 0; k < NP; k++) s += len(A[i][k][0] - B[j][k][0], A[i][k][1] - B[j][k][1]); P.push([s / NP, i, j]); }
  P.sort((p, q) => p[0] - q[0]); const a = new Set(), b = new Set(); let sum = 0;
  for (const [d, i, j] of P) if (!a.has(i) && !b.has(j)) { a.add(i); b.add(j); sum += Math.min(d, .35); }
  return (sum + .35 * Math.abs(A.length - B.length)) / Math.max(A.length, B.length);
}
const memo = f => { const M = new WeakMap(); return m => { let v = M.get(m); if (!v) M.set(m, v = f(m)); return v; }; }, refN = memo(norm), refC = memo(m => cloud(m)), refJ = memo(m => m.slice(1).map((_, i) => norm(joined(m, i)))), refL = memo(m => m.map((_, i) => norm(less(m, i)))); // 標準字整理過就記住
const joined = (m, i) => [...m.slice(0, i), [...m[i], ...m[i + 1]], ...m.slice(i + 2)];
// 筆數不一樣時，把相鄰兩筆接起來比（最多接 3 次）：小朋友常常兩三筆連著寫
function joinBest(m, other, k, isRef) { let best = 9, k0 = !isRef; while (k-- > 0 && m.length > 1) { let t = 9, at = 0; for (let i = 0; i < m.length - 1; i++) { const d = dist(k0 ? norm(joined(m, i)) : refJ(m)[i], other); if (d < t) { t = d; at = i; } } m = joined(m, at); best = t; k0 = true; } return best; }
function score(st, ref, A = norm(st)) {
  const B = refN(ref), d = A.length - B.length; let best = dist(A, B);
  if (d < 0 && d >= -3) best = Math.min(best, joinBest(ref, A, -d, true) - .01 * d); // 每接一次加一點點
  if (d > 0 && d <= 2) best = Math.min(best, joinBest(st, B, d) + .01 * d);
  return best;
}
const less = (m, i) => m.filter((_, j) => j !== i);
const least = (n, f) => { let b = 9; for (let i = 0; i < n; i++) b = Math.min(b, f(i)); return b; };
function miscount(st, c, GAP) { // 差一筆：是連筆，還是真的漏寫、多寫？c.n＝教育部的筆畫數（跟筆畫資料不同時才有）
  const d = st.length - c.m.length, std = c.n || c.m.length; if (!d || d > 0 && st.length === std) return '';
  const A = norm(st), B = refN(c.m); // c.opt＝標準字本來就沒有的那一點（流、疏、毓上面那點）
  if (d === -1 && c.opt !== undefined && least(c.m.length, i => dist(A, refL(c.m)[i])) === dist(A, refL(c.m)[c.opt])) return '';
  if (d === -1) return least(c.m.length, i => i === c.opt ? 9 : dist(A, refL(c.m)[i])) < joinBest(c.m, A, 1, true) - GAP ? '少一筆' : '';
  if (d === 1) return least(st.length, i => dist(norm(less(st, i)), B)) < joinBest(st, B, 1) - GAP ? '多一筆' : '';
  return '';
}
// 第二種看法：不管分幾筆，整個字當成一團點來比（位置＋走向），很連、很草的字靠這個過
function cloud(st) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, L = 0; for (const s of st) s.forEach((p, i) => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); if (i) L += len(p[0] - s[i - 1][0], p[1] - s[i - 1][1]); });
  const w = x1 - x0, h = y1 - y0, m = Math.max(w, h) || 1, sx = Math.max(w, m * .35), sy = Math.max(h, m * .35), out = [];
  for (const s of st) { let l = 0; for (let i = 1; i < s.length; i++) l += len(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); const n = Math.max(3, Math.round(l / (L || 1) * 90)), e = even(s, n); e.forEach((p, i) => { const a = e[Math.max(0, i - 1)], b = e[Math.min(n - 1, i + 1)], t = Math.atan2(b[1] - a[1], b[0] - a[0]); out.push([(p[0] - (x0 + x1) / 2) / sx + .5, (p[1] - (y0 + y1) / 2) / sy + .5, Math.cos(2 * t), Math.sin(2 * t)]); }); }
  return out;
}
function cdist(A, B, cap = 9) { // 兩邊互找最近的點，取平均；走向不同要加分。已經超過 cap 就不用再算
  const one = (P, Q) => { let s = 0; const top = cap * P.length; for (const p of P) { let m = 9; for (const q of Q) { const x = p[0] - q[0], y = p[1] - q[1]; if (x >= m || -x >= m || y >= m || -y >= m) continue; const d = len(x, y) + .045 * (1 - p[2] * q[2] - p[3] * q[3]); if (d < m) m = d; } s += Math.min(m, .25); if (s >= top) return cap; } return s / P.length; };
  const a = one(A, B); return a >= cap ? cap : Math.max(a, one(B, A));
}
function judge(strokes, c, LIM = .17, EDGE = .014, GAP = .003, CL = .08, CE = .012, FEW = -2) { // c = CHARS[字]
  const st = strokes.filter(s => s.length); if (!st.length) return { ok: false, s: 1 };
  const A = norm(st), d = st.length - c.m.length, s = d >= -3 && d <= 2 ? score(st, c.m, A) : 1;
  const like = s < LIM && (c.near || []).find(([, m]) => { const e = st.length - m.length; return !((e < -3 || e > 2) && .35 * Math.abs(e) / Math.max(st.length, m.length) >= s - EDGE) && score(st, m, A) < s - EDGE; }), why = s < LIM && !like ? miscount(st, c, GAP) : '';
  if (s < LIM && !like && !why) return { ok: true, s };
  if (why || like || d > FEW) return { ok: false, s, why, like: like && like[0] }; // 已經看出漏一筆、像別字，就不再給第二次機會；整團比只留給連很多筆的字
  const P = cloud(st), v = cdist(P, refC(c.m), CL); if (v < CL && !(c.near || []).some(([, m]) => cdist(P, refC(m), v - CE) < v - CE)) return { ok: true, s, v };
  return { ok: false, s, v };
}
if (typeof module !== 'undefined') module.exports = { even, norm, dist, score, judge, NP, cloud, cdist };
