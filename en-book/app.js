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
function pages(step){return step===0?WN*3:step===2?(EB.an?CV:GR.length+CV):step===7||step===8?SENT.length:step===3?EB.qs.length:1}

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

/* ③ 문장 해부(엄마 12/4 「문장 구조 자체를 배우는 과정이 먼저」): EB.dx[문장]이 있으면 이 엔진.
   순서: 어휘 → 끊어 읽기 → 동사 찾기 → 사건 나누기(접속사·주절) → 절마다 성분(의미 질문 먼저, 용어는 나중) → 명사구 속(중심 낱말·꾸밈) → 절의 역할 → 구조 그림 → 직독직해 → 도움 없이 해석 → 확인(뼈대·형식·품사).
   깊이 d: 1 = 끊어 읽기·동사·직독직해·해석, 2 = +사건·성분·절 역할·구조·확인, 3 = +어휘·명사구 속. 여러 번 처음에 맞힌 개념(DB.mast)은 설명을 줄여요. */
const DXADV=new Set('also usually not never sometimes often always still just ever gradually quickly slowly really'.split(' '));
const DXQL={S:'누가? 무엇이?',V:'한다? 된다?',O:'무엇을?',C:'어떤 상태? 무엇?',I:'누구에게?',M:'어떻게? 언제? 어디서?'};
function dxVlist(i){const D=EB.dx[i],s=plain(SENT[i].m);const rows=[];const mains=D.c.filter(c=>c.t!=='sub');
  mains.forEach(c=>c.p.forEach(p=>{if(p.imp)return;rows.push({s:p.s,ko:p.ko||'',at:s.indexOf(p.s,s.indexOf(c.s)),r:p.r,lab:p.r+' · '+DXRN[p.r].replace('꾸며 주는 말(수식어)','꾸며 주는 말')+(p.r==='M'&&p.tg?' (→ '+p.tg+')':'')})}));
  D.c.filter(c=>c.t==='sub').forEach(c=>{if(rows.some(r=>r.s.includes(c.s)))return;const kk=DXKIND[c.kind]||['',c.kind];rows.push({s:c.s,ko:c.ko||'',at:s.indexOf(c.s),r:'M',lab:'M · '+(kk[1]||'종속절')})});
  rows.sort((a,b)=>a.at-b.at);
  return '<div class="dxvl">'+rows.map(r=>'<div class="vr '+r.r+'"><b class="en">'+esc(r.s.replace(/[,.?!]$/,''))+'</b>'+(r.ko?'<span class="ko">'+esc(r.ko)+'</span>':'')+'<small>'+esc(r.lab)+'</small></div>').join('')+'</div>'}
const DXRN={S:'주어',V:'동사',O:'목적어',C:'보어',I:'간접목적어',M:'꾸며 주는 말(수식어)'};
const DXKIND={시간:['주절의 사건이 언제 일어나는지 알려 줘요','시간의 부사절'],이유:['주절의 사건이 왜 일어나는지 알려 줘요','이유의 부사절'],조건:['만약 ~라면 하고 조건을 알려 줘요','조건의 부사절'],
  명사꾸밈:['앞에 있는 명사를 꾸며 줘요','명사를 꾸미는 절(형용사절)'],보어:['be동사 뒤에서 주어가 무엇인지 채워 줘요','보어 자리의 명사절'],목적어:['동사의 목적어(무엇을) 자리에 들어가요','목적어 자리의 명사절'],대조:['주절과 반대되거나 비교되는 내용을 알려 줘요','대조의 부사절'],비례:['주절과 함께 "~할수록" 늘어나는 정도를 알려 줘요','비례의 부사절'],결과:['앞의 정도(so ~) 때문에 생기는 결과를 알려 줘요','결과의 부사절'],모양:['주절이 "어떤 모습으로" 보이는지 알려 줘요','모양(방법)의 부사절']};
const DXCONJ=['~할 때','~ 때문에','만약 ~라면','~이지만','그리고','그러나','~하면서','~하는 이유','~라는 것','~하는 반면','~할 때까지','그래서','또는','마치 ~처럼','~하기 전에'];
const DXWHY={S:'주어는 동사 앞에서 「누가? 무엇이?」에 답하는 덩어리예요. 동사를 찾고, 그 일을 하는 것이 누구(무엇)인지 생각해 봐요.',
  O:'목적어는 동사 뒤에서 「무엇을? 누구를?」에 답해요. 동사가 하는 일을 받는 대상을 찾아봐요.',
  C:'보어는 주어(또는 목적어)가 「무엇인지, 어떤 상태인지」 채워 줘요. 「주어 = ?」로 놓고 생각해 봐요.',
  I:'간접목적어는 「누구에게?」에 답해요.',
  M:'꾸며 주는 말은 가까이 있는 말을 꾸며요. -ly 부사나 「언제·어디서·어떻게」는 보통 동사를 꾸미고, 형용사는 명사를 꾸며요.'};
function dxM(){return DB.mast||(DB.mast={})}
function dxKnow(k){return (dxM()[k]||0)>=3}
function dxBump(k,ok){const m=dxM();m[k]=Math.max(0,(m[k]||0)+(ok?1:-1));save()}
function dxTok(s){const t=[];const re=/\S+/g;let m;while(m=re.exec(s)){const w=m[0].replace(/^[^\w'’]+|[^\w'’%]+$/g,'');t.push({w,raw:m[0],a:m.index,b:m.index+m[0].length})}return t}
function dxSpan(s,toks,txt,within){if(!txt||txt[0]==='(')return[];let st=-1;if(within){const wi=s.indexOf(within);if(wi>=0){const j=s.indexOf(txt,wi);if(j>=0&&j<wi+within.length)st=j}}if(st<0)st=s.indexOf(txt);if(st<0)return[];const e=st+txt.length;return toks.map((t,i)=>t.a<e&&t.b>st?i:-1).filter(i=>i>=0)}
function dxRot(arr,k){const n=arr.length;return arr.map((_,i)=>arr[(i+k)%n])}
function dxOpts(ans,others,seed){const o=[ans];for(const x of others){if(o.length>=3)break;if(x&&!o.includes(x))o.push(x)}return dxRot(o,seed%o.length)}
/* 문장 하나의 단계 목록 — 엄마 12/4 「GPT 스타일」: 상자마다 뜻(직독직해)이 보이는 4단계 → 직독직해 → 혼자 해석 */
function dxSteps(i){return bSteps(i)}
function dxStepsOld(i){const D=EB.dx[i],s=SENT[i],st=[];const ec=chunks(s.m),gc=(s.gl||'').split(' / ');
  if(D.c.length>1)st.push({t:'g1'});
  st.push({t:'g2'});
  D.c.filter(c=>c.t==='sub').sort((a,b)=>plain(s.m).indexOf(a.s)-plain(s.m).indexOf(b.s)).forEach(c=>st.push({t:'g3',c}));
  st.push({t:'g4'});
  if(s.gl&&gc.length===ec.length){st.push({t:'gl'});st.push({t:'gl2'})}
  st.push({t:'tr'});
  return st}
const DXN={g1:'문장 속 사건 나누기',g2:'중심 문장의 뼈대 찾기',g3:'종속절 속 보기',g4:'전체 문장 구조 확인하기',gl2:'직독직해 한눈에',tr:'혼자 해석',voc:'낱말 뜻',cut:'끊어 읽기',verb:'동사 찾기',ev:'사건 나누기',part:'문장 성분',np:'덩어리 속 보기',rel:'절의 역할',tree:'구조 한눈에',gl:'직독직해',role:'확인: 뼈대',form:'확인: 형식',pos:'확인: 품사'};
function dxClab(c){return c.t==='main'?'주절 (중심 사건)':c.t==='co'?'대등절 (같은 무게로 이어짐)':((DXKIND[c.kind]||['',''])[1]||'종속절')}
/* 상자 하나: 영어 / 뜻 / 질문·성분 */
function dxBox(en,ko,lab,r,x){return '<span class="k '+r+(x||'')+'"><b class="en">'+esc(en)+'</b>'+(ko?'<span class="ko">'+esc(ko)+'</span>':'')+'<small>'+esc(lab)+'</small></span>'}
/* 절 하나를 성분 상자로 */
function dxClauseBoxes(i,c){const sp=plain(SENT[i].m),base=sp.indexOf(c.s);let h='';
  if(c.k)h+=dxBox(c.k.w,c.k.m,'접속사','K');
  const ps=c.p.map(p=>({p,at:p.imp?-1:sp.indexOf(p.s,base)})).sort((a,b)=>a.at-b.at);
  ps.forEach(({p})=>{const lab=p.imp?'숨은 주어 · S':(p.r==='M'&&p.tg?p.tg+' 꾸밈':DXQL[p.r])+' · '+p.r;h+=dxBox(p.s,p.ko||'',lab,p.r,p.imp?' imp':'')});
  return '<div class="kk">'+h+'</div>'}
