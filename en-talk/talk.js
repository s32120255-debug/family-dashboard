/* 🗣 영어 책 대화(엄마 12/5 「과학·역사책 기반 AI 대화, 대화여야 해」, 12/6 「한국말로 대답하면 영어로 알려 주고 따라 하기,
   강세·억양 체크」「원어민 튜터 수준」).
   - 독서앱에서 다 읽은 책만 열려요(👀 미리보기는 다 열림). 원어민 튜터 Ava가 책 이야기로 한 번에 질문 하나씩, 8번쯤.
   - 시훈이는 🎤로 영어든 한국어든 말해요 → 서버 enTalk(받아쓰기 영·한 → Claude 튜터 → Azure 원어민 목소리).
   - 한국어로 말했거나 영어가 틀렸으면 「이렇게 말해요」 문장 → 🔊 → 🎤 따라 말하기(Azure 발음·강세·억양 70점, 두 번 안 되면 넘어가요).
   - 기록: 가족 Firebase enStudy(독서앱과 같은 곳). 차례마다 저장, 끄면 이어서. #try 미리보기 · #mom 리포트. */
(function(){
const $=s=>document.querySelector(s),esc=ES.esc,ST=ES.ST,TRY=ES.TRY,PASS=70,MAX=8;
const QP=new URLSearchParams(location.search).get('p');
const today=ES.today();
let EB=null,ID=null;
if(!ST.talk)ST.talk={};
const readDone=id=>!!(ST.books[id]&&ST.books[id].rd);
const talked=id=>!!(ST.books[id]&&ST.books[id].tk);

/* ── 대화 상태 C: {b, d, n, turns:[{who:'ai'|'me', text, ko, lang, rep, score, self}], last(서버 마지막 답), done} ── */
let C=null;
const V={ph:'idle',rec:null,note:'',showKo:{},hint:false,tries:0,pr:null,wait:''};
const newC=()=>({b:ID,d:today,n:0,turns:[],last:null,done:false,t:Date.now()});
function keep(){if(TRY)return;const c=Object.assign({},C);c.turns=C.turns.map(t=>{const x=Object.assign({},t);delete x.a;return x});if(c.last){c.last=Object.assign({},c.last);delete c.last.aReact;delete c.last.aModel;delete c.last.aAsk}ST.talk[ID]=c;ES.save()}

function head(t){return '<div class="top"><h1>🗣 '+esc(t)+'</h1><div class="chips">'+(TRY?'<span class="tryb">👀 미리보기 · 기록 안 남아요</span>':'')+
  '<a class="ic" href="./'+(TRY?'#try':'')+'" title="처음 화면">⏮</a><a class="ic" href="../en-read/'+(TRY?'#try':'')+'" title="독서앱">📖</a><a class="ic" href="#mom" title="엄마">🔒</a></div></div>'}

/* ── 책 열기(독서앱과 같은 잠긴 책) ── */
async function openBook(id){
  try{await ES.load('../en-book/p/art.js?v='+(window.EB_V||1));await ES.load('../en-book/p/'+id+'.enc.js?v='+(window.EB_V||1))}catch(e){ES.box('<div>책을 못 불러왔어요. 인터넷을 확인해 주세요.</div>');return false}
  if(!await ES.unlock(window.EB_ENC)){ES.box('<div>열쇠가 없어요. 영어 독서를 한 번 열어 주세요.</div>');return false}
  EB=window.EB;ID=id;return true}
const bookData=()=>({id:ID,title:(EB.cover&&EB.cover.en)||EB.title||'',sents:EB.sents.map(s=>({en:String(s.en||'').replace(/ \/ /g,' '),ko:s.ko||''}))});

/* ── 🔊 소리 ── */
let AU=null;
function play(b64){return new Promise(ok=>{stopAudio();if(!b64)return ok();try{AU=new Audio('data:audio/mpeg;base64,'+b64);AU.onended=()=>ok();AU.onerror=()=>ok();const p=AU.play();if(p&&p.catch)p.catch(()=>ok())}catch(e){ok()}})}
function stopAudio(){try{if(AU){AU.pause();AU.onended=null}}catch(e){}AU=null;ES.hush()}
const sayOr=(b64,text,rate)=>b64?play(b64):new Promise(ok=>{ES.say(text,rate||.9);setTimeout(ok,Math.min(6000,300+String(text||'').length*60))});

/* ── 서버 enTalk ── */
function ask(kind,audio){return new Promise(async res=>{const F=ES.F();if(!F)return res({state:'error',err:'off'});
  const r=F.doc(F.db,'sihun/data/entalk/'+today+'-'+Math.random().toString(36).slice(2,10));
  const turns=C.turns.map(t=>t.who==='ai'?{who:'ai',text:t.text}:{who:'me',text:t.text,lang:t.lang,rep:t.rep||'',score:t.score==null?null:t.score});
  const body={at:today,kind,app:TRY?'entalk-try':'entalk',book:bookData(),turns,n:C.n,max:MAX};if(audio)body.audio=audio;
  try{await F.setDoc(r,{_j:JSON.stringify(body),at:today,_t:Date.now()})}catch(e){return res({state:'error',err:'save'})}
  let off=()=>{};const t=setTimeout(()=>{off();res({state:'error',err:'timeout'})},90000);
  off=F.onSnapshot(r,s=>{let x=s.data();if(x&&typeof x._j==='string')x=JSON.parse(x._j);if(x&&x.res){clearTimeout(t);off();res(x.res)}},()=>{})})}

/* ── 🎤 녹음: 대답 = webm/opus(길게 말해도 OK, 55초까지), 따라 말하기 = 16kHz WAV(발음 점수) ── */
async function webmStart(){const st=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});
  const mt=['audio/webm;codecs=opus','audio/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m))||'';
  const mr=new MediaRecorder(st,mt?{mimeType:mt,audioBitsPerSecond:32000}:undefined),parts=[];const t0=Date.now();
  mr.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};mr.start();
  return {stop:()=>new Promise(ok=>{mr.onstop=async()=>{st.getTracks().forEach(t=>t.stop());const blob=new Blob(parts,{type:mr.mimeType||'audio/webm'});
    const buf=new Uint8Array(await blob.arrayBuffer());let bin='';for(let i=0;i<buf.length;i+=32768)bin+=String.fromCharCode.apply(null,buf.subarray(i,i+32768));ok({b64:btoa(bin),sec:(Date.now()-t0)/1000})};try{mr.stop()}catch(e){ok({b64:'',sec:0})}})}}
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

