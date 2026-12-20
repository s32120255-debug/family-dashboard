/* 📕 계단국어 코넬노트 = 노트 필기 배우기 + 단권화 (엄마 12/20)
   엄마: 수업 내용을 보고 시훈이가 직접 노트를 채움 → 완성된 쪽을 실물 공책 4권(비문학·문학·문법·스키마)에 옮겨 씀. 1주차부터 주차 순서로.
   하루: 🙈 가리고 떠올리기(지난 쪽, 1·3·7·14·30일) → 📕 새 한 쪽:
     📌 필기 비법 → 🎧 수업 장면 문단마다 ✂️ 적을 말 고르기(잡담은 「적을 것 없음」) → 🔑 줄여 적기(3개 중)
     → ❓ 단서 질문 고르기 → ✏️ 요약 조각 잇기 → ✍️ ○○ 공책에 옮겨 쓰기 → 📚 내 책(4권)
   고르기는 두 번 기회, 두 번 틀리면 답+이유. 한 번에 못 맞힌 줄 = 빨강(가리고 떠올리기에서 다시).
   상태: 가족 Firebase kocornell/state (답마다 저장, 끄면 그 자리부터). 기록: results {type:'cornell'|'cornell-rv'|'cornell-day'}.
   👀 미리보기(HUBTRY)는 아무것도 저장 안 함. */
window.KoCornell=function(api){
const $=api.$, PAGES=()=>window.KO_CN_PAGES||[], TIPS=()=>window.KO_CN_TIPS||[];
const INT=[1,3,7,14,30];
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&SAVET){clearTimeout(SAVET);SAVET=null;save(1)}});
let ST=null, LOADED=false, LT=null, SAVET=null, TRYPICK=null;
const isTry=()=>!!window.HUBTRY;
const today=()=>api.today();
const addD=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AICON={'비문학':'🔍','문학':'🌸','문법':'🔤','스키마':'🏛'};
const AREAS=['비문학','문학','문법','스키마'];
function seeded(arr,seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);const rnd=()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296};   // 정답이 늘 같은 자리에 안 오게(mulberry32)
  const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const page=id=>PAGES().find(p=>p.id===id);
