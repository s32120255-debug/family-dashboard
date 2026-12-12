/* 영어 단어앱(en-word) · 영어 독서앱(en-read) 공통(엄마 12/5 「그림책보다 한 단계 낮게, 단어 → 직독직해 → 녹음 점수 → 독해」).
   - 로그인 필수(가족 구글 계정). 기록은 가족 Firebase enStudy/{사람} 에 저장(엄마 12/4 「기기에만 남는 기능 금지」).
   - 글·단어 카드는 잠긴 채로만 공개 저장소에 있어요(그림책과 같은 열쇠, 가족 DB historyKey/main).
   - #try = 👀 미리보기(엄마 번호, 기록 안 남음), #mom = 📊 리포트(엄마 번호). */
(function(){
const ES=window.ES={};
const SIHUN='83afd7e83abd2cf0',PINH='ecc56166f1bb3c87380773626902cabde228817d55ed30b1cf51dc1188e953de',LKEY='enstudy:v1';
const b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
ES.esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
ES.today=(d)=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
ES.addDays=(day,n)=>{const [y,m,d]=day.split('-').map(Number);return ES.today(new Date(y,m-1,d+n))};
ES.box=h=>{const a=document.getElementById('app');a.innerHTML='<div class="gate">'+h+'</div>'};
ES.load=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.body.appendChild(s)});
ES.TRYH=location.hash==='#try';ES.MOMH=location.hash==='#mom';
ES.TRY=ES.TRYH&&(()=>{try{return sessionStorage.getItem('enstudy:try')==='1'}catch(e){return false}})();
addEventListener('hashchange',()=>location.reload());
async function pinOk(v){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('math-notebook:'+v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')===PINH}catch(e){return false}}
ES.pinGate=(title,ok)=>{ES.box('<div style="font-size:40px">🔒</div><h2>'+ES.esc(title)+'</h2><div>엄마 비밀번호</div><input id="tp" class="pin" type="password" inputmode="numeric"><div id="tm" class="msg no" style="min-height:24px"></div><button class="b p" id="tk">확인</button>');
  const p=document.getElementById('tp');p.focus();const go=async()=>{if(await pinOk(p.value))ok();else document.getElementById('tm').textContent='번호가 달라요.'};
  document.getElementById('tk').onclick=go;p.onkeydown=e=>{if(e.key==='Enter')go()}};
const h16=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x)))).map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,16);

/* ── 로그인 + 열쇠 ── */
let F=null,ME=null,KEYRAW=null;
ES.login=(title)=>new Promise(async res=>{
  let M;try{M=await Promise.all([import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'),import('../config.js')])}catch(e){ES.box('<div>인터넷 연결을 확인하고 다시 열어 주세요.</div>');return}
  const [A,U,Fs,C]=M;const app=A.getApps().length?A.getApp():A.initializeApp(C.firebaseConfig),auth=U.getAuth(app),db=Fs.getFirestore(app);
  F={db,doc:Fs.doc,getDoc:Fs.getDoc,setDoc:Fs.setDoc,collection:Fs.collection,getDocs:Fs.getDocs,onSnapshot:Fs.onSnapshot};
  let done=false;U.onAuthStateChanged(auth,async u=>{if(u&&!done){done=true;
      /* 엄마 12/5: 단어는 폰, 독서는 태블릿 → 어느 기기·계정으로 들어와도 시훈 기록(엄마 확인은 👀 미리보기, 기록 안 남음) */
      ME='s-'+SIHUN;res(u);return}
    if(u||done)return;
    ES.box('<div style="font-size:44px">📖</div><h2>'+ES.esc(title)+'</h2><div style="margin-bottom:14px">가족 구글 계정으로 들어와요</div><button class="b p" id="gl">구글로 로그인</button><div id="er" class="msg no"></div>');
    document.getElementById('gl').onclick=async()=>{const p=new U.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});try{await U.signInWithPopup(auth,p)}catch(e){document.getElementById('er').textContent='로그인이 안 됐어요 ('+(e.code||e.message)+')'}}})});
async function openWith(raw,E){try{const key=await crypto.subtle.importKey('raw',b64d(raw),'AES-GCM',false,['decrypt']);
  const src=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(E.iv)},key,b64d(E.ct)));KEYRAW=raw;try{localStorage.setItem('historyMap:key',raw)}catch(e){}return src}catch(e){return null}}
/* 잠긴 파일 하나 열기: enc = {iv,ct}. 풀린 글(자바스크립트)을 실행해요 */
ES.unlock=async enc=>{let src=null;const k=KEYRAW||(()=>{try{return localStorage.getItem('historyMap:key')}catch(e){return null}})();
  if(k)src=await openWith(k,enc);
  if(!src){try{const r=await F.getDoc(F.doc(F.db,'historyKey','main'));if(r.exists())src=await openWith(r.data().k,enc)}catch(e){}}
  if(!src)return false;(0,eval)(src);return true};