function dxVoc(D){return D.v.length?'<div class="dxvoc">'+D.v.map(v=>'<span><b class="en">'+esc(v.w)+'</b> '+esc(v.m)+'</span>').join('')+'</div>':''}
function dxNotes(c){return c.p.filter(p=>p.e&&!p.imp).map(p=>'<div class="dxnp"><b class="en">'+esc(p.s)+'</b> : '+esc(p.e)+'</div>').join('')}
/* 구조 그림: 지금까지 밝힌 것만 */
function dxStruct(i,R,full){const D=EB.dx[i],s=plain(SENT[i].m),toks=dxTok(s);if(!R.ev&&D.c.length>1&&!full)return '';
  const rows=D.c.slice().sort((a,b)=>s.indexOf(a.s)-s.indexOf(b.s)).map(c=>{const ci=D.c.indexOf(c);const sp=dxSpan(s,toks,c.s);const own=new Array(toks.length).fill(null);
    c.p.forEach((p,pi)=>{if(!full&&!R.parts.has(ci+':'+pi)&&p.r!=='V')return;dxSpan(s,toks,p.s,c.s).forEach(t=>{if(sp.includes(t))own[t]={p,pi}})});
    if(c.k)dxSpan(s,toks,c.k.w,c.s).slice(0,c.k.w.split(' ').length).forEach(t=>own[t]={k:1});
    let h='';let k=0;const imp=c.p.filter((p,pi)=>p.imp&&(full||R.parts.has(ci+':'+pi)));
    while(k<sp.length){const t=sp[k],o=own[t];let j=k;while(j+1<sp.length&&own[sp[j+1]]&&o&&own[sp[j+1]].pi===o.pi&&own[sp[j+1]].k===o.k)j++;
      const txt=sp.slice(k,j+1).map(x=>toks[x].raw).join(' ').replace(/[,.?!]$/,'');
      if(o&&o.k)h+='<span class="k K"><b>'+esc(txt)+'</b><small>'+esc(c.k.m)+' · 접속사</small></span> ';
      else if(o){const p=o.p;if(p.r==='S'&&imp.length===0||p.r!=='S')h+='<span class="k '+p.r+'"><b>'+esc(txt)+'</b><small>'+(p.r==='M'&&p.tg?esc(p.tg)+' 꾸밈':DXQL[p.r])+' · '+p.r+'</small></span> ';else h+='<span class="k S"><b>'+esc(txt)+'</b><small>'+DXQL.S+' · S</small></span> '}
      else h+='<span class="pl">'+esc(txt)+'</span> ';k=j+1}
    if(imp.length)h='<span class="k S imp"><b>'+esc(imp[0].s)+'</b><small>숨은 주어 · S</small></span> '+h;
    const lab=c.t==='main'?'주절 (중심 사건)':c.t==='co'?'대등절 (같은 무게로 이어짐)':((R.rel&&R.rel.has(ci))||full?(DXKIND[c.kind]||['',c.kind])[1]||'종속절':'종속절');
    return '<div class="dxrow"><div class="dxlab">'+esc(lab)+'</div><div class="kk">'+h+'</div></div>'}).join('');
  const nps=D.np.filter((n,ni)=>full||R.np.has(ni)).map(n=>'<div class="dxnp"><span class="en">'+esc(n.s)+'</span> : 중심 낱말 <b class="en">'+esc(n.h)+'</b>'+n.m.map(m=>' · <span class="en">'+esc(m.s)+'</span> → <b class="en">'+esc(m.tg)+'</b>').join('')+'</div>').join('');
  return '<div class="dxst">'+rows+nps+'</div>'}
function dxSentHTML(i,o){const s=plain(SENT[i].m),toks=dxTok(s);o=o||{};
  return '<div class="sent en dxs">'+toks.map((t,k)=>{let c='tk';if(o.hl&&o.hl.includes(k))c+=' hl';if(o.vf&&o.vf.has(k))c+=' vf';if(o.hint&&o.hint.has(k))c+=' hint';if(o.no&&o.no.has(k))c+=' no';
    return '<span class="'+c+'"'+(o.tap?' data-tk="'+k+'"':'')+'>'+esc(t.raw)+'</span>'+(o.slash&&o.slash.has(k)?'<span class="sl"> / </span>':'')}).join(' ')+'</div>'}
function dxVerbs(i){const D=EB.dx[i],s=plain(SENT[i].m),toks=dxTok(s);const g=[];D.c.forEach(c=>c.p.forEach(p=>{if(p.r==='V'&&!p.nf){const sp=dxSpan(s,toks,p.s,c.s).filter(t=>!DXADV.has(toks[t].w.toLowerCase()));if(sp.length)g.push(sp)}}));return g}
function dxState(){if(!S.dx||S.dx.i!==S.i)S.dx={i:S.i,k:0,ci:0,R:{ev:false,parts:new Set(),np:new Set(),rel:new Set()},vf:new Set(),no:new Set(),wrong:0,sol:false};return S.dx}
/* 지금 단계의 질문 만들기 */
function dxQ(i,X,stp){const D=EB.dx[i],s=SENT[i],a=EB.an[i],sp=plain(s.m),toks=dxTok(sp);const seed=i+X.ci;
  if(stp.t==='voc'){const others=[].concat(...EB.dx.filter(Boolean).map(z=>z.v.map(v=>v.m)));return{t:'이 문장에서 <b class="en">'+esc(stp.v.w)+'</b>의 뜻은?',o:dxOpts(stp.v.m,dxRot(others,i*3+1),seed),ans:stp.v.m,why:stp.v.e,key:'voc',hl:dxSpan(sp,toks,stp.v.w.split(' ~')[0])}}
  if(stp.t==='ev'){const ks=D.c.filter(c=>c.k);if(X.ci<ks.length){const c=ks[X.ci];return{t:'<b class="en">'+esc(c.k.w)+'</b>는 사건을 이어 주는 말이에요. 무슨 뜻일까요?',o:dxOpts(c.k.m,dxRot(DXCONJ,i),seed),ans:c.k.m,why:(c.k.e||'두 사건을 이어 주는 말(접속사)이에요.'),key:'conj',hl:dxSpan(sp,toks,c.k.w,c.s).slice(0,c.k.w.split(' ').length)}}
    const m=D.c.find(c=>c.t==='main');return{t:'이 문장의 중심 사건(주절)은 어느 것일까요?',o:dxOpts(m.s,D.c.filter(c=>c!==m).map(c=>c.s),seed),ans:m.s,why:'When, because, as 같은 말이 붙은 쪽은 혼자서는 이야기가 끝나지 않아요(「~할 때…」 그래서?). 그런 쪽이 종속절이고, 붙지 않은 쪽이 주절이에요. and, but은 두 사건을 같은 무게로 이어요.',key:'main',en:1}}
  if(stp.t==='part'){const c=stp.c,p=stp.p,V=(c.p.find(x=>x.r==='V')||{}).s||'',Sx=(c.p.find(x=>x.r==='S')||{}).s||'';const others=c.p.filter(x=>x!==p&&x.r!=='V'&&!x.imp).map(x=>x.s);
    const hl=dxSpan(sp,toks,c.s);
    if(p.imp)return{info:1,t:'<b class="en">'+esc(V)+'</b> 의 주어는 문장에 안 보여요: <b class="en">'+esc(p.s)+'</b>',why:p.e,hl};
    if(p.r==='M'){const cand=toks.map(t=>t.w).filter(w=>w.length>2&&w.toLowerCase()!==p.tg.toLowerCase()&&!p.s.includes(w));return{t:'<b class="en">'+esc(p.s)+'</b> 는 무엇을 꾸며 줄까요?',o:dxOpts(p.tg,dxRot(cand,i+2),seed),ans:p.tg,why:(p.e||'')+' 이렇게 다른 말을 꾸며 주는 말을 수식어라고 해요.',key:'M',hl:dxSpan(sp,toks,p.s,c.s),en:1}}
    const qt={S:'누가(무엇이) <b class="en">'+esc(V)+'</b> ?',O:'<b class="en">'+esc(V)+'</b> — 무엇을(누구를)?',C:'<b class="en">'+esc(Sx||'주어')+'</b> 는 무엇이에요? / 어떤 상태가 돼요?',I:'<b class="en">'+esc(V)+'</b> — 누구에게?'}[p.r];
    if(p.r==='C'&&c.p.some(x=>x.r==='O'))qt;
    const q={t:qt,o:dxOpts(p.s,others.concat(dxRot(D.c.filter(z=>z!==c).map(z=>z.s),0)),seed),ans:p.s,why:'「'+p.s+'」 처럼 '+{S:'「누가? 무엇이?」에 답하는 덩어리를 주어(S)',O:'「무엇을?」에 답하는 덩어리를 목적어(O)',C:'주어(목적어)가 무엇인지·어떤 상태인지 채워 주는 덩어리를 보어(C)',I:'「누구에게?」에 답하는 덩어리를 간접목적어(I)'}[p.r]+'라고 해요.'+(p.e?' '+p.e:''),key:p.r,hl,en:1,hint:DXWHY[p.r]};
    if(p.r==='C'&&c.p.some(x=>x.r==='O')){const O=c.p.find(x=>x.r==='O').s;q.t='<b class="en">'+esc(V)+' '+esc(O)+'</b> — '+esc(O)+'가 어떤 상태가 되게?'}
    return q}
  if(stp.t==='np'){const n=stp.n,nt=n.s.split(' ').map(w=>w.replace(/[^\w]/g,'')).filter(w=>w&&!/^(a|an|the|of|in|to|some|its|their)$/i.test(w));
    if(X.ci===0)return{t:'<b class="en">'+esc(n.s)+'</b> 는 결국 무엇일까요? (중심 낱말)',o:dxOpts(n.h,nt.filter(w=>w!==n.h),seed),ans:n.h,why:'덩어리가 길어도 「그래서 결국 무엇?」의 답이 중심 낱말이에요. 나머지는 '+n.h+'를 꾸며 줘요.',key:'np',hl:dxSpan(sp,toks,n.s),en:1};
    const m=n.m[X.ci-1];return{t:'<b class="en">'+esc(m.s)+'</b> 는 무엇을 꾸며 줄까요?',o:dxOpts(m.tg,nt.filter(w=>w!==m.tg&&!m.s.includes(w)),seed),ans:m.tg,why:m.e,key:'np',hl:dxSpan(sp,toks,m.s,n.s),en:1}}
  if(stp.t==='rel'){const c=stp.c,kk=DXKIND[c.kind];const others=Object.keys(DXKIND).filter(k=>k!==c.kind).map(k=>DXKIND[k][0]);return{t:'<b class="en">'+esc(c.s)+'</b> 는 문장에서 무슨 일을 할까요?',o:dxOpts(kk[0],dxRot(others,i),seed),ans:kk[0],why:(c.e?c.e+' ':'')+'그래서 이런 절을 「'+kk[1]+'」이라고 불러요.',key:'rel',hl:dxSpan(sp,toks,c.s)}}
  if(stp.t==='gl'){const ec=chunks(s.m),gc=s.gl.split(' / ');return{t:'<b class="en">'+esc(ec[X.ci])+'</b> 는 무슨 뜻일까요?',o:glOpts(i,X.ci),ans:gc[X.ci],why:'',key:'gl',fast:1}}
  if(stp.t==='tr'){const T=D.tr;return{t:'도움 없이 해석해 봐요. 머릿속으로 먼저 해 보고, 맞는 해석을 골라요.',o:dxRot(T.map(x=>x.s),i%3),ans:T[0].s,why:'',wrongWhy:Object.fromEntries(T.slice(1).map(x=>[x.s,x.why])),key:'tr',hide:1}}
  if(stp.t==='role'){const sg=segs(a.mk),ax=auxIdx(sg),ri=sg.map((x,j)=>x[0]==='P'?-1:j).filter(j=>j>=0),si=ri[X.ci],r=roleOf(sg,ax,si);return{t:'확인: <b class="en">'+esc(sg[si][1])+'</b> 는 뼈대에서 무엇일까요?',o:RO.filter(x=>x!=='I'||ri.some(j=>sg[j][0]==='I')).map(x=>RL[x]),ans:RL[r],why:RW[r],key:'role',fast:1,hl:dxSpan(sp,toks,sg[si][1])}}
  if(stp.t==='form'){const opF=[a.f-1,a.f,a.f+1].map(x=>x<1?a.f+2:x>5?a.f-2:x).sort();return{t:'확인: 이 문장의 뼈대(주절)는 몇 형식일까요?',o:opF.map(x=>x+'형식'),ans:a.f+'형식',why:'뼈대 = '+segRoles(a.mk)+'. '+a.gr,key:'form'}}
  if(stp.t==='pos'){return{t:'확인: <b class="en">'+esc(a.w)+'</b> 는 무슨 품사일까요? (품사 = 낱말의 종류, 성분 = 문장 속 역할)',o:a.o.slice().sort(),ans:a.a,why:a.why,key:'pos',hl:dxSpan(sp,toks,a.w)}}
  return null}
