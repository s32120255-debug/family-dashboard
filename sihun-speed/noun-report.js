/* 🧱 명사 블록 리포트(엄마용). 명사 블록 📊 기록과 학습랩 리포트(report/#speed)가 같이 써요. 기록을 읽기만 해요. 시간은 보여 주지 않아요.
   엄마 12/21 「탁 치면 탁」 → 「속도는 그리 빠르진 못할 거야, 정확도 기준으로」: 규칙별 체화 = 🔀 섞기(규칙 이름 없이 섞어서)에서 처음 보는 문제를 한 번에 맞힌 비율. */
(function(){
const dk=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const ago=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()-n);return dk(d)};
window.NOUN_REPORT=function(st,o){o=o||{};const D=window.NOUN;if(!D)return '';
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const md=k=>{const p=String(k).split('-');return p.length===3?`${+p[1]}/${+p[2]}`:esc(k)};
  const pct=(a,n)=>n?Math.round(a/n*100)+'%':'–';
  st=st||{};const C=st.cards||{},I=st.intro||{},days=st.days||{},E=st.errs||[],GC=st.gc||{};
  const td=dk(new Date()),from=ago(td,13);
  const IT={};D.G.forEach(g=>g.I.forEach(x=>{const id=g.id+'|'+x[1];if(!IT[id])IT[id]={g,ko:x[0],ans:x[1]}}));
  const gOf=id=>String(id).split('|')[0];
  const all=Object.keys(IT).length,inn=Object.keys(I).length,due=Object.keys(C).filter(id=>C[id]&&!C[id].done&&C[id].due<=td).length;
  const cur=st.g===''?null:(st.g||null);
  let h=`<h1 style="margin-top:6px">📊 명사 블록 기록</h1>`;
  h+=`<div class="card"><h2>지금</h2><div><span class="stat"><b>${inn.toLocaleString()}</b><small>푼 문제 (전체 ${all.toLocaleString()})</small></span><span class="stat"><b>${due}</b><small>오늘 다시 볼 것</small></span>${cur&&D.G.find(g=>g.id===cur)?`<span class="stat"><b>${D.G.find(g=>g.id===cur).n}</b><small>지금 묶음</small></span>`:''}</div>
    <p class="sub" style="margin:8px 0 0">하루 20 = 🧱 지금 묶음 새 문제 10 + 🔀 섞기 10(지난 묶음에서 처음 보는 문제, 규칙 이름 안 보임). 한 번에 = 처음 만든 답이 맞음. 지금 묶음은 새 문제 한 번에 9/10 넘는 날 또는 3일째에 다음으로.</p></div>`;
  // 🧠 규칙별 체화(최근 14일 섞기)
  const M={},NW={};Object.keys(days).filter(k=>k>=from).forEach(k=>((days[k]||{}).items||[]).forEach(x=>{const g=gOf(x.id);
    if(x.k==='m'){const m=M[g]=M[g]||{n:0,ok:0};m.n++;if(x.ok)m.ok++}
    if(x.k==='n'){const m=NW[g]=NW[g]||{n:0,ok:0};m.n++;if(x.ok)m.ok++}}));
  h+=`<div class="card"><h2>🧠 규칙별 체화 (최근 14일 섞기)</h2>
    <p class="sub" style="margin:0 0 4px">섞기 = 규칙 이름 없이 여러 묶음을 섞어 낸 처음 보는 문제. 처음 만든 답이 맞았는지만 봐요(속도는 안 봐요).<br>✅ 체화 = 섞기 10개 넘게 풀고 한 번에 90% 이상</p>
    <table><tr><th>묶음</th><th>새로 배울 때 한 번에</th><th>섞기 한 번에 (체화)</th></tr>${D.G.map(g=>{const m=M[g.id],nw=NW[g.id];const okT=m&&m.n>=10&&m.ok/m.n>=.9;
      return `<tr><td>${cur===g.id?'▶ ':''}${g.n}. ${esc(g.name)}${GC[g.id]?'':' <span class="sub">(아직)</span>'}</td><td>${nw?pct(nw.ok,nw.n)+` <span class="sub">(${nw.ok}/${nw.n})</span>`:'–'}</td><td>${m?pct(m.ok,m.n)+` <span class="sub">(${m.ok}/${m.n})</span>`:'–'}${okT?' ✅':''}</td></tr>`}).join('')}</table></div>`;
  // 개념 카드 확인(처음 고른 게 맞은 줄)
  const CK={};Object.keys(days).sort().forEach(k=>{const c=(days[k]||{}).ck;if(c)Object.keys(c).forEach(g=>{if(!CK[g])CK[g]=c[g]})});
  if(Object.keys(CK).length)h+=`<div class="card"><h2>📘 개념 카드 확인</h2><p class="sub" style="margin:0">한 줄 읽고 둘 중 고르기. 처음에 맞게 고른 줄 수예요(틀리면 다시 읽고 골라야 넘어가요).</p><table>${D.G.filter(g=>CK[g.id]).map(g=>{const c=CK[g.id];return `<tr><td>${g.n}. ${esc(g.name)}</td><td>${c.filter(x=>x).length} / ${c.length}</td></tr>`}).join('')}</table></div>`;
  // 자꾸 틀리는 것
  const hard=Object.keys(C).filter(id=>IT[id]&&C[id]&&(C[id].w||0)>=2).sort((a,b)=>C[b].w-C[a].w).slice(0,20);
  h+=`<div class="card"><h2>자꾸 틀리는 것</h2>${hard.length?`<table>${hard.map(id=>`<tr><td>${esc(IT[id].ko)}</td><td><b>${esc(IT[id].ans)}</b></td><td>${C[id].w}번</td></tr>`).join('')}</table>`:'<p class="sub">두 번 넘게 틀린 블록이 없어요.</p>'}</div>`;
  // 틀린 모양
  const EN={art:'a / an (관사)',verb:'is·are 같은 동사',form:'복수 꼴 (-s·철자·통째)',order:'순서',etc:'기타'};
  const E14=E.filter(x=>x.d>=from);
  const cnt={};E14.forEach(x=>cnt[x.e]=(cnt[x.e]||0)+1);
  h+=`<div class="card"><h2>틀린 모양 (최근 14일)</h2>${E14.length?Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).map(k=>`<span class="stat"><b>${cnt[k]}</b><small>${EN[k]||k}</small></span>`).join(''):'<p class="sub">틀린 게 없어요.</p>'}
    ${E14.length?`<details><summary class="sub">틀린 답 보기</summary><table>${E14.slice(-40).reverse().map(x=>`<tr><td>${md(x.d)}</td><td>${esc(IT[x.id]?IT[x.id].ko:x.id)}</td><td style="color:#a8321c">${esc(x.a)}</td><td>${esc(IT[x.id]?IT[x.id].ans:'')}</td></tr>`).join('')}</table></details>`:''}</div>`;
  // 날짜별
  const ks=Object.keys(days).filter(k=>days[k]&&days[k].end).sort().reverse();
  h+=`<div class="card"><h2>날짜별</h2>${ks.length?`<table><tr><th>날</th><th>새 블록 한 번에</th><th>섞기 한 번에</th><th>묶음</th></tr>${ks.slice(0,30).map(k=>{const d=days[k];return `<tr><td>${md(k)}</td><td>${d.nf?d.nf[0]+'/'+d.nf[1]:'–'}</td><td>${d.mx?d.mx[0]+'/'+d.mx[1]:d.rv?'(다시) '+d.rv[0]+'/'+d.rv[1]:'–'}</td><td>${(d.gs||[]).map(g=>{const G=D.G.find(x=>x.id===g);return G?G.n:''}).join(', ')}${d.up?' ⬆':''}</td></tr>`}).join('')}</table>`:'<p class="sub">아직 기록이 없어요.</p>'}</div>`;
  return h};
})();