/* ── 기록: enStudy/{사람} = {j: 상태(JSON), _t}, enStudy/{사람}/days/{날짜} = {log:[...]} ── */
const blank=()=>({w:{},books:{},rd:{},sess:{},log:[],_t:0});
ES.ST=(()=>{try{return Object.assign(blank(),JSON.parse(localStorage.getItem(LKEY))||{})}catch(e){return blank()}})();
if(ES.TRY)ES.ST=blank();
let timer=null,pushed=new Map();
function saveLocal(){if(ES.TRY)return;try{localStorage.setItem(LKEY,JSON.stringify(ES.ST))}catch(e){}}
ES.save=()=>{if(ES.TRY)return;ES.ST._t=Date.now();saveLocal();clearTimeout(timer);timer=setTimeout(push,1200)};
ES.log=o=>{if(ES.TRY)return;ES.ST.log.push(Object.assign({d:ES.today(),t:Date.now()},o));ES.save()};
async function push(){if(!ME||!F||ES.TRY)return;const S=ES.ST;
  try{const st=Object.assign({},S);delete st.log;await F.setDoc(F.doc(F.db,'enStudy',ME),{j:JSON.stringify(st),_t:S._t||0});
    const by={};S.log.forEach(x=>{(by[x.d]=by[x.d]||[]).push(x)});
    /* 엄마 12/6: 다른 기기에 열려 있던 앱이 그날 기록을 덮어쓰지 않게, 서버 것과 합쳐서 올려요 */
    for(const d of Object.keys(by)){if(pushed.get(d)===by[d].length)continue;let rl=[];try{const s=await F.getDoc(F.doc(F.db,'enStudy',ME,'days',d));rl=s.exists()?(s.data().log||[]):[]}catch(e){}
      const m=mergeLogs(by[d],rl);if(m.length>by[d].length){S.log=mergeLogs(S.log,rl);saveLocal()}await F.setDoc(F.doc(F.db,'enStudy',ME,'days',d),{log:m});pushed.set(d,m.length)}}catch(e){}}
addEventListener('pagehide',()=>{clearTimeout(timer);push()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){clearTimeout(timer);push()}});
function mergeLogs(a,b){const seen=new Set(a.map(x=>x.t+'|'+x.k+'|'+(x.c||x.n||'')));const out=a.slice();b.forEach(x=>{const k=x.t+'|'+x.k+'|'+(x.c||x.n||'');if(!seen.has(k)){seen.add(k);out.push(x)}});return out.sort((p,q)=>(p.t||0)-(q.t||0))}
ES.readAll=async id=>{const m=await F.getDoc(F.doc(F.db,'enStudy',id));const ds=await F.getDocs(F.collection(F.db,'enStudy',id,'days'));
  let log=[];ds.forEach(d=>{log=log.concat(d.data().log||[])});let st={};if(m.exists()){try{st=JSON.parse(m.data().j||'{}')}catch(e){}}return Object.assign(blank(),st,{log})};
/* 로그인 뒤: 서버 기록과 이 기기 기록 합치기(상태는 더 나중 것, 기록은 둘 다) */
ES.sync=async()=>{if(ES.TRY||!ME)return;let r;try{r=await ES.readAll(ME)}catch(e){return}
  const L=ES.ST;const log=mergeLogs(L.log||[],r.log||[]);const byd={};(r.log||[]).forEach(x=>{byd[x.d]=(byd[x.d]||0)+1});Object.keys(byd).forEach(d=>pushed.set(d,byd[d]));
  if((r._t||0)>(L._t||0)){const keep=log;Object.keys(ES.ST).forEach(k=>delete ES.ST[k]);Object.assign(ES.ST,blank(),r)}
  ES.ST.log=log;saveLocal();push()};
/* 엄마 설정(엄마 12/5 「독서앱은 요일을 정할 수 있어야」): enStudyCfg/main = {rdays:[0~6](0=일), _t} */
ES.DAYN=['일','월','화','수','목','금','토'];
ES.cfg=async()=>{try{const r=await F.getDoc(F.doc(F.db,'enStudyCfg','main'));return r.exists()?r.data():{}}catch(e){return {}}};
ES.setCfg=async o=>{await F.setDoc(F.doc(F.db,'enStudyCfg','main'),Object.assign({},o,{_t:Date.now()}))};
ES.me=()=>ME;ES.F=()=>F;ES.SIHUN='s-'+SIHUN;
/* 🎤 발음 점수: 그림책과 같은 서버 pron(Azure). 소리는 저장 안 함 */
ES.pron=(audio,refText,app)=>new Promise(async res=>{if(!F)return res({err:'off'});
  const at=ES.today(),r=F.doc(F.db,'sihun/data/pron/'+at+'-'+Math.random().toString(36).slice(2,10));
  try{await F.setDoc(r,{at,ref:refText,app:app||'enread',audio})}catch(e){return res({err:'save'})}
  let off=()=>{};const t=setTimeout(()=>{off();res({err:'timeout'})},40000);
  off=F.onSnapshot(r,s=>{let x=s.data();if(x&&typeof x._j==='string')x=JSON.parse(x._j);if(x&&x.res){clearTimeout(t);off();res(x.res)}},()=>{})});
/* 🔊 영어 소리(0.85배) */
let VOICE=null;const pickV=()=>{try{const v=speechSynthesis.getVoices().filter(x=>/^en(-|_)US/i.test(x.lang));VOICE=v.find(x=>/Google|Samantha|Natural/i.test(x.name))||v[0]||null}catch(e){}};
try{pickV();speechSynthesis.onvoiceschanged=pickV}catch(e){}
ES.say=(t,rate)=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';if(VOICE)u.voice=VOICE;u.rate=rate||.85;speechSynthesis.speak(u)}catch(e){}};
ES.hush=()=>{try{speechSynthesis.cancel()}catch(e){}};
ES.shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* 책 순서(목차) */
ES.order=()=>(window.EB_LIST||[]).map(x=>x.id).filter(id=>!/^e/.test(id));
ES.titleOf=id=>{const x=(window.EB_LIST||[]).find(y=>y.id===id),b=id.replace(/^e/,'');return (b.startsWith('sci')?'과학 ':'역사 ')+parseInt(b.replace(/\D/g,''),10)+(id!==b?' 쉬운 판':'')+(x?' · '+x.t:'')};
})();
