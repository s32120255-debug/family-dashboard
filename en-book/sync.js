/* 영어 그림책 기록을 가족 Firebase에 저장하고(엄마 12/4 학습랩 「거기도 리포트해놔」), #mom 으로 전체 기록을 보여 줘요.
   저장: enBook/{id} = {lv, base, _t}, enBook/{id}/days/{날짜} = {log:[그날 기록]}.
   id: 시훈 계정이나 태블릿이면 s-(시훈 해시 앞 16자리), 아니면 로그인한 계정 uid. 공개 저장소라 계정 이름은 적지 않아요.
   로그인이 안 돼 있으면 이 기기에만 저장돼요(예전과 같음). 낱말 기록(wd)은 기록(log)에서 다시 만들어요. */
/* Firebase는 나중에 불러와요: 인터넷이 안 돼도 엄마 보기(이 기기 기록)와 공부는 그대로 돼요 */
let doc,getDoc,setDoc,collection,getDocs,GoogleAuthProvider,signInWithPopup,auth,db;
const FB=Promise.all([import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'),import('../config.js')])
  .then(([A,U,F,C])=>{const app=A.initializeApp(C.firebaseConfig);auth=U.getAuth(app);db=F.getFirestore(app);({GoogleAuthProvider,signInWithPopup}=U);({doc,getDoc,setDoc,collection,getDocs}=F);return U}).catch(()=>null);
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
  let log=[];ds.forEach(d=>{log=log.concat((d.data().log)||[])});const mm=m.exists()?m.data():{};return{lv:mm.lv||0,base:mm.base,_t:mm._t||0,log}}

const IS_TRY=location.hash==='#try';
const IS_MOM=!new URLSearchParams(location.search).get('p')&&location.hash==='#mom';

/* ── 공부하는 기기: 합치고, 바뀔 때마다 올려요 ── */
let ME=null,pushed=new Map(),timer=null;
function apply(m){const D=window.EBDB;const tgt=D||readLocal();
  tgt.log.splice?tgt.log.splice(0,tgt.log.length,...m.log):(tgt.log=m.log);tgt.wd=wdOf(tgt.log);
  if((m._t||0)>(tgt._t||0)){tgt.lv=m.lv;if(m.base==null)delete tgt.base;else tgt.base=m.base;tgt._t=m._t}
  try{localStorage.setItem(KEY,JSON.stringify(tgt))}catch(e){}}
async function push(){if(!ME)return;const D=window.EBDB||readLocal();
  try{await setDoc(doc(db,'enBook',ME),{lv:D.lv||0,base:D.base==null?null:D.base,_t:D._t||0});
    const by={};D.log.forEach(x=>{(by[x.d]=by[x.d]||[]).push(x)});
    for(const d of Object.keys(by)){if(pushed.get(d)===by[d].length)continue;await setDoc(doc(db,'enBook',ME,'days',d),{log:by[d]});pushed.set(d,by[d].length)}}catch(e){}}
window.__ebPush=()=>{if(IS_TRY)return;clearTimeout(timer);timer=setTimeout(push,1500)};
async function startSync(u){
  const isS=(await h16('u-'+String(u.email||'').toLowerCase().replace(/[^a-z0-9]/g,'_')))===SIHUN;
  const TABLET=Math.min(screen.width||0,screen.height||0)>=600;
  const id=(isS||TABLET)?'s-'+SIHUN:u.uid;
  let r;try{r=await readRemote(id)}catch(e){return}
  ME=id;const L=window.EBDB||readLocal();
  const by={};r.log.forEach(x=>{by[x.d]=(by[x.d]||0)+1});Object.keys(by).forEach(d=>pushed.set(d,by[d]));
  apply({log:mergeLogs(L.log||[],r.log),lv:r.lv,base:r.base,_t:r._t});push()}

/* ── 엄마 보기(#mom): 책을 고르지 않고 전체 기록 ── */
const LIST=window.EB_LIST||[];const titleOf=id=>{const x=LIST.find(y=>y.id===id);const b=id.replace(/^e/,'');
  return (id[0]==='e'?'1단계 ':'2단계 ')+(b.startsWith('sci')?'과학 ':'역사 ')+b.replace(/\D/g,'')+(x?' '+x.t:'')};
const wpmOf=lv=>Math.round(60*Math.pow(1.1,lv));
const shell=h=>{document.getElementById('app').innerHTML='<div class="mom" style="max-width:980px;margin:24px auto;padding:22px;background:#fff;border:2px solid #dbe4f2;border-radius:18px">'+h+'</div>'};
async function pinOk(v){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('math-notebook:'+v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')===PIN_HASH}catch(e){return false}}
function pinPage(){shell('<div style="text-align:center"><div class="big-q">엄마 비밀번호</div><input class="pin" id="pin" type="password" inputmode="numeric"><div style="color:#b5452b;min-height:26px" id="pm"></div><button class="b p" id="pk" style="font-size:20px;padding:10px 26px;border-radius:12px;background:#2f5fa3;color:#fff">열기</button></div>');
  const p=document.getElementById('pin');p.focus();const go=async()=>{if(await pinOk(p.value)){sessionStorage.setItem('enbook:mom','1');momPage()}else document.getElementById('pm').textContent='번호가 달라요.'};
  document.getElementById('pk').onclick=go;p.onkeydown=e=>{if(e.key==='Enter')go()}}
function report(D,src){const log=D.log||[],wd=wdOf(log);
  const rows={};log.forEach(r=>{const k=r.d+' '+r.id;const o=rows[k]=rows[k]||{d:r.d,id:r.id,f1:'',f2:'',w:[0,0],a:[0,0],q:[0,0],rec:0,end:0};
    if(r.k==='follow1')o.f1=r.wpm+(r.ok?' ✓':' 놓침');if(r.k==='follow2')o.f2=r.wpm+(r.ok?' ✓':' 놓침');if(r.k==='word'){o.w[1]++;if(r.first)o.w[0]++}
    if(r.k==='q'){o.q[1]++;if(r.first)o.q[0]++}if(r.k==='pos'||r.k==='form'){o.a[1]++;if(r.first)o.a[0]++}if(r.k==='rec')o.rec++;if(r.k==='end')o.end=1});
  const doneIds=new Set(log.filter(r=>r.k==='end'||r.k==='q').map(r=>r.id));const n1=[...doneIds].filter(x=>x[0]==='e').length,n2=doneIds.size-n1;
  const miss=Object.entries(wd).map(([w,r])=>[w,r.quiz.filter(x=>!x[1]).length+r.write.filter(x=>!x[1]).length]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,12);
  const ks=Object.keys(rows).sort().reverse();
  return '<div class="big-q" style="color:#2f5fa3">📚 영어 그림책 · 엄마 보기</div><div class="lbl" style="color:#5d6b85">'+src+'</div>'+
   '<p>문제까지 한 글: 1단계 <b>'+n1+'</b>편 / 100 · 2단계 <b>'+n2+'</b>편 / 100</p>'+
   '<p>처음 혼자 읽은 빠르기: '+(D.base?'분당 '+D.base+'낱말':'아직 안 잼')+' · 따라 읽기 단계 '+(D.lv||0)+' (분당 '+wpmOf(D.lv||0)+'낱말)</p>'+
   '<p>낱말 기록: '+Object.keys(wd).length+'개'+(miss.length?' · 자주 틀린 낱말: '+miss.map(x=>esc(x[0])+'('+x[1]+')').join(', '):'')+'</p>'+
   '<div style="overflow-x:auto"><table><tr><th>날짜</th><th>글</th><th>따라 읽기 1차</th><th>한 번 더</th><th>단어 처음 맞힘</th><th>뜯어보기 처음 맞힘</th><th>문제 처음 맞힘</th><th>녹음</th></tr>'+
   ks.map(k=>{const o=rows[k];return '<tr><td>'+esc(o.d)+'</td><td>'+esc(titleOf(o.id))+'</td><td>'+esc(o.f1||'-')+'</td><td>'+esc(o.f2||'-')+'</td><td>'+o.w[0]+' / '+o.w[1]+'</td><td>'+o.a[0]+' / '+o.a[1]+'</td><td>'+o.q[0]+' / '+o.q[1]+'</td><td>'+(o.rec?o.rec+'번':'-')+'</td></tr>'}).join('')+'</table></div>'+
   (ks.length?'':'<p style="color:#5d6b85">아직 기록이 없어요.</p>')+'<p style="color:#5d6b85;font-size:15px">따라 읽기 숫자는 분당 낱말 수예요. 빠르기 단계를 바꾸려면 글 하나를 열고 🔒를 눌러요.</p>'+
   '<div id="lg"></div><p><a href="./" style="color:#2f5fa3">📚 목차로</a></p>'}
let momUser=null;
async function momPage(){if(sessionStorage.getItem('enbook:mom')!=='1'){pinPage();return}
  if(!momUser){shell(report(readLocal(),'이 기기 기록만 보여요. 구글로 로그인하면 시훈이가 공부한 모든 기기 기록이 보여요.'));
    const lg=document.getElementById('lg');lg.innerHTML='<button id="gl" style="font-size:18px;padding:10px 22px;border-radius:12px;background:#2f5fa3;color:#fff">구글로 로그인</button> <span id="er" style="color:#b5452b"></span>';
    document.getElementById('gl').onclick=async()=>{if(!auth){document.getElementById('er').textContent='인터넷 연결을 확인해 주세요.';return}const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});try{await signInWithPopup(auth,p)}catch(e){document.getElementById('er').textContent='로그인이 안 됐어요 ('+(e.code||e.message)+')'}};return}
  shell('<p>기록을 불러오는 중이에요…</p>');
  try{const r=await readRemote('s-'+SIHUN);shell(report(r,'시훈 기록(가족 서버, 모든 기기 합친 것)'))}
  catch(e){shell(report(readLocal(),'서버 기록을 못 읽었어요('+esc(e.code||'')+'). 이 기기 기록만 보여요.'))}}

if(IS_MOM)momPage();
FB.then(U=>{if(!U)return;U.onAuthStateChanged(auth,u=>{if(IS_MOM){if(u&&!momUser){momUser=u;momPage()}return}if(u&&!ME&&!IS_TRY)startSync(u)})});
