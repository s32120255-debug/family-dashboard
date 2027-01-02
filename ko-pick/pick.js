/* 선지 보는 법 (엄마 1/2 「문제를 풀어 맞추는 게 아니라 그 과정을 알려 주는 설계」 → 「그래 그러자」, 국어부터 두 주)
   ko-review(금요일)와 매일 누적 문제가 같이 쓰는 한 가지 방법. 화면이 없는 부품이라 앱 목록에는 안 넣음.
   순서: 다른 말 찾기 → 한쪽씩 보고 지우기 → 헷갈리면 필요한 한 줄만.
   도움은 시훈이 기록으로 줄임(엄마 1/2 「시훈이 실력에 맞춰서 단계 올라가는 건」). 두 앱 기록을 합쳐 봄:
     show 보여 주기 한 번 → together 같이 하기 → 서로 다른 날 2번 한 번에 맞히면 alone 혼자 하기(빨라도 ALONE 날부터)
     → 혼자 하다 같은 순서에서 2번 새면 다시 together, 한 번에 맞히면 alone. 숫자는 아래 UP·DOWN·BACK.
   날짜(PLAN)는 미리보기에만 씀.

   문제 c = { q, p?(HTML), g?(HTML), o:[정답, 오답…], fix?, sk }
   sk = { o:[무엇을 알면 풀리나: 정답, 오답, 오답], st:[{h 어디만 보나, q 물음 하나, tip 헷갈리면 볼 한 줄, bad:[지울 보기 번호], y:{보기 번호: 까닭}}] }
        오답은 어느 한 st의 bad에 꼭 한 번씩만. 0(정답)은 bad에 없음. y는 그 순서까지 남아 있는 보기 모두에.
   두 가지가 섞인 보기(앞·뒤가 따로 맞고 틀림)에만 씀. <보기>에 처음 듣는 이야기가 있는 문제엔 쓰지 말고 <보기>부터 읽게 함.

   KO_PICK.mode(날짜, {five, review}) → 'show' | 'together' | 'alone'. five = koFive/state, review = koReview/state 문서. 안 주면(미리보기) 날짜로.
   KO_PICK.state(날짜, docs) → {mode, got 한 번에 맞힌 날 수, need, slips, log[{d, md, ok, s}]}, KO_PICK.words(날짜, docs) → 리포트 한 줄
   기록 읽는 곳: five.days[날짜].a[문제] = {md, c, sl, d}, review.units['날짜:파트'].sk[칸] = {md, s}(s = 샌 순서, 0 없음, -1 모르겠어요). 끝난 것만.
   KO_PICK.html(c, g, {mode, ord, cut}) → 화면 글. g = 저장해 둔 진행(없으면 {}), ord = 보기 차례(번호 배열)
   KO_PICK.on(root, c, g, {mode, save(g), finish({mode, ok, slip})}) → save는 저장하고 다시 그리기. slip = 처음 샌 순서(0 없음, 1·2 = st 몇 번째)
   KO_PICK.slip(c, j) → 혼자 풀다 고른 오답 j가 샌 순서 {n, h, q, why} | null,  KO_PICK.slipHTML(c, j) → 그 한 줄 */
