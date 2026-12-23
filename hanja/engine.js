/* 한자 급수 앱 엔진 — 외우기 중심(진단 → 복습 → 새 글자 드릴 → 오늘 시험), 기출식 4지선다.
   기록: 한 문서(rec). 화면은 #app 하나. 미리보기(try)는 저장 안 함 + ⏭ 건너뛰기. */
(function () {
  const D = window.HJ;
  const C = {}; D.C.forEach((r, i) => { C[r[0]] = { c: r[0], h: r[1], e: r[2], b: r[3], lv: r[4], i } });
  const ALL = D.C.map((r) => r[0]);
  const BASE = ALL.filter((c) => ['8급', '7급', '6급', '준5급'].includes(C[c].lv));
  /* 새 글자 순서: ord.js(모양 비슷한 글자끼리, 급수 상관없이) 있으면 그것, 없으면 급수·가나다 */
  const NEWORD = (() => { const d = ALL.filter((c) => !BASE.includes(c)); const o = [...(window.HJORD || '')].filter((c) => d.includes(c)); return o.length === d.length ? o : d })();
  const LVS = ['8급', '7급', '6급', '준5급', '5급', '준4급', '4급', '준3급', '3급'];
  const W = D.W.map(([w, r]) => ({ w, r, m: D.M[w] || '' }));
  const WBY = {}; W.forEach((o) => { for (const ch of new Set(o.w)) (WBY[ch] = WBY[ch] || []).push(o) });
  const RAD = { 水: '水(氵)', 心: '心(忄)', 手: '手(扌)', 艸: '艸(艹)', 辵: '辵(辶)', 阜: '阜(阝·왼쪽)', 邑: '邑(阝·오른쪽)', 肉: '肉(月)', 攴: '攴(攵)', 犬: '犬(犭)', 玉: '玉(王)', 示: '示(礻)', 衣: '衣(衤)', 网: '网(罒)', 刀: '刀(刂)', 人: '人(亻)', 火: '火(灬)', 老: '老(耂)', 囗: '囗(에운담)', 匸: '匸(감출혜몸)', 匚: '匚(터진입구몸)' };
  const radTxt = (b) => RAD[b] || b;
  const hun = (c) => C[c].h + ' ' + C[c].e;
  const pairs = (arr) => { const m = {}; arr.forEach((p) => { const [a, b] = [...p]; (m[a] = m[a] || new Set()).add(b); (m[b] = m[b] || new Set()).add(a) }); return m };
  const SYN = pairs(D.SYN), ANT = pairs(D.ANT);
  const IDI = D.I.map(([w, m]) => ({ w, m, s: m.includes('→') ? m.split('→').pop().trim() : m }));
  const IBY = {}; IDI.forEach((o) => { for (const ch of new Set(o.w)) if (C[ch]) (IBY[ch] = IBY[ch] || []).push(o) });
  const JJ = D.JJ; const JJT = Object.keys(JJ);
  const MRW = D.MRW;
  const GY = D.GY;
  const YS = D.YS;
  const INT = [1, 3, 7, 14, 30, 60];
  /* 두음법칙으로만 달라지는 소리(론·논, 락·낙, 리·이)는 같은 소리로 봄 */
  const dum = (ch) => { let k = ch.charCodeAt(0) - 0xAC00; if (k < 0 || k > 11171) return ch; let ini = Math.floor(k / 588); const v = Math.floor((k % 588) / 28), t = k % 28; if (ini === 5) ini = 2; if (ini === 2 && [2, 6, 7, 12, 17, 20].includes(v)) ini = 11; return String.fromCharCode(0xAC00 + ini * 588 + v * 28 + t) };

  /* ---------- 작은 도구 ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => ymd(window.HJ_NOW ? new Date(window.HJ_NOW) : new Date());
  const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d) };
  const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const NUM = ['①', '②', '③', '④'];
  const uniqBy = (a, f) => { const s = new Set(); return a.filter((x) => { const k = f(x); if (s.has(k)) return false; s.add(k); return true }) };

  let R, SAVE, MODE, WHO, MOMOK, APP;
  const save = () => { if (MODE === 'try') return; try { SAVE(R) } catch (e) { } };

  /* ---------- 아는 글자 ---------- */
  const known = () => { const s = new Set(BASE); Object.keys(R.ch || {}).forEach((c) => s.add(c)); return s };
  function queue() {
    const ch = R.ch || {};
    const re = (R.re || []).filter((c) => !(ch[c] && ch[c].s));
    const rest = NEWORD.filter((c) => !ch[c] && !re.includes(c));
    return re.concat(rest);
  }

  /* ---------- 보기 만들기 ---------- */
  function distractChars(c, n, pool, avoid) {
    const out = [], H = hun(c), bad = new Set([c, ...(avoid || [])]);
    const ok = (x) => x && !bad.has(x) && !out.includes(x) && hun(x) !== H && C[x].h !== C[c].h && !out.some((y) => hun(y) === hun(x));
    const same = shuf(ALL.filter((x) => C[x].e === C[c].e));
    const rad = shuf(ALL.filter((x) => C[x].b === C[c].b));
    const pl = shuf([...pool]);
    for (const src of [same, rad, pl, shuf(ALL)]) for (const x of src) { if (out.length >= n) break; if (ok(x)) out.push(x) }
    return out.slice(0, n);
  }
  function syllVariants(word, reading, n) {
    const outs = new Set(), chars = [...word];
    const tries = shuf(chars.map((_, i) => i));
    let guard = 0;
    while (outs.size < n && guard++ < 200) {
      const i = tries[guard % tries.length], ch = chars[i];
      const cands = ALL.filter((x) => x !== ch && (C[x].b === C[ch].b || C[x].h === C[ch].h)).map((x) => C[x].e);
      const alt = pick(cands.length ? cands : ALL.map((x) => C[x].e));
      if (!alt || alt === reading[i]) continue;
      const v = reading.slice(0, i) + alt + reading.slice(i + 1);
      if (v !== reading) outs.add(v);
    }
    return [...outs].slice(0, n);
  }
  function mk(type, q, opts, ans, why, extra) {
    const order = shuf(opts.map((o, i) => i));
    return Object.assign({ t: type, q, o: order.map((i) => opts[i]), a: order.indexOf(ans), why }, extra || {});
  }
  const HEAD = {
    hun: '※ 한자의 훈음으로 바른 것을 고르시오.', chr: '※ 훈음에 맞는 한자를 고르시오.', wrd: '※ 어휘의 독음이 바른 것을 고르시오.',
    mean: '※ 어휘의 뜻으로 알맞은 것을 고르시오.', w2h: '※ 낱말을 한자로 바르게 쓴 것을 고르시오.'
  };
  const head = (t) => HEAD[t] || '※ 물음에 알맞은 답을 고르시오.';
  const TYN = { hun: '훈음', chr: '훈음→한자', wrd: '어휘 독음', mean: '어휘 뜻', w2h: '낱말→한자', syn: '유의자', ant: '반의자', idi: '성어 빈칸', idm: '성어 뜻', mr: '독음 다른 것', jj: '어휘 짜임', bus: '부수', ys: '육서', gy: '교양', two: '카드 확인' };

  const G = {
    hun(c, pool) {
      const ds = distractChars(c, 3, pool);
      const opts = [hun(c), ...ds.map(hun)];
      return mk('hun', `<span class="big han">${c}</span>`, opts, 0, `${c} = ${hun(c)}. ` + ds.map((x) => `${hun(x)}은(는) ${x}`).join(', ') + '.', { c });
    },
    chr(c, pool) {
      const ds = distractChars(c, 3, pool);
      return mk('chr', `<b>${esc(hun(c))}</b>`, [c, ...ds].map((x) => `<span class="han">${x}</span>`), 0, ds.map((x) => `${x}(${hun(x)})`).join(', ') + ` — 답은 ${c}(${hun(c)}).`, { c });
    },
    wrd(c) {
      const ws = (WBY[c] || []).filter((o) => o.w.length <= 4);
      if (!ws.length) return null;
      const o = pick(ws), vs = syllVariants(o.w, o.r, 3);
      if (vs.length < 3) return null;
      return mk('wrd', `<span class="mid han">${o.w}</span>`, [o.r, ...vs], 0, `${o.w} = ${o.r}. ` + [...o.w].map((x) => C[x] ? `${x}(${hun(x)})` : x).join(' '), { c });
    },
    mean(c) {
      const ws = (WBY[c] || []).filter((o) => o.m);
      if (!ws.length) return null;
      const o = pick(ws), others = uniqBy(shuf(W.filter((x) => x.m && x.w !== o.w && x.m !== o.m && !x.w.includes(c))), (x) => x.m).slice(0, 3);
      return mk('mean', `<span class="mid han">${o.w}</span>`, [o.m, ...others.map((x) => x.m)], 0, `${o.w}(${o.r}) = ${o.m}`, { c, w: o.w });
    },
    w2h(c) {
      const ws = (WBY[c] || []).filter((o) => o.m && o.w.length === 2);
      for (const o of shuf(ws)) {
        const vs = new Set(), chars = [...o.w];
        for (let i = 0; i < chars.length; i++) {
          for (const x of shuf(ALL.filter((y) => y !== chars[i] && C[y].e === C[chars[i]].e))) {
            const v = chars.slice(); v[i] = x; vs.add(v.join('')); if (vs.size >= 3) break;
          }
        }
        const opts = [...vs].filter((v) => v !== o.w && !W.some((x) => x.w === v && x.m === o.m));
        if (opts.length >= 3) {
          const three = shuf(opts).slice(0, 3);
          return mk('w2h', `${esc(o.r)}: ${esc(o.m)}`, [o.w, ...three].map((x) => `<span class="han">${x}</span>`), 0, `${o.r} = ${o.w} (` + [...o.w].map((x) => `${x} ${hun(x)}`).join(', ') + ')', { c, w: o.w });
        }
      }
      return null;
    },
    syn(c, pool) {
      const p = SYN[c]; if (!p) return null;
      const right = pick([...p]);
      const ds = shuf([...pool].filter((x) => x !== c && !p.has(x) && !(SYN[x] && SYN[x].has(c)) && !(ANT[c] && ANT[c].has(x)) && C[x].h !== C[c].h && C[x].h !== C[right].h && !(SYN[right] && SYN[right].has(x)))).slice(0, 3);
      if (ds.length < 3) return null;
      return mk('syn', `‘<span class="han">${c}</span>’의 유의자는?`, [right, ...ds].map((x) => `<span class="han">${x}</span>`), 0, `${c}(${hun(c)}) = ${right}(${hun(right)}): 뜻이 비슷해요.`, { c });
    },
    ant(c, pool) {
      const p = ANT[c]; if (!p) return null;
      const right = pick([...p]);
      const ds = shuf([...pool].filter((x) => x !== c && !p.has(x) && !(SYN[c] && SYN[c].has(x)) && C[x].h !== C[right].h && !(SYN[right] && SYN[right].has(x)))).slice(0, 3);
      if (ds.length < 3) return null;
      return mk('ant', `‘<span class="han">${c}</span>’의 반의자는?`, [right, ...ds].map((x) => `<span class="han">${x}</span>`), 0, `${c}(${hun(c)}) ↔ ${right}(${hun(right)}): 뜻이 반대예요.`, { c });
    },
    idi(c, pool) {
      const is = IBY[c]; if (!is) return null;
      const o = pick(is), q = o.w.replace(c, '□');
      const ds = distractChars(c, 3, pool, [...o.w]);
      return mk('idi', `‘<span class="han">${q}</span>’의 □에 알맞은 한자는?`, [c, ...ds].map((x) => `<span class="han">${x}</span>`), 0, `${o.w}: ${o.m}`, { c });
    },
    idm(c) {
      const is = IBY[c]; if (!is) return null;
      const o = pick(is), others = uniqBy(shuf(IDI.filter((x) => x.s !== o.s && x.w !== o.w)), (x) => x.s).slice(0, 3);
      return mk('idm', `‘<span class="han">${o.w}</span>’의 속뜻으로 알맞은 것은?`, [o.s, ...others.map((x) => x.s)], 0, `${o.w}: ${o.m}`, { c });
    },
    mr(c) {
      if (!D.MR || !D.MR[c]) return null;
      const src = {}, seen = {};
      const add = (w, r) => { const i = w.indexOf(c); if (i < 0 || !r || r.length !== w.length) return; const s = dum(r[i]); (src[s] = src[s] || new Set()).add(w); (seen[w] = seen[w] || new Set()).add(s) };
      Object.entries(MRW).forEach(([w, r]) => add(w, r));
      (WBY[c] || []).forEach((o) => add(o.w, o.r));
      /* 두 가지로 읽히는 낱말(行列 행렬·항렬)은 빼기 */
      Object.keys(seen).forEach((w) => { if (seen[w].size > 1) Object.values(src).forEach((set) => set.delete(w)) });
      Object.keys(src).forEach((k) => { if (!src[k].size) delete src[k] });
      const ks = Object.keys(src);
      if (ks.length < 2) return null;
      const big = shuf(ks.filter((k) => src[k].size >= 3)); if (!big.length) return null;
      const k = big[0], other = pick(ks.filter((x) => x !== k));
      const three = shuf([...src[k]]).slice(0, 3), odd = pick([...src[other]]);
      const R2 = (w) => MRW[w] || (W.find((x) => x.w === w) || {}).r || '';
      const u = (w) => w.replace(c, `<u>${c}</u>`);
      return mk('mr', `밑줄 친 ‘<span class="han">${c}</span>’의 독음이 다른 것은?`, [odd, ...three].map((w) => `<span class="han">${u(w)}</span>`), 0, [odd, ...three].map((w) => `${w}(${R2(w)})`).join(', ') + ` — ${c}를 ‘${(R2(odd))[odd.indexOf(c)]}’(으)로 읽는 건 ${odd}뿐이에요.`, { c });
    },
    jj(c) {
      let t, cw;
      for (const tt of shuf(JJT)) { const f = JJ[tt].filter((w) => w.includes(c)); if (f.length) { t = tt; cw = pick(f); break } }
      if (!t) return null;
      const oddT = pick(JJT.filter((x) => x !== t));
      const same = shuf(JJ[t].filter((w) => w !== cw)).slice(0, 2);
      const odd = pick(JJ[oddT].filter((w) => !JJ[t].includes(w)));
      if (same.length < 2 || !odd) return null;
      const NM = { 주술: '주술(무엇이 어찌함)', 술목: '술목(무엇을 어찌함)', 술보: '술보(어디에·무엇이 어찌함)', 수식: '수식(꾸며 주는 말 + 꾸밈받는 말)', 병렬: '병렬(나란히 놓음)' };
      return mk('jj', '어휘의 짜임이 다른 것은?', [odd, cw, ...same].map((w) => `<span class="han">${w}</span>`), 0, `${[cw, ...same].join('·')}은(는) ${NM[t]}, ${odd}은(는) ${NM[oddT]}이에요.`, { c });
    },
    bus(c) {
      const right = C[c].b, rads = shuf([...new Set(ALL.map((x) => C[x].b))].filter((b) => b !== right)).slice(0, 3);
      return mk('bus', `‘<span class="han">${c}</span>’의 부수는?`, [right, ...rads].map((b) => `<span class="han">${radTxt(b)}</span>`), 0, `${c}(${hun(c)})는 자전에서 ${radTxt(right)} 부수에서 찾아요.`, { c });
    },
    ys() {
      const ks = Object.keys(YS), k = pick(ks);
      const right = pick([...YS[k]]);
      const ds = shuf(ks.filter((x) => x !== k)).slice(0, 3).map((kk) => pick([...YS[kk]]));
      return mk('ys', `한자의 제자원리(六書) 중 ‘${k}자’인 것은?`, [right, ...ds].map((x) => `<span class="han">${x}</span>`), 0, `${right}는 ${k}자. ` + ds.map((x) => `${x}는 ${ks.find((kk) => YS[kk].includes(x))}자`).join(', ') + '.');
    },
    gy() {
      const g = pick(GY);
      return mk('gy', esc(g[0]), g[1].map((x) => /^[\u4e00-\u9fff]+$/.test(x) ? `<span class="han">${x}</span>` : esc(x)), g[2], g[3]);
    },
    two(c, pool) {
      const d = distractChars(c, 1, pool)[0];
      return mk('two', `<span class="big han">${c}</span><div class="muted">방금 본 글자예요. 훈음은?</div>`, [hun(c), hun(d)], 0, `${c} = ${hun(c)}`, { c });
    }
  };
  const CHARTYPES = ['hun', 'chr', 'wrd', 'syn', 'ant', 'idi', 'mr', 'jj', 'mean', 'w2h', 'idm'];
  function itemFor(c, pool, prefer) {
    const order = prefer ? [prefer, ...shuf(CHARTYPES.filter((t) => t !== prefer))] : shuf(CHARTYPES);
    for (const t of order) { const it = G[t](c, pool); if (it) return it }
    return G.hun(c, pool);
  }

  /* ---------- 기록 ---------- */
  function boxUp(c, ok) {
    const ch = R.ch[c] || (R.ch[c] = { b: 0, n: today(), w: 0 });
    if (ok) { ch.b = Math.min((ch.b || 0) + 1, INT.length - 1); ch.n = addDays(today(), INT[ch.b - 1] || 1) }
    else { ch.b = 0; ch.n = addDays(today(), 1); ch.w = (ch.w || 0) + 1 }
  }
  function tyAdd(t, ok) { R.ty = R.ty || {}; const a = R.ty[t] || (R.ty[t] = [0, 0]); if (ok) a[0]++; a[1]++ }
  function hist() { R.hist = R.hist || {}; return R.hist[today()] || (R.hist[today()] = { rev: [0, 0], nw: 0, chk: [0, 0], wr: [] }) }
  function wrongChar(c) { const h = hist(); if (c && !h.wr.includes(c)) h.wr.push(c) }

  /* ---------- 오늘 만들기 ---------- */
  function ensureDay() {
    const d = today();
    if (!R.start) R.start = d;
    if (R.day && R.day.d === d) return R.day;
    const ch = R.ch || {};
    const due = Object.keys(ch).filter((c) => ch[c].s && ch[c].n <= d).sort((a, b) => (ch[a].n < ch[b].n ? -1 : 1)).slice(0, 80);
    const per = (R.set && R.set.per) || 15;
    const startOk = !(R.set && R.set.start) || R.set.start <= d;
    const nw = startOk ? queue().slice(0, per) : [];
    R.day = { d, ph: due.length ? 'rev' : nw.length ? 'new' : 'chk', rev: { list: shuf(due), i: 0, cur: null }, nw: { list: nw, g: 0, step: 'card', ci: 0, dq: null }, chk: null };
    save();
    return R.day;
  }

  /* ---------- 화면 ---------- */
  function shell(title, inner, steps) {
    APP.innerHTML = `<div class="top">${MODE === 'mom' ? '' : '<button class="home" id="home" title="처음으로">⏮</button>'}<h1>${esc(title)}</h1>${MODE === 'try' ? '<span class="tag">👀 미리보기 · 기록 안 남음</span>' : ''}</div>${steps || ''}${inner}`;
    const h = document.getElementById('home'); if (h) h.onclick = () => home();
  }
  function stepBar(ph) {
    const S = [['rev', '🔁 복습'], ['new', '🆕 새 글자'], ['chk', '📝 오늘 시험']];
    const idx = S.findIndex((s) => s[0] === ph);
    return `<div class="steps">${S.map((s, i) => `<span class="${i < idx || ph === 'done' ? 'done' : i === idx ? 'on' : ''}">${s[1]}</span>`).join('')}</div>`;
  }

  /* 한 문제: 두 번 기회, 두 번 틀리면 정답 + 까닭. 누르면 바로 다음(맞으면). */
  function ask(it, opt) {
    const tries = { n: 0 };
    const kind = TYN[it.t] || '';
    const skip = MODE === 'try' ? `<button class="lnk" id="skip">⏭ 건너뛰기</button>` : '';
    shell(opt.title, `${opt.carry ? `<div class="fb carry ${opt.carry.ok ? 'ok' : 'show'}">${opt.carry.html}</div>` : ''}<div class="card">
      <div class="kind">${esc(opt.prog || '')}${kind ? ' · ' + esc(kind) : ''}</div>
      <div class="hd">${head(it.t)}</div>
      <div class="q">${it.q}</div>
      <div class="opts">${it.o.map((o, i) => `<button class="opt" data-i="${i}"><span class="num">${NUM[i]}</span> ${o}</button>`).join('')}</div>
      <div id="fb"></div>
    </div><div class="foot">${skip}</div>`, opt.steps);
    const btns = [...APP.querySelectorAll('.opt')];
    if (window.HJ_TEST) window.__A = it.a;
    const fb = document.getElementById('fb');
    const sk = document.getElementById('skip'); if (sk) sk.onclick = () => opt.done(null, tries.n);
    btns.forEach((b) => b.onclick = () => {
      const i = +b.dataset.i;
      if (i === it.a) {
        b.classList.add('ok'); btns.forEach((x) => x.disabled = true);
        const first = tries.n === 0;
        setTimeout(() => opt.done(first, tries.n), first ? 250 : 500);
        return;
      }
      tries.n++;
      b.classList.add('no'); b.disabled = true;
      if (tries.n === 1) { fb.innerHTML = `<div class="fb try">한 번 더 생각해 봐요.</div>`; return }
      btns.forEach((x) => x.disabled = true); btns[it.a].classList.add('ok');
      fb.innerHTML = `<div class="fb show">정답은 ${NUM[it.a]}. ${esc(it.why || '')}</div><div class="nav"><span></span><button class="btn" id="go">다음 ▶</button></div>`;
      document.getElementById('go').onclick = () => opt.done(false, tries.n);
    });
  }

  /* ---------- 처음 화면 ---------- */
  function home() {
    const d = today(), ch = R.ch || {};
    const learned = Object.keys(ch).filter((c) => ch[c].s).length;
    let plan, btn;
    if (!R.diag || !R.diag.done) {
      plan = `<p>처음 한 번만 <b>준5급 100자 확인</b>을 해요. 아는 글자는 복습으로, 헷갈리는 글자는 새로 외우는 줄 맨 앞으로 가요.</p>`;
      btn = R.diag && R.diag.i ? `이어서 (${R.diag.i}/100)` : '시작';
      if (MODE === 'try') plan += `<p><button class="lnk" id="dskip">⏭ 미리보기: 준5급 확인 건너뛰기</button></p>`;
    } else {
      const day = ensureDay();
      const per = day.nw.list.length;
      const st = day.ph === 'done' ? '오늘 것 다 했어요 ✓' : '';
      plan = `<div class="plan"><div class="${day.ph === 'rev' ? 'on' : ''}">🔁 복습 <b>${day.rev.list.length}</b>자</div><div class="${day.ph === 'new' ? 'on' : ''}">🆕 새 글자 <b>${per}</b>자</div><div class="${day.ph === 'chk' ? 'on' : ''}">📝 오늘 시험 <b>15</b>문제</div></div>${st ? `<p class="okmsg">${st}</p>` : ''}`;
      btn = day.ph === 'done' ? '' : (day.rev.i || day.nw.g || day.nw.ci || day.chk ? '이어서' : '시작');
    }
    const total = learned;
    shell('한자 급수', `<div class="card center-box">
      <div class="han big">漢</div>
      <div class="muted">${d}</div>
      ${plan}
      ${btn ? `<button class="btn" id="go">${btn}</button>` : ''}
      <div class="bar"><div style="width:${Math.round(total / 10)}%"></div></div>
      <div class="muted">익힌 글자 ${total} / 1000</div>
    </div>`);
    const g = document.getElementById('go'); if (g) g.onclick = () => run();
    const ds = document.getElementById('dskip'); if (ds) ds.onclick = () => { R.diag = { i: 100, res: {}, order: shuf(BASE) }; R.diag.order.forEach((c, i) => R.diag.res[c] = i % 10 ? 1 : 0); diag() };
  }

  function run() {
    if (!R.diag || !R.diag.done) return diag();
    const day = ensureDay();
    if (day.ph === 'rev') return rev();
    if (day.ph === 'new') return nw();
    if (day.ph === 'chk') return chk();
    return done();
  }

  /* ---------- 진단 ---------- */
  function diag() {
    R.diag = R.diag || { i: 0, res: {}, order: shuf(BASE) };
    const dg = R.diag;
    if (dg.i >= dg.order.length) {
      const miss = dg.order.filter((c) => !dg.res[c]);
      R.re = miss.slice();
      R.ch = R.ch || {};
      dg.order.forEach((c) => { if (dg.res[c]) R.ch[c] = { b: 2, n: addDays(today(), 7), w: 0, s: today() } });
      dg.done = true; dg.at = today(); save();
      shell('준5급 확인 끝', `<div class="card center-box"><h2>${dg.order.length - miss.length} / ${dg.order.length}</h2>
        <p>${miss.length ? `헷갈린 글자 <b>${miss.length}</b>자는 새로 외우는 줄 맨 앞에 넣었어요.` : '다 맞았어요. 모두 복습으로 넘어가요.'}</p>
        ${miss.length ? `<div class="chips">${miss.map((c) => `<span class="han chip">${c}</span>`).join('')}</div>` : ''}
        <button class="btn" id="go">오늘 공부 시작</button></div>`);
      document.getElementById('go').onclick = () => run();
      return;
    }
    const c = dg.order[dg.i], it = G.hun(c, new Set(BASE));
    /* 진단은 한 번만: 맞고 틀림만 기록 */
    shell('준5급 확인', `<div class="card"><div class="kind">${dg.i + 1} / ${dg.order.length} · 한 번만 골라요</div><div class="hd">${head('hun')}</div><div class="q">${it.q}</div>
      <div class="opts">${it.o.map((o, i) => `<button class="opt" data-i="${i}"><span class="num">${NUM[i]}</span> ${o}</button>`).join('')}<button class="opt idk" data-i="-1">🤔 모르겠어요</button></div></div>
      ${MODE === 'try' ? '<div class="foot"><button class="lnk" id="skip">⏭ 건너뛰기</button></div>' : ''}`);
    if (window.HJ_TEST) window.__A = it.a;
    APP.querySelectorAll('.opt').forEach((b) => b.onclick = () => { dg.res[c] = +b.dataset.i === it.a ? 1 : 0; dg.i++; save(); diag() });
    const sk = document.getElementById('skip'); if (sk) sk.onclick = () => { dg.res[c] = 1; dg.i++; diag() };
  }

  /* ---------- 복습 ---------- */
  function rev() {
    const day = R.day, rv = day.rev;
    if (rv.i >= rv.list.length) { day.ph = day.nw.list.length ? 'new' : 'chk'; save(); return run() }
    const c = rv.list[rv.i];
    if (!rv.cur || rv.cur.c !== c) { rv.cur = itemFor(c, known(), ['hun', 'chr', 'wrd'][rv.i % 3]); save() }
    ask(rv.cur, {
      title: '🔁 복습', steps: stepBar('rev'), prog: `${rv.i + 1} / ${rv.list.length}`,
      done: (first) => {
        if (first !== null) { boxUp(c, first); tyAdd(rv.cur.t, first); const h = hist(); h.rev[1]++; if (first) h.rev[0]++; else wrongChar(c) }
        rv.i++; rv.cur = null; save(); rev();
      }
    });
  }

  /* ---------- 새 글자 ---------- */
  function groups() { const L = R.day.nw.list, g = []; for (let i = 0; i < L.length; i += 5) g.push(L.slice(i, i + 5)); return g }
  function nw() {
    const day = R.day, s = day.nw, gs = groups();
    if (s.g >= gs.length) {
      if (s.step !== 'mix') { s.step = 'mix'; s.dq = null }
      return mix();
    }
    const grp = gs[s.g];
    if (s.step === 'card') return card(grp);
    if (s.step === 'drill') return drill(grp);
  }
  /* 모양 가족: 같은 부품이 든 글자를 묶어 보여 줌 (ord.js HJSHP) */
  function famBox(c) {
    const SH = window.HJSHP || {}; const k = Object.keys(SH).find((x) => SH[x].includes(c)); if (!k) return '';
    const chips = SH[k].map((x) => `<span class="fc${x === c ? ' cur' : ''}"><span class="han">${x}</span><small>${esc(hun(x))}</small></span>`).join('');
    return `<div class="fam"><div class="ft">🧩 모양이 비슷한 글자 · <span class="han">${k}</span> 부품이 들어 있어요</div><div class="fm">${chips}</div></div>`;
  }
  function card(grp) {
    const s = R.day.nw;
    if (s.ci >= grp.length) { s.step = 'drill'; s.ci = 0; s.dq = null; save(); return nw() }
    const c = grp[s.ci], o = C[c];
    const ws = (WBY[c] || []).slice().sort((a, b) => (b.m ? 1 : 0) - (a.m ? 1 : 0)).slice(0, 2);
    const extra = [];
    if (SYN[c]) extra.push(`비슷한 뜻: ${[...SYN[c]].map((x) => `<span class="han">${x}</span>(${esc(hun(x))})`).join(', ')}`);
    if (ANT[c]) extra.push(`반대 뜻: ${[...ANT[c]].map((x) => `<span class="han">${x}</span>(${esc(hun(x))})`).join(', ')}`);
    const nAll = R.day.nw.list.length, idx = R.day.nw.g * 5 + s.ci + 1;
    shell('🆕 새 글자', `<div class="card center-box ccard">
      <div class="kind">${idx} / ${nAll} · ${o.lv}</div>
      ${(window.HJIMG || '').includes(c) ? `<img class="cimg" src="img/${c.codePointAt(0).toString(16)}.webp?v=2" alt="${c} ${esc(o.h)} ${esc(o.e)}">` : `<div class="han huge">${c}</div>
      <div class="hn">${esc(o.h)} <b>${esc(o.e)}</b></div>
      <div class="muted">부수 <span class="han">${radTxt(o.b)}</span></div>`}
      ${famBox(c)}
      <div class="wl">${ws.map((w) => `<div class="w"><span class="han">${w.w.replace(c, `<b>${c}</b>`)}</span> ${esc(w.r)}${w.m ? `<div class="muted">${esc(w.m)}</div>` : ''}</div>`).join('')}</div>
      ${extra.length ? `<div class="muted ex2">${extra.join('<br>')}</div>` : ''}
      <button class="btn" id="go">가리고 확인 ▶</button></div>`, stepBar('new'));
    document.getElementById('go').onclick = () => {
      const it = G.two(c, known());
      ask(it, {
        title: '🆕 새 글자', steps: stepBar('new'), prog: `${idx} / ${nAll} · 가리고 확인`,
        done: (first) => { if (first !== null) tyAdd('two', first); if (first === false) wrongChar(c); s.ci++; save(); card(grp) }
      });
    };
  }
  /* 드릴: 글자마다 도움 없이 2번 연속 맞힐 때까지. 틀리면 3~4문제 뒤 다시. */
  function drill(grp) {
    const s = R.day.nw;
    if (!s.dq) {
      s.dq = { st: {}, cnt: {}, q: shuf(grp.concat(grp)).map((c, i) => ({ c, p: ['hun', 'chr'][i % 2] })) };
      save();
    }
    const dq = s.dq;
    const left = grp.filter((c) => (dq.st[c] || 0) < 2 && (dq.cnt[c] || 0) < 10);
    if (!left.length) { s.g++; s.step = 'card'; s.ci = 0; s.dq = null; save(); return nw() }
    let next = dq.q.find((x) => left.includes(x.c));
    if (!next) { next = { c: pick(left), p: null }; dq.q.push(next) }
    dq.q.splice(dq.q.indexOf(next), 1);
    const c = next.c;
    const it = itemFor(c, known().add(c), next.p);
    const doneN = grp.filter((x) => (dq.st[x] || 0) >= 2).length;
    ask(it, {
      title: '🆕 새 글자 드릴', steps: stepBar('new'), prog: `묶음 ${s.g + 1} · 붙은 글자 ${doneN} / ${grp.length}`,
      done: (first) => {
        dq.cnt[c] = (dq.cnt[c] || 0) + 1;
        if (first === null) { dq.st[c] = 2 }
        else {
          tyAdd(it.t, first);
          if (first) dq.st[c] = (dq.st[c] || 0) + 1;
          else { dq.st[c] = 0; wrongChar(c); dq.q.splice(Math.min(3, dq.q.length), 0, { c, p: it.t }) }
          if ((dq.st[c] || 0) < 2 && first) dq.q.push({ c, p: null });
        }
        save(); drill(grp);
      }
    });
  }
  /* 오늘 새 글자 섞어 확인: 다 맞을 때까지 */
  function mix() {
    const s = R.day.nw, L = s.list;
    if (!s.dq) { s.dq = { q: shuf(L), ok: {} }; save() }
    const dq = s.dq;
    if (!dq.q.length) {
      L.forEach((c) => { R.ch[c] = Object.assign(R.ch[c] || {}, { b: 0, n: addDays(today(), 1), s: today(), w: (R.ch[c] && R.ch[c].w) || 0 }) });
      R.re = (R.re || []).filter((c) => !L.includes(c));
      hist().nw += L.length;
      R.day.ph = 'chk'; s.dq = null; save(); return run();
    }
    const c = dq.q[0];
    const it = itemFor(c, known().add(c), pick(['hun', 'chr', 'wrd']));
    ask(it, {
      title: '🆕 오늘 글자 섞어 확인', steps: stepBar('new'), prog: `남은 ${dq.q.length}자`,
      done: (first) => {
        dq.q.shift();
        if (first === false) { wrongChar(c); dq.q.splice(Math.min(3, dq.q.length), 0, c) }
        if (first !== null) tyAdd(it.t, first);
        save(); mix();
      }
    });
  }

  /* ---------- 오늘 시험 15 (기출 순서) ---------- */
  function buildChk() {
    const K = known(), learnedNow = [...K];
    const todays = R.day.nw.list.length ? R.day.nw.list : R.day.rev.list;
    const pool = (n) => shuf(todays.length ? todays : learnedNow).concat(shuf(learnedNow)).slice(0, n);
    const plan = ['hun', 'hun', 'chr', 'chr', 'wrd', 'mr', pick(['syn', 'ant']), 'idi', 'mean', 'w2h', 'jj'];
    const out = [], used = new Set();
    for (const t of plan) {
      let it = null;
      for (const c of pool(60).concat(shuf(learnedNow))) { if (used.has(c + t)) continue; it = G[t](c, K); if (it && it.w && out.some((x) => x.w === it.w)) it = null; if (it) { used.add(c + t); break } }
      if (!it) it = G.hun(pick(learnedNow), K);
      out.push(it);
    }
    const ik = Object.keys(IBY).filter((c) => K.has(c));
    out.push((ik.length && G.idm(pick(ik))) || G.gy());
    out.push(G.bus(pick(todays.length ? todays : learnedNow)));
    out.push(Math.random() < 0.5 ? G.ys() : G.gy());
    let g2 = G.gy(), guard = 0; while (out.some((x) => x.t === 'gy' && x.q === g2.q) && guard++ < 20) g2 = G.gy();
    out.push(g2);
    return out;
  }
  function chk() {
    const day = R.day;
    if (!day.chk) { day.chk = { items: buildChk(), i: 0, got: 0 }; save() }
    const k = day.chk;
    if (k.i >= k.items.length) {
      const h = hist(); h.chk = [k.got, k.items.length];
      day.ph = 'done'; save(); return done();
    }
    const it = k.items[k.i];
    ask(it, {
      title: '📝 오늘 시험', steps: stepBar('chk'), prog: `${k.i + 1} / ${k.items.length}`,
      done: (first) => {
        if (first !== null) {
          tyAdd(it.t, first);
          if (first) k.got++;
          else if (it.c) { wrongChar(it.c); if (R.ch[it.c]) { R.ch[it.c].b = 0; R.ch[it.c].n = addDays(today(), 1); R.ch[it.c].w = (R.ch[it.c].w || 0) + 1 } }
        }
        k.i++; save(); chk();
      }
    });
  }
  function done() {
    const h = hist();
    shell('오늘 끝', `<div class="card center-box"><div style="font-size:44px">✓</div><h2>오늘 것 다 했어요</h2>
      <p>복습 ${h.rev[0]}/${h.rev[1]} · 새 글자 ${h.nw}자 · 오늘 시험 ${h.chk[0]}/${h.chk[1]}</p>
      ${h.wr.length ? `<p class="muted">헷갈린 글자는 내일 복습에 다시 나와요:</p><div class="chips">${h.wr.map((c) => `<span class="han chip">${c}</span>`).join('')}</div>` : ''}
      <button class="btn light" id="go">처음 화면</button></div>`, stepBar('done'));
    document.getElementById('go').onclick = () => home();
  }

  /* ---------- 엄마 리포트 ---------- */
  function report() {
    const ch = R.ch || {}, d = today();
    const learned = Object.keys(ch).filter((c) => ch[c].s);
    const byLv = LVS.map((l) => { const all = ALL.filter((c) => C[c].lv === l); const k = all.filter((c) => ch[c] && ch[c].s && !(R.re || []).includes(c)); return [l, k.length, all.length] });
    const q = queue(), per = (R.set && R.set.per) || 15;
    const daysLeft = Math.ceil(q.length / per);
    const weak = learned.filter((c) => (ch[c].w || 0) >= 2).sort((a, b) => ch[b].w - ch[a].w).slice(0, 30);
    const H = R.hist || {}, days = Object.keys(H).sort().reverse().slice(0, 14);
    const ty = R.ty || {};
    const dg = R.diag || {};
    shell('📊 한자 리포트', `
      <div class="card"><h2>설정</h2>
        <div class="row">하루 새 글자 <select id="per">${[5, 10, 15, 20, 27, 30].map((n) => `<option ${n === per ? 'selected' : ''}>${n}</option>`).join('')}</select> 자</div>
        <div class="row">새 글자 시작일 <input type="date" id="st" value="${esc((R.set && R.set.start) || R.start || d)}"> <span class="muted">(이 날 전에는 복습만)</span></div>
        <div class="row"><button class="btn" id="sv">저장</button> <span id="svm" class="muted"></span></div>
        <div class="muted">남은 새 글자 ${q.length}자 → 하루 ${per}자면 공부하는 날로 약 ${daysLeft}일</div>
      </div>
      <div class="card"><h2>진도</h2>
        <table><tr><th>급</th><th>익힘</th><th>전체</th></tr>${byLv.map(([l, k, a]) => `<tr><td>${l}</td><td>${k}</td><td>${a}</td></tr>`).join('')}</table>
        <div class="muted">처음 확인(준5급 100자): ${dg.done ? `${Object.values(dg.res || {}).filter((x) => x).length}/100 맞힘 (${dg.at || ''})` : '아직'}</div>
      </div>
      <div class="card"><h2>최근 14일</h2>
        <table><tr><th>날짜</th><th>복습</th><th>새 글자</th><th>오늘 시험</th><th>헷갈린 글자</th></tr>
        ${days.map((k) => { const x = H[k]; return `<tr><td>${k.slice(5)}</td><td>${x.rev[0]}/${x.rev[1]}</td><td>${x.nw}</td><td>${x.chk[1] ? x.chk[0] + '/' + x.chk[1] : '-'}</td><td class="han">${(x.wr || []).join(' ')}</td></tr>` }).join('') || '<tr><td colspan="5">아직 기록 없음</td></tr>'}</table>
        <div class="muted">점수는 첫 번째로 고른 답 기준이에요.</div>
      </div>
      <div class="card"><h2>유형별 첫 시도 정답률</h2>
        <table>${Object.keys(ty).map((t) => `<tr><td>${esc(TYN[t] || t)}</td><td>${ty[t][0]}/${ty[t][1]}</td><td>${Math.round(100 * ty[t][0] / ty[t][1])}%</td></tr>`).join('') || '<tr><td>아직 없음</td></tr>'}</table>
      </div>
      <div class="card"><h2>자꾸 틀리는 글자 (2번 이상)</h2>
        <div class="chips">${weak.map((c) => `<span class="chip"><span class="han">${c}</span> ${esc(hun(c))} ×${ch[c].w}</span>`).join('') || '<span class="muted">없음</span>'}</div>
      </div>
      <div class="foot muted">리포트에서는 기록을 바꾸지 않아요. 공부 화면은 주소 뒤 #mom 없이 열어요.</div>`);
    document.getElementById('sv').onclick = () => {
      R.set = R.set || {}; R.set.per = +document.getElementById('per').value; R.set.start = document.getElementById('st').value || null;
      if (R.day && R.day.d === today() && R.day.ph !== 'done' && !R.day.nw.g && !R.day.nw.ci && !R.day.nw.dq) { delete R.day }
      save(); document.getElementById('svm').textContent = '저장했어요 (오늘 새 글자를 아직 시작 안 했으면 바로 바뀌어요)';
    };
  }

  window.HE = {
    boot(o) {
      R = o.rec || {}; R.ch = R.ch || {}; SAVE = o.save; WHO = o.who; MOMOK = o.momOk; MODE = o.mode || '';
      APP = document.getElementById('app');
      if (MODE === 'try') { R = JSON.parse(JSON.stringify(R)) }
      if (MODE === 'mom') return report();
      home();
    },
    _t: { G, C, ALL, BASE, itemFor, known: () => known(), queue: () => queue() }
  };
})();
