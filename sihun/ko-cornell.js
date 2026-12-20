/* 📕 계단국어 코넬노트 단권화 (엄마 12/20)
   하루: 🙈 가리고 떠올리기(지난 쪽, 1·3·7·14·30일) → 📕 새 한 쪽
   새 한 쪽: ① 노트 떠올리기(교재 안 보고 블록) → ② 교재 펼치기(빠진·다른 줄 눌러 빨강으로 더함)
            → ③ 단서 질문 고르기 → ④ 요약 조각 잇기 → ⑤ ✍️ 손글씨로 옮겨 쓰기 → 📚 내 책
   상태: 가족 Firebase kocornell/state (답마다 저장, 끄면 그 자리부터). 손글씨: kocornellInk/{쪽}.
   기록: results {type:'cornell'|'cornell-rv'|'cornell-day'}. 👀 미리보기(HUBTRY)는 아무것도 저장 안 함. */
window.KoCornell=function(api){
const $=api.$, PAGES=()=>window.KO_CN_PAGES||[];
const INT=[1,3,7,14,30];
const COPY=window.KO_CN_COPY||'paper';   // 엄마 12/20: 종이 공책에 옮겨 씀 ('pen'으로 바꾸면 S펜 칸)
let ST=null, LOADED=false, SAVET=null, TRYPICK=null;
const isTry=()=>!!window.HUBTRY;
const today=()=>api.today();
const addD=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AICON={'비문학':'🔍','문학':'🌸','문법':'🔤','스키마':'🏛'};
/* 노트 한 줄 풀기: {{정답|가짜|…}} */
function parse(n){const m=n.match(/\{\{([^}]+)\}\}/);if(!m)return {pre:n,post:'',ans:'',opts:[]};const o=m[1].split('|');return {pre:n.slice(0,m.index),post:n.slice(m.index+m[0].length),ans:o[0],opts:o}}
function full(n){const p=parse(n);return p.pre+p.ans+p.post}
function seeded(arr,seed){let h=0;for(const c of String(seed))h=(h*31+c.charCodeAt(0))|0;const a=arr.slice();for(let i=a.length-1;i>0;i--){h=(h*1103515245+12345)|0;const j=Math.abs(h)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const page=id=>PAGES().find(p=>p.id===id);
function css(){return `<style>
.cn-card{background:#fff;border:2px solid #c9d5ea;border-radius:16px;padding:14px 16px;margin-bottom:12px}
.cn-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.cn-pill{background:#eaf1fb;color:#2f5fa3;border-radius:10px;padding:2px 10px;font-size:14px}
.cn-steps{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.cn-steps span{font-size:13px;border:1.5px solid #c9d5ea;border-radius:8px;padding:2px 8px;color:#556}.cn-steps span.on{border-color:#2f5fa3;color:#2f5fa3;font-weight:700}.cn-steps span.ok{color:#2e7d4f;border-color:#9fcdb0}
.cn-sheet{border:2.5px solid #1c2533;border-radius:10px;background:#fffdf7;display:grid;grid-template-columns:minmax(120px,32%) 1fr;margin-top:10px}
.cn-hd{grid-column:1/3;border-bottom:2.5px solid #1c2533;padding:8px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.cn-hd b{color:#2f5fa3;font-size:20px}
.cn-cue{border-right:2.5px solid #1c2533;padding:6px 10px;background:#f5f8fd}
.cn-note{padding:6px 12px}
.cn-sum{grid-column:1/3;border-top:2.5px solid #1c2533;padding:8px 14px;background:#f7fbf5;min-height:46px}
.cn-lab{color:#2f5fa3;font-weight:700;font-size:15px;margin:2px 0 4px}
.cn-ln{min-height:44px;border-bottom:1px dashed #c9d5ea;padding:6px 0;display:flex;align-items:center;font-size:16px;line-height:1.45}
.cn-ln:last-child{border-bottom:none}
.cn-ln.cur{background:#eaf1fb;border-radius:8px;padding-left:6px}
.cn-red{color:#c8462f}
.cn-gap{display:inline-block;min-width:64px;border-bottom:2px solid #2f5fa3;text-align:center;margin:0 3px;font-weight:700}
.cn-gap.unk{color:#999;border-bottom-style:dashed}
.cn-opts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.cn-opts button,.cn-src button{font:inherit;font-size:16px;border:2px solid #2f5fa3;background:#fff;color:#1c2533;border-radius:12px;padding:8px 14px;cursor:pointer}
.cn-opts button.unk{border-color:#aaa;color:#666}
.cn-opts button:disabled{opacity:.45}
.cn-src{display:flex;flex-direction:column;gap:6px;margin-top:8px}
.cn-src button{text-align:left;border-color:#c9d5ea;border-left:6px solid #c9d5ea}
.cn-src button.got{border-left-color:#c8462f;background:#fff3f0}
.cn-src button.same{border-left-color:#7fb38a}
.cn-src button.hint{border-style:dashed;border-color:#c8462f}
.cn-msg{margin-top:10px;font-size:15px;color:#2f5fa3;min-height:22px}
.cn-go{display:flex;justify-content:flex-end;gap:8px;margin-top:12px;flex-wrap:wrap}
.cn-btn{font:inherit;font-size:16px;background:#2f5fa3;color:#fff;border:0;border-radius:12px;padding:10px 18px;cursor:pointer}
.cn-btn.g{background:#fff;color:#2f5fa3;border:2px solid #2f5fa3}
.cn-btn:disabled{opacity:.4}
.cn-sline{min-height:52px;border:2px dashed #9fcdb0;border-radius:12px;padding:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#fff}
.cn-sline button{font:inherit;font-size:16px;border:2px solid #2e7d4f;background:#f7fbf5;border-radius:10px;padding:6px 10px}
.cn-book h3{color:#2f5fa3;margin:14px 0 4px}
.cn-lock{color:#999;border:2px dashed #ccd;border-radius:12px;padding:10px 14px;margin-top:6px}
.cn-pad{border:2px solid #1c2533;border-radius:10px;background:#fff;height:62vh;min-height:420px;touch-action:none;width:100%;display:block}
.cn-ink{max-width:100%;border:1.5px solid #c9d5ea;border-radius:8px;margin-top:8px}
.cn-wide{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:820px){.cn-wide{grid-template-columns:1fr}}
</style>`}
/* ---------- 상태 저장 ---------- */
let LT=null;
async function load(){if(LOADED&&LT===isTry())return;LOADED=true;LT=isTry();ST={pages:{},day:null};if(isTry())return;
  try{const db=await api.db();if(db){const s=await db.doc('kocornell/state').get();if(s.exists&&s.data())ST=Object.assign({pages:{},day:null},s.data())}}catch(e){}}
function save(){if(isTry())return;clearTimeout(SAVET);SAVET=setTimeout(async()=>{try{const db=await api.db();if(db)await db.doc('kocornell/state').set(Object.assign({},ST,{at:new Date().toISOString()}))}catch(e){}},250)}
function rec(r){if(isTry())return;api.push(r)}
/* ---------- 오늘 할 것 ---------- */
function nextNew(){return PAGES().find(p=>!(ST.pages[p.id]&&ST.pages[p.id].done))}
function due(){return PAGES().filter(p=>{const s=ST.pages[p.id];return s&&s.done&&s.next&&s.next<=today()}).sort((a,b)=>ST.pages[a.id].next<ST.pages[b.id].next?-1:1).slice(0,2).map(p=>p.id)}
function newNP(id){return {id,ph:'recall',i:0,picks:{},red:[],tapSame:0,findMiss:0,cue:{},cueMiss:{},cueI:0,sum:[],sumTry:0,t0:Date.now()}}
function ensureDay(){const t=today();if(ST.day&&ST.day.date===t)return ST.day;const nx=nextNew();
  ST.day={date:t,rv:due(),rvi:0,ri:0,rvAns:{},rvT0:Date.now(),newId:nx?nx.id:null,np:nx?newNP(nx.id):null,ph:'rv'};if(!ST.day.rv.length)ST.day.ph=ST.day.newId?'new':'end';save();return ST.day}
function stepsBar(D){const L=[];if(D.rv.length)L.push([`🙈 가리고 떠올리기 ${D.rv.length}쪽`,D.ph==='rv'?'on':'ok']);
  if(D.newId){const P=page(D.newId);const ph=D.np&&D.np.ph;const S=[['recall','① 떠올리기'],['compare','② 교재 펼치기'],['cue','③ 단서'],['sum','④ 요약'],['copy','⑤ 옮겨 쓰기']];const k=S.findIndex(s=>s[0]===ph);
    L.push([`📕 ${P.w}주차 ${P.a}`,D.ph==='new'?'on':D.ph==='end'?'ok':'']);if(D.ph==='new')S.forEach((s,i)=>L.push([s[1],i===k?'on':i<k||ph==='done'?'ok':'']))}
  return `<div class="cn-steps">${L.map(([t,c])=>`<span class="${c}">${c==='ok'?'✓ ':''}${t}</span>`).join('')}</div>`}
function frame(D,body){const main=api.main();main.innerHTML=css()+`<div class="cn-card"><div class="cn-top"><h2 style="margin:0">📕 오늘의 코넬노트</h2>${isTry()?tryPicker():''}</div>${stepsBar(D)}</div>`+body;window.scrollTo(0,0);bindTry()}
function tryPicker(){return `<span><select id="cnTryPick" style="font:inherit;font-size:14px;padding:4px"><option value="">👀 쪽 골라 해 보기</option>${PAGES().map(p=>`<option value="${p.id}" ${TRYPICK===p.id?'selected':''}>${p.w}주차 ${p.a} · ${esc(p.t)}</option>`).join('')}<option value="rv:${PAGES()[0]?PAGES()[0].id:''}">🙈 가리고 떠올리기 해 보기</option></select></span>`}
function bindTry(){const s=$('#cnTryPick');if(!s)return;s.onchange=()=>{const v=s.value;if(!v)return;TRYPICK=v;
  if(v.startsWith('rv:')){const id=v.slice(3);ST.pages[id]=ST.pages[id]||{done:today(),lv:0,next:today(),red:[]};ST.day={date:today(),rv:[id],rvi:0,ri:0,rvAns:{},rvT0:Date.now(),newId:null,np:null,ph:'rv'}}
  else ST.day={date:today(),rv:[],rvi:0,ri:0,rvAns:{},newId:v,np:newNP(v),ph:'new'};render()}}
async function viewToday(){api.main().innerHTML='<div class="card muted">불러오는 중…</div>';await load();ensureDay();render()}
function render(){const D=ST.day;if(D.ph==='rv')return renderRv(D);if(D.ph==='new')return renderNew(D);return renderEnd(D)}
/* ---------- 🙈 가리고 떠올리기 ---------- */
function renderRv(D){const id=D.rv[D.rvi];const P=page(id);if(!P){D.rvi++;return nextRv(D)}
  const R=P.rows,r=R[D.ri],pr=parse(r.n);const k=id+':'+D.ri;const a=D.rvAns[k];
  const opts=seeded(pr.opts,k);
  frame(D,`<div class="cn-card"><div class="cn-top"><b>🙈 ${P.w}주차 ${P.a} · ${esc(P.t)}</b><span class="cn-pill">${D.rvi+1} / ${D.rv.length}쪽 · ${D.ri+1} / ${R.length}줄</span></div>
   <div class="muted" style="margin-top:4px">노트는 가렸어요. 왼쪽 단서 질문만 보고 떠올려요.</div>
   <div class="cn-sheet"><div class="cn-hd"><b>${esc(P.t)}</b><span class="muted" style="font-size:13px">${esc(P.path)}</span></div>
    <div class="cn-cue"><div class="cn-lab">❓ 단서</div>${R.map((x,i)=>`<div class="cn-ln ${i===D.ri?'cur':''}">${esc(x.cue)}</div>`).join('')}</div>
    <div class="cn-note"><div class="cn-lab">📝 노트</div>${R.map((x,i)=>{const kk=id+':'+i;const v=D.rvAns[kk];return `<div class="cn-ln ${i===D.ri?'cur':''}">${i<D.ri||(i===D.ri&&v)?`<span class="${v&&v.ok?'':'cn-red'}">${esc(full(x.n))}</span>`:i===D.ri?`${esc(pr.pre)}<span class="cn-gap">?</span>${esc(pr.post)}`:'<span class="muted">🙈</span>'}</div>`}).join('')}</div></div>
   ${a?`<div class="cn-msg">${a.ok?'맞았어요 ✓':'노트에는 <b>'+esc(pr.ans)+'</b>(으)로 적혀 있어요. 빨간 줄로 표시했어요.'}</div><div class="cn-go"><button class="cn-btn" id="cnNext">다음 ▶</button></div>`
     :`<div class="cn-opts">${opts.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`}</div>`);
  api.main().querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{D.rvAns[k]={ok:b.dataset.o===pr.ans,pick:b.dataset.o};save();renderRv(D)});
  const nb=$('#cnNext');if(nb)nb.onclick=()=>{if(D.ri<R.length-1){D.ri++;save();renderRv(D)}else finishRvPage(D,P)}}
function finishRvPage(D,P){const n=P.rows.length;const miss=P.rows.map((r,i)=>D.rvAns[P.id+':'+i]).filter(a=>!a||!a.ok).length;
  const s=ST.pages[P.id]||(ST.pages[P.id]={});if(!miss){s.lv=Math.min((s.lv||0)+1,INT.length-1);s.next=addD(today(),INT[s.lv])}else{s.lv=0;s.next=addD(today(),1)}
  s.rv=(s.rv||[]).concat([{d:today(),first:n-miss,n}]).slice(-12);
  rec({type:'cornell-rv',page:P.id,w:P.w,area:P.a,title:P.t,n,first:n-miss,miss:P.rows.filter((r,i)=>{const a=D.rvAns[P.id+':'+i];return !a||!a.ok}).map(r=>r.cue),next:s.next,sec:Math.round((Date.now()-(D.rvT0||Date.now()))/1000)});
  D.rvi++;D.ri=0;D.rvT0=Date.now();nextRv(D)}
function nextRv(D){if(D.rvi<D.rv.length){save();return renderRv(D)}D.ph=D.newId?'new':'end';save();render()}
/* ---------- 📕 새 한 쪽 ---------- */
function renderNew(D){const N=D.np,P=page(N.id);if(!P){D.ph='end';save();return render()}
  ({recall:stRecall,compare:stCompare,cue:stCue,sum:stSum,copy:stCopy,done:stDone})[N.ph](D,N,P)}
const shown=P=>P.rows.map((r,i)=>i).filter(i=>!P.rows[i].x);
function mine(P,N,i){const r=P.rows[i];if(r.x)return null;const pr=parse(r.n),pk=N.picks[i];return {pr,pk,ok:pk===pr.ans}}
function noteLine(P,N,i,o){const r=P.rows[i];const red=N.red.includes(i);
  if(red)return `<span class="cn-red">${esc(full(r.n))}</span>`;if(r.x)return '';const m=mine(P,N,i);
  return `${esc(m.pr.pre)}<span class="cn-gap ${m.pk==null||m.pk==='?'?'unk':''}">${m.pk==null?'?':m.pk==='?'?'몰라요':esc(m.pk)}</span>${esc(m.pr.post)}`}
function sheet(P,N,o){o=o||{};const rows=P.rows.map((r,i)=>i).filter(i=>o.all||!P.rows[i].x||N.red.includes(i));
  return `<div class="cn-sheet"><div class="cn-hd"><b>${esc(P.t)}</b><span class="muted" style="font-size:13px">${P.w}주차 · ${esc(P.path)}</span></div>
   <div class="cn-cue"><div class="cn-lab">❓ 단서</div>${rows.map(i=>`<div class="cn-ln ${o.cur===i?'cur':''}">${o.cues&&N.cue[i]!=null?esc(P.rows[i].cue):o.cues?'<span class="muted">?</span>':i===rows[0]?'<span class="muted" style="font-size:13px">③에서 질문을 골라 채워요</span>':''}</div>`).join('')}</div>
   <div class="cn-note"><div class="cn-lab">📝 노트</div>${rows.map(i=>`<div class="cn-ln ${o.cur===i?'cur':''}">${noteLine(P,N,i)}</div>`).join('')}</div>
   <div class="cn-sum"><div class="cn-lab">✏️ 요약</div>${o.sum?esc(P.sum.p.join(' ')):''}</div></div>`}
function stRecall(D,N,P){const S=shown(P);if(N.i>=S.length)N.i=S.length-1;const i=S[N.i],m=mine(P,N,i);const opts=seeded(m.pr.opts,P.id+i);const all=S.every(k=>N.picks[k]!=null);
  frame(D,`<div class="cn-card"><div class="cn-top"><b>① 교재 안 보고 떠올리기</b><span class="cn-pill">${P.w}주차 ${P.a} · ${N.i+1} / ${S.length}줄</span></div>
   <div class="muted" style="margin-top:4px">${AICON[P.a]||''} <b>${esc(P.t)}</b> 시간에 배운 걸 떠올려 빈칸을 채워요. 모르면 「🤔 몰라요」. 정답은 ②에서 교재를 보고 내가 고쳐요.</div>
   ${sheet(P,N,{cur:i})}
   <div class="cn-opts">${opts.map(o=>`<button data-o="${esc(o)}" style="${N.picks[i]===o?'background:#eaf1fb':''}">${esc(o)}</button>`).join('')}<button class="unk" data-o="?" style="${N.picks[i]==='?'?'background:#f1f1f1':''}">🤔 몰라요</button></div>
   <div class="cn-go"><button class="cn-btn g" id="cnPrev" ${N.i?'':'disabled'}>◀ 이전 줄</button>${all?`<button class="cn-btn" id="cnTo">다 떠올렸어요 · 교재 펼치기 ▶</button>`:''}</div></div>`);
  api.main().querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{N.picks[i]=b.dataset.o;const nx=S.findIndex((k,j)=>j>N.i&&N.picks[k]==null);N.i=nx>=0?nx:Math.min(N.i+1,S.length-1);save();stRecall(D,N,P)});
  $('#cnPrev').onclick=()=>{if(N.i){N.i--;stRecall(D,N,P)}};const t=$('#cnTo');if(t)t.onclick=()=>{N.ph='compare';save();renderNew(D)}}
const differs=(P,N,i)=>{const r=P.rows[i];if(r.x)return true;return N.picks[i]!==parse(r.n).ans};
function stCompare(D,N,P){const need=P.rows.map((r,i)=>i).filter(i=>differs(P,N,i));const left=need.filter(i=>!N.red.includes(i));
  frame(D,`<div class="cn-card"><div class="cn-top"><b>② 교재 펼치기</b><span class="cn-pill">${P.w}주차 수업 정리 ${P.rows.length}줄</span></div>
   <div class="muted" style="margin-top:4px">아래는 ${P.w}주차 수업 정리예요. 내 노트에 <b>없거나 다르게 쓴 줄</b>만 눌러요. 누른 줄은 <span class="cn-red">빨간 글씨</span>로 내 노트에 붙어요.</div>
   <div class="cn-wide" style="margin-top:6px"><div>${sheet(P,N)}</div>
   <div><div class="cn-lab" style="margin-top:12px">📖 ${P.w}주차 수업 정리</div><div class="cn-src">${P.rows.map((r,i)=>`<button data-r="${i}" class="${N.red.includes(i)?'got':N.same&&N.same.includes(i)?'same':N.hint&&left.includes(i)?'hint':''}">${N.red.includes(i)?'＋ ':N.same&&N.same.includes(i)?'✓ ':''}${esc(full(r.n))}</button>`).join('')}</div></div></div>
   <div class="cn-msg" id="cnMsg">${N.msg||''}</div>
   <div class="cn-go"><button class="cn-btn g" id="cnBack">◀ 떠올리기로</button><button class="cn-btn" id="cnFound">다 찾았어요 ▶</button></div></div>`);
  api.main().querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const i=+b.dataset.r;if(N.red.includes(i))return;
    if(differs(P,N,i)){N.red.push(i);N.msg=P.rows[i].x?'내 노트에 없던 줄이에요. 빨간 글씨로 더했어요.':'내 노트와 달랐던 줄이에요. 빨간 글씨로 고쳤어요.'}
    else{N.same=N.same||[];if(!N.same.includes(i)){N.same.push(i);N.tapSame++}N.msg='이 줄은 내 노트와 같아요 👍'}save();stCompare(D,N,P)});
  $('#cnBack').onclick=()=>{N.ph='recall';N.i=0;N.msg='';save();renderNew(D)};
  $('#cnFound').onclick=()=>{const l=need.filter(i=>!N.red.includes(i));if(l.length){N.findMiss++;if(N.findMiss>=2)N.hint=1;N.msg=`아직 내 노트와 다른 줄이 ${l.length}개 더 있어요.${N.hint?' 점선 줄을 살펴봐요.':' 한 줄씩 견주어 봐요.'}`;save();return stCompare(D,N,P)}
    N.ph='cue';N.msg='';N.cueI=0;save();renderNew(D)}}
