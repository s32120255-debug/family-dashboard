/* 🔒 영어 그림책 글(원문에 가깝게 쓴 영어·해석·그림)은 공개 저장소에 잠긴 채로만 있어요(엄마 12/3 「잠가서 올리기」).
   열쇠는 세계사 생각 지도와 같아요: 이 기기에서 세계사 지도·랜선 투어가 한 번 열렸으면 바로 열리고,
   아니면 가족 구글 계정으로 로그인하면 가족 DB(historyKey/main)에서 열쇠를 가져와요. */
(function(){
const ME=document.currentScript,APP=ME.dataset.app;
const b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const box=h=>{let a=document.getElementById('app');if(!a){a=document.createElement('div');a.id='app';document.body.appendChild(a)}
  a.innerHTML='<div style="max-width:460px;margin:60px auto;padding:28px;text-align:center;background:#fff;border:2px solid #dbe4f2;border-radius:18px;font-family:\'Gowun Dodum\',sans-serif;color:#1d2a44">'+h+'</div>'};
async function openWith(raw){try{const E=window.EB_ENC,key=await crypto.subtle.importKey('raw',b64d(raw),'AES-GCM',false,['decrypt']);
  const src=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(E.iv)},key,b64d(E.ct)));
  try{localStorage.setItem('historyMap:key',raw)}catch(e){}return src}catch(e){return null}}
const QP=new URLSearchParams(location.search).get('p');
const LIST=window.EB_LIST||[];const ID=LIST.some(x=>x.id===QP)?QP:null;
function load(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.body.appendChild(s)})}
function run(src){const s=document.createElement('script');s.textContent=src;document.body.appendChild(s);
  const a=document.createElement('script');a.src=APP+'?v='+(window.EB_V||1);document.body.appendChild(a)}
async function viaLogin(){box('<div style="font-size:44px">📖</div><h2 style="color:#2f5fa3;font-family:\'Do Hyeon\',sans-serif;font-size:28px;margin:8px 0">영어 그림책</h2><div style="margin-bottom:14px">가족 구글 계정으로 한 번만 들어와요</div><button id="gl" style="font-size:20px;padding:12px 26px;border:0;border-radius:12px;background:#2f5fa3;color:#fff">구글로 로그인</button><div id="er" style="color:#b3261e;margin-top:12px"></div>');
  let M;try{M=await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'),import('../config.js')])}catch(e){document.getElementById('er').textContent='인터넷 연결을 확인하고 다시 열어 주세요.';return}
  const [{initializeApp},{getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged},{getFirestore,doc,getDoc},{firebaseConfig}]=M;
  const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app);
  const tryKey=async()=>{try{const r=await getDoc(doc(db,'historyKey','main'));const src=r.exists()&&await openWith(r.data().k);
      if(src){run(src);return}document.getElementById('er').textContent='열쇠가 아직 없어요. 세계사 지도를 먼저 한 번 열어 주세요.'}
    catch(e){document.getElementById('er').textContent='이 계정은 아직 허용 안 됐어요.'}};
  let done=false;onAuthStateChanged(auth,u=>{if(u&&!done){done=true;tryKey()}});
  document.getElementById('gl').onclick=async()=>{const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
    try{await signInWithPopup(auth,p)}catch(e){document.getElementById('er').textContent='로그인이 안 됐어요 ('+(e.code||e.message)+')'}}}
