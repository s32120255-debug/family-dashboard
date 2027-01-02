/* 🔒 잠긴 앱을 여는 작은 프로그램. tools/lock-site.mjs 가 배포할 때 각 화면 앞에 붙여요(원본 앱에는 없음).
   열쇠: 가족 구글 로그인 → 가족 DB historyKey/main → 여는 열쇠(WRAP)를 풀어 이 기기에 기억 → 이번 배포 열쇠(WRAP.ek)를 풀어요. */
(function(P,WRAP,CFG){
var LS='site:key',b64=function(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})};
/* AES-256 (앱 파일은 <script> 차례대로 바로 실행돼야 해서, 기다림 없는 CTR 방식) */
var S=new Uint8Array(256),T=[0,1,2,3].map(function(){return new Uint32Array(256)});
(function(){var p=1,q=1,i;do{p=p^(p<<1)^(p&128?0x11b:0);p&=255;q^=q<<1;q^=q<<2;q^=q<<4;q&=255;if(q&128)q^=9;
  var x=q^(q<<1|q>>7)^(q<<2|q>>6)^(q<<3|q>>5)^(q<<4|q>>4);S[p]=(x&255)^99}while(p!==1);S[0]=99;
  for(i=0;i<256;i++){var s=S[i],d=(s<<1)^(s&128?0x11b:0),t=((d<<24)|(s<<16)|(s<<8)|(d^s))>>>0;for(var k=0;k<4;k++){T[k][i]=t;t=(t>>>8|t<<24)>>>0}}})();
function expand(k){var w=new Uint32Array(60),i,r=1;for(i=0;i<8;i++)w[i]=(k[4*i]<<24|k[4*i+1]<<16|k[4*i+2]<<8|k[4*i+3])>>>0;
  var sw=function(t){return (S[t>>>24]<<24|S[t>>>16&255]<<16|S[t>>>8&255]<<8|S[t&255])>>>0};
  for(;i<60;i++){var t=w[i-1];if(i%8===0){t=sw((t<<8|t>>>24)>>>0)^(r<<24);r=(r<<1)^(r&128?0x11b:0)}else if(i%8===4)t=sw(t);w[i]=(w[i-8]^t)>>>0}return w}
function ctr(w,iv,d){var c=[0,4,8,12].map(function(o){return (iv[o]<<24|iv[o+1]<<16|iv[o+2]<<8|iv[o+3])>>>0}),n=d.length,out=new Uint8Array(n),A=T[0],B=T[1],C=T[2],D=T[3];
  for(var p=0;p<n;p+=16){var a=c[0]^w[0],b=c[1]^w[1],e=c[2]^w[2],f=c[3]^w[3],k=4,a2,b2,e2,f2;
    for(var r=1;r<14;r++){a2=A[a>>>24]^B[b>>>16&255]^C[e>>>8&255]^D[f&255]^w[k++];b2=A[b>>>24]^B[e>>>16&255]^C[f>>>8&255]^D[a&255]^w[k++];
      e2=A[e>>>24]^B[f>>>16&255]^C[a>>>8&255]^D[b&255]^w[k++];f2=A[f>>>24]^B[a>>>16&255]^C[b>>>8&255]^D[e&255]^w[k++];a=a2;b=b2;e=e2;f=f2}
    var L=[[a,b,e,f],[b,e,f,a],[e,f,a,b],[f,a,b,e]];
    for(var j=0;j<4;j++){var q=L[j],v=(S[q[0]>>>24]<<24|S[q[1]>>>16&255]<<16|S[q[2]>>>8&255]<<8|S[q[3]&255])^w[k+j];
      for(var z=0;z<4;z++){var o=p+4*j+z;if(o<n)out[o]=d[o]^(v>>>(24-8*z)&255)}}
    c[3]=(c[3]+1)>>>0;if(!c[3]){c[2]=(c[2]+1)>>>0;if(!c[2]){c[1]=(c[1]+1)>>>0;if(!c[1])c[0]=(c[0]+1)>>>0}}}
  return out}
var W=null,HEAD='SL1\n';
function plain(iv,ct){var t=new TextDecoder().decode(ctr(W,b64(iv),b64(ct)));if(t.slice(0,4)!==HEAD)throw Error('site-lock');return t.slice(4)}
async function gz(u){return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
async function gcm(raw,iv,ct){var k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(iv)},k,b64(ct)))}
var RAW=null,page=async function(p){return new TextDecoder().decode(await gz(await gcm(RAW,p.iv,p.ct)))};
var SL=window.__SL={
  /* <script src> 로 부른 잠긴 파일: 푼 글을 바로 실행 */
  js:function(iv,ct){var s;try{s=plain(iv,ct)}catch(x){/* 쓰는 사이 새로 배포돼 열쇠가 바뀜 → 한 번만 다시 열기 */
      var n=0;try{n=+sessionStorage.getItem('site:re')||0;if(Date.now()-n>60000){sessionStorage.setItem('site:re',Date.now());location.reload();return}}catch(y){}throw x}
    var e=document.createElement('script');e.textContent=s;(document.head||document.documentElement).appendChild(e);e.remove()},
  /* import 로 부른 잠긴 파일 */
  mod:function(iv,ct){return import(URL.createObjectURL(new Blob([plain(iv,ct)],{type:'text/javascript'})))}};
