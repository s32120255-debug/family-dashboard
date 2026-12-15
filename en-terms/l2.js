/* 2강 문장 성분 — 용어·순서만 참고, 설명·문장은 새로 씀. 보기 첫 번째가 정답(화면에서 섞음) */
window.LES=window.LES||{};
(function(){
const P=[
 {pt:'⓪ 성분이란?',k:'나눠 보기',ex:[['','동생이 / 우유를 / 마셨다']],q:'이 문장에서 「무엇을 했다」를 말하는 조각은?',o:['마셨다','동생이','우유를'],rule:'문장은 몇 조각으로 나뉘고, 조각마다 맡은 <b>일(역할)</b>이 있어요.'},
 {pt:'⓪ 성분이란?',k:'이름 붙이기',ex:[['','成 (이룰 성) + 分 (나눌 분)']],q:'문장을 이루는 조각 하나하나를 「성분」이라고 해요. 成分의 뜻은?',o:['문장을 이루는 부분','낱말의 갈래','문장의 길이'],rule:'<b>문장 성분</b> = 문장을 이루는 부분, 문장 안에서 <b>맡은 일</b>.<br>오늘 다섯 가지를 찾아요: 서술어 · 주어 · 목적어 · 보어 · 수식어'},
 {pt:'① 서술어',k:'찾기',ex:[['','Tom runs. (톰이 달린다)']],q:'「무엇을 하는지」 말하는 낱말은?',o:['runs','Tom'],rule:'주어가 무엇을 하는지 · 어떠한지 <b>풀어 말하는</b> 부분 = <b>서술어</b> · 敍(펼 서) + 述(말할 술) + 語(말씀 어).<br>영어에서 서술어는 <b>동사</b>가 맡아요.'},
 {pt:'① 서술어',k:'비교',ex:[['A','She sings. (그녀는 노래한다)'],['B','She is happy. (그녀는 행복하다)']],q:'B에서 서술어(동사)는? (1강: am · is · are도 동사)',o:['is','She','happy'],rule:'is · am · are도 동사 → 서술어. 영어 문장에는 서술어(동사)가 <b>꼭</b> 있어요.'},
 {pt:'① 서술어',k:'연습',q:'"Birds fly south." 에서 서술어는?',o:['fly','Birds','south'],why:'fly(날다) = 새가 무엇을 하는지'},
 {pt:'① 서술어',k:'연습',q:'"My dog is very smart." 에서 서술어는?',o:['is','dog','smart'],why:'is = 「~이다」 동사 → 서술어'},
 {pt:'② 주어',k:'찾기',ex:[['','Tom runs.']],q:'달리는 사람(누가)은?',o:['Tom','runs'],rule:'동작이나 상태의 <b>주인</b>(누가 · 무엇이) = <b>주어</b> · 主(주인 주) + 語.<br>영어는 보통 서술어 바로 <b>앞</b>에 있어요.'},
 {pt:'② 주어',k:'덩어리',ex:[['','My little sister sleeps. (내 여동생이 잔다)']],q:'자는 사람을 빠짐없이 말하면?',o:['My little sister','sister','My little'],rule:'주어는 낱말 하나가 아니라 <b>덩어리</b>일 수 있어요. 「누가?」에 답하는 덩어리 전체가 주어예요.'},
 {pt:'② 주어',k:'연습',q:'"The cat sleeps." 에서 주어는?',o:['The cat','sleeps','The'],why:'누가 자나? → the cat (덩어리 전체)'},
 {pt:'② 주어',k:'연습',q:'"Ten boys came." 에서 주어는?',o:['Ten boys','came','boys came'],why:'누가 왔나? → ten boys'},
 {pt:'② 주어',k:'찾는 순서',ex:[['','Every morning, my dad cooks. (아침마다 아빠가 요리한다)']],q:'먼저 서술어 cooks를 찾고, 그 앞에서 「누가?」를 물으면 주어는?',o:['my dad','Every morning','cooks'],rule:'<b>동사(서술어) 먼저</b> → 그 앞에서 「누가 · 무엇이?」 → 주어. 문장 맨 앞이라고 늘 주어는 아니에요(Every morning).'},
 {pt:'③ 목적어',k:'찾기',ex:[['','I eat bread. (나는 빵을 먹는다)']],q:'무엇을 먹나요?',o:['bread','I','eat'],rule:'동작을 받는 대상(<b>무엇을 · 누구를</b>) = <b>목적어</b> · 目(눈 목) + 的(과녁 적) + 語 = 동작이 겨누는 과녁.<br>영어는 동사 <b>뒤</b>에 있어요.'},
 {pt:'③ 목적어',k:'연습',q:'"She loves her mom." 에서 목적어는?',o:['her mom','She','loves'],why:'누구를 사랑하나? → her mom'},
 {pt:'③ 목적어',k:'둘인 문장',ex:[['','Mom gave me a book. (엄마가 나에게 책을 주셨다)']],q:'gave 뒤에 있는 두 덩어리는?',o:['me (나에게) · a book (책을)','Mom · me','gave · a book'],rule:'「~에게」 목적어 = <b>간접목적어</b> (間接 사이를 두고 닿음) · 「~을」 목적어 = <b>직접목적어</b> (直接 곧바로 닿음: 주는 동작을 바로 받는 물건).<br>순서: 동사 + <b>누구에게</b> + <b>무엇을</b>'},
 {pt:'③ 목적어',k:'연습',q:'"He showed us a photo." 에서 간접목적어(~에게)는?',o:['us','a photo','He'],why:'us = 우리에게'},
 {pt:'③ 목적어',k:'연습',q:'"He showed us a photo." 에서 직접목적어(~을)는?',o:['a photo','us','showed'],why:'a photo = 사진을'},
 {pt:'④ 보어',k:'빈자리',ex:[['?','She is.']],q:'"She is." 에서 멈추면 어떤가요?',o:['그녀가 무엇인지 · 어떤지 빠져서 말이 안 끝나요','완전한 문장이에요'],rule:'is 뒤 빈자리를 채워 <b>보충</b>하는 말 = <b>보어</b> · 補(기울 보 · 채우다) + 語.<br>She is <b>a doctor</b>. / She is <b>kind</b>.'},
 {pt:'④ 보어',k:'= 인지 보기',ex:[['A','She is a doctor. (그녀는 의사다)'],['B','She meets a doctor. (그녀는 의사를 만난다)']],q:'그녀 = 의사인 문장은?',o:['A','B','둘 다'],rule:'주어 <b>=</b> 뒤의 말 → <b>보어</b> (A)<br>주어 <b>≠</b> 뒤의 말 → <b>목적어</b> (B) ← 판별법'},
 {pt:'④ 보어',k:'연습',q:'"Tom became a singer." 에서 a singer는?',o:['보어','목적어','주어'],why:'Tom = a singer → 보어'},
 {pt:'④ 보어',k:'연습',q:'"Tom met a singer." 에서 a singer는?',o:['목적어','보어','주어'],why:'Tom ≠ a singer, 누구를 만났나 → 목적어'},
 {pt:'④ 보어',k:'연습',q:'"The soup tastes salty." (수프가 짠 맛이 난다) 에서 salty는?',o:['보어','목적어','주어'],why:'수프 = 짠 → 보어'},
 {pt:'④ 보어',k:'목적어 뒤의 보어',ex:[['','The movie made her sad. (그 영화는 그녀를 슬프게 했다)']],q:'슬픈 사람은?',o:['her (그녀)','the movie','made'],rule:'보어는 <b>목적어</b>를 채워 줄 수도 있어요: her <b>=</b> sad.<br>목적어를 채우는 보어 = <b>목적격 보어</b> · 주어를 채우는 보어 = <b>주격 보어</b>'},
 {pt:'④ 보어',k:'연습',q:'"We call him Max." (우리는 그를 맥스라고 부른다) 에서 Max가 채워 주는 말은?',o:['him','We','call'],why:'him = Max → 목적격 보어'},
 {pt:'⑤ 수식어',k:'빼 보기',ex:[['A','Tom runs <u>in the park</u>. (톰은 공원에서 달린다)'],['B','Tom runs.']],q:'in the park를 빼도(B) 문장이 되나요?',o:['네, 문장이 돼요','아니요, 안 돼요'],rule:'빼도 문장이 되는, 꾸며 주는 말 = <b>수식어</b> · 修(꾸밀 수) + 飾(꾸밀 식) + 語.<br>언제 · 어디서 · 어떻게 · 왜를 알려 줘요.'},
 {pt:'⑤ 수식어',k:'반례',ex:[['A','Tom likes <u>pizza</u>.'],['B','Tom likes.']],q:'pizza를 빼면(B)?',o:['무엇을 좋아하는지 빠져서 말이 안 돼요','괜찮아요'],rule:'빼면 문장이 안 되는 말은 수식어가 <b>아니에요</b>(목적어 · 보어). <b>빼 보기</b> = 수식어 판별법'},
 {pt:'⑤ 수식어',k:'연습',q:'"She sings well." 에서 수식어는?',o:['well','She','sings'],why:'어떻게? → well. 빼도 She sings.'},
 {pt:'⑤ 수식어',k:'연습',q:'"We play soccer after school." 에서 수식어는?',o:['after school','soccer','We'],why:'언제? → after school. soccer는 빼면 「무엇을?」이 빠져요'},
 {pt:'⑥ 찾는 순서',k:'한 문장에 다',ex:[['','Mina gave her friend a gift yesterday.']],q:'① 서술어(동사)부터 찾으면?',o:['gave','Mina','yesterday'],rule:'① <b>동사</b> 먼저'},
 {pt:'⑥ 찾는 순서',k:'한 문장에 다',ex:[['','Mina gave her friend a gift yesterday.']],q:'② gave 앞에서 「누가?」 → 주어는?',o:['Mina','her friend','a gift'],rule:'② 동사 앞 「누가?」 → <b>주어</b>'},
 {pt:'⑥ 찾는 순서',k:'한 문장에 다',ex:[['','Mina gave her friend a gift yesterday.']],q:'③ gave 뒤 「누구에게?」 「무엇을?」 → 목적어 둘은?',o:['her friend · a gift','Mina · yesterday','gave · yesterday'],rule:'③ 동사 뒤 「무엇을 · 누구에게?」 → <b>목적어</b> · 「= 인가?」 → <b>보어</b>'},
 {pt:'⑥ 찾는 순서',k:'한 문장에 다',ex:[['','Mina gave her friend a gift yesterday.']],q:'④ 빼도 문장이 되는 수식어는?',o:['yesterday','a gift','gave'],rule:'④ 남은 것 중 빼도 되는 것 → <b>수식어</b><br>순서: 동사 → 주어 → 목적어 · 보어 → 수식어'}];
const SUM=[['성분','문장 성분 = 문장 안에서 맡은 ( )','일(역할)'],['서술어','영어에서 서술어는 ( )가 맡아요','동사'],['주어','주어는 「( )?」에 답해요','누가 · 무엇이'],['목적어','목적어는 「( )?」에 답해요','무엇을 · 누구를'],['목적어','간접목적어 = 「( )」 · 직접목적어 = 「~을」','~에게'],
 ['보어','주어와 뒤의 말이 ( ) → 보어','같아요 (=)'],['보어','목적어를 채워 주는 보어 = ( )','목적격 보어'],['수식어','빼도 문장이 되는 말 = ( )','수식어'],['찾는 순서','동사 → ( ) → 목적어 · 보어 → 수식어','주어']];
const SUMX=['품사','어떻게','달라요 (≠)','명사','~의','주격 보어','형용사','어디서'];
const D=[
 {q:'"<u>My uncle</u> lives in Busan." 밑줄의 성분은?',o:['주어','목적어','수식어'],why:'누가 사나? → 주어'},
 {q:'"My uncle lives <u>in Busan</u>." 밑줄의 성분은?',o:['수식어','목적어','보어'],why:'어디서? 빼도 My uncle lives. → 수식어'},
 {q:'"The kids <u>built</u> a snowman." 밑줄의 성분은?',o:['서술어','주어','목적어'],why:'무엇을 했나 → 동사 → 서술어'},
 {q:'"The kids built <u>a snowman</u>." 밑줄의 성분은?',o:['목적어','보어','수식어'],why:'무엇을 만들었나? kids ≠ snowman → 목적어'},
 {q:'"The water is <u>cold</u>." 밑줄의 성분은?',o:['보어','목적어','수식어'],why:'water = cold → 보어'},
 {q:'"Dad bought <u>me</u> a bike." 밑줄의 성분은?',o:['간접목적어','직접목적어','주어'],why:'me = 나에게 → 간접목적어'},
 {q:'"Dad bought me <u>a bike</u>." 밑줄의 성분은?',o:['직접목적어','간접목적어','보어'],why:'a bike = 자전거를 → 직접목적어'},
 {q:'"He became <u>a pilot</u>." 밑줄의 성분은?',o:['보어','목적어','수식어'],why:'he = a pilot → 보어'},
 {q:'"The news made us <u>happy</u>." 밑줄의 성분은?',o:['목적격 보어','목적어','수식어'],why:'us = happy → 목적어를 채우는 목적격 보어'},
 {q:'"She reads <u>every night</u>." 밑줄의 성분은?',o:['수식어','목적어','보어'],why:'언제? 빼도 She reads. → 수식어'}];
const N=[
 {t:'c',k:'개념',q:'문장 성분이 <b>아닌</b> 것은?',o:['명사','주어','목적어','보어','수식어'],why:'명사는 품사(낱말의 갈래)예요'},
 {t:'c',k:'찾기',q:'"The baby cried loudly." 에서 서술어는?',o:['cried','The baby','loudly','baby','The'],why:'cried(울었다) = 동사 → 서술어'},
 {t:'c',k:'찾기',q:'"Two big dogs ran." 에서 주어(덩어리 전체)는?',o:['Two big dogs','dogs','big dogs','ran','Two'],why:'누가 뛰었나? → two big dogs 전체'},
 {t:'c',k:'찾기',q:'"I like summer." 에서 목적어는?',o:['summer','I','like','없어요','I like'],why:'무엇을 좋아하나? → summer'},
 {t:'c',k:'찾기',q:'"Grandma told us a story." 에서 간접목적어는?',o:['us','a story','Grandma','told','story'],why:'us = 우리에게'},
 {t:'c',k:'찾기',q:'"I met Tom at the zoo." 에서 수식어는?',o:['at the zoo','Tom','met','I','없어요'],why:'어디서? 빼도 I met Tom.'},
 {t:'c',k:'찾기',q:'"The milk smells bad." (우유에서 상한 냄새가 난다) 에서 bad는?',o:['보어','목적어','주어','서술어','수식어'],why:'milk = bad → 보어'},
 {t:'c',k:'고르기',q:'[ ] 안이 <b>보어</b>인 것은?',o:['She is [a nurse].','She helps [a nurse].','She [helps] people.','[She] is kind.','She runs [fast].'],why:'she = a nurse → 보어'},
 {t:'c',k:'고르기',q:'[ ] 안이 <b>목적어</b>인 것은?',o:['He kicked [the ball].','He is [tall].','He [kicked] it.','[He] ran.','He ran [fast].'],why:'무엇을 찼나? → the ball'},
 {t:'c',k:'찾기',q:'"They painted the wall blue." (그들은 벽을 파랗게 칠했다) 에서 blue는?',o:['목적격 보어','목적어','주어','서술어','간접목적어'],why:'wall = blue → 목적격 보어'},
 {t:'c',k:'개념',q:'「빼도 문장이 되는지」 보고 찾는 성분은?',o:['수식어','주어','목적어','보어','서술어'],why:'빼 보기 = 수식어 판별법'},
 {t:'c',k:'비교',q:'"Sam is my friend." 와 "Sam has my pen." 에서 my friend · my pen의 성분은?',o:['보어 · 목적어','목적어 · 보어','보어 · 보어','목적어 · 목적어','수식어 · 목적어'],why:'Sam = my friend → 보어, Sam ≠ my pen → 목적어'},
 {t:'c',k:'개념',q:'설명이 <b>틀린</b> 것은?',o:['수식어를 빼면 문장이 안 된다','영어 서술어는 동사가 맡는다','주어는 덩어리일 수 있다','보어는 주어나 목적어를 채운다','간접목적어는 「~에게」이다'],why:'수식어는 빼도 문장이 돼요'},
 {t:'c',k:'순서',q:'"Every Sunday, my mom bakes bread." 에서 주어는?',o:['my mom','Every Sunday','bread','bakes','Sunday'],why:'동사 bakes 앞에서 누가? → my mom'},
 {t:'c',k:'짝 찾기',q:'"Mina sent her grandpa a letter last week." 에서 성분 짝이 <b>틀린</b> 것은?',o:['last week – 목적어','Mina – 주어','sent – 서술어','her grandpa – 간접목적어','a letter – 직접목적어'],why:'last week = 언제, 빼도 돼요 → 수식어'}];
LES[2]={n:'2강 · 문장 성분',short:'문장 성분',dName:'🔎 문장 속 성분',P,SUM,SUMX,D,N};
})();
