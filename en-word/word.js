/* 📝 영어 단어앱(엄마 12/5): 책마다 모르는 단어를 「용법(뜻)」 하나씩 카드로, 클래스카드처럼 완전히 외울 때까지.
   암기 카드(보면서 따라 쓰기) → 뜻 고르기 → 거꾸로 고르기 → 스펠(쓰기). 처음 보고 「알아요」면 1번, 아니면 2번 연속 맞혀야 통과.
   10장씩 한 판. 여러 뜻 있는 단어는 판 끝에 「여러 뜻」 묶음으로 정리.
   망각곡선 복습: 외운 다음 날, 그 뒤 3·7·14·30일(맞히면 다음 간격, 틀리면 1일부터). 30일까지 맞히면 졸업.
   흐름(엄마 카드 「단어를 하루 앞서」): 오늘 책 읽기(독서앱) → 내일 책 단어(여기). 독서앱은 그 책 단어를 끝내야 직독직해가 열려요. */
(function(){
const $=s=>document.querySelector(s),esc=ES.esc,ST=ES.ST,TRY=ES.TRY;
const INT=[1,3,7,14,30],ROUND=10;let DAILY=25;/* 엄마가 📊 리포트에서 20·25·30 고름(enStudyCfg/main.daily). 씽커블 매일 30분이 있어서 단어앱은 15~20분 안에 */
/* 엄마 12/5 「단어는 주 7일, 독서앱은 주 2일」: 매일 복습 + 새 단어 25개(뜻 기준). 책 한 권(60~90개)이 3~4일에 끝나고, 끝난 책은 독서앱에서 읽어요 */
const newToday=()=>ST.wday&&ST.wday.d===ES.today()?ST.wday.n:0;
const leftToday=()=>TRY?ROUND:Math.max(0,DAILY-newToday());
const QP=new URLSearchParams(location.search).get('p');
const DECKS={};
async function deck(id){if(DECKS[id])return DECKS[id];if(!(window.WD_LIST||[]).includes(id))return null;
  try{await ES.load('p/'+id+'.enc.js?v='+(window.WD_V||1))}catch(e){return null}
  if(!await ES.unlock(window.WD_ENC))return null;DECKS[id]=window.WD;return window.WD}
const cardOf=k=>{for(const id in DECKS){const c=DECKS[id].cards.find(x=>x.k===k);if(c)return Object.assign({b:id},c)}return null};
const today=ES.today();
const learned=k=>!!ST.w[k];
function dueKeys(){return Object.keys(ST.w).filter(k=>ST.w[k].st==='R'&&ST.w[k].due<=today)}
function nextBook(){const ids=(window.WD_LIST||[]);if(QP&&ids.includes(QP)&&!(ST.books[QP]&&ST.books[QP].wd))return QP;const ord=ES.order().filter(id=>ids.includes(id));return ord.find(id=>!(ST.books[id]&&ST.books[id].wd))||null}
const hl=(s,h,blank)=>{const i=s.toLowerCase().indexOf(h.toLowerCase());if(i<0)return esc(s);const mid=blank?'<span class="blank">'+h.replace(/[A-Za-z]/g,'_')+'</span>':'<u>'+esc(s.slice(i,i+h.length))+'</u>';return esc(s.slice(0,i))+mid+esc(s.slice(i+h.length))};
const norm=t=>String(t).toLowerCase().replace(/[’']/g,"'").replace(/[^a-z' -]/g,'').replace(/\s+/g,' ').trim();
/* 엄마 12/5 「예문 어차피 다 안 볼 거야」: 예문은 뜻이 여러 개인 단어(같은 단어 카드 2장 이상)만 짧게 */
function multi(c){return Object.values(DECKS).flatMap(D=>D.cards).filter(x=>x.w===c.w).length>=2}
function sen(c,blank){return multi(c)?'<div class="wsen en" style="font-size:20px;color:var(--sub)">'+hl(c.s,c.h,blank)+'</div>':''}
/* 끊어 외우기·어원(엄마 12/5): c.pt = 'dis·cov·er', c.et = 'dis(벗기다) + cover(덮개) → …' */
function ptHtml(c){if(!c.pt&&!c.et)return '';return '<div class="pts">'+(c.pt?'<span class="en">'+c.pt.split('·').map(esc).join('<i>·</i>')+'</span>':'')+(c.et?'<div class="ety">'+esc(c.et)+'</div>':'')+'</div>'}
function blankOf(c){const bl=t=>esc(t.replace(/[A-Za-z]/g,'_ ').trim());if(c.pt&&c.pt.replace(/·/g,'')===c.sp)return c.pt.split('·').map(bl).join(' <i style="color:var(--b)">·</i> ');return bl(c.sp)}
function head(t){return '<div class="top"><h1>📝 '+esc(t)+'</h1><div class="chips">'+(TRY?'<span class="tryb">👀 미리보기 · 기록 안 남아요</span>':'')+
  '<a class="ic" href="./'+(TRY?'#try':'')+'" title="처음 화면">🏠</a><a class="ic" href="../en-read/'+(TRY?'#try':'')+'" title="독서앱">📖</a><a class="ic" href="#mom" title="엄마">🔒</a></div></div>'}
function opts3(c,pool,field){const same=pool.filter(x=>x.k!==c.k&&x[field]!==c[field]&&x.w!==c.w);
  const pp=same.filter(x=>x.p===c.p);let pick=ES.shuffle(pp).slice(0,2);if(pick.length<2)pick=pick.concat(ES.shuffle(same.filter(x=>!pick.includes(x))).slice(0,2-pick.length));
  const seen=new Set([c[field]]);pick=pick.filter(x=>!seen.has(x[field])&&seen.add(x[field]));return ES.shuffle([c].concat(pick)).map(x=>x[field])}

/* ── 화면 상태 ── */
let V={m:'home'};
function render(){const a=$('#app');
  if(V.m==='home')return home();
  if(V.m==='learn')return learnView();
  if(V.m==='rev')return revView();
  if(V.m==='end')return endView();
  if(V.m==='day')return dayView();
  if(V.m==='test')return testView()}
/* ── 오늘의 시험(엄마 12/5 「통과 기준」, 카드에서 90점): 오늘 외운 단어 전부, 뜻 고르기 반 + 스펠 반. 90% 넘으면 통과.
   못 넘으면 틀린 단어 카드 다시 보기 → 틀린 것만 다시 시험(다 맞히면 통과). 틀린 단어는 복습 기록에도 남아요(wr+1) */
const TPASS=0.9;
const testDue=()=>!TRY&&ST.wday&&ST.wday.d===today&&(ST.wday.keys||[]).length&&!ST.wday.pass&&(!leftToday()||!nextBook());
async function startTest(keys){const W0=ST.wday||{};keys=keys||(TRY?(ST.sess.w?ST.sess.w.round:[]):(W0.keys||[]));
  for(const b of [...new Set(keys.map(k=>(ST.w[k]||{}).b).filter(Boolean))])await deck(b);
  const ks=ES.shuffle(keys.filter(k=>cardOf(k)));const half=Math.ceil(ks.length/2);
  ST.sess.t={day:today,q:ks.map(k=>['D',k]),tot:ks.length,ok:0,wrong:[],retry:!!(ST.sess.t&&ST.sess.t.retry&&keys!==W0.keys),ph:'q'};ES.save();V={m:'test'};render()}
function testView(){const T=ST.sess.t;if(!T){V={m:'home'};return render()}
  let h=head('오늘의 시험')+'<div class="main"><div class="card">';
  if(T.ph==='res'){const pct=Math.round(100*T.ok/Math.max(1,T.tot)),pass=T.retry?T.wrong.length===0:T.ok/Math.max(1,T.tot)>=TPASS;
    if(pass){if(!TRY){ST.wday.pass=true;ES.log({k:'wtest',ok:T.ok,n:T.tot,pass:1,re:T.retry?1:0})}ST.sess.t=null;ES.save();
      h+='<div class="wc"><div class="wko">통과! 🎉</div><div style="font-size:22px">'+T.ok+' / '+T.tot+' ('+pct+'점)</div><div class="lbl">오늘 새 단어 끝이에요. 내일 복습에서 만나요.</div><div class="nav"><a class="b p" style="text-decoration:none" href="./'+(TRY?'#try':'')+'">처음 화면</a></div></div>'}
    else{if(!TRY)ES.log({k:'wtest',ok:T.ok,n:T.tot,pass:0,re:T.retry?1:0});
      h+='<div class="wc"><div class="wko">'+T.ok+' / '+T.tot+' ('+pct+'점)</div><div class="lbl">'+(T.retry?'틀린 단어를 다 맞혀야 통과예요.':'90점이 넘어야 통과예요.')+' 틀린 단어를 다시 보고, 틀린 것만 다시 시험 봐요.</div>'+
        T.wrong.map(k=>{const c=cardOf(k);return '<div class="grp"><b>'+esc(c.w)+'</b> <span class="lbl">'+esc(c.p)+'</span> · <span style="font-size:22px">'+esc(c.ko)+'</span>'+sen(c)+'</div>'}).join('')+
        '<div class="nav"><button class="b p" id="retest">틀린 단어 다시 시험 ▶</button></div></div>'}
    h+='</div></div>';$('#app').innerHTML=h;const r=$('#retest');if(r)r.onclick=()=>{const w=T.wrong.slice();ST.sess.t.retry=true;startTest(w).then(()=>{ST.sess.t.retry=true;ES.save()})};return}
  if(!T.q.length){T.ph='res';ES.save();return testView()}
  const [md,k]=T.q[0],c=cardOf(k);
  h+='<div class="prog"><i style="width:'+Math.round(100*(T.tot-T.q.length)/Math.max(1,T.tot))+'%"></i></div><div class="lbl">'+(T.retry?'다시 시험':'오늘의 시험')+' · '+(md==='B'?'뜻 고르기':'스펠')+' · '+(T.tot-T.q.length+1)+' / '+T.tot+'</div>';
  if(md==='B'){const pool=Object.values(DECKS).flatMap(D=>D.cards);if(!V.ans||V.ans.k!==k||V.ans.md!=='B')V.ans={k,md:'B',o:opts3(c,pool,'ko'),pick:null};const A=V.ans;
    h+='<div class="wc"><div class="wbig en">'+esc(c.w)+'</div><div class="wpos">'+esc(c.p)+'</div>'+sen(c)+'<div class="opts">'+A.o.map((o,i)=>'<button class="opt'+(A.pick!=null?(o===c.ko?' ok':i===A.pick?' no':''):'')+'" data-o="'+i+'">'+esc(o)+'</button>').join('')+'</div>'+(A.pick!=null?'<div class="nav"><button class="b p" id="cont">다음 ▶</button></div>':'')+'</div>'}
  else{if(!V.ans||V.ans.k!==k||V.ans.md!=='D')V.ans={k,md:'D',res:null};const A=V.ans;
    h+='<div class="wc"><div class="wko">'+esc(c.ko)+'</div><div class="wpos">'+esc(c.p)+'</div>'+sen(c,true)+'<div class="blank">'+blankOf(c)+'</div><input class="tin" id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="영어로 써요"'+(A.res?' disabled value="'+esc(A.typed||'')+'"':'')+'>'+
      (A.res?'<div class="msg '+(A.res==='ok'?'ok">맞았어요 ✓':'no">정답: <b class="en">'+esc(c.sp)+'</b>'+ptHtml(c)+'')+'</div><div class="nav"><button class="b p" id="cont">다음 ▶</button></div>':'<div class="nav"><button class="b p" id="chk">확인</button></div>')+'</div>'}
  h+='</div></div>';$('#app').innerHTML=h;
  const fin=ok=>{T.q.shift();if(ok)T.ok++;else{T.wrong.push(k);if(!TRY&&ST.w[k]){ST.w[k].wr=(ST.w[k].wr||0)+1}}ES.log({k:'wtq',c:k,s:md,ok:ok?1:0});ES.save();V.ans=null;render()};
  const A=V.ans,on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  if(md==='B'){document.querySelectorAll('[data-o]').forEach(e=>e.onclick=()=>{if(A.pick!=null)return;A.pick=+e.dataset.o;A.ok=A.o[A.pick]===c.ko;render()});on('#cont',()=>fin(A.ok))}
  else{const t=$('#tin');const chk=()=>{const v=t.value;if(!v.trim())return;A.typed=v;A.res=norm(v)===norm(c.sp)?'ok':'no';ES.say(c.sp);render()};
    if(t&&!A.res){t.focus();t.onkeydown=e=>{if(e.key==='Enter')chk()}}on('#chk',chk);on('#cont',()=>fin(A.res==='ok'))}}
function dayView(){$('#app').innerHTML=head('영어 단어')+'<div class="main"><div class="card"><div class="wc"><div class="wko">오늘 새 단어 '+DAILY+'개 끝! 👏</div><div class="lbl">외운 단어는 내일부터 복습에 나와요. 내일 이어서 해요.</div><div class="nav"><a class="b" style="text-decoration:none" href="./'+(TRY?'#try':'')+'">처음 화면</a></div></div></div></div>'}

/* ── 첫 화면 ── */
async function home(){const due=dueKeys();const nb=nextBook();let d=null;if(nb)d=await deck(nb);
  const newKeys=d?d.cards.filter(c=>!learned(c.k)).map(c=>c.k):[];
  const revDone=!due.length;const n=k=>Object.values(ST.w).filter(x=>x.st===k).length;
  let h=head('영어 단어')+'<div class="main"><div class="card">';
  h+='<div class="lbl">외운 단어(뜻) <b>'+(n('R')+n('G'))+'</b>개 · 졸업 <b>'+n('G')+'</b>개</div>';
  h+='<h2 style="font:400 26px \'Do Hyeon\';color:var(--b);margin:18px 0 6px">① 오늘 복습 단어</h2>';
  h+=due.length?'<div>오늘 다시 볼 단어가 <b>'+due.length+'</b>개 있어요.</div><div class="nav"><button class="b p" id="rev">복습 시작 ▶</button></div>':'<div class="msg ok">오늘 복습은 끝났어요 ✓</div>';
  h+='<h2 style="font:400 26px \'Do Hyeon\';color:var(--b);margin:22px 0 6px">② 다음 책 단어</h2>';
  if(!nb)h+='<div class="lbl">다음 책 단어는 아직 준비 중이에요.</div>';
  else{const S0=ST.sess.w&&ST.sess.w.b===nb?ST.sess.w:null;
    h+='<div style="font-size:22px">'+esc(ES.titleOf(nb))+'</div><div class="lbl">이 책에서 남은 단어(뜻) '+newKeys.length+'개 · 하루 '+DAILY+'개씩, 10개씩 끊어서 해요'+(S0?' · 하던 데서 이어서':'')+'</div>';
    const full=!leftToday()&&!(S0&&S0.round&&S0.round.length);
    h+='<div class="lbl">오늘 새 단어 '+newToday()+' / '+DAILY+'</div>';
    h+=testDue()?'<div class="nav"><button class="b p" id="test">📝 오늘의 시험 ▶</button><span class="lbl">90점 넘으면 통과</span></div>':full?'<div class="msg ok">오늘 새 단어는 다 했어요 ✓ 내일 이어서 해요.</div>':'<div class="nav"><button class="b p" id="go"'+(!revDone&&!TRY?' disabled':'')+'>'+(S0?'이어서 ▶':'시작 ▶')+'</button>'+(!revDone&&!TRY?'<span class="lbl">복습을 먼저 끝내요</span>':'')+'</div>'}
  const ready=ES.order().filter(id=>ST.books[id]&&ST.books[id].wd&&!ST.books[id].rd);
  if(ready.length)h+='<div class="msg ok" style="margin-top:18px">📖 단어를 다 외운 책이 있어요: '+ready.map(id=>esc(ES.titleOf(id))).join(', ')+' → <a href="../en-read/?p='+ready[0]+(TRY?'#try':'')+'">독서앱에서 읽기</a></div>';
  /* 엄마 12/5 「단어 독해앱도 목차로」: 책 목차 — 누르면 그 책 단어로 */
  const ids=ES.order().filter(id=>(window.WD_LIST||[]).includes(id));
  h+='<h2 style="font:400 26px \'Do Hyeon\';color:var(--b);margin:22px 0 6px">📚 책 목차</h2><div class="lbl">책을 누르면 그 책 단어를 외워요.</div><div class="toc">'+ids.map(id=>{const b=ST.books[id]||{},nm=esc(ES.titleOf(id)),st=(b.wd?'<span class="tk">단어 ✓</span>':'')+(b.rd?'<span class="tk">읽음 ✓</span>':'');
    return b.wd?'<div class="ti done'+(id===nb?' cur':'')+'"><span>'+nm+'</span>'+st+'</div>':'<a class="ti'+(id===nb?' cur':'')+'" href="?p='+id+(TRY?'#try':'')+'"><span>'+nm+'</span>'+(id===nb?'<span class="tk now">지금</span>':'')+'</a>'}).join('')+'</div>';
  h+='<div class="grow"></div><div class="lbl" style="margin-top:20px">단어는 매일(복습 + 새 단어 '+DAILY+'개) · 단어를 다 외운 책은 📖 독서앱에서 읽어요(주 2번쯤)</div></div></div>';
  $('#app').innerHTML=h;
  const r=$('#rev');if(r)r.onclick=startRev;const ts=$('#test');if(ts)ts.onclick=()=>startTest();const g=$('#go');if(g)g.onclick=()=>startLearn(nb)}

/* ── 새 단어 외우기(한 판 = 10장) ── */
const STG={A:'암기 카드',B:'뜻 고르기',C:'거꾸로 고르기',D:'스펠',G:'여러 뜻 정리'};
async function startLearn(id){const d=await deck(id);if(!d)return;
  let S0=ST.sess.w&&ST.sess.w.b===id?ST.sess.w:null;
  if(!S0||!S0.round||!S0.round.length){const left=d.cards.filter(c=>!learned(c.k)).map(c=>c.k);
    if(!left.length){finishBook(id);return}
    const lim=Math.min(ROUND,leftToday());if(!lim){V={m:'home'};render();return}
    const rk=left.slice(0,lim);S0=ST.sess.w={b:id,round:rk,stage:'A',q:rk.slice(),st:{},kn:{},seen:{},tot:left.length};ES.save()}
  V={m:'learn',flip:false,ans:null};render()}
const L=()=>ST.sess.w;
function need(k){return L().kn[k]?1:2}
function setStage(sg){const S=L();V.hold=null;S.stage=sg;S.st={};S.q=sg==='G'?[]:ES.shuffle(S.round);V.flip=false;V.ans=null;V.typed='';ES.save();render()}
function nextStage(){const order=['A','B','C','D','G'];const S=L();const i=order.indexOf(S.stage);
  if(S.stage==='D'){const g=groups();if(g.length)return setStage('G');return endRound()}
  if(S.stage==='G')return endRound();
  setStage(order[i+1])}
function groups(){const S=L(),d=DECKS[S.b];const ws=[...new Set(S.round.map(k=>cardOf(k).w))];
  return ws.map(w=>({w,cs:Object.values(DECKS).flatMap(D=>D.cards).filter(c=>c.w===w).filter((c,i,a)=>a.findIndex(x=>x.k===c.k)===i)})).filter(g=>g.cs.length>=2)}
function endRound(){const S=L();S.round.forEach(k=>{if(!ST.w[k])ST.w[k]={b:S.b,lv:0,due:ES.addDays(today,INT[0]),st:'R',at:today,wr:0}});
  ES.log({k:'wround',b:S.b,n:S.round.length,kn:Object.keys(S.kn).length});
  if(!TRY){const t=ES.today(),o=ST.wday&&ST.wday.d===t?ST.wday:{d:t,n:0,keys:[]};ST.wday={d:t,n:o.n+S.round.length,keys:(o.keys||[]).concat(S.round),pass:false}}
  const d=DECKS[S.b];const left=d.cards.filter(c=>!learned(c.k)).map(c=>c.k);
  if(!left.length){ST.sess.w=null;finishBook(S.b);return}
  const lim=Math.min(ROUND,leftToday());if(!lim){ST.sess.w=null;ES.save();return startTest()}
  const rk=left.slice(0,lim);ST.sess.w={b:S.b,round:rk,stage:'A',q:rk.slice(),st:{},kn:{},seen:{},tot:S.tot};ES.save();V={m:'learn',flip:false,ans:null,between:true};render()}
function finishBook(id){ST.books[id]=Object.assign({},ST.books[id],{wd:today});ST.sess.w=null;ES.log({k:'wbook',b:id});ES.save();V={m:'end',b:id};render()}

function learnView(){const S=L();if(!S){V={m:'home'};return render()}
  const d=DECKS[S.b];const left=d.cards.filter(c=>!learned(c.k)).length;
  const prog=Math.round(100*(S.tot-left)/Math.max(1,S.tot));
  let h=head(ES.titleOf(S.b)+' 단어')+'<div class="main"><div class="card">';
  h+='<div class="lbl">'+['A','B','C','D','G'].map(x=>'<span class="chip'+(x===S.stage?' on':['A','B','C','D','G'].indexOf(x)<['A','B','C','D','G'].indexOf(S.stage)?' done':'')+'"'+(TRY?' data-sg="'+x+'"':'')+'>'+STG[x]+'</span>').join(' ')+'</div>';
  h+='<div class="prog"><i style="width:'+prog+'%"></i></div><div class="lbl">이 책 단어 '+(S.tot-left)+' / '+S.tot+' · 이번 판 '+S.round.length+'장'+(S.stage!=='A'&&S.stage!=='G'?' · 남은 카드 '+S.q.length:'')+'</div>';
  if(V.between){h+='<div class="wc"><div class="wko">한 판 끝! 👏</div><div class="lbl">다음 10장으로 가요.</div><button class="b p" id="cont">다음 판 ▶</button></div></div></div>';$('#app').innerHTML=h;$('#cont').onclick=()=>{V.between=false;render()};return}
  if(S.stage==='G'){h+=gView()}
  else{const k=V.hold?V.hold.k:S.q[0];if(!k){h+='</div></div>';$('#app').innerHTML=h;nextStage();return}
    const c=cardOf(k);h+=S.stage==='A'?aView(c):S.stage==='D'?dView(c):qView(c)}
  h+=(TRY?'<div class="nav"><button class="b sm" id="skip">미리보기: 이 단계 건너뛰기 ▶</button></div>':'')+'</div></div>';
  $('#app').innerHTML=h;bindLearn()}
/* 엄마 12/6 「암기 카드에서 단어 써 보기」: 보면서 따라 쓰기, 맞게 써야 「외웠어요」. 엄마 12/5 「알아요/몰라요는 빼자, 니가 판단해」. 아는지는 뜻 고르기 첫 시도로 판단(처음에 맞히면 단계마다 1번, 틀리면 2번 연속) */
function aView(c){return '<div class="wc"><div class="flip" style="cursor:default"><div class="wbig en">'+esc(c.w)+'</div>'+ptHtml(c)+'<div class="wpos">'+esc(c.p)+(c.r?' <span class="tag">자주 쓰는 다른 뜻</span>':'')+'</div>'+
  '<div class="wko" style="margin-top:6px">'+esc(c.ko)+'</div>'+sen(c)+'</div>'+
  '<div class="lbl" style="margin-top:10px">보면서 한 번 써 봐요.</div><input class="tin" id="cp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+esc(c.sp)+'"><div class="msg ok" id="cpok" style="display:none">잘 썼어요 ✓</div>'+
  '<div class="nav"><button class="b" id="say">🔊 듣기</button><button class="b p" id="nx" disabled style="opacity:.4">외웠어요 ▶</button></div></div>'}
function qView(c){const S=L(),pool=Object.values(DECKS).flatMap(D=>D.cards);const rev=S.stage==='C';
  if(!V.ans||V.ans.k!==c.k)V.ans={k:c.k,o:opts3(c,pool,rev?'w':'ko'),pick:null};const A=V.ans;
  let h='<div class="wc">'+(rev?'<div class="wko">'+esc(c.ko)+'</div><div class="wpos">'+esc(c.p)+'</div>'+sen(c,true)+'':'<div class="wbig en">'+esc(c.w)+'</div><div class="wpos">'+esc(c.p)+'</div>'+sen(c)+'')+
    '<div class="opts">'+A.o.map((o,i)=>'<button class="opt'+(rev?' en':'')+(A.pick!=null?(o===(rev?c.w:c.ko)?' ok':i===A.pick?' no':''):'')+'" data-o="'+i+'">'+esc(o)+'</button>').join('')+'</div>';
  if(A.pick!=null&&A.o[A.pick]!==(rev?c.w:c.ko))h+='<div class="msg no">정답: <b>'+esc(rev?c.w:c.ko)+'</b></div><div class="nav"><button class="b p" id="cont">다음 ▶</button></div>';
  return h+'</div>'}
function dView(c){const A=V.ans&&V.ans.k===c.k?V.ans:(V.ans={k:c.k,res:null});
  let h='<div class="wc"><div class="wko">'+esc(c.ko)+'</div><div class="wpos">'+esc(c.p)+'</div>'+sen(c,true)+''+
    '<div class="blank">'+blankOf(c)+'</div>'+
    '<input class="tin" id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="영어로 써요"'+(A.res?' disabled value="'+esc(A.typed||'')+'"':'')+'>'+
    '<div class="nav"><button class="b" id="say">🔊 듣기</button>'+(A.res?'':'<button class="b p" id="chk">확인</button>')+'</div>';
  if(A.res==='no')h+='<div class="msg no">정답: <b class="en">'+esc(c.sp)+'</b>'+ptHtml(c)+'</div><div class="nav"><button class="b p" id="cont">다음 ▶</button></div>';
  if(A.res==='ok')h+='<div class="msg ok">맞았어요! ✓</div>';
  return h+'</div>'}
function gView(){const gs=groups();return '<div class="wc"><div class="lbl">뜻이 여러 개인 단어예요. 한 번 더 같이 봐요.</div>'+gs.map(g=>'<div class="grp"><b>'+esc(g.w)+'</b><ul>'+g.cs.map(c=>'<li><b style="font:400 18px \'Do Hyeon\';color:var(--b)">'+esc(c.p)+'</b> '+esc(c.ko)+' — <span class="en">'+hl(c.s,c.h)+'</span></li>').join('')+'</ul></div>').join('')+
  '<div class="nav"><button class="b p" id="cont">다 봤어요 ▶</button></div></div>'}
function answer(c,ok,stage){const S=L();const first=!S.seen[stage+c.k];S.seen[stage+c.k]=1;
  if(stage==='B'&&first&&ok)S.kn[c.k]=1;if(!ok)delete S.kn[c.k];
  ES.log({k:'wq',c:c.k,s:stage,ok:ok?1:0,f:first?1:0});
  if(ok){S.st[c.k]=(S.st[c.k]||0)+1;S.q.shift();if(S.st[c.k]<need(c.k))S.q.splice(Math.min(S.q.length,3),0,c.k)}
  else{S.st[c.k]=0;S.q.shift();S.q.splice(Math.min(S.q.length,3),0,c.k)}
  ES.save()}
function bindLearn(){const S=L();const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  on('#skip',()=>nextStage());document.querySelectorAll('[data-sg]').forEach(e=>e.onclick=()=>setStage(e.dataset.sg));
  if(S.stage==='G'){on('#cont',()=>nextStage());return}
  const k=V.hold?V.hold.k:S.q[0];if(!k)return;const c=cardOf(k);
  on('#say',()=>ES.say(S.stage==='D'?c.sp:c.w));
  if(S.stage==='A'){if(!V.flip&&V.said!==k){V.said=k;ES.say(c.w)}
    const cp=$('#cp'),nx=$('#nx');const ok=()=>{const g=norm(cp.value)===norm(c.sp);nx.disabled=!g;nx.style.opacity=g?1:.4;$('#cpok').style.display=g?'':'none';return g};
    if(cp){cp.focus();cp.oninput=ok;cp.onkeydown=e=>{if(e.key==='Enter'&&ok())nx.click()}}
    on('#nx',()=>{if(cp&&!ok())return;S.seen['A'+k]=1;S.q.shift();ES.log({k:'wa',c:k});ES.save();render()});return}
  if(S.stage==='B'||S.stage==='C'){const A=V.ans,rev=S.stage==='C';
    document.querySelectorAll('[data-o]').forEach(e=>e.onclick=()=>{if(A.pick!=null)return;A.pick=+e.dataset.o;const ok=A.o[A.pick]===(rev?c.w:c.ko);
      if(ok){ES.say(c.w);render();setTimeout(()=>{answer(c,true,S.stage);V.ans=null;render()},650)}else{answer(c,false,S.stage);V.hold=c;render()}});
    on('#cont',()=>{V.ans=null;V.hold=null;render()});return}
  if(S.stage==='D'){const A=V.ans;const t=$('#tin');if(t&&!A.res){t.focus();t.onkeydown=e=>{if(e.key==='Enter')chk()}}
    function chk(){const v=$('#tin').value;if(!v.trim())return;A.typed=v;const ok=norm(v)===norm(c.sp);A.res=ok?'ok':'no';
      ES.say(c.sp);render();if(ok)setTimeout(()=>{answer(c,true,'D');V.ans=null;render()},700);else{answer(c,false,'D');V.hold=c}}
    on('#chk',chk);on('#cont',()=>{V.ans=null;V.hold=null;render()})}}

/* ── 오늘 복습(망각곡선): 뜻 고르기 → 스펠. 둘 다 한 번에 맞히면 다음 간격, 하나라도 틀리면 1일부터 ── */
async function startRev(){const ks=dueKeys();for(const b of [...new Set(ks.map(k=>ST.w[k].b))])await deck(b);
  const ok=ks.filter(k=>cardOf(k));ST.sess.r={q:ok.map(k=>['B',k]).concat(ES.shuffle(ok).map(k=>['D',k])),fail:{},tot:ok.length*2,day:today};ES.save();V={m:'rev'};render()}
function revView(){const R=ST.sess.r;if(!R||!R.q.length){if(R)applyRev();V={m:'home'};return render()}
  const [md,k]=R.q[0],c=cardOf(k);if(!c){R.q.shift();return revView()}
  let h=head('오늘 복습')+'<div class="main"><div class="card"><div class="prog"><i style="width:'+Math.round(100*(R.tot-R.q.length)/Math.max(1,R.tot))+'%"></i></div><div class="lbl">'+(md==='B'?'뜻 고르기':'스펠')+' · 남은 '+R.q.length+'</div>';
  if(md==='B'){const pool=Object.values(DECKS).flatMap(D=>D.cards);if(!V.ans||V.ans.k!==k||V.ans.md!=='B')V.ans={k,md:'B',o:opts3(c,pool,'ko'),pick:null};const A=V.ans;
    h+='<div class="wc"><div class="wbig en">'+esc(c.w)+'</div><div class="wpos">'+esc(c.p)+'</div>'+sen(c)+'<div class="opts">'+A.o.map((o,i)=>'<button class="opt'+(A.pick!=null?(o===c.ko?' ok':i===A.pick?' no':''):'')+'" data-o="'+i+'">'+esc(o)+'</button>').join('')+'</div>'+
      (A.pick!=null&&A.o[A.pick]!==c.ko?'<div class="msg no">정답: <b>'+esc(c.ko)+'</b></div><div class="nav"><button class="b p" id="cont">다음 ▶</button></div>':'')+'</div>'}
  else{if(!V.ans||V.ans.k!==k||V.ans.md!=='D')V.ans={k,md:'D',res:null};const A=V.ans;
    h+='<div class="wc"><div class="wko">'+esc(c.ko)+'</div>'+sen(c,true)+'<div class="blank">'+blankOf(c)+'</div><input class="tin" id="tin" autocomplete="off" autocapitalize="off" spellcheck="false"'+(A.res?' disabled value="'+esc(A.typed||'')+'"':'')+'><div class="nav"><button class="b" id="say">🔊 듣기</button>'+(A.res?'':'<button class="b p" id="chk">확인</button>')+'</div>'+
      (A.res==='no'?'<div class="msg no">정답: <b class="en">'+esc(c.sp)+'</b>'+ptHtml(c)+'</div><div class="nav"><button class="b p" id="cont">다음 ▶</button></div>':A.res==='ok'?'<div class="msg ok">맞았어요! ✓</div>':'')+'</div>'}
  h+='</div></div>';$('#app').innerHTML=h;
  const done=ok=>{ES.log({k:'wrev',c:k,s:md,ok:ok?1:0});R.q.shift();if(!ok){R.fail[k]=1;R.q.splice(Math.min(R.q.length,3),0,[md,k])}ES.save();V.ans=null;render()};
  const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  if(md==='B'){const A=V.ans;document.querySelectorAll('[data-o]').forEach(e=>e.onclick=()=>{if(A.pick!=null)return;A.pick=+e.dataset.o;const ok=A.o[A.pick]===c.ko;render();if(ok){ES.say(c.w);setTimeout(()=>done(true),600)}});on('#cont',()=>done(false))}
  else{const A=V.ans;on('#say',()=>ES.say(c.sp));const t=$('#tin');if(t&&!A.res){t.focus();t.onkeydown=e=>{if(e.key==='Enter')chk()}}
    function chk(){const v=$('#tin').value;if(!v.trim())return;A.typed=v;A.res=norm(v)===norm(c.sp)?'ok':'no';ES.say(c.sp);render();if(A.res==='ok')setTimeout(()=>done(true),700)}
    on('#chk',chk);on('#cont',()=>done(false))}}
function applyRev(){const R=ST.sess.r;const ks=[...new Set(R.tot?Object.keys(ST.w).filter(k=>ST.w[k].st==='R'&&ST.w[k].due<=R.day):[])];
  ks.forEach(k=>{const w=ST.w[k];if(R.fail[k]){w.lv=0;w.wr=(w.wr||0)+1;w.due=ES.addDays(today,INT[0])}else{w.lv=(w.lv||0)+1;if(w.lv>=INT.length){w.st='G';w.g=today}else w.due=ES.addDays(today,INT[w.lv])}});
  ES.log({k:'wrevend',n:ks.length,f:Object.keys(R.fail).length});ST.sess.r=null;ES.save()}

/* ── 책 단어 끝 ── */
function endView(){const id=V.b;setTimeout(()=>{const t=$('#test');if(t)t.onclick=()=>startTest()});$('#app').innerHTML=head('단어 끝')+'<div class="main"><div class="card"><div class="wc"><div class="wko">'+esc(ES.titleOf(id))+' 단어 끝! 🎉</div>'+
  '<div class="lbl">이 책은 이제 📖 독서앱에서 읽을 수 있어요. 외운 단어는 내일부터 복습에 나와요.</div>'+(testDue()?'<div class="nav"><button class="b p" id="test">📝 오늘의 시험 ▶</button><span class="lbl">90점 넘으면 통과</span></div>':'')+'<div class="nav"><a class="b p" style="text-decoration:none" href="../en-read/?p='+id+(TRY?'#try':'')+'">📖 독서앱으로</a>'+(leftToday()&&nextBook()?'<a class="b" style="text-decoration:none" href="./'+(TRY?'#try':'')+'">다음 책 단어 이어서</a>':'<a class="b" style="text-decoration:none" href="./'+(TRY?'#try':'')+'">처음 화면</a>')+'</div></div></div></div>'}

/* ── 📊 엄마 리포트 ── */
async function momView(){const C=await ES.cfg();if(C.daily)DAILY=C.daily;let D;try{D=await ES.readAll(ES.SIHUN)}catch(e){ES.box('<div>기록을 못 읽었어요.</div>');return}
  const W=D.w||{},log=D.log||[];const vals=Object.entries(W);
  const st=k=>vals.filter(([,x])=>x.st===k).length,due=vals.filter(([,x])=>x.st==='R'&&x.due<=today).length;
  for(const b of [...new Set(vals.map(([,x])=>x.b))])await deck(b);
  const hard=vals.filter(([,x])=>x.wr>0).sort((a,b)=>b[1].wr-a[1].wr).slice(0,20);
  const byDay={};log.forEach(r=>{const o=byDay[r.d]=byDay[r.d]||{nw:0,rv:[0,0],sp:[0,0],kn:0};if(r.k==='wround')o.nw+=r.n,o.kn+=r.kn||0;if(r.k==='wrev'&&r.s==='B')o.rv[1]++,o.rv[0]+=r.ok;if(r.k==='wq'&&r.s==='D'&&r.f)o.sp[1]++,o.sp[0]+=r.ok});
  const books=Object.entries(D.books||{}).filter(([,x])=>x.wd).map(([id,x])=>esc(ES.titleOf(id))+' ('+x.wd+')');
  $('#app').innerHTML='<div class="mom card" style="margin:20px auto;max-width:980px"><h2 style="font:400 28px \'Do Hyeon\';color:var(--b);margin:0">📊 영어 단어 리포트</h2>'+
   '<div style="font-size:19px;margin-top:8px">외운 단어(뜻) <b>'+(st('R')+st('G'))+'</b>개 · 복습 중 <b>'+st('R')+'</b> · 졸업 <b>'+st('G')+'</b> · 오늘 복습 남음 <b>'+due+'</b></div>'+
   '<h3>하루 새 단어 수</h3><div class="nav">'+[15,20,25,30].map(n=>'<button class="chip'+(n===DAILY?' on':'')+'" data-n="'+n+'">'+n+'개</button>').join('')+'<span class="lbl" id="dmsg"></span></div>'+
   '<h3>단어 끝낸 책</h3><div>'+(books.join(' · ')||'아직 없어요')+'</div>'+
   '<h3>자주 틀린 단어</h3>'+(hard.length?'<table><tr><th>단어</th><th>뜻</th><th>틀린 횟수</th><th>다음 복습</th></tr>'+hard.map(([k,x])=>{const c=cardOf(k)||{w:k,ko:''};return '<tr><td class="en">'+esc(c.w)+'</td><td>'+esc(c.ko)+'</td><td>'+x.wr+'</td><td>'+(x.due||'')+'</td></tr>'}).join('')+'</table>':'<div class="lbl">아직 없어요</div>')+
   '<h3>날짜별</h3><table><tr><th>날짜</th><th>새로 외운 뜻</th><th>처음 보고 바로 맞힌 것</th><th>복습 뜻 고르기</th><th>스펠 첫 시도</th></tr>'+Object.keys(byDay).sort().reverse().map(d=>{const o=byDay[d];return '<tr><td>'+d+'</td><td>'+o.nw+'</td><td>'+o.kn+'</td><td>'+o.rv[0]+' / '+o.rv[1]+'</td><td>'+o.sp[0]+' / '+o.sp[1]+'</td></tr>'}).join('')+'</table>'+
   '<div class="nav"><a class="b" style="text-decoration:none" href="./">닫기</a></div></div>';
  document.querySelectorAll('[data-n]').forEach(b=>b.onclick=async()=>{const n=+b.dataset.n;try{const c=await ES.cfg();await ES.setCfg(Object.assign({},c,{daily:n}));DAILY=n;document.querySelectorAll('[data-n]').forEach(x=>x.classList.toggle('on',+x.dataset.n===n));$('#dmsg').textContent='저장했어요 ✓'}catch(e){$('#dmsg').textContent='저장이 안 됐어요.'}})}

/* ── 시작 ── */
(async()=>{const u=await ES.login('영어 단어');
  if(ES.MOMH){ES.pinGate('영어 단어 리포트',momView);return}
  if(ES.TRYH&&!ES.TRY){ES.pinGate('영어 단어 미리보기',()=>{sessionStorage.setItem('enstudy:try','1');location.reload()});return}
  await ES.sync();{const C=await ES.cfg();if(C.daily)DAILY=C.daily}
  const s=ST.sess.w;if(s&&s.b){await deck(s.b)}
  if(ST.sess.r&&ST.sess.r.q&&ST.sess.r.q.length&&ST.sess.r.day===today){for(const b of [...new Set(Object.keys(ST.w).map(k=>ST.w[k].b))])await deck(b);V={m:'rev'}}
  else if(QP&&s&&s.b===QP)V={m:'learn'};
  render()})();
window.__W={V:()=>V,ST,render,cardOf};
})();
