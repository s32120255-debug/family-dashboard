/* 🎯 9주차 시험 대비 (엄마 12/31 「9주차는 복습을 빡세게」) — 12/31~1/2 동안 오늘 국어 = 이것 하나.
   묶음 5개(📘 하나씩 배우기 → 핵심 한 장 → 6문제 → 틀린 것은 모양 바꿔 다시) → 📮 모의시험 20 → 🔁 틀린 것만.
   상태: 가족 Firebase kocornell/w9 (답마다 저장). 기록: results {type:'w9',part}, {type:'w9-day'}. 미리보기(HUBTRY)는 저장·기록 없음. */
window.KoW9=function(api){
const $=api.$,W=()=>window.KO_W9,DAYS=['2026-12-31','2027-01-01','2027-01-02'],MOCKDAY=DAYS[1],REDAY=DAYS[2];
let ST=null,LT=null,V={v:'home'};
const isTry=()=>!!window.HUBTRY,today=()=>api.today(),NUM='①②③④⑤';
const blank=()=>({v:1,u:{},mock:{a:{},i:0},re:null,day:''});
const plain=s=>String(s||'').replace(/<보기>/g,'〈보기〉').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function order(n,seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t=(t+Math.imul(t^(t>>>7),61|t))^t;const j=((t^(t>>>14))>>>0)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
/* 🛟 1/1 엄마 「잘못 누르니 다 날아감」: 문서를 통째로 덮어쓰지 않고, 저장할 때마다 서버 것과 합침(다른 기기·예전 화면이 지울 수 없음).
   BASE = 마지막으로 서버와 맞춘 내용. 내가 안 바꾼 칸은 서버 것을, 내가 바꾼 칸은 내 것을 씀. 한쪽에만 있는 답은 늘 남김. */
let BASE={};const cp=x=>x==null?x:JSON.parse(JSON.stringify(x)),J=JSON.stringify;
function mapMerge(l,b,v){l=l||{};b=b||{};Object.keys(v||{}).forEach(k=>{if(l[k]==null||J(l[k])===J(b[k]))l[k]=cp(v[k])});return l}
const mockMerge=(l,b,v)=>{b=b||{};if(!v)return l;if(!l)return cp(v);if(v.done)return Object.assign(l,cp(v));if(l.done)return l;l.a=mapMerge(l.a,b.a,v.a);if(l.i===b.i)l.i=v.i;if(v.chk)l.chk=1;return l};
const runMerge=(l,b,v)=>!v?l:!l?cp(v):v.done&&!l.done?Object.assign(l,cp(v)):J(l)===J(b)?Object.assign(l,cp(v)):l;
function merge(v){if(!v)return;const b=BASE||{};Object.keys(v.u||{}).forEach(id=>{const x=v.u[id],l=U(id),o=(b.u||{})[id]||{};
    ['a','b','la'].forEach(k=>l[k]=mapMerge(l[k],o[k],x[k]));if(x.done&&!l.done){l.done=x.done;l.ph='card'}else ['i','l','ph'].forEach(k=>{if(l[k]===o[k]||(o[k]===undefined&&(l[k]===0||l[k]==='ls')))l[k]=x[k]})});
  Object.keys(v).forEach(k=>{if(/^mock/.test(k))ST[k]=mockMerge(ST[k],b[k],v[k])});['re','rv'].forEach(k=>{const m=runMerge(ST[k],b[k],v[k]);if(m)ST[k]=m});if(!ST.day||ST.day<(v.day||''))ST.day=v.day||''}
async function pull(){const db=await api.db();const d=await db.doc('kocornell/w9').get();const v=d.exists?d.data():null;if(v){merge(v);BASE=cp(v)}return v}
async function load(){if(ST&&LT===isTry()){if(!isTry()){try{await pull()}catch(e){}}return}
  LT=isTry();V={v:'home'};ST=blank();BASE={};
  if(isTry()){try{const t=JSON.parse(sessionStorage.getItem(TK)||'null');if(t)ST=Object.assign(blank(),t)}catch(e){}return}
  try{await pull()}catch(e){ST=null;throw e}
  const b=buf();if(b){const sv=ST;ST=Object.assign(blank(),b);BASE={};merge(sv);BASE=cp(sv);save()}
  await rebuild()}
/* 결과 기록(results)에는 끝낸 묶음·모의시험의 답이 남음. 진행 문서에 없으면 그 기록으로 되살림 */
async function rebuild(){try{if(W().units.every(u=>U(u.id).done)&&ST.mock.done)return;
    const db=await api.db();const q=await db.collection('results').orderBy('at','desc').limit(150).get();let n=0;
    q.docs.map(d=>d.data()).filter(r=>r&&r.type==='w9').forEach(r=>{const day=dayOf(r.at);
      if(r.part==='mock'){const m=ST.mock;if(m.done)return;const a={};W().mock.forEach((_,j)=>a[j]=0);(r.miss||[]).forEach(x=>{const k=pickOf(W().mock[x.no-1],x.pick);a[x.no-1]=k>0?k:1});Object.assign(m,{a,i:0,done:day,score:r.score,nae:r.nae,su:r.su});n++;return}
      const u=unit(r.part);if(!u)return;const s=U(u.id);if(s.done)return;const LL=LS(u.id);LL.forEach((_,j)=>{if(!(s.la[j]&&s.la[j].ok!=null))s.la[j]={m:[],ok:1}});
      u.qs.forEach((p,i)=>{const x=(r.miss||[]).find(x=>x.q===plain(p[0].q)&&x.ans===plain(p[0].o[0]));if(x){const k=pickOf(p[0],x.pick);s.a[i]=k>0?k:1;s.b[i]=x.again?0:1}else s.a[i]=0});s.done=day;s.ph='card';s.i=0;n++});
    if(n)save()}catch(e){}}
const pickOf=(x,t)=>x?x.o.findIndex(o=>plain(o)===t):-1,dayOf=at=>{const d=new Date(at||Date.now());return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
/* 답마다 바로 서버로. 서버에 닿기 전에 앱이 꺼지거나 인터넷이 끊기면 마지막 것만 기기에 잠깐 두었다가 다음에 열 때 올리고 지움 */
const BK='kocornell:w9:buf',buf=()=>{try{return JSON.parse(localStorage.getItem(BK)||'null')}catch(e){return null}},unbuf=()=>{try{localStorage.removeItem(BK)}catch(e){}};let SN=0;
const TK='kocornell:w9:try';
/* 미리보기는 서버에 안 남기고, 이 창에서만 이어 보게 둠. 화면을 연 때와 미리보기 여부가 다르면 저장하지 않음(연습 답이 진짜 기록을 덮지 않게) */
function save(){if(LT!==isTry())return;if(isTry()){try{sessionStorage.setItem(TK,J(ST))}catch(e){}return}
  SN++;const c=cp(ST);c.at=new Date().toISOString();try{localStorage.setItem(BK,J(c))}catch(e){}push1()}
let BUSY=false,AGAIN=false;
async function push1(){if(BUSY){AGAIN=true;return}BUSY=true;
  try{do{AGAIN=false;const n=SN;const db=await api.db();await pull();const c=cp(ST);c.at=new Date().toISOString();BASE=cp(c);
      db.doc('kocornell/w9').set(c).then(()=>{if(n===SN){unbuf();warn('')}},bad)}while(AGAIN)}catch(e){bad()}finally{BUSY=false}}
const bad=()=>warn('저장이 안 됐어요. 인터넷을 확인해요. 다음 답을 누를 때 다시 저장해요.');
function warn(t){const e=$('#k9warn');if(e)e.textContent=t}
function tell(t){const e=$('#k9tell');if(e)e.textContent=t}
function rec(r){if(isTry())return;api.push(r);api.flush&&api.flush()}
const U=id=>ST.u[id]||(ST.u[id]={i:0,a:{},b:{},l:0,la:{},ph:'ls'});
const LS=id=>(window.KO_W9_LS||{})[id]||[];
const unit=id=>W().units.find(u=>u.id===id);
/* ---------- 틀린 것 모으기: 묶음에서 처음 틀린 것 + 모의시험에서 틀린 것 ---------- */
function wrongList(){const L=[];W().units.forEach(u=>{const s=ST.u[u.id];if(s)u.qs.forEach((p,i)=>{if(s.a[i]!=null&&s.a[i]!==0)L.push(['u',u.id,i,s.b[i]===0?0:1])})});
  if(ST.mock.done)W().mock.forEach((x,i)=>{if(ST.mock.a[i]!==0)L.push(['m','',i,0])});return L}
const getQ=e=>e[0]==='m'?W().mock[e[2]]:unit(e[1]).qs[e[2]][e[3]];
const due=()=>{const t=today();const L=W().units.filter(u=>u.day<=t&&!U(u.id).done).map(u=>u.id);if(t>=MOCKDAY&&!ST.mock.done)L.push('mock');if(t>=REDAY&&!(ST.re&&ST.re.done))L.push('re');return L};
function checkDay(){if(due().length||ST.day===today())return;ST.day=today();save();rec({type:'w9-day',date:today()})}
/* ---------- 그림 ---------- */
function graph(g){const X=q=>46+q*2.7,Y=p=>196-p/5000*170,P=[5000,4000,3000,2000,1000],D=[10,20,35,55,80],S=[80,55,35,20,10];
  const line=(a,c)=>`<polyline points="${P.map((p,i)=>X(a[i])+','+Y(p)).join(' ')}" fill="none" stroke="${c}" stroke-width="3"/>${P.map((p,i)=>`<circle cx="${X(a[i])}" cy="${Y(p)}" r="4" fill="${c}"/>`).join('')}`;
  let h='';P.forEach(p=>h+=`<line x1="46" x2="276" y1="${Y(p)}" y2="${Y(p)}" stroke="#dbe3ee"/><text x="41" y="${Y(p)+4}" text-anchor="end">${p.toLocaleString()}</text>`);
  [10,20,35,55,80].forEach(q=>h+=`<line y1="20" y2="196" x1="${X(q)}" x2="${X(q)}" stroke="#dbe3ee"/><text x="${X(q)}" y="212" text-anchor="middle">${q}</text>`);
  if(g==='slope'){h='';[3000,2000].forEach(p=>h+=`<line x1="46" x2="276" y1="${Y(p)}" y2="${Y(p)}" stroke="#dbe3ee"/><text x="41" y="${Y(p)+4}" text-anchor="end">${p.toLocaleString()}</text>`);[35,40,70].forEach(q=>h+=`<line y1="20" y2="196" x1="${X(q)}" x2="${X(q)}" stroke="#dbe3ee"/><text x="${X(q)}" y="212" text-anchor="middle">${q}</text>`);
    h+=`<line x1="${X(35)}" y1="${Y(3000)}" x2="${X(40)}" y2="${Y(2000)}" stroke="#7a3fa0" stroke-width="3.5"/><line x1="${X(35)}" y1="${Y(3000)}" x2="${X(70)}" y2="${Y(2000)}" stroke="#2e7d4f" stroke-width="3.5"/><text x="${X(40)-4}" y="${Y(2000)+20}" fill="#7a3fa0" style="font-size:15px;font-weight:700">가</text><text x="${X(70)-4}" y="${Y(2000)+20}" fill="#2e7d4f" style="font-size:15px;font-weight:700">나</text>`}
  else{if(g!=='sup')h+=line(D,'#2f5fa3');if(g!=='dem')h+=line(S,'#b4552d');
    if(g==='both')h+=`<text x="${X(80)-8}" y="${Y(1000)-10}" fill="#2f5fa3">수요</text><text x="${X(80)-8}" y="${Y(5000)-8}" fill="#b4552d">공급</text>`}
  return `<svg viewBox="0 0 300 232" role="img" aria-label="가격과 양 그래프" class="k9-g"><rect x="46" y="20" width="230" height="176" fill="#fff" stroke="#556"/>${h}<text x="4" y="14">가격(원)</text><text x="276" y="228" text-anchor="end">양(잔)</text></svg>`}
/* ---------- 화면 틀 ---------- */
const css=`<style>.k9{color:#1c2733}.k9 *{box-sizing:border-box}.k9 .bx{background:#fff;border:2px solid #c9d6e8;border-radius:14px;padding:16px;margin-bottom:12px}.k9 h2{color:#2f5fa3;margin:0 0 6px;font-size:22px}
.k9 table{width:100%;border-collapse:collapse;margin:10px 0;font-size:16px}.k9 td,.k9 th{border:1.5px solid #c9d6e8;padding:8px;text-align:left;vertical-align:top;background:#fff;color:#1c2733}.k9 th{background:#e8eff9;color:#2f5fa3}
.k9-key{background:#fff8e3;border-radius:10px;padding:10px 14px;margin:10px 0;font-size:17px;line-height:1.6}.k9-p{background:#f3f6fb;border-radius:10px;padding:12px 14px;margin:8px 0;font-size:18px;line-height:1.7}.k9 mark{background:#ffe9a8;color:inherit;padding:1px 3px}
.k9-q{font-size:19px;font-weight:700;line-height:1.5;margin:10px 0}.k9-o{display:block;width:100%;text-align:left;font:inherit;font-size:18px;line-height:1.5;background:#fff;color:#1c2733;border:2px solid #b9c7da;border-radius:10px;padding:11px 14px;margin:8px 0;cursor:pointer}
.k9-o.sel{border-color:#2f5fa3;background:#eaf1fb}.k9-o.ok{border-color:#2e7d4f;background:#e9f6ee}.k9-o.no{border-color:#b4552d;background:#fdf0ea}
.k9-b{font:inherit;font-size:16px;background:#2f5fa3;color:#fff;border:2px solid #2f5fa3;border-radius:12px;padding:10px 16px;cursor:pointer}.k9-b.g{background:#fff;color:#2f5fa3}.k9-b:disabled{opacity:.35}
.k9-n{display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:12px}.k9-t{display:flex;justify-content:space-between;gap:10px;align-items:center;width:100%;text-align:left;font:inherit;font-size:17px;background:#fff;color:#1c2733;border:2px solid #c9d6e8;border-radius:12px;padding:12px 14px;margin:8px 0;cursor:pointer}.k9-t.now{border-color:#2f5fa3;background:#eaf1fb}.k9-t:disabled{opacity:.5;cursor:default}
.k9-g{width:100%;max-width:420px;display:block;margin:8px auto}.k9-g text{font-size:11px}.k9-om{display:flex;flex-wrap:wrap;gap:5px}.k9-om button{font:inherit;font-size:14px;width:36px;height:34px;border:1.5px solid #b9c7da;border-radius:8px;background:#fff;color:#1c2733;cursor:pointer}.k9-om .f{background:#dce8f8}.k9-om .c{border:2.5px solid #2f5fa3}</style>`;
function draw(h){api.main().innerHTML=css+`<div class="k9"><div id="k9tell" style="color:#b4552d;font-size:16px;margin-bottom:6px"></div>${h}<div id="k9warn" style="color:#b4552d;font-size:15px"></div></div>`;const m=api.main();if(V.v==='home'||!m.scrollIntoView)window.scrollTo(0,0);else m.scrollIntoView({block:'start'})}
const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
const bg=t=>String(t||'').replace(/<보기>/g,'&lt;보기&gt;');
/* 거꾸로 묻는 문제(옳지 않은·다른 하나): 6~8주차 시험에서 자꾸 틀린 것. 답을 고른 뒤에만 알려 줌 */
const neg=x=>/않은|않는|아닌|다른 하나|잘못/.test(x.q),negTip=x=>neg(x)?'<br>거꾸로 묻는 문제예요. 물음에서 <b>‘않은’, ‘다른’, ‘잘못’</b> 같은 말을 먼저 찾아요.':'';
const body=x=>`${x.p?`<div class="k9-p">${bg(x.p)}</div>`:''}${x.g?graph(x.g):''}<div class="k9-q">${bg(x.q)}</div>`;
/* 고르고 바로 이유 보는 문제 한 장 */
function quiz(x,seed,pick,cb){const od=order(x.o.length,seed),done=pick!=null;
  const h=body(x)+od.map((k,n)=>`<button class="k9-o ${done?(k===0?'ok':k===pick?'no':''):''}" data-k="${k}" ${done?'disabled':''}>${NUM[n]} ${x.o[k]}</button>`).join('')+(done?`<div class="k9-key"><b>${pick===0?'맞았어요.':'정답은 '+NUM[od.indexOf(0)]+'이에요.'}</b> ${bg(x.y)}${pick?negTip(x):''}</div>`:'');
  return {h,bind(){api.main().querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>cb(+b.dataset.k))}}}
/* ---------- 처음 화면 ---------- */
function home(){V={v:'home'};checkDay();const t=today(),D=due(),now=D[0],WL=wrongList();
  const tile=(id,name,sub,ok,dis)=>`<button class="k9-t ${id===now?'now':''}" data-go="${id}" ${dis&&!isTry()?'disabled':''}><span><b>${name}</b><br><span style="font-size:14px;color:#4a5a6e">${sub}</span></span><b style="color:${ok?'#2e7d4f':'#2f5fa3'};white-space:nowrap">${ok?'✓ 끝':id===now?(/^\d|배우기 \d|문제 \d/.test(sub)||/· \d+ \/ /.test(sub)?'이어서 ▶':'지금 할 것'):''}</b></button>`;
  const us=d=>W().units.filter(u=>u.day===d).map(u=>{const s=U(u.id);const n=Object.values(s.a);return tile(u.id,`${u.a} · ${u.t}`,s.done?`${u.qs.length}문제 중 ${n.filter(x=>x===0).length}개 한 번에`:s.ph!=='ls'?`문제 ${n.length} / ${u.qs.length}`:Object.keys(s.la).length?`배우기 ${Object.keys(s.la).length} / ${LS(u.id).length}`:`하나씩 배우기 ${LS(u.id).length} → 문제 ${u.qs.length}`,s.done)}).join('');
  const lab=(d,s)=>`<div style="margin-top:12px;font-weight:700;color:#2f5fa3">${s}${d===t?' · 오늘':''}</div>`;const m=ST.mock;
  draw(`<div class="bx"><h2>🎯 9주차 시험 대비</h2>${D.length?'':'<div class="k9-key"><b>오늘 할 것을 다 했어요.</b></div>'}
   ${lab(DAYS[0],'목요일')}${us(DAYS[0])}${lab(DAYS[1],'금요일')}${us(DAYS[1])}
   ${tile('mock','📮 모의시험','시험처럼 20문제'+(m.done?` · ${m.score}점`:Object.keys(m.a).length?` · ${Object.keys(m.a).length} / 20`:''),m.done)}
   ${lab(DAYS[2],'토요일')}${tile('re','🔁 틀린 것만 다시',WL.length?`${WL.length}문제`:'모의시험까지 풀면 나와요',ST.re&&ST.re.done,!m.done&&!WL.length)}
   ${D.length?'':'<div class="k9-n"><span></span><button class="k9-b" id="k9end">오늘 국어 끝 ✓</button></div>'}</div>`);
  api.main().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>open(b.dataset.go));on('k9end',()=>api.done())}
function open(id){if(id==='mock')return ST.mock.done?mockEnd():mock();if(id==='re')return reStart();const s=U(id);if(s.done){s.ph='card'}V={v:'u',id};s.ph==='ls'?lesson(id):s.ph==='card'?card(id):s.ph==='fix'?fix(id):ask(id)}
/* 📘 하나씩 배우기: 한 가지 알려 주기 → 바로 확인. 두 번 틀리면 정답과 이유 */
function lesson(id){const u=unit(id),s=U(id),L=LS(id),n=L.length,i=s.l=Math.min(s.l||0,n-1),x=L[i],a=s.la[i]||{m:[]},fin=a.ok!=null,od=order(x.o.length,'ls'+id+i);
  draw(`<div class="bx"><b style="color:#2f5fa3">📘 ${u.a} 하나씩 배우기 ${i+1} / ${n}</b><h2 style="margin-top:8px">${x.t}</h2><div style="font-size:18px;line-height:1.75">${x.b}</div>${x.g?graph(x.g):''}</div>
   <div class="bx"><div class="k9-q" style="margin-top:0">${bg(x.q)}</div>${od.map((k,j)=>`<button class="k9-o ${fin&&k===0?'ok':a.m.includes(k)?'no':''}" data-k="${k}" ${fin||a.m.includes(k)?'disabled':''}>${NUM[j]} ${x.o[k]}</button>`).join('')}
   ${fin?`<div class="k9-key"><b>${a.ok?'맞았어요.':'정답은 '+NUM[od.indexOf(0)]+'이에요.'}</b> ${bg(x.y)}</div>`:a.m.length?'<div class="k9-key">위의 설명을 한 번 더 읽고 다시 골라요.</div>':''}${nav(i,n).replace('마치기 ▶','핵심 한 장 ▶')}</div>`);
  api.main().querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;const v=s.la[i]=s.la[i]||{m:[]};if(k===0)v.ok=v.m.length<2?1:0;else{v.m.push(k);if(v.m.length>=2)v.ok=0}save();const y=window.scrollY;lesson(id);window.scrollTo(0,y)});
  const go=j=>{s.l=j;save();lesson(id)};on('k9first',()=>go(0));on('k9prev',()=>go(i-1));
  on('k9next',()=>{if(i<n-1)return go(i+1);const e=L.findIndex((_,j)=>!(s.la[j]&&s.la[j].ok!=null));if(e>=0&&!isTry()&&!s.done){go(e);tell('아직 확인 안 한 것이 있어서 여기로 왔어요.');return}s.ph='card';save();card(id)})}
