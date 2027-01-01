/* 📕 계단국어 코넬노트 = 단권화 + 노트필기 첨삭 (엄마 12/20)
   엄마: 「중요 내용은 다 넣고 마지막 한 줄만 시훈이가 쓰고 첨삭」, 「그런 식으로 늘려 가자」, 「글씨도 지적」, 실물 공책 4권(비문학·문학·문법·스키마).
   하루(일요일 쉼): 🙈 가리고 떠올리기(지난 쪽, 1·3·7·14·30일, 하루 최대 2쪽)
     → 📕 오늘 쪽(엄마 순서): 🧱 위에서부터 단서 눌러 열기 → 줄마다 노트 객관식 3개 중(끝 N줄 빼고, 가짜 섞임, 두 번 기회) → ✍️ 공책에 전체 옮겨 쓰기 「다 옮겨 썼어요」
     → 🔓 그때 끝 N줄의 단서가 열림 → 시훈이가 교재 보고 그 줄을 직접 정리 → 📷 공책 사진 → AI 첨삭(서버 koNote: 내가 쓴 줄 핵심·줄이기·기호, 글씨 1~2개) → 모범 줄 보고 빨간 펜으로 고치기 → 📚 내 책.
   빈 줄 늘리기: 내가 쓴 줄이 모두 핵심을 담은 쪽이 3번 이어지면 다음 쪽부터 빈 줄 +1(1줄 → … → 혼자 한 쪽).
   상태: 가족 Firebase kocornell/state(v:3, 답마다 저장, 끄면 그 자리부터). 사진은 저장 안 함(첨삭 글만). 기록: results {type:'cornell'(v:3)|'cornell-rv'|'cornell-day'}.
   👀 미리보기(HUBTRY)는 상태·기록을 저장 안 함(첨삭 요청만 trial 표시로 보냄). */
window.KoCornell=function(api){
const $=api.$, PAGES=()=>window.KO_CN_PAGES||[], TIPS=()=>window.KO_CN_TIPS||[];
const INT=[1,3,7,14,30], UP=3;
// 엄마 1/1 「당분간 손으로 쓰는 건 안 될 것 같아」 → HAND=false: 옮겨 쓰기·직접 쓰기·사진·첨삭을 끄고, 마지막 줄은 낱말 블록으로 만들고, 노트 가리고 떠올리기. 다시 손글씨로 돌아가려면 true.
const HAND=false;
let ST=null, LOADED=false, LT=null, SAVET=null, TRYPICK=null, BUSY=false;
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&SAVET){clearTimeout(SAVET);SAVET=null;save(1)}});
const isTry=()=>!!window.HUBTRY;
const today=()=>api.today();
const addD=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AICON={'비문학':'🔍','문학':'🌸','문법':'🔤','스키마':'🏛'};
const AREAS=['비문학','문학','문법','스키마'];
function seeded(arr,seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);const rnd=()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296};   // 정답이 늘 같은 자리에 안 오게(mulberry32)
  const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const page=id=>PAGES().find(p=>p.id===id);
const tipOf=P=>{const L=TIPS();if(!L.length)return '';const i=PAGES().indexOf(P);return L[Math.max(0,i)%L.length]};
const blankOf=(P,b)=>{const n=P.rows.length;const k=Math.max(1,Math.min(n,b||1));return P.rows.map((r,j)=>j).filter(j=>j>=n-k)};
function css(){return `<style>
.cn-card{background:#fff;border:2px solid #c9d5ea;border-radius:16px;padding:14px 16px;margin-bottom:12px}
.cn-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.cn-pill{background:#eaf1fb;color:#2f5fa3;border-radius:10px;padding:2px 10px;font-size:14px}
.cn-steps{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.cn-steps span{font-size:13px;border:1.5px solid #c9d5ea;border-radius:8px;padding:2px 8px;color:#556}.cn-steps span.on{border-color:#2f5fa3;color:#2f5fa3;font-weight:700}.cn-steps span.ok{color:#2e7d4f;border-color:#9fcdb0}
.cn-tip{background:#fff8e6;border:2px solid #e8c66a;border-radius:14px;padding:8px 12px;font-size:16px;margin-bottom:10px}
.cn-sheet{border:2.5px solid #1c2533;border-radius:10px;background:#fffdf7;display:grid;grid-template-columns:minmax(110px,34%) 1fr}
.cn-hd{grid-column:1/3;border-bottom:2.5px solid #1c2533;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.cn-hd b{color:#2f5fa3;font-size:19px}
.cn-cue{border-right:2.5px solid #1c2533;padding:6px 10px;background:#f5f8fd}
.cn-note{padding:6px 12px}
.cn-sum{grid-column:1/3;border-top:2.5px solid #1c2533;padding:8px 12px;background:#f7fbf5;min-height:44px;font-size:16px}
.cn-lab{color:#2f5fa3;font-weight:700;font-size:15px;margin:2px 0 4px}
.cn-ln{min-height:46px;border-bottom:1px dashed #c9d5ea;padding:6px 0;display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:16px;line-height:1.45}
.cn-ln:last-child{border-bottom:none}
.cn-ln.cur{background:#eaf1fb;border-radius:8px;padding-left:6px}
.cn-ln.mine{background:#fff6e0;border-radius:8px;padding-left:6px}
.cn-src{font-size:12px;color:#8a7a4a;border:1px solid #e3d9b8;border-radius:6px;padding:0 5px;white-space:nowrap}
.cn-red{color:#c8462f}
.cn-me{font-size:13px;color:#556}
.cn-opts{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.cn-opts button{font:inherit;font-size:16px;text-align:left;border:2px solid #2f5fa3;background:#fff;color:#1c2533;border-radius:12px;padding:8px 14px;cursor:pointer}
.cn-msg{margin-top:10px;font-size:15px;color:#2f5fa3;min-height:22px}
.cn-go{display:flex;justify-content:flex-end;gap:8px;margin-top:12px;flex-wrap:wrap}
.cn-btn{font:inherit;font-size:16px;background:#2f5fa3;color:#fff;border:0;border-radius:12px;padding:10px 18px;cursor:pointer}
.cn-btn.g{background:#fff;color:#2f5fa3;border:2px solid #2f5fa3}
.cn-btn.s{font-size:13px;padding:3px 9px;border-radius:8px}
.cn-btn:disabled{opacity:.4}
.cn-fb li{margin:6px 0;font-size:17px;line-height:1.5}
.cn-good{color:#2e7d4f}.cn-fix{color:#b0561f}
.cn-book h3{color:#2f5fa3;margin:14px 0 4px}
.cn-lock{color:#999;border:2px dashed #ccd;border-radius:12px;padding:8px 12px;margin-top:6px}
</style>`}
/* ---------- 상태 저장 ---------- */
async function load(){if(LOADED&&LT===isTry())return;LOADED=true;LT=isTry();ST={v:3,pages:{},day:null,blank:1,streak:0};if(isTry()&&!window.PDAY)return;
  try{const db=await api.db();if(db){const s=await db.doc('kocornell/state').get();if(s.exists&&s.data())ST=Object.assign({pages:{},day:null,blank:1,streak:0},s.data())}}catch(e){}
  if(ST.v!==3)ST={v:3,pages:{},day:null,blank:1,streak:0}}   // 12/20 앞 판(빈칸·필기 고르기)은 시훈이가 쓰기 전에 바뀜 → 버림
