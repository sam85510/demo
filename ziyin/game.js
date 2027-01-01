// 字音字形小遊戲：輸入（注音鍵盤、手寫格）、四種玩法、首頁。出題和紀錄在 rules.js
const $ = (s, r = document) => r.querySelector(s);
const el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
/* ---------- 筆畫和詞意比較大，首頁出來以後才在背景載 ---------- */
const VER = document.currentScript.src.split('?')[1] || ''; let inkP; const ink = () => inkP ??= new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'strokes.js?' + VER; e.onload = ok; e.onerror = () => { inkP = null; e.remove(); no(); }; document.head.append(e); });
const mean = q => typeof MEAN !== 'undefined' && MEAN[q.p] || '';

/* ---------- 聲音 ---------- */
let AC; const tone = (f, t = 0, d = .12, type = 'square', v = .05, to) => { if (!S.snd) return; try { AC ??= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(v * 2.2, s); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g).connect(AC.destination); o.start(s); o.stop(s + d); } catch (_) { } };
let MU; const bgm = id => { if (MU) MU.stop(); bgm.id = id; if (!id || !S.snd || !S.bgm) return; try { AC ??= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume(); MU ??= makeMusic(AC, AC.destination); MU.play(id); } catch (_) { } };
document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); });
const sfx = { key: () => tone(520, 0, .05, 'triangle', .05), good: () => { tone(660); tone(880, .09); tone(1175, .18, .2); }, bad: () => tone(240, 0, .3, 'sawtooth', .035, 110), splash: () => { tone(900, 0, .25, 'triangle', .08, 160); tone(300, .05, .25, 'sine', .08, 90); }, win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .22, 'square', .05)) };

/* ---------- 注音 ---------- */
const TONE = 'ˊˇˋ˙ˉ', KEYROWS = ['ㄅㄉˇˋㄓˊ˙ㄚㄞㄢㄦ', 'ㄆㄊㄍㄐㄔㄗㄧㄛㄟㄣ', 'ㄇㄋㄎㄑㄕㄘㄨㄜㄠㄤ', 'ㄈㄌㄏㄒㄖㄙㄩㄝㄡㄥ'];
const PC = Object.fromEntries([...'1qaz2wsxedcrfv5tgbyhnujm8ik,9ol.0p;/-'].map((k, i) => [k, 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ'[i]])); Object.assign(PC, { 3: 'ˇ', 4: 'ˋ', 6: 'ˊ', 7: '˙' });
function zy(s) { // 直排注音，聲調在右邊，輕聲在上面
  const t = [...s].find(c => TONE.includes(c)) || '', b = [...s].filter(c => !TONE.includes(c));
  return `<span class="zy n${b.length + (t === '˙' ? 1 : 0)}">${t === '˙' ? '<i class="dot">˙</i>' : ''}<span>${b.map(c => `<i>${c}</i>`).join('')}</span>${t && !'˙ˉ'.includes(t) ? `<em>${t}</em>` : ''}</span>`;
}
const same = (a, b) => a.replace('ˉ', '') === b.replace('ˉ', ''), bare = a => a.replace(/[ˊˇˋ˙ˉ]/g, ''), tail = a => bare(a).replace('ㄥ', 'ㄣ');
const phrase = (q, typed = '', shown = false) => [...q.p].map((c, i) => i !== q.i ? q.kind === 'x' && c === q.ch && !shown ? `<b class="hole twin">${zy(q.z)}</b>` : `<b>${c}</b>` : q.kind === 'y' ? `<b class="t">${c}</b><span class="slot">${typed ? zy(typed) : ''}</span>` : `<b class="t hole">${shown ? c : zy(q.z)}</b>`).join('');

/* ---------- 注音鍵盤：打錯可以刪，按「打好了」才送出；一聲不用按聲調 ---------- */
function makeKeys(host, onSend, onKey) {
  const k = el('keys', KEYROWS.map(r => `<div>${[...r].map(c => `<button type="button" data-k="${c}"${TONE.includes(c) ? ' class="tone"' : ''}>${c}</button>`).join('')}</div>`).join('') + '<div class="act"><button type="button" class="del" data-k="<" disabled>刪掉</button><button type="button" class="tone wide" data-k=">" disabled>打好了</button></div>');
  let base = '', tone = '', on = true; const say = () => { const none = !on || !base && !tone; $('.del', k).disabled = none; $('.wide', k).disabled = !on || !base; };
  const press = c => {
    if (!on || (c === '<' ? !base && !tone : c === '>' ? !base : TONE.includes(c) ? !base : base.length >= 3)) return;
    const b = $(`[data-k="${c}"]`, k); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); sfx.key();
    if (c === '>') { on = false; say(); return onSend(base + tone); }
    if (c === '<') { if (tone) tone = ''; else base = base.slice(0, -1); } else if (TONE.includes(c)) tone = c; else base += c;
    say(); onKey(base + tone);
  };
  let hold = null, pid = null; const lit = b => { if (hold) hold.classList.remove('hold'); hold = b; if (b) b.classList.add('hold'); }, at = e => { const b = document.elementFromPoint(e.clientX, e.clientY), t = b && b.closest('[data-k]'); return t && k.contains(t) ? t : hold; };
  const drop = () => { const b = hold; lit(null); pid = null; if (b) press(b.dataset.k); };
  k.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); drop(); if (!on) return; pid = e.pointerId; lit(b); try { k.setPointerCapture(pid); } catch (_) { } }); // 按下放大給看，滑到對的鍵放開才算
  k.addEventListener('pointermove', e => { if (hold && e.pointerId === pid) { const b = at(e); if (b !== hold) lit(b); } });
  k.addEventListener('pointerup', e => { if (e.pointerId === pid) drop(); }); k.addEventListener('pointercancel', e => { if (e.pointerId === pid) { lit(null); pid = null; } });
  const kd = e => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; const c = { Backspace: '<', Enter: '>', ' ': '>' }[e.key] || PC[e.key.toLowerCase()]; if (c && !$('.over')) { e.preventDefault(); press(c); } };
  addEventListener('keydown', kd); host.classList.remove('big'); host.replaceChildren(k);
  return { reset() { base = tone = ''; on = true; say(); onKey(''); }, again() { tone = ''; on = true; say(); onKey(base); }, lock() { on = false; say(); }, off() { removeEventListener('keydown', kd); } };
}

