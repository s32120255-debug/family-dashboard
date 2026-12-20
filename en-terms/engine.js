/* 영문법 용어 앱 엔진 (엄마 12/15 「전체 만들어줘」)
   하루 흐름: 🔍 배우기(찾고 💡 → 바로 연습) → 🧩 내가 정리(빈 정리표 블록) → 🔎 문장 속 → 📝 종합.
   통과: ① 첫날(또는 다시 도전) 문장 속 + 종합 첫 시도 90% 이상 → 다음 강 열림
         ② 3일 · 7일 다시 보기에서 첫 시도에 다 맞히기(틀리면 다음 날 한 번 더)
         ③ 틀린 문제는 다른 날 2번 연속 맞힐 때까지 다시 나옴  → ✅ 통과(pass.lN 날짜)
   기록: 가족 Firebase enTerms/{시훈 문서} 한 문서. 답마다 저장, 끄면 이어 하기. */
(function(){
'use strict';
const shuf=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const strip=s=>String(s).replace(/<[^>]+>/g,'');
const pad=n=>String(n).padStart(2,'0');
const fmt=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>fmt(window.ET_NOW?new Date(window.ET_NOW):new Date());
const addD=(ds,n)=>{const [y,m,d]=ds.split('-').map(Number);return fmt(new Date(y,m-1,d+n))};
const md=ds=>ds?(+ds.slice(5,7))+'/'+(+ds.slice(8)):'';
const SEC={r:'DR',t:'T',p:'P',d:'D',n:'N'};
const NL=Object.keys(window.LES).map(Number).sort((a,b)=>a-b);
const app=()=>document.getElementById('app');

let CFG={rec:{},save:()=>{},who:'',momOk:async()=>true};
let RUN=null,cur=0,ST={},PAGES=[],LS=null,timer=0,saveErr=false;

function rec(){const r=CFG.rec;r.L=r.L||{};r.log=r.log||[];r.ok90=r.ok90||{};r.pass=r.pass||{};r.learned=r.learned||{};r.dr=r.dr||{};r.seen=r.seen||{};return r}
function Lr(n){const r=rec();return r.L[n]=r.L[n]||{}}
function save(){if(RUN&&RUN.preview)return;try{const p=CFG.save(rec());if(p&&p.then)p.then(()=>{if(saveErr){saveErr=false;tagUpd()}},()=>{saveErr=true;tagUpd()})}catch(e){saveErr=true}}
function tagUpd(){const t=document.getElementById('svtag');if(t)t.textContent=saveErr?'⚠ 저장 안 됨 · 인터넷 확인':''}

/* ---------- 화면 목록 만들기 ---------- */
const pid=p=>p.s==='s'||p.s==='end'?p.s:p.s+p.i+(p.n?'@'+p.n:'');
const unpid=x=>{if(x==='s'||x==='end')return {s:x};const [a,b]=x.split('@');const p={s:a[0],i:+a.slice(1)};if(b)p.n=+b;return p};
const iid=(n,p)=>(p.n||n)+p.s+p.i; // 문제 id: 3d4 (드릴은 앞 강 문제도 섞여서 p.n)
function buildPages(n,kind){const L=LES[n],out=[];const add=(s,arr)=>arr.forEach((x,i)=>out.push({s,i}));
  if(kind==='drill'){out.push(...drillPick(n))}
  else if(kind==='learn'){add('t',L.T||[]);add('p',L.P);out.push({s:'s'});add('d',L.D);add('n',L.N)}
  else if(kind==='retry'){add('d',L.D);add('n',L.N)}
  else{const W=Object.keys(Lr(n).wrong||{}).filter(id=>+id[0]===n).map(id=>({s:id[1],i:+id.slice(2)})).filter(p=>ITEMn(n,p));
    if(kind==='review'){out.push({s:'s'});const pool=[];L.D.forEach((x,i)=>pool.push({s:'d',i}));L.N.forEach((x,i)=>pool.push({s:'n',i}));
      const pick=shuf(pool.filter(p=>!W.some(w=>w.s===p.s&&w.i===p.i))).slice(0,10);const tp=[];(L.T||[]).forEach((x,i)=>{if(!x.rule&&!W.some(w=>w.s==='t'&&w.i===i))tp.push({s:'t',i})});pick.push(...shuf(tp).slice(0,4));out.push(...shuf(pick.concat(W)))}
    else out.push(...shuf(W))}
  out.push({s:'end'});return out}
function ITEMn(n,p){const k=SEC[p.s];return k&&LES[p.n||n]&&LES[p.n||n][k]?LES[p.n||n][k][p.i]:null}
const ITEM=p=>ITEMn(RUN.n,p);
/* 🏋 하루 드릴 50 (엄마 12/15 「하루 50문제」): 틀린 문제 최대 10 + 앞 강 10 + 이번 강 나머지. 덜 본 문제부터 */
const DRILL_N=50;
function bankOf(m){const L=LES[m],o=[];(L.DR||[]).forEach((x,i)=>o.push({s:'r',i,n:m}));(L.T||[]).forEach((x,i)=>{if(!x.rule)o.push({s:'t',i,n:m})});L.D.forEach((x,i)=>o.push({s:'d',i,n:m}));L.N.forEach((x,i)=>o.push({s:'n',i,n:m}));L.P.forEach((x,i)=>{if(!x.rule)o.push({s:'p',i,n:m})});return o}
function drillPick(n){const seen=rec().seen,key=p=>iid(p.n,p),MIX=mixMode(today());
  const W=[];NL.filter(m=>m<=n).forEach(m=>Object.keys(Lr(m).wrong||{}).forEach(id=>{const p={s:id[1],i:+id.slice(2),n:+id[0]};if(ITEMn(p.n,p))W.push(p)}));
  const wr=shuf(W).slice(0,10),inW=p=>wr.some(w=>key(w)===key(p));
  const least=(arr,k)=>shuf(arr).sort((a,b)=>(seen[key(a)]||0)-(seen[key(b)]||0)).slice(0,Math.max(0,k));
  if(MIX){const need=DRILL_N-wr.length,per=Math.floor(need/NL.length);let pick=[];NL.forEach(m=>pick=pick.concat(least(bankOf(m).filter(p=>!inW(p)),per)));const rest=NL.flatMap(bankOf).filter(p=>!inW(p)&&!pick.some(q=>key(q)===key(p)));return shuf(wr.concat(pick,least(rest,need-pick.length)))}
  const prev=NL.filter(m=>m<n).flatMap(bankOf).filter(p=>!inW(p));
  const a=least(prev,prev.length?10-wr.filter(w=>w.n<n).length:0);
  const b=least(bankOf(n).filter(p=>!inW(p)),DRILL_N-wr.length-a.length);
  return shuf(wr.concat(a,b))}
/* 📅 3일에 1강 (엄마 12/15 「일주일 1강 지겨울 듯」→ 「3일에 1강」): 1일째 배우기 → 2 · 3일째 드릴 50. 12/16 1강 … 12/31 6강 (엄마 12/16 「어제 안 했어, 오늘부터 시작」으로 하루 미룸).
   6강 드릴이 끝나면(1/3~) 매일 1~6강 섞은 드릴 50 */
const SCH0='2026-12-16',GAP=3;
const lessonDay=n=>addD(SCH0,GAP*(n-1));
const mixMode=t=>t>addD(lessonDay(NL[NL.length-1]),GAP-1);
function curLesson(t){let c=0;NL.forEach(n=>{if(t>=lessonDay(n))c=n});return c}
const WD=ds=>'일월화수목금토'[new Date(+ds.slice(0,4),+ds.slice(5,7)-1,+ds.slice(8)).getDay()];

function freshST(p){const it=ITEM(p);const s={tries:0,done:false,first:null,show:false,fb:''};
  if(p.s==='s'){s.row=0;s.res=[];s.miss=0;s.pool=shuf(LS.SUM.map(r=>r[2]).concat(LS.SUMX.filter((x,i)=>LS.SUMX.indexOf(x)===i)))}
  if(it&&it.o)s.order=shuf(it.o.map((_,j)=>j));return s}
function ser(){const st={};PAGES.forEach((p,k)=>{const s=ST[k],o={};if(s.tries)o.t=s.tries;if(s.first!==null)o.f=s.first?1:0;if(s.done)o.d=1;if(s.show)o.sh=1;if(p.s==='s'){o.row=s.row;o.res=s.res.map(x=>x||'')}if(Object.keys(o).length)st[k]=o});
  return {kind:RUN.kind,pages:PAGES.map(pid),cur,st,started:RUN.started,dday:RUN.dday||''}}

function start(n,kind,opt){opt=opt||{};LS=LES[n];const L=Lr(n);
  if(opt.resume&&L.run){const r=L.run;RUN={n,kind:r.kind,preview:false,started:r.started||today()};PAGES=r.pages.map(unpid).filter(p=>p.s==='s'||p.s==='end'||ITEMn(n,p));RUN.dday=r.dday;ST={};
    PAGES.forEach((p,k)=>{const s=ST[k]=freshST(p),o=(r.st||{})[k];if(!o)return;s.tries=o.t||0;if(o.f!=null)s.first=!!o.f;s.done=!!o.d;s.show=!!o.sh;if(s.show)s.fb='show';if(p.s==='s'){s.row=o.row||0;s.res=(o.res||[]).map(x=>x||undefined)}});
    cur=Math.min(r.cur||0,PAGES.length-1)}
  else{RUN={n,kind,preview:!!opt.preview,started:today(),dday:kind==='drill'?today():''};PAGES=buildPages(n,kind);ST={};PAGES.forEach((p,k)=>ST[k]=freshST(p));cur=0;if(!RUN.preview){L.run=ser();save()}}
  window.scrollTo(0,0);render()}

/* ---------- 문제 화면 ---------- */
function groups(){const L=LS;return {learn:[['t','📖 용어 익히기'],['p','🔍 배우기'],['s','🧩 내가 정리'],['d',L.dName],['n','📝 종합 문제']],retry:[['d',L.dName],['n','📝 종합 문제']],review:[['s','🧩 정리표 다시'],['q','📅 다시 보기 문제']],wrong:[['q','✏ 틀린 문제 다시']],drill:[['r','🏋 드릴 '+DRILL_N]]}[RUN.kind]}
function grp(p){if(p.s==='s'||p.s==='end')return p.s;if(RUN.kind==='drill')return 'r';return RUN.kind==='review'||RUN.kind==='wrong'?'q':p.s}
function stepBar(){const g=grp(PAGES[cur]);return '<div class="steps">'+groups().map(([k,nm])=>{const idx=PAGES.map((p,i)=>grp(p)===k?i:-1).filter(i=>i>=0);const all=idx.length&&idx.every(i=>ST[i].done||ST[i].show);return `<span class="${g===k?'on':all?'done':''}">${nm}</span>`}).join('')+'</div>'}
function canNext(){const s=ST[cur];return RUN.preview||s.done||s.show}
function nav(){return `<div class="nav"><button class="btn light" data-a="home">🏠 목록</button><span><button class="btn light" data-a="prev" ${cur?'':'disabled'}>◀ 이전</button> <button class="btn light" data-a="next" ${cur<PAGES.length-1&&canNext()?'':'disabled'}>다음 ▶</button>${RUN.preview&&cur<PAGES.length-1?' <button class="btn" data-a="next" title="안 풀고 넘어가기">⏭ 건너뛰기</button>':''}</span></div>`}
function fbHTML(s,it){if(!s.fb)return '';if(it.rule&&(s.fb==='ok'||s.fb==='show'))return `<div class="fb ${s.fb==='ok'?'ok':'show'}">${s.fb==='ok'?'⭕ 찾았어요!':'정답: <b>'+esc(it.o[0])+'</b>'}<br>💡 ${it.rule}<div style="margin-top:8px"><button class="btn" data-a="next">다음 ▶</button></div></div>`;
  if(s.fb==='ok')return `<div class="fb ok">⭕ 맞아요${s.tries>1?' · 이제 찾았어요':''}</div>`;if(s.fb==='try')return `<div class="fb try">다시 한번 봐요.${it.hint?' '+esc(it.hint):''}</div>`;
  return `<div class="fb show">정답: <b>${esc(it.o[0])}</b><br>${esc(it.why||'')}<br><span class="muted">이 문제는 다른 날 다시 나와요 (2번 연속 맞힐 때까지).</span><div style="margin-top:8px"><button class="btn" data-a="next">다음 ▶</button></div></div>`}
function topHTML(sub){return `<div class="top"><h1>📚 영문법 용어${sub?' · '+esc(sub):''}</h1><span class="tag ${RUN&&RUN.preview?'':'who'}">${RUN&&RUN.preview?'👀 미리보기 · 기록 안 남아요':esc(CFG.who||'')}</span></div><div id="svtag" class="muted" style="color:#b5452b">${saveErr?'⚠ 저장 안 됨 · 인터넷 확인':''}</div>`}
function render(){const p=PAGES[cur],s=ST[cur],it=ITEM(p);const kname={drill:' · 드릴',learn:'',retry:' · 다시 도전',review:' · 다시 보기',wrong:' · 틀린 문제'}[RUN.kind];
  let h=topHTML(LS.n+kname)+stepBar();if(RUN.carry){h+=RUN.carry;RUN.carry=''}
  if(p.s==='s')h+=sumHTML(s);
  else if(p.s==='end')h+=endHTML();
  else{const g=grp(p),idx=PAGES.map((x,i)=>grp(x)===g?i:-1).filter(i=>i>=0),no=idx.indexOf(cur)+1;
    const head=g==='q'?`${RUN.kind==='wrong'?'✏ 틀린 문제':'📅 다시 보기'} ${no} / ${idx.length}`:{r:`🏋 드릴 ${no} / ${idx.length} <span class="muted">${it.k?esc(it.k):''}</span>`,t:`📖 용어 익히기 <span class="muted">${no} / ${idx.length}</span>`,p:`🔍 배우기 ${it.pt?esc(it.pt):''} <span class="muted">${no} / ${idx.length}</span>`,d:`${LS.dName} ${no} / ${idx.length}`,n:`📝 종합 문제 ${no} / ${idx.length}`}[p.s];
    h+=`<div class="card"><h2>${head}</h2>`;if(it.k)h+=`<div class="kind">${esc(it.k)}</div>`;h+=`<div class="q">${it.q}</div>`;
    if(it.ex)h+=it.ex.map(e=>`<div class="ex">${e[0]?`<b>${e[0]}</b> `:''}<span class="en">${e[1]}</span></div>`).join('')+'<div style="height:8px"></div>';
    h+='<div class="opts">'+s.order.map((j,n)=>{const cls=s.done||s.show?(j===0?'ok':''):(s.picked&&s.picked.includes(j)?'no':'');return `<button class="opt ${cls}" data-o="${j}" ${s.done||s.show||(s.picked&&s.picked.includes(j))?'disabled':''}>${it.o.length>3?'①②③④⑤'[n]+' ':''}${esc(it.o[j])}</button>`}).join('')+'</div>';
    h+=fbHTML(s,it)+'</div>'}
  h+=nav();app().innerHTML=h}
function sumHTML(s){let g='',h=`<div class="card"><h2>🧩 내가 정리하기 <span class="muted">배운 것을 내 손으로 채워요 · 블록을 눌러요</span></h2>`;
  LS.SUM.forEach((r,i)=>{if(r[0]!==g){g=r[0];h+=`<div class="kind" style="margin-top:10px"><b>${esc(g)}</b></div>`}const x=s.res[i];const fill=x?`<b class="${x==='show'?'':'k'}" style="${x==='show'?'color:#b5452b':''}">${esc(r[2])}</b>`:(i===s.row?'<b style="border-bottom:3px solid #2f5fa3;padding:0 18px">?</b>':'<span class="muted">(　　)</span>');
    h+=`<div class="ex" style="${i===s.row&&!x?'border:2px solid #2f5fa3':''}">${esc(r[1]).replace('( )',fill)}${x==='show'?' <span class="muted">· 다시 나와요</span>':''}</div>`});
  if(s.row<LS.SUM.length)h+=`${s.fb?`<div class="fb try">${s.fb}</div>`:''}<div class="blocks" style="margin-top:12px">${s.pool.map((w,j)=>`<button class="blk" data-sb="${j}" ${s.res.some((x,i)=>x&&LS.SUM[i][2]===w)?'disabled style="opacity:.25"':''}>${esc(w)}</button>`).join('')}</div>`;
  else h+=`<div class="fb ok">✅ 정리표 완성! 내가 채운 줄 ${s.res.filter(x=>x==='ok').length} / ${LS.SUM.length}<div style="margin-top:8px"><button class="btn" data-a="next">다음 ▶</button></div></div>`;
  return h+'</div>'}

/* ---------- 결과 · 기록 ---------- */
function collect(){const out=[],seen={};let sum=null;PAGES.forEach((p,k)=>{if(RUN.kind==='drill'&&p.s!=='end'){const id=iid(RUN.n,p);if(seen[id])return;seen[id]=1}const s=ST[k];if(p.s==='s'){sum={ok:s.res.filter(x=>x==='ok').length,n:LS.SUM.length};return}if(p.s==='end')return;const it=ITEM(p);if(it.rule)return;out.push({id:iid(RUN.n,p),s:p.s,first:s.first===true})});return {items:out,sum}}
function finalize(){const n=RUN.n,L=Lr(n),R=rec(),t=today(),{items,sum}=collect();
  const dn=RUN.kind==='learn'||RUN.kind==='retry'?items.filter(x=>x.s==='d'||x.s==='n'):items;const got=dn.filter(x=>x.first).length,tot=dn.length;
  const pi=items.filter(x=>x.s==='p'),ti=items.filter(x=>x.s==='t');const res={kind:RUN.kind,got,tot,sum,pg:pi.filter(x=>x.first).length,pn:pi.length,tg:ti.filter(x=>x.first).length,tn:ti.length};
  /* 틀린 문제: 그 문제의 강에 적어 둠. 다른 날 2번 연속 첫 시도에 맞히면 빠짐 */
  items.forEach(x=>{const W=Lr(+x.id[0]).wrong=Lr(+x.id[0]).wrong||{};if(x.id in W){if(x.first){W[x.id]++;if(W[x.id]>=2)delete W[x.id]}else W[x.id]=0}else if(!x.first)W[x.id]=0});
  if(RUN.kind==='learn'||RUN.kind==='retry'){res.need=Math.ceil(tot*0.9);res.ok=got>=res.need;
    if(RUN.kind==='learn'){L.day1={d:t,got,tot,pg:res.pg,pn:res.pn,sum:sum?sum.ok:0,sn:sum?sum.n:0};R.learned['l'+n]=t}else L.retries=(L.retries||0)+1;
    if(res.ok&&!L.ok90){L.ok90=t;R.ok90['l'+n]=t}}
  else if(RUN.kind==='drill'){const dd=RUN.dday||t;R.dr[dd]={n,got,tot,done:1};items.forEach(x=>{R.seen[x.id]=(R.seen[x.id]||0)+1})}
  else if(RUN.kind==='review'){const st=L.ok3?7:3;res.stage=st;res.ok=got===tot;if(res.ok)L['ok'+st]=t;else L['d'+st]=addD(t,1)}
  L.last=t;
  res.left=NL.reduce((a,m)=>a+Object.keys(Lr(m).wrong||{}).length,0);
  R.log.push({d:t,n,k:RUN.kind,got,tot,tg:res.tg,tn:res.tn,pg:res.pg,pn:res.pn,sm:sum?sum.ok:-1,sn:sum?sum.n:0});if(R.log.length>400)R.log=R.log.slice(-400);
  delete L.run;RUN.res=res;save()}
function endHTML(){if(!RUN.res){if(RUN.preview){const {items,sum}=collect();const dn=RUN.kind==='learn'||RUN.kind==='retry'?items.filter(x=>x.s==='d'||x.s==='n'):items;const got=dn.filter(x=>x.first).length,tot=dn.length,pi=items.filter(x=>x.s==='p');RUN.res={kind:RUN.kind,got,tot,sum,pg:pi.filter(x=>x.first).length,pn:pi.length,need:Math.ceil(tot*0.9),preview:1};RUN.res.ok=RUN.kind==='learn'||RUN.kind==='retry'?got>=RUN.res.need:got===tot}else finalize()}
  const r=RUN.res,n=RUN.n,L=Lr(n),t=today();let h=`<div class="card"><h2>📚 ${esc(LS.n)} 결과</h2><table><tr><th>단계</th><th>첫 시도에 맞힘</th></tr>`;
  if(r.kind==='learn')h+=`${r.tn?`<tr><td>📖 용어 익히기</td><td>${r.tg} / ${r.tn}</td></tr>`:''}<tr><td>🔍 배우기</td><td>${r.pg} / ${r.pn}</td></tr><tr><td>🧩 내가 정리</td><td>${r.sum?r.sum.ok:0} / ${LS.SUM.length} 줄</td></tr>`;
  if(r.kind==='review')h+=`<tr><td>🧩 정리표 다시</td><td>${r.sum?r.sum.ok:0} / ${LS.SUM.length} 줄</td></tr>`;
  h+=`<tr><td>${r.kind==='learn'||r.kind==='retry'?LS.dName+' + 📝 종합':r.kind==='review'?'📅 다시 보기 문제':r.kind==='drill'?'🏋 드릴 (처음 풀 때)':'✏ 틀린 문제'}</td><td><b>${r.got} / ${r.tot}</b></td></tr></table>`;
  if(r.kind==='learn'||r.kind==='retry')h+=`<p style="margin-top:14px">${r.ok?'✅ 첫 시도 90% 넘었어요!':'🟡 90%는 못 넘었어요. 드릴에서 틀린 문제가 다시 나와요.'}<br>오늘은 끝! ${nextTxt()}</p>`;
  else if(r.kind==='review')h+=`<p style="margin-top:14px">${r.ok?`✅ ${r.stage}일 다시 보기 통과!`:`🟡 틀린 문제가 있어요. 내일 ${r.stage}일 다시 보기를 한 번 더 해요.`}</p>`;
  else if(r.kind==='drill')h+=`<p style="margin-top:14px">✅ 오늘 드릴 끝! 틀린 문제는 끝에 다시 나와서 첫 번에 맞힐 때까지 풀었고, 다른 날 또 나와요.<br>${r.preview?'':nextTxt()}</p>`;
  else h+=`<p style="margin-top:14px">틀린 문제는 다른 날 2번 연속 맞히면 빠져요.</p>`;
  if(r.passed)h+=`<p class="leaf g">🎉 ${esc(LS.n)} 통과!</p>`;

  if(r.preview)h+=`<p class="muted">미리보기라 기록은 남지 않았어요.</p>`;
  return h+`<button class="btn" data-a="home">🏠 목록으로</button></div>`}

/* ---------- 누르기 ---------- */
function finish(ok){const s=ST[cur],it=ITEM(PAGES[cur]);if(s.first===null)s.first=ok&&s.tries===1;if(ok){s.done=true;s.fb='ok'}else if(s.tries>=2){s.show=true;s.fb='show'}else s.fb='try';
  if(!RUN.preview){Lr(RUN.n).run=ser();save()}
  /* 엄마 12/15 「누르면 바로 넘어가게」: 맞히면(또는 두 번 틀려 정답이 나오면) 곧바로 다음 화면. 💡 규칙 · 정답은 다음 화면 맨 위에 한 줄로 */
  if(RUN.kind==='drill'&&(s.done||s.show)&&!(ok&&s.tries===1)){const e=PAGES.length-1;PAGES.splice(e,0,Object.assign({},PAGES[cur]));ST[e+1]=ST[e];ST[e]=freshST(PAGES[e])}
  if(s.done||s.show){let c='';if(it.rule)c=`<div class="fb ${s.done?'ok':'show'} carry">${s.done?'⭕ 찾았어요!':'앞 문제 정답: <b>'+esc(it.o[0])+'</b>'}<br>💡 ${it.rule}</div>`;
    else if(s.show)c=`<div class="fb show carry">앞 문제 정답: <b>${esc(it.o[0])}</b> · ${esc(it.why||'')} <span class="muted">(다른 날 다시 나와요)</span></div>`;
    return go(cur+1,c)}
  render()}
function go(k,carry){if(!RUN||k<0||k>=PAGES.length)return;if(k>cur&&!canNext())return;cur=k;RUN.carry=carry||'';if(!RUN.preview&&PAGES[cur].s!=='end'){Lr(RUN.n).run=ser();save()}window.scrollTo(0,0);render()}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||t.disabled)return;const a=t.dataset.a;
  if(a==='home'){RUN=null;return (CFG.homeFn||home)()}
  if(t.dataset.go){const [n,k,m]=t.dataset.go.split(':');return start(+n,k,{resume:m==='r',preview:m==='p'})}
  if(!RUN)return;const p=PAGES[cur],s=ST[cur],it=ITEM(p);
  if(a==='prev')return go(cur-1);if(a==='next')return go(cur+1);
  if(t.dataset.o!=null){const j=+t.dataset.o;s.tries++;if(j===0)return finish(true);(s.picked=s.picked||[]).push(j);return finish(false)}
  if(t.dataset.sb!=null&&p.s==='s'){const w=s.pool[+t.dataset.sb],r=LS.SUM[s.row];if(w===r[2]){s.res[s.row]=s.miss?'late':'ok';s.row++;s.miss=0;s.fb=''}else{s.miss++;if(s.miss>=2){s.res[s.row]='show';s.row++;s.miss=0;s.fb=''}else s.fb='다시 한번 봐요. 배우기에서 찾은 규칙을 떠올려요.'}
    if(s.row>=LS.SUM.length){s.done=true;s.first=s.res.every(x=>x==='ok')}if(!RUN.preview){Lr(RUN.n).run=ser();save()}if(s.done)return go(cur+1,`<div class="fb ok carry">✅ 정리표 완성! 내가 채운 줄 ${s.res.filter(x=>x==='ok').length} / ${LS.SUM.length}</div>`);return render()}});

