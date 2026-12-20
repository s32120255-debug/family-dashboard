/* 영어 그림책 기록을 가족 Firebase에 저장하고(엄마 12/4 학습랩 「거기도 리포트해놔」), #mom 으로 전체 기록을 보여 줘요.
   저장: enBook/{id} = {lv, base, _t}, enBook/{id}/days/{날짜} = {log:[그날 기록]}.
   id: 시훈 계정이나 태블릿이면 s-(시훈 해시 앞 16자리), 아니면 로그인한 계정 uid. 공개 저장소라 계정 이름은 적지 않아요.
   로그인이 안 돼 있으면 이 기기에만 저장돼요(예전과 같음). 단어 기록(wd)은 기록(log)에서 다시 만들어요. */
/* Firebase는 나중에 불러와요: 인터넷이 안 돼도 엄마 보기(이 기기 기록)와 공부는 그대로 돼요 */
let doc,getDoc,setDoc,collection,getDocs,onSnapshot,GoogleAuthProvider,signInWithPopup,auth,db;
const FB=Promise.all([import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'),import('../config.js')])
  .then(([A,U,F,C])=>{const app=A.getApps().length?A.getApp():A.initializeApp(C.firebaseConfig);auth=U.getAuth(app);db=F.getFirestore(app);({GoogleAuthProvider,signInWithPopup}=U);({doc,getDoc,setDoc,collection,getDocs,onSnapshot}=F);return U}).catch(()=>null);
const KEY='enbook:v1',SIHUN='83afd7e83abd2cf0';
const PIN_HASH='ecc56166f1bb3c87380773626902cabde228817d55ed30b1cf51dc1188e953de';
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const h16=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x)))).map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,16);
const readLocal=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{lv:0,log:[]}}catch(e){return{lv:0,log:[]}}};

/* 두 기록 합치기: 같은 기록은 더 많이 있는 쪽 개수만큼만 남겨요(겹쳐 세지 않게) */
function mergeLogs(a,b){const ca=new Map(),cb=new Map(),k=x=>JSON.stringify(x);
  a.forEach(x=>ca.set(k(x),(ca.get(k(x))||0)+1));b.forEach(x=>cb.set(k(x),(cb.get(k(x))||0)+1));
  const out=a.slice();cb.forEach((n,kk)=>{for(let i=ca.get(kk)||0;i<n;i++)out.push(JSON.parse(kk))});
  return out.map((x,i)=>[x,i]).sort((p,q)=>p[0].d<q[0].d?-1:p[0].d>q[0].d?1:((p[0].t||0)-(q[0].t||0))||p[1]-q[1]).map(p=>p[0])}
function wdOf(log){const wd={};log.forEach(o=>{if(!o.w)return;const r=wd[o.w]=wd[o.w]||{from:o.id,first:o.d,quiz:[],write:[]};r.last=o.d;
  if(o.k==='word')r.quiz.push([o.d,o.first?1:0]);if(o.k==='write')r.write.push([o.d,o.ok?1:0])});return wd}
async function readRemote(id){const m=await getDoc(doc(db,'enBook',id));const ds=await getDocs(collection(db,'enBook',id,'days'));
  let log=[];ds.forEach(d=>{log=log.concat((d.data().log)||[])});const mm=m.exists()?m.data():{};let at={};try{at=mm.at?JSON.parse(mm.at):{}}catch(e){}return{lv:mm.lv||0,base:mm.base,_t:mm._t||0,log,at}}

const IS_TRY=location.hash==='#try';
const IS_MOM=!new URLSearchParams(location.search).get('p')&&location.hash==='#mom';

/* ── 공부하는 기기: 합치고, 바뀔 때마다 올려요 ── */
let CUR=null,ME=null,pushed=new Map(),timer=null;
function apply(m){const D=window.EBDB;const tgt=D||readLocal();
  tgt.log.splice?tgt.log.splice(0,tgt.log.length,...m.log):(tgt.log=m.log);tgt.wd=wdOf(tgt.log);
  if((m._t||0)>(tgt._t||0)){tgt.lv=m.lv;if(m.base==null)delete tgt.base;else tgt.base=m.base;tgt._t=m._t}
  /* 이어 하기 자리: 책마다 더 나중에 바뀐 쪽을 써요 */
  if(m.at){tgt.at=tgt.at||{};Object.keys(m.at).forEach(k=>{if(!tgt.at[k]||(m.at[k].t||0)>(tgt.at[k].t||0))tgt.at[k]=m.at[k]})}
  try{localStorage.setItem(KEY,JSON.stringify(tgt))}catch(e){}}