/* ---------- 手寫格：可以退一筆、重寫，寫好了才送出 ---------- */
function makePad(host, onSend) {
  const w = el('padwrap', '<div class="pad"><canvas></canvas><div class="ans"></div></div><div class="acts"><button type="button" class="undo" data-u="1" disabled>退一筆</button><button type="button" class="undo" data-u="0" disabled>重寫</button><button type="button" class="send" disabled>寫好了</button></div>'); host.replaceChildren(w);
  host.classList.add('big'); const c = $('canvas', w), x = c.getContext('2d'), ans = $('.ans', w), btns = [...w.querySelectorAll('button')], say = () => btns.forEach(b => b.disabled = !on || !st.length);
  let st = [], on = true, cur = null, id = null, color = '';
  const draw = () => {
    const k = c.width / (c.clientWidth || 1); x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, 9999, 9999);
    x.lineCap = x.lineJoin = 'round'; x.lineWidth = Math.max(5, c.clientWidth / 24); x.strokeStyle = color ||= getComputedStyle(c).color;
    for (const s of st) { if (!s.length) continue; x.beginPath(); x.moveTo(...s[0]); for (let i = 1; i < s.length - 1; i++) x.quadraticCurveTo(...s[i], (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2); if (s.length > 1) x.lineTo(...s[s.length - 1]); else x.lineTo(s[0][0] + .1, s[0][1]); x.stroke(); }
  };
  const size = () => { const r = c.clientWidth, d = Math.min(3, devicePixelRatio || 1), n = Math.round(r * d); if (r && c.width !== n) { const old = c._r; if (old && old !== r) st.forEach(s => s.forEach(p => { p[0] *= r / old; p[1] *= r / old; })); c._r = r; c.width = c.height = n; draw(); } };
  const ro = new ResizeObserver(size); ro.observe(c);
  c.addEventListener('pointerdown', e => { if (!on || cur) return; e.preventDefault(); size(); id = e.pointerId; try { c.setPointerCapture(id); } catch (_) { } cur = [[e.offsetX, e.offsetY]]; st.push(cur); say(); draw(); });
  c.addEventListener('pointermove', e => { if (!cur || e.pointerId !== id) return; const n = cur.push([e.offsetX, e.offsetY]), [p, q, z] = [cur[n - 3] || cur[0], cur[n - 2], cur[n - 1]], m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; x.beginPath(); x.moveTo(...(n > 2 ? m(p, q) : p)); x.quadraticCurveTo(...q, ...m(q, z)); x.stroke(); }); // 只補畫新的一小段
  const up = e => { if (cur && e.pointerId === id) { cur = null; draw(); } }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !on || !st.length) return; cur = null; if (b.dataset.u) { st = +b.dataset.u ? st.slice(0, -1) : []; say(); draw(); return sfx.key(); } on = false; say(); onSend(st); });
  return {
    reset(trace = '') { st = []; on = true; cur = null; say(); ans.textContent = trace; w.className = 'padwrap' + (trace ? ' trace' : ''); size(); draw(); }, lock() { on = false; cur = null; say(); },
    show(ch, ok) { ans.textContent = ch; w.className = 'padwrap ' + (ok ? 'ok' : 'no'); }, off() { ro.disconnect(); },
    put(m) { const k = (c.clientWidth || 1) / 99; st = m.map(s => s.map(p => [p[0] * k, p[1] * k])); size(); draw(); }, pic: () => { const r = c.clientWidth || 1; return `<svg viewBox="0 0 ${r} ${r}" aria-hidden="true">${st.map(s => `<polyline points="${s.map(p => p.map(v => v.toFixed(0)).join(',')).join(' ')}"/>`).join('')}</svg>`; }
  };
}

