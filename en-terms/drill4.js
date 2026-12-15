/* 🏋 드릴 문제 은행 · 4강 품사 vs 성분. 표시: 낱말|품사|성분 (품사 n 명사 · v 동사 · a 형용사 · ad 부사 / 성분 S 주어 · V 서술어 · O 목적어 · C 보어 · M 수식어).
   덩어리 안의 중심 낱말에만 표시. 보기 첫 번째가 정답(화면에서 섞음). */
window.LES=window.LES||{};
(function(){
const PN={n:'명사',v:'동사',a:'형용사',ad:'부사'},RN={S:'주어',V:'서술어',O:'목적어',C:'보어',M:'수식어'};
const S=[
 'The small|a|M dog|n|S barked|v|V loudly|ad|M .','My mom|n|S is|v|V a doctor|n|C .','I|-|- like|v|V music|n|O .','Music|n|S makes|v|V me happy .',
 'The water|n|S feels|v|V warm|a|C .','We|-|- drank|v|V warm|a|M water|n|O .','The boy|n|S answered|v|V quickly|ad|M .','She|-|- is|v|V kind|a|C .',
 'A kind|a|M woman|n|S helped|v|V me .','Tom|n|S kicked|v|V the ball|n|O .','The ball|n|S is|v|V round|a|C .','He|-|- found|v|V a round|a|M stone|n|O .',
 'The cake|n|S smells|v|V sweet|a|C .','Grandma|n|S baked|v|V a sweet|a|M cake|n|O .','The students|n|S listened|v|V carefully|ad|M .','The test|n|S was|v|V easy|a|C .',
 'Jin|n|S solved|v|V the easy|a|M problem|n|O .','My sister|n|S became|v|V a teacher|n|C .','The teacher|n|S read|v|V a story|n|O .','The night|n|S was|v|V very|ad|M quiet|a|C .',
 'The baby|n|S slept|v|V peacefully|ad|M .','Birds|n|S fly|v|V south|ad|M in winter .','Winter|n|S is|v|V cold|a|C .','I|-|- wear|v|V a thick|a|M coat|n|O in winter .',
 'The flowers|n|S look|v|V beautiful|a|C .','She|-|- sings|v|V beautifully|ad|M .','The singer|n|S is|v|V famous|a|C .','We|-|- met|v|V a famous|a|M singer|n|O .',
 'Apples|n|S are|v|V healthy|a|C .','I|-|- eat|v|V apples|n|O every day .'];
const parse=s=>s.replace(/ \.$/,'').split(' ').map(t=>{const [w,p,r]=t.split('|');return {w,p:p&&p!=='-'?p:'',r:r&&r!=='-'?r:''}});
const txt=(ws,u)=>ws.map((x,i)=>i===u?`<u>${x.w}</u>`:x.w).join(' ')+'.';
const PAIRN={n:{S:['명사 · 목적어','동사 · 서술어'],O:['명사 · 주어','명사 · 보어'],C:['명사 · 목적어','형용사 · 수식어']},v:{V:['명사 · 주어','부사 · 수식어']},a:{M:['형용사 · 보어','부사 · 수식어'],C:['형용사 · 수식어','부사 · 수식어']},ad:{M:['형용사 · 수식어','부사 · 보어']}};
const RNEAR={S:['목적어','보어'],V:['주어','수식어'],O:['주어','보어'],C:['수식어','목적어'],M:['보어','목적어']};
const WHY={S:'누가 · 무엇이? → 주어',V:'동사 → 서술어',O:'무엇을? (주어 ≠) → 목적어',C:'주어 = 이 말 → 보어',M:'꾸며 주는 말, 빼도 문장이 됨 → 수식어'};
const A=[],B=[];
S.forEach(s=>{const ws=parse(s);ws.forEach((x,u)=>{if(!x.p||!x.r)return;
  const pair=`${PN[x.p]} · ${RN[x.r]}`;const near=(PAIRN[x.p]||{})[x.r];
  if(near)A.push({k:'품사 · 성분',q:`"${txt(ws,u)}" 밑줄의 품사 · 성분은?`,o:[pair,...near],why:`${x.w}: 품사 ${PN[x.p]}, ${WHY[x.r]}`});
  if(x.p==='n'||x.p==='a')B.push({k:'밑줄 성분',q:`"${txt(ws,u)}" 밑줄의 성분은?`,o:[RN[x.r],...RNEAR[x.r]],why:`${x.w}: ${WHY[x.r]}`})})});
const H=[
 {k:'개념',q:'낱말 혼자서도 정해지는 것은?',o:['품사','성분'],why:'성분은 문장 속 자리를 봐야 알아요'},
 {k:'개념',q:'문장 속 자리를 봐야 알 수 있는 것은?',o:['성분','품사'],why:'같은 명사도 주어 · 목적어 · 보어가 돼요'},
 {k:'개념',q:'명사가 맡을 수 있는 성분이 <b>아닌</b> 것은?',o:['서술어','주어','목적어'],why:'서술어는 동사'},
 {k:'개념',q:'부사가 맡는 성분은?',o:['수식어','보어','목적어'],why:'부사는 언제나 수식어'},
 {k:'개념',q:'형용사가 be동사 뒤에서 주어를 채우면?',o:['보어','수식어','목적어'],why:'주어 = 형용사 → 보어'},
 {k:'개념',q:'형용사가 명사 앞에서 꾸미면?',o:['수식어','보어','주어'],why:'꾸미는 말 → 수식어'},
 {k:'개념',q:'전치사 + 명사 덩어리(전치사구)는 보통?',o:['수식어','주어','목적어'],why:'빼도 문장이 돼요'},
 {k:'빈칸',q:'"The girl looks ___." 빈칸은?',o:['happy','happily'],why:'보어 자리 → 형용사'},
 {k:'빈칸',q:'"The girl smiled ___." 빈칸은?',o:['happily','happy'],why:'동사를 꾸밈 → 부사(수식어)'},
 {k:'빈칸',q:'"The road is ___." 빈칸은?',o:['wet','wetly'],why:'보어 자리 → 형용사'}];
LES[4]&&(LES[4].DR=H.concat(A,B));
})();
