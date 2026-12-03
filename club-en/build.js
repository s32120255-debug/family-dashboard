// src/d*.txt → data.js  (형식: 영어 표시|뜻 덩어리|자연스러운 해석, #id|제목)
const fs=require('fs');const P={},R=[];let cur=null,err=0;
for(const f of fs.readdirSync(__dirname+'/src').filter(f=>/^d\d+\.txt$/.test(f)).sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1)))){
  const ids=[];
  for(const l of fs.readFileSync(__dirname+'/src/'+f,'utf8').split('\n')){if(!l.trim())continue;
    if(l[0]=='#'){const[id,t]=l.slice(1).split('|');cur=P[id]={t,s:[]};ids.push(id);continue}
    const[a,k,n]=l.split('|');const ch=[...a.matchAll(/([SVOICM])\{([^}]*)\}/g)];const ks=k.split(' / ');
    const rest=a.replace(/([SVOICM])\{([^}]*)\}/g,'').replace(/[\s.,?!"]/g,'');
    if(ch.length!==ks.length||!n||(rest&&!/^(There|and|But|but|Or)+$/.test(rest))){err++;console.log('ERR',f,a,ch.length,ks.length,rest)}
    cur.s.push([a,k,n])}
  R.push(ids)}
const sz=Object.values(P).map(p=>p.s.length).join(',');
fs.writeFileSync(__dirname+'/data.js','/* 비문학독서클럽(영어) 문장. 책 문장 번역이 아니라 같은 사실로 새로 쓴 쉬운 영어예요. src/d*.txt 에서 build.js 로 만들어요 */\nwindow.CE={P:'+JSON.stringify(P)+',R:'+JSON.stringify(R)+'};\n');
console.log('passages',Object.keys(P).length,'sizes',sz,'errors',err)
