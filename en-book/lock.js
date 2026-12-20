/* 🔒 영어 그림책 글(원문에 가깝게 쓴 영어·해석·그림)은 공개 저장소에 잠긴 채로만 있어요(엄마 12/3 「잠가서 올리기」).
   열쇠는 세계사 생각 지도와 같아요(가족 DB historyKey/main). 가족 구글 계정으로 꼭 로그인해야 열려요. */
(function(){
const ME=document.currentScript,APP=ME.dataset.app;
/* 씽커블 예습(엄마 12/15 「씽커블은 별도로 프로그램」): ../prep/ 이 이 엔진을 data-only="my" data-base="../en-book/"로 불러요. 목차엔 씽커블 글(emy…)만 */
const ONLY=ME.dataset.only||'',BASE=ME.dataset.base||'',TT=ONLY==='my'?'씽커블 예습':'오냥이 영어 독해',ST=ONLY==='my'?'씽커블 수준 이야기 훈련':'구문 독해';window.EB_ONLY=ONLY;
const b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const box=h=>{let a=document.getElementById('app');if(!a){a=document.createElement('div');a.id='app';document.body.appendChild(a)}
  a.innerHTML='<div style="max-width:460px;margin:60px auto;padding:28px;text-align:center;background:#fff;border:2px solid #dbe4f2;border-radius:18px;font-family:\'Gowun Dodum\',sans-serif;color:#1d2a44">'+h+'</div>'};
async function openWith(raw){try{const E=window.EB_ENC,key=await crypto.subtle.importKey('raw',b64d(raw),'AES-GCM',false,['decrypt']);
  const src=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(E.iv)},key,b64d(E.ct)));
  try{localStorage.setItem('historyMap:key',raw)}catch(e){}return src}catch(e){return null}}
const QP=new URLSearchParams(location.search).get('p');
const LIST=window.EB_LIST||[];const ID=LIST.some(x=>x.id===QP)&&(/^emy/.test(QP||'')===(ONLY==='my'))?QP:null;
function load(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.body.appendChild(s)})}
function run(src){const s=document.createElement('script');s.textContent=src;document.body.appendChild(s);
  const a=document.createElement('script');a.src=APP+'?v='+(window.EB_V||1);document.body.appendChild(a)}
/* 로그인은 꼭 해요(엄마 12/4 「기기에만 남는 기능은 앞으로 금지」): 로그인해야 목차·글이 열리고, 기록은 가족 서버에 저장돼요(sync.js). */
async function login(next){
  let M;try{M=await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'),import('../config.js')])}catch(e){box('<div>인터넷 연결을 확인하고 다시 열어 주세요.</div>');return}
  const [A,{getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged},{getFirestore,doc,getDoc},{firebaseConfig}]=M;
  const app=A.getApps().length?A.getApp():A.initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app);
  let done=false;onAuthStateChanged(auth,u=>{if(u&&!done){done=true;next({db,doc,getDoc});return}if(u||done)return;
    box('<div style="font-size:44px">📖</div><h2 style="color:#2f5fa3;font-family:\'Do Hyeon\',sans-serif;font-size:28px;margin:8px 0">'+TT+'<div style="font-size:15px;color:#5d6b85;font-family:inherit">'+ST+'</div></h2><div style="margin-bottom:14px">가족 구글 계정으로 들어와요</div><button id="gl" style="font-size:20px;padding:12px 26px;border:0;border-radius:12px;background:#2f5fa3;color:#fff">구글로 로그인</button><div id="er" style="color:#b3261e;margin-top:12px"></div>');
    document.getElementById('gl').onclick=async()=>{const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
      try{await signInWithPopup(auth,p)}catch(e){document.getElementById('er').textContent='로그인이 안 됐어요 ('+(e.code||e.message)+')'}}})}
