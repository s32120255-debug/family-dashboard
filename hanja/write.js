/* 「무조건」 한자: 획순대로 써 보기 (엄마 1/2 「무조건에서 한자를 같이 하자, 시험은 중단했고 외워 나가긴 해야 해」「획순대로 써 보는」)
   엄마 1/2 「아는 글자는 아직 없고, 오냥이 이미지 넣자」「안다는 게 쓰는 게 되면 좋겠어, 오래 걸려도 괜찮으니」
   하루: 배운 글자 다시 쓰기(뜻·소리만 보고 안 보고 쓰기, 평일 6·주말 8까지) → 새 글자(평일만, 다시 쓸 것이 3자까지면 2자, 4~5자면 1자, 6자부터는 쉼): 그림 → 획순 보기 → 따라 쓰기 → 안 보고 쓰기 → 뜻·소리 고르기.
   안다 = 1·3·7·14·30일 뒤에도 첫 번에 도움 없이 다 씀(b 6). 도움을 받으면 따라 쓰고 다시 안 보고 쓰고, 내일 또.
   새 글자 순서: 그림 카드 있는 글자(획 적은 것부터) → 준5급 100자(획 적은 것부터) → 모양이 비슷한 묶음 차례.
   채점은 획의 순서와 방향만 너그럽게(모양·예쁨은 안 봄). 어긋나면 「틀렸다」 대신 지금 쓸 획을 보여 줌.
   기록: 한자 급수 앱과 같은 ch{글자:{b,n,w,s}} + 쓰기 wr[쓴 날, 보여 준 획 수, 전체 획 수], 오늘 것 rd.cur, 날마다 rd.days. 획 자료와 허락 조건은 hanja/st/. */
(function(){
const D=window.HJ,APP=document.getElementById('app'),INT=[1,3,7,14,30,60],NEW=2;
const C={};D.C.forEach((r,i)=>C[r[0]]={c:r[0],h:r[1],e:r[2],lv:r[4],i});
const ALL=D.C.map(r=>r[0]),BASE=ALL.filter(c=>['8급','7급','6급','준5급'].includes(C[c].lv)),NEWO=(()=>{const o=[...(window.HJORD||'')].filter(c=>C[c]&&!BASE.includes(c));return o.concat(ALL.filter(c=>!BASE.includes(c)&&!o.includes(c)))})();
const SI={};(window.HJSI||[]).forEach((t,i)=>{for(const c of t)SI[c]=i});
const MM=window.HJM||{},SN=window.HJSN||{},few=a=>a.slice().sort((x,y)=>(SN[x]||0)-(SN[y]||0)),PIC=[...(window.HJIMG||'')].filter(c=>C[c]),ORDER=[...new Set([...few(PIC),...few(BASE),...NEWO])].filter(c=>SI[c]!=null);
const hun=c=>C[c].h+' '+C[c].e,esc=s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),DAY=ymd(new Date()),WE=[0,6].includes(new Date(DAY+'T12:00:00').getDay()),CAP=WE?8:6;
const add=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return ymd(d)};
let R,T,put,S=null,U={},PENSEEN=false,FINGER=false;
/* ── 획 자료: 필요한 글자가 든 파일만 ── */
const got={};const load=c=>{const n=SI[c];if(n==null)return Promise.resolve();return got[n]=got[n]||new Promise((ok,no)=>{const e=document.createElement('script');e.src='st/'+String(n).padStart(2,'0')+'.js?v=1';e.onload=ok;e.onerror=()=>{delete got[n];no('획')};document.head.append(e)})};
const ST=c=>(window.HJST||{})[c];

/* ── 오늘 만들기 ── */
const mine=c=>C[c]&&((R.ch||{})[c]||{}).wr,KNOWN=6;
function build(){const ch=R.ch||{},due=Object.keys(ch).filter(c=>mine(c)&&SI[c]!=null),by=(a,b)=>ch[a].n<ch[b].n?-1:ch[a].n>ch[b].n?1:(ch[a].b||0)-(ch[b].b||0),L=due.filter(c=>ch[c].n<=DAY).sort(by);
  const nn=WE&&due.length?0:L.length<4?NEW:L.length<6?1:0,nw=ORDER.filter(c=>!mine(c)).slice(0,nn);
  /* 주말에 다시 쓸 날이 된 글자가 없으면 곧 나올 글자 3자(맞혀도 날짜는 그대로) */
  const rv=L.length||nw.length?L.slice(0,CAP):due.sort(by).slice(0,3),q=shuf(rv).map(c=>({t:'mem',c,rv:1}));
  nw.forEach(c=>q.push({t:'pic',c},{t:'see',c},{t:'trace',c},{t:'mem',c}));shuf(nw).forEach(c=>q.push({t:'hun',c}));
  q.push({t:'done'});return {d:DAY,L:q,i:0,r:{},nw}}
