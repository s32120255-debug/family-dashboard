/* 「무조건」 둘째 바퀴 영어 (엄마 1/1 「하루에 영어독해 하나만」「어려운 단어가 독해에 들어가니 단어 외우기가 되면, 양은 적게」「문장 만들기는 안 할 거야」)
   오냥이 독해 쉬운 판 한 권을 한 주에: 월~목 = 어제 단어 잠깐 → 그날 문장 속 새 단어 5개(뜻 고르기만, 타자 없음) → 그 문장들 직독직해.
   금 = 그 책 단어 → 전체 다시 읽기 → 문제. 토·일 = 새것 없이 이번 책 단어 + 읽은 데까지 다시 읽기. 빠진 날이 있으면 남은 문장을 남은 날로 다시 나눠요(하루 최대 8문장).
   기록: 단어 = 단어앱과 같은 곳(enStudy의 w, 복습 1·3·7·14·30일), 직독직해·문제·끝 = 독해앱과 같은 곳(enBook/…/days), 오늘 것·책 자리 = sihun/data/rounds/read.
   글·단어 카드는 잠긴 파일 그대로 열어 써요(본문을 여기 옮기지 않음). 미리보기 #try. */
(function(){
const $=s=>document.querySelector(s),esc=ES.esc,TRY=ES.TRY,WM=/[?&]w=1/.test(location.search)/* 1바퀴: 지난 단어 꺼내기 */,INT=[1,3,7,14,30],NEW=5,MAXS=8,PAGE=6;
/* 엄마 1/1 오후: 종이책을 매일 따로 읽으니 앱은 오냥이 과학의 어려운 단어 4 + 쉬운 숙어 1 외우기만. 독해 문제·긴 문장 뜯어보기·금요일 새 글은 꺼 둠(true로 바꾸면 예전 방식, 문제는 rq.enc.js에 그대로) */
const QON=false,NID=1;/* 하루 숙어 수 */
/* 숙어(words.js)의 외운 상태는 단어앱과 안 섞이게 rounds/read 문서의 iw에 */
const isI=k=>/^i:/.test(k||''),/* 필수 어휘 목록에 없는 책 단어는 뜻만(words.js RD_MEANW) */noSp=k=>{const c=!isI(k)&&card(k);return !!c&&(window.RD_MEANW||[]).includes(c.w.toLowerCase())},wOf=k=>isI(k)?(RS.iw||{})[k]:ES.ST.w[k],NB=()=>EB.sents?EB.sents.length:SENT.length;
/* 숙어 문장은 책 문장 뒤에 이어 붙여 같은 덩어리 읽기 화면을 씀 */
function addI(){const I=window.RD_IDIOM||[],n=EB.sents?EB.sents.length:0;if(EB.sents)SENT=EB.sents.concat(I.map(x=>({en:x.en,gl:x.gl,ko:x.sk})));
  DK.cards=DK.cards.filter(c=>c.ty!=='I').concat(I.map((x,i)=>({k:'i:'+x.w,ty:'I',w:x.w,h:x.w,p:'숙어',ko:x.ko,g:x.g,s:plain(x.en),sk:x.sk,n:n+i+1})))}
const DAY=ES.today(),WD=new Date(DAY+'T12:00:00').getDay();
let F,RS={books:{},days:{}},C=null,EB=null,DK=null,SENT=[],U={},BUSY=false;
const plain=m=>m.replace(/ \/ /g,' '),ch=i=>SENT[i].en.split(' / '),gl=i=>(SENT[i].gl||'').split(' / ');
const ref=()=>F.doc(F.db,'sihun','data','rounds','read');
const put=v=>{if(!TRY)return F.setDoc(ref(),v,{merge:true}).catch(()=>{})};
const keep=()=>put({[WM?'curw':'cur']:JSON.stringify(C)});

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
  const z=t=>t.toLowerCase().replace(/[^a-z]/g,'');DK.cards.forEach(c=>{if(!c.n)c.n=1+SENT.findIndex(x=>z(x.en)===z(c.s))});if(!QON)addI()}
async function pick(){let id=RS.book;if(!QON&&(WD===5||WD===0||WD===6)){const b=wkBook();if(b)return b}if(id&&!(RS.books[id]&&RS.books[id].fin))return id;
  const ok=x=>(window.WE_LIST||[]).includes(x)&&!(RS.books[x]&&RS.books[x].fin),L=window.EB_EASY||[];
  /* 토·일: 새 책을 열지 않고 금요일에 끝낸 책을 한 번 더 */
  if((WD===0||WD===6)&&id)return id;
  const dn=await doneBooks(),SC=L.filter(x=>/^esci/.test(x)).concat(L.filter(x=>!/^esci/.test(x)));/* 엄마 1/1 「오냥이 과학책」 1권부터 차례로 */return SC.find(x=>ok(x)&&!dn.has(x))||SC.find(ok)||SC[0]}
/* 뜻 속 괄호 영어(phenomenon의 복수)는 답을 알려 주므로 문제에선 뺌 */
const cut=c=>Object.assign({},c,{ko:c.ko.replace(/\s*\([^)]*[A-Za-z][^)]*\)/g,'')||c.ko}),card=k=>DK.cards.find(c=>c.k===k),B=()=>RS.books[C?C.b:EB.id]||{};

/* ── 하루 만들기 ── */
/* 이번 주(월요일부터 오늘 전까지) 읽은 날. si = 그날 직독직해한 문장 */
let SMP=false;
const wkD=()=>{if(SMP)return Object.values(RS.days);const m=ES.addDays(DAY,-((WD+6)%7)),o=[];for(let d=m;d<DAY;d=ES.addDays(d,1)){const x=RS.days[d];if(x&&x.end&&x.kind==='new')o.push(x)}return o},
  siOf=x=>x.si||Array.from({length:Math.max(0,(x.to||0)-(x.from||0))},(_,i)=>x.from+i);
function wkBook(){const c={};wkD().forEach(x=>c[x.b]=(c[x.b]||0)+siOf(x).length);return Object.keys(c).sort((a,b)=>c[b]-c[a])[0]}
const wkBs=id=>[...new Set(wkD().map(x=>x.b))].filter(b=>b&&b!==id);
/* 지난 책 단어 카드도 같이(한 주에 두 책이 걸칠 때) */
async function more(bs){const D0=DK,E0=window.EB;for(const b of bs||[]){await ES.load('../en-word/e/'+b+'.enc.js?v='+(window.WE_V||1));if(!await ES.unlock(window.WD_ENC))throw 'lock';window.WD.cards.forEach(c=>{if(!D0.cards.some(x=>x.k===c.k))D0.cards.push(Object.assign({},c,{ob:1}))})}DK=D0;window.EB=E0}
/* 월~목 = 어려운 새 단어 4(책 차례대로, 쉬운 것은 건너뜀) + 숙어 1 → 든 문장을 소리 먼저 듣고 덩어리로 → 같은 5개 한 번 더(문장 빈칸).
   금 = 그 주 것 확인(빠진 글자). 1/9 전 주말만 읽은 문장 다시(그 뒤 주말은 단어 시험뿐) */
function build2(id,force){const wk=wkD(),S=[],end=(kind,o)=>{S.push({t:'done'});return Object.assign({date:DAY,b:id,kind,from:0,to:0,nw:[],ck:[],S,i:0,r:{}},o)};
  const dw=((RS.days[DAY]||{}).rw||{}).k||[],wks=[...new Set(wk.flatMap(x=>x.nw||[]))].filter(k=>card(k)&&!dw.includes(k));
  const kind=force||(wk.length?(WD===5?'chk':WD===0||WD===6?'back':'new'):'new');
  if(kind==='chk'){ES.shuffle(wks).slice(0,20).forEach(k=>{if(noSp(k)){S.push({t:'rv',k});return}const c=card(k),w=gap(c)?c.h:c.w;S.push({t:'sp',k,w,bk:holes(w,c.w),full:0})});return end('chk',{bs:wkBs(id)})}
  if(kind==='back'){const sis=[...new Set(wk.filter(x=>x.b===id).flatMap(siOf))].sort((a,b)=>a-b);if(!TEST)ES.shuffle(wks).slice(0,NEW).forEach(k=>S.push({t:'rv',k}));
    for(let i=0;i<sis.length;i+=PAGE){const L=sis.slice(i,i+PAGE);S.push({t:'tx',L});S.push({t:'tq',i:ES.shuffle(L)[0],L})}return end('back',{bs:wkBs(id)})}
  const free=hardL(id),left=free.length,M=NEW-NID,nw=free.slice(0,left?Math.ceil(left/Math.ceil(left/M)):0).concat(newI()).map(c=>c.k);
  const si=[...new Set(nw.map(k=>card(k).n-1))].filter(i=>SENT[i]);
  nw.forEach(k=>S.push({t:'see',k}));ES.shuffle(nw).forEach(k=>S.push({t:'mean',k}));ES.shuffle(nw).forEach(k=>S.push({t:'back',k}));si.forEach(i=>S.push({t:'s',i}));ES.shuffle(nw).forEach(k=>S.push({t:gap(card(k))?'bl':'rv',k}));
  return end('new',{nw,si:si.filter(i=>i<NB())})}