function save(now){if(isTry())return;clearTimeout(SAVET);const go=async()=>{try{const db=await api.db();if(db)await db.doc('kocornell/state').set(Object.assign({},ST,{v:3,at:new Date().toISOString()}))}catch(e){}};if(now)return go();SAVET=setTimeout(go,250)}
function rec(r){if(isTry())return;api.push(r)}
/* ---------- 오늘 할 것 ---------- */
// 엄마 1/4부터 「무조건」 국어 요일: 월 비문학 · 화 문학 · 수 문법 · 목 스키마 → 그 요일 영역에서 안 한 쪽 중 가장 앞 주차. 금 = 이번 주 쪽 🙈 떠올리기만(새 쪽 없음). 주말·그 영역이 다 끝났으면 아무 영역 순서대로.
const DOW_AREA={1:'비문학',2:'문학',3:'문법',4:'스키마'};
function wday(){return new Date(today()+'T12:00:00').getDay()}
function nextNew(){const L=PAGES().filter(p=>!(ST.pages[p.id]&&ST.pages[p.id].done));const a=DOW_AREA[wday()];return (a&&L.find(p=>p.a===a))||L[0]}
function due(){return PAGES().filter(p=>{const s=ST.pages[p.id];return s&&s.done&&s.next&&s.next<=today()}).sort((a,b)=>ST.pages[a.id].next<ST.pages[b.id].next?-1:1).slice(0,2).map(p=>p.id)}
function newNP(id){return {id,ph:'block',cq:{},bk:{},blank:ST.blank||1,hint:{},t0:Date.now(),fb:null}}
function friRv(){const d=due();const rest=PAGES().filter(p=>{const s=ST.pages[p.id];return s&&s.done&&!d.includes(p.id)}).sort((a,b)=>ST.pages[a.id].done<ST.pages[b.id].done?1:-1).map(p=>p.id);return d.concat(rest).slice(0,4)}
function ensureDay(){const t=today();if(ST.day&&ST.day.date===t)return ST.day;const fri=wday()===5,frv=fri?friRv():null;const nx=fri&&frv.length?null:nextNew();
  ST.day={date:t,rv:fri&&frv.length?frv:due(),rvi:0,ri:0,rvAns:{},rvT0:Date.now(),newId:nx?nx.id:null,np:nx?newNP(nx.id):null,ph:'intro'};save();return ST.day}   // 엄마 12/20 「그 순서를 먼저 알려 주고 시작하자 매일」
// 진행률(엄마 12/20 「진행율 상단에 띄워 주기」): 오늘 할 순서를 위에 늘 보여 주고, 지금 몇 번째인지
function dayStepsList(D){const L=[];if(D.rv.length)L.push(['rv','🙈 떠올리기']);if(D.newId)(HAND?[['block','🧱 단서·노트 고르기'],['copy','✍️ 옮겨 쓰기'],['sheet','🔓 내 줄 정리'],['photo','📷 사진'],['fb','🖍 첨삭']]:[['block','🧱 단서·노트 고르기'],['build','🧩 마지막 줄 만들기'],['cover','🙈 가리고 떠올리기']]).forEach(x=>L.push(x));return L}
function stepsBar(D){const L=dayStepsList(D);if(!L.length)return '';const ph=D.ph==='intro'?'intro':D.ph==='rv'?'rv':D.ph==='new'?(D.np&&D.np.ph):'end';
  let k=L.findIndex(x=>x[0]===ph);if(ph==='end'||ph==='done')k=L.length;const pre=ph==='intro';const pct=pre?0:Math.round(k/L.length*100);
  return `<div style="margin-top:8px;display:flex;align-items:center;gap:10px"><div style="flex:1;height:10px;background:#e6ecf5;border-radius:6px;overflow:hidden"><div style="width:${pct}%;height:100%;background:#2f5fa3"></div></div><b style="color:#2f5fa3;font-size:15px;white-space:nowrap">${pre?'시작 전 · '+L.length+'단계':Math.min(k+1,L.length)+' / '+L.length+(k>=L.length?' 끝':'')}</b></div>
   <div class="cn-steps">${L.map(([id,t],i)=>`<span class="${i===k?'on':i<k?'ok':''}">${i<k?'✓ ':''}${i+1}. ${t}</span>`).join('')}</div>`}
function frame(D,body){const main=api.main();main.innerHTML=css()+`<div class="cn-card"><div class="cn-top"><h2 style="margin:0">📕 오늘의 코넬노트</h2>${isTry()?tryPicker():''}</div>${stepsBar(D)}</div>`+body;window.scrollTo(0,0);bindTry()}
function tryPicker(){return `<span><select id="cnTryPick" style="font:inherit;font-size:14px;padding:4px"><option value="">👀 쪽 골라 해 보기</option>${PAGES().map(p=>`<option value="${p.id}" ${TRYPICK===p.id?'selected':''}>${p.w}주차 ${p.a} · ${esc(p.t)}</option>`).join('')}${[1,2,3].map(b=>`<option value="b:${b}" ${TRYPICK==='b:'+b?'selected':''}>빈 줄 ${b}개로 해 보기</option>`).join('')}${PAGES()[0]?`<option value="rv:${PAGES()[0].id}">🙈 가리고 떠올리기 해 보기</option>`:''}</select></span>`}
function bindTry(){const s=$('#cnTryPick');if(!s)return;s.onchange=()=>{const v=s.value;if(!v)return;TRYPICK=v;
  if(v.startsWith('rv:')){const id=v.slice(3);ST.pages[id]=ST.pages[id]||{done:today(),lv:0,next:today()};ST.day={date:today(),rv:[id],rvi:0,ri:0,rvAns:{},rvT0:Date.now(),newId:null,np:null,ph:'rv'}}
  else if(v.startsWith('b:')){ST.blank=+v.slice(2);const id=(ST.day&&ST.day.newId)||PAGES()[0].id;ST.day={date:today(),rv:[],rvi:0,ri:0,rvAns:{},newId:id,np:newNP(id),ph:'new'}}
  else ST.day={date:today(),rv:[],rvi:0,ri:0,rvAns:{},newId:v,np:newNP(v),ph:'new'};render()}}
