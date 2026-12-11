// 독서클럽 글 → 꺼내기 재료(ko-recall/club-items.js). 사용: node ko-recall/build-club.js <저장소 폴더>  (독서클럽 글이 바뀌면 다시 돌려요)
const fs=require('fs'),vm=require('vm'),R=process.argv[2];
const html=fs.readFileSync(R+'/club/index.html','utf8').split('\n');
const a=html.findIndex(l=>l.startsWith('/* ───────── 자료: 과학 01')),b=html.findIndex(l=>l.startsWith('const TRACK='));
const ctx={window:{},document:{write(){}},console};vm.createContext(ctx);
for(const f of ['club/pass.js','club/v2.js','club/suneung.js','club/culture.js'])vm.runInContext(fs.readFileSync(R+'/'+f,'utf8'),ctx);
const head=html.slice(a,b).join('\n').replace(/^const /gm,'var ');
vm.runInContext(head,ctx);
const inl=Object.keys(ctx).filter(k=>/^(SCI|HIS)\d\d$/.test(k)).map(k=>ctx[k]);
const W=ctx.window,all=[...inl,...(W.CLUBX||[]),...(W.CLUBC||W.CULX||[])];
const out={};let nG=0,nW=0;
for(const p0 of all){if(!p0||!p0.id)continue;const p=Object.assign({},p0);
  const X=(W.CLUBS||{})[p.id];if(X&&p.sum&&X.q2)p.sum=Object.assign({},p.sum,{q2:X.q2});
  const V=(W.CLUBV2||{})[p.id]||{};const mq=V.mq||{};
  const words=(p.words||[]).map((w,j,ws)=>{const q=mq[w.w];let x=q?q.o.filter((_,i)=>i!==q.a):ws.filter(o=>o!==w).map(o=>o.m);return{w:w.w,m:w.m,x:x.slice(0,3)}}).filter(w=>w.m&&w.x.length>=2);
  let g=null;const q2=p.sum&&p.sum.q2;
  if(q2&&Array.isArray(q2.opts)){const ok=q2.opts.find(o=>Array.isArray(o)?o[1]==='ok':o&&o.ok);const wr=q2.opts.filter(o=>o!==ok).map(o=>Array.isArray(o)?o[0]:(o.t||o.txt||''));
    if(ok)g={a:Array.isArray(ok)?ok[0]:(ok.t||ok.txt),x:wr.filter(Boolean).slice(0,3)}}
  if(g)nG++;nW+=words.length;
  out[p.id]={t:p.title,s:p.subj,n:p.no,g,w:words};}
fs.writeFileSync(R+'/ko-recall/club-items.js','/* 🔁 국어 꺼내기 재료: 독서클럽 글마다 제목·중심 내용(요약 고르기 정답과 오답)·한자어 뜻(헷갈리게 비튼 뜻). 만드는 법: node build-club.js (자동 생성, 손으로 고치지 말 것) */\nwindow.KOR_CLUB='+JSON.stringify(out)+';\n');
console.log(Object.keys(out).length,'편, 중심 내용',nG,', 낱말',nW);
