/* 영어 그림책. 기록은 이 기기(enbook:v1)에 저장하고, 로그인돼 있으면 가족 Firebase(enBook)에도 올려요(sync.js).
   ⑦ 문장 읽기 = 문장마다 듣고 소리 내어 읽으면 Azure 발음 평가 점수(sync.js __pron, 독서클럽에서 옮겨 옴, 엄마 12/4) */
const ID=EB.id;
/* 엄마 12/5 「형식은 아직 몰라, 주어 동사만 선택」: 쉬운 판(e…)은 ③에서 덩어리 뜻 → 주어·동사 고르기만(형식·품사 없음) */
const EASY=/^e/.test(ID);
function easyKK(i){const sg=segs(EB.an[i].mk),E=easyQ(i);return sg.map(y=>{const g=E.find(z=>z.ans===y[1]);return g?'<span class="k '+g.r+'"><b>'+esc(y[1])+'</b><small>'+(g.r==='S'?'S 주어':'V 동사')+'</small></span>':'<span class="pl">'+esc(y[1])+'</span>'}).join(' ')}
function easyQ(i){const sg=segs(EB.an[i].mk),t=sg.filter(x=>x[0]!=='P').map(x=>x[1]),o=[...new Set(t)],q=[];const s=sg.find(x=>x[0]==='S'),v=sg.find(x=>x[0]==='V');
  if(s)q.push({r:'S',ans:s[1],o});if(v)q.push({r:'V',ans:v[1],o:o.filter(x=>x===v[1]||!sg.some(y=>y[0]==='V'&&y[1]===x))});return q}
/* 새 글(EB.sents: 'en / 덩어리', 직독직해 gl, 해석 ko)이 있으면 그것을, 없으면 독서클럽 영어(CE)를 써요 */
const PS=EB.sents?{t:EB.title}:CE.P[ID];
const SENT=EB.sents?EB.sents.map(x=>({m:x.en,gl:x.gl,ko:x.ko,p:x.p})):PS.s.map(x=>({m:x[0],ko:x[2]}));
/* 엄마 12/7 NatGeo식 ④(쉬운 판, EB.qx 있을 때): 중심 생각 1 + 맞다·틀리다 2 + 내용 문제 2 + 내 생각 말하기(답 문장 셋 중 골라 소리 내어 70점, 엄마 「혼자 답 못 해」) + 내 문장 쓰기(영어 노트 네 줄, S펜) */
if(EASY&&EB.qx&&EB.qx.nps&&!EB.qx.main){EB.qs=EB.qx.nps.map(x=>Object.assign({k:'np'},x))}/* 씽커블 GR2 새 이야기: 퀴즈식 문제만 */
else if(EASY&&EB.qx){const X=EB.qx,det=EB.qs.filter(q=>!q.t&&!/this (text|story|book) about|main idea|^True or False/i.test(q.q)).slice(0,2);
  EB.qs=[Object.assign({lb:'중심 생각 · Main idea'},X.main)].concat(X.tf.map(x=>({lb:'맞다·틀리다 · True or False',q:x.s,o:['True','False'],a:x.a?0:1,r:x.r})),det,
    X.nps?X.nps.map(x=>Object.assign({k:'np'},x)):[],X.np?[Object.assign({k:'np',lb:'새 글 읽고 풀기 · 쉬운 문제'},X.np)]:[],X.np&&X.np2?[Object.assign({k:'np',lb:'새 글 읽고 풀기 · 헷갈리는 문제'},X.np,{ok:null},X.np2)]:[],X.you?[Object.assign({k:'you',lb:'내 생각 말하기 · About You'},X.you)]:[],X.write?[Object.assign({k:'write',lb:'내 문장 쓰기 · My Sentence'},X.write)]:[])}
const PIN_HASH='ecc56166f1bb3c87380773626902cabde228817d55ed30b1cf51dc1188e953de';
/* 단계 번호(S.step)는 그대로 두고 보여 주는 순서만 ORDER로 정해요. 7 = ④ 문장 뜯어보기(엄마 12/3 「품사·형식 선택, 문법 분석, 직독직해」) */
/* 8 = 🎤 문장 읽기(점수), 5 = 전체 읽기(녹음해서 내 목소리 듣기) */
const STEPS=EB.an?['② 단어','듣기','표지','④ 독해 문제','눈으로 읽기','전체 낭독','','③ 직독직해·구문 분석','⑤ 전체 낭독','','① 기본 단어']:['① 단어','② 따라 읽기','③ 그림책','④ 문제','⑤ 한 번 더','⑦ 전체 읽기','','','⑥ 문장 읽기'];
/* 엄마 12/4 새 순서: 표지 → ① 단어 → ② 듣기 → ③ 문장 분석·직독직해(그림과 함께) → ④ 독해 문제 → ⑤ 한 번 더 눈으로(소리 없이) → ⑥ 문장 읽기(70점 넘어야 다음) → ⑦ 전체 낭독(녹음 없음) */
/* 엄마 12/4 「빨리 읽기는 안 돼, 직독직해할 때 음성 분석까지, 모든 문장」: 듣기·눈으로 읽기·문장 읽기 단계를 빼고, 문장마다 분석 끝에 소리 내어 읽기(Azure) */
/* 엄마 12/5 쉬운 판: 표지 → ① 단어(기본+책 단어 한 탭) → ② 전체 듣기 → ③ 직독직해(덩어리 뜻 → 주어·동사 → 나머지 역할·형식 보기) → ④ 독해 문제 → ⑤ 전체 낭독 */
/* 씽커블 예습(엄마 12/15 「선생님 문장은 알아들을 방법, 이야기는 구문독해」): EB.skill.flow가 있으면 그 단계만 (예: [17,7,15]) */
/* 5형식은 영문법 용어 앱 3강 첫 90%↑(enTerms ok90.l3) 뒤에 씽커블 예습에서 다시 켬 */const FX=/^emy/.test(ID)&&(()=>{try{return localStorage.getItem('eb:fx3')}catch(e){return null}})();const FLOW=EB.skill&&EB.skill.flow&&(FX&&EB.skill.flow.includes(7)&&!EB.skill.flow.includes(15)?EB.skill.flow.flatMap(k=>k===7?[7,15]:[k]):EB.skill.flow);
/* 엄마 12/15 카드 「형식은 따로 배우고, 그때까진 주어·동사만」: 씽커블 예습(emy)은 ⑤ 형식 고르기 뺌 — ④ 직독직해에서 주어·동사만 고르고 나머지 역할·형식은 보여 줌. 계단영어 5형식 잎이 생기면 그걸 통과한 뒤 다시 켜기 */
const ORDER=FLOW?FLOW.slice():EASY?(EB.cover?[2]:[]).concat(EB.skill?[17]:[],EB.memo?[10,0].concat(EB.wx?[16]:[],[11],EB.gram?[14]:[],(/^emy/.test(ID)&&!FX)?[7,13,3]:[7,15,13,3]):[10,0,11,7,3,8]):EB.an?(EB.cover?[2]:[]).concat([10,0,7,3,8]):[0,1,2,3,4,8,5];
STEPS[12]='🔁 오늘 복습';STEPS[17]='⓪ 오늘의 기술';STEPS[18]='5W1H 쓰기';if(EASY){STEPS[10]='① 단어';STEPS[0]='① 단어';STEPS[11]='② 전체 듣기';STEPS[7]='③ 직독직해';STEPS[3]='④ 독해 문제';STEPS[8]='⑤ 전체 낭독';if(EB.memo){STEPS[10]='① 기본 단어';STEPS[0]='① 책 단어';STEPS[16]='① 비슷한 말·반대말';STEPS[11]='② 전체 듣기';STEPS[14]='③ 문법';STEPS[7]='④ 직독직해';STEPS[15]='⑤ 형식 고르기';STEPS[13]='⑥ 주요 문장 영작';STEPS[3]='⑦ 독해 문제'}}
/* 엄마 12/8 「메뉴가 너무 많아, 단어는 어휘로 합치고 소분류」: 새 흐름 책은 복습·기본 단어·책 단어·비슷한 말을 「① 어휘」 칩 하나로, 그 안에서 작은 칩(소분류) */
const VOC=EASY&&EB.memo&&!FLOW?[12,10,0,16]:[];if(VOC.length){STEPS[10]='기본 단어';STEPS[0]='책 단어';STEPS[16]='비슷한 말·반대말';((/^emy/.test(ID)&&!FX)?['② 전체 듣기','③ 문법','④ 직독직해','⑤ 주요 문장 영작','⑥ 독해 문제']:['② 전체 듣기','③ 문법','④ 직독직해','⑤ 형식 고르기','⑥ 주요 문장 영작','⑦ 독해 문제']).forEach((t,j)=>{STEPS[((/^emy/.test(ID)&&!FX)?[11,14,7,13,3]:[11,14,7,15,13,3])[j]]=t})}
if(FLOW){const T={17:'선생님 말 알아듣기',0:'단어',7:'직독직해',15:'형식 고르기',3:'퀴즈식 문제',18:'5W1H 쓰기'};FLOW.forEach((k,j)=>{if(T[k])STEPS[k]='①②③④⑤'[j]+' '+T[k]})}
const vocIn=()=>VOC.filter(k=>ORDER.includes(k));
let CHIPS=[];function mkChips(){const vi=vocIn();CHIPS.length=0;ORDER.forEach(k=>{if(EASY&&k===0&&!EB.memo)return;if(vi.includes(k)&&k!==vi[0])return;CHIPS.push(k)})}mkChips();
const chipOn=k=>k===S.step||(EASY&&!EB.memo&&k===10&&S.step===0)||(VOC.includes(k)&&VOC.includes(S.step));
function vocTarget(){const vi=vocIn();if(vi.includes(S.step))return S.step;return vi.find(k=>!S.done[k])||vi[0]}
const PASS=70;
/* 엄마 12/11 「녹음 건너뛰기, 밖에서 할 수도」: 🔇 누르면 오늘은 녹음 단계 통과 없이 넘어감(기록 k:'norec') */
let NOREC=false;try{NOREC=localStorage.getItem('ebNoRec')===new Date().toDateString()}catch(e){}
const noRecBtn=()=>'<button class="b" id="norec" style="opacity:.8">'+(NOREC?'🎤 녹음 다시 하기':'🔇 녹음 건너뛰기')+'</button>';
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#norec');if(!t)return;NOREC=!NOREC;try{NOREC?localStorage.setItem('ebNoRec',new Date().toDateString()):localStorage.removeItem('ebNoRec')}catch(_){}if(NOREC&&typeof log==='function')log({k:'norec'});if(typeof PR!=='undefined')PR.note=NOREC?'오늘은 녹음 없이 해요. 소리 내어 읽고 「다음」을 눌러요.':'';render()});
const LB={S:'주어',V:'동사',O:'목적어',I:'간접목적어',C:'보어',M:'부사',A:'부사',B:'부사구',D:'부사절',J:'형용사구',R:'형용사절'};
/* M(꾸미는 말)은 실제 모양대로(엄마 12/4 「정확한 영어 품사를 쓰자」): 한 단어 = 부사, 접속사+주어+동사 = 부사절(as/after 등은 뒤에 동사가 있을 때만), 그 밖 여러 단어 = 부사구(전치사구·to부정사) */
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
  if(o.w){/* 단어별 기록: 나중에 망각곡선(간격 복습) 앱이 읽어요 */DB.wd=DB.wd||{};const r=DB.wd[o.w]=DB.wd[o.w]||{from:ID,first:today(),quiz:[],write:[]};r.last=today();
    if(o.k==='word')r.quiz.push([today(),o.first?1:0]);if(o.k==='write')r.write.push([today(),o.ok?1:0])}
  save()}

/* 음성 */
let VOICE=null;function pickVoice(){try{const vs=speechSynthesis.getVoices().filter(v=>/^en[-_]US/i.test(v.lang));VOICE=vs.find(v=>/google/i.test(v.name))||vs.find(v=>/samantha|female|zira|jenny|aria/i.test(v.name))||vs[0]||null}catch(e){}}
try{pickVoice();speechSynthesis.onvoiceschanged=pickVoice}catch(e){}
/* 엄마 12/4 「듣기 좀만 천천히」: 모든 소리를 0.8배로 */
const SLOW=0.8;
function say(t,rate,end){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';if(VOICE)u.voice=VOICE;u.rate=(rate||.9)*SLOW;if(end){u.onend=end;u.onerror=end}speechSynthesis.speak(u)}catch(e){if(end)end()}}
function hush(){try{speechSynthesis.cancel()}catch(e){}}

/* 상태 */
const S={step:0,i:0,tries:0,picked:[],koOn:false,bub:'',done:{}};
const WN=EB.words.length;
/* ③ 그림책은 같은 그림의 문장을 한 화면에(엄마 12/4 「같은 그림 문장은 한 방에, 좌우로」) */
const GR=[];SENT.forEach((s,i)=>{const g=GR[GR.length-1];if(g&&EB.picOf[g[g.length-1]]===EB.picOf[i])g.push(i);else GR.push([i])});
/* 엄마 책 표지(EB.cover)가 있으면 ③ 그림책 첫 장 */
const CV=EB.cover?1:0;
function pages(step){if(step===18)return 1+whList().length;if(step===17)return 1+skList().length;if(step===14)return 1+VTN()+((EB.gram&&EB.gram.pd)||[]).length+((EB.gram&&EB.gram.drill)||[]).length;if(step===15)return Math.max(1,fxList().length);if(step===16)return Math.max(1,saList().length);if(step===13)return (EB.memo||[]).length||1;if(step===10)return Math.max(1,bwList().length);if(step===12)return Math.max(1,rvList().length);return step===0?WN*3:step===2?(EB.an?CV:GR.length+CV):step===7||step===8?SENT.length:step===3?EB.qs.length:1}
/* ② 전체 듣기(쉬운 판): 글 전체를 원어민 소리로 이어 듣기, 지금 문장 칠함, 문장 누르면 그 문장만 */
const LS={on:false,k:-1,p:0,t:0,auto:false};
/* ② 전체 듣기 = 종이책처럼 쪽(같은 그림 문장 묶음)마다, 들어오면 바로 재생하고 쪽이 끝나면 저절로 다음 쪽(엄마 12/6 「다음 넘기는 거 없이 자동」) */
function lsPages(){const P=[];SENT.forEach((x,k)=>{const L=P[P.length-1];if(L&&EB.picOf[L[0]]===EB.picOf[k])L.push(k);else P.push([k])});return P}
function lsPage(p){const P=lsPages();LS.p=Math.max(0,Math.min(p,P.length-1));LS.on=false;hush();const t=++LS.t;lsRun(P[LS.p],0,t)}
function lsRun(ks,j,t){if(t!==LS.t)return;if(j>=ks.length){const P=lsPages();if(LS.p<P.length-1){LS.k=-1;setTimeout(()=>{if(t===LS.t&&LS.on&&S.step===11){LS.p++;lsRun(P[LS.p],0,t)}},700);return}LS.on=false;LS.k=-1;if(!S.done[11]){S.done[11]=true;log({k:'listen'})}render();autoNext(1200);return}
  LS.on=true;LS.k=ks[j];render();say(plain(SENT[ks[j]].m),.9,()=>{if(LS.on&&t===LS.t)lsRun(ks,j+1,t)})}
function lsStop(){LS.on=false;LS.t++;hush();render()}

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
/* 첫 글: 밑줄 없이 혼자 읽어 시훈 빠르기를 재고(DB.base, 분당 단어), 밑줄은 그보다 한 단계(약 10%) 빠르게 시작해요. 숫자는 엄마 보기에만. */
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
/* 🎤 문장 읽기: 16kHz WAV(15초 안) → 서버 pron(Azure) → 정확·유창·강세억양 + 단어별 색. 소리는 저장 안 해요 */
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
const TXT=i=>typeof i==='string'?(Y.pick!=null&&EB.qs[S.i]&&EB.qs[S.i].o?EB.qs[S.i].o[Y.pick][0]:''):plain(SENT[i].m);
const refOf=i=>TXT(i).replace(/[’‘]/g,"'");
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
async function pronStop(){const R0=PR.rec;if(!R0)return;PR.rec=null;clearTimeout(R0.cap);const i=S.step===3?'you':S.step===13?'m'+S.i+'.'+MM.ph:S.i,ref=S.step===13?mmText():refOf(i);PR.on=false;PR.wait=true;render();
  let res={err:'rec'},sec=null;try{const a=await R0.r.stop();sec=a.sec;if(a.sec<0.5)res={err:'short'};else res=window.__pron?await window.__pron(a.b64,ref):{err:'off'}}catch(e){}
  PR.wait=false;
  PR.srvErr=!!res.err&&res.err!=='short'&&res.err!=='rec';if(res.err)PR.note=res.err==='short'?'너무 짧아요. 🎤를 누르고 문장을 끝까지 읽은 뒤 ⏹를 눌러요.':res.err==='off'?'로그인이 풀려서 점수를 못 매겨요. 📚 목차에서 다시 열어 주세요.':'지금은 점수 서버가 안 돼요. 듣고 따라 읽기만 하고 다음으로 가요.';
  else{PR.note='';PR.res[i]=Object.assign({},res,{mk:pronMarks(ref,res)});const rn=x=>x==null?null:Math.round(x);log({k:'pron',n:typeof i==='string'?i:i+1,sec:sec==null?null:Math.round(sec*10)/10,w:wds(ref).length,acc:rn(res.acc),flu:rn(res.flu),pros:rn(res.pros),pron:rn(res.pron)});if(S.step===13)mmAfter(res);if(!EASY&&S.step===8&&S.i===i&&res.pron>=PASS)setTimeout(()=>{if(S.step===8&&S.i===i)next()},1500);
    if(i==='you'&&res.pron>=PASS){const si=S.i;log({k:'you',n:si+1,s:ref,pron:rn(res.pron)});render()}}
  render()}
function pronCancel(){const R0=PR.rec;PR.rec=null;PR.on=false;PR.note='';PR.srvErr=false;if(R0){clearTimeout(R0.cap);R0.r.stop().catch(()=>{})}}
/* ② 문장마다 분석이 끝나면: 🔊 듣고 → 🎤 읽고 → 점수 → 빨간 단어는 눌러서 다시 듣기 */
function s7done(){if(S.step!==7)return false;if(EB.dx&&EB.dx[S.i]){const X=S.dx;return !!X&&X.i===S.i&&X.k>=dxSteps(S.i).length}return S.ph===4}
function readBlock(i){const r=PR.res[i];let h='',wi=0;
  (TXT(i).match(/[A-Za-z0-9'’]+|[^A-Za-z0-9'’]+/g)||[]).forEach(k=>{if(/^[A-Za-z0-9'’]/.test(k)){const m=r?(r.mk[wi]||{c:'wno'}):null;wi++;
    h+=m?(m.brk?'<span class="brk">⏸</span>':'')+'<span class="'+m.c+(m.mono?' mono':'')+'"'+(m.c!=='wok'?' data-pw="'+esc(k)+'" style="cursor:pointer;text-decoration:underline"':'')+'>'+esc(k)+'</span>':esc(k)}else h+=esc(k)});
  const bad=r&&r.mk.some(m=>m.c!=='wok');
  return '<div class="lbl" style="margin-top:12px">🔊로 듣고, 🎤를 눌러 소리 내어 읽어요. 다 읽으면 ⏹를 눌러요.</div>'+(r?'<div class="sent en" style="font-size:24px">'+h+'</div>':'')+
    '<div class="rec"><button class="b" id="say">🔊 듣기</button><button class="b'+(PR.on?' on':'')+'" id="prec"'+(PR.wait?' disabled':'')+'>'+(PR.on?'⏹ 다 읽었어요':PR.wait?'점수 매기는 중…':r?'🎤 다시 읽기':'🎤 읽기')+'</button>'+noRecBtn()+'</div>'+
    (r?'<div class="score">'+(r.pron>=PASS?'✓ 통과 · ':PASS+'점이 넘으면 통과 · ')+'발음 <b>'+sc(r.pron)+'</b>점 · 정확 '+sc(r.acc)+' · 유창 '+sc(r.flu)+' · 강세·억양 '+sc(r.pros)+'</div>'+
      '<div class="lbl" style="font-size:16px"><span class="wok">초록</span> 잘 읽었어요 · <span class="wmid">주황</span> 조금 더 · <span class="wno">빨강</span> 다시 들어 봐요 · ⏸ 끊지 말고 이어 읽어요'+(bad?'<br>밑줄 친 단어를 누르면 그 단어만 들을 수 있어요. 듣고 문장을 한 번 더 읽어요.':'')+'</div>':'')+
    (PR.note?'<div class="msg no">'+esc(PR.note)+'</div>':'')}
function readBind(){const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};on('#say',()=>{if(!PR.on)say(TXT(S.step===3?'you':S.i),.85)});on('#prec',()=>{if(PR.on)pronStop();else if(!PR.wait)pronStart()});
  document.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>{if(!PR.on)say(b.dataset.pw,.7)})}


/* ② 문법 한 가지(엄마 12/8 「문법은 없는디?」): 책마다 그 글에 나오는 문법 하나(EB.gram = 독해서 extra.gram.point). 설명 → 예문 듣기 → 빈칸 3개 고르기 */
/* ③ 자연스러운 해석 블록(엄마 12/8 「해석 안 보고 가더라」): 덩어리 뜻 다음에 우리말 해석 조각을 순서대로 누르기 */
function koBlocks(i){const s=SENT[i];if(!EB.memo||!s||!s.ko)return null;const w=s.ko.trim().split(/\s+/);if(w.length<3)return null;
  const n=Math.min(6,w.length),b=[];let k=0;for(let j=0;j<n;j++){const m=Math.round((w.length-k)/(n-j));b.push(w.slice(k,k+m).join(' '));k+=m}
  let o=b.map((x,j)=>j).sort((x,y)=>((x*7+i*3)%11)-((y*7+i*3)%11));if(o.every((x,j)=>x===j))o.reverse();return {b,o}}
/* ⑥ 형식 고르기(엄마 12/8 「귀찮아도 형식 선택도 탭 따로, 너무 대충 지나가」): 뼈대 역할을 보고 몇 형식인지 고르기 */
/* 엄마 12/8 「양 줄이자, 숫자별로」: 형식마다 2문장씩(책 안에서 고루, 글 순서대로) */
let FXL=null;const fxList=()=>FXL||(FXL=(()=>{const all=SENT.map((s,i)=>i).filter(i=>EB.an&&EB.an[i]&&EB.an[i].f>=1&&easyQ(i).length),by={};all.forEach(i=>(by[EB.an[i].f]=by[EB.an[i].f]||[]).push(i));
  const out=[];Object.values(by).forEach(L=>{if(L.length<=2)out.push(...L);else out.push(L[Math.floor(L.length/4)],L[Math.floor(L.length*3/4)])});return out.sort((x,y)=>x-y)})());
/* 엄마 12/15 「이런 거 못 맞출 듯」: 판별 순서대로 묻기 — 동사 먼저, 그다음 주어, 나머지는 문장 순서. 덩어리 뜻을 같이 보여 주고, 한 번 틀리면 판별 질문 힌트 */
function fxQ(i){const sg=segs(EB.an[i].mk),ax=auxIdx(sg),L=sg.map((x,k)=>k).filter(k=>sg[k][0]!=='P'&&!(ax.has(k))),rk=k=>{const r=roleOf(sg,ax,k);return r==='V'?0:r==='S'?1:2};return L.sort((x,y)=>rk(x)-rk(y)||x-y)}
function fxKo(i,sg,k){const g=(SENT[i]&&SENT[i].gl||'').split(' / ');let n=0;for(let j=0;j<k;j++)if(sg[j][0]!=='P')n++;return (g[n]||'').trim()}
function fxHint(sg,ax,k,r){if(r==='M')return '이 덩어리를 빼고 읽어 봐요: 「'+sg.filter((x,j)=>j!==k).map(x=>x[1]).join(' ').replace(/\s+([,.!?])/g,'$1').replace(/^[,\s]+/,'')+'」 그래도 말이 되면 M이에요.';
  return {S:'동사 앞에서 「누가·무엇이」에 해당하나요?',V:'「~하다·~이다」로 끝나는 움직임이나 상태인가요?',O:'동사 뒤에서 「~을/를」에 해당하나요?',C:'주어(또는 목적어)가 「무엇인지·어떤지」 말해 주나요?',I:'「~에게」에 해당하나요?'}[r]||''}
