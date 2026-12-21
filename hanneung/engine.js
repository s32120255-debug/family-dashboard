/* 별빛 한능검 엔진 (완성판 바탕) — 단원마다 📖 이야기 → 🧩 체화(묶음마다 두 개씩, 쉬운 말 ↔ 이름 두 방향) → 🎯 심화(묶음마다 시험 단서·표현·짝, 단원 종합 자료) → ⏳ 순서.
   🔁 다시 보기(1·3·7·14·30일 + 심화 오답), 📝 실전 50문제 20회(전 범위), 🔎 찾아보기.
   기록은 한 문서(rec), 답마다 저장. 미리보기(try)는 저장 안 함 + ⏭ 건너뛰기. 리포트(mom)는 엄마 비밀번호 뒤. */
(function () {
  const U = window.HN.U, EX = window.HN.EX;
  const esc = (s) => String(s).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => ymd(window.HN_NOW ? new Date(window.HN_NOW) : new Date());
  const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d) };
  const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
  const INT = [1, 3, 7, 14, 30];
  const NUM = ['①', '②', '③', '④', '⑤'];
  const REV_MAX = 20, WR_MAX = 10;
  const short1 = (t) => t.split(' ')[0];

  /* ---------- 문제 은행(완성판과 같은 순서): 묶음마다 [시험 단서→이름, 쉬운 말→시험 표현] × 단서 + 짝 찾기 1, 단원마다 종합 자료 5 = 1,000문제 ---------- */
  const EXTRA = { 1: 44, 2: 53, 3: 20, 5: 3 }; // 4개짜리 묶음에 붙이는 다섯째 보기
  const POOL = U.map((u, ui) => u.g.map(([, ls]) => ls.length < 5 ? ls.concat([EXTRA[ui]]) : ls.slice()));
  const GOF = U.map((u) => { const m = {}; u.g.forEach(([, ls], j) => ls.forEach((id) => m[id] = j)); return m });
  const BANK = [];
  U.forEach((u, ui) => {
    u.g.forEach(([, ls], j) => {
      ls.forEach((id) => { BANK.push({ ui, j, id, kind: 0, k: ui + '-0-' + id }); BANK.push({ ui, j, id, kind: 1, k: ui + '-1-' + id }) });
      BANK.push({ ui, j, id: ls[j % ls.length], kind: 2, k: ui + '-2-g' + j });
    });
    u.m.forEach((m, id) => BANK.push({ ui, j: -1, id, kind: 3, k: ui + '-3-' + id }));
  });
  const BK = {}; BANK.forEach((b) => BK[b.k] = b);
  const TESTS = Array.from({ length: 20 }, () => []); { let s = 0; U.forEach((u, ui) => BANK.filter((b) => b.ui === ui).forEach((b) => TESTS[s++ % 20].push(b.k))) }
  const KLAB = ['시험 단서 → 이름', '쉬운 말 → 시험 표현', '옳은 짝 찾기', '종합 자료', '쉬운 말 → 이름', '이름 → 쉬운 말'];

  let R, SAVE, MODE, APP;
  const save = () => { if (MODE === 'try') return; try { SAVE(R) } catch (e) { } };

  /* ---------- 기록 ---------- */
  function initR() {
    R.p = R.p || {}; R.L = R.L || {}; R.h = R.h || {}; R.wr = R.wr || {}; R.ex = R.ex || {}; R.ord = R.ord || {}; R.gi = R.gi || {};
    R.hist = R.hist || {}; R.ty = R.ty || {}; R.mc = R.mc || {}; R.log = R.log || []; R.cur = R.cur || 0;
  }
  const H = () => { const d = today(); return R.hist[d] = R.hist[d] || { a: 0, f: 0, s: 0, sk: 0 } };
  function mark(type, key, first, wrong) {
    const h = H(); h.a++; if (first) h.f++;
    const t = R.ty[type] = R.ty[type] || [0, 0]; t[1]++; if (first) t[0]++;
    if (!first) R.mc[key] = (R.mc[key] || 0) + 1;
    R.log.push([today(), type, key, first ? 1 : 0, String(wrong || '').replace(/\|/g, '/')].join('|')); // Firestore는 배열 속 배열을 못 담아 글로 저장
    if (R.log.length > 300) R.log = R.log.slice(-300);
  }
  const lk = (ui, id) => ui + '-' + id;
  const learned = (ui, id) => { const o = R.L[lk(ui, id)]; return !!(o && o.b === 3) };
  function learnMark(ui, id, bit, ok) { // bit 1 = 쉬운 말→이름, 2 = 이름→쉬운 말. 둘 다 혼자 맞히면 익힘 → 1·3·7·14·30일
    const o = R.L[lk(ui, id)] = R.L[lk(ui, id)] || { b: 0, l: 0 };
    if (!ok) { o.b = (o.b || 0) & ~bit; o.l = 0; o.nx = addDays(today(), 1); return }
    o.b = (o.b || 0) | bit;
    if (o.b === 3 && (!o.nx || o.nx <= today()) && o.sd !== today()) { const l = o.l || 0; o.nx = addDays(today(), INT[Math.min(4, l)]); o.l = l + 1; o.sd = today() }
  }
  const grpDone = (ui, j) => U[ui].g[j][1].every((id) => learned(ui, id));
  const learnedN = (ui) => U[ui].q.filter((_, id) => learned(ui, id)).length;
  const ALLQ = U.reduce((a, u) => a + u.q.length, 0);
  const allLearned = () => U.reduce((a, u, ui) => a + learnedN(ui), 0);
  const pDone = (ui) => U[ui].p.filter((_, j) => R.p[ui + '-' + j]).length;
  const ordN = (ui) => U[ui].o.filter((_, i) => R.ord[ui + '-' + i]).length;
  const UB = U.map((u, ui) => BANK.filter((b) => b.ui === ui));
  const unitBank = (ui) => UB[ui];
  const hardN = (ui) => UB[ui].filter((b) => R.h[b.k]).length;
  const grpBank = (ui, j) => UB[ui].filter((b) => b.j === j);
  const gi = (ui) => { let j = R.gi[ui] || 0; if (j >= U[ui].g.length) j = 0; return j };
  function dueList() {
    const d = today(), out = [];
    U.forEach((u, ui) => u.q.forEach((_, id) => { const o = R.L[lk(ui, id)]; if (o && o.nx && o.nx <= d) out.push({ ui, id, nx: o.nx }) }));
    return out.sort((a, b) => a.nx < b.nx ? -1 : a.nx > b.nx ? 1 : 0);
  }
  const wrongList = () => Object.keys(R.wr).filter((k) => BK[k]);
  function nextStep(ui) {
    if (pDone(ui) < U[ui].p.length) return 'story';
    if (learnedN(ui) < U[ui].q.length) return 'body';
    if (hardN(ui) < UB[ui].length) return 'deep';
    if (ordN(ui) < U[ui].o.length) return 'ord';
    return null;
  }

  /* ---------- 화면 틀 ---------- */
  function page(title, inner, sub) {
    APP.innerHTML = `<div class="top">${MODE === 'mom' ? '' : '<button class="home" id="home" title="처음으로">⏮</button>'}<h1>${esc(title)}</h1>${MODE === 'try' ? '<span class="tag">👀 미리보기 · 기록 안 남음</span>' : ''}</div>${sub ? `<div class="sub">${sub}</div>` : ''}${inner}`;
    const h = document.getElementById('home'); if (h) h.onclick = home;
    window.scrollTo(0, 0);
  }
  const bar = (i, n) => `<div class="bar"><div style="width:${Math.round(100 * i / Math.max(1, n))}%"></div></div><div class="cnt">${i} / ${n}</div>`;
  const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f };

  /* 고르기 한 문제: 보기 3개 이상이면 두 번 기회, 두 번 틀리면 정답 + 까닭. 보기 2개면 한 번.
     opt = {title, sub, kind, q, opts:[html], a, why:[html per option]|html, hint, back, one, done(first, wrongIdx|null, skipped)} */
  function ask(opt) {
    const tries = { n: 0, w: null }; if (window.HN_TEST) window.__A = opt.a;
    const two = !opt.one && opt.opts.length > 2;
    const skip = MODE === 'try' ? `<button class="lnk" id="skip">⏭ 건너뛰기</button>` : `<button class="lnk" id="skip">다음 ▶ 넘어가기</button>`;
    page(opt.title, `<div class="card">${opt.kind ? `<div class="kind">${opt.kind}</div>` : ''}<div class="q">${opt.q}</div>
      <div class="opts">${opt.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="num">${NUM[i]}</span>${o}</button>`).join('')}</div>
      ${opt.hint ? `<div id="hintbox"><button class="lnk" id="hint">힌트 보기</button></div>` : ''}<div id="fb"></div></div>
      <div class="nav">${opt.back ? '<button class="btn light" id="back">◀ 이전</button>' : '<span></span>'}${skip}</div>`, opt.sub);
    let hinted = false;
    on('hint', () => { hinted = true; document.getElementById('hintbox').innerHTML = `<div class="fb show">💡 ${opt.hint}</div>` });
    on('back', opt.back);
    on('skip', () => { if (MODE !== 'try') H().sk++; opt.done(MODE === 'try' ? true : null, null, true) });
    const fb = document.getElementById('fb'), bs = [...APP.querySelectorAll('.opt')];
    const whyOf = (i) => Array.isArray(opt.why) ? opt.why[i] : opt.why;
    bs.forEach((b) => b.onclick = () => {
      const i = +b.dataset.i; if (b.disabled) return;
      tries.n++;
      if (i === opt.a) {
        bs.forEach((x) => x.disabled = true); b.classList.add('ok');
        const first = tries.n === 1 && !hinted;
        fb.innerHTML = `<div class="fb ok">${first ? '맞아요.' : hinted && tries.n === 1 ? '힌트로 찾았어요. 다음에 다시 나와요.' : '맞아요. 다음에 다시 나와요.'}${whyOf(i) ? '<br>' + whyOf(i) : ''}</div><div class="nav"><span></span><button class="btn" id="go">다음 ▶</button></div>`;
        on('go', () => opt.done(first, tries.w, false));
        return;
      }
      b.classList.add('no'); b.disabled = true; if (tries.w == null) tries.w = i;
      if (two && tries.n === 1) { fb.innerHTML = `<div class="fb try">한 번 더 생각해 봐요.</div>`; return }
      bs.forEach((x) => x.disabled = true); bs[opt.a].classList.add('ok');
      fb.innerHTML = `<div class="fb show">답은 ${NUM[opt.a]} ${opt.opts[opt.a]}${whyOf(opt.a) ? '<br>' + whyOf(opt.a) : ''}${tries.w != null && Array.isArray(opt.why) ? `<hr>고른 것: ${opt.opts[tries.w]}<br>${opt.why[tries.w]}` : ''}</div><div class="nav"><span></span><button class="btn" id="go">다음 ▶</button></div>`;
      on('go', () => opt.done(false, tries.w, false));
    });
  }
  const desc = (ui, x) => { const q = U[ui].q[x]; return `<b>${esc(q[0])}</b> · ${esc(q[2])}<br><span class="muted">${esc(q[1])}</span>` };

  /* ---------- 처음 화면 ---------- */
  function home() {
    const due = dueList(), wr = wrongList(), ui = R.cur, ns = nextStep(ui);
    const NS = { story: '📖 이야기 읽기', body: '🧩 체화 연습', deep: '🎯 심화', ord: '⏳ 순서 연습' };
    let now;
    if (due.length) now = `<button class="btn big" id="now">🔁 오늘 다시 보기 ${Math.min(due.length, REV_MAX)}개부터</button>`;
    else if (ns) now = `<button class="btn big" id="now">${short1(U[ui].title)} · ${NS[ns]}</button>`;
    else now = `<div class="fb ok">${esc(U[ui].title)}을(를) 다 했어요. 아래에서 다음 단원을 골라요.</div>`;
    const al = allLearned();
    page('별빛 한능검', `<div class="card"><h2>지금 할 것</h2>${now}
      <div class="muted" style="margin-top:10px">체화한 단서 ${al} / ${ALLQ} · 심화 맞힌 문제 ${Object.keys(R.h).length} / ${BANK.length}</div>${bar(al, ALLQ)}</div>
      <div class="card"><h2>단원</h2>${U.map((u, i) => {
        const done = !nextStep(i);
        return `<div class="lrow${i === ui ? ' on' : ''}"><div><div class="ln">${done ? '✓ ' : ''}${esc(u.title)}</div><div class="muted">이야기 ${pDone(i)}/${u.p.length} · 체화 ${learnedN(i)}/${u.q.length} · 심화 ${hardN(i)}/${UB[i].length} · 순서 ${ordN(i)}/${u.o.length}</div></div><button class="btn light" data-u="${i}">열기</button></div>`
      }).join('')}</div>
      <div class="card"><h2>더 하기</h2>
        <div class="lrow"><div><div class="ln">🔁 다시 보기</div><div class="muted">오늘 볼 단서 ${due.length}개 · 심화 오답 ${wr.length}개</div></div><button class="btn light" id="rev">하기</button></div>
        <div class="lrow"><div><div class="ln">📝 실전 50문제</div><div class="muted">전 범위 20회 · 배우지 않은 것도 나와요 · 정답은 끝나고 확인</div></div><button class="btn light" id="ex">열기</button></div>
      </div>
      <div class="foot"><button class="lnk" id="find">🔎 찾아보기</button></div>
      <div class="muted foot">연습 문제는 공부용으로 새로 쓴 것이라 기출 원문과 달라요.</div>`);
    on('now', () => due.length ? review() : go(ui, ns));
    on('rev', review); on('ex', examList); on('find', () => find(ui));
    APP.querySelectorAll('[data-u]').forEach((b) => b.onclick = () => { R.cur = +b.dataset.u; save(); unit(R.cur) });
  }
  function go(ui, s) { ({ story: () => story(ui), body: () => groups(ui, 'body'), deep: () => groups(ui, 'deep'), ord: () => ordList(ui) })[s]() }

  function unit(ui) {
    const u = U[ui], ns = nextStep(ui);
    const row = (k, name, info) => `<div class="lrow${ns === k ? ' on' : ''}"><div><div class="ln">${name}</div><div class="muted">${info}</div></div><button class="btn${ns === k ? '' : ' light'}" data-s="${k}">${ns === k ? '지금 하기' : '열기'}</button></div>`;
    page(u.title, `<div class="card">
      ${row('story', '📖 이야기', `한 문장씩 읽고 확인 · ${pDone(ui)} / ${u.p.length}`)}
      ${row('body', '🧩 체화', `묶음 ${u.g.length}개 · 두 개씩 · 두 방향 다 맞히면 익힘 · ${learnedN(ui)} / ${u.q.length}`)}
      ${row('deep', '🎯 심화', `묶음을 체화하면 열려요 · 맞힌 문제 ${hardN(ui)} / ${UB[ui].length}`)}
      ${row('ord', '⏳ 순서', `무엇이 먼저 일어났을까 · ${ordN(ui)} / ${u.o.length}`)}
      </div><div class="foot"><button class="lnk" id="find">🔎 이 단원 찾아보기</button></div>`);
    APP.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => go(ui, b.dataset.s));
    on('find', () => find(ui));
  }

  /* ---------- 📖 이야기: 한 화면 한 문장 → 두 개 중 고르기 ---------- */
  const sents = (t) => t.split(/(?<=[.?!])\s+/).filter(Boolean);
  function story(ui) {
    let j = U[ui].p.findIndex((_, j) => !R.p[ui + '-' + j]); if (j < 0) j = 0;
    readP(ui, j, 0);
  }
  function readP(ui, j, k) {
    const u = U[ui], p = u.p[j], ss = sents(p[1]);
    page('📖 ' + p[0], `<div class="card"><div class="kind">${esc(short1(u.title))} 이야기 ${j + 1} / ${u.p.length} · 문장 ${k + 1} / ${ss.length}</div>
      <div class="sent">${esc(ss[k])}</div></div>
      <div class="nav"><button class="btn light" id="back">◀ 이전</button><button class="btn" id="next">다음 ▶</button></div>
      <div class="foot"><button class="lnk" id="list">이야기 목록</button></div>`);
    on('back', () => k > 0 ? readP(ui, j, k - 1) : j > 0 ? readP(ui, j - 1, sents(u.p[j - 1][1]).length - 1) : unit(ui));
    on('next', () => k < ss.length - 1 ? readP(ui, j, k + 1) : checkP(ui, j));
    on('list', () => storyList(ui));
  }
  function checkP(ui, j) {
    const u = U[ui], p = u.p[j];
    const others = u.p.map((_, x) => x).filter((x) => x !== j), o = others[Math.floor(Math.random() * others.length)];
    const ord = Math.random() < .5 ? [p[2], u.p[o][2]] : [u.p[o][2], p[2]];
    ask({
      title: '📖 ' + p[0], kind: '방금 읽은 이야기를 떠올려요', q: '방금 읽은 이야기의 <b class="k">시험 단서</b>는 어느 쪽일까요?',
      opts: ord.map(esc), a: ord.indexOf(p[2]), one: true, back: () => readP(ui, j, sents(p[1]).length - 1),
      done: (first, w, sk) => {
        if (sk) { if (MODE === 'try') R.p[ui + '-' + j] = 1; return clueP(ui, j, false) }
        mark('story', ui + '-p' + j, first); H().s++;
        if (first) R.p[ui + '-' + j] = 1;
        save(); clueP(ui, j, !first);
      }
    });
  }
  function clueP(ui, j, wrong) {
    const u = U[ui], p = u.p[j], last = j === u.p.length - 1;
    page('📖 ' + p[0], `<div class="card"><div class="kind">시험 단서</div><div class="clue">${esc(p[2])}</div>
      ${wrong ? `<div class="fb try">이야기를 한 번 더 읽으면 단서가 보여요.</div>` : ''}</div>
      <div class="nav"><button class="btn light" id="again">◀ 다시 읽기</button><button class="btn" id="next">${last ? '이야기 끝 ▶' : '다음 이야기 ▶'}</button></div>`);
    on('again', () => readP(ui, j, 0));
    on('next', () => {
      if (!last) return readP(ui, j + 1, 0);
      const miss = u.p.findIndex((_, x) => !R.p[ui + '-' + x]);
      if (miss >= 0 && miss !== j && MODE !== 'try') { page('📖 이야기', `<div class="card center-box"><p>아직 확인을 못 한 이야기가 있어요.</p><button class="btn" id="m">${esc(u.p[miss][0])} 다시 읽기</button></div>`); on('m', () => readP(ui, miss, 0)); return }
      unit(ui);
    });
  }
  function storyList(ui) {
    const u = U[ui];
    page('📖 이야기 목록', `<div class="card">${u.p.map((p, j) => `<div class="lrow"><div class="ln">${R.p[ui + '-' + j] ? '✓ ' : ''}${esc(p[0])}</div><button class="btn light" data-j="${j}">읽기</button></div>`).join('')}</div>`);
    APP.querySelectorAll('[data-j]').forEach((b) => b.onclick = () => readP(ui, +b.dataset.j, 0));
  }

  /* ---------- 묶음 고르기 ---------- */
  function groups(ui, mode) {
    const u = U[ui], cur = gi(ui);
    page((mode === 'body' ? '🧩 체화 · ' : '🎯 심화 · ') + short1(u.title), `<div class="card"><h2>공부할 묶음</h2>
      ${u.g.map(([name, ls], j) => {
        const d = grpDone(ui, j), ln = ls.filter((id) => learned(ui, id)).length, gb = grpBank(ui, j), hn = gb.filter((b) => R.h[b.k]).length;
        const lock = mode === 'deep' && !d && MODE !== 'try';
        const info = mode === 'body' ? `익힌 단서 ${ln} / ${ls.length}` : lock ? '체화를 마치면 열려요' : `맞힌 문제 ${hn} / ${gb.length}`;
        const fin = mode === 'body' ? d : hn === gb.length;
        return `<div class="lrow${j === cur ? ' on' : ''}${lock ? ' lock' : ''}"><div><div class="ln">${fin ? '✓ ' : (j + 1) + '. '}${esc(name)}</div><div class="muted">${info}</div></div>${lock ? '<span class="muted">🔒</span>' : `<button class="btn light" data-g="${j}">하기</button>`}</div>`
      }).join('')}
      ${mode === 'deep' ? `<div class="lrow"><div><div class="ln">📚 단원 종합 자료</div><div class="muted">긴 문장 → 다섯 이름 · ${UB[ui].filter((b) => b.kind === 3 && R.h[b.k]).length} / ${u.m.length}</div></div><button class="btn light" id="m3">하기</button></div>` : ''}
      </div><div class="foot"><button class="lnk" id="u">단원으로</button></div>`);
    APP.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => { const j = +b.dataset.g; R.gi[ui] = j; save(); mode === 'body' ? bodyIntro(ui, j) : deepRun(ui, grpBank(ui, j), j) });
    on('m3', () => deepRun(ui, UB[ui].filter((b) => b.kind === 3), -1));
    on('u', () => unit(ui));
  }

  /* ---------- 🧩 체화: 두 개씩 카드 → 덮고 쉬운 말→이름, 이름→쉬운 말 ---------- */
  function bodyIntro(ui, j) {
    const u = U[ui], [name, ls] = u.g[j], un = ls.filter((id) => !learned(ui, id));
    const all = !un.length, ids = all ? ls : un.slice(0, 2);
    page('🧩 ' + name, `<div class="card"><div class="kind">${esc(short1(u.title))} · 묶음 ${j + 1} / ${u.g.length} · 익힌 단서 ${ls.length - un.length} / ${ls.length}</div>
      <h2>${all ? '다 익혔어요. 묶음 전체를 섞어 볼까요?' : ids.length === 2 ? '둘은 뭐가 다를까요?' : '한 가지 더 기억해 볼까요?'}</h2>
      ${ids.map((id) => `<div class="ccard"><b>${esc(u.q[id][0])}</b><div>${esc(u.q[id][2])}</div><div class="muted">시험 단서: ${esc(u.q[id][1])}</div></div>`).join('')}
      <p class="muted">이름을 손으로 가리고 쉬운 말을 소리 내 말해 봐요. 다음엔 이름만 보고 뜻을 골라요.</p>
      <button class="btn" id="go">카드 덮고 ${ids.length * 2}문제 풀기</button></div>
      <div class="nav"><button class="btn light" id="gl">◀ 묶음 목록</button>${grpDone(ui, j) ? '<button class="btn light" id="dp">🎯 이 묶음 심화 ▶</button>' : '<span></span>'}</div>`);
    on('go', () => bodyRun(ui, j, ids));
    on('gl', () => groups(ui, 'body')); on('dp', () => deepRun(ui, grpBank(ui, j), j));
  }
  function bodyRun(ui, j, ids) {
    const Q = shuf(ids).map((id) => ({ ui, id, k: 4 })).concat(shuf(ids).map((id) => ({ ui, id, k: 5 })));
    bodyAsk({ Q, n: Q.length, d: 0, score: 0, ids, ui, j });
  }
  function learnOpts(ui, id, small) { // 두 개 비교 중이면 그 둘, 아니면 묶음에서 세 개
    if (small && small.length === 2 && small.includes(id)) return shuf(small);
    const pool = POOL[ui][GOF[ui][id]];
    return shuf([id].concat(shuf(pool.filter((x) => x !== id)).slice(0, 2)));
  }
  function bodyAsk(st) {
    if (!st.Q.length) return bodyEnd(st);
    const it = st.Q.shift(), ui = it.ui, u = U[ui], q = u.q[it.id], opts = learnOpts(ui, it.id, st.rev ? null : st.ids);
    const toName = it.k === 4;
    ask({
      title: st.rev ? '🔁 다시 보기' : '🧩 ' + u.g[GOF[ui][it.id]][0], sub: bar(st.d, st.n),
      kind: (st.rev ? esc(short1(u.title)) + ' · ' : '') + (toName ? '이야기와 어울리는 이름은?' : '이 이름과 이어지는 이야기는?'),
      q: `<div class="quote">${esc(toName ? q[2] : q[0])}</div>`,
      opts: opts.map((x) => esc(toName ? u.q[x][0] : u.q[x][2])), a: opts.indexOf(it.id), one: opts.length === 2,
      hint: esc(toName ? q[1] : '시험 단서: ' + q[1]), why: opts.map((x) => desc(ui, x)),
      done: (first, w, sk) => {
        st.d++;
        if (sk && MODE === 'try') return bodyAsk(st);
        if (sk) { if (!it.r) { st.Q.push(Object.assign({}, it, { r: 1 })); st.n++ } return bodyAsk(st) }
        mark(st.rev ? 'rev' : 'body', lk(ui, it.id), first, w != null ? (toName ? u.q[opts[w]][0] : u.q[opts[w]][2]) : '');
        learnMark(ui, it.id, toName ? 1 : 2, first);
        if (first) st.score++; else if (!it.r) { st.Q.push(Object.assign({}, it, { r: 1 })); st.n++ }
        save(); bodyAsk(st);
      }
    });
  }
  function bodyEnd(st) {
    if (st.rev) return review();
    const ui = st.ui, j = st.j, ls = U[ui].g[j][1], ln = ls.filter((id) => learned(ui, id)).length, done = grpDone(ui, j);
    page('🧩 연습 마침', `<div class="card center-box"><p>도움 없이 ${st.score} / ${st.n}번 맞혔어요.</p>
      <p class="muted">이 묶음에서 두 방향을 다 익힌 단서 ${ln} / ${ls.length}</p>
      <div class="nav"><button class="btn light" id="gl">묶음 목록</button>${done ? '<button class="btn" id="dp">🎯 이 묶음 심화 ▶</button>' : '<button class="btn" id="more">이어서 하기 ▶</button>'}</div></div>`);
    on('gl', () => groups(ui, 'body')); on('more', () => bodyIntro(ui, j)); on('dp', () => deepRun(ui, grpBank(ui, j), j));
  }

  /* ---------- 🎯 심화 ---------- */
  function makeQ(b) {
    const u = U[b.ui], q = u.q, id = b.id;
    if (b.kind === 3) {
      const picks = shuf([0, 1, 2, 3, 4]), m = u.m;
      return { kind: '자료가 가리키는 것은?', q: m[id][3], opts: picks.map((x) => m[x][0]), a: picks.indexOf(id), why: picks.map((x) => `<b>${esc(m[x][0])}</b> · ${esc(m[x][1])}<br><span class="muted">${esc(m[x][2])}</span>`) };
    }
    const pool = POOL[b.ui][b.j], picks = [id].concat(shuf(pool.filter((x) => x !== id)).slice(0, 4));
    if (b.kind === 2) { // 이름 — 단서가 바르게 이어진 짝 (틀린 짝은 서로 단서를 바꿔 붙임)
      const raw = picks.map((x, r) => { const y = r === 0 ? x : picks[r % 4 + 1]; return { ok: r === 0, t: q[x][0] + ' — ' + q[y][1], why: desc(b.ui, x) + (r === 0 ? '' : `<br>이 단서의 주인공은 <b>${esc(q[y][0])}</b>이에요.`) } });
      const o = shuf(raw);
      return { kind: '이름과 단서가 바르게 이어진 짝은?', q: u.g[b.j][0], opts: o.map((x) => x.t), a: o.findIndex((x) => x.ok), why: o.map((x) => x.why) };
    }
    const o = shuf(picks);
    if (b.kind === 0) return { kind: '이 단서는 무엇을 가리킬까?', q: q[id][1], opts: o.map((x) => q[x][0]), a: o.indexOf(id), why: o.map((x) => desc(b.ui, x)) };
    return { kind: '같은 내용을 시험에서는 어떻게 표현할까?', q: q[id][2], opts: o.map((x) => q[x][1]), a: o.indexOf(id), why: o.map((x) => desc(b.ui, x)) };
  }
  function deepRun(ui, list, j) {
    const left = list.filter((b) => !R.h[b.k]);
    const pick = shuf(left.length ? left : list).slice(0, 5);
    deepAsk({ Q: pick.map((b) => ({ b })), n: pick.length, d: 0, ui, j, score: 0 });
  }
  function deepAsk(st) {
    if (!st.Q.length) return deepEnd(st);
    const it = st.Q.shift(), b = it.b, mq = makeQ(b), u = U[b.ui];
    ask({
      title: st.wr ? '🔁 심화 오답' : '🎯 심화', sub: bar(st.d, st.n), kind: esc(short1(u.title)) + ' · ' + mq.kind,
      q: `<div class="quote">${esc(mq.q)}</div>`, opts: mq.opts.map(esc), a: mq.a, why: mq.why,
      hint: b.kind === 3 ? esc(u.m[b.id][2]) : b.kind === 2 ? '먼저 이 단서를 찾아봐요: ' + esc(u.q[b.id][2]) : b.kind === 0 ? esc(u.q[b.id][2]) : '이름은 ' + esc(u.q[b.id][0]) + '이에요.',
      done: (first, w, sk) => {
        st.d++;
        if (sk) { if (MODE !== 'try' && !it.r) { st.Q.push({ b, r: 1 }); st.n++ } return deepAsk(st) }
        mark(st.wr ? 'rev' : 'deep', b.k, first, w != null ? mq.opts[w] : '');
        if (first) { R.h[b.k] = 1; delete R.wr[b.k]; st.score++ } else { R.wr[b.k] = 1; if (!it.r) { st.Q.push({ b, r: 1 }); st.n++ } }
        save(); deepAsk(st);
      }
    });
  }
  function deepEnd(st) {
    if (st.wr) return review();
    const ui = st.ui;
    page('🎯 심화 마침', `<div class="card center-box"><p>도움 없이 ${st.score} / ${st.n}번 맞혔어요.</p><p class="muted">이 단원 심화 ${hardN(ui)} / ${UB[ui].length} · 틀린 문제는 🔁 다시 보기에 모였어요.</p>
      <div class="nav"><button class="btn light" id="gl">묶음 목록</button><button class="btn" id="more">5문제 더 ▶</button></div></div>`);
    on('gl', () => groups(ui, 'deep'));
    on('more', () => deepRun(ui, st.j >= 0 ? grpBank(ui, st.j) : UB[ui].filter((b) => b.kind === 3), st.j));
  }

  /* ---------- 🔁 다시 보기(모든 단원) ---------- */
  function review() {
    const due = dueList(), wr = wrongList();
    page('🔁 다시 보기', `<div class="card"><h2>기억을 꺼내 봐요</h2>
      ${due.length ? `<button class="btn big" id="d">단서 ${Math.min(REV_MAX, due.length)}개 다시 보기</button>` : '<p class="muted">오늘 다시 볼 단서는 없어요.</p>'}
      ${wr.length ? `<button class="btn big light" id="w" style="margin-top:10px">심화 오답 ${Math.min(WR_MAX, wr.length)}개 풀기</button>` : '<p class="muted">남은 심화 오답이 없어요.</p>'}
      <p class="muted">혼자 두 방향을 맞힌 단서는 1일, 3일, 7일, 14일, 30일 뒤에 다시 만나요. 틀리면 다음 날 처음부터.</p></div>
      <div class="foot"><button class="lnk" id="h">처음으로</button></div>`);
    on('h', home);
    on('d', () => { const Q = shuf(due.slice(0, REV_MAX).map((x) => ({ ui: x.ui, id: x.id, k: Math.random() < .5 ? 4 : 5 }))); bodyAsk({ Q, n: Q.length, d: 0, score: 0, rev: true }) });
    on('w', () => { const L = shuf(wr).slice(0, WR_MAX).map((k) => ({ b: BK[k] })); deepAsk({ Q: L, n: L.length, d: 0, score: 0, wr: true }) });
  }

  /* ---------- 📝 실전 50문제 20회: 고르면 저장하고 다음, 정답은 끝나고 ---------- */
  const exA = (i) => (R.ex[i] = R.ex[i] || { a: [] }).a;
  const okN = (a) => a.filter((x) => x.split('|')[1] === '1').length;
  function examList() {
    page('📝 실전 50문제', `<div class="card"><p class="muted">모든 단원이 섞여 있어요. 20회는 서로 겹치지 않아요. 고르면 바로 저장되고, 정답은 50문제를 다 풀고 확인해요.</p>
      <div class="grid">${TESTS.map((t, i) => { const a = (R.ex[i] || { a: [] }).a; return `<button class="gbtn${a.length === 50 ? ' done' : ''}" data-t="${i}">${i + 1}회<br><small>${a.length === 50 ? okN(a) + ' / 50' : a.length ? a.length + '번까지' : '시작'}</small></button>` }).join('')}</div></div>
      <div class="foot"><button class="lnk" id="h">처음으로</button></div>`);
    APP.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => exam(+b.dataset.t));
    on('h', home);
  }
  function exam(i) {
    const a = exA(i);
    if (a.length >= TESTS[i].length) return examReport(i);
    const b = BK[TESTS[i][a.length]], mq = makeQ(b); if (window.HN_TEST) window.__A = mq.a;
    page('📝 ' + (i + 1) + '회', `<div class="card"><div class="kind">${a.length + 1} / ${TESTS[i].length} · ${esc(short1(U[b.ui].title))} · ${mq.kind}</div><div class="q"><div class="quote">${esc(mq.q)}</div></div>
      <div class="opts">${mq.opts.map((o, j) => `<button class="opt" data-i="${j}"><span class="num">${NUM[j]}</span>${esc(o)}</button>`).join('')}</div></div>
      <div class="foot"><button class="lnk" id="out">◀ 나가기 (이어서 할 수 있어요)</button>${MODE === 'try' ? ' <button class="lnk" id="skip">⏭ 건너뛰기</button>' : ''}</div>`, bar(a.length, TESTS[i].length));
    on('out', examList);
    const pickIt = (j) => { // 키|맞음|고른 보기|정답 보기
      const ok = j === mq.a; a.push([b.k, ok ? 1 : 0, String(mq.opts[j]).replace(/\|/g, '/'), String(mq.opts[mq.a]).replace(/\|/g, '/')].join('|'));
      if (MODE !== 'try') { mark('exam', b.k, ok, ok ? '' : mq.opts[j]); if (ok) R.h[b.k] = 1; else R.wr[b.k] = 1; save() }
      exam(i);
    };
    on('skip', () => pickIt(mq.a));
    APP.querySelectorAll('.opt').forEach((x) => x.onclick = () => pickIt(+x.dataset.i));
  }
  function examReport(i) {
    const a = exA(i).map((x) => x.split('|')), w = a.filter((x) => x[1] !== '1');
    page('📝 ' + (i + 1) + '회 결과', `<div class="card center-box"><p>${a.length - w.length} / ${a.length} 정답</p><p class="muted">배점 없이 맞힌 개수로 셌어요.</p>
      <div class="nav">${w.length ? '<button class="btn" id="wr">오답만 다시 풀기</button>' : '<span></span>'}<button class="btn light" id="re">이 회차 다시 풀기</button></div></div>
      <div class="card">${a.map((x, j) => { const b = BK[x[0]]; return `<details><summary>${j + 1}. ${x[1] === '1' ? '✓ 정답' : '✗ 오답'} · ${esc(short1(U[b.ui].title))} · ${KLAB[b.kind]}</summary>${x[1] === '1' ? '' : `<div class="muted">내 답: ${esc(x[2])}</div>`}<div>정답: <b>${esc(x[3])}</b></div><div class="muted">${b.kind === 3 ? esc(U[b.ui].m[b.id][3]) : desc(b.ui, b.id)}</div></details>` }).join('')}</div>
      <div class="foot"><button class="lnk" id="l">회차 목록</button></div>`);
    on('l', examList);
    on('wr', () => { const L = w.map((x) => ({ b: BK[x[0]] })); deepAsk({ Q: L, n: L.length, d: 0, score: 0, wr: true }) });
    on('re', () => { if (confirm('이 회차 결과를 지우고 처음부터 풀까요? 다시 보기 기록은 남아요.')) { R.ex[i] = { a: [] }; save(); exam(i) } });
  }

  /* ---------- ⏳ 순서: 둘 중 먼저 일어난 일 ---------- */
  const short = (x) => x.replace(/\d{3,4}년?(\.\d+)?|\d세기/g, '').replace(/\s+·/g, '·').replace(/\s{2,}/g, ' ').trim();
  function ordList(ui) {
    const u = U[ui];
    page('⏳ 순서 연습', `<div class="card"><h2>무엇이 먼저 일어났을까?</h2>${u.o.map((x, i) => `<div class="lrow"><div class="ln">${R.ord[ui + '-' + i] ? '✓ ' : ''}${esc(x.split(': ')[0])}</div><button class="btn light" data-i="${i}">하기</button></div>`).join('')}</div><div class="foot"><button class="lnk" id="u">단원으로</button></div>`);
    APP.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => ordRun(ui, +b.dataset.i));
    on('u', () => unit(ui));
  }
  function ordRun(ui, i) {
    const x = U[ui].o[i], name = x.split(': ')[0], seq = x.slice(name.length + 2).split(' → ');
    ordStep(ui, i, name, seq, 0, 0);
  }
  function ordStep(ui, i, name, seq, step, wrong) {
    if (step >= seq.length - 1) {
      if (MODE !== 'try') { mark('ord', ui + '-o' + i, !wrong); if (!wrong) R.ord[ui + '-' + i] = 1; save() } else R.ord[ui + '-' + i] = 1;
      page('⏳ ' + name, `<div class="card"><h2>순서 확인</h2><ol class="seq">${seq.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        ${wrong ? `<div class="fb try">헷갈린 곳이 ${wrong}번 있었어요. 다시 해서 한 번에 맞히면 ✓가 붙어요.</div>` : '<div class="fb ok">한 번도 안 헷갈렸어요.</div>'}
        <div class="nav"><button class="btn light" id="l">순서 목록</button><button class="btn" id="re">다시 하기</button></div></div>`);
      on('l', () => ordList(ui)); on('re', () => ordRun(ui, i)); return;
    }
    const a = seq[step], b = seq[step + 1 + Math.floor(Math.random() * (seq.length - step - 1))];
    const two = Math.random() < .5 ? [a, b] : [b, a]; if (window.HN_TEST) window.__O = two.indexOf(a);
    page('⏳ ' + name, `<div class="card">${step ? `<div class="kind">지금까지</div><div class="clue">${seq.slice(0, step).map((s) => esc(short(s))).join(' → ')}</div>` : ''}
      <div class="q">${step ? '이어서 먼저 일어난 일은?' : '더 먼저 일어난 일은?'}</div>
      <div class="opts">${two.map((s, j) => `<button class="opt" data-j="${j}">${esc(short(s))}</button>`).join('')}</div><div id="fb"></div></div>
      <div class="foot"><button class="lnk" id="ol">◀ 순서 목록</button>${MODE === 'try' ? ' <button class="lnk" id="skip">⏭ 건너뛰기</button>' : ''}</div>`);
    on('skip', () => ordStep(ui, i, name, seq, step + 1, wrong)); on('ol', () => ordList(ui));
    APP.querySelectorAll('.opt').forEach((btn) => btn.onclick = () => {
      if (two[+btn.dataset.j] === a) return ordStep(ui, i, name, seq, step + 1, wrong);
      btn.classList.add('no'); btn.disabled = true;
      document.getElementById('fb').innerHTML = `<div class="fb try">그 일은 조금 뒤예요. 다른 쪽이 먼저예요.</div>`;
      wrong++;
    });
  }

  /* ---------- 🔎 찾아보기 ---------- */
  function find(ui) {
    const sel = `<select id="us">${U.map((u, i) => `<option value="${i}"${i === ui ? ' selected' : ''}>${esc(u.title)}</option>`).join('')}<option value="x"${ui === 'x' ? ' selected' : ''}>쉬운 낱말 풀이</option></select>`;
    let body = '';
    if (ui === 'x') body = EX.map(([a, b]) => `<details><summary>${esc(a)}</summary>${esc(b)}</details>`).join('');
    else {
      const u = U[ui];
      body = `<h2>이야기</h2>${u.p.map((p) => `<details><summary>${esc(p[0])}</summary>${sents(p[1]).map(esc).join('<br>')}<div class="clue">${esc(p[2])}</div></details>`).join('')}
        <h2>보충 낱말</h2>${u.w.map(([a, b]) => `<details><summary>${esc(a)}</summary>${esc(b)}</details>`).join('')}
        <h2>단서 (묶음별)</h2>${u.g.map(([name, ls]) => `<div class="kind" style="margin-top:10px">${esc(name)}</div>` + ls.map((id) => `<details><summary>${esc(u.q[id][0])}</summary>${esc(u.q[id][2])}<div class="muted">${esc(u.q[id][1])}</div></details>`).join('')).join('')}`;
    }
    page('🔎 찾아보기', `<div class="card">${sel}<div class="flist">${body}</div></div>`);
    document.getElementById('us').onchange = (e) => find(e.target.value === 'x' ? 'x' : +e.target.value);
  }

  /* ---------- 📊 엄마 리포트 ---------- */
  function report() {
    const days = Object.keys(R.hist).sort().slice(-14).reverse();
    const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
    const TY = { story: '📖 이야기 확인', body: '🧩 체화', deep: '🎯 심화', rev: '🔁 다시 보기', exam: '📝 실전', ord: '⏳ 순서' };
    const nameOf = (k) => {
      if (BK[k]) { const b = BK[k], u = U[b.ui]; return short1(u.title) + ' ' + (b.kind === 3 ? u.m[b.id][0] : b.kind === 2 ? '「' + u.g[b.j][0] + '」 짝' : u.q[b.id][0]) + ' (' + KLAB[b.kind] + ')' }
      const [ui, r] = k.split('-'); const u = U[+ui]; if (!u || r == null) return k;
      if (r[0] === 'p') return short1(u.title) + ' 이야기 「' + u.p[+r.slice(1)][0] + '」';
      if (r[0] === 'o') return short1(u.title) + ' 순서 「' + u.o[+r.slice(1)].split(': ')[0] + '」';
      return u.q[+r] ? short1(u.title) + ' ' + u.q[+r][0] + ' (체화)' : k;
    };
    const top = Object.entries(R.mc).sort((a, b) => b[1] - a[1]).slice(0, 15);
    const recentWrong = R.log.map((x) => typeof x === 'string' ? x.split('|') : x).filter((x) => String(x[3]) === '0' && x[4]).slice(-12).reverse();
    const exams = TESTS.map((t, i) => R.ex[i] && R.ex[i].a.length ? `<tr><td>${i + 1}회</td><td>${R.ex[i].a.length >= t.length ? okN(R.ex[i].a) + ' / ' + t.length : R.ex[i].a.length + '번까지'}</td></tr>` : '').join('');
    page('📊 별빛 한능검 리포트', `
      <div class="card"><h2>단원별</h2><table><tr><th>단원</th><th>이야기</th><th>체화</th><th>심화</th><th>순서</th></tr>
      ${U.map((u, i) => `<tr><td>${esc(short1(u.title))}</td><td>${pDone(i)}/${u.p.length}</td><td>${learnedN(i)}/${u.q.length}</td><td>${hardN(i)}/${UB[i].length}</td><td>${ordN(i)}/${u.o.length}</td></tr>`).join('')}</table>
      <p class="muted">체화 = 쉬운 말→이름, 이름→쉬운 말 두 방향을 혼자(힌트 없이 첫 시도) 맞힌 단서. 오늘 다시 볼 단서 ${dueList().length}개 · 심화 오답 ${wrongList().length}개.</p></div>
      <div class="card"><h2>최근 14일</h2>${days.length ? `<table><tr><th>날짜</th><th>푼 문제</th><th>첫 시도 정답</th><th>읽은 이야기</th><th>넘어감</th></tr>${days.map((d) => { const h = R.hist[d]; return `<tr><td>${d.slice(5)}</td><td>${h.a}</td><td>${pct(h.f, h.a)}</td><td>${h.s}</td><td>${h.sk || 0}</td></tr>` }).join('')}</table>` : '<p class="muted">아직 기록이 없어요.</p>'}</div>
      <div class="card"><h2>종류별 첫 시도 정답</h2><table>${Object.keys(TY).map((t) => { const v = R.ty[t] || [0, 0]; return `<tr><td>${TY[t]}</td><td>${v[0]} / ${v[1]}</td><td>${pct(v[0], v[1])}</td></tr>` }).join('')}</table></div>
      ${exams ? `<div class="card"><h2>📝 실전 50문제</h2><table>${exams}</table></div>` : ''}
      <div class="card"><h2>자주 헷갈린 것</h2>${top.length ? `<table>${top.map(([k, n]) => `<tr><td>${esc(nameOf(k))}</td><td>${n}번</td></tr>`).join('')}</table>` : '<p class="muted">아직 없어요.</p>'}
      ${recentWrong.length ? `<h2 style="margin-top:14px">최근 고른 오답</h2><table>${recentWrong.map((x) => `<tr><td>${String(x[0]).slice(5)}</td><td>${esc(nameOf(x[2]))}</td><td class="muted">고른 것: ${esc(x[4])}</td></tr>`).join('')}</table>` : ''}</div>
      <div class="foot"><a class="lnk" href="./">앱 열기</a> · <a class="lnk" href="./#try">👀 미리보기</a></div>`);
  }

  window.HNE = {
    boot(o) {
      R = o.rec || {}; SAVE = o.save; MODE = o.mode || ''; APP = document.getElementById('app');
      if (MODE === 'try') R = JSON.parse(JSON.stringify(R));
      initR();
      if (MODE === 'mom') return report();
      home();
    },
    _t: { BANK, TESTS, POOL, makeQ }
  };
})();