const rowsOf=P=>P.paras.map((p,i)=>i).filter(i=>P.paras[i].k>=0);   // 노트 줄이 되는 문단 번호
const tipOf=P=>{const L=TIPS();if(!L.length)return '';const i=PAGES().indexOf(P);return L[i%L.length]};
function css(){return `<style>
.cn-card{background:#fff;border:2px solid #c9d5ea;border-radius:16px;padding:14px 16px;margin-bottom:12px}
.cn-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.cn-pill{background:#eaf1fb;color:#2f5fa3;border-radius:10px;padding:2px 10px;font-size:14px}
.cn-steps{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.cn-steps span{font-size:13px;border:1.5px solid #c9d5ea;border-radius:8px;padding:2px 8px;color:#556}.cn-steps span.on{border-color:#2f5fa3;color:#2f5fa3;font-weight:700}.cn-steps span.ok{color:#2e7d4f;border-color:#9fcdb0}
.cn-tip{background:#fff8e6;border:2px solid #e8c66a;border-radius:14px;padding:8px 12px;font-size:16px;margin-bottom:10px}
.cn-split{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:820px){.cn-split{grid-template-columns:1fr}}
.cn-para{border-left:5px solid #c9d5ea;background:#fafbfd;border-radius:6px;padding:6px 10px;margin:6px 0;font-size:16px;line-height:1.55}
.cn-para.done{opacity:.55}.cn-para.cur{border-left-color:#2f5fa3;background:#fff}
.cn-sent{display:block;width:100%;text-align:left;font:inherit;font-size:17px;line-height:1.5;border:2px solid #c9d5ea;background:#fff;border-radius:10px;padding:7px 10px;margin:6px 0;cursor:pointer;color:#1c2533}
.cn-sent.hl,.cn-hl{background:#fff1a8}
.cn-sent.no{border-color:#e0b4aa;color:#888}
.cn-sheet{border:2.5px solid #1c2533;border-radius:10px;background:#fffdf7;display:grid;grid-template-columns:minmax(110px,34%) 1fr}
.cn-hd{grid-column:1/3;border-bottom:2.5px solid #1c2533;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.cn-hd b{color:#2f5fa3;font-size:19px}
.cn-cue{border-right:2.5px solid #1c2533;padding:6px 10px;background:#f5f8fd}
.cn-note{padding:6px 12px}
.cn-sum{grid-column:1/3;border-top:2.5px solid #1c2533;padding:8px 12px;background:#f7fbf5;min-height:44px;font-size:16px}
.cn-lab{color:#2f5fa3;font-weight:700;font-size:15px;margin:2px 0 4px}
.cn-ln{min-height:42px;border-bottom:1px dashed #c9d5ea;padding:6px 0;display:flex;align-items:center;font-size:16px;line-height:1.45}
.cn-ln:last-child{border-bottom:none}
.cn-ln.cur{background:#eaf1fb;border-radius:8px;padding-left:6px}
.cn-red{color:#c8462f}
.cn-opts{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.cn-opts.row{flex-direction:row;flex-wrap:wrap}
.cn-opts button{font:inherit;font-size:16px;text-align:left;border:2px solid #2f5fa3;background:#fff;color:#1c2533;border-radius:12px;padding:8px 14px;cursor:pointer}
.cn-opts button.x{border-color:#e0b4aa;color:#999;text-decoration:line-through}
.cn-opts button.ok{border-color:#2e7d4f;background:#f2faf4}
.cn-msg{margin-top:10px;font-size:15px;color:#2f5fa3;min-height:22px}
.cn-go{display:flex;justify-content:flex-end;gap:8px;margin-top:12px;flex-wrap:wrap}
.cn-btn{font:inherit;font-size:16px;background:#2f5fa3;color:#fff;border:0;border-radius:12px;padding:10px 18px;cursor:pointer}
.cn-btn.g{background:#fff;color:#2f5fa3;border:2px solid #2f5fa3}
.cn-btn:disabled{opacity:.4}
.cn-sline{min-height:52px;border:2px dashed #9fcdb0;border-radius:12px;padding:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#fff}
.cn-sline button{font:inherit;font-size:16px;border:2px solid #2e7d4f;background:#f7fbf5;border-radius:10px;padding:6px 10px}
.cn-book h3{color:#2f5fa3;margin:14px 0 4px}
.cn-lock{color:#999;border:2px dashed #ccd;border-radius:12px;padding:8px 12px;margin-top:6px}
</style>`}
/* ---------- 상태 저장 ---------- */
async function load(){if(LOADED&&LT===isTry())return;LOADED=true;LT=isTry();ST={pages:{},day:null};if(isTry())return;
  try{const db=await api.db();if(db){const s=await db.doc('kocornell/state').get();if(s.exists&&s.data())ST=Object.assign({pages:{},day:null},s.data())}}catch(e){}
  if(ST.v!==2){ST={v:2,pages:{},day:null}}}   // 12/20 첫 판(빈칸 채우기) 상태는 버림 — 시훈이가 쓰기 전 바뀜
function save(now){if(isTry())return;clearTimeout(SAVET);const go=async()=>{try{const db=await api.db();if(db)await db.doc('kocornell/state').set(Object.assign({},ST,{v:2,at:new Date().toISOString()}))}catch(e){}};if(now)return go();SAVET=setTimeout(go,250)}
function rec(r){if(isTry())return;api.push(r)}
/* ---------- 오늘 할 것 ---------- */
function nextNew(){return PAGES().find(p=>!(ST.pages[p.id]&&ST.pages[p.id].done))}
function due(){return PAGES().filter(p=>{const s=ST.pages[p.id];return s&&s.done&&s.next&&s.next<=today()}).sort((a,b)=>ST.pages[a.id].next<ST.pages[b.id].next?-1:1).slice(0,2).map(p=>p.id)}
function newNP(id){return {id,ph:'tip',pi:0,sub:'pick',pick:{},short:{},chat:{},cue:{},cueMiss:{},cueI:0,sum:[],sumTry:0,t0:Date.now()}}
function ensureDay(){const t=today();if(ST.day&&ST.day.date===t)return ST.day;const nx=nextNew();
  ST.day={date:t,rv:due(),rvi:0,ri:0,rvAns:{},rvT0:Date.now(),newId:nx?nx.id:null,np:nx?newNP(nx.id):null,ph:'rv'};if(!ST.day.rv.length)ST.day.ph=ST.day.newId?'new':'end';save();return ST.day}