const keep=()=>put({rd:{cur:JSON.stringify(S)}});
/* 한 글자에서 처음 답이 다 나왔으면 다음 날짜를 정함 */
const SHOWN=['pic','see','trace'];
function settle(c){const at=S.L.map((s,i)=>[s,i]).filter(([s])=>s.c===c&&!s.re&&!SHOWN.includes(s.t));if(!at.every(([,i])=>S.r[i]))return;const ok=at.every(([,i])=>S.r[i].ok),o=Object.assign({b:0,w:0},(R.ch||{})[c]),nw=S.nw.includes(c);
  if(nw){o.b=1;o.n=add(DAY,1);o.s=o.s||DAY;if(!ok)o.w=(o.w||0)+1}
  else if(!ok){o.b=0;o.n=add(DAY,1);o.w=(o.w||0)+1}
  else if(o.n<=DAY){o.b=Math.min((o.b||0)+1,INT.length);o.n=add(DAY,INT[o.b-1])}
  const w=at.find(([s])=>s.t==='mem');o.wr=[DAY,w?S.r[w[1]].h||0:0,ST(c)?ST(c)[0].length:0];R.ch=R.ch||{};R.ch[c]=o;put({ch:{[c]:o}})}
/* 도움을 받았으면 바로 따라 쓰고 한 번 더 안 보고 씀 */
function res(ok,x){const s=S.L[S.i];if(!S.r[S.i])S.r[S.i]=Object.assign({ok:ok?1:0},x||{});if(!ok&&!s.re){if(s.t==='hun')S.L.splice(S.L.length-1,0,{t:s.t,c:s.c,re:1});if(s.t==='mem')S.L.splice(S.i+1,0,{t:'trace',c:s.c,re:1},{t:'mem',c:s.c,re:1})}if(!s.re&&!SHOWN.includes(s.t))settle(s.c);keep()}
function next(){if(!S.r[S.i])S.r[S.i]={ok:1};S.i++;U={};if(S.L[S.i].t==='done')finish();else keep();draw()}
function finish(){const g=f=>{const a=S.L.map((s,i)=>[s,S.r[i]]).filter(([s,x])=>!s.re&&x&&f(s));return [a.filter(([,x])=>x.ok).length,a.length]};
  const it=S.L.map((s,i)=>[s,S.r[i]]).filter(([s,x])=>x&&!s.re&&s.t!=='done'&&!SHOWN.includes(s.t)).map(([s,x])=>Object.assign({t:s.t,c:s.c,ok:x.ok},x.h!=null?{h:x.h}:{},x.a?{a:x.a}:{})).slice(0,40);
  put({rd:{cur:JSON.stringify(S),days:{[DAY]:{end:new Date().toISOString(),nw:S.nw,wr:g(s=>s.t==='mem'),tap:g(s=>s.t==='hun'),it}}}});
  try{if(parent!==self)parent.postMessage({type:T?'rd-end':'hanja-done',date:DAY},location.origin)}catch(e){}}