/* ---------- 四種玩法 ---------- */
const GAMES = {
  monster: { name: '水球打壞人', kind: 'y', line: '打對注音，丟水球', n: 10, ns: [10, 20, 30, 50, 0], tip: '看國字，打注音，打好了就丟水球<br>一聲不用按聲調' },
  race: { name: '超越昨天', kind: 'y', line: '打得越快，衝得越遠', n: 10, ns: [10, 20, 30, 50, 0], tip: '看國字，打注音，答錯加 5 秒<br>一聲不用按聲調' },
  market: { name: '夜市修招牌', kind: 'x', line: '寫對國字，招牌就亮', n: 6, ns: [6, 12, 30, 60, 0], tip: '看注音，寫國字<br>寫對一個，招牌亮一個' },
  fix: { name: '訂正挑戰', kind: 'mix', line: '', n: 10, tip: '寫錯的字被大壞人抓走了<br>一個一個訂正，把他潑走' },
  sumo: { name: '推推擂台', kind: 'x', line: '先寫對，就推對方一步', n: 15, ns: [3, 10, 20, 30, 0], tip: '看注音，寫國字<br>先寫對，就推對方一步' }
};
let stopNow = null;
function play(id, again) { // again＝只是換題數，音樂不要重來
  if (stopNow) stopNow(again); const g = GAMES[id], host = $('#host'); document.body.dataset.g = id === 'fix' ? 'monster' : id; document.body.classList.add('playing');
  let dead = false, raf = 0; const timers = new Set(), ins = [];
  const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) f(); }, ms); timers.add(t); return t; };
  const loop = f => { cancelAnimationFrame(raf); const go = t => { if (dead) return; if (f(t) !== false) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); };
  stopNow = keep => { dead = true; if (!keep) bgm(''); cancelAnimationFrame(raf); timers.forEach(clearTimeout); ins.forEach(p => p.off()); stopNow = null; };
  const top = el('bar', `<button type="button" class="back">回首頁</button><strong>${g.name}</strong><span class="cnt"></span><button type="button" class="mus" aria-label="音樂"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="6.500" cy="18" rx="3" ry="2.600" fill="currentColor"/><ellipse cx="17.500" cy="16" rx="3" ry="2.600" fill="currentColor"/><path class="off" d="M3 3l18 18" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg></button>`), root = el('game g-' + (id === 'fix' ? 'monster' : id) + (again ? ' still' : '')); host.replaceChildren(top, root);
  const back = $('.back', top), setQuit = f => { env.quit = f; back.textContent = f ? '結束' : '回首頁'; }; back.addEventListener('click', () => env.quit ? env.quit() : home()); const mus = $('.mus', top), ms = () => mus.setAttribute('aria-pressed', !!(S.bgm && S.snd)); ms(); mus.addEventListener('click', () => { if (S.bgm && S.snd) S.bgm = 0; else S.bgm = S.snd = 1; save(); ms(); bgm(id); }); if (!again) bgm(id); const cnt = $('.cnt', top), wrongs = [];
  const miss = (q, pic, typed) => { if (!wrongs.some(w => w.q.key === q.key)) wrongs.push({ q, pic, typed }); };
  const cover = (title, body, btns, first) => {
    const o = el('over' + (first ? ' first' : ''), `<div class="card"><h3>${title}</h3>${body}<div class="btns">${btns.map((b, i) => `<button type="button" class="go${i && !first ? ' alt' : ''}">${b[0]}</button>`).join('')}</div></div>`); root.append(o);
    o.querySelectorAll('.go').forEach((b, i) => b.addEventListener('click', () => { if (o.classList.contains('bye')) return; o.classList.add('bye'); later(() => { o.remove(); btns[i][1](); }, 180); })); return o;
  };
  const n = g.ns && g.ns.includes(S.qn[id]) ? S.qn[id] : g.ns ? g.ns[0] : g.n;
  const start = list => { // 開始畫面：先選幾題。寫國字要等筆畫載好
    const wait = f => () => { if (g.kind === 'y' || typeof CHARS !== 'undefined') return f(); cnt.textContent = '讀取中'; ink().then(() => { if (!dead) f(); }, () => { if (!dead) cover('網路斷了', '<p>連上網路再試一次</p>', [['再試一次', () => play(id, true)], ['回首頁', home]]); }); }, btns = list.map(([t, f]) => [t, wait(f)]);
    const label = v => v ? id === 'sumo' && v === 3 ? '先推 3 步' : v + ' 題' : '一直挑戰';
    const o = cover(g.name, `<p>${g.tip}</p>` + (g.ns ? `<div class="ns" role="group" aria-label="要挑戰幾題">${g.ns.map(v => `<button type="button" data-n="${v}" aria-pressed="${v === n}">${label(v)}</button>`).join('')}</div>` : '') + (id === 'monster' || id === 'sumo' ? `<button type="button" class="slow" role="switch" aria-checked="${!!S.slow}">慢慢來<i></i></button>` : ''), btns, true);
    o.addEventListener('click', e => { const z = e.target.closest('.slow'); if (z) { S.slow = S.slow ? 0 : 1; save(); sfx.key(); return z.setAttribute('aria-checked', !!S.slow); } const b = e.target.closest('[data-n]'); if (!b || +b.dataset.n === n || o.classList.contains('bye')) return; S.qn[id] = +b.dataset.n; save(); sfx.key(); play(id, true); });
  };
  const finish = (title, body, win, enough = true) => { // 結束：列出寫錯的字；手寫判錯可以自己翻案
    setQuit(null); const stamped = checkDay(g.kind === 'mix' || !enough ? '' : g.kind), left = todo(), due = dueQ().length; if (MU) MU.duck(true); if (win || stamped) sfx.win();
    body += stamped ? `<div class="stamped"><i>${sticker(S.stamp[day()])}</i><p>今天完成，蓋章<br>可以休息了</p></div>` : left.length ? `<p class="left">今天還有：${left.join('、')}</p>` : '';
    const list = wrongs.length ? `<div class="wrongs">${wrongs.map((w, i) => `<div class="w"><div class="wt">${row(w.q)}</div>${w.typed ? `<span class="you">你打${zy(w.typed)}</span>` : ''}${w.pic ? `<span class="mine">${w.pic}</span><button type="button" data-i="${i}">我寫對了</button>` : ''}</div>`).join('')}</div>` : '';
    const o = cover(title, body + list, [...(due ? [[`訂正 ${Math.min(10, due)} 個字`, () => play('fix')]] : []), ...(id === 'fix' ? [] : [['再玩一次', () => play(id)]]), ['回首頁', home]]);
    o.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; delete S.miss[wrongs[b.dataset.i].q.key]; const l = S.log[day()]; if (l && l[0] < l[1]) l[0]++; save(); b.closest('.w').remove(); });
  };
  const env = { id, n, inf: !!g.ns && n === 0, start, setQuit, quit: null, g, root, cnt, later, loop, cover, finish, miss, ins, wrongs };
  id === 'sumo' ? sumo(env) : solo(id, env);
}

const row = q => `<p>${phrase(q, q.z, true)}${q.kind === 'x' ? zy(q.z) : ''}</p>${mean(q) ? `<small>${mean(q)}</small>` : ''}`; // 錯字的一列