/* 올리기 전에 서버 것을 먼저 읽어 합쳐요(엄마 12/6 「기록 다 날아갔어」): 다른 기기·탭에 예전부터 열려 있던 앱이 저장해도
   오늘 기록(days)과 이어 하기 자리(at)를 덮어쓰지 않게. 기록은 둘 다 남기고, 이어 하기는 책마다 더 나중 것 */
let pushing=false,again=false;
async function push(){if(!ME)return;if(pushing){again=true;return}pushing=true;const D=window.EBDB||readLocal();
  try{let rm={};try{const s=await getDoc(doc(db,'enBook',ME));rm=s.exists()?s.data():{}}catch(e){}
    let rat={};try{rat=rm.at?JSON.parse(rm.at):{}}catch(e){}
    D.at=D.at||{};Object.keys(rat).forEach(k=>{if(!D.at[k]||(rat[k].t||0)>(D.at[k].t||0))D.at[k]=rat[k]});
    if((rm._t||0)>(D._t||0)){D.lv=rm.lv||0;if(rm.base==null)delete D.base;else D.base=rm.base}
    await setDoc(doc(db,'enBook',ME),{lv:D.lv||0,base:D.base==null?null:D.base,_t:Math.max(D._t||0,rm._t||0),at:JSON.stringify(D.at)});
    const by={};D.log.forEach(x=>{(by[x.d]=by[x.d]||[]).push(x)});let grew=false;
    for(const d of Object.keys(by)){if(pushed.get(d)===by[d].length)continue;
      let rl=[];try{const s=await getDoc(doc(db,'enBook',ME,'days',d));rl=s.exists()?(s.data().log||[]):[]}catch(e){}
      const m=mergeLogs(by[d],rl);if(m.length>by[d].length)grew=true;
      await setDoc(doc(db,'enBook',ME,'days',d),{log:m});pushed.set(d,m.length);by[d]=m}
    if(grew){const all=Object.keys(by).sort().flatMap(d=>by[d]);D.log.splice(0,D.log.length,...mergeLogs(D.log,all));D.wd=wdOf(D.log)}
    try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}}catch(e){}
  pushing=false;if(again){again=false;push()}}
/* 🎤 문장 읽기 점수(엄마 12/4 「녹음은 그림책앱에서」): 독서클럽과 같은 서버 pron 함수(Azure 발음 평가).
   sihun/data/pron/{날짜-임의} 에 {at,ref,app,audio} → 서버가 같은 문서에 res(점수)를 채우고 소리는 지워요(소리 파일 저장 안 함) */
window.__pron=(audio,refText)=>new Promise(async res=>{const U=await FB;if(!U||!CUR)return res({err:'off'});
  const d0=new Date(),at=d0.getFullYear()+'-'+String(d0.getMonth()+1).padStart(2,'0')+'-'+String(d0.getDate()).padStart(2,'0');
  const r=doc(db,'sihun/data/pron/'+at+'-'+Math.random().toString(36).slice(2,10));try{await setDoc(r,{at,ref:refText,app:'enbook',audio})}catch(e){return res({err:'save'})}
  let off=()=>{};const t=setTimeout(()=>{off();res({err:'timeout'})},40000);
  off=onSnapshot(r,s=>{let x=s.data();if(x&&typeof x._j==='string')x=JSON.parse(x._j);if(x&&x.res){clearTimeout(t);off();res(x.res)}},()=>{})});