/* ---------- 첫 화면: 날짜대로 오늘 할 것 하나만 (엄마 12/15 「그렇게 뜨게」) ---------- */
function nextTxt(){const t=addD(today(),1),c=curLesson(t);if(!c)return '';return lessonDay(c)===t?`내일(${WD(t)})은 <b>${c}강 배우기</b>예요.`:`내일(${WD(t)})은 <b>드릴 ${DRILL_N}문제</b>예요.`}
function todayTask(){const t=today(),c=curLesson(t);if(!c)return {txt:`${md(SCH0)}(${WD(SCH0)})에 1강부터 시작해요`};
  for(const n of NL){if(n>c)break;const L=Lr(n);if(!L.day1){return L.run&&L.run.kind==='learn'?{n,go:'r',kind:'learn',btn:'▶ 이어 하기',txt:`${LES[n].n} 배우기 · 하던 곳부터`}:{n,go:'n',kind:'learn',btn:'▶ 시작',txt:`${LES[n].n} 배우기 · 용어 익히기 → 배우기 → 내가 정리 → 문제`}}}
  const L=Lr(c),R=rec();
  if(L.day1&&L.day1.d===t)return {done:1,txt:`✅ 오늘은 ${LES[c].n} 배우기 끝! ${nextTxt()}`};
  if(R.dr[t]&&R.dr[t].done)return {done:1,txt:`✅ 오늘 드릴 끝 (${R.dr[t].got}/${R.dr[t].tot}) · ${nextTxt()}`};
  if(L.run&&L.run.kind==='drill'&&L.run.dday===t)return {n:c,go:'r',kind:'drill',btn:'▶ 이어 하기',txt:`🏋 드릴 ${DRILL_N} · 하던 곳부터`};
  return {n:c,go:'n',kind:'drill',btn:'▶ 시작',txt:mixMode(t)?`🏋 드릴 ${DRILL_N}문제 · 1~${c}강 섞어서`:`🏋 드릴 ${DRILL_N}문제 · ${LES[c].short}${c>1?' + 앞 강 섞어서':''}`}}