/* ── 획 그리기: 자료는 1024칸, 위아래가 뒤집혀 있음 ── */
const NS='http://www.w3.org/2000/svg',VB='-30 -30 1084 1084',FL='translate(0,900) scale(1,-1)';
const grid='<g stroke="#d9c9a8" stroke-width="3" stroke-dasharray="14 14" fill="none"><path d="M512 -30V1054M-30 512H1054"/></g>';
const mp=m=>m.map(p=>p[0]+' '+p[1]).join('L'),mlen=m=>{let l=0;for(let i=1;i<m.length;i++)l+=Math.hypot(m[i][0]-m[i-1][0],m[i][1]-m[i-1][1]);return l};
const padHTML=(c,o)=>{const d=ST(c);return '<svg class="pad'+(o.view?' view':'')+'" id="pad" viewBox="'+VB+'">'+grid+'<defs>'+d[0].map((p,i)=>'<clipPath id="k'+i+'"><path d="'+p+'"/></clipPath>').join('')+'</defs><g transform="'+FL+'">'+(o.ghost?d[0].map(p=>'<path d="'+p+'" fill="#e6e3da"/>').join(''):'')+'<g id="inkd"></g><g id="guide"></g></g><g id="num"></g><polyline id="me" fill="none" stroke="#1d2a44" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/></svg>'};
const inkTo=(c,n)=>{document.getElementById('inkd').innerHTML=ST(c)[0].slice(0,n).map(p=>'<path d="'+p+'" fill="#1d2a44"/>').join('')};
/* 지금 쓸 획: 파란 모양 + 시작하는 점과 번호 + 가는 쪽 화살표 */
function guide(c,i,lv){const g=document.getElementById('guide'),nm=document.getElementById('num');if(!g)return;if(!lv||i>=ST(c)[0].length){g.innerHTML='';nm.innerHTML='';return}
  const m=ST(c)[1][i],a=m[m.length-2],b=m[m.length-1],an=Math.atan2(b[1]-a[1],b[0]-a[0]),p=(t,r)=>(b[0]+Math.cos(an+t)*r)+' '+(b[1]+Math.sin(an+t)*r);
  g.innerHTML=lv>1?'<path d="'+ST(c)[0][i]+'" fill="#a9c4ea"/><path d="M'+mp(m)+'" fill="none" stroke="#2f5fa3" stroke-width="9" stroke-dasharray="20 14"/><path d="M'+p(2.5,46)+'L'+p(0,8)+'L'+p(-2.5,46)+'" fill="none" stroke="#2f5fa3" stroke-width="12" stroke-linecap="round"/>':'';
  nm.innerHTML='<circle cx="'+m[0][0]+'" cy="'+(900-m[0][1])+'" r="34" fill="#c8641b"/><text x="'+m[0][0]+'" y="'+(900-m[0][1]+17)+'" text-anchor="middle" font-size="48" fill="#fff" font-family="sans-serif">'+(i+1)+'</text>'}
/* 획순 보기: 천천히 한 번. 움직임은 획이 그어지는 것뿐 */
let PLAY=0;function play(c,end){const my=++PLAY,g=document.getElementById('inkd'),d=ST(c);g.innerHTML='';let i=0;
  const go=()=>{if(my!==PLAY||!document.getElementById('inkd'))return;if(i>=d[0].length){guide(c,0,0);end&&end();return}guide(c,i,1);const l=mlen(d[1][i])+120,e=document.createElementNS(NS,'path'),m=d[1][i];e.setAttribute('d','M'+mp(m));e.setAttribute('clip-path','url(#k'+i+')');e.setAttribute('fill','none');e.setAttribute('stroke','#1d2a44');e.setAttribute('stroke-width','190');e.setAttribute('stroke-linecap','round');e.setAttribute('stroke-dasharray',l+' '+(l+400));e.setAttribute('stroke-dashoffset',l);g.append(e);
    const ms=window.HJ_FAST?10:350+l*.9,t0=performance.now();const fr=t=>{if(my!==PLAY)return;const k=Math.min(1,(t-t0)/ms);e.setAttribute('stroke-dashoffset',l*(1-k));if(k<1)requestAnimationFrame(fr);else{i++;setTimeout(go,window.HJ_FAST?5:260)}};requestAnimationFrame(fr)};go()}

/* ── 쓴 획 보기: 순서와 방향만 너그럽게 ── */
const rs=(p,n)=>{const L=mlen(p);if(L<1)return Array.from({length:n},()=>p[0]);const o=[p[0]];let a=0,j=1,q=p[0];const st=L/(n-1);while(o.length<n-1&&j<p.length){const d=Math.hypot(p[j][0]-q[0],p[j][1]-q[1]);if(a+d>=st){const t=(st-a)/d;q=[q[0]+(p[j][0]-q[0])*t,q[1]+(p[j][1]-q[1])*t];o.push(q);a=0}else{a+=d;q=p[j];j++}}while(o.length<n)o.push(p[p.length-1]);return o};
const mid=a=>[a.reduce((s,p)=>s+p[0],0)/a.length,a.reduce((s,p)=>s+p[1],0)/a.length];
function score(u,m){const N=20,a=rs(u,N),b=rs(m,N),la=mlen(u),lb=mlen(m),ca=mid(a),cb=mid(b),sh=Math.hypot(ca[0]-cb[0],ca[1]-cb[1]);let d=0,dr=0,n=0;
  for(let i=0;i<N;i++)d+=Math.hypot(a[i][0]-ca[0]-b[i][0]+cb[0],a[i][1]-ca[1]-b[i][1]+cb[1]);d/=N;
  for(let i=4;i<N;i+=3){const x=[a[i][0]-a[i-4][0],a[i][1]-a[i-4][1]],y=[b[i][0]-b[i-4][0],b[i][1]-b[i-4][1]],q=Math.hypot(...x)*Math.hypot(...y);if(q>1){dr+=(x[0]*y[0]+x[1]*y[1])/q;n++}}
  return {d,sh,dr:n?dr/n:0,lr:(la+40)/(lb+40),lb}}
