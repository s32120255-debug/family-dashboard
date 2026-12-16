/* 🧱 명사 블록 리포트(엄마용). 명사 블록 📊 기록과 학습랩 리포트(report/#speed)가 같이 써요. 기록을 읽기만 해요. 시간은 보여 주지 않아요. */
window.NOUN_REPORT=function(st,o){o=o||{};const D=window.NOUN;if(!D)return '';
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const md=k=>{const p=String(k).split('-');return p.length===3?`${+p[1]}/${+p[2]}`:esc(k)};
  const pct=(a,n)=>n?Math.round(a/n*100)+'%':'–';
  st=st||{};const C=st.cards||{},I=st.intro||{},days=st.days||{},E=st.errs||[],GC=st.gc||{};
  const td=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
  const IT={};D.G.forEach(g=>g.I.forEach(x=>{IT[g.id+'|'+x[1]]={g,ko:x[0],ans:x[1]}}));
  const ids=Object.keys(IT);
  let h=`<h1 style="margin-top:6px">📊 명사 블록 기록</h1>`;
  const inn=ids.filter(id=>I[id]).length,done=ids.filter(id=>C[id]&&C[id].done).length,due=ids.filter(id=>C[id]&&!C[id].done&&C[id].due<=td).length;
  h+=`<div class="card"><h2>지금</h2><div><span class="stat"><b>${inn}/${ids.length}</b><small>배운 블록</small></span><span class="stat"><b>${done}</b><small>졸업(30일 맞힘)</small></span><span class="stat"><b>${due}</b><small>오늘 다시 볼 것</small></span></div>
    <p class="sub" style="margin:8px 0 0">하루 = 다시(최대 10) + 새 블록 10. 한 번에 맞힘 = 처음 만든 답이 맞음.</p></div>`;
  // 묶음별
  h+=`<div class="card"><h2>묶음별</h2><table><tr><th>묶음</th><th>배움</th><th>한 번에 맞힘</th><th>나눠 넣기</th></tr>${D.G.map(g=>{const gi=g.I.map(x=>g.id+'|'+x[1]);const n=gi.reduce((a,id)=>a+((C[id]&&C[id].n)||0),0),ok=gi.reduce((a,id)=>a+((C[id]&&C[id].ok)||0),0);
    const so=Object.keys(days).sort().map(k=>days[k]).find(d=>d&&d.sort&&d.sort[g.id]);
    return `<tr><td>${g.n}. ${esc(g.name)}${GC[g.id]?'':' <span class="sub">(아직)</span>'}</td><td style="white-space:nowrap">${gi.filter(id=>I[id]).length}/${gi.length}</td><td>${n?pct(ok,n)+` <span class="sub">(${ok}/${n})</span>`:'–'}</td><td>${so?so.sort[g.id].join('/'):'–'}</td></tr>`}).join('')}</table></div>`;
  // 자꾸 틀리는 것
  const hard=ids.filter(id=>C[id]&&(C[id].w||0)>=2).sort((a,b)=>C[b].w-C[a].w).slice(0,20);
  h+=`<div class="card"><h2>자꾸 틀리는 것</h2>${hard.length?`<table>${hard.map(id=>`<tr><td>${esc(IT[id].ko)}</td><td><b>${esc(IT[id].ans)}</b></td><td>${C[id].w}번</td></tr>`).join('')}</table>`:'<p class="sub">두 번 넘게 틀린 블록이 없어요.</p>'}</div>`;
  // 틀린 모양
  const EN={art:'a / an (관사)',verb:'is·are 같은 동사',form:'복수 꼴 (-s·철자·통째)',order:'순서',etc:'기타'};
  const E14=E.filter(x=>x.d>=(()=>{const d=new Date();d.setDate(d.getDate()-13);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})());
  const cnt={};E14.forEach(x=>cnt[x.e]=(cnt[x.e]||0)+1);
  h+=`<div class="card"><h2>틀린 모양 (최근 14일)</h2>${E14.length?Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).map(k=>`<span class="stat"><b>${cnt[k]}</b><small>${EN[k]||k}</small></span>`).join(''):'<p class="sub">틀린 게 없어요.</p>'}
    ${E14.length?`<details><summary class="sub">틀린 답 보기</summary><table>${E14.slice(-40).reverse().map(x=>`<tr><td>${md(x.d)}</td><td>${esc(IT[x.id]?IT[x.id].ko:x.id)}</td><td style="color:#a8321c">${esc(x.a)}</td><td>${esc(IT[x.id]?IT[x.id].ans:'')}</td></tr>`).join('')}</table></details>`:''}</div>`;
  // 날짜별
  const ks=Object.keys(days).filter(k=>days[k]&&days[k].end).sort().reverse();
  h+=`<div class="card"><h2>날짜별</h2>${ks.length?`<table><tr><th>날</th><th>새 블록 한 번에</th><th>다시 한 번에</th><th>묶음</th></tr>${ks.slice(0,30).map(k=>{const d=days[k];return `<tr><td>${md(k)}</td><td>${d.nf?d.nf[0]+'/'+d.nf[1]:'–'}</td><td>${d.rv?d.rv[0]+'/'+d.rv[1]:'–'}</td><td>${(d.gs||[]).map(g=>{const G=D.G.find(x=>x.id===g);return G?G.n:''}).join(', ')}</td></tr>`}).join('')}</table>`:'<p class="sub">아직 기록이 없어요.</p>'}</div>`;
  return h};