/* ✍ ④ 내 문장 쓰기 획(엄마 12/7 「앱에도 종이에도」): enBook/{시훈}/ink/{책} */
window.__ebInk=async(id,o)=>{if(IS_TRY)return;const U=await FB;if(!U||!CUR)return;try{await setDoc(doc(db,'enBook',ME,'ink',id),{l:JSON.stringify(o.l),d:!!o.d,t:o.t})}catch(e){}};
window.__ebPush=()=>{if(IS_TRY)return;clearTimeout(timer);timer=setTimeout(()=>{timer=null;push()},1500)};
/* 엄마 12/7 「독서클럽에서 넘어가서 했는데 기록 없음」: 앱을 닫거나 다른 앱·화면으로 가면 1.5초 기다리지 않고 바로 올려요 */
const flushNow=()=>{if(timer){clearTimeout(timer);timer=null;push()}};addEventListener('pagehide',flushNow);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushNow()});
let syncTry=0;
async function startSync(u){
  /* 엄마 12/6: 폰·엄마 계정으로 해도 늘 시훈 기록(단어앱·독서앱과 같게). 엄마 확인은 👀 미리보기(기록 안 남음) */
  const id='s-'+SIHUN;
  /* 처음 서버 읽기가 안 되면(인터넷이 잠깐 끊김 등) 그날 기록이 하나도 안 올라가던 것 → 다시 시도해요 */
  let r;try{r=await readRemote(id)}catch(e){syncTry=(syncTry||0)+1;if(syncTry<20)setTimeout(()=>{if(!ME)startSync(u)},Math.min(30000,3000*syncTry));return}
  const r0=r.log.slice();
  /* 예전에 폰·다른 계정으로 한 기록(enBook/{uid})도 시훈 기록에 합쳐요(지우지 않음) */
  try{if(u.uid){const o=await readRemote(u.uid);if(o.log.length){r.log=mergeLogs(r.log,o.log);Object.keys(o.at||{}).forEach(k=>{if(!r.at[k]||(o.at[k].t||0)>(r.at[k].t||0))r.at[k]=o.at[k]})}}}catch(e){}
  try{const t=await getDoc(doc(db,'enTerms','s-'+SIHUN));const v=t.exists()&&t.data().ok90&&t.data().ok90.l3;if(v)localStorage.setItem('eb:fx3',v);else localStorage.removeItem('eb:fx3')}catch(e){}
  ME=id;const L=window.EBDB||readLocal();
  const by={};r0.forEach(x=>{by[x.d]=(by[x.d]||0)+1});Object.keys(by).forEach(d=>pushed.set(d,by[d]));
  apply({log:mergeLogs(L.log||[],r.log),lv:r.lv,base:r.base,_t:r._t,at:r.at});try{window.__ebResume&&window.__ebResume()}catch(e){}try{window.__ebToc&&window.__ebToc()}catch(e){}push()}

/* ── 엄마 보기(#mom): 책을 고르지 않고 전체 기록 ── */
const LIST=window.EB_LIST||[];const titleOf=id=>{const x=LIST.find(y=>y.id===id);const b=id.replace(/^e/,'');
  return (b.startsWith('my')?(/^my[wl]/.test(b)?({s:'과학 ',p:'LA+ ',m:'수학 ',a:'LA '}[b[3]]||'')+(b[2]==='l'?'선생님 말 ':'단어 ')+(m=>+m[1]>=90?'주차 모름':(+m[1])+'주차'+(m[2]?' '+(m[2].charCodeAt(0)-96):''))(b.match(/(\d{2})([a-z]?)$/)):/^my[pmsh]?\d{4}$/.test(b)?({p:'LA+ ',m:'수학 ',s:'과학 ',h:'사회 '}[b.slice(2,-4)]||'')+(+b.slice(-4,-2))+'주차 '+(+b.slice(-2)):'씽커블 '+(+b.replace(/\D/g,''))):(b.startsWith('sci')?'과학 ':'역사 ')+b.replace(/\D/g,''))+(x?' '+x.t:'')};