function cueRows(P){return P.rows.map((r,i)=>i)}
function stCue(D,N,P){const C=cueRows(P);const i=C[N.cueI];const others=seeded(C.filter(k=>k!==i),P.id+'c'+i).slice(0,2).map(k=>P.rows[k].cue);
  const opts=seeded([P.rows[i].cue].concat(others),P.id+'cue'+i);const miss=N.cueMiss[i]||0;const done=N.cue[i]!=null;
  frame(D,`<div class="cn-card"><div class="cn-top"><b>③ 단서 질문 고르기</b><span class="cn-pill">${N.cueI+1} / ${C.length}줄</span></div>
   <div class="muted" style="margin-top:4px">밝은 노트 줄을 보고, 그 줄의 답이 나오는 <b>질문</b>을 골라 왼쪽 단서 칸에 적어요. 나중에 노트를 가리고 이 질문만 보며 떠올려요.</div>
   ${sheet(P,N,{cur:i,cues:1})}
   ${done?`<div class="cn-msg">${miss>=2?'이 질문이 맞아요. 단서 칸에 적었어요.':'맞아요 ✓'}</div><div class="cn-go"><button class="cn-btn" id="cnNext">${N.cueI<C.length-1?'다음 줄 ▶':'다음: 요약 ▶'}</button></div>`
     :`<div class="cn-opts">${opts.map(o=>`<button data-c="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="cn-msg">${miss?'이 줄의 답이 나오는 질문이 아니에요. 다시 골라 봐요.':''}</div>`}</div>`);
  api.main().querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{if(b.dataset.c===P.rows[i].cue){N.cue[i]=1}else{N.cueMiss[i]=(N.cueMiss[i]||0)+1;if(N.cueMiss[i]>=2)N.cue[i]=1}save();stCue(D,N,P)});
  const nb=$('#cnNext');if(nb)nb.onclick=()=>{if(N.cueI<C.length-1){N.cueI++}else{N.ph='sum'}save();renderNew(D)}}
function stSum(D,N,P){const pool=seeded(P.sum.p.concat(P.sum.f),P.id+'s');const used=N.sum;const ok=N.sumOk;
  frame(D,`<div class="cn-card"><div class="cn-top"><b>④ 요약 칸 채우기</b><span class="cn-pill">조각 ${P.sum.p.length}개 · 가짜 ${P.sum.f.length}개</span></div>
   <div class="muted" style="margin-top:4px">이 쪽 전체를 한두 문장으로. 조각을 <b>순서대로</b> 눌러 이어요. 잘못 넣은 조각은 다시 누르면 빠져요. 가짜 조각도 섞여 있어요.</div>
   ${sheet(P,N,{cues:1,all:0})}
   <div class="cn-lab" style="margin-top:12px">✏️ 내 요약</div><div class="cn-sline">${used.length?used.map((t,k)=>`<button data-u="${k}" ${ok?'disabled':''}>${esc(t)}</button>`).join(''):'<span class="muted">조각을 눌러요</span>'}</div>
   ${ok?'':`<div class="cn-opts">${pool.map(t=>`<button data-p="${esc(t)}" ${used.includes(t)?'disabled':''}>${esc(t)}</button>`).join('')}</div>`}
   <div class="cn-msg">${ok?(N.sumTry>2?'정답 순서로 맞췄어요. 소리 내어 한 번 읽어 봐요.':'맞아요 ✓ 이 쪽이 한두 문장으로 정리됐어요.'):N.sumMsg||''}</div>
   <div class="cn-go">${ok?`<button class="cn-btn" id="cnNext">다음: 옮겨 쓰기 ▶</button>`:`<button class="cn-btn" id="cnChk" ${used.length?'':'disabled'}>확인</button>`}</div></div>`);
  api.main().querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{N.sum.push(b.dataset.p);N.sumMsg='';save();stSum(D,N,P)});
  api.main().querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{N.sum.splice(+b.dataset.u,1);save();stSum(D,N,P)});
  const c=$('#cnChk');if(c)c.onclick=()=>{N.sumTry++;const good=N.sum.length===P.sum.p.length&&N.sum.every((t,k)=>t===P.sum.p[k]);
    if(good)N.sumOk=1;else if(N.sumTry>=3){N.sum=P.sum.p.slice();N.sumOk=1}else{const k=N.sum.findIndex((t,j)=>t!==P.sum.p[j]);N.sumMsg=k<0?'조각이 아직 모자라요.':P.sum.f.includes(N.sum[k])?`${k+1}번째 조각은 이 쪽 내용과 맞지 않아요.`:`${k+1}번째 조각부터 순서를 다시 봐요.`}
    save();stSum(D,N,P)};
  const nb=$('#cnNext');if(nb)nb.onclick=()=>{N.ph='copy';save();renderNew(D)}}
/* ✍️ 손글씨로 옮겨 쓰기 */
function stCopy(D,N,P){const paper=COPY==='paper';
  frame(D,`<div class="cn-card"><div class="cn-top"><b>⑤ ✍️ 손글씨로 옮겨 쓰기</b><span class="cn-pill">${paper?'종이 코넬노트':'S펜'}</span></div>
   <div class="muted" style="margin-top:4px">${paper?'다 만든 쪽을 보고 종이 코넬노트에 옮겨 써요. 왼쪽 단서, 오른쪽 노트, 아래 요약 자리 그대로.':'다 만든 쪽을 보고 아래 칸에 S펜으로 옮겨 써요. 왼쪽 단서 · 오른쪽 노트 · 아래 요약 자리 그대로. 빨간 줄은 빨간 펜으로.'}</div>
   ${sheet(P,N,{cues:1,sum:1})}
   ${paper?'':`<div class="row" style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap" id="cnTools">${[['#1c2533','검정'],['#c8462f','빨강'],['#2456c7','파랑']].map(([c,l],k)=>`<button class="cn-btn g" data-pc="${c}" style="${k===0?'background:#eaf1fb':''}">● ${l}</button>`).join('')}<button class="cn-btn g" id="cnUndo">↶ 되돌리기</button><button class="cn-btn g" id="cnClr">전체 지우기</button></div>
   <div style="position:relative;margin-top:8px"><canvas class="cn-pad" id="cnPad"></canvas><div style="position:absolute;left:32%;top:0;bottom:16%;border-left:2px solid #c9d5ea;pointer-events:none"></div><div style="position:absolute;left:0;right:0;bottom:16%;border-top:2px solid #c9d5ea;pointer-events:none"></div></div>`}
   <div class="cn-msg" id="cnMsg"></div>
   <div class="cn-go"><button class="cn-btn" id="cnSave">${paper?'종이에 다 옮겨 썼어요 ▶':'다 옮겨 썼어요 · 저장'}</button></div></div>`);
  let pad=null;if(!paper&&api.Pad){pad=new api.Pad($('#cnPad'));api.main().querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{pad.color=b.dataset.pc;pad.mode='pen';api.main().querySelectorAll('[data-pc]').forEach(x=>x.style.background=x===b?'#eaf1fb':'')});$('#cnUndo').onclick=()=>pad.undo();$('#cnClr').onclick=()=>pad.clear()}
  $('#cnSave').onclick=async()=>{let img=null;if(pad){if(pad.strokes.length<8&&!isTry()){$('#cnMsg').textContent='아직 옮겨 쓴 게 거의 없어요. 다 쓰고 눌러요.';return}img=pad.snap(1000)}
    const b=$('#cnSave');b.disabled=true;b.textContent='저장 중…';
    if(img&&!isTry()){try{const db=await api.db();if(db)await db.doc('kocornellInk/'+P.id).set({img,d:today(),at:new Date().toISOString()})}catch(e){}}
    finishPage(D,N,P,{ink:!!img,strokes:pad?pad.strokes.length:0,paper})}}
function finishPage(D,N,P,cp){const S=shown(P);const first=S.filter(i=>N.picks[i]===parse(P.rows[i].n).ans).length;const unk=S.filter(i=>N.picks[i]==='?').length;
  const cueFirst=cueRows(P).filter(i=>!N.cueMiss[i]).length;
  ST.pages[P.id]={done:today(),lv:0,next:addD(today(),INT[0]),red:N.red.slice(),picks:Object.assign({},N.picks),ink:cp.ink,rv:[]};
  rec({type:'cornell',page:P.id,w:P.w,area:P.a,title:P.t,n:S.length,first,unk,extra:P.rows.length-S.length,added:N.red.length,tapSame:N.tapSame,findMiss:N.findMiss,cueN:P.rows.length,cueFirst,sumTry:N.sumTry,copy:cp.paper?'paper':cp.ink?'pen':'none',strokes:cp.strokes,
    missRows:N.red.map(i=>P.rows[i].cue),sec:Math.round((Date.now()-(N.t0||Date.now()))/1000)});
  N.ph='done';D.ph='end';save();render()}
function stDone(D,N,P){D.ph='end';render()}
function renderEnd(D){const P=D.newId&&page(D.newId);const N=D.np;
  if(!D.fin){D.fin=1;rec({type:'cornell-day',rv:D.rv.length,page:D.newId||null,newDone:!!(N&&N.ph==='done')});save();api.flush&&api.flush()}
  const more=!nextNew();
  frame(D,`<div class="cn-card" style="text-align:center"><div style="font-size:42px">📕</div><h2 style="margin:4px 0">오늘 코넬노트 끝!</h2>
   <div class="muted">${D.rv.length?`가리고 떠올린 쪽 ${D.rv.length}개`:''}${D.rv.length&&P?' · ':''}${P&&N&&N.ph==='done'?`새 쪽: ${P.w}주차 ${P.a} 「${esc(P.t)}」`:''}${!D.rv.length&&!(N&&N.ph==='done')?(more?'만들 새 쪽이 아직 없어요. 다음 주차 쪽을 준비하고 있어요.':''):''}</div></div>
   ${P&&N&&N.ph==='done'?`<div class="cn-card"><div class="cn-lab">📚 내 책에 붙었어요</div>${sheet(P,N,{cues:1,sum:1})}<div class="muted" style="margin-top:6px">검정 = 혼자 떠올린 줄 · <span class="cn-red">빨강 = 교재 보고 더한 줄</span> → 빨간 줄은 가리고 떠올리기에 다시 나와요.</div></div>`:''}
   <div class="cn-go" style="justify-content:center"><button class="cn-btn g" id="cnBook">📚 내 책 보기</button><button class="cn-btn" id="cnEnd">오늘 국어 끝 ✓</button></div>`);
  $('#cnBook').onclick=()=>viewBook();$('#cnEnd').onclick=()=>api.done&&api.done()}
/* ---------- 📚 내 책 ---------- */
async function viewBook(){api.main().innerHTML='<div class="card muted">불러오는 중…</div>';await load();const W=[...new Set(PAGES().map(p=>p.w))];
  let h=css()+`<div class="cn-card cn-book"><h2 style="margin:0">📚 내 국어 코넬노트</h2><div class="muted">주차 순서로 쌓여요. 검정 = 혼자 떠올린 줄 · <span class="cn-red">빨강 = 교재 보고 더한 줄</span></div>`;
  W.forEach(w=>{h+=`<h3>${w}주차</h3>`;PAGES().filter(p=>p.w===w).forEach(p=>{const s=ST.pages[p.id];
    if(!s||!s.done){h+=`<div class="cn-lock">${AICON[p.a]||''} ${p.a} · ${esc(p.t)} — 아직 안 만든 쪽</div>`;return}
    const N={red:s.red||[],picks:s.picks||{},cue:Object.fromEntries(p.rows.map((r,i)=>[i,1]))};
    h+=`<details style="margin-top:6px"><summary style="font-size:17px;cursor:pointer">${AICON[p.a]||''} <b>${p.a} · ${esc(p.t)}</b> <span class="muted" style="font-size:13px">${s.done.slice(5).replace('-','/')} 만듦 · 빨강 ${N.red.length}줄${s.next?` · 다음 떠올리기 ${s.next.slice(5).replace('-','/')}`:''}</span></summary>${sheet(p,N,{cues:1,sum:1})}<div data-ink="${p.id}"></div></details>`})});
  h+='</div>';api.main().innerHTML=h;
  if(!isTry())api.main().querySelectorAll('[data-ink]').forEach(async el=>{const det=el.closest('details');det.addEventListener('toggle',async()=>{if(!det.open||el.dataset.l)return;el.dataset.l=1;try{const db=await api.db();const s=db&&await db.doc('kocornellInk/'+el.dataset.ink).get();if(s&&s.exists&&s.data()&&s.data().img)el.innerHTML=`<div class="cn-lab" style="margin-top:8px">✍️ 내 손글씨</div><img class="cn-ink" src="${s.data().img}">`}catch(e){}})})}
return {viewToday,viewBook,reset(){LOADED=false;ST=null;TRYPICK=null}};
};
