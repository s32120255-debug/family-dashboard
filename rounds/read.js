/* 「무조건」 둘째 바퀴 영어 (엄마 1/1 「하루에 영어독해 하나만」「어려운 단어가 독해에 들어가니 단어 외우기가 되면, 양은 적게」「문장 만들기는 안 할 거야」)
   오냥이 독해 쉬운 판 한 권을 한 주에: 월~목 = 어제 단어 잠깐 → 그날 문장 속 새 단어 5개(뜻 고르기만, 타자 없음) → 그 문장들 직독직해.
   금 = 그 책 단어 → 전체 다시 읽기 → 문제. 토·일 = 새것 없이 이번 책 단어 + 읽은 데까지 다시 읽기. 빠진 날이 있으면 남은 문장을 남은 날로 다시 나눠요(하루 최대 8문장).
   기록: 단어 = 단어앱과 같은 곳(enStudy의 w, 복습 1·3·7·14·30일), 직독직해·문제·끝 = 독해앱과 같은 곳(enBook/…/days), 오늘 것·책 자리 = sihun/data/rounds/read.
   글·단어 카드는 잠긴 파일 그대로 열어 써요(본문을 여기 옮기지 않음). 미리보기 #try. */
(function(){
const $=s=>document.querySelector(s),esc=ES.esc,TRY=ES.TRY,INT=[1,3,7,14,30],NEW=5,MAXS=8,PAGE=6;
const DAY=ES.today(),WD=new Date(DAY+'T12:00:00').getDay();
let F,RS={books:{},days:{}},C=null,EB=null,DK=null,SENT=[],U={},BUSY=false;
const plain=m=>m.replace(/ \/ /g,' '),ch=i=>SENT[i].en.split(' / '),gl=i=>(SENT[i].gl||'').split(' / ');
const ref=()=>F.doc(F.db,'sihun','data','rounds','read');
const put=v=>{if(!TRY)return F.setDoc(ref(),v,{merge:true}).catch(()=>{})};
const keep=()=>put({cur:JSON.stringify(C)});

/* ── 독해앱 기록(enBook): 서버 것을 먼저 읽어 합쳐서 올림 ── */
let ELOG=[],ET=null,EP=Promise.resolve();
function elog(o){if(TRY)return;ELOG.push(Object.assign({d:DAY,id:C.b,t:Date.now(),rd:1},o));clearTimeout(ET);ET=setTimeout(epush,1500)}
function epush(){clearTimeout(ET);if(!ELOG.length)return EP;const L=ELOG;ELOG=[];
  return EP=EP.then(async()=>{const r=F.doc(F.db,'enBook',ES.SIHUN,'days',DAY);try{const s=await F.getDoc(r);await F.setDoc(r,{log:(s.exists()?s.data().log||[]:[]).concat(L)})}catch(e){ELOG=L.concat(ELOG)}})}
addEventListener('pagehide',epush);document.addEventListener('visibilitychange',()=>{if(document.hidden)epush()});
async function doneBooks(){const S=new Set();try{const m=await F.getDoc(F.doc(F.db,'enBook',ES.SIHUN));if(m.exists()){const at=JSON.parse(m.data().at||'{}');Object.keys(at).forEach(k=>{if((at[k].d||[]).includes(7))S.add(k)})}}catch(e){}
  const q=await F.getDocs(F.collection(F.db,'enBook',ES.SIHUN,'days'));q.forEach(d=>(d.data().log||[]).forEach(r=>{if(r.k==='end')S.add(r.id)}));return S}

/* ── 책 열기 ── */
async function open(id){await ES.load('../en-book/p/'+id+'.enc.js?v='+(window.EB_V||1));if(!await ES.unlock(window.EB_ENC))throw 'lock';EB=window.EB;SENT=EB.sents;
  await ES.load('../en-word/e/'+id+'.enc.js?v='+(window.WE_V||1));if(!await ES.unlock(window.WD_ENC))throw 'lock';DK=window.WD;
  const z=t=>t.toLowerCase().replace(/[^a-z]/g,'');DK.cards.forEach(c=>{if(!c.n)c.n=1+SENT.findIndex(x=>z(x.en)===z(c.s))})}
async function pick(){let id=RS.book;if(id&&!(RS.books[id]&&RS.books[id].fin))return id;
  const ok=x=>(window.WE_LIST||[]).includes(x)&&!(RS.books[x]&&RS.books[x].fin),L=window.EB_EASY||[];
  /* 토·일: 새 책을 열지 않고 금요일에 끝낸 책을 한 번 더 */
  if((WD===0||WD===6)&&id)return id;
  const dn=await doneBooks();return L.find(x=>ok(x)&&!dn.has(x))||L.find(ok)||L[0]}
/* 뜻 속 괄호 영어(phenomenon의 복수)는 답을 알려 주므로 문제에선 뺌 */
const cut=c=>Object.assign({},c,{ko:c.ko.replace(/\s*\([^)]*[A-Za-z][^)]*\)/g,'')||c.ko}),card=k=>DK.cards.find(c=>c.k===k),B=()=>RS.books[C?C.b:EB.id]||{};