const fits=(u,m,far)=>{const s=score(u,m),k=Math.min(1,.55+s.lb/900);return s.sh<(far?230:190)&&s.d<150*k+20&&s.dr>(s.lb<170?.15:.45)&&s.lr>.35&&s.lr<2.6};
function judge(u,c,i,far){const M=ST(c)[1];if(fits(u,M[i],far)){/* 다음 획들 가운데 훨씬 더 가까운 것이 있으면 순서가 다른 것 */const a=score(u,M[i]),v=s=>s.sh+s.d;for(let j=i+1;j<M.length;j++)if(fits(u,M[j])){const b=score(u,M[j]);if(v(b)+110<v(a))return 'later'}return 'ok'}
  if(fits(u.slice().reverse(),M[i],far))return 'back';for(let j=i+1;j<M.length;j++)if(fits(u,M[j])||fits(u.slice().reverse(),M[j]))return 'later';return 'no'}
window.HW_={judge,ST,load,SI,ALL,BASE,NEWO,ORDER,mlen};

/* ── 화면 ── */
const top=()=>{const n=S.L.length-1;return '<div class="top"><span>한자</span><div class="bar"><i style="width:'+Math.round(100*Math.min(S.i,n)/n)+'%"></i></div>'+(T?'<span class="tag">👀 미리보기 · 기록 안 남음</span><button class="lnk" id="sk">⏭ 건너뛰기</button>':'')+'</div>'};
const same=c=>{const g=Object.values(window.HJSHP||{}).find(a=>a.includes(c));if(!g)return '';const k=g.filter(x=>x!==c&&(BASE.includes(x)||(R.ch||{})[x]||S.nw.includes(x))).slice(0,4);return k.length?'<p class="sub" style="margin-top:12px">모양이 비슷한 글자</p><div class="same">'+k.map(x=>'<span><b>'+x+'</b>'+esc(hun(x))+'</span>').join('')+'</div>':''};
const $=i=>document.getElementById(i);
function draw(){const s=S.L[S.i],after=()=>{const k=$('sk');if(k)k.onclick=()=>{PLAY++;next()};scrollTo(0,0)};PLAY++;
  if(s.t==='done'){APP.innerHTML=top()+'<div class="card c"><div class="hun">한자 끝! ✓</div><p>'+(S.nw.length?'오늘 쓴 새 글자: '+S.nw.map(c=>'<span class="han" style="font-size:30px">'+c+'</span> '+esc(hun(c))).join(' · '):'잘했어요.')+'</p></div>';return after()}
  if(s.t==='pic'){APP.innerHTML=top()+picHTML(s.c);$('go').onclick=()=>next();return after()}
  if(s.t==='see'||s.t==='trace'||s.t==='mem'){if(!ST(s.c)){APP.innerHTML=top()+'<div class="card c">여는 중…</div>';const at=S.i;load(s.c).then(()=>{if(S.i===at)draw()},()=>{APP.innerHTML=top()+'<div class="card c">획 그림을 못 불러왔어요.<div class="row" style="justify-content:center"><button class="btn" id="rt">다시 불러오기</button></div></div>';$('rt').onclick=draw});return}
    return pad(s),after()}
  quiz(s);after()}