function stepsBar(D){const L=[];if(D.rv.length)L.push([`🙈 가리고 떠올리기 ${D.rv.length}쪽`,D.ph==='rv'?'on':'ok']);
  if(D.newId){const P=page(D.newId);const ph=D.np&&D.np.ph;const S=[['tip','📌 비법'],['lesson','✂️ 수업 보고 필기'],['cue','❓ 단서'],['sum','✏️ 요약'],['copy','✍️ 공책']];const k=S.findIndex(s=>s[0]===ph);
    L.push([`📕 ${P.w}주차 ${P.a}`,D.ph==='new'?'on':D.ph==='end'?'ok':'']);if(D.ph==='new')S.forEach((s,i)=>L.push([s[1],i===k?'on':i<k||ph==='done'?'ok':'']))}
  return `<div class="cn-steps">${L.map(([t,c])=>`<span class="${c}">${c==='ok'?'✓ ':''}${t}</span>`).join('')}</div>`}
function frame(D,body){const main=api.main();main.innerHTML=css()+`<div class="cn-card"><div class="cn-top"><h2 style="margin:0">📕 오늘의 코넬노트</h2>${isTry()?tryPicker():''}</div>${stepsBar(D)}</div>`+body;window.scrollTo(0,0);bindTry()}
function tryPicker(){return `<span><select id="cnTryPick" style="font:inherit;font-size:14px;padding:4px"><option value="">👀 쪽 골라 해 보기</option>${PAGES().map(p=>`<option value="${p.id}" ${TRYPICK===p.id?'selected':''}>${p.w}주차 ${p.a} · ${esc(p.t)}</option>`).join('')}${PAGES()[0]?`<option value="rv:${PAGES()[0].id}">🙈 가리고 떠올리기 해 보기</option>`:''}</select></span>`}
function bindTry(){const s=$('#cnTryPick');if(!s)return;s.onchange=()=>{const v=s.value;if(!v)return;TRYPICK=v;
  if(v.startsWith('rv:')){const id=v.slice(3);ST.pages[id]=ST.pages[id]||{done:today(),lv:0,next:today(),red:[]};ST.day={date:today(),rv:[id],rvi:0,ri:0,rvAns:{},rvT0:Date.now(),newId:null,np:null,ph:'rv'}}
  else ST.day={date:today(),rv:[],rvi:0,ri:0,rvAns:{},newId:v,np:newNP(v),ph:'new'};render()}}
async function viewToday(){api.main().innerHTML='<div class="card muted">불러오는 중…</div>';await load();ensureDay();render()}
function render(){const D=ST.day;if(D.ph==='rv')return renderRv(D);if(D.ph==='new')return renderNew(D);return renderEnd(D)}
/* ---------- 코넬 한 장 그리기 ---------- */
function sheet(P,o){o=o||{};const R=rowsOf(P);const upto=o.upto==null?R.length:o.upto;const red=o.red||[];
  return `<div class="cn-sheet"><div class="cn-hd"><b>${esc(P.t)}</b><span class="muted" style="font-size:13px">${AICON[P.a]||''} ${P.a} 공책 · ${P.w}주차</span></div>
   <div class="cn-cue"><div class="cn-lab">❓ 단서</div>${R.map((pi,j)=>`<div class="cn-ln ${o.cur===j?'cur':''}">${o.cue&&o.cue(j)?esc(P.paras[pi].cue):j===0&&!o.cue?'<span class="muted" style="font-size:13px">❓ 단서 단계에서 채워요</span>':''}</div>`).join('')}</div>
   <div class="cn-note"><div class="cn-lab">📝 노트</div>${R.map((pi,j)=>`<div class="cn-ln ${o.cur===j?'cur':''}">${o.hide&&o.hide(j)?'<span class="muted">🙈</span>':j<upto?`<span class="${red.includes(j)?'cn-red':''}">${esc(P.paras[pi].n[0])}</span>`:''}</div>`).join('')}</div>
   <div class="cn-sum"><div class="cn-lab">✏️ 요약</div>${o.sum?esc(P.sum.p.join(' ')):''}</div></div>`}