/* ── 하루 만들기 ── */
function build(id,force){const bk=RS.books[id]||{},n=bk.n||0,W=ES.ST.w,all=SENT.length,known=(bk.w||[]).filter(card);
  const kind=force||(n&&(WD===0||WD===6)?'back':n<all?'new':'fin'),S=[];let from=n,to=n;
  const due=known.filter(k=>W[k]&&W[k].st==='R'&&W[k].due<=DAY);
  if(kind==='new'){
    /* 목요일까지 다 읽게 나눔(1/1 금은 다섯 조각 중 첫 조각) */
    const left=WD>=1&&WD<=4?5-WD:n===0?5:1;to=Math.min(all,n+Math.min(MAXS,Math.ceil((all-n)/left)));
    due.slice(0,NEW).forEach(k=>S.push({t:'rv',k}));
    const here=DK.cards.filter(c=>c.n>from&&c.n<=to&&!W[c.k]&&!known.includes(c.k)),ez=ES.ST.ez||{};
    const nw=/* 어려운 낱말 먼저(긴 것) */here.filter(c=>c.ty==='B').sort((a,b)=>b.w.length-a.w.length).concat(here.filter(c=>c.ty==='E'&&ez[c.k]==='pro')).slice(0,NEW).sort((a,b)=>a.n-b.n).map(c=>c.k);
    /* 단어앱에서 이미 외운 책 단어는 뜻만 한 번 확인 */
    const ck=DK.cards.filter(c=>c.ty==='B'&&c.n>from&&c.n<=to&&W[c.k]&&!known.includes(c.k)).slice(0,NEW-nw.length).map(c=>c.k);ck.forEach(k=>S.push({t:'rv',k}));
    nw.forEach(k=>S.push({t:'see',k}));ES.shuffle(nw).forEach(k=>S.push({t:'mean',k}));ES.shuffle(nw).forEach(k=>S.push({t:'back',k}));
    for(let i=from;i<to;i++)S.push({t:'s',i});C0={nw,ck}}
  else{const ks=(kind==='fin'?known:due.concat(ES.shuffle(known.filter(k=>!due.includes(k)))).slice(0,10));ES.shuffle(ks).forEach(k=>S.push({t:'rv',k}));C0={nw:[],ck:[]};
    const end=kind==='fin'?all:n;from=0;to=end;for(let i=0;i<end;i+=PAGE){const z=Math.min(end,i+PAGE);S.push({t:'tx',a:i,z});S.push({t:'tq',i:i+Math.floor(Math.random()*(z-i)),a:i,z})}
    if(kind==='fin')qs().forEach((_,j)=>S.push({t:'q',j}))}
  S.push({t:'done'});return {date:DAY,b:id,kind,from,to,nw:C0.nw,ck:C0.ck,S,i:0,r:{}}}
let C0={nw:[]};
function qs(){const X=EB.qx||{},main=X.main?[Object.assign({lb:'중심 생각'},X.main)]:[],tf=(X.tf||[]).map(x=>({lb:'맞다 · 틀리다',q:x.s,o:['True','False'],a:x.a?0:1,r:x.r}));
  return main.concat(tf,(EB.qs||[]).filter(q=>!/this (text|story|book) about|main idea|^True or False/i.test(q.q)).slice(0,3))}

/* ── 채점·넘기기 ── */
const uniq=(L,not,f)=>{const s=new Set([not]);return L.filter(x=>{const v=f(x);if(!v||s.has(v))return false;s.add(v);return true})};
function wOpts(c,f){const same=uniq(DK.cards.map(cut).filter(x=>x.k!==c.k&&x.w!==c.w&&x.p===c.p),c[f],x=>x[f]),oth=uniq(DK.cards.map(cut).filter(x=>x.k!==c.k&&x.w!==c.w),c[f],x=>x[f]);
  const p=ES.shuffle(same).slice(0,2);if(p.length<2)p.push(...ES.shuffle(oth.filter(x=>!p.some(y=>y[f]===x[f]))).slice(0,2-p.length));return ES.shuffle([c[f],...p.map(x=>x[f])])}