const NM={see:'② 획순 보기',trace:'③ 따라 쓰기',mem:'④ 안 보고 쓰기'};
/* 오냥이 그림 카드. 그림이 아직 없는 글자는 오냥이가 기억 문장을 말해 줌 */
const picHTML=c=>{const m=MM[c]||['',''],has=PIC.includes(c);return '<div class="card duo pc">'+(has?'<img class="pimg" src="img/'+c.codePointAt(0).toString(16)+'.webp?v=2" alt="'+c+' '+esc(hun(c))+'">':'<div class="pbig han">'+c+'</div>')+'<div><span class="step">① '+(has?'그림 보기':'글자 보기')+'</span><div class="hun">'+esc(hun(c))+'</div>'+(m[0]?'<div class="say"><img src="img/cat.webp?v=1" alt=""><p>'+esc(m[0])+'</p></div>':'')+(m[1]?'<p class="sub">부수 '+esc(m[1])+'</p>':'')+'<div class="row"><button class="btn" id="go">획순 보기 ▶</button></div>'+same(c)+'</div></div>'};
function pad(s){const c=s.c,n=ST(c)[0].length,see=s.t==='see',mem=s.t==='mem',old=!!S.r[S.i]&&!see;
  APP.innerHTML=top()+'<div class="card duo">'+padHTML(c,{view:see,ghost:s.t==='trace'})+'<div><span class="step">'+(s.re?'한 번 더 · '+NM[s.t].slice(2):s.rv?'배운 글자 · 안 보고 쓰기':NM[s.t])+'</span><div class="hun">'+esc(hun(c))+'</div>'+(mem||!MM[c]?'':'<p class="sub">'+esc(MM[c][0])+'</p>')+'<p class="sub" id="cnt">'+n+'획</p><div class="msg" id="msg"></div><div class="row" id="btn"></div></div></div>';
  const msg=(t,k)=>{const m=$('msg');m.className='msg '+(k||'');m.innerHTML=t};
  if(see){msg('어느 획부터 쓰는지 봐요.');$('btn').innerHTML='<button class="btn light" id="re">다시 보기</button><button class="btn" id="go">써 볼래요 ▶</button>';$('re').onclick=()=>play(c);$('go').onclick=()=>{PLAY++;next()};return play(c)}
  let i=0,miss=0,show=0,mark=0;const lead=()=>{guide(c,i,mem?mark:2);$('cnt').textContent=i+' / '+n+'획'};
  const fin=()=>{guide(c,0,0);$('cnt').textContent=n+'획';msg(mem?(show?'다 썼어요. 도움받은 획은 '+show+'개예요.'+(s.re?'':' 한 번 더 써 봐요.'):'혼자서 다 썼어요! ✓'):'순서대로 다 썼어요! ✓','ok');$('btn').innerHTML='<button class="btn" id="go">다음 ▶</button>';$('go').onclick=next;U.fin=1};
  if(old){inkTo(c,n);return fin()}
  const ask=mem?(s.rv?'뜻과 소리를 보고 써 봐요.':'이제 안 보고 써 봐요.'):'파란 획을 번호 점에서 시작해 따라 써요.';msg(ask);
  if(mem){$('btn').innerHTML='<button class="btn light" id="hp">🤔 다음 획 보기</button>';$('hp').onclick=()=>{if(mark<2){mark=2;show++}msg('이 획이에요. 번호 점에서 시작해요.');lead()}}lead();
  /* 펜으로만. 손바닥은 무시. 펜이 없으면 「손가락으로 쓰기」 */
  const el=$('pad'),me=$('me');let P=null,id=null;const at=e=>{const m=el.getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [p.x,p.y]},line=()=>me.setAttribute('points',P.map(p=>p[0].toFixed(0)+','+p[1].toFixed(0)).join(' '));
  const canUse=e=>e.pointerType==='pen'||e.pointerType==='mouse'||FINGER||T&&!PENSEEN;
  el.onpointerdown=e=>{if(U.fin)return;if(e.pointerType==='pen'){PENSEEN=true;if($('fg')){$('fg').remove();msg(ask)}}if(!canUse(e)){if(!PENSEEN&&!$('fg')){const b=document.createElement('button');b.className='lnk';b.id='fg';b.textContent='손가락으로 쓰기';b.onclick=()=>{FINGER=true;b.remove();msg(ask)};$('btn').append(b);msg('S펜으로 써요.')}return}
    if(id!=null)return;e.preventDefault();id=e.pointerId;try{el.setPointerCapture(id)}catch(x){}P=[at(e)];line()};
  el.onpointermove=e=>{if(e.pointerId!==id||!P)return;(e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]).forEach(q=>P.push(at(q)));line()};
  el.onpointercancel=e=>{if(e.pointerId===id){id=null;P=null;me.setAttribute('points','')}};
  el.onpointerup=e=>{if(e.pointerId!==id||!P)return;id=null;const u=P.map(p=>[p[0],900-p[1]]);P=null;me.setAttribute('points','');/* 잘못 닿은 점은 세지 않음 */if(mlen(u)<22)return;
    const j=judge(u,c,i,mem);
    if(j==='ok'){i++;miss=0;mark=0;inkTo(c,i);if(i>=n){res(!mem||!show,mem?{h:show}:{});return fin()}if(mem&&$('msg').dataset.h){delete $('msg').dataset.h;msg(ask)}return lead()}
    miss++;$('msg').dataset.h=1;
    if(mem){const lv=miss>1||j==='later'||j==='back'?2:1;if(lv===2&&mark<2)show++;mark=Math.max(mark,lv)}
    msg(j==='back'?'이 획은 번호 점에서 시작해서 화살표 쪽으로 가요.':j==='later'?'그 획은 조금 뒤에 써요. 지금은 이 획 차례예요.':mem&&mark<2?'지금 쓸 획은 이 점에서 시작해요.':'이 획을 번호 점에서 시작해 따라 써 봐요.');lead()}}
