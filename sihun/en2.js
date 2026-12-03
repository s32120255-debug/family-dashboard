/* 계단영어 2 (엄마 12/3 「문법, 직독직해, 단어 위주」 · 「15로 가보자」 · 「문법은 내신st」 · 「기초부터 고등까지」)
   하루: ① 단어(그대로) → ② 📌 오늘 단계 원리 한 장 → ③ 📝 내신 문법 15(오늘 단계 10 + 복습 5) → ④ 📖 직독직해 15문장(글 3개)
   단계 = 스피드영어 66단계 순서. 단계는 엄마가 올려요(엄마 비밀번호 화면). 말하기는 화상영어가 맡아서 뺐어요. */
(function(){
'use strict';
const FROM='9999-12-31'; // 엄마 12/3 16:14 「오늘 고치기 전으로」 → 꺼 둠(되살리려면 날짜만 바꾸면 돼요). 원래 '2026-12-03'
let A=null,G=null,S=null; // A = 영어 방이 넘겨준 도구, G = 문제 만들기, S = 지금 화면 상태
const TY={pick:'어법',fix:'서술형',order:'배열'};
const ORDER10=['pick','pick','fix','order','pick','fix','order','pick','fix','order'],ORDER5=['pick','fix','order','fix','order'];
function gen(){if(G)return G;if(window.TALK&&window.TALKCORE&&window.EN2GEN)G=window.EN2GEN(window.TALK,window.TALKCORE);return G}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mom=()=>{try{return sessionStorage.getItem('hub:mom')==='1'}catch(e){return false}};
const addDays=(d,n)=>{const t=new Date(d+'T12:00:00');t.setDate(t.getDate()+n);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
let TRYE=null;
function E(){if(window.HUBTRY){if(!TRYE){const R=A.log();const real=(R&&R.en2)||{};TRYE=JSON.parse(JSON.stringify(real));TRYE.days={};TRYE.wrong=TRYE.wrong||[];TRYE.seen=TRYE.seen||{};if(!TRYE.st)TRYE.st=1;
    /* 👀 엄마 체험: 「오늘」 = 시훈이 오늘 세트 그대로(푼 기록은 빼고), 「내일」 = 새 세트 */
    const rd=(real.days||{})[A.today()];if(window.TRYDAY!=='tomorrow'&&rd)TRYE.days[A.today()]={st:rd.st,qs:rd.qs,rd:rd.rd,qr:{},rr:{},start:new Date().toISOString()}}return TRYE}
  if(TRYE){TRYE=null;S=null}const R=A.log();if(!R.en2)R.en2={st:1,days:{},wrong:[],seen:{}};const e=R.en2;e.days=e.days||{};e.wrong=e.wrong||[];e.seen=e.seen||{};if(!e.st)e.st=1;return e}
function save(){if(!window.HUBTRY)A.save()}
const MAXST=66,RULE=n=>(window.EN2RULES||{})[n]||['',[],[]];
const stName=n=>{const T=window.TALK;return T&&T.STAGES[n-1]?T.STAGES[n-1].t:(RULE(n)[0]||'')};
// ---------- 오늘 세트 ----------
function rnd32(){return (Math.random()*4e9)>>>0}
function makeQ(t,st){const g=gen();for(let k=0;k<6;k++){const seed=rnd32();const q=g.q(t,st,seed);if(q)return {t,st,seed}}return null}
function readPick(st,n,used){const R=window.EN2READ||[],e=E();const idx=R.map((r,i)=>i).filter(i=>!used.includes(i));const by=f=>idx.filter(f).sort((a,b)=>((e.seen[a]||0)-(e.seen[b]||0))||(Math.random()-.5));
  let c=by(i=>R[i][0]===st);if(c.length>=n)return c.slice(0,n);
  // 아직 글이 없는 단계: 가까운 앞 단계 글로
  const rest=by(i=>R[i][0]<st&&!c.includes(i)).sort((a,b)=>(R[b][0]-R[a][0])||((e.seen[a]||0)-(e.seen[b]||0)));return c.concat(rest).slice(0,n)}
function dayOf(){const e=E(),k=A.today();let d=e.days[k];if(d)return d;if(!gen())return null;
  const st=e.st,qs=[];ORDER10.forEach(t=>{const q=makeQ(t,st);if(q)qs.push(q)});
  const due=e.wrong.filter(w=>w.due<=k).slice(0,5);due.forEach(w=>{qs.push({t:w.t,st:w.st,seed:w.seed,re:1})});
  for(let i=due.length;i<5;i++){const pst=st>1?1+Math.floor(Math.random()*(st-1)):st;const q=makeQ(ORDER5[i],pst);if(q){q.re=1;qs.push(q)}}
  const R=window.EN2READ||[];let rd=readPick(st,2,[]);const prev=R.map((r,i)=>i).filter(i=>R[i][0]<st&&!rd.includes(i)).sort((a,b)=>((e.seen[a]||0)-(e.seen[b]||0))||(Math.random()-.5));
  rd=rd.concat(prev.length?[prev[0]]:readPick(st,3,rd).slice(0,1)).slice(0,3);if(rd.length<3)rd=rd.concat(readPick(st,3-rd.length,rd));
  d=e.days[k]={st,qs,qr:{},rd,rr:{},start:new Date().toISOString()};save();return d}
// ---------- 첫 화면 ----------
function home(){const e=E(),d=e.days[A.today()],st=e.st;const R=RULE(st);
  const gN=d?Object.keys(d.qr).length:0,rN=d?Object.keys(d.rr).length:0,gT=d?d.qs.length:15,rT=d?d.rd.reduce((n,i)=>n+((window.EN2READ[i]||[0,0,[]])[2].length),0):15;
  if(d&&d.end)return `<div class="card"><h2>오늘 계단영어 끝! ✅</h2>${sumHTML(d)}<div class="row"><button class="btn" data-act="e2go">결과 다시 보기</button><button class="btn light" data-act="hub">← 오늘의 공부로</button></div>${momHTML()}</div>`;
  const vn=!window.__e2noVocab&&A.vNeed();const step=(on,ok,t)=>`<div style="padding:7px 10px;border-radius:12px;margin:5px 0;background:${ok?'#e3f4ea':on?'#eef3ff':'#f6f6f2'};${on?'font-weight:800':''}">${ok?'✅':on?'▶':'○'} ${t}</div>`;
  const cur=vn?0:!d||!d.rule?1:gN<gT?2:3;
  return `<div class="card"><h2>🇺🇸 오늘 계단영어</h2><p><b>${st}단계 · ${esc(stName(st))}</b></p>
    ${step(cur===0,!vn,'① 🔤 단어')}${step(cur===1,d&&d.rule,'② 📌 오늘 원리 한 장')}${step(cur===2,d&&gN>=gT,`③ 📝 문법 문제 (내신) ${gN} / ${gT}`)}${step(cur===3,false,`④ 📖 직독직해 ${rN} / ${rT}문장`)}
    <div class="row"><button class="btn big" data-act="e2go">${vn?'▶ 단어 시작':d?'▶ 이어서 하기':'▶ 시작'}</button></div>
    <div class="row"><button class="btn light" data-act="e2tree">🌳 나무 보기</button></div>${momHTML()}</div>`}
function momHTML(){if(!mom())return '';const e=E();let o='';for(let i=1;i<=MAXST;i++)o+=`<option value="${i}" ${i===e.st?'selected':''}>${i}. ${esc(stName(i))}</option>`;
  return `<div style="border-top:1.5px dashed #ddd;margin-top:14px;padding-top:10px"><div class="tip">🔓 엄마: 계단영어 단계 (스피드영어와 같은 66단계, 엄마가 올려요)</div>
    <div class="row" style="align-items:center"><select id="e2st" style="font-size:15px;padding:6px;max-width:100%">${o}</select><button class="btn light" data-act="e2setst">이 단계로</button></div>
    <div class="tip">바꾸면 내일 세트부터 그 단계예요. 오늘 세트도 바꾸려면 「오늘 다시 만들기」.</div><div class="row"><button class="btn light" data-act="e2remake">오늘 다시 만들기</button><button class="btn light" data-act="e2peek">오늘 문제 미리 보기</button></div>${window.HUBTRY?'':`<div class="row"><button class="btn" data-act="e2try" data-day="today">👀 미리 해보기 · 오늘</button><button class="btn light" data-act="e2try" data-day="tomorrow">👀 미리 해보기 · 내일</button></div><div class="tip">시훈이 화면 그대로 해 봐요. 위 노란 줄 「건너뛰기 ▶」로 넘기고 「끝내기」로 나와요. 시훈이 기록엔 안 남아요.</div>`}</div>`}
function sumHTML(d){const q=Object.values(d.qr),r=Object.values(d.rr);const one=q.filter(x=>x.ok&&x.tries===1).length;const cut=r.filter(x=>x.cut).length,mean=r.reduce((n,x)=>n+(x.m||0),0),mT=r.reduce((n,x)=>n+(x.mt||0),0);
  const gc=r.filter(x=>x.gc!==undefined),gf=r.filter(x=>x.gf!==undefined);
  return `<p>📝 문법 <b>${one} / ${q.length}</b> 한 번에 맞힘 · 📖 끊기 <b>${cut} / ${r.length}</b> · 덩어리 뜻 <b>${mean} / ${mT}</b> 한 번에${gc.length?` · 🎨 색 칠하기 <b>${gc.filter(x=>x.gc).length} / ${gc.length}</b> · 형식 <b>${gf.filter(x=>x.gf).length} / ${gf.length}</b> 한 번에`:''}</p>`}
// ---------- 원리 ----------
function ruleHTML(st){const R=RULE(st);return `<div class="card"><div class="tip">📌 ${st}단계 원리</div><h2>${esc(R[0]||stName(st))}</h2>${R[1].map(l=>`<p style="font-size:19px;margin:8px 0">${esc(l)}</p>`).join('')}
  <div style="background:#f6f8fc;border-radius:14px;padding:10px 12px;margin-top:10px">${R[2].map(([en,ko],i)=>`<div style="margin:6px 0"><b style="font-size:20px">${esc(en)}</b> <button class="btn light" style="padding:2px 8px;font-size:14px" data-act="e2say" data-t="${esc(en)}">🔊</button><div class="tip">${esc(ko)}</div></div>`).join('')}</div>
  ${gmLegend()}<div class="row"><button class="btn big" data-act="e2ruleok">알겠어 ▶ 문법 문제</button></div></div>`}
// ---------- 문법 문제 ----------
function curQ(d){const i=S.gi,x=d.qs[i];if(!x)return null;if(!S.q||S.qi!==i){S.q=gen().q(x.t,x.st,x.seed);S.qi=i;S.tries=0;S.fb=null;S.pick=[];S.bad=[];S.order=[]}return S.q}
function underline(q){const t=gen().split(q.en),n=q.n||1;return t.map((w,i)=>i>=q.i&&i<q.i+n?`<u style="text-decoration-thickness:3px;text-underline-offset:5px"><b>${esc(w)}</b></u>`:esc(w)).join(' ')}
function gHTML(d){const q=curQ(d),x=d.qs[S.gi];if(!q)return `<div class="card">문제를 못 만들었어요. <button class="btn" data-act="e2gnext">다음 ▶</button></div>`;
  const n=S.gi+1,T=d.qs.length;let h=`<div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><span class="tip">📝 문법 ${n} / ${T}${x.re?' · 🔁 복습':''} · ${x.st}단계</span><span style="background:#2f5fa3;color:#fff;border-radius:8px;padding:2px 8px;font-size:14px">${TY[q.t]}</span></div>`;
  const done=S.fb==='ok'||S.fb==='show';
  if(q.t==='pick'){h+=`<p style="font-size:20px;font-weight:800;margin:10px 0">다음 중 어법상 <u>틀린</u> 문장은?</p>`+q.o.map((o,i)=>{const isA=i===q.a,bad=S.bad.includes(i);const st=done&&isA?'border-color:#c0392b;background:#fdecea':bad?'opacity:.45;text-decoration:line-through':'';
      return `<button class="btn light" style="display:block;width:100%;text-align:left;margin:6px 0;font-size:18px;border:2px solid #c9d6ea;${st}" data-act="e2pick" data-i="${i}" ${done||bad?'disabled':''}>${'①②③④⑤'[i]} ${esc(o)}</button>`}).join('')}
  if(q.t==='fix'){h+=`<p style="font-size:20px;font-weight:800;margin:10px 0">밑줄 친 부분을 바르게 고쳐 쓰시오.</p><div style="border:2px solid #222;padding:10px;font-size:21px;margin:6px 0">${underline(q)}</div>`;
    if(!done)h+=`<div class="row" style="justify-content:center"><input id="e2in" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" data-enter="e2fix" style="font-size:22px;padding:8px 12px;border:2px dashed #2f5fa3;border-radius:12px;width:min(100%,260px);text-align:center" placeholder="고쳐 쓰기"><button class="btn" data-act="e2fix">확인</button></div>`}
  if(q.t==='order'){h+=`<p style="font-size:20px;font-weight:800;margin:10px 0">주어진 말을 바르게 배열하여 문장을 완성하시오.</p><div style="border:2px solid #222;padding:10px;font-size:20px;margin:6px 0">${esc(q.ko)}</div>
      <div style="min-height:48px;border-bottom:3px solid #2f5fa3;padding:6px;font-size:21px;margin:8px 0">${S.order.map((k,j)=>`<button class="btn light" style="margin:3px;font-size:19px" data-act="e2unpick" data-j="${j}" ${done?'disabled':''}>${esc(q.tiles[k])}</button>`).join('')}${S.order.length===q.tiles.length?esc(q.end):''}</div>
      <div>${q.tiles.map((w,k)=>S.order.includes(k)?'':`<button class="btn light" style="margin:3px;font-size:19px;border:2px solid #c9d6ea" data-act="e2tile" data-k="${k}" ${done?'disabled':''}>${esc(w)}</button>`).join('')}</div>
      ${!done?`<div class="row"><button class="btn" data-act="e2ord" ${S.order.length===q.tiles.length?'':'disabled'}>확인</button><button class="btn light" data-act="e2ordclr">다시 놓기</button></div>`:''}`}
  if(S.fb==='again')h+=`<div class="hint" style="background:#fff3df;border-radius:12px;padding:8px;margin-top:8px">❌ 아니에요. 한 번 더!</div>`;
  if(S.fb==='ok')h+=`<div class="hint" style="background:#e3f4ea;border-radius:12px;padding:8px;margin-top:8px;font-size:20px;font-weight:800">⭕ 맞아요!</div>`;
  if(S.fb==='show'){h+=`<div style="background:#fff8e6;border-radius:12px;padding:10px;margin-top:8px"><div>정답: <b style="font-size:20px">${esc(q.t==='pick'?'①②③④⑤'[q.a]+' '+q.fix[0]+' → '+q.fix[1]:q.t==='fix'?q.a:q.right)}</b></div>
      <div style="margin-top:4px">${esc(q.right)} <span class="tip">(${esc(q.ko)})</span></div>${q.why?`<div style="margin-top:6px">💡 ${esc(q.why)}</div>`:''}<div class="tip" style="margin-top:4px">이 문제는 이틀 뒤에 다시 나와요.</div></div>
      <div class="row"><button class="btn big" data-act="e2gnext">다음 ▶</button></div>`}
  return h+`</div>`}
function gAnswer(ok){const d=dayOf(),x=d.qs[S.gi],q=S.q;S.tries++;
  if(ok){d.qr[S.gi]={ok:true,tries:S.tries,t:q.t,st:x.st};if(x.re){const e=E();e.wrong=e.wrong.filter(w=>!(w.t===x.t&&w.st===x.st&&w.seed===x.seed))}save();S.fb='ok';A.show();setTimeout(()=>{if(S&&S.fb==='ok'&&S.qi===S.gi){gNext()}},900);return}
  if(S.tries<2){S.fb='again';A.show();return}
  d.qr[S.gi]={ok:false,tries:S.tries,t:q.t,st:x.st};const e=E();if(!e.wrong.some(w=>w.t===x.t&&w.st===x.st&&w.seed===x.seed))e.wrong.push({t:x.t,st:x.st,seed:x.seed,due:addDays(A.today(),2)});else e.wrong.forEach(w=>{if(w.t===x.t&&w.st===x.st&&w.seed===x.seed)w.due=addDays(A.today(),2)});save();S.fb='show';A.show()}
function gNext(){const d=dayOf();S.gi++;S.q=null;if(S.gi>=d.qs.length){S.step='r';S.ri=0;S.si=0;S.ph='cut'}A.show()}
const norm=s=>String(s||'').toLowerCase().replace(/[’`]/g,"'").replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();
// ---------- 직독직해 ----------
function rSent(d){const R=window.EN2READ,p=R[d.rd[S.ri]];if(!p)return null;const raw=p[2][S.si];if(!raw)return null;const [en,ko]=raw.split('|');const ch=en.split('/').map(s=>s.trim()),kc=ko.split('/').map(s=>s.trim());
  const words=ch.join(' ').split(/\s+/);const cuts=[];let n=0;ch.forEach((c,i)=>{n+=c.split(/\s+/).length;if(i<ch.length-1)cuts.push(n)});return {p,ch,kc,words,cuts,key:d.rd[S.ri]+':'+S.si}}
function distract(ans,pool){const out=[],seen=new Set([ans]);const sh=pool.slice().sort(()=>Math.random()-.5);for(const k of sh){if(out.length>=2)break;if(!seen.has(k)&&k.length>1){seen.add(k);out.push(k)}}return out}
function meanOpts(s){if(!S.opts||S.optKey!==s.key+':'+S.ci){const R=window.EN2READ,st=s.p[0];const pool=[];R.forEach(p=>{if(Math.abs(p[0]-st)<=3)p[2].forEach(x=>{(x.split('|')[1]||'').split('/').forEach(k=>pool.push(k.trim()))})});
    const ans=s.kc[S.ci];const o=[ans,...distract(ans,s.kc.filter((k,i)=>i!==S.ci).concat(pool))].sort(()=>Math.random()-.5);S.opts=o;S.optKey=s.key+':'+S.ci;S.mbad=[]}return S.opts}

// ---------- 🎨 형식 색 (엄마 12/3 「형식에 색을 넣어서 로직으로」 · 글 1개는 직접 칠하기, 나머지는 색만 보기) ----------
const GC={S:['#2f5fa3','#e8effa','주어'],V:['#c0392b','#fbeaea','동사'],O:['#1e8449','#e6f4ec','목적어'],I:['#ca6f1e','#fdf0e3','~에게'],C:['#7d3c98','#f3e9f7','보어'],M:['#5d6d6e','#f2f4f4','꾸밈']};
const GORD=['S','V','O','I','C','M'];
const FWHY={1:'목적어도 보어도 없어요(꾸밈은 빼고 봐요) → S V, 1형식',2:'보어(C)가 주어를 설명해요(주어 = 보어) → S V C, 2형식',3:'동사 뒤에 목적어(O) 하나 → S V O, 3형식',4:'~에게(IO) 다음 ~을(O) → S V IO O, 4형식',5:'보어(C)가 목적어를 설명해요(목적어 = 보어) → S V O C, 5형식'};
function gmSeg(a){const out=[];let last=0,m;const re=/([SVOIC])\{([^}]*)\}/g;
  const plain=t=>{if(!t.trim())return;const mm=t.match(/^([\s,.!?;:"']*)([\s\S]*?)([\s,.!?;:"']*)$/);if(mm[1].trim())out.push({r:null,t:mm[1].trim()});if(mm[2].trim())out.push({r:'M',t:mm[2].trim()});if(mm[3].trim())out.push({r:null,t:mm[3].trim()})};
  while((m=re.exec(a))){plain(a.slice(last,m.index));out.push({r:m[1],t:m[2]});last=re.lastIndex}plain(a.slice(last));return out}
function gmForm(segs){const r=segs.map(x=>x.r);if(!r.includes('V'))return 0;return r.includes('O')&&r.includes('C')?5:r.includes('I')?4:r.includes('O')?3:r.includes('C')?2:1}
function gmGet(s){const G=window.EN2GUMUN;if(!G)return null;const [pi,si]=s.key.split(':').map(Number);const a=G[pi]&&G[pi][si];if(!a)return null;const segs=gmSeg(a);const f=gmForm(segs);return f?{segs,f}:null}
const gmLab=r=>r==='I'?'IO':r;
function gmBox(x,r,extra){const c=r?GC[r]:['#9aa7b6','#ffffff',''];return `<span style="display:inline-block;vertical-align:top;border:2px ${r==='M'?'dashed':'solid'} ${c[0]};background:${c[1]};color:${r?c[0]:'#1d2733'};border-radius:9px;padding:4px 8px 3px;margin:3px 2px;text-align:center;${extra||''}"><b style="font-size:19px">${esc(x.t)}</b><br><small style="font-size:12px">${r?gmLab(r):'?'}</small></span>`}
function gmShow(g,small){return `<div style="margin:6px 0;line-height:1.2">${g.segs.map(x=>x.r?gmBox(x,x.r,small?'padding:2px 6px 1px':''):`<b style="font-size:19px">${esc(x.t)}</b>`).join(' ')}${g.f?` <span style="background:#7d3c98;color:#fff;border-radius:8px;padding:2px 8px;font-size:14px;white-space:nowrap">${g.f}형식</span>`:''}</div>`}
function gmPal(){return `<div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">${GORD.map(r=>{const c=GC[r],on=S.gpen===r;return `<button data-act="e2gpen" data-r="${r}" style="border:2px ${r==='M'?'dashed':'solid'} ${c[0]};background:${on?c[0]:c[1]};color:${on?'#fff':c[0]};border-radius:20px;padding:5px 11px;font:700 15px sans-serif">${c[2]} ${gmLab(r)}</button>`}).join('')}</div>`}
function gmLegend(){const ex=[[1,'S{Birds} V{fly} in the sky.'],[2,'S{Tom} V{is} C{happy}.'],[3,'S{I} V{like} O{pizza}.'],[4,'S{Mina} V{gave} I{me} O{a book}.'],[5,'S{The movie} V{made} O{me} C{sad}.']];
  return `<div style="background:#faf7fc;border-radius:14px;padding:8px 12px;margin-top:10px"><div class="tip">🎨 문장 모양 다섯 가지 (색은 늘 같아요 · 꾸밈 M은 빼고 세요)</div>${ex.map(([f,a])=>gmShow({segs:gmSeg(a),f},true)).join('')}</div>`}
function gmHTML(s,g){let h='';
  if(S.ph==='col'){const done=S.gshow||S.gok;h+=`<div style="font-weight:800;color:#2f5fa3;margin-top:6px">② 덩어리에 색 칠하기</div><div class="tip">색을 고르고 → 칸을 눌러요.</div>${done?'':gmPal()}<div style="margin:8px 0;line-height:1.2">`;
    g.segs.forEach((x,i)=>{if(!x.r){h+=`<b style="font-size:19px">${esc(x.t)}</b> `;return}const r=done?x.r:S.gpaint[i]||null;const bad=S.gbad.includes(i);
      h+=done?gmBox(x,r):`<button data-act="e2gbox" data-i="${i}" style="border:0;background:none;padding:0;margin:0">${gmBox(x,r,bad?'outline:3px solid #c0392b':'')}</button> `});h+='</div>';
    if(!done){const all=g.segs.every((x,i)=>!x.r||S.gpaint[i]);if(S.gbad.length)h+=`<div class="hint" style="background:#fff3df;border-radius:12px;padding:8px">❌ 빨간 테두리 칸만 다시 칠해요.</div>`;h+=`<div class="row"><button class="btn" data-act="e2gchk" ${all?'':'disabled'}>확인</button></div>`}
    else h+=`<div class="hint" style="border-radius:12px;padding:8px;background:${S.gok?'#e3f4ea':'#fff3df'}">${S.gok?'⭕ 다 맞게 칠했어요!':'정답 색이에요. 칸마다 잘 봐요.'}</div><div class="row"><button class="btn big" data-act="e2gtoform">③ 몇 형식? ▶</button></div>`}
  if(S.ph==='form'){const done=S.fshow||S.fok;h+=`<div style="font-weight:800;color:#2f5fa3;margin-top:6px">③ 몇 형식일까요?</div>${gmShow({segs:g.segs,f:0})}`;
    h+=`<div style="display:flex;gap:8px;margin:8px 0">${[1,2,3,4,5].map(n=>{const bad=S.fbad.includes(n),ok=done&&n===g.f;return `<button class="btn light" data-act="e2gform" data-n="${n}" ${done||bad?'disabled':''} style="font:800 20px sans-serif;min-width:48px;border:2px solid ${ok?'#7d3c98':'#b8c4d2'};${ok?'background:#7d3c98;color:#fff;':''}${bad?'opacity:.4;text-decoration:line-through':''}">${n}</button>`}).join('')}</div>`;
    if(S.fbad.length===1&&!done)h+=`<div class="hint">❌ 한 번 더! 꾸밈(회색)은 빼고 남은 색을 세어 봐요.</div>`;
    if(done)h+=`<div style="background:#f6f1fa;border-left:4px solid #7d3c98;border-radius:8px;padding:8px 10px;margin:6px 0">${S.fok?'⭕ ':''}${esc(FWHY[g.f])}</div><div class="row"><button class="btn big" data-act="e2tomean2">④ 뜻 고르기 ▶</button></div>`}
  return h}
function gmCheck(g){const d=dayOf(),s=rSent(d);const r=d.rr[s.key]||(d.rr[s.key]={cut:false,m:0,mt:s.ch.length});S.gtries++;S.gbad=g.segs.map((x,i)=>x.r&&S.gpaint[i]!==x.r?i:-1).filter(i=>i>=0);
  if(!S.gbad.length){S.gok=true;if(r.gc===undefined)r.gc=S.gtries===1}else{S.gbad.forEach(i=>{delete S.gpaint[i]});if(S.gtries>=2){S.gshow=true;S.gbad=[];r.gc=false}}save();A.show()}
function rHTML(d){const s=rSent(d);if(!s)return '';const R=window.EN2READ;const tot=d.rd.reduce((n,i)=>n+R[i][2].length,0);let k=0;for(let i=0;i<S.ri;i++)k+=R[d.rd[i]][2].length;k+=S.si+1;
  let h=`<div class="card"><div style="display:flex;justify-content:space-between"><span class="tip">📖 직독직해 ${k} / ${tot} · 글 ${S.ri+1}/3 「${esc(s.p[1])}」 · ${s.p[0]}단계</span></div>`;
  if(s.p[0]!==E().st&&S.ri<2&&!R.some(p=>p[0]===E().st))h+=`<div class="tip">이 단계 글은 아직 채우는 중이라 앞 단계 글로 읽어요.</div>`;
  if(S.si>0)h+=`<div class="tip" style="margin:6px 0">${s.p[2].slice(0,S.si).map(x=>esc(x.split('|')[0].replace(/\s*\/\s*/g,' '))).join(' ')}</div>`;
  if(S.ph==='cut'){h+=`<div style="font-weight:800;color:#2f5fa3;margin-top:6px">① 뜻 덩어리마다 / 를 넣어요</div><div style="font-size:24px;line-height:2.2;margin:8px 0">`;
    s.words.forEach((w,i)=>{h+=esc(w);if(i<s.words.length-1){const on=S.cut.includes(i+1);const res=S.cutShown?(s.cuts.includes(i+1)?(on?'#1d6e40':'#c0392b'):(on?'#a0a8b4':null)):null;
        h+=`<button data-act="e2gap" data-g="${i+1}" ${S.cutShown?'disabled':''} style="border:0;background:none;padding:0 5px;font:800 24px sans-serif;color:${res||(on?'#c0392b':'#9db1cf')};min-width:22px">${on||(S.cutShown&&s.cuts.includes(i+1))?'/':'·'}</button>`}});
    h+=`</div>`;if(!S.cutShown)h+=`<div class="tip">· 을 누르면 / 가 생겨요. 다시 누르면 없어져요.</div><div class="row"><button class="btn" data-act="e2cut">확인</button></div>`;
    else h+=`<div class="hint" style="border-radius:12px;padding:8px;background:${S.cutOk?'#e3f4ea':'#fff3df'}">${S.cutOk?'⭕ 잘 끊었어요! (초록 / = 덩어리 자리)':'빨간 / 자리에서도 끊어요. 초록 / = 맞게 넣음, 회색 / = 안 끊어도 돼요'}</div><div class="row"><button class="btn big" data-act="e2tomean">${S.ri===0&&gmGet(s)?'② 색 칠하기 ▶':'② 뜻 고르기 ▶'}</button></div>`}
  {const g=gmGet(s);if(g&&(S.ph==='col'||S.ph==='form'))h+=gmHTML(s,g);if(g&&(S.ph==='mean'||S.ph==='line'))h+=`<div class="tip" style="margin-top:8px">🎨 문장 모양</div>`+gmShow(g,true)}
  if(S.ph==='mean'){h+=`<div style="font-weight:800;color:#2f5fa3;margin-top:6px">${S.ri===0&&gmGet(s)?'④':'②'} 앞에서부터 뜻 (영어 순서 그대로)</div>`;
    s.ch.forEach((c,i)=>{if(i>S.ci)return;h+=`<div style="display:flex;gap:8px;align-items:center;margin:6px 0;flex-wrap:wrap"><span style="background:#eef3ff;border-radius:10px;padding:6px 10px;font-size:20px;font-weight:700">${esc(c)}</span>`;
      if(i<S.ci)h+=`<span style="background:#2f5fa3;color:#fff;border-radius:10px;padding:6px 10px;font-size:18px">${esc(s.kc[i])}</span>`;
      else{const o=meanOpts(s);h+=o.map(k=>`<button class="btn light" style="font-size:18px;border:2px solid #2f5fa3;${S.mbad.includes(k)?'opacity:.4;text-decoration:line-through':''}" data-act="e2mean" data-k="${esc(k)}" ${S.mbad.includes(k)||S.mshow?'disabled':''}>${esc(k)}</button>`).join('');
        if(S.mshow)h+=`<span style="background:#fff3df;border-radius:10px;padding:6px 10px">정답: <b>${esc(s.kc[i])}</b></span><button class="btn" data-act="e2meannext">다음 ▶</button>`}
      h+=`</div>`});if(S.mbad.length===1&&!S.mshow)h+=`<div class="hint">❌ 한 번 더!</div>`}
  if(S.ph==='line'){h+=`<div style="font-weight:800;color:#2f5fa3;margin-top:6px">${S.ri===0&&gmGet(s)?'⑤':'③'} 한 줄로 이어 읽기</div><div style="font-size:21px;margin:8px 0">${s.ch.map(esc).join(' <b style="color:#c0392b">/</b> ')}</div>
      <div style="background:#fff8e6;border-radius:12px;padding:10px;font-size:20px">${s.kc.map(esc).join(' / ')}</div><div class="row"><button class="btn light" data-act="e2say" data-t="${esc(s.ch.join(' '))}">🔊 듣기</button><button class="btn big" data-act="e2rnext">다음 문장 ▶</button></div>`}
  return h+`</div>`}
function rNext(){const d=dayOf(),R=window.EN2READ;S.si++;S.ph='cut';S.cut=[];S.cutShown=false;S.ci=0;S.opts=null;if(S.si>=R[d.rd[S.ri]][2].length){const e=E();e.seen[d.rd[S.ri]]=(e.seen[d.rd[S.ri]]||0)+1;S.ri++;S.si=0;if(S.ri>=d.rd.length){d.end=true;d.endAt=new Date().toISOString();save();S.step='done'}}save();A.show()}
// ---------- 화면 ----------
function view(){const d=dayOf();if(!d)return `<div class="card">문장 만들기를 불러오는 중이에요…</div>`;
  if(!S)S={step:!d.rule?'rule':Object.keys(d.qr).length<d.qs.length?'g':!d.end?'r':'done',gi:0,ri:0,si:0,ph:'cut',cut:[],ci:0};
  if(S.step==='g'&&S.gi===0){while(d.qr[S.gi]&&S.gi<d.qs.length)S.gi++;if(S.gi>=d.qs.length)S.step='r'}
  if(S.step==='r'&&S.ri===0&&S.si===0&&!S.started){S.started=1;const R=window.EN2READ;outer:for(let i=0;i<d.rd.length;i++)for(let j=0;j<R[d.rd[i]][2].length;j++){if(!d.rr[d.rd[i]+':'+j]){S.ri=i;S.si=j;break outer}}}
  const top=`<div class="row" style="justify-content:space-between;margin:0 0 6px"><button class="btn light" data-act="home">🏠 처음으로</button><span class="tip">${d.st}단계 · ${esc(stName(d.st))}</span></div>`;
  if(S.step==='rule')return top+ruleHTML(d.st);if(S.step==='g')return top+gHTML(d);if(S.step==='r')return top+rHTML(d);
  return top+`<div class="card"><h2>오늘 계단영어 끝! ✅</h2>${sumHTML(d)}<div class="row"><button class="btn big" data-act="savehub">💾 저장하고 오늘의 공부로</button></div></div>`}
function peekHTML(){const d=dayOf();if(!d)return '';const g=gen();return `<div class="card"><h2>👀 오늘 문제 미리 보기 (엄마)</h2><ol>${d.qs.map(x=>{const q=g.q(x.t,x.st,x.seed);if(!q)return '<li>-</li>';return `<li style="margin:6px 0"><span class="tip">${TY[q.t]} · ${x.st}단계${x.re?' · 복습':''}</span><br>${q.t==='pick'?q.o.map((o,i)=>(i===q.a?'<b style="color:#c0392b">':'')+esc(o)+(i===q.a?'</b>':'')).join('<br>'):q.t==='fix'?esc(q.en)+' → <b>'+esc(q.a)+'</b>':esc(q.ko)+' → <b>'+esc(q.right)+'</b>'}</li>`}).join('')}</ol>
  <h3>📖 글</h3>${d.rd.map(i=>{const p=window.EN2READ[i];return `<p><b>${p[0]}단계 「${esc(p[1])}」</b><br>${p[2].map(x=>esc(x)).join('<br>')}</p>`}).join('')}<div class="row"><button class="btn" data-act="home">🏠 처음으로</button></div></div>`}
function treeHTML(){return `<div class="card"><h2>🌳 문법 나무 (보기만)</h2>${A.tree()}<div class="row"><button class="btn" data-act="home">🏠 처음으로</button></div></div>`}
// ---------- 버튼 ----------
const root=t=>(t&&t.getRootNode&&t.getRootNode().getElementById)?t.getRootNode():document;
const ACTS={
  e2go:()=>{if(!window.__e2noVocab&&A.vNeed()){A.vStart();return}S=null;A.setView('en2')},
  e2tree:()=>{S={step:'tree'};A.setView('en2tree')},
  e2peek:()=>A.setView('en2peek'),
  e2try:t=>{if(window.__hubTry){TRYE=null;S=null;window.__hubTry('en',t.dataset.day||'today')}},
  e2setst:t=>{const v=+((root(t).getElementById('e2st')||{}).value||0);if(v>=1&&v<=MAXST){E().st=v;save();A.home()}},
  e2remake:()=>{if(!confirm('오늘 세트를 지금 단계로 다시 만들까요? 오늘 푼 기록은 지워져요.'))return;delete E().days[A.today()];S=null;save();A.home()},
  e2say:t=>A.say(t.dataset.t),
  e2ruleok:()=>{const d=dayOf();d.rule=new Date().toISOString();save();S.step='g';S.gi=0;S.q=null;A.show()},
  e2pick:t=>{if(S.fb==='ok'||S.fb==='show')return;const i=+t.dataset.i;if(i===S.q.a)gAnswer(true);else{S.bad.push(i);gAnswer(false)}},
  e2fix:t=>{if(S.fb==='ok'||S.fb==='show')return;const v=(root(t).getElementById('e2in')||{}).value||'';if(!v.trim())return;gAnswer(norm(v)===norm(S.q.a)||norm(v)===norm(S.q.right))},
  e2tile:t=>{S.order.push(+t.dataset.k);A.show()},
  e2unpick:t=>{S.order.splice(+t.dataset.j,1);A.show()},
  e2ordclr:()=>{S.order=[];A.show()},
  e2ord:()=>{if(S.fb==='ok'||S.fb==='show')return;const q=S.q,got=S.order.map(k=>q.tiles[k]).join(' ');const ok=(q.alts||[q.ans.join(' ')]).some(a=>norm(got)===norm(a));if(!ok)S.order=[];gAnswer(ok)},
  e2gnext:()=>gNext(),
  e2gap:t=>{const g=+t.dataset.g;const i=S.cut.indexOf(g);if(i>=0)S.cut.splice(i,1);else S.cut.push(g);A.show()},
  e2cut:()=>{const d=dayOf(),s=rSent(d);const extra=S.cut.filter(g=>!s.cuts.includes(g)).length;S.cutOk=s.cuts.every(g=>S.cut.includes(g))&&extra<=1;S.cutShown=true;d.rr[s.key]={cut:S.cutOk,m:0,mt:s.ch.length};save();A.show()},
  e2tomean:()=>{const s=rSent(dayOf());if(S.ri===0&&gmGet(s)){S.ph='col';S.gpen='S';S.gpaint={};S.gbad=[];S.gtries=0;S.gok=false;S.gshow=false;A.show();return}S.ph='mean';S.ci=0;S.opts=null;S.mshow=false;S.mbad=[];A.show()},
  e2tomean2:()=>{S.ph='mean';S.ci=0;S.opts=null;S.mshow=false;S.mbad=[];A.show()},
  e2gpen:t=>{S.gpen=t.dataset.r;A.show()},
  e2gbox:t=>{const i=+t.dataset.i;S.gpaint[i]=S.gpen;S.gbad=S.gbad.filter(j=>j!==i);A.show()},
  e2gchk:()=>{const g=gmGet(rSent(dayOf()));if(g)gmCheck(g)},
  e2gtoform:()=>{S.ph='form';S.fbad=[];S.fok=false;S.fshow=false;A.show()},
  e2gform:t=>{const d=dayOf(),s=rSent(d),g=gmGet(s),n=+t.dataset.n;const r=d.rr[s.key]||(d.rr[s.key]={cut:false,m:0,mt:s.ch.length});
    if(n===g.f){S.fok=true;if(r.gf===undefined)r.gf=!S.fbad.length}else{S.fbad.push(n);if(S.fbad.length>=2){S.fshow=true;r.gf=false}}save();A.show()},
  e2mean:t=>{const d=dayOf(),s=rSent(d),k=t.dataset.k;const r=d.rr[s.key]||(d.rr[s.key]={cut:false,m:0,mt:s.ch.length});
    if(k===s.kc[S.ci]){if(!S.mbad.length)r.m++;save();S.ci++;S.opts=null;S.mbad=[];if(S.ci>=s.ch.length)S.ph='line';A.show();return}
    S.mbad.push(k);if(S.mbad.length>=2)S.mshow=true;A.show()},
  e2meannext:()=>{const d=dayOf(),s=rSent(d);S.ci++;S.opts=null;S.mbad=[];S.mshow=false;if(S.ci>=s.ch.length)S.ph='line';A.show()},
  e2rnext:()=>rNext()};
/* 👀 엄마 체험 「건너뛰기 ▶」: 지금 할 일을 맞게 한 칸 넘겨요 */
function trySkip(){if(!window.HUBTRY)return false;const d=dayOf();if(!d)return false;if(!S){S=null;view()}
  if(S.step==='rule'){ACTS.e2ruleok();return true}
  if(S.step==='g'){if(S.fb==='show'||S.fb==='ok'){gNext();return true}curQ(d);gAnswer(true);return true}
  if(S.step==='r'){const s=rSent(d);if(!s)return false;
    if(S.ph==='cut'){if(!S.cutShown){S.cut=s.cuts.slice();ACTS.e2cut()}else ACTS.e2tomean();return true}
    if(S.ph==='col'){const g=gmGet(s);if(S.gok||S.gshow){ACTS.e2gtoform();return true}g.segs.forEach((x,i)=>{if(x.r)S.gpaint[i]=x.r});gmCheck(g);return true}
    if(S.ph==='form'){const g=gmGet(s);if(S.fok||S.fshow){ACTS.e2tomean2();return true}ACTS.e2gform({dataset:{n:String(g.f)}});return true}
    if(S.ph==='mean'){if(S.mshow){ACTS.e2meannext();return true}const r=d.rr[s.key]||(d.rr[s.key]={cut:true,m:0,mt:s.ch.length});r.m++;S.ci++;S.opts=null;S.mbad=[];if(S.ci>=s.ch.length)S.ph='line';A.show();return true}
    if(S.ph==='line'){rNext();return true}}
  return false}
window.EN2={
  trySkip(){return trySkip()},
  bind(api){A=api;Object.keys(ACTS).forEach(k=>{api.ACT[k]=ACTS[k]})},
  on(){return !!A&&A.today()>=FROM&&!!A.log()},
  home(){return home()},
  view(v){if(v==='en2tree')return treeHTML();if(v==='en2peek')return peekHTML();return view()},
  reset(){S=null},
  stats(){const e=E(),d=e.days[A.today()];if(!d)return {n:0,ok:0,done:false,main:0,daily:30,mode:'en2'};const q=Object.values(d.qr),r=Object.values(d.rr);const n=q.length+r.length;
    return {n,ok:q.filter(x=>x.ok&&x.tries===1).length+r.filter(x=>x.cut).length,done:!!d.end,main:n,daily:d.qs.length+d.rd.reduce((m,i)=>m+((window.EN2READ[i]||[0,0,[]])[2].length),0),mode:'en2',st:d.st}},
  day(){return E().days[A.today()]||null},
  st(){return E().st}};
})();
