/* 📖 영어 독서앱(엄마 12/5 「지금 앱보다 한 단계 낮게: 단어, 직독직해, 녹음 점수, 독해」).
   그림책 앱과 같은 책(잠긴 글)을 읽어요. 그 책 단어를 단어앱에서 끝내야 열려요(엄마 카드 「단어를 하루 앞서」).
   표지 → ① 직독직해(덩어리 뜻 고르기 → 해석) → ② 소리 내어 읽기(문장마다 Azure 70점) → ③ 독해 문제(+가리키는 말) → 끝 → 📝 내일 책 단어.
   구문 분석은 없어요. 하던 데서 이어 하기: ST.rd[책] = {s 단계, i 쪽, p 단계별 쪽, t}. */
(function(){
const $=s=>document.querySelector(s),esc=ES.esc,ST=ES.ST,TRY=ES.TRY,PASS=70;
const QP=new URLSearchParams(location.search).get('p');
let CFG={};const DEFD=[3,0];/* 처음 값 수·일(엄마가 리포트에서 바꿔요) */const rdays=()=>{const d=Array.isArray(CFG.rdays)?CFG.rdays:DEFD;return d.length?d:null};
const isDay=()=>TRY||!rdays()||rdays().includes(new Date().getDay());
const dayTxt=()=>rdays()?rdays().slice().sort((a,b)=>((a+6)%7)-((b+6)%7)).map(d=>ES.DAYN[d]).join('·'):'매일';
const offMsg=()=>'<div class="wc"><div class="wko">오늘은 독서 쉬는 날이에요</div><div class="lbl">독서하는 날: <b>'+dayTxt()+'</b>요일</div><div class="lbl">오늘은 📝 단어앱에서 단어만 해요.</div><div class="nav"><a class="b p" style="text-decoration:none" href="../en-word/">📝 단어앱으로</a></div></div>';
const today=ES.today();
const STEPS=[['표지','c'],['① 직독직해','j'],['② 소리 내어 읽기','r'],['③ 독해 문제','q']];
let EB=null,WD=null,ID=null,SENT=[],QS=[];
const plain=m=>m.replace(/ \/ /g,' ');
const hasDeck=id=>(window.WD_LIST||[]).includes(id);
const wordsDone=id=>!!(ST.books[id]&&ST.books[id].wd);
const readDone=id=>!!(ST.books[id]&&ST.books[id].rd);
function todayBook(){const ord=ES.order().filter(hasDeck);return ord.find(id=>wordsDone(id)&&!readDone(id))||ord.find(id=>!readDone(id))||null}
function nextAfter(id){const ord=ES.order();const k=ord.indexOf(id);return ord.slice(k+1).find(hasDeck)||null}
function head(t){return '<div class="top"><h1>📖 '+esc(t)+'</h1><div class="chips">'+(TRY?'<span class="tryb">👀 미리보기 · 기록 안 남아요</span>':'')+
  (EB?STEPS.map((s,k)=>'<button class="chip'+(k===S.s?' on':S.done[k]?' done':'')+'" data-st="'+k+'">'+s[0]+'</button>').join(''):'')+
  (TRY&&EB&&!S.end?'<button class="ic" id="skipTry" title="안 풀고 넘어가기" style="width:auto;padding:0 10px">⏭ 건너뛰기</button>':'')+
  '<a class="ic" href="./'+(TRY?'#try':'')+'" title="처음 화면">🏠</a><a class="ic" href="../en-word/'+(TRY?'#try':'')+'" title="단어앱">📝</a><a class="ic" href="#mom" title="엄마">🔒</a></div></div>'}

/* ── 책 열기 ── */
async function openBook(id){
  try{await ES.load('../en-book/p/art.js?v='+(window.EB_V||1));await ES.load('../en-book/p/'+id+'.enc.js?v='+(window.EB_V||1))}catch(e){ES.box('<div>책을 못 불러왔어요. 인터넷을 확인해 주세요.</div>');return false}
  if(!await ES.unlock(window.EB_ENC)){ES.box('<div>열쇠가 없어요. 오냥이 영어 독해를 한 번 열어 주세요.</div>');return false}
  EB=window.EB;ID=id;SENT=EB.sents.map(x=>({m:x.en,gl:x.gl||'',ko:x.ko}));
  if(hasDeck(id)){try{await ES.load('../en-word/p/'+id+'.enc.js?v='+(window.WD_V||1));if(await ES.unlock(window.WD_ENC))WD=window.WD}catch(e){}}
  QS=(EB.qs||[]).map(q=>Object.assign({},q));
  /* 가리키는 말 문제(엄마 12/5): 앞쪽(본문 순서) 다음에 넣어요 */
  ((WD&&WD.rq)||[]).forEach(r=>QS.push({t:'가리키는 말',ref:r,q:'',o:r.o,a:r.a,r:r.r}));
  const at=q=>q.ref?q.ref.n:(+((String(q.r||'').match(/(\d+)\s*(?:~\s*\d+)?\s*번/)||[])[1])||0);
  QS=QS.map((q,k)=>({q,k,n:at(q)})).sort((x,y)=>(x.n||99)-(y.n||99)||x.k-y.k).map(x=>x.q);
  return true}

/* ── 상태 ── */
const S={s:0,i:0,done:{},ci:0,miss:0,pick:null,gw:{},koOn:false,pr:{},qa:{}};
const pages=k=>k===1||k===2?SENT.length:k===3?QS.length:1;
function keep(){if(TRY)return;const old=ST.rd[ID]||{};const p=Object.assign({},old.p||{});p[S.s]=S.i;ST.rd[ID]={s:S.s,i:S.i,p,d:Object.keys(S.done).filter(k=>S.done[k]).map(Number),t:Date.now()};ES.save()}
function resume(){const r=ST.rd[ID];if(!r||TRY)return;S.s=Math.min(3,r.s||0);S.i=Math.max(0,Math.min(r.i||0,pages(S.s)-1));(r.d||[]).forEach(k=>S.done[k]=true)}
const lastPg=k=>{const r=ST.rd[ID];const v=r&&r.p&&r.p[k];return !TRY&&v>0?Math.min(v,pages(k)-1):0};
function go(s,i){ES.hush();cancelRec();S.s=s;S.i=i||0;S.ci=0;S.miss=0;S.pick=null;S.gw={};S.koOn=false;render();keep();scrollTo(0,0)}
function next(){if(S.i<pages(S.s)-1)return go(S.s,S.i+1);S.done[S.s]=true;if(S.s<3)return go(S.s+1,0);finish()}
function prev(){if(S.i>0)go(S.s,S.i-1);else if(S.s>0)go(S.s-1,pages(S.s-1)-1)}
function finish(){if(!TRY){ST.books[ID]=Object.assign({},ST.books[ID],{rd:today});delete ST.rd[ID];ES.log({k:'rdone',b:ID});ES.save()}S.end=true;render()}

/* ── 화면 ── */
function render(){if(S.end)return endView();const st=STEPS[S.s][1];let body='';
  if(st==='c')body=coverView();else if(st==='j')body=jjView();else if(st==='r')body=recView();else body=qView();
  $('#app').innerHTML=head(ES.titleOf(ID))+'<div class="main">'+body+'</div>';
  document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const k=+b.dataset.st;if(TRY||k<=S.s||S.done[k]||S.done[k-1])go(k,lastPg(k))});
  const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  on('#next',next);on('#prev',prev);on('#skipTry',()=>{if(TRY){S.intro=false;next()}});/* 엄마 12/15 「모든 미리보기엔 건너뛰기」 */
  if(st==='c')on('#start',()=>go(1,0));
  if(st==='j')bindJJ();if(st==='r')bindRec();if(st==='q')bindQ();
  document.querySelectorAll('[data-wk]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();wordPop(e.dataset.wk)})}
const picOf=i=>{const p=EB.pics&&EB.pics[EB.picOf&&EB.picOf[i]];return p?'<div class="pic">'+p.s+'</div>':''};
const navH=(ok,lab)=>'<div class="nav"><button class="b" id="prev">◀ 이전</button><span class="lbl">'+(S.i+1)+' / '+pages(S.s)+'</span><button class="b p r" id="next"'+(ok?'':' disabled')+'>'+(lab||'다음 ▶')+'</button></div>';
function coverView(){const c=EB.cover;return (c&&c.img?'<div class="pic"><img src="'+c.img+'" alt=""></div>':'')+'<div class="card"><div class="wc"><div class="wko en" style="font-family:Georgia,serif">'+esc(c?c.en:EB.title)+'</div>'+
  '<div class="lbl">'+esc(ES.titleOf(ID))+' · '+SENT.length+'문장</div><div class="lbl">① 직독직해 → ② 소리 내어 읽기 → ③ 독해 문제</div><div class="nav"><button class="b p" id="start">시작 ▶</button></div></div></div>'}

/* 책 단어(단어앱 카드)에 밑줄: 누르면 뜻 */
function wordsIn(i){return WD?WD.cards.filter(c=>c.n===i+1):[]}
function underline(i,txt){const ws=wordsIn(i);let h=esc(txt);ws.forEach(c=>{const re=new RegExp('(^|[^A-Za-z])('+c.h.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![A-Za-z])','i');
  h=h.replace(re,(m,a,b)=>a+'<span class="tw" data-wk="'+esc(c.k)+'">'+b+'</span>')});return h}
function wordPop(k){const c=WD.cards.find(x=>x.k===k);if(!c)return;ES.say(c.w);
  /* 엄마 설계: 직독직해에서 눌러 본 단어는 복습에 다시 넣어요 */
  if(!TRY){const w=ST.w[k];if(w&&(w.st==='G'||w.due>ES.addDays(today,1))){w.st='R';w.lv=0;w.due=ES.addDays(today,1);ES.save()}ES.log({k:'rtap',c:k,b:ID})}
  let p=$('#pop');if(!p){p=document.createElement('div');p.id='pop';p.className='pop';document.body.appendChild(p)}
  p.innerHTML='<b class="en">'+esc(c.w)+'</b> <span class="lbl">'+esc(c.p)+'</span> · '+esc(c.ko);clearTimeout(wordPop.t);wordPop.t=setTimeout(()=>p.remove(),3500)}

/* ① 직독직해: 덩어리마다 뜻 3개 중 고르기 → 다 하면 해석 */
function glOpts(i,ci){const own=SENT[i].gl.split(' / '),ans=own[ci];const pool=[];SENT.forEach((s,k)=>s.gl.split(' / ').forEach((g,j)=>{if(g!==ans&&!(k===i&&j===ci))pool.push(g)}));
  const near=pool.filter(g=>Math.abs(g.length-ans.length)<=4&&!own.includes(g));let seed=(i*7+ci*3)%Math.max(1,near.length);const out=[ans];
  for(let n=0;n<near.length&&out.length<3;n++){const g=near[(seed+n*5)%near.length];if(!out.includes(g))out.push(g)}
  for(const g of pool){if(out.length>=3)break;if(!out.includes(g))out.push(g)}
  const r=(i+ci)%3;return r===0?out:r===1?[out[1],out[0],out[2]]:[out[1],out[2],out[0]]}
/* 엄마 12/5 「직독직해와 해석의 차이를 알려 줘」: ① 시작할 때 한 장(처음 3권은 저절로, 그 뒤엔 ❓ 단추) */
function introView(){const s=SENT[0],ec=s.m.split(' / '),gc=s.gl.split(' / ');
  return '<div class="card"><div style="font:400 28px \'Do Hyeon\';color:var(--b)">직독직해와 해석은 어떻게 달라요?</div><div class="sent en" style="margin-top:10px">'+esc(plain(s.m))+'</div>'+
  '<div style="margin-top:14px;font:400 22px \'Do Hyeon\'">① 직독직해 = 영어 순서 그대로, 덩어리마다 뜻</div><div class="jj">'+ec.map((e,k)=>'<span class="jb"><span class="en">'+esc(e)+'</span><small>'+esc(gc[k]||'')+'</small></span>').join('')+'</div>'+
  '<div style="margin-top:10px;font:400 22px \'Do Hyeon\'">② 해석 = 다 이해한 뒤, 우리말 순서로 자연스럽게</div><div class="ko">'+esc(s.ko)+'</div>'+
  '<div class="lbl" style="margin-top:14px;font-size:19px">왜 직독직해를 할까요? 영어는 앞에서부터 바로바로 알아들어야 빨리 읽고 들을 수 있어요. 뒤로 돌아가서 우리말 순서로 바꾸면 느려져요. 그래서 먼저 직독직해로 영어 순서대로 이해하고, 마지막에 해석으로 뜻을 정리해요.</div>'+
  '<div class="grow"></div><div class="nav"><button class="b p r" id="introok">알겠어요, 시작 ▶</button></div></div>'}
function jjView(){if(S.s===1&&S.i===0&&S.intro==null)S.intro=!TRY&&(ST.sess.jjIntro||0)<3||TRY;if(S.intro)return introView();
  const i=S.i,s=SENT[i],ec=s.m.split(' / '),gc=s.gl.split(' / '),all=S.ci>=ec.length;
  let h=picOf(i)+'<div class="card"><div class="lbl">'+(i+1)+'번 문장 · 덩어리마다 뜻을 골라요</div>';
  h+='<div class="sent en" style="margin-top:6px">'+underline(i,plain(s.m))+'</div><div class="nav" style="margin-top:6px"><button class="b sm" id="say">🔊 듣기</button><button class="b sm r" id="why" title="직독직해와 해석의 차이">❓ 직독직해가 뭐예요?</button></div>';
  h+='<div class="jj">'+ec.map((e,k)=>'<span class="jb'+(k===S.ci?' cur':'')+'"><span class="en">'+underline(i,e)+'</span><small>'+(k<S.ci?esc(gc[k]):'')+'</small></span>').join('')+'</div>';
  if(!all){const o=glOpts(i,S.ci);h+='<div class="lbl"><b class="en">'+esc(ec[S.ci])+'</b> 의 뜻은?</div><div class="opts">'+o.map((g,k)=>'<button class="opt'+(S.gw[k]?' no':'')+'" data-o="'+k+'"'+(S.gw[k]?' disabled':'')+'>'+esc(g)+'</button>').join('')+'</div>'+
    (S.miss>=2?'<div class="msg no">정답: <b>'+esc(gc[S.ci])+'</b></div>':'')+'<div class="grow"></div>'+navH(false)}
  else h+='<div class="lbl" style="margin-top:6px">자연스러운 해석</div><div class="ko">'+esc(s.ko)+'</div><div class="grow"></div>'+navH(true);
  return h+'</div>'}
function bindJJ(){const i=S.i,gc=SENT[i].gl.split(' / ');const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  on('#say',()=>ES.say(plain(SENT[i].m)));on('#why',()=>{S.intro=true;render()});on('#introok',()=>{S.intro=false;if(!TRY){ST.sess.jjIntro=(ST.sess.jjIntro||0)+1;ES.save()}render()});if(S.intro)return;
  if(S.ci===0&&!S.miss&&!Object.keys(S.gw).length)S.first=0;
  document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=glOpts(i,S.ci),k=+b.dataset.o,ok=o[k]===gc[S.ci];
    ES.log({k:'rgl',b:ID,n:i+1,c:S.ci,ok:ok?1:0,f:S.miss||Object.keys(S.gw).length?0:1});
    if(ok){S.ci++;S.miss=0;S.gw={};if(S.ci>=gc.length){ES.say(plain(SENT[i].m));ES.log({k:'rjj',b:ID,n:i+1})}render()}else{S.gw[k]=1;S.miss++;render()}})}

