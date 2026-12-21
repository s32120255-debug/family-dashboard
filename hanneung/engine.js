/* 별빛 한능검 엔진 — 단원마다 📖 이야기 → 🧩 체화(2·3·5개) → 🃏 단서 카드 → 🎯 심화 5지선다 → ⏳ 순서, 🔁 다시 보기(1·3·7·14·30일), 🔎 찾아보기.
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
  const SETS = [[0, 1], [2, 3, 4], [0, 1, 2, 3, 4]], SETN = ['둘을 비교해', '세 개를 구별해', '다섯 개를 섞어 봐'];
  const CARDS_PER = 10, REV_MAX = 20;

  let R, SAVE, MODE, APP, MOMOK;
  const save = () => { if (MODE === 'try') return; try { SAVE(R) } catch (e) { } };

  /* ---------- 문장 나누기 ---------- */
  const sents = (t) => t.split(/(?<=[.?!])\s+/).filter(Boolean);

  /* ---------- 단서 카드(q + 보충 낱말 w) ---------- */
  const CARD = U.map((u, ui) => u.q.map((q, i) => ({ k: ui + '-q' + i, a: q[0], t: q[1] })).concat(u.w.map((w, i) => ({ k: ui + '-w' + i, a: w[0], t: w[1], w: 1 }))));
  const base = (s) => s.replace(/\(.*?\)/g, '').replace(/\s/g, '').replace(/^(고구려|백제|신라|발해|고려|조선|통일신라)/, '').replace(/(대왕|왕|여왕)$/, '') || s.replace(/\s/g, '');
  const flat = (s) => s.replace(/\s|·|\(|\)/g, '');
  const STOP = new Set(['하였다', '있었다', '되었다', '이었다', '였다', '이다', '것이다', '설치', '관련', '연결된다', '연결', '사용', '중심', '활동', '시기', '국가', '정부', '전개', '추진', '이후', '당시', '지역', '우리', '나라', '사람', '처음', '신라', '백제', '고구려', '고려', '조선', '발해', '일본', '중국', '왕의', '왕이', '때의', '이야', '거야', '있어', '했어', '만든', '세운', '시대', '조직', '세력', '운동', '전쟁', '사건', '정치', '제도', '기구', '단체', '이름', '수도', '국왕', '하는', '나중', '함께', '모든', '다른', '대한', '통해', '위해', '이끈', '맺은', '만들', '그때', '이때', '지금', '최초', '마지막', '주도', '기반', '강화', '확대', '이루', '영향', '계기', '결과', '대표', '실시', '시행', '발표', '시작', '발생', '수립', '확립', '조선의', '년대']);
  const toks = (s) => (s.match(/[가-힣A-Za-z0-9]{2,}/g) || []).map((w) => w.replace(/(으로|에서|에게|하고|하여|하며|이며|이고|이나|와의|과의|을|를|은|는|이|가|의|와|과|에|도|로)$/, '')).filter((w) => w.length >= 2 && !STOP.has(w) && !/^\d+$/.test(w));
  const KIND = (a) => /(왕|종|조|군)$/.test(a) && a.length <= 5 ? 'king' : /(운동|항쟁|혁명|시위|봉기|의병|정변|군란|난)$/.test(a) ? 'mov' : /(전투|대첩|싸움|양요|호란|참변|전쟁)$/.test(a) ? 'war' : /(조약|협약|선언|성명|장정|각서|합의서|의정서|조규|약조)$/.test(a) ? 'deal' : /(법|제|령|과|전)$/.test(a) ? 'law' : /(회|단|당|부|군|대|사|청|원|감|성)$/.test(a) ? 'org' : 'x';
  function cardOpts(ui, card, n) {
    const A = base(card.a), T = flat(card.t), Tt = new Set(toks(card.t));
    const names = {}; CARD[ui].forEach((c) => { (names[c.a] = names[c.a] || []).push(c.t) });
    U[ui].m.forEach((m) => { (names[m[0]] = names[m[0]] || []).push(m[1] + ' ' + m[2]) });
    const ok = (x) => {
      if (x === card.a) return false; const B = base(x);
      if (B === A || B.includes(A) || A.includes(B)) return false;
      if (T.includes(B) || (B.length >= 4 && T.includes(B.slice(0, B.length - 2)))) return false;
      if (names[x].some((t) => flat(t).includes(A))) return false;
      if (names[x].some((t) => toks(t).some((w) => Tt.has(w)))) return false;
      return true;
    };
    const cand = shuf(Object.keys(names).filter(ok)), kind = KIND(card.a);
    const out = [], seen = new Set();
    for (const x of cand.filter((x) => KIND(x) === kind).concat(cand.filter((x) => KIND(x) !== kind))) {
      const B = base(x); if (seen.has(B) || [...seen].some((y) => y.includes(B) || B.includes(y))) continue;
      seen.add(B); out.push(x); if (out.length >= n) break;
    }
    return out;
  }

  /* ---------- 기록 ---------- */
  function initR() {
    R.p = R.p || {}; R.m = R.m || {}; R.c = R.c || {}; R.stg = R.stg || {}; R.hard = R.hard || {}; R.ord = R.ord || {};
    R.hist = R.hist || {}; R.ty = R.ty || {}; R.mc = R.mc || {}; R.log = R.log || []; R.cur = R.cur || 0;
  }
  const H = () => { const d = today(); return R.hist[d] = R.hist[d] || { a: 0, f: 0, s: 0, sk: 0 } };
  function mark(type, key, first, wrong) {
    const h = H(); h.a++; if (first) h.f++;
    const t = R.ty[type] = R.ty[type] || [0, 0]; t[1]++; if (first) t[0]++;
    if (!first) R.mc[key] = (R.mc[key] || 0) + 1;
    R.log.push([today(), type, key, first ? 1 : 0, String(wrong || '').replace(/\|/g, '/')].join('|')); // Firestore는 배열 속 배열을 못 담아 글로 저장 if (R.log.length > 300) R.log = R.log.slice(-300);
  }
  const skipMark = () => { H().sk++ };
  function sched(obj, ok) { // 간격 복습: 첫 시도 정답이면 한 칸 올라감, 틀리면 처음부터(내일)
    if (ok) { const l = obj.l || 0; obj.nx = addDays(today(), INT[Math.min(4, l)]); obj.l = l + 1 } else { obj.l = 0; obj.nx = addDays(today(), 1) }
  }
  const stg = (ui) => R.stg[ui] = R.stg[ui] || [0, 0, 0];
  const pDone = (ui) => U[ui].p.filter((_, j) => R.p[ui + '-' + j]).length;
  const cKnown = (ui) => CARD[ui].filter((c) => R.c[c.k] && R.c[c.k].l >= 2).length;
  const cSeen = (ui) => CARD[ui].filter((c) => R.c[c.k]).length;
  const hardN = (ui) => U[ui].m.filter((_, i) => R.hard[ui + '-' + i]).length;
  const ordN = (ui) => U[ui].o.filter((_, i) => R.ord[ui + '-' + i]).length;
  function dueList() {
    const d = today(), out = [];
    U.forEach((u, ui) => u.m.forEach((m, i) => { const o = R.m[ui + '-' + i]; if (o && o.nx && o.nx <= d) out.push({ t: 'm', ui, i, nx: o.nx }) }));
    U.forEach((u, ui) => CARD[ui].forEach((c) => { const o = R.c[c.k]; if (o && o.nx && o.nx <= d) out.push({ t: 'c', ui, c, nx: o.nx }) }));
    return out.sort((a, b) => a.nx < b.nx ? -1 : a.nx > b.nx ? 1 : 0);
  }
  function nextStep(ui) { // 단원에서 지금 할 것
    const s = stg(ui);
    if (pDone(ui) < U[ui].p.length) return 'story';
    if (!s[0] || !s[1] || !s[2]) return 'body';
    if (cKnown(ui) < CARD[ui].length && CARD[ui].some((c) => !R.c[c.k])) return 'card';
    if (hardN(ui) < 5) return 'deep';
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

  /* 고르기 한 문제: 두 번 기회(보기 2개면 한 번), 두 번 틀리면 정답 + 까닭.
     opt = {title, sub, kind, q, opts:[html], a, why, one, done(first, wrongIdx|null, skipped), back} */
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
    on('skip', () => { if (MODE !== 'try') skipMark(); opt.done(MODE === 'try' ? true : null, null, true) });
    const fb = document.getElementById('fb'), bs = [...APP.querySelectorAll('.opt')];
    bs.forEach((b) => b.onclick = () => {
      const i = +b.dataset.i; if (b.disabled) return;
      tries.n++;
      if (i === opt.a) {
        bs.forEach((x) => x.disabled = true); b.classList.add('ok');
        const first = tries.n === 1 && !hinted;
        fb.innerHTML = `<div class="fb ok">${first ? '맞아요.' : '맞아요. 다음에 다시 나와요.'}${opt.why ? '<br>' + opt.why : ''}</div><div class="nav"><span></span><button class="btn" id="go">다음 ▶</button></div>`;
        on('go', () => opt.done(first, tries.w, false));
        return;
      }
      b.classList.add('no'); b.disabled = true; if (tries.w == null) tries.w = i;
      if (two && tries.n === 1) { fb.innerHTML = `<div class="fb try">한 번 더 생각해 봐요.</div>`; return }
      bs.forEach((x) => x.disabled = true); bs[opt.a].classList.add('ok');
      fb.innerHTML = `<div class="fb show">답은 ${NUM[opt.a]} ${opt.opts[opt.a]}${opt.why ? '<br>' + opt.why : ''}</div><div class="nav"><span></span><button class="btn" id="go">다음 ▶</button></div>`;
      on('go', () => opt.done(false, tries.w, false));
    });
  }

  /* ---------- 처음 화면 ---------- */
  function home() {
    const due = dueList(), ui = R.cur, ns = nextStep(ui);
    const NS = { story: '📖 이야기 읽기', body: '🧩 체화 연습', card: '🃏 단서 카드', deep: '🎯 심화 5문제', ord: '⏳ 순서 연습' };
    let now = '';
    if (due.length) now = `<button class="btn big" id="now">🔁 오늘 다시 보기 ${Math.min(due.length, REV_MAX)}개부터</button>`;
    else if (ns) now = `<button class="btn big" id="now">${U[ui].title.split(' ')[0]} · ${NS[ns]}</button>`;
    else now = `<div class="fb ok">${esc(U[ui].title)}을(를) 다 했어요. 아래에서 다음 단원을 골라요.</div>`;
    page('별빛 한능검', `<div class="card"><h2>지금 할 것</h2>${now}</div>
      <div class="card"><h2>단원</h2>${U.map((u, i) => {
        const s = stg(i), done = !nextStep(i);
        return `<div class="lrow${i === ui ? ' on' : ''}"><div><div class="ln">${done ? '✓ ' : ''}${esc(u.title)}</div><div class="muted">이야기 ${pDone(i)}/${u.p.length} · 체화 ${s.filter(Boolean).length}/3 · 카드 ${cKnown(i)}/${CARD[i].length} · 심화 ${hardN(i)}/5 · 순서 ${ordN(i)}/${u.o.length}</div></div><button class="btn light" data-u="${i}">열기</button></div>`
      }).join('')}</div>
      <div class="foot"><button class="lnk" id="find">🔎 찾아보기</button></div>
      <div class="muted foot">연습 문제는 공부용으로 새로 쓴 것이라 기출 원문과 달라요.</div>`);
    on('now', () => due.length ? review() : go(ui, ns));
    on('find', () => find(ui));
    APP.querySelectorAll('[data-u]').forEach((b) => b.onclick = () => { R.cur = +b.dataset.u; save(); unit(R.cur) });
  }
  function go(ui, s) { ({ story: () => story(ui), body: () => body(ui), card: () => cards(ui), deep: () => deep(ui), ord: () => ordList(ui) })[s]() }

  function unit(ui) {
    const u = U[ui], s = stg(ui), ns = nextStep(ui), lock = !s[2] && MODE !== 'try';
    const row = (k, name, info, btn) => `<div class="lrow${ns === k ? ' on' : ''}${btn === 'lock' ? ' lock' : ''}"><div><div class="ln">${name}</div><div class="muted">${info}</div></div>${btn === 'lock' ? '<span class="muted">🔒</span>' : `<button class="btn${ns === k ? '' : ' light'}" data-s="${k}">${ns === k ? '지금 하기' : '열기'}</button>`}</div>`;
    page(u.title, `<div class="card">
      ${row('story', '📖 이야기', `한 문장씩 읽고 확인 · ${pDone(ui)} / ${u.p.length}`)}
      ${row('body', '🧩 체화 연습', `둘 비교 → 셋 구별 → 다섯 섞기 · ${s.filter(Boolean).length} / 3단계`)}
      ${row('card', '🃏 단서 카드', `단서 보고 이름 고르기 · 익힌 카드 ${cKnown(ui)} / ${CARD[ui].length}`)}
      ${row('deep', '🎯 심화 5지선다', lock ? '체화 3단계를 마치면 열려요' : `긴 문장에서 찾기 · 혼자 맞힌 개념 ${hardN(ui)} / 5`, lock ? 'lock' : '')}
      ${row('ord', '⏳ 순서 연습', `무엇이 먼저 일어났을까 · ${ordN(ui)} / ${u.o.length}`)}
      </div><div class="foot"><button class="lnk" id="find">🔎 이 단원 찾아보기</button></div>`);
    APP.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => go(ui, b.dataset.s));
    on('find', () => find(ui));
  }

  /* ---------- 📖 이야기: 한 화면 한 문장 → 두 개 중 고르기 ---------- */
  function story(ui, j0) {
    const u = U[ui];
    let j = j0 != null ? j0 : u.p.findIndex((_, j) => !R.p[ui + '-' + j]); if (j < 0) j = 0;
    readP(ui, j, 0);
  }
  function readP(ui, j, k) {
    const u = U[ui], p = u.p[j], ss = sents(p[1]);
    page('📖 ' + p[0], `<div class="card"><div class="kind">${esc(u.title.split(' ')[0])} 이야기 ${j + 1} / ${u.p.length} · 문장 ${k + 1} / ${ss.length}</div>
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
      why: '', done: (first, w, sk) => {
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
      if (miss >= 0 && miss !== j && MODE !== 'try') return page('📖 이야기', `<div class="card center-box"><p>아직 확인을 못 한 이야기가 있어요.</p><button class="btn" id="m">${esc(u.p[miss][0])} 다시 읽기</button></div>`, '') || on('m', () => readP(ui, miss, 0));
      unit(ui);
    });
  }
  function storyList(ui) {
    const u = U[ui];
    page('📖 이야기 목록', `<div class="card">${u.p.map((p, j) => `<div class="lrow"><div class="ln">${R.p[ui + '-' + j] ? '✓ ' : ''}${esc(p[0])}</div><button class="btn light" data-j="${j}">읽기</button></div>`).join('')}</div>`);
    APP.querySelectorAll('[data-j]').forEach((b) => b.onclick = () => readP(ui, +b.dataset.j, 0));
  }

  /* ---------- 🧩 체화: 장면 → 이름, 이름 → 단서 ---------- */
  function body(ui) {
    const s = stg(ui); let k = s.indexOf(0); if (k < 0) k = 2;
    bodyIntro(ui, k);
  }
  function bodyIntro(ui, k) {
    const u = U[ui], s = stg(ui);
    const tabs = SETN.map((n, i) => `<button class="chip${i === k ? ' on' : ''}" data-k="${i}"${i > 0 && !s[i - 1] && MODE !== 'try' ? ' disabled' : ''}>${s[i] ? '✓ ' : ''}${i + 1}단계</button>`).join('');
    page('🧩 체화 · ' + SETN[k], `<div class="chips">${tabs}</div><div class="card">
      ${SETS[k].map((i) => `<div class="ccard"><b>${esc(u.m[i][0])}</b><div>${esc(u.m[i][1])}</div><div class="muted">단서: ${esc(u.m[i][2])}</div></div>`).join('')}
      <p class="muted">이름을 가리면 어떤 말로 설명할 수 있을까요?</p>
      <button class="btn" id="go">카드 덮고 시작하기</button></div>`);
    APP.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { if (!b.disabled) bodyIntro(ui, +b.dataset.k) });
    on('go', () => bodyRun(ui, k));
  }
  function bodyRun(ui, k) {
    const g = SETS[k], a = shuf(g);
    const Q = a.map((i) => ({ i, f: k < 2 ? 1 : 2 })); if (k < 2) Q.push(...shuf(g).map((i) => ({ i, f: 0 })));
    const st = { Q, n: Q.length, d: 0, miss: {} };
    bodyAsk(ui, k, st);
  }
  function bodyAsk(ui, k, st) {
    if (!st.Q.length) return bodyEnd(ui, k, st);
    const u = U[ui], it = st.Q.shift(), m = u.m[it.i], g = SETS[k], ans = shuf(g);
    const f = it.f;
    const head = f === 0 ? '이 이름에 맞는 단서는?' : f === 1 ? '어떤 이름과 이어질까?' : '이 단서는 누구(무엇)일까?';
    ask({
      title: '🧩 ' + SETN[k], sub: bar(st.d, st.n), kind: head, q: `<div class="quote">${esc(f === 0 ? m[0] : f === 1 ? m[1] : m[2])}</div>`,
      opts: ans.map((x) => esc(f === 0 ? u.m[x][2] : u.m[x][0])), a: ans.indexOf(it.i), one: true,
      hint: f === 0 ? esc(m[1]) : f === 1 ? esc(m[2]) : esc(m[1]),
      done: (first, w, sk) => {
        st.d++; const key = ui + '-' + it.i;
        if (sk && MODE === 'try') return bodyAsk(ui, k, st);
        if (sk) { if (!it.r) { st.Q.push(Object.assign({}, it, { r: 1 })); st.n++ } st.miss[it.i] = 1; return bodyAsk(ui, k, st) }
        mark('body', key, first, w != null ? u.m[ans[w]][0] : '');
        const o = R.m[key] = R.m[key] || {};
        if (!first) { st.miss[it.i] = 1; o.l = 0; o.nx = addDays(today(), 1); if (!it.r) { st.Q.push(Object.assign({}, it, { r: 1 })); st.n++ } }
        else if (k === 2 || f === 0 || it.r) { delete st.miss[it.i]; if (!o.nx || o.nx <= today()) sched(o, true) }
        save();
        if (!first && w != null) return compare(ui, it.i, ans[w], () => bodyAsk(ui, k, st));
        bodyAsk(ui, k, st);
      }
    });
  }
  function compare(ui, a, b, next) {
    const u = U[ui], c = (i) => `<div class="ccard"><b>${esc(u.m[i][0])}</b><div>${esc(u.m[i][1])}</div><div class="muted">단서: ${esc(u.m[i][2])}</div></div>`;
    page('헷갈린 두 가지', `<div class="card"><div class="kind">차이를 찾아봐요</div>${c(a)}${c(b)}<p class="muted">다음에는 단서를 소리 내서 말해 봐요. 이 문제는 뒤에서 한 번 더 나와요.</p><button class="btn" id="go">다음 ▶</button></div>`);
    on('go', next);
  }
  function bodyEnd(ui, k, st) {
    const s = stg(ui), ok = !Object.keys(st.miss).length;
    if (ok || MODE === 'try') { s[k] = 1; save() }
    if (!ok && MODE !== 'try') return page('🧩 ' + SETN[k], `<div class="card center-box"><p>헷갈린 개념이 남았어요. 잠깐 쉬고 이 단계를 다시 해 봐요.</p><button class="btn" id="re">이 단계 다시 하기</button></div><div class="foot"><button class="lnk" id="u">단원으로</button></div>`) || (on('re', () => bodyIntro(ui, k)), on('u', () => unit(ui)));
    const m = U[ui].m[SETS[k][SETS[k].length - 1]];
    page('🧩 ' + SETN[k] + ' 마침', `<div class="card"><div class="kind">마지막으로 말해 볼까요?</div><div class="ccard"><b>${esc(m[0])}</b><div>무슨 단서로 알아봤어요? 한 가지만 소리 내서 말해 봐요.</div></div>
      <details><summary>단서 확인</summary>${esc(m[2])}</details>
      <div class="nav"><button class="btn light" id="u">단원으로</button><button class="btn" id="go">${k < 2 ? '다음 단계 ▶' : '🃏 단서 카드로 ▶'}</button></div></div>`);
    on('u', () => unit(ui)); on('go', () => k < 2 ? bodyIntro(ui, k + 1) : cards(ui));
  }

  /* ---------- 🃏 단서 카드: 단서 보고 이름 셋 중 고르기 ---------- */
  function cards(ui) {
    const d = today();
    const due = CARD[ui].filter((c) => R.c[c.k] && R.c[c.k].nx && R.c[c.k].nx <= d);
    const fresh = CARD[ui].filter((c) => !R.c[c.k]);
    let pick = due.concat(fresh).slice(0, CARDS_PER), extra = false;
    if (!pick.length) { pick = shuf(CARD[ui]).slice(0, CARDS_PER); extra = true }
    const st = { Q: pick.map((c) => ({ c })), n: pick.length, d: 0, wrong: 0, extra };
    cardAsk(ui, st);
  }
  function cardAsk(ui, st) {
    if (!st.Q.length) return cardEnd(ui, st);
    const it = st.Q.shift(), c = it.c, ds = cardOpts(ui, c, 2), opts = shuf([c.a].concat(ds));
    ask({
      title: '🃏 단서 카드', sub: bar(st.d, st.n), kind: c.w ? '보충 낱말 · 설명을 보고 이름을 골라요' : '단서를 보고 이름을 골라요',
      q: `<div class="quote">${esc(c.t)}</div>`, opts: opts.map(esc), a: opts.indexOf(c.a),
      why: `<b>${esc(c.a)}</b> — ${esc(c.t)}`,
      done: (first, w, sk) => {
        st.d++;
        if (sk && MODE === 'try') return cardAsk(ui, st);
        if (sk) { if (!it.r) { st.Q.push({ c, r: 1 }); st.n++ } return cardAsk(ui, st) }
        mark('card', c.k, first, w != null ? opts[w] : '');
        const o = R.c[c.k] = R.c[c.k] || { l: 0 };
        if (!it.r && !st.extra) sched(o, first);
        if (!first) { st.wrong++; if (!it.r) { st.Q.push({ c, r: 1 }); st.n++ } }
        save(); cardAsk(ui, st);
      }
    });
  }
  function cardEnd(ui, st) {
    const left = CARD[ui].filter((c) => !R.c[c.k]).length;
    page('🃏 단서 카드', `<div class="card center-box"><p>${st.n}문제를 마쳤어요.${st.wrong ? ` 헷갈린 카드 ${st.wrong}장은 내일 다시 나와요.` : ''}</p>
      <p class="muted">처음 보는 카드 ${left}장 남음 · 두 번 다른 날 혼자 맞히면 「익힌 카드」가 돼요.</p>
      <div class="nav"><button class="btn light" id="u">단원으로</button>${left ? '<button class="btn" id="more">10장 더 ▶</button>' : ''}</div></div>`);
    on('u', () => unit(ui)); on('more', () => cards(ui));
  }

  /* ---------- 🎯 심화: 긴 문장 → 다섯 이름 ---------- */
  function deep(ui) {
    if (!stg(ui)[2] && MODE !== 'try') return unit(ui);
    const st = { Q: shuf([0, 1, 2, 3, 4]).map((i) => ({ i })), n: 5, d: 0 };
    deepAsk(ui, st);
  }
  function deepAsk(ui, st) {
    const u = U[ui];
    if (!st.Q.length) { page('🎯 심화', `<div class="card center-box"><p>혼자 맞힌 개념 ${hardN(ui)} / 5</p><div class="nav"><button class="btn light" id="u">단원으로</button><button class="btn" id="go">⏳ 순서 연습 ▶</button></div></div>`); on('u', () => unit(ui)); on('go', () => ordList(ui)); return }
    const it = st.Q.shift(), m = u.m[it.i], ans = shuf([0, 1, 2, 3, 4]);
    ask({
      title: '🎯 심화 5지선다', sub: bar(st.d, st.n), kind: '자료가 가리키는 것은?', q: `<div class="quote">${esc(m[3])}</div>`,
      opts: ans.map((x) => esc(u.m[x][0])), a: ans.indexOf(it.i), why: `${esc(m[0])} · ${esc(m[2])}`,
      done: (first, w, sk) => {
        st.d++;
        if (sk) { if (MODE !== 'try' && !it.r) { st.Q.push({ i: it.i, r: 1 }); st.n++ } return deepAsk(ui, st) }
        const key = ui + '-' + it.i; mark('deep', key, first, w != null ? u.m[ans[w]][0] : '');
        if (first) R.hard[key] = 1;
        const o = R.m[key] = R.m[key] || {}; if (!first) { o.l = 0; o.nx = addDays(today(), 1) }
        save();
        if (!first && w != null) return compare(ui, it.i, ans[w], () => deepAsk(ui, st));
        deepAsk(ui, st);
      }
    });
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
    const skip = `<div class="foot"><button class="lnk" id="ol">◀ 순서 목록</button>${MODE === 'try' ? ' <button class="lnk" id="skip">⏭ 건너뛰기</button>' : ''}</div>`;
    page('⏳ ' + name, `<div class="card">${step ? `<div class="kind">지금까지</div><div class="clue">${seq.slice(0, step).map((s) => esc(short(s))).join(' → ')}</div>` : ''}
      <div class="q">${step ? '이어서 먼저 일어난 일은?' : '더 먼저 일어난 일은?'}</div>
      <div class="opts">${two.map((s, j) => `<button class="opt" data-j="${j}">${esc(short(s))}</button>`).join('')}</div><div id="fb"></div></div>${skip}`);
    on('skip', () => ordStep(ui, i, name, seq, step + 1, wrong)); on('ol', () => ordList(ui));
    APP.querySelectorAll('.opt').forEach((btn) => btn.onclick = () => {
      if (two[+btn.dataset.j] === a) return ordStep(ui, i, name, seq, step + 1, wrong);
      btn.classList.add('no'); btn.disabled = true;
      document.getElementById('fb').innerHTML = `<div class="fb try">그 일은 조금 뒤예요. 다른 쪽이 먼저예요.</div>`;
      wrong++;
    });
  }

  /* ---------- 🔁 다시 보기(모든 단원) ---------- */
  function review() {
    const list = dueList().slice(0, REV_MAX);
    if (!list.length) return home();
    const st = { Q: list, n: list.length, d: 0 };
    revAsk(st);
  }
  function revAsk(st) {
    if (!st.Q.length) { page('🔁 다시 보기', `<div class="card center-box"><p>오늘 다시 보기를 마쳤어요.</p><button class="btn" id="h">처음으로</button></div>`); on('h', home); return }
    const it = st.Q.shift(), ui = it.ui, u = U[ui];
    if (it.t === 'm') {
      const m = u.m[it.i], ans = shuf([0, 1, 2, 3, 4]);
      return ask({
        title: '🔁 다시 보기', sub: bar(st.d, st.n), kind: esc(u.title.split(' ')[0]) + ' · 이 단서는 누구(무엇)일까?', q: `<div class="quote">${esc(m[2])}</div>`,
        opts: ans.map((x) => esc(u.m[x][0])), a: ans.indexOf(it.i), why: `${esc(m[0])} — ${esc(m[1])}`,
        done: (first, w, sk) => { st.d++; if (!sk) { const key = ui + '-' + it.i; mark('rev', key, first, w != null ? u.m[ans[w]][0] : ''); sched(R.m[key], first); save() } revAsk(st) }
      });
    }
    const c = it.c, opts = shuf([c.a].concat(cardOpts(ui, c, 2)));
    ask({
      title: '🔁 다시 보기', sub: bar(st.d, st.n), kind: esc(u.title.split(' ')[0]) + ' · 단서를 보고 이름을 골라요', q: `<div class="quote">${esc(c.t)}</div>`,
      opts: opts.map(esc), a: opts.indexOf(c.a), why: `<b>${esc(c.a)}</b> — ${esc(c.t)}`,
      done: (first, w, sk) => { st.d++; if (!sk) { mark('rev', c.k, first, w != null ? opts[w] : ''); sched(R.c[c.k], first); save() } revAsk(st) }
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
        <h2>단서 카드</h2>${u.q.map(([a, b]) => `<details><summary>${esc(a)}</summary>${esc(b)}</details>`).join('')}`;
    }
    page('🔎 찾아보기', `<div class="card">${sel}<div class="flist">${body}</div></div>`);
    document.getElementById('us').onchange = (e) => find(e.target.value === 'x' ? 'x' : +e.target.value);
  }

  /* ---------- 📊 엄마 리포트 ---------- */
  function report() {
    const days = Object.keys(R.hist).sort().slice(-14).reverse();
    const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
    const TY = { story: '📖 이야기 확인', body: '🧩 체화', card: '🃏 단서 카드', deep: '🎯 심화', ord: '⏳ 순서', rev: '🔁 다시 보기' };
    const nameOf = (k) => { const [ui, r] = k.split('-'); const u = U[+ui]; if (!u) return k; if (r[0] === 'q') return u.q[+r.slice(1)][0]; if (r[0] === 'w') return u.w[+r.slice(1)][0]; if (r[0] === 'p') return '이야기 「' + u.p[+r.slice(1)][0] + '」'; if (r[0] === 'o') return '순서 「' + u.o[+r.slice(1)].split(': ')[0] + '」'; return u.m[+r][0] };
    const top = Object.entries(R.mc).sort((a, b) => b[1] - a[1]).slice(0, 15);
    const recentWrong = R.log.map((x) => typeof x === 'string' ? x.split('|') : x).filter((x) => x[3] === '0' && x[4]).slice(-12).reverse();
    page('📊 별빛 한능검 리포트', `
      <div class="card"><h2>단원별</h2><table><tr><th>단원</th><th>이야기</th><th>체화</th><th>카드 익힘</th><th>심화</th><th>순서</th></tr>
      ${U.map((u, i) => `<tr><td>${esc(u.title.split(' ')[0])}</td><td>${pDone(i)}/${u.p.length}</td><td>${stg(i).filter(Boolean).length}/3</td><td>${cKnown(i)}/${CARD[i].length} <span class="muted">(본 ${cSeen(i)})</span></td><td>${hardN(i)}/5</td><td>${ordN(i)}/${u.o.length}</td></tr>`).join('')}</table>
      <p class="muted">카드 익힘 = 다른 날 두 번 이상 첫 시도에 맞힌 카드. 오늘 다시 볼 것 ${dueList().length}개.</p></div>
      <div class="card"><h2>최근 14일</h2>${days.length ? `<table><tr><th>날짜</th><th>푼 문제</th><th>첫 시도 정답</th><th>읽은 이야기</th><th>넘어감</th></tr>${days.map((d) => { const h = R.hist[d]; return `<tr><td>${d.slice(5)}</td><td>${h.a}</td><td>${pct(h.f, h.a)}</td><td>${h.s}</td><td>${h.sk || 0}</td></tr>` }).join('')}</table>` : '<p class="muted">아직 기록이 없어요.</p>'}</div>
      <div class="card"><h2>종류별 첫 시도 정답</h2><table>${Object.keys(TY).map((t) => { const v = R.ty[t] || [0, 0]; return `<tr><td>${TY[t]}</td><td>${v[0]} / ${v[1]}</td><td>${pct(v[0], v[1])}</td></tr>` }).join('')}</table></div>
      <div class="card"><h2>자주 헷갈린 것</h2>${top.length ? `<table>${top.map(([k, n]) => `<tr><td>${esc(nameOf(k))}</td><td>${n}번</td></tr>`).join('')}</table>` : '<p class="muted">아직 없어요.</p>'}
      ${recentWrong.length ? `<h2 style="margin-top:14px">최근 고른 오답</h2><table>${recentWrong.map((x) => `<tr><td>${x[0].slice(5)}</td><td>${esc(nameOf(x[2]))}</td><td class="muted">고른 것: ${esc(x[4])}</td></tr>`).join('')}</table>` : ''}</div>
      <div class="foot"><a class="lnk" href="./">앱 열기</a> · <a class="lnk" href="./#try">👀 미리보기</a></div>`);
  }

  window.HNE = {
    boot(o) {
      R = o.rec || {}; SAVE = o.save; MODE = o.mode || ''; MOMOK = o.momOk; APP = document.getElementById('app');
      if (MODE === 'try') R = JSON.parse(JSON.stringify(R));
      initR();
      if (MODE === 'mom') return report();
      home();
    },
    _t: { CARD, cardOpts, base, toks, KIND, short, sents }
  };
})();