function card(id){const u=unit(id);draw(`<div class="bx"><h2>${u.a} · ${u.t}</h2><div style="font-size:15px;color:#4a5a6e">교재 9주차 ${u.pg}</div>${u.card}<div class="k9-n"><button class="k9-b g" id="k9h">목록</button><button class="k9-b g" id="k9l">📘 다시 배우기</button><button class="k9-b" id="k9s">문제 풀기 ▶</button></div></div>`);on('k9h',home);on('k9l',()=>{const s=U(id);s.l=0;lesson(id)});on('k9s',()=>{const s=U(id);s.ph='q';save();ask(id)})}
const nav=(i,n,mid)=>`<div class="k9-n"><button class="k9-b g" id="k9first" ${i?'':'disabled'}>⏮ 처음으로</button><button class="k9-b g" id="k9prev" ${i?'':'disabled'}>◀ 이전</button>${mid||''}<button class="k9-b" id="k9next">${i<n-1?'다음 ▶':'마치기 ▶'}</button></div>`;
function ask(id){const u=unit(id),s=U(id),n=u.qs.length,i=s.i=Math.min(s.i||0,n-1);const z=quiz(u.qs[i][0],id+i+'a',s.a[i],k=>{s.a[i]=k;save();ask(id)});
  draw(`<div class="bx"><div class="k9-n" style="margin:0 0 6px"><b style="color:#2f5fa3">${u.a} ${i+1} / ${n}</b><button class="k9-b g" id="k9card" style="padding:4px 12px">📖 핵심 보기</button></div>${z.h}${nav(i,n)}</div>`);z.bind();
  on('k9card',()=>{s.ph='card';card(id)});const go=j=>{s.i=j;save();ask(id)};on('k9first',()=>go(0));on('k9prev',()=>go(i-1));
  on('k9next',()=>{if(i<n-1)return go(i+1);const e=u.qs.findIndex((_,j)=>s.a[j]==null);if(e>=0&&!isTry()){go(e);tell('안 푼 문제가 있어서 여기로 왔어요.');return}s.ph='fix';save();fix(id)})}