const newI=()=>DK.cards.filter(c=>c.ty==='I'&&!wOf(c.k)&&!Object.values(RS.books||{}).some(b=>(b.w||[]).includes(c.k))).slice(0,NID);
/* 이 책에 남은 어려운 단어(책 차례대로). 다 외우면 다음 책 */
const hardL=(id,plus)=>DK.cards.filter(c=>c.ty==='B'&&!c.ob&&c.n>0&&!ES.ST.w[c.k]&&!(((RS.books[id]||{}).w)||[]).concat(plus||[]).includes(c.k)&&!(window.RD_EASYW||[]).includes(c.w.toLowerCase())).sort((a,b)=>a.n-b.n);
function build(id,force){if(!QON)return build2(id,force);const bk=RS.books[id]||{},n=bk.n||0,W=ES.ST.w,all=SENT.length,known=(bk.w||[]).filter(card);
  const kind=force||(n&&(WD===0||WD===6)?'back':n<all?'new':'fin'),S=[];let from=n,to=n;
  const due=known.filter(k=>W[k]&&W[k].st==='R'&&W[k].due<=DAY);
  if(kind==='new'){
    /* 목요일까지 다 읽게 나눔(1/1 금은 다섯 조각 중 첫 조각) */
    const left=WD>=1&&WD<=4?5-WD:n===0?5:1;to=Math.min(all,n+Math.min(MAXS,Math.ceil((all-n)/left)));
    /* 지난 단어 꺼내기는 1바퀴로 옮김(?w=1, 엄마 1/1) */
    const here=DK.cards.filter(c=>c.n>from&&c.n<=to&&!W[c.k]&&!known.includes(c.k)),ez=ES.ST.ez||{};
    const nw=/* 어려운 낱말 먼저(긴 것) */here.filter(c=>c.ty==='B').sort((a,b)=>b.w.length-a.w.length).concat(here.filter(c=>c.ty==='E'&&ez[c.k]==='pro')).slice(0,NEW).sort((a,b)=>a.n-b.n).map(c=>c.k);
    /* 단어앱에서 이미 외운 책 단어는 뜻만 한 번 확인 */
    const ck=DK.cards.filter(c=>c.ty==='B'&&c.n>from&&c.n<=to&&W[c.k]&&!known.includes(c.k)).slice(0,NEW-nw.length).map(c=>c.k);ck.forEach(k=>S.push({t:'rv',k}));
    nw.forEach(k=>S.push({t:'see',k}));ES.shuffle(nw).forEach(k=>S.push({t:'mean',k}));ES.shuffle(nw).forEach(k=>S.push({t:'back',k}));
    past(id).q.forEach(x=>S.push(x));for(let i=from;i<to;i++)S.push({t:'s',i});longs(from,to).forEach(i=>S.push({t:'g',i}));dayQ(id,from,to).forEach(x=>S.push(x));C0={nw,ck}}
  else{const dw=((RS.days[DAY]||{}).rw||{}).k||[],ks=kind==='fin'||TEST?[]:ES.shuffle(known.filter(k=>!dw.includes(k))).slice(0,NEW);/* 단어는 1바퀴에서 했으니 안 나온 것만 조금 */ES.shuffle(ks).forEach(k=>S.push({t:'rv',k}));C0={nw:[],ck:[]};
    const end=kind==='fin'?all:n,pa=past(id);from=0;to=end;for(let i=0;i<end;i+=PAGE){const z=Math.min(end,i+PAGE);S.push({t:'tx',a:i,z});const ms=[...pa.s].filter(x=>x>=i&&x<z);S.push({t:'tq',i:ms.length?ES.shuffle(ms)[0]:i+Math.floor(Math.random()*(z-i)),a:i,z})}pa.q.forEach(x=>{if(kind!=='fin'||x.t!=='np')S.push(x)});
    if(kind==='fin'){if(EB.qx&&EB.qx.main)S.push({t:'q',j:0});if(EB.qx&&EB.qx.np)S.push({t:'np'})}}
  S.push({t:'done'});return {date:DAY,b:id,kind,from,to,nw:C0.nw,ck:C0.ck,S,i:0,r:{}}}
let C0={nw:[]};
function past(id){const D=Object.keys(RS.days||{}).filter(d=>d<DAY&&RS.days[d].end&&RS.days[d].b===id).sort(),l=RS.days[D[D.length-1]]||{};let q=[];try{q=JSON.parse(l.mq||'[]')}catch(e){}return {q:q.slice(0,2).map(x=>Object.assign({},x,{y:1,re:undefined,o:x.o&&ES.shuffle(x.o)})),s:new Set(D.flatMap(d=>RS.days[d].ms||[]))}}
/* ── 긴 문장 둘: 주어·동사 찾고 자연스러운 우리말로(형식 번호는 안 씀, 엄마 1/1) ── */
const segs=a=>{const o=[],re=/([SVOICMABDJR])\{([^}]*)\}/g;let m;while(m=re.exec(a))o.push([m[1],m[2]]);return o};
function koB(i){const w=SENT[i].ko.trim().split(/\s+/);if(w.length<3)return null;const n=Math.min(6,w.length),b=[];let k=0;for(let j=0;j<n;j++){const m=Math.round((w.length-k)/(n-j));b.push(w.slice(k,k+m).join(' '));k+=m}
  let o=b.map((x,j)=>j).sort((x,y)=>((x*7+i*3)%11)-((y*7+i*3)%11));if(o.every((x,j)=>x===j))o.reverse();return {b,o}}
function longs(a,z){const L=[];for(let i=a;i<z;i++){const A=EB.an&&EB.an[i],g=A?segs(A.mk):[];if(g.length>2&&g.some(x=>x[0]==='S')&&g.some(x=>x[0]==='V')&&koB(i))L.push(i)}
  return L.sort((x,y)=>plain(SENT[y].en).split(' ').length-plain(SENT[x].en).split(' ').length||x-y).slice(0,2).sort((x,y)=>x-y)}
/* ── 그날 읽은 문장으로 독해 2문제: 내용 1 + 맞다·틀리다(근거 문장까지) 1. 새로 쓴 것(rq) 먼저, 없는 책은 그 책에 있던 문제, 그것도 없으면 문장 뜻 ── */
function dayQ(id,from,to){const a=Math.max(0,Math.min(from,to-5)),inn=n=>n>a&&n<=to,num=r=>+((/^(\d+)(?:[·~,]\d+)*번/.exec(r||'')||[])[1]||0),one=r=>/^\d+번/.test(r||''),RQ=(window.RQ||{})[id],X=EB.qx||{};
  let c=RQ?RQ.c.filter(x=>inn(x.n)):(EB.qs||[]).filter(q=>!/^True or False|does ".*" mean|this (text|story|book)/i.test(q.q)&&one(q.r)&&inn(num(q.r))).map(q=>({n:num(q.r),q:q.q,o:[q.o[q.a]].concat(q.o.filter((_,j)=>j!==q.a)),r:q.r.replace(/^\d+번 문장:?\s*/,'')}));
  let t=(RQ?RQ.t:(X.tf||[]).filter(x=>one(x.r)).map(x=>({n:num(x.r),e:[num(x.r)],s:x.s,a:x.a,r:x.r.replace(/^\d+번 문장:?\s*/,'')}))).filter(x=>x.e.every(inn));
  const nw=x=>x.n>from,pk=L=>{const N=L.filter(nw);return ES.shuffle(N.length?N:L)[0]},T=pk(t),c1=c.filter(x=>!T||x.n!==T.n),Q=pk(c1.length?c1:c),out=[];
  if(Q)out.push({t:'c',a,z:to,q:Q.q,o:ES.shuffle(Q.o),w:Q.o[0],e:(Q.e||[Q.n]).map(x=>x-1),r:Q.r,n:Q.n});
  if(T)out.push({t:'v',a,z:to,q:T.s,w:T.a?'True':'False',e:T.e.map(x=>x-1),r:T.r,n:T.n});
  for(let k=0;out.length<2&&k<2;k++){const L=[];for(let i=a;i<to;i++)if(!out.some(x=>x.n===i+1||x.i===i))L.push(i);if(L.length)out.push({t:'tq',i:ES.shuffle(L)[0],a,z:to})}
  return out}