function dxSubN(i,stp){const D=EB.dx[i];if(stp.t==='ev'){return D.c.filter(c=>c.k).length+(D.c.some(c=>c.t==='sub')?1:0)}if(stp.t==='np')return 1+stp.n.m.length;if(stp.t==='gl')return chunks(SENT[i].m).length;if(stp.t==='role')return segs(EB.an[i].mk).filter(x=>x[0]!=='P').length;if(stp.t==='cut')return chunks(SENT[i].m).length;return 1}
/* ③ 블록 엔진(엄마 12/4 「직독직해와 문장성분을 하나로: 작은 블록부터 조립」).
   한 문장: 읽고 떠올리기 → 절 나누기(새 절이 시작하는 낱말 누르기) → 절마다 [블록 뜻 잇기 → 블록 역할 찾기 → 꾸밈 관계] →
   큰 덩어리로 묶어 읽기(직독직해) → 종속절이 전체에서 하는 일(중첩 상자) → 직독직해 한눈에(직독직해 ≠ 자연스러운 번역) → 혼자 읽기(해설은 필요할 때만).
   답은 처음부터 보이지 않고, 맞힐 때마다 상자에 뜻·역할이 채워져요. 틀리면 어디를 잘못 봤는지 알려 줘요.
   쉬운 문장(d1)은 짧게, 어려운 문장(d3)은 명사 덩어리 속까지. 여러 번 처음에 맞히면(DB.mast) 설명을 줄이고 짧은 절은 뜻 잇기를 건너뛰어요. */
const BX=new Set(['pre','split','blk','sr','mod','np','gl','rel2','whole','gl2','tr']);
const BQ={S:'누가·무엇이',V:'어떻게 한다·어떤 상태다',O:'무엇을·누구를',C:'무엇이다·어떤 상태다 (채움)',I:'누구에게',M:'언제·어디서·어떻게 (꾸밈)'};
const BN={pre:'읽고 떠올리기',split:'절 나누기',blk:'블록 뜻 잇기',sr:'블록 역할 찾기',mod:'꾸밈 관계',np:'덩어리 속 보기',gl:'큰 덩어리로 직독직해',rel2:'종속절이 하는 일',whole:'전체 문장 구조',gl2:'직독직해 한눈에',tr:'혼자 읽기'};
function bOrd(i){const sp=plain(SENT[i].m);return EB.dx[i].c.slice().sort((a,b)=>sp.indexOf(a.s)-sp.indexOf(b.s))}
/* 절 하나의 블록: 접속사 + 성분(숨은 주어 먼저), 문장 순서 */
function bBlocks(i,c){const sp=plain(SENT[i].m),base=sp.indexOf(c.s),out=[];
  if(c.k)out.push({en:c.k.w,ko:c.k.m,r:'K',e:c.k.e||'',at:base-0.5});
  c.p.forEach(p=>out.push({en:p.s,ko:p.ko||'',r:p.r,nf:p.nf,imp:p.imp,e:p.e||'',tg:p.tg,p,at:p.imp?-1:sp.indexOf(p.s,base)}));
  return out.sort((a,b)=>a.at-b.at)}
function bKey(i,c){return EB.dx[i].c.indexOf(c)}
/* 메뉴: 어떤 블록을 묻는지 */
function bQz(b){return !b.imp}
function bSteps(i){const D=EB.dx[i],s=SENT[i],st=[],d=D.d;const ec=chunks(s.m),gc=(s.gl||'').split(' / ');
  st.push({t:'pre'});
  if(D.c.length>1)st.push({t:'split'});
  bOrd(i).forEach(c=>{const B=bBlocks(i,c);const short=B.filter(bQz).length<=2&&dxKnow('blk');
    if(!short)st.push({t:'blk',c});st.push({t:'sr',c});
    if(d>=2)c.p.filter(p=>p.r==='M'&&p.tg&&!p.imp).forEach(p=>st.push({t:'mod',c,p}))});
  if(d>=3)D.np.forEach(n=>st.push({t:'np',n}));
  if(s.gl&&gc.length===ec.length)st.push({t:'gl'});
  bOrd(i).filter(c=>c.t==='sub'&&DXKIND[c.kind]).forEach(c=>st.push({t:'rel2',c}));
  if(D.c.length>1)st.push({t:'whole'});
  if(s.gl&&gc.length===ec.length)st.push({t:'gl2'});
  st.push({t:'tr'});
  return st}