/* ---------- 🙈 가리고 떠올리기 ---------- */
function renderRv(D){const id=D.rv[D.rvi];const P=page(id);if(!P){D.rvi++;return nextRv(D)}
  const R=rowsOf(P);if(D.ri>=R.length)D.ri=0;const pi=R[D.ri];const k=id+':'+D.ri;const a=D.rvAns[k];const ans=P.paras[pi].n[0];
  const others=seeded(R.filter(x=>x!==pi),k).slice(0,2).map(x=>P.paras[x].n[0]);const opts=seeded([ans].concat(others),k+'o');
  const red=R.map((x,j)=>j).filter(j=>{const v=D.rvAns[id+':'+j];return v&&!v.ok});
  frame(D,`<div class="cn-card"><div class="cn-top"><b>🙈 ${P.w}주차 ${P.a} · ${esc(P.t)}</b><span class="cn-pill">${D.rvi+1} / ${D.rv.length}쪽 · ${D.ri+1} / ${R.length}줄</span></div>
   <div class="muted" style="margin:4px 0 8px">노트는 가렸어요. 왼쪽 단서 질문만 보고 그 줄에 적었던 노트를 골라요.</div>
   ${sheet(P,{cur:D.ri,cue:()=>1,red,hide:j=>j>D.ri||(j===D.ri&&!a)})}
   ${a?`<div class="cn-msg">${a.ok?'맞았어요 ✓':'이 줄의 노트는 위에 빨간 글씨예요. 다음에 또 나와요.'}</div><div class="cn-go"><button class="cn-btn" id="cnNext">다음 ▶</button></div>`
     :`<div class="cn-opts">${opts.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`}</div>`);
  api.main().querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{D.rvAns[k]={ok:b.dataset.o===ans};save();renderRv(D)});
  const nb=$('#cnNext');if(nb)nb.onclick=()=>{if(D.ri<R.length-1){D.ri++;save();renderRv(D)}else finishRvPage(D,P)}}
function finishRvPage(D,P){const R=rowsOf(P);const n=R.length;const missJ=R.map((x,j)=>j).filter(j=>{const a=D.rvAns[P.id+':'+j];return !a||!a.ok});
  const s=ST.pages[P.id]||(ST.pages[P.id]={});if(!missJ.length){s.lv=Math.min((s.lv||0)+1,INT.length-1);s.next=addD(today(),INT[s.lv])}else{s.lv=0;s.next=addD(today(),1)}
  s.rv=(s.rv||[]).concat([{d:today(),first:n-missJ.length,n}]).slice(-12);
  rec({type:'cornell-rv',page:P.id,w:P.w,area:P.a,title:P.t,n,first:n-missJ.length,miss:missJ.map(j=>P.paras[R[j]].cue),next:s.next,sec:Math.round((Date.now()-(D.rvT0||Date.now()))/1000)});
  D.rvi++;D.ri=0;D.rvT0=Date.now();nextRv(D)}
function nextRv(D){if(D.rvi<D.rv.length){save();return renderRv(D)}D.ph=D.newId?'new':'end';save();render()}
/* ---------- 📕 새 한 쪽 ---------- */
function renderNew(D){const N=D.np,P=page(N.id);if(!P){D.ph='end';save();return render()}
  ({tip:stTip,lesson:stLesson,cue:stCue,sum:stSum,copy:stCopy,done:()=>{D.ph='end';render()}})[N.ph](D,N,P)}
