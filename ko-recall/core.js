/* 🔁 국어 꺼내기 — 공통 엔진 (엄마 12/10 설계안 OK)
   매일 국어 앱을 처음 열 때 10분: 지금까지 배운 것(문학 개념어·독서클럽 글)을 1·3·7·14·30일 간격으로 섞어 꺼내요.
   한 문제 = 마인드맵 하나. ① 🎤 보기 없이 말로 가지 채우기(서버 AI가 가지마다 판단, 두 번까지) → ② 못 채운 가지만 🧩 블록(가지마다 두 번 기회, 두 번째엔 정답+이유).
   말로 다 채우면 다음 간격으로 멀어지고, 블록을 쓴 가지가 있으면 다음 날 다시. 하루 10개까지, 밀리면 오래된 것부터. 독서클럽 글은 중심 내용 + 한자어 1개(꺼낼 때마다 다른 낱말).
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
    const pick = k ? [W[r % k], W[(r + 1) % k]].filter((w, i, a) => w && a.indexOf(w) === i) : [];
    pick.slice(0, P.g ? 1 : 2).forEach((w) => br.push({ l: '「' + w.w + '」 뜻', a: w.m, x: w.x || [], w: w.w }));
    if (!br.length) return null;
    const words = br.filter((b) => b.w).map((b) => '「' + b.w + '」').join(' ');
    return {
      key, src, icon: '📚', c: P.t, from: '독서클럽 · ' + P.s + ' ' + pad(P.n), br,
      ask: (P.g ? '지난번 읽은 글이에요. 무슨 내용이었는지 한 줄로 말하고, ' : '지난번 읽은 글에 나온 ') + words + ' 뜻도 말해 봐요.',
    };
  }
  if (src === 'lit') {
    const L = LIT; const t = L && L.TERMS.find((x) => x.id === id); if (!t) return null;
    const others = L.TERMS.filter((x) => x.id !== id);
    const br = L.BR.map((l, i) => ({ l, a: t.b[i], x: shuffle(others).map((o) => o.b[i]).filter((s) => s && s !== t.b[i]).slice(0, 2) }));
    const g = (L.GROUPS || []).find((x) => x.g === t.g);
    return {
      key, src, icon: '📖', c: t.n, from: '문학 개념어' + (g ? ' · ' + t.g + '강 ' + g.n : ''), br,
      ask: '카드 없이 떠올려요. 「' + t.n + '」에 대해 ' + L.BR.join('·') + '을 말로 다 말해 봐요.',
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
/* 한 문제 끝: 말로 다 채웠으면 다음 간격, 블록을 썼으면 다음 날 */
function settle(rec, key, st) {
  const s = rec.items[key]; if (!s) return;
  const ok = st.hit.every(Boolean), t = ymd();
  s.h.push({ d: t, ok: ok ? 1 : 0, said: st.hit.filter(Boolean).length, n: st.hit.length, blk: st.blkMiss || 0, sn: st.sn || 0, txt: (st.said || []).join(' / ').slice(0, 400), j: st.judge || '' });
  if (s.h.length > 40) s.h = s.h.slice(-40);
  /* lv = 다음 간격 자리(0=1일 1=3일 2=7일 3=14일 4=30일) */
  if (ok) { s.lv = Math.min(Math.max(s.lv || 0, 0) + 1, GAPS.length - 1); s.st = 0 } else { s.lv = 0; s.st = (s.st || 0) + 1 }
  s.next = addDays(t, GAPS[s.lv]);
}