function solo(id, env) {
  const { g, root, cnt, later, loop, finish, miss, ins, n, inf, start, setQuit } = env;
  root.innerHTML = '<div class="stage"><div class="back"></div><div class="actors"></div><div class="hud"><span class="l"></span><span class="r"></span></div><div class="board"></div><div class="fx"></div><p class="mean"></p></div><div class="tray"></div>';
  const back = $('.back', root), act = $('.actors', root), board = $('.board', root), fx = $('.fx', root), tray = $('.tray', root), L = $('.hud .l', root), R = $('.hud .r', root), M = $('.mean', root);
  const pop = (t, c = '', ms = 1100) => { const p = el('pop ' + c, t); fx.append(p); later(() => p.remove(), ms); };
  const mix = g.kind === 'mix', list = mix ? shuffle(dueQ()).slice(0, g.n) : pick(g.kind, n || 10), N = inf ? Infinity : list.length; let k = 0, good = 0, did = 0, run = 0, top = 0, ended = false, q = list[0], busy = true, tries = 0, input; const again = new Set();
  const H = hooks[id]({ back, act, board, L, R, pop, later, loop, root, N, inf, answer: ok => answer(ok), state: () => ({ k, good, q, busy, list, run }) });
  const use = kind => { if (input && input.kind === kind) return; if (input) { input.off(); ins.splice(ins.indexOf(input), 1); } input = kind === 'y' ? makeKeys(tray, s => answer(same(s, q.z), s), s => { if (!busy || s) board.innerHTML = phrase(q, s); H.type && H.type(s); }) : makePad(tray, st => answer(judge(st, CHARS[q.ch]).ok)); input.kind = kind; input.lock(); ins.push(input); };
  use(q.kind);
  function ask() { q = list[k]; use(q.kind); busy = false; tries = 0; board.className = 'board in kind-' + q.kind; void board.offsetWidth; show(); H.ask(q, k); }
  function show() { board.classList.remove('ok', 'no'); board.innerHTML = phrase(q); M.textContent = ''; input.reset(q.kind === 'x' && tries > (S.lv === '1' ? 0 : 1) ? q.ch : ''); // 第三次（低年級第二次）給淡淡的字照著描
    cnt.textContent = inf ? `第 ${k + 1} 題` : k < N ? `${k + 1}／${N}` : `補考 ${k - N + 1}／${list.length - N}`; }
  const first = (ok, typed) => { // 每題第一次作答才算分；寫錯的記下來，水球和訂正最後補考一次
    const re = again.has(q.key); if (!re) { did++; if (ok) good++; } run = ok ? run + 1 : 0; top = Math.max(top, run); mark(q, ok, mix);
    if (mix && !ok && re) { S.miss[q.key].d = day(1); save(); } if (!ok && !mix) miss(q, q.kind === 'x' ? input.pic() : '', typed); if (!ok && H.requeue && !inf && !re) { again.add(q.key); list.push(q); }
  };
  let skip = null, t0 = 0; root.addEventListener('pointerdown', () => { if (skip && performance.now() - t0 > 600) skip(); }); // 看完了點一下就下一題
  function answer(ok, typed = '') {
    if (busy || ended) return; tries++; if (tries === 1) first(ok, typed); ok ? sfx.good() : sfx.bad();
    if (!ok && tries === 1 && typed && tail(typed) === tail(q.z)) { input.again(); return pop(bare(typed) === bare(q.z) ? '聲調再想想' : '尾音再想想', 'note', 1600); } // 只錯聲調、或ㄣㄥ搞混：提醒一次，再給一次機會
    busy = true; input.lock(); if (q.kind === 'x') input.show(q.ch, ok); board.classList.add(ok ? 'ok' : 'no');
    later(() => { board.innerHTML = phrase(q, q.z, true); if (!ok || id !== 'race') M.textContent = mean(q); }, ok ? 0 : 350);
    ok ? H.right(q, k) : H.wrong(q, k); t0 = performance.now();
    const t = later(skip = () => {
      clearTimeout(t); skip = null; if (ended) return; fx.replaceChildren();
      if (!ok && H.repeat && tries < 3) { busy = false; show(); return; }
      k++; if (inf && k >= list.length) list.push(...pick(g.kind, 10, new Set(list.slice(-15).map(a => a.key)))); if (k < list.length) ask(); else { ended = true; const r = H.end(good, N); finish(r.title, r.body, r.win); }
    }, ok ? H.okMs || 1400 : H.noMs || 2300);
  }
  const quit = () => { // 「結束」：一直挑戰、或題數選多了想先停
    if (ended) return; if (!did) return home(); ended = busy = true; input.lock(); H.halt && H.halt(); let rec = '';
    if (inf) { const key = id + S.lv, old = S.best[key] || 0; if (top > old) { S.best[key] = top; save(); } rec = top > old && old ? '，破紀錄' : old > top ? `，最高 ${old} 題` : ''; }
    finish(inf ? `挑戰 ${did} 題` : '先到這裡', `<p>一次就對 ${good}／${did}</p><p>最多連對 ${top} 題${rec}</p>${H.more ? H.more() : ''}`, did >= g.n, did >= g.n);
  };
  H.init(); cnt.textContent = inf ? '' : `1／${N}`; start([['開始', () => { if (!mix && n !== g.n) setQuit(quit); H.start && H.start(); ask(); }]]);
}