/* 단계(엄마 12/4): 1단계 = 독서클럽 쉬운 영어(id e…), 2단계 = 원문에 가까운 영어. 1단계 100편을 먼저 다 해요. */
/* 단계 없이 한 줄(엄마 12/4 「그냥 단계 없애자」): 과학 50·역사 50. 1단계(e…) 글은 목차에서 뺌(주소로는 열림) */
/* 엄마 12/5 「1단계 100편을 다 하고 2단계로」: 1단계 = 쉬운 판(e…, AR 1~2점대), 2단계 = 원래 판. 2단계는 1단계 100편을 다 끝내야 열려요(👀 미리보기는 열림) */
function toc(){let D={};try{D=JSON.parse(localStorage.getItem('enbook:v1'))||{}}catch(e){}
  const done=new Set((D.log||[]).filter(r=>r.k==='end').map(r=>r.id));
  /* 📥 씽커블 뜯어먹기(엄마 12/14): 엄마가 올린 씽커블 글(id emy…)은 쉬운 판 흐름 그대로, 3번째 칸에. 1단계 100편 세기에는 안 들어가요 */
  const MY=x=>x.id.startsWith('emy'),L1=LIST.filter(x=>x.id[0]==='e'&&!MY(x)),L2=LIST.filter(x=>x.id[0]!=='e'),L3=LIST.filter(x=>MY(x)&&/^emy[wl][spma]\d{2}[a-z]?$/.test(x.id)/* 엄마 12/16 「니가 만든 거 없애, GR1으로만, 단어만 우선」: Claude가 쓴 GR2 이야기(emyWWNN·emy[pmsh]WWNN)는 목록에서 뺌(주소로는 열림) */).sort((a,b)=>a.id<b.id?-1:1)/* 엄마 12/15 「지금까지 만든 지문 리셋」: 옛 씽커블 글(emy01~)은 목록에서 숨김(주소로는 열림). 새 글 emyWWNN = WW주차 NN번 */,n1=L1.filter(x=>done.has(x.id)).length,open2=TRYH||(L1.length>0&&n1>=L1.length);
  let lv=1;try{lv=+(sessionStorage.getItem('enbook:lv')||1)}catch(e){}if(lv===2&&!open2)lv=1;if(ONLY==='my')lv=3;else if(lv===3)lv=1;
  const row=x=>{const b=x.id.replace(/^e/,'');return '<a href="?p='+x.id+(TRYH?'#try':'')+'" style="display:block;text-align:left;padding:12px 16px;margin:8px 0;border:1.5px solid #d6dfee;border-radius:12px;color:#1d2a44;text-decoration:none;font-size:19px'+(done.has(x.id)?';background:#f3f7f1':'')+'"><b style="color:#2f5fa3;font-family:\'Do Hyeon\',sans-serif;font-weight:400;margin-right:8px">'+(b.startsWith('my')?(/^my[wl]/.test(b)?(m=>+m[1]>=90?'주차 모름':(+m[1])+'주차'+(m[2]?' '+(m[2].charCodeAt(0)-96):''))(b.match(/(\d{2})([a-z]?)$/)):/^my[pmsh]?\d{4}$/.test(b)?(+b.slice(-4,-2))+'주차 '+(+b.slice(-2)):'씽커블 '+(+b.replace(/\D/g,''))):(b.startsWith('sci')?'과학 ':'역사 ')+b.replace(/\D/g,''))+'</b>'+x.t+(done.has(x.id)?' <span style="color:#2d6a2d">✓</span>':'')+'</a>'};
  const tab=(n,t)=>'<button data-lv="'+n+'" style="flex:1;font-size:18px;padding:10px 6px;border-radius:12px;border:2px solid #2f5fa3;font-family:\'Do Hyeon\',sans-serif;'+(lv===n?'background:#2f5fa3;color:#fff':'background:#fff;color:#2f5fa3')+'">'+t+'</button>';
  const L=lv===1?L1:lv===3?L3:L2,g=k=>L.filter(x=>x.id.replace(/^e/,'').startsWith(k));
  box((TRYH?'<div style="background:#fdf0e3;color:#a0522d;border-radius:10px;padding:6px 10px;margin-bottom:8px">👀 미리보기 · 기록이 남지 않아요 · <a href="./" style="color:#a0522d">끝내기</a></div>':'')+'<div style="font-size:40px">📚</div><h2 style="color:#2f5fa3;font-family:\'Do Hyeon\',sans-serif;font-size:28px;margin:6px 0 14px">'+TT+'<div style="font-size:15px;color:#5d6b85;font-family:inherit">'+ST+'</div></h2>'
   +(ONLY==='my'?'':'<div style="display:flex;gap:8px;margin-bottom:6px">'+tab(1,'1단계 · 쉬운 판')+tab(2,(open2?'':'🔒 ')+'2단계 · 원래 판')+'</div>')
   +(lv===1?'<div style="color:#5d6b85;font-size:16px">1단계 100편을 다 하면 2단계가 열려요 ('+n1+' / '+L1.length+')</div>':'')
   +(L.length?'':'<div style="color:#5d6b85;margin:18px 0">아직 준비 중이에요</div>')
   +(lv===3?'<div style="color:#5d6b85;font-size:16px">씽커블 GR1 수업 전에 그 과목·주차 📚 예습 단어를 먼저 해요</div>'+(L3.length?[['wa','📚 예습 단어 · 영어 LA'],['wp','📚 예습 단어 · 영어 LA+'],['wm','📚 예습 단어 · 수학 Math'],['ws','📚 예습 단어 · 과학 Science'],['ls','🎧 선생님 말 듣기 · 과학 Science'],['','📖 이야기 · 영어 LA'],['p','📖 이야기 · 영어 LA+'],['m','📖 이야기 · 수학 Math'],['s','📖 이야기 · 과학 Science'],['h','📖 이야기 · 사회 Social Studies']].map(([c,n])=>{const g3=L3.filter(x=>(c[0]==='w'||c[0]==='l')?x.id.slice(3,5)===c:x.id.slice(3,-4)===c);return g3.length?'<div style="text-align:left;color:#2f5fa3;font-family:\'Do Hyeon\',sans-serif;font-size:20px;margin-top:14px">'+n+'</div>'+g3.map(row).join(''):''}).join(''):'<div style="color:#5d6b85;margin:18px 0">아직 준비 중이에요</div>'):'')+(g('sci').length?'<div style="text-align:left;color:#5d6b85;margin-top:10px">과학</div>'+g('sci').map(row).join(''):'')+(g('his').length?'<div style="text-align:left;color:#5d6b85;margin-top:14px">역사</div>'+g('his').map(row).join(''):''));
  document.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{const n=+b.dataset.lv;if(n===2&&!open2){alert('1단계 100편을 다 끝내면 열려요.');return}try{sessionStorage.setItem('enbook:lv',n)}catch(e){}toc()})}
