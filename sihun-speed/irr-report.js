/* 🔤 불규칙 동사 리포트(엄마용). 코너의 📊 기록 탭과 학습랩 리포트(report/#speed)가 같이 써요. 기록을 읽기만 해요. 시간은 보여 주지 않아요. */
window.IRR_REPORT=function(st,o){o=o||{};const D=window.IRR;if(!D)return '';
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const md=k=>{const p=String(k).split('-');return p.length===3?`${+p[1]}/${+p[2]}`:esc(k)};
  st=st||{};const C=st.cards||{},I=st.intro||{},days=st.days||{},E=st.errs||[];
  const td=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
  const VB={};D.G.forEach(g=>g.v.forEach(v=>VB[v.b]=v));
  let h=`<h1 style="margin-top:6px">📊 불규칙 동사 기록</h1>`;
  // 지금
  const L=[1,2,3].map(lv=>{const all=D.G.filter(g=>g.lv===lv).flatMap(g=>g.v.map(v=>v.b));return {lv,n:all.length,in:all.filter(b=>I[b]).length,done:all.filter(b=>C[b]&&C[b].done).length}});
  const due=Object.keys(C).filter(b=>C[b]&&!C[b].done&&C[b].due<=td).length;
  h+=`<div class="card"><h2>지금</h2><div>${L.map(x=>`<span class="stat"><b>${x.in}/${x.n}</b><small>${x.lv}단계 배움</small></span>`).join('')}<span class="stat"><b>${L.reduce((a,x)=>a+x.done,0)}</b><small>졸업(30일 맞힘)</small></span><span class="stat"><b>${due}</b><small>오늘 복습할 것</small></span></div>
    <p class="sub" style="margin:8px 0 0">하루 새 동사 ${st.daily||8}개 · 1단계 = 중학 필수 100 · 2단계 = 고등·수능 · 3단계 = 드문 것(알아보기만)</p></div>`;
  // 틀린 모양
  const since=(()=>{const d=new Date();d.setDate(d.getDate()-30);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
  const R=E.filter(x=>x.d>=since),T={ed:[],swap:[],spell:[]};R.forEach(x=>{(T[x.e==='ed'?'ed':x.e==='swap'?'swap':'spell']).push(x)});
  const kn={p:'과거',pp:'p.p.'},ex=a=>a.slice(-4).reverse().map(x=>`${esc(x.b)} ${kn[x.k]||''} → <s>${esc(x.a)}</s> (${esc((VB[x.b]||{})[x.k]?VB[x.b][x.k][0]:'')})`).join(' · ');
  h+=`<div class="card"><h2>틀린 모양 (최근 30일)</h2><table>
    <tr><td><b>-ed 붙임</b><br><span class="sub">buyed, swimmed처럼 규칙 동사로 씀</span></td><td style="text-align:right"><b>${T.ed.length}</b></td></tr>${T.ed.length?`<tr><td colspan="2" class="sub">${ex(T.ed)}</td></tr>`:''}
    <tr><td><b>과거 ↔ 과거분사 바꿈</b><br><span class="sub">sang ↔ sung처럼 자리를 바꿈</span></td><td style="text-align:right"><b>${T.swap.length}</b></td></tr>${T.swap.length?`<tr><td colspan="2" class="sub">${ex(T.swap)}</td></tr>`:''}
    <tr><td><b>철자·그 밖</b><br><span class="sub">brougt, 원형 그대로 등</span></td><td style="text-align:right"><b>${T.spell.length}</b></td></tr>${T.spell.length?`<tr><td colspan="2" class="sub">${ex(T.spell)}</td></tr>`:''}
    </table></div>`;
  // 자꾸 틀리는 동사
  const hard=Object.keys(C).filter(b=>(C[b].w||0)>=1&&VB[b]).sort((a,b)=>(C[b].w||0)-(C[a].w||0)).slice(0,12);
  h+=`<div class="card"><h2>자꾸 틀리는 동사</h2>${hard.length?`<table>${hard.map(b=>`<tr><td><b>${esc(b)}</b></td><td>${esc(VB[b].p.join('/'))}</td><td>${esc(VB[b].pp.join('/'))}</td><td style="text-align:right">${C[b].w}번</td></tr>`).join('')}</table>`:'<p class="sub">아직 없어요.</p>'}</div>`;
  // 날짜별
  const ks=Object.keys(days).filter(k=>days[k]&&days[k].end).sort().reverse().slice(0,30);
  h+=`<div class="card"><h2>날짜별</h2>${ks.length?`<table><tr><th>날</th><th>새 동사</th><th>시험(첫 번)</th><th>복습 맞힘</th></tr>${ks.map(k=>{const d=days[k];return `<tr><td>${md(k)}</td><td>${(d.nv||[]).length}</td><td>${d.score!=null?d.score+'점':'-'}</td><td>${d.rv?d.rv[0]+' / '+d.rv[1]:'-'}</td></tr>`}).join('')}</table>`:'<p class="sub">아직 끝낸 날이 없어요.</p>'}</div>`;
  // 묶음별
  h+=`<div class="card"><h2>묶음별</h2><p class="sub" style="margin:0">회색 = 아직 · 파랑 = 복습 중 · 초록 = 졸업 · 빨간 테두리 = 2번 넘게 틀림</p>${D.G.map(g=>`<div style="margin-top:8px"><b>${g.lv}단계 · ${esc(g.name)}</b><div class="chips">${g.v.map(v=>{const c=C[v.b];return `<span class="${c?(c.done?'dn':'rv'):''}${c&&(c.w||0)>=2?' hard':''}">${esc(v.b)}</span>`}).join('')}</div></div>`).join('')}</div>`;
  // 짝
  const P=st.pairs||{};
  h+=`<div class="card"><h2>헷갈리는 짝</h2><div class="chips">${D.PAIRS.map(p=>{const c=P[p.id];return `<span class="${c?(c.done?'dn':'rv'):''}${c&&(c.w||0)>=2?' hard':''}">${esc(p.t)}</span>`}).join('')}</div><p class="sub" style="margin:6px 0 0">두 동사를 다 배운 다음 날부터 나와요.</p></div>`;
  if(o.self){
    if(o.admin)h+=`<div class="card"><h2>🔓 하루 새 동사 수</h2><div>${[6,8,10,12].map(n=>`<button class="light" data-act="daily" data-n="${n}" style="${(st.daily||8)===n?'background:var(--ink);color:#fff':''}">${n}개</button>`).join('')}</div><p class="sub">묶음은 쪼개지 않아서 하루에 조금 넘거나 모자랄 수 있어요.</p></div>`;
    else h+=o.ask?`<div class="card" style="text-align:center"><input id="apw" class="t" type="password" inputmode="numeric" placeholder="관리자 비밀번호" style="max-width:220px;margin:0 auto"><button class="light" data-act="adminGo">확인</button><p class="sub">${esc(o.msg||'')}</p></div>`:`<p style="text-align:center"><button class="link" data-act="adminAsk">🔒 관리자(하루 개수 바꾸기)</button></p>`;
  }
  return h};
