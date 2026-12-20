/* 📝 영어 단어앱 — 쉬운 판(엄마 12/9 「단어는 단어앱으로 굴리고 독해앱은 뜻 고르기만」).
   덱 = 쉬운 판 책 한 권(e/<id>.enc.js): 책 단어(ty B, 다 외우기) + 그 책에 나온 다른 모든 단어(ty E, 쉬운 단어 확인). a·an·the·이름만 뺌.
   하루 순서: ① 오늘 복습(망각곡선 1·3·7·14·30) → ② 쉬운 단어 확인(하루 15개: 뜻 1번 + 철자 1번, 틀리면 「다 외우기」로)
     → ③ 책 단어 외우기(오늘 몫 한 번에: 보며 따라 쓰기 → 뜻 → 거꾸로 → 철자) → ④ 짝 카드(어제까지 외운 단어의 비슷한 말·반대말) → ⑤ 오늘의 시험(뜻 + 철자 둘 다).
   겹치는 단어(앞 책에서 외운 책 단어)는 ② 에서 「다시 만났어요」로 뜻 + 철자(엄마 「겹치는 단어도 스펠링」), 틀리면 다시 외우기.
   철자 칸 = 혼자 2번(힌트 없음) → (외우기 중엔) 고르기 → 잘 보기 → 가리고 쓰기 / (복습·확인·시험엔) 정답만 보고 틀림.
   엄마 12/11: 복습·확인·시험에서 틀린 단어는 바로 🔁 다시 외우기(③과 같은 4단계) → 내일 복습. 시험 = 영한·한영·영영 섞어 1문제 + 철자 1번(모든 단어). */