/* 틀린 것 → 모양 바꾼 문제 */
function fix(id){const u=unit(id),s=U(id),L=u.qs.map((_,i)=>i).filter(i=>s.a[i]!=null&&s.a[i]!==0);const j=L.find(i=>s.b[i]==null||V.hold===i);
  if(j==null)return unitEnd(id,L);const z=quiz(u.qs[j][1],id+j+'b',s.b[j],k=>{s.b[j]=k;V.hold=j;save();fix(id)});
  draw(`<div class="bx"><b style="color:#2f5fa3">틀린 문제를 모양을 바꿔 다시 · ${L.indexOf(j)+1} / ${L.length}</b>${z.h}<div class="k9-n"><button class="k9-b g" id="k9h">목록</button><button class="k9-b" id="k9n" ${s.b[j]==null&&!isTry()?'disabled':''}>다음 ▶</button></div></div>`);z.bind();on('k9h',home);on('k9n',()=>{if(s.b[j]==null)s.b[j]=1;V.hold=null;save();fix(id)})}
function unitEnd(id,L){const u=unit(id),s=U(id),n=u.qs.length,first=n-L.length;if(!s.done){s.done=today();s.ph='card';s.i=0;save();const LL=LS(id),lf=j=>s.la[j]&&s.la[j].ok===1&&!s.la[j].m.length;rec({type:'w9',part:id,w:9,area:u.a,title:u.t,lsN:LL.length,lsFirst:LL.filter((_,j)=>lf(j)).length,lsMiss:LL.filter((_,j)=>!lf(j)).map(x=>x.t),n,first,fixed:L.filter(i=>s.b[i]===0).length,miss:L.map(i=>{const x=u.qs[i][0];return {q:plain(x.q),pick:plain(x.o[s.a[i]]),ans:plain(x.o[0]),again:s.b[i]===0}})})}
  draw(`<div class="bx"><h2>${u.a} 끝</h2><div class="k9-key">${n}문제 중 <b>${first}개</b>를 한 번에 맞혔어요.${L.length?`<br>틀린 ${L.length}개는 시험 전에 한 번 더 나와요.`:''}</div><div class="k9-n"><span></span><button class="k9-b" id="k9h">다음 할 것 ▶</button></div></div>`);on('k9h',home)}
