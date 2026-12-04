// src/d*.txt → data.js  (형식: 영어 표시|뜻 덩어리|자연스러운 해석, #id|제목)
const fs=require('fs');const P={},R=[];let cur=null,err=0;
for(const f of fs.readdirSync(__dirname+'/src').filter(f=>/^d\d+\.txt$/.test(f)).sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1)))){
  const ids=[];
  for(let l of fs.readFileSync(__dirname+'/src/'+f,'utf8').split('\n')){if(!l.trim())continue;
    if(l[0]=='#'){const[id,t]=l.slice(1).split('|');cur=P[id]={t,s:[]};ids.push(id);continue}
    const para=l.startsWith('¶');if(para)l=l.slice(1);   /* ¶ = 새 문단 시작(GPT 영어 12/4) */
    const[a,k,n]=l.split('|');const ch=[...a.matchAll(/([SVOICMABDJR])\{([^}]*)\}/g)];const ks=k.split(' / ');
    const rest=a.replace(/([SVOICMABDJR])\{([^}]*)\}/g,'').replace(/[\s.,?!"]/g,'');
    if(ch.length!==ks.length||!n||(rest&&!/^(There|and|But|but|Or)+$/.test(rest))){err++;console.log('ERR',f,a,ch.length,ks.length,rest)}
    cur.s.push(para?[a,k,n,1]:[a,k,n])}
  R.push(ids)}
const sz=Object.values(P).map(p=>p.s.length).join(',');
fs.writeFileSync(__dirname+'/data.js','/* 비문학독서클럽(영어) 문장. 책 문장 번역이 아니라 같은 사실로 새로 쓴 쉬운 영어예요. src/d*.txt 에서 build.js 로 만들어요 */\nwindow.CE={P:'+JSON.stringify(P)+',R:'+JSON.stringify(R)+'};\n');
console.log('passages',Object.keys(P).length,'sizes',sz,'errors',err)
/* GPT 영어(엄마 12/4 「나오는 대로 바로바로 갈자」): src/g*.txt → data-g.js(CEG). 독서클럽 ④에서만 원래 글 위에 덮어써요(그림책은 data.js 그대로) */
{const G={};let c=null,e2=0;
for(const f of fs.readdirSync(__dirname+'/src').filter(f=>/^g\d+\.txt$/.test(f)).sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1))))
  for(let l of fs.readFileSync(__dirname+'/src/'+f,'utf8').split('\n')){if(!l.trim())continue;
    if(l[0]=='#'){const[id,t]=l.slice(1).split('|');c=G[id]={t,s:[]};continue}
    const para=l.startsWith('¶');if(para)l=l.slice(1);const[a,k,n]=l.split('|');
    const ch=[...a.matchAll(/([SVOICMABDJR])\{([^}]*)\}/g)];if(ch.length!==k.split(' / ').length||!n){e2++;console.log('ERR g',f,a)}
    c.s.push(para?[a,k,n,1]:[a,k,n])}
fs.writeFileSync(__dirname+'/data-g.js','/* 독서클럽 ④ 영어: GPT로 다시 쓴 영어(원문 충실) + 직독직해 덩어리. src/g*.txt 에서 build.js 로 만들어요 */\nwindow.CEG={P:'+JSON.stringify(G)+'};\n');
console.log('gpt passages',Object.keys(G).join(','),'errors',e2)}