const redRows=(P,N)=>rowsOf(P).map((pi,j)=>j).filter(j=>{const pi=rowsOf(P)[j];return (N.pick[pi]&&N.pick[pi].miss)||(N.short[pi]&&N.short[pi].miss)});
function stTip(D,N,P){frame(D,`<div class="cn-card"><div class="cn-top"><b>📌 오늘의 필기 비법</b><span class="cn-pill">${P.w}주차 ${P.a} · ${esc(P.t)}</span></div>
   <div class="cn-tip" style="margin-top:10px;font-size:18px">${tipOf(P)}</div>
   <div class="muted">이제 선생님 수업 장면을 문단씩 읽으면서 오른쪽 코넬노트를 직접 채워요. 다 채우면 <b>${AICON[P.a]||''} ${P.a} 공책</b>에 옮겨 써요.</div>
   <div class="cn-go"><button class="cn-btn" id="cnNext">수업 보러 가기 ▶</button></div></div>`);
  $('#cnNext').onclick=()=>{N.ph='lesson';N.pi=0;N.sub='pick';save();renderNew(D)}}
function stLesson(D,N,P){const R=rowsOf(P);const para=P.paras[N.pi];const isRow=para.k>=0;const j=R.indexOf(N.pi);
  const pk=N.pick[N.pi]||{},sh=N.short[N.pi]||{};const upto=R.filter(pi=>pi<N.pi||(pi===N.pi&&sh.ok!=null&&sh.done)).length;
  let work='';
  if(N.sub==='pick'){const tried=pk.tried||[];
    work=`<div class="cn-lab">✂️ 이 문단에서 노트에 적을 말을 눌러요</div>
     ${para.s.map((t,i)=>`<button class="cn-sent ${tried.includes(i)?'no':''}" data-s="${i}" ${tried.includes(i)?'disabled':''}>${esc(t)}</button>`).join('')}
     <button class="cn-sent ${tried.includes(-1)?'no':''}" data-s="-1" ${tried.includes(-1)?'disabled':''} style="text-align:center">💬 이 문단은 적을 것 없음</button>
     <div class="cn-msg">${pk.msg||''}</div>`}
  else if(N.sub==='picked'){work=`<div class="cn-msg">${pk.msg||''}</div><div class="cn-go"><button class="cn-btn" id="cnGo">${isRow?'다음: 줄여 적기 ▶':'다음 문단 ▶'}</button></div>`}
  else if(N.sub==='short'){const tried=sh.tried||[];const opts=seeded(para.n.map((t,i)=>i),P.id+N.pi);
    work=`<div class="cn-lab">🔑 노트에는 어떻게 적을까요?</div><div class="cn-opts">${opts.map(i=>`<button data-n="${i}" class="${tried.includes(i)?'x':''}" ${tried.includes(i)?'disabled':''}>${esc(para.n[i])}</button>`).join('')}</div><div class="cn-msg">${sh.msg||''}</div>`}
  else if(N.sub==='shorted'){work=`<div class="cn-msg">${sh.msg||''}</div><div class="cn-go"><button class="cn-btn" id="cnGo">${N.pi<P.paras.length-1?'다음 문단 ▶':'다음: 단서 ▶'}</button></div>`}
  const scene=P.paras.map((p,i)=>i<N.pi?`<div class="cn-para done">${p.s.map((t,x)=>x===p.k?`<span class="cn-hl">${esc(t)}</span>`:esc(t)).join(' ')}</div>`:i===N.pi?`<div class="cn-para cur">${N.sub==='pick'?'<span class="muted">아래에서 골라요</span>':para.s.map((t,x)=>x===para.k?`<span class="cn-hl">${esc(t)}</span>`:esc(t)).join(' ')}</div>`:'').join('');
  frame(D,`<div class="cn-tip">📌 ${tipOf(P)}</div><div class="cn-split"><div class="cn-card"><div class="cn-top"><b>🎧 ${P.w}주차 ${P.a} 수업 장면</b><span class="cn-pill">문단 ${N.pi+1} / ${P.paras.length}</span></div>${scene}${N.sub==='pick'?'':''}<div style="margin-top:8px">${N.sub==='pick'||N.sub==='picked'?'':''}</div>${work}</div>
   <div>${sheet(P,{upto,cur:isRow&&N.sub!=='pick'&&N.sub!=='picked'?j:null,red:redRows(P,N)})}</div></div>`);
  api.main().querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const v=+b.dataset.s;const p=N.pick[N.pi]=N.pick[N.pi]||{tried:[]};
    if(v===para.k){p.ok=1;p.msg=isRow?`✓ 맞아요. <b>${v===-1?'':esc(para.s[para.k])}</b> ${para.s.length>1?'— 선생님이 정리해 준 말이에요. 나머지는 예시·질문이에요.':''}`:'✓ 맞아요. 잡담이라 적을 게 없어요.';N.sub='picked'}
    else{p.tried.push(v);p.miss=(p.miss||0)+1;
      if(p.miss>=2){p.ok=0;p.msg=isRow?`적을 말은 <b>${esc(para.s[para.k])}</b>예요. 선생님이 「~예요, ~라고 해요」로 정리해 준 말을 찾아요.`:'이 문단은 잡담이라 적을 게 없어요.';N.sub='picked'}
      else p.msg=v===-1?'이 문단에는 적을 말이 있어요. 다시 골라요.':!isRow?'이 문단은 잡담이에요. 노트에 적을 말이 없어요.':'그건 예시나 질문이에요. 선생님이 정리해 준 말을 다시 찾아요.'}
    save();stLesson(D,N,P)});
  api.main().querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const v=+b.dataset.n;const s=N.short[N.pi]=N.short[N.pi]||{tried:[]};
    const why=['✓ 낱말과 기호로 짧게, 핵심이 다 있어요.','이건 다 받아 적은 거예요. 너무 길어요.','이건 핵심이 빠졌어요. 예시나 잡담만 남았어요.'];
    if(v===0){s.ok=s.miss?0:1;s.done=1;s.msg=why[0];N.sub='shorted'}
    else{s.tried.push(v);s.miss=(s.miss||0)+1;if(s.miss>=2){s.ok=0;s.done=1;s.msg=`${why[v]} 노트에는 <b>${esc(para.n[0])}</b>로 적어요.`;N.sub='shorted'}else s.msg=why[v]+' 다시 골라요.'}
    save();stLesson(D,N,P)});
  const g=$('#cnGo');if(g)g.onclick=()=>{if(N.sub==='picked'&&isRow){N.sub='short'}else{if(N.pi<P.paras.length-1){N.pi++;N.sub='pick'}else{N.ph='cue';N.cueI=0}}save();renderNew(D)}}