/* 덩어리 뜻 보기: 모양이 같은(~한다끼리, ~을/를끼리) 다른 문장 덩어리로. 이미 뜻이 보이는 앞 덩어리는 안 씀(빼기로 못 맞히게) */
const shape=g=>/다[.!?"”]*$/.test(g)?'v':/(을|를)$/.test(g)?'o':/(은|는|이|가)$/.test(g)?'s':/(에|에서|로|으로|와|과|의|때)$/.test(g)?'m':'x',eng=t=>t.toLowerCase().replace(/[^a-z ]/g,'').trim();
function gOpts(i,ci){const own=gl(i),ans=own[ci],en=eng(ch(i)[ci]),L=[];SENT.forEach((x,k)=>gl(k).forEach((g,c)=>{if(g&&eng(ch(k)[c])!==en&&!own.slice(0,ci).includes(g))L.push(g)}));
  const U1=ES.shuffle(uniq(L,ans,x=>x)),near=g=>Math.abs(g.length-ans.length),same=U1.filter(g=>shape(g)===shape(ans)).sort((a,b)=>near(a)-near(b)).slice(0,6),out=ES.shuffle(same).slice(0,2);
  if(out.length<2)out.push(...U1.filter(g=>!out.includes(g)).slice(0,2-out.length));return ES.shuffle([ans,...out])}
function kOpts(s){return ES.shuffle([SENT[s.i].ko,...ES.shuffle(uniq(SENT.slice(s.a,s.z).concat(SENT.slice(0,s.a)),SENT[s.i].ko,x=>x.ko).slice(0,5)).slice(0,2).map(x=>x.ko)])}
/* 첫 답만 기록. 틀린 것은 끝에 한 번씩 더(맞힐 때까지, 최대 3번) */
function first(ok,x){if(C.r[C.i]==null)C.r[C.i]=Object.assign({ok:ok?1:0},x||{})}
function again(s){if(C.S.filter(y=>y.t===s.t&&y.k===s.k&&y.i===s.i&&y.j===s.j&&y.re).length>=3)return;const z=Object.assign({},s,{re:1});
  /* 단어는 문장 읽기 전에 다시, 문장은 맨 끝에 */
  let p=C.S.length-1;if(s.k){p=C.i+1;while(C.S[p]&&C.S[p].k)p++;p=Math.min(p,C.i+4)}C.S.splice(p,0,z)}
function next(){if(BUSY)return;const s=C.S[C.i];
  C.i++;U={};if(C.S[C.i].t==='done'){finish();if(TRY&&window.parent!==window)parent.postMessage({type:'rd-end'},location.origin)}else keep();render();scrollTo(0,0)}
function word(k,ok){const W=ES.ST.w,w=W[k];if(!w){W[k]={b:C.b,lv:0,due:ES.addDays(DAY,1),st:'R',at:DAY,wr:ok?0:1,rd:1}}
  else if(!ok){w.lv=0;w.wr=(w.wr||0)+1;w.st='R';w.due=ES.addDays(DAY,1)}
  else if(w.st==='R'&&w.due<=DAY){w.lv=(w.lv||0)+1;if(w.lv>=INT.length){w.st='G';w.g=DAY}else w.due=ES.addDays(DAY,INT[w.lv])}ES.save()}
function finish(){const cnt=f=>{let o=0,n=0;C.S.forEach((s,j)=>{if(!s.re&&f(s)&&C.r[j]){o+=C.r[j].o!=null?C.r[j].o:C.r[j].ok;n+=C.r[j].n||1}});return [o,n]};
  const day={end:new Date().toISOString(),b:C.b,kind:C.kind,from:C.from,to:C.to,nw:C.nw,w:cnt(s=>!!s.k&&s.t!=='see'),s:cnt(s=>s.t==='s'),tq:cnt(s=>s.t==='tq'),q:cnt(s=>s.t==='q')};
  C.end=1;if(TRY)return;
  if(C.kind==='new')C.nw.forEach(k=>{const j=C.S.findIndex(s=>s.t==='mean'&&s.k===k&&!s.re);if(!ES.ST.w[k])word(k,j>=0&&C.r[j]&&C.r[j].ok)});
  const o=RS.books[C.b]||{},bk={n:C.kind==='new'?Math.max(o.n||0,C.to):o.n||0,w:[...new Set((o.w||[]).concat(C.nw,C.ck||[]))]};
  if(C.kind==='fin'){bk.fin=DAY;elog({k:'end'})}
  ES.log({k:'rdday',b:C.b,n:C.nw.length});epush();
  RS.books[C.b]=Object.assign(o,bk);RS.days[DAY]=day;put({book:C.b,books:{[C.b]:bk},days:{[DAY]:day},cur:JSON.stringify(C)})}

/* ── 화면 ── */
const pic=i=>{const p=EB.pics&&EB.picOf&&EB.pics[EB.picOf[i]];return p?'<div class="pc">'+(p.s||'')+'</div>':''};
const wpic=c=>{const u=c.pic&&DK.pics&&DK.pics[c.pic];return u?'<img src="'+u+'" alt="" style="max-width:100%;max-height:200px;border-radius:12px">':''};
const under=c=>{const i=c.s.toLowerCase().search(new RegExp('\\b'+c.h.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b'));return i<0?esc(c.s):esc(c.s.slice(0,i))+'<u>'+esc(c.s.slice(i,i+c.h.length))+'</u>'+esc(c.s.slice(i+c.h.length))};
const opts=(L,ans,en)=>'<div class="opts">'+L.map((o,j)=>'<button class="opt'+(en?' en':'')+(U.bad&&U.bad.includes(j)?' no':U.ok&&o===ans?' ok':'')+'" data-o="'+j+'"'+(U.ok||(U.bad||[]).includes(j)?' disabled':'')+'>'+esc(o)+'</button>').join('')+'</div>';
const nx=(t,p)=>'<div class="nav">'+(p||'')+'<button class="b p r" id="nx">'+(t||'다음 ▶')+'</button></div>';
/* 고르기 하나: 두 번 틀리면 정답을 보여 줌. ok(first) = 다 풀림 */
function choose(L,ans,done){document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const j=+b.dataset.o;U.bad=U.bad||[];if(U.ok||U.bad.includes(j))return;
  if(L[j]===ans){U.ok=1;done(!U.bad.length)}else{U.bad.push(j);if(U.bad.length>=2){U.ok=1;done(false)}}render()})}
const NAME={new:'오늘의 단어와 문장',fin:'다시 읽고 문제 풀기',back:'다시 보기'};
function render(){const s=C.S[C.i],n=C.S.length-1;let h='<div class="top"><button class="b sm" id="pv"'+(C.i?'':' disabled')+'>◀ 이전</button><span class="lbl">'+esc(EB.title||'')+' · '+NAME[C.kind]+'</span>'+(TRY?'<span class="tryb">👀 미리보기 · 기록 안 남아요</span><button class="b sm" id="sk">⏭ 건너뛰기</button>':'')+'</div><div class="prog" style="margin-top:8px"><i style="width:'+Math.round(100*Math.min(C.i,n)/n)+'%"></i></div><div class="main"><div class="card">',after=()=>{};
  const old=C.r[C.i]!=null&&!U.ok&&!U.live;/* 앞으로 돌아와서 보는 것: 답을 보여 주고 넘김 */
  if(s.t==='done')h+='<div class="dn"><div class="wko">오늘의 영어 읽기 끝! ✓</div><p>'+(C.kind==='fin'?'이 책을 다 읽었어요.':C.kind==='new'&&C.to<SENT.length?'다음 문장은 내일 이어서 읽어요.':'잘했어요.')+'</p></div>';
  else if(s.t==='see'){const c=card(s.k);h+='<div class="wc fit"><div class="lbl">오늘의 단어</div>'+wpic(c)+'<div class="wbig en">'+esc(c.w)+'</div><div class="wpos">'+esc(c.p)+'</div><div class="wko">'+esc(c.ko)+'</div><div class="sen">'+under(c)+'</div><div class="lbl">'+esc(c.sk)+'</div></div>'+nx('다음 ▶','<button class="b" id="say">🔊 듣기</button>');
    after=()=>{$('#say').onclick=()=>ES.say(c.w);if(!U.said){U.said=1;ES.say(c.w)}}}
  else if(s.t==='rv'||s.t==='mean'||s.t==='back'){const c=cut(card(s.k)),bk=s.t==='back',f=bk?'w':'ko';if(!U.o)U.o=wOpts(c,f);if(old)U.ok=1;
    h+='<div class="wc fit"><div class="lbl">'+(s.re?'한 번 더':s.t==='rv'?'지난 단어':bk?'영어로 고르기':'뜻 고르기')+'</div>'+(bk?'<div class="wko">'+esc(c.ko)+'</div>':'<div class="wbig en">'+esc(c.w)+'</div>')+'<div class="wpos">'+esc(c.p)+'</div>'+opts(U.o,c[f],bk)+(U.ok?'<div class="msg '+((U.bad||[]).length?'no':'ok')+'"><b class="en">'+esc(c.w)+'</b> = '+esc(c.ko)+'</div>'+(bk?'':'<div class="sen">'+under(c)+'</div>'):(U.bad||[]).length?'<div class="msg no">다시 골라 봐요.</div>':'')+'</div>'+(U.ok?nx():'');
    after=()=>choose(U.o,c[f],ok=>{U.live=1;first(ok);if(!ok)again(s);if(s.t==='rv'&&!s.re)word(s.k,ok);ES.log({k:'rdw',c:s.k,s:s.t,ok:ok?1:0,f:s.re?0:1});ES.say(c.w);keep()})}
  else if(s.t==='s'){const E=ch(s.i),G=gl(s.i),ci=U.ci||0,fin=ci>=E.length||old;
    h+='<div class="two">'+pic(s.i)+'<div class="side"><div class="lbl">'+(s.re?'한 번 더 읽어요':'앞에서부터 덩어리로 읽어요')+'</div><div class="sen">'+esc(plain(SENT[s.i].en))+'</div><div class="jj">'+E.map((e,k)=>fin||k<=ci?'<span class="jb'+(!fin&&k===ci?' cur':'')+((U.w||[]).includes(k)?' no':'')+'"><b>'+esc(e)+'</b><small>'+(fin||k<ci||U.ok?esc(G[k]):'?')+'</small></span>':'').join('')+'</div>';
    if(!fin){if(!U.o)U.o=gOpts(s.i,ci);h+='<div class="q1"><b class="en">'+esc(E[ci])+'</b> 는 무슨 뜻일까요?</div>'+opts(U.o,G[ci])+((U.bad||[]).length&&!U.ok?'<div class="msg no">다시 골라 봐요.</div>':'')+(U.ok?nx(ci<E.length-1?'다음 덩어리 ▶':'문장 다 보기 ▶'):'')+'</div></div>';
      after=()=>{choose(U.o,G[ci],ok=>{U.live=1;U.w=U.w||[];if(!ok&&!U.w.includes(ci))U.w.push(ci);if(!s.re)elog({k:'glc',n:s.i+1,first:ok})});
        const go=()=>{U={live:1,w:U.w,ci:ci+1};if(ci+1>=E.length){first(!U.w.length,{o:E.length-U.w.length,n:E.length});if(U.w.length)again(s);ES.say(plain(SENT[s.i].en),.8);keep()}render()};const b=$('#nx');if(b)b.onclick=go}}
    else{h+='<div class="ko1">'+esc(SENT[s.i].ko)+'</div>'+nx('다음 ▶','<button class="b" id="say">🔊 듣기</button>')+'</div></div>';after=()=>{$('#say').onclick=()=>ES.say(plain(SENT[s.i].en),.8)}}}
  else if(s.t==='tx'){U.k=U.k||[];h+='<div class="two">'+pic(s.a)+'<div class="side tx"><div class="lbl">다시 읽어요 · 막히는 문장만 눌러서 뜻을 봐요</div>'+SENT.slice(s.a,s.z).map((x,j)=>'<button class="l" data-l="'+j+'">'+esc(plain(x.en))+'</button>'+(U.k.includes(j)?'<div class="k">'+esc(x.ko)+'</div>':'')).join('')+nx('다 읽었어요 ▶','<button class="b" id="say">🔊 전체 듣기</button>')+'</div></div>';
    after=()=>{document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const j=+b.dataset.l;U.k=U.k.includes(j)?U.k.filter(x=>x!==j):U.k.concat(j);render()});$('#say').onclick=()=>ES.say(SENT.slice(s.a,s.z).map(x=>plain(x.en)).join(' '),.8)}}
  else if(s.t==='tq'){const x=SENT[s.i];if(!U.o)U.o=kOpts(s);if(old)U.ok=1;h+='<div class="two">'+pic(s.i)+'<div class="side"><div class="lbl">'+(s.re?'한 번 더':'방금 읽은 문장')+'</div><div class="sen">'+esc(plain(x.en))+'</div><div class="q1">무슨 뜻이었나요?</div>'+opts(U.o,x.ko)+(U.ok?'<div class="jj">'+ch(s.i).map((e,k)=>'<span class="jb"><b>'+esc(e)+'</b><small>'+esc(gl(s.i)[k]||'')+'</small></span>').join('')+'</div>'+nx():'')+'</div></div>';
    after=()=>choose(U.o,x.ko,ok=>{U.live=1;first(ok);if(!ok)again(s);if(!s.re)elog({k:'glko',n:s.i+1,first:ok});keep()})}
  else if(s.t==='q'){const q=qs()[s.j];if(old)U.ok=1;h+='<div class="side"><div class="lbl">'+(s.re?'한 번 더':esc(q.lb||'내용 문제'))+'</div><div class="sen">'+esc(q.q)+'</div>'+opts(q.o,q.o[q.a],1)+((U.bad||[]).length&&!U.ok?'<div class="msg no">다시 골라 봐요.</div>':'')+(U.ok?'<div class="ko1">💡 '+esc(q.r||'')+'</div>'+nx():'')+'</div>';
    after=()=>choose(q.o,q.o[q.a],ok=>{U.live=1;first(ok);if(!ok)again(s);if(!s.re)elog({k:'q',n:s.j+1,first:ok});keep()})}
  $('#app').innerHTML=h+'</div></div>';const b=$('#nx');if(b)b.onclick=next;after();
  $('#pv').onclick=()=>{if(C.i){C.i--;U={};render()}};const k=$('#sk');if(k)k.onclick=()=>{if(s.t!=='done'){C.i++;U={};render()}}}

