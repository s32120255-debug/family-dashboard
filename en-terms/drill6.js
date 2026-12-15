/* 🏋 드릴 문제 은행 · 6강 구 · 절 · 관계사. 덩어리 " / " 로 나누고 표시: ph 구(전치사구) · nc 명사절 · dc 부사절 · ac 형용사절(관계사절) · ant 선행사 · co 등위접속사.
   보기 첫 번째가 정답(화면에서 섞음). */
window.LES=window.LES||{};
(function(){
const CL={nc:'명사절',dc:'부사절',ac:'형용사절'},CW={nc:'목적어 자리 (~라는 것) → 명사절',dc:'때 · 이유 · 조건, 빼도 문장이 됨 → 부사절',ac:'앞 명사를 꾸밈 → 형용사절'};
const S=[
 'I / think / that you are right|nc .','She / said / that the movie was fun|nc .','We / know / that the earth is round|nc .','I / hope / that you feel better|nc .','Everyone / believes / that he is honest|nc .',
 'I / lived / in Busan|ph / when I was young|dc .','We / stayed / inside / because it was raining|dc .','Call / me / if you need help|dc .','He / washed / his hands / before he ate|dc .','I / will play / after I finish my homework|dc .','The dog / barked / because it was hungry|dc .',
 'I / have / a friend|ant / who lives in Jeju|ac .','This / is / the cake|ant / which Mom made|ac .','The boy|ant / who won the race|ac / is / my cousin .','I / lost / the pen|ant / that you gave me|ac .','She / has / a cat|ant / which sleeps all day|ac .',
 'This / is / the house|ant / where I was born|ac .','I / remember / the day|ant / when we met|ac .','Tell / me / the reason|ant / why you cried|ac .','That / is / the park|ant / where we played|ac .',
 'I like tea, / and|co / she likes coffee .','It was cold, / so|co / we wore coats .','I was tired, / but|co / I finished it .','He is small, / but|co / he is strong .',
 'The cat / sleeps / on the sofa|ph .','We / met / after lunch|ph .','She / walked / to the station|ph .','The book / on the desk|ph / is / mine .','I / waited / for an hour|ph .','He / sat / under the tree|ph .'];
const parse=s=>s.replace(/ \.$/,'').split(' / ').map(t=>{const k=t.lastIndexOf('|');return k<0?{w:t,g:''}:{w:t.slice(0,k),g:t.slice(k+1)}});
const txt=(ws,u)=>ws.map((x,i)=>i===u?`<u>${x.w}</u>`:x.w).join(' ')+'.';
const REL=['who','which','that'],RAD=['where','when','why'];
const A=[],B=[],C=[],E=[];
S.forEach((s,k)=>{const ws=parse(s);ws.forEach((x,u)=>{
  if(x.g==='ph'||CL[x.g])A.push({k:'구 · 절',q:`"${txt(ws,u)}" 밑줄은?`,o:x.g==='ph'?['구 (주어 · 동사 없음)','절 (주어 · 동사 있음)']:['절 (주어 · 동사 있음)','구 (주어 · 동사 없음)'],why:x.g==='ph'?`${x.w}: 주어 · 동사가 없어요 → 구`:`${x.w}: 주어 + 동사가 있어요 → 절`});
  if(CL[x.g]){const o=Object.keys(CL);B.push({k:'어떤 절?',q:`"${txt(ws,u)}" 밑줄 절은?`,o:[CL[x.g],...o.filter(y=>y!==x.g).map(y=>CL[y])],why:CW[x.g]});
    const w0=x.w.split(' ')[0];const sent=txt(ws,-1);
    if(x.g==='ac'){const rp=REL.includes(w0);C.push({k:'이름 찾기',q:`"${sent}" 에서 <b>${w0}</b>는?`,o:rp?['관계대명사','관계부사','등위접속사']:['관계부사','관계대명사','종속접속사'],why:rp?`${w0}: 앞 명사를 대신하며 이어 줌 → 관계대명사`:`${w0}: 장소 · 시간 · 이유 선행사 → 관계부사`})}
    else C.push({k:'이름 찾기',q:`"${sent}" 에서 <b>${w0}</b>는?`,o:['종속접속사','등위접속사','관계대명사'],why:`${w0}: 딸린 절을 이끔 → 종속접속사`})}
  if(x.g==='co')C.push({k:'이름 찾기',q:`"${txt(ws,-1)}" 에서 <b>${x.w}</b>는?`,o:['등위접속사','종속접속사','관계대명사'],why:`${x.w}: 두 절을 같은 무게로 이음 → 등위접속사`});
  if(x.g==='ant'){const oth=ws.filter((y,j)=>j!==u&&y.g!=='ac').map(y=>y.w);const ac=ws.find(y=>y.g==='ac');E.push({k:'선행사',q:`"${txt(ws,-1)}" 에서 선행사는?`,o:[x.w,oth[k%oth.length],oth[(k+1)%oth.length]].filter((v,i,a)=>a.indexOf(v)===i),why:`${ac.w.split(' ')[0]} 앞에서 꾸밈을 받는 명사 → ${x.w}`})}})});
const H=[
 {k:'빈칸',q:'"the girl ___ sings well" 빈칸은?',o:['who','which','where'],why:'사람 → who'},
 {k:'빈칸',q:'"the bag ___ I bought" 빈칸은?',o:['which','who','where'],why:'물건 → which'},
 {k:'빈칸',q:'"the town ___ I grew up" 빈칸은?',o:['where','when','who'],why:'장소 → where'},
 {k:'빈칸',q:'"the year ___ I was born" 빈칸은?',o:['when','where','which'],why:'시간 → when'},
 {k:'빈칸',q:'"the reason ___ she left" 빈칸은?',o:['why','where','who'],why:'이유 → why'},
 {k:'빈칸',q:'"the man ___ helped me" 빈칸은?',o:['who','which','when'],why:'사람 → who'},
 {k:'개념',q:'등위접속사가 <b>아닌</b> 것은?',o:['because','and','so'],why:'because는 종속접속사'},
 {k:'개념',q:'종속접속사가 <b>아닌</b> 것은?',o:['but','if','when'],why:'but은 등위접속사'},
 {k:'개념',q:'주어 + 동사가 있는 묶음은?',o:['절','구'],why:'있으면 절, 없으면 구'},
 {k:'개념',q:'관계대명사 앞에서 꾸밈을 받는 명사는?',o:['선행사','목적어','보어'],why:'先行 = 앞서 가는 말'},
 {k:'개념',q:'빼도 문장이 되는 절은?',o:['부사절','명사절'],why:'부사절은 수식어'},
 {k:'개념',q:'that이 「~라는 것」으로 목적어 자리에 들어간 절은?',o:['명사절','형용사절','부사절'],why:'목적어 자리 → 명사절'}];
LES[6]&&(LES[6].DR=H.concat(A,B,C,E));
})();
