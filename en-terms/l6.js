/* 6강 구 · 절 · 접속사 · 관계사 — 용어·순서만 참고, 설명·문장은 새로 씀. 보기 첫 번째가 정답(화면에서 섞음) */
window.LES=window.LES||{};
(function(){
const P=[
 {pt:'⓪ 구 · 절',k:'비교',ex:[['A','in the morning (아침에)'],['B','I woke up (나는 일어났다)']],q:'주어와 동사가 둘 다 있는 쪽은?',o:['B (I · woke up)','A','둘 다'],rule:'두 낱말 이상의 묶음 중<br>주어 + 동사가 <b>없으면 구</b> (句 글귀 구) · <b>있으면 절</b> (節 마디 절)'},
 {pt:'⓪ 구 · 절',k:'연습',q:'"after lunch" 는?',o:['구','절'],why:'주어 · 동사가 없어요'},
 {pt:'⓪ 구 · 절',k:'연습',q:'"after we ate lunch" 는?',o:['절','구'],why:'we(주어) + ate(동사)'},
 {pt:'⓪ 구 · 절',k:'연습',q:'"to the park" 는?',o:['구','절'],why:'주어 · 동사가 없어요'},
 {pt:'⓪ 구 · 절',k:'연습',q:'"because it was cold" 는?',o:['절','구'],why:'it(주어) + was(동사)'},
 {pt:'① 등위접속사',k:'같은 무게',ex:[['','I like tea, <u>and</u> she likes coffee. (나는 차를 좋아하고, 그녀는 커피를 좋아한다)']],q:'and 앞뒤 두 절 중 더 중요한 쪽은?',o:['둘이 똑같아요','앞 절','뒤 절'],rule:'두 절을 <b>같은 무게</b>로 잇는 접속사 = <b>등위접속사</b> (等 같을 등 + 位 자리 위)<br>and · but · or · so'},
 {pt:'② 종속접속사',k:'딸린 절',ex:[['','I stayed home <u>because</u> I was sick. (나는 아파서 집에 있었다)']],q:'"because I was sick" (아팠기 때문에) 만 있으면 어떤가요?',o:['그래서 어떻게 됐는지 빠져서 말이 덜 끝나요','완전한 문장이에요'],rule:'중심 절에 <b>딸려</b> 붙는 절을 이끄는 접속사 = <b>종속접속사</b> (從 따를 종 + 屬 붙을 속)<br>because · when · if · that'},
 {pt:'② 종속접속사',k:'연습',q:'"It rained, <u>so</u> we stayed in." 의 so는?',o:['등위접속사','종속접속사'],why:'so = and · but · or와 같은 등위접속사'},
 {pt:'② 종속접속사',k:'연습',q:'"<u>When</u> I got home, Mom was cooking." 의 When은?',o:['종속접속사','등위접속사'],why:'「내가 집에 왔을 때」는 딸린 절'},
 {pt:'③ 절이 하는 일',k:'명사처럼',ex:[['','I know <u>that he is kind</u>. (나는 그가 친절하다는 것을 안다)']],q:'밑줄 절은 무엇을 아는지 말해요. 성분은? (2강)',o:['목적어','수식어','주어'],rule:'주어 · 목적어 · 보어 자리에 들어간 절 = <b>명사절</b> (that ~ = ~라는 것)'},
 {pt:'③ 절이 하는 일',k:'부사처럼',ex:[['','<u>If it rains</u>, we will stay home. (비가 오면 우리는 집에 있을 거야)']],q:'If it rains를 빼면?',o:['We will stay home. → 문장이 돼요','문장이 안 돼요'],rule:'때 · 이유 · 조건을 알려 주는, 빼도 되는 절 = <b>부사절</b> (when · because · if ~)'},
 {pt:'③ 절이 하는 일',k:'형용사처럼',ex:[['','the boy <u>who sings well</u> (노래를 잘하는 소년)']],q:'who sings well이 꾸미는 말은?',o:['the boy (명사)','sings','well'],rule:'명사를 뒤에서 꾸미는 절 = <b>형용사절</b>'},
 {pt:'③ 절이 하는 일',k:'연습',q:'"I think <u>that you are right</u>." 밑줄 절은?',o:['명사절','부사절','형용사절'],why:'무엇을 생각하나 → 목적어 → 명사절'},
 {pt:'③ 절이 하는 일',k:'연습',q:'"<u>Because I was tired</u>, I slept early." 밑줄 절은?',o:['부사절','명사절','형용사절'],why:'이유 · 빼도 I slept early.'},
 {pt:'④ 관계대명사',k:'두 문장 합치기',ex:[['1','I have a friend. (나는 친구가 있다)'],['2','<u>He</u> lives in Jeju. (그는 제주에 산다)'],['합침','I have a friend <u>who</u> lives in Jeju.']],q:'합친 문장에서 who는 누구를 가리키나요?',o:['a friend','I','Jeju'],rule:'두 문장을 <b>이으면서</b>(관계) 앞 명사를 <b>대신하는</b>(대명사) 말 = <b>관계대명사</b><br>사람 → who · 사물 · 동물 → which · 둘 다 → that'},
 {pt:'④ 관계대명사',k:'이름 붙이기',ex:[['','a friend <u>who</u> lives in Jeju'],['','先 (먼저 선) + 行 (갈 행)']],q:'who 앞에서 꾸밈을 받는 a friend를 「선행사」라고 해요. 先行의 뜻은?',o:['앞서 가는 말','뒤에 오는 말','빠진 말'],rule:'<b>선행사</b> = 관계대명사 <b>앞</b>에서 꾸밈을 받는 명사'},
 {pt:'④ 관계대명사',k:'연습',q:'"the cake ___ Mom made" (엄마가 만든 케이크) 빈칸은?',o:['which','who'],why:'cake = 사물 → which'},
 {pt:'④ 관계대명사',k:'연습',q:'"the girl ___ won the race" (경주에서 이긴 소녀) 빈칸은?',o:['who','which'],why:'girl = 사람 → who'},
 {pt:'④ 관계대명사',k:'연습',q:'"This is the bag that I lost." 에서 선행사는?',o:['the bag','I','This'],why:'that 앞에서 꾸밈을 받는 명사'},
 {pt:'⑤ 관계부사',k:'장소',ex:[['','This is the house <u>where</u> I was born. (이곳이 내가 태어난 집이다)']],q:'where 앞의 선행사는?',o:['the house (장소)','I','This'],rule:'선행사가 장소 · 시간 · 이유일 때 쓰는 where · when · why = <b>관계부사</b><br>where (장소) · when (시간) · why (이유)'},
 {pt:'⑤ 관계부사',k:'연습',q:'"I remember the day ___ we met." (우리가 만난 날) 빈칸은?',o:['when','where','why'],why:'day = 시간 → when'},
 {pt:'⑤ 관계부사',k:'연습',q:'"Tell me the reason ___ you were late." (네가 늦은 이유) 빈칸은?',o:['why','where','when'],why:'reason = 이유 → why'},
 {pt:'⑤ 관계부사',k:'연습',q:'"This is the park ___ we played." (우리가 놀았던 공원) 빈칸은?',o:['where','when','why'],why:'park = 장소 → where'}];
const SUM=[['구 · 절','주어 + 동사가 없는 묶음 = ( )','구'],['구 · 절','주어 + 동사가 있는 묶음 = ( )','절'],['접속사','같은 무게로 잇는 and · but · or · so = ( )','등위접속사'],['접속사','딸린 절을 이끄는 because · when · if = ( )','종속접속사'],
 ['절이 하는 일','목적어 자리에 들어간 that 절 = ( )','명사절'],['절이 하는 일','명사를 뒤에서 꾸미는 절 = ( )','형용사절'],['관계사','사람을 꾸밀 때 관계대명사 = ( )','who'],['관계사','관계대명사 앞에서 꾸밈받는 명사 = ( )','선행사'],['관계사','장소 · 시간 · 이유의 where · when · why = ( )','관계부사']];
const SUMX=['문장','전치사','부사절','which','주어','관계대명사','동명사','품사'];
const D=[
 {q:'"in the box" 는?',o:['구','절','문장'],why:'주어 · 동사가 없어요'},
 {q:'"while I was sleeping" (내가 자는 동안) 은?',o:['절','구','낱말 하나'],why:'I(주어) + was sleeping(동사)'},
 {q:'"I was tired, <u>but</u> I finished it." 의 but은?',o:['등위접속사','종속접속사','관계대명사'],why:'두 절을 같은 무게로 이어요'},
 {q:'"I will call you <u>if</u> I am late." 의 if는?',o:['종속접속사','등위접속사','관계부사'],why:'「늦으면」 = 딸린 절'},
 {q:'"She said <u>that she was busy</u>." 밑줄 절은?',o:['명사절','부사절','형용사절'],why:'무엇을 말했나 → 목적어 → 명사절'},
 {q:'"<u>When I was young</u>, I lived in Busan." 밑줄 절은?',o:['부사절','명사절','형용사절'],why:'때 · 빼도 I lived in Busan.'},
 {q:'"I met a man <u>who speaks five languages</u>." 밑줄 절은?',o:['형용사절','명사절','부사절'],why:'a man을 꾸밈'},
 {q:'"This is the book <u>which</u> I like." 의 which는?',o:['관계대명사','관계부사','등위접속사'],why:'사물 선행사 the book을 대신해요'},
 {q:'"The town <u>where</u> I live is small." 의 where는?',o:['관계부사','관계대명사','종속접속사'],why:'장소 선행사 the town'},
 {q:'"The dog that bit me was big." (나를 문 개는 컸다) 에서 선행사는?',o:['The dog','me','big'],why:'that 앞에서 꾸밈받는 명사'}];
const N=[
 {t:'c',k:'고르기',q:'<b>절</b>인 것은?',o:['because he laughed','at night','with my friends','to the moon','very happy'],why:'he(주어) + laughed(동사)'},
 {t:'c',k:'고르기',q:'<b>구</b>인 것은?',o:['under the bridge','when she came','if it snows','that I know','who is tall'],why:'주어 · 동사가 없어요'},
 {t:'c',k:'개념',q:'등위접속사가 <b>아닌</b> 것은?',o:['because','and','but','or','so'],why:'because는 종속접속사'},
 {t:'c',k:'빈칸',q:'"I hope ___ you like it." (네가 좋아하기를 바라) 빈칸은?',o:['that','who','where','but','or'],why:'that 절 = 목적어 → 명사절'},
 {t:'c',k:'빈칸',q:'"The boy ___ is reading a book is my brother." 빈칸은?',o:['who','which','where','when','why'],why:'boy = 사람 → who'},
 {t:'c',k:'빈칸',q:'"I lost the pen ___ my dad gave me." 빈칸은?',o:['which','who','where','when','why'],why:'pen = 사물 → which'},
 {t:'c',k:'빈칸',q:'"Saturday is the day ___ I play soccer." 빈칸은?',o:['when','where','why','who','which'],why:'day = 시간 → when'},
 {t:'c',k:'빈칸',q:'"This is the city ___ my parents met." 빈칸은?',o:['where','when','why','who','which'],why:'city = 장소 → where'},
 {t:'c',k:'선행사',q:'"I know the girl who has a red bag." 에서 선행사는?',o:['the girl','I','a red bag','who','bag'],why:'who 앞에서 꾸밈받는 명사'},
 {t:'c',k:'고르기',q:'[ ] 안이 <b>형용사절</b>인 것은?',o:['I saw a cat [that had no tail].','I think [that it is true].','[When it snows], I go out.','I was sad [because I lost].','He said [that he was hungry].'],why:'a cat을 꾸밈'},
 {t:'c',k:'개념',q:'설명이 <b>틀린</b> 것은?',o:['구에는 주어와 동사가 있다','절에는 주어와 동사가 있다','관계대명사 who는 사람을 꾸민다','부사절은 빼도 문장이 된다','선행사는 관계사 앞에 있다'],why:'주어 · 동사가 없으면 구'},
 {t:'c',k:'짝 찾기',q:'낱말과 이름의 짝이 <b>틀린</b> 것은?',o:['where – 관계대명사','who – 관계대명사','which – 관계대명사','and – 등위접속사','because – 종속접속사'],why:'where는 관계부사'}];
LES[6]={n:'6강 · 구 · 절 · 관계사',short:'구 · 절 · 관계사',dName:'🔎 구 · 절 찾기',P,SUM,SUMX,D,N};
})();
