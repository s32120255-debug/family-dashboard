/* 5강 준동사 — 용어·순서만 참고, 설명·문장은 새로 씀. 보기 첫 번째가 정답(화면에서 섞음) */
window.LES=window.LES||{};
(function(){
const P=[
 {pt:'⓪ 동사원형',k:'모양 비교',ex:[['','plays · played · playing · play']],q:'아무것도 안 붙은 처음 모양은?',o:['play','plays','played'],rule:'아무것도 안 붙은 동사의 처음 모양 = <b>동사원형</b> (原 근원 원 + 形 모양 형). 사전에 실린 모양이에요.'},
 {pt:'⓪ 동사원형',k:'연습',q:'"She <u>swims</u>." 의 동사원형은?',o:['swim','swims','swimming'],why:'-s를 떼면 swim'},
 {pt:'⓪ 동사원형',k:'연습',q:'"He <u>went</u> home." (그는 집에 갔다) 의 동사원형은?',o:['go','went','goes'],why:'went = go의 과거 모양 (불규칙 동사)'},
 {pt:'① 준동사란?',k:'비교',ex:[['A','I <u>swim</u>. (나는 수영한다)'],['B','I like <u>to swim</u>. (나는 수영하는 것을 좋아한다)']],q:'B에서 서술어(진짜 동사)는?',o:['like','to swim','I'],rule:'B의 to swim은 동사에서 왔지만 서술어가 아니에요.<br>동사 모양을 바꿔 <b>다른 품사처럼</b> 쓰는 말 = <b>준동사</b> (準 준할 준: 동사에 준하는 말)'},
 {pt:'① 준동사란?',k:'세 가지',ex:[['','to swim · swimming · used / broken 같은 모양']],q:'준동사는 원래 어떤 품사였나요?',o:['동사','명사','접속사'],rule:'준동사 세 가지: <b>to부정사</b> (to + 동사원형) · <b>동명사</b> (동사원형 + -ing) · <b>분사</b> (-ing 모양 · -ed 모양). 하나씩 배워요.'},
 {pt:'② to부정사',k:'모양',ex:[['','to eat · to read · to play']],q:'to 뒤에 오는 모양은?',o:['동사원형','-ing','-s'],rule:'<b>to + 동사원형</b> = <b>to부정사</b>. 不(아닐 부) + 定(정할 정): 품사가 하나로 <b>정해지지 않은</b> 말 → 명사 · 형용사 · 부사 세 가지로 쓰여요.'},
 {pt:'② to부정사',k:'명사처럼',ex:[['','I want <u>to eat</u>. (나는 먹기를 원한다)']],q:'to eat는 무엇을 원하는지 말해요. 성분은? (2강)',o:['목적어','수식어','서술어'],rule:'주어 · 목적어 · 보어 자리 → 명사처럼 「<b>~하기 · ~하는 것</b>」 = <b>명사적 용법</b>'},
 {pt:'② to부정사',k:'형용사처럼',ex:[['','I need a book <u>to read</u>. (나는 읽을 책이 필요하다)']],q:'to read가 꾸미는 말은?',o:['a book (명사)','need','I'],rule:'명사를 뒤에서 꾸며요 「<b>~할</b>」 = <b>형용사적 용법</b>'},
 {pt:'② to부정사',k:'부사처럼',ex:[['','He went to the store <u>to buy milk</u>. (그는 우유를 사기 위해 가게에 갔다)']],q:'to buy milk는 왜 갔는지 알려 줘요. 빼면?',o:['He went to the store. → 문장이 돼요','문장이 안 돼요'],rule:'이유 · 목적을 알려 주는 수식어 「<b>~하기 위해</b>」 = <b>부사적 용법</b>'},
 {pt:'② to부정사',k:'연습',q:'"She likes <u>to draw</u>." 의 to draw는?',o:['그리는 것을 (명사처럼)','그릴 (형용사처럼)','그리기 위해 (부사처럼)'],why:'무엇을 좋아하나 → 목적어 → 명사처럼'},
 {pt:'② to부정사',k:'연습',q:'"I have something <u>to tell</u> you." 의 to tell은?',o:['말할 (형용사처럼)','말하는 것을 (명사처럼)','말하기 위해 (부사처럼)'],why:'something(무언가)을 꾸밈 → 말할 무언가'},
 {pt:'② to부정사',k:'연습',q:'"We got up early <u>to see</u> the sunrise." 의 to see는?',o:['보기 위해 (부사처럼)','볼 (형용사처럼)','보는 것 (명사처럼)'],why:'왜 일찍 일어났나 → 목적'},
 {pt:'③ 동명사',k:'모양과 뜻',ex:[['','<u>Swimming</u> is fun. (수영하기는 재미있다)']],q:'Swimming의 성분은?',o:['주어','서술어','보어'],rule:'동사원형 + <b>-ing</b>를 명사처럼 「<b>~하기 · ~하는 것</b>」으로 쓰면 = <b>동명사</b> (動 움직일 동 + 名 이름 명: 동사로 만든 명사)'},
 {pt:'③ 동명사',k:'연습',q:'"I enjoy <u>reading</u>." (나는 ___ 즐긴다) 에서 reading의 뜻은?',o:['읽기를','읽을','읽기 위해'],why:'무엇을 즐기나 → 목적어 → 동명사'},
 {pt:'③ 동명사',k:'연습',q:'"<u>Cooking</u> is my hobby." 에서 Cooking의 성분은?',o:['주어','보어','수식어'],why:'무엇이 취미인가 → 주어 (요리하기)'},
 {pt:'④ 분사',k:'-ing로 꾸미기',ex:[['','a <u>sleeping</u> baby (자고 있는 아기)']],q:'sleeping이 꾸미는 말은?',o:['baby (명사)','a','없어요'],rule:'동사 + -ing로 명사를 꾸미면 「<b>~하는 · ~하고 있는</b>」 = <b>현재분사</b><br>분사 (分 나눌 분 + 詞): 동사가 형용사 일을 <b>나눠 맡은</b> 말'},
 {pt:'④ 분사',k:'-ed 모양으로 꾸미기',ex:[['','break (깨다) → a <u>broken</u> window']],q:'창문은 깬 쪽인가요, 깨진 쪽인가요?',o:['깨진 쪽 (당한 쪽)','깬 쪽'],rule:'「<b>~된 · ~당한</b>」 모양 = <b>과거분사</b>. 영어로 past participle, 줄여서 <b>p.p.</b><br>규칙 동사는 -ed (use → used), 불규칙 동사는 모양이 따로 있어요 (break → broken).'},
 {pt:'④ 분사',k:'비교',ex:[['','bore (지루하게 하다)'],['A','a <u>boring</u> movie'],['B','a <u>bored</u> boy']],q:'지루하게 <b>하는</b> 쪽은?',o:['영화 → boring (-ing)','소년 → bored (p.p.)'],rule:'-ing = <b>하는</b> 쪽 · p.p. = <b>당하는</b> 쪽<br>boring movie = 지루하게 하는 영화 · bored boy = 지루해진 소년'},
 {pt:'④ 분사',k:'연습',q:'"a <u>running</u> dog" 의 뜻은?',o:['달리는 개','달려진 개','달리기 위한 개'],why:'-ing = 하는 쪽'},
 {pt:'④ 분사',k:'연습',q:'"a <u>stolen</u> bike" (steal 훔치다 → stolen) 의 뜻은?',o:['도둑맞은 자전거','훔치는 자전거','훔칠 자전거'],why:'stolen = p.p. → 당한 쪽'},
 {pt:'⑤ -ing 둘 구별',k:'비교',ex:[['A','<u>Dancing</u> is fun. (춤추기는 재미있다)'],['B','the <u>dancing</u> girl (춤추는 소녀)']],q:'명사를 꾸미는 쪽은?',o:['B','A'],rule:'-ing가 「<b>~하기</b>」(주어 · 목적어 · 보어)면 <b>동명사</b> · 명사를 꾸며 「<b>~하는</b>」이면 <b>현재분사</b>'},
 {pt:'⑤ -ing 둘 구별',k:'연습',q:'"Look at the <u>flying</u> bird." 의 flying은?',o:['현재분사 (나는 새)','동명사 (날기)'],why:'bird를 꾸밈 → 현재분사'},
 {pt:'⑤ -ing 둘 구별',k:'연습',q:'"I love <u>singing</u>." 의 singing은?',o:['동명사 (노래하기를)','현재분사 (노래하는)'],why:'무엇을 좋아하나 → 목적어 → 동명사'}];
const SUM=[['동사원형','동사원형 = 아무것도 안 붙은 ( )','처음 모양'],['준동사','준동사는 ( )가 될 수 없어요','서술어'],['to부정사','to부정사 = to + ( )','동사원형'],['to부정사','명사를 뒤에서 꾸미는 to부정사 = 「( )」','~할'],['to부정사','이유 · 목적의 to부정사 = 「( )」','~하기 위해'],
 ['동명사','동명사의 뜻 = 「( )」','~하기'],['분사','현재분사(-ing)가 꾸밀 때 = 「( )」','~하는'],['분사','과거분사(p.p.)가 꾸밀 때 = 「( )」','~된 · 당한']];
const SUMX=['끝 모양','주어','-ing','~했다','~하게','명사','~하고 싶은','-s'];
const D=[
 {q:'"<u>To learn</u> English is fun." 밑줄은?',o:['to부정사 · 명사처럼 (배우는 것)','동명사','현재분사'],why:'주어 자리 → 명사처럼'},
 {q:'"I have homework <u>to do</u>." 밑줄은?',o:['to부정사 · 형용사처럼 (할)','to부정사 · 부사처럼 (하기 위해)','동명사'],why:'homework를 꾸밈 → 할 숙제'},
 {q:'"She saved money <u>to buy</u> a bike." 밑줄은?',o:['to부정사 · 부사처럼 (사기 위해)','to부정사 · 명사처럼 (사는 것)','현재분사'],why:'왜 모았나 → 목적'},
 {q:'"<u>Walking</u> is good for you." 밑줄은?',o:['동명사','현재분사','과거분사'],why:'걷기 = 주어 → 동명사'},
 {q:'"Look at the <u>smiling</u> baby." 밑줄은?',o:['현재분사','동명사','to부정사'],why:'baby를 꾸밈 (웃는 아기)'},
 {q:'"He found a <u>lost</u> dog." (lose 잃어버리다 → lost) 밑줄은?',o:['과거분사','현재분사','동명사'],why:'잃어버려진 개 → 당한 쪽 → p.p.'},
 {q:'"I finished <u>washing</u> the dishes." 밑줄은?',o:['동명사','현재분사','과거분사'],why:'무엇을 끝냈나 → 설거지하기 → 동명사'},
 {q:'"I ate a <u>boiled</u> egg." (boil 삶다) 밑줄은?',o:['과거분사','현재분사','to부정사'],why:'삶아진 달걀 → p.p.'},
 {q:'"I want <u>to sleep</u>." 밑줄은?',o:['to부정사 · 명사처럼 (자는 것)','to부정사 · 형용사처럼 (잘)','동명사'],why:'무엇을 원하나 → 목적어 → 명사처럼'},
 {q:'"There is a <u>crying</u> child." 밑줄은?',o:['현재분사','동명사','과거분사'],why:'child를 꾸밈 (우는 아이)'}];
const N=[
 {t:'c',k:'모양',q:'동사원형은?',o:['eat','eats','ate','eating','eaten'],why:'아무것도 안 붙은 처음 모양'},
 {t:'c',k:'개념',q:'준동사 세 가지에 들지 <b>않는</b> 것은?',o:['접속사','to부정사','동명사','현재분사','과거분사'],why:'접속사는 품사 이름'},
 {t:'c',k:'빈칸',q:'"I hope ___ you again." (또 만나기를 바라) 빈칸에 알맞은 것은?',o:['to see','see','saw','to seeing','to saw'],why:'to + 동사원형'},
 {t:'c',k:'뜻',q:'"a <u>broken</u> cup" 의 뜻은?',o:['깨진 컵','깨는 컵','깰 컵','깨기 위한 컵','깨뜨리기'],why:'p.p. → 당한 쪽'},
 {t:'c',k:'성분',q:'"<u>Reading</u> books is my hobby." 의 Reading은?',o:['동명사 · 주어','현재분사 · 수식어','to부정사 · 주어','동명사 · 목적어','과거분사 · 보어'],why:'책 읽기 = 주어'},
 {t:'c',k:'뜻',q:'"I went to the library <u>to study</u>." 의 뜻은?',o:['공부하기 위해','공부할','공부하는 것','공부된','공부하는'],why:'왜 갔나 → 목적'},
 {t:'c',k:'용법',q:'"There are many places <u>to visit</u> in Seoul." 의 to visit는?',o:['형용사처럼 (방문할)','부사처럼 (방문하기 위해)','명사처럼 (방문하는 것)','동명사','과거분사'],why:'places를 꾸밈 → 방문할 곳'},
 {t:'c',k:'같은 쓰임',q:'"the <u>barking</u> dog" (짖는 개) 의 barking과 쓰임이 같은 것은?',o:['a [shining] star','I stopped [talking].','[Swimming] is hard.','I love [dancing].','[Running] is fun.'],why:'명사를 꾸미는 현재분사 (빛나는 별)'},
 {t:'c',k:'고르기',q:'[ ] 안의 -ing가 <b>동명사</b>인 것은?',o:['I like [drawing].','a [crying] baby','the [rising] sun','a [singing] bird','the [burning] wood'],why:'그리기를 좋아함 → 목적어'},
 {t:'c',k:'빈칸',q:'"a ___ door" (닫힌 문) 빈칸에 알맞은 것은?',o:['closed','closing','to close','close','closes'],why:'닫힌 = 당한 쪽 → p.p.'},
 {t:'c',k:'개념',q:'설명이 <b>틀린</b> 것은?',o:['준동사는 서술어가 될 수 있다','to부정사는 to + 동사원형이다','동명사는 「~하기」 뜻이다','과거분사는 「~된」 뜻이다','현재분사는 명사를 꾸밀 수 있다'],why:'준동사는 서술어가 아니에요'},
 {t:'c',k:'다른 하나',q:'[ ] 안의 쓰임이 나머지와 <b>다른</b> 하나는?',o:['She has a lot of work [to do].','I want [to go].','He decided [to stay].','[To ski] is exciting.','My plan is [to rest].'],why:'work를 꾸밈(할 일) → 형용사처럼. 나머지는 명사처럼'}];
LES[5]={n:'5강 · 준동사',short:'준동사',dName:'🔎 준동사 찾기',P,SUM,SUMX,D,N};
})();