/* 상자 하나 */
function bBox(b,sh,cur){const showM=sh.m,showR=sh.r;const cls='k '+(showR?(b.r==='K'?'K':b.r):'U')+(b.imp?' imp':'')+(cur?' cur':'');
  const lab=b.r==='K'?'이어 주는 말 · 접속사':b.imp?'숨은 주어 · S':(b.nf&&b.r==='V'?'동사 모양(진짜 동사 아님) · V':(b.r==='M'&&b.tg?b.tg+' 꾸밈':BQ[b.r])+' · '+b.r);
  return '<span class="'+cls+'"><b class="en">'+esc(b.en)+'</b><span class="ko">'+(showM?esc(b.ko):'&nbsp;')+'</span><small>'+(showR?esc(lab):'&nbsp;')+'</small></span>'}
/* 절 판: 지금까지 밝힌 뜻·역할만 */
function bBoard(i,c,X,curIdx){const ci=bKey(i,c),B=bBlocks(i,c);
  return '<div class="kk">'+B.map((b,bi)=>bBox(b,{m:b.imp||X.bm.has(ci+':'+bi),r:b.imp||X.br.has(ci+':'+bi)},bi===curIdx)).join('')+'</div>'}
function bClab(c){return c.t==='main'?'주절 (중심 사건)':c.t==='co'?'대등절 (같은 무게로 이어짐)':'종속절'}
/* 중첩 구조: 주절 상자 안에 성분, 종속절은 점선 큰 상자(안: 절 속 역할 / 밖: 전체 문장 속 역할) */
function bOuter(c){const k=DXKIND[c.kind]||['',''];return c.kind==='목적어'?'O · '+k[1]:c.kind==='보어'?'C · '+k[1]:c.kind==='명사꾸밈'?'명사 꾸밈 · '+k[1]:'M · '+(k[1]||'종속절')}
function bNest(i,X,full){const sp=plain(SENT[i].m);return '<div class="bnest">'+bOrd(i).map(c=>{const ci=bKey(i,c),B=bBlocks(i,c);
  const inner='<div class="kk">'+B.map((b,bi)=>bBox(b,{m:full||b.imp||X.bm.has(ci+':'+bi),r:full||b.imp||X.br.has(ci+':'+bi)},false)).join('')+'</div>';
  if(c.t!=='sub')return '<div class="bcl"><div class="dxlab">'+esc(bClab(c))+'</div>'+inner+'</div>';
  const shown=full||X.rel.has(ci);
  return '<div class="bcl sub"><div class="dxlab">절 속: 주어·동사가 따로 있어요</div>'+inner+'<div class="bout">'+(shown?'전체 문장에서 이 절 통째로 → <b>'+esc(bOuter(c))+'</b>'+(c.ko?' · '+esc(c.ko):''):'전체 문장에서 이 절이 하는 일 → <b>?</b>')+'</div></div>'}).join('')+'</div>'}
/* 역할 문제의 틀린 이유: 고른 것과 맞는 것을 비교 */
function bRoleWhy(b,pick,c){const V=(c.p.find(x=>x.r==='V'&&!x.imp)||{}).s||'동사',Sx=(c.p.find(x=>x.r==='S')||{}).s||'주어';
  const why={S:'「'+b.en+'」은 동사 「'+V+'」 앞에서 그 일을 하는 쪽(누가·무엇이)이에요.',V:'「'+b.en+'」은 움직임이나 상태(~하다, ~이다, ~되다)를 말해요. 이 절의 중심 낱말이에요.',
    O:'「'+b.en+'」은 동사 「'+V+'」가 하는 일을 받는 쪽(무엇을·누구를)이에요.',C:'「'+b.en+'」은 「'+Sx+'」가 무엇인지·어떤 상태인지 채워 줘요. '+Sx+' = '+b.en+' 처럼 같은 것을 가리켜요.',
    I:'「'+b.en+'」은 「누구에게」 주는지 알려 줘요.',M:'「'+b.en+'」은 빼도 뼈대가 남아요. 언제·어디서·어떻게·왜를 더해 주는 꾸밈 말이에요.'}[b.r];
  const pair={'O>C':'목적어(O)는 동사가 하는 일을 받는 것이고, 보어(C)는 주어와 같은 것·상태예요.','C>O':'보어(C)는 주어와 같은 것·상태이고, 목적어(O)는 동사가 하는 일을 받는 다른 것이에요.',
    'S>O':'주어(S)는 일을 하는 쪽, 목적어(O)는 일을 받는 쪽이에요. 동사 앞뒤 자리를 봐요.','O>S':'주어(S)는 일을 하는 쪽, 목적어(O)는 일을 받는 쪽이에요. 동사 앞뒤 자리를 봐요.',
    'M>C':'꾸밈 말(M)은 빼도 문장이 되지만, 보어(C)를 빼면 「~이다/~되다」 뒤가 비어서 뜻이 끝나지 않아요.','C>M':'꾸밈 말(M)은 빼도 문장이 되지만, 보어(C)를 빼면 「~이다/~되다」 뒤가 비어서 뜻이 끝나지 않아요.',
    'M>O':'목적어(O)는 빼면 「무엇을?」이 비어요. 꾸밈 말(M)은 빼도 뼈대가 남아요.','O>M':'목적어(O)는 빼면 「무엇을?」이 비어요. 꾸밈 말(M)은 빼도 뼈대가 남아요.'}[pick+'>'+b.r]||'';
  return why+(pair?' '+pair:'')+(b.e?' '+b.e:'')}