async function viewToday(){api.main().innerHTML='<div class="card muted">불러오는 중…</div>';await load();ensureDay();render()}
function afterIntro(D){D.ph=D.rv.length?'rv':D.newId?'new':'end';save();render()}
function renderIntro(D){if(!D.rv.length&&!D.newId)return afterIntro(D);const P=D.newId&&page(D.newId);const B=P?blankOf(P,(D.np&&D.np.blank)||ST.blank):[];
  const L=[];if(D.rv.length)L.push(`🙈 <b>가리고 떠올리기</b> ${D.rv.length}쪽 — 공책 덮고 단서만 보고 노트 떠올리기`);
  if(P){L.push(`🧱 <b>단서 누르고 노트 고르기</b> — 위에서부터 단서를 눌러 열고, 그 줄 노트를 3개 중에서 (마지막 ${B.length}줄 빼고)`);
    if(HAND){L.push(`✍️ <b>${P.a} 공책에 전체 옮겨 쓰기</b> — 다 쓰면 「다 옮겨 썼어요」`);
    L.push(`🔓 <b>마지막 ${B.length>1?B.length+'줄':'줄'} 내가 정리하기</b> — 단서가 열리면 ${esc(P.pg||'교재')} 보고 내 말로 짧게`);
    L.push(`📷 <b>공책 사진 → 첨삭</b> — 고칠 곳은 빨간 펜으로`)}
    else{L.push(`🧩 <b>마지막 ${B.length>1?B.length+'줄':'줄'} 내가 만들기</b> — 단서가 열리면 ${esc(P.pg||'교재')} 보고 낱말 블록을 차례로 눌러 노트 줄을 만들기 (안 맞는 블록도 섞여 있어요)`);
    L.push(`🙈 <b>노트 가리고 떠올리기</b> — 단서만 보고 그 줄 노트를 3개 중에서`)}}
  const I=Math.min(D.introI||0,L.length);   // 엄마 12/20 「순서도 차례차례 누르게, 안 볼 가능성이 높다」
  const main=api.main();main.innerHTML=css()+`<div class="cn-card"><h2 style="margin:0 0 6px">📕 오늘의 코넬노트</h2>${P?`<div class="muted">${P.w}주차 ${P.a} 「${esc(P.t)}」 · ${P.a} 공책</div>`:''}${stepsBar(D)}</div>
   <div class="cn-card"><div class="cn-lab">📋 오늘은 이런 순서로 가요 <span class="muted" style="font-weight:400">· 하나씩 읽고 눌러요</span></div>
   <div style="font-size:17px;line-height:1.6;margin:6px 0">${L.slice(0,I+1).map((x,i)=>`<div style="display:flex;gap:10px;align-items:center;border:2px solid ${i===I?'#2f5fa3':'#c9d5ea'};border-radius:12px;padding:8px 12px;margin:6px 0;background:${i<I?'#f5f8fd':'#fff'}"><b style="color:#2f5fa3">${i+1}</b><span style="flex:1">${x}</span>${i<I?'<span style="color:#2e7d4f">✓</span>':''}</div>`).join('')}</div>
   ${I<L.length?`<div class="cn-go"><button class="cn-btn" id="cnSeen">${I+1}번 알겠어요 ✓</button></div>`
     :`<div class="cn-tip" style="margin-top:10px">💡 <b>스스로 정리해 봤을 때 내 것이 돼요.</b> ${HAND?'블록과 옮겨 쓰기는 준비 운동, 진짜는 내가 직접 정리하는 마지막 줄이에요.':'블록 고르기는 준비 운동, 진짜는 내가 만드는 마지막 줄과 가리고 떠올리기예요.'}</div>
   <div class="cn-go"><button class="cn-btn" id="cnStart">시작 ▶</button></div>`}</div>`;window.scrollTo(0,0);
  const sb=$('#cnSeen');if(sb)sb.onclick=()=>{D.introI=I+1;save();renderIntro(D)};
  const st=$('#cnStart');if(st)st.onclick=()=>afterIntro(D)}
function render(){const D=ST.day;if(D.ph==='intro')return renderIntro(D);if(D.ph==='rv')return renderRv(D);if(D.ph==='new')return renderNew(D);return renderEnd(D)}
/* ---------- 코넬 한 장 그리기 ---------- */
// o.blank: 비울 줄 번호, o.show(j): 빈 줄도 모범 노트 보이기, o.mine: {j:시훈이가 쓴 글}, o.cur, o.hide(j): 노트 가림, o.sum
function sheet(P,o){o=o||{};const B=o.blank||[];
  return `<div class="cn-sheet"><div class="cn-hd"><b>${esc(P.t)}</b><span class="muted" style="font-size:13px">${AICON[P.a]||''} ${P.a} 공책 · ${P.w}주차 · ${esc(P.pg||'')}</span></div>
   <div class="cn-cue"><div class="cn-lab">❓ 단서</div>${P.rows.map((r,j)=>`<div class="cn-ln ${o.cur===j?'cur':''} ${B.includes(j)?'mine':''}">${o.lock&&B.includes(j)?'<span class="muted">🔒 옮겨 쓰면 열려요</span>':o.cueBtn&&o.cueBtn(j)?`<button class="cn-btn" data-cue="${j}" style="text-align:left;font-size:15px;padding:6px 10px;width:100%">👆 ${esc(r.cue)}</button>${o.pgTag?` <span class="cn-src">${esc(r.src)}</span>`:''}`:o.cueHide&&o.cueHide(j)?'':esc(r.cue)+(o.pgTag?` <span class="cn-src">${esc(r.src)}</span>`:'')}</div>`).join('')}</div>
   <div class="cn-note"><div class="cn-lab">📝 노트</div>${P.rows.map((r,j)=>{const isB=B.includes(j);const cls=`cn-ln ${o.cur===j?'cur':''} ${isB?'mine':''}`;
     if(o.hide&&o.hide(j))return `<div class="${cls}"><span class="muted">🙈</span></div>`;
     if(o.lock&&isB)return `<div class="${cls}"></div>`;
     if(o.todo&&o.todo(j))return `<div class="${cls}">${o.cur===j?`<span class="muted">${o.todoTxt||'🧱 아래에서 이 줄 노트를 골라요'}</span>`:''}</div>`;
     if(isB&&!(o.show&&o.show(j)))return `<div class="${cls}"><span class="muted">✏️ 내가 쓰는 줄</span> <span class="cn-src">${esc(r.src)}</span>${o.hint&&o.hint[j]?` <span class="cn-me">💡 「${esc(r.k[0])}」로 시작해 봐요</span>`:o.hintBtn?` <button class="cn-btn g s" data-hint="${j}">💡 힌트</button>`:''}</div>`;
     return `<div class="${cls}"><span class="${o.red&&o.red.includes(j)?'cn-red':''}">${esc(r.n)}</span>${isB&&o.mine&&o.mine[j]?`<div class="cn-me" style="width:100%">✏️ 내가 쓴 줄: ${esc(o.mine[j])}</div>`:''}</div>`}).join('')}</div>
   <div class="cn-sum"><div class="cn-lab">✏️ 요약</div>${o.sum===false?'':esc(P.sum)}</div></div>`}