/* ---------- 📮 모의시험: 답은 고칠 수 있고, 제출해야 채점 ---------- */
function mock(){V={v:'mock'};const m=ST.mock,M=W().mock,n=M.length,i=m.i=Math.max(0,Math.min(m.i||0,n-1)),x=M[i],od=order(x.o.length,'m'+i);
  draw(`<div class="bx"><b style="color:#2f5fa3">📮 ${i+1} / ${n} · ${x.s?'수능형':'내신형'} · ${x.a}</b>${body(x)}${od.map((k,j)=>`<button class="k9-o ${m.a[i]===k?'sel':''}" data-k="${k}">${NUM[j]} ${x.o[k]}</button>`).join('')}
   <div class="k9-n"><button class="k9-b g" id="k9first" ${i?'':'disabled'}>⏮ 처음으로</button><button class="k9-b g" id="k9prev" ${i?'':'disabled'}>◀ 이전</button><button class="k9-b" id="k9next" ${i<n-1?'':'disabled'}>다음 ▶</button></div></div>
   <div class="bx"><div class="k9-om">${M.map((_,j)=>`<button data-j="${j}" class="${m.a[j]!=null?'f':''} ${j===i?'c':''}">${j+1}</button>`).join('')}</div><div class="k9-n"><button class="k9-b g" id="k9h">목록</button><button class="k9-b" id="k9sub">📮 최종 제출</button></div></div>`);
  const go=j=>{m.i=j;save();mock()};api.main().querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{m.a[i]=+b.dataset.k;save();const y=window.scrollY;mock();window.scrollTo(0,y)});api.main().querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>go(+b.dataset.j));
  on('k9first',()=>go(0));on('k9prev',()=>go(i-1));on('k9next',()=>go(i+1));on('k9h',home);
  on('k9sub',()=>{const e=M.findIndex((_,j)=>m.a[j]==null);if(e>=0&&!isTry()){const c=M.filter((_,j)=>m.a[j]==null).length;go(e);tell(`안 푼 문제가 ${c}개 있어요. 여기부터 풀어요.`);return}
    if(!m.chk&&!isTry()){m.chk=1;const f=M.findIndex(neg);go(f<0?0:f);tell('내기 전에 한 번만 다시 봐요. 물음에 ‘않은’, ‘다른’, ‘잘못’ 같은 말이 있는 문제를 확인하고, 다 봤으면 「최종 제출」을 한 번 더 눌러요.');return}
    const ok=j=>m.a[j]===0;const c=f=>[M.filter((x,j)=>f(x)&&ok(j)).length,M.filter(f).length];m.nae=c(x=>!x.s).join('/');m.su=c(x=>x.s).join('/');m.score=M.filter((_,j)=>ok(j)).length*5;m.done=today();save();
    rec({type:'w9',part:'mock',w:9,area:'모의시험',title:'9주차 모의시험',n:M.length,score:m.score,first:M.filter((_,j)=>ok(j)).length,nae:m.nae,su:m.su,miss:M.map((x,j)=>({x,j})).filter(o=>!ok(o.j)).map(({x,j})=>({no:j+1,a:x.a,q:plain(x.q),pick:m.a[j]==null?'':plain(x.o[m.a[j]]),ans:plain(x.o[0])}))});mockEnd()})}