/* ───────── 말 판단 ───────── */
/* 서버를 못 쓰면(아직 안 올렸거나 인터넷) 낱말 겹침으로 너그럽게 봐요 */
const JOSA = /(은|는|이|가|을|를|의|에|에서|으로|로|와|과|도|만|이에요|예요|이다|하는|하다|해요|한|하게|처럼)$/;
const STOP = new Set(['것', '수', '때', '등', '그', '이', '저', '어떤', '있는', '없는', '하는', '되는', '사람이나', '사물이', '사람', '말']);
export function localJudge(br, said) {
  const S = String(said || '').replace(/\s+/g, '');
  return br.map((b) => {
    const toks = String(b.a || '').split(/[\s,.·()「」'"!?~]+/).map((w) => w.replace(JOSA, '')).filter((w) => w.length >= 2 && !STOP.has(w));
    if (!toks.length) return false;
    const hit = toks.filter((w) => S.includes(w)).length;
    return hit >= Math.max(1, Math.ceil(toks.length * 0.6));
  });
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
#korc .said{background:#fff8e1;border-radius:12px;padding:10px 14px;margin:8px 0;font-size:18px;min-height:48px}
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

/* run({rec, list?, save(rec), ask(def, said)→{hit,n,mom}|null, preview, title, onExit, exitLabel})
   list를 주면(미리보기) 그것만, 안 주면 오늘 목록 */
export function run(o) {
  ensureCss();
  let root = document.getElementById('korc'); if (!root) { root = document.createElement('div'); root.id = 'korc'; document.body.appendChild(root) }
  const rec = o.rec, PV = !!o.preview, t = ymd();
  const D = o.list ? { list: o.list, i: 0, fin: 0, r: {} } : rec.days[t];
  const defs = {}; const def = (k) => defs[k] || (defs[k] = itemDef(k, (rec.items[k] && rec.items[k].h.length) || 0));
  let mic = null, micOn = false, live = '';
  const save = () => { if (PV || o.list) return; rec._t = Date.now(); try { o.save(rec) } catch (e) { } };
  const stopMic = () => { micOn = false; if (mic) { const m = mic; mic = null; m.onend = m.onresult = m.onerror = null; try { m.stop() } catch (e) { } } };
  const close = () => { stopMic(); root.remove(); o.onExit && o.onExit() };
  const state = (k) => D.r[k] || (D.r[k] = { ph: 'say', hit: def(k).br.map(() => false), said: [], tries: 0 });
  const nav = (btns) => `<div class="nav">${btns.map(([t, id, dis]) => `<button id="${id}" ${dis ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
  const go = (i) => { stopMic(); D.i = Math.max(0, Math.min(D.list.length, i)); save(); draw() };
  /* 다음 ▶ = 못 해도 넘어가기(그 문제는 내일 다시 나와요) */
  const skip = () => { const k = D.list[D.i]; if (k) { const s = state(k); if (s.ph !== 'done') s.skip = 1 } go(D.i + 1) };

  function draw() {
    if (D.i >= D.list.length) return end();
    const k = D.list[D.i], d = def(k);
    if (!d) { D.i++; return draw() }
    const s = state(k), it = rec.items[k] || { add: t, h: [] };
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
    if (s.ph === 'say') {
      const missing = s.hit.filter((x) => !x).length;
      body = `<div class="box"><div>${esc(s.tries ? '빈 가지를 한 번 더 떠올려 말해 봐요.' : d.ask)}</div>
        <div class="said" id="said">${micOn ? '🎤 ' + esc(live || '듣고 있어요…') : s.said.length ? '🎤 ' + esc(s.said[s.said.length - 1]) : '<span class="sub">🎤를 누르고 말해요. 다 말하면 ■를 눌러요.</span>'}</div>
        ${s.wait ? '<div class="sub">가지를 맞춰 보는 중…</div>' : micOn ? '<button class="btn big" id="stop">■ 다 말했어요</button>' : `<button class="btn big" id="mic">🎤 ${s.tries ? '한 번 더 말하기' : '말하기'}</button>${s.tries ? '' : ''}<button class="btn ghost" id="toBlk">${s.tries ? '🧩 남은 ' + missing + '가지는 블록으로' : '잘 안 떠올라요 → 블록으로'}</button>`}
        ${s.noSR ? '<div class="sub" style="margin-top:6px">이 기기에선 말하기가 안 돼요. Chrome으로 열거나 아래에 써요.</div><textarea id="ta"></textarea><button class="btn" id="send">보내기</button>' : ''}</div>`;
    } else if (s.ph === 'block') {
      body = `<div class="box"><div>빈 가지에 들어갈 블록을 누르고, 가지를 눌러요. 어느 가지에도 안 들어가는 블록도 섞여 있어요.</div>
        <div class="tray">${B.blocks.map((b, j) => `<button class="bk ${B.sel === j ? 'sel' : ''}" data-k="${j}" ${b.used ? 'disabled' : ''}>${esc(b.txt)}</button>`).join('')}</div>
        ${B.msg ? `<div class="msg ${B.mk || ''}">${esc(B.msg)}</div>` : ''}</div>`;
    } else {
      const n = s.hit.filter(Boolean).length, it2 = rec.items[k];
      const all = n === s.hit.length;
      body = `<div class="msg ${all ? 'ok' : ''}">${s.skip ? '이 문제는 넘어갔어요. 내일 다시 나와요.' : all ? `말로 ${n}가지를 다 채웠어요.` : `말로 채운 가지 ${n} / ${s.hit.length} · 나머지는 블록으로 채웠어요.`}
        ${!PV && !o.list && it2 && !s.skip ? `<br>다음 꺼내기: ${it2.next.slice(5).replace('-', '월 ')}일` : ''}</div>
        <button class="btn big" id="nx">${D.i + 1 < D.list.length ? '다음 꺼내기' : '끝'}</button>`;
    }
    root.innerHTML = `<div class="w">${head}${map}${body}</div>` + nav([['⏮ 처음으로', 'kfirst'], ['◀ 이전', 'kprev', D.i === 0], ['다음 ▶', 'knext']]);
    const $ = (id) => root.querySelector('#' + id);
    $('kfirst').onclick = () => go(0); $('kprev').onclick = () => go(D.i - 1); $('knext').onclick = skip;
    if ($('mic')) $('mic').onclick = () => startMic(k);
    if ($('stop')) $('stop').onclick = () => finishSay(k);
    if ($('toBlk')) $('toBlk').onclick = () => toBlock(k);
    if ($('send')) $('send').onclick = () => { const v = $('ta').value.trim(); if (v) judge(k, v) };
    if ($('nx')) $('nx').onclick = () => go(D.i + 1);
    root.querySelectorAll('.bk').forEach((e) => e.onclick = () => { B.sel = +e.dataset.k; B.msg = ''; draw() });
    root.querySelectorAll('.br.now').forEach((e) => e.onclick = () => place(k, +e.dataset.s));
  }

  function startMic(k) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition, s = state(k);
    if (!SR) { s.noSR = 1; draw(); return }
    stopMic(); live = ''; let done = '';
    const m = new SR(); m.lang = 'ko-KR'; m.continuous = true; m.interimResults = true;
    m.onresult = (e) => { let inter = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) done += r[0].transcript + ' '; else inter += r[0].transcript } live = (done + inter).trim(); const el = root.querySelector('#said'); if (el) el.textContent = '🎤 ' + (live || '듣고 있어요…') };
    m.onend = () => { if (micOn && mic === m) { try { m.start() } catch (e) { } } };   /* 안드로이드 Chrome은 잠깐 쉬면 끊겨요 → 다시 켬 */
    m.onerror = (e) => { if (e.error === 'not-allowed') { micOn = false; s.noSR = 1; draw() } };
    mic = m; micOn = true; try { m.start() } catch (e) { } draw();
  }
  function finishSay(k) { const said = live.trim(); stopMic(); if (!said) { draw(); return } judge(k, said) }
  async function judge(k, said) {
    const s = state(k), d = def(k); s.wait = 1; draw();
    const todo = d.br.map((b, i) => (s.hit[i] ? null : i)).filter((i) => i != null);
    let res = null;
    try { res = await o.ask(d, todo.map((i) => d.br[i]), said) } catch (e) { res = null }
    let hit;
    if (res && Array.isArray(res.hit)) { hit = res.hit; s.judge = 'ai'; s.sn = (s.sn || 0) + (res.n || 0); if (res.mom) s.mom = res.mom }
    else { hit = localJudge(todo.map((i) => d.br[i]), said); s.judge = 'local' }
    todo.forEach((i, j) => { if (hit[j]) s.hit[i] = true });
    s.said.push(said); s.tries++; s.wait = 0;
    if (s.hit.every(Boolean)) return complete(k);
    if (s.tries >= 2) return toBlock(k);
    save(); draw();
  }
  function toBlock(k) {
    stopMic(); const s = state(k), d = def(k);
    const miss = d.br.map((_, i) => i).filter((i) => !s.hit[i]);
    if (!miss.length) return complete(k);
    const fakes = [];
    miss.forEach((i) => { const x = (d.br[i].x || []).find((t) => t && !fakes.some((f) => f.txt === t) && !d.br.some((b) => b.a === t)); if (x) fakes.push({ txt: x, br: -1, of: i }) });
    s.blk = { blocks: shuffle([...miss.map((i) => ({ txt: d.br[i].a, br: i })), ...fakes.slice(0, Math.max(1, Math.ceil(miss.length / 2)))]), fill: d.br.map(() => 0), miss: d.br.map(() => 0), sel: -1, msg: '' };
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
    if (d.br.every((_, j) => s.hit[j] || B.fill[j])) { s.blkMiss = B.miss.reduce((a, c) => a + c, 0); return complete(k) }
    save(); draw();
  }
  function complete(k) {
    const s = state(k); s.ph = 'done'; s.wait = 0;
    if (!PV && !o.list) settle(rec, k, s);
    save(); draw();
  }
  function end() {
    if (!PV && !o.list) { D.fin = 1; save() }
    const rows = D.list.map((k) => { const d = def(k), s = D.r[k]; if (!d) return ''; const n = s ? s.hit.filter(Boolean).length : 0; return `<div>${d.icon} ${esc(d.c)} — ${!s || s.skip ? '넘어감' : s.ph === 'done' ? `말로 ${n} / ${s.hit.length}` : '하다 멈춤'}</div>` }).join('');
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
/* 서버 AI에게 가지 판단 묻기(25초 안에 답 없으면 null → 낱말 겹침으로) */
export function asker(F, fs, id) {
  return (d, brs, said) => new Promise(async (res) => {
    let un = null; const tm = setTimeout(() => { un && un(); res(null) }, 25000);
    try {
      const ref = await F.addDoc(F.collection(fs, 'koRecallAsk'), { at: ymd(), who: id, c: d.c, from: d.from, br: brs.map((b) => ({ l: b.l, a: b.a })), said, t: Date.now() });
      un = F.onSnapshot(ref, (s) => { const r = s.data() && s.data().res; if (r) { clearTimeout(tm); un && un(); res(r.state === 'ok' ? r : null) } }, () => { clearTimeout(tm); res(null) });
    } catch (e) { clearTimeout(tm); res(null) }
  });
}