/* 앱이 다른 앱 글을 fetch로 읽을 때도 푼 글을 줘요 */
var of=window.__SLf||(window.__SLf=window.fetch);
window.fetch=async function(u,o){var r=await of.apply(window,arguments);
  try{var url=new URL(r.url||String(u),location.href);if(url.origin!==location.origin||!r.ok||!/\.js$|\.html$|\/$/.test(url.pathname)||(o&&o.method==='HEAD'))return r;
    var t=await r.clone().text(),m;
    if((m=t.match(/^\/\*SL1\*\/__SL\.js\("([^"]+)","([^"]+)"\)/)))t=plain(m[1],m[2]);
    else if((m=t.match(/<!--SL1 ([^ ]+) ([^ ]+) -->/)))t=await page({iv:m[1],ct:m[2]});else return r;
    return new Response(t,{status:200,headers:{'Content-Type':r.headers.get('Content-Type')||'text/plain'}})}catch(e){return r}};
async function open(k){var pk=await crypto.subtle.importKey('pkcs8',b64(k),{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
  RAW=new Uint8Array(await crypto.subtle.decrypt({name:'RSA-OAEP'},pk,b64(WRAP.ek)))}
async function use(k){await open(k);var h=await page(P);W=expand(RAW);
  /* 첫 화면 글자를 실제 앱 화면으로 바꿔요(주소·#은 그대로) */
  document.open();document.write(h);document.close()}
function box(h){var go=function(){document.body.innerHTML='<div style="max-width:460px;margin:60px auto;padding:28px;text-align:center;background:#fff;border:2px solid #c9d6e8;border-radius:18px;font:18px/1.6 \'Gowun Dodum\',\'Noto Sans KR\',sans-serif;color:#262a31">'+h+'</div>'};document.body?go():addEventListener('DOMContentLoaded',go)}
var BT='style="font:20px \'Do Hyeon\',sans-serif;padding:14px 26px;border:0;border-radius:14px;background:#2f5fa3;color:#fff;cursor:pointer"';
async function gate(){
  var M;try{var V='https://www.gstatic.com/firebasejs/10.14.1/firebase-';M=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'firestore.js'),import(CFG)])}
  catch(e){box('인터넷 연결을 확인하고 다시 열어 주세요.<p><button id="slr" '+BT+'>다시 열기</button></p>');setTimeout(function(){var b=document.getElementById('slr');if(b)b.onclick=function(){location.reload()}},0);return}
  var U=M[1],F=M[2],app=M[0].initializeApp(M[3].firebaseConfig),auth=U.getAuth(app),db=F.getFirestore(app),done=false;
  var ask=function(msg,other){box('<h2 style="color:#2f5fa3;margin:0 0 8px">'+document.title+'</h2><p>'+(msg||'가족 구글 계정으로 들어와요')+'</p><button id="slg" '+BT+'>'+(other?'다른 계정으로':'구글로 로그인')+'</button>');
    document.getElementById('slg').onclick=async function(){var p=new U.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});try{await U.signInWithPopup(auth,p)}catch(e){ask('로그인이 안 됐어요. 다시 눌러 주세요. ('+(e.code||e.message)+')')}}};
  U.onAuthStateChanged(auth,async function(u){if(done)return;if(!u){ask();return}
    try{var s=await F.getDoc(F.doc(db,'historyKey','main'));if(!s.exists())throw Error('no-key');
      var raw=await gcm(b64(s.data().k),WRAP.iv,WRAP.ct),k='';raw.forEach(function(c){k+=String.fromCharCode(c)});k=btoa(k);await open(k);await page(P);
      done=true;localStorage.setItem(LS,k);location.reload()}
    catch(e){if(e&&e.code==='permission-denied')ask('이 계정은 아직 허용 안 됐어요.',1);else ask('열쇠를 못 가져왔어요. 다시 눌러 주세요. ('+((e&&(e.code||e.message))||'')+')')}})}
var k=null;try{k=localStorage.getItem(LS)}catch(e){}
if(k)use(k).catch(function(){try{localStorage.removeItem(LS)}catch(e){}gate()});else gate();
})
