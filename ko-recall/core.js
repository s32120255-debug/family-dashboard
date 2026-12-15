/* 🔁 국어 꺼내기 — 공통 엔진 (엄마 12/10 설계안 OK)
   매일 국어 앱을 처음 열 때 10분: 지금까지 배운 것(문학 개념어·독서클럽 글)을 1·3·7·14·30일 간격으로 섞어 꺼내요.
   한 문제 = 빈 마인드맵 하나. 🧩 블록을 알맞은 가지에 넣어요(가지마다 한 군데만 비튼 가짜 블록이 섞임, 두 번 기회, 두 번째엔 정답+이유).
   엄마 12/10 「말로 하는 건 빼자」 → 🎤 말하기 없음, 블록만.
   가지를 다 한 번에 맞히면 다음 간격으로 멀어지고, 하나라도 헷갈리면 다음 날 다시. 하루 10개까지, 밀리면 오래된 것부터. 독서클럽 글은 중심 내용 + 한자어 2개(꺼낼 때마다 다른 낱말).
   기록: Firestore koRecall/{id} 문서 하나 { items:{키:{lv,next,add,h:[...],st}}, days:{날짜:{list,i,fin,r:{키:상태}}}, _t }.
   재료: 독서클럽 = club-items.js(글마다 중심 내용·한자어 뜻), 문학 개념어 = lit/data.enc.js(잠긴 글, 세계사 지도 열쇠)를 여기서 직접 열어요.
   「틀렸어요」 말 안 씀. 시간 표시 없음. 움직임 없음. */

export const GAPS = [1, 3, 7, 14, 30];
export const MAX_DAY = 10;   /* 엄마 12/10 「당분간 독서클럽만 매일 2편」 → 하루 새 글 2편이라 꺼낼 게 많아져서 10개(한 문제는 짧게) */
const pad = (n) => String(n).padStart(2, '0');
export const ymd = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d) };
const normD = (s) => { const m = String(s || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); return m ? m[1] + '-' + pad(m[2]) + '-' + pad(m[3]) : null };
const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const BASE = new URL('./', import.meta.url).href;

/* ───────── 재료 불러오기 ───────── */
function runScript(txt) { const w = {}; (new Function('window', txt))(w); return w }
let CLUB = null, LIT = null;
export async function loadClub() {
  if (CLUB) return CLUB;
  const t = await (await fetch(BASE + 'club-items.js?v=1', { cache: 'no-cache' })).text();
  CLUB = runScript(t).KOR_CLUB || {}; return CLUB;
}
const b64d = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export async function loadLit(getKey) {
  if (LIT) return LIT;
  const enc = runScript(await (await fetch(BASE + '../lit/data.enc.js?t=' + Math.floor(Date.now() / 6e5), { cache: 'no-cache' })).text()).LIT_ENC;
  if (!enc) return null;
  const tryKey = async (raw) => {
    try {
      const key = await crypto.subtle.importKey('raw', b64d(raw), 'AES-GCM', false, ['decrypt']);
      const src = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(enc.iv) }, key, b64d(enc.ct)));
      const L = runScript(src).LIT; if (L && L.TERMS) { try { localStorage.setItem('historyMap:key', raw) } catch (e) { } return L }
    } catch (e) { } return null;
  };
  let k = null; try { k = localStorage.getItem('historyMap:key') } catch (e) { }
  LIT = (k && await tryKey(k)) || null;
  if (!LIT && getKey) { try { const r = await getKey(); if (r) LIT = await tryKey(r) } catch (e) { } }
  return LIT;
}

export const setLit = (L) => { LIT = L };   /* 검사용 */

/* 배운 것 찾기: 각 앱 기록에서 끝낸 단원 → { 키: 배운 날 } */
export function learnedFrom(clubRec, litRec) {
  const out = {};
  if (clubRec && clubRec.ps) {
    const logD = {}; (clubRec.log || []).forEach((x) => { if (x && x.id) logD[x.id] = normD(x.d) || logD[x.id] });
    for (const [id, st] of Object.entries(clubRec.ps)) if (st && st.fin) out['club:' + id] = logD[id] || null;
  }
  if (litRec && litRec.terms) for (const [id, s] of Object.entries(litRec.terms)) if (s && s.done) out['lit:' + id] = normD(s.done);
  return out;
}

