/* 🏋 드릴 문제 은행 · 2강 문장 성분. 문장을 덩어리로 나누고 성분 표시: 덩어리|표시, 덩어리는 " / " 로 나눔.
   S 주어 · V 서술어 · O 목적어 · IO 간접목적어 · DO 직접목적어 · C 보어 · OC 목적격 보어 · M 수식어. 보기 첫 번째가 정답(화면에서 섞음). */
window.LES=window.LES||{};
(function(){
const NM={S:'주어',V:'서술어',O:'목적어',IO:'간접목적어',DO:'직접목적어',C:'보어',OC:'목적격 보어',M:'수식어'};
const NEAR={S:['목적어','수식어'],V:['주어','수식어'],O:['보어','수식어'],IO:['직접목적어','주어'],DO:['간접목적어','보어'],C:['목적어','수식어'],OC:['목적어','수식어'],M:['목적어','보어']};
const WHY={S:'누가 · 무엇이? → 주어',V:'무엇을 하는지 · 어떠한지 (동사) → 서술어',O:'무엇을 · 누구를? (주어 ≠) → 목적어',IO:'누구에게? → 간접목적어',DO:'무엇을? (주는 물건) → 직접목적어',C:'주어 = 이 말 → 보어',OC:'목적어 = 이 말 → 목적격 보어',M:'빼도 문장이 됨 (언제 · 어디서 · 어떻게) → 수식어'};
const S=[
 'My dog|S / chased|V / the ball|O / in the yard|M .','The children|S / laughed|V / loudly|M .','Mom|S / is|V / a nurse|C .','I|S / gave|V / my sister|IO / a pencil|DO .',
 'The movie|S / made|V / me|O / sleepy|OC .','We|S / visited|V / the zoo|O / last Sunday|M .','The milk|S / tastes|V / sour|C .','Grandpa|S / told|V / us|IO / an old story|DO .',
 'Tom|S / became|V / a soccer player|C .','They|S / call|V / the cat|O / Nabi|OC .','The bus|S / stopped|V / suddenly|M .','My friend|S / showed|V / me|IO / her new bike|DO .',
 'The little bird|S / sings|V / every morning|M .','She|S / opened|V / the window|O / slowly|M .','The soup|S / is|V / too hot|C .','Dad|S / bought|V / me|IO / a book|DO / yesterday|M .',
 'The blanket|S / kept|V / me|O / warm|OC .','Mina|S / feels|V / happy|C / today|M .','The teacher|S / asked|V / a question|O .','The baby|S / sleeps|V / in the crib|M .',
 'My brother|S / looks|V / tired|C .','I|S / found|V / the room|O / empty|OC .','The students|S / read|V / books|O / in the library|M .','Jun|S / sent|V / his aunt|IO / a letter|DO .',
 'The sky|S / turned|V / gray|C .','We|S / painted|V / the fence|O / white|OC .','A big truck|S / stopped|V / near our house|M .','The coach|S / made|V / the team|O / strong|OC .',
 'Her voice|S / sounds|V / sweet|C .','The boys|S / played|V / soccer|O / after school|M .','My uncle|S / cooked|V / us|IO / dinner|DO .','The flowers|S / grew|V / quickly|M .',
 'This book|S / is|V / my favorite|C .','The dog|S / bit|V / the mailman|O .','I|S / will meet|V / my friends|O / at the park|M .','The news|S / made|V / Grandma|O / sad|OC .',
 'The water|S / became|V / ice|C .','She|S / teaches|V / us|IO / music|DO .','The cat|S / jumped|V / onto the table|M .','We|S / named|V / the puppy|O / Max|OC .'];
const parse=s=>s.replace(/ \.$/,'').split(' / ').map(t=>{const k=t.lastIndexOf('|');return {w:t.slice(0,k),g:t.slice(k+1)}});
const txt=(ws,u)=>ws.map((x,i)=>i===u?`<u>${x.w}</u>`:x.w).join(' ')+'.';
const A=[],B=[];
S.forEach((s,k)=>{const ws=parse(s);
  ws.forEach((x,u)=>A.push({k:'밑줄 성분',q:`"${txt(ws,u)}" 밑줄의 성분은?`,o:[NM[x.g],...NEAR[x.g]],why:`${x.w}: ${WHY[x.g]}`}));
  ws.forEach((x,u)=>{if(x.g==='V'||x.g==='S')return;const c=ws.filter((y,j)=>j!==u&&y.g!==x.g),hard=c.filter(y=>y.g!=='S'&&y.g!=='V'),easy=c.filter(y=>y.g==='S'||y.g==='V');const oth=hard.concat(easy[k%easy.length]?[easy[k%easy.length]]:[],easy).map(y=>y.w).filter((w,j,a)=>a.indexOf(w)===j);if(oth.length<2)return;
    B.push({k:'문장에서 찾기',q:`"${txt(ws,-1)}" 에서 <b>${NM[x.g]}</b>는?`,o:[x.w,oth[0],oth[1]],why:`${x.w}: ${WHY[x.g]}`})})});
const H=[
 {k:'개념',q:'「누가 · 무엇이?」에 답하는 성분은?',o:['주어','목적어','수식어'],why:'주어 = 동작 · 상태의 주인'},
 {k:'개념',q:'「무엇을 · 누구를?」에 답하는 성분은?',o:['목적어','주어','보어'],why:'목적어 = 동작을 받는 대상'},
 {k:'개념',q:'빼도 문장이 되는 성분은?',o:['수식어','목적어','보어'],why:'수식어는 꾸며 주는 말'},
 {k:'개념',q:'주어 = 뒤의 말이면 그 말은?',o:['보어','목적어','수식어'],why:'= 이면 보어, ≠ 이면 목적어'},
 {k:'개념',q:'영어에서 서술어를 맡는 품사는?',o:['동사','명사','형용사'],why:'서술어 = 동사'},
 {k:'개념',q:'성분을 찾을 때 가장 먼저 찾는 것은?',o:['서술어 (동사)','수식어','목적어'],why:'동사 → 주어 → 목적어 · 보어 → 수식어'},
 {k:'개념',q:'「~에게」에 해당하는 목적어는?',o:['간접목적어','직접목적어','목적격 보어'],why:'간접목적어 = ~에게'},
 {k:'개념',q:'목적어를 채워 주는 보어는?',o:['목적격 보어','주격 보어','간접목적어'],why:'목적어 = 목적격 보어'},
 {k:'개념',q:'성분이 <b>아닌</b> 것은?',o:['형용사','주어','보어'],why:'형용사는 품사(낱말의 갈래)'},
 {k:'개념',q:'성분이 <b>아닌</b> 것은?',o:['부사','목적어','수식어'],why:'부사는 품사'}];
window.DR_S2=S;
LES[2]&&(LES[2].DR=H.concat(A,B));
})();