/* ---------- 🙈 가리고 떠올리기 ---------- */
function renderRv(D){const id=D.rv[D.rvi];const P=page(id);if(!P){D.rvi++;return nextRv(D)}
  const R=P.rows;if(D.ri>=R.length)D.ri=0;const k=id+':'+D.ri;const a=D.rvAns[k];const ans=R[D.ri].n;
  const others=seeded(R.map((r,j)=>j).filter(j=>j!==D.ri),k).slice(0,2).map(j=>R[j].n);const opts=seeded([ans].concat(others),k+'o');
  const red=R.map((r,j)=>j).filter(j=>{const v=D.rvAns[id+':'+j];return v&&!v.ok});
  frame(D,`<div class="cn-card"><div class="cn-top"><b>🙈 ${P.w}주차 ${P.a} · ${esc(P.t)}</b><span class="cn-pill">${D.rvi+1} / ${D.rv.length}쪽 · ${D.ri+1} / ${R.length}줄</span></div>
   <div class="muted" style="margin:4px 0 8px">노트는 가렸어요. 공책도 덮고, 왼쪽 단서 질문만 보고 그 줄의 노트를 골라요.</div>
   ${sheet(P,{cur:D.ri,red,sum:false,hide:j=>j>D.ri||(j===D.ri&&!a)})}
   ${a?`<div class="cn-msg">${a.ok?'맞았어요 ✓':'이 줄의 노트는 위에 빨간 글씨예요. 다음에 또 나와요.'}</div><div class="cn-go"><button class="cn-btn" id="cnNext" data-auto="${a.ok?'ok':'x'}">다음 ▶</button></div>`
     :`<div class="cn-opts">${opts.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`}</div>`);
  api.main().querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{D.rvAns[k]={ok:b.dataset.o===ans};save();renderRv(D)});
  const nb=$('#cnNext');if(nb)nb.onclick=()=>{if(D.ri<R.length-1){D.ri++;save();renderRv(D)}else finishRvPage(D,P)}}
function finishRvPage(D,P){const n=P.rows.length;const missJ=P.rows.map((r,j)=>j).filter(j=>{const a=D.rvAns[P.id+':'+j];return !a||!a.ok});
  const s=ST.pages[P.id]||(ST.pages[P.id]={});if(!missJ.length){s.lv=Math.min((s.lv||0)+1,INT.length-1);s.next=addD(today(),INT[s.lv])}else{s.lv=0;s.next=addD(today(),1)}
  rec({type:'cornell-rv',page:P.id,w:P.w,area:P.a,title:P.t,n,first:n-missJ.length,miss:missJ.map(j=>P.rows[j].cue),next:s.next,sec:Math.round((Date.now()-(D.rvT0||Date.now()))/1000)});
  D.rvi++;D.ri=0;D.rvT0=Date.now();nextRv(D)}
function nextRv(D){if(D.rvi<D.rv.length){save();return renderRv(D)}D.ph=D.newId?'new':'end';save();render()}
/* ---------- 📕 오늘 쪽 ---------- */
function renderNew(D){const N=D.np,P=page(N.id);if(!P){D.ph='end';save();return render()}
  ({block:stBlock,copy:stCopy,sheet:stSheet,photo:stPhoto,fb:stFb,build:stBuild,cover:stCover,done:()=>{D.ph='end';render()}})[N.ph](D,N,P)}