/* ── 1바퀴 단어: 때가 된 지난 단어 5개까지. 뜻 고르기 → 책 문장 빈칸. 두 번 넘게 맞힌 단어는 뜻 대신 영영 풀이 보고 고르기 ── */
/* 주말 시험(엄마 1/1 「스펠링을 써야」「한 번에 다는 못 외우」): 토 = 그 주 월·화에 배운 단어, 일 = 수·목(금). 1/9부터 */
const TEST=(WD===0||WD===6)&&DAY>='2027-01-09';
async function openW(){const L=[],add=(k,b)=>{const w=wOf(k);if(w&&!L.some(x=>x.k===k))L.push({k,b,due:w.due,lv:w.lv||0,miss:w.wr&&!w.lv&&w.at<ES.addDays(DAY,-1)})};
  if(TEST){const mon=ES.addDays(DAY,WD===6?-5:-6),ds=WD===6?[0,1]:[2,3,4];ds.forEach(n=>{const d=RS.days[ES.addDays(mon,n)];if(d&&d.end)(d.nw||[]).forEach(k=>add(k,d.b))});if(L.length)return Object.assign(L.slice(0,12),{test:1})}
  Object.keys(RS.books||{}).forEach(b=>(RS.books[b].w||[]).forEach(k=>{const w=wOf(k);if(w&&w.st==='R'&&w.due<=DAY)add(k,b)}));
  /* 어제 배운 것 먼저(어제 숙어는 꼭 남김). 전에 놓친 단어가 있으면 다섯 자리 중 하나는 그것(더하지 않음) */
  const m=L.filter(x=>x.miss).sort((x,y)=>x.due<y.due?-1:x.due>y.due?1:0),o=L.filter(x=>!x.miss).sort((x,y)=>x.due<y.due?1:x.due>y.due?-1:x.lv-y.lv||isI(y.k)-isI(x.k));
  const k=Math.max(Math.min(1,m.length),NEW-o.length);return o.slice(0,NEW-Math.min(k,m.length)).concat(m.slice(0,k)).slice(0,NEW)}
/* 스펠링: 평일 = 책 문장 빈칸의 단어에서 빠진 글자 2~3개, 주말 = 뜻 보고 단어 전부 */
const LT=/[a-z]/i;
function holes(w,b){/* -s, -ed 같은 꼬리는 안 비움 */let e=0;while(e<w.length&&b&&w[e].toLowerCase()===(b[e]||'').toLowerCase())e++;if(e<3)e=w.length;const L=[...w].map((x,i)=>[i,x.toLowerCase()]).filter(([i,x])=>i>0&&i<e&&LT.test(x)&&LT.test(w[i-1]));const n=Math.min(L.length,w.replace(/[^a-z]/gi,'').length>=6?3:2);
  const v=([i,x])=>('aeiou'.includes(x)?1:0)+(w[i-1].toLowerCase()===x||(w[i+1]||'').toLowerCase()===x?1:0)+(/[hcky]/.test(x)?.5:0)+Math.random();return L.map(x=>[v(x),x[0]]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]).sort((a,b)=>a-b)}
const allH=w=>[...w].map((x,i)=>LT.test(x)?i:-1).filter(i=>i>=0);
/* 숙어 시험은 통째로 말고 핵심 단어 하나만 씀(get __) */
const partH=(w,g)=>{const a=w.search(new RegExp('\\b'+g+'\\b'));return [...g].map((_,i)=>a+i)};
function misp(w,bk){const out=new Set(),alt={a:'eo',e:'ai',i:'ey',o:'ua',u:'oa',y:'ie',c:'ks',k:'c',s:'cz',f:'v',v:'f',l:'r',r:'l',m:'n',n:'m',b:'v',p:'b',d:'t',t:'d',g:'j',h:'w',w:'u',z:'s',j:'g',q:'k',x:'s'},pos=ES.shuffle(bk.filter(i=>i>0)).sort((a,b)=>('aeiou'.includes(w[b].toLowerCase())?1:0)-('aeiou'.includes(w[a].toLowerCase())?1:0));
  const real=new Set(DK.cards.flatMap(c=>[c.w.toLowerCase(),c.h.toLowerCase()])),put1=t=>{if(t.toLowerCase()!==w.toLowerCase()&&!/aa|ii|uu|yy/i.test(t)&&!real.has(t.toLowerCase()))out.add(t)};
  for(let q=0;q<3&&out.size<2;q++)for(const i of (pos.length?pos:bk)){const a=alt[w[i].toLowerCase()]||'e';put1(i===w.length-1&&/e/i.test(w[i])?w.slice(0,i):w.slice(0,i)+a[q%a.length]+w.slice(i+1));if(out.size>=2)break}return [...out].slice(0,2)}
async function decks(bs){const all=[];for(const id of bs){if(!id)continue;await ES.load('../en-word/e/'+id+'.enc.js?v='+(window.WE_V||1));if(!await ES.unlock(window.WD_ENC))throw 'lock';window.WD.cards.forEach(c=>{if(!all.some(x=>x.k===c.k))all.push(c)})}
  DK={cards:all,pics:{}};EB={title:'지난 단어'};SENT=[];if(!QON)addI()}
function buildW(L){const S=[],ks=ES.shuffle(L.filter(x=>card(x.k))),te=!!L.test;ks.forEach(x=>S.push({t:!te&&x.lv>=2&&(window.WE_DEF||{})[card(x.k).w]?'df':'rv',k:x.k}));
  ES.shuffle(ks.filter(x=>!noSp(x.k))).forEach(x=>{const c=card(x.k),w=te||!gap(c)?c.w:c.h;S.push({t:'sp',k:x.k,w,full:te?1:0,bk:te?(c.g?partH(w,c.g):allH(w)):holes(w,c.w)})});S.push({t:'done'});
  return {date:DAY,b:L[0]?L[0].b:'',bs:[...new Set(L.map(x=>x.b))],kind:te?'wt':'w',from:0,to:0,nw:[],ck:[],ks:ks.map(x=>x.k),S,i:0,r:{}}}
