/* 📚 영어 그림책(엄마 12/5 「진짜 그림책만 있는 앱」, 카드 「읽기 + 듣기」).
   구문 독해 앱과 같은 책(잠긴 글·그림)을 그냥 읽어요. 한 쪽 = 그림 크게 + 그 그림의 영어 문장.
   문장을 누르면 원어민 소리, 🔊 이 쪽 듣기 = 쪽 전체, 해석은 가려 두고 눌러서 봐요. 문제·녹음 없음.
   기록: ES.ST.pb[책] = {at 쪽, done 날짜}, 로그 k:'pg'(쪽 넘김) 'ptap'(문장 듣기) 'pko'(해석 봄) 'pdone'. */
(function(){
const $=s=>document.querySelector(s),esc=ES.esc,ST=ES.ST,TRY=ES.TRY;
const QP=new URLSearchParams(location.search).get('p');
const today=ES.today();
ST.pb=ST.pb||{};
let EB=null,ID=null,PG=[];/* PG = 쪽마다 {pic, s:[문장 번호]} (0쪽 = 표지) */
const plain=m=>m.replace(/ \/ /g,' ');
function head(t){return '<div class="top"><h1>📚 '+esc(t)+'</h1><div class="chips">'+(TRY?'<span class="tryb">👀 미리보기 · 기록 안 남아요</span>':'')+
  '<a class="ic" href="./'+(TRY?'#try':'')+'" title="책장">🏠</a><a class="ic" href="#mom" title="엄마">🔒</a></div></div>'}
async function openBook(id){
  try{await ES.load('../en-book/p/art.js?v='+(window.EB_V||1));await ES.load('../en-book/p/'+id+'.enc.js?v='+(window.EB_V||1))}catch(e){ES.box('<div>책을 못 불러왔어요. 인터넷을 확인해 주세요.</div>');return false}
  if(!await ES.unlock(window.EB_ENC)){ES.box('<div>열쇠가 없어요. 오냥이 영어 독해를 한 번 열어 주세요.</div>');return false}
  EB=window.EB;ID=id;PG=[{cover:1}];
  EB.sents.forEach((x,i)=>{const k=EB.picOf&&EB.picOf[i];const last=PG[PG.length-1];if(last.k===k&&!last.cover)last.s.push(i);else PG.push({k,s:[i]})});
  return true}
const S={i:0,ko:false,end:false};
function keep(){if(TRY)return;ST.pb[ID]=Object.assign({},ST.pb[ID],{at:S.i,t:Date.now()});ES.save()}
function go(i){ES.hush();S.i=Math.max(0,Math.min(i,PG.length-1));S.ko=false;S.end=false;render();keep();scrollTo(0,0);if(!TRY&&S.i>0)ES.log({k:'pg',b:ID,n:S.i})}
function finish(){ES.hush();if(!TRY){ST.pb[ID]=Object.assign({},ST.pb[ID],{at:0,done:today,t:Date.now()});ES.log({k:'pdone',b:ID});ES.save()}S.end=true;render()}
let playing=0;
function playPage(){const P=PG[S.i];if(!P.s)return;const id=++playing;let k=0;
  const one=()=>{if(id!==playing||k>=P.s.length){mark(-1);return}const n=P.s[k++];mark(n);
    try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(plain(EB.sents[n].en));u.lang='en-US';u.rate=.85;
      const v=speechSynthesis.getVoices().find(v=>/en[-_]US/i.test(v.lang));if(v)u.voice=v;u.onend=()=>setTimeout(one,350);u.onerror=()=>mark(-1);speechSynthesis.speak(u)}catch(e){}};
  one()}
function mark(n){document.querySelectorAll('[data-n]').forEach(e=>e.classList.toggle('on',+e.dataset.n===n))}
function render(){
  if(S.end){$('#app').innerHTML=head(ES.titleOf(ID))+'<div class="main"><div class="card"><div class="wc"><div style="font-size:54px">🎉</div><div class="wko">다 읽었어요!</div><div class="lbl">'+esc(EB.cover?EB.cover.en:'')+'</div><div class="nav"><button class="b" id="again">처음부터 다시 보기</button><a class="b p" style="text-decoration:none" href="./'+(TRY?'#try':'')+'">책장으로</a></div></div></div></div>';
    $('#again').onclick=()=>go(0);return}
  const P=PG[S.i];let body;
  if(P.cover){const c=EB.cover||{};body='<div class="card pbc"><div class="pbt en">'+esc(c.en||'')+'</div><div class="lbl" style="font-size:20px">'+esc(EB.title||'')+'</div>'+(c.img?'<img class="pbci" src="'+c.img+'" alt="">':'')+'<div class="nav" style="justify-content:center"><button class="b p" id="nx">읽기 시작 ▶</button></div></div>'}
  else{const pic=EB.pics&&EB.pics[P.k];
    body='<div class="pic pbp">'+(pic?pic.s:'')+'</div><div class="card pbx"><div class="pbs">'+P.s.map(n=>'<div class="pbl" data-n="'+n+'"><div class="en">'+esc(plain(EB.sents[n].en))+'</div>'+(S.ko?'<div class="pbk">'+esc(EB.sents[n].ko||'')+'</div>':'')+'</div>').join('')+'</div>'+
     '<div class="nav"><button class="b" id="play">🔊 이 쪽 듣기</button><button class="b'+(S.ko?' on':'')+'" id="ko">'+(S.ko?'해석 가리기':'해석 보기')+'</button></div>'+
     '<div class="grow"></div><div class="nav"><button class="b" id="pv">◀</button><span class="lbl">'+S.i+' / '+(PG.length-1)+'</span><button class="b p r" id="nx">'+(S.i===PG.length-1?'다 읽었어요 ✓':'▶')+'</button></div></div>'}
  $('#app').innerHTML=head(ES.titleOf(ID))+'<div class="main pbm">'+body+'</div>';
  const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  on('#nx',()=>S.i===PG.length-1?finish():go(S.i+1));on('#pv',()=>go(S.i-1));
  on('#play',()=>{playPage();if(!TRY)ES.log({k:'ptap',b:ID,n:-S.i})});
  on('#ko',()=>{S.ko=!S.ko;render();if(S.ko&&!TRY)ES.log({k:'pko',b:ID,n:S.i})});
  document.querySelectorAll('[data-n]').forEach(e=>e.onclick=()=>{playing++;const n=+e.dataset.n;mark(n);ES.say(plain(EB.sents[n].en));if(!TRY)ES.log({k:'ptap',b:ID,n})})}
/* 책장(엄마 12/7 「그림책은 어려운 버전만? 쉬운 판도 넣자」): 위에 「쉬운 판 / 원래 판」 탭. 쉬운 판 = 구문 독해 1단계 책(EB_EASY), 과학 먼저·역사 뒤 */
function lvGet(){try{return sessionStorage.getItem('enpic:lv')||'e'}catch(e){return 'e'}}
function easyOrd(){const n=id=>parseInt(id.replace(/\D/g,''),10);const E=(window.EB_EASY||[]).slice();
  return E.filter(x=>x.startsWith('esci')).sort((a,b)=>n(a)-n(b)).concat(E.filter(x=>x.startsWith('ehis')).sort((a,b)=>n(a)-n(b)))}
function home(){const lv=lvGet(),ord=lv==='e'?easyOrd():(window.EB_MOM||ES.order());const nx=ord.find(id=>!(ST.pb[id]&&ST.pb[id].done));
  const row=id=>{const p=ST.pb[id]||{};return '<a href="?p='+id+(TRY?'#try':'')+'"'+(id===nx?' style="border-color:var(--b);border-width:2.5px"':'')+'><b>'+esc(ES.titleOf(id))+'</b>'+(p.done?' <span class="wok">✓ 다 읽음</span>':p.at?' <span class="lbl">· '+p.at+'쪽까지 읽음</span>':'')+'</a>'};
  const tab=(k,t)=>'<button class="b'+(lv===k?' p':'')+'" data-lv="'+k+'" style="flex:1">'+t+'</button>';
  $('#app').innerHTML=head('영어 그림책')+'<div class="main"><div class="card"><div class="nav" style="margin:0 0 8px">'+tab('e','쉬운 판')+tab('o','원래 판')+'</div><div class="lbl" style="font-size:19px">읽고 싶은 책을 골라요. 문장을 누르면 소리가 나와요.</div><div class="list">'+ord.map(row).join('')+'</div></div></div>';
  document.querySelectorAll('[data-lv]').forEach(x=>x.onclick=()=>{try{sessionStorage.setItem('enpic:lv',x.dataset.lv)}catch(e){}home()})}
/* 📊 엄마 리포트 */
async function momView(){let D;try{D=await ES.readAll(ES.SIHUN)}catch(e){ES.box('<div>기록을 못 읽었어요.</div>');return}
  const by={};(D.log||[]).forEach(r=>{if(!/^p(g|tap|ko|done)$/.test(r.k))return;const key=r.d+'|'+r.b;const o=by[key]=by[key]||{d:r.d,b:r.b,pg:new Set(),tap:0,ko:0,end:0,t0:r.t,t1:r.t};
    o.t0=Math.min(o.t0,r.t);o.t1=Math.max(o.t1,r.t);if(r.k==='pg')o.pg.add(r.n);if(r.k==='ptap')o.tap++;if(r.k==='pko')o.ko++;if(r.k==='pdone')o.end=1});
  const rows=Object.values(by).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:b.t1-a.t1);const pb=D.pb||{};
  $('#app').innerHTML='<div class="mom card" style="margin:20px auto;max-width:1000px"><h2 style="font:400 28px \'Do Hyeon\';color:var(--b);margin:0">📊 영어 그림책 리포트</h2>'+
   '<div style="font-size:19px;margin-top:8px">다 읽은 책 <b>'+Object.values(pb).filter(x=>x.done).length+'</b>권</div>'+
   '<h3>날짜별</h3><table><tr><th>날짜</th><th>책</th><th>넘겨 본 쪽</th><th>소리 들은 횟수</th><th>해석 본 횟수</th><th>다 읽음</th></tr>'+
   rows.map(o=>'<tr><td>'+o.d+'</td><td>'+esc(ES.titleOf(o.b))+'</td><td>'+o.pg.size+'</td><td>'+o.tap+'</td><td>'+o.ko+'</td><td>'+(o.end?'✓':'')+'</td></tr>').join('')+'</table>'+
   '<div class="nav"><a class="b" style="text-decoration:none" href="./">닫기</a></div></div>'}
(async()=>{await ES.login('영어 그림책');
  if(ES.MOMH){ES.pinGate('영어 그림책 리포트',momView);return}
  if(ES.TRYH&&!ES.TRY){ES.pinGate('영어 그림책 미리보기',()=>{sessionStorage.setItem('enstudy:try','1');location.reload()});return}
  await ES.sync();ST.pb=ST.pb||{};
  const id=QP&&(window.EB_LIST||[]).some(x=>x.id===QP)?QP:null;
  if(!id){home();return}
  if(!await openBook(id))return;const at=!TRY&&ST.pb[id]&&ST.pb[id].at;S.i=at&&at<PG.length?at:0;render()})();
window.__P={S,ST,render,go,PG:()=>PG};
})();