const hooks = {
  fix: env => hooks.monster(env, true),
  monster({ back, L, R, pop, loop, answer, state, N, inf }, boss) { // 每按一個注音水球就變大，按「打好了」丟出去
    const c = document.createElement('canvas'); c.width = 130; c.height = 160; c.className = 'bg px'; back.append(c);
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const bg = pixelBg(), hero = sprite('hero'), COL = [['m1', '#3b7d4f', '#67b57d'], ['m2', '#6b46b8', '#e5484d'], ['m3', '#8d4b32', '#c47a52'], ['m2', '#2d4f8f', '#ffd23e'], ['m1', '#b5404f', '#e57a86'], ['m3', '#3f5f73', '#7fa3b8']], M = COL.map(a => sprite(...a));
    const HP = inf ? 0 : Math.max(3, Math.round(N * .3)); let m = null, hp = HP, hit = 0, shot = null, bits = [], t0 = 0, arm = 0, full = 0, run = false;
    const hud = () => { if (boss) { L.textContent = '大壞人'; R.innerHTML = `<i class="wet"><b style="width:${Math.min(1, hit / N) * 100}%"></b></i>`; return; } if (inf) L.textContent = `連對 ${state().run}`; else L.innerHTML = HP > 3 ? `<i class="hp ${hp ? 'on' : ''}"></i> ${hp}` : [0, 1, 2].map(i => `<i class="hp ${i < hp ? 'on' : ''}"></i>`).join(''); R.textContent = `趕跑 ${hit} 個`; };
    const ball = (bx, by, r) => { bx |= 0; by |= 0; x.fillStyle = '#1d1a33'; x.fillRect(bx - r - 1, by - r + 1, 2 * r + 2, 2 * r - 2); x.fillRect(bx - r + 1, by - r - 1, 2 * r - 2, 2 * r + 2); x.fillStyle = '#38a6ff'; x.fillRect(bx - r, by - r + 1, 2 * r, 2 * r - 2); x.fillRect(bx - r + 1, by - r, 2 * r - 2, 2 * r); x.fillStyle = '#d5f0ff'; x.fillRect(bx - r + 1, by - r + 1, Math.max(1, r - 2), Math.max(1, r - 2)); };
    const splash = (sx, sy, n) => { for (let i = 0; i < n; i++) bits.push({ x: sx, y: sy, vx: (Math.random() - .5) * 110, vy: -Math.random() * 100, l: .5 + Math.random() * .5, c: ['#38a6ff', '#9bdcff', '#fff'][i % 3] }); };
    const draw = t => {
      const dt = Math.min(.05, (t - (t0 || t)) / 1000); t0 = t; x.drawImage(bg, 0, 0); const bob = Math.floor(t / 300) % 2;
      x.drawImage(hero, 20 + (arm > 0 ? 3 : 0), 100 + bob, 32, 32 - bob); arm -= dt; if (full && !shot) ball(51, 118 - full + bob, 2 + full * 2);
      if (m) {
        const sz = m.boss ? 64 : m.big ? 46 : 32, gy = 132 - sz;
        if (m.st === 'walk' && run && !S.slow && !state().busy) { m.x -= dt * m.v; if (m.x < 52) { m.x = 52; answer(false); } }
        if (m.st === 'wet') { m.a += dt; if (boss && hit < N) { if (m.a > .7) m.st = 'idle'; } else if (m.a > .35) { m.x += dt * 95; if (Math.random() < .5) splash(m.x + 6, 124, 1); } if (m.x > 134) m = null; }
        if (m && m.st === 'bite') { if (boss) { m.x = 62 + Math.sin(t / 30) * 3; if ((m.a += dt) > .6) { m.st = 'idle'; m.x = 62; } } else m.x += (40 - m.x) * dt * 6; }
        if (m) { const h = Math.abs(Math.sin(t / (m.st === 'wet' ? 70 : 190))) * 3, X = Math.round(m.x + (m.st === 'wet' && m.a < .35 ? Math.sin(t / 20) * 2 : 0)), Y = Math.round(gy - h); x.fillStyle = 'rgba(29,26,51,.3)'; x.fillRect(X + 4, 133, sz - 8, 2); x.drawImage(M[m.i], X, Y, sz, sz); if (m.st === 'wet' || boss && hit) { x.fillStyle = '#38a6ff'; [[.2, .1], [.55, .02], [.75, .2], [.35, .3], [.1, .5], [.85, .55], [.5, .8], [.25, .7], [.65, .65], [.4, .12]].slice(0, boss ? hit : 4).forEach(([a, b]) => x.fillRect(X + sz * a | 0, Y + sz * b | 0, 3, 5)); } }
      }
      if (shot) { shot.p += dt / .42; const ex = m ? m.x + 14 : 110, p = Math.min(1, shot.p); ball(52 + (ex - 52) * p, 112 - Math.sin(p * Math.PI) * 34, 6); if (p >= 1) { splash(ex, 112, 46); shot = null; if (m) { m.st = 'wet'; m.a = 0; } hit++; hud(); sfx.splash(); pop('中', 'dmg', 700); } }
      bits = bits.filter(b => { b.l -= dt; b.vy += 190 * dt; b.x += b.vx * dt; b.y += b.vy * dt; x.fillStyle = b.c; x.fillRect(b.x | 0, b.y | 0, 3, 3); return b.l > 0; });
    };
    return {
      requeue: true, repeat: boss, okMs: 1500, noMs: 3000, init() { hud(); m = boss ? { i: 1, x: 62, st: 'idle', boss } : { i: 0, x: 86, st: 'idle' }; loop(draw); }, start() { run = true; }, type(s) { full = Math.min(3, [...s].filter(a => !TONE.includes(a)).length); },
      ask(q, k) { full = 0; if (boss) return; const big = k % 10 === 9; m = { i: k % M.length, x: big ? 88 : 98, st: 'walk', big, v: { 1: 1.3, 97: 2.2 }[S.lv] || 2 }; }, right() { arm = .25; shot = { p: 0 }; full = 0; }, wrong() { if (m) { m.st = 'bite'; m.a = 0; } if (boss) { full = 0; return pop('看清楚，再寫一次', 'note', 2100); } if (full) splash(51, 112, 20); full = 0; const last = hp === 1; hp = Math.max(0, hp - 1); hud(); pop(last ? '撐不住了' : '被撞了', 'hurt'); }, more: () => `<p>趕跑 ${hit + (shot ? 1 : 0)} 個壞人</p>`,
      end: (gd, n) => boss ? { win: true, title: '大壞人跑掉了', body: `<p>訂正 ${n} 個字，一次就對 ${gd} 個</p><p>明天再寫對一次就過關</p>` } : ({ win: hp > 0, title: hp > 0 ? '城堡守住了' : `擋住 ${hit} 個壞人`, body: `${hp > 0 ? `<p>趕跑 ${hit} 個壞人</p>` : ''}<p>一次就對 ${gd}／${n}</p>` })
    };
  },

  race({ back, act, L, R, pop, loop, N, inf }) { // 對手是上一次玩同樣題數的自己；一直挑戰＝10 題一圈，跑贏了就換剛剛那圈當對手
    const M = inf ? 10 : N, rec = S.race[M === 10 ? S.lv : S.lv + '-' + M] ??= {}, today = day(), last = Object.keys(rec).filter(d => d < today).sort().pop(); let sp = last ? rec[last] : Array.from({ length: M }, (_, i) => (i + 1) * 9), goal = sp[sp.length - 1], who = !last ? '練習車' : last === day(-1) ? '昨天的我' : '上次的我';
    let me = 0, show = 0, t0 = 0, on = false, time = 0, mine = [], laps = 0, wins = 0, hits = 0; const END = .6;
    const gAt = t => { let i = 0; while (i < sp.length && sp[i] <= t) i++; if (i >= sp.length) return 1; const a = i ? sp[i - 1] : 0; return (i + (t - a) / (sp[i] - a || 1)) / sp.length; };
    const pos = () => { const gh = gAt(time); $('.me', act).style.transform = `translateX(${show * END * 100}cqw)`; $('.gh', act).style.transform = `translateX(${gh * END * 100}cqw)`; $('.tm', act.parentNode).style.left = 4 + show * 92 + '%'; $('.tg', act.parentNode).style.left = 4 + gh * 92 + '%'; };
    const clock = () => { L.innerHTML = `<b>${time.toFixed(1)}</b> 秒`; }, rival = () => { R.textContent = `${who} ${goal.toFixed(1)} 秒`; $('.gh small', act).textContent = who; };
    const step = () => { // 回傳 true＝剛跑完一圈
      mine.push(+time.toFixed(1)); me = mine.length / M; if (mine.length < M) return false; if (!inf) { on = false; back.classList.remove('run'); return false; }
      laps++; const win = hits >= 6 && time < goal; if (win) { wins++; sp = mine; goal = time; who = '剛剛的我'; rival(); } pop(win ? `第 ${laps} 圈贏了` : `第 ${laps} 圈跑完`, 'note', 1300); mine = []; me = show = hits = time = 0; return true;
    };
    return {
      okMs: 800, noMs: 1900, init() { back.innerHTML = raceScene(); act.innerHTML = `<div class="gh">${racer(true)}<small></small></div><div class="me">${racer(false)}</div>`; rival(); act.insertAdjacentHTML('afterend', '<div class="track"><i class="tg"></i><i class="tm"></i></div>'); clock(); pos(); },
      start() { on = true; t0 = performance.now(); back.classList.add('run'); loop(t => { if (on) time += Math.max(0, Math.min(1, (t - t0) / 1000)); t0 = t; show += (me - show) * .08; clock(); pos(); }); },
      ask() { }, right(q, k) { hits++; if (!step()) pop(burst(['咻', '衝', '轟'][k % 3]), 'boom', 750); }, wrong() { time += 5; if (!step()) pop(burst('+5', '#fff'), 'boom', 1300); },
      halt() { on = false; back.classList.remove('run'); }, more: () => inf ? `<p>跑完 ${laps} 圈，贏 ${wins} 圈</p>` : '',
      end: gd => { const need = Math.ceil(M * .6); if (gd < need) return { win: false, title: '再準一點', body: `<p>答對 ${gd}／${M}</p><p>答對 ${need} 題以上才算紀錄</p>` }; const d = goal - time, win = d > 0, best = !rec[today] || time < rec[today][M - 1]; if (best) { rec[today] = mine; Object.keys(rec).sort().slice(0, -10).forEach(k => delete rec[k]); save(); } return { win, title: win ? last ? '超越' + who.slice(0, 2) : '跑完了' : '差一點點', body: `<p>${time.toFixed(1)} 秒</p><p>答對 ${gd}／${M}</p><p>${win ? `比${who}快 ${d.toFixed(1)} 秒` : `再快 ${(-d).toFixed(1)} 秒就追上${who}`}</p>` }; }
    };
  },

  market({ back, act, L, R, pop, N, inf }) { // 一條街三攤，亮完換下一條；寫錯看一眼再寫一次
    const paint = (n, st) => { back.innerHTML = nightScene(Math.min(3, n - st * 3), st % 2); L.textContent = ['夜市街', '廟口街'][st % 2]; R.textContent = inf ? `亮燈 ${n}` : `亮燈 ${n}／${N}`; };
    return {
      repeat: true, okMs: 2000, noMs: 3000, init() { paint(0, 0); act.innerHTML = `<svg viewBox="-60 -70 120 170" class="fixer">${catFix}</svg>`; act.firstChild.style.left = '14%'; },
      ask(q, k) { paint(k, k / 3 | 0); act.firstChild.style.left = [14, 47, 80][k % 3] + '%'; }, right(q, k) { paint(k + 1, k / 3 | 0); back.classList.remove('flash'); void back.offsetWidth; back.classList.add('flash'); pop(k % 3 === 2 ? '整條街亮了' : '開店囉', 'sign', 1500); }, wrong() { pop('看清楚，再寫一次', 'note', 2000); },
      end: (gd, t) => { paint(t, (t - 1) / 3 | 0); return { win: true, title: t === 6 ? '兩條街都亮了' : `${t / 3 | 0} 條街都亮了`, body: `<p>第一次就寫對 ${gd}／${t}</p>` }; }
    };
  }
};