const gap=c=>{const i=c.s.search(new RegExp('\\b'+c.h.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b'));return i<0?null:[c.s.slice(0,i),c.s.slice(i+c.h.length)]};
function qs(){const X=EB.qx||{},main=X.main?[Object.assign({lb:'중심 생각'},X.main)]:[],tf=(X.tf||[]).map(x=>({lb:'맞다 · 틀리다',q:x.s,o:['True','False'],a:x.a?0:1,r:x.r}));
  return main.concat(tf,(EB.qs||[]).filter(q=>!/this (text|story|book) about|main idea|^True or False/i.test(q.q)).slice(0,3))}

/* ── 채점·넘기기 ── */
/* 헷갈리는 보기: 모양(앞글자·겹치는 글자)이나 뜻(같은 글자)이 비슷한 단어 먼저 */
const bg=t=>{const a=String(t).toLowerCase().replace(/[^a-z가-힣]/g,''),o=new Set();for(let i=0;i<a.length-1;i++)o.add(a.slice(i,i+2));return o},dice=(a,b)=>{const x=bg(a),y=bg(b);let n=0;x.forEach(k=>{if(y.has(k))n++});return x.size+y.size?2*n/(x.size+y.size):0};
const mean1=t=>String(t).split(/[,;·/]/).map(x=>x.replace(/[\s~()]/g,'')).filter(Boolean),clash=(a,b)=>mean1(a).some(x=>mean1(b).includes(x));
const near=(c,x)=>Math.max(dice(c.w,x.w),dice(c.ko,x.ko))+(c.w[0].toLowerCase()===x.w[0].toLowerCase()?.15:0)+(x.p===c.p?.3:0)+(x.ty==='B'?.35:0)+Math.random()*.12-Math.abs(c.w.length-x.w.length)*.01;
const uniq=(L,not,f)=>{const s=new Set([not]);return L.filter(x=>{const v=f(x);if(!v||s.has(v))return false;s.add(v);return true})};
/* 숙어는 숙어끼리, 뜻이 가까운 숙어는 같이 안 냄 */
const far=(c,x)=>(c.ty==='I')!==(x.ty==='I')||(c.ty==='I'&&(window.RD_NEAR||[]).some(g=>g.includes(c.w)&&g.includes(x.w)));
function wOpts(c,f){const L=uniq(DK.cards.map(cut).filter(x=>x.k!==c.k&&x.w!==c.w&&!clash(x.ko,c.ko)&&(QON||x.ty!=='E')&&!far(c,x)),c[f],x=>x[f]).map(x=>[near(c,x),x]).sort((a,b)=>b[0]-a[0]).slice(0,2);return ES.shuffle([c[f],...L.map(x=>x[1][f])])}
/* 빈칸 보기: 같은 품사·비슷한 꼴(-s, -ed)의 다른 단어. 문장 우리말이 같이 보여서 답은 하나 */
function bOpts(c){const fm=x=>/s$/.test(x)?'s':/ed$/.test(x)?'d':/ing$/.test(x)?'g':'',L=uniq(DK.cards.filter(x=>x.k!==c.k&&x.w!==c.w&&!clash(x.ko,c.ko)&&!far(c,x)&&(x.ty==='B'||x.ty==='I')).map(x=>x.h.toLowerCase()===x.h||/^[A-Z][a-z]+$/.test(x.h)&&x.w===x.w.toLowerCase()?Object.assign({},x,{h:/^[A-Z]/.test(c.h)&&c.s.startsWith(c.h)?x.h[0].toUpperCase()+x.h.slice(1):x.h.toLowerCase()}):x),c.h,x=>x.h).filter(x=>!c.s.toLowerCase().includes(x.h.toLowerCase())),sc=x=>(x.p===c.p?0:2)+(fm(x.h)===fm(c.h)?0:1)-near(c,x);
  const G=L.map(x=>[sc(x),x]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(x=>x[1]);return ES.shuffle([c.h,...G.map(x=>x.h)])}
/* 덩어리 뜻 보기: 모양이 같은(~한다끼리, ~을/를끼리) 다른 문장 덩어리로. 이미 뜻이 보이는 앞 덩어리는 안 씀(빼기로 못 맞히게) */
const shape=g=>/다[.!?"”]*$/.test(g)?'v':/(을|를)$/.test(g)?'o':/(은|는|이|가)$/.test(g)?'s':/(에|에서|로|으로|와|과|의|때)$/.test(g)?'m':'x',eng=t=>t.toLowerCase().replace(/[^a-z ]/g,'').trim();
function gOpts(i,ci){const own=gl(i),ans=own[ci],en=eng(ch(i)[ci]),L=[];SENT.forEach((x,k)=>gl(k).forEach((g,c)=>{if(g&&eng(ch(k)[c])!==en&&!own.slice(0,ci).includes(g))L.push(g)}));
  const U1=ES.shuffle(uniq(L,ans,x=>x)),near=g=>Math.abs(g.length-ans.length),same=U1.filter(g=>shape(g)===shape(ans)).sort((a,b)=>near(a)-near(b)).slice(0,6),out=ES.shuffle(same).slice(0,2);
  if(out.length<2)out.push(...U1.filter(g=>!out.includes(g)).slice(0,2-out.length));return ES.shuffle([ans,...out])}
function kOpts(s){return ES.shuffle([SENT[s.i].ko,...ES.shuffle(uniq(s.L?s.L.map(i=>SENT[i]).concat(SENT.slice(0,NB())):SENT.slice(s.a,s.z).concat(SENT.slice(0,s.a)),SENT[s.i].ko,x=>x.ko).slice(0,5)).slice(0,2).map(x=>x.ko)])}
/* 첫 답만 기록. 틀린 것은 끝에 한 번씩 더(맞힐 때까지, 최대 3번) */
function first(ok,x){if(C.r[C.i]==null)C.r[C.i]=Object.assign({ok:ok?1:0},!ok&&U.dk?{dk:1}:{},U.a1!=null?{a:U.a1}:{},x||{})}
function again(s){if(C.S.filter(y=>y.t===s.t&&y.k===s.k&&y.i===s.i&&y.j===s.j&&y.n===s.n&&y.re).length>=3)return;const z=Object.assign({},s,{re:1});
  /* 단어는 문장 읽기 전에 다시, 문장은 맨 끝에 */
  let p=C.S.length-1;if(s.k){p=C.i+1;while(C.S[p]&&C.S[p].k)p++;p=Math.min(p,C.i+4)}C.S.splice(p,0,z)}
function next(){if(BUSY)return;const s=C.S[C.i];
  C.i++;U={};if(C.S[C.i].t==='done'){finish();if(TRY&&window.parent!==window)parent.postMessage({type:'rd-end'},location.origin)}else keep();render();scrollTo(0,0)}
function word(k,ok){const id=isI(k),W=id?(RS.iw=RS.iw||{}):ES.ST.w,w=W[k];if(!w){W[k]={b:C.b,lv:0,due:ES.addDays(DAY,1),st:'R',at:DAY,wr:ok?0:1,rd:1}}
  else if(!ok){w.lv=0;w.wr=(w.wr||0)+1;w.st='R';w.due=ES.addDays(DAY,1)}
  else if(w.st==='R'&&w.due<=DAY){w.lv=(w.lv||0)+1;if(w.lv>=INT.length){w.st='G';w.g=DAY}else w.due=ES.addDays(DAY,INT[w.lv])}if(id){if(!TRY)put({iw:{[k]:W[k]}})}else ES.save()}
/* 푼 것 하나하나: 첫 답만(글자·고른 보기), 「모르겠어요」 따로. 시간은 안 적음 */
function items(){const o=[];C.S.forEach((s,j)=>{const x=C.r[j];if(s.re||!x||s.t==='see'||s.t==='tx'||s.t==='done')return;const e={t:s.t==='sp'?(s.full?'spell':'letters'):s.t,ok:x.ok};if(s.k){e.w=s.k.slice(2);if(isI(s.k))e.id=1}else if(s.n!=null||s.i!=null)e.n=s.n!=null?s.n:s.i+1;if(s.y)e.y=1;if(x.a!=null)e.a=x.a;if(x.dk)e.dk=1;o.push(e)});return o.slice(0,80)}
function finish(){if(WM)return finW();const cnt=f=>{let o=0,n=0;C.S.forEach((s,j)=>{if(!s.re&&!s.y&&f(s)&&C.r[j]){o+=C.r[j].o!=null?C.r[j].o:C.r[j].ok;n+=C.r[j].n||1}});return [o,n]};
  /* 놓친 문제는 다음 날 먼저, 놓친 문장은 금·주말에 먼저 다시 */
  const no=f=>C.S.filter((s,j)=>!s.re&&f(s)&&C.r[j]&&!(C.r[j].o!=null?C.r[j].o===C.r[j].n:C.r[j].ok)),mq=no(s=>['c','v','np'].includes(s.t)).slice(0,3),ms=[...new Set(no(s=>['s','g','tq'].includes(s.t)).map(s=>s.i))];
  let dk=0;C.S.forEach((s,j)=>{if(!s.re&&!s.y&&C.r[j]&&C.r[j].dk)dk+=C.r[j].dk});
  const it=items();
  const day={...(C.si?{si:C.si}:{}),...(C.kind==='chk'?{sp:cnt(s=>s.t==='sp')}:{}),id:{w:cnt(s=>isI(s.k)&&s.t!=='see'&&s.t!=='sp'),sp:cnt(s=>isI(s.k)&&s.t==='sp')},dk,it,mq:JSON.stringify(mq),ms,end:new Date().toISOString(),b:C.b,kind:C.kind,from:C.from,to:C.to,nw:C.nw,w:cnt(s=>!!s.k&&s.t!=='see'&&s.t!=='sp'),s:cnt(s=>s.t==='s'),tq:cnt(s=>s.t==='tq'),g:cnt(s=>s.t==='g'),q:cnt(s=>['q','c','v','np'].includes(s.t))};
  C.end=1;if(TRY)return;
  if(C.kind==='new')C.nw.forEach(k=>{const j=C.S.findIndex(s=>s.t==='mean'&&s.k===k&&!s.re);if(!wOf(k))word(k,j>=0&&C.r[j]&&C.r[j].ok)});
  const o=RS.books[C.b]||{},bk={n:C.kind==='new'?Math.max(o.n||0,C.to):o.n||0,w:[...new Set((o.w||[]).concat(C.nw,C.ck||[]))]};
  if(C.kind==='fin'||(C.si&&!hardL(C.b,C.nw).length)){bk.fin=DAY;elog({k:'end'})}
  ES.log({k:'rdday',b:C.b,n:C.nw.length});epush();
  RS.books[C.b]=Object.assign(o,bk);RS.days[DAY]=Object.assign({},RS.days[DAY],day);put({book:C.b,books:{[C.b]:bk},days:{[DAY]:day},cur:JSON.stringify(C)})}

function finW(){let o=0,n=0;const miss=[],dk=[];C.ks.forEach(k=>{const A=C.S.map((s,j)=>[s,C.r[j]]).filter(([s,x])=>s.k===k&&!s.re&&x);if(!A.length)return;n++;if(A.every(([,x])=>x.ok))o++;else if(A.some(([,x])=>!x.ok&&!x.dk))miss.push(k);else dk.push(k)});
  const pr=f=>{let o=0,n=0;C.S.forEach((s,j)=>{if(!s.re&&f(s)&&C.r[j]){n++;o+=C.r[j].ok}});return [o,n]};C.end=1;if(TRY)return;const rw={end:new Date().toISOString(),w:[o,n],k:C.ks,x:miss,dk,mn:pr(s=>s.t!=='sp'),sp:pr(s=>s.t==='sp'),id:{mn:pr(s=>isI(s.k)&&s.t!=='sp'),sp:pr(s=>isI(s.k)&&s.t==='sp')},test:C.kind==='wt'?1:0,it:items()};ES.log({k:'rdw1',n,o});RS.days[DAY]=Object.assign({},RS.days[DAY],{rw});put({days:{[DAY]:{rw}},curw:JSON.stringify(C)})}

/* ── 화면 ── */
const pic=i=>{const p=EB.pics&&EB.picOf&&EB.pics[EB.picOf[i]];return p?'<div class="pc">'+(p.s||'')+'</div>':''};
const wpic=c=>{const u=c.pic&&DK.pics&&DK.pics[c.pic];return u?'<img src="'+u+'" alt="" style="max-width:100%;max-height:200px;border-radius:12px">':''};
const under=c=>{const i=c.s.toLowerCase().search(new RegExp('\\b'+c.h.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b'));return i<0?esc(c.s):esc(c.s.slice(0,i))+'<u>'+esc(c.s.slice(i,i+c.h.length))+'</u>'+esc(c.s.slice(i+c.h.length))};
/* 찍고 지나가지 않게(엄마 1/1): 모르면 찍지 말고 「모르겠어요」 → 답을 보여 주고 끝에 다시 나옴(찍어서 틀린 것과 따로 적음) */
const DKB='<button class="b dk" id="dk">🤔 모르겠어요</button>';
const opts=(L,ans,en)=>'<div class="opts">'+L.map((o,j)=>'<button class="opt'+(en?' en':'')+(U.bad&&U.bad.includes(j)?' no':U.ok&&o===ans?' ok':'')+'" data-o="'+j+'"'+(U.ok||(U.bad||[]).includes(j)?' disabled':'')+'>'+esc(o)+'</button>').join('')+'</div>'+(U.ok||(U.bad||[]).length?'':'<div style="margin-top:8px">'+DKB+'</div>');
const nx=(t,p)=>'<div class="nav">'+(p||'')+'<button class="b p r" id="nx">'+(t||'다음 ▶')+'</button></div>';
/* 고르기 하나: 두 번 틀리면 정답을 보여 줌. ok(first) = 다 풀림 */
function choose(L,ans,done){const dk=$('#dk');if(dk)dk.onclick=()=>{if(U.ok)return;U.dk=1;U.ok=1;done(false);render()};
  document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const j=+b.dataset.o;U.bad=U.bad||[];if(U.ok||U.bad.includes(j))return;if(U.a1==null)U.a1=String(L[j]).slice(0,80);
  if(L[j]===ans){U.ok=1;done(!U.bad.length)}else{U.bad.push(j);if(U.bad.length>=2){U.ok=1;done(false)}}render()})}
const NAME={new:QON?'오늘의 단어와 문장':'오늘의 단어',fin:'다시 읽고 문제 풀기',chk:'이번 주 단어 확인',back:'다시 보기',w:'꺼내기',wt:'단어 시험'};
/* 읽은 문장을 왼쪽에 모아 둠. pick = 근거 문장 누르기 */
const psg=(L,pick)=>'<div class="psg">'+(pick?'<div class="lbl">👆 그렇게 생각한 <b>근거 문장</b>을 눌러요</div>':'<div class="lbl">읽은 글</div>')+L.map((x,j)=>'<button class="ev'+((U.eb||[]).includes(j)?' no':'')+(U.ed&&U.ea.includes(j)?' ok':'')+'" data-e="'+j+'"'+(pick?'':' disabled')+'>'+esc(x)+'</button>').join('')+'</div>';
/* 근거 문장: 두 번 틀리면 알려 줌 */
const evid=(ans,done)=>{const dk=$('#dk2');if(dk)dk.onclick=()=>{if(U.ed)return;U.dk=1;U.ed=1;done(false);render()};document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{if(U.ed||!U.ok)return;const j=+b.dataset.e;U.eb=U.eb||[];if(ans.includes(j)){U.ed=1;done(!U.eb.length)}else{if(!U.eb.includes(j))U.eb.push(j);if(U.eb.length>=2){U.ed=1;done(false)}}render()})};
let KEY=null;addEventListener('keydown',e=>{if(KEY)KEY(e)});
function render(){KEY=null;const s=C.S[C.i],n=C.S.length-1;let h='<div class="top"><button class="b sm" id="pv"'+(C.i?'':' disabled')+'>◀ 이전</button><span class="lbl">'+esc(EB.title||'')+' · '+NAME[C.kind]+'</span>'+(TRY?'<span class="tryb">👀 미리보기 · 기록 안 남아요</span><button class="b sm" id="sk">⏭ 건너뛰기</button>':'')+'</div><div class="prog" style="margin-top:8px"><i style="width:'+Math.round(100*Math.min(C.i,n)/n)+'%"></i></div><div class="main"><div class="card">',after=()=>{};
  const old=C.r[C.i]!=null&&!U.ok&&!U.live;/* 앞으로 돌아와서 보는 것: 답을 보여 주고 넘김 */
  if(s.t==='done')h+='<div class="dn"><div class="wko">'+(WM?'단어 꺼내기 끝! ✓':(QON?'오늘의 영어 읽기 끝! ✓':'오늘의 영어 끝! ✓'))+'</div><p>'+(WM?(C.S.length===1?'오늘은 꺼낼 단어가 없어요.':'잘했어요.'):C.kind==='fin'?'이 책을 다 읽었어요.':QON&&C.kind==='new'&&C.to<SENT.length?'다음 문장은 내일 이어서 읽어요.':'잘했어요.')+'</p></div>';
  else if(s.t==='see'){const c=card(s.k);h+='<div class="wc fit"><div class="lbl">'+(c.ty==='I'?'오늘의 숙어':'오늘의 단어')+'</div>'+wpic(c)+'<div class="wbig en">'+esc(c.w)+'</div><div class="wpos">'+esc(c.p)+'</div><div class="wko">'+esc(c.ko)+'</div><div class="sen">'+under(c)+'</div><div class="lbl">'+esc(c.sk)+'</div></div>'+nx('다음 ▶','<button class="b" id="say">🔊 듣기</button>');
    after=()=>{$('#say').onclick=()=>ES.say(c.w);if(!U.said){U.said=1;ES.say(c.w)}}}
  else if(s.t==='rv'||s.t==='mean'||s.t==='back'){const c=cut(card(s.k)),bk=s.t==='back',f=bk?'w':'ko';if(!U.o)U.o=wOpts(c,f);if(old)U.ok=1;
    h+='<div class="wc fit"><div class="lbl">'+(s.re?'한 번 더':s.t==='rv'?'지난 단어':bk?'영어로 고르기':'뜻 고르기')+'</div>'+(bk?'<div class="wko">'+esc(c.ko)+'</div>':'<div class="wbig en">'+esc(c.w)+'</div>')+'<div class="wpos">'+esc(c.p)+'</div>'+opts(U.o,c[f],bk)+(U.ok?'<div class="msg '+(U.dk||(U.bad||[]).length?'no':'ok')+'">'+(U.dk?'괜찮아요. 지금 외우고 조금 뒤에 다시 만나요. ':'')+'<b class="en">'+esc(c.w)+'</b> = '+esc(c.ko)+'</div>'+(bk?'':'<div class="sen">'+under(c)+'</div>'):(U.bad||[]).length?'<div class="msg no">다시 골라 봐요.</div>':'')+'</div>'+(U.ok?nx():'');
    after=()=>choose(U.o,c[f],ok=>{U.live=1;first(ok);if(!ok)again(s);if(!s.re&&(WM?s.t!=='sp'&&!C.S.some(x=>x.t==='sp'&&x.k===s.k):s.t==='rv'))word(s.k,ok);ES.log({k:'rdw',c:s.k,s:s.t,ok:ok?1:0,f:s.re?0:1});ES.say(c.w);keep()})}
  else if(s.t==='df'){const c=cut(card(s.k));if(!U.o)U.o=wOpts(c,'w');if(old)U.ok=1;
    h+='<div class="wc fit"><div class="lbl">'+(s.re?'한 번 더':'이 뜻을 가진 단어는?')+'</div><div class="sen" style="font-size:28px">'+esc(window.WE_DEF[c.w])+'</div>'+opts(U.o,c.w,1)+(U.ok?'<div class="msg '+(U.dk||(U.bad||[]).length?'no':'ok')+'"><b class="en">'+esc(c.w)+'</b> = '+esc(c.ko)+'</div>':(U.bad||[]).length?'<div class="msg no">다시 골라 봐요.</div>':'')+'</div>'+(U.ok?nx():'');
    after=()=>choose(U.o,c.w,ok=>{U.live=1;first(ok);if(!ok)again(s);ES.log({k:'rdw',c:s.k,s:s.t,ok:ok?1:0,f:s.re?0:1});ES.say(c.w);keep()})}
  else if(s.t==='bl'){const c=cut(card(s.k)),gp=gap(c);if(!U.o)U.o=bOpts(c);if(old)U.ok=1;
    h+='<div class="wc fit"><div class="lbl">'+(s.re?'한 번 더':'빈칸에 들어갈 단어는?')+'</div><div class="sen" style="font-size:30px">'+esc(gp[0])+'<span class="bk'+(U.ok?' ok':'')+'">'+(U.ok?esc(c.h):'')+'</span>'+esc(gp[1])+'</div><div class="ko1">'+esc(c.sk)+'</div>'+opts(U.o,c.h,1)+(U.ok?'<div class="msg '+(U.dk||(U.bad||[]).length?'no':'ok')+'"><b class="en">'+esc(c.w)+'</b> = '+esc(c.ko)+'</div>':(U.bad||[]).length?'<div class="msg no">다시 골라 봐요.</div>':'')+'</div>'+(U.ok?nx():'');
    after=()=>choose(U.o,c.h,ok=>{U.live=1;first(ok);if(!ok)again(s);ES.log({k:'rdw',c:s.k,s:'bl',ok:ok?1:0,f:s.re?0:1});ES.say(c.s,.85);keep()})}
  else if(s.t==='sp'){const c=card(s.k),w=s.w,gp=!s.full&&w===c.h?gap(c):null,fin=old||U.ok;U.v=U.v||{};U.p=U.p||'type';const at=s.bk.find(i=>!U.v[i]);
    /* 사다리: 혼자 두 번 → 맞는 스펠링 고르기(셋 중) → 다시 쓰기. 점수는 첫 번만 */
    const cell=i=>{const x=w[i];if(!LT.test(x))return '<i class="sg">'+(x===' '?'&nbsp;':esc(x))+'</i>';const b=s.bk.includes(i);return '<i class="sl'+(b?' h':'')+(fin&&b?' ok':'')+(!fin&&i===at?' cur':'')+'">'+esc(fin||!b?x:U.v[i]?(x===x.toUpperCase()?U.v[i].toUpperCase():U.v[i]):'')+'</i>'};
    h+='<div class="wc fit sp"><div class="lbl">'+(s.re?'한 번 더':s.full?(c.g?'빠진 단어를 써 봐요':'단어를 써 봐요'):'빠진 글자를 채워요')+'</div><div class="wko">'+esc(c.ko)+' <small class="wpos">'+esc(c.p)+'</small></div>'+(gp?'<div class="sen">'+esc(gp[0])+'<span class="bk'+(fin?' ok':'')+'">'+(fin?esc(w):'')+'</span>'+esc(gp[1])+'</div>'+(/* 우리말 문장 */'<div class="lbl">'+esc(c.sk)+'</div>'):fin?'<div class="sen">'+under(c)+'</div>':'')+
      (!fin&&U.p==='pick'?'<div class="q1">맞는 스펠링을 골라요.</div><div class="opts">'+U.po.map((o,j)=>'<button class="opt en'+((U.pb||[]).includes(j)?' no':'')+'" data-p="'+j+'"'+((U.pb||[]).includes(j)?' disabled':'')+'>'+esc(o)+'</button>').join('')+'</div>'
      :'<div class="cells'+(w.length>11?' sm':'')+'">'+[...w].map((_,i)=>cell(i)).join('')+'</div><div class="msg '+(fin&&!U.n&&!U.dk?'ok':'no')+'" style="min-height:24px">'+(fin?(old||(!U.n&&!U.dk)?'맞았어요 ✓':'이제 됐어요. 조금 뒤에 한 번 더 만나요.'):U.sh?'보고 써요: <b class="en">'+esc(w)+'</b>':U.p==='re'?'방금 고른 스펠링을 다시 써 봐요.':U.n?'빈 글자만 다시 생각해 봐요.':'')+'</div>'+
      (fin?'':'<div class="kbd">'+['qwertyuiop','asdfghjkl','zxcvbnm'].map((l,q)=>'<div>'+[...l].map(x=>'<button data-c="'+x+'">'+x+'</button>').join('')+(q===2?'<button id="bs" class="wd" aria-label="지우기">⌫</button>':'')+'</div>').join('')+'</div><div class="nav">'+(U.n||U.p!=='type'?'<span></span>':DKB)+'<button class="b p r" id="ck"'+(at!=null?' disabled':'')+'>확인</button></div>'))+'</div>'+(fin?nx():'');
    after=()=>{const toPick=()=>{U.p='pick';U.v={};U.po=ES.shuffle([w,...misp(w,s.bk)])},end=()=>{U.ok=1;U.live=1;const ok=!U.n&&!U.dk;first(ok);if(!ok)again(s);
        if(!s.re){/* 뜻과 스펠링 둘 다 처음에 맞아야 외운 것 */const j=C.S.findIndex(x=>x.k===s.k&&!x.re&&x.t!=='sp');word(s.k,ok&&(j<0||!!(C.r[j]&&C.r[j].ok)))}ES.log({k:'rdw',c:s.k,s:s.full?'spell':'letters',ok:ok?1:0,f:s.re?0:1});ES.say(c.w);keep()};
      const put1=x=>{if(at==null)return;U.v[at]=x;render()},back=()=>{const f=s.bk.filter(i=>U.v[i]&&!(U.lk||[]).includes(i));if(f.length){delete U.v[f[f.length-1]];render()}},chk=()=>{if(at!=null||fin)return;const bad=s.bk.filter(i=>U.v[i]!==w[i].toLowerCase());
        if(U.a1==null&&!U.dk)U.a1=[...w].map((x,i)=>U.v[i]||x).join('');if(!bad.length)return end(),render();U.n=(U.n||0)+1;if(U.p==='re'){U.v={};U.lk=[];U.sh=1}else if(U.n>=2){U.lk=[];toPick()}else{bad.forEach(i=>delete U.v[i]);U.lk=s.bk.filter(i=>!bad.includes(i))}render()};
      document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>put1(b.dataset.c));const q=(i,f)=>{const e=$(i);if(e)e.onclick=f};q('#bs',back);q('#ck',chk);q('#dk',()=>{U.dk=1;toPick();render()});
      document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const j=+b.dataset.p;if(U.po[j]===w)U.p='re';else{U.n=(U.n||0)+1;U.pb=(U.pb||[]).concat(j)}render()});
      KEY=fin||U.p==='pick'?null:e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(/^[a-z]$/i.test(e.key)){e.preventDefault();put1(e.key.toLowerCase())}else if(e.key==='Backspace'){e.preventDefault();back()}else if(e.key==='Enter'){e.preventDefault();chk()}}}}
  else if(s.t==='g'){const G=segs(EB.an[s.i].mk),K=koB(s.i),p=old?3:U.p||0,got=j=>G[j][0]==='S'&&(p>0)||G[j][0]==='V'&&(p>1);U.pk=U.pk||[];
    h+='<div class="two">'+pic(s.i)+'<div class="side"><div class="lbl">'+(s.re?'한 번 더':'긴 문장 뜯어보기')+'</div><div class="jj">'+G.map((g,j)=>'<button class="jb gb'+(got(j)?' k'+g[0]:'')+((U.gb||[]).includes(j)?' no':'')+'" data-g="'+j+'"'+(p>1?' disabled':'')+'><b>'+esc(g[1])+'</b><small>'+(got(j)?(g[0]==='S'?'주어':'동사'):'&nbsp;')+'</small></button>').join('')+'</div>';
    if(p<2)h+='<div class="q1">'+(p?'<b>어떻게 한다? 어떠하다?</b> 동사 덩어리를 눌러요.':'<b>누가? 무엇이?</b> 주어 덩어리를 눌러요.')+'</div>'+((U.gb||[]).length?'<div class="msg no">'+(p?'「~한다」「~이다」가 되는 덩어리예요.':'「~은, ~는, ~이, ~가」가 붙는 덩어리예요.')+'</div>':DKB);
    else if(p===2)h+='<div class="lbl">'+ch(s.i).map((e,k)=>esc(gl(s.i)[k]||'')).join(' / ')+'</div><div class="q1">자연스러운 우리말이 되게 차례로 눌러요.</div><div class="kb">'+(U.pk.map(j=>'<span>'+esc(K.b[j])+'</span>').join('')||'&nbsp;')+'</div><div class="opts row">'+K.o.map(j=>U.pk.includes(j)?'':'<button class="opt" style="width:auto;padding:9px 15px" data-kb="'+j+'">'+esc(K.b[j])+'</button>').join('')+'</div>'+(U.kn?'<div class="msg no">'+(U.kn>=3?'이번에는 「'+esc(K.b[U.pk.length])+'」 차례예요.':'그 말은 조금 뒤예요.')+'</div>':'');
    else h+='<div class="ko1">'+esc(SENT[s.i].ko)+'</div>'+nx('다음 ▶','<button class="b" id="say">🔊 듣기</button>');
    h+='</div></div>';
    after=()=>{const sy=$('#say'),dk=$('#dk');if(sy)sy.onclick=()=>ES.say(plain(SENT[s.i].en),.8);if(dk)dk.onclick=()=>{U.m=(U.m||0)+1;U.dk=1;U.p=p+1;render()};
      document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const j=+b.dataset.g;if(p>1)return;if(G[j][0]===(p?'V':'S')){U.p=p+1;U.gb=[]}else if(!got(j)){U.m=(U.m||0)+1;U.gb=(U.gb||[]).concat(j);if(U.gb.length>=3){U.p=p+1;U.gb=[]}}render()});
      document.querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>{const j=+b.dataset.kb;if(K.b[j]===K.b[U.pk.length]){U.pk.push(j);U.kn=0;if(U.pk.length===K.b.length){U.p=3;U.live=1;const ok=!U.m;first(ok);if(!ok)again(s);if(!s.re)elog({k:'glko',n:s.i+1,first:ok,g:1});ES.say(plain(SENT[s.i].en),.85);keep()}}else{U.m=(U.m||0)+1;U.kn=(U.kn||0)+1}render()})}}
  else if(s.t==='c'||s.t==='v'){const v=s.t==='v',P=SENT.slice(s.a,s.z).map(x=>plain(x.en)),O=v?['True','False']:s.o,pickE=U.ok&&!U.ed&&!old;if(old){U.ok=1;U.ed=1}U.ea=(s.e||[s.n-1]).map(x=>x-s.a);if(U.dk)U.ed=1;
    h+='<div class="two rd">'+psg(P,pickE)+'<div class="side"><div class="lbl">'+(s.re?'한 번 더':s.y?'지난번에 놓친 문제':v?'글과 맞으면 True, 다르면 False':'읽은 글에서 답 찾기')+'</div><div class="sen">'+esc(s.q)+'</div>'+opts(O,s.w,1)+((U.bad||[]).length&&!U.ok?'<div class="msg no">글을 다시 보고 골라 봐요.</div>':'')+(pickE?'<div class="q1">👈 왼쪽 글에서 <b>근거 문장</b>을 눌러요.</div>'+((U.eb||[]).length?'<div class="msg no">그 문장은 아니에요. 한 번 더 찾아봐요.</div>':DKB.replace('"dk"','"dk2"')):'')+(U.ok&&U.ed?'<div class="ko1">💡 '+esc(s.r)+'</div>'+nx():'')+'</div></div>';
    after=()=>{const fin=ok=>{U.live=1;first(ok);if(!ok)again(s);if(!s.re)elog({k:'q',n:s.n,first:ok,d:v?'tf':'c'});keep()};choose(O,s.w,ok=>{U.live=1;if(U.dk)fin(false);else U.c1=ok});if(pickE)evid(U.ea,ok=>fin(ok&&U.c1))}}
  else if(s.t==='np'){const X=EB.qx.np,P=X.t.map(x=>x[0]),pickE=U.ok&&!U.ed&&!old,w=X.o[X.a];if(old){U.ok=1;U.ed=1}U.ea=X.e[X.a]||[];if(U.ok&&(U.dk||!U.ea.length))U.ed=1;
    h+='<div class="two rd np">'+psg(P,pickE)+'<div class="side"><div class="lbl">새 글 · '+esc(X.title||'')+'</div>'+(X.fn&&X.fn.length?'<div class="lbl">'+X.fn.map(x=>esc(x[0])+' '+esc(x[1])).join(' · ')+'</div>':'')+'<div class="q1">'+esc(X.q)+'</div>'+opts(X.o,w,1)+((U.bad||[]).length&&!U.ok?'<div class="msg no">글을 다시 보고 골라 봐요.</div>':'')+(pickE?'<div class="q1">👈 왼쪽 글에서 <b>근거 문장</b>을 눌러요.</div>'+((U.eb||[]).length?'<div class="msg no">그 문장은 아니에요. 한 번 더 찾아봐요.</div>':DKB.replace('"dk"','"dk2"')):'')+(U.ok&&U.ed?'<div class="ko1">💡 '+esc(X.why||'')+'</div>'+nx():'')+'</div></div>';
    after=()=>{const fin=ok=>{U.live=1;first(ok);if(!ok)again(s);if(!s.re)elog({k:'np',n:1,first:ok});keep()};choose(X.o,w,ok=>{U.live=1;if(U.ea.length&&!U.dk)U.c1=ok;else fin(ok)});if(pickE)evid(U.ea,ok=>fin(ok&&U.c1))}}
  else if(s.t==='s'){const E=ch(s.i),G=gl(s.i),ci=U.ci||0,fin=ci>=E.length||old;/* 소리 먼저 */if(!QON&&!ci&&!U.said&&!old){U.said=1;ES.say(plain(SENT[s.i].en),.8)}
    h+='<div class="two">'+pic(s.i)+'<div class="side"><div class="lbl">'+(s.re?'한 번 더 읽어요':(QON?'앞에서부터 덩어리로 읽어요':'🔊 듣고, 앞에서부터 덩어리로'))+'</div><div class="sen">'+esc(plain(SENT[s.i].en))+'</div><div class="jj">'+E.map((e,k)=>fin||k<=ci?'<span class="jb'+(!fin&&k===ci?' cur':'')+((U.w||[]).includes(k)?' no':'')+'"><b>'+esc(e)+'</b><small>'+(fin||k<ci||U.ok?esc(G[k]):'?')+'</small></span>':'').join('')+'</div>';
    if(!fin){if(!U.o)U.o=gOpts(s.i,ci);h+='<div class="q1"><b class="en">'+esc(E[ci])+'</b> 는 무슨 뜻일까요?</div>'+opts(U.o,G[ci])+((U.bad||[]).length&&!U.ok?'<div class="msg no">다시 골라 봐요.</div>':'')+(U.ok?nx(ci<E.length-1?'다음 덩어리 ▶':'문장 다 보기 ▶'):'')+'</div></div>';
      after=()=>{choose(U.o,G[ci],ok=>{U.live=1;U.w=U.w||[];if(!ok&&!U.w.includes(ci)){U.w.push(ci);if(U.dk)U.dn=(U.dn||0)+1}if(!s.re&&s.i<NB())elog({k:'glc',n:s.i+1,first:ok})});
        const go=()=>{U={live:1,w:U.w,dn:U.dn,ci:ci+1};if(ci+1>=E.length){first(!U.w.length,{o:E.length-U.w.length,n:E.length,...(U.dn?{dk:U.dn}:{})});if(U.w.length)again(s);ES.say(plain(SENT[s.i].en),.8);keep()}render()};const b=$('#nx');if(b)b.onclick=go}}
    else{h+='<div class="ko1">'+esc(SENT[s.i].ko)+'</div>'+nx('다음 ▶','<button class="b" id="say">🔊 듣기</button>')+'</div></div>';after=()=>{$('#say').onclick=()=>ES.say(plain(SENT[s.i].en),.8)}}}
  else if(s.t==='tx'){U.k=U.k||[];h+='<div class="two">'+pic(s.L?s.L[0]:s.a)+'<div class="side tx"><div class="lbl">다시 읽어요 · 막히는 문장만 눌러서 뜻을 봐요</div>'+(s.L?s.L.map(i=>SENT[i]):SENT.slice(s.a,s.z)).map((x,j)=>'<button class="l" data-l="'+j+'">'+esc(plain(x.en))+'</button>'+(U.k.includes(j)?'<div class="k">'+esc(x.ko)+'</div>':'')).join('')+nx('다 읽었어요 ▶','<button class="b" id="say">🔊 전체 듣기</button>')+'</div></div>';
    after=()=>{document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const j=+b.dataset.l;U.k=U.k.includes(j)?U.k.filter(x=>x!==j):U.k.concat(j);render()});$('#say').onclick=()=>ES.say((s.L?s.L.map(i=>SENT[i]):SENT.slice(s.a,s.z)).map(x=>plain(x.en)).join(' '),.8)}}
  else if(s.t==='tq'){const x=SENT[s.i];if(!U.o)U.o=kOpts(s);if(old)U.ok=1;h+='<div class="two">'+pic(s.i)+'<div class="side"><div class="lbl">'+(s.re?'한 번 더':'방금 읽은 문장')+'</div><div class="sen">'+esc(plain(x.en))+'</div><div class="q1">무슨 뜻이었나요?</div>'+opts(U.o,x.ko)+(U.ok?'<div class="jj">'+ch(s.i).map((e,k)=>'<span class="jb"><b>'+esc(e)+'</b><small>'+esc(gl(s.i)[k]||'')+'</small></span>').join('')+'</div>'+nx():'')+'</div></div>';
    after=()=>choose(U.o,x.ko,ok=>{U.live=1;first(ok);if(!ok)again(s);if(!s.re)elog({k:'glko',n:s.i+1,first:ok});keep()})}
  else if(s.t==='q'){const q=qs()[s.j];if(old)U.ok=1;h+='<div class="side"><div class="lbl">'+(s.re?'한 번 더':esc(q.lb||'내용 문제'))+'</div><div class="sen">'+esc(q.q)+'</div>'+opts(q.o,q.o[q.a],1)+((U.bad||[]).length&&!U.ok?'<div class="msg no">다시 골라 봐요.</div>':'')+(U.ok?'<div class="ko1">💡 '+esc(q.r||'')+'</div>'+nx():'')+'</div>';
    after=()=>choose(q.o,q.o[q.a],ok=>{U.live=1;first(ok);if(!ok)again(s);if(!s.re)elog({k:'q',n:s.j+1,first:ok});keep()})}
  $('#app').innerHTML=h+'</div></div>';const b=$('#nx');if(b)b.onclick=next;after();
  $('#pv').onclick=()=>{if(C.i){C.i--;U={};render()}};const k=$('#sk');if(k)k.onclick=()=>{if(s.t!=='done'){C.i++;U={};render()}}}

