/* 🏋 체화 드릴 · 1강 품사 문제 은행 (엄마 12/15 「일주일에 1강씩, 체화용 드릴」「하루 50문제」)
   손으로 쓴 낱말 문제 + 품사 표시한 문장에서 만든 문제(낱말마다 밑줄 품사, 품사마다 찾기). 보기 첫 번째가 정답(화면에서 섞음).
   문장 표시: 낱말|품사 (n 명사 · v 동사 · a 형용사 · ad 부사 · pr 전치사 · c 접속사), 표시 없는 낱말은 묻지 않음. */
window.LES=window.LES||{};
(function(){
const NM={n:'명사',v:'동사',a:'형용사',ad:'부사',pr:'전치사',c:'접속사'};
const NEAR={n:['동사','형용사'],v:['명사','부사'],a:['부사','명사'],ad:['형용사','동사'],pr:['접속사','부사'],c:['전치사','부사']};
const WHY={n:'이름 → 명사',v:'동작 · 상태 → 동사',a:'명사가 어떤지 → 형용사',ad:'동사 · 형용사 · 부사를 꾸밈 → 부사',pr:'명사 앞에서 위치 · 시간 · 방향 → 전치사',c:'말과 말을 이어 줌 → 접속사'};
const S=[
 'The tall|a boy|n kicked|v the ball|n hard|ad .','My cat|n sleeps|v on|pr the sofa|n .','We ate|v pizza|n and|c salad|n .','The water|n is|v very|ad cold|a .',
 'She smiled|v brightly|ad .','Birds|n sing|v in|pr the morning|n .','I was|v tired|a , but|c I finished|v my homework|n .','The old|a bridge|n is|v near|pr the river|n .',
 'Tom|n opened|v the box|n carefully|ad .','It rained|v , so|c we stayed|v inside .','A little|a girl|n waved|v at|pr me .','He runs|v really|ad fast .',
 'The soup|n smells|v delicious|a .','Put|v the cup|n on|pr the table|n .','Mina|n and|c Jun|n are|v classmates|n .','The baby|n cried|v because|c she was|v hungry|a .',
 'We walked|v slowly|ad along|pr the beach|n .','Snow|n covered|v the green|a hills|n .','Dad|n cooked|v a delicious|a dinner|n .','The students|n listened|v quietly|ad .',
 'I found|v my key|n under|pr the bed|n .','You can choose|v milk|n or|c juice|n .','The sky|n became|v dark|a quickly|ad .','Kindness|n makes|v people|n happy|a .',
 'The kind|a nurse|n helped|v us .','My brother|n jumped|v over|pr the fence|n .','The library|n is|v quiet|a and|c clean|a .','We played|v soccer|n after|pr lunch|n .',
 'The cat|n quickly|ad climbed|v the tree|n .','Grandma|n told|v a funny|a story|n .','The train|n arrived|v late|ad .','I wanted|v cake|n , but|c Mom|n said|v no .',
 'The clever|a fox|n hid|v behind|pr a rock|n .','Jin|n reads|v comics|n every day .','The flowers|n smell|v sweet|a .','He spoke|v softly|ad to|pr the baby|n .',
 'Rain|n fell|v , so|c the road|n was|v wet|a .','Our teacher|n is|v always|ad kind|a .','Sam|n ate|v breakfast|n before|pr school|n .','The red|a balloon|n flew|v away .'];
const parse=s=>s.split(' ').map(t=>{const [w,g]=t.split('|');return {w,g}});
const txt=(ws,u)=>ws.map((x,i)=>i===u?`<u>${x.w}</u>`:x.w).join(' ').replace(/ ([,.])/g,'$1');
const A=[],B=[];
S.forEach((s,k)=>{const ws=parse(s),tg=ws.map((x,i)=>x.g?i:-1).filter(i=>i>=0);
  tg.forEach(u=>{const g=ws[u].g;A.push({k:'문장 속 품사',q:`"${txt(ws,u)}" 밑줄의 품사는?`,o:[NM[g],...NEAR[g]],why:`${ws[u].w}: ${WHY[g]}`})});
  const kinds=[...new Set(tg.map(i=>ws[i].g))];if(kinds.length<3)return;
  kinds.forEach((want,q)=>{const right=tg.find(i=>ws[i].g===want);const oth=[];kinds.filter(x=>x!==want).forEach((x,m)=>{const c=tg.filter(j=>ws[j].g===x);const i=c[(k+m)%c.length];if(oth.length<2&&ws[i].w.toLowerCase()!==ws[right].w.toLowerCase()&&!oth.includes(ws[i].w))oth.push(ws[i].w)});
    if(oth.length===2)B.push({k:'문장에서 찾기',q:`"${txt(ws,-1)}" 에서 <b>${NM[want]}</b>는?`,o:[ws[right].w,...oth],why:`${ws[right].w}: ${WHY[want]}`})})});
const H=[
 {k:'낱말',q:'명사는?',o:['river','write','quiet'],why:'river(강) = 이름'},
 {k:'낱말',q:'동사는?',o:['climb','cloud','cloudy'],why:'climb(오르다) = 동작'},
 {k:'낱말',q:'형용사는?',o:['tall','tell','tail'],why:'tall(키 큰) = 어떤지. tell은 동사, tail(꼬리)은 명사'},
 {k:'낱말',q:'부사는?',o:['slowly','slow','slope'],why:'slow + -ly'},
 {k:'낱말',q:'전치사는?',o:['behind','behave','begin'],why:'behind(~ 뒤에) + 명사'},
 {k:'낱말',q:'접속사는?',o:['or','our','orange'],why:'or(또는) = 이어 줌'},
 {k:'꾸미는 말',q:'"a <u>very</u> tall tree" 에서 very가 꾸미는 말은?',o:['tall','tree','a'],why:'얼마나 큰지 → 형용사 tall'},
 {k:'꾸미는 말',q:'"The dog ran <u>fast</u>." 에서 fast가 꾸미는 말은?',o:['ran','dog','The'],why:'어떻게 달렸나 → 동사 ran'},
 {k:'다른 하나',q:'품사가 나머지와 <b>다른</b> 하나는?',o:['sing','song','music'],why:'sing만 동사, 나머지는 명사'},
 {k:'낱말',q:'형용사는?',o:['sunny','sun','run'],why:'sunny(화창한) = 어떤지'},
 {k:'낱말',q:'부사는?',o:['quietly','quiet','queen'],why:'quiet + -ly'},
 {k:'낱말',q:'명사는?',o:['friendship','friendly','follow'],why:'friendship(우정) = 이름. friendly는 형용사'},
 {k:'낱말',q:'동사는?',o:['borrow','brave','bridge'],why:'borrow(빌리다) = 동작'},
 {k:'개념',q:'is의 품사는?',o:['동사','형용사','접속사'],why:'「~이다」 상태 → 동사'},
 {k:'개념',q:'부사가 꾸밀 수 <b>없는</b> 것은?',o:['명사','동사','형용사'],why:'명사는 형용사가 꾸며요'}];
/* 드릴 문제 은행: 날마다 엔진이 덜 본 것부터 50개 뽑음 */
/* 12/19 관사 문제(⚠ 기록이 번호로 남으니 맨 뒤에만 붙이기) */
const AR=[
 {k:'관사',q:'관사는?',o:['the','them','then'],why:'a · an · the = 관사'},
 {k:'관사',q:'"<u>a</u> red apple" 에서 a를 부르는 이름은?',o:['관사','부사','접속사'],why:'명사 앞에 씌우는 a · an · the = 관사'},
 {k:'관사',q:'부정관사는?',o:['a / an','the','some'],why:'듣는 사람이 아직 모르는 하나 → a · an = 부정관사'},
 {k:'관사',q:'정관사는?',o:['the','a','an'],why:'듣는 사람도 아는 바로 그것 → the = 정관사'},
 {k:'관사',q:'관사가 씌워지는 품사는?',o:['명사','동사','부사'],why:'관사는 명사 머리에 씌우는 갓 (a cat, the sun)'},
 {k:'관사',q:'"I saw a cat. <u>The</u> cat was white." 에서 The는?',o:['정관사','부정관사','대명사'],why:'방금 말해서 듣는 사람도 아는 그 고양이 → 정관사 the'},
 {k:'관사',q:'"I bought <u>an</u> umbrella." 에서 an은?',o:['부정관사','정관사','전치사'],why:'처음 꺼내는 우산 하나 → 부정관사 an'},
 {k:'셀 수',q:'셀 수 <b>없는</b> 명사는?',o:['water','cup','apple'],why:'물은 테두리가 없어 양으로 재요 → 셀 수 없는 명사'},
 {k:'셀 수',q:'셀 수 <b>있는</b> 명사는?',o:['coin','money','homework'],why:'동전은 하나 · 둘 → 셀 수 있는 명사. money · homework는 셀 수 없음'},
 {k:'셀 수',q:'셀 수 <b>없는</b> 명사는?',o:['advice','idea','question'],why:'advice(충고)는 셀 수 없는 명사. idea · question은 셀 수 있음'},
 {k:'셀 수',q:'셀 수 <b>있는</b> 명사는?',o:['chair','furniture','bread'],why:'의자는 하나 · 둘. furniture(가구) · bread(빵)는 셀 수 없음'},
 {k:'셀 수',q:'셀 수 없는 명사 앞에 쓸 수 <b>없는</b> 것은?',o:['a','some','much'],why:'a는 "하나"라서 셀 수 있는 명사 하나 앞에만'}];
LES[1]&&(LES[1].DR=H.concat(A,B,AR));
})();
