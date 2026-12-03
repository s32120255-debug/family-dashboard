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
  const a=document.createElement('script');a.src=APP+'?v='+(window.EB_ENC.v||1);document.body.appendChild(a)}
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
function toc(){const g=k=>LIST.filter(x=>x.id.startsWith(k));const row=x=>'<a href="?p='+x.id+'" style="display:block;text-align:left;padding:12px 16px;margin:8px 0;border:1.5px solid #d6dfee;border-radius:12px;color:#1d2a44;text-decoration:none;font-size:19px"><b style="color:#2f5fa3;font-family:\'Do Hyeon\',sans-serif;font-weight:400;margin-right:8px">'+(x.id.startsWith('sci')?'과학 ':'역사 ')+x.id.replace(/\D/g,'')+'</b>'+x.t+'</a>';
  box('<div style="font-size:40px">📚</div><h2 style="color:#2f5fa3;font-family:\'Do Hyeon\',sans-serif;font-size:28px;margin:6px 0 14px">영어 그림책</h2>'+(g('sci').length?'<div style="text-align:left;color:#5d6b85;margin-top:6px">과학</div>'+g('sci').map(row).join(''):'')+(g('his').length?'<div style="text-align:left;color:#5d6b85;margin-top:14px">역사</div>'+g('his').map(row).join(''):''))}
if(!ID){toc();return}
(async()=>{try{await load('p/art.js?v='+(window.EB_V||1));await load('p/'+ID+'.enc.js?v='+(window.EB_V||1))}catch(e){box('<div>글을 못 불러왔어요. 인터넷을 확인하고 다시 열어 주세요.</div>');return}
let k=null;try{k=localStorage.getItem('historyMap:key')}catch(e){}
  const src=k&&await openWith(k);if(src){run(src);return}viaLogin()})();
})();