/* 한 문제 만들기. r = 지금까지 꺼낸 횟수(독서클럽 한자어는 매번 다른 낱말) */
export function itemDef(key, r) {
  const [src, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
  if (src === 'club') {
    const P = CLUB && CLUB[id]; if (!P) return null;
    const br = [];
    if (P.g) br.push({ l: '중심 내용', a: P.g.a, x: P.g.x || [] });
    const W = P.w || [], k = W.length;
    /* 엄마 12/15 「이것도 길어, 줄여야 할 듯」: 중심 내용이 있는 글은 중심 내용 한 칸만(블록 3개). 한자어 뜻은 ② 한자어에서 하니까 뺌. 중심 내용이 없는 글만 한자어 한 개 */
    const pick = P.g ? [] : (k ? [W[r % k]] : []);
    pick.forEach((w) => br.push({ l: '「' + w.w + '」 뜻', a: w.m, x: w.x || [], w: w.w }));
    if (!br.length) return null;
    const words = br.filter((b) => b.w).map((b) => '「' + b.w + '」').join(' ');
    return {
      key, src, icon: '📚', c: P.t, from: '독서클럽 · ' + P.s + ' ' + pad(P.n), br,
      ask: '지난번 읽은 글이에요. ' + (P.g ? '중심 내용을 떠올리고, 알맞은 블록을 넣어요.' : words + ' 뜻을 떠올리고, 알맞은 블록을 넣어요.'),
    };
  }
  if (src === 'lit') {
    const L = LIT; const t = L && L.TERMS.find((x) => x.id === id); if (!t) return null;
    const others = L.TERMS.filter((x) => x.id !== id);
    const br = L.BR.map((l, i) => ({ l, a: t.b[i], x: shuffle(others).map((o) => o.b[i]).filter((s) => s && s !== t.b[i]).slice(0, 2) }));
    const g = (L.GROUPS || []).find((x) => x.g === t.g);
    return {
      key, src, icon: '📖', c: t.n, from: '문학 개념어' + (g ? ' · ' + t.g + '강 ' + g.n : ''), br,
      ask: '카드 없이 떠올려요. 「' + t.n + '」의 ' + L.BR.join('·') + ' 블록을 알맞은 가지에 넣어요.',
    };
  }
  return null;
}

/* ───────── 기록 ───────── */
export function blankRec() { return { items: {}, days: {} } }
/* 새로 배운 것을 꺼낼 것 목록에 넣어요. 처음 꺼내는 날 = 배운 다음 날 */
export function sync(rec, learned) {
  const t = ymd(); let added = 0;
  for (const [key, d] of Object.entries(learned)) {
    if (rec.items[key]) continue;
    const add = d || t; rec.items[key] = { add, lv: 0, next: addDays(add, GAPS[0]), h: [], st: 0 }; added++;
  }
  return added;
}
export function dueKeys(rec, avail) {
  const t = ymd();
  return Object.entries(rec.items).filter(([k, s]) => s.next <= t && avail(k)).sort((a, b) => (a[1].next < b[1].next ? -1 : a[1].next > b[1].next ? 1 : a[1].add < b[1].add ? -1 : 1)).map(([k]) => k);
}
/* 오늘 목록(하루 한 번 정해요) */
export function today(rec, avail) {
  const t = ymd(); let D = rec.days[t];
  if (!D) { const list = dueKeys(rec, avail).slice(0, MAX_DAY); if (!list.length) return null; D = rec.days[t] = { list, i: 0, fin: 0, r: {} } }
  return D;
}
export function needToday(rec, avail) { const D = rec.days[ymd()]; if (D) return !D.fin; return dueKeys(rec, avail).length > 0 }
/* 한 문제 끝: 가지를 다 한 번에 맞혔으면 다음 간격, 헷갈린 게 있으면 다음 날 */
function settle(rec, key, st) {
  const s = rec.items[key]; if (!s) return;
  const first = st.first || [], ok = first.length > 0 && first.every(Boolean), t = ymd();
  s.h.push({ d: t, ok: ok ? 1 : 0, said: first.filter(Boolean).length, n: first.length, blk: st.blkMiss || 0 });
  if (s.h.length > 40) s.h = s.h.slice(-40);
  /* lv = 다음 간격 자리(0=1일 1=3일 2=7일 3=14일 4=30일) */
  if (ok) { s.lv = Math.min(Math.max(s.lv || 0, 0) + 1, GAPS.length - 1); s.st = 0 } else { s.lv = 0; s.st = (s.st || 0) + 1 }
  s.next = addDays(t, GAPS[s.lv]);
}

/* ───────── 화면 ───────── */
const CSS = `
#korc{position:fixed;inset:0;z-index:60;overflow:auto;background-color:#f6f8fc;background-image:linear-gradient(#e3e9f4 1px,transparent 1px),linear-gradient(90deg,#e3e9f4 1px,transparent 1px);background-size:22px 22px;color:#1d2a44;font-family:'Gowun Dodum',sans-serif;font-size:19px;line-height:1.55;color-scheme:light}
#korc *{box-sizing:border-box}
#korc .w{max-width:760px;margin:0 auto;padding:16px 16px 120px}
#korc h1,#korc h2,#korc .dh{font-family:'Do Hyeon',sans-serif;font-weight:400;margin:0;color:#2f5fa3}
#korc h1{font-size:30px}#korc h2{font-size:23px}
#korc .sub{color:#5d6b85;font-size:16px}
#korc .box{background:#fff;border:2px solid #d6dfee;border-radius:16px;padding:16px 18px;margin:12px 0}
#korc button{font:inherit;cursor:pointer;touch-action:manipulation}
#korc .btn{display:inline-block;background:#2f5fa3;color:#fff;border:0;border-radius:12px;padding:11px 20px;font-size:19px;margin:4px 6px 4px 0}
#korc .btn.ghost{background:#fff;color:#2f5fa3;border:2px solid #2f5fa3}
#korc .btn.big{font-size:22px;padding:14px 26px}
#korc .bar{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
#korc .chip{display:inline-block;background:#e9f0fb;color:#2f5fa3;border-radius:8px;padding:2px 10px;font-size:16px}
#korc .steps{display:flex;gap:4px;margin:8px 0}#korc .steps i{flex:1;height:7px;border-radius:4px;background:#d6dfee}#korc .steps i.on{background:#2f5fa3}
#korc .map{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}
#korc .center{grid-column:1/3;justify-self:center;background:#2f5fa3;color:#fff;font-family:'Do Hyeon',sans-serif;font-size:30px;border-radius:40px;padding:10px 30px;text-align:center}
#korc .br{background:#fff;border:2px dashed #8aa3c8;border-radius:12px;padding:8px 12px;min-height:64px}
#korc .br.wide{grid-column:1/3}
#korc .br .bl{font-family:'Do Hyeon',sans-serif;color:#2f5fa3;font-size:18px}
#korc .br.ok{border:2px solid #2f7a4f;background:#e4f3ea}
#korc .br.blk{border:2px solid #b07a1f;background:#fff8e1}
#korc .br.now{border:3px solid #2f5fa3;background:#e9f0fb;cursor:pointer}
#korc .br .q{color:#8aa3c8}
#korc .tray{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
#korc .bk{border:2px solid #333;background:#fffbe8;border-radius:10px;padding:9px 12px;font-size:17px;text-align:left;color:#1d2a44}
#korc .bk.sel{background:#2f5fa3;color:#fff;border-color:#2f5fa3}
#korc .bk:disabled{opacity:.3}
#korc .msg{border-radius:12px;padding:10px 14px;margin:10px 0;font-size:18px;background:#fff8e1}
#korc .msg.ok{background:#e4f3ea}
#korc .nav{position:fixed;left:0;right:0;bottom:0;background:rgba(255,255,255,.97);border-top:1px solid #d6dfee;display:flex;gap:8px;justify-content:center;padding:10px 10px calc(10px + env(safe-area-inset-bottom));z-index:61}
#korc .nav button{border:2px solid #2f5fa3;color:#2f5fa3;border-radius:12px;padding:9px 16px;font-size:18px;background:#fff}
#korc .nav button:disabled{opacity:.35}
#korc textarea{width:100%;font:inherit;font-size:18px;border:2px solid #d6dfee;border-radius:12px;padding:10px;min-height:80px}
`;
function ensureCss() { if (document.getElementById('korc-css')) return; const s = document.createElement('style'); s.id = 'korc-css'; s.textContent = CSS; document.head.appendChild(s); if (!document.querySelector('link[href*="Do+Hyeon"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Do+Hyeon&family=Gowun+Dodum&display=swap'; document.head.appendChild(l) } }

/* run({rec, list?, save(rec), preview, onExit, exitLabel})
   list를 주면(미리보기) 그것만, 안 주면 오늘 목록 */
export function run(o) {
  ensureCss();
  let root = document.getElementById('korc'); if (!root) { root = document.createElement('div'); root.id = 'korc'; document.body.appendChild(root) }
  const rec = o.rec, PV = !!o.preview, t = ymd();
  const D = o.list ? { list: o.list, i: 0, fin: 0, r: {} } : rec.days[t];
  const defs = {}; const def = (k) => defs[k] || (defs[k] = itemDef(k, (rec.items[k] && rec.items[k].h.length) || 0));
  const save = () => { if (PV || o.list) return; rec._t = Date.now(); try { o.save(rec) } catch (e) { } };
  const close = () => { root.remove(); o.onExit && o.onExit() };
  const state = (k) => D.r[k] || (D.r[k] = { ph: 'block', hit: def(k).br.map(() => false) });
  const nav = (btns) => `<div class="nav">${btns.map(([t, id, dis]) => `<button id="${id}" ${dis ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
  const go = (i) => { D.i = Math.max(0, Math.min(D.list.length, i)); save(); draw() };
  /* 다음 ▶ = 못 해도 넘어가기(그 문제는 내일 다시 나와요) */
  const skip = () => { const k = D.list[D.i]; if (k) { const s = state(k); if (s.ph !== 'done') s.skip = 1 } go(D.i + 1) };

  function draw() {
    if (D.i >= D.list.length) return end();
    const k = D.list[D.i], d = def(k);
    if (!d) { D.i++; return draw() }
    const s = state(k), it = rec.items[k] || { add: t, h: [] };
    if (s.ph === 'block' && !s.blk) return toBlock(k);
    const ago = daysBetween(it.h.length ? it.h[it.h.length - 1].d : it.add, t);
    const head = `<div class="bar"><span class="sub">🔁 꺼내기 ${D.i + 1} / ${D.list.length}${PV ? ' · 👀 미리보기(기록 안 남아요)' : ''}</span><span class="chip">${d.icon} ${esc(d.from)}${ago > 0 ? ' · ' + ago + '일 만에' : ''}</span></div>
      <div class="steps">${D.list.map((_, j) => `<i class="${j <= D.i ? 'on' : ''}"></i>`).join('')}</div>`;
    const B = s.blk;
    const cells = d.br.map((b, i) => {
      const wide = d.br.length % 2 === 1 && i === d.br.length - 1;
      if (s.hit[i]) return `<div class="br ok ${wide ? 'wide' : ''}"><div class="bl">${esc(b.l)} ✓</div>${esc(b.a)}</div>`;
      if (B && B.fill[i]) return `<div class="br blk ${wide ? 'wide' : ''}"><div class="bl">${esc(b.l)} 🧩</div>${esc(b.a)}</div>`;
      if (B && B.sel >= 0) return `<div class="br now ${wide ? 'wide' : ''}" data-s="${i}"><div class="bl">${esc(b.l)}</div><span class="q">여기에 넣기</span></div>`;
      return `<div class="br ${wide ? 'wide' : ''}"><div class="bl">${esc(b.l)}</div><span class="q">?</span></div>`;
    }).join('');
    const map = `<div class="map"><div class="center">${esc(d.c)}</div>${cells}</div>`;
    let body = '';
    if (s.ph === 'block') {
      body = `<div class="box"><div>${esc(d.ask)}</div><div class="sub">블록을 누르고, 들어갈 가지를 눌러요. 살짝 바꿔 놓은 가짜 블록도 섞여 있어요.</div>
        <div class="tray">${B.blocks.map((b, j) => `<button class="bk ${B.sel === j ? 'sel' : ''}" data-k="${j}" ${b.used ? 'disabled' : ''}>${esc(b.txt)}</button>`).join('')}</div>
        ${B.msg ? `<div class="msg ${B.mk || ''}">${esc(B.msg)}</div>` : ''}</div>`;
    } else {
      const f = s.first || [], n = f.filter(Boolean).length, it2 = rec.items[k];
      const all = f.length > 0 && n === f.length;
      body = `<div class="msg ${all ? 'ok' : ''}">${s.skip ? '이 문제는 넘어갔어요. 내일 다시 나와요.' : all ? `${n}가지를 다 한 번에 맞혔어요.` : `한 번에 맞힌 가지 ${n} / ${f.length} · 헷갈린 가지는 내일 다시 나와요.`}
        ${!PV && !o.list && it2 && !s.skip ? `<br>다음 꺼내기: ${it2.next.slice(5).replace('-', '월 ')}일` : ''}</div>
        <button class="btn big" id="nx">${D.i + 1 < D.list.length ? '다음 꺼내기' : '끝'}</button>`;
    }
    root.innerHTML = `<div class="w">${head}${map}${body}</div>` + nav([['⏮ 처음으로', 'kfirst'], ['◀ 이전', 'kprev', D.i === 0], ['다음 ▶', 'knext']].concat(PV ? [['⏭ 건너뛰기', 'kskip']] : []));
    const $ = (id) => root.querySelector('#' + id);
    $('kfirst').onclick = () => go(0); $('kprev').onclick = () => go(D.i - 1); $('knext').onclick = skip;
    if ($('kskip')) $('kskip').onclick = skip; /* 엄마 12/15 「모든 미리보기엔 건너뛰기」: 미리보기에서만 */
    if ($('nx')) $('nx').onclick = () => go(D.i + 1);
    root.querySelectorAll('.bk').forEach((e) => e.onclick = () => { B.sel = +e.dataset.k; B.msg = ''; draw() });
    root.querySelectorAll('.br.now').forEach((e) => e.onclick = () => place(k, +e.dataset.s));
  }

  function toBlock(k) {
    const s = state(k), d = def(k);
    const miss = d.br.map((_, i) => i).filter((i) => !s.hit[i]);
    if (!miss.length) return complete(k);
    const fakes = [];
    miss.forEach((i) => { const x = (d.br[i].x || []).find((t) => t && !fakes.some((f) => f.txt === t) && !d.br.some((b) => b.a === t)); if (x) fakes.push({ txt: x, br: -1, of: i }) });
    s.blk = { blocks: shuffle([...miss.map((i) => ({ txt: d.br[i].a, br: i })), ...fakes]), fill: d.br.map(() => 0), miss: d.br.map(() => 0), sel: -1, msg: '' };
    s.ph = 'block'; save(); draw();
  }
  function place(k, i) {
    const s = state(k), d = def(k), B = s.blk, b = B.blocks[B.sel]; if (!b) return;
    if (b.br === i) { B.fill[i] = 1; b.used = 1; B.sel = -1; B.msg = '딱 맞아요. 「' + d.br[i].l + '」 가지에 들어가요.'; B.mk = 'ok' }
    else if (b.br === -1) { B.miss[i]++; b.used = 1; B.sel = -1; B.msg = '이 블록은 어느 가지에도 안 들어가요. 「' + d.br[b.of].l + '」를 살짝 바꿔 놓은 말이에요.'; B.mk = '' }
    else {
      B.miss[i]++; B.sel = -1;
      if (B.miss[i] >= 2) { const r = B.blocks.find((x) => x.br === i); r.used = 1; B.fill[i] = 1; B.msg = '「' + d.br[i].l + '」 가지에는 「' + d.br[i].a + '」이 들어가요. 고른 블록은 「' + d.br[b.br].l + '」 가지 말이에요.'; B.mk = '' }
      else { B.msg = '이 블록은 「' + d.br[b.br].l + '」 쪽 말 같아요. 「' + d.br[i].l + '」 가지에는 다른 블록을 골라 볼까요?'; B.mk = '' }
    }
    if (d.br.every((_, j) => s.hit[j] || B.fill[j])) { s.blkMiss = B.miss.reduce((a, c) => a + c, 0); s.first = B.miss.map((m) => m === 0); return complete(k) }
    save(); draw();
  }
  function complete(k) {
    const s = state(k); s.ph = 'done'; s.wait = 0;
    if (!PV && !o.list) settle(rec, k, s);
    save(); draw();
  }
  function end() {
    if (!PV && !o.list) { D.fin = 1; save() }
    const rows = D.list.map((k) => { const d = def(k), s = D.r[k]; if (!d) return ''; const f = (s && s.first) || []; return `<div>${d.icon} ${esc(d.c)} — ${!s || s.skip ? '넘어감' : s.ph === 'done' ? `한 번에 ${f.filter(Boolean).length} / ${f.length}` : '하다 멈춤'}</div>` }).join('');
    root.innerHTML = `<div class="w"><h1>🔁 오늘 꺼내기 「완료」</h1><div class="box">${rows}</div>
      <button class="btn big" id="kx">${esc(o.exitLabel || '이제 오늘 공부로')}</button></div>` + nav([['⏮ 처음으로', 'kfirst'], ['◀ 이전', 'kprev', !D.list.length], ['다음 ▶', 'knext', true]]);
    root.querySelector('#kx').onclick = close; root.querySelector('#kfirst').onclick = () => go(0); root.querySelector('#kprev').onclick = () => go(D.list.length - 1);
  }
  draw();
  return { close };
}

/* 오늘 꺼낼 것이 남았는지 + 시작까지 한 번에(각 앱의 hook.js와 ko-recall/ 첫 화면이 같이 씀)
   F = firestore 모듈, fs = db, id = 기록 문서 이름 */
export async function prepare(F, fs, id) {
  const get = async (col) => { try { const s = await F.getDoc(F.doc(fs, col, id)); return s.exists() ? s.data() : null } catch (e) { return null } };
  const [r0, club0, lit0] = await Promise.all([get('koRecall'), get('clubNote'), get('litTerms')]);
  let clubRec = null; try { clubRec = club0 && club0.j ? JSON.parse(club0.j) : null } catch (e) { }
  const rec = Object.assign(blankRec(), r0 || {}); rec.items = rec.items || {}; rec.days = rec.days || {};
  const learned = learnedFrom(clubRec, lit0);
  const need = Object.keys(learned);
  if (need.some((k) => k.startsWith('club:')) || Object.keys(rec.items).some((k) => k.startsWith('club:'))) { try { await loadClub() } catch (e) { } }
  if (need.some((k) => k.startsWith('lit:')) || Object.keys(rec.items).some((k) => k.startsWith('lit:'))) {
    await loadLit(async () => { const s = await F.getDoc(F.doc(fs, 'historyKey', 'main')); return s.exists() ? s.data().k : null });
  }
  const avail = (k) => !!itemDef(k, 0);
  const added = sync(rec, learned);
  /* 문서가 너무 커지지 않게: 60일 지난 날 기록은 지워요(문제마다 꺼낸 기록 h는 남아요) */
  const old = addDays(ymd(), -60); let cut = 0; for (const d of Object.keys(rec.days)) if (d < old) { delete rec.days[d]; cut++ }
  const save = (r) => F.setDoc(F.doc(fs, 'koRecall', id), JSON.parse(JSON.stringify(r)));
  if (added || cut) { rec._t = Date.now(); save(rec).catch(() => { }) }
  return { rec, avail, save };
}