(() => {
  const PLAN = [['2027-01-04', 'show'], ['2027-01-08', 'together']]; // 이 날까지. 그 뒤(1/11~)는 alone
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const G = (g) => Object.assign({ i: 0, x: [], w: 0, m: -1, t: 0, s: 0 }, g);
  const css = document.createElement('style');
  css.textContent = `.kp .opt{display:block;width:100%;text-align:left;border:2px solid #333;background:#fff;color:inherit;border-radius:12px;padding:5px 11px;margin:4px 0;font:inherit;font-size:17px;min-height:38px}
.kp .opt:disabled{cursor:default;color:inherit}.kp .opt.cut{background:#f3f5f9;border-color:#d6dfee;color:#7b879c;text-decoration:line-through}.kp .opt.no{border-color:#d6dfee;color:#7b879c;background:#f3f5f9}.kp .opt.yes{border-color:#2f7a4f;background:#e4f3ea}
.kp .kt{background:#e9f0fb;border-radius:12px;font-size:17px;padding:5px 12px;margin:3px 0}.kp .see{font-size:17px;line-height:1.45;border:2px solid #d6dfee;border-radius:12px;padding:4px 12px;margin-bottom:6px}
.kp .pg{display:flex;gap:10px;align-items:center}.kp .pg svg{flex:none;width:118px;height:auto}.kp .o2{display:grid;grid-template-columns:1fr 1fr;gap:0 8px}
.kp .ks{color:#5d6b85;font-size:16px}.kp .kq{font-size:20px;margin:2px 0 4px}.kp .km{border-radius:12px;padding:7px 12px;margin:6px 0;background:#fff8e1;font-size:17px}.kp .km.ok{background:#e4f3ea}
.kp .kb{background:#2f5fa3;color:#fff;border:2px solid #2f5fa3;border-radius:12px;padding:9px 18px;font:inherit;font-size:18px;margin:4px 0;cursor:pointer}.kp .kb.g{background:#fff;color:#2f5fa3}`;
  document.head.appendChild(css);
  const ALONE = '2027-01-11', UP = 2, DOWN = 2, BACK = 1;
  function logOf({ five, review } = {}) {
    const L = [], ok = ['show', 'together', 'alone'];
    Object.entries((five || {}).days || {}).forEach(([d, D]) => Object.values((D || {}).a || {}).forEach((a) => {
      if (!a || !a.d || !ok.includes(a.md)) return; const c = a.c || [];
      if (a.md === 'show') L.push({ d, md: 'show', ok: true, s: 0 }); else if (c.length) L.push({ d, md: a.md, ok: c[0] === 0, s: c[0] === 0 ? 0 : a.sl || 0 }) }));
    Object.entries((review || {}).units || {}).forEach(([k, u]) => Object.values((u || {}).sk || {}).forEach((g) => { if (g && ok.includes(g.md)) L.push({ d: k.slice(0, 10), md: g.md, ok: !g.s, s: g.s || 0 }) }));
    return L.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  }
  function state(day, docs) {
    const log = logOf(docs).filter((x) => x.d <= day); let md = 'show', days = new Set(), need = UP, slips = {};
    log.forEach((x) => {
      if (md === 'show') { md = 'together'; if (x.md === 'show') return }
      if (x.md === 'together' && md === 'together') { if (x.ok) days.add(x.d); if (days.size >= need) { md = 'alone'; slips = {} } }
      else if (x.md === 'alone' && md === 'alone' && x.s) { slips[x.s] = (slips[x.s] || 0) + 1; if (slips[x.s] >= DOWN) { md = 'together'; days = new Set(); need = BACK } }
    });
    return { mode: md === 'alone' && day < ALONE ? 'together' : md, got: days.size, need, slips, log };
  }
  const mode = (d, docs) => { if (docs) return state(d, docs).mode; const r = PLAN.find((x) => d <= x[0]); return r ? r[1] : 'alone' };
  function words(d, docs) {
    const s = state(d, docs), t = s.log.filter((x) => x.md === 'together'), a = s.log.filter((x) => x.md === 'alone'), sl = s.log.filter((x) => !x.ok && x.s > 0);
    return `지금은 <b>${{ show: '보여 주기', together: '같이 하기', alone: '혼자 하기' }[s.mode]}</b>예요.`
      + (s.mode === 'together' ? s.got >= s.need ? ' 혼자 할 준비가 됐어요. 1/11부터 혼자 해요.' : ` 한 번에 맞힌 날이 ${s.need - s.got}번 더 있으면 혼자 해요.` : '')
      + (t.length ? `<br>같이 할 때 한 번에 ${t.filter((x) => x.ok).length} / ${t.length}` : '') + (a.length ? `<br>혼자 할 때 한 번에 ${a.filter((x) => x.ok).length} / ${a.length}` : '')
      + (sl.length ? `<br>샌 곳: 첫째 지우기 ${sl.filter((x) => x.s === 1).length}번, 둘째 지우기 ${sl.filter((x) => x.s === 2).length}번` : '');
  }
  function html(c, g0, { mode: md = 'together', ord }) {
    const g = G(g0), K = c.sk, n = K.st.length, show = md === 'show', T = K.st[g.i - 1], O = ord || c.o.map((t, i) => i), o2 = c.o.every((t) => t.length < 16) ? 'o2' : '';
    const head = `<div class="ks">선지 보는 법 ${g.i + 1} / ${n + 1}${show ? ' · 이렇게 풀어요' : ''}</div><div class="pg">${c.p ? `<div class="kt">${c.p}</div>` : ''}${c.g || ''}</div><div class="kq">${esc(c.q)}</div>`;
    if (!g.i) {
      const see = `<div class="see">${O.map((i) => `<div>· ${esc(c.o[i])}</div>`).join('')}</div>`;
      if (show) return `<div class="kp">${head}${see}<div class="km">먼저 답을 고르지 않아요. 보기들을 훑어보고 <b>서로 다른 말</b>을 찾아요.<br>알아야 할 것은 <b>${esc(K.o[0])}</b>예요.</div><button class="kb" data-kn>다음 ▶</button></div>`;
      const ko = [1, 0, 2].map((i, j, a) => a[(j + c.q.length) % 3]);
      return `<div class="kp">${head}${see}<div>보기들을 훑어봐요. <b>무엇을 알면</b> 풀 수 있을까요?</div>${ko.map((i) => `<button class="opt ${g.m === i && i ? 'no' : ''}" data-kk="${i}">${esc(K.o[i])}</button>`).join('')}${g.m > 0 ? '<div class="km">보기들에 그 말이 있나요? 서로 다른 말을 찾아봐요.</div>' : ''}</div>`;
    }
    const gone = show ? K.st.slice(0, g.i).flatMap((s) => s.bad) : g.x, left = T.bad.filter((i) => !gone.includes(i)).length, all = !left;
    return `<div class="kp">${head}<div><b>${T.h}</b> ${T.q}<br><span class="ks">${show ? '틀린 것을 지워요.' : all ? '다 지웠어요.' : `틀린 것 ${left}개를 눌러 지워요.`}</span></div>
      <div class="${o2}">${O.map((i) => `<button class="opt ${gone.includes(i) ? 'cut' : all && g.i === n ? 'yes' : ''}" data-kx="${i}" ${gone.includes(i) || all ? 'disabled' : ''}>${esc(c.o[i])}</button>`).join('')}</div>
      ${show ? `<div class="km ok">${T.bad.map((i) => T.y[i]).join('<br>')}</div>` : g.m >= 0 && T.y[g.m] ? `<div class="km ${T.bad.includes(g.m) ? 'ok' : ''}">${T.y[g.m]}</div>` : ''}${g.t && !all ? `<div class="km">${T.tip}</div>` : ''}
      ${all ? `<button class="kb" data-kn>${g.i < n ? '다음 ▶' : '하나 남았어요 ▶'}</button>` : g.t ? '' : '<button class="kb g" data-kt>헷갈리면 한 줄 보기</button>'}</div>`;
  }
  function on(root, c, g0, { mode: md = 'together', save, finish }) {
    const g = G(g0), n = c.sk.st.length, each = (s, f) => root.querySelectorAll(s).forEach((e) => e.onclick = () => f(e));
    each('[data-kk]', (e) => { const i = +e.dataset.kk; save(i ? { ...g, m: i } : { ...g, i: 1, m: -1 }) });
    each('[data-kx]', (e) => { const i = +e.dataset.kx; save(c.sk.st[g.i - 1].bad.includes(i) ? { ...g, x: [...g.x, i], m: i } : { ...g, w: g.w + 1, s: g.s || g.i, m: i }) });
    each('[data-kt]', () => save({ ...g, t: 1 }));
    each('[data-kn]', () => g.i < n ? save({ ...g, i: g.i + 1, m: -1, t: 0 }) : finish({ mode: md, ok: !g.w, slip: g.s }));
  }
  function slip(c, j) { if (!c.sk || !(j > 0)) return null; const n = c.sk.st.findIndex((s) => s.bad.includes(j)); return n < 0 ? null : { n: n + 1, h: c.sk.st[n].h, q: c.sk.st[n].q, why: c.sk.st[n].y[j] } }
  const slipHTML = (c, j) => { const s = slip(c, j); return s ? `여기서 샜어요: <b>${s.h}</b> ${s.q}<br>${s.why}<br>` : '' };
  window.KO_PICK = { PLAN, mode, state, words, html, on, slip, slipHTML };
})();