function sumo({ g, root, cnt, later, loop, finish, miss, ins, n, inf, start, setQuit }) {
  root.innerHTML = '<div class="half top"><div class="board"></div><div class="tray"></div></div><div class="mid"></div><div class="half bot"><div class="board"></div><div class="tray"></div></div>';
  const mid = $('.mid', root), ko = n === 3, list = pick('x', ko ? g.n : n || 10); mid.innerHTML = ring + `<div class="fighters"><div class="f frog">${uid(clayFrog)}</div><div class="f bear">${uid(clayBear)}</div></div><div class="fx"></div>`;
  const F = $('.fighters', mid), fx = $('.fx', mid), halves = ['.top', '.bot'].map(s => $(s, root)); let k = 0, push = 0, lock = true, out = [false, false], cpu = false, did = 0, ended = false; const score = [0, 0];
  const P = halves.map((h, i) => { const p = makePad($('.tray', h), st => done(i, judge(st, CHARS[list[k].ch]).ok)); ins.push(p); p.lock(); return p; });
  const note = t => { const p = el('pop note', t); fx.append(p); later(() => p.remove(), 1500); };
  const ask = () => {
    lock = false; out = [false, false]; const q = list[k]; cnt.textContent = ko || inf ? `第 ${k + 1} 題` : `${k + 1}／${list.length}`; halves.forEach((h, i) => { $('.board', h).className = 'board in kind-x'; $('.board', h).innerHTML = phrase(q); P[i].reset(); });
    if (cpu) { P[0].lock(); const m = CHARS[q.ch].m, F = S.frog * (S.slow ? 1.8 : 1), T = (5 + m.length * 1.25) * F, wait = 3 * F; let t0 = 0; loop(t => { if (lock) return false; t0 ||= t; const p = ((t - t0) / 1000 - wait) / (T - wait) * m.length; if (p > 0) P[0].put(m.slice(0, Math.ceil(p)).map((s, i) => i < Math.floor(p) ? s : s.slice(0, Math.max(1, Math.ceil(s.length * (p % 1)))))); if (p >= m.length) { done(0, true); return false; } }); }
  };
  const done = (i, ok) => {
    if (lock || out[i]) return; const q = list[k]; if (cpu) { if (i) mark(q, ok); else if (!out[1]) saw(q); } else if (!out[1 - i]) saw(q);
    if (!ok) { sfx.bad(); miss(q, P[i].pic()); out[i] = true; P[i].lock(); if (!out[1 - i]) { halves[i].querySelector('.board').classList.add('no'); note(i ? '小熊寫錯了' : '青蛙寫錯了'); if (!cpu) return; } }
    lock = true; did++; P.forEach((p, j) => { p.lock(); p.show(q.ch, j === i ? ok : !out[j]); }); halves.forEach(h => { $('.board', h).innerHTML = phrase(q, '', true); });
    const win = ok ? i : cpu ? 0 : -1; if (win >= 0) { if (win === 1 || !cpu) sfx.good(); push += win ? 1 : -1; if (cpu) { S.frog = Math.max(.45, Math.min(2.5, S.frog * (win ? .93 : 1.12))); save(); } score[win]++; F.style.setProperty('--x', push * 15 + '%'); F.classList.remove('bump'); void F.offsetWidth; F.classList.add('bump'); } else note('都寫錯了，再來');
    later(() => {
      if (ended) return; k++; if (inf && k >= list.length) list.push(...pick('x', 10, new Set(list.slice(-15).map(a => a.key)))); const off = Math.abs(push) >= 3, more = k < list.length; if (!off && more) return ask();
      if (off) F.classList.add(push > 0 ? 'bearwin' : 'frogwin');
      if (ko || !more) { ended = true; return later(end, 900); }
      note(push > 0 ? '小熊把青蛙推下去了' : '青蛙把小熊推下去了'); later(() => { if (ended) return; push = 0; F.classList.remove('bearwin', 'frogwin', 'bump'); F.style.setProperty('--x', '0%'); ask(); }, 1500);
    }, ok ? 1900 : 2500);
  };
  const end = () => { const d = ko ? push : score[1] - score[0]; finish(d ? d > 0 ? '小熊贏了' : '青蛙贏了' : '平手', ko ? `<p>${did} 題，小熊推了 ${score[1]} 次</p>` : `<p>一共 ${did} 題</p><p>小熊推 ${score[1]} 次，青蛙推 ${score[0]} 次</p>`, !cpu || d > 0, ko || did >= 6); };
  const go = c => () => { cpu = c; root.classList.toggle('cpu', c); if (!ko) setQuit(() => { if (ended) return; if (!did) return home(); ended = lock = true; P.forEach(p => p.lock()); end(); }); ask(); };
  start([['自己玩', go(true)], ['兩人玩', go(false)]]);
}