/* 고르기: 모양이 비슷한 글자를 보기로 섞음 */
function quiz(s){const c=s.c,chr=s.t==='chr';if(!U.o){const g=Object.values(window.HJSHP||{}).find(a=>a.includes(c))||[],kn=new Set(BASE.concat(Object.keys(R.ch||{}),S.nw)),bad=new Set([c]),out=[],ok=x=>C[x]&&!bad.has(x)&&C[x].h!==C[c].h&&C[x].e!==C[c].e&&!out.some(y=>C[y].h===C[x].h||C[y].e===C[x].e);
    for(const L of [shuf(g.filter(x=>kn.has(x))).slice(0,2),shuf(g).slice(0,2),shuf([...kn])])for(const x of L)if(out.length<3&&ok(x))out.push(x);U.o=shuf([c,...out]);U.b=[]}
  const fin=U.fin||!!S.r[S.i];
  APP.innerHTML=top()+'<div class="card qz"><span class="step">'+(s.re?'한 번 더':'오늘 글자')+'</span>'+(chr?'<div class="hun" style="margin:12px 0">'+esc(hun(c))+'</div><p class="sub">어느 글자일까요?</p>':'<div class="han big">'+c+'</div><p class="sub">뜻과 소리는?</p>')+'<div class="opts'+(chr?' four':'')+'">'+U.o.map(x=>'<button class="opt'+(U.b.includes(x)?' no':fin&&x===c?' ok':'')+'" data-c="'+x+'"'+(fin||U.b.includes(x)?' disabled':'')+'>'+(chr?'<span class="han">'+x+'</span>'+(fin?'<br>'+esc(hun(x)):''):esc(hun(x))+(fin&&x!==c?' <span class="han" style="font-size:26px">'+x+'</span>':''))+'</button>').join('')+'</div>'+(fin?'<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="go">다음 ▶</button></div>':U.b.length?'<p class="sub" style="margin-top:12px">다시 골라 봐요.</p>':'<div class="row" style="justify-content:center"><button class="lnk" id="dk">🤔 모르겠어요</button></div>')+'</div>';
  const end=(ok,x)=>{U.fin=1;res(ok,x);draw()};
  APP.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const x=b.dataset.c;if(U.fin||U.b.includes(x))return;if(x===c)return end(!U.b.length,U.b.length?{a:U.b[0]}:{});U.b.push(x);if(U.b.length>1)return end(false,{a:U.b[0]});draw()});
  if($('dk'))$('dk').onclick=()=>end(false,{a:'?'});if($('go'))$('go').onclick=next}

window.HW={boot(o){R=o.R||{};T=o.TRY;put=v=>{if(!T)o.put(v)};R.ch=R.ch||{};if(T){R=JSON.parse(JSON.stringify(R));/* 미리보기 「며칠 뒤」: 세 글자를 배운 것으로 */try{if(parent!==self&&parent.__HJD&&!Object.keys(R.ch).some(mine))ORDER.slice(0,3).forEach(c=>R.ch[c]={b:1,n:DAY,w:0,s:DAY,wr:['',0,0]})}catch(e){}}
  let cur=null;try{cur=JSON.parse((R.rd||{}).cur||'null')}catch(e){}S=!T&&cur&&cur.d===DAY?cur:build();
  const cs=[...new Set(S.L.filter(s=>s.c).map(s=>s.c))];cs.forEach(c=>load(c).catch(()=>{}));draw();window.__HW={get S(){return S},get R(){return R},next,play}}};
})();