// 🧱 엄마 12/20 「단서도 지가 누르게」「단서 누르고 객관식으로 노트 선택」「순서가 중요」「(순서는) 모를 거야」:
//   단서는 교재 순서대로 위에서부터 보이고, 차례가 된 단서를 시훈이가 눌러 열면 → 그 줄 노트를 보기 3개 중에서(두 번 기회)
function stBlock(D,N,P){const B=blankOf(P,N.blank);const R=P.rows.map((r,j)=>j).filter(j=>!B.includes(j));
  N.cq=N.cq||{};const j=R.find(x=>!(N.bk[x]&&N.bk[x].ok!=null));if(j==null){N.ph=HAND?'copy':'build';save();return renderNew(D)}
  const cueDone=!!(N.cq[j]&&N.cq[j].open);const st=N.bk[j]||{miss:0,tried:[]};
  const red=R.filter(x=>N.bk[x]&&N.bk[x].miss);
  let opts=[];if(cueDone){const fk=seeded(P.f||[],P.id+'f'+j).slice(0,1);const oth=seeded(R.filter(x=>x!==j).map(x=>P.rows[x].n),P.id+'o'+j).slice(0,2-fk.length);opts=seeded([P.rows[j].n].concat(fk,oth),P.id+'b'+j)}
  const placed=x=>(N.cq[x]&&N.cq[x].open)||(N.bk[x]&&N.bk[x].ok!=null);
  // 엄마 12/20 「몇 쪽 보고」「교재 3쪽에 해당하는 단서」「한 쪽에 여러 개」: 지금 펼 쪽 + 그 쪽 단서 몇 개 중 몇 번째
  const src=P.rows[j].src,same=R.filter(x=>P.rows[x].src===src),si=same.indexOf(j),prev=R[R.indexOf(j)-1];
  const turn=prev!=null&&P.rows[prev].src!==src;const where=src==='수업'?'📝 <b>수업 때 쓴 필기</b>를 봐요 (선생님이 덧붙인 말)':`📘 <b>${esc(src)}</b>를 펴요`;
  frame(D,`<div class="cn-tip">📌 ${tipOf(P)}</div><div class="cn-card"><div class="cn-top"><b>🧱 ${cueDone?'이 단서의 노트 고르기':'다음 단서 누르기'}</b><span class="cn-pill">${R.indexOf(j)+1} / ${R.length}줄</span></div>
   <div class="cn-msg" style="text-align:left;margin:6px 0">${turn&&!cueDone?'➡️ 다음 쪽으로 넘겨요. ':''}${where}${same.length>1?` · 이 쪽 단서 <b>${same.length}개</b> 중 <b>${si+1}번째</b>`:''}</div>
   <div class="muted" style="margin:4px 0 8px">${cueDone?'이 단서 질문의 답이 되는 노트를 골라요.':'밝은 줄의 <b>단서</b>를 눌러 열어요. 교재 순서대로 위에서부터 가요.'}</div>
   ${sheet(P,{pgTag:1,blank:B,lock:1,cur:j,red,cueBtn:x=>x===j&&!cueDone,cueHide:x=>!B.includes(x)&&!placed(x)&&x!==j,todo:x=>!B.includes(x)&&!(N.bk[x]&&N.bk[x].ok!=null),sum:false})}
   ${!cueDone?`<div class="cn-msg">👆 밝은 줄의 단서를 눌러요.</div>`
    :st.ok!=null?`<div class="cn-msg">${st.ok?'맞아요 ✓':'이 줄의 노트는 위에 빨간 글씨예요. 공책엔 빨간 펜으로 써요.'}</div><div class="cn-go"><button class="cn-btn" id="cnNext" data-auto="${st.ok?'ok':'x'}">${R.indexOf(j)<R.length-1?'다음 단서 ▶':(HAND?'다음: 공책에 옮겨 쓰기 ▶':'다음: 마지막 줄 만들기 ▶')}</button></div>`
    :`<div class="cn-opts">${opts.map(t=>`<button data-b="${esc(t)}" ${st.tried.includes(t)?'disabled style="opacity:.35;text-decoration:line-through"':''}>${esc(t)}</button>`).join('')}</div><div class="cn-msg">${st.miss?'이 단서의 답이 아니에요. 다시 골라요.':''}</div>`}</div>`);
  api.main().querySelectorAll('[data-cue]').forEach(b=>b.onclick=()=>{N.cq[j]={open:1};save();stBlock(D,N,P)});
  api.main().querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const v=b.dataset.b;const s=N.bk[j]=N.bk[j]||{miss:0,tried:[]};if(v===P.rows[j].n)s.ok=s.miss?0:1;else{s.miss++;s.tried.push(v);if(s.miss>=2)s.ok=0}save();stBlock(D,N,P)});
  const nb=$('#cnNext');if(nb)nb.onclick=()=>{save();renderNew(D)}}
function stCopy(D,N,P){const B=blankOf(P,N.blank);const red=P.rows.map((r,j)=>j).filter(j=>(N.bk[j]&&N.bk[j].miss));
  frame(D,`<div class="cn-card"><div class="cn-top"><b>✍️ ${AICON[P.a]||''} ${P.a} 공책에 옮겨 쓰기</b><span class="cn-pill">종이 코넬노트</span></div>
   <div class="muted" style="margin:4px 0 8px"><b>${P.a} 공책</b> 새 쪽에 그대로 옮겨 써요. 맨 위 제목·주차, 왼쪽 단서, 오른쪽 노트, 아래 요약. 빨간 줄은 빨간 펜으로.<br>🔒 잠긴 줄 ${B.length}개는 비워 두세요. 다 옮겨 쓰면 열려요.</div>
   ${sheet(P,{blank:B,lock:1,red})}
   <div class="cn-go"><button class="cn-btn" id="cnCopied">공책에 다 옮겨 썼어요 ▶</button></div></div>`);
  $('#cnCopied').onclick=()=>{N.ph='sheet';save();renderNew(D)}}
function stSheet(D,N,P){const B=blankOf(P,N.blank);
  const red=P.rows.map((r,j)=>j).filter(j=>(N.bk[j]&&N.bk[j].miss));
  frame(D,`<div class="cn-tip">📌 ${tipOf(P)}</div><div class="cn-card"><div class="cn-top"><b>🔓 마지막 ${B.length>1?B.length+'줄':'줄'}은 내가 정리해요</b><span class="cn-pill">${esc(P.pg||'교재')}</span></div>
   <div class="muted" style="margin:4px 0 8px"><b style="color:#b0561f">노란 줄</b>의 단서 질문이 열렸어요. 공책에 단서를 쓰고, <b>${esc(P.pg||'교재')}</b>와 수업 때 쓴 필기를 보고 답을 <b>내 말로 짧게</b> 정리해요.</div>
   ${sheet(P,{blank:B,hint:N.hint,hintBtn:1,red})}
   <div class="cn-go"><button class="cn-btn" id="cnDone">공책에 다 썼어요 ▶ 사진 찍기</button></div></div>`);
  api.main().querySelectorAll('[data-hint]').forEach(b=>b.onclick=()=>{N.hint[+b.dataset.hint]=1;save();stSheet(D,N,P)});
  $('#cnDone').onclick=()=>{N.ph='photo';save();renderNew(D)}}
function stPhoto(D,N,P){const B=blankOf(P,N.blank);
  frame(D,`<div class="cn-card"><div class="cn-top"><b>📷 공책 사진 찍기</b><span class="cn-pill">${AICON[P.a]||''} ${P.a} 공책 · ${esc(P.t)}</span></div>
   <div class="muted" style="margin:4px 0 8px">방금 쓴 공책 쪽이 화면에 다 들어오게, 밝은 곳에서 위에서 똑바로 찍어요. 사진은 저장하지 않고, 첨삭 글만 남아요.</div>
   <div id="cnPhMsg" class="cn-msg">${N.err?esc(N.err):''}</div>
   <div class="cn-go"><label class="cn-btn" style="display:inline-block">📷 사진 찍기<input type="file" accept="image/*" capture="environment" id="cnFile" style="display:none"></label></div>
   <div class="cn-go"><button class="cn-btn g s" id="cnNoPh">사진이 안 돼요 → 엄마에게 보여 주기</button></div></div>`);
  $('#cnFile').onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f||BUSY)return;BUSY=true;const m=$('#cnPhMsg');m.textContent='사진을 읽고 첨삭하는 중이에요… (1분쯤)';
    try{const img=await shrink(f);const res=await askFb(P,B,img);if(!res||res.state!=='ok'){N.err=res&&res.state==='unclear'?'글씨가 잘 안 보여요. 더 밝은 곳에서 가까이 다시 찍어 줘요.':res&&res.state==='limit'?'오늘 첨삭을 너무 많이 했어요. 엄마에게 보여 줘요.':'첨삭이 안 왔어요. 한 번 더 찍어 볼까요?';BUSY=false;save();return stPhoto(D,N,P)}
      N.fb=res;N.err='';N.ph='fb';BUSY=false;save();renderNew(D)}catch(err){BUSY=false;N.err='사진을 못 읽었어요. 한 번 더 찍어 줘요.';stPhoto(D,N,P)}};
  $('#cnNoPh').onclick=()=>{N.fb={state:'none'};N.ph='fb';save();renderNew(D)}}