/* 서버 기록을 받은 뒤 목차 ✓를 다시 그려요(다른 기기·주소에서 한 것도 보이게) */
window.__ebToc=()=>{if(!ID&&location.hash!=='#mom'&&!TRYH)toc()};
addEventListener('hashchange',()=>location.reload());
const TRYH=location.hash==='#try';
const PINH='ecc56166f1bb3c87380773626902cabde228817d55ed30b1cf51dc1188e953de';
async function pinOk(v){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('math-notebook:'+v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')===PINH}catch(e){return false}}
/* 👀 미리보기(#try): 엄마 번호를 넣으면 이 탭에서만 기록 없이 아무 책·아무 단계나 해 봐요 */
function tryGate(next){box('<div style="font-size:40px">👀</div><h2 style="color:#2f5fa3;font-family:\'Do Hyeon\',sans-serif;font-size:26px;margin:6px 0">'+TT+' 미리보기</h2><div style="margin-bottom:10px">엄마 비밀번호</div><input id="tp" type="password" inputmode="numeric" style="font-size:26px;padding:8px;border-radius:12px;border:1.5px solid #d6dfee;width:200px;text-align:center"><div id="tm" style="color:#b3261e;min-height:24px"></div><button id="tk" style="font-size:20px;padding:10px 26px;border:0;border-radius:12px;background:#2f5fa3;color:#fff">열기</button>');
  const p=document.getElementById('tp');p.focus();const go=async()=>{if(await pinOk(p.value)){sessionStorage.setItem('enbook:try','1');next()}else document.getElementById('tm').textContent='번호가 달라요.'};
  document.getElementById('tk').onclick=go;p.onkeydown=e=>{if(e.key==='Enter')go()}}
const tryOk=()=>{try{return sessionStorage.getItem('enbook:try')==='1'}catch(e){return false}};
login(async fb=>{
if(TRYH&&!tryOk()){tryGate(()=>location.reload());return}
if(!ID){if(location.hash==='#mom')return;/* 엄마 보기는 sync.js가 그려요 */toc();return}
try{await load(BASE+'p/art.js?v='+(window.EB_V||1));await load(BASE+'p/'+ID+'.enc.js?v='+(window.EB_V||1))}catch(e){box('<div>글을 못 불러왔어요. 인터넷을 확인하고 다시 열어 주세요.</div>');return}
let k=null;try{k=localStorage.getItem('historyMap:key')}catch(e){}
let src=k&&await openWith(k);if(src){run(src);return}
try{const r=await fb.getDoc(fb.doc(fb.db,'historyKey','main'));src=r.exists()&&await openWith(r.data().k)}catch(e){box('<div>이 계정은 아직 허용 안 됐어요.</div>');return}
if(src)run(src);else box('<div>열쇠가 아직 없어요. 세계사 지도를 먼저 한 번 열어 주세요.</div>')});
})();