/* ---------- 首頁 ---------- */
function sticker(i) { i %= 6; return i === 0 ? `<img alt="" src="${sprite('hero').toDataURL()}">` : i === 1 ? '<svg viewBox="0 0 32 32"><path d="M16 3c-7 0-11 6-11 12s5 11 11 11 11-5 11-11S23 3 16 3z" fill="#38a6ff"/><path d="M13 25h6l2 4H11z" fill="#1f7fd0"/><ellipse cx="11.500" cy="11" rx="3" ry="4.500" fill="#d5f0ff"/></svg>' : i === 2 ? racer(false) : i === 3 ? uid(clayBear) : i === 4 ? uid(clayFrog) : `<svg viewBox="-32 -50 64 52">${catFix}</svg>`; }
function thumb(id) {
  if (id === 'monster') { const c = document.createElement('canvas'); c.width = 84; c.height = 96; c.className = 'px'; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(pixelBg(), -26, -52); x.drawImage(sprite('hero'), 4, 48, 32, 32); x.drawImage(sprite('m1'), 50, 48, 32, 32); x.translate(-22, 20); x.fillStyle = '#1d1a33'; x.fillRect(59, 19, 14, 10); x.fillRect(61, 17, 10, 14); x.fillStyle = '#38a6ff'; x.fillRect(60, 20, 12, 8); x.fillRect(62, 18, 8, 12); x.fillStyle = '#d5f0ff'; x.fillRect(62, 20, 3, 3); return c; }
  const d = el('th th-' + id); d.innerHTML = id === 'race' ? uid(raceScene()) + `<div class="a1">${racer(false)}</div>` : id === 'market' ? uid(nightScene(3)) + `<svg viewBox="-60 -70 120 170" class="a2">${catFix}</svg>` : uid(ring) + `<div class="a3">${uid(clayBear)}${uid(clayFrog)}</div>`; return d;
}
function home() {
  if (stopNow) stopNow(); $('#host').replaceChildren(); document.body.classList.remove('playing'); document.body.dataset.g = ''; if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  $('#now').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><circle cx="16" cy="7" r="2.700" fill="none" stroke="currentColor" stroke-width="2.400"/><circle cx="8" cy="17" r="2.700" fill="none" stroke="currentColor" stroke-width="2.400"/></svg><span>設定</span><strong>難度：${LEVELS[S.lv][0]}</strong><em>換</em>`; $('#snd').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="${S.snd ? 'M16 9q2.500 3 0 6M18.500 6.500q5 5.500 0 11' : 'M17 9.500l5 5M22 9.500l-5 5'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`; $('#snd').setAttribute('aria-pressed', !!S.snd);
  checkDay(); const mon = -((new Date().getDay() + 6) % 7), d = S.done[day()] || {}, due = dueQ().length, s = streak(), part = (d.y ? 1 : 0) + (d.x ? 1 : 0), sum = Object.keys(S.stamp).length, full = day() in S.stamp;
  $('#week').innerHTML = [...'一二三四五六日'].map((w, i) => { const t = day(mon + i); return `<span class="${t === day() ? 'now' : ''}"><i${t === day() && !full ? ` style="--p:${part * 34}%"` : ''}>${t in S.stamp ? sticker(S.stamp[t]) : ''}</i>${w}</span>`; }).join('');
  $('#sum').textContent = full ? `今天蓋章了，連續 ${s} 天` : part ? `做完 ${part}／3，再 ${3 - part} 件就蓋章` : s ? `連續 ${s} 天，今天也來蓋章` : sum ? `一共 ${sum} 個章` : '做完三件事，蓋一個章';
  const odd = new Date().getDate() % 2; $('#todo').replaceChildren(...[['注音', '1 局', d.y, odd ? 'monster' : 'race'], ['國字', '1 局', d.x, 'market'], ['訂正', due ? due + ' 個字' : d.y && d.x ? '沒有錯字' : '有錯才做', d.y && d.x && !due, due ? 'fix' : '']].map(([t, sub, ok, go]) => { const b = el((ok ? 'did ' : '') + (go === 'fix' ? 'fix' : ''), `<strong>${t}</strong><span>${ok ? '完成' : sub}</span>`, 'button'); b.type = 'button'; b.disabled = !go; b.addEventListener('click', () => { delete S.qn[go]; play(go); }); return b; }));
  $('#again').hidden = !Object.keys(S.miss).length && !Object.keys(S.log).length; document.body.classList.toggle('lefty', !!S.left);
}
$('#pick').append(...[['y', '寫注音', ['monster', 'race']], ['x', '寫國字', ['market', 'sumo']]].map(([k, t, ids]) => { const s = el('grp', `<h2>${t}</h2>`); s.append(...ids.map(id => { const b = el('pc pc-' + id, '', 'button'); b.type = 'button'; b.append(thumb(id), el('pt', `<strong>${GAMES[id].name}</strong><span>${GAMES[id].line}</span>`)); b.addEventListener('click', () => play(id)); return b; })); return s; }));
const drawLv = () => { $('#lv').innerHTML = Object.entries(LEVELS).map(([k, [name, line]]) => `<button type="button" role="radio" data-lv="${k}" aria-checked="${k === S.lv}"><strong>${name}</strong><span>${line}</span></button>`).join(''); $('#opt').innerHTML = [['slow', '慢慢來', '不趕時間'], ['left', '左手用', '橫放換邊']].map(([k, a, b]) => `<button type="button" role="switch" data-o="${k}" aria-checked="${!!S[k]}"><strong>${a}</strong><span>${b}</span><i></i></button>`).join(''); };
const openSet = () => { drawLv(); $('#set').showModal(); $('#lv [aria-checked=true]').focus(); };
$('#now').addEventListener('click', openSet);
$('#lv').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.lv = b.dataset.lv; save(); home(); $('#lv').querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); });
$('#opt').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S[b.dataset.o] = S[b.dataset.o] ? 0 : 1; save(); home(); drawLv(); });
$('#set').addEventListener('click', e => { if (e.target.id === 'set' || e.target.closest('.ok')) $('#set').close(); });
$('#snd').addEventListener('click', () => { S.snd = S.snd ? 0 : 1; save(); home(); sfx.good(); });
$('#again').addEventListener('click', () => {
  const t = day(), all = Object.keys(S.miss).map(k => shown(ITEM.get(k))), part = (h, l) => l.length ? `<h3>${h}</h3>${l.map(q => `<div class="wt">${row(q)}</div>`).join('')}` : '', now = rate(0), old = rate(-7);
  $('#prog').innerHTML = [['這 7 天一次就對', now], ['前 7 天', old]].filter(x => x[1] !== null).map(([a, b]) => `<span>${a}<b>${b}%</b></span>`).join('') + `<span>訂正過關<b>${S.won}</b>個字</span>`;
  $('#wlist').innerHTML = part('今天要訂正', all.filter(q => S.miss[q.key].d <= t)) + part('之後再考一次', all.filter(q => S.miss[q.key].d > t)) || '<h3>現在沒有錯字</h3>'; $('#fixnow').hidden = !dueQ().length; $('#words').showModal();
});
$('#words').addEventListener('click', e => { if (e.target.id === 'words' || e.target.closest('.close')) $('#words').close(); });
$('#fixnow').addEventListener('click', () => { $('#words').close(); play('fix'); });
addEventListener('storage', e => { if (e.key !== 'ziyin') return; load(e.newValue); if (!stopNow) home(); }); // 開兩個分頁時，紀錄不要互蓋
home(); setTimeout(() => ink().catch(() => { }), 400);