function shrink(f){return new Promise((ok,no)=>{const r=new FileReader();r.onerror=no;r.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>{const M=1600,s=Math.min(1,M/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  let q=0.8,u=c.toDataURL('image/jpeg',q);while(u.length>900000&&q>0.4){q-=0.15;u=c.toDataURL('image/jpeg',q)}ok(u.split(',')[1])};im.src=r.result};r.readAsDataURL(f)})}
async function askFb(P,B,img){if(window.__cnMock)return window.__cnMock(P,B);const db=await api.db();if(!db)return null;const id=today()+'-'+Date.now().toString(36);
  await db.doc('konote/'+id).set({img,at:today(),page:P.id,area:P.a,title:P.t,rows:P.rows.map((r,j)=>({cue:r.cue,n:r.n,k:r.k,mine:B.includes(j)})),sum:P.sum});
  for(let i=0;i<90;i++){await new Promise(r=>setTimeout(r,1000));try{const s=await db.doc('konote/'+id).get();const v=s.exists?s.data():null;if(v&&v.res)return v.res}catch(e){}}return null}
function stFb(D,N,P){const B=blankOf(P,N.blank);const F=N.fb||{};const L=F.lines||[];const mine={};B.forEach((j,x)=>{if(L[x]&&L[x].read)mine[j]=L[x].read});
  const body=F.state==='ok'?`<ul style="padding-left:20px;margin:4px 0">
     ${F.good?`<li class="cn-good">👍 ${esc(F.good)}</li>`:''}
     ${B.map((j,x)=>{const l=L[x]||{};return `<li class="${l.ok?'cn-good':'cn-fix'}">${l.ok?'✓':'🔑'} 「${esc(P.rows[j].cue)}」 줄: ${esc(l.ok?(l.good||'핵심이 들어 있어요.'):(l.fix||'핵심 낱말이 빠졌어요.'))}</li>`}).join('')}
     ${(F.copy||'')?`<li class="cn-fix">📋 ${esc(F.copy)}</li>`:''}
     ${(F.hand||[]).slice(0,2).map(h=>`<li class="cn-fix">✏️ 글씨: ${esc(h)}</li>`).join('')}
     ${F.tip?`<li>📌 ${esc(F.tip)}</li>`:''}</ul>`
    :`<div class="muted">사진 첨삭 없이 넘어가요. 공책을 엄마에게 보여 줘요.</div>`;
  frame(D,`<div class="cn-card cn-fb"><div class="cn-top"><b>🖍 첨삭</b><span class="cn-pill">${AICON[P.a]||''} ${P.a} 공책 · ${esc(P.t)}</span></div>${body}</div>
   <div class="cn-card"><div class="cn-lab">📝 모범 노트와 견줘 봐요 (노란 줄 = 내가 쓴 줄)</div>
   ${sheet(P,{blank:B,show:()=>1,mine})}
   <div class="muted" style="margin-top:8px">고칠 곳은 공책에 <b class="cn-red">빨간 펜</b>으로 고쳐요. 내 말로 쓴 게 핵심이 맞으면 그대로 둬도 돼요.</div>
   <div class="cn-go"><button class="cn-btn" id="cnFix">빨간 펜으로 다 고쳤어요 ▶</button></div></div>`);
  $('#cnFix').onclick=()=>finishPage(D,N,P)}
/* ---------- 🧩 손글씨 없는 판 (엄마 1/1): 마지막 줄을 낱말 블록으로 ---------- */
// 노트 줄을 덩어리로 나눔: 기호(= · → ↔ + / ✕ 예))는 앞 낱말에 붙여서 한 블록
const SYM=/^(=|·|→|↔|\+|\/|✕|○|예\))$/;
function chunks(n){const out=[];String(n).split(/\s+/).filter(Boolean).forEach(t=>{if(SYM.test(t)&&out.length)out[out.length-1]+=' '+t;else out.push(t)});return out}
function buildOpts(P,j){const C=chunks(P.rows[j].n);const mine=new Set(C);
  const pool=[].concat(...(P.f||[]).map(chunks),...P.rows.filter((r,x)=>x!==j).map(r=>chunks(r.n))).filter(t=>!mine.has(t)&&t.length>1);
  const fk=[...new Set(pool)];const f2=seeded(fk,P.id+'x'+j).slice(0,Math.min(3,Math.max(2,Math.ceil(C.length/3))));
  return seeded(C.concat(f2),P.id+'y'+j)}