/* ── 시작 ── */
/* 견본: 한 주를 다 한 것처럼(기록 안 남음) */
function smpW(id){const ws=hardL(id).slice(0,16).concat(DK.cards.filter(c=>c.ty==='I').slice(0,4)),d=ES.addDays(DAY,-((WD+6)%7)||-7),nw=ws.map(c=>c.k);RS={book:id,books:{[id]:{n:0,w:ws.map(c=>c.k)}},days:{}};ES.ST.w={};RS.days[d]={end:'x',kind:'new',b:id,nw,si:[...new Set(ws.filter(c=>c.ty==='B').map(c=>c.n-1))],smp:1}}
function tryMenu(id){C={b:id,S:[{t:'done'}],i:0,r:{},kind:'new',to:0};const go=k=>{SMP=k==='chk';if(k==='new'){RS={book:id,books:{},days:{}};ES.ST.w={}}else smpW(id);C=build(id,k);U={};render()};
  $('#app').innerHTML='<div class="gate"><h2>👀 영어 미리보기</h2><p>오냥이 과학 단어 4개 + 숙어 1개<br>기록은 안 남아요.</p><div class="nav" style="justify-content:center"><button class="b p" id="t1">월~목: 새 것 5개</button><button class="b p" id="t2">금: 이번 주 단어 확인</button></div></div>';
  $('#t1').onclick=()=>go('new');$('#t2').onclick=()=>go('chk')}
