// 手寫判字：一筆一筆比位置和走向，再跟「長得最像的別字」比，像別字就不算對。
// 資料：CHARS[字] = { m: 筆畫中線, near: [[別字, 筆畫中線], …] }，座標 0–99，y 向下，每筆 7 點
const NP = 7;
function even(s, n = NP) {
  const d = [0]; for (let i = 1; i < s.length; i++) d.push(d[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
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
  const P = []; for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) { let s = 0; for (let k = 0; k < NP; k++) s += Math.hypot(A[i][k][0] - B[j][k][0], A[i][k][1] - B[j][k][1]); P.push([s / NP, i, j]); }
  P.sort((p, q) => p[0] - q[0]); const a = new Set(), b = new Set(); let sum = 0;
  for (const [d, i, j] of P) if (!a.has(i) && !b.has(j)) { a.add(i); b.add(j); sum += Math.min(d, .35); }
  return (sum + .35 * Math.abs(A.length - B.length)) / Math.max(A.length, B.length);
}
const joined = (m, i) => [...m.slice(0, i), [...m[i], ...m[i + 1]], ...m.slice(i + 2)];
function score(st, ref) { // 筆數差一筆時，試試看是不是兩筆連著寫
  const A = norm(st), B = norm(ref), d = A.length - B.length; let best = dist(A, B);
  if (d === -1) for (let i = 0; i < ref.length - 1; i++) best = Math.min(best, dist(A, norm(joined(ref, i))) + .012);
  if (d === 1) for (let i = 0; i < st.length - 1; i++) best = Math.min(best, dist(norm(joined(st, i)), B) + .012);
  return best;
}
const less = (m, i) => m.filter((_, j) => j !== i);
const least = (n, f) => { let b = 9; for (let i = 0; i < n; i++) b = Math.min(b, f(i)); return b; };
function miscount(st, c) { // 差一筆：是連筆，還是真的漏寫、多寫？c.n＝教育部的筆畫數（跟筆畫資料不同時才有）
  const d = st.length - c.m.length, std = c.n || c.m.length; if (!d || st.length === std) return '';
  const A = norm(st), B = norm(c.m);
  if (d === -1) return least(c.m.length, i => dist(A, norm(less(c.m, i)))) < least(c.m.length - 1, i => dist(A, norm(joined(c.m, i)))) ? '少一筆' : '';
  if (d === 1) return least(st.length, i => dist(norm(less(st, i)), B)) < least(st.length - 1, i => dist(norm(joined(st, i)), B)) ? '多一筆' : '';
  return '';
}
function judge(strokes, c, LIM = .115, EDGE = .008) { // c = CHARS[字]
  const st = strokes.filter(s => s.length); if (!st.length || Math.abs(st.length - c.m.length) > 2) return { ok: false, s: 1 };
  const s = score(st, c.m); if (s >= LIM) return { ok: false, s };
  for (const [w, m] of c.near || []) if (score(st, m) < s - EDGE) return { ok: false, s, like: w };
  const why = miscount(st, c); return { ok: !why, s, why };
}
if (typeof module !== 'undefined') module.exports = { even, norm, dist, score, judge, NP };