function stBuild(D,N,P){const B=blankOf(P,N.blank);N.bd=N.bd||{};const j=B.find(x=>!(N.bd[x]&&N.bd[x].ok!=null));if(j==null){N.ph='cover';N.ci=0;N.cv={};save();return renderNew(D)}
  const S=N.bd[j]=N.bd[j]||{pick:[],miss:0};const ans=chunks(P.rows[j].n);const opts=buildOpts(P,j);
  const red=P.rows.map((r,x)=>x).filter(x=>(N.bk[x]&&N.bk[x].miss)||(N.bd[x]&&N.bd[x].ok===0));
  const src=P.rows[j].src,where=src==='수업'?'📝 <b>수업 때 쓴 필기</b>를 봐요':`📘 <b>${esc(src)}</b>를 펴요`;
  const doneB=B.filter(x=>N.bd[x]&&N.bd[x].ok!=null);
  frame(D,`<div class="cn-tip">📌 ${tipOf(P)}</div><div class="cn-card"><div class="cn-top"><b>🧩 마지막 ${B.length>1?B.length+'줄':'줄'}은 내가 만들어요</b><span class="cn-pill">${B.indexOf(j)+1} / ${B.length}줄</span></div>
   <div class="cn-msg" style="text-align:left;margin:6px 0">${where}</div>
   <div class="muted" style="margin:4px 0 8px"><b style="color:#b0561f">노란 줄</b>의 단서 질문에 답하는 노트를 만들어요. 아래 블록을 <b>차례대로</b> 눌러요. 안 맞는 블록도 섞여 있어요. 잘못 넣은 블록은 위에서 누르면 빠져요.</div>
   ${sheet(P,{todoTxt:'🧩 아래 블록으로 이 줄 노트를 만들어요',blank:B,cur:j,red,todo:x=>x===j||(B.includes(x)&&!doneB.includes(x)),show:x=>doneB.includes(x),sum:false})}
   <div class="cn-card" style="margin-top:8px;min-height:54px;border-style:dashed">${S.pick.length?S.pick.map((t,i)=>`<button class="cn-btn g s" data-un="${i}" style="margin:3px">${esc(opts[t]!=null&&S.ok==null?opts[t]:t)}</button>`).join(''):'<span class="muted">여기에 블록이 차례로 들어가요</span>'}</div>
   ${S.ok!=null?`<div class="cn-msg">${S.ok?'맞아요 ✓':'이 줄의 노트는 위에 빨간 글씨예요.'}</div><div class="cn-go"><button class="cn-btn" id="cnNext" data-auto="${S.ok?'ok':'x'}">${B.indexOf(j)<B.length-1?'다음 줄 ▶':'다음: 가리고 떠올리기 ▶'}</button></div>`
    :`<div class="cn-opts" style="display:flex;flex-wrap:wrap;gap:6px">${opts.map((t,i)=>`<button data-pk="${i}" ${S.pick.includes(i)?'disabled style="flex:0 0 auto;opacity:.3"':'style="flex:0 0 auto"'}>${esc(t)}</button>`).join('')}</div>
     <div class="cn-msg">${S.miss?'아직 달라요. 단서와 교재를 다시 보고 고쳐요. (한 번 더 기회)':''}</div>
     <div class="cn-go"><button class="cn-btn g" id="cnClr">다 빼기</button><button class="cn-btn" id="cnChk" ${S.pick.length?'':'disabled'}>✓ 확인</button></div>`}</div>`);
  const m=api.main();
  m.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{S.pick.push(+b.dataset.pk);save();stBuild(D,N,P)});
  m.querySelectorAll('[data-un]').forEach(b=>b.onclick=()=>{if(S.ok!=null)return;S.pick.splice(+b.dataset.un,1);save();stBuild(D,N,P)});
  const c=$('#cnClr');if(c)c.onclick=()=>{S.pick=[];save();stBuild(D,N,P)};
  const k=$('#cnChk');if(k)k.onclick=()=>{const got=S.pick.map(x=>opts[x]).join(' ');const good=got===ans.join(' ');if(good){S.ok=S.miss?0:1;S.pick=ans.slice()}else{S.miss++;S.first=S.first||got;if(S.miss>=2){S.ok=0;S.pick=ans.slice()}}save();stBuild(D,N,P)};
  const nb=$('#cnNext');if(nb)nb.onclick=()=>{save();renderNew(D)}}
// 🙈 이 쪽 노트 가리고 단서마다 떠올리기 (3개 중, 두 번 기회)
function stCover(D,N,P){const R=P.rows;N.cv=N.cv||{};const i=Math.min(N.ci||0,R.length-1);const k=P.id+':c'+i;const a=N.cv[i];const ans=R[i].n;
  const others=seeded(R.map((r,x)=>x).filter(x=>x!==i),k).slice(0,1).map(x=>R[x].n);const fk=seeded(P.f||[],k+'f').slice(0,1);const opts=seeded([ans].concat(others,fk),k+'o');
  const red=R.map((r,x)=>x).filter(x=>N.cv[x]&&N.cv[x].miss);const st=a||{miss:0,tried:[]};
  frame(D,`<div class="cn-card"><div class="cn-top"><b>🙈 노트 가리고 떠올리기</b><span class="cn-pill">${i+1} / ${R.length}줄</span></div>
   <div class="muted" style="margin:4px 0 8px">노트를 가렸어요. 교재도 덮고, 왼쪽 단서 질문만 보고 그 줄의 노트를 골라요.</div>
   ${sheet(P,{cur:i,red,sum:false,hide:x=>x>i||(x===i&&st.ok==null)})}
   ${st.ok!=null?`<div class="cn-msg">${st.ok?'맞았어요 ✓':'이 줄의 노트는 위에 빨간 글씨예요. 다음에 또 나와요.'}</div><div class="cn-go"><button class="cn-btn" id="cnNext" data-auto="${st.ok?'ok':'x'}">${i<R.length-1?'다음 ▶':'이 쪽 끝 ✓'}</button></div>`
     :`<div class="cn-opts">${opts.map(o=>`<button data-o="${esc(o)}" ${st.tried.includes(o)?'disabled style="opacity:.35;text-decoration:line-through"':''}>${esc(o)}</button>`).join('')}</div><div class="cn-msg">${st.miss?'이 단서의 답이 아니에요. 다시 골라요.':''}</div>`}</div>`);
  api.main().querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const v=b.dataset.o;const s2=N.cv[i]=N.cv[i]||{miss:0,tried:[]};if(v===ans)s2.ok=s2.miss?0:1;else{s2.miss++;s2.tried.push(v);if(s2.miss>=2)s2.ok=0}save();stCover(D,N,P)});
  const nb=$('#cnNext');if(nb)nb.onclick=()=>{if(i<R.length-1){N.ci=i+1;save();stCover(D,N,P)}else finishTap(D,N,P)}}
