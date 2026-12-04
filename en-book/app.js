/* 영어 그림책. 기록은 이 기기(enbook:v1)에 저장하고, 로그인돼 있으면 가족 Firebase(enBook)에도 올려요(sync.js).
   ⑦ 문장 읽기 = 문장마다 듣고 소리 내어 읽으면 Azure 발음 평가 점수(sync.js __pron, 독서클럽에서 옮겨 옴, 엄마 12/4) */
const ID=EB.id;
/* 새 글(EB.sents: 'en / 덩어리', 직독직해 gl, 해석 ko)이 있으면 그것을, 없으면 독서클럽 영어(CE)를 써요 */
const PS=EB.sents?{t:EB.title}:CE.P[ID];
const SENT=EB.sents?EB.sents.map(x=>({m:x.en,gl:x.gl,ko:x.ko,p:x.p})):PS.s.map(x=>({m:x[0],ko:x[2]}));
const PIN_HASH='ecc56166f1bb3c87380773626902cabde228817d55ed30b1cf51dc1188e953de';
/* 단계 번호(S.step)는 그대로 두고 보여 주는 순서만 ORDER로 정해요. 7 = ④ 문장 뜯어보기(엄마 12/3 「품사·형식 선택, 문법 분석, 직독직해」) */
/* 8 = 🎤 문장 읽기(점수), 5 = 전체 읽기(녹음해서 내 목소리 듣기) */
const STEPS=EB.an?['① 단어','② 듣기','표지','④ 독해 문제','⑤ 눈으로 읽기','⑦ 전체 낭독','','③ 직독직해·구문 분석','⑥ 문장 읽기']:['① 단어','② 따라 읽기','③ 그림책','④ 문제','⑤ 한 번 더','⑦ 전체 읽기','','','⑥ 문장 읽기'];
/* 엄마 12/4 새 순서: 표지 → ① 단어 → ② 듣기 → ③ 문장 분석·직독직해(그림과 함께) → ④ 독해 문제 → ⑤ 한 번 더 눈으로(소리 없이) → ⑥ 문장 읽기(70점 넘어야 다음) → ⑦ 전체 낭독(녹음 없음) */
const ORDER=EB.an?(EB.cover?[2]:[]).concat([0,1,7,3,4,8,5]):[0,1,2,3,4,8,5];
const PASS=70;
const LB={S:'주어',V:'동사',O:'목적어',I:'간접목적어',C:'보어',M:'부사',A:'부사',B:'부사구',D:'부사절',J:'형용사구',R:'형용사절'};
/* M(꾸미는 말)은 실제 모양대로(엄마 12/4 「정확한 영어 품사를 쓰자」): 한 낱말 = 부사, 접속사+주어+동사 = 부사절(as/after 등은 뒤에 동사가 있을 때만), 그 밖 여러 낱말 = 부사구(전치사구·to부정사) */
const SUB1=/^(as if|when|while|because|if|although|though|unless|whenever|so that|even though|even if)\b/i,SUB2=/^(as|after|before|since|until|once)\s+(?!a\b|an\b|proof\b|one\b)(\S+)/i; const FIN=/(?<![-\w])(?!advanced\b)(\w+ed|freezes|passes|experience|met|is|are|was|were|am|became|becomes|began|begins|got|gets|grew|grows|went|goes|spread|spreads|walk|walks|starts|start|came|comes|had|has|have|made|makes|took|takes|could|can|will|would|did|does|do|ran|fell|falls|saw|sees|knew|knows|found|gave|left|felt|kept|held|stood|rose|won|lost|built|led|brought|thought|told|said|wrote|sent|fought|moves|move|lives|live|gets|turns|run|runs)(?![-\w])/i; function mLabel(t){const c=t.replace(/[,.!?;:"]/g,' ').trim(),w=c.split(/\s+/);if(w.length===1)return '부사';   if(w.length>=3&&SUB1.test(c)&&!/^because of\b/i.test(c))return '부사절';const m=c.match(SUB2);if(m&&!/ing$/i.test(m[2])&&FIN.test(c.slice(m[1].length)))return '부사절';return '부사구'}
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plain=m=>m.replace(/ \/ /g,' ').replace(/[A-Z]\{([^}]*)\}/g,'$1');
function chunks(m){if(m.includes(' / '))return m.split(' / ');const re=/([A-Z])\{([^}]*)\}/g;const out=[];let last=0,r;
  while((r=re.exec(m))){const gap=m.slice(last,r.index);const mm=gap.match(/^([,.!?;:"]*)([\s\S]*)$/);
    if(out.length&&mm[1])out[out.length-1]+=mm[1];const pre=mm[2].trim();out.push((pre?pre+' ':'')+r[2]);last=re.lastIndex}
  if(out.length)out[out.length-1]+=m.slice(last).trim();return out}
const nWords=t=>(t.match(/[A-Za-z']+/g)||[]).length;
const TOTAL_WORDS=SENT.reduce((a,s)=>a+nWords(plain(s.m)),0);

/* 기록 */
const KEY='enbook:v1';
/* 👀 미리보기(엄마 12/4 「리포트랑 미리보기로 다 넘겨서 해볼수있게」): 주소 끝 #try + 엄마 번호. 기록을 남기지 않고, 모든 단계·쪽을 넘길 수 있어요 */
const TRY=location.hash==='#try'&&sessionStorage.getItem('enbook:try')==='1';
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{lv:0,log:[]}}catch(e){return{lv:0,log:[]}}}
/* 가족 Firebase에도 저장(sync.js, 로그인돼 있을 때만). _t = 마지막으로 바뀐 때 */
function save(){if(TRY)return;DB._t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}try{window.__ebPush&&window.__ebPush()}catch(e){}}
const DB=load();if(!TRY)window.EBDB=DB;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function log(o){DB.log.push(Object.assign({d:today(),id:ID,t:Date.now()},o));
  if(o.w){/* 낱말별 기록: 나중에 망각곡선(간격 복습) 앱이 읽어요 */DB.wd=DB.wd||{};const r=DB.wd[o.w]=DB.wd[o.w]||{from:ID,first:today(),quiz:[],write:[]};r.last=today();
    if(o.k==='word')r.quiz.push([today(),o.first?1:0]);if(o.k==='write')r.write.push([today(),o.ok?1:0])}
  save()}

/* 음성 */
let VOICE=null;function pickVoice(){try{const vs=speechSynthesis.getVoices().filter(v=>/^en[-_]US/i.test(v.lang));VOICE=vs.find(v=>/google/i.test(v.name))||vs.find(v=>/samantha|female|zira|jenny|aria/i.test(v.name))||vs[0]||null}catch(e){}}
try{pickVoice();speechSynthesis.onvoiceschanged=pickVoice}catch(e){}
function say(t,rate,end){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';if(VOICE)u.voice=VOICE;u.rate=rate||.9;if(end){u.onend=end;u.onerror=end}speechSynthesis.speak(u)}catch(e){if(end)end()}}
function hush(){try{speechSynthesis.cancel()}catch(e){}}

/* 상태 */
const S={step:0,i:0,tries:0,picked:[],koOn:false,bub:'',done:{}};
const WN=EB.words.length;
/* ③ 그림책은 같은 그림의 문장을 한 화면에(엄마 12/4 「같은 그림 문장은 한 방에, 좌우로」) */
const GR=[];SENT.forEach((s,i)=>{const g=GR[GR.length-1];if(g&&EB.picOf[g[g.length-1]]===EB.picOf[i])g.push(i);else GR.push([i])});
/* 엄마 책 표지(EB.cover)가 있으면 ③ 그림책 첫 장 */
const CV=EB.cover?1:0;
function pages(step){return step===0?WN*3:step===2?(EB.an?CV:GR.length+CV):step===7||step===8?SENT.length:step===3?EB.qs.length+1:1}

/* 강세·억양 표시 */
const FN=new Set('a an the and but or of to for on in at by with toward around we they it us you he she i is are was were am be do does did can could will these this that those their its when so if there would should our your my his her them from into than as while because without even just has have had'.split(' '));
function auxIdx(sg){const o=new Set();sg.forEach((x,i)=>{if(x[0]!=='V')return;for(let j=i+1;j<sg.length;j++){const y=sg[j];if(y[0]==='V'){o.add(i);return}if(y[0]==='P'||!(y[0]==='S'||'MABDJR'.includes(y[0])))return}});return o}
function segs(a){const o=[],re=/([SVOICMABDJR])\{([^}]*)\}/g;let m,last=0;while(m=re.exec(a)){const pre=a.slice(last,m.index).trim();if(pre)o.push(['P',pre]);o.push([m[1],m[2]]);last=re.lastIndex}const t=a.slice(last).trim();if(t)o.push(['P',t]);return o}
function chunkHTML(a){const sg=segs(a),ax=auxIdx(sg);return sg.map((x,i)=>ax.has(i)?'<span class="k V"><b>'+esc(x[1])+'</b><small>조동사</small></span>':x[0]==='P'?'<span class="pl">'+esc(x[1])+'</span>':'<span class="k '+x[0]+'"><b>'+esc(x[1])+'</b><small>'+('ABDJR'.includes(x[0])?LB[x[0]]:x[0]+' '+(x[0]==='M'?mLabel(x[1]):LB[x[0]]))+'</small></span>').join(' ')}
/* 뼈대는 S V I O C 순서로, 갈라진 동사(Have you ever leaned)는 V 하나로 합쳐요(엄마 12/4) */
function segRoles(a){const sh=t=>t.split(' ').slice(0,3).join(' ')+(t.split(' ').length>3?'…':'');const by={};segs(a).forEach(x=>{if('SVOIC'.includes(x[0]))(by[x[0]]=by[x[0]]||[]).push(x[1])});
  return 'SVIOC'.split('').filter(k=>by[k]).map(k=>k+'('+(k==='V'&&by.V.length>1?by.V.join(' … '):sh(by[k].join(' ')))+')').join(' + ')}
function marked(m){const t=plain(m);let h='';const toks=t.match(/[A-Za-z']+|[^A-Za-z']+/g)||[];
  toks.forEach((k,j)=>{if(/^[A-Za-z']/.test(k)){const lw=k.toLowerCase();const w=EB.match[lw];let s=esc(k);
      if(!FN.has(lw))s='<span class="st">'+s+'</span>';if(w)s='<span class="wd" data-w="'+w+'">'+s+'</span>';h+=s}
    else{let p=esc(k);if(/,/.test(k))p=p.replace(',',',<span class="ar">↗</span>');if(/[.!?]/.test(k)&&j===toks.length-1)p=p.replace(/([.!?])/,'$1<span class="ar">↘</span>');h+=p}});
  return h}

/* 따라 읽기 */
const F={on:false,t:null,si:0,ci:0,ch:SENT.map(s=>chunks(s.m)),result:null};
const wpmOf=lv=>Math.round(60*Math.pow(1.1,lv));
/* 첫 글: 밑줄 없이 혼자 읽어 시훈 빠르기를 재고(DB.base, 분당 낱말), 밑줄은 그보다 한 단계(약 10%) 빠르게 시작해요. 숫자는 엄마 보기에만. */
const SR={t0:0,again:false};
function needBase(){return S.step===1&&!DB.base}
function levelFor(w){return Math.ceil(Math.log(w*1.1/60)/Math.log(1.1))}
function selfDone(){const min=(Date.now()-SR.t0)/60000;const w=Math.round(TOTAL_WORDS/min);
  if(w>250){SR.t0=0;SR.again=true;render();return}
  DB.base=w;DB.lv=levelFor(w);save();log({k:'self',wpm:w});SR.t0=0;SR.again=false;render()}
function followLevel(){return S.step===4?DB.lv+1:DB.lv}
function stopFollow(){F.on=false;F.tok=(F.tok||0)+1;clearTimeout(F.t);hush()}
function startFollow(){stopFollow();F.on=true;F.si=0;F.ci=0;F.result=null;F.t0=Date.now();drawFollow();tick()}
function tick(){if(!F.on)return;const ms=60000/wpmOf(followLevel());const c=F.ch[F.si][F.ci];
  let dur=Math.max(400,nWords(c)*ms);if(F.ci===F.ch[F.si].length-1)dur+=ms*0.6;
  /* 소리 켜짐: 덩어리를 읽어 주고, 정해진 시간과 읽기가 둘 다 끝나면 다음 덩어리로 */
  const tok=F.tok=(F.tok||0)+1;let tDone=false,sDone=DB.snd===false||(EB.an&&S.step===4);
  const adv=()=>{if(!F.on||tok!==F.tok||!tDone||!sDone)return;F.ci++;if(F.ci>=F.ch[F.si].length){F.ci=0;F.si++}
    if(F.si>=SENT.length){F.on=false;F.result='ask';render();return}drawFollow();tick()};
  if(!sDone){const rate=Math.min(1.15,Math.max(.75,wpmOf(followLevel())/110));say(c,rate,()=>{sDone=true;adv()});setTimeout(()=>{sDone=true;adv()},dur+4000)}
  F.t=setTimeout(()=>{tDone=true;adv()},dur)}
function drawFollow(){const box=$('#follow');if(!box)return;
  box.innerHTML=F.ch.map((cs,si)=>'<div class="sn en'+(si<F.si?' past':'')+'">'+cs.map((c,ci)=>{
    let cl='c';if(F.on&&si===F.si){if(ci<F.ci)cl+=' read';else if(ci===F.ci)cl+=' now'}return '<span class="'+cl+'"'+(si===F.si&&ci===F.ci?' id="now"':'')+'>'+esc(c)+'</span>'}).join(' ')+'</div>').join('');
  const n=$('#now');if(n){const r=n.getBoundingClientRect(),br=box.getBoundingClientRect();if(r.top<br.top+40||r.bottom>br.bottom-80)box.scrollTop+=r.top-br.top-br.height*0.3}}
function followDone(ok){const k=S.step===4?'follow2':'follow1';log({k,wpm:wpmOf(followLevel()),ok});
  if(S.step===1&&ok){DB.lv++;save()}F.result=ok?'ok':'miss';S.done[S.step]=true;render()}

/* 녹음 (기기 안에서만, 서버에 안 보냄) */
const R={mr:null,url:{},on:false};
async function toggleRec(i){if(R.on&&R.mr){R.mr.stop();return}
  try{hush();const st=await navigator.mediaDevices.getUserMedia({audio:true});const mr=new MediaRecorder(st);const parts=[];
    mr.ondataavailable=e=>parts.push(e.data);mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());R.on=false;
      if(R.url[i])URL.revokeObjectURL(R.url[i]);R.url[i]=URL.createObjectURL(new Blob(parts,{type:mr.mimeType}));if(i==='all')log({k:'rec'});render()};
    R.mr=mr;R.on=true;mr.start();render()}catch(e){R.on=false;alert('마이크를 쓸 수 없어요. Chrome에서 마이크를 허용해 주세요.')}}
/* 🎤 문장 읽기: 16kHz WAV(15초 안) → 서버 pron(Azure) → 정확·유창·강세억양 + 낱말별 색. 소리는 저장 안 해요 */
const PR={on:false,wait:false,rec:null,res:{},note:''};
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
function pronMarks(ref,res){const A=wds(ref),W=(res.words||[]).filter(x=>x.err!=='Insertion');
  const one=x=>{const c=x.err==='Omission'||x.acc==null||x.acc<60||x.err==='Mispronunciation'?'wno':x.acc<80?'wmid':'wok';return {c,brk:(x.brk||[]).includes('UnexpectedBreak'),mono:!!x.mono}};
  if(W.length===A.length)return W.map(one);
  const B=W.map(x=>String(x.w||'').toLowerCase().replace(/[^a-z0-9']/g,'')),mk=A.map(()=>({c:'wno'}));let y=0;
  A.forEach((a,i)=>{const k=B.indexOf(a,y);if(k>=0&&k-y<4){mk[i]=one(W[k]);y=k+1}});return mk}
function pronHtml(i){const r=PR.res[i];if(!r)return marked(SENT[i].m);let h='',wi=0;
  (plain(SENT[i].m).match(/[A-Za-z0-9'’]+|[^A-Za-z0-9'’]+/g)||[]).forEach(k=>{if(/^[A-Za-z0-9'’]/.test(k)){const m=r.mk[wi++]||{c:'wno'};h+=(m.brk?'<span class="brk">⏸</span>':'')+'<span class="'+m.c+(m.mono?' mono':'')+'">'+esc(k)+'</span>'}else h+=esc(k)});return h}
const sc=x=>x==null?'-':Math.round(x);
async function pronStart(){hush();PR.note='';try{const r=await wavStart();PR.rec={r,cap:setTimeout(()=>pronStop(),15000)};PR.on=true;render()}
  catch(e){PR.note='마이크를 쓸 수 없어요. Chrome에서 마이크를 허용해 주세요.';render()}}
async function pronStop(){const R0=PR.rec;if(!R0)return;PR.rec=null;clearTimeout(R0.cap);const i=S.i,ref=refOf(i);PR.on=false;PR.wait=true;render();
  let res={err:'rec'};try{const a=await R0.r.stop();if(a.sec<0.5)res={err:'short'};else res=window.__pron?await window.__pron(a.b64,ref):{err:'off'}}catch(e){}
  PR.wait=false;
  PR.srvErr=!!res.err&&res.err!=='short'&&res.err!=='rec';if(res.err)PR.note=res.err==='short'?'너무 짧아요. 🎤를 누르고 문장을 끝까지 읽은 뒤 ⏹를 눌러요.':res.err==='off'?'로그인이 풀려서 점수를 못 매겨요. 📚 목차에서 다시 열어 주세요.':'지금은 점수 서버가 안 돼요. 듣고 따라 읽기만 하고 다음으로 가요.';
  else{PR.note='';PR.res[i]=Object.assign({},res,{mk:pronMarks(ref,res)});const rn=x=>x==null?null:Math.round(x);log({k:'pron',n:i+1,acc:rn(res.acc),flu:rn(res.flu),pros:rn(res.pros),pron:rn(res.pron)})}
  render()}
function pronCancel(){const R0=PR.rec;PR.rec=null;PR.on=false;PR.note='';PR.srvErr=false;if(R0){clearTimeout(R0.cap);R0.r.stop().catch(()=>{})}}
function playMine(i){if(R.url[i]){hush();new Audio(R.url[i]).play()}}
/* function assessSpeech(blob, text){ … Azure 발음 평가(강세·억양) 붙일 자리 … } */

/* 쳐서 쓰기: ① 보면서 ② 가리고. 가리고 쓴 결과를 낱말 기록(DB.wd)에 남겨요 */
const WR={w:null,ph:0,miss:0,msg:'',msgOk:false};
const norm=t=>t.trim().toLowerCase().replace(/\s+/g,' ');
function setupWrite(w){if(WR.w!==w.w){WR.w=w.w;WR.ph=0;WR.miss=0;WR.msg=''}
  const i=$('#tin');if(i){i.focus();i.onkeydown=e=>{if(e.key==='Enter')checkType(w)}}const b=$('#tok');if(b)b.onclick=()=>checkType(w)}
function checkType(w){const v=norm($('#tin').value);if(!v)return;const ok=v===w.w.toLowerCase();
  if(WR.ph===0){if(ok){WR.ph=1;WR.msg='';}else{WR.msg='글자를 하나씩 견주어 봐요.';WR.msgOk=false}}
  else if(WR.ph===1){if(ok){log({k:'write',w:w.w,ok:WR.miss===0});WR.ph=2;WR.msg='맞았어요!';WR.msgOk=true}
    else{WR.miss++;WR.msg='정답은 '+esc(w.w)+' 예요. 한 번 더 가리고 쳐 봐요.';WR.msgOk=false}}
  render()}
function leaveWrite(){WR.w=null;WR.msg=''}

/* 이동 */
function go(step,i){leaveWrite();pronCancel();stopFollow();hush();if(R.on&&R.mr)R.mr.stop();SR.t0=0;S.step=step;S.i=i||0;S.tries=0;S.picked=[];S.ph=0;S.ci=0;S.koOn=false;S.ko={};S.bub='';F.result=null;render();window.scrollTo(0,0)}
function passBlock(){if(!EB.an||S.step!==8||TRY)return false;const r=PR.res[S.i];if(r&&r.pron>=PASS)return false;if(PR.srvErr)return false;
  PR.note=r?'아직 '+sc(r.pron)+'점이에요. '+PASS+'점이 넘으면 다음 문장으로 가요. 🔊로 다시 듣고 읽어 봐요.':'먼저 🎤를 눌러 소리 내어 읽어요. '+PASS+'점이 넘으면 다음 문장으로 가요.';render();return true}
function next(){if(passBlock())return;if(S.i<pages(S.step)-1){go(S.step,S.i+1)}else{S.done[S.step]=true;const k=ORDER.indexOf(S.step);if(k<ORDER.length-1)go(ORDER[k+1],0);else{log({k:'end'});S.step=6;render()}}}
function prev(){const k=ORDER.indexOf(S.step);if(S.i>0)go(S.step,S.i-1);else if(k>0)go(ORDER[k-1],pages(ORDER[k-1])-1)}

function navHtml(){return '<div class="nav"><button class="b" id="first">⏮ 처음</button><button class="b" id="prev">◀ 이전</button><button class="b p r" id="next">다음 ▶</button></div>'}
function pickOpts(i){const a=(i+3)%WN,b=(i+5)%WN;const r=i%3;return r===0?[a,i,b]:r===1?[a,b,i]:[i,a,b]}

/* ③ 구문 분석·직독직해 도우미 */
const RO=['S','V','O','C','I','M'],RL={S:'S 주어',V:'V 동사',O:'O 목적어',C:'C 보어',I:'I 간접목적어',M:'M 부사(구·절)'};
const RW={S:'문장의 주인공이에요(~은/는/이/가).',V:'움직임이나 상태를 말해요(~한다/~이다).',O:'동사가 하는 일의 대상이에요(~을/를).',C:'주어나 목적어가 무엇인지, 어떤지 채워 줘요.',I:'누구에게 주는지 말해요(~에게).',M:'때·곳·까닭·방법을 더해 줘요. 빼도 문장이 돼요.'};
function roleOf(sg,ax,i){const r=sg[i][0];return ax.has(i)?'V':'ABDJR'.includes(r)?'M':r}
function segHTML(sg,ax,i){const x=sg[i];return ax.has(i)?'<span class="k V"><b>'+esc(x[1])+'</b><small>조동사</small></span>':'<span class="k '+x[0]+'"><b>'+esc(x[1])+'</b><small>'+('ABDJR'.includes(x[0])?LB[x[0]]:x[0]+' '+(x[0]==='M'?mLabel(x[1]):LB[x[0]]))+'</small></span>'}
function glOpts(i,ci){const g=k=>(SENT[k]&&SENT[k].gl||'').split(' / ').filter(Boolean);const own=g(i),ans=own[ci],out=[];
  const pool=own.slice(ci+1).concat(own.slice(0,ci)).concat(g(i+1),g(i-1),g(i+2),g(i-2));for(const x of pool){if(out.length>=2)break;if(x!==ans&&!out.includes(x))out.push(x)}
  const r=(i+ci)%3;out.splice(r,0,ans);return out}
function anAns(){const a=EB.an[S.i],s=SENT[S.i];if(S.ph===0)return s.gl.split(' / ')[S.ci];
  if(S.ph===1){const sg=segs(a.mk),ax=auxIdx(sg),ri=sg.map((x,i)=>x[0]==='P'?-1:i).filter(i=>i>=0);return RL[roleOf(sg,ax,ri[S.ci])]}
  return S.ph===2?a.f+'형식':a.a}
function anext(){const a=EB.an[S.i],s=SENT[S.i];const n=S.ph===0?chunks(s.m).length:S.ph===1?segs(a.mk).filter(x=>x[0]!=='P').length:0;
  if(S.ph<2&&S.ci<n-1)S.ci++;else{S.ph++;S.ci=0}S.tries=0;S.picked=[];render()}

function render(){const app=$('#app');
  const head='<div class="top"><h1>📗 '+esc(PS.t)+'</h1><div class="chips">'+ORDER.map(k=>'<button class="chip'+(k===S.step?' on':S.done[k]?' done':'')+'" data-s="'+k+'">'+STEPS[k]+'</button>').join('')+'</div>'+(TRY?'<span class="chip on" style="background:#fdf0e3;color:#a0522d">👀 미리보기 · 기록 안 남아요</span>':'')+'<a class="lock" href="./'+(TRY?'#try':'')+'" aria-label="목차" style="text-decoration:none">📚</a><button class="lock" id="lock" aria-label="엄마">🔒</button></div>';
  let body='';
  if(S.step===9){body=momHtml()}
  else if(S.step===5){body='<div class="main"><div class="card side" style="flex:1"><div class="lbl">글 전체를 처음부터 끝까지 소리 내어 읽어요. 모르는 문장은 눌러서 듣고 따라 읽어요. 다 읽으면 「다 읽었어요」를 눌러요.</div>'+
      '<div class="follow" style="font-size:26px;line-height:1.9">'+SENT.map((x,i)=>'<div class="sent en" data-si="'+i+'" style="font-size:inherit"><span class="ar" style="font-size:20px">🔊</span> '+marked(x.m)+'</div>').join('')+'</div>'+
      '<div class="rec"><button class="b p" id="readdone">다 읽었어요</button></div>'+navHtml()+'</div></div>'}
  else if(S.step===8){const pic=EB.pics[EB.picOf[S.i]],r=PR.res[S.i];
    body='<div class="main"><div class="card pic">'+pic.s+'<div class="cap">'+esc(pic.c)+'</div></div><div class="card side"><div class="pg">문장 '+(S.i+1)+' / '+SENT.length+'</div>'+
      '<div class="lbl">🔊로 먼저 듣고, 🎤를 눌러 소리 내어 읽어요. 다 읽으면 ⏹를 눌러요.</div><div class="sent en">'+pronHtml(S.i)+'</div>'+
      '<div class="rec"><button class="b" id="say">🔊 듣기</button><button class="b'+(PR.on?' on':'')+'" id="prec"'+(PR.wait?' disabled':'')+'>'+(PR.on?'⏹ 다 읽었어요':PR.wait?'점수 매기는 중…':r?'🎤 다시 읽기':'🎤 읽기')+'</button></div>'+
      (r?'<div class="score">'+(EB.an?(r.pron>=PASS?'✓ 통과 · ':'70점이 넘으면 통과 · '):'')+'발음 <b>'+sc(r.pron)+'</b>점 · 정확 '+sc(r.acc)+' · 유창 '+sc(r.flu)+' · 강세·억양 '+sc(r.pros)+'</div><div class="lbl" style="font-size:16px"><span class="wok">초록</span> 잘 읽었어요 · <span class="wmid">주황</span> 조금 더 · <span class="wno">빨강</span> 다시 들어 봐요 · ⏸ 끊지 말고 이어 읽어요</div>':'')+
      (PR.note?'<div class="msg no">'+esc(PR.note)+'</div>':'')+'<div class="grow"></div>'+navHtml()+'</div></div>'}
  else if(S.step===6){body='<div class="main"><div class="card center" style="flex:1"><div class="end">오늘 그림책 끝!</div><p class="lbl" style="margin-top:12px">'+['','','','','','','여섯','일곱','여덟'][ORDER.filter(k=>k!==2).length]+' 단계를 모두 했어요.</p><button class="b" id="again">⏮ 처음부터 다시</button></div></div>'}
  else if(S.step===0&&S.i<WN*2&&S.i%2===1){const wi=(S.i-1)/2;const w=EB.words[wi];
    const ph=WR.w===w.w?WR.ph:0;const hide=ph>=1;
    body='<div class="main"><div class="card side" style="flex:1"><div class="pg">쳐서 쓰기 '+(wi+1)+' / '+WN+'</div><div class="word en" style="font-size:52px;margin:4px 0">'+(hide&&ph<2?'<span style="color:var(--fade)">'+'•'.repeat(w.w.length)+'</span>':esc(w.w))+' <button class="b" id="sayw" style="vertical-align:middle">🔊</button> <span class="ko-big" style="font-size:26px">'+esc(w.ko)+'</span></div>'+
      '<div class="lbl" style="margin-top:8px">'+(ph===0?'① 보면서 똑같이 쳐요':ph===1?'② 이번엔 가리고 쳐요. 소리를 들어도 좋아요':'다 썼어요!')+'</div>'+
      (ph<2?'<input class="tin en" id="tin" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><div class="nav"><button class="b p" id="tok">확인</button></div>':'')+
      (WR.msg?'<div class="msg '+(WR.msgOk?'ok':'no')+'">'+WR.msg+'</div>':'')+'<div class="grow"></div>'+navHtml()+'</div></div>'}
  else if(S.step===0){const half=S.i<WN*2;const wi=half?S.i/2:S.i-WN*2;const w=EB.words[wi];const s=SENT[w.s-1];
    const pic=EB.pics[EB.picOf[w.s-1]];
    if(half){body='<div class="main"><div class="card pic">'+pic.s+'<div class="cap">'+esc(pic.c)+'</div></div><div class="card side"><div class="pg">낱말 '+(wi+1)+' / '+WN+'</div>'+
      '<div class="word en">'+esc(w.w)+'</div><div class="syl en">'+w.sy.map(x=>x===x.toUpperCase()?'<b>'+esc(x.toLowerCase())+'</b>':esc(x)).join(' · ')+'</div><div class="hint">진한 부분을 세게 읽어요</div>'+
      '<div class="ko-big">'+esc(w.ko)+'</div><div class="ex en">'+marked(s.m)+'</div><div class="ex-ko">'+esc(s.ko)+'</div>'+
      '<div class="rec"><button class="b" id="sayw">🔊 낱말 듣기</button><button class="b" id="says">🔊 문장 듣기</button></div><div class="grow"></div>'+navHtml()+'</div></div>'}
    else{const opts=pickOpts(wi);const solved=S.picked.includes(wi)||S.tries>=2;
      body='<div class="main"><div class="card side" style="flex:1"><div class="pg">낱말 확인 '+(wi+1)+' / '+WN+'</div><div class="big-q" style="margin-top:10px">이 낱말의 뜻은?</div><div class="word en" style="font-size:54px">'+esc(w.w)+' <button class="b" id="sayw" style="vertical-align:middle">🔊</button></div>'+
      '<div class="opts">'+opts.map(j=>{let c='opt';if(S.picked.includes(j))c+=j===wi?' ok':' no';else if(S.tries>=2&&j===wi)c+=' ok';return '<button class="'+c+'" data-o="'+j+'"'+(solved?' disabled':'')+'>'+esc(EB.words[j].ko)+'</button>'}).join('')+'</div>'+
      (S.picked.includes(wi)?'<div class="msg ok">맞았어요.</div>':S.tries===1?'<div class="msg no">다시 골라 봐요.</div>':'')+
      (S.tries>=2&&!S.picked.includes(wi)?'<div class="why">정답은 <b>'+esc(w.ko)+'</b>예요. <div class="en">'+esc(plain(s.m))+'</div>'+esc(s.ko)+'</div>':'')+
      '<div class="grow"></div>'+navHtml()+'</div></div>'}}
  else if(S.step===1||S.step===4){
    if(needBase()){body='<div class="main"><div class="card side" style="flex:1"><div class="lbl">'+(SR.again?'끝까지 다 읽고 나서 눌러 주세요. 다시 해 봐요.':'먼저 혼자 읽어요. 내 빠르기로 끝까지 읽고 「다 읽었어요」를 눌러요. 소리 내어 읽어도 좋아요.')+'</div>'+
      (SR.t0?'<div class="follow en">'+SENT.map(x=>'<div class="sn past">'+esc(plain(x.m))+'</div>').join('')+'</div><div class="nav"><button class="b p" id="selfdone">다 읽었어요</button></div>':'<div class="center"><button class="b p" id="selfgo">▶ 글 열기</button></div>')+navHtml()+'</div></div>';app.innerHTML=head+body;bind();return}
    let inner='<div class="follow en" id="follow"></div>';
    if(F.result==='ask')inner='<div class="center"><div class="big-q">어땠어요?</div><div class="rec"><button class="b p" id="fok">잘 따라갔어요</button><button class="b" id="fmiss">놓쳤어요</button></div></div>';
    else if(F.result==='ok')inner='<div class="center"><div class="big-q">잘했어요!</div><p class="lbl">'+(S.step===1?'다음 글은 밑줄이 조금 더 빨리 가요.':'아는 글이라 더 빨리 읽었어요.')+'</p></div>';
    else if(F.result==='miss')inner='<div class="center"><div class="big-q">괜찮아요.</div><p class="lbl">'+(S.step===1?'다음 글도 지금 빠르기로 해요.':'다음에 또 해 봐요.')+'</p><button class="b" id="fre">한 번 더 해 보기</button></div>';
    body='<div class="main"><div class="card side" style="flex:1"><div class="lbl">'+(S.step===1?'소리를 들으면서 파란 밑줄을 따라 읽어요.':EB.an?'이번엔 소리 없이 눈으로만 파란 밑줄을 따라 읽어요. 뜻을 떠올리면서요.':'아까 읽은 글이에요. 한 번 더 들으면서 밑줄을 따라 읽어요.')+'</div>'+inner+
      (F.result?'':'<div class="nav"><button class="b p" id="fgo">'+(F.on?'⏸ 멈추기':'▶ 시작')+'</button>'+(EB.an&&S.step===4?'':'<button class="b" id="fsnd">'+(DB.snd===false?'🔈 소리 켜기':'🔊 소리 끄기')+'</button>')+'</div>')+navHtml()+'</div></div>'}
  else if(S.step===2&&CV&&S.i===0){body='<div class="main"><div class="card pic"><img class="gp cov" src="'+EB.cover.img+'" alt=""></div><div class="card side"><div class="pg">표지</div><div class="sent en" style="font-size:40px">'+esc(EB.cover.en)+'</div><div class="ko-line">'+esc(PS.t)+'</div><div class="rec"><button class="b" id="say">🔊 제목 듣기</button></div><div class="grow"></div>'+navHtml()+'</div></div>'}
  else if(S.step===2){const g=GR[S.i-CV];const pic=EB.pics[EB.picOf[g[0]]];const fs=g.length>=4?26:g.length===3?29:g.length===2?32:36;S.ko=S.ko||{};
    body='<div class="main"><div class="card pic">'+pic.s+'<div class="cap">'+esc(pic.c)+'</div></div><div class="card side"><div class="pg">'+(GR.length<SENT.length?'그림 '+(S.i-CV+1)+' / '+GR.length+' · ':'')+'문장 '+(g[0]+1)+(g.length>1?'~'+(g[g.length-1]+1):'')+' / '+SENT.length+'</div>'+
      '<div class="gsl">'+g.map(i=>{const s=SENT[i];return '<div class="gs">'+(g.length>1?'<div class="gsb"><button class="b sm" data-say="'+i+'" aria-label="듣기">🔊</button><button class="b sm" data-slow="'+i+'" aria-label="천천히">🐢</button></div>':'')+'<div><div class="sent en" data-sn="'+i+'" style="font-size:'+fs+'px;margin-top:0">'+marked(s.m)+'</div>'+
        (S.ko[i]?'<div class="ko-line">'+(s.gl?'<div style="color:var(--b);font-size:18px">'+esc(s.gl)+'</div>':'')+esc(s.ko)+'</div>':'')+'</div></div>'}).join('')+'</div>'+
      (S.bub?'<div><span class="bubble">'+esc(S.bub)+'</span></div>':'')+
      '<div class="hint">문장을 누르면 우리말이 나와요. 진한 낱말은 세게, ↗는 올리고 ↘는 내려 읽어요.</div>'+
      '<div class="rec"><button class="b" id="say">🔊 '+(g.length>1?'다 듣기':'듣기')+'</button><button class="b" id="slow">🐢 천천히</button></div>'+
      '<div class="grow"></div>'+navHtml()+'</div></div>'}
  else if(S.step===3&&S.i===EB.qs.length){const ps=[];SENT.forEach(s=>{(ps[s.p||0]=ps[s.p||0]||[]).push(s)});
    body='<div class="main"><div class="card side" style="flex:1"><div class="big-q">전체 해석</div><div class="lbl">내가 이해한 것과 맞는지 맞춰 봐요. 우리말 문장을 누르면 영어가 나와요.</div>'+
      ps.map(p=>'<p class="whole">'+p.map(s=>'<span class="wk" data-wi="'+SENT.indexOf(s)+'">'+esc(s.ko)+'</span>').join(' ')+'</p>').join('')+
      (S.bub?'<div class="why en">'+esc(S.bub)+'</div>':'')+'<div class="grow"></div>'+navHtml()+'</div></div>'}
  else if(S.step===7){const a=EB.an[S.i],s=SENT[S.i];const opF=[a.f-1,a.f,a.f+1].map(x=>x<1?a.f+2:x>5?a.f-2:x).sort();
    /* ③ 순서(엄마 12/4 「직독직해 먼저, 뼈대 직접 고르기」): 0 직독직해 덩어리 뜻 → 1 뼈대 역할 → 2 형식 → 3 품사 → 4 다 보기 */
    const ec=chunks(s.m),gc=(s.gl||'').split(' / '),glOk=!!s.gl&&gc.length===ec.length;if(S.ph===0&&!glOk)S.ph=1;
    const sg=segs(a.mk),ax=auxIdx(sg),ri=sg.map((x,i)=>x[0]==='P'?-1:i).filter(i=>i>=0);
    const pic=EB.pics[EB.picOf[S.i]];const ph=S.ph,done=ph===4;let q=null,top='';
    if(ph===0){const o=glOpts(S.i,S.ci);q={t:'<b class="en">'+esc(ec[S.ci])+'</b> 는 무슨 뜻일까요?',o,ans:gc[S.ci],why:''};
      top='<div class="lbl">앞에서부터 덩어리로 뜻을 잡아요 ('+(S.ci+1)+' / '+ec.length+')</div><div class="jj">'+ec.map((c,k)=>k<S.ci?'<span class="jb"><b class="en">'+esc(c)+'</b><small>'+esc(gc[k])+'</small></span>':k===S.ci?'<span class="jb cur"><b class="en">'+esc(c)+'</b><small>?</small></span>':'<span class="jf en">'+esc(c)+'</span>').join('')+'</div>'}
    else if(ph===1){const si=ri[S.ci],r=roleOf(sg,ax,si);q={t:'<b class="en">'+esc(sg[si][1])+'</b> 는 문장에서 무슨 역할일까요?',o:RO.filter(x=>x!=='I'||ri.some(j=>sg[j][0]==='I')).map(x=>RL[x]),ans:RL[r],why:RW[r]};
      top='<div class="lbl">문장의 뼈대를 찾아요 ('+(S.ci+1)+' / '+ri.length+')</div><div class="kk">'+sg.map((x,i)=>x[0]==='P'?'<span class="pl">'+esc(x[1])+'</span>':ri.indexOf(i)<S.ci?segHTML(sg,ax,i):i===si?'<span class="k cur"><b>'+esc(x[1])+'</b><small>?</small></span>':'<span class="pl">'+esc(x[1])+'</span>').join(' ')+'</div>'}
    else if(ph===2){q={t:'이 문장의 뼈대는 몇 형식일까요?',o:opF.map(x=>x+'형식'),ans:a.f+'형식',why:'뼈대 = '+segRoles(a.mk)};top='<div class="kk">'+chunkHTML(a.mk)+'</div>'}
    else if(ph===3){const sh=plain(s.m).replace(new RegExp('\\b'+a.w.replace(/ /g,'\\s')+'\\b'),'\u0001$&\u0002');
      q={t:'밑줄 친 <b class="en">'+esc(a.w)+'</b>는 무슨 품사일까요?',o:a.o.slice().sort(),ans:a.a,why:a.why};top='<div class="sent en an">'+esc(sh).replace('\u0001','<u class="tw">').replace('\u0002','</u>')+'</div>'}
    const solved=q&&(S.picked.includes(q.ans)||S.tries>=2),last=ph<2&&S.ci>=(ph===0?ec.length:ri.length)-1;
    const nxt=ph<2&&!last?'다음 덩어리 ▶':ph===0?'뼈대 찾기 ▶':ph===1?'형식 고르기 ▶':ph===2?'품사 고르기 ▶':'다 보기 ▶';
    body='<div class="main"><div class="card pic">'+pic.s+'</div><div class="card side scr"><div class="pg">직독직해·구문 분석 '+(S.i+1)+' / '+SENT.length+'</div>'+
      (done?'':'<div class="sent en" style="font-size:24px;color:var(--fade)">'+esc(plain(s.m))+'</div>'+top+'<div class="q">'+q.t+'</div><div class="opts row">'+q.o.map(o=>{let c='opt';if(S.picked.includes(o))c+=o===q.ans?' ok':' no';else if(S.tries>=2&&o===q.ans)c+=' ok';return '<button class="'+c+'" data-o="'+esc(o)+'"'+(solved?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>'+
        (S.tries===1&&!S.picked.includes(q.ans)?'<div class="msg no">다시 골라 봐요.</div>':'')+
        (solved?'<div class="why">'+(S.picked.includes(q.ans)?'맞았어요. ':'정답은 <b>'+esc(q.ans)+'</b>예요. ')+esc(q.why)+'</div><div class="nav"><button class="b p r" id="anext">'+nxt+'</button></div>':''))+
      (done?'<div class="sent en an">'+esc(plain(s.m))+'</div><div class="lbl" style="margin-top:6px">문장의 뼈대</div><div class="kk">'+chunkHTML(a.mk)+'</div>'+
        '<div class="why"><b>'+a.f+'형식</b> · '+esc(a.gr)+'</div>'+
        (glOk?'<div class="lbl" style="margin-top:10px">직독직해 (앞에서부터 덩어리로)</div><div class="jj">'+ec.map((c,k)=>'<span class="jb"><b class="en">'+esc(c)+'</b><small>'+esc(gc[k])+'</small></span>').join('')+'</div>':s.gl?'<div class="lbl" style="margin-top:10px">직독직해</div><div class="gl">'+esc(s.gl)+'</div>':'')+'<div class="ko-line">'+esc(s.ko)+'</div>'+
        '<div class="rec"><button class="b" id="say">🔊 듣기</button></div>':'')+
      '<div class="grow"></div>'+(done||TRY?navHtml():'')+'</div></div>'}
  else if(S.step===3){const q=EB.qs[S.i];const solved=S.picked.includes(q.a)||S.tries>=2;
    body='<div class="main"><div class="card side" style="flex:1"><div class="pg">문제 '+(S.i+1)+' / '+EB.qs.length+'</div><div class="q en">'+esc(q.q)+'</div>'+
      '<div class="opts">'+q.o.map((o,j)=>{let c='opt en';if(S.picked.includes(j))c+=j===q.a?' ok':' no';else if(S.tries>=2&&j===q.a)c+=' ok';return '<button class="'+c+'" data-q="'+j+'"'+(solved?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>'+
      (S.picked.includes(q.a)?'<div class="msg ok">맞았어요.</div>':S.tries===1?'<div class="msg no">다시 골라 봐요.</div>':'')+
      (S.tries>=2&&!S.picked.includes(q.a)?'<div class="why">정답은 <b class="en">'+esc(q.o[q.a])+'</b> 예요. '+esc(q.r)+'</div>':'')+
      '<div class="grow"></div>'+navHtml()+'</div></div>'}
  app.innerHTML=head+body;bind();if(S.step===1||S.step===4)drawFollow()}

function bind(){const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>go(+c.dataset.s,0));
  on('#lock',momOpen);on('#first',()=>go(S.step,0));on('#prev',prev);on('#next',next);on('#again',()=>{S.done={};go(ORDER[0],0)});
  if(S.step===0){const wi=S.i<WN*2?Math.floor(S.i/2):S.i-WN*2;const w=EB.words[wi];if(S.i<WN*2&&S.i%2===1)setupWrite(w);on('#sayw',()=>say(w.w,.8));on('#says',()=>say(plain(SENT[w.s-1].m)));
    document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const j=+b.dataset.o;if(S.picked.includes(j))return;S.picked.push(j);
      if(j===wi){log({k:'word',w:w.w,first:S.tries===0})}else{S.tries++;if(S.tries>=2)log({k:'word',w:w.w,first:false})}render()})}
  on('#selfgo',()=>{SR.t0=Date.now();render()});on('#selfdone',selfDone);
  if(S.step===1||S.step===4){on('#fgo',()=>{if(F.on){stopFollow();render()}else startFollow();const b=$('#fgo');if(b)b.textContent=F.on?'⏸ 멈추기':'▶ 시작'});
    on('#fsnd',()=>{DB.snd=DB.snd===false;save();const b=$('#fsnd');if(b)b.textContent=DB.snd===false?'🔈 소리 켜기':'🔊 소리 끄기'});on('#fok',()=>followDone(true));on('#fmiss',()=>followDone(false));on('#fre',()=>{F.result=null;render();startFollow()})}
  if(S.step===2&&CV&&S.i===0){on('#say',()=>say(EB.cover.en,.85))}
  else if(S.step===2){const t=GR[S.i-CV].map(i=>plain(SENT[i].m)).join(' ');on('#say',()=>say(t));on('#slow',()=>say(t,.6));
    document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(plain(SENT[+b.dataset.say].m)));document.querySelectorAll('[data-slow]').forEach(b=>b.onclick=()=>say(plain(SENT[+b.dataset.slow].m),.6));
    document.querySelectorAll('[data-sn]').forEach(d=>d.onclick=e=>{const wd=e.target.closest('.wd');if(wd){const w=EB.words.find(x=>x.w===wd.dataset.w);S.bub=w?w.w+' = '+w.ko:'';say(wd.textContent,.8)}else{const i=+d.dataset.sn;S.ko[i]=!S.ko[i]}render()})}
  if(S.step===5){on('#readdone',()=>{log({k:'read'});next()});document.querySelectorAll('[data-si]').forEach(d=>d.onclick=()=>say(plain(SENT[+d.dataset.si].m),.85))}
  if(S.step===8){on('#say',()=>{if(!PR.on)say(plain(SENT[S.i].m),.85)});on('#prec',()=>{if(PR.on)pronStop();else if(!PR.wait)pronStart()})}
  if(S.step===3&&S.i===EB.qs.length){document.querySelectorAll('[data-wi]').forEach(d=>d.onclick=()=>{const s=SENT[+d.dataset.wi];S.bub=plain(s.m);say(S.bub,.85);render()})}
  if(S.step===7){on('#say',()=>say(plain(SENT[S.i].m)));on('#anext',anext);
    document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=b.dataset.o,ans=anAns();if(S.picked.includes(o))return;S.picked.push(o);
      const k=['glc','role','form','pos'][S.ph];if(o===ans){log({k,n:S.i+1,first:S.tries===0});if(S.ph<2&&S.tries===0){anext();return}}else{S.tries++;if(S.tries>=2)log({k,n:S.i+1,first:false})}render()})}
  if(S.step===3&&S.i<EB.qs.length){const q=EB.qs[S.i];document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const j=+b.dataset.q;if(S.picked.includes(j))return;S.picked.push(j);
      if(j===q.a){log({k:'q',n:S.i+1,first:S.tries===0})}else{S.tries++;if(S.tries>=2)log({k:'q',n:S.i+1,first:false})}render()})}
  if(S.step===9){on('#pinok',async()=>{if(await pinOk($('#pin').value)){S.mom=true;render()}else{$('#pinmsg').textContent='번호가 달라요.'}});on('#momx',()=>go(ORDER[0],0));on('#rebase',()=>{delete DB.base;save();render()});on('#lvup',()=>{DB.lv++;save();render()});on('#lvdn',()=>{DB.lv=DB.lv-1;save();render()});
    const p=$('#pin');if(p){p.focus();p.onkeydown=e=>{if(e.key==='Enter')$('#pinok').click()}}}
}

/* 엄마 보기 */
async function pinOk(v){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('math-notebook:'+v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')===PIN_HASH}catch(e){return false}}
function momOpen(){stopFollow();hush();S.step=9;render()}
function momHtml(){if(!S.mom)return '<div class="main"><div class="card center" style="flex:1"><div class="big-q">엄마 비밀번호</div><input class="pin" id="pin" type="password" inputmode="numeric"><div class="msg no" id="pinmsg"></div><div class="nav"><button class="b p" id="pinok">열기</button><button class="b" id="momx">닫기</button></div></div></div>';
  const rows=DB.log.slice().reverse();const byDay={};DB.log.forEach(r=>{const k=r.d+' '+r.id;(byDay[k]=byDay[k]||{f1:'',f2:'',w:[0,0],q:[0,0],a:[0,0],rec:0,pr:{}});if(r.k==='rec'||r.k==='read')byDay[k].rec++;if(r.k==='pron')byDay[k].pr[r.n]=r.pron;const o=byDay[k];
    if(r.k==='follow1')o.f1=r.wpm+(r.ok?' ✓':' 놓침');if(r.k==='follow2')o.f2=r.wpm+(r.ok?' ✓':' 놓침');if(r.k==='word'){o.w[1]++;if(r.first)o.w[0]++}if(r.k==='q'){o.q[1]++;if(r.first)o.q[0]++}if(['pos','form','role','glc'].includes(r.k)){o.a[1]++;if(r.first)o.a[0]++}});
  return '<div class="main mom"><div class="card side" style="flex:1"><div class="big-q">엄마 보기 · 영어 그림책 (이 기기 기록 · 전체 기록은 목차 주소 끝에 #mom)</div>'+
    '<div class="lbl">낱말 기록(쳐서 쓰기·확인): '+Object.keys(DB.wd||{}).length+'개 낱말</div><div class="lbl">처음 혼자 읽은 빠르기: '+(DB.base?'분당 '+DB.base+'낱말':'아직 안 잼')+' <button class="b" id="rebase">다시 재기</button></div><div class="lbl">따라 읽기 빠르기 단계: '+DB.lv+' (분당 '+wpmOf(DB.lv)+'낱말) · 이 글 '+TOTAL_WORDS+'낱말 <button class="b" id="lvdn">느리게</button> <button class="b" id="lvup">빠르게</button></div>'+
    '<table><tr><th>날짜·글</th><th>따라 읽기 1차(분당 낱말)</th><th>한 번 더(분당 낱말)</th><th>단어 처음 맞힘</th><th>직독직해·구문 분석 처음 맞힘</th><th>문제 처음 맞힘</th><th>문장 읽기(평균 발음 점수)</th><th>전체 낭독</th></tr>'+
    Object.keys(byDay).reverse().map(k=>{const o=byDay[k];return '<tr><td>'+esc(k)+'</td><td>'+esc(o.f1||'-')+'</td><td>'+esc(o.f2||'-')+'</td><td>'+o.w[0]+' / '+o.w[1]+'</td><td>'+o.a[0]+' / '+o.a[1]+'</td><td>'+o.q[0]+' / '+o.q[1]+'</td><td>'+(()=>{const v=Object.values(o.pr).filter(x=>x!=null&&x!=='-');return v.length?v.length+'문장 · '+Math.round(v.reduce((a,b)=>a+b,0)/v.length)+'점':'-'})()+'</td><td>'+(o.rec?o.rec+'번':'-')+'</td></tr>'}).join('')+'</table>'+
    (rows.length?'':'<p class="lbl">아직 기록이 없어요.</p>')+'<div class="grow"></div><div class="nav"><button class="b" id="momx">닫기</button></div></div></div>'}

S.step=ORDER[0];render();