function mockEnd(){V={v:'mockEnd'};const m=ST.mock,M=W().mock,L=M.map((_,j)=>j).filter(j=>m.a[j]!==0);
  draw(`<div class="bx"><h2>📮 모의시험 결과</h2><div class="k9-key"><b>${m.score}점</b> · 내신형 ${m.nae} · 수능형 ${m.su}</div>${L.length?`<b>틀린 ${L.length}문제</b>`:'<b>20문제를 다 맞혔어요.</b>'}</div>${L.map(j=>{const x=M[j];return `<div class="bx"><b style="color:#2f5fa3">${j+1}번 · ${x.a}</b>${body(x)}${m.a[j]!=null?`<div class="k9-o no">내가 고른 답: ${x.o[m.a[j]]}</div>`:''}<div class="k9-o ok">정답: ${x.o[0]}</div><div class="k9-key">${bg(x.y)}${negTip(x)}</div></div>`}).join('')}<div class="k9-n"><span></span><button class="k9-b" id="k9h">다 읽었어요 ▶</button></div>`);on('k9h',home)}
/* ---------- 🔁 틀린 것만: 맞힐 때까지 뒤로 돌아가며 ---------- */
function reStart(){V={v:'re'};if(!ST.re||!ST.re.q.length){const L=wrongList(),was=ST.re&&ST.re.done;ST.re={date:today(),q:L.map(e=>({s:e.join('|'),t:0})),n:L.length,first:0,left:[]};if(was)ST.re.done=was;save()}re()}
function re(){const R=ST.re;if(!R.q.length){if(!R.done){if(ST.mock.done){R.done=today();save();rec({type:'w9',part:'re',w:9,area:'틀린 것 다시',title:'틀린 것만 다시',n:R.n,first:R.first,miss:R.left})}}
    draw(`<div class="bx"><h2>🔁 틀린 것 끝</h2><div class="k9-key">${R.n?`${R.n}문제 중 ${R.first}개를 이번에 바로 맞혔고, 나머지도 맞힐 때까지 풀었어요.`:'다시 풀 문제가 없어요.'}</div><div class="k9-n"><span></span><button class="k9-b" id="k9h">다음 ▶</button></div></div>`);on('k9h',home);return}
  const c=R.q[0],e=c.s.split('|'),x=getQ([e[0],e[1],+e[2],+e[3]]);const z=quiz(x,'r'+c.s+c.t,c.p,k=>{c.p=k;save();re()});
  draw(`<div class="bx"><b style="color:#2f5fa3">🔁 남은 문제 ${R.q.length}</b>${z.h}<div class="k9-n"><button class="k9-b g" id="k9h">목록</button><button class="k9-b" id="k9n" ${c.p==null&&!isTry()?'disabled':''}>다음 ▶</button></div></div>`);z.bind();on('k9h',home);
  on('k9n',()=>{R.q.shift();if(c.p===0||c.p==null){if(!c.t&&c.p===0)R.first++}else{if(!c.t)R.left.push({q:plain(x.q),pick:plain(x.o[c.p]),ans:plain(x.o[0])});R.q.push({s:c.s,t:c.t+1})}save();re()})}
async function view(){api.main().innerHTML='<div class="card muted">불러오는 중…</div>';try{await load()}catch(e){api.main().innerHTML='<div class="card">기록을 못 불러왔어요. 인터넷을 확인하고 다시 열어요. <button class="btn" id="k9re">다시</button></div>';on('k9re',view);return}home()}
return {view,reset(){ST=null}}};
window.KoW9.days=['2026-12-31','2027-01-01','2027-01-02'];