/* 엄마 12/8 「자기가 뼈대를 누르고 몇 형식인지 맞추는 방식, 안내 박스는 있어야」: 덩어리마다 역할을 직접 고르고(ph0) → 형식 고르기(ph1). 안내 박스는 늘 보여요 */
function fxHtml(){const L=fxList(),i=L[S.i];if(i==null)return '<div class="main"><div class="card side" style="flex:1">'+navHtml()+'</div></div>';const a=EB.an[i],s=SENT[i],pic=EB.pics[EB.picOf[i]];
  const sg=segs(a.mk),ax=auxIdx(sg),Q=fxQ(i);if(S.ph===0&&!Q.length)S.ph=1;const ph=S.ph;let q,top;
  if(ph===0){const k=Q[S.ci],r=roleOf(sg,ax,k),hasI=Q.some(j=>roleOf(sg,ax,j)==='I');const ko=fxKo(i,sg,k);q={o:['S','V','O','C'].concat(hasI?['I']:[],['M']).map(x=>RL[x]),ans:RL[r],why:RW[r],hint:fxHint(sg,ax,k,r),t:'<b class="en">'+esc(sg[k][1])+'</b>'+(ko?' <span style="color:#5d6b85">('+esc(ko)+')</span>':'')+' 는 무슨 역할일까요? ('+(S.ci+1)+' / '+Q.length+')'};
    top='<div class="kk">'+sg.map((x,j)=>x[0]==='P'?'<span class="pl">'+esc(x[1])+'</span>':ax.has(j)?segHTML(sg,ax,j):Q.indexOf(j)<S.ci?segHTML(sg,ax,j):j===k?'<span class="k cur"><b>'+esc(x[1])+'</b><small>?</small></span>':'<span class="pl">'+esc(x[1])+'</span>').join(' ')+'</div>'}
  else{q={o:[1,2,3,4,5].map(x=>x+'형식'),ans:a.f+'형식',why:'뼈대 = '+segRoles(a.mk),t:'이 문장은 몇 형식일까요?'};top='<div class="kk">'+chunkHTML(a.mk)+'</div>'}
  const solved=S.picked.includes(q.ans)||S.tries>=2,many=q.o.length>4;
  return '<div class="main"><div class="card pic">'+pic.s+'</div><div class="card side scr"><div class="pg">형식 고르기 '+(S.i+1)+' / '+L.length+'</div>'+
    '<div class="sent en an">'+esc(plain(s.m))+'</div><div class="lbl" style="margin-top:6px">'+(ph===0?'덩어리마다 역할을 골라 뼈대를 만들어요.':'내가 만든 뼈대')+'</div>'+top+'<div class="card" style="background:#f6f8fc;padding:8px 10px;margin:8px 0;font-size:16px;line-height:1.7">'+(ph===0?'<b>찾는 순서</b> ① <b>V 동사</b> 먼저: 「~하다·~이다」 ② 동사 앞 「누가·무엇이」 → <b>S</b> ③ 동사 뒤 「~을/를」 → <b>O</b>, 주어가 「무엇인지·어떤지」 → <b>C</b> ④ 「언제·어디서·왜·어떻게」 → <b>M</b> (빼도 말이 돼요)</div>':'<b>1형식</b> S+V · <b>2형식</b> S+V+C · <b>3형식</b> S+V+O · <b>4형식</b> S+V+I+O · <b>5형식</b> S+V+O+C<br><span style="color:#5d6b85">S 주어 · V 동사 · O 목적어(~을/를) · C 보어(무엇인지·어떤지) · I 간접목적어(~에게) · M 꾸미는 말(때·곳·까닭, 세지 않아요)</span></div>')+
    '<div class="q">'+q.t+'</div><div class="opts row" style="flex-wrap:nowrap">'+q.o.map(x=>{let c='opt';if(S.picked.includes(x))c+=x===q.ans?' ok':' no';else if(S.tries>=2&&x===q.ans)c+=' ok';return '<button class="'+c+'" style="flex:1 1 0;min-width:0;padding:12px 2px;font-size:'+(ph===0?'17px':'')+'" data-fx="'+esc(x)+'"'+(solved?' disabled':'')+'>'+esc(x)+'</button>'}).join('')+'</div>'+
    (S.bub==='fxneed'&&!solved&&!S.tries?'<div class="msg no">먼저 '+(ph===0?'역할':'형식')+'을 골라요.</div>':'')+(S.tries===1&&!S.picked.includes(q.ans)?'<div class="msg no">'+(q.hint?'💡 '+esc(q.hint):'다시 골라 봐요.')+'</div>':'')+
    (solved?'<div class="why">'+(S.picked.includes(q.ans)?'맞았어요. ':'정답은 <b>'+esc(q.ans)+'</b>예요. ')+esc(q.why)+'</div>'+(ph===0&&!S.picked.includes(q.ans)?'<div class="nav"><button class="b p r" id="fxn">'+(S.ci<Q.length-1?'다음 덩어리 ▶':'형식 고르기 ▶')+'</button></div>':''):'')+
    '<div class="grow"></div>'+navHtml()+'</div></div>'}
function fxAdv(){const i=fxList()[S.i],Q=fxQ(i);if(S.ph===0&&S.ci<Q.length-1)S.ci++;else{S.ph=1;S.ci=0}S.tries=0;S.picked=[];S.bub='';render()}
function fxBind(){const L=fxList(),i=L[S.i];if(i==null)return;const a=EB.an[i],sg=segs(a.mk),ax=auxIdx(sg),Q=fxQ(i);const fb=$('#fxn');if(fb)fb.onclick=fxAdv;
  const ans=S.ph===0&&Q.length?RL[roleOf(sg,ax,Q[S.ci])]:a.f+'형식';
  document.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{const x=b.dataset.fx;if(S.picked.includes(x)||S.picked.includes(ans)||S.tries>=2)return;S.picked.push(x);const k=S.ph===0?'role':'form';
    if(x===ans){log({k,n:i+1,first:S.tries===0});if(S.ph===0){render();if(S.tries===0)setTimeout(()=>{if(S.step===15)fxAdv()},500);return}render();if(S.tries===0)autoNext(1100)}else{S.tries++;if(S.tries>=2)log({k,n:i+1,first:false});render()}})}
/* 엄마 12/8 「단어는 파생어·유의어·반의어·품사별 뜻, 시간 좀 걸리더라도」: EB.wx[단어] = {pos:[[품사,뜻]],der:[[말,품사,뜻]],syn:[[말,뜻]],ant:[[말,뜻]]}. 영어 낱말은 누르면 소리 */
function wxHtml(w){const X=EB.wx&&EB.wx[w];if(!X)return '';const chip=(e,k)=>'<span data-wxs="'+esc(e)+'" style="cursor:pointer;display:inline-block;margin:2px 6px 2px 0;padding:2px 8px;border-radius:8px;background:#fff;border:1px solid #d6dfee"><b class="en">'+esc(e)+'</b> <span style="color:#5d6b85">'+esc(k)+'</span></span>';
  const row=(t,L)=>L&&L.length?'<div style="margin:3px 0"><span style="display:inline-block;min-width:92px;color:#2f5fa3;font-weight:700">'+t+'</span>'+L+'</div>':'';
  return '<div class="card" style="background:#f6f8fc;padding:8px 10px;margin:8px 0;font-size:17px;line-height:1.6">'+
    /* 엄마 12/15 「뜻 하나만 외우지 말고 실제로 어떤 상황에서 쓰이는지」: core = 뜻의 뿌리(핵심 그림), use = 다른 상황 문장 */
    (X.core?row('핵심 그림','<span>'+esc(X.core)+'</span>'):'')+(X.use?row('이럴 때도 써요',X.use.map(d=>'<div>'+chip(d[0],d[1])+'</div>').join('')):'')+
    row('품사별 뜻',(X.pos||[]).map(p=>'<span style="margin-right:12px"><span class="lbl" style="font-size:15px">'+esc(p[0])+'</span> '+esc(p[1])+'</span>').join(''))+
    row('파생어',(X.der||[]).map(d=>chip(d[0],d[1]+' '+d[2])).join(''))+row('비슷한 말 ≈',(X.syn||[]).map(d=>chip(d[0],d[1])).join(''))+row('반대말 ↔',(X.ant||[]).map(d=>chip(d[0],d[1])).join(''))+'</div>'}
const GQ={pick:{}};
/* ③ 문법 따라 하기 드릴(엄마 12/8 「드릴 연습을 시켜 줘야 해, 바로 푸는 거 말고」): 설명 → 드릴 10개(GRAM.pd, 블록 조합) → 문제 */
/* 엄마 12/8 「동사 변화는 선택으로 알려 주는 식, 현재·과거·미래 해서 자기가 블록 넣기」: 동사마다 한 쪽(GRAM.vt), 현재 → 과거 → 미래 칸을 블록(맞는 것+틀린 것)으로 채워요 */
const VTN=()=>((EB.gram&&EB.gram.vt)||[]).length,VTS={i:-1,got:[],tries:0,bad:''},VTL=['현재 (지금·늘)','과거 (어제)','미래 (내일)'];
function vtPool(D){return D.f.concat(D.x).map((w,j)=>[w,(j*5+S.i*3)%7]).sort((x,y)=>x[1]-y[1]).map(x=>x[0])}
function vtHtml(){const D=EB.gram.vt[S.i-1],pic=EB.pics[EB.picOf[0]];if(VTS.i!==S.i){VTS.i=S.i;VTS.got=[];VTS.tries=0;VTS.bad=''}const done=VTS.got.length===3;
  return '<div class="main"><div class="card pic">'+pic.s+'</div><div class="card side scr"><div class="pg">동사 변화 '+S.i+' / '+VTN()+'</div>'+
    '<div class="big-q" style="color:#2f5fa3;font-size:28px;margin:2px 0 6px"><span class="en">'+esc(D.v)+'</span> <span style="font-size:20px;color:#5d6b85">'+esc(D.ko)+'</span></div><div class="lbl">빈칸에 블록을 넣어요.</div>'+
    /* 엄마 12/9 「길어, 불규칙 동사도 있는데」: 세 줄로 짧게 + 이 동사가 불규칙이면 한 줄 알림(답은 안 보여 줌) */
    (()=>{const v=String(D.v).toLowerCase(),p=String(D.f[1]||'').toLowerCase(),irr=!(p.endsWith('ed')&&(p.startsWith(v.replace(/e$/,''))||p.startsWith(v.replace(/y$/,'i'))));
      return '<div class="card" style="background:#f6f8fc;padding:8px 10px;margin:6px 0;font-size:17px;line-height:1.7"><b>현재</b> he·she·it·한 개 → 동사<b>+s</b> · 나머지 → 그대로<br><b>과거</b> 동사<b>+ed</b><br><b>미래</b> <b>will</b> + 그대로'+
        (irr?'<div style="margin-top:4px;color:#b5452b">⚠ <b class="en">'+esc(D.v)+'</b>는 불규칙 동사: 과거에 -ed를 안 붙이고 모양이 바뀌어요.</div>':'')+'</div>'})()+
    VTL.map((l,r)=>'<div style="margin:8px 0;padding:8px 10px;border:2px solid '+(r===VTS.got.length&&!done?'#2f5fa3':'#d6dfee')+';border-radius:12px"><div class="lbl" style="font-size:16px">'+l+'</div><div class="en" style="font-size:24px">'+esc(D.fr).replace('____',r<VTS.got.length?'<b style="color:#2d6a2d">'+esc(D.f[r])+'</b>':'<span style="display:inline-block;min-width:90px;border-bottom:2px solid #9db3d8">&nbsp;</span>')+'</div></div>').join('')+
    (done?'<div class="why">'+(VTS.tries?'':'한 번에 맞았어요! ')+esc(D.why)+'</div><div class="rec"><button class="b p" id="vts">🔊 세 문장 듣기</button></div>'
      :'<div class="opts row">'+vtPool(D).filter(w=>!VTS.got.includes(w)).map(w=>'<button class="opt en" style="width:auto;padding:8px 14px;font-size:21px" data-vb="'+esc(w)+'">'+esc(w)+'</button>').join('')+'</div>'+(VTS.bad?'<div class="msg no">💡 '+esc(VTS.bad)+'</div>':''))+
    (S.bub==='pdneed'&&!done?'<div class="msg no">먼저 세 칸을 채워요.</div>':'')+'<div class="grow"></div>'+navHtml()+'</div></div>'}
function vtBind(){const D=EB.gram.vt[S.i-1],all=()=>D.f.map(w=>D.fr.replace('____',w)).join(' ');const b=$('#vts');if(b)b.onclick=()=>say(all(),.8);
  document.querySelectorAll('[data-vb]').forEach(e=>e.onclick=()=>{const w=e.dataset.vb;if(w===D.f[VTS.got.length]){VTS.got.push(w);VTS.bad='';say(D.fr.replace('____',w),.85);
      if(VTS.got.length===3){log({k:'gvt',n:S.i,first:VTS.tries===0});render();if(VTS.tries===0)autoNext(2600);return}}else{VTS.tries++;VTS.bad=dHint(w,D.f[VTS.got.length],['현재','과거','미래'][VTS.got.length],D)}render()})}
/* 엄마 12/8 「틀렸을 땐 말로 힌트를 줘」: 틀린 블록마다 왜 아닌지 한 줄 */
function dHint(w,want,t,V){const lw=w.toLowerCase(),lt=String(want).toLowerCase().replace(/[.?!,]/g,''),c=x=>x.toLowerCase().replace(/[.?!,]/g,'');
  if(/^(do|does)$/.test(lw)&&/^(do|does)$/.test(lt))return '「'+w+'」가 아니에요. 주어가 I·you·we·they·여럿이면 do, 한 사람·한 개(he·she·it·a ball)면 does예요.';
  if(/^will /.test(lt)&&/s$/.test(lw))return 'will 뒤에는 -s를 붙이지 않아요. will + 동사원형이에요.';
  if(/^will /.test(lt))return '미래(내일)는 will + 동사원형이에요.';
  if(/과거/.test(t)){if(/ed$/.test(c(w))&&!/ed$/.test(lt))return '「'+w+'」는 없는 말이에요. 이 동사는 과거에 모양이 바뀌어요. 동사원형과 다른 모양을 찾아봐요.';
    if(/ed$/.test(lt)&&/ed$/.test(c(w)))return /([bcdfgklmnprstvz])\1ed$/.test(lt)?'철자를 봐요. 짧은 모음 + 자음으로 끝나는 동사는 자음을 한 번 더 써요(stop → stopped).':'철자를 봐요. 동사원형에 -ed만 붙여요.';
    return '어제 한 일(과거)이에요. 지금 모양이 아니라 과거 모양을 찾아요.'}
  if(/현재/.test(t)&&V)return '지금·늘 하는 일이에요. 주어가 한 사람·한 개면 동사원형에 -s가 붙어요. 여럿이나 I·you면 동사원형 그대로예요.';
  if(c(w)==='has'&&lt==='have')return 'does·do 뒤에는 has가 아니라 have를 써요. has는 have에 -s가 붙은 꼴이에요.';
  if(c(w)===lt+'s'||c(w)===lt+'es')return 'does·do 뒤에는 -s 없이 동사원형을 써요.';
  if(/의문/.test(t)&&/^(do|does)$/i.test(want))return '묻는 문장은 Do/Does가 맨 앞에 와요.';
  if(/부정/.test(t)&&lt==='not')return 'do/does 바로 뒤에 not이 와요.';
  return '「'+w+'」 자리가 아니에요. 다음에 올 말을 원래 문장과 견주어 봐요.'}
/* 엄마 12/14 「has가 왜 have로 바뀌어? 저런 변화가 있을 때 간략히 알려 주면」: 바꾼 문장에서 동사 모양이 달라진 곳마다 까닭 한 줄(문장 완성 뒤에만) */
const PW_IRR=(()=>{const m={},r={};'cut/cut/cut hit/hit/hit hurt/hurt/hurt let/let/let put/put/put set/set/set shut/shut/shut cost/cost/cost quit/quit/quit spread/spread/spread read/read/read come/came/come become/became/become run/ran/run bring/brought/brought buy/bought/bought fight/fought/fought think/thought/thought catch/caught/caught teach/taught/taught keep/kept/kept sleep/slept/slept sweep/swept/swept feel/felt/felt mean/meant/meant leave/left/left meet/met/met feed/fed/fed lead/led/led shoot/shot/shot light/lit/lit lay/laid/laid pay/paid/paid say/said/said bend/bent/bent lend/lent/lent send/sent/sent spend/spent/spent build/built/built learn/learned/learned smell/smelled/smelled spill/spilled/spilled hang/hung/hung swing/swung/swung stick/stuck/stuck dig/dug/dug win/won/won stand/stood/stood understand/understood/understood sell/sold/sold tell/told/told have/had/had make/made/made hear/heard/heard hold/held/held get/got/got lose/lost/lost sit/sat/sat shine/shone/shone find/found/found sing/sang/sung drink/drank/drunk ring/rang/rung sink/sank/sunk swim/swam/swum begin/began/begun blow/blew/blown grow/grew/grown know/knew/known throw/threw/thrown fly/flew/flown draw/drew/drawn break/broke/broken speak/spoke/spoken steal/stole/stolen freeze/froze/frozen choose/chose/chosen wake/woke/woken forget/forgot/forgotten write/wrote/written ride/rode/ridden drive/drove/driven rise/rose/risen bite/bit/bitten hide/hid/hidden take/took/taken shake/shook/shaken mistake/mistook/mistaken give/gave/given forgive/forgave/forgiven eat/ate/eaten be/was/been do/did/done go/went/gone see/saw/seen show/showed/shown fall/fell/fallen lie/lay/lain tear/tore/torn wear/wore/worn bet/bet/bet burst/burst/burst cast/cast/cast broadcast/broadcast/broadcast forecast/forecast/forecast shed/shed/shed split/split/split upset/upset/upset thrust/thrust/thrust rid/rid/rid creep/crept/crept weep/wept/wept kneel/knelt/knelt deal/dealt/dealt dwell/dwelt/dwelt dream/dreamed/dreamed leap/leaped/leaped lean/leaned/leaned burn/burned/burned spell/spelled/spelled spoil/spoiled/spoiled bleed/bled/bled breed/bred/bred flee/fled/fled speed/sped/sped slide/slid/slid mislead/misled/misled bind/bound/bound grind/ground/ground wind/wound/wound seek/sought/sought cling/clung/clung fling/flung/flung sting/stung/stung string/strung/strung spin/spun/spun wring/wrung/wrung shrink/shrank/shrunk spring/sprang/sprung stink/stank/stunk strike/struck/struck bear/bore/born swear/swore/sworn weave/wove/woven tread/trod/trodden awake/awoke/awoken forbid/forbade/forbidden sew/sewed/sewn mow/mowed/mown sow/sowed/sown swell/swelled/swollen prove/proved/proven overcome/overcame/overcome overtake/overtook/overtaken overhear/overheard/overheard oversleep/overslept/overslept oversee/oversaw/overseen undergo/underwent/undergone undertake/undertook/undertaken withdraw/withdrew/withdrawn withstand/withstood/withstood withhold/withheld/withheld uphold/upheld/upheld foresee/foresaw/foreseen foretell/foretold/foretold misunderstand/misunderstood/misunderstood rewrite/rewrote/rewritten rebuild/rebuilt/rebuilt outgrow/outgrew/outgrown outdo/outdid/outdone befall/befell/befallen arise/arose/arisen beat/beat/beaten dive/dived/dived spit/spat/spat sneak/sneaked/sneaked abide/abode/abode beseech/besought/besought behold/beheld/beheld cleave/cleaved/cleaved forsake/forsook/forsaken rend/rent/rent slay/slew/slain smite/smote/smitten stride/strode/stridden strive/strove/striven sling/slung/slung slink/slunk/slunk shear/sheared/shorn thrive/thrived/thrived hew/hewed/hewn chide/chided/chided bereave/bereaved/bereaved gild/gilded/gilded forgo/forwent/forgone bid/bid/bid wed/wed/wed can/could/could'.split(' ').forEach(x=>{const [b,p,pp]=x.split('/');m[b]=[p,pp];r[p]=r[p]||b;r[pp]=r[pp]||b});return {m,r}})();
function pwS(b){if(b==='have')return 'has';if(b==='be')return 'is';if(b==='do')return 'does';if(b==='go')return 'goes';if(/[^aeiou]y$/.test(b))return b.slice(0,-1)+'ies';if(/(s|x|z|ch|sh|o)$/.test(b))return b+'es';return b+'s'}
function pwEd(b){if(/e$/.test(b))return [b+'d','e'];if(/[^aeiou]y$/.test(b))return [b.slice(0,-1)+'ied','y'];return [b+'ed','']}
function pwIng(b){if(/ie$/.test(b))return [b.slice(0,-2)+'ying'];if(/[^e]e$/.test(b))return [b.slice(0,-1)+'ing'];return [b+'ing',b+b.slice(-1)+'ing']}
/* 낱말 w가 원형 b의 어떤 꼴인지: base·s·past·pp·ing (아니면 '') */
function pwKind(w,b){const I=PW_IRR.m[b],B=b==='be';
  if(w===b)return 'base';if(B&&/^(am|is|are)$/.test(w))return 'pres';if(w===pwS(b))return 's';
  if(B&&/^(was|were)$/.test(w))return 'past';if(I){if(w===I[0])return 'past';if(w===I[1])return 'pp'}
  else{const e=pwEd(b)[0],d=b+b.slice(-1)+'ed';if(w===e||w===d)return 'ed'}
  if(pwIng(b).includes(w))return 'ing';return ''}
function pwBases(w){const c=[w];if(PW_IRR.r[w])c.push(PW_IRR.r[w]);if(/^(am|is|are|was|were|been)$/.test(w))c.push('be');if(w==='has')c.push('have');if(w==='does')c.push('do');
  [[/ies$/,'y'],[/es$/,''],[/s$/,''],[/ied$/,'y'],[/ed$/,''],[/ed$/,'e'],[/d$/,''],[/ing$/,''],[/ing$/,'e']].forEach(([re,t])=>{if(re.test(w))c.push(w.replace(re,t))});
  c.slice().forEach(x=>{if(/([^aeiou])\1$/.test(x))c.push(x.slice(0,-1))});return [...new Set(c)]}