/* ② 소리 내어 읽기: 🔊 → 🎤 → 점수(70점 넘으면 통과, 서버 안 되면 그냥 통과) */
const PR={on:false,wait:false,rec:null,note:'',srv:false};
async function wavStart(){const st=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});
  const ac=new (window.AudioContext||window.webkitAudioContext)(),src=ac.createMediaStreamSource(st),pr=ac.createScriptProcessor(4096,1,1),buf=[];
  pr.onaudioprocess=e=>buf.push(new Float32Array(e.inputBuffer.getChannelData(0)));src.connect(pr);pr.connect(ac.destination);
  return {stop:async()=>{try{pr.disconnect();src.disconnect()}catch(e){}st.getTracks().forEach(t=>t.stop());const sr=ac.sampleRate;try{await ac.close()}catch(e){}
    const n=buf.reduce((a,b)=>a+b.length,0),all=new Float32Array(n);let o=0;for(const b of buf){all.set(b,o);o+=b.length}
    const r=sr/16000,m=Math.floor(n/r),pcm=new Int16Array(m);for(let i=0;i<m;i++){const a=Math.floor(i*r),b=Math.min(n,Math.floor((i+1)*r));let s=0;for(let k=a;k<b;k++)s+=all[k];const v=Math.max(-1,Math.min(1,s/Math.max(1,b-a)));pcm[i]=v<0?v*32768:v*32767}
    const hd=new DataView(new ArrayBuffer(44)),w=(o,t)=>{for(let i=0;i<t.length;i++)hd.setUint8(o+i,t.charCodeAt(i))};
    w(0,'RIFF');hd.setUint32(4,36+m*2,true);w(8,'WAVE');w(12,'fmt ');hd.setUint32(16,16,true);hd.setUint16(20,1,true);hd.setUint16(22,1,true);hd.setUint32(24,16000,true);hd.setUint32(28,32000,true);hd.setUint16(32,2,true);hd.setUint16(34,16,true);w(36,'data');hd.setUint32(40,m*2,true);
    const bytes=new Uint8Array(44+m*2);bytes.set(new Uint8Array(hd.buffer),0);bytes.set(new Uint8Array(pcm.buffer),44);let bin='';for(let i=0;i<bytes.length;i+=32768)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+32768));
    return {b64:btoa(bin),sec:m/16000}}}}