/* ── 시작 ── */
function tryMenu(id){C={b:id,S:[{t:'done'}],i:0,r:{},kind:'new',to:0};const go=(k,n,w)=>{RS={book:id,books:{[id]:{n,w}},days:{}};ES.ST.w={};C=build(id,k);U={};render()};const wk=z=>DK.cards.filter(c=>c.ty==='B'&&c.n<=z).slice(0,20).map(c=>c.k);
  $('#app').innerHTML='<div class="gate"><h2>👀 영어 읽기 미리보기</h2><p>'+esc(EB.title)+'<br>기록은 안 남아요.</p><div class="nav" style="justify-content:center"><button class="b p" id="t1">월~목: 단어 5개 + 문장</button><button class="b p" id="t2">금: 전체 다시 읽기 + 문제</button><button class="b p" id="t3">토·일: 다시 보기</button></div></div>';
  $('#t1').onclick=()=>go('new',0,[]);$('#t2').onclick=()=>go('fin',SENT.length,wk(99));$('#t3').onclick=()=>go('back',12,wk(12))}
(async()=>{await ES.login('오늘의 영어 읽기');F=ES.F();
  if(ES.TRYH&&!ES.TRY){ES.pinGate('영어 읽기 미리보기',()=>{sessionStorage.setItem('enstudy:try','1');location.reload()});return}
  ES.box('<div>책을 펴는 중…</div>');
  try{const s=await F.getDoc(ref());if(s.exists())RS=Object.assign({books:{},days:{}},s.data());
    await ES.sync();const cur=(()=>{try{return JSON.parse(RS.cur||'null')}catch(e){return null}})();
    const PD=TRY&&window.PDAY;if(PD){const r=await ES.readAll(ES.me());Object.assign(ES.ST,r)}
    const id=TRY&&!PD?(window.EB_EASY||[])[0]:cur&&cur.date===DAY?cur.b:await pick();await open(id);
    if(TRY&&!PD)return tryMenu(id);
    C=cur&&cur.date===DAY?cur:build(id);if(C.S.length===1){finish()}else if(!C.i)keep();render()}
  catch(e){console.warn(e);ES.box('<div>책을 못 열었어요. 인터넷을 확인하고 다시 열어 주세요.</div><div class="nav" style="justify-content:center"><button class="b p" id="re">다시 열기</button></div>');$('#re').onclick=()=>location.reload()}})();
window.__RD={get C(){return C},get RS(){return RS},build,next,get SENT(){return SENT},get DK(){return DK}};
})();