function home(){RUN=null;const t=today(),c=curLesson(t),T=todayTask(),R=rec();
  let h=topHTML('')+`<div class="card"><h2>오늘 할 것 <span class="muted">${md(t)} (${WD(t)})</span></h2>
   <div class="lrow ${T.go?'on':''}"><div><div class="dh ln">${T.n?esc(LES[T.n].n):c?esc(LES[c].n):'영문법 용어'}</div><div class="muted">${T.txt}</div></div>${T.go?`<button class="btn" data-go="${T.n}:${T.kind}:${T.go}">${T.btn}</button>`:''}</div></div>`;
  h+=`<div class="card"><h2>📅 3일에 1강</h2>`;
  NL.forEach(n=>{const d0=lessonDay(n),d1=addD(d0,GAP-1),L=Lr(n);const days=Object.keys(R.dr).filter(d=>R.dr[d].n===n).length;
    const st=L.day1?`배움 ✅ ${md(L.day1.d)} · 드릴 ${days}일`:t>=d0?'이번 주':'';
    h+=`<div class="lrow ${n===c?'on':''} ${t<d0?'lock':''}" style="padding:7px 12px"><div><div class="dh ln" style="font-size:18px">${esc(LES[n].n)}</div><div class="muted" style="font-size:15px">${md(d0)}(${WD(d0)}) 배우기 · ${md(addD(d0,1))}~${md(d1)} 드릴 ${DRILL_N}</div></div><span class="muted" style="font-size:15px">${st}</span></div>`});
  h+=`<div class="muted" style="font-size:15px">${md(addD(lessonDay(NL[NL.length-1]),GAP))}부터는 매일 1~${NL[NL.length-1]}강 섞은 드릴 ${DRILL_N}문제. 틀린 문제는 다른 날 드릴에 다시 나와요(2번 연속 맞히면 빠짐). 앞 강 문제도 날마다 섞여요.</div></div>
  <div class="foot"><button class="lnk" data-a="try">👀 미리보기</button> · <button class="lnk" data-a="mom">📊 리포트</button></div>`;
  app().innerHTML=h;window.scrollTo(0,0)}