function bState(X){if(!X.bm){X.bm=new Set();X.br=new Set();X.rel=new Set();X.sf=new Set();X.j=0;X.help=false}}
/* 큰 화면: 왼쪽 그림+문장, 오른쪽 학습 */
function bBody(i,X,ST,stp){bState(X);const D=EB.dx[i],pic=EB.pics[EB.picOf[i]],sp=plain(SENT[i].m),toks=dxTok(sp);
  const head='<div class="pg">문장 '+(i+1)+' / '+SENT.length+' · '+BN[stp.t]+' ('+(X.k+1)+' / '+ST.length+')</div>';
  let left='',mid='';const know=k=>dxKnow(k);
  const nextBtn=(t)=>'<div class="nav"><button class="b" id="say">🔊</button><button class="b p r" id="dxnext">'+(t||'다음 ▶')+'</button></div>';
  const optsHtml=(o,ans,en)=>{const solved=S.picked.includes(ans)||S.tries>=2;return '<div class="opts'+(o.some(x=>x.length>24)?'':' row')+'">'+o.map(x=>{let c='opt'+(en?' en':'');if(S.picked.includes(x))c+=x===ans?' ok':' no';else if(S.tries>=2&&x===ans)c+=' ok';return '<button class="'+c+'" data-o="'+esc(x)+'"'+(solved?' disabled':'')+'>'+esc(x)+'</button>'}).join('')+'</div>'};
  let sentO={};
  if(stp.t==='pre'){mid='<div class="lbl">그림을 보고 왼쪽 문장을 처음부터 끝까지 한 번 읽어요. 어떤 일이 일어나는 장면인지 머릿속으로 떠올려 봐요.</div>'+(D.v.length?'<div class="lbl" style="margin-top:6px">먼저 알아 둘 말</div><div class="dxvoc">'+D.v.map(v=>'<span><b class="en">'+esc(v.w)+'</b> '+esc(v.m)+'</span>').join('')+'</div>':'')+nextBtn('떠올렸어요 ▶')}
  else if(stp.t==='split'){const O=bOrd(i),tg=O.slice(1).map(c=>dxSpan(sp,toks,c.s)[0]).filter(x=>x!==undefined);const all=tg.every(t=>X.sf.has(t));
    const hint=new Set();if(X.wrong>=3)tg.filter(t=>!X.sf.has(t)).forEach(t=>hint.add(t));
    sentO={tap:!all,slash:new Set([...X.sf].map(t=>t-1)),no:X.no,hint};
    mid=(know('split')?'<div class="lbl">새 절이 시작하는 낱말을 모두 눌러요.</div>':'<div class="lbl">절은 「누가 + 어떻게 한다」가 한 묶음으로 들어 있는 사건이에요. 이 문장에는 절이 <b>'+O.length+'개</b> 있어요. 왼쪽 문장에서 <b>새 절이 시작하는 낱말</b>을 눌러 봐요. When, because, and, but, that 같은 이어 주는 말이나 새 주어가 나오는 곳이에요.</div>')+
      '<div class="q">찾은 곳 '+[...X.sf].filter(t=>tg.includes(t)).length+' / '+tg.length+'</div>'+(X.msg?'<div class="msg '+(X.msgOk?'ok':'no')+'">'+esc(X.msg)+'</div>':'')+
      (all?'<div class="dxvl">'+O.map(c=>'<div class="vr U"><b class="en">'+esc(c.s)+'</b><small>'+esc(bClab(c))+'</small></div>').join('')+'</div>'+nextBtn():'')}
  else if(stp.t==='blk'){const c=stp.c,ci=bKey(i,c),B=bBlocks(i,c),Q=B.map((b,bi)=>bi).filter(bi=>bQz(B[bi]));const cur=Q.find(bi=>!X.bm.has(ci+':'+bi));sentO={hl:dxSpan(sp,toks,c.s)};
    if(cur===undefined){mid='<div class="lbl">'+esc(bClab(c))+' · 영어 순서 그대로 뜻이 이어졌어요.</div><div class="dxst">'+bBoard(i,c,X,-1)+'</div><div class="why">'+esc(B.filter(b=>b.ko).map(b=>b.ko).join(' / '))+'</div>'+nextBtn()}
    else{const b=B[cur];const pool=Q.filter(bi=>!X.bm.has(ci+':'+bi)).map(bi=>B[bi].ko);
      const extra=[].concat(...EB.dx[i].c.filter(z=>z!==c).map(z=>z.p.map(p=>p.ko))).filter(x=>x&&!pool.includes(x));if(pool.length<3)extra.slice(0,3-pool.length).forEach(x=>pool.push(x));
      const o=dxRot([...new Set(pool)].sort(),i+cur);X.q={ans:b.ko,key:'blk',blk:1};
      mid=(know('blk')?'':'<div class="lbl">'+esc(bClab(c))+'을 작은 블록으로 나눴어요. 영어 순서 그대로, 앞 블록부터 뜻을 골라 붙여요. 우리말 순서로 바꾸지 않아요.</div>')+
        '<div class="dxst">'+bBoard(i,c,X,cur)+'</div><div class="q"><b class="en">'+esc(b.en)+'</b> 의 뜻은?</div>'+optsHtml(o,b.ko);
      const lw=S.picked.filter(x=>x!==b.ko).slice(-1)[0];
      if(lw&&!S.picked.includes(b.ko)&&S.tries<2){const ow=B.find(z=>z.ko===lw);mid+='<div class="msg no">'+(ow?'「'+esc(lw)+'」는 <b class="en">'+esc(ow.en)+'</b> 의 뜻이에요. 지금은 <b class="en">'+esc(b.en)+'</b> 차례예요.':'「'+esc(lw)+'」는 이 절에 없는 뜻이에요.')+' '+esc({K:'이어 주는 말은 두 절을 어떤 관계로 잇는지 알려 줘요.',V:'움직임이나 상태(~하다, ~이다)를 말하는 블록이에요.',S:'일을 하는 쪽(~이, ~가, ~은)이에요.',O:'일을 받는 쪽(~을, ~를)이에요.',C:'주어가 무엇인지·어떤 상태인지예요.',M:'언제·어디서·어떻게를 더해 주는 말이에요.',I:'누구에게예요.'}[b.r]||'')+'</div>'}
      if(S.picked.includes(b.ko)||S.tries>=2)mid+='<div class="why">'+(S.picked.includes(b.ko)?'맞아요. ':'정답은 「'+esc(b.ko)+'」예요. ')+'<b class="en">'+esc(b.en)+'</b> = '+esc(b.ko)+'</div><div class="nav"><button class="b p r" id="bnext">다음 블록 ▶</button></div>'}}
  else if(stp.t==='sr'){const c=stp.c,ci=bKey(i,c),B=bBlocks(i,c);B.forEach((b,bi)=>X.bm.add(ci+':'+bi));B.forEach((b,bi)=>{if(b.r==='K')X.br.add(ci+':'+bi)});
    const Q=B.map((b,bi)=>bi).filter(bi=>bQz(B[bi])&&B[bi].r!=='K');const cur=Q.find(bi=>!X.br.has(ci+':'+bi));sentO={hl:dxSpan(sp,toks,c.s)};
    if(cur===undefined){const has=r=>c.p.some(p=>p.r===r&&!p.nf);const form=c.p.filter(p=>p.r!=='M'&&p.r!=='K'&&!p.nf).map(p=>p.r);
      mid='<div class="lbl">'+esc(bClab(c))+'의 뼈대: <b class="en">'+esc([...new Set(form)].join(' + '))+'</b>'+(has('M')?' (M은 꾸밈)':'')+'</div><div class="dxst">'+bBoard(i,c,X,-1)+'</div>'+
        c.p.filter(p=>p.e&&!p.imp).map(p=>'<div class="dxnp"><b class="en">'+esc(p.s)+'</b> : '+esc(p.e)+'</div>').join('')+(c.t==='sub'?'<div class="why">이 절 안에도 주어와 동사가 따로 있어요. 하지만 '+esc(c.k?c.k.w:'앞의 말')+' 때문에 혼자서는 끝나지 않고, 다른 절에 붙어요.</div>':'')+nextBtn()}
    else{const b=B[cur];const roles=['S','V','O','C','M'].concat(c.p.some(p=>p.r==='I')?['I']:[]);const lab=r=>know('sr')?r+' ('+BQ[r]+')':BQ[r]+' ('+r+')';const o=roles.map(lab);const ans=lab(b.r);X.q={ans,key:'sr',blk:1};
      mid=(know('sr')?'':'<div class="lbl">뜻을 보고 블록이 이 절에서 하는 일을 골라요. 「누가·무엇이」가 주어(S), 「어떻게 한다·어떤 상태다」가 동사(V)예요.</div>')+'<div class="dxst">'+bBoard(i,c,X,cur)+'</div><div class="q"><b class="en">'+esc(b.en)+'</b> ('+esc(b.ko)+') 는 이 절에서 무슨 일을 할까요?</div>'+optsHtml(o,ans);
      const lw=S.picked.filter(x=>x!==ans).slice(-1)[0];const pr=lw?roles.find(r=>lab(r)===lw):'';
      if(lw&&!S.picked.includes(ans)&&S.tries<2)mid+='<div class="msg no">'+esc(pr?({S:'주어(S)라면 동사 앞에서 그 일을 하는 쪽이어야 해요.',V:'동사(V)라면 「~하다, ~이다」로 움직임·상태를 말해야 해요.',O:'목적어(O)라면 동사가 하는 일을 받는 쪽이어야 해요.',C:'보어(C)라면 주어와 같은 것·상태여야 해요.',M:'꾸밈(M)이라면 빼도 뼈대가 남아야 해요.',I:'「누구에게」여야 해요.'}[pr]):'')+' 다시 생각해 봐요.</div>';
      if(S.picked.includes(ans)||S.tries>=2)mid+='<div class="why">'+(S.picked.includes(ans)?'맞아요. ':'정답은 <b>'+esc(ans)+'</b>예요. ')+esc(bRoleWhy(b,pr,c))+'</div><div class="nav"><button class="b p r" id="bnext">다음 블록 ▶</button></div>'}}
  else if(stp.t==='mod'||stp.t==='np'){const q=dxQ(i,X,stp.t==='mod'?{t:'part',c:stp.c,p:stp.p}:stp);X.q=q;sentO={hl:q.hl||[]};const c=stp.c||bOrd(i).find(z=>z.t==='main');
    mid=(stp.t==='mod'&&!know('M')?'<div class="lbl">꾸밈 말은 다른 말에 붙어서 뜻을 더해 줘요. 무엇에 붙는지 찾아요.</div>':'')+(c?'<div class="dxst">'+bBoard(i,c,X,-1)+'</div>':'')+'<div class="q">'+q.t+'</div>'+optsHtml(q.o,q.ans,q.en);
    if(S.tries===1&&!S.picked.includes(q.ans))mid+='<div class="msg no">다시 생각해 봐요. '+esc(q.hint||'꾸밈 말은 보통 가까이 있는 말에 붙어요. -ly 말과 「언제·어디서·어떻게」는 동사를, 형용사는 명사를 꾸며요.')+'</div>';
    if(S.picked.includes(q.ans)||S.tries>=2)mid+='<div class="why">'+(S.picked.includes(q.ans)?'맞아요. ':'정답은 <b class="en">'+esc(q.ans)+'</b>예요. ')+esc(q.why||'')+'</div>'+nextBtn()}
  else if(stp.t==='gl'){const q=dxQ(i,X,stp);X.q=q;const ec=chunks(SENT[i].m),gc=SENT[i].gl.split(' / ');
    mid=(know('gl')?'':'<div class="lbl">작은 블록을 큰 덩어리로 묶었어요. 앞에서부터 덩어리마다 뜻을 붙여 읽어요.</div>')+'<div class="jj">'+ec.map((c,k)=>k<X.ci?'<span class="jb"><b class="en">'+esc(c)+'</b><small>'+esc(gc[k])+'</small></span>':k===X.ci?'<span class="jb cur"><b class="en">'+esc(c)+'</b><small>?</small></span>':'<span class="jf en">'+esc(c)+'</span>').join('')+'</div><div class="q">'+q.t+'</div>'+optsHtml(q.o,q.ans);
    if(S.tries===1&&!S.picked.includes(q.ans))mid+='<div class="msg no">다시 생각해 봐요. 앞에서 붙인 작은 블록들의 뜻을 이어 보면 돼요.</div>';
    if(S.picked.includes(q.ans)||S.tries>=2)mid+='<div class="why">'+(S.picked.includes(q.ans)?'맞아요.':'정답은 「'+esc(q.ans)+'」예요.')+'</div><div class="nav"><button class="b p r" id="dxnext">다음 ▶</button></div>'}
  else if(stp.t==='rel2'){const c=stp.c,ci=bKey(i,c),q=dxQ(i,X,{t:'rel',c});X.q=q;sentO={hl:dxSpan(sp,toks,c.s)};const solved=S.picked.includes(q.ans)||S.tries>=2;if(solved)X.rel.add(ci);
    mid='<div class="lbl">이 절 속에는 주어·동사가 있었어요. 이제 이 절을 <b>통째로 한 블록</b>으로 보고, 전체 문장에서 무슨 일을 하는지 골라요.</div>'+bNest(i,X,false)+'<div class="q"><b class="en">'+esc(c.s)+'</b> 는 전체 문장에서 무슨 일을 할까요?</div>'+optsHtml(q.o,q.ans);
    if(S.tries===1&&!S.picked.includes(q.ans))mid+='<div class="msg no">다시 생각해 봐요. '+esc(c.k?'「'+c.k.w+'」('+c.k.m+')가 어떤 관계로 잇는지 봐요.':'이 절이 어느 말 뒤에 붙어 있는지 봐요.')+'</div>';
    if(solved)mid+='<div class="why">'+(S.picked.includes(q.ans)?'맞아요. ':'정답은 「'+esc(q.ans)+'」예요. ')+esc(q.why)+' 절 속 역할(S·V·O…)과 절 전체의 역할('+esc(bOuter(c))+')은 따로예요.</div>'+nextBtn()}
  else if(stp.t==='whole'){mid='<div class="lbl">전체 문장 구조가 완성됐어요. 큰 상자(절) 안에 작은 블록이 들어 있어요.</div>'+bNest(i,X,true)+nextBtn()}
  else if(stp.t==='gl2'){const ec=chunks(SENT[i].m),gc=SENT[i].gl.split(' / ');
    mid='<div class="lbl">영어 순서대로 읽은 뜻(직독직해)</div><div class="jj">'+ec.map((c,k)=>'<span class="jb"><b class="en">'+esc(c)+'</b><small>'+esc(gc[k])+'</small></span>').join('')+'</div><div class="lbl" style="margin-top:10px">우리말답게 바꾼 번역(자연스러운 해석)</div><div class="why">'+esc(SENT[i].ko)+'</div>'+nextBtn()}
  else if(stp.t==='tr'){const q=dxQ(i,X,stp);X.q=q;
    mid='<div class="lbl">이제 도움 없이 왼쪽 문장만 보고 읽어요. 뜻을 머릿속으로 먼저 만들고, 맞는 해석을 골라요.</div><div class="q">이 문장의 뜻은?</div>'+optsHtml(q.o,q.ans);
    const lw=S.picked.filter(x=>x!==q.ans).slice(-1)[0];
    if(S.tries===1&&!S.picked.includes(q.ans))mid+='<div class="msg no">'+esc((q.wrongWhy&&q.wrongWhy[lw])||'다시 생각해 봐요.')+'</div>';
    if(S.picked.includes(q.ans)||S.tries>=2)mid+='<div class="why">'+(S.picked.includes(q.ans)?'맞아요. 혼자 읽었어요.':'정답은 「'+esc(q.ans)+'」예요. '+esc((q.wrongWhy&&q.wrongWhy[lw])||''))+'</div>'+nextBtn('문장 끝 ▶');
    mid+='<div class="nav"><button class="b" id="bhelp">'+(X.help?'해설 닫기':'🔎 해설 열기')+'</button></div>'+(X.help?bNest(i,X,true):'')}
  left=dxSentHTML(i,sentO);
  return '<div class="main"><div class="card pic">'+pic.s+left+'</div><div class="card side scr">'+head+mid+'<div class="grow"></div>'+(TRY?navHtml():'')+'</div></div>'}
