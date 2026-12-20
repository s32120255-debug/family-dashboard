/* 3강 5형식 — 용어·순서만 참고, 설명·문장은 새로 씀. 보기 첫 번째가 정답(화면에서 섞음) */
window.LES=window.LES||{};
(function(){
const P=[
 {pt:'⓪ 형식이란?',k:'뼈대 세기',ex:[['A','Birds fly. (새가 난다) → 주어 · 동사'],['B','I like cats. (나는 고양이를 좋아한다) → ?']],q:'빼면 안 되는 성분이 A는 2개예요. B는 몇 개?',o:['3개 (주어 · 동사 · 목적어)','2개','1개'],rule:'수식어를 빼고 남는 <b>뼈대</b>의 모양 = <b>형식</b> (形 모양 형 + 式 법 식).<br>영어 문장의 뼈대는 다섯 가지 → <b>5형식</b>'},
 {pt:'⓪ 형식이란?',k:'누가 정하나',ex:[['A','I sleep. (나는 잔다)'],['B','I want ... (나는 ...을 원한다)']],q:'B는 뒤에 무엇이 꼭 와야 하나요?',o:['무엇을 원하는지 (목적어)','아무것도 안 와도 돼요'],rule:'뒤에 무엇이 와야 하는지는 <b>동사</b>가 정해요 → 형식은 <b>동사를 보고</b> 판단해요.'},
 {pt:'① 자동사 · 타동사',k:'나눠 보기',ex:[['','arrive (도착하다) · like (좋아하다)']],q:'목적어(무엇을)가 꼭 필요한 동사는?',o:['like','arrive'],rule:'목적어 없이 혼자 되는 동사 = <b>자동사</b> (自 스스로 자)<br>목적어가 꼭 필요한 동사 = <b>타동사</b> (他 다를 타: 다른 것에 동작이 미침)'},
 {pt:'① 자동사 · 타동사',k:'연습',q:'목적어 없이 혼자 쓰는 <b>자동사</b>는?',o:['sleep (자다)','make (만들다)','buy (사다)'],why:'「무엇을 자다?」는 말이 안 돼요 → 자동사'},
 {pt:'① 자동사 · 타동사',k:'연습',q:'<b>타동사</b>는?',o:['hit (치다)','laugh (웃다)','go (가다)'],why:'무엇을 치나? → 목적어가 꼭 필요해요'},
 {pt:'② 1형식',k:'뼈대',ex:[['','The baby sleeps <u>in the room</u>.']],q:'수식어를 빼면 남는 뼈대는?',o:['The baby sleeps','The baby','in the room'],rule:'<b>1형식 = 주어 + 동사</b> (S + V)<br>S = Subject 주어 · V = Verb 동사. 수식어는 아무리 길어도 형식에 안 세요.'},
 {pt:'② 1형식',k:'연습',q:'"The sun rises in the east." (해는 동쪽에서 뜬다) 는 몇 형식?',o:['1형식','2형식','3형식'],why:'뼈대 The sun rises. in the east는 수식어'},
 {pt:'③ 2형식',k:'뼈대',ex:[['','He is a teacher. → he = a teacher']],q:'a teacher는 무슨 성분이었죠? (2강)',o:['보어','목적어','수식어'],rule:'<b>2형식 = 주어 + 동사 + 보어</b> (S + V + C)<br>C = Complement 보어. 주어 <b>=</b> 보어'},
 {pt:'③ 2형식',k:'2형식 동사',ex:[['','be (이다) · become (되다) · look (~해 보이다) · sound (~하게 들리다) · smell (~한 냄새가 나다) · taste (~한 맛이 나다) · feel (~하게 느끼다)']],q:'"She looks happy." (그녀는 행복해 보인다) 에서 she = happy인가요?',o:['네','아니요'],rule:'be · become과 <b>감각동사</b>(look · sound · smell · taste · feel: 눈 · 귀 · 코 · 혀 · 몸의 느낌) 뒤에는 보어가 와서 2형식이 돼요.'},
 {pt:'③ 2형식',k:'보어 자리',ex:[['A','This cake tastes sweet.'],['B','This cake tastes sweetly.']],q:'보어 자리에는 「주어가 어떤지」 말하는 형용사가 와요(1강). 바른 문장은?',o:['A','B'],hint:'sweet = 달콤한 (형용사) · sweetly = 달콤하게 (부사)',rule:'보어 자리엔 <b>형용사</b>(sweet). 우리말 「달콤하게」에 끌려 부사(-ly)를 쓰면 틀려요.'},
 {pt:'③ 2형식',k:'연습',q:'"The music sounds ___." 빈칸은?',o:['great','greatly'],why:'music = great → 보어 자리엔 형용사'},
 {pt:'③ 2형식',k:'연습',q:'"He became a doctor." 는 몇 형식?',o:['2형식','1형식','3형식'],why:'he = a doctor → 보어'},
 {pt:'④ 3형식',k:'뼈대',ex:[['','I love my dog. → I ≠ my dog']],q:'my dog는 무슨 성분?',o:['목적어','보어','수식어'],rule:'<b>3형식 = 주어 + 동사 + 목적어</b> (S + V + O)<br>O = Object 목적어. 주어 <b>≠</b> 목적어'},
 {pt:'④ 3형식',k:'비교',ex:[['A','Tom became a captain. (톰은 주장이 되었다)'],['B','Tom met a captain. (톰은 주장을 만났다)']],q:'Tom ≠ a captain인 3형식은?',o:['B','A','둘 다'],rule:'모양이 같아 보여도 <b>=</b> 이면 2형식, <b>≠</b> 이면 3형식'},
 {pt:'④ 3형식',k:'연습',q:'"She opened the window quietly." 는 몇 형식?',o:['3형식','2형식','1형식'],why:'뼈대 She opened the window. quietly는 수식어'},
 {pt:'⑤ 4형식',k:'뼈대',ex:[['','Dad gave me a pencil. (아빠가 나에게 연필을 주셨다)']],q:'gave 뒤 두 목적어는?',o:['me (간접목적어) · a pencil (직접목적어)','Dad · me','gave · a pencil'],rule:'<b>4형식 = 주어 + 동사 + 간접목적어 + 직접목적어</b> (S + V + IO + DO)<br>「~에게 ~을 주는」 동사(give · send · show · tell · buy · make) = <b>수여동사</b> (授 줄 수 + 與 줄 여)'},
 {pt:'⑤ 4형식',k:'3형식으로 바꾸기',ex:[['4형식','Dad gave me a pencil.'],['3형식','Dad gave a pencil <b>to</b> me.']],q:'3형식으로 바꿀 때 me 앞에 붙은 전치사는?',o:['to','for','of'],rule:'4형식 → 3형식: 직접목적어를 앞으로, 간접목적어 앞에 <b>전치사</b>.<br>give · send · show · tell → <b>to</b>'},
 {pt:'⑤ 4형식',k:'다른 전치사',ex:[['4형식','Mom made me a cake.'],['3형식','Mom made a cake <b>for</b> me.']],q:'make는 어떤 전치사를 쓰나요?',o:['for','to','of'],rule:'make · buy · cook처럼 「~을 위해 해 주는」 동사 → <b>for</b> · ask(묻다) → <b>of</b>'},
 {pt:'⑤ 4형식',k:'연습',q:'"She sent her friend a card." 를 3형식으로 바꾸면?',o:['She sent a card to her friend.','She sent a card for her friend.','She sent to her friend a card.'],why:'send → to'},
 {pt:'⑤ 4형식',k:'연습',q:'"He bought his sister a doll." 을 3형식으로 바꾸면?',o:['He bought a doll for his sister.','He bought a doll to his sister.','He bought for his sister a doll.'],why:'buy → for (동생을 위해 사 줌)'},
 {pt:'⑥ 5형식',k:'뼈대',ex:[['','The song made me sleepy. (그 노래가 나를 졸리게 했다) → me = sleepy']],q:'sleepy가 채워 주는 말은?',o:['me (목적어)','the song (주어)','made'],rule:'<b>5형식 = 주어 + 동사 + 목적어 + 목적격 보어</b> (S + V + O + OC)<br>목적어 <b>=</b> 목적격 보어'},
 {pt:'⑥ 5형식',k:'4형식과 비교',ex:[['A','Mom made me a cake. (엄마가 나에게 케이크를 만들어 주셨다)'],['B','Mom made me happy. (엄마가 나를 행복하게 했다)']],q:'A에서 me = a cake인가요?',o:['아니요 → 4형식','네 → 5형식'],rule:'목적어 뒤 말이 목적어와 <b>≠</b> → 4형식 (A)<br><b>=</b> → 5형식 (B: me = happy)'},
 {pt:'⑥ 5형식',k:'연습',q:'"We named the puppy Coco." (우리는 강아지 이름을 코코라고 지었다) 는 몇 형식?',o:['5형식','4형식','3형식'],why:'puppy = Coco → 목적격 보어'},
 {pt:'⑥ 5형식',k:'연습',q:'"He kept the room clean." (그는 방을 깨끗하게 유지했다) 는 몇 형식?',o:['5형식','3형식','2형식'],why:'room = clean → 목적격 보어'},
 {pt:'⑦ 판별 순서',k:'정리',ex:[['','동사 찾기 → 수식어 빼기 → 동사 뒤에 남은 것 보기']],q:'동사 뒤에 아무것도 안 남으면?',o:['1형식','3형식','5형식'],rule:'남은 게 없음 → 1형식 · 보어 하나 → 2형식 · 목적어 하나 → 3형식<br>목적어 둘 → 4형식 · 목적어 + 보어 → 5형식'}];
const SUM=[['형식','형식은 ( )를 보고 정해요','동사'],['자동사 · 타동사','목적어가 꼭 필요한 동사 = ( )','타동사'],['1형식','1형식 = ( )','S + V'],['2형식','2형식: 주어 ( ) 보어','='],['2형식','감각동사 뒤 보어 자리 = ( )','형용사'],
 ['3형식','3형식 = S + V + ( )','O'],['4형식','4형식 → 3형식: give는 ( ) · make는 for','to'],['4형식','「~에게 ~을 주는」 동사 = ( )','수여동사'],['5형식','5형식: 목적어 = ( )','목적격 보어'],['판별','뼈대를 볼 때 먼저 빼는 것 = ( )','수식어']];
const SUMX=['명사','≠','부사','자동사','of','IO','주격 보어','S + V + O'];
const D=[
 {q:'"Time flies." (시간이 빨리 간다) 는 몇 형식?',o:['1형식','2형식','3형식'],why:'주어 + 동사뿐 → 1형식'},
 {q:'"He is a nurse." 는 몇 형식?',o:['2형식','3형식','1형식'],why:'he = a nurse → 보어'},
 {q:'"I bought a hat." 은 몇 형식?',o:['3형식','2형식','4형식'],why:'I ≠ a hat, 무엇을 샀나 → 목적어'},
 {q:'"Grandpa told me a story." 는 몇 형식?',o:['4형식','5형식','3형식'],why:'me(나에게) + a story(이야기를) → 목적어 둘'},
 {q:'"The song made me sleepy." 는 몇 형식?',o:['5형식','4형식','2형식'],why:'me = sleepy → 목적격 보어'},
 {q:'"This flower smells sweet." 는 몇 형식?',o:['2형식','1형식','3형식'],why:'감각동사 + 보어(flower = sweet)'},
 {q:'"She walks to school every day." 는 몇 형식?',o:['1형식','3형식','2형식'],why:'to school · every day는 수식어 → She walks.'},
 {q:'"He kept the door open." (그는 문을 열어 두었다) 는 몇 형식?',o:['5형식','3형식','4형식'],why:'door = open → 목적격 보어'},
 {q:'"My aunt sent me a card." 는 몇 형식?',o:['4형식','5형식','3형식'],why:'me ≠ a card → 목적어 둘'},
 {q:'"The leaves turned red." (잎이 빨갛게 변했다) 는 몇 형식?',o:['2형식','1형식','3형식'],why:'leaves = red → 보어'}];
const N=[
 {t:'c',k:'개념',q:'목적어가 꼭 필요한 동사를 뭐라고 하나요?',o:['타동사','자동사','수여동사','감각동사','전치사'],why:'他(다를 타): 다른 것에 동작이 미침'},
 {t:'c',k:'고르기',q:'1형식 문장은?',o:['The bus stopped near my house.','She is tired.','I need water.','He gave me a pen.','It made me sad.'],why:'near my house는 수식어 → The bus stopped.'},
 {t:'c',k:'고르기',q:'2형식 문장은?',o:['The bread smells good.','We smelled the bread.','I bake bread.','Mom baked me bread.','The bread made me full.'],why:'bread = good → 보어'},
 {t:'c',k:'빈칸',q:'"The pizza tastes ___." 빈칸에 알맞은 것은?',o:['delicious','deliciously','taste','with','and'],why:'보어 자리엔 형용사'},
 {t:'c',k:'고르기',q:'3형식 문장은?',o:['Jane cleaned her room.','Jane is my cousin.','Jane smiled.','Jane got me a gift.','Jane made her room clean.'],why:'Jane ≠ her room, 목적어 하나'},
 {t:'c',k:'고르기',q:'4형식 문장은?',o:['Mr. Kim teaches us math.','Mr. Kim is a teacher.','Mr. Kim teaches every day.','Mr. Kim likes math.','Math makes us smart.'],why:'us(우리에게) + math(수학을)'},
 {t:'c',k:'고르기',q:'5형식 문장은?',o:['They call the cat Tiger.','They call me every day.','The cat is Tiger.','They gave the cat milk.','The cat sleeps.'],why:'cat = Tiger → 목적격 보어'},
 {t:'c',k:'바꾸기',q:'"She cooked us dinner." 를 3형식으로 바꾸면?',o:['She cooked dinner for us.','She cooked dinner to us.','She cooked dinner of us.','She cooked us for dinner.','She cooked for dinner us.'],why:'cook → for'},
 {t:'c',k:'바꾸기',q:'"I showed him my album." 을 3형식으로 바꾸면?',o:['I showed my album to him.','I showed my album for him.','I showed him to my album.','I showed to my album him.','I showed my album of him.'],why:'show → to'},
 {t:'c',k:'다른 하나',q:'형식이 나머지와 <b>다른</b> 하나는?',o:['I read a book.','He looks young.','She became a nurse.','The room is quiet.','The soup smells good.'],why:'I read a book.만 3형식, 나머지는 2형식'},
 {t:'c',k:'다른 하나',q:'형식이 나머지와 <b>다른</b> 하나는?',o:['He made me a kite.','He made me angry.','I keep my desk clean.','She painted the door green.','We call him Max.'],why:'me ≠ a kite → 4형식, 나머지는 5형식'},
 {t:'c',k:'비교',q:'"My dad made me a chair." 와 "My dad made me happy." 의 형식은?',o:['4형식 · 5형식','5형식 · 4형식','4형식 · 4형식','5형식 · 5형식','3형식 · 5형식'],why:'me ≠ chair → 4형식 · me = happy → 5형식'},
 {t:'c',k:'뼈대',q:'"The children played in the snow all day." 에서 수식어를 빼면 남는 뼈대는?',o:['The children played','The children played in the snow','played all day','The children','in the snow all day'],why:'in the snow · all day는 수식어 → 1형식'},
 {t:'c',k:'개념',q:'설명이 <b>틀린</b> 것은?',o:['2형식 보어 자리에는 부사를 쓴다','형식은 동사를 보고 판단한다','4형식은 목적어가 둘이다','5형식은 목적어 = 목적격 보어이다','수식어는 형식에 세지 않는다'],why:'보어 자리엔 형용사'},
 {t:'c',k:'짝 찾기',q:'문장과 형식의 짝이 <b>틀린</b> 것은?',o:['He kept quiet. – 5형식','Babies cry. – 1형식','The sky is blue. – 2형식','I miss you. – 3형식','She told me a secret. – 4형식'],why:'He = quiet, 목적어 없음 → 2형식'}];
LES[3]={n:'3강 · 5형식',short:'5형식',dName:'🔎 몇 형식?',P,SUM,SUMX,D,N};
})();