(function(){
const $=s=>document.querySelector(s),esc=ES.esc,ST=ES.ST,TRY=ES.TRY;
const INT=[1,3,7,14,30],ROUND=10,CHK=15,PAIRS=6,TPASS=0.9;let DAILY=20;
const today=ES.today();
['ez','esa','ebooks'].forEach(k=>{if(!ST[k])ST[k]={}});
const DECKS={};
/* 🧩 단어 조각(엄마 12/9 「ly·ship처럼 쪼개기, 유용하게」): 카드 pt=[[조각,뜻]…], pr=결과, pg=[[붙는 조각,뜻,[같은 조각 단어…]]…] */
document.head.insertAdjacentHTML('beforeend','<style>.pt{margin:10px auto 0;max-width:560px;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--bs);text-align:center}'+
  '.ptr{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px}.pc{display:inline-flex;flex-direction:column;align-items:center;padding:4px 10px;background:#fff;border:1.5px solid var(--line);border-radius:10px;line-height:1.2}'+
  '.pc b{font-size:24px;color:var(--b)}.pc small{font-size:14px;color:var(--sub)}.pp{font-size:20px;color:var(--sub)}.pres{font-size:19px;color:var(--ink)}.pg{margin-top:6px;font-size:16px;color:var(--sub)}.pg b{color:var(--b)}.pg .en{color:var(--ink)}</style>');
function ptHtml(c){if(!c.pt)return '';
  return '<div class="pt"><div class="ptr">🧩 '+c.pt.map(x=>'<span class="pc"><b class="en">'+esc(x[0])+'</b>'+(x[1]?'<small>'+esc(x[1])+'</small>':'')+'</span>').join('<span class="pp">+</span>')+
    (c.pr?'<span class="pp">→</span><span class="pres">'+esc(c.pr)+'</span>':'')+'</div>'+
    (c.pg||[]).map(g=>'<div class="pg">같은 조각 <b class="en">'+esc(g[0])+'</b>('+esc(g[1])+'): <span class="en">'+g[2].map(esc).join(' · ')+'</span></div>').join('')+'</div>'}
async function deck(id){if(DECKS[id])return DECKS[id];if(!(window.WE_LIST||[]).includes(id))return null;
  try{await ES.load('e/'+id+'.enc.js?v='+(window.WE_V||1))}catch(e){return null}
  if(!await ES.unlock(window.WD_ENC))return null;DECKS[id]=window.WD;return window.WD}
const allCards=()=>Object.values(DECKS).flatMap(D=>D.cards.map(c=>Object.assign({b:D.id},c)));
const cardOf=(k,b)=>{const ds=b&&DECKS[b]?[DECKS[b]]:Object.values(DECKS);for(const D of ds){const c=D.cards.find(x=>x.k===k);if(c)return Object.assign({b:D.id},c)}return null};
/* 책 순서: 그림책 목차 쉬운 판 순서(EB_EASY) 중 덱 있는 책. 엄마 12/8 「6권부터」 */
const order=()=>{const L=window.WE_LIST||[];const E=(window.EB_EASY||[]).filter(id=>L.includes(id));return E.length?E.concat(L.filter(x=>!E.includes(x))):L};
const QP=new URLSearchParams(location.search).get('p');
function curBook(){const ids=order();if(QP&&ids.includes(QP)&&!(ST.ebooks[QP]&&ST.ebooks[QP].wd))return QP;return ids.find(id=>!(ST.ebooks[id]&&ST.ebooks[id].wd))||null}
const norm=t=>String(t).toLowerCase().replace(/[’']/g,"'").replace(/[^a-z' -]/g,'').replace(/\s+/g,' ').trim();
const learned=k=>!!ST.w[k];
const day=()=>{if(!ST.eday||ST.eday.d!==today)ST.eday={d:today,chk:0,n:0,keys:[],pass:false,pr:0};return ST.eday};
function dueKeys(){return Object.keys(ST.w).filter(k=>k.startsWith('e:')&&ST.w[k].st==='R'&&ST.w[k].due<=today)}
/* 그 책에서: 확인할 단어(쉬운 단어 + 앞 책에서 외운 책 단어 = 다시 만남) / 외울 단어 */
function chkList(D){return D.cards.filter(c=>{if(c.ty==='E')return !ST.ez[c.k]&&!learned(c.k);return learned(c.k)&&ST.w[c.k].b!==D.id&&!(ST.ez[c.k+'@'+D.id])})}
function learnList(D){return D.cards.filter(c=>!learned(c.k)&&(c.ty==='B'||ST.ez[c.k]==='pro'))}
function pairList(){return allCards().filter(c=>c.ty==='B'&&(c.syn||c.ant)&&ST.w[c.k]&&ST.w[c.k].at<today&&!ST.esa[c.k])}
const newLeft=()=>TRY?DAILY:Math.max(0,DAILY-day().n);
function head(t){return '<div class="top"><h1>📝 '+esc(t)+'</h1><div class="chips">'+(TRY?'<span class="tryb">👀 미리보기 · 기록 안 남아요</span>'+(skipQ()?'<button class="ic" id="skipTry" title="안 풀고 넘어가기" style="width:auto;padding:0 10px">⏭ 건너뛰기</button>':''):'')+
  '<a class="ic" href="./'+(TRY?'#try':'')+'" title="처음 화면">🏠</a><a class="ic" href="#mom" title="엄마">🔒</a></div></div>'}
/* 엄마 12/15 「모든 미리보기엔 건너뛰기」: 미리보기에서만, 지금 문제를 안 풀고 다음 문제로(기록 안 남음) */
function skipQ(){if(!TRY)return null;const Q={rev:ST.sess.r,chk:ST.sess.c,learn:ST.sess.e,re:ST.sess.x,pair:ST.sess.p,test:ST.sess.t}[V.m];return Q&&Q.q&&Q.q.length?Q:null}
document.addEventListener('click',e=>{if(!e.target.closest('#skipTry'))return;const Q=skipQ();if(!Q)return;Q.q.shift();V.ans=null;V.hold=null;render();scrollTo(0,0)});
function opts3(c,pool,field){const same=pool.filter(x=>x.k!==c.k&&x[field]!==c[field]&&x.w!==c.w);
  const pp=same.filter(x=>x.p===c.p);let pick=ES.shuffle(pp).slice(0,2);if(pick.length<2)pick=pick.concat(ES.shuffle(same.filter(x=>!pick.includes(x))).slice(0,2-pick.length));
  const seen=new Set([c[field]]);pick=pick.filter(x=>!seen.has(x[field])&&seen.add(x[field]));return ES.shuffle([c].concat(pick)).map(x=>x[field])}
/* 책 문장: 단어에 밑줄(뜻 볼 때) 또는 빈칸(철자 쓸 때, 글 속 모양이 단어와 같을 때만) */
function senHtml(c,blank){const s=c.s,h=c.h,i=s.toLowerCase().search(new RegExp('\\b'+h.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b'));
  if(i<0)return '';const can=blank&&h.toLowerCase()===c.sp.toLowerCase();
  const mid=can?'<span class="blank" style="font-size:inherit">'+h.replace(/[A-Za-z]/g,'_')+'</span>':blank?'<b>____</b>':'<u>'+esc(s.slice(i,i+h.length))+'</u>';
  return '<div class="wsen en" style="font-size:19px;color:var(--sub);margin-top:6px">'+esc(s.slice(0,i))+mid+esc(s.slice(i+h.length))+' <button class="b sm" data-say="'+esc(s)+'" style="padding:2px 10px;font-size:15px">🔊 문장</button></div>'+(blank?'<div class="lbl" style="margin-top:2px">'+esc(c.sk)+'</div>':'')}
/* 책 그림(엄마 12/9 「단어에 이미지」): 그 단어가 나온 책 문장의 그림 */
function picHtml(c,h){const D=DECKS[c.b],u=c.pic&&D&&D.pics&&D.pics[c.pic];return u?'<img src="'+u+'" alt="" style="display:block;margin:8px auto;max-width:100%;max-height:'+(h||200)+'px;border-radius:10px;object-fit:cover">':''}
/* 철자 칸(엄마 12/9 「첨 2번은 힌트 없이, 3번째는 고르고 쓰게, 암기를 위해서」 — 계단 방식):
   1·2번째 = 뜻·소리만 보고 혼자 쓰기(힌트 없음) → 두 번 다 틀리면 3번째 = 철자 3개 중 고르기 → 맞는 철자 보고 직접 쓰기.
   2번째에 맞히거나 3번째까지 간 단어는 「다시」 표시(내일 복습). A = {res, typed, tries, step, o, pick} */
function misspell(sp){const w=sp.toLowerCase(),out=new Set(),V='aeiou';let g=0;
  const add=x=>{if(x&&x!==w&&/[a-z]/.test(x))out.add(x)};
  while(out.size<6&&g++<60){const r=Math.random(),ch=[...w],i=Math.floor(Math.random()*ch.length);
    if(!/[a-z]/.test(ch[i]))continue;
    if(r<.3&&i<ch.length-1&&/[a-z]/.test(ch[i+1])&&ch[i]!==ch[i+1]){[ch[i],ch[i+1]]=[ch[i+1],ch[i]];add(ch.join(''))}
    else if(r<.55&&V.includes(ch[i])){ch[i]=V[(V.indexOf(ch[i])+1+Math.floor(Math.random()*4))%5];add(ch.join(''))}
    else if(r<.75&&ch.length>3){ch.splice(i,1);add(ch.join(''))}
    else{ch.splice(i,0,ch[i]);add(ch.join(''))}}
  return [...out].slice(0,2)}
/* 엄마 12/11 「틀리면 외우는 과정에 들어가야, 답을 맞춰야지(보고 베끼기 X)」:
   · 시험·복습·확인(A.mode='chk'): 혼자 2번 → 다 틀리면 정답만 보여 주고 틀림 → 끝난 뒤 🔁 다시 외우기(따라 쓰기→뜻→거꾸로→철자)로.
   · 외우기 철자(A.mode='learn'): 혼자 2번 → 고르기 → 잘 보기 → 가리고 혼자 쓰기(맞힐 때까지). */
function spellHtml(c,A,opt){A.tries=A.tries||0;A.step=A.step||'w';
  let h=picHtml(c,130)+'<div class="wko">'+esc(c.ko)+'</div><div class="wpos">'+esc(c.p)+'</div>'+senHtml(c,true);
  if(A.res==='ok')return h+'<input class="tin" disabled value="'+esc(A.typed||'')+'"><div class="msg ok">맞았어요! ✓'+(A.tries?' <span class="lbl">(내일 한 번 더)</span>':'')+'</div>';
  if(A.step==='pick'){
    h+='<div class="lbl" style="margin-top:8px">두 번 틀렸어요. 맞는 철자를 골라요.</div><div class="opts">'+A.o.map((o,i)=>'<button class="opt en'+(A.pick!=null?(o===c.sp?' ok':i===A.pick?' no':''):'')+'" data-sp="'+i+'">'+esc(o)+'</button>').join('')+'</div>';
    if(A.pick!=null)h+='<div class="nav"><button class="b p" id="tolook">외우기 ▶</button></div>';return h}
  if(A.step==='miss')return h+'<input class="tin" disabled value="'+esc(A.typed||'')+'"><div class="msg no">정답: <b class="en">'+esc(c.sp)+'</b> · 끝나고 🔁 다시 외워요</div><div class="nav"><button class="b p" id="cont">다음 ▶</button></div>';
  if(A.step==='look')return h+'<div class="wbig en">'+esc(c.sp)+'</div>'+ptHtml(c)+(A.bad?'<div class="msg no">틀렸어요: <span class="en">'+esc(A.typed)+'</span> · 다시 잘 봐요.</div>':'')+'<div class="lbl">잘 보고 외워요. 다음 화면에선 가려져요.</div><div class="nav"><button class="b" id="say">🔊 듣기</button><button class="b p" id="tohide">가리고 쓰기 ▶</button></div>';
  if(A.step==='hide')return h+'<div class="lbl" style="margin-top:8px">안 보고 혼자 써요.</div><input class="tin" id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="영어로 써요"><div class="nav"><button class="b" id="say">🔊 듣기</button><button class="b p" id="chk">확인</button></div>';
  h+=(A.tries?'<div class="msg no">틀렸어요: <span class="en">'+esc(A.typed)+'</span> · 한 번 더 혼자 써 봐요 (2번째)</div>':'')+
    '<input class="tin" id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="영어로 써요">'+
    '<div class="nav"><button class="b" id="say">🔊 듣기</button><button class="b p" id="chk">확인</button></div>';
  return h}
function bindSpell(c,A,done){const t=$('#tin'),on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  const chk=()=>{const v=t.value;if(!v.trim())return;const ok=norm(v)===norm(c.sp);
    A.typed=v;
    if(A.step==='hide'){if(ok){ES.say(c.sp);A.res='copied';done(false,true)}else{A.bad=1;A.step='look';render()}return}
    if(ok){A.res='ok';ES.say(c.sp);render();setTimeout(()=>done(true,A.tries>0),800);return}
    A.tries++;if(A.tries>=2){if(A.mode==='learn'){A.step='pick';A.o=ES.shuffle([c.sp,...misspell(c.sp)])}else{A.step='miss';ES.say(c.sp)}}render()};
  if(t){t.focus();t.onkeydown=e=>{if(e.key==='Enter')chk()}}
  document.querySelectorAll('[data-sp]').forEach(e=>e.onclick=()=>{if(A.pick!=null)return;A.pick=+e.dataset.sp;ES.say(c.sp);render()});
  on('#tolook',()=>{A.step='look';render()});on('#tohide',()=>{A.step='hide';render()});on('#cont',()=>done(false));on('#chk',chk);on('#say',()=>ES.say(c.sp))}
/* 뜻 고르기 칸(공통) */
function meanHtml(c,A){return '<div class="wbig en">'+esc(c.w)+'</div><div class="wpos">'+esc(c.p)+'</div>'+senHtml(c)+
  '<div class="opts">'+A.o.map((o,i)=>'<button class="opt'+(A.pick!=null?(o===c.ko?' ok':i===A.pick?' no':''):'')+'" data-o="'+i+'">'+esc(o)+'</button>').join('')+'</div>'+
  (A.pick!=null&&A.o[A.pick]!==c.ko?'<div class="msg no">정답: <b>'+esc(c.ko)+'</b></div>'+ptHtml(c)+'<div class="nav"><button class="b p" id="cont">다음 ▶</button></div>':'')}
function bindMean(c,A,done){document.querySelectorAll('[data-o]').forEach(e=>e.onclick=()=>{if(A.pick!=null)return;A.pick=+e.dataset.o;const ok=A.o[A.pick]===c.ko;render();
  if(ok){ES.say(c.w);setTimeout(()=>done(true),650)}});const n=$('#cont');if(n)n.onclick=()=>done(false)}
const poolFor=c=>allCards();
/* 영어 고르기 칸(한→영: 우리말 보고 / 영→영: 영어 뜻풀이 보고). 엄마 12/11 「영한·한영·영영 섞어서」 */
const defOf=c=>(window.WE_DEF||{})[String(c.w).toLowerCase()]||'';
function wordHtml(c,A){const q=A.md==='D'?'<div class="lbl">영어 뜻풀이를 읽고 단어를 골라요.</div><div class="wko en" style="font-size:24px;line-height:1.4">'+esc(defOf(c))+'</div>':'<div class="wko">'+esc(c.ko)+'</div>';
  return q+'<div class="wpos">'+esc(c.p)+'</div><div class="opts">'+A.o.map((o,i)=>'<button class="opt en'+(A.pick!=null?(o===c.w?' ok':i===A.pick?' no':''):'')+'" data-o="'+i+'">'+esc(o)+'</button>').join('')+'</div>'+
    (A.pick!=null&&A.o[A.pick]!==c.w?'<div class="msg no">정답: <b class="en">'+esc(c.w)+'</b> · '+esc(c.ko)+'</div><div class="nav"><button class="b p" id="cont">다음 ▶</button></div>':'')}
function bindWord(c,A,done){document.querySelectorAll('[data-o]').forEach(e=>e.onclick=()=>{if(A.pick!=null)return;A.pick=+e.dataset.o;const ok=A.o[A.pick]===c.w;render();
  if(ok){ES.say(c.w);setTimeout(()=>done(true),650)}});const n=$('#cont');if(n)n.onclick=()=>done(false)}
const qHtml=(c,A)=>A.md==='M'?meanHtml(c,A):A.md==='S'?spellHtml(c,A):wordHtml(c,A);
const qBind=(c,A,done)=>A.md==='M'?bindMean(c,A,done):A.md==='S'?bindSpell(c,A,done):bindWord(c,A,done);
function newAns(k,md,c,mode){if(md==='M')return {k,md,o:opts3(c,poolFor(c),'ko'),pick:null};if(md==='R'||md==='D')return {k,md,o:opts3(c,poolFor(c),'w'),pick:null};return {k,md,res:null,tries:0,step:'w',mode:mode||'chk'}}

let V={m:'home'};
/* 엄마 12/9 「소리도」: 🔊 문장 버튼(책 문장 읽어 주기) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-say]');if(b)ES.say(b.dataset.say,.8)});
function render(){({home,rev:revView,chk:chkView,learn:learnView,re:learnView,pair:pairView,test:testView,end:endView})[V.m]()}

/* ── 첫 화면 ── */
const GO_RE=()=>{V={m:'re',ans:null};render()};
async function home(){const due=dueKeys();const nb=curBook();let D=null;if(nb)D=await deck(nb);
  for(const b of [...new Set(due.map(k=>ST.w[k].b))])await deck(b);
  const d=day();const cl=D?chkList(D):[],ll=D?learnList(D):[];const pl=pairList();
  /* 첫 화면 짧게(엄마 12/9 「너무 길어」): 지금 할 단계 하나만 크게, 나머지는 위 칩(✓·눌러서 가기) */
  let h=head('영어 단어')+'<div class="main"><div class="card">';
  h+='<div class="lbl">외운 책 단어 <b>'+Object.keys(ST.w).filter(k=>k.startsWith('e:')).length+'</b>개'+(nb?' · 지금 책: <b>'+esc(ES.titleOf(nb))+'</b>':'')+'</div>';
  const revDone=!due.length,gate=revDone||TRY;
  const chkN=D?Math.min(cl.length,TRY?CHK:Math.max(0,CHK-d.chk)):0;
  const S0=ST.sess.e&&ST.sess.e.b===nb?ST.sess.e:null;const nl=newLeft();const canL=!!(D&&ll.length&&(nl||S0));
  const pn=Math.min(pl.length,Math.max(0,PAIRS-d.pr));const tk=d.keys.length;
  const ST5=[
    ...(ST.sess.x?[{id:'re',n:'🔁',t:'틀린 단어',go:true,info:'틀린 단어 <b>'+ST.sess.x.round.length+'</b>개 · 다시 외우기',btn:'이어서 ▶'}]:[]),
    {id:'rev',n:'①',t:'복습',go:due.length>0,info:'다시 볼 단어 <b>'+due.length+'</b>개',btn:'복습 시작 ▶'},
    {id:'chk',n:'②',t:'쉬운 단어',go:chkN>0&&gate,info:'쉬운 단어 <b>'+chkN+'</b>개 · 뜻 1번 + 철자 1번',btn:'확인 시작 ▶'},
    {id:'learn',n:'③',t:'책 단어',go:canL&&gate,info:'오늘 외울 단어 <b>'+(S0?S0.q.length:Math.min(ll.length,nl))+'</b>개 · 한 번에',btn:S0?'이어서 ▶':'시작 ▶'},
    {id:'pair',n:'④',t:'짝 카드',go:pn>0,info:'비슷한 말 · 반대말 <b>'+pn+'</b>개',btn:'짝 카드 ▶'},
    {id:'test',n:'⑤',t:'시험',go:tk>0&&!d.pass,info:'오늘 외운 <b>'+tk+'</b>개 · 뜻 + 철자 · 90점 통과',btn:'📝 시험 ▶'}];
  const done={re:false,rev:revDone,chk:!!D&&!chkN,learn:!!D&&!canL,pair:d.pr>0&&!pn,test:!!d.pass};
  const now=ST5.find(x=>x.go);
  h+='<div style="display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 4px">'+ST5.map(x=>'<button class="chip'+(now&&x.id===now.id?' on':done[x.id]?' done':'')+'" data-go="'+x.id+'"'+(x.go&&!(now&&x.id===now.id)?'':' disabled')+'>'+x.n+' '+x.t+(done[x.id]&&!(now&&x.id===now.id)?' ✓':'')+'</button>').join('')+'</div>';
  if(now)h+='<h2 style="font:400 28px \'Do Hyeon\';color:var(--b);margin:16px 0 6px">'+now.n+' '+now.t+'</h2><div style="font-size:20px">'+now.info+'</div><div class="nav"><button class="b p" id="go-'+now.id+'">'+now.btn+'</button></div>';
  else h+='<div class="msg ok" style="font-size:22px;margin-top:14px">'+(!D?'다음 책은 준비 중이에요.':d.pass?'오늘 공부 끝! 🎉 내일 만나요.':'오늘 할 것 다 했어요 ✓ 내일 이어서')+'</div>';
  /* 목차 */
  const ids=order();
  h+='<details style="margin-top:22px"><summary style="font:400 20px \'Do Hyeon\';color:var(--sub);cursor:pointer">📚 책 목차</summary><div class="toc">'+ids.map(id=>{const b=ST.ebooks[id]||{},nm=esc(ES.titleOf(id));
    return '<a class="ti'+(b.wd?' done':'')+(id===nb?' cur':'')+'" href="?p='+id+(TRY?'#try':'')+'"><span>'+nm+'</span>'+(b.wd?'<span class="tk">단어 ✓</span>':id===nb?'<span class="tk now">지금</span>':'')+'</a>'}).join('')+'</div></details>';
  h+='</div></div>';$('#app').innerHTML=h;
  const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  on('#go-re',GO_RE);on('#go-rev',startRev);on('#go-chk',()=>startChk(nb));on('#go-learn',()=>startLearn(nb));on('#go-pair',startPair);on('#go-test',()=>startTest());
  const GO={re:()=>{V={m:'re',ans:null};render()},rev:startRev,chk:()=>startChk(nb),learn:()=>startLearn(nb),pair:startPair,test:()=>startTest()};document.querySelectorAll('[data-go]').forEach(e=>e.onclick=()=>{if(!e.disabled)GO[e.dataset.go]()})}

/* ── ① 복습: 뜻 → 철자. 한 번에 다 맞히면(힌트 없이) 다음 간격, 아니면 1일부터 ── */
async function startRev(){const ks=dueKeys();for(const b of [...new Set(ks.map(k=>ST.w[k].b))])await deck(b);
  const ok=ks.filter(k=>cardOf(k));ST.sess.r={q:ok.map(k=>['M',k]).concat(ES.shuffle(ok).map(k=>['S',k])),fail:{},keys:ok,tot:ok.length*2};ES.save();V={m:'rev'};render()}
function revView(){const R=ST.sess.r;if(!R||!R.q.length){if(R){const f=Object.keys(R.miss||{});applyRev();if(f.length)return startRe(f,'rev')}V={m:'home'};return render()}
  const [md,k]=R.q[0],c=cardOf(k,ST.w[k]&&ST.w[k].b);if(!c){R.q.shift();return revView()}
  if(!V.ans||V.ans.k!==k||V.ans.md!==md)V.ans=newAns(k,md,c);const A=V.ans;
  $('#app').innerHTML=head('① 오늘 복습')+'<div class="main"><div class="card"><div class="prog"><i style="width:'+Math.round(100*(R.tot-R.q.length)/Math.max(1,R.tot))+'%"></i></div><div class="lbl">'+(md==='M'?'뜻 고르기':'철자')+' · 남은 '+R.q.length+'</div><div class="wc">'+(md==='M'?meanHtml(c,A):spellHtml(c,A))+'</div></div></div>';
  const done=(ok,hint)=>{ES.log({k:'erev',c:k,s:md,ok:ok?1:0,h:hint?1:0});R.q.shift();if(!ok||hint)R.fail[k]=1;if(!ok)(R.miss=R.miss||{})[k]=1;ES.save();V.ans=null;render()};
  md==='M'?bindMean(c,A,done):bindSpell(c,A,done)}
function applyRev(){const R=ST.sess.r;(R.keys||[]).forEach(k=>{const w=ST.w[k];if(!w)return;if(R.fail[k]){w.lv=0;w.wr=(w.wr||0)+1;w.due=ES.addDays(today,INT[0])}else{w.lv=(w.lv||0)+1;if(w.lv>=INT.length){w.st='G';w.g=today}else w.due=ES.addDays(today,INT[w.lv])}});
  ES.log({k:'erevend',n:(R.keys||[]).length,f:Object.keys(R.fail).length});ST.sess.r=null;ES.save()}

/* ── ② 쉬운 단어 확인: 뜻 1번 → 철자 1번 ── */
async function startChk(id){const D=await deck(id);const lim=TRY?CHK:Math.max(0,CHK-day().chk);const ks=chkList(D).slice(0,lim).map(c=>c.k);
  if(!ks.length){V={m:'home'};return render()}ST.sess.c={b:id,q:ks.map(k=>['M',k]),bad:{},hint:{},tot:ks.length,done:0};ES.save();V={m:'chk'};render()}
function chkView(){const C=ST.sess.c;if(!C||!C.q.length){const re=C?Object.keys(C.bad):[];ST.sess.c=null;ES.save();if(re.length)return startRe(re,'chk',C.b);V={m:'home'};return render()}
  const [md,k]=C.q[0],c=cardOf(k,C.b),again=c.ty==='B';
  if(!V.ans||V.ans.k!==k||V.ans.md!==md)V.ans=newAns(k,md,c);const A=V.ans;
  $('#app').innerHTML=head('② 쉬운 단어 확인')+'<div class="main"><div class="card"><div class="prog"><i style="width:'+Math.round(100*C.done/Math.max(1,C.tot))+'%"></i></div><div class="lbl">'+(C.done+1)+' / '+C.tot+' · '+(md==='M'?'뜻 고르기':'철자')+(again?' · <span class="tag">다시 만났어요</span>':'')+'</div><div class="wc">'+(md==='M'?meanHtml(c,A):spellHtml(c,A))+'</div></div></div>';
  const done=(ok,hint)=>{ES.log({k:'echk',c:k,s:md,ok:ok?1:0,h:hint?1:0,b:C.b});C.q.shift();V.ans=null;
    if(!ok)C.bad[k]=1;if(hint)C.hint[k]=1;
    if(md==='M'&&ok)C.q.unshift(['S',k]);   /* 뜻 맞으면 바로 철자 */
    else finish(k);
    ES.save();render()};
  function finish(k){const c=cardOf(k,C.b);C.done++;day().chk++;
    if(c.ty==='B'){const key=k+'@'+C.b;if(C.bad[k]){ST.ez[key]='pro';const w=ST.w[k];w.lv=0;w.wr=(w.wr||0)+1;w.due=ES.addDays(today,INT[0])}else{ST.ez[key]=C.hint[k]?'hint':'ok';if(C.hint[k]){const w=ST.w[k];w.lv=0;w.due=ES.addDays(today,INT[0])}}return}
    if(C.bad[k])ST.ez[k]='pro';               /* 틀림 → ③ 책 단어처럼 외우기 */
    else if(C.hint[k]){ST.ez[k]='hint';ST.w[k]={b:C.b,lv:0,due:ES.addDays(today,INT[0]),st:'R',at:today,wr:0,ez:1}}
    else ST.ez[k]='ok'}
  md==='M'?bindMean(c,A,done):bindSpell(c,A,done)}

/* ── ③ 책 단어 외우기(오늘 몫 한 판): A 보며 따라 쓰기 → M 뜻 → R 거꾸로 → S 철자. 처음에 뜻 맞히면 단계마다 1번, 아니면 2번 연속 ── */
const STG={A:'보며 따라 쓰기',M:'뜻 고르기',R:'거꾸로 고르기',S:'철자'},SO=['A','M','R','S'];
async function startLearn(id){const D=await deck(id);let S=ST.sess.e&&ST.sess.e.b===id?ST.sess.e:null;
  if(!S||!S.round||!S.round.length){const left=learnList(D).map(c=>c.k);if(!left.length){return checkBookDone(id)}
    const lim=newLeft();/* 엄마 12/9 「10개씩 끊지 말고 한 번에」: 오늘 몫 전부 한 판 */if(!lim){V={m:'home'};return render()}
    const rk=left.slice(0,lim);S=ST.sess.e={b:id,round:rk,stage:'A',q:rk.slice(),st:{},kn:{},seen:{}};ES.save()}
  V={m:'learn'};render()}
const LS=()=>V.m==='re'?ST.sess.x:ST.sess.e;
function setStage(sg){const S=LS();S.stage=sg;S.st={};S.q=ES.shuffle(S.round);V.ans=null;V.hold=null;ES.save();render()}
function learnView(){const S=LS();if(!S){V={m:'home'};return render()}
  const k=V.hold||S.q[0];if(!k){const i=SO.indexOf(S.stage);if(i<SO.length-1)return setStage(SO[i+1]);return endRound()}
  const c=cardOf(k,(S.bk&&S.bk[k])||S.b);if(!c){S.q.shift();S.round=S.round.filter(x=>x!==k);ES.save();return learnView()}
  let h=head(S.re?'🔁 틀린 단어 다시 외우기':ES.titleOf(S.b)+' · ③ 책 단어')+'<div class="main"><div class="card"><div class="lbl">'+SO.map(x=>'<span class="chip'+(x===S.stage?' on':SO.indexOf(x)<SO.indexOf(S.stage)?' done':'')+'">'+STG[x]+'</span>').join(' ')+'</div><div class="lbl">이번 판 '+S.round.length+'장 · 남은 카드 '+S.q.length+'</div><div class="wc">';
  if(S.stage==='A'){h+=picHtml(c,220)+'<div class="wbig en">'+esc(c.w)+'</div><div class="wpos">'+esc(c.p)+(S.re||c.ty==='E'?' <span class="tag">틀린 단어</span>':'')+'</div><div class="wko" style="margin-top:6px">'+esc(c.ko)+'</div>'+ptHtml(c)+senHtml(c)+
      (c.der&&c.der.length?'<details style="margin-top:8px"><summary class="lbl">더 보기 (같은 집안 말)</summary>'+c.der.map(x=>'<div><b class="en">'+esc(x[0])+'</b> <span class="lbl">'+esc(x[1])+'</span> '+esc(x[2])+'</div>').join('')+'</details>':'')+
      '<div class="lbl" style="margin-top:10px">보면서 한 번 써 봐요.</div><input class="tin" id="cp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+esc(c.sp)+'"><div class="msg ok" id="cpok" style="display:none">잘 썼어요 ✓</div>'+
      '<div class="nav"><button class="b" id="say">🔊 듣기</button><button class="b p" id="nx" disabled style="opacity:.4">외웠어요 ▶</button></div>'}
  else if(S.stage==='R'){if(!V.ans||V.ans.k!==k||V.ans.md!=='R')V.ans={k,md:'R',o:opts3(c,poolFor(c),'w'),pick:null};const A=V.ans;
    h+='<div class="wko">'+esc(c.ko)+'</div><div class="wpos">'+esc(c.p)+'</div><div class="opts">'+A.o.map((o,i)=>'<button class="opt en'+(A.pick!=null?(o===c.w?' ok':i===A.pick?' no':''):'')+'" data-o="'+i+'">'+esc(o)+'</button>').join('')+'</div>'+
      (A.pick!=null&&A.o[A.pick]!==c.w?'<div class="msg no">정답: <b class="en">'+esc(c.w)+'</b></div><div class="nav"><button class="b p" id="cont">다음 ▶</button></div>':'')}
  else{const md=S.stage==='M'?'M':'S';if(!V.ans||V.ans.k!==k||V.ans.md!==md)V.ans=newAns(k,md,c,'learn');h+=md==='M'?meanHtml(c,V.ans):spellHtml(c,V.ans)}
  h+='</div>'+(TRY?'<div class="nav"><button class="b sm" id="skip">미리보기: 이 단계 건너뛰기 ▶</button></div>':'')+'</div></div>';$('#app').innerHTML=h;
  const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};on('#skip',()=>{const i=SO.indexOf(S.stage);i<SO.length-1?setStage(SO[i+1]):endRound()});
  const answer=(ok,hint)=>{const first=!S.seen[S.stage+k];S.seen[S.stage+k]=1;if(S.stage==='M'&&first&&ok)S.kn[k]=1;if(!ok||hint)delete S.kn[k];
    ES.log({k:'eq',c:k,s:S.stage,ok:ok?1:0,f:first?1:0,h:hint?1:0});S.q.shift();
    if(ok&&!hint){S.st[k]=(S.st[k]||0)+1;if(S.st[k]<(S.kn[k]?1:2))S.q.splice(Math.min(S.q.length,3),0,k)}
    else{S.st[k]=0;S.q.splice(Math.min(S.q.length,3),0,k)}V.ans=null;V.hold=null;ES.save();render()};
  if(S.stage==='A'){ES.say(c.w);on('#say',()=>ES.say(c.w));const cp=$('#cp'),nx=$('#nx');const g=()=>{const y=norm(cp.value)===norm(c.sp);nx.disabled=!y;nx.style.opacity=y?1:.4;$('#cpok').style.display=y?'':'none';return y};
    cp.focus();cp.oninput=g;cp.onkeydown=e=>{if(e.key==='Enter'&&g())nx.click()};on('#nx',()=>{if(!g())return;S.q.shift();ES.save();render()});return}
  if(S.stage==='R'){const A=V.ans;document.querySelectorAll('[data-o]').forEach(e=>e.onclick=()=>{if(A.pick!=null)return;A.pick=+e.dataset.o;const ok=A.o[A.pick]===c.w;render();if(ok){ES.say(c.w);setTimeout(()=>answer(true),650)}else V.hold=k});on('#cont',()=>answer(false));return}
  if(S.stage==='M')return bindMean(c,V.ans,ok=>{if(!ok)V.hold=null;answer(ok)});
  bindSpell(c,V.ans,(ok,hint)=>answer(ok,hint))}
function endRound(){if(V.m==='re')return endRe();const S=ST.sess.e;S.round.forEach(k=>{if(!ST.w[k])ST.w[k]={b:S.b,lv:0,due:ES.addDays(today,INT[0]),st:'R',at:today,wr:0}});
  ES.log({k:'eround',b:S.b,n:S.round.length,kn:Object.keys(S.kn).length});
  {const d=day();d.n+=S.round.length;d.keys=d.keys.concat(S.round);d.pass=false}
  ST.sess.e=null;ES.save();const D=DECKS[S.b];
  if(!learnList(D).length)return checkBookDone(S.b);
  if(newLeft())return startLearn(S.b);
  V={m:'home'};render()}
/* ── 🔁 틀린 단어 다시 외우기(엄마 12/11): 복습·확인·시험에서 틀린 단어 → 바로 ③과 같은 과정(따라 쓰기→뜻→거꾸로→철자) → 내일 복습 ── */
function startRe(keys,from,b0){keys=[...new Set(keys)].filter(k=>cardOf(k,(ST.w[k]||{}).b||b0));if(!keys.length){V={m:'home'};return render()}
  const bk={};keys.forEach(k=>bk[k]=(ST.w[k]&&ST.w[k].b)||b0);
  ST.sess.x={re:1,from,b:bk[keys[0]],bk,round:keys,stage:'A',q:keys.slice(),st:{},kn:{},seen:{}};ES.save();V={m:'re',ans:null};render()}
function endRe(){const S=ST.sess.x;const d=day();
  S.round.forEach(k=>{const w=ST.w[k];if(w){w.lv=0;w.st='R';w.due=ES.addDays(today,INT[0])}
    else{ST.w[k]={b:S.bk[k],lv:0,due:ES.addDays(today,INT[0]),st:'R',at:today,wr:1};if(!d.keys.includes(k)){d.keys.push(k);d.pass=false}}});
  ES.log({k:'ere',n:S.round.length,f:S.from});ST.sess.x=null;ES.save();
  if(S.from==='test'&&ST.sess.t&&ST.sess.t.wait){const w=ST.sess.t.wait;ST.sess.t=null;w.retry=true;return startTest(w)}
  V={m:'home'};render()}
function checkBookDone(id){const D=DECKS[id];if(!learnList(D).length&&!chkList(D).length){ST.ebooks[id]=Object.assign({},ST.ebooks[id],{wd:today});ES.log({k:'ebook',b:id});ES.save();V={m:'end',b:id};return render()}
  V={m:'home'};render()}
function endView(){$('#app').innerHTML=head('책 단어 끝')+'<div class="main"><div class="card"><div class="wc"><div class="wko">'+esc(ES.titleOf(V.b))+' 단어 끝! 🎉</div><div class="lbl">'+(day().keys.length&&!day().pass?'오늘의 시험을 보고 끝내요.':'내일은 다음 책 단어예요.')+'</div><div class="nav">'+(day().keys.length&&!day().pass?'<button class="b p" id="go-test">📝 오늘의 시험 ▶</button>':'')+'<a class="b" style="text-decoration:none" href="./'+(TRY?'#try':'')+'">처음 화면</a></div></div></div></div>';
  const t=$('#go-test');if(t)t.onclick=()=>startTest()}

/* ── ④ 짝 카드: 짝을 보고 → 3개 중 고르기 ── */
function startPair(){const d=day();const L=pairList().slice(0,TRY?PAIRS:Math.max(0,PAIRS-d.pr));if(!L.length)return;
  const q=[];L.forEach(c=>{if(c.syn)q.push([c.k,'syn']);if(c.ant)q.push([c.k,'ant'])});ST.sess.p={q:q.map(x=>[x[0],x[1],'see']).concat(ES.shuffle(q).map(x=>[x[0],x[1],'ask'])),keys:L.map(c=>c.k),tot:q.length*2};ES.save();V={m:'pair'};render()}
function pairView(){const P=ST.sess.p;if(!P||!P.q.length){if(P){P.keys.forEach(k=>ST.esa[k]=today);day().pr+=P.keys.length;ST.sess.p=null;ES.save()}V={m:'home'};return render()}
  const [k,ty,md]=P.q[0],c=cardOf(k),pr=c[ty],nm=ty==='syn'?'비슷한 말':'반대말',sym=ty==='syn'?'≈':'↔';
  let h=head('④ 짝 카드')+'<div class="main"><div class="card"><div class="prog"><i style="width:'+Math.round(100*(P.tot-P.q.length)/Math.max(1,P.tot))+'%"></i></div><div class="wc">';
  if(md==='see'){h+='<div class="lbl">'+nm+'</div><div class="wbig en">'+esc(c.w)+' <span style="color:var(--b)">'+sym+'</span> '+esc(pr[0])+'</div><div class="wko">'+esc(c.ko)+'  '+sym+'  '+esc(pr[1])+'</div><div class="nav"><button class="b" id="say">🔊 듣기</button><button class="b p" id="nx">다음 ▶</button></div>'}
  else{if(!V.ans||V.ans.k!==k+ty){const others=allCards().filter(x=>x.w!==c.w&&x.w!==pr[0]&&x.ty==='B').map(x=>x.w);V.ans={k:k+ty,o:ES.shuffle([pr[0]].concat(ES.shuffle(others).slice(0,2))),pick:null}}const A=V.ans;
    h+='<div class="wko"><b class="en">'+esc(c.w)+'</b> 의 '+nm+'은?</div><div class="opts">'+A.o.map((o,i)=>'<button class="opt en'+(A.pick!=null?(o===pr[0]?' ok':i===A.pick?' no':''):'')+'" data-o="'+i+'">'+esc(o)+'</button>').join('')+'</div>'+
      (A.pick!=null&&A.o[A.pick]!==pr[0]?'<div class="msg no">정답: <b class="en">'+esc(pr[0])+'</b> ('+esc(pr[1])+')</div><div class="nav"><button class="b p" id="cont">다음 ▶</button></div>':'')}
  h+='</div></div></div>';$('#app').innerHTML=h;const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  const next=ok=>{ES.log({k:'epair',c:k,t:ty,ok:ok?1:0});P.q.shift();if(md==='ask'&&!ok)P.q.splice(Math.min(P.q.length,2),0,[k,ty,'ask']);V.ans=null;ES.save();render()};
  if(md==='see'){on('#say',()=>ES.say(c.w+', '+pr[0]));on('#nx',()=>{P.q.shift();ES.save();render()});return}
  const A=V.ans;document.querySelectorAll('[data-o]').forEach(e=>e.onclick=()=>{if(A.pick!=null)return;A.pick=+e.dataset.o;const ok=A.o[A.pick]===pr[0];render();if(ok){ES.say(pr[0]);setTimeout(()=>next(true),650)}});on('#cont',()=>next(false))}

/* ── ⑤ 오늘의 시험: 단어마다 문제 1개(영→한 · 한→영 · 영→영 섞어서, 엄마 12/11) → 철자 1번(모든 단어). 둘 다 맞아야 그 단어 맞음.
   90점 넘으면 통과. 틀린 단어는 🔁 다시 외우기 → (통과 못 했으면) 틀린 것만 다시 시험 ── */
const TQ=['M','R','D'],TQN={M:'영어 → 우리말',R:'우리말 → 영어',D:'영어 뜻풀이 → 영어',S:'철자'};
async function startTest(keys){const d=day();keys=keys||(TRY&&!d.keys.length?Object.keys(ST.w):d.keys);for(const b of [...new Set(keys.map(k=>(ST.w[k]||{}).b).filter(Boolean))])await deck(b);
  const ks=ES.shuffle(keys.filter(k=>cardOf(k)));if(!ks.length)return;
  const off=Math.floor(Math.random()*3);
  ST.sess.t={q:ks.map((k,i)=>{let t=TQ[(i+off)%3];if(t==='D'&&!defOf(cardOf(k)))t=i%2?'M':'R';return [t,k]}),tot:ks.length,wrong:{},hint:{},retry:!!keys.retry,ph:'q'};ES.save();V={m:'test'};render()}
function testView(){const T=ST.sess.t;if(!T){V={m:'home'};return render()}
  let h=head('⑤ 오늘의 시험')+'<div class="main"><div class="card">';
  if(!T.q.length){const bad=Object.keys(T.wrong),ok=T.tot-bad.length,pct=Math.round(100*ok/Math.max(1,T.tot)),pass=T.retry?!bad.length:ok/Math.max(1,T.tot)>=TPASS;
    const first=!T.done;T.done=1;if(!TRY&&first)ES.log({k:'etest',ok,n:T.tot,pass:pass?1:0,re:T.retry?1:0});
    if(pass&&!bad.length){day().pass=true;ST.sess.t=null;ES.save();
      Object.keys(T.hint).forEach(k=>{const w=ST.w[k];if(w)w.due=ES.addDays(today,1)});
      h+='<div class="wc"><div class="wko">통과! 🎉</div><div style="font-size:22px">'+ok+' / '+T.tot+' ('+pct+'점)</div><div class="lbl">내일 복습에서 만나요.</div><div class="nav"><a class="b p" style="text-decoration:none" href="./'+(TRY?'#try':'')+'">처음 화면</a></div></div>'}
    else{if(pass){day().pass=true;T.wait=null}else T.wait=bad;
      h+='<div class="wc"><div class="wko">'+ok+' / '+T.tot+' ('+pct+'점)'+(pass?' 통과! 🎉':'')+'</div><div class="lbl">'+(pass?'틀린 단어는 지금 다시 외워요.':(T.retry?'틀린 단어를 다 맞혀야 통과예요.':'90점이 넘어야 통과예요.')+' 틀린 단어를 다시 외우고, 틀린 것만 다시 시험 봐요.')+'</div>'+
      bad.map(k=>{const c=cardOf(k);first&&ST.w[k]&&(ST.w[k].wr=(ST.w[k].wr||0)+1);return '<div class="grp"><b class="en">'+esc(c.w)+'</b> <span class="lbl">'+esc(c.p)+'</span> · <span style="font-size:20px">'+esc(c.ko)+'</span></div>'}).join('')+
      '<div class="nav"><button class="b p" id="re">🔁 틀린 단어 다시 외우기 ▶</button></div></div>';ES.save()}
    h+='</div></div>';$('#app').innerHTML=h;const r=$('#re');if(r)r.onclick=()=>{if(!T.wait)ST.sess.t=null;startRe(bad,'test')};return}
  const [md,k]=T.q[0],c=cardOf(k);if(!V.ans||V.ans.k!==k||V.ans.md!==md)V.ans=newAns(k,md,c);const A=V.ans;const n=T.tot-T.q.filter(x=>x[0]!=='S').length;
  h+='<div class="prog"><i style="width:'+Math.round(100*n/Math.max(1,T.tot))+'%"></i></div><div class="lbl">'+(T.retry?'다시 시험':'오늘의 시험')+' · '+TQN[md]+' · '+Math.min(T.tot,n+(md!=='S'?1:0))+' / '+T.tot+'</div><div class="wc">'+qHtml(c,A)+'</div></div></div>';
  $('#app').innerHTML=h;
  const done=(ok,hint)=>{ES.log({k:'etq',c:k,s:md,ok:ok?1:0,h:hint?1:0});T.q.shift();V.ans=null;if(hint)T.hint[k]=1;
    if(!ok||hint)T.wrong[k]=1;if(md!=='S')T.q.unshift(['S',k]);ES.save();render()};
  qBind(c,A,done)}

/* ── 📊 엄마 리포트 ── */
async function momView(){let D;try{D=await ES.readAll(ES.SIHUN)}catch(e){ES.box('<div>기록을 못 읽었어요.</div>');return}
  for(const id of window.WE_LIST||[])await deck(id);
  const W=Object.entries(D.w||{}).filter(([k])=>k.startsWith('e:')),ez=D.ez||{},log=D.log||[];
  const pro=Object.entries(ez).filter(([,v])=>v==='pro').map(([k])=>k.split('@')[0]);
  const hard=W.filter(([,x])=>x.wr>0).sort((a,b)=>b[1].wr-a[1].wr).slice(0,30);
  const byDay={};log.forEach(r=>{if(!/^e/.test(r.k))return;const o=byDay[r.d]=byDay[r.d]||{nw:0,ck:[0,0],sp:[0,0],rv:[0,0],t:''};
    if(r.k==='eround')o.nw+=r.n;if(r.k==='echk'&&r.s==='S')o.ck[1]++,o.ck[0]+=r.ok&&!r.h?1:0;if(r.k==='eq'&&r.s==='S'&&r.f)o.sp[1]++,o.sp[0]+=r.ok&&!r.h?1:0;if(r.k==='erev'&&r.s==='S')o.rv[1]++,o.rv[0]+=r.ok&&!r.h?1:0;if(r.k==='etest')o.t=r.ok+'/'+r.n+(r.pass?' 통과':'')});
  const wd=k=>{const c=cardOf(k)||{w:k.slice(2),ko:''};return '<b class="en">'+esc(c.w)+'</b> '+esc(c.ko)};
  $('#app').innerHTML='<div class="mom card" style="margin:20px auto;max-width:980px"><h2 style="font:400 28px \'Do Hyeon\';color:var(--b);margin:0">📊 영어 단어 리포트 (쉬운 판)</h2>'+
   '<div style="font-size:19px;margin-top:8px">외운 단어 <b>'+W.length+'</b>개 · 졸업 <b>'+W.filter(([,x])=>x.st==='G').length+'</b> · 쉬운 단어 확인 통과 <b>'+Object.values(ez).filter(v=>v==='ok').length+'</b></div>'+
   '<h3>단어 끝낸 책</h3><div>'+(Object.entries(D.ebooks||{}).filter(([,x])=>x.wd).map(([id,x])=>esc(ES.titleOf(id))+' ('+x.wd+')').join(' · ')||'아직 없어요')+'</div>'+
   '<h3>쉬운 단어인데 몰랐던 것 ('+pro.length+')</h3><div>'+(pro.map(wd).join(' · ')||'<span class="lbl">없어요</span>')+'</div>'+
   '<h3>자주 틀린 단어</h3>'+(hard.length?'<table><tr><th>단어</th><th>틀린 횟수</th><th>다음 복습</th></tr>'+hard.map(([k,x])=>'<tr><td>'+wd(k)+'</td><td>'+x.wr+'</td><td>'+(x.due||'')+'</td></tr>').join('')+'</table>':'<div class="lbl">아직 없어요</div>')+
   '<h3>날짜별</h3><table><tr><th>날짜</th><th>새로 외운 책 단어</th><th>쉬운 단어 철자(힌트 없이)</th><th>책 단어 철자 첫 시도</th><th>복습 철자</th><th>오늘의 시험</th></tr>'+Object.keys(byDay).sort().reverse().map(d=>{const o=byDay[d];return '<tr><td>'+d+'</td><td>'+o.nw+'</td><td>'+o.ck[0]+' / '+o.ck[1]+'</td><td>'+o.sp[0]+' / '+o.sp[1]+'</td><td>'+o.rv[0]+' / '+o.rv[1]+'</td><td>'+o.t+'</td></tr>'}).join('')+'</table>'+
   '<div class="nav"><a class="b" style="text-decoration:none" href="./">닫기</a></div></div>'}

/* ── 시작 ── */
(async()=>{await ES.login('영어 단어');
  if(ES.MOMH){ES.pinGate('영어 단어 리포트',momView);return}
  if(ES.TRYH&&!ES.TRY){ES.pinGate('영어 단어 미리보기',()=>{sessionStorage.setItem('enstudy:try','1');location.reload()});return}
  await ES.sync();['ez','esa','ebooks'].forEach(k=>{if(!ST[k])ST[k]={}});
  /* 처음엔 필요한 책 덱만 받기(100권 다 받으면 무거움): 지금 책 + 복습·오늘 단어·하던 판의 책 + 어제 외운 책(짝 카드) */
  {const need=new Set([curBook()]),S=ST.sess||{},ks=dueKeys().concat(day().keys||[]);
   ['r','c','t','p'].forEach(x=>{const q=S[x]&&(S[x].keys||(S[x].q||[]).map(y=>y[1]||y[0]));(q||[]).forEach(k=>ks.push(k))});if(S.c)need.add(S.c.b);if(S.e)need.add(S.e.b);
   ks.forEach(k=>{const w=ST.w[k];if(w&&w.b)need.add(w.b)});
   Object.keys(ST.w).forEach(k=>{const w=ST.w[k];if(k.startsWith('e:')&&w.at>=ES.addDays(today,-2)&&w.b)need.add(w.b)});
   for(const id of order())if(need.has(id))await deck(id)}
  if(ST.sess.r&&ST.sess.r.q&&ST.sess.r.q.length&&ST.sess.r.keys&&ST.sess.r.keys[0]&&ST.sess.r.keys[0].startsWith('e:'))V={m:'rev'};
  render()})();
window.__E={V:()=>V,ST,render,cardOf,DECKS};
})();