document.addEventListener('click',async e=>{const t=e.target.closest('button.lnk');if(!t)return;if(t.dataset.a==='try'){if(await CFG.momOk())preview()}if(t.dataset.a==='mom'){if(await CFG.momOk())report()}});

/* ---------- 👀 미리보기 ---------- */
function preview(){RUN=null;CFG.homeFn=preview;let h=topHTML('👀 미리보기')+`<div class="card"><h2>👀 미리보기</h2><div class="muted" style="margin-bottom:8px">기록이 남지 않아요. 아무 화면이나 「다음 ▶」로 넘겨 볼 수 있어요.</div>`;
  NL.forEach(n=>{h+=`<div class="lrow"><div class="dh ln">${esc(LES[n].n)}</div><span><button class="btn" data-go="${n}:learn:p">🔍 배우기부터</button> <button class="btn light" data-go="${n}:drill:p">🏋 드릴 ${DRILL_N}</button></span></div>`});
  h+=`</div><div class="foot"><button class="lnk" data-a="back">🏠 처음 화면으로</button></div>`;app().innerHTML=h;window.scrollTo(0,0)}
document.addEventListener('click',e=>{const t=e.target.closest('button.lnk');if(t&&t.dataset.a==='back'){CFG.homeFn=null;home()}});

/* ---------- 📊 리포트 ---------- */
function report(){RUN=null;CFG.homeFn=report;const R=rec(),t=today();let h=topHTML('📊 리포트')+`<div class="card"><h2>📊 강별 기록</h2><table><tr><th>강</th><th>배운 날 · 문장 속+종합</th><th>용어 · 배우기 · 정리표</th><th>드릴 (날 · 첫 시도)</th></tr>`;
  NL.forEach(n=>{const L=Lr(n),d=L.day1;const ds=Object.keys(R.dr).filter(x=>R.dr[x].n===n);const g=ds.reduce((a,x)=>a+R.dr[x].got,0),tt=ds.reduce((a,x)=>a+R.dr[x].tot,0);
    const lg=d?R.log.find(x=>x.k==='learn'&&x.n===n):null;
    h+=`<tr><td class="dh">${esc(LES[n].short)}<div class="muted" style="font-size:13px">${md(lessonDay(n))} 시작</div></td><td>${d?`${md(d.d)} · ${d.got}/${d.tot}${L.ok90?' ✅':''}`:L.run&&L.run.kind==='learn'?'하는 중':'-'}</td><td>${d?`${lg&&lg.tn?lg.tg+'/'+lg.tn+' · ':''}${d.pg}/${d.pn} · ${d.sum}/${d.sn}줄`:'-'}</td><td>${ds.length?`${ds.length}일 · ${g}/${tt} (${Math.round(g/tt*100)}%)`:'-'}</td></tr>`});
  h+=`</table><p class="muted">드릴 첫 시도 = 그날 처음 풀 때 맞힌 수 (틀린 문제는 그 자리에서 다시 풀고, 다른 날 또 나와요)</p></div>`;
  NL.forEach(n=>{const W=Object.keys(Lr(n).wrong||{});if(!W.length)return;h+=`<div class="card"><h2>❗ ${esc(LES[n].short)} · 남은 틀린 문제 ${W.length}개</h2><ul>${W.slice(0,40).map(id=>{const it=ITEMn(n,{s:id[1],i:+id.slice(2)});return it?`<li>${esc(strip(it.q))} <span class="muted">→ ${esc(it.o[0])} · 연속 ${Lr(n).wrong[id]}/2</span></li>`:''}).join('')}</ul></div>`});
  const lg=R.log.slice().reverse().slice(0,60);
  h+=`<div class="card"><h2>🗓 날짜별</h2>${lg.length?`<table><tr><th>날짜</th><th>강</th><th>무엇</th><th>첫 시도</th></tr>${lg.map(x=>`<tr><td>${md(x.d)}</td><td>${x.n}강</td><td>${{learn:'배우기',retry:'다시 도전',review:'다시 보기',wrong:'틀린 문제',drill:'드릴 '+DRILL_N}[x.k]}</td><td>${x.got}/${x.tot}${x.k==='learn'?` <span class="muted">(${x.tn?`용어 ${x.tg}/${x.tn} · `:''}배우기 ${x.pg}/${x.pn} · 정리 ${x.sm}/${x.sn})</span>`:''}</td></tr>`).join('')}</table>`:'<p class="muted">아직 기록이 없어요.</p>'}</div>`;
  h+=`<div class="foot"><button class="lnk" data-a="back">🏠 처음 화면으로</button></div>`;app().innerHTML=h;window.scrollTo(0,0)}

/* 엄마 12/15 「내가 눌러 본 게 있어서 리셋」: 한 번만 기록 비우기 (RESET 값이 같으면 다시 안 비움) */
const RESET='2026-12-15a';
window.ET={boot(cfg){CFG=Object.assign(CFG,cfg);if(CFG.rec&&CFG.rec.reset!==RESET&&cfg.save){for(const k of Object.keys(CFG.rec))delete CFG.rec[k];CFG.rec.reset=RESET;try{const p=CFG.save(rec());if(p&&p.catch)p.catch(()=>{})}catch(e){}}const m=cfg.mode;if(m==='mom')return report();if(m==='try')return preview();home()},start,home,preview,report,_st:()=>({RUN,cur,ST,PAGES})};
})();