/* 단계(엄마 12/4): 1단계 = 독서클럽 쉬운 영어(id e…), 2단계 = 원문에 가까운 영어. 1단계 100편을 먼저 다 해요. */
function toc(){const lvOf=x=>x.id[0]==='e'?1:2;let lv=1;try{lv=+localStorage.getItem('enbook:tocLv')||1}catch(e){}
  const row=x=>{const b=x.id.replace(/^e/,'');return '<a href="?p='+x.id+(TRYH?'#try':'')+'" style="display:block;text-align:left;padding:12px 16px;margin:8px 0;border:1.5px solid #d6dfee;border-radius:12px;color:#1d2a44;text-decoration:none;font-size:19px"><b style="color:#2f5fa3;font-family:\'Do Hyeon\',sans-serif;font-weight:400;margin-right:8px">'+(b.startsWith('sci')?'과학 ':'역사 ')+b.replace(/\D/g,'')+'</b>'+x.t+'</a>'};
  const tab=(n,t)=>'<button data-lv="'+n+'" style="flex:1;font-size:18px;padding:10px 6px;border-radius:12px;border:2px solid #2f5fa3;font-family:\'Do Hyeon\',sans-serif;'+(lv===n?'background:#2f5fa3;color:#fff':'background:#fff;color:#2f5fa3')+'">'+t+'</button>';
  const L=LIST.filter(x=>lvOf(x)===lv),g=k=>L.filter(x=>x.id.replace(/^e/,'').startsWith(k));
  box((TRYH?'<div style="background:#fdf0e3;color:#a0522d;border-radius:10px;padding:6px 10px;margin-bottom:8px">👀 미리보기 · 기록이 남지 않아요 · <a href="./" style="color:#a0522d">끝내기</a></div>':'')+'<div style="font-size:40px">📚</div><h2 style="color:#2f5fa3;font-family:\'Do Hyeon\',sans-serif;font-size:28px;margin:6px 0 14px">영어 그림책</h2>'
   +'<div style="display:flex;gap:8px;margin-bottom:6px">'+tab(1,'1단계 · 쉬운 글')+tab(2,'2단계 · 원문 글')+'</div>'
   +(L.length?'':'<div style="color:#5d6b85;margin:18px 0">아직 준비 중이에요</div>')
   +(g('sci').length?'<div style="text-align:left;color:#5d6b85;margin-top:10px">과학</div>'+g('sci').map(row).join(''):'')+(g('his').length?'<div style="text-align:left;color:#5d6b85;margin-top:14px">역사</div>'+g('his').map(row).join(''):''));
  document.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{try{localStorage.setItem('enbook:tocLv',b.dataset.lv)}catch(e){}toc()})}
addEventListener('hashchange',()=>location.reload());
const TRYH=location.hash==='#try';
const PINH='ecc56166f1bb3c87380773626902cabde228817d55ed30b1cf51dc1188e953de';
async function pinOk(v){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('math-notebook:'+v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')===PINH}catch(e){return false}}
/* 👀 미리보기(#try): 엄마 번호를 넣으면 이 탭에서만 기록 없이 아무 책·아무 단계나 해 봐요 */
function tryGate(next){box('<div style="font-size:40px">👀</div><h2 style="color:#2f5fa3;font-family:\'Do Hyeon\',sans-serif;font-size:26px;margin:6px 0">영어 그림책 미리보기</h2><div style="margin-bottom:10px">엄마 비밀번호</div><input id="tp" type="password" inputmode="numeric" style="font-size:26px;padding:8px;border-radius:12px;border:1.5px solid #d6dfee;width:200px;text-align:center"><div id="tm" style="color:#b3261e;min-height:24px"></div><button id="tk" style="font-size:20px;padding:10px 26px;border:0;border-radius:12px;background:#2f5fa3;color:#fff">열기</button>');
  const p=document.getElementById('tp');p.focus();const go=async()=>{if(await pinOk(p.value)){sessionStorage.setItem('enbook:try','1');next()}else document.getElementById('tm').textContent='번호가 달라요.'};
  document.getElementById('tk').onclick=go;p.onkeydown=e=>{if(e.key==='Enter')go()}}
const tryOk=()=>{try{return sessionStorage.getItem('enbook:try')==='1'}catch(e){return false}};
if(TRYH&&!tryOk()){tryGate(()=>location.reload());return}
if(!ID){if(location.hash==='#mom')return;/* 엄마 보기는 sync.js가 그려요 */toc();return}
(async()=>{try{await load('p/art.js?v='+(window.EB_V||1));await load('p/'+ID+'.enc.js?v='+(window.EB_V||1))}catch(e){box('<div>글을 못 불러왔어요. 인터넷을 확인하고 다시 열어 주세요.</div>');return}
let k=null;try{k=localStorage.getItem('historyMap:key')}catch(e){}
  const src=k&&await openWith(k);if(src){run(src);return}viaLogin()})();
})();