(async()=>{await ES.login('오늘의 영어 읽기');F=ES.F();
  if(ES.TRYH&&!ES.TRY){ES.pinGate('영어 읽기 미리보기',()=>{sessionStorage.setItem('enstudy:try','1');location.reload()});return}
  ES.box('<div>책을 펴는 중…</div>');
  try{const s=await F.getDoc(ref());if(s.exists())RS=Object.assign({books:{},days:{}},s.data());
    await ES.sync();const cur=(()=>{try{return JSON.parse(RS.cur||'null')}catch(e){return null}})();
    const PD=TRY&&window.PDAY;if(PD){const r=await ES.readAll(ES.me());Object.assign(ES.ST,r)}
    if(QON)try{await ES.load('rq.enc.js?v=2');await ES.unlock(window.RQ_ENC)}catch(e){}
    if(WM)return await bootW(PD);
    const id=TRY&&!PD?(window.EB_EASY||[])[0]:cur&&cur.date===DAY?cur.b:await pick();await open(id);if(!QON&&!(TRY&&!PD))await more(cur&&cur.date===DAY?cur.bs:[5,6,0].includes(WD)?wkBs(id):[]);
    if(TRY&&!PD)return tryMenu(id);
    /* 미리보기에서 아직 그 주 단어가 없는 날은 견본 */if(!QON&&PD&&[5,6,0].includes(WD)&&!(cur&&cur.date===DAY)&&!wkD().length)smpW(id);
    C=cur&&cur.date===DAY?cur:build(id);if(C.S.length===1){finish()}else if(!C.i)keep();render()}
  catch(e){console.warn(e);ES.box('<div>책을 못 열었어요. 인터넷을 확인하고 다시 열어 주세요.</div><div class="nav" style="justify-content:center"><button class="b p" id="re">다시 열기</button></div>');$('#re').onclick=()=>location.reload()}})();