function finishTap(D,N,P){const B=blankOf(P,N.blank);const bd=N.bd||{},cv=N.cv||{};
  const ok=B.map(j=>bd[j]&&bd[j].ok===1);const okAll=ok.length>0&&ok.every(Boolean);let up=false;
  if(okAll){ST.streak=(ST.streak||0)+1;if(ST.streak>=UP&&(ST.blank||1)<8){ST.blank=(ST.blank||1)+1;ST.streak=0;up=true}}else ST.streak=0;
  const cvMiss=P.rows.map((r,j)=>j).filter(j=>cv[j]&&cv[j].miss);const bkMiss=P.rows.map((r,j)=>j).filter(j=>N.bk[j]&&N.bk[j].miss);
  // 가리고 떠올리기를 다 한 번에 맞히면 다음 떠올리기는 3일 뒤, 아니면 1일 뒤
  const lv=cvMiss.length?0:1;
  ST.pages[P.id]={done:today(),lv,next:addD(today(),INT[lv]),blank:B,mine:{},red:P.rows.map((r,j)=>j).filter(j=>(N.bk[j]&&N.bk[j].miss)||(bd[j]&&bd[j].ok===0))};
  rec({type:'cornell',v:3,mode:'tap',page:P.id,w:P.w,area:P.a,title:P.t,n:P.rows.length,blank:B.length,blockN:P.rows.length-B.length,blockFirst:P.rows.length-B.length-bkMiss.length,blockMiss:bkMiss.map(j=>P.rows[j].cue),photo:false,ok:ok.filter(Boolean).length,okAll,up,level:ST.blank,
    lines:B.map((j,x)=>({cue:P.rows[j].cue,read:(bd[j]&&bd[j].first)||'',ok:ok[x],fix:ok[x]?'':P.rows[j].n})),cover:P.rows.length-cvMiss.length,coverMiss:cvMiss.map(j=>P.rows[j].cue),next:ST.pages[P.id].next,sec:Math.round((Date.now()-(N.t0||Date.now()))/1000)});
  N.up=up;N.ph='done';D.ph='end';save(1);render()}
function finishPage(D,N,P){const B=blankOf(P,N.blank);const F=N.fb||{};const L=F.lines||[];const photo=F.state==='ok';
  const ok=B.map((j,x)=>!!(L[x]&&L[x].ok));const okAll=photo&&ok.every(Boolean)&&ok.length>0;let up=false;
  if(photo){if(okAll){ST.streak=(ST.streak||0)+1;if(ST.streak>=UP&&(ST.blank||1)<8){ST.blank=(ST.blank||1)+1;ST.streak=0;up=true}}else ST.streak=0}
  const mine={};B.forEach((j,x)=>{if(L[x]&&L[x].read)mine[j]=L[x].read});
  ST.pages[P.id]={done:today(),lv:0,next:addD(today(),INT[0]),blank:B,mine,red:P.rows.map((r,j)=>j).filter(j=>(N.bk[j]&&N.bk[j].miss))};
  const bkMiss=P.rows.map((r,j)=>j).filter(j=>N.bk[j]&&N.bk[j].miss);
  rec({type:'cornell',v:3,page:P.id,w:P.w,area:P.a,title:P.t,n:P.rows.length,blank:B.length,blockN:P.rows.length-B.length,blockFirst:P.rows.length-B.length-bkMiss.length,blockMiss:bkMiss.map(j=>P.rows[j].cue),hint:Object.keys(N.hint||{}).length,photo,ok:ok.filter(Boolean).length,okAll,up,level:ST.blank,
    lines:B.map((j,x)=>({cue:P.rows[j].cue,read:(L[x]&&L[x].read)||'',ok:ok[x],fix:(L[x]&&!L[x].ok&&L[x].fix)||''})),hand:(F.hand||[]).slice(0,2),copy:F.copy||'',mom:F.mom||'',sec:Math.round((Date.now()-(N.t0||Date.now()))/1000)});
  N.up=up;N.ph='done';D.ph='end';save(1);render()}
function renderEnd(D){const P=D.newId&&page(D.newId);const N=D.np;const did=P&&N&&N.ph==='done';
  if(!D.fin){D.fin=1;rec({type:'cornell-day',rv:D.rv.length,page:D.newId||null,newDone:!!did});save(1);api.flush&&api.flush()}
  const s=did&&ST.pages[P.id];
  frame(D,`<div class="cn-card" style="text-align:center"><div style="font-size:42px">📕</div><h2 style="margin:4px 0">오늘 코넬노트 끝!</h2>
   <div class="muted">${D.rv.length?`가리고 떠올린 쪽 ${D.rv.length}개`:''}${D.rv.length&&did?' · ':''}${did?`새 쪽: ${P.w}주차 ${P.a} 「${esc(P.t)}」 → ${HAND?P.a+' 공책':'내 책 '+P.a}`:''}${!D.rv.length&&!did?'만들 새 쪽이 아직 없어요. 다음 주차 쪽을 준비하고 있어요.':''}</div>
   ${did&&N.up?`<div class="cn-msg">🎉 내 줄을 ${UP}번 이어서 한 번에 맞혔어요. 다음 쪽부터는 내가 ${HAND?'쓰는':'만드는'} 줄이 ${ST.blank}개예요.</div>`:''}</div>
   ${did?`<div class="cn-card"><div class="cn-lab">📚 내 책(${P.a})에 붙었어요</div>${sheet(P,{blank:s.blank,show:()=>1,mine:s.mine})}</div>`:''}
   <div class="cn-go" style="justify-content:center"><button class="cn-btn g" id="cnBook">📚 내 책 보기</button><button class="cn-btn" id="cnEnd">오늘 국어 끝 ✓</button></div>`);
  $('#cnBook').onclick=()=>viewBook();$('#cnEnd').onclick=()=>api.done&&api.done()}
/* ---------- 📚 내 책 4권 (실물 공책과 같게) ---------- */
async function viewBook(){api.main().innerHTML='<div class="card muted">불러오는 중…</div>';await load();
  let h=css()+`<div class="cn-card cn-book"><h2 style="margin:0">📚 내 국어 공책 4권</h2><div class="muted">실물 공책처럼 영역별로 나뉘고, 주차 순서로 쌓여요. 노란 줄 = 내가 직접 쓴 줄 · 지금 내가 쓰는 줄 ${ST.blank||1}개</div>`;
  AREAS.forEach(a=>{const L=PAGES().filter(p=>p.a===a);if(!L.length)return;h+=`<h3>${AICON[a]} ${a} 공책</h3>`;L.forEach(p=>{const s=ST.pages[p.id];
    if(!s||!s.done){h+=`<div class="cn-lock">${p.w}주차 · ${esc(p.t)} — 아직 안 만든 쪽</div>`;return}
    h+=`<details style="margin-top:6px"><summary style="font-size:17px;cursor:pointer"><b>${p.w}주차 · ${esc(p.t)}</b> <span class="muted" style="font-size:13px">${s.done.slice(5).replace('-','/')} 만듦${s.next?` · 다음 떠올리기 ${s.next.slice(5).replace('-','/')}`:''}</span></summary>${sheet(p,{blank:s.blank||[],show:()=>1,mine:s.mine||{}})}</details>`})});
  h+='</div>';api.main().innerHTML=h}
return {viewToday,viewBook,reset(){LOADED=false;ST=null;TRYPICK=null}};
};