function stCue(D,N,P){const R=rowsOf(P);const j=N.cueI,pi=R[j];const right=P.paras[pi].cue;const others=seeded(R.filter(x=>x!==pi),P.id+'c'+pi).slice(0,2).map(x=>P.paras[x].cue);
  const opts=seeded([right].concat(others),P.id+'cue'+pi);const miss=N.cueMiss[j]||0;const done=N.cue[j]!=null;
  frame(D,`<div class="cn-tip">📌 ${TIPS()[4]||''}</div><div class="cn-card"><div class="cn-top"><b>❓ 단서 질문 채우기</b><span class="cn-pill">${j+1} / ${R.length}줄</span></div>
   <div class="muted" style="margin:4px 0 8px">밝은 노트 줄을 보고, 그 줄이 답이 되는 <b>질문</b>을 골라 왼쪽 단서 칸에 적어요.</div>
   ${sheet(P,{cur:j,cue:x=>N.cue[x]!=null,red:redRows(P,N)})}
   ${done?`<div class="cn-msg">${miss>=2?'이 질문이 맞아요. 단서 칸에 적었어요.':'맞아요 ✓'}</div><div class="cn-go"><button class="cn-btn" id="cnNext">${j<R.length-1?'다음 줄 ▶':'다음: 요약 ▶'}</button></div>`
     :`<div class="cn-opts">${opts.map(o=>`<button data-c="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="cn-msg">${miss?'이 줄이 답이 되는 질문이 아니에요. 다시 골라요.':''}</div>`}</div>`);
  api.main().querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{if(b.dataset.c===right)N.cue[j]=1;else{N.cueMiss[j]=(N.cueMiss[j]||0)+1;if(N.cueMiss[j]>=2)N.cue[j]=1}save();stCue(D,N,P)});
  const nb=$('#cnNext');if(nb)nb.onclick=()=>{if(j<R.length-1)N.cueI++;else N.ph='sum';save();renderNew(D)}}
function stSum(D,N,P){const pool=seeded(P.sum.p.concat(P.sum.f),P.id+'s');const used=N.sum;const ok=N.sumOk;
  frame(D,`<div class="cn-tip">📌 ${TIPS()[5]||''}</div><div class="cn-card"><div class="cn-top"><b>✏️ 요약 칸 채우기</b><span class="cn-pill">조각 ${P.sum.p.length}개 · 가짜 ${P.sum.f.length}개</span></div>
   <div class="muted" style="margin:4px 0 8px">이 쪽 전체를 한두 문장으로. 조각을 <b>순서대로</b> 눌러 이어요. 잘못 넣은 조각은 다시 누르면 빠져요.</div>
   ${sheet(P,{cue:()=>1,red:redRows(P,N)})}
   <div class="cn-lab" style="margin-top:12px">✏️ 내 요약</div><div class="cn-sline">${used.length?used.map((t,k)=>`<button data-u="${k}" ${ok?'disabled':''}>${esc(t)}</button>`).join(''):'<span class="muted">조각을 눌러요</span>'}</div>
   ${ok?'':`<div class="cn-opts row">${pool.map(t=>`<button data-p="${esc(t)}" ${used.includes(t)?'disabled':''}>${esc(t)}</button>`).join('')}</div>`}
   <div class="cn-msg">${ok?(N.sumTry>2?'정답 순서로 맞췄어요. 소리 내어 한 번 읽어 봐요.':'맞아요 ✓'):N.sumMsg||''}</div>
   <div class="cn-go">${ok?`<button class="cn-btn" id="cnNext">다음: 공책에 옮겨 쓰기 ▶</button>`:`<button class="cn-btn" id="cnChk" ${used.length?'':'disabled'}>확인</button>`}</div></div>`);
  api.main().querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{N.sum.push(b.dataset.p);N.sumMsg='';save();stSum(D,N,P)});
  api.main().querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{N.sum.splice(+b.dataset.u,1);save();stSum(D,N,P)});
  const c=$('#cnChk');if(c)c.onclick=()=>{N.sumTry++;const good=N.sum.length===P.sum.p.length&&N.sum.every((t,k)=>t===P.sum.p[k]);
    if(good)N.sumOk=1;else if(N.sumTry>=3){N.sum=P.sum.p.slice();N.sumOk=1}else{const k=N.sum.findIndex((t,x)=>t!==P.sum.p[x]);N.sumMsg=k<0?'조각이 아직 모자라요.':P.sum.f.includes(N.sum[k])?`${k+1}번째 조각은 이 쪽 내용과 맞지 않아요.`:`${k+1}번째 조각부터 순서를 다시 봐요.`}
    save();stSum(D,N,P)};
  const nb=$('#cnNext');if(nb)nb.onclick=()=>{N.ph='copy';save();renderNew(D)}}
function stCopy(D,N,P){frame(D,`<div class="cn-card"><div class="cn-top"><b>✍️ ${AICON[P.a]||''} ${P.a} 공책에 옮겨 쓰기</b><span class="cn-pill">종이 코넬노트</span></div>
   <div class="muted" style="margin:4px 0 8px"><b>${P.a} 공책</b> 새 쪽에 그대로 옮겨 써요. 맨 위 제목·주차, 왼쪽 단서, 오른쪽 노트, 아래 요약. 빨간 줄은 빨간 펜으로.</div>
   ${sheet(P,{cue:()=>1,sum:1,red:redRows(P,N)})}
   <div class="cn-go"><button class="cn-btn" id="cnSave">공책에 다 옮겨 썼어요 ▶</button></div></div>`);
  $('#cnSave').onclick=()=>finishPage(D,N,P)}
function finishPage(D,N,P){const R=rowsOf(P);const chats=P.paras.map((p,i)=>i).filter(i=>P.paras[i].k<0);
  const pickFirst=R.filter(pi=>N.pick[pi]&&!N.pick[pi].miss).length,shortFirst=R.filter(pi=>N.short[pi]&&!N.short[pi].miss).length,chatFirst=chats.filter(pi=>N.pick[pi]&&!N.pick[pi].miss).length;
  const red=redRows(P,N);const cueFirst=R.filter((pi,j)=>!N.cueMiss[j]).length;
  ST.pages[P.id]={done:today(),lv:0,next:addD(today(),INT[0]),red,rv:[]};
  rec({type:'cornell',v:2,page:P.id,w:P.w,area:P.a,title:P.t,n:R.length,pickFirst,shortFirst,chatN:chats.length,chatFirst,first:R.length-red.length,added:red.length,cueN:R.length,cueFirst,sumTry:N.sumTry,copy:'paper',
    missRows:red.map(j=>P.paras[R[j]].cue),sec:Math.round((Date.now()-(N.t0||Date.now()))/1000)});
  N.ph='done';D.ph='end';save(1);render()}
function renderEnd(D){const P=D.newId&&page(D.newId);const N=D.np;const did=P&&N&&N.ph==='done';
  if(!D.fin){D.fin=1;rec({type:'cornell-day',rv:D.rv.length,page:D.newId||null,newDone:!!did});save(1);api.flush&&api.flush()}
  frame(D,`<div class="cn-card" style="text-align:center"><div style="font-size:42px">📕</div><h2 style="margin:4px 0">오늘 코넬노트 끝!</h2>
   <div class="muted">${D.rv.length?`가리고 떠올린 쪽 ${D.rv.length}개`:''}${D.rv.length&&did?' · ':''}${did?`새 쪽: ${P.w}주차 ${P.a} 「${esc(P.t)}」 → ${P.a} 공책`:''}${!D.rv.length&&!did?'만들 새 쪽이 아직 없어요. 다음 주차 쪽을 준비하고 있어요.':''}</div></div>
   ${did?`<div class="cn-card"><div class="cn-lab">📚 내 책(${P.a})에 붙었어요</div>${sheet(P,{cue:()=>1,sum:1,red:ST.pages[P.id].red})}<div class="muted" style="margin-top:6px"><span class="cn-red">빨간 줄</span> = 한 번에 못 고른 줄 → 가리고 떠올리기에 더 자주 나와요.</div></div>`:''}
   <div class="cn-go" style="justify-content:center"><button class="cn-btn g" id="cnBook">📚 내 책 보기</button><button class="cn-btn" id="cnEnd">오늘 국어 끝 ✓</button></div>`);
  $('#cnBook').onclick=()=>viewBook();$('#cnEnd').onclick=()=>api.done&&api.done()}
/* ---------- 📚 내 책 4권 (실물 공책과 같게) ---------- */
async function viewBook(){api.main().innerHTML='<div class="card muted">불러오는 중…</div>';await load();
  let h=css()+`<div class="cn-card cn-book"><h2 style="margin:0">📚 내 국어 공책 4권</h2><div class="muted">실물 공책처럼 영역별로 나뉘고, 주차 순서로 쌓여요. <span class="cn-red">빨간 줄</span> = 한 번에 못 고른 줄</div>`;
  AREAS.forEach(a=>{const L=PAGES().filter(p=>p.a===a);if(!L.length)return;h+=`<h3>${AICON[a]} ${a} 공책</h3>`;L.forEach(p=>{const s=ST.pages[p.id];
    if(!s||!s.done){h+=`<div class="cn-lock">${p.w}주차 · ${esc(p.t)} — 아직 안 만든 쪽</div>`;return}
    h+=`<details style="margin-top:6px"><summary style="font-size:17px;cursor:pointer"><b>${p.w}주차 · ${esc(p.t)}</b> <span class="muted" style="font-size:13px">${s.done.slice(5).replace('-','/')} 만듦${s.next?` · 다음 떠올리기 ${s.next.slice(5).replace('-','/')}`:''}</span></summary>${sheet(p,{cue:()=>1,sum:1,red:s.red||[]})}</details>`})});
  h+='</div>';api.main().innerHTML=h}
return {viewToday,viewBook,reset(){LOADED=false;ST=null;TRYPICK=null}};
};