function pdWhy(a,b){const cl=w=>w.toLowerCase().replace(/[.?!,;:"]/g,''),A=a.split(' ').map(cl),T=b.split(' '),B=T.map(cl),out=[],used=new Set();
  const rem=A.filter(w=>!B.includes(w));
  B.forEach((v,j)=>{if(A.includes(v))return;
    if(v==='cannot'&&rem.includes('can')){out.push(['can → cannot','can + not은 한 낱말 cannot으로 붙여 쓰기로 약속했어요(영어 쓰는 법).']);return}
    for(const w of rem){if(used.has(w))continue;const base=pwBases(w).find(x=>pwKind(w,x)&&pwKind(v,x));if(!base)continue;
      let kw=pwKind(w,base),kv=pwKind(v,base);const irr=!!PW_IRR.m[base]||base==='be';
      let aux='';for(let k=j-1;k>=0;k--){if(/^(do|does|did|will|can|could|must|should|would|to|has|have|had|am|is|are|was|were|be|been)$/.test(B[k])){aux=B[k];break}}
      if(kv==='ed')kv=/^(am|is|are|was|were|be|been|being|has|have|had)$/.test(aux)?'pp':'past';
      if(kw==='ed')kw='past';if(kv==='base'&&!aux&&kw==='s'&&PW_IRR.m[base]&&PW_IRR.m[base][0]===base)kv='past';if(kv==='pres'&&kw==='past')kv='nowbe';
      const arrow=w+' → '+v,ax=(T[B.lastIndexOf(aux,j)]||aux).replace(/[.?!,;:"]/g,''),ex=w==='has'?' (has = have + s)':'',ip=irr?' ('+w+' = '+base+'의 과거)':'';let why='';
      const reg=v===pwEd(base)[0]||v===base+base.slice(-1)+'ed',regW=w===pwEd(base)[0]||w===base+base.slice(-1)+'ed',one=/^(every|each)$/.test(B[j-1]||'')||B.slice(0,j).some(x=>/^(every|each)$/.test(x));
      const IR=' (자주 쓰는 동사라 -ed를 안 붙이고 모양이 바뀌어요: '+base+'의 과거 = ';
      if(kv==='base'&&/^(does|do)$/.test(aux)&&kw==='s')
        why='영어는 「한 사람·한 개가 지금 한다」는 표시 -s를 문장에 딱 한 번만 붙여요. '+ax+'(do + es)가 이미 그 표시를 달고 있어요. 그래서 뒤의 동사는 표시를 떼고 원래 모양으로 돌아가요.'+(w==='has'?' (has = have에 -s 표시가 붙은 꼴)':'');
      else if(kv==='base'&&aux==='did'&&kw==='past')
        why='「지난 일」 표시도 문장에 딱 한 번만 붙여요. '+ax+'(do의 과거)가 이미 그 표시를 달고 있어요. 그래서 뒤의 동사는 표시를 떼고 원래 모양으로 돌아가요.'+(regW?'':' ('+w+' = '+base+'의 과거)');
      else if(kv==='base'&&aux==='to')
        why='to 뒤의 동사는 「누가·언제」 표시를 달지 않아요. 그래서 늘 원래 모양이에요.'+(kw==='past'&&!regW?' ('+w+' = '+base+'의 과거)':'');
      else if(kv==='base'&&aux)
        why=ax+(/^(will|can)$/i.test(ax)?'은':'는')+' 동사를 도와주는 말이에요. 「한 사람」 「지난 일」 같은 표시는 '+ax+' 쪽이 맡고, 뒤의 동사는 늘 원래 모양이에요.'+(w==='has'?' (has = have에 -s 표시가 붙은 꼴)':'');
      else if(kv==='past'){const S=kw==='s'&&base!=='be'&&base!=='have'?' 지금 일 표시 -s는 지난 일에선 빠져요.':'';
        if(base==='be')why='is·are도 지난 일이면 과거 모양으로 바뀌어요. 하나면 was, 여럿이면 were예요.';
        else if(base==='can')why='can도 지난 일이면 과거 모양 could로 바뀌어요.';
        else if(reg){const e=pwEd(base)[1],dbl=v===base+base.slice(-1)+'ed';
          why='영어는 동사 끝에 -ed를 붙여 「지난 일」이라고 알려요.'+S+(dbl?' 짧은 소리 + 자음으로 끝나면 자음을 한 번 더 써요. 그래야 앞 소리가 그대로 짧게 읽혀요.':e==='e'?' 이미 e로 끝나는 동사라 -d만 붙여요.':e==='y'?' 자음 뒤 y는 -ed를 만나면 i로 바뀌어요.':'')}
        else why='영어는 「지난 일」을 동사 모양으로 알려요.'+S+(v===base?' 이 동사는 과거도 모양이 그대로예요(자주 쓰는 짧은 동사).':IR+v+')');}
      else if(kv==='pp'){const pp=reg?' (규칙 동사는 p.p.가 과거 모양과 같아요)':' ('+base+'의 p.p. = '+v+')';
        why=/^(has|have)$/.test(aux)?ax+' + p.p.는 「전부터 지금까지 ~해 왔다」는 뜻이에요. 그래서 동사가 p.p. 모양이 돼요.'+pp:'주인공이 하는 쪽이 아니라 「~되는」 쪽이면 be + p.p.로 써요.'+pp}
      else if(kv==='ing'){const sp=/[^e]e$/.test(base)?' (e로 끝나서 e를 빼고 -ing)':v===base+base.slice(-1)+'ing'?' (자음을 한 번 더 쓰고 -ing)':'';
        why=/^(am|is|are|was|were|be)$/.test(aux)?ax+' + -ing는 「'+(/^(was|were)$/.test(aux)?'그때':'지금')+' ~하고 있는 중」이에요. 그래서 동사에 -ing가 붙어요.'+sp:j===0?'동사는 그대로 주어가 될 수 없어서 -ing를 붙여 「~하기」로 바꿔요.'+sp:'동사에 -ing를 붙이면 「~하는」이 되어 앞뒤 낱말을 꾸며 줄 수 있어요.'+sp;}
      else if(kv==='s')why=(one?'every·each는 「하나하나 모두」라서 한 개로 쳐요. ':'주어가 한 개예요. ')+'한 개가 지금 하는 일이면 동사에 -s 표시를 붙여요.'+(base==='have'?' have는 has가 돼요.':'');
      else if(kv==='nowbe')why='지금 일이라 지난 일 모양을 지금 모양으로 바꿔요.';
      else if(kv==='base'&&kw==='past')why='지금·늘 하는 일이라 「지난 일」 표시를 떼고 원래 모양으로 돌아가요.';
      if(why){used.add(w);out.push([arrow,why])}break}});
  return out}
const PDN=()=>((EB.gram&&EB.gram.pd)||[]).length,PDS={i:-1,got:[],tries:0,bad:''};
/* 엄마 12/8 「블록으로 조합하기, 틀린 블록도 넣어 놓고」: 바꾼 문장 낱말 블록 + 틀린 블록(D.x)을 섞어, 순서대로 눌러 만들기 */
function pdPool(){const D=EB.gram.pd[S.i-1-VTN()],T=D.b.split(' '),P=T.map((w,k)=>({w,k})).concat((D.x||[]).map((w,j)=>({w,k:-1-j})));return P.map((o,j)=>[o,(j*7+S.i*5)%13]).sort((x,y)=>x[1]-y[1]||0).map(x=>x[0])}
function pdHtml(){const D=EB.gram.pd[S.i-1-VTN()],pic=EB.pics[EB.picOf[0]];if(PDS.i!==S.i){PDS.i=S.i;PDS.got=[];PDS.tries=0;PDS.bad=''}
  const T=D.b.split(' '),done=PDS.got.length===T.length,A=new Set(D.a.toLowerCase().replace(/[.?!,]/g,'').split(' '));
  return '<div class="main"><div class="card pic">'+pic.s+'</div><div class="card side scr"><div class="pg">문장 바꾸기 드릴 '+(S.i-VTN())+' / '+PDN()+'</div><div class="lbl" style="font-size:20px;color:#2f5fa3"><b>'+esc(D.t)+'</b>(으)로 바꿔요</div>'+
    '<div class="sent en" style="font-size:26px;margin:6px 0">'+esc(D.a)+' <button class="b" id="pda" style="padding:4px 10px">🔊</button></div>'+
    '<div class="card en" style="min-height:56px;background:#f6f8fc;padding:10px;font-size:24px;margin:6px 0">'+(PDS.got.length?PDS.got.map(k=>{const w=T[k];return A.has(w.toLowerCase().replace(/[.?!,]/g,''))?'<span style="display:inline-block;white-space:nowrap;margin-right:8px">'+esc(w)+'</span>':'<b style="display:inline-block;white-space:nowrap;color:#b5452b;margin-right:8px">'+esc(w)+'</b>'}).join(''):'<span style="color:#8a94a8;font-size:18px">블록을 순서대로 눌러 문장을 만들어요</span>')+'</div>'+
    (done?'<div class="lbl" style="color:#5d6b85">'+esc(D.ko)+'</div><div class="msg ok">✓ '+(PDS.tries?'완성!':'한 번에 맞았어요!')+'</div>'+(()=>{const W=pdWhy(D.a,D.b);return W.length?'<div class="why" style="line-height:1.6">'+W.map(x=>'💡 <b class="en">'+esc(x[0])+'</b><br>'+esc(x[1])).join('<div style="height:8px"></div>')+'</div>':''})()+'<div class="rec"><button class="b p" id="pdb">🔊 듣고 따라 말하기</button></div>'
      :'<div class="opts row">'+pdPool().map((o,j)=>o.k>=0&&PDS.got.includes(o.k)?'':'<button class="opt en" style="width:auto;padding:8px 14px;font-size:21px" data-pb="'+j+'">'+esc(o.w)+'</button>').join('')+'</div>'+
        (PDS.bad?'<div class="msg no">💡 '+esc(PDS.bad)+'</div>':''))+
    (S.bub==='pdneed'&&!done?'<div class="msg no">먼저 문장을 완성해요.</div>':'')+
    '<div class="grow"></div>'+navHtml()+'</div></div>'}
function pdBind(){const D=EB.gram.pd[S.i-1-VTN()],T=D.b.split(' '),on=(s,f)=>{const e=$(s);if(e)e.onclick=f};on('#pda',()=>say(D.a,.85));on('#pdb',()=>say(D.b,.8));
  const P=pdPool();document.querySelectorAll('[data-pb]').forEach(e=>e.onclick=()=>{const o=P[+e.dataset.pb],want=T[PDS.got.length];
    if(o.w===want){const k=o.k>=0&&!PDS.got.includes(o.k)&&T[o.k]===want?o.k:PDS.got.length;PDS.got.push(k);PDS.bad='';
      if(PDS.got.length===T.length){log({k:'gpd',n:S.i-VTN(),first:PDS.tries===0});render();say(D.b,.8);if(PDS.tries===0)autoNext(2600);return}}
    else{PDS.tries++;PDS.bad=dHint(o.w,want,D.t)}render()})}
/* ③ 문법 바꾸기 드릴(엄마 12/8 「시제랑 동사 변화, 부정·의문 같은 문장 바꾸기를 많이」): 문법 설명(0쪽) 뒤에 한 쪽에 한 문제(GRAM.drill) */
function gdHtml(){const D=EB.gram.drill[S.i-1-PDN()-VTN()],pic=EB.pics[EB.picOf[0]],solved=S.picked.includes(D.a)||S.tries>=2,ans=D.o[D.a];
  return '<div class="main"><div class="card pic">'+pic.s+'</div><div class="card side scr"><div class="pg">문법 문제 '+(S.i-PDN()-VTN())+' / '+EB.gram.drill.length+'</div><div class="lbl">'+esc(D.t)+'</div>'+
    (D.base?'<div class="sent en" style="font-size:26px;margin:6px 0">'+esc(D.base)+' <button class="b" id="gdb" style="padding:4px 10px">🔊</button></div>':'')+
    '<div class="q">'+esc(D.q)+'</div><div class="opts">'+D.o.map((o,j)=>{let c='opt en';if(S.picked.includes(j))c+=j===D.a?' ok':' no';else if(S.tries>=2&&j===D.a)c+=' ok';return '<button class="'+c+'" style="text-align:left" data-gd="'+j+'"'+(solved?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>'+
    (S.tries===1&&!S.picked.includes(D.a)?'<div class="msg no">다시 골라 봐요.</div>':'')+
    (solved?'<div class="why">'+(S.picked.includes(D.a)?'맞았어요. ':'정답은 <b class="en">'+esc(ans)+'</b>예요. ')+esc(D.why)+'</div>':'')+
    '<div class="grow"></div>'+navHtml()+'</div></div>'}
function gdBind(){const D=EB.gram.drill[S.i-1-PDN()-VTN()],sayA=()=>say(D.say||(D.base?D.o[D.a]:D.o[D.a]),.85);const b=$('#gdb');if(b)b.onclick=()=>say(D.base,.85);
  document.querySelectorAll('[data-gd]').forEach(e=>e.onclick=()=>{const j=+e.dataset.gd;if(S.picked.includes(j)||S.picked.includes(D.a)||S.tries>=2)return;S.picked.push(j);
    if(j===D.a){log({k:'gdrill',n:S.i-PDN()-VTN(),first:S.tries===0});sayA();render();if(S.tries===0)autoNext(1800)}else{S.tries++;if(S.tries>=2){log({k:'gdrill',n:S.i-PDN()-VTN(),first:false});sayA()}render()}})}
function grHtml(){if(S.i>0&&S.i<=VTN())return vtHtml();if(S.i>VTN()&&S.i<=VTN()+PDN())return pdHtml();if(S.i>0)return gdHtml();const G=EB.gram,pic=EB.pics[EB.picOf[0]];const all=G.items.every((it,k)=>GQ.pick[k]===it[2]);
  return '<div class="main"><div class="card pic">'+pic.s+'</div><div class="card side scr"><div class="pg">이 책의 문법</div>'+
    '<div class="big-q" style="color:#2f5fa3;font-size:28px;margin:4px 0 8px">'+esc(G.h)+'</div><div class="lbl" style="font-size:19px;line-height:1.6">'+esc(G.ko)+'</div>'+
    '<div style="margin:10px 0">'+G.ex.map((e,k)=>'<div class="sent en" style="font-size:24px"><button class="b" data-gx="'+k+'" style="padding:4px 10px;margin-right:8px">🔊</button>'+esc(e)+'</div>').join('')+'</div>'+
    '<div class="lbl">빈칸에 알맞은 말을 골라요.</div>'+G.items.map((it,k)=>{const p=GQ.pick[k],ok=p===it[2];
      return '<div style="margin:10px 0;padding:10px;border:1.5px solid #d6dfee;border-radius:12px"><div class="en" style="font-size:22px">'+esc(it[0]).replace('____','<b style="color:'+(ok?'#2d6a2d':'#b5452b')+'">'+(ok?esc(it[2]):'____')+'</b>')+'</div><div class="lbl" style="font-size:16px;color:#5d6b85">'+esc(it[1])+'</div>'+
      '<div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap">'+G.box.map(w=>'<button style="width:auto;min-width:90px;padding:8px 18px" class="opt'+(p===w?(ok?' ok':' no'):'')+'" data-gi="'+k+'" data-gw="'+esc(w)+'"'+(ok?' disabled':'')+'>'+esc(w)+'</button>').join('')+'</div></div>'}).join('')+
    (all?'<div class="msg ok">✓ 다 맞았어요! '+((G.drill||[]).length?'이제 바꾸기 드릴을 해요.':'다음으로 가요.')+'</div>':'')+'<div class="grow"></div>'+navHtml()+'</div></div>'}
function grBind(){if(S.i>0&&S.i<=VTN()){vtBind();return}if(S.i>VTN()&&S.i<=VTN()+PDN()){pdBind();return}if(S.i>0){gdBind();return}document.querySelectorAll('[data-gx]').forEach(b=>b.onclick=()=>say(EB.gram.ex[+b.dataset.gx],.85));
  document.querySelectorAll('[data-gi]').forEach(b=>b.onclick=()=>{const k=+b.dataset.gi,w=b.dataset.gw,it=EB.gram.items[k];if(GQ.pick[k]===it[2])return;const first=GQ.pick[k]==null;GQ.pick[k]=w;
    log({k:'gram',n:k+1,ok:w===it[2],first});if(w===it[2])say(it[0].replace('____',it[2]),.85);render();
    })}
/* ⑤ 주요 문장 외우기(엄마 12/8, 쉬운 판 「전체 낭독은 힘들어하고 강세·억양이 엉망」 → 「주요 문장 암기 영작 및 녹음」, 힌트는 딕테이션):
   책에서 고른 문장 6개(EB.memo = 문장 번호). 문장마다 ㉠ 듣고 따라 말하기(강세·억양 보기, 70점) → ㉡ 우리말만 보고 영어로 말하기(70점, 막히면 💡 받아쓰기 힌트: 듣고 쳐 보기) → ㉢ 우리말 보고 한 번 쓰기 */
const MM={ph:0,hint:0,msg:'',dict:'',r:null,bv:{}};
/* 쓰기 단계(엄마 12/8 「한 번 쓰기 어려워, 쉽게 가다가 리포트 보고 수준 올리기」): 1 = 빈칸 1~2개(책 단어), 2 = 빈칸 절반, 3 = 통째 쓰기. 기록 보고 저절로 올라가고 내려가요 */
/* 엄마 12/8 「자동으로 올라가면」: 문장마다 처음 쓴 것(memow 첫 기록)으로 — 같은 단계 최근 12문장 중 10문장 맞으면 +1, 최근 6문장 중 4문장 틀리면 -1 */
function mwCalc(log){let lv=1,h=[];const seen=new Set();(log||[]).forEach(o=>{if(o.k!=='memow')return;const key=o.d+'|'+o.id+'|'+o.n;if(seen.has(key))return;seen.add(key);
  h.push(!!o.ok);const t12=h.slice(-12),t6=h.slice(-6);if(lv<3&&t12.length>=12&&t12.filter(x=>x).length>=10){lv++;h=[]}else if(lv>1&&t6.length>=6&&t6.filter(x=>!x).length>=4){lv--;h=[]}});return lv}
let MWL=null;const mwLv=()=>MWL||(MWL=mwCalc(DB.log));
function mmBlanks(lv){const tk=mmText().split(' '),core=t=>(t.match(/[A-Za-z0-9'’]+/)||[''])[0].toLowerCase(),si=mmSi();
  const W=(EB.words||[]).map(w=>String(w.w||'').toLowerCase()).filter(w=>w.length>=3);
  let one=tk.map((t,k)=>k).filter(k=>{const c=core(tk[k]);return c.length>=3&&W.some(w=>c===w||(c.startsWith(w.slice(0,Math.max(3,w.length-1)))&&c.length-w.length<=3))}).slice(0,2);
  if(!one.length){const L=tk.map((t,k)=>k).filter(k=>core(tk[k]).length>=3).sort((a,b)=>core(tk[b]).length-core(tk[a]).length);one=L.slice(0,1)}
  if(lv===1)return one;const half=tk.map((t,k)=>k).filter(k=>core(tk[k]).length>=2&&((k+si)%2===0||one.includes(k)));return half}
const mmSi=()=>EB.memo[S.i]-1,mmText=()=>plain(SENT[mmSi()].m).replace(/[’‘]/g,"'");
const mmNorm=t=>String(t).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
function mmAfter(res){if(res.err)return;MM.r=res;const rn=x=>x==null?null:Math.round(x);log({k:'memo',n:mmSi()+1,ph:MM.ph,hint:MM.hint,pron:rn(res.pron),comp:rn(res.comp),pros:rn(res.pros)});
  if(res.pron>=PASS)MM.msg='ok'}
/* 엄마 12/8 「다음 누르고 넘어가게」: ㉠→㉡→㉢→다음 문장을 「다음」으로. 통과(70점·맞게 쓰기) 전엔 안 넘어가요(미리보기·점수 서버 고장은 넘어가요) */
function mmNext(){if(MM.ph<2){if(!TRY&&!PR.srvErr&&!NOREC&&!(MM.r&&MM.r.pron>=PASS)){PR.note=MM.r?'아직 '+sc(MM.r.pron)+'점이에요. '+PASS+'점이 넘으면 다음으로 가요.':'🎤를 눌러 말해 봐요. '+PASS+'점이 넘으면 다음으로 가요.';render();return true}
  pronCancel();MM.ph++;MM.r=null;MM.msg='';MM.hint=0;MM.dict='';MM.bv={};render();return true}
  if(!TRY&&MM.msg!=='wok'){MM.msg=MM.msg||'need';render();return true}return false}
function mmMarks(){const r=MM.r;if(!r)return '';const mk=pronMarks(mmText(),r);let h='',wi=0;
  (mmText().match(/[A-Za-z0-9']+|[^A-Za-z0-9']+/g)||[]).forEach(k=>{if(/^[A-Za-z0-9']/.test(k)){const m=mk[wi++]||{c:'wno'};h+=(m.brk?'<span class="brk">⏸</span>':'')+'<span class="'+m.c+(m.mono?' mono':'')+'" data-pw="'+esc(k)+'" style="cursor:pointer">'+esc(k)+'</span>'}else h+=esc(k)});return '<div class="sent en" style="font-size:24px">'+h+'</div>'}
function mmScore(){const r=MM.r;if(!r)return '';return '<div class="score">'+(r.pron>=PASS?'✓ 통과 · ':PASS+'점이 넘으면 통과 · ')+'점수 <b>'+sc(r.pron)+'</b> · 빠짐없이 '+sc(r.comp)+' · 강세·억양 <b>'+sc(r.pros)+'</b></div>'+
  '<div class="lbl" style="font-size:16px"><span class="wok">초록</span> 잘 말했어요 · <span class="wmid">주황</span> 조금 더 · <span class="wno">빨강</span> 빠졌거나 다시 들어 봐요 · 단어를 누르면 그 단어를 들어요</div>'}
function mmRec(lbl){return '<div class="rec"><button class="b'+(PR.on?' on':' p')+'" id="mrec"'+(PR.wait?' disabled':'')+'>'+(PR.on?'⏹ 다 말했어요':PR.wait?'점수 매기는 중…':MM.r?'🎤 다시 말하기':'🎤 '+lbl)+'</button>'+noRecBtn()+'</div>'+(PR.note?'<div class="msg no">'+esc(PR.note)+'</div>':'')}
function mmHtml(){const si=mmSi(),s=SENT[si],pic=EB.pics[EB.picOf[si]],n=EB.memo.length,ko=esc(s.ko||'');
  const steps=['㉠ 듣고 따라 말하기','㉡ 우리말 보고 영어로 말하기','㉢ 한 번 쓰기'].map((t,k)=>'<span style="padding:3px 8px;border-radius:8px;margin-right:4px;'+(k===MM.ph?'background:#2f5fa3;color:#fff':k<MM.ph?'color:#2d6a2d':'color:#8a94a8')+'">'+(k<MM.ph?'✓ ':'')+t+'</span>').join('');
  let b='';
  if(MM.ph===0){b='<div class="lbl">🔊로 원어민 소리를 듣고, 진하게 들리는 말(강세)과 끝을 올리고 내리는 것(억양)까지 똑같이 따라 말해요.</div>'+
    '<div class="sent en" style="font-size:28px">'+esc(mmText())+'</div><div class="lbl" style="color:#5d6b85">'+ko+'</div>'+
    '<div class="rec"><button class="b" id="msay">🔊 듣기</button><button class="b" id="mslow">🐢 천천히</button></div>'+mmRec('따라 말하기')+mmMarks()+mmScore()}
  else if(MM.ph===1){b='<div class="lbl">이제 영어를 가리고 우리말만 봐요. 외워서 영어로 말해요.</div>'+
    '<div class="sent" style="font-size:26px;color:#1d2a44">'+ko+'</div>'+
    (MM.hint?'<div class="card" style="background:#f6f8fc;padding:10px;margin:8px 0"><div class="lbl">💡 첫 글자 힌트</div><div class="sent en" style="font-size:24px;letter-spacing:1px">'+esc(mmText().replace(/([A-Za-z])([A-Za-z']*)/g,(m,x,y)=>x+y.replace(/[A-Za-z']/g,'_')))+'</div></div>'
      :'<div class="rec"><button class="b" id="mhint">💡 힌트(첫 글자)</button></div>')+
    mmRec('영어로 말하기')+(MM.r?mmMarks()+mmScore():'')}
  else if(MM.ph===2){const lv=mwLv(),B=mmBlanks(lv),tk=mmText().split(' ');
    b='<div class="lbl">우리말을 보고 영어 문장을 '+(lv<3?'완성해요. 빈칸에 들어갈 말을 써요.':'한 번 써요.')+' <span style="color:#8a94a8">(쓰기 '+lv+'단계)</span></div><div class="sent" style="font-size:26px;color:#1d2a44">'+ko+'</div>'+
    (MM.hint?'<div class="card" style="background:#f6f8fc;padding:10px;margin:8px 0"><div class="lbl">💡 받아쓰기 힌트: 🔊로 듣고 들리는 대로 써 봐요.</div><div class="rec"><button class="b" id="msay">🔊 듣기</button><button class="b" id="mslow">🐢 천천히</button></div></div>'
      :'<div class="rec"><button class="b" id="mhint">💡 받아쓰기 힌트(소리 듣기)</button></div>')+
    (lv<3?'<div class="en" style="font-size:24px;line-height:2.2">'+tk.map((t,k)=>{if(!B.includes(k))return esc(t);const m=t.match(/^([^A-Za-z0-9']*)([A-Za-z0-9'’]+)(.*)$/)||['',t,'',''];const bad=MM.msg==='wno'&&mmNorm(MM.bv[k]||'')!==mmNorm(m[2]);
        return esc(m[1])+'<input class="en mbl" data-bk="'+k+'" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(MM.bv[k]||'')+'" style="width:'+Math.max(3,m[2].length+1)+'ch;font-size:22px;padding:2px 6px;border:2px solid '+(bad?'#c0392b':'#9db3d8')+';border-radius:8px;text-align:center">'+esc(m[3])}).join(' ')+'</div>'
      :'<input id="mwrite" class="en" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:100%;font-size:22px;padding:8px;border:2px solid #d6dfee;border-radius:10px" value="'+esc(MM.dict)+'">')+
    '<div class="rec"><button class="b p" id="mwok">맞는지 보기</button></div>'+
    (MM.msg==='wok'?'<div class="msg ok">✓ 잘 썼어요! '+esc(mmText())+' 「다음」을 눌러요.</div>':MM.msg==='wno'?'<div class="msg no">'+(lv<3?'빨간 칸을 다시 써 봐요.':mmDiff(MM.dict))+'</div>':'')}
  return '<div class="main"><div class="card pic">'+pic.s+'</div><div class="card side scr"><div class="pg">주요 문장 '+(S.i+1)+' / '+n+'</div><div style="font-size:15px;margin-bottom:8px">'+steps+'</div>'+b+
    (MM.msg==='ok'?'<div class="msg ok">✓ 통과! 「다음」을 눌러요.</div>':MM.msg==='need'?'<div class="msg no">먼저 문장을 맞게 완성해요.</div>':'')+'<div class="grow"></div>'+navHtml()+'</div></div>'}
/* 쓴 것과 맞는 문장을 낱말로 견주어: 맞은 낱말은 그대로, 틀리거나 빠진 자리는 ＿ */
function mmDiff(v){const A=mmNorm(mmText()).split(' '),B=mmNorm(v).split(' ');let bad=0;const h=A.map((a,k)=>{if(B[k]===a)return esc(a);bad++;return '<span class="wno">＿</span>'}).join(' ');
  return '조금 달라요('+bad+'곳). 맞은 말: <span class="en">'+h+'</span>'}
function mmBind(){const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  on('#msay',()=>{if(!PR.on)say(mmText(),.85)});on('#mslow',()=>{if(!PR.on)say(mmText(),.6)});on('#mrec',()=>{if(PR.on)pronStop();else if(!PR.wait){MM.msg='';pronStart()}});
  on('#mhint',()=>{MM.hint=1;log({k:'memohint',n:mmSi()+1,ph:MM.ph});render();if(MM.ph===2)say(mmText(),.85)});
  document.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>{if(!PR.on)say(b.dataset.pw,.7)});
  const chk=(id,done)=>{const e=$(id);if(!e)return;e.oninput=()=>{MM.dict=e.value};const go=()=>{MM.dict=e.value;done(mmNorm(e.value)===mmNorm(mmText()))};e.onkeydown=k=>{if(k.key==='Enter')go()};return go};
  const lv=mwLv(),done=ok=>{MM.msg=ok?'wok':'wno';log({k:'memow',n:mmSi()+1,ok,lv});render()};
  if(MM.ph===2&&lv<3){const tk=mmText().split(' '),core=t=>(t.match(/[A-Za-z0-9'’]+/)||[''])[0];const go=()=>{document.querySelectorAll('[data-bk]').forEach(e=>MM.bv[+e.dataset.bk]=e.value);done(mmBlanks(lv).every(k=>mmNorm(MM.bv[k]||'')===mmNorm(core(tk[k]))))};
    document.querySelectorAll('[data-bk]').forEach(e=>{e.oninput=()=>{MM.bv[+e.dataset.bk]=e.value};e.onkeydown=k=>{if(k.key==='Enter')go()}});on('#mwok',go)}
  else{const g2=chk('#mwrite',done);if(g2)on('#mwok',g2)}
  if(MM.ph===0&&!MM.r&&!PR.on&&!PR.wait&&MM.auto!==S.i){MM.auto=S.i;setTimeout(()=>{if(S.step===13&&MM.ph===0)say(mmText(),.85)},300)}}
/* ④ 내 생각 말하기: 질문 → 답 문장 셋(우리말 같이) 중 골라 → 🔊 듣고 🎤 읽기(70점) */
const Y={pick:null,q:-1};
/* ④ 새 글 읽고 풀기(엄마 12/8 「수능st, 글 읽고 문제 푸는 연습」; 12/9 「선지는 영어로, AR처럼」 → q.o 영어, q.ok 우리말은 다 푼 뒤 해석 보기에서): 같은 주제 새 지문 + 5지선다 1개. 틀리면 고른 보기의 근거 문장을 글에서 찾아 눌러야 다시 고를 수 있어요 */
const NP={q:-1,find:null,msg:'',ok:{},ko:false};const NUM='①②③④⑤';
function npSolved(q){return S.picked.includes(q.a)||S.tries>=2}
function npBody(q){if(NP.q!==S.i){NP.q=S.i;NP.find=null;NP.msg='';NP.ok={};NP.ko=false}const sv=npSolved(q),ev=sv?q.e[q.a]:[];
  return '<div class="main"><div class="card side scr" style="flex:1.2"><div class="pg">'+esc(q.lb)+'</div><div style="font-weight:700;font-size:22px;margin-bottom:6px" class="en">'+esc(q.title)+'</div><div class="en" style="font-size:21px;line-height:1.75">'+
    q.t.map((x,k)=>'<span data-ns="'+k+'" style="cursor:pointer;border-radius:6px;padding:1px 2px;'+(NP.ok[k]||ev.includes(k)?'background:#fff1a8':'')+(NP.find!=null?';text-decoration:underline dotted #9aa7c0':'')+'">'+esc(x[0])+'</span>'+(NP.ko?'<span style="display:block;font-size:16px;color:#5d6b85;margin-bottom:4px">'+esc(x[1])+'</span>':' ')).join('')+'</div>'+
    (q.fn?'<div style="font-size:15px;color:#5d6b85;margin-top:8px">'+q.fn.map(f=>'* <span class="en">'+esc(f[0])+'</span> '+esc(f[1])).join('  ')+'</div>':'')+
    (sv?'<div class="rec"><button class="b" id="npko">'+(NP.ko?'해석 숨기기':'해석 보기')+'</button></div>':'')+'</div>'+
    '<div class="card side scr"><div class="q">'+esc(q.q)+'</div><div class="opts">'+q.o.map((o,j)=>{let c='opt';if(S.picked.includes(j))c+=j===q.a?' ok':' no';else if(sv&&j===q.a)c+=' ok';return '<button class="'+c+(q.ok?' en':'')+'" style="text-align:left" data-np="'+j+'"'+(sv||NP.find!=null?' disabled':'')+'>'+NUM[j]+' '+esc(o)+(NP.ko&&q.ok?'<span style="display:block;font-size:15px;color:#5d6b85;font-family:inherit">'+esc(q.ok[j])+'</span>':'')+'</button>'}).join('')+'</div>'+
    (NP.msg?'<div class="msg '+(/^✓/.test(NP.msg)?'ok':'no')+'">'+esc(NP.msg)+'</div>':'')+
    (sv?'<div class="why">'+(S.picked.includes(q.a)?'맞았어요! ':'정답은 <b>'+NUM[q.a]+'</b>예요. ')+esc(q.why)+'</div>':'')+
    '<div class="grow"></div>'+navHtml()+'</div></div>'}
function npBind(q){const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};on('#npko',()=>{NP.ko=!NP.ko;render()});
  document.querySelectorAll('[data-np]').forEach(b=>b.onclick=()=>{const j=+b.dataset.np;if(S.picked.includes(j)||npSolved(q)||NP.find!=null)return;S.picked.push(j);
    if(j===q.a){log({k:'np',n:S.i+1,first:S.tries===0});NP.msg='';render();if(S.tries===0)autoNext(2500);return}
    S.tries++;if(S.tries>=2){log({k:'np',n:S.i+1,first:false});NP.find=null;NP.msg='';render();return}
    NP.find=j;NP.msg='틀렸어요. '+NUM[j]+'번 내용이 나오는 문장을 글에서 찾아 눌러 봐요.';render()});
  document.querySelectorAll('[data-ns]').forEach(b=>b.onclick=()=>{const k=+b.dataset.ns;if(NP.find==null){if(npSolved(q))say(q.t[k][0],.85);return}const j=NP.find;
    if(q.e[j].includes(k)){NP.ok[k]=1;log({k:'npev',n:S.i+1,c:j});NP.msg='✓ 찾았어요. 「'+q.t[k][1]+'」 그러니까 '+NUM[j]+'번은 정답이 아니에요. 다시 골라 봐요.';NP.find=null}
    else NP.msg='그 문장이 아니에요. '+NUM[j]+'번 내용이 나오는 문장을 다시 찾아봐요.';render()})}
function youBody(q){if(Y.q!==S.i){Y.q=S.i;Y.pick=null}
  return '<div class="main"><div class="card side" style="flex:1"><div class="pg">문제 '+(S.i+1)+' / '+EB.qs.length+'</div><div class="lbl">'+esc(q.lb)+'</div>'+
    '<div class="q en">'+esc(q.q)+'</div><div class="lbl" style="margin-top:4px">'+esc(q.ko)+'</div>'+
    '<div class="lbl" style="margin-top:10px">내 생각과 가장 가까운 문장을 골라요. 정답은 없어요.</div>'+
    '<div class="opts">'+q.o.map((o,j)=>'<button class="opt en'+(Y.pick===j?' ok':'')+'" data-y="'+j+'">'+esc(o[0])+'<div style="font-size:17px;color:var(--sub);margin-top:2px">'+esc(o[1])+'</div></button>').join('')+'</div>'+
    (Y.pick!=null?readBlock('you'):'')+'<div class="grow"></div>'+navHtml()+'</div></div>'}
/* ④ 내 문장 쓰기: 본문 문장 틀 바꿔 쓰기(또는 책 끝 질문에 답) → 영어 노트 네 줄 칸에 S펜. 획은 이 기기 + 가족 Firebase(enBook/시훈/ink/책) */
const INK={id:null,lines:[],cur:null,done:false,msg:''};
function inkLoad(k){const K=k||ID;if(INK.id===K)return;INK.id=K;INK.lines=[];INK.done=false;INK.msg='';INK.pick=null;try{const o=JSON.parse(localStorage.getItem('ebInk:'+K)||'null');if(o){INK.lines=o.l||[];INK.done=!!o.d;INK.pick=o.p==null?null:o.p}}catch(e){}}
function inkSave(){if(TRY)return;const o={l:INK.lines,d:INK.done,p:INK.pick,t:Date.now()};try{localStorage.setItem('ebInk:'+INK.id,JSON.stringify(o))}catch(e){}try{window.__ebInk&&window.__ebInk(INK.id,o)}catch(e){}}
function writeBody(q){inkLoad();
  return '<div class="main"><div class="card side" style="flex:1"><div class="pg">문제 '+(S.i+1)+' / '+EB.qs.length+'</div><div class="lbl">'+esc(q.lb)+'</div>'+
    '<div class="lbl" style="margin-top:6px">'+esc(q.ko)+'</div>'+
    (q.src?'<div class="sent en" style="font-size:24px;margin-top:6px">📖 '+esc(q.src)+'</div>':'')+
    '<div class="q en" style="margin-top:8px">✏ '+esc(q.frame)+'</div>'+
    (q.o?'<div class="lbl" style="margin-top:8px">빈칸에 넣을 말을 골라요. 고르면 네 줄 칸에 연한 글씨가 나와요. 그 위에 따라 써요.</div><div class="rec" style="flex-wrap:wrap">'+q.o.map((o,j)=>'<button class="b'+(INK.pick===j?' p':'')+'" data-wp="'+j+'"><span class="en">'+esc(o[0])+'</span> <small>'+esc(o[1])+'</small></button>').join('')+'</div>':'')+
    '<canvas id="ink" style="width:100%;height:230px;margin-top:10px;border:1.5px solid var(--line);border-radius:12px;background:#fff;touch-action:none"></canvas>'+
    '<div class="rec"><button class="b" id="iundo">↩ 한 획 지우기</button><button class="b" id="iclr">🧽 다 지우기</button><button class="b'+(INK.done?'':' p')+'" id="idone">'+(INK.done?'✓ 다 썼어요':'✍ 다 썼어요')+'</button><button class="b" id="iex">💡 예시 보기</button></div>'+
    (INK.ex?'<div class="why en">'+esc(q.ex)+'</div>':'')+(INK.msg?'<div class="msg no">'+esc(INK.msg)+'</div>':'')+
    '<div class="grow"></div>'+navHtml()+'</div></div>'}
function inkGuide(){if(S.step===18){const o=whList()[S.i];return o&&whSolved()?o.a:''}const q=EB.qs[S.i];return q&&q.o&&INK.pick!=null?q.frame.replace(/_{3,}/,q.o[INK.pick][0]):''}
function inkDraw(){const c=$('#ink');if(!c)return;const r=c.getBoundingClientRect(),dpr=window.devicePixelRatio||1;if(c.width!==Math.round(r.width*dpr)){c.width=Math.round(r.width*dpr);c.height=Math.round(r.height*dpr)}
  const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,r.width,r.height);
  /* 영어 노트 네 줄: 맨 위·가운데 점선은 연한 파랑, 셋째 줄(바닥선)은 빨강 */
  const gt=inkGuide();let fs=64;if(gt){g.font=fs+'px Andika, sans-serif';const w=g.measureText(gt).width;if(w>r.width-30)fs=Math.floor(fs*(r.width-30)/w)}const gap=gt?Math.round(fs*.5):50,top=gt?Math.round(r.height/2-gap*1.5):40;[0,1,2,3].forEach(k=>{const y=top+k*gap;g.beginPath();g.setLineDash(k===1?[6,6]:[]);g.strokeStyle=k===2?'#d9534f':'#9db7d8';g.lineWidth=k===2?1.6:1.2;g.moveTo(10,y);g.lineTo(r.width-10,y);g.stroke()});g.setLineDash([]);
  if(gt){g.font=fs+'px Andika, sans-serif';g.fillStyle='#c9d1de';g.textBaseline='alphabetic';g.fillText(gt,14,top+2*gap)}
  g.strokeStyle='#1b2a44';g.lineWidth=2.6;g.lineCap='round';g.lineJoin='round';
  const sx=r.width/1000;INK.lines.concat(INK.cur?[INK.cur]:[]).forEach(l=>{g.beginPath();for(let k=0;k<l.length;k+=2){const x=l[k]*sx,y=l[k+1]*sx;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()})}
function inkInit(){const c=$('#ink');if(!c)return;inkDraw();const pt=e=>{const r=c.getBoundingClientRect(),s=1000/r.width;return [Math.round((e.clientX-r.left)*s),Math.round((e.clientY-r.top)*s)]};
  const ok=e=>e.pointerType==='pen'||e.pointerType==='mouse';  /* S펜(마우스)만, 손바닥·손가락은 안 그려요 */
  c.onpointerdown=e=>{if(!ok(e)||INK.done)return;const q=S.step===3&&EB.qs[S.i];if(q&&q.o&&INK.pick==null){INK.msg='먼저 빈칸에 넣을 말을 골라요.';render();return}c.setPointerCapture(e.pointerId);INK.cur=pt(e);inkDraw()};
  c.onpointermove=e=>{if(!INK.cur)return;INK.cur.push(...pt(e));inkDraw()};
  const up=()=>{if(!INK.cur)return;if(INK.cur.length>2)INK.lines.push(INK.cur);INK.cur=null;INK.msg='';inkSave();inkDraw()};c.onpointerup=up;c.onpointercancel=up}
function q4Bind(q){const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  if(evUse(q)){evBind(q);return}
  if(q.k==='np'){npBind(q);return}
  if(q.k==='you'){document.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{const j=+b.dataset.y;if(PR.on||PR.wait)return;if(Y.pick!==j){Y.pick=j;delete PR.res.you;PR.note='';PR.srvErr=false}render();say(q.o[j][0],.85)});if(Y.pick!=null)readBind()}
  if(q.k==='write'){inkInit();on('#iundo',()=>{if(INK.done)return;INK.lines.pop();inkSave();inkDraw()});on('#iclr',()=>{if(INK.done||!INK.lines.length||!confirm('다 지울까요?'))return;INK.lines=[];inkSave();inkDraw()});
    on('#iex',()=>{INK.ex=!INK.ex;render()});
    document.querySelectorAll('[data-wp]').forEach(b=>b.onclick=()=>{if(INK.done)return;const j=+b.dataset.wp;if(INK.pick!==j&&INK.lines.length&&!confirm('다른 말로 바꾸면 쓴 글씨를 지워요. 바꿀까요?'))return;if(INK.pick!==j)INK.lines=[];INK.pick=j;INK.msg='';inkSave();render();say(inkGuide(),.85)});
    on('#idone',()=>{if(INK.done){if(confirm('다시 쓸까요?')){INK.done=false;inkSave();render()}return}if(INK.lines.length<3){INK.msg='조금 더 써 봐요.';render();return}INK.done=true;INK.msg='';inkSave();log({k:'write',n:S.i+1,strokes:INK.lines.length,s:inkGuide()});render();autoNext(1200)})}}
function playMine(i){if(R.url[i]){hush();new Audio(R.url[i]).play()}}
/* function assessSpeech(blob, text){ … Azure 발음 평가(강세·억양) 붙일 자리 … } */

/* 쳐서 쓰기: ① 보면서 ② 가리고. 가리고 쓴 결과를 단어 기록(DB.wd)에 남겨요 */
const WR={w:null,ph:0,miss:0,msg:'',msgOk:false};
const norm=t=>t.trim().toLowerCase().replace(/\s+/g,' ');
function setupWrite(w){if(WR.w!==w.w){WR.w=w.w;WR.ph=0;WR.miss=0;WR.msg=''}
  const i=$('#tin');if(i){i.focus();i.onkeydown=e=>{if(e.key==='Enter')checkType(w)}}const b=$('#tok');if(b)b.onclick=()=>checkType(w)}
function checkType(w){const v=norm($('#tin').value);if(!v)return;const ok=v===w.w.toLowerCase();
  if(WR.ph===0){if(ok){WR.ph=1;WR.msg='';}else{WR.msg='글자를 하나씩 견주어 봐요.';WR.msgOk=false}}
  else if(WR.ph===1){if(ok){log({k:'write',w:w.w,ok:WR.miss===0});WR.ph=2;WR.msg='맞았어요!';WR.msgOk=true;if(WR.miss===0)autoNext()}
    else{WR.miss++;WR.msg='정답은 '+esc(w.w)+' 예요. 한 번 더 가리고 쳐 봐요.';WR.msgOk=false}}
  render()}
function leaveWrite(){WR.w=null;WR.msg=''}

/* ① 기본 단어(엄마 12/4 「when, thing 같은 것도 잘 몰라」「책마다 겹치는 걸 녹여 줘」): basic.js 목록에서 이 글에 나오는 단어를 골라 뜻 고르기.
   처음 본 단어를 한 번에 맞히면 2점, 그 뒤엔 다른 날 맞힐 때마다 1점, 틀리면 0점. 3점이면 졸업. 졸업 못 한 단어는 다음 글에 또 나오면 먼저 다시 물어요. 하루 한 번만 셈 */
const BWMAX=8;let BW=null;
function bwMap(){if(bwMap.m)return bwMap.m;const m={};(window.EB_BASIC||[]).forEach(([w,ko,f,ps],r)=>{const o={w,ko,r,ps:ps||''};m[w]=o;(f||'').split(' ').forEach(x=>{if(x)m[x]=o})});return bwMap.m=m}
function bwState(){const st={};(DB.log||[]).forEach(o=>{if(o.k!=='bw')return;const r=st[o.b]=st[o.b]||{c:0,n:0,days:{},last:''};if(r.days[o.d])return;r.days[o.d]=1;r.n++;r.last=o.d;if(o.ok)r.c+=r.n===1?2:1;else r.c=0});return st}
function bwList(){if(BW)return BW;const m=bwMap(),st=bwState(),hard=new Set((EB.words||[]).map(x=>x.w.toLowerCase())),found=new Map();
  SENT.forEach((x,si)=>{(plain(x.m).match(/[A-Za-z']+/g)||[]).forEach(t=>{const o=m[t.toLowerCase()];if(o&&!found.has(o.w)&&!hard.has(o.w))found.set(o.w,{w:o.w,ko:o.ko,ps:o.ps,r:o.r,si,tok:t})})});
  const td=today(),c=[...found.values()].filter(o=>{const r=st[o.w];return !r||(r.c<3&&!r.days[td])});
  const old=c.filter(o=>st[o.w]).sort((a,b)=>st[a.w].c-st[b.w].c||a.r-b.r),fresh=c.filter(o=>!st[o.w]).sort((a,b)=>a.r-b.r);
  BW=old.concat(fresh).slice(0,BWMAX);return BW}
function bwOpts(i){const L=bwList(),o=L[i],all=window.EB_BASIC||[];const out=[o.ko];let k=(o.r*7+i*13+5)%all.length;
  while(out.length<3){const ko=all[k][1];if(!out.includes(ko)&&all[k][0]!==o.w)out.push(ko);k=(k+37)%all.length}
  const r=(o.r+i)%3;return r===0?[out[1],out[0],out[2]]:r===1?[out[1],out[2],out[0]]:out}

/* 🔁 오늘 복습(엄마 12/7 「쉬운 책 단어 복습 넣자, 망각곡선」「기본 단어들은 복습에」「비문학 단어들은 다 익히고 가게」)
   복습 단어 = 쉬운 판에서 만난 ① 기본 단어 + 책 단어 + 짝 카드(독서클럽 단어는 12/10 본문에 넣어서 뺌).
   처음 만난 다음 날 → 맞히면 3·7·14·30일 뒤, 틀리면 다음 날부터 다시. 30일 뒤에도 맞히면 졸업. 하루 한 번만 셈.
   쉬운 판 책을 열면 맨 앞에서 해요(하루 최대 20개, 남은 건 다음에). 기록은 log k:'rv'(가족 서버에도) */
const RV_GAP=[1,3,7,14,30],RV_MAX=20;let RVL=null;
function addDays(d,n){const t=new Date(d+'T12:00:00');t.setDate(t.getDate()+n);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}

/* ⓪ 오늘의 기술(엄마 12/15, 씽커블 예습): 씽커블 Instruction에서 배울 읽기 기술을 미리. EB.skill={h,ko,intro,pts:[[영어,우리말]],words:[[영어,뜻]],check:[{q,o,a,why}]}
   0쪽 = 기술 카드(문장마다 🔊) → 핵심 말 뜻 고르기 → 기술 확인 문제. 두 번 틀리면 정답. 기록 log k:'sk' */
let SKC=null;function skList(){if(SKC)return SKC;const K=EB.skill||{},W=K.words||[];const mk=(L,t,qf)=>L.map(([en,ko],j)=>{const others=L.filter(x=>x[0]!==en).map(x=>x[1]);const o=[ko];for(let n=0;o.length<3&&n<others.length;n++){const x=others[(j*2+n*3)%others.length];if(!o.includes(x))o.push(x)}const r=j%3;const oo=r===0?o:r===1?[o[1],o[0],o[2]]:[o[1],o[2],o[0]];return{t,q:qf(en),say:en,o:oo,a:oo.indexOf(ko),why:en+' = '+ko}});
  /* 엄마 12/15 「영상 말을 전혀 못 알아들어서 대충 누름」: 선생님 말 미리 듣기(K.script = 영상 대본 핵심 문장) */
  /* 엄마 12/15 「소리만 듣고 해석 고르기」(K.listen): 영어 글자 없이 🔊만, 소리 끝나야 보기, 틀린 문장은 끝에 다시(첫 시도에 맞힐 때까지). script 셋째 칸 = 직접 쓴 헷갈리는 보기 2개 */
  if(K.listen){SKC=(K.script||[]).map(([en,ko,dd],j)=>{if(!dd)return{t:'질문 틀 배우기',say:((K.script[j+1]||[])[0])||en,en,ko,tc:1,ls:1,o:[],a:-1};const o=[ko].concat(dd);const r=j%3;const oo=r===0?o:r===1?[o[1],o[0],o[2]]:[o[1],o[2],o[0]];return{t:'선생님 말 듣기',q:'',say:en,o:oo,a:oo.indexOf(ko),why:en+' = '+ko,ls:1,n:j}});return SKC}
  SKC=mk(W,'핵심 말',en=>'<b class="en">'+esc(en)+'</b> 의 뜻은?').concat(mk(K.script||[],'선생님 말 미리 듣기',en=>'<span class="lbl" style="display:block;margin-bottom:6px">🔊 듣고 무슨 뜻인지 골라요</span><span class="en" style="font-size:26px">'+esc(en)+'</span>'),(K.check||[]).map(c=>Object.assign({t:'기술 확인'},c,{q:esc(c.q)})));return SKC}
function skHtml(){const K=EB.skill,L=skList(),n=1+L.length;
  if(S.i===0)return '<div class="main"><div class="card side scr" style="flex:1"><div class="pg">오늘의 기술 1 / '+n+' · 씽커블 하기 전에 미리 봐요</div><div class="big-q en" style="color:#2f5fa3;margin-bottom:4px">'+esc(K.h)+'</div><div class="lbl">'+esc(K.ko)+'</div>'+(K.intro?'<div class="why" style="margin-top:12px">'+esc(K.intro)+'</div>':'')+
    '<div style="margin-top:14px;display:flex;flex-direction:column;gap:12px">'+K.pts.map((p,j)=>'<div data-skp="'+j+'" style="cursor:pointer;border:1.5px solid var(--line);border-radius:14px;padding:12px 16px;background:#fff"><div class="en" style="font-size:24px"><span class="ar" style="font-family:system-ui;font-size:18px;color:var(--ok)">🔊</span> '+esc(p[0])+'</div><div style="font-size:19px;color:#3d4a63;margin-top:4px">'+esc(p[1])+'</div></div>').join('')+'</div>'+
    (K.pts.length?'<div class="hint">문장을 누르면 소리가 나요.</div>':'')+'<div class="grow"></div>'+navHtml()+'</div></div>';
  const o=L[S.i-1],solved=S.picked.includes(String(o.a))||S.tries>=2;
  if(o.tc)return '<div class="main"><div class="card side" style="flex:1"><div class="pg">'+S.i+' / '+L.length+' · 질문 틀 배우기</div><div class="lbl" style="margin-top:8px">선생님이 자주 쓰는 질문 틀이에요. 🔊 누르면 이 틀로 된 질문을 들려줘요.</div>'+
    '<div style="text-align:center;margin:18px 0"><div class="en" style="font-size:34px;color:#2f5fa3">'+esc(o.en)+'</div><div style="font-size:26px;margin-top:10px">= '+esc(o.ko)+'</div><button class="b" id="sksay" style="margin-top:16px;font-size:24px">🔊 듣기</button></div>'+
    '<div class="why">다음 화면부터는 이 틀로 된 질문을 글자 없이 소리만 듣고 뜻을 골라요.</div><div class="grow"></div>'+navHtml()+'</div></div>';
  if(o.ls){const hd=S.ph===1;return '<div class="main"><div class="card side" style="flex:1"><div class="pg">선생님 말 듣기 '+S.i+' / '+L.length+(o.again?' · 🔁 다시':'')+'</div>'+
    '<div style="text-align:center;margin:10px 0 4px"><button class="b" id="sksay" style="font-size:30px;padding:16px 34px">🔊 '+(hd?'다시 듣기':'듣는 중')+'</button></div>'+
    (solved?'<div class="en" style="text-align:center;font-size:24px;margin:6px 0">'+esc(o.say)+'</div>':'<div class="lbl" style="text-align:center">글자 없이 소리만 듣고 뜻을 골라요'+(hd?'':' · 소리가 끝나면 보기가 나와요')+'</div>')+
    (hd||solved?'<div class="opts">'+o.o.map((k,j)=>{let c='opt';if(S.picked.includes(String(j)))c+=j===o.a?' ok':' no';else if(S.tries>=2&&j===o.a)c+=' ok';return '<button class="'+c+'" data-sk="'+j+'"'+(solved?' disabled':'')+'>'+esc(k)+'</button>'}).join('')+'</div>':'')+
    (S.picked.includes(String(o.a))?'<div class="msg ok">맞았어요.</div>':S.tries===1?'<div class="msg no">다시 듣고 골라 봐요.</div>':'')+(solved&&!(S.tries===0)?'<div class="why">이 문장은 끝에 다시 나와요. 첫 번에 맞힐 때까지 나와요.</div>':'')+
    '<div class="grow"></div>'+(solved||TRY?navHtml():'')+'</div></div>'}
  return '<div class="main"><div class="card side" style="flex:1"><div class="pg">오늘의 기술 '+(S.i+1)+' / '+n+' · '+o.t+'</div><div class="big-q" style="margin-top:6px">'+o.q+(o.say?' <button class="b sm" id="sksay">🔊</button>':'')+'</div>'+
    '<div class="opts">'+o.o.map((k,j)=>{let c='opt';if(S.picked.includes(String(j)))c+=j===o.a?' ok':' no';else if(S.tries>=2&&j===o.a)c+=' ok';return '<button class="'+c+'" data-sk="'+j+'"'+(solved?' disabled':'')+'>'+esc(k)+'</button>'}).join('')+'</div>'+
    (S.picked.includes(String(o.a))?'<div class="msg ok">맞았어요.</div>':S.tries===1?'<div class="msg no">다시 골라 봐요.</div>':'')+(solved?'<div class="why">'+esc(o.why)+'</div>':'')+
    '<div class="grow"></div>'+(solved||TRY?navHtml():'')+'</div></div>'}
function skBind(){const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};document.querySelectorAll('[data-skp]').forEach(d=>d.onclick=()=>say(EB.skill.pts[+d.dataset.skp][0],.85));if(S.i===0)return;const o=skList()[S.i-1];
  if(o.tc){on('#sksay',()=>say(o.say,.8));return}
  if(o.ls){const solved=S.picked.includes(String(o.a))||S.tries>=2;const play=()=>{if(!solved){S.ph=.5}const fin=()=>{if(S.step===17&&skList()[S.i-1]===o&&S.ph===.5){S.ph=1;render()}};say(o.say,.85,fin);setTimeout(fin,2500+o.say.length*90)/* 소리 끝 알림이 안 오는 기기 대비 */};on('#sksay',play);if(!S.ph&&!solved)play();
    document.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{const j=+b.dataset.sk;if(S.ph!==1&&!solved)return;if(S.picked.includes(String(j)))return;S.picked.push(String(j));const first=S.picked.length===1;if(first)log({k:o.again?'skr':'sk',n:S.i,ok:j===o.a,first:j===o.a});
      if(j!==o.a){S.tries++;if(first)SKC.push(Object.assign({},o,{again:1}));if(S.tries<2){S.ph=0;render();return}}render()});return}
  on('#sksay',()=>say(o.say,.8));
  document.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{const j=+b.dataset.sk;if(S.picked.includes(String(j)))return;S.picked.push(String(j));if(S.picked.length===1)log({k:'sk',n:S.i,ok:j===o.a,first:j===o.a});if(j!==o.a)S.tries++;render()})}
/* ✍ 5W1H 쓰기(엄마 12/15 「간단한 쓰기 훈련까지 같이 가자, 그 5w1h」): 이야기를 Who·Where·When·What·Why·How 질문에 답하는 문장으로 쓰기.
   EB.skill.wh=[{w,q,a,ko,x:[가짜 블록]}]. 블록을 영어 순서대로 눌러 문장 만들기 → ✓ 확인. 두 번 틀리면 정답. 마지막 쪽 = 내가 쓴 6문장 이야기 정리. 기록 log k:'wh' */
const whList=()=>(EB.skill&&EB.skill.wh)||[];const WH={k:'',p:[],ok:false,t:0};
/* 엄마 12/15 「첨에는 골라서 따라쓰기로 가자」: ① 답 문장 3개 중 고르기(틀린 보기 = 다른 질문의 답) → ② 그 문장을 S펜으로 네 줄 칸에 따라 쓰기(연한 글씨 위에) */
function whState(){const k=ID+':'+S.i;if(WH.k!==k)Object.assign(WH,{k,p:[],ok:false,t:0});return WH}
function whSolved(){const w=whState();return w.ok||w.t>=2}
function whOpts(i){const L=whList(),o=L[i],oth=L.filter((x,j)=>j!==i).map(x=>x.a),c=[o.a,oth[(i)%oth.length],oth[(i+2)%oth.length]].filter((x,j,a)=>a.indexOf(x)===j);const r=i%3;return c.slice(r).concat(c.slice(0,r))}
function whHtml(){const L=whList(),n=L.length;
  if(S.i>=n)return '<div class="main"><div class="card side scr" style="flex:1"><div class="pg">5W1H 쓰기 '+(n+1)+' / '+(n+1)+' · 내가 쓴 이야기 정리</div><div class="big-q en" style="color:#2f5fa3">'+esc(PS.t)+'</div>'+
    '<div class="en" style="font-size:24px;line-height:1.8;margin-top:10px">'+L.map(o=>'<span data-whs="'+esc(o.a)+'" style="cursor:pointer"><b style="font-family:system-ui;font-size:15px;color:#2f5fa3">'+esc(o.w)+'</b> '+esc(o.a)+'</span>').join(' ')+'</div>'+
    '<div class="why" style="margin-top:12px">'+L.map(o=>esc(o.ko)).join(' ')+'</div><div class="hint">문장을 누르면 소리가 나요. 이 문장들이 이야기를 짧게 정리한 글이에요.</div><div class="grow"></div>'+navHtml()+'</div></div>';
  const o=L[S.i],w=whState(),done=whSolved(),op=whOpts(S.i);inkLoad(ID+':wh'+S.i);
  return '<div class="main"><div class="card side scr" style="flex:1"><div class="pg">5W1H 쓰기 '+(S.i+1)+' / '+(n+1)+'</div>'+
    '<div class="big-q en" style="margin-top:6px"><b style="color:#2f5fa3">'+esc(o.w)+'</b> · '+esc(o.q)+'</div>'+
    (done?'':'<div class="lbl" style="margin-top:6px">① 질문에 맞는 답 문장을 골라요.</div><div class="opts">'+op.map(x=>{let c='opt en';if(w.p.includes(x))c+=x===o.a?' ok':' no';return '<button class="'+c+'" style="text-align:left" data-wo="'+esc(x)+'">'+esc(x)+'</button>'}).join('')+'</div>'+(w.t===1?'<div class="msg no">다시 골라 봐요. 질문의 '+esc(o.w)+'에 맞는 답인지 봐요.</div>':''))+
    (done?'<div class="why"><span class="en">'+esc(o.a)+'</span><br>'+esc(o.ko)+'</div><div class="lbl" style="margin-top:6px">② 연한 글씨 위에 S펜으로 따라 써요.</div>'+
      '<canvas id="ink" style="width:100%;height:200px;margin-top:8px;border:1.5px solid var(--line);border-radius:12px;background:#fff;touch-action:none"></canvas>'+
      '<div class="rec"><button class="b" id="iundo">↩ 한 획 지우기</button><button class="b" id="iclr">🧽 다 지우기</button><button class="b'+(INK.done?'':' p')+'" id="idone">'+(INK.done?'✓ 다 썼어요':'✍ 다 썼어요')+'</button></div>'+(INK.msg?'<div class="msg no">'+esc(INK.msg)+'</div>':''):'')+
    '<div class="grow"></div>'+navHtml()+'</div></div>'}
function whBind(){const L=whList(),on=(q,f)=>{const e=$(q);if(e)e.onclick=f};document.querySelectorAll('[data-whs]').forEach(d=>d.onclick=()=>say(d.dataset.whs,.85));if(S.i>=L.length)return;const o=L[S.i],w=whState();
  document.querySelectorAll('[data-wo]').forEach(b=>b.onclick=()=>{const x=b.dataset.wo;if(whSolved()||w.p.includes(x))return;w.p.push(x);if(x===o.a){w.ok=true;log({k:'wh',n:S.i+1,first:w.t===0});say(o.a,.85)}else{w.t++;if(w.t>=2){log({k:'wh',n:S.i+1,first:false});say(o.a,.85)}}render()});
  if(!whSolved())return;inkInit();
  on('#iundo',()=>{if(INK.done)return;INK.lines.pop();inkSave();inkDraw()});on('#iclr',()=>{if(INK.done||!INK.lines.length||!confirm('다 지울까요?'))return;INK.lines=[];inkSave();inkDraw()});
  on('#idone',()=>{if(INK.done){if(confirm('다시 쓸까요?')){INK.done=false;inkSave();render()}return}if(INK.lines.length<3){INK.msg='조금 더 써 봐요.';render();return}INK.done=true;INK.msg='';inkSave();log({k:'whw',n:S.i+1,strokes:INK.lines.length});render()})}
/* 엄마 12/8 「유의어·반의어도 외우는 걸로」: 책 단어 다음에 ① 비슷한 말·반대말. 카드로 보고(외웠어요) → 세 개 중 고르기. 기록 log k:'sa' → 🔁 오늘 복습에도 들어가요 */
let SAC=null;function saList(){if(SAC)return SAC;SAC=[];const X=EB.wx||{};EB.words.forEach(w=>{const x=X[w.w];if(!x)return;[['syn','비슷한 말','≈'],['ant','반대말','↔']].forEach(([r,t,m])=>{const p=(x[r]||[])[0];if(p)SAC.push({w:w.w,wko:w.ko,rel:r,t,m,en:p[0],ko:p[1]})})});return SAC}
function saOpts(o,i,pool){const out=[o.en];pool=pool.filter(x=>x&&x!==o.en&&x!==o.w);let k=(i*7+o.w.length*3)%Math.max(1,pool.length);for(let n=0;out.length<3&&n<pool.length*2;n++){const x=pool[k];if(!out.includes(x))out.push(x);k=(k+5)%pool.length}
  const r=(o.w.length+i)%3;return r===0?[out[1],out[0],out[2]]:r===1?[out[1],out[2],out[0]]:out}
function saPool(){return saList().map(x=>x.en).concat(EB.words.map(x=>x.w))}
function saHtml(){const L=saList();if(!L.length)return '<div class="main"><div class="card side" style="flex:1"><div class="pg">비슷한 말·반대말</div><div class="center"><div class="big-q">이 책은 비슷한 말·반대말이 없어요.</div></div><div class="grow"></div>'+navHtml()+'</div></div>';
  const o=L[S.i],hd='<div class="pg">'+o.t+' '+(S.i+1)+' / '+L.length+'</div>',sw=(e,k)=>'<span data-wxs="'+esc(e)+'" style="cursor:pointer"><b class="en">'+esc(e)+'</b> <span style="color:#5d6b85;font-size:22px">'+esc(k)+'</span></span>';
  if(!S.ph)return '<div class="main"><div class="card side" style="flex:1">'+hd+'<div class="lbl">짝으로 외워요. 낱말을 누르면 소리가 나요.</div><div class="word" style="font-size:40px;margin:18px 0;line-height:1.6">'+sw(o.w,o.wko)+' <span style="color:#2f5fa3">'+o.m+'</span> '+sw(o.en,o.ko)+'</div><div class="lbl">'+(o.rel==='syn'?'≈ 뜻이 비슷한 말':'↔ 뜻이 반대인 말')+'</div><div class="nav"><button class="b p" id="sago">외웠어요, 문제 ▶</button></div><div class="grow"></div></div></div>';
  const opts=saOpts(o,S.i,saPool()),solved=S.picked.includes(o.en)||S.tries>=2;
  return '<div class="main"><div class="card side" style="flex:1">'+hd+'<div class="big-q" style="margin-top:6px">'+esc(o.w)+'('+esc(o.wko)+')의 '+o.t+'은?</div>'+
    '<div class="opts">'+opts.map(k=>{let c='opt en';if(S.picked.includes(k))c+=k===o.en?' ok':' no';else if(S.tries>=2&&k===o.en)c+=' ok';return '<button class="'+c+'" data-sa="'+esc(k)+'"'+(solved?' disabled':'')+'>'+esc(k)+'</button>'}).join('')+'</div>'+
    (S.picked.includes(o.en)?'<div class="msg ok">맞았어요. '+esc(o.w)+' '+o.m+' '+esc(o.en)+' ('+esc(o.ko)+')</div>':S.tries===1?'<div class="msg no">다시 골라 봐요.</div>':'')+
    (S.tries>=2&&!S.picked.includes(o.en)?'<div class="why">정답은 <b class="en">'+esc(o.en)+'</b> ('+esc(o.ko)+')예요. 복습 때 또 물어볼게요.</div>':'')+
    '<div class="grow"></div>'+(solved||TRY?navHtml():'')+'</div></div>'}
function saBind(){const L=saList();if(!L.length)return;const o=L[S.i];const g=$('#sago');if(g)g.onclick=()=>{S.ph=1;render();say(o.w,.8)};
  document.querySelectorAll('[data-sa]').forEach(b=>b.onclick=()=>{const k=b.dataset.sa;if(S.picked.includes(k))return;S.picked.push(k);say(k,.8);
    if(S.picked.length===1)log({k:'sa',w:o.w,rel:o.rel,en:o.en,ko:o.ko,wko:o.wko,ok:k===o.en});if(k!==o.en)S.tries++;render();if(k===o.en&&S.tries===0)autoNext(1300)})}
function rvPool(){const m=bwMap(),P={},add=(k,o,d)=>{if(!P[k])P[k]=Object.assign({k,d0:d},o)};
  const L=(DB.log||[]).slice().sort((a,b)=>(a.t||0)-(b.t||0));
  L.forEach(o=>{if(!/^e/.test(o.id||''))return;
    if(o.k==='bw'){const b=m[o.b];if(b)add('b:'+b.w,{w:b.w,ko:b.ko,ps:b.ps,tag:'기본 단어'},o.d)}
    else if(o.k==='word'){if(o.ko)add('w:'+o.w,{w:o.w,ko:o.ko,ps:o.p||'',tag:'책 단어',src:o.id},o.d)}
    else if(o.k==='sa'&&o.en)add('s:'+o.w+':'+o.rel,{w:o.w,ko:o.en,rel:o.rel,wko:o.wko,ako:o.ko,tag:o.rel==='syn'?'비슷한 말':'반대말',src:o.id},o.d)});
  const st={},td=today();L.forEach(o=>{if(o.k!=='rv')return;const r=st[o.r]=st[o.r]||{lv:0,last:'',days:{}};if(r.days[o.d])return;r.days[o.d]=1;r.last=o.d;r.lv=o.ok?r.lv+1:0});
  Object.values(P).forEach(p=>{const r=st[p.k];p.fresh=!r;p.lv=r?r.lv:0;p.last=r?r.last:p.d0;p.done=!!(r&&r.days[td]);p.due=p.lv>=RV_GAP.length?'9999':addDays(p.last,RV_GAP[p.lv])});
  return P}
function rvList(){if(RVL)return RVL;const P=Object.values(rvPool()),td=today();
  RVL=P.filter(p=>!p.done&&p.due<=td).sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:a.lv-b.lv).slice(0,RV_MAX);
  /* 엄마 12/8 「시작할 때 저번 책 단어 복습」: 바로 앞 책(읽는 순서)의 책 단어는 때가 안 돼도 맨 앞에(오늘 이미 했으면 빼요) */
  if(EB.memo){const E=window.EB_EASY||[],pv=E[E.indexOf(ID)-1];if(pv){const pw=P.filter(p=>p.src===pv&&!p.done&&!RVL.includes(p)).map(p=>Object.assign({},p,{tag:'저번 책 단어'}));RVL=pw.concat(RVL).slice(0,RV_MAX+pw.length)}}
  return RVL}
function rvOpts(i){const L=rvList(),o=L[i],pool=o.rel?Object.values(rvPool()).filter(p=>p.rel).map(p=>p.ko).concat((window.EB_BASIC||[]).map(x=>x[0])).filter(x=>x!==o.w):Object.values(rvPool()).map(p=>p.ko).concat((window.EB_BASIC||[]).map(x=>x[1])),out=[o.ko];
  let k=(i*17+o.w.length*7)%pool.length;for(let n=0;out.length<3&&n<pool.length*2;n++){const ko=pool[k];if(ko&&!out.includes(ko))out.push(ko);k=(k+29)%pool.length}
  const r=(o.w.length+i)%3;return r===0?[out[1],out[0],out[2]]:r===1?[out[1],out[2],out[0]]:out}
function rvSetup(){if(!EASY||FLOW)return false;RVL=null;const n=rvList().length;if(n&&!ORDER.includes(12)){ORDER.unshift(12);mkChips()}return n>0}

/* 이동 */
/* 이어 하기(엄마 12/5 「자동저장」): 책마다 마지막 단계·쪽을 DB.at[ID]에 저장(가족 서버에도). 다시 열면 거기서 이어서 */
function keepAt(){if(TRY||S.step===9||S.step===12)return;DB.at=DB.at||{};if(S.step===6){DB.at[ID]={t:Date.now()}}else {const old=DB.at[ID]||{};const pp=Object.assign({},old.p||{});pp[S.step]=S.i;DB.at[ID]={s:S.step,i:S.i,d:Object.keys(S.done).filter(k=>S.done[k]).map(Number),p:pp,t:Date.now()}}save()}
/* 엄마 12/5 「직독직해 하다가 독해 퀴즈 누르니 처음부터」: 단계 단추를 누르면 그 단계에서 마지막으로 보던 쪽으로 */
function lastPg(st){if(TRY)return 0;const r=(DB.at||{})[ID];const v=r&&r.p&&r.p[st];return v>0?Math.min(v,pages(st)-1):0}
function resumeAt(){const r=(DB.at||{})[ID];if(!r||!ORDER.includes(r.s)||r.s===12)return false;S.done={};(r.d||[]).forEach(k=>S.done[k]=true);S.step=r.s;S.i=Math.max(0,Math.min(r.i||0,pages(r.s)-1));return true}
function restart(){if(!confirm('이 책을 표지부터 다시 할까요? (기록은 그대로 남아요)'))return;S.done={};DB.at=DB.at||{};DB.at[ID]={t:Date.now()};go(ORDER[0],0)}
window.__ebResume=()=>{if(S.moved||S.step===9)return;if(!TRY&&rvSetup()){S.step=12;S.i=0;render();return}if(resumeAt())render()};
/* 엄마 12/7 「실수로 다른 메뉴 누르면 앞에 한 거 날아가는 거」: 단계를 떠날 때 그 쪽에서 풀던 것(덩어리·고른 답)을 기억했다가, 같은 쪽으로 돌아오면 그대로 */
/* 엄마 12/7 「처음에 맞히면 자동」: 처음에 맞힌 단어·문제, 70점 넘은 문장, 다 들은 전체 듣기는 잠깐 뒤 저절로 다음. 틀리면 멈춰서 설명 읽고 「다음」 */
/* 엄마 12/8 「다음 누르고 넘어가게, 전체 듣기 제외」 → 같은 날 「단어는 자동으로」(독해는 맞으면 왜 맞았는지 한국어로 보고 「다음」): 쉬운 판은 전체 듣기·어휘(복습·기본·책·비슷한 말)만 저절로 넘어가요 */
const AUTO_OK=new Set([11,12,10,0,16]);
function autoNext(ms){if(EASY&&!AUTO_OK.has(S.step))return;const st=S.step,i=S.i;setTimeout(()=>{if(S.step===st&&S.i===i)next()},ms||900)}
const KEEP={};
function go(step,i){GQ.pick={};MM.bv={};MWL=null;MM.ph=0;MM.hint=0;MM.msg='';MM.dict='';MM.r=null;if(S.step!==step)KEEP[S.step]={i:S.i,ph:S.ph,ci:S.ci,tries:S.tries,picked:S.picked.slice(),ko:S.ko,koOn:S.koOn};S.moved=true;LS.on=false;LS.k=-1;LS.t++;LS.p=0;LS.auto=step===11;leaveWrite();pronCancel();stopFollow();hush();if(R.on&&R.mr)R.mr.stop();SR.t0=0;S.step=step;S.i=i||0;S.tries=0;S.picked=[];S.ph=0;S.ci=0;S.koOn=false;S.ko={};S.bub='';F.result=null;{const k=KEEP[step];if(k&&k.i===S.i){S.ph=k.ph;S.ci=k.ci;S.tries=k.tries;S.picked=k.picked;S.ko=k.ko;S.koOn=k.koOn}delete KEEP[step]}render();keepAt();window.scrollTo(0,0)}
function passBlock(){if(S.step===18&&!TRY&&S.i<whList().length){if(!whSolved())return true;inkLoad(ID+':wh'+S.i);if(!INK.done){INK.msg='따라 쓰고 「다 썼어요」를 눌러요.';render();return true}}if(S.step===17&&!TRY&&S.i>0){const o=skList()[S.i-1];if(o&&!o.tc&&!(S.picked.includes(String(o.a))||S.tries>=2))return true}if(S.step===16&&!TRY){const o=saList()[S.i];if(o&&!(S.picked.includes(o.en)||S.tries>=2)){if(!S.ph){S.ph=1;render();say(o.w,.8)}return true}}if(S.step===14&&!TRY&&S.i>0&&S.i<=VTN()&&VTS.got.length<3){S.bub='pdneed';render();return true}if(S.step===14&&!TRY&&S.i>VTN()&&S.i<=VTN()+PDN()&&PDS.got.length!==EB.gram.pd[S.i-1-VTN()].b.split(' ').length){S.bub='pdneed';render();return true}if(S.step===15&&!TRY){const L=fxList(),i=L[S.i];if(i!=null){const ans=EB.an[i].f+'형식';if(S.ph!==1||!S.picked.includes(ans)&&S.tries<2){S.bub='fxneed';render();return true}}}if(S.step===3&&!TRY&&EB.qs[S.i]&&EB.qs[S.i].k){const k=EB.qs[S.i].k;
    if(k==='np'&&evUse(EB.qs[S.i])){evReset();if(evDone())return false;EV.msg=EV.msg||'먼저 답과 근거를 골라요.';render();return true}
    if(k==='np'){if(npSolved(EB.qs[S.i]))return false;NP.msg=NP.find!=null?NP.msg:'먼저 문제를 풀어요.';render();return true}
    if(k==='you'){const r=PR.res.you;if((r&&r.pron>=PASS)||PR.srvErr||(NOREC&&Y.pick!=null))return false;PR.note=Y.pick==null?'먼저 내 생각과 가장 가까운 문장을 골라요.':r?'아직 '+sc(r.pron)+'점이에요. '+PASS+'점이 넘으면 다음으로 가요.':'🎤를 눌러 고른 문장을 소리 내어 읽어요.';render();return true}
    if(k==='write'){if(INK.done)return false;INK.msg=INK.lines.length?'다 쓰면 「✍ 다 썼어요」를 눌러요.':'S펜으로 네 줄 칸에 문장을 써요.';render();return true}}
  if(!EB.an||TRY||NOREC||S.step!==8)return false;const r=PR.res[S.i];if(r&&r.pron>=PASS)return false;if(PR.srvErr)return false;
  PR.note=r?'아직 '+sc(r.pron)+'점이에요. '+PASS+'점이 넘으면 다음 문장으로 가요. 🔊로 다시 듣고 읽어 봐요.':'먼저 🎤를 눌러 소리 내어 읽어요. '+PASS+'점이 넘으면 다음 문장으로 가요.';render();return true}
function next(){if(S.step===13&&mmNext())return;if(passBlock())return;if(S.i<pages(S.step)-1){go(S.step,S.i+1)}else if(S.step===12){S.done[12]=true;const r=!TRY&&(DB.at||{})[ID];if(r&&ORDER.includes(r.s)&&r.s!==12)go(r.s,Math.max(0,Math.min(r.i||0,pages(r.s)-1)));else go(ORDER[1],0)}else{S.done[S.step]=true;const k=ORDER.indexOf(S.step);if(k<ORDER.length-1)go(ORDER[k+1],0);else{log({k:'end'});S.step=6;render();keepAt()}}}
function prev(){if(S.step===13&&MM.ph>0){pronCancel();MM.ph--;MM.r=null;MM.msg='';MM.hint=0;MM.dict='';MM.bv={};render();return}const k=ORDER.indexOf(S.step);if(S.i>0)go(S.step,S.i-1);else if(k>0)go(ORDER[k-1],pages(ORDER[k-1])-1)}

/* 엄마 12/15 「모든 미리보기엔 건너뛰기」: 미리보기에서만, 안 풀고 다음 화면으로(기록 안 남음) */
function skipTry(){if(!TRY)return;if(S.step===13)MM.ph=2;next()}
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
  if(S.ph===1&&EASY)return easyQ(S.i)[S.ci].ans;
  if(S.ph===1){const sg=segs(a.mk),ax=auxIdx(sg),ri=sg.map((x,i)=>x[0]==='P'?-1:i).filter(i=>i>=0);return RL[roleOf(sg,ax,ri[S.ci])]}
  return S.ph===2?a.f+'형식':a.a}
function anext(){const a=EB.an[S.i],s=SENT[S.i];const n=S.ph===0?chunks(s.m).length:S.ph===1&&EASY?easyQ(S.i).length:S.ph===1?segs(a.mk).filter(x=>x[0]!=='P').length:0;
  if(S.ph===5){S.ph=1;S.ci=0}else if(S.ph<2&&S.ci<n-1)S.ci++;else{const was=S.ph;S.ph++;S.ci=0;if(EASY&&was===0&&koBlocks(S.i))S.ph=5;if(EASY&&S.ph===2)S.ph=4}S.tries=0;S.picked=[];render()}

/* ③ 문장 해부(엄마 12/4 「문장 구조 자체를 배우는 과정이 먼저」): EB.dx[문장]이 있으면 이 엔진.
   순서: 어휘 → 끊어 읽기 → 동사 찾기 → 사건 나누기(접속사·주절) → 절마다 성분(의미 질문 먼저, 용어는 나중) → 명사구 속(중심 단어·꾸밈) → 절의 역할 → 구조 그림 → 직독직해 → 도움 없이 해석 → 확인(뼈대·형식·품사).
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
  명사꾸밈:['앞에 있는 명사를 꾸며 줘요','명사를 꾸미는 절(형용사절)'],보어:['be동사 뒤에서 주어가 무엇인지 채워 줘요','보어 자리의 명사절'],목적어:['동사의 목적어(무엇을) 자리에 들어가요','목적어 자리의 명사절'],대조:['주절과 반대되거나 비교되는 내용을 알려 줘요','대조의 부사절'],비례:['주절과 함께 "~할수록" 늘어나는 정도를 알려 줘요','비례의 부사절'],결과:['앞의 정도(so ~) 때문에 생기는 결과를 알려 줘요','결과의 부사절'],모양:['주절이 "어떤 모습으로" 보이는지 알려 줘요','모양(방법)의 부사절'],장소:['주절의 일이 어디에서 일어나는지 알려 줘요','장소의 부사절']};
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
function dxSteps(i){const D=EB.dx[i],s=SENT[i],st=[];const ec=chunks(s.m),gc=(s.gl||'').split(' / ');
  if(D.c.length>1)st.push({t:'g1'});
  st.push({t:'g2'});
  D.c.filter(c=>c.t==='sub').sort((a,b)=>plain(s.m).indexOf(a.s)-plain(s.m).indexOf(b.s)).forEach(c=>st.push({t:'g3',c}));
  st.push({t:'g4'});
  if(s.gl&&gc.length===ec.length){st.push({t:'gl'});st.push({t:'gl2'})}
  st.push({t:'tr'});
  return st}
const DXN={g1:'문장 속 사건 나누기',g2:'중심 문장의 뼈대 찾기',g3:'종속절 속 보기',g4:'전체 문장 구조 확인하기',gl2:'직독직해 한눈에',tr:'혼자 해석',voc:'단어 뜻',cut:'끊어 읽기',verb:'동사 찾기',ev:'사건 나누기',part:'문장 성분',np:'덩어리 속 보기',rel:'절의 역할',tree:'구조 한눈에',gl:'직독직해',role:'확인: 뼈대',form:'확인: 형식',pos:'확인: 품사'};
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
  const nps=D.np.filter((n,ni)=>full||R.np.has(ni)).map(n=>'<div class="dxnp"><span class="en">'+esc(n.s)+'</span> : 중심 단어 <b class="en">'+esc(n.h)+'</b>'+n.m.map(m=>' · <span class="en">'+esc(m.s)+'</span> → <b class="en">'+esc(m.tg)+'</b>').join('')+'</div>').join('');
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
    if(X.ci===0)return{t:'<b class="en">'+esc(n.s)+'</b> 는 결국 무엇일까요? (중심 단어)',o:dxOpts(n.h,nt.filter(w=>w!==n.h),seed),ans:n.h,why:'덩어리가 길어도 「그래서 결국 무엇?」의 답이 중심 단어예요. 나머지는 '+n.h+'를 꾸며 줘요.',key:'np',hl:dxSpan(sp,toks,n.s),en:1};
    const m=n.m[X.ci-1];return{t:'<b class="en">'+esc(m.s)+'</b> 는 무엇을 꾸며 줄까요?',o:dxOpts(m.tg,nt.filter(w=>w!==m.tg&&!m.s.includes(w)),seed),ans:m.tg,why:m.e,key:'np',hl:dxSpan(sp,toks,m.s,n.s),en:1}}
  if(stp.t==='rel'){const c=stp.c,kk=DXKIND[c.kind];const others=Object.keys(DXKIND).filter(k=>k!==c.kind).map(k=>DXKIND[k][0]);return{t:'<b class="en">'+esc(c.s)+'</b> 는 문장에서 무슨 일을 할까요?',o:dxOpts(kk[0],dxRot(others,i),seed),ans:kk[0],why:(c.e?c.e+' ':'')+'그래서 이런 절을 「'+kk[1]+'」이라고 불러요.',key:'rel',hl:dxSpan(sp,toks,c.s)}}
  if(stp.t==='gl'){const ec=chunks(s.m),gc=s.gl.split(' / ');return{t:'<b class="en">'+esc(ec[X.ci])+'</b> 는 무슨 뜻일까요?',o:glOpts(i,X.ci),ans:gc[X.ci],why:'',key:'gl',fast:1}}
  if(stp.t==='tr'){const T=D.tr;return{t:'도움 없이 해석해 봐요. 머릿속으로 먼저 해 보고, 맞는 해석을 골라요.',o:dxRot(T.map(x=>x.s),i%3),ans:T[0].s,why:'',wrongWhy:Object.fromEntries(T.slice(1).map(x=>[x.s,x.why])),key:'tr',hide:1}}
  if(stp.t==='role'){const sg=segs(a.mk),ax=auxIdx(sg),ri=sg.map((x,j)=>x[0]==='P'?-1:j).filter(j=>j>=0),si=ri[X.ci],r=roleOf(sg,ax,si);return{t:'확인: <b class="en">'+esc(sg[si][1])+'</b> 는 뼈대에서 무엇일까요?',o:RO.filter(x=>x!=='I'||ri.some(j=>sg[j][0]==='I')).map(x=>RL[x]),ans:RL[r],why:RW[r],key:'role',fast:1,hl:dxSpan(sp,toks,sg[si][1])}}
  if(stp.t==='form'){const opF=[a.f-1,a.f,a.f+1].map(x=>x<1?a.f+2:x>5?a.f-2:x).sort();return{t:'확인: 이 문장의 뼈대(주절)는 몇 형식일까요?',o:opF.map(x=>x+'형식'),ans:a.f+'형식',why:'뼈대 = '+segRoles(a.mk)+'. '+a.gr,key:'form'}}
  if(stp.t==='pos'){return{t:'확인: <b class="en">'+esc(a.w)+'</b> 는 무슨 품사일까요? (품사 = 단어의 종류, 성분 = 문장 속 역할)',o:a.o.slice().sort(),ans:a.a,why:a.why,key:'pos',hl:dxSpan(sp,toks,a.w)}}
  return null}
function dxSubN(i,stp){const D=EB.dx[i];if(stp.t==='ev'){return D.c.filter(c=>c.k).length+(D.c.some(c=>c.t==='sub')?1:0)}if(stp.t==='np')return 1+stp.n.m.length;if(stp.t==='gl')return chunks(SENT[i].m).length;if(stp.t==='role')return segs(EB.an[i].mk).filter(x=>x[0]!=='P').length;if(stp.t==='cut')return chunks(SENT[i].m).length;return 1}
function dxBody(){const i=S.i,D=EB.dx[i],X=dxState(),ST=dxSteps(i),stp=ST[X.k],done=X.k>=ST.length,pic=EB.pics[EB.picOf[i]],sp=plain(SENT[i].m),toks=dxTok(sp);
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
    mid=(dxKnow('verb')?'<div class="lbl">동사를 모두 눌러요.</div>':'<div class="lbl">동사는 움직임이나 상태를 말하는 단어예요(~하다, ~이다, ~되다). 사건 하나에 동사가 하나씩 있어요. 문장에서 <b>동사를 모두</b> 눌러 봐요.</div>')+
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
  on('#say',()=>say(plain(SENT[i].m)));on('#dxnext',dxAdvance);on('#dxseen',()=>{X.seen=true;render()});
  if(stp&&stp.t==='cut'){on('#dxsay',()=>say(chunks(SENT[i].m)[X.ci],.85))}
  if(stp&&stp.t==='voc')on('#dxsayw',()=>say(stp.v.w.replace(' ~',''),.8));
  if(stp&&stp.t==='verb'){const G=dxVerbs(i),toks=dxTok(plain(SENT[i].m));document.querySelectorAll('[data-tk]').forEach(b=>b.onclick=()=>{const k=+b.dataset.tk,w=toks[k].w;const g=G.find(g=>g.includes(k));
    if(g){g.forEach(t=>X.vf.add(t));X.msg='맞아요. '+w+' = 동사예요.';X.msgOk=true;if(G.every(g=>g.some(t=>X.vf.has(t)))){log({k:'dx',n:i+1,s:'verb',first:X.wrong===0});dxBump('verb',X.wrong===0)}}
    else{X.wrong++;X.no.add(k);const D=EB.dx[i];const prev=k>0?toks[k-1].w.toLowerCase():'';
      X.msg=D.x[w]?D.x[w]:prev==='to'?'to가 붙은 '+w+'는 문장의 진짜 동사가 아니에요(~하기, ~하려고).':/ing$/.test(w)?w+'는 -ing 꼴이에요. 앞에 is/are 같은 be동사가 없으면 문장의 진짜 동사가 아니에요.':'「'+w+'」를 「~하다/~이다」로 바꿔 보면 어색해요. '+w+'는 이름(명사)이나 꾸며 주는 말이에요. 「누가 무엇을 한다」에서 「한다」에 해당하는 단어를 찾아봐요.';X.msgOk=false}render()})}
  if(stp&&stp.t==='g1'&&X.q&&X.q.key==='main'){const q=X.q;document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=b.dataset.o;if(S.picked.includes(o))return;S.picked.push(o);if(o===q.ans){log({k:'dx',n:i+1,s:'g1',first:S.tries===0});dxBump('main',S.tries===0)}else S.tries++;render()});return}
  if(stp&&X.q&&!X.q.info&&!(stp.t==='voc'&&!X.seen)){const q=X.q;document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=b.dataset.o;if(S.picked.includes(o))return;S.picked.push(o);
    if(o===q.ans){log({k:'dx',n:i+1,s:stp.t,first:S.tries===0});dxBump(q.key,S.tries===0);if(q.fast&&S.tries===0){dxAdvance();return}}else{S.tries++;if(S.tries>=2){log({k:'dx',n:i+1,s:stp.t,first:false});dxBump(q.key,false)}}render()})}}

function render(){const app=$('#app');
  const head='<div class="top"><h1>📗 '+esc(PS.t)+'</h1><div class="chips">'+CHIPS.map(k=>VOC.includes(k)?'<button class="chip'+(chipOn(k)?' on':vocIn().every(x=>S.done[x])?' done':'')+'" data-s="'+vocTarget()+'">① 어휘</button>':'<button class="chip'+(chipOn(k)?' on':(S.done[k]&&(!EASY||k!==10||S.done[0]))?' done':'')+'" data-s="'+k+'">'+STEPS[k]+'</button>').join('')+'</div>'+(VOC.includes(S.step)?'<div class="chips" style="margin-top:4px">'+vocIn().map(k=>'<button class="chip'+(k===S.step?' on':S.done[k]?' done':'')+'" style="font-size:14px;padding:3px 10px" data-s="'+k+'">'+STEPS[k]+'</button>').join('')+'</div>':'')+(TRY?'<span class="chip on" style="background:#fdf0e3;color:#a0522d">👀 미리보기 · 기록 안 남아요</span>'+(S.step!==6?'<button class="lock" id="skipTry" title="안 풀고 넘어가기" style="width:auto;padding:0 10px;font-size:15px;white-space:nowrap">⏭ 건너뛰기</button>':''):'')+'<button class="lock" id="restart" aria-label="처음으로" title="처음으로" style="width:auto;padding:0 8px;font-size:15px;white-space:nowrap">↺ 처음으로</button>'+'<a class="lock" href="./'+(TRY?'#try':'')+'" aria-label="목차" style="text-decoration:none">📚</a><button class="lock" id="lock" aria-label="엄마">🔒</button></div>';
  let body='';
  if(S.step===9){body=momHtml()}
  else if(S.step===5){body='<div class="main"><div class="card side" style="flex:1"><div class="lbl">글 전체를 처음부터 끝까지 소리 내어 읽어요. 모르는 문장은 눌러서 듣고 따라 읽어요. 다 읽으면 「다 읽었어요」를 눌러요.</div>'+
      '<div class="follow" style="font-size:26px;line-height:1.9">'+SENT.map((x,i)=>'<div class="sent en" data-si="'+i+'" style="font-size:inherit"><span class="ar" style="font-size:20px">🔊</span> '+marked(x.m)+'</div>').join('')+'</div>'+
      '<div class="rec"><button class="b p" id="readdone">다 읽었어요</button></div>'+navHtml()+'</div></div>'}
  else if(S.step===13){body=mmHtml()}
  else if(S.step===14){body=grHtml()}
  else if(S.step===15){body=fxHtml()}
  else if(S.step===16){body=saHtml()}
  else if(S.step===17){body=skHtml()}
  else if(S.step===18){body=whHtml()}
  else if(S.step===8){const pic=EB.pics[EB.picOf[S.i]];
    /* ⑤ 전체 낭독 = 문장 클리닉(엄마 12/4 「3에서는 빼고 문장 녹음 클리닉은 5 전체 낭독에서」): 문장마다 🔊 → 🎤 → 점수 → 틀린 단어 눌러 듣고 다시 */
    body='<div class="main"><div class="card pic">'+pic.s+'<div class="cap">'+esc(pic.c)+'</div></div><div class="card side"><div class="pg">전체 낭독 · 문장 '+(S.i+1)+' / '+SENT.length+'</div>'+
      '<div class="sent en" style="font-size:26px">'+marked(SENT[S.i].m)+'</div>'+readBlock(S.i)+'<div class="grow"></div>'+navHtml()+'</div></div>'}
  else if(S.step===6){body='<div class="main"><div class="card center" style="flex:1"><div class="end">오늘 영어 독해 끝!</div><p class="lbl" style="margin-top:12px">'+['','한','두','세','네','다섯','여섯','일곱','여덟'][CHIPS.filter(k=>k!==2).length]+' 단계를 모두 했어요.</p><button class="b" id="again">⏮ 처음부터 다시</button></div></div>'}
  else if(S.step===11){const P=lsPages(),p=Math.min(LS.p,P.length-1),ks=P[p],pic=EB.pics[EB.picOf[ks[0]]];
    body='<div class="main"><div class="card pic">'+pic.s+'</div><div class="card side scr"><div class="pg">전체 듣기 · '+(p+1)+' / '+P.length+' 쪽</div><div class="lbl">책처럼 한 쪽씩 들어요. 한 쪽이 끝나면 저절로 다음 쪽으로 넘어가요.</div>'+
      ks.map(k=>'<p class="en ls lsp"><span data-ls="'+k+'" class="'+(k===LS.k?'lsc':'')+'">'+esc(plain(SENT[k].m))+'</span></p>').join('')+
      '<div class="rec lsn"><button class="b'+(LS.on?' on':' p')+'" id="lsgo">'+(LS.on?'⏸ 멈추기':'▶ 이어 듣기')+'</button><button class="b p" id="lsre">⏮ 처음부터</button></div>'+
      (S.done[11]?'<div class="msg ok">끝까지 다 들었어요 ✓</div>':'')+'<div class="grow"></div>'+navHtml()+'</div></div>'}
  else if(S.step===12){const L=rvList();
    if(!L.length)body='<div class="main"><div class="card side" style="flex:1"><div class="pg">🔁 오늘 복습</div><div class="center"><div class="big-q">오늘 복습할 단어는 다 했어요.</div></div><div class="grow"></div>'+navHtml()+'</div></div>';
    else{const o=L[S.i],head1='<div class="pg">🔁 오늘 복습 '+(S.i+1)+' / '+L.length+' · '+esc(o.tag)+(o.fresh?' · 처음 복습':' · '+(o.lv+1)+'번째 복습')+'</div>';
      const wd='<div class="word en" style="font-size:52px;margin:4px 0">'+esc(o.w)+' <button class="b" id="rvsay" style="vertical-align:middle">🔊</button>'+(o.ps?' <span class="lbl" style="font-size:22px">'+esc(o.ps)+'</span>':'')+'</div>';
      if(o.fresh&&o.hj&&!S.ph)body='<div class="main"><div class="card side" style="flex:1">'+head1+'<div class="lbl">독서클럽에서 읽은 낱말 「'+esc(o.hj)+'」을 영어로 외워요.</div>'+wd+'<div class="ko-big">'+esc(o.ko)+'</div><div class="nav"><button class="b p" id="rvgo">외웠어요, 문제 ▶</button></div><div class="grow"></div></div></div>';
      else{const opts=rvOpts(S.i),solved=S.picked.includes(o.ko)||S.tries>=2;
        body='<div class="main"><div class="card side" style="flex:1">'+head1+'<div class="big-q" style="margin-top:6px">'+(o.rel?esc(o.w)+'('+esc(o.wko)+')의 '+esc(o.tag)+'은?':'이 단어의 뜻은?')+'</div>'+wd+
        '<div class="opts">'+opts.map(k=>{let c='opt';if(S.picked.includes(k))c+=k===o.ko?' ok':' no';else if(S.tries>=2&&k===o.ko)c+=' ok';return '<button class="'+c+'" data-o="'+esc(k)+'"'+(solved?' disabled':'')+'>'+esc(k)+'</button>'}).join('')+'</div>'+
        (S.picked.includes(o.ko)?'<div class="msg ok">맞았어요.'+(o.lv>=RV_GAP.length-1&&S.tries===0&&!TRY?' 이 단어는 졸업!':'')+'</div>':S.tries===1?'<div class="msg no">다시 골라 봐요.</div>':'')+
        (S.tries>=2&&!S.picked.includes(o.ko)?'<div class="why">정답은 <b>'+esc(o.ko)+'</b>'+(o.rel?' ('+esc(o.ako)+')':'')+'예요. 내일 다시 물어볼게요.</div>':'')+
        '<div class="grow"></div>'+(solved||TRY?navHtml():'')+'</div></div>'}}}
  else if(S.step===10){const L=bwList();
    if(!L.length)body='<div class="main"><div class="card side" style="flex:1"><div class="pg">기본 단어</div><div class="center"><div class="big-q">이 글의 기본 단어는 이미 다 알아요.</div><p class="lbl">바로 단어로 넘어가요.</p></div><div class="grow"></div>'+navHtml()+'</div></div>';
    else{const o=L[S.i],x=SENT[o.si],opts=bwOpts(S.i),solved=S.picked.includes(o.ko)||S.tries>=2,st=bwState()[o.w];
      const sh=esc(plain(x.m)).replace(new RegExp('\\b'+o.tok+'\\b'),'<u class="tw">$&</u>');
      body='<div class="main"><div class="card side" style="flex:1"><div class="pg">기본 단어 '+(S.i+1)+' / '+L.length+'</div>'+
        '<div class="lbl">여러 글에 자주 나오는 단어예요. 문장 속에서 무슨 뜻인지 골라요.</div>'+
        '<div class="word en" style="font-size:52px;margin:4px 0">'+esc(o.tok.toLowerCase())+' <button class="b" id="bwsay" style="vertical-align:middle">🔊</button>'+(o.ps?' <span class="lbl" style="font-size:22px">'+esc(o.ps)+'</span>':'')+'</div>'+
        '<div class="sent en an" style="font-size:24px">'+sh+'</div>'+
        '<div class="opts">'+opts.map(k=>{let c='opt';if(S.picked.includes(k))c+=k===o.ko?' ok':' no';else if(S.tries>=2&&k===o.ko)c+=' ok';return '<button class="'+c+'" data-o="'+esc(k)+'"'+(solved?' disabled':'')+'>'+esc(k)+'</button>'}).join('')+'</div>'+
        (S.picked.includes(o.ko)?'<div class="msg ok">맞았어요.</div>':S.tries===1?'<div class="msg no">문장을 다시 읽고 골라 봐요.</div>':'')+
        (solved?'<div class="why">'+(S.picked.includes(o.ko)?'':'정답은 <b>'+esc(o.ko)+'</b>예요. ')+'<b class="en">'+esc(o.w)+'</b>'+(o.ps?' ('+esc(o.ps)+')':'')+' = '+esc(o.ko)+'<div style="margin-top:6px">'+esc(x.ko)+'</div>'+(S.tries===0?'':'<div class="lbl" style="font-size:16px;margin-top:4px">이 단어는 다른 글에서 또 물어볼게요.</div>')+'</div>':'')+
        '<div class="grow"></div>'+(solved||TRY?navHtml():'')+'</div></div>'}}
  else if(S.step===0&&S.i<WN*2&&S.i%2===1){const wi=(S.i-1)/2;const w=EB.words[wi];
    const ph=WR.w===w.w?WR.ph:0;const hide=ph>=1;
    body='<div class="main"><div class="card side" style="flex:1"><div class="pg">쳐서 쓰기 '+(wi+1)+' / '+WN+'</div><div class="word en" style="font-size:52px;margin:4px 0">'+(hide&&ph<2?'<span style="color:var(--fade)">'+'•'.repeat(w.w.length)+'</span>':esc(w.w))+' <button class="b" id="sayw" style="vertical-align:middle">🔊</button> <span class="ko-big" style="font-size:26px">'+(w.p?esc(w.p)+' · ':'')+esc(w.ko)+'</span></div>'+
      '<div class="lbl" style="margin-top:8px">'+(ph===0?'① 보면서 똑같이 쳐요':ph===1?'② 이번엔 가리고 쳐요. 소리를 들어도 좋아요':'다 썼어요!')+'</div>'+
      (ph<2?'<input class="tin en" id="tin" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><div class="nav"><button class="b p" id="tok">확인</button></div>':'')+
      (WR.msg?'<div class="msg '+(WR.msgOk?'ok':'no')+'">'+WR.msg+'</div>':'')+'<div class="grow"></div>'+navHtml()+'</div></div>'}
  else if(S.step===0){const half=S.i<WN*2;const wi=half?S.i/2:S.i-WN*2;const w=EB.words[wi];const s=SENT[w.s-1];
    const pic=EB.pics[EB.picOf[w.s-1]];
    if(half){body='<div class="main"><div class="card pic">'+pic.s+'<div class="cap">'+esc(pic.c)+'</div></div><div class="card side scr"><div class="pg">'+(EASY?'책 단어 ':'단어 ')+(wi+1)+' / '+WN+'</div>'+
      '<div class="word en">'+esc(w.w)+'</div><div class="syl en">'+w.sy.map(x=>x===x.toUpperCase()?'<b>'+esc(x.toLowerCase())+'</b>':esc(x)).join(' · ')+'</div><div class="hint">진한 부분을 세게 읽어요</div>'+
      '<div class="ko-big">'+(w.p?'<span class="lbl" style="font-size:20px">'+esc(w.p)+'</span> ':'')+esc(w.ko)+'</div><div class="ex en">'+marked(s.m)+'</div><div class="ex-ko">'+esc(s.ko)+'</div>'+wxHtml(w.w)+
      '<div class="rec"><button class="b" id="sayw">🔊 단어 듣기</button><button class="b" id="says">🔊 문장 듣기</button></div><div class="grow"></div>'+navHtml()+'</div></div>'}
    else{const opts=pickOpts(wi);const solved=S.picked.includes(wi)||S.tries>=2;
      body='<div class="main"><div class="card side" style="flex:1"><div class="pg">'+(EASY?'책 단어 확인 ':'단어 확인 ')+(wi+1)+' / '+WN+'</div><div class="big-q" style="margin-top:10px">이 단어의 뜻은?</div><div class="word en" style="font-size:54px">'+esc(w.w)+' <button class="b" id="sayw" style="vertical-align:middle">🔊</button></div>'+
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
      '<div class="hint">문장을 누르면 우리말이 나와요. 진한 단어는 세게, ↗는 올리고 ↘는 내려 읽어요.</div>'+
      '<div class="rec"><button class="b" id="say">🔊 '+(g.length>1?'다 듣기':'듣기')+'</button><button class="b" id="slow">🐢 천천히</button></div>'+
      '<div class="grow"></div>'+navHtml()+'</div></div>'}
  else if(S.step===3&&S.i===EB.qs.length){const ps=[];SENT.forEach(s=>{(ps[s.p||0]=ps[s.p||0]||[]).push(s)});
    body='<div class="main"><div class="card side" style="flex:1"><div class="big-q">전체 해석</div><div class="lbl">내가 이해한 것과 맞는지 맞춰 봐요. 우리말 문장을 누르면 영어가 나와요.</div>'+
      ps.map(p=>'<p class="whole">'+p.map(s=>'<span class="wk" data-wi="'+SENT.indexOf(s)+'">'+esc(s.ko)+'</span>').join(' ')+'</p>').join('')+
      (S.bub?'<div class="why en">'+esc(S.bub)+'</div>':'')+'<div class="grow"></div>'+navHtml()+'</div></div>'}
  else if(S.step===7&&EB.dx&&EB.dx[S.i]){body=dxBody()}
  else if(S.step===7&&S.ph===5&&koBlocks(S.i)){const s=SENT[S.i],K=koBlocks(S.i),pic=EB.pics[EB.picOf[S.i]],ec=chunks(s.m),gc=(s.gl||'').split(' / '),full=S.picked.length===K.b.length;
    body='<div class="main"><div class="card pic">'+pic.s+'</div><div class="card side scr"><div class="pg">직독직해·구문 분석 '+(S.i+1)+' / '+SENT.length+'</div>'+
      '<div class="lbl">덩어리 뜻</div><div class="jj">'+ec.map((c,k)=>'<span class="jb"><b class="en">'+esc(c)+'</b><small>'+esc(gc[k]||'')+'</small></span>').join('')+'</div>'+
      '<div class="q">이제 <b>자연스러운 우리말</b>로 만들어요. 블록을 순서대로 눌러요.</div>'+
      '<div class="card" style="min-height:52px;background:#f6f8fc;padding:10px;font-size:22px;margin:6px 0">'+(S.picked.length?S.picked.map(j=>'<span style="display:inline-block;padding:4px 10px;margin:3px;border-radius:8px;background:#e3f1e3;color:#1d4d1d">'+esc(K.b[+j])+'</span>').join(''):'<span style="color:#8a94a8">여기에 차례로 놓여요</span>')+'</div>'+
      '<div class="opts row">'+K.o.map(j=>S.picked.includes(String(j))?'':'<button class="opt" style="width:auto;padding:8px 14px" data-kb="'+j+'">'+esc(K.b[j])+'</button>').join('')+'</div>'+
      (S.bub==='kbno'&&!full?'<div class="msg no">순서가 달라요. 덩어리 뜻을 보고 다시 생각해 봐요.</div>':'')+
      (full?'<div class="why">'+(S.tries===0?'맞았어요! ':'')+esc(s.ko)+'</div><div class="nav"><button class="b p r" id="anext">주어·동사 찾기 ▶</button></div>':'')+
      '<div class="grow"></div>'+(TRY?navHtml():'')+'</div></div>'}
  else if(S.step===7){const a=EB.an[S.i],s=SENT[S.i];const opF=[a.f-1,a.f,a.f+1].map(x=>x<1?a.f+2:x>5?a.f-2:x).sort();
    /* ③ 순서(엄마 12/4 「직독직해 먼저, 뼈대 직접 고르기」): 0 직독직해 덩어리 뜻 → 1 뼈대 역할 → 2 형식 → 3 품사 → 4 다 보기 */
    const ec=chunks(s.m),gc=(s.gl||'').split(' / '),glOk=!!s.gl&&gc.length===ec.length;if(S.ph===0&&!glOk)S.ph=1;
    const sg=segs(a.mk),ax=auxIdx(sg),ri=sg.map((x,i)=>x[0]==='P'?-1:i).filter(i=>i>=0);
    if(EASY&&S.ph===1&&!easyQ(S.i).length)S.ph=4;
    const pic=EB.pics[EB.picOf[S.i]];const ph=S.ph,done=ph===4;let q=null,top='';
    if(ph===0){const o=glOpts(S.i,S.ci);q={t:'<b class="en">'+esc(ec[S.ci])+'</b> 는 무슨 뜻일까요?',o,ans:gc[S.ci],why:''};
      top='<div class="lbl">앞에서부터 덩어리로 뜻을 잡아요 ('+(S.ci+1)+' / '+ec.length+')</div><div class="jj">'+ec.map((c,k)=>k<S.ci?'<span class="jb"><b class="en">'+esc(c)+'</b><small>'+esc(gc[k])+'</small></span>':k===S.ci?'<span class="jb cur"><b class="en">'+esc(c)+'</b><small>?</small></span>':'<span class="jf en">'+esc(c)+'</span>').join('')+'</div>'}
    else if(ph===1&&EASY){const E=easyQ(S.i),x=E[S.ci],got=E.slice(0,S.ci);q={t:x.r==='S'?'<b>주어</b>(누가? 무엇이?)는 어느 덩어리일까요?':'<b>동사</b>(~한다? ~이다?)는 어느 덩어리일까요?',o:x.o,ans:x.ans,why:x.r==='S'?'주어 = 문장의 주인공이에요(~은/는/이/가).':'동사 = 움직임이나 상태를 말해요(~한다/~이다).'};
      top='<div class="lbl">문장의 뼈대: 주어와 동사를 찾아요 ('+(S.ci+1)+' / '+E.length+')</div><div class="kk">'+sg.map(y=>{const g=got.find(z=>z.ans===y[1]);return g?'<span class="k '+g.r+'"><b>'+esc(y[1])+'</b><small>'+(g.r==='S'?'S 주어':'V 동사')+'</small></span>':'<span class="pl">'+esc(y[1])+'</span>'}).join(' ')+'</div>'}
    else if(ph===1){const si=ri[S.ci],r=roleOf(sg,ax,si);q={t:'<b class="en">'+esc(sg[si][1])+'</b> 는 문장에서 무슨 역할일까요?',o:RO.filter(x=>x!=='I'||ri.some(j=>sg[j][0]==='I')).map(x=>RL[x]),ans:RL[r],why:RW[r]};
      top='<div class="lbl">문장의 뼈대를 찾아요 ('+(S.ci+1)+' / '+ri.length+')</div><div class="kk">'+sg.map((x,i)=>x[0]==='P'?'<span class="pl">'+esc(x[1])+'</span>':ri.indexOf(i)<S.ci?segHTML(sg,ax,i):i===si?'<span class="k cur"><b>'+esc(x[1])+'</b><small>?</small></span>':'<span class="pl">'+esc(x[1])+'</span>').join(' ')+'</div>'}
    else if(ph===2){q={t:'이 문장의 뼈대는 몇 형식일까요?',o:opF.map(x=>x+'형식'),ans:a.f+'형식',why:'뼈대 = '+segRoles(a.mk)};top='<div class="kk">'+chunkHTML(a.mk)+'</div>'}
    else if(ph===3){const sh=plain(s.m).replace(new RegExp('\\b'+a.w.replace(/ /g,'\\s')+'\\b'),'\u0001$&\u0002');
      q={t:'밑줄 친 <b class="en">'+esc(a.w)+'</b>는 무슨 품사일까요?',o:a.o.slice().sort(),ans:a.a,why:a.why};top='<div class="sent en an">'+esc(sh).replace('\u0001','<u class="tw">').replace('\u0002','</u>')+'</div>'}
    const solved=q&&(S.picked.includes(q.ans)||S.tries>=2),last=ph<2&&S.ci>=(ph===0?ec.length:EASY?easyQ(S.i).length:ri.length)-1;
    const nxt=ph<2&&!last?(EASY&&ph===1?'동사 찾기 ▶':'다음 덩어리 ▶'):ph===0?(EASY?'주어·동사 찾기 ▶':'뼈대 찾기 ▶'):ph===1?(EASY?'다 보기 ▶':'형식 고르기 ▶'):ph===2?'품사 고르기 ▶':'다 보기 ▶';
    body='<div class="main"><div class="card pic">'+pic.s+'</div><div class="card side scr"><div class="pg">직독직해·구문 분석 '+(S.i+1)+' / '+SENT.length+'</div>'+
      (done?'':'<div class="sent en" style="font-size:24px;color:var(--fade)">'+esc(plain(s.m))+'</div>'+top+(ph===0?gtList(S.i).filter(t=>{const k=gtChunk(S.i,t);return k<S.ci||(k===S.ci&&solved)}).map(gtBox).join(''):'')+'<div class="q">'+q.t+'</div><div class="opts row">'+q.o.map(o=>{let c='opt';if(S.picked.includes(o))c+=o===q.ans?' ok':' no';else if(S.tries>=2&&o===q.ans)c+=' ok';return '<button class="'+c+'" data-o="'+esc(o)+'"'+(solved?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>'+
        (S.tries===1&&!S.picked.includes(q.ans)?'<div class="msg no">다시 골라 봐요.</div>':'')+
        (solved?'<div class="why">'+(S.picked.includes(q.ans)?'맞았어요. ':'정답은 <b>'+esc(q.ans)+'</b>예요. ')+esc(q.why)+'</div><div class="nav"><button class="b p r" id="anext">'+nxt+'</button></div>':''))+
      (done?'<div class="sent en an">'+esc(plain(s.m))+'</div><div class="lbl" style="margin-top:6px">문장의 뼈대</div><div class="kk">'+chunkHTML(a.mk)+'</div>'+
        (EB.memo?'<div class="why">'+esc(String(a.gr||'').replace(/\s*\(?\d형식\)?/g,''))+'</div>':'<div class="why"><b>'+a.f+'형식</b> · '+esc(a.gr)+'</div>')+
        (glOk?'<div class="lbl" style="margin-top:10px">직독직해 (앞에서부터 덩어리로)</div><div class="jj">'+ec.map((c,k)=>'<span class="jb"><b class="en">'+esc(c)+'</b><small>'+esc(gc[k])+'</small></span>').join('')+'</div>':s.gl?'<div class="lbl" style="margin-top:10px">직독직해</div><div class="gl">'+esc(s.gl)+'</div>':'')+'<div class="ko-line">'+esc(s.ko)+'</div>'+gtList(S.i).map(gtBox).join('')+
        '<div class="rec"><button class="b" id="say">🔊 듣기</button></div>':'')+
      '<div class="grow"></div>'+(done||TRY?navHtml():'')+'</div></div>'}
  else if(S.step===3&&evUse(EB.qs[S.i])){body=evBody(EB.qs[S.i])}
  else if(S.step===3&&EB.qs[S.i].k==='np'){body=npBody(EB.qs[S.i])}
  else if(S.step===3&&EB.qs[S.i].k==='you'){body=youBody(EB.qs[S.i])}
  else if(S.step===3&&EB.qs[S.i].k==='write'){body=writeBody(EB.qs[S.i])}
  else if(S.step===3){const q=EB.qs[S.i];const solved=S.picked.includes(q.a)||S.tries>=2;
    body='<div class="main"><div class="card side" style="flex:1"><div class="pg">문제 '+(S.i+1)+' / '+EB.qs.length+'</div>'+evSec(q)+(q.lb?'<div class="lbl">'+esc(q.lb)+'</div>':q.t?'<div class="lbl">육하원칙 · '+esc(q.t)+'</div>':'')+'<div class="q en">'+esc(q.q)+'</div>'+
      '<div class="opts">'+q.o.map((o,j)=>{let c='opt en';if(S.picked.includes(j))c+=j===q.a?' ok':' no';else if(S.tries>=2&&j===q.a)c+=' ok';return '<button class="'+c+'" data-q="'+j+'"'+(solved?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>'+
      (S.picked.includes(q.a)?(EASY&&q.r?'<div class="why"><b>맞았어요.</b> '+esc(q.r)+qEvid(q.r)+'</div>':'<div class="msg ok">맞았어요.</div>'):S.tries===1?'<div class="msg no">다시 골라 봐요.</div>':'')+
      (S.tries>=2&&!S.picked.includes(q.a)?'<div class="why">정답은 <b class="en">'+esc(q.o[q.a])+'</b> 예요. '+esc(q.r)+(EASY?qEvid(q.r):'')+'</div>':'')+
      '<div class="grow"></div>'+navHtml()+'</div></div>'}
  app.innerHTML=head+body;bind();if(S.step===1||S.step===4)drawFollow()}

/* 🔑 문법 짚기(엄마 12/10·12/11 문법 한 장 정리 자료: 2형식 동사·be동사·준동사·수동태·시제): 쉬운 판 문장에 그 문법이 나오면 ④ 직독직해에서 상자로 짧게 짚어 줘요. 누를 것 없음.
   어느 문장에 무엇이 있는지는 gtip.js(GTIP[책][문장] = [[종류, 낱말, …]]). be 뜻·시제는 책마다 종류별 첫 번만 들어 있어요. */
const GT_LV={s:['상태','「~인 채로 있다」','be · lie · stay · stand · remain · keep'],c:['변화','「~해지다」(명사가 오면 「~이 되다」)','become · get · grow · turn · go · come · run · fall'],f:['감각','「~하게 보이다 · 들리다 · 느껴지다 · 맛이 나다 · 냄새가 나다」','look · sound · feel · taste · smell'],m:['~인 것 같다','「~인 것 같다 · ~처럼 보이다」','seem · appear']};
function gtList(i){if(!EASY)return[];const G=(window.GTIP||{})[ID];const L=(G&&G[i])||[];const s=' '+plain(SENT[i].m).toLowerCase().replace(/[^a-z0-9' -]/g,' ')+' ';
  return L.filter(t=>s.includes(' '+String(t[1]).toLowerCase().split(' ').pop()+' '))}
function gtChunk(i,t){const ec=chunks(SENT[i].m),w=String(t[1]).toLowerCase().split(' ').pop();const k=ec.findIndex(c=>(' '+c.toLowerCase().replace(/[^a-z0-9' -]/g,' ')+' ').includes(' '+w+' '));return k<0?0:k}
function gtBox(t){const B=x=>'<b class="en">'+esc(x)+'</b>';let h='',b='';const w=t[1];
  if(t[0]==='lv'){const g=GT_LV[t[2]];h='2형식 동사 · '+g[0];b=B(w)+' 뒤에 상태·모양을 말하는 말(보어)이 오면 '+g[1]+'.<br>뒤에는 <b>형용사</b>가 와요(-ly 아님).'+(t[2]==='f'?'<br>명사가 오면 <b>like</b>를 붙여요: It looks like a cat.':'')+'<div class="gts">'+g[0]+': '+g[2]+(/^g[eo]t/i.test(w)?'<br>get은 뒤를 보고 뜻을 정해요: + 형용사 = ~해지다 · + 명사 = 얻다 · 받다 · to + 장소 = 도착하다':'')+'</div>'}
  else if(t[0]==='bec'){h='be동사 뜻 ① ②';b=B(w)+' + 명사 = 「~이다」 · '+B(w)+' + 형용사 = 「~하다」<div class="gts">He is a student. 그는 학생이다. · She is happy. 그녀는 행복하다.</div>'}
  else if(t[0]==='bepl'){h='be동사 뜻 ③';b=B(w)+' + 장소 = 「~에 있다」<div class="gts">He is in the library. 그는 도서관에 있다.</div>'}
  else if(t[0]==='there'){h='be동사 뜻 ④';b=B('There '+w)+' + 명사 = 「~가 있다」. There는 「거기」가 아니에요.<br>진짜 주어는 be 뒤 명사: 하나면 is, 여럿이면 are.'}
  else if(t[0]==='prog'){h='진행형';b=B(w)+' + ~ing = '+(t[2]==='p'?'「~하고 <b>있었다</b>」(과거진행)':'「~하고 있다」(현재진행)')}
  else if(t[0]==='pass'){h='수동태';b=B(w)+' = be + p.p. → 「~되다 · ~당하다 · ~받다」<br>주어가 직접 하는 게 아니라 <b>당하는 쪽</b>이에요.'+(t[2]?'<div class="gts">by ~ = 「~에 의해」 (한 사람)</div>':'<div class="gts">by ~가 없어요: 누가 했는지 중요하지 않거나 모를 때 빼요.</div>')}
  else if(t[0]==='will'){h='시제 · 미래';b=B('will')+' + 동사원형 = 「~할 것이다」'}
  else if(t[0]==='past'){h='시제 · 과거';b=B(w)+' = 동사 과거형 → 「~했다」 (이미 지난 일)<div class="gts">-ed가 붙거나(studied) 모양이 바뀌어요(make → made).</div>'}
  else if(t[0]==='tov'){h='준동사 · to부정사';const M={n:'「~하는 것 · ~하기를」 (명사처럼)',a:'「~할 · ~하는」 앞의 명사를 꾸며요 (형용사처럼)',d:'「~하기 위해 · ~하기에」 (부사처럼)',c:'동사 + 누구 + to ~ = 「누가 ~하도록 · ~하라고」'};b=B(w)+' = to + 동사원형 → '+M[t[2]]+'<div class="gts">문장의 진짜 동사는 따로 있어요.</div>'}
  else if(t[0]==='gers'){h='준동사 · 동명사';b=B(w)+' ~ = 「~하는 것」이 문장의 주어예요.<div class="gts">동명사 주어는 하나로 세요 → is · was</div>'}
  else if(t[0]==='vo'){const T={t:['to-v만 쓰는 동사','동사 + <b>to ~</b> = 앞으로 할 일 · 아직 하지 않은 일','want · hope · plan · decide · promise · need …'],i:['v-ing만 쓰는 동사','동사 + <b>~ing</b> = 지금 하는 일 · 이미 한 일','finish · quit · enjoy · keep · mind · give up …'],b:['to-v · v-ing 둘 다 OK','동사 + <b>~ing</b>도 <b>to ~</b>도 돼요, 뜻은 거의 같아요','like · love · hate · begin · start · continue']}[t[3]];h='동사 + 목적어 · '+T[0];b=B(w+' '+t[2])+' = '+B(t[4])+' 「'+esc(t[5])+'」 + '+(t[3]==='t'?'to부정사':'동명사')+' 목적어<div class="gts">'+T[1]+'<br>짝: '+T[2]+'</div>'}
  else if(t[0]==='wh'){h='의문사 + to부정사';b=B(t[2])+' = 「'+esc(t[3])+'」 → 명사 덩어리 (주로 목적어)<div class="gts">what to ~ 무엇을 ~할지 · where to ~ 어디서 · when to ~ 언제 · who to ~ 누구를 · which to ~ 어느 것을 · how to ~ 어떻게(방법) ※ why to ✗<br>바꿔 쓰기: how to build = how they could build (의문사 + 주어 + should · can)</div>'}
  else if(t[0]==='bep'){h='자주 쓰이는 수동태 표현';b='be + '+B(t[2])+' = 「'+esc(t[3])+'」 → by 대신 다른 전치사, 한 덩어리로 외워요<div class="gts">with: covered · filled · crowded · pleased · in: interested · located · involved · of: tired · scared · made · to: related · married · accustomed · about: worried · excited · on: based</div>'}
  else if(t[0]==='adjp'){h='형용사 + 전치사 숙어';b='be + '+B(t[2])+' = 「'+esc(t[3])+'」 → 형용사 뒤 전치사가 정해져 있어요, 한 덩어리로 외워요'+(t[1]==='good'?'<div class="gts">good at 능력 「~을 잘하다」 · good for 이로움 「~에 좋다」 · good to 사람 「~에게 잘해 주다」</div>':'')+'<div class="gts">전치사 뒤에는 명사 · 대명사 · v-ing: good at drawing ✓ · good at draw ✗</div>'}
  else if(t[0]==='agr'){if(t[2]==='e'){h='수일치 · 하나씩 세는 주어';b=B(t[3])+(t[4]?' ('+esc(t[4])+')':'')+' → 하나씩 세요 → 단수 동사 '+B(w)+'<div class="gts">every + 단수명사 · each (of) · one of · the number of → 단수 / a number of + 복수명사 → 복수</div>'}
    else{h='수일치 · 긴 주어';b='주어의 핵심 명사 = '+B(t[3])+' ('+esc(t[4])+') → 동사 '+B(w)+'<br>꾸며 주는 덩어리를 괄호로 묶으면 진짜 주어가 보여요.<div class="gts">동사는 바로 앞 낱말이 아니라 주어의 핵심 명사에 맞춰요.</div>'}}
  else if(t[0]==='f4'){h='4형식 · ~에게 ~을';b=B(w)+' + '+B(t[2])+' (누구에게) + '+B(t[3])+' (무엇을) = 「~에게 ~을 …해 주다」<br>3형식으로 바꾸면 「무엇을」이 앞으로, 「누구에게」는 전치사와 뒤로: '+B(w+' '+t[3]+' '+t[4]+' '+t[2])+'<div class="gts">to: give · sell · tell · send · lend · teach · write · show · pass · bring · pay<br>for: make · buy · cook · find · get · of: ask (ask a favor of him)<br>함정: She made a cake for me ✓ · to me ✗</div>'}
  else if(t[0]==='f5'){const H={n:'명사 보어',a:'형용사 보어',v:'준동사 보어'};h='5형식 · 목적어 + '+H[t[4]];b=B(w)+' + '+B(t[2])+' (목적어) + '+B(t[3])+' (목적격 보어)<br>'+(t[4]==='n'?B(t[2])+' = '+B(t[3])+' (같은 것이에요)<div class="gts">명사 보어 동사: make · call · name · elect · consider<br>구별: made her a cake → her ≠ cake (4형식 ~에게 ~을) · made her a leader → her = leader (5형식)</div>':t[4]==='a'?B(t[2])+'의 상태 = '+B(t[3])+'<br>보어 자리라서 <b>형용사</b>예요(-ly 아님): keep it warm ✓ · keep it warmly ✗<div class="gts">형용사 보어 동사: make · keep · leave · find</div>':'하는 쪽 = '+B(t[2])+' · 하는 일 = '+B(t[3])+'<div class="gts">want · ask · tell · order · force + 목적어 + to-v<br>make · let · have + 목적어 + 동사원형 (help는 둘 다)<br>see · hear + 목적어 + 동사원형 / -ing · keep + 목적어 + -ing<br>have · get + 목적어 + p.p. (목적어가 ~되는 쪽)</div>')}
  else if(t[0]==='tr3'){const X={reach:'at',marry:'with',enter:'into',answer:'to',discuss:'about',resemble:'with'};h='3형식 · 전치사 없이 바로 목적어';b=B(w+' '+t[2])+' ✓<br>우리말이 「~에 · ~와 · ~에 대해」여도 전치사를 붙이지 않아요: '+B(t[3]+' '+X[t[3]])+' ✗<div class="gts">discuss about ✗ · answer to ✗ · enter into ✗ · reach at ✗ · marry with ✗ · resemble with ✗</div>'}
  else if(t[0]==='f1'){h='1형식 · 주어 + 동사로 끝';b=B(w)+' 뒤에 목적어 · 보어 없이 문장이 끝나요.'+(t[2]?'<br>'+B(t[2])+' = 수식어 (빼도 문장이 돼요)':'')+'<div class="gts">1형식 동사: go · come · arrive · happen · appear · disappear<br>happen · appear는 수동태로 쓰지 않아요: was happened ✗</div>'}
  else if(t[0]==='gero'){h='준동사 · 동명사';b='동사 뒤 '+B(w)+' = 「~하는 것을」 (목적어)'}
  else if(t[0]==='part'){h='준동사 · 분사';b=(t[3]==='p'?B(w)+' = p.p. → 「~된 · ~받은」':B(w)+' = ~ing → 「~하는 · ~하고 있는」')+'<br>'+(t[2]==='b'?'<b>뒤에서</b> 앞의 명사를 꾸며요':'명사 앞에서 꾸며요')+' (꾸미는 명사: '+B(t[4])+')'}
  else if(t[0]==='prep'){h='전치사';const PR={between:'between (둘) 사이 · among (셋 이상) 사이',among:'between (둘) 사이 · among (셋 이상) 사이',during:'during (특정 기간) · for (숫자 기간)',for:'for (숫자 기간) · during (특정 기간)',until:'until 쭉 계속 · by 그때까지 끝내기',because:'because of + 명사 · because + 주어 + 동사'};b=B(t[2])+' + 명사 = 「'+esc(t[3])+'」 → 한 덩어리 수식어'+(PR[t[1]]?'<div class="gts">헷갈리는 짝: '+PR[t[1]]+'</div>':'')}
  else if(t[0]==='pv'){h='구동사·숙어';b=B(t[2])+' = 「'+esc(t[3])+'」 (낱말이 모여 새 뜻 하나)'+(t[4]==='a'?'<div class="gts">목적어가 it · them이면 가운데: turn it on ✓ · turn on it ✗</div>':t[4]==='p'?'<div class="gts">동사 + 전치사는 떼어 쓰지 않아요: look after him ✓</div>':'<div class="gts">목적어 없이 혼자 끝나요.</div>')}
  else if(t[0]==='rel'){h='관계대명사';b=B(w)+' ~ 덩어리가 앞의 명사를 뒤에서 꾸며요 (꾸미는 명사: '+B(t[3])+').<br>'+(t[2]==='o'?'뒤에 주어 + 동사 = 목적격 「~가 ~하는」':'뒤에 바로 동사 = 주격 「~하는」')+'<div class="gts">사람 who · 사물 which · 둘 다 that · ~의 whose</div>'}
  else if(t[0]==='emo'){h='감정분사';const o=t[2]==='p'?String(w).replace(/ed$/,'ing'):String(w).replace(/ing$/,'ed');b=(t[2]==='p'?B(w)+' (p.p.) = 느낌을 <b>받는</b> 쪽 「~한 기분이 든」':B(w)+' (~ing) = 느낌을 <b>주는</b> 쪽 「~한」')+'<div class="gts">짝: '+esc(o)+' · 기준: 꾸밈받는 명사 · 주어 · 목적어가 느낌을 주나 받나</div>'}
  else if(t[0]==='mod'){const R={S:'주어',O:'목적어',C:'보어'}[t[2]];h='수식어 M · '+R+' 꾸미기';b=B(t[3])+' = 수식어(M) → 뒤에서 앞 명사 '+B(w)+' 꾸미기'+(/^of /i.test(t[3])?' (of ~ = 「~의」)':'')+'<br>괄호로 묶으면: '+B(w+' ('+t[3]+')')+'<br>M을 빼면 뼈대: '+B(t[4])+'<div class="gts">시험 포인트: M을 빼고 보면 뼈대(S · V · O · C)가 보여요.'+(t[2]==='S'?'<br>주어의 핵심 명사 = '+B(String(w).split(' ').pop())+' (동사는 바로 앞 낱말이 아니라 이 명사에 맞춰요)':'')+'</div>'}
  else if(t[0]==='gh'){const GHS=/^g/i.test(w)?'<div class="gts">get은 뒤를 보고 뜻을 정해요: + 명사 = 얻다 · 받다 · + 형용사 = ~해지다 · to + 장소 = 도착하다</div>':'<div class="gts">have는 뒤를 보고 뜻을 정해요: + 가진 것 = 가지다 · + 음식 · 경험 = 먹다 · 하다 · 보내다 · + p.p. = 현재완료 · to + 동사원형 = ~해야 한다</div>';
    if(t[2]==='a'){h='get 뜻 · 도착하다 (1형식)';b=B(w+' '+t[3])+' = 「'+esc(t[4])+'」 → 뒤에 목적어 없이 장소 말이 와요<br>home · there · inside는 「~에 · ~로」가 들어 있는 말이라 to 없이: get home ✓ · get to home ✗ (학교는 get to school)'+GHS}
    else if(t[2]==='o'){h='get 뜻 · 얻다 · 받다 (3형식)';b=B(w)+' + 명사 '+B(t[3])+' → 「'+esc(t[4])+'」<br>get을 무조건 「얻다」로 ✗ → 받다 · 사다 · 당하다 · 갖게 되다도 돼요, 우리말에 맞게 골라요'+GHS}
    else if(t[2]==='e'){h='have 뜻 · 하다 · 보내다 · 겪다';b=B(w+' '+t[3])+' → 「'+esc(t[4])+'」<br>가진 게 아니라 <b>겪은 일</b>이에요 (have fun 재미있게 보내다 · have a look 한번 보다 · have a hard time 힘든 시간을 보내다)'+GHS}
    else if(t[2]==='t'){h='have to = ~해야 한다';b=B(t[3])+' → 「'+esc(t[4])+'」 · have to + 동사원형 = must<div class="gts">과거는 had to (must는 과거형이 없어요) · 3인칭 단수 has to<br>don\'t have to = ~할 필요 없다 ≠ must not = ~하면 안 된다</div>'}
    else{h='have 뜻 · 가지다';b=B(w)+' + 가진 것 '+B(t[3])+' = 「가지다」 → 우리말은 「~에는 ~이 있다」가 자연스러울 때가 많아요'+GHS}}
  else if(t[0]==='advm'){h='수식어 M · 보어 꾸미기';b=B(t[2])+' = 부사(M) → 형용사 '+B(w)+' 꾸미기 · 빼도 문장이 돼요<div class="gts">형용사 2가지 일: a <b>tall</b> tree (명사 꾸미기 = 수식어) · The tree is <b>tall</b>. (보어)<br>보어 자리엔 형용사, 부사는 ✗: She is happy ✓ · She is happily ✗</div>'}
  return '<div class="gt"><div class="gth">🔑 '+h+'</div>'+b+'</div>'}
/* 엄마 12/8 「독해 문제는 맞추면 왜 맞았는지 한국어로 해석하고 넘어가자」: 이유(r)에 나온 문장 번호의 영어 문장과 우리말 해석을 같이 보여 줘요 */
function qEvid(r){const ns=[];String(r||'').replace(/(\d+)(?:\s*~\s*(\d+))?(?=[·\d~\s]*번 문장)/g,(m,a,b)=>{a=+a;b=b?+b:a;for(let n=a;n<=b&&ns.length<4;n++)if(SENT[n-1]&&!ns.includes(n))ns.push(n)});
  return ns.length?'<div style="margin-top:8px">'+ns.map(n=>'<div style="margin-top:4px"><b class="en">'+n+'. '+esc(plain(SENT[n-1].m))+'</b><br><span style="color:#3d4a63">'+esc(SENT[n-1].ko||'')+'</span></div>').join('')+'</div>':''}
/* 🔎 근거 표시(엄마 12/12 「오냥이 독해도 체크하는 방식」, 선생님 방식: 객관식은 늘 지문에 근거를 표시하고 답 고르기):
   ⑦ 독해 문제에서 왼쪽에 책 글 전체 → ① 답 고르기 + ② 글에서 근거 문장 누르기 → ✓ 확인. 답·근거 둘 다 맞아야 끝.
   한 번 틀리면 다시, 두 번 틀리면 정답(엄마 12/10 규칙). 근거 번호는 이유(r)의 「N번 문장」, 새 글은 q.e[보기].
   리포트: 답은 처음에 맞혔는데 근거를 처음에 못 찾으면 「찍었을 수도」.  */
/* 엄마 12/12 견본 OK 「100권 전체도」 → 새 흐름 쉬운 판 전체 */
const EVON=EASY&&!!EB.memo;
const EV={q:-1,pick:null,sel:[],at:0,et:0,ans:false,evd:false,msg:'',bad:[]};
function evReset(){if(EV.q!==S.i||EV.id!==ID){Object.assign(EV,{q:S.i,id:ID,seen:-1,sc:null,pick:null,sel:[],at:0,et:0,ans:false,evd:false,msg:'',bad:[],ti:0,tp:[],tt:0,trd:false})}}
function evNums(r){const ns=[];String(r||'').replace(/(\d+)(?:\s*~\s*(\d+))?(?=[·\d~\s]*번 (?:째 )?문장)/g,(m,a,b)=>{a=+a;b=b?+b:a;for(let n=a;n<=b;n++)if(SENT[n-1]&&!ns.includes(n-1))ns.push(n-1)});return ns}
function evOf(q){return q.k==='np'?((q.e||[])[q.a]||[]):evNums(q.r)}
/* 엄마 12/12 「지문 보고 푸는 거랑 구분하자」→「칸을 둘로」: 책 문제 = 🧠 기억으로 풀기(글 없이, 예전 그대로), 새 글 문제 = 📖 글 보고 풀기(답 + 근거 문장) */
const evUse=q=>EVON&&q.k==='np'&&evOf(q).length>0;
const evDone=()=>EV.ans&&EV.evd;
/* 글 한 덩어리: 문단마다 묶고 문장마다 누를 수 있게. ev = 정답 근거(다 푼 뒤 초록), sel = 내가 누른 것 */
function evPassage(list,ev,showKo){const fin=evDone(),ps=[];list.forEach((x,k)=>{const p=x.p||0;(ps[p]=ps[p]||[]).push(k)});
  return ps.filter(Boolean).map(ks=>'<p class="evp">'+ks.map(k=>{const x=list[k],on=EV.sel.includes(k),good=fin&&ev.includes(k),bad=fin&&on&&!ev.includes(k);
    return '<span class="evs'+(on?' on':'')+(good?' good':'')+(bad?' bad':'')+(fin?'':' live')+'" data-ev="'+k+'"><sup>'+(k+1)+'</sup>'+esc(x.en)+'</span>'+(showKo&&fin?'<span class="evko">'+esc(x.ko||'')+'</span>':' ')}).join('')+'</p>').join('')}
function evHint(){if(evDone())return '';const a=EV.ans;
  return '<div class="evh"><span class="'+(a||EV.pick!=null?'did':'')+'">① 답 고르기</span><span class="'+(EV.sel.length?'did':'')+'">② 왼쪽 글에서 근거 문장 누르기</span></div>'}
function evCheckBtn(){if(evDone())return '';const ok=(EV.ans||EV.pick!=null)&&EV.sel.length;return '<div class="rec"><button class="b p" id="evok"'+(ok?'':' disabled')+'>✓ 확인</button></div>'}
/* 엄마 12/15 「대충 감으로 해서 맨날 틀려」: 씽커블 퀴즈식 문제(q.okx 있을 때)는 답 고르기 전에 보기마다 뜻 고르기(3개 중) → 그다음 근거 + 답 */
function trChoices(q,j){const c=[q.ok[j]].concat(q.okx[j]);const r=(j+S.i)%3;return c.slice(r).concat(c.slice(0,r))}
function trBody(q){const j=EV.ti,ch=trChoices(q,j),done=EV.tp.includes(q.ok[j])||EV.tt>=2;
  const left='<div class="card side scr evl" style="flex:1.15"><div class="pg">'+esc(q.lb||'')+'</div>'+(q.title?'<div style="font-weight:700;font-size:22px;margin-bottom:4px" class="en">'+esc(q.title)+'</div>':'')+'<div class="en evt"><p class="evp">'+q.t.map((x,k)=>'<span class="evs"><sup>'+(k+1)+'</sup>'+esc(x[0])+'</span> ').join('')+'</p></div>'+(q.fn?'<div style="font-size:15px;color:#5d6b85;margin-top:8px">'+q.fn.map(f=>'* <span class="en">'+esc(f[0])+'</span> '+esc(f[1])).join('  ')+'</div>':'')+'</div>';
  const right='<div class="card side scr"><div class="pg">문제 '+(S.i+1)+' / '+EB.qs.length+'</div><div class="q en">'+esc(q.q)+'</div>'+
    '<div class="lbl" style="margin-top:6px">먼저 보기를 정확히 해석해요 ('+(j+1)+' / '+q.o.length+')</div><div class="q en" style="font-size:24px">'+NUM[j]+' '+esc(q.o[j])+'</div>'+
    '<div class="opts">'+ch.map(x=>{let c='opt';if(EV.tp.includes(x))c+=x===q.ok[j]?' ok':' no';else if(EV.tt>=2&&x===q.ok[j])c+=' ok';return '<button class="'+c+'" style="text-align:left" data-tr="'+esc(x)+'"'+(done?' disabled':'')+'>'+esc(x)+'</button>'}).join('')+'</div>'+
    (EV.tt===1&&!done?'<div class="msg no">다시 골라 봐요. 덩어리마다 앞에서부터 뜻을 잡아요.</div>':'')+
    (done?'<div class="nav"><button class="b p r" id="trn">'+(j<q.o.length-1?'다음 보기 ▶':'이제 근거 찾고 답 고르기 ▶')+'</button></div>':'')+'<div class="grow"></div>'+navHtml()+'</div>';
  return '<div class="main">'+left+right+'</div>'}
function trBind(q){const j=EV.ti,nx=()=>{if(EV.ti<q.o.length-1){EV.ti++;EV.tp=[];EV.tt=0}else EV.trd=true;render()};
  document.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{const x=b.dataset.tr;if(EV.tp.includes(x)||EV.tp.includes(q.ok[j])||EV.tt>=2)return;EV.tp.push(x);
    const ok=x===q.ok[j];log({k:'tr',n:S.i+1,o:j,first:ok&&EV.tt===0});if(!ok)EV.tt++;render();if(ok&&EV.tt===0)setTimeout(()=>{if(EV.ti===j&&!EV.trd)nx()},700)});
  const n=$('#trn');if(n)n.onclick=nx}
function evBody(q){evReset();if(q.okx&&!EV.trd)return trBody(q);const np=q.k==='np',ev=evOf(q),list=np?q.t.map((x,k)=>({en:x[0],ko:x[1],p:0})):SENT.map(s=>({en:plain(s.m),ko:s.ko,p:s.p||0}));
  const fin=evDone(),lock=EV.ans||fin;
  const left='<div class="card side scr evl" style="flex:1.15"><div class="pg">'+(np?esc(q.lb):'📖 글에서 근거 찾기')+'</div>'+(np?'<div style="font-weight:700;font-size:22px;margin-bottom:4px" class="en">'+esc(q.title)+'</div>':'')+
    '<div class="en evt'+(fin?'':' live')+'">'+evPassage(list,ev,false)+'</div>'+(np&&q.fn?'<div style="font-size:15px;color:#5d6b85;margin-top:8px">'+q.fn.map(f=>'* <span class="en">'+esc(f[0])+'</span> '+esc(f[1])).join('  ')+'</div>':'')+'</div>';
  const opt=(o,j)=>{let c='opt'+(np&&!q.ok?'':' en');if(S.picked.includes(j))c+=' no';if(lock&&j===q.a)c+=' ok';else if(!lock&&EV.pick===j)c+=' pk';
    return '<button class="'+c+'" style="text-align:left" data-evo="'+j+'"'+(lock?' disabled':'')+'>'+(np?NUM[j]+' ':'')+esc(o)+(q.okx?'<br><small style="color:#5d6b85">'+esc(q.ok[j])+'</small>':'')+'</button>'};
  const why=fin?'<div class="why">'+(S.tries===0&&EV.et===0?'<b>맞았어요! 근거도 정확해요.</b> ':S.tries>=2?'정답은 <b class="en">'+(np?NUM[q.a]:esc(q.o[q.a]))+'</b> 예요. ':'<b>맞았어요.</b> ')+esc(np?q.why:q.r)+(np?'':qEvid(q.r))+'<div style="margin-top:6px;font-size:16px;color:#3d4a63">초록 문장이 근거예요.</div></div>':'';
  const right='<div class="card side scr"><div class="pg">문제 '+(S.i+1)+' / '+EB.qs.length+'</div>'+evSec(q)+(q.lb&&!np?'<div class="lbl">'+esc(q.lb)+'</div>':'')+'<div class="q'+(np?'':' en')+'">'+esc(q.q)+'</div>'+
    evHint()+(EV.msg?'<div class="msg '+(/^✓/.test(EV.msg)?'ok':'no')+'">'+esc(EV.msg)+'</div>':'')+'<div class="opts">'+q.o.map(opt).join('')+'</div>'+evCheckBtn()+why+'<div class="grow"></div>'+navHtml()+'</div>';
  return '<div class="main">'+left+right+'</div>'}
function evSec(q){if(!EVON)return '';const np=q.k==='np',L=EB.qs.filter(x=>np?x.k==='np':!x.k),k=L.indexOf(q)+1;
  return '<div class="evsec '+(np?'look':'mem')+'">'+(np?'📖 글 보고 풀기 · 답과 근거 문장':'🧠 기억으로 풀기 · 글 없이')+' <small>'+k+' / '+L.length+'</small></div>'}
function evCheck(q){const ev=evOf(q),hit=EV.sel.some(k=>ev.includes(k)),n=S.i+1;
  if(!EV.ans){const j=EV.pick;if(j==null)return;
    if(j===q.a){EV.ans=true;log({k:q.k==='np'?'np':'q',n,first:S.tries===0})}
    else{S.picked.push(j);S.tries++;EV.pick=null;
      if(S.tries>=2){log({k:q.k==='np'?'np':'q',n,first:false});log({k:'ev',n,first:false,np:q.k==='np'?1:0});EV.ans=true;EV.evd=true;EV.msg='';return}
      const ej=q.k==='np'?((q.e||[])[j]||[]):[],hj=EV.sel.filter(k=>ej.includes(k));
      if(hj.length){EV.msg='✓ 그 문장을 잘 찾았어요. 「'+(q.t[hj[0]][1])+'」 그러니까 '+NUM[j]+'번은 답이 아니에요. 답을 다시 골라 봐요.'}
      else EV.msg='답이 아니에요. 글을 다시 읽고, 답과 근거를 다시 골라 봐요.';EV.sel=[];return}}
  if(hit){EV.evd=true;EV.msg='';log({k:'ev',n,first:EV.et===0,np:q.k==='np'?1:0});return}
  EV.et++;if(EV.et>=2){EV.evd=true;EV.msg='';log({k:'ev',n,first:false,np:q.k==='np'?1:0});return}
  EV.sel=[];EV.msg='답은 맞았어요. 그런데 고른 문장에는 근거가 없어요. 답이 나오는 문장을 다시 찾아 눌러 봐요.'}
function evBind(q){evReset();if(q.okx&&!EV.trd){trBind(q);return}const L=document.querySelector('.evl'),R=document.querySelector('.evl+.card');if(L&&EV.sc!=null){L.scrollTop=EV.sc[0];if(R)R.scrollTop=EV.sc[1]}
  const keep=f=>()=>{EV.sc=[L?L.scrollTop:0,R?R.scrollTop:0];f()};
  document.querySelectorAll('[data-evo]').forEach(b=>b.onclick=keep(()=>{if(EV.ans)return;const j=+b.dataset.evo;if(S.picked.includes(j))return;EV.pick=EV.pick===j?null:j;EV.msg='';render()}));
  document.querySelectorAll('[data-ev]').forEach(b=>b.onclick=keep(()=>{const k=+b.dataset.ev;const list=q.k==='np'?q.t.map(x=>x[0]):SENT.map(s=>plain(s.m));
    if(evDone()){say(list[k],.85);return}const i=EV.sel.indexOf(k);if(i>=0)EV.sel.splice(i,1);else{if(EV.sel.length>=3)EV.sel.shift();EV.sel.push(k)}EV.msg='';render()}));
  const c=$('#evok');if(c)c.onclick=keep(()=>{evCheck(q);render()});
  const g=document.querySelector('.evs.good');if(g&&EV.seen!==S.i){EV.seen=S.i;g.scrollIntoView({block:'center'})}}
function bind(){const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>go(+c.dataset.s,lastPg(+c.dataset.s)));
  on('#lock',momOpen);on('#restart',restart);on('#first',()=>go(S.step,0));on('#prev',prev);on('#next',next);on('#skipTry',skipTry);on('#again',()=>{S.done={};go(ORDER[0],0)});
  if(S.step===11){on('#lsgo',()=>{if(LS.on)lsStop();else lsPage(LS.p)});on('#lsre',()=>lsPage(0));document.querySelectorAll('[data-ls]').forEach(d=>d.onclick=()=>{LS.on=false;LS.t++;LS.k=+d.dataset.ls;render();say(plain(SENT[LS.k].m),.9)});if(LS.auto){LS.auto=false;setTimeout(()=>lsPage(0),300)}}
  if(S.step===12&&rvList().length){const o=rvList()[S.i];on('#rvsay',()=>say(o.w,.75));on('#rvgo',()=>{S.ph=1;render();say(o.w,.75)});
    document.querySelectorAll('.opt[data-o]').forEach(b=>b.onclick=()=>{const k=b.dataset.o;if(S.picked.includes(k))return;S.picked.push(k);
      if(S.picked.length===1)log({k:'rv',r:o.k,ok:k===o.ko});if(k!==o.ko)S.tries++;render();if(k===o.ko&&S.tries===0)autoNext()})}
  if(S.step===10&&bwList().length){const o=bwList()[S.i];on('#bwsay',()=>say(o.tok,.75));
    document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const k=b.dataset.o;if(S.picked.includes(k))return;S.picked.push(k);
      if(S.picked.length===1)log({k:'bw',b:o.w,ok:k===o.ko});if(k!==o.ko)S.tries++;render();if(k===o.ko&&S.tries===0)autoNext()})}
  document.querySelectorAll('[data-wxs]').forEach(e=>e.onclick=()=>say(e.dataset.wxs,.8));
  if(S.step===0){const wi=S.i<WN*2?Math.floor(S.i/2):S.i-WN*2;const w=EB.words[wi];if(S.i<WN*2&&S.i%2===1)setupWrite(w);on('#sayw',()=>say(w.w,.8));on('#says',()=>say(plain(SENT[w.s-1].m)));
    document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const j=+b.dataset.o;if(S.picked.includes(j))return;S.picked.push(j);
      if(j===wi){log({k:'word',w:w.w,ko:w.ko,p:w.p||'',first:S.tries===0})}else{S.tries++;if(S.tries>=2)log({k:'word',w:w.w,ko:w.ko,p:w.p||'',first:false})}render();if(j===wi&&S.tries===0)autoNext()})}
  on('#selfgo',()=>{SR.t0=Date.now();render()});on('#selfdone',selfDone);
  if(S.step===1||S.step===4){on('#fgo',()=>{if(F.on){stopFollow();render()}else startFollow();const b=$('#fgo');if(b)b.textContent=F.on?'⏸ 멈추기':'▶ 시작'});
    on('#fsnd',()=>{DB.snd=DB.snd===false;save();const b=$('#fsnd');if(b)b.textContent=DB.snd===false?'🔈 소리 켜기':'🔊 소리 끄기'});on('#fok',()=>followDone(true));on('#fmiss',()=>followDone(false));on('#fre',()=>{F.result=null;render();startFollow()})}
  if(S.step===2&&CV&&S.i===0){on('#say',()=>say(EB.cover.en,.85))}
  else if(S.step===2){const t=GR[S.i-CV].map(i=>plain(SENT[i].m)).join(' ');on('#say',()=>say(t));on('#slow',()=>say(t,.6));
    document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(plain(SENT[+b.dataset.say].m)));document.querySelectorAll('[data-slow]').forEach(b=>b.onclick=()=>say(plain(SENT[+b.dataset.slow].m),.6));
    document.querySelectorAll('[data-sn]').forEach(d=>d.onclick=e=>{const wd=e.target.closest('.wd');if(wd){const w=EB.words.find(x=>x.w===wd.dataset.w);S.bub=w?w.w+' = '+w.ko:'';say(wd.textContent,.8)}else{const i=+d.dataset.sn;S.ko[i]=!S.ko[i]}render()})}
  if(S.step===5){on('#readdone',()=>{log({k:'read'});next()});document.querySelectorAll('[data-si]').forEach(d=>d.onclick=()=>say(plain(SENT[+d.dataset.si].m),.85))}
  if(S.step===8)readBind();
  if(S.step===13)mmBind();
  if(S.step===14)grBind();
  if(S.step===15)fxBind();
  if(S.step===16)saBind();
  if(S.step===17)skBind();
  if(S.step===18)whBind();
  if(S.step===3&&S.i===EB.qs.length){document.querySelectorAll('[data-wi]').forEach(d=>d.onclick=()=>{const s=SENT[+d.dataset.wi];S.bub=plain(s.m);say(S.bub,.85);render()})}
  if(S.step===7&&EB.dx&&EB.dx[S.i]){dxBind()}
  else if(S.step===7&&S.ph===5){on('#anext',anext);const K=koBlocks(S.i);document.querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>{const j=+b.dataset.kb,want=K.b[S.picked.length];
      if(K.b[j]===want){S.picked.push(String(j));S.bub='';if(S.picked.length===K.b.length){log({k:'glko',n:S.i+1,first:S.tries===0});if(S.tries===0){render();return}}}
      else{S.tries++;S.bub='kbno';if(S.tries>=3){S.picked=K.b.map((x,k)=>String(k))}}render()})}
  else if(S.step===7){on('#say',()=>say(plain(SENT[S.i].m)));on('#anext',anext);
    document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=b.dataset.o,ans=anAns();if(S.picked.includes(o))return;S.picked.push(o);
      const k=['glc','role','form','pos'][S.ph];if(o===ans){log({k,n:S.i+1,first:S.tries===0});if(S.ph<2&&S.tries===0){anext();return}}else{S.tries++;if(S.tries>=2)log({k,n:S.i+1,first:false})}render()})}
  if(S.step===3&&S.i<EB.qs.length&&evUse(EB.qs[S.i]))evBind(EB.qs[S.i]);else if(S.step===3&&S.i<EB.qs.length&&EB.qs[S.i].k)q4Bind(EB.qs[S.i]);
  if(S.step===3&&S.i<EB.qs.length){const q=EB.qs[S.i];document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const j=+b.dataset.q;if(S.picked.includes(j))return;S.picked.push(j);
      if(j===q.a){log({k:'q',n:S.i+1,first:S.tries===0})}else{S.tries++;if(S.tries>=2)log({k:'q',n:S.i+1,first:false})}render();if(j===q.a&&S.tries===0)autoNext(1200)})}
  if(S.step===9){on('#pinok',async()=>{if(await pinOk($('#pin').value)){S.mom=true;render()}else{$('#pinmsg').textContent='번호가 달라요.'}});on('#momx',()=>go(ORDER[0],0));on('#rebase',()=>{delete DB.base;save();render()});on('#lvup',()=>{DB.lv++;save();render()});on('#lvdn',()=>{DB.lv=DB.lv-1;save();render()});
    const p=$('#pin');if(p){p.focus();p.onkeydown=e=>{if(e.key==='Enter')$('#pinok').click()}}}
}

/* 엄마 보기 */
async function pinOk(v){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('math-notebook:'+v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')===PIN_HASH}catch(e){return false}}
function momOpen(){stopFollow();hush();S.step=9;render()}
function momHtml(){if(!S.mom)return '<div class="main"><div class="card center" style="flex:1"><div class="big-q">엄마 비밀번호</div><input class="pin" id="pin" type="password" inputmode="numeric"><div class="msg no" id="pinmsg"></div><div class="nav"><button class="b p" id="pinok">열기</button><button class="b" id="momx">닫기</button></div></div></div>';
  const rows=DB.log.slice().reverse();const byDay={};DB.log.forEach(r=>{const k=r.d+' '+r.id;(byDay[k]=byDay[k]||{f1:'',f2:'',w:[0,0],q:[0,0],a:[0,0],rec:0,pr:{}});if(r.k==='rec'||r.k==='read')byDay[k].rec++;if(r.k==='pron')byDay[k].pr[r.n]=r.pron;const o=byDay[k];
    if(r.k==='follow1')o.f1=r.wpm+(r.ok?' ✓':' 놓침');if(r.k==='follow2')o.f2=r.wpm+(r.ok?' ✓':' 놓침');if(r.k==='word'){o.w[1]++;if(r.first)o.w[0]++}if(r.k==='q'){o.q[1]++;if(r.first)o.q[0]++}if(['pos','form','role','glc','dx'].includes(r.k)){o.a[1]++;if(r.first)o.a[0]++}});
  return '<div class="main mom"><div class="card side" style="flex:1"><div class="big-q">엄마 보기 · 오냥이 영어 독해 (이 기기 기록 · 전체 기록은 목차 주소 끝에 #mom)</div>'+
    '<div class="lbl">단어 기록(쳐서 쓰기·확인): '+Object.keys(DB.wd||{}).length+'개 단어</div><div class="lbl">처음 혼자 읽은 빠르기: '+(DB.base?'분당 '+DB.base+'단어':'아직 안 잼')+' <button class="b" id="rebase">다시 재기</button></div><div class="lbl">따라 읽기 빠르기 단계: '+DB.lv+' (분당 '+wpmOf(DB.lv)+'단어) · 이 글 '+TOTAL_WORDS+'단어 <button class="b" id="lvdn">느리게</button> <button class="b" id="lvup">빠르게</button></div>'+
    '<table><tr><th>날짜·글</th><th>따라 읽기 1차(분당 단어)</th><th>한 번 더(분당 단어)</th><th>단어 처음 맞힘</th><th>직독직해·구문 분석 처음 맞힘</th><th>문제 처음 맞힘</th><th>문장 읽기(평균 발음 점수)</th><th>전체 낭독</th></tr>'+
    Object.keys(byDay).reverse().map(k=>{const o=byDay[k];return '<tr><td>'+esc(k)+'</td><td>'+esc(o.f1||'-')+'</td><td>'+esc(o.f2||'-')+'</td><td>'+o.w[0]+' / '+o.w[1]+'</td><td>'+o.a[0]+' / '+o.a[1]+'</td><td>'+o.q[0]+' / '+o.q[1]+'</td><td>'+(()=>{const v=Object.values(o.pr).filter(x=>x!=null&&x!=='-');return v.length?v.length+'문장 · '+Math.round(v.reduce((a,b)=>a+b,0)/v.length)+'점':'-'})()+'</td><td>'+(o.rec?o.rec+'번':'-')+'</td></tr>'}).join('')+'</table>'+
    (rows.length?'':'<p class="lbl">아직 기록이 없어요.</p>')+'<div class="grow"></div><div class="nav"><button class="b" id="momx">닫기</button></div></div></div>'}

if(rvSetup())S.step=12;else{S.step=ORDER[0];if(!TRY)resumeAt()}render();