const wds=t=>(String(t).toLowerCase().replace(/[’‘]/g,"'").match(/[a-z0-9']+/g)||[]);
const refOf=i=>plain(SENT[i].m).replace(/[’‘]/g,"'");
function marks(ref,res){const A=wds(ref),W=(res.words||[]).filter(x=>x.err!=='Insertion');
  const one=x=>({c:x.err==='Omission'||x.acc==null||x.acc<60||x.err==='Mispronunciation'?'wno':x.acc<80?'wmid':'wok',brk:(x.brk||[]).includes('UnexpectedBreak'),mono:!!x.mono});
  if(W.length===A.length)return W.map(one);const B=W.map(x=>String(x.w||'').toLowerCase().replace(/[^a-z0-9']/g,'')),mk=A.map(()=>({c:'wno'}));let y=0;
  A.forEach((a,i)=>{const k=B.indexOf(a,y);if(k>=0&&k-y<4){mk[i]=one(W[k]);y=k+1}});return mk}
const sc=x=>x==null?'-':Math.round(x);
async function recStart(){ES.hush();PR.note='';try{const r=await wavStart();PR.rec={r,cap:setTimeout(()=>recStop(),15000)};PR.on=true;render()}catch(e){PR.note='마이크를 쓸 수 없어요. Chrome에서 마이크를 허용해 주세요.';render()}}
async function recStop(){const R0=PR.rec;if(!R0)return;PR.rec=null;clearTimeout(R0.cap);const i=S.i,ref=refOf(i);PR.on=false;PR.wait=true;render();
  let res={err:'rec'},sec=null;try{const a=await R0.r.stop();sec=a.sec;res=a.sec<0.5?{err:'short'}:await ES.pron(a.b64,ref)}catch(e){}
  PR.wait=false;PR.srv=!!res.err&&res.err!=='short'&&res.err!=='rec';
  if(res.err)PR.note=res.err==='short'?'너무 짧아요. 🎤를 누르고 문장을 끝까지 읽은 뒤 ⏹를 눌러요.':'지금은 점수 서버가 안 돼요. 듣고 따라 읽기만 하고 다음으로 가요.';
  else{S.pr[i]=Object.assign({},res,{mk:marks(ref,res)});const rn=x=>x==null?null:Math.round(x);ES.log({k:'rpron',b:ID,n:i+1,sec:Math.round(sec*10)/10,w:wds(ref).length,pron:rn(res.pron),acc:rn(res.acc),flu:rn(res.flu),pros:rn(res.pros)})}
  if(S.s===2&&S.i===i)render()}
function cancelRec(){const R0=PR.rec;PR.rec=null;PR.on=false;PR.wait=false;PR.note='';PR.srv=false;if(R0){clearTimeout(R0.cap);R0.r.stop().catch(()=>{})}}
/* 엄마 12/5 「강세랑 억양 표시도」: 강세 = 내용어 굵게, 억양 = 쉼표 ↗, 끝 ↘(예/아니오 질문은 ↗). 점수 뒤엔 ⏸ 어색하게 끊음, 물결 = 너무 밋밋함 */
const FN=new Set('a an the and but or of to for on in at by with toward around we they it us you he she i is are was were am be do does did can could will these this that those their its when so if there would should our your my his her them from into than as while because without even just has have had'.split(' '));
const WH=/^(what|why|how|when|where|who|which|whose)\b/i;
function recView(){const i=S.i,r=S.pr[i];let h='',wi=0;const txt=plain(SENT[i].m),toks=txt.match(/[A-Za-z0-9'’]+|[^A-Za-z0-9'’]+/g)||[];
  toks.forEach((k,j)=>{if(/^[A-Za-z0-9'’]/.test(k)){const m=r?(r.mk[wi]||{c:'wno'}):null;wi++;let w=esc(k);if(!FN.has(k.toLowerCase().replace(/’/g,"'")))w='<b class="stz">'+w+'</b>';
      h+=m?(m.brk?'<span class="brk">⏸</span>':'')+'<span class="'+m.c+(m.mono?' mono':'')+'"'+(m.c!=='wok'?' data-pw="'+esc(k)+'" style="cursor:pointer"':'')+'>'+w+'</span>':w}
    else{let p=esc(k);if(/,/.test(k))p=p.replace(',',',<span class="ar">↗</span>');if(/[.!?]/.test(k)&&j===toks.length-1)p=p.replace(/([.!?])/,(x)=>x+'<span class="ar">'+(x==='?'&&!WH.test(txt)?'↗':'↘')+'</span>');h+=p}});
  const pass=TRY||PR.srv||(r&&r.pron>=PASS);
  return picOf(i)+'<div class="card"><div class="lbl">'+(i+1)+'번 문장 · 🔊로 듣고 🎤를 눌러 소리 내어 읽어요. 다 읽으면 ⏹</div><div class="sent en" style="margin-top:8px">'+h+'</div><div class="lbl" style="font-size:16px"><b class="stz">굵은 단어</b>는 세게 · <span class="ar">↗</span> 올려 읽기 · <span class="ar">↘</span> 내려 읽기</div><div class="ko" style="font-size:18px">'+esc(SENT[i].ko)+'</div>'+
    '<div class="rec"><button class="b" id="say">🔊 듣기</button><button class="b'+(PR.on?' on':' p')+'" id="rec"'+(PR.wait?' disabled':'')+'>'+(PR.on?'⏹ 다 읽었어요':PR.wait?'점수 매기는 중…':r?'🎤 다시 읽기':'🎤 읽기')+'</button></div>'+
    (r?'<div class="score">'+(r.pron>=PASS?'✓ 통과 · ':PASS+'점 넘으면 통과 · ')+'점수 <b>'+sc(r.pron)+'</b>점</div><div class="lbl" style="font-size:18px">정확도 <b>'+sc(r.acc)+'</b> · 유창성 <b>'+sc(r.flu)+'</b> · 강세·억양 <b>'+sc(r.pros)+'</b>'+(r.comp!=null?' · 빠짐없이 <b>'+sc(r.comp)+'</b>':'')+'</div><div class="lbl" style="font-size:16px"><span class="wok">초록</span> 잘 읽었어요 · <span class="wmid">주황</span> 조금 더 · <span class="wno">빨강</span> 눌러서 다시 들어 봐요 · ⏸ 끊지 말고 이어 읽기 · <span class="mono">물결</span> 너무 밋밋해요</div>':'')+
    (PR.note?'<div class="msg no">'+esc(PR.note)+'</div>':'')+'<div class="grow"></div>'+navH(pass)+'</div>'}
function bindRec(){const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};on('#say',()=>{if(!PR.on)ES.say(plain(SENT[S.i].m))});on('#rec',()=>{if(PR.on)recStop();else if(!PR.wait)recStart()});
  document.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>{if(!PR.on)ES.say(b.dataset.pw,.7)})}

/* ③ 독해 문제(그림책과 같은 문제 + 가리키는 말) */
/* 엄마 12/5 「실제 문제집처럼」: 왼쪽 글 전체(문장 번호), 오른쪽 문제 1, 2, 3… 가리키는 말 문제는 글 속 그 단어에 밑줄 + 그 자리로 */
function passage(q){const r=q&&q.ref;let h='<div class="card psg" id="psg"><div class="lbl">'+esc(EB.title||'')+'</div><div class="en" style="font-size:20px;line-height:1.7">';let last=null;
  SENT.forEach((s,k)=>{const pg=EB.picOf?EB.picOf[k]:0;if(last!==null&&pg!==last)h+='</div><div class="en" style="font-size:20px;line-height:1.7;margin-top:12px">';last=pg;
    let t=esc(plain(s.m));if(r&&r.n===k+1){const re=new RegExp('\\b('+r.h.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')\\b');t=t.replace(re,'<u class="refu">$1</u>')}
    h+='<span id="ps'+(k+1)+'"><sup class="sn">'+(k+1)+'</sup>'+t+' </span>'});
  return h+'</div></div>'}
function qView(){const q=QS[S.i],A=S.qa[S.i];let h=passage(q)+'<div class="card" style="flex:1"><div class="lbl">문제 '+(S.i+1)+' / '+QS.length+'</div>';
  if(q.ref){const r=q.ref;h+='<div style="margin-top:6px"><span class="tag">가리키는 말</span></div><div style="font-size:23px;margin-top:10px">'+r.n+'번 문장의 밑줄 친 <b class="en refu">'+esc(r.h)+'</b> 이(가) 가리키는 것은?</div><div class="lbl">앞 문장을 읽고 찾아요.</div>'}
  else h+=(q.t?'<div style="margin-top:6px"><span class="tag">'+esc(q.t)+'</span></div>':'')+'<div class="sent en" style="font-size:24px;margin-top:6px">'+esc(q.q)+'</div>';
  h+='<div class="opts">'+q.o.map((o,k)=>'<button class="opt en'+(A&&A.p===k?(k===q.a?' ok':' no'):A&&A.p!==q.a&&k===q.a&&A.show?' ok':'')+'" data-q="'+k+'"'+(A&&(A.p===q.a||A.show)?' disabled':'')+'>'+esc(o)+'</button>').join('')+'</div>';
  if(A&&(A.p===q.a||A.show))h+='<div class="msg '+(A.p===q.a?'ok':'no')+'">'+(A.p===q.a?'맞았어요! ✓':'정답을 확인해요.')+'</div><div class="ko" style="font-size:18px">'+esc(q.r||'')+'</div>';
  else if(A)h+='<div class="msg no">다시 골라 봐요.</div>';
  return h+'<div class="grow"></div>'+navH(TRY||!!(A&&(A.p===q.a||A.show)))+'</div>'}
function bindQ(){const q=QS[S.i];if(q.ref){const e=document.getElementById('ps'+q.ref.n),box=$('#psg');if(e&&box)box.scrollTop=Math.max(0,e.offsetTop-box.offsetTop-80)}document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const k=+b.dataset.q;const A=S.qa[S.i]=S.qa[S.i]||{n:0};A.p=k;A.n++;
  ES.log({k:'rq',b:ID,n:S.i+1,t:q.ref?'ref':(q.t||''),ok:k===q.a?1:0,f:A.n===1?1:0});if(k!==q.a&&A.n>=2)A.show=true;render()})}

/* ── 끝 ── */
function endView(){
  $('#app').innerHTML=head(ES.titleOf(ID))+'<div class="main"><div class="card"><div class="wc"><div class="wko">다 읽었어요! 🎉</div><div class="lbl">'+esc(ES.titleOf(ID))+'</div>'+
  '<div class="nav"><a class="b p" style="text-decoration:none" href="../en-word/'+(TRY?'#try':'')+'">📝 단어앱으로</a></div>'+
  '<div class="nav"><a class="b" style="text-decoration:none" href="./'+(TRY?'#try':'')+'">처음 화면</a></div></div></div></div>'}

/* ── 첫 화면 ── */
function home(){const tb=todayBook();let h=head('영어 독서')+'<div class="main"><div class="card">';
  if(!isDay())h+=offMsg();
  else if(!tb)h+='<div class="lbl">읽을 책이 아직 준비 중이에요.</div>';
  else{const ok=wordsDone(tb)||TRY;h+='<div class="lbl">오늘 읽을 책</div><div style="font:400 30px \'Do Hyeon\';color:var(--b)">'+esc(ES.titleOf(tb))+'</div>'+
    (ok?'<div class="nav"><a class="b p" style="text-decoration:none" href="?p='+tb+(TRY?'#try':'')+'">'+(ST.rd[tb]?'이어서 ▶':'읽기 시작 ▶')+'</a></div>':lockMsg(tb))}
  /* 엄마 12/5 「단어 독해앱도 목차로」: 책 목차 — 단어 다 외운 책만 열림(🔒), 요일 규칙은 그대로 */
  const ids=ES.order().filter(hasDeck);
  h+='<h2 style="font:400 26px \'Do Hyeon\';color:var(--b);margin:22px 0 6px">📚 책 목차</h2><div class="lbl">단어를 다 외운 책을 눌러 읽어요. 🔒 책은 단어앱에서 단어를 먼저 외워요.</div><div class="toc">'+ids.map(id=>{const nm=esc(ES.titleOf(id)),op=wordsDone(id)||TRY,st=(wordsDone(id)?'<span class="tk">단어 ✓</span>':'')+(readDone(id)?'<span class="tk">읽음 ✓</span>':ST.rd[id]?'<span class="tk now">읽는 중</span>':'');
    return op?'<a class="ti'+(id===tb?' cur':'')+'" href="?p='+id+(TRY?'#try':'')+'"><span>'+nm+'</span>'+st+'</a>':'<div class="ti lock"><span>🔒 '+nm+'</span></div>'}).join('')+'</div>';
  h+='<div class="grow"></div><div class="lbl" style="margin-top:20px">단어는 매일 📝 단어앱에서 · 단어를 다 외운 책을 여기서 읽어요(주 2번쯤)</div></div></div>';$('#app').innerHTML=h}
const lockMsg=id=>'<div class="msg no" style="margin-top:12px">🔒 이 책 단어를 먼저 외워야 열려요.</div><div class="nav"><a class="b p" style="text-decoration:none" href="../en-word/?p='+id+'">📝 단어앱으로</a></div>';

/* ── 📊 엄마 리포트 ── */
async function momView(){CFG=await ES.cfg();let D;try{D=await ES.readAll(ES.SIHUN)}catch(e){ES.box('<div>기록을 못 읽었어요.</div>');return}
  const log=D.log||[],by={};
  log.forEach(r=>{if(!/^r/.test(r.k))return;const key=r.d+'|'+(r.b||'');const o=by[key]=by[key]||{d:r.d,b:r.b,gl:[0,0],pr:[],q:[0,0],rf:[0,0],tap:0,end:0};
    if(r.k==='rgl'&&r.f)o.gl[1]++,o.gl[0]+=r.ok;if(r.k==='rpron'&&r.pron!=null)o.pr.push(r);if(r.k==='rq'&&r.f){if(r.t==='ref')o.rf[1]++,o.rf[0]+=r.ok;else o.q[1]++,o.q[0]+=r.ok}if(r.k==='rtap')o.tap++;if(r.k==='rdone')o.end=1});
  const rows=Object.values(by).filter(o=>o.b).sort((a,b)=>a.d<b.d?1:-1);
  const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):'-';
  const wpm=o=>{const p=o.pr.filter(x=>x.sec>0);const w=p.reduce((a,x)=>a+x.w,0),s=p.reduce((a,x)=>a+x.sec,0);return s?Math.round(w/s*60):'-'};
  $('#app').innerHTML='<div class="mom card" style="margin:20px auto;max-width:1000px"><h2 style="font:400 28px \'Do Hyeon\';color:var(--b);margin:0">📊 영어 독서 리포트</h2>'+
   '<h3>독서하는 요일</h3><div class="lbl">고른 요일에만 독서앱이 열려요(단어앱은 매일). 아무것도 안 고르면 매일 열려요.</div><div class="nav" id="rdays">'+[1,2,3,4,5,6,0].map(d=>'<button class="chip'+((Array.isArray(CFG.rdays)?CFG.rdays:DEFD).includes(d)?' on':'')+'" data-d="'+d+'">'+ES.DAYN[d]+'</button>').join('')+'<span class="lbl" id="rdmsg"></span></div>'+
   '<div style="font-size:19px;margin-top:8px">다 읽은 책 <b>'+Object.values(D.books||{}).filter(x=>x.rd).length+'</b>권</div>'+
   '<h3>날짜별</h3><table><tr><th>날짜</th><th>책</th><th>직독직해 첫 번에 맞힘</th><th>읽기 점수 평균</th><th>70점 넘은 문장</th><th>읽기 빠르기</th><th>독해 첫 번</th><th>가리키는 말</th><th>눌러 본 단어</th></tr>'+
   rows.map(o=>{const ps=o.pr.map(x=>x.pron);const best={};o.pr.forEach(x=>{best[x.n]=Math.max(best[x.n]||0,x.pron)});const pass=Object.values(best).filter(v=>v>=PASS).length;
     return '<tr><td>'+o.d+'</td><td>'+esc(ES.titleOf(o.b))+(o.end?' ✓':'')+'</td><td>'+o.gl[0]+' / '+o.gl[1]+'</td><td>'+avg(ps)+'</td><td>'+pass+' / '+Object.keys(best).length+'</td><td>'+wpm(o)+' 단어/분</td><td>'+o.q[0]+' / '+o.q[1]+'</td><td>'+o.rf[0]+' / '+o.rf[1]+'</td><td>'+o.tap+'</td></tr>'}).join('')+'</table>'+
   '<div class="nav"><a class="b" style="text-decoration:none" href="./">닫기</a></div></div>';
  document.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{const d=+b.dataset.d;const a=new Set(Array.isArray(CFG.rdays)?CFG.rdays:DEFD);a.has(d)?a.delete(d):a.add(d);CFG.rdays=[...a];b.classList.toggle('on',a.has(d));
    try{const c=await ES.cfg();await ES.setCfg(Object.assign({},c,{rdays:CFG.rdays}));$('#rdmsg').textContent='저장했어요 ✓ ('+dayTxt()+')'}catch(e){$('#rdmsg').textContent='저장이 안 됐어요. 다시 눌러 주세요.'}})}

/* ── 시작 ── */
(async()=>{await ES.login('영어 독서');
  if(ES.MOMH){ES.pinGate('영어 독서 리포트',momView);return}
  if(ES.TRYH&&!ES.TRY){ES.pinGate('영어 독서 미리보기',()=>{sessionStorage.setItem('enstudy:try','1');location.reload()});return}
  await ES.sync();CFG=await ES.cfg();
  const id=QP&&(window.EB_LIST||[]).some(x=>x.id===QP)?QP:null;
  if(!id){home();return}
  if(!isDay()){$('#app').innerHTML=head('영어 독서')+'<div class="main"><div class="card">'+offMsg()+'</div></div>';return}
  if(!TRY&&hasDeck(id)&&!wordsDone(id)){$('#app').innerHTML=head(ES.titleOf(id))+'<div class="main"><div class="card">'+lockMsg(id)+'</div></div>';return}
  if(!await openBook(id))return;resume();render()})();
window.__R={S,ST,render,go,next,QS:()=>QS,SENT:()=>SENT};
})();