function bBind(i,X,stp){const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  on('#say',()=>say(plain(SENT[i].m)));on('#dxnext',dxAdvance);on('#bhelp',()=>{X.help=!X.help;render()});
  on('#bnext',()=>{if(X.pend){X.pend.set.add(X.pend.key);X.pend=null}S.tries=0;S.picked=[];render()});
  if(stp.t==='split'){const sp=plain(SENT[i].m),toks=dxTok(sp),O=bOrd(i),tg=O.slice(1).map(c=>dxSpan(sp,toks,c.s)[0]).filter(x=>x!==undefined);
    document.querySelectorAll('[data-tk]').forEach(b=>b.onclick=()=>{const k=+b.dataset.tk;if(tg.includes(k)){X.sf.add(k);const c=O.find(c=>dxSpan(sp,toks,c.s)[0]===k);X.msg='맞아요. 여기서 새 절이 시작돼요: '+c.s;X.msgOk=true;
        if(tg.every(t=>X.sf.has(t))){log({k:'dx',n:i+1,s:'split',first:X.wrong===0});dxBump('split',X.wrong===0)}}
      else{X.wrong++;X.no.add(k);X.msg='「'+toks[k].w+'」에서는 나뉘지 않아요. 그 앞뒤가 같은 「누가 + 어떻게 한다」 묶음이에요. 이어 주는 말(When, and, because, that…)이나 새 주어가 나오는 낱말을 찾아봐요.';X.msgOk=false}render()});return}
  if(X.q&&(stp.t==='blk'||stp.t==='sr')){const q=X.q,c=stp.c,ci=bKey(i,c),B=bBlocks(i,c);
    document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=b.dataset.o;if(S.picked.includes(o))return;S.picked.push(o);
      const cur=B.map((b,bi)=>bi).filter(bi=>bQz(B[bi])&&(stp.t==='blk'||B[bi].r!=='K')).find(bi=>!(stp.t==='blk'?X.bm:X.br).has(ci+':'+bi));
      const set=stp.t==='blk'?X.bm:X.br;
      if(o===q.ans){set.add(ci+':'+cur);log({k:'dx',n:i+1,s:stp.t,first:S.tries===0});dxBump(q.key,S.tries===0);S.picked=[];S.tries=0;X.pend=null}
      else{S.tries++;if(S.tries>=2){X.pend={set,key:ci+':'+cur};log({k:'dx',n:i+1,s:stp.t,first:false});dxBump(q.key,false)}}render()});return}
  if(X.q){const q=X.q;document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=b.dataset.o;if(S.picked.includes(o))return;S.picked.push(o);
    if(o===q.ans){log({k:'dx',n:i+1,s:stp.t,first:S.tries===0});dxBump(stp.t==='mod'?'M':q.key,S.tries===0);if(q.fast&&S.tries===0){dxAdvance();return}}else{S.tries++;if(S.tries>=2){log({k:'dx',n:i+1,s:stp.t,first:false});dxBump(q.key,false)}}render()})}}