async function bootW(PD){try{await ES.load('../en-word/e/def.js?v=1')}catch(e){}let cur=null;try{cur=JSON.parse(RS.curw||'null')}catch(e){}
  const smp=async te=>{const id=RS.book||(window.EB_EASY||[])[0];await decks([id]);const L=DK.cards.filter(c=>c.ty==='B'&&!(window.RD_EASYW||[]).includes(c.w.toLowerCase())).slice(0,te?8:4).concat(DK.cards.filter(c=>c.ty==='I').slice(0,te?2:1)).map(c=>({k:c.k,b:id,lv:0}));if(te)L.test=1;return buildW(L)};
  if(TRY&&!PD){$('#app').innerHTML='<div class="gate"><h2>👀 단어 미리보기</h2><p>기록은 안 남아요.</p><div class="nav" style="justify-content:center"><button class="b p" id="t1">평일: 뜻 + 빠진 글자</button><button class="b p" id="t2">주말: 뜻 + 스펠링 다 쓰기</button></div></div>';$('#t1').onclick=async()=>{C=await smp(0);U={};render()};$('#t2').onclick=async()=>{C=await smp(1);U={};render()};return}
  if(cur&&cur.date===DAY){C=cur;await decks(C.bs||[C.b])}else{const L=await openW();if(L.length)await decks([...new Set(L.map(x=>x.b))]);else{DK={cards:[],pics:{}};EB={title:'지난 단어'}}C=buildW(L);/* 미리보기에서 아직 배운 단어가 없는 날은 견본 */if(TRY&&C.S.length===1)C=await smp(TEST);if(C.S.length>1)keep()}
  if(C.S[C.i].t==='done'){finish();if(TRY&&window.parent!==window)parent.postMessage({type:'rd-end'},location.origin)}render()}
window.__RD={get C(){return C},get EB(){return EB},get RS(){return RS},build,next,get SENT(){return SENT},get DK(){return DK}};
})();
