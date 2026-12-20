/* 📖 용어 익히기 (엄마 12/15 「용어 배우는 단계를 더, 바로 풀어서 배우지 말고」)
   강마다 배우기 앞에서 용어부터: ① 한자 풀이 보고 뜻 고르기(💡 뜻 + 예) → ② 용어 보고 뜻 고르기 → ③ 뜻 보고 용어 고르기.
   w 용어 · h 한자 풀이(또는 낱말 풀이) · m 뜻 · ex 예. 보기는 같은 강의 다른 용어에서 엔진이 만듦. */
(function(){
const T={
 1:[
  {w:'품사',h:'品 (물건 품 · 갈래) + 詞 (말 사)',m:'낱말의 갈래',ex:'명사 · 동사 · 형용사 … 모두 품사의 이름'},
  {w:'명사',h:'名 (이름 명) + 詞 (말 사)',m:'이름을 나타내는 말',ex:'dog · school · Tom · love'},
  {w:'동사',h:'動 (움직일 동) + 詞 (말 사)',m:'동작이나 상태를 나타내는 말',ex:'run · eat · is'},
  {w:'형용사',h:'形 (모양 형) + 容 (얼굴 용) + 詞 (말 사)',m:'명사가 어떤지 말해 주는 말',ex:'big · red · happy'},
  {w:'부사',h:'副 (버금 부 · 곁에서 돕다) + 詞 (말 사)',m:'동사 · 형용사 · 다른 부사를 꾸미는 말',ex:'fast · slowly · very'},
  {w:'전치사',h:'前 (앞 전) + 置 (둘 치) + 詞 (말 사)',m:'명사 앞에 두는 말 (위치 · 시간 · 방향)',ex:'in · on · at · to'},
  {w:'접속사',h:'接 (이을 접) + 續 (이을 속) + 詞 (말 사)',m:'말과 말을 이어 주는 말',ex:'and · but · because'}],
 2:[
  {w:'성분',h:'成 (이룰 성) + 分 (나눌 분)',m:'문장을 이루는 부분 (문장 안에서 맡은 일)',ex:'주어 · 서술어 · 목적어 · 보어 · 수식어'},
  {w:'서술어',h:'敍 (펼 서) + 述 (말할 술) + 語 (말씀 어)',m:'주어가 무엇을 하는지 · 어떠한지 풀어 말하는 부분',ex:'Tom <b>runs</b>. · She <b>is</b> happy.'},
  {w:'주어',h:'主 (주인 주) + 語 (말씀 어)',m:'동작이나 상태의 주인 (누가 · 무엇이)',ex:'<b>Tom</b> runs.'},
  {w:'목적어',h:'目 (눈 목) + 的 (과녁 적) + 語 (말씀 어)',m:'동작을 받는 대상 (무엇을 · 누구를)',ex:'I eat <b>bread</b>.'},
  {w:'간접목적어',h:'間接 (사이 간 · 닿을 접: 사이를 두고 닿음)',m:'「~에게」에 해당하는 목적어',ex:'Mom gave <b>me</b> a book.'},
  {w:'직접목적어',h:'直接 (곧을 직 · 닿을 접: 곧바로 닿음)',m:'「~을」에 해당하는 목적어',ex:'Mom gave me <b>a book</b>.'},
  {w:'보어',h:'補 (기울 보 · 채우다) + 語 (말씀 어)',m:'빈자리를 채워 주는 말 (주어 = 보어)',ex:'She is <b>a doctor</b>.'},
  {w:'목적격 보어',h:'목적어 + 보어',m:'목적어를 채워 주는 보어 (목적어 = 보어)',ex:'The movie made her <b>sad</b>.'},
  {w:'수식어',h:'修 (꾸밀 수) + 飾 (꾸밀 식) + 語 (말씀 어)',m:'꾸며 주는 말 (빼도 문장이 됨)',ex:'Tom runs <b>in the park</b>.'}],
 3:[
  {w:'형식',h:'形 (모양 형) + 式 (법 식)',m:'수식어를 빼고 남는 문장 뼈대의 모양',ex:'1형식 ~ 5형식'},
  {w:'자동사',h:'自 (스스로 자) + 動詞 (동사)',m:'목적어 없이 혼자 되는 동사',ex:'sleep · arrive · laugh'},
  {w:'타동사',h:'他 (다를 타) + 動詞 (동사)',m:'목적어가 꼭 필요한 동사',ex:'like · make · hit'},
  {w:'감각동사',h:'感覺 (느낄 감 · 깨달을 각) + 動詞',m:'눈 · 귀 · 코 · 혀 · 몸으로 느끼는 동사 (뒤에 보어)',ex:'look · sound · smell · taste · feel'},
  {w:'수여동사',h:'授 (줄 수) + 與 (줄 여) + 動詞',m:'「~에게 ~을 주는」 동사 (4형식)',ex:'give · send · show · tell'},
  {w:'S · V · O · C',h:'Subject · Verb · Object · Complement',m:'주어 · 동사 · 목적어 · 보어를 줄인 글자',ex:'He(S) is(V) a teacher(C).'}],
 4:[
  {w:'품사',h:'品 (갈래 품) + 詞 (말 사)',m:'낱말의 갈래 (낱말 혼자서도 정해짐)',ex:'apple = 명사'},
  {w:'성분',h:'成 (이룰 성) + 分 (나눌 분)',m:'문장 안에서 맡은 일 (문장 속 자리를 봐야 앎)',ex:'<b>Apples</b> are sweet. → 주어'},
  {w:'전치사구',h:'전치사 + 句 (글귀 구: 낱말 묶음)',m:'전치사 + 명사 덩어리 (보통 수식어)',ex:'on the sofa · in the river'},
  {w:'수식어',h:'修 (꾸밀 수) + 飾 (꾸밀 식) + 語 (말씀 어)',m:'꾸며 주는 성분 (빼도 문장이 됨)',ex:'He walks <b>slowly</b>.'}],
 5:[
  {w:'동사원형',h:'動詞 (동사) + 原 (근원 원) + 形 (모양 형)',m:'아무것도 안 붙은 동사의 처음 모양',ex:'play · go · swim'},
  {w:'준동사',h:'準 (준할 준) + 動詞 (동사)',m:'동사 모양을 바꿔 다른 품사처럼 쓰는 말 (서술어가 아님)',ex:'to swim · swimming · broken'},
  {w:'to부정사',h:'to + 不 (아닐 부) + 定 (정할 정) + 詞',m:'to + 동사원형 (명사 · 형용사 · 부사로 쓰임)',ex:'to eat · to read'},
  {w:'동명사',h:'動 (움직일 동) + 名 (이름 명) + 詞',m:'동사원형 + -ing를 명사처럼 쓴 말 (~하기)',ex:'<b>Swimming</b> is fun.'},
  {w:'분사',h:'分 (나눌 분) + 詞 (말 사)',m:'동사가 형용사 일을 나눠 맡은 말 (명사를 꾸밈)',ex:'a sleeping baby · a broken window'},
  {w:'현재분사',h:'동사 + -ing',m:'명사를 꾸미는 -ing (~하는 · 하고 있는)',ex:'a <b>running</b> dog'},
  {w:'과거분사 (p.p.)',h:'past participle의 줄임말',m:'명사를 꾸미는 「~된 · 당한」 모양',ex:'a <b>broken</b> window · a <b>used</b> car'}],
 6:[
  {w:'구',h:'句 (글귀 구)',m:'주어 + 동사가 없는 낱말 묶음',ex:'in the morning'},
  {w:'절',h:'節 (마디 절)',m:'주어 + 동사가 있는 낱말 묶음',ex:'I woke up'},
  {w:'등위접속사',h:'等 (같을 등) + 位 (자리 위) + 접속사',m:'두 절을 같은 무게로 잇는 접속사',ex:'and · but · or · so'},
  {w:'종속접속사',h:'從 (따를 종) + 屬 (붙을 속) + 접속사',m:'딸린 절을 이끄는 접속사',ex:'because · when · if · that'},
  {w:'명사절',h:'명사 + 節 (마디 절)',m:'주어 · 목적어 · 보어 자리에 들어간 절',ex:'I know <b>that he is kind</b>.'},
  {w:'부사절',h:'부사 + 節 (마디 절)',m:'때 · 이유 · 조건을 알려 주는, 빼도 되는 절',ex:'<b>If it rains</b>, we stay home.'},
  {w:'형용사절',h:'형용사 + 節 (마디 절)',m:'명사를 뒤에서 꾸미는 절',ex:'the boy <b>who sings well</b>'},
  {w:'관계대명사',h:'關係 (관계: 이어 줌) + 代 (대신할 대) + 名詞',m:'두 문장을 이으면서 앞 명사를 대신하는 말',ex:'who · which · that'},
  {w:'선행사',h:'先 (먼저 선) + 行 (갈 행)',m:'관계사 앞에서 꾸밈을 받는 명사',ex:'<b>a friend</b> who lives in Jeju'},
  {w:'관계부사',h:'關係 (관계) + 副詞 (부사)',m:'장소 · 시간 · 이유 선행사 뒤에 쓰는 where · when · why',ex:'the house <b>where</b> I was born'}]};
// 12/19 관사 용어(「지후영어 관사」 책 순서만 참고, 1강 품사 뒤에 붙임). ⚠ 기록이 번호로 남으니 원래 용어 뒤에 따로 붙여요(앞 번호 안 바뀌게).
const X={1:[
  {w:'관사',h:'冠 (갓 관) + 詞 (말 사)',m:'명사 머리에 갓처럼 씌우는 말 (a · an · the)',ex:'<b>a</b> dog · <b>the</b> sun'},
  {w:'부정관사',h:'不 (아닐 부) + 定 (정할 정) + 冠詞',m:'듣는 사람이 아직 모르는 하나에 씌우는 관사 (a · an)',ex:'I saw <b>a</b> cat.'},
  {w:'정관사',h:'定 (정할 정) + 冠詞',m:'듣는 사람도 아는 바로 그것에 씌우는 관사 (the)',ex:'<b>The</b> cat was white.'},
  {w:'셀 수 있는 명사',h:'영어 사전 표시 [C] = countable',m:'하나 · 둘 셀 수 있는 명사 (a를 붙이거나 -s로 여럿)',ex:'a cup · two cups'},
  {w:'셀 수 없는 명사',h:'영어 사전 표시 [U] = uncountable',m:'테두리가 없어 양으로 재는 명사 (a도 -s도 안 붙음)',ex:'water · money · advice'}]};
const ord=(n,f)=>{const a=[...Array(n).keys()];return f===1?a.reverse():a.filter(i=>i%2===0).concat(a.filter(i=>i%2===1))};
for(const k in T){const L=window.LES[k];if(!L)continue;const A=T[k],n=A.length,out=[];
  const oth=(i,key)=>[A[(i+1)%n][key],A[(i+2)%n][key]].filter((x,j,arr)=>x!==A[i][key]&&arr.indexOf(x)===j);
  A.forEach((t,i)=>out.push({pt:'📖 '+t.w,k:'한자 풀이 보고 뜻 찾기',q:`<b class="k">${t.w}</b> = ${t.h}<br>그래서 「${t.w}」은(는)?`,o:[t.m,...oth(i,'m')],rule:`<b>${t.w}</b> = ${t.m}<br>예: <span class="en">${t.ex}</span>`}));
  ord(n,1).forEach(i=>{const t=A[i];out.push({pt:'📖 뜻 고르기',k:'용어 → 뜻',q:`「<b>${t.w}</b>」의 뜻은?`,o:[t.m,...oth(i,'m')],why:`${t.w} = ${t.m}`})});
  ord(n,2).forEach(i=>{const t=A[i];out.push({pt:'📖 용어 고르기',k:'뜻 → 용어',q:`「${t.m}」을(를) 뭐라고 하나요?`,o:[t.w,...oth(i,'w')],why:`${t.m} = ${t.w}`})});
  const mk=(A,out)=>{const n=A.length;const oth=(i,key)=>[A[(i+1)%n][key],A[(i+2)%n][key]].filter((x,j,arr)=>x!==A[i][key]&&arr.indexOf(x)===j);
    A.forEach((t,i)=>out.push({pt:'📖 '+t.w,k:'한자 풀이 보고 뜻 찾기',q:`<b class="k">${t.w}</b> = ${t.h}<br>그래서 「${t.w}」은(는)?`,o:[t.m,...oth(i,'m')],rule:`<b>${t.w}</b> = ${t.m}<br>예: <span class="en">${t.ex}</span>`}));
    ord(n,1).forEach(i=>{const t=A[i];out.push({pt:'📖 뜻 고르기',k:'용어 → 뜻',q:`「<b>${t.w}</b>」의 뜻은?`,o:[t.m,...oth(i,'m')],why:`${t.w} = ${t.m}`})});
    ord(n,2).forEach(i=>{const t=A[i];out.push({pt:'📖 용어 고르기',k:'뜻 → 용어',q:`「${t.m}」을(를) 뭐라고 하나요?`,o:[t.w,...oth(i,'w')],why:`${t.m} = ${t.w}`})})};
  if(X[k])mk(X[k],out);
  L.T=out}
})();