const wpmOf=lv=>Math.round(60*Math.pow(1.1,lv));
const shell=h=>{document.getElementById('app').innerHTML='<div class="mom" style="max-width:980px;margin:24px auto;padding:22px;background:#fff;border:2px solid #dbe4f2;border-radius:18px">'+h+'</div>'};
async function pinOk(v){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('math-notebook:'+v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')===PIN_HASH}catch(e){return false}}
function pinPage(){shell('<div style="text-align:center"><div class="big-q">엄마 비밀번호</div><input class="pin" id="pin" type="password" inputmode="numeric"><div style="color:#b5452b;min-height:26px" id="pm"></div><button class="b p" id="pk" style="font-size:20px;padding:10px 26px;border-radius:12px;background:#2f5fa3;color:#fff">열기</button></div>');
  const p=document.getElementById('pin');p.focus();const go=async()=>{if(await pinOk(p.value)){sessionStorage.setItem('enbook:mom','1');momPage()}else document.getElementById('pm').textContent='번호가 달라요.'};
  document.getElementById('pk').onclick=go;p.onkeydown=e=>{if(e.key==='Enter')go()}}
function report(D,src){const log=(D.log||[]).filter(r=>!r.id||/^emy/.test(r.id)===(window.EB_ONLY==='my')),wd=wdOf(log);
  const rows={};log.forEach(r=>{const k=r.d+' '+r.id;const o=rows[k]=rows[k]||{d:r.d,id:r.id,f1:'',f2:'',w:[0,0],a:[0,0],q:[0,0],rec:0,end:0,pr:[],ev:[0,0],qf:{},em:[],np:[0,0]};
    if(r.k==='follow1')o.f1=r.wpm+(r.ok?' ✓':' 놓침');if(r.k==='follow2')o.f2=r.wpm+(r.ok?' ✓':' 놓침');if(r.k==='word'){o.w[1]++;if(r.first)o.w[0]++}
    if(r.k==='q'||r.k==='np')o.qf[r.n]=!!r.first;if(r.k==='np'){o.np[1]++;if(r.first)o.np[0]++}if(r.k==='ev'){o.ev[1]++;if(r.first)o.ev[0]++;else o.em.push(r.n)}
    if(r.k==='q'){o.q[1]++;if(r.first)o.q[0]++}if(['pos','form','role','glc','dx'].includes(r.k)){o.a[1]++;if(r.first)o.a[0]++}if(r.k==='rec'||r.k==='read')o.rec++;if(r.k==='end')o.end=1;if(r.k==='pron'&&r.pron!=null)o.pr.push(r)});
  const prTxt=o=>{if(!o.pr.length)return '-';const L=Object.values(Object.fromEntries(o.pr.map(x=>[x.n,x])));const av=k=>{const v=L.map(x=>x[k]).filter(x=>x!=null);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):'-'};const T=L.filter(x=>x.sec>0&&x.w),sw=T.reduce((a,x)=>a+x.w,0),ss=T.reduce((a,x)=>a+x.sec,0);return L.length+'문장 · 발음 '+av('pron')+' (정확 '+av('acc')+' · 유창 '+av('flu')+' · 강세억양 '+av('pros')+')'+(ss?' · 읽기 빠르기 '+Math.round(sw/ss*60)+'단어/분':'')};
  const doneIds=new Set(log.filter(r=>r.k==='end'||r.k==='q').map(r=>r.id.replace(/^e/,'')));
  const miss=Object.entries(wd).map(([w,r])=>[w,r.quiz.filter(x=>!x[1]).length+r.write.filter(x=>!x[1]).length]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,12);
  const ks=Object.keys(rows).sort().reverse();
  return '<div class="big-q" style="color:#2f5fa3">📚 '+(window.EB_ONLY==='my'?'씽커블 예습':'오냥이 영어 독해')+' · 엄마 보기</div><div class="lbl" style="color:#5d6b85">'+src+'</div>'+
   '<p>문제까지 한 글: <b>'+doneIds.size+'</b>편'+(window.EB_ONLY==='my'?'':' / 100')+'</p>'+
   '<p>처음 혼자 읽은 빠르기: '+(D.base?'분당 '+D.base+'단어':'아직 안 잼')+' · 따라 읽기 단계 '+(D.lv||0)+' (분당 '+wpmOf(D.lv||0)+'단어)</p>'+
   (window.EB_ONLY==='my'?gr1Txt(log)+gr2Txt(log):'')+bwTxt(log)+mwTxt(log)+(()=>{const k=log.filter(o=>o.k==='sk');return k.length?'<p>⓪ 오늘의 기술(핵심 말·선생님 말·기술 확인): 처음 맞힘 <b>'+k.filter(o=>o.first).length+'</b> / '+k.length+'</p>':''})()+'<p>단어 기록: '+Object.keys(wd).length+'개'+(miss.length?' · 자주 틀린 단어: '+miss.map(x=>esc(x[0])+'('+x[1]+')').join(', '):'')+'</p>'+
   '<div style="overflow-x:auto"><table><tr><th>날짜</th><th>글</th><th>따라 읽기 1차</th><th>한 번 더</th><th>단어 처음 맞힘</th><th>직독직해·구문 분석 처음 맞힘</th><th>문제 처음 맞힘 (🧠 기억)</th><th>문장 읽기 점수(평균)</th><th>전체 낭독</th></tr>'+
   ks.map(k=>{const o=rows[k];return '<tr><td>'+esc(o.d)+'</td><td>'+esc(titleOf(o.id))+'</td><td>'+esc(o.f1||'-')+'</td><td>'+esc(o.f2||'-')+'</td><td>'+o.w[0]+' / '+o.w[1]+'</td><td>'+o.a[0]+' / '+o.a[1]+'</td><td>'+o.q[0]+' / '+o.q[1]+evTxt(o)+'</td><td>'+prTxt(o)+'</td><td>'+(o.rec?o.rec+'번':'-')+'</td></tr>'}).join('')+'</table></div>'+
   (ks.length?'':'<p style="color:#5d6b85">아직 기록이 없어요.</p>')+'<p style="color:#5d6b85;font-size:15px">따라 읽기 숫자는 분당 단어 수예요. 문장 읽기 점수는 100점 만점(Azure 발음 평가), 문장마다 마지막 점수예요. 빠르기 단계를 바꾸려면 글 하나를 열고 🔒를 눌러요.</p>'+
   '<div id="lg"></div><p><a href="./" style="color:#2f5fa3">📚 목차로</a></p>'}
/* 🔎 근거 표시(12/12): 근거를 처음에 찾은 수 · 답은 처음에 맞혔는데 근거는 처음에 못 찾은 문제 = 찍었을 수도 */
function evTxt(o){if(!o.ev[1])return '';const g=o.em.filter(n=>o.qf[n]).length;return '<br><span style="font-size:14px">📖 글 보고 '+o.np[0]+' / '+o.np[1]+' · 🔎 근거 '+o.ev[0]+' / '+o.ev[1]+(g?' · <b style="color:#b5452b">⚠ 찍었을 수도 '+g+'</b>':'')+'</span>'}
/* 씽커블 수준 이야기(emyWWNN): 최근 14일 첫 시도 정답률 — 2주 뒤 60% 밑이면 이야기를 쉽게(엄마 12/15) */
function gr2Txt(log){const t0=new Date(Date.now()-14*864e5).toISOString().slice(0,10);const L=log.filter(r=>/^emy[pmsh]?\d{4}$/.test(r.id||'')&&r.d>=t0);
  const rate=ks=>{const x=L.filter(r=>ks.includes(r.k));return x.length?[x.filter(r=>r.first).length,x.length]:null};const A=rate(['glko','pos','form','role','glc','dx']),T=rate(['tr']),Q=rate(['np']),W=rate(['word']);
  const f=(n,v)=>v?n+' <b>'+Math.round(100*v[0]/v[1])+'%</b> ('+v[0]+' / '+v[1]+')':n+' -';const all=[A,Q].filter(Boolean),s0=all.reduce((a,v)=>a+v[0],0),s1=all.reduce((a,v)=>a+v[1],0);
  return '<p style="background:#eef3fb;padding:10px 14px;border-radius:12px">🎯 씽커블 수준 이야기 · 최근 14일 첫 시도 정답률<br>'+f('단어',W)+' · '+f('직독직해',A)+' · '+f('보기 해석',T)+' · '+f('퀴즈식',Q)+(s1?'<br>직독직해+퀴즈 합쳐서 <b>'+Math.round(100*s0/s1)+'%</b> — 60% 밑이 2주 이어지면 이야기를 더 쉽게 해요':'')+'</p>'}
/* 엄마 12/16 GR1만: 예습 단어(emyw*)·선생님 말 듣기(emyl*) 최근 14일 첫 시도 정답률 + 한 묶음 */
function gr1Txt(log){const t0=new Date(Date.now()-14*864e5).toISOString().slice(0,10);const L=log.filter(r=>/^emy[wl]/.test(r.id||'')&&r.d>=t0);
  const rate=(ks,re)=>{const x=L.filter(r=>ks.includes(r.k)&&re.test(r.id));return x.length?[x.filter(r=>r.first).length,x.length]:null};
  const f=(n,v)=>v?n+' <b>'+Math.round(100*v[0]/v[1])+'%</b> ('+v[0]+' / '+v[1]+')':n+' -';const ids=[...new Set(L.map(r=>r.id))];
  const miss=L.filter(r=>r.k==='word'&&r.first===false&&r.w).map(r=>r.w);
  return '<p style="background:#eef3fb;padding:10px 14px;border-radius:12px">🎯 씽커블 GR1 예습 · 최근 14일 첫 시도 정답률<br>'+f('예습 단어',rate(['word'],/^emyw/))+' · '+f('🎧 선생님 말 듣기',rate(['sk'],/^emyl/))+'<br>한 묶음: '+(ids.length?ids.map(i=>esc(titleOf(i))).join(', '):'아직 없음')+(miss.length?'<br><span style="font-size:15px">처음에 틀린 단어: '+esc([...new Set(miss)].slice(0,40).join(', '))+'</span>':'')+'</p>'}
/* 주요 문장 쓰기 단계: app.js mwCalc와 같은 셈(같은 단계 최근 12문장 중 10 맞으면 +1, 최근 6문장 중 4 틀리면 -1) */
function mwTxt(log){let lv=1,h=[],n=0,ok=0;const seen=new Set();log.forEach(o=>{if(o.k!=='memow')return;const key=o.d+'|'+o.id+'|'+o.n;if(seen.has(key))return;seen.add(key);n++;if(o.ok)ok++;
  h.push(!!o.ok);const t12=h.slice(-12),t6=h.slice(-6);if(lv<3&&t12.length>=12&&t12.filter(x=>x).length>=10){lv++;h=[]}else if(lv>1&&t6.length>=6&&t6.filter(x=>!x).length>=4){lv--;h=[]}});
  return '<p>주요 문장 쓰기: 지금 <b>'+lv+'단계</b>('+['','빈칸 1~2개','빈칸 절반','통째 쓰기'][lv]+') · 처음에 맞게 쓴 문장 '+ok+' / '+n+' <span style="font-size:15px;color:#5d6b85">(이 단계에서 최근 12문장 중 10문장 맞으면 저절로 올라가요)</span></p>'}
/* 기본 단어: app.js bwState와 같은 셈(처음 한 번에 맞히면 2, 다른 날 맞히면 +1, 틀리면 0, 3이면 졸업) */
function bwTxt(log){const st={};log.forEach(o=>{if(o.k!=='bw')return;const r=st[o.b]=st[o.b]||{c:0,n:0,days:{},miss:0};if(r.days[o.d])return;r.days[o.d]=1;r.n++;if(o.ok)r.c+=r.n===1?2:1;else{r.c=0;r.miss++}});
  const E=Object.entries(st);if(!E.length)return '<p>기본 단어: 아직 기록 없음</p>';const done=E.filter(x=>x[1].c>=3),learn=E.filter(x=>x[1].c<3).sort((a,b)=>b[1].miss-a[1].miss);
  return '<p>기본 단어(여러 글에 자주 나오는 말): 물어본 '+E.length+'개 · 졸업 '+done.length+'개 · 익히는 중 '+learn.length+'개'+(learn.length?'<br><span style="font-size:15px">익히는 중: '+learn.slice(0,40).map(x=>esc(x[0])+(x[1].miss?'('+x[1].miss+')':'')).join(', ')+'</span>':'')+'</p>'}
let momUser=null;
async function momPage(){if(sessionStorage.getItem('enbook:mom')!=='1'){pinPage();return}
  if(!momUser)return;/* 로그인은 lock.js가 먼저 받아요 */
  shell('<p>기록을 불러오는 중이에요…</p>');
  try{const r=await readRemote('s-'+SIHUN);shell(report(r,'시훈 기록(가족 서버, 모든 기기 합친 것)'))}
  catch(e){shell('<p>서버 기록을 못 읽었어요('+esc(e.code||'')+'). 인터넷을 확인하고 다시 열어 주세요.</p>')}}

FB.then(U=>{if(!U)return;U.onAuthStateChanged(auth,u=>{CUR=u||null;if(IS_MOM){if(u&&!momUser){momUser=u;momPage()}return}if(u&&!ME&&!IS_TRY)startSync(u)})});
