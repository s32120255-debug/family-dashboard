/* 🔤 불규칙 동사 리포트(엄마용). 코너의 📊 기록 탭과 학습랩 리포트(report/#speed)가 같이 써요. 기록을 읽기만 해요. 시간은 보여 주지 않아요. */
/* 1/1 「외운 거 확실히 확인」: 동사마다 확인됨 / 흔들림 / 아직. 무조건 리포트(rounds/#mom)도 같이 씀 */
window.IRR_CHECK=function(v2){const D=window.IRR;if(!D)return '';const c=(v2&&v2.c)||{},all=D.G.slice().sort((a,b)=>a.lv-b.lv).flatMap(g=>g.v);
  const md=k=>{const p=String(k||'').split('-');return p.length===3?+p[1]+'/'+ +p[2]:''};
  const G=(v2&&v2.g)||{},gk=Object.keys(G),gn=gk.reduce((a,b)=>a+G[b].n,0),go=gk.reduce((a,b)=>a+G[b].o,0),gb=gk.filter(b=>G[b].last===0);const ok=[],bad=[],nw=[],no=[];all.forEach(v=>{const x=c[v.b];(!x?no:x.ok===1?ok:x.ok===0?bad:nw).push(v)});
  const chip=(v,bg,co)=>`<span style="display:inline-block;border-radius:8px;padding:2px 8px;margin:3px 3px 0 0;font-size:15px;background:${bg};color:${co}">${v.b}${c[v.b]&&!c[v.b].done&&c[v.b].due?` <small>${md(c[v.b].due)}</small>`:c[v.b]&&c[v.b].done?' 🎓':''}</span>`;
  const sec=(t,L,bg,co,s)=>L.length?`<p style="margin:12px 0 0"><b>${t} ${L.length}개</b>${s?`<br><small>${s}</small>`:''}</p><div>${L.map(v=>chip(v,bg,co)).join('')}</div>`:'';
  return `<div class="card"><h2>불규칙 동사, 진짜 외웠나</h2><p style="margin:4px 0">확인됨 <b>${ok.length}</b> · 흔들림 <b>${bad.length}</b> · 막 배움 <b>${nw.length}</b> · 아직 확인 전 <b>${no.length}</b></p><small>과거와 과거분사를 둘 다, 보기 없이, 첫 번에 맞게 써야 「확인됨」이에요. 옆의 날짜는 다음에 다시 묻는 날이에요. 🎓는 30일 뒤에도 맞힌 것.</small>
    ${bad.length?`<p style="margin:12px 0 0"><b>흔들림 ${bad.length}개</b></p><table>${bad.map(v=>`<tr><td><b>${v.b}</b></td><td>${v.p.join('/')}</td><td>${v.pp.join('/')}</td><td>틀림 ${c[v.b].w}번</td><td>${md(c[v.b].due)}</td></tr>`).join('')}</table>`:''}
    ${sec('확인됨',ok,'#e3f4ea','#24804f')}${sec('막 배움',nw,'#e3ebf7','#2f5fa3','다음 날 안 보고 써 봐요.')}${sec('아직 확인 전',no,'#f3f1e7','#6b6860','첫 묶음부터 차례로 나와요.')}${gn?`<p style="margin:12px 0 0"><b>규칙일까 불규칙일까</b> ${go} / ${gn} 맞힘${gb.length?`<br><small>헷갈리는 것: ${gb.join(', ')}</small>`:''}</p>`:''}</div>`};
window.IRR_REPORT=function(st,o){o=o||{};const D=window.IRR;if(!D)return '';
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const md=k=>{const p=String(k).split('-');return p.length===3?`${+p[1]}/${+p[2]}`:esc(k)};
  st=st||{};const W2=(o.v2&&o.v2.c)||{},wr=b=>((C[b]||{}).w||0)+((W2[b]||{}).w||0);const C=st.cards||{},I=st.intro||{},days=st.days||{},E=st.errs||[];
  const td=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
  const VB={};D.G.forEach(g=>g.v.forEach(v=>VB[v.b]=v));
  let h=`<h1 style="margin-top:6px">📊 불규칙 동사 기록</h1>`;
  // 지금
  const L=[1,2,3].map(lv=>{const all=D.G.filter(g=>g.lv===lv).flatMap(g=>g.v.map(v=>v.b));return {lv,n:all.length,in:all.filter(b=>I[b]).length,done:all.filter(b=>C[b]&&C[b].done).length}});
  h+=window.IRR_CHECK(o.v2)+`<div class="card"><h2>지금까지 배운 것</h2><div>${L.map(x=>`<span class="stat"><b>${x.in}/${x.n}</b><small>${x.lv}단계 배움</small></span>`).join('')}</div>
    <p class="sub" style="margin:8px 0 0">1단계 = 중학 필수 100 · 2단계 = 고등·수능 · 3단계 = 드문 것(알아보기만)</p></div>`;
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
  const hard=[...new Set(Object.keys(C).concat(Object.keys(W2)))].filter(b=>wr(b)>=1&&VB[b]).sort((a,b)=>wr(b)-wr(a)).slice(0,12);
  h+=`<div class="card"><h2>자꾸 틀리는 동사</h2>${hard.length?`<table>${hard.map(b=>`<tr><td><b>${esc(b)}</b></td><td>${esc(VB[b].p.join('/'))}</td><td>${esc(VB[b].pp.join('/'))}</td><td style="text-align:right">${wr(b)}번</td></tr>`).join('')}</table>`:'<p class="sub">아직 없어요.</p>'}</div>`;
  // 날짜별
  const ks=Object.keys(days).filter(k=>days[k]&&days[k].end).sort().reverse().slice(0,30);
  h+=`<div class="card"><h2>날짜별</h2>${ks.length?`<table><tr><th>날</th><th>새 동사</th><th>시험(첫 번)</th><th>한 번에 맞힘</th></tr>${ks.map(k=>{const d=days[k];return `<tr><td>${md(k)}</td><td>${(d.nv||[]).length}</td><td>${d.score!=null?d.score+'점':'-'}</td><td>${d.rv?d.rv[0]+' / '+d.rv[1]:'-'}</td></tr>`}).join('')}</table>`:'<p class="sub">아직 끝낸 날이 없어요.</p>'}</div>`;
  return h};