/* ── 강세(굵게)·억양(↗↘) 표시: 독서앱과 같은 규칙 ── */
const FN=new Set('a an the and but or of to for on in at by with toward around we they it us you he she i is are was were am be do does did can could will these this that those their its when so if there would should our your my his her them from into than as while because without even just has have had'.split(' '));
const WH=/^(what|why|how|when|where|who|which|whose)\b/i;
const wds=t=>(String(t).toLowerCase().replace(/[’‘]/g,"'").match(/[a-z0-9']+/g)||[]);
function marks(ref,res){const A=wds(ref),W=(res.words||[]).filter(x=>x.err!=='Insertion');
  const one=x=>({c:x.err==='Omission'||x.acc==null||x.acc<60||x.err==='Mispronunciation'?'wno':x.acc<80?'wmid':'wok',brk:(x.brk||[]).includes('UnexpectedBreak'),mono:!!x.mono});
  if(W.length===A.length)return W.map(one);const B=W.map(x=>String(x.w||'').toLowerCase().replace(/[^a-z0-9']/g,'')),mk=A.map(()=>({c:'wno'}));let y=0;
  A.forEach((a,i)=>{const k=B.indexOf(a,y);if(k>=0&&k-y<4){mk[i]=one(W[k]);y=k+1}});return mk}
function marked(txt,r){let h='',wi=0;const toks=txt.match(/[A-Za-z0-9'’]+|[^A-Za-z0-9'’]+/g)||[];
  toks.forEach((k,j)=>{if(/^[A-Za-z0-9'’]/.test(k)){const m=r&&r.mk?(r.mk[wi]||{c:'wno'}):null;wi++;let w=esc(k);if(!FN.has(k.toLowerCase().replace(/’/g,"'")))w='<b class="stz">'+w+'</b>';
      h+=m?(m.brk?'<span class="brk">⏸</span>':'')+'<span class="'+m.c+(m.mono?' mono':'')+'"'+(m.c!=='wok'?' data-pw="'+esc(k)+'" style="cursor:pointer"':'')+'>'+w+'</span>':w}
    else{let p=esc(k);if(/,/.test(k))p=p.replace(',',',<span class="ar">↗</span>');if(/[.!?]/.test(k)&&j===toks.length-1)p=p.replace(/([.!?])/,(x)=>x+'<span class="ar">'+(x==='?'&&!WH.test(txt)?'↗':'↘')+'</span>');h+=p}});
  return h}
const sc=x=>x==null?'-':Math.round(x);

/* ── 대화 화면 ── */
function lastAi(){for(let i=C.turns.length-1;i>=0;i--)if(C.turns[i].who==='ai')return C.turns[i];return null}
function render(){if(!C)return;
  if(C.done&&V.ph!=='repeat')return endView();
  const cov=EB.cover&&EB.cover.img?'<img src="'+EB.cover.img+'" alt="">':'';
  let chat='';C.turns.forEach((t,k)=>{
    if(t.who==='ai')chat+='<div class="bub ai"><div class="who">Ava 선생님</div><div class="en">'+esc(t.text)+'</div>'+(V.showKo[k]?'<div class="kh">'+esc(t.ko||'')+'</div>':'')+
      '<button class="tl" data-say="'+k+'">🔊 다시 듣기</button><button class="tl" data-ko="'+k+'">'+(V.showKo[k]?'한글 닫기':'한글 뜻')+'</button></div>';
    else chat+='<div class="bub me"><div class="who">시훈'+(t.lang==='ko'||t.lang==='mix'?' <span class="tag">한국어</span>':'')+'</div><div'+(t.lang==='en'?' class="en"':'')+'>'+esc(t.text||'(조용)')+'</div>'+
      (t.rep?'<div class="kh">→ <span class="en">'+esc(t.rep)+'</span>'+(t.score!=null?' · '+t.score+'점':'')+'</div>':'')+'</div>'});
  let low='';const L=C.last||{};
  if(V.ph==='wait')low='<div class="state">'+esc(V.wait||'Ava 선생님이 생각하고 있어요…')+'</div>';
  else if(V.ph==='repeat'){const r=V.pr;low='<div class="rep"><div class="lbl">'+(lastMe()&&lastMe().lang!=='en'?'영어로는 이렇게 말해요':'이렇게 말해 볼까요?')+' · 🔊 듣고 🎤 따라 말해요</div><div class="sent en" style="margin-top:6px">'+marked(L.model,r)+'</div>'+
      '<div class="lbl" style="font-size:16px"><b class="stz">굵은 단어</b>는 세게 · <span class="ar">↗</span> 올려 · <span class="ar">↘</span> 내려</div><div class="ko" style="font-size:18px">'+esc(L.modelKo||'')+'</div>'+(L.why?'<div class="why">💡 '+esc(L.why)+'</div>':'')+
      '<div class="ctl"><button class="b" id="msay">🔊 듣기</button><button class="mic'+(V.rec?' on':'')+'" id="rmic"'+(V.ph2==='score'?' disabled':'')+'>'+(V.rec?'⏹ 다 말했어요':V.ph2==='score'?'점수 매기는 중…':r?'🎤 다시 말하기':'🎤 따라 말하기')+'</button></div>'+
      (r?'<div class="score">'+(r.pron>=PASS?'✓ 통과 · ':PASS+'점 넘으면 통과 · ')+'점수 <b>'+sc(r.pron)+'</b>점</div><div class="lbl" style="font-size:17px">정확도 <b>'+sc(r.acc)+'</b> · 유창성 <b>'+sc(r.flu)+'</b> · 강세·억양 <b>'+sc(r.pros)+'</b></div><div class="lbl" style="font-size:15px"><span class="wok">초록</span> 잘했어요 · <span class="wmid">주황</span> 조금 더 · <span class="wno">빨강</span> 눌러서 들어 봐요 · ⏸ 끊지 말고 · <span class="mono">물결</span> 너무 밋밋해요</div>':'')+
      (V.note?'<div class="msg no">'+esc(V.note)+'</div>':'')+
      '<div class="nav"><button class="b p r" id="rnext"'+(repOk()?'':' disabled')+'>'+(C.done?'끝내기 ▶':'다음 질문 ▶')+'</button></div></div>'}
  else{const hasQ=!!lastAi();
    low=(V.hint&&L.hint?'<div class="hint">💡 <span class="en">'+esc(L.hint)+'</span><div class="lbl">'+esc(L.hintKo||'')+'</div></div>':'')+
      '<div class="ctl"><button class="mic'+(V.rec?' on':'')+'" id="mic"'+(hasQ?'':' disabled')+'>'+(V.rec?'⏹ 다 말했어요':'🎤 말하기')+'</button>'+
      (V.rec?'<span class="state">영어도 한국어도 괜찮아요. 길게 말해도 돼요.</span>':'<button class="b" id="hint"'+(L.hint?'':' disabled')+'>💡 도움</button><button class="b" id="skip">⏭ 다른 질문</button>')+'</div>'+
      (V.note?'<div class="msg no">'+esc(V.note)+'</div>':'')}
  $('#app').innerHTML=head(ES.titleOf(ID))+'<div class="main tkm"><div class="tkc">'+cov+'<div class="tkt">'+esc((EB.cover&&EB.cover.en)||EB.title||'')+'</div><div class="lbl">질문 '+Math.min(C.n,MAX)+' / '+MAX+'</div></div>'+
    '<div class="card"><div class="chat" id="chat">'+chat+'</div>'+low+'</div></div>';
  const ch=$('#chat');if(ch)ch.scrollTop=ch.scrollHeight;bind()}
const lastMe=()=>{for(let i=C.turns.length-1;i>=0;i--)if(C.turns[i].who==='me')return C.turns[i];return null};
const repOk=()=>TRY||V.srv||(V.pr&&V.pr.pron>=PASS)||V.tries>=2;
function bind(){const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>{const t=C.turns[+b.dataset.say];if(!V.rec)sayOr(t.a||'',t.text)});
  document.querySelectorAll('[data-ko]').forEach(b=>b.onclick=()=>{const k=+b.dataset.ko;V.showKo[k]=!V.showKo[k];if(!TRY&&V.showKo[k])ES.log({k:'tkko',b:ID,n:C.n});render()});
  document.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>{if(!V.rec)ES.say(b.dataset.pw,.7)});
  on('#mic',()=>V.rec?answerStop():answerStart());on('#hint',()=>{V.hint=true;C.hintUsed=(C.hintUsed||0)+1;render()});on('#skip',skip);
  on('#msay',()=>{if(!V.rec)sayOr((C.last||{}).aModel||'',(C.last||{}).model,.8)});on('#rmic',()=>V.rec?repStop():repStart());on('#rnext',repNext)}

/* 서버 답을 받아 화면에 넣고 소리 순서대로: 반응 → (따라 말하기) → 질문 */
async function apply(res,me){
  if(!res||res.state!=='ok'){V.ph='idle';V.note=res&&res.state==='limit'?'오늘 대화는 여기까지예요(하루 상한).':'지금은 선생님 연결이 안 돼요. 잠시 뒤 🎤 다시 말해 주세요.';
    if(me&&C.turns[C.turns.length-1]===me)C.turns.pop();render();return}
  if(me){me.text=res.heard||'';me.lang=res.lang||'none';me.self=Math.max(0,res.self|0)}
  C.last=res;V.hint=false;V.note='';V.pr=null;V.tries=0;V.srv=false;
  const react=String(res.react||'').trim();
  if(react)C.turns.push({who:'ai',text:react,ko:res.sayKo||'',a:res.aReact||''});
  if(res.done)C.done=true;
  if(me)ES.log({k:'tk',b:ID,n:C.n,lang:me.lang,self:me.self,sec:me.sec||0,heard:me.text,model:res.model||'',mom:res.mom||'',hint:V.hintN||0});
  keep();
  if(res.model){V.ph='repeat';V.ph2='';render();if(react)await play(res.aReact);await sayOr(res.aModel,res.model,.8);return}
  await afterRepeat(react)}
async function afterRepeat(reactPlayed){const res=C.last;
  if(C.done){V.ph='idle';finish();render();if(reactPlayed)await play(res.aReact);return}
  if(res.ask){C.turns.push({who:'ai',text:res.ask,ko:res.askKo||'',a:res.aAsk||''});C.n++}
  V.ph='idle';keep();render();
  if(reactPlayed)await play(res.aReact);await play(res.aAsk)}

async function start(){V.ph='wait';V.wait='Ava 선생님이 들어오고 있어요…';render();const res=await ask('start');await apply(res,null)}
async function skip(){if(V.ph!=='idle')return;stopAudio();V.ph='wait';V.wait='다른 질문을 고르는 중…';render();if(!TRY)ES.log({k:'tkskip',b:ID,n:C.n});
  /* 넘긴 질문은 차례 수에서 빼요 */C.n=Math.max(0,C.n-1);const res=await ask('skip');await apply(res,null)}
async function answerStart(){stopAudio();V.note='';try{V.rec={r:await webmStart(),cap:setTimeout(answerStop,55000)};render()}catch(e){V.note='마이크를 쓸 수 없어요. Chrome에서 마이크를 허용해 주세요.';render()}}
async function answerStop(){const R=V.rec;if(!R)return;V.rec=null;clearTimeout(R.cap);V.ph='wait';V.wait='시훈이 말을 듣고 있어요…';render();
  const a=await R.r.stop();if(!a.b64||a.sec<0.6){V.ph='idle';V.note='너무 짧아요. 🎤를 누르고 말한 뒤 ⏹를 눌러요.';render();return}
  const me={who:'me',text:'…',lang:'',sec:Math.round(a.sec*10)/10};C.turns.push(me);V.hintN=V.hint?1:0;render();
  const res=await ask('turn',a.b64);await apply(res,me)}
async function repStart(){stopAudio();V.note='';try{V.rec={r:await wavStart(),cap:setTimeout(repStop,15000)};render()}catch(e){V.note='마이크를 쓸 수 없어요. Chrome에서 마이크를 허용해 주세요.';render()}}
async function repStop(){const R=V.rec;if(!R)return;V.rec=null;clearTimeout(R.cap);V.ph2='score';render();const ref=String(C.last.model||'').replace(/[’‘]/g,"'");
  let res={err:'rec'};try{const a=await R.r.stop();res=a.sec<0.5?{err:'short'}:await ES.pron(a.b64,ref,'entalk')}catch(e){}
  V.ph2='';V.srv=!!res.err&&res.err!=='short'&&res.err!=='rec';
  if(res.err)V.note=res.err==='short'?'너무 짧아요. 🎤를 누르고 문장을 끝까지 말한 뒤 ⏹를 눌러요.':'지금은 점수 서버가 안 돼요. 듣고 따라 말하고 다음으로 가요.';
  else{V.tries++;V.pr=Object.assign({},res,{mk:marks(ref,res)});const me=lastMe();if(me){me.rep=C.last.model;me.score=Math.max(me.score||0,Math.round(res.pron||0))}
    ES.log({k:'tkrep',b:ID,n:C.n,pron:Math.round(res.pron||0),acc:Math.round(res.acc||0),flu:Math.round(res.flu||0),pros:Math.round(res.pros||0),t2:V.tries});keep()}
  render()}
async function repNext(){if(!repOk())return;stopAudio();const me=lastMe();if(me&&!me.rep)me.rep=C.last.model;V.ph='idle';await afterRepeat(false)}

/* ── 끝 ── */
function finish(){const mine=C.turns.filter(t=>t.who==='me');C.sum={self:mine.reduce((a,t)=>a+(t.self||0),0),ko:mine.filter(t=>t.lang==='ko'||t.lang==='mix').length,
    rep:mine.filter(t=>t.rep).map(t=>({m:t.rep,s:t.score==null?null:t.score})),said:mine.length};
  if(!TRY){ST.books[ID]=Object.assign({},ST.books[ID],{tk:today});
    ES.log({k:'tkend',b:ID,n:C.n,self:C.sum.self,ko:C.sum.ko,said:C.sum.said,sum:(C.last||{}).summary||'',tr:C.turns.map(t=>(t.who==='ai'?'A: ':'S'+(t.lang==='ko'||t.lang==='mix'?'(한)':'')+': ')+t.text+(t.rep?' → '+t.rep+(t.score!=null?' ('+t.score+')':''):'')).join('\n')});
    delete ST.talk[ID];ES.save()}}
function endView(){const s=C.sum||{self:0,ko:0,rep:[],said:0};
  $('#app').innerHTML=head(ES.titleOf(ID))+'<div class="main"><div class="card"><div class="wc" style="min-height:0"><div class="sumt">오늘 대화 끝! 🎉</div>'+
    '<div class="lbl">'+esc(ES.titleOf(ID))+'</div><div class="big">'+s.self+'</div><div class="lbl">영어로 혼자 말한 문장</div>'+
    (s.rep.length?'<div class="grp"><div class="lbl">오늘 새로 말해 본 영어</div><ul>'+s.rep.map((r,k)=>'<li><button class="tl b sm" data-rs="'+k+'">🔊</button> <span class="en">'+esc(r.m)+'</span>'+(r.s!=null?' · '+r.s+'점':'')+'</li>').join('')+'</ul></div>':'')+
    '<div class="nav"><a class="b p" style="text-decoration:none" href="./'+(TRY?'#try':'')+'">처음 화면</a></div></div></div></div>';
  document.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>ES.say(s.rep[+b.dataset.rs].m,.85))}

/* ── 첫 화면: 독서앱에서 다 읽은 책만 ── */
function home(){const ids=ES.order();const open=id=>TRY||readDone(id);
  const cur=Object.keys(ST.talk||{}).filter(id=>ST.talk[id]&&!ST.talk[id].done);
  let h=head('영어 책 대화')+'<div class="main"><div class="card"><div class="lbl">읽은 책 이야기를 원어민 선생님과 영어로 나눠요. 막히면 한국어로 말해도 돼요. 선생님이 영어로 바꿔 주면 따라 말해요.</div>';
  if(cur.length)h+='<div class="nav"><a class="b p" style="text-decoration:none" href="?p='+cur[0]+(TRY?'#try':'')+'">이어서 대화하기 ▶ '+esc(ES.titleOf(cur[0]))+'</a></div>';
  if(!TRY&&!ids.some(readDone))h+='<div class="msg no" style="margin-top:14px">📖 영어 독서에서 책을 다 읽으면 여기서 그 책 이야기를 할 수 있어요.</div><div class="nav"><a class="b" style="text-decoration:none" href="../en-read/">📖 영어 독서로</a></div>';
  h+='<h2 style="font:400 26px \'Do Hyeon\';color:var(--b);margin:22px 0 6px">📚 책 목차</h2><div class="lbl">🔒 책은 영어 독서에서 먼저 읽어요.</div><div class="toc">'+ids.map(id=>{const nm=esc(ES.titleOf(id)),st=(talked(id)?'<span class="tk">대화 ✓</span>':'')+(ST.talk[id]?'<span class="tk now">하는 중</span>':'');
    return open(id)?'<a class="ti" href="?p='+id+(TRY?'#try':'')+'"><span>'+nm+'</span>'+st+'</a>':'<div class="ti lock"><span>🔒 '+nm+'</span></div>'}).join('')+'</div></div></div>';
  $('#app').innerHTML=h}
function coverView(){const c=EB.cover;$('#app').innerHTML=head(ES.titleOf(ID))+'<div class="main">'+(c&&c.img?'<div class="pic"><img src="'+c.img+'" alt=""></div>':'')+
  '<div class="card"><div class="wc"><div class="wko en" style="font-family:Georgia,serif">'+esc(c?c.en:EB.title)+'</div><div class="lbl">Ava 선생님과 이 책 이야기를 해요 · 질문 '+MAX+'개쯤</div>'+
  '<div class="lbl">🎤 영어로 말해요. 막히면 한국어도 OK · 💡 도움 · ⏭ 다른 질문</div><div class="nav"><button class="b p" id="go">대화 시작 ▶</button></div></div></div></div>';
  $('#go').onclick=()=>{C=newC();keep();start()}}

/* ── 📊 엄마 리포트 ── */
async function momView(){let D;try{D=await ES.readAll(ES.SIHUN)}catch(e){ES.box('<div>기록을 못 읽었어요.</div>');return}
  const log=(D.log||[]).filter(r=>/^tk/.test(r.k));const ends=log.filter(r=>r.k==='tkend').sort((a,b)=>b.t-a.t);
  const reps=log.filter(r=>r.k==='tkrep'),turns=log.filter(r=>r.k==='tk');
  const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):'-';
  let h='<div class="mom card" style="margin:20px auto;max-width:1000px"><h2 style="font:400 28px \'Do Hyeon\';color:var(--b);margin:0">📊 영어 책 대화 리포트</h2>'+
    '<div class="lbl">가장 중요한 숫자 = 영어로 혼자 말한 문장(묻기 전에 스스로 이어 말한 문장). 한국어로 말한 횟수가 줄고, 혼자 말한 문장이 늘면 좋아지는 거예요.</div>'+
    '<h3>대화별</h3><table><tr><th>날짜</th><th>책</th><th>대답</th><th>영어로 혼자 말한 문장</th><th>한국어로 말함</th><th>따라 말하기 평균</th></tr>'+
    ends.map(e=>{const rs=reps.filter(r=>r.b===e.b&&r.d===e.d).map(r=>r.pron);return '<tr><td>'+e.d+'</td><td>'+esc(ES.titleOf(e.b))+'</td><td>'+(e.said||0)+'</td><td><b>'+(e.self||0)+'</b></td><td>'+(e.ko||0)+'</td><td>'+avg(rs)+'</td></tr>'+
      '<tr><td colspan="6">'+(e.sum?'<div style="font-size:16px">🧑‍🏫 '+esc(e.sum)+'</div>':'')+'<details><summary>대화 전문 보기</summary><pre style="white-space:pre-wrap;font-family:inherit;font-size:15px">'+esc(e.tr||'')+'</pre></details></td></tr>'}).join('')+'</table>';
  const notes=turns.filter(r=>r.mom).slice(-12).reverse();
  if(notes.length)h+='<h3>차례마다 선생님 메모(최근)</h3><ul>'+notes.map(r=>'<li><span class="lbl">'+r.d+' · '+esc(ES.titleOf(r.b))+'</span> '+esc(r.mom)+'</li>').join('')+'</ul>';
  const low=reps.filter(r=>r.pron<PASS).slice(-10).reverse();
  h+='<div class="lbl" style="margin-top:14px">따라 말하기 70점 못 넘은 차례 '+low.length+'번(최근 10개까지 셈) · 끝내지 않은 대화는 표에 안 나와요.</div><div class="nav"><a class="b" style="text-decoration:none" href="./">닫기</a></div></div>';
  $('#app').innerHTML=h}

/* ── 시작 ── */
(async()=>{await ES.login('영어 책 대화');
  if(ES.MOMH){ES.pinGate('영어 책 대화 리포트',momView);return}
  if(ES.TRYH&&!ES.TRY){ES.pinGate('영어 책 대화 미리보기',()=>{sessionStorage.setItem('enstudy:try','1');location.reload()});return}
  await ES.sync();if(!ST.talk)ST.talk={};
  const id=QP&&(window.EB_LIST||[]).some(x=>x.id===QP)?QP:null;
  if(!id){home();return}
  if(!TRY&&!readDone(id)){$('#app').innerHTML=head(ES.titleOf(id))+'<div class="main"><div class="card"><div class="msg no">🔒 이 책은 영어 독서에서 먼저 읽어요.</div><div class="nav"><a class="b p" style="text-decoration:none" href="../en-read/?p='+id+'">📖 영어 독서로</a></div></div></div>';return}
  if(!await openBook(id))return;
  const old=!TRY&&ST.talk[id];
  if(old&&!old.done&&old.turns&&old.turns.length){C=old;C.turns.forEach(t=>{delete t.a});V.ph=C.last&&C.last.model&&lastMe()&&!lastMe().rep?'repeat':'idle';render();return}
  coverView()})();
window.__T={get C(){return C},V,render,ST,momView};
})();
