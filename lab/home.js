/* 학습랩 홈 버튼: 모든 앱 구석에 작은 🏠 하나. 누르면 학습랩(lab/)으로.
   <script src="../lab/home.js" defer></script>  · 위치 바꾸기: data-pos="tl|tr|bl|br" (기본 bl), data-y="70" = 가장자리에서 떨어진 px
   iframe 안(계단·리포트 속 화면)과 학습랩 자신에서는 안 나옴. */
(function(){
  try{if(window.top!==window)return}catch(e){return}
  var me=document.currentScript||document.querySelector('script[src*="lab/home.js"]');
  var url=new URL('./',me&&me.src?me.src:location.href).href;
  if(location.pathname.replace(/[^/]*$/,'')===new URL(url).pathname)return;
  var pos=(me&&me.getAttribute('data-pos'))||'bl',y=+((me&&me.getAttribute('data-y'))||10);
  function add(){
    if(document.getElementById('labHome'))return;
    var a=document.createElement('a');
    a.id='labHome';a.href=url;a.title='학습랩 홈';a.setAttribute('aria-label','학습랩 홈으로');
    a.textContent='🏠';
    var v=pos[0]==='t'?'top':'bottom',h=pos[1]==='r'?'right':'left';
    a.style.cssText='position:fixed;'+v+':calc('+y+'px + env(safe-area-inset-'+v+'));'+h+':10px;z-index:2147483000;'+
      'width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;'+
      'font-size:19px;line-height:1;text-decoration:none;background:rgba(255,255,255,.92);'+
      'border:1.5px solid #2f5fa3;box-shadow:0 1px 4px rgba(0,0,0,.18);opacity:.85;-webkit-tap-highlight-color:transparent';
    document.body.appendChild(a);
  }
  if(document.body)add();else document.addEventListener('DOMContentLoaded',add);
})();