function dxBody(){const i=S.i,D=EB.dx[i],X=dxState(),ST=dxSteps(i),stp=ST[X.k],done=X.k>=ST.length,pic=EB.pics[EB.picOf[i]],sp=plain(SENT[i].m),toks=dxTok(sp);
  if(!done&&BX.has(stp.t))return bBody(i,X,ST,stp);
  if(done){bState(X);return '<div class="main"><div class="card pic">'+pic.s+dxSentHTML(i)+'</div><div class="card side scr"><div class="pg">문장 '+(i+1)+' / '+SENT.length+' · 끝</div><div class="lbl">이 문장의 구조와 뜻</div>'+bNest(i,X,true)+'<div class="why">'+esc(SENT[i].ko)+'</div><div class="rec"><button class="b" id="say">🔊 듣기</button></div><div class="grow"></div>'+navHtml()+'</div></div>'}
  const head='<div class="pg">문장 해부 '+(i+1)+' / '+SENT.length+(done?'':' · '+DXN[stp.t]+' ('+(X.k+1)+' / '+ST.length+')')+'</div>';
  let mid='',sent='',struct='';
  if(done){sent=dxSentHTML(i);struct='<div class="lbl" style="margin-top:6px">문장 구조</div>'+dxStruct(i,X.R,true);
    mid='<div class="why">'+esc(SENT[i].ko)+'</div><div class="rec"><button class="b" id="say">🔊 듣기</button></div>'}
  else if(stp.t==='cut'){const ec=chunks(SENT[i].m);let acc=0;const sl=new Set();for(let k=0;k<=Math.min(X.ci,ec.length-1);k++){acc+=ec[k].trim().split(/\s+/).length;if(k<ec.length-1)sl.add(acc-1)}
    const shown=new Set();let a2=0;ec.forEach((c,k)=>{const n=c.trim().split(/\s+/).length;if(k===X.ci)for(let j=a2;j<a2+n;j++)shown.add(j);a2+=n});
    sent=dxSentHTML(i,{slash:sl,hl:[...shown]});
    mid=(dxKnow('cut')?'':'<div class="lbl">영어는 뜻 덩어리로 끊어 읽어요. 덩어리 하나를 읽고 바로 뜻을 떠올려요. 끊는 곳은 보통 쉼표, 동사 앞뒤, in·of·with 같은 말 앞이에요.</div>')+
      '<div class="q">덩어리 '+(X.ci+1)+' / '+ec.length+': <b class="en">'+esc(ec[X.ci])+'</b></div><div class="nav"><button class="b" id="dxsay">🔊</button><button class="b p r" id="dxnext">'+(X.ci<ec.length-1?'다음 덩어리 ▶':'다 끊었어요 ▶')+'</button></div>'}
  else if(stp.t==='verb'){const G=dxVerbs(i),found=G.filter(g=>g.some(t=>X.vf.has(t))).length,all=found===G.length;
    const hint=new Set();if(X.wrong>=3)G.filter(g=>!g.some(t=>X.vf.has(t))).forEach(g=>g.forEach(t=>hint.add(t)));
    sent=dxSentHTML(i,{tap:!all,vf:X.vf,no:X.no,hint});struct='';
    mid=(dxKnow('verb')?'<div class="lbl">동사를 모두 눌러요.</div>':'<div class="lbl">동사는 움직임이나 상태를 말하는 낱말이에요(~하다, ~이다, ~되다). 사건 하나에 동사가 하나씩 있어요. 문장에서 <b>동사를 모두</b> 눌러 봐요.</div>')+
      '<div class="q">찾은 동사 '+found+' / '+(all?G.length:'?')+'</div>'+(X.msg?'<div class="msg '+(X.msgOk?'ok':'no')+'">'+esc(X.msg)+'</div>':'')+
      (all?'<div class="why">동사가 '+G.length+'개 → 사건이 '+G.length+'개예요. '+(G.length>1?'이제 사건을 하나씩 나눠 봐요.':'사건이 하나인 문장이에요.')+'</div><div class="nav"><button class="b p r" id="dxnext">다음 ▶</button></div>':'')}
  else if(stp.t==='g1'){const ord=D.c.slice().sort((a,b)=>sp.indexOf(a.s)-sp.indexOf(b.s)),m=D.c.find(c=>c.t==='main'),hasSub=D.c.some(c=>c.t==='sub');
    sent=dxSentHTML(i);
    mid='<div class="lbl">문장 속 사건을 나눠요. 동사 하나에 사건 하나예요.</div><div class="dxvl">'+ord.map(c=>'<div class="vr M"><b class="en">'+esc(c.s)+'</b>'+(c.ko?'<span class="ko">'+esc(c.ko)+'</span>':'')+'<small>'+esc(c===m||!hasSub?'':dxClab(c))+'</small></div>').join('')+'</div>'+dxVoc(D);
    if(hasSub){const o=dxOpts(m.s,D.c.filter(c=>c!==m).map(c=>c.s),i);const solved=S.picked.includes(m.s)||S.tries>=2;X.q={ans:m.s,key:'main'};
      mid+='<div class="q">사건 중 무엇이 중심 내용(주절)일까요?</div><div class="opts">'+o.map(x=>{let c='opt en';if(S.picked.includes(x))c+=x===m.s?' ok':' no';else if(S.tries>=2&&x===m.s)c+=' ok';return '<button class="'+c+'" data-o="'+esc(x)+'"'+(solved?' disabled':'')+'>'+esc(x)+'</button>'}).join('')+'</div>';
      if(S.tries===1&&!solved)mid+='<div class="msg no">다시 생각해 봐요. When, because, as, if 같은 말이 붙은 쪽은 혼자서는 이야기가 끝나지 않아요.</div>';
      if(solved)mid+='<div class="why">'+(S.picked.includes(m.s)?'맞았어요. ':'정답은 <b class="en">'+esc(m.s)+'</b>예요. ')+'접속사가 붙은 쪽은 종속절, 붙지 않은 쪽이 주절(중심 사건)이에요.</div><div class="nav"><button class="b p r" id="dxnext">다음 ▶</button></div>'}
    else mid+='<div class="why">and, but, so 는 두 사건을 같은 무게로 이어요. 둘 다 중심 사건이에요.</div><div class="nav"><button class="b p r" id="dxnext">다음 ▶</button></div>'}
  else if(stp.t==='g2'){sent=dxSentHTML(i);const ms=D.c.filter(c=>c.t!=='sub').sort((a,b)=>sp.indexOf(a.s)-sp.indexOf(b.s));
    mid='<div class="lbl">중심 문장의 뼈대를 찾아요. 상자마다 뜻을 보면서 읽어요.</div>'+(D.c.length>1?'':dxVoc(D))+ms.map(c=>'<div class="dxst">'+(ms.length>1?'<div class="dxlab">'+esc(dxClab(c))+'</div>':'')+dxClauseBoxes(i,c)+'</div>'+dxNotes(c)).join('')+'<div class="nav"><button class="b" id="say">🔊</button><button class="b p r" id="dxnext">다음 ▶</button></div>'}
  else if(stp.t==='g3'){const c=stp.c,kk=DXKIND[c.kind]||['',''];sent=dxSentHTML(i,{hl:dxSpan(sp,toks,c.s)});const rs=[...new Set(c.p.filter(p=>!p.nf).map(p=>DXRN[p.r].replace('꾸며 주는 말(수식어)','꾸며 주는 말')))];
    mid='<div class="lbl">'+esc(kk[1]||'종속절')+' 속도 나눠 봐요.</div><div class="dxst">'+dxClauseBoxes(i,c)+'</div>'+dxNotes(c)+
      '<div class="why">이 안에도 '+esc(rs.join(', '))+'가 있어요. 그런데 전체 문장에서는 '+esc(kk[0]||'주절을 도와줘요')+'.</div><div class="nav"><button class="b p r" id="dxnext">다음 ▶</button></div>'}
  else if(stp.t==='g4'){sent=dxSentHTML(i);mid='<div class="lbl">전체 문장 구조를 한 줄씩 확인해요.</div>'+dxVlist(i)+'<div class="nav"><button class="b p r" id="dxnext">다음 ▶</button></div>'}
  else if(stp.t==='gl2'){const ec=chunks(SENT[i].m),gc=SENT[i].gl.split(' / ');sent=dxSentHTML(i);
    mid='<div class="lbl">앞에서부터 덩어리마다 뜻을 붙여 읽어요(직독직해).</div><div class="jj">'+ec.map((c,k)=>'<span class="jb"><b class="en">'+esc(c)+'</b><small>'+esc(gc[k])+'</small></span>').join('')+'</div><div class="why">'+esc(SENT[i].ko)+'</div><div class="nav"><button class="b" id="say">🔊</button><button class="b p r" id="dxnext">다음 ▶</button></div>'}
  else if(stp.t==='tree'){sent=dxSentHTML(i);struct=dxStruct(i,X.R,true);const vs=[].concat(...D.c.map(c=>c.p.filter(p=>p.r==='V'&&p.e).map(p=>'<div class="dxnp"><b class="en">'+esc(p.s)+'</b> : '+esc(p.e)+'</div>')));
    struct='';mid='<div class="lbl">전체 문장 구조를 한 줄씩 확인해요.</div>'+dxVlist(i)+vs.join('')+'<div class="nav"><button class="b p r" id="dxnext">다음 ▶</button></div>'}
  else{const q=dxQ(i,X,stp);X.q=q;const R=X.R;
    if(stp.t==='voc'&&!X.seen){sent=dxSentHTML(i,{hl:q.hl});mid='<div class="q"><b class="en">'+esc(stp.v.w)+'</b> = '+esc(stp.v.m)+'</div>'+(stp.v.e?'<div class="why">'+esc(stp.v.e)+'</div>':'')+'<div class="nav"><button class="b" id="dxsayw">🔊</button><button class="b p r" id="dxseen">알았어요 ▶</button></div>'}
    else if(q.info){sent=dxSentHTML(i,{hl:q.hl});struct=dxStruct(i,R);mid='<div class="q">'+q.t+'</div><div class="why">'+esc(q.why)+'</div><div class="nav"><button class="b p r" id="dxnext">다음 ▶</button></div>'}
    else{if(!q.hide){sent=dxSentHTML(i,{hl:q.hl||[]});struct=stp.t==='gl'||stp.t==='role'||stp.t==='form'||stp.t==='pos'?'':dxStruct(i,R)}else sent=dxSentHTML(i);
      if(stp.t==='ev'&&X.ci===0)mid+='<div class="lbl">이 문장에는 사건이 '+D.c.length+'개 있어요:</div>'+D.c.map(c=>'<div class="dxev en">• '+esc(c.s)+'</div>').join('');
      if(stp.t==='part'){const V=stp.c.p.find(x=>x.r==='V');mid+='<div class="lbl">사건: <span class="en">'+esc(stp.c.s)+'</span>'+(V&&V.e?' · 동사 <b class="en">'+esc(V.s)+'</b>: '+esc(V.e):'')+'</div>'}
      if(stp.t==='gl'){const ec=chunks(SENT[i].m),gc=SENT[i].gl.split(' / ');mid+='<div class="jj">'+ec.map((c,k)=>k<X.ci?'<span class="jb"><b class="en">'+esc(c)+'</b><small>'+esc(gc[k])+'</small></span>':k===X.ci?'<span class="jb cur"><b class="en">'+esc(c)+'</b><small>?</small></span>':'<span class="jf en">'+esc(c)+'</span>').join('')+'</div>'}
      const solved=S.picked.includes(q.ans)||S.tries>=2;
      mid+='<div class="q">'+q.t+'</div><div class="opts'+(q.o.some(o=>o.length>24)?'':' row')+'">'+q.o.map(o=>{let c='opt'+(q.en?' en':'');if(S.picked.includes(o))c+=o===q.ans?' ok':' no';else if(S.tries>=2&&o===q.ans)c+=' ok';return '<button class="'+c+'" data-o="'+esc(o)+'"'+(solved?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>';
      const lastWrong=S.picked.filter(o=>o!==q.ans).slice(-1)[0];
      if(S.tries===1&&!S.picked.includes(q.ans))mid+='<div class="msg no">다시 생각해 봐요. '+esc((q.wrongWhy&&q.wrongWhy[lastWrong])||q.hint||'')+'</div>';
      if(solved)mid+='<div class="why">'+(S.picked.includes(q.ans)?'맞았어요. ':'정답은 <b>'+esc(q.ans)+'</b>예요. '+esc((q.wrongWhy&&q.wrongWhy[lastWrong])||q.hint||'')+' ')+esc(q.why||'')+'</div><div class="nav"><button class="b p r" id="dxnext">다음 ▶</button></div>'}}
  return '<div class="main"><div class="card pic">'+pic.s+'</div><div class="card side scr">'+head+sent+struct+mid+'<div class="grow"></div>'+(done||TRY?navHtml():'')+'</div></div>'}
function dxAdvance(){const i=S.i,X=dxState(),ST=dxSteps(i),stp=ST[X.k];
  if(stp){if(stp.t==='ev'&&X.ci===0)X.R.ev=true;if(stp.t==='part'){const c=stp.c;X.R.parts.add(EB.dx[i].c.indexOf(c)+':'+c.p.indexOf(stp.p))}if(stp.t==='np')X.R.np.add(EB.dx[i].np.indexOf(stp.n));if(stp.t==='rel')X.R.rel.add(EB.dx[i].c.indexOf(stp.c));
    if(stp.t==='verb'&&EB.dx[i].c.length===1)X.R.ev=true;
    if(X.ci<dxSubN(i,stp)-1&&['ev','np','gl','role','cut'].includes(stp.t)){X.ci++}else{X.k++;X.ci=0;X.seen=false;X.msg='';X.wrong=0;if(stp.t==='cut')dxBump('cut',true)}}
  S.tries=0;S.picked=[];render()}
function dxBind(){const i=S.i,X=dxState(),ST=dxSteps(i),stp=ST[X.k];const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  if(stp&&BX.has(stp.t)){bBind(i,X,stp);return}
  on('#say',()=>say(plain(SENT[i].m)));on('#dxnext',dxAdvance);on('#dxseen',()=>{X.seen=true;render()});
  if(stp&&stp.t==='cut'){on('#dxsay',()=>say(chunks(SENT[i].m)[X.ci],.85))}
  if(stp&&stp.t==='voc')on('#dxsayw',()=>say(stp.v.w.replace(' ~',''),.8));
  if(stp&&stp.t==='verb'){const G=dxVerbs(i),toks=dxTok(plain(SENT[i].m));document.querySelectorAll('[data-tk]').forEach(b=>b.onclick=()=>{const k=+b.dataset.tk,w=toks[k].w;const g=G.find(g=>g.includes(k));
    if(g){g.forEach(t=>X.vf.add(t));X.msg='맞아요. '+w+' = 동사예요.';X.msgOk=true;if(G.every(g=>g.some(t=>X.vf.has(t)))){log({k:'dx',n:i+1,s:'verb',first:X.wrong===0});dxBump('verb',X.wrong===0)}}
    else{X.wrong++;X.no.add(k);const D=EB.dx[i];const prev=k>0?toks[k-1].w.toLowerCase():'';
      X.msg=D.x[w]?D.x[w]:prev==='to'?'to가 붙은 '+w+'는 문장의 진짜 동사가 아니에요(~하기, ~하려고).':/ing$/.test(w)?w+'는 -ing 꼴이에요. 앞에 is/are 같은 be동사가 없으면 문장의 진짜 동사가 아니에요.':'「'+w+'」를 「~하다/~이다」로 바꿔 보면 어색해요. '+w+'는 이름(명사)이나 꾸며 주는 말이에요. 「누가 무엇을 한다」에서 「한다」에 해당하는 낱말을 찾아봐요.';X.msgOk=false}render()})}
  if(stp&&stp.t==='g1'&&X.q&&X.q.key==='main'){const q=X.q;document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=b.dataset.o;if(S.picked.includes(o))return;S.picked.push(o);if(o===q.ans){log({k:'dx',n:i+1,s:'g1',first:S.tries===0});dxBump('main',S.tries===0)}else S.tries++;render()});return}
  if(stp&&X.q&&!X.q.info&&!(stp.t==='voc'&&!X.seen)){const q=X.q;document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=b.dataset.o;if(S.picked.includes(o))return;S.picked.push(o);
    if(o===q.ans){log({k:'dx',n:i+1,s:stp.t,first:S.tries===0});dxBump(q.key,S.tries===0);if(q.fast&&S.tries===0){dxAdvance();return}}else{S.tries++;if(S.tries>=2){log({k:'dx',n:i+1,s:stp.t,first:false});dxBump(q.key,false)}}render()})}}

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
  else if(S.step===7&&EB.dx&&EB.dx[S.i]){body=dxBody()}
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
  if(S.step===7&&EB.dx&&EB.dx[S.i]){dxBind()}
  else if(S.step===7){on('#say',()=>say(plain(SENT[S.i].m)));on('#anext',anext);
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
    if(r.k==='follow1')o.f1=r.wpm+(r.ok?' ✓':' 놓침');if(r.k==='follow2')o.f2=r.wpm+(r.ok?' ✓':' 놓침');if(r.k==='word'){o.w[1]++;if(r.first)o.w[0]++}if(r.k==='q'){o.q[1]++;if(r.first)o.q[0]++}if(['pos','form','role','glc','dx'].includes(r.k)){o.a[1]++;if(r.first)o.a[0]++}});
  return '<div class="main mom"><div class="card side" style="flex:1"><div class="big-q">엄마 보기 · 영어 그림책 (이 기기 기록 · 전체 기록은 목차 주소 끝에 #mom)</div>'+
    '<div class="lbl">낱말 기록(쳐서 쓰기·확인): '+Object.keys(DB.wd||{}).length+'개 낱말</div><div class="lbl">처음 혼자 읽은 빠르기: '+(DB.base?'분당 '+DB.base+'낱말':'아직 안 잼')+' <button class="b" id="rebase">다시 재기</button></div><div class="lbl">따라 읽기 빠르기 단계: '+DB.lv+' (분당 '+wpmOf(DB.lv)+'낱말) · 이 글 '+TOTAL_WORDS+'낱말 <button class="b" id="lvdn">느리게</button> <button class="b" id="lvup">빠르게</button></div>'+
    '<table><tr><th>날짜·글</th><th>따라 읽기 1차(분당 낱말)</th><th>한 번 더(분당 낱말)</th><th>단어 처음 맞힘</th><th>직독직해·구문 분석 처음 맞힘</th><th>문제 처음 맞힘</th><th>문장 읽기(평균 발음 점수)</th><th>전체 낭독</th></tr>'+
    Object.keys(byDay).reverse().map(k=>{const o=byDay[k];return '<tr><td>'+esc(k)+'</td><td>'+esc(o.f1||'-')+'</td><td>'+esc(o.f2||'-')+'</td><td>'+o.w[0]+' / '+o.w[1]+'</td><td>'+o.a[0]+' / '+o.a[1]+'</td><td>'+o.q[0]+' / '+o.q[1]+'</td><td>'+(()=>{const v=Object.values(o.pr).filter(x=>x!=null&&x!=='-');return v.length?v.length+'문장 · '+Math.round(v.reduce((a,b)=>a+b,0)/v.length)+'점':'-'})()+'</td><td>'+(o.rec?o.rec+'번':'-')+'</td></tr>'}).join('')+'</table>'+
    (rows.length?'':'<p class="lbl">아직 기록이 없어요.</p>')+'<div class="grow"></div><div class="nav"><button class="b" id="momx">닫기</button></div></div></div>'}

S.step=ORDER[0];render();
