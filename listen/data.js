/* 영어 듣기 무대: 레슨 데이터. 새 레슨은 여기에 한 줄씩 추가해요.
   kind: 'story' = 평일(음성 듣기 → 퀴즈 → 따라 말하기), 'video' = 주말(유튜브 → 퀴즈 → 받아쓰기 → 단어)
   level: 1 → 2 → 3 (앞 단계 레슨을 모두 끝내면 다음 단계가 열려요)
   영상은 공식 채널 영상만. 대본·퀴즈·받아쓰기 문장은 모두 직접 쓴 문장(가사·대사 베끼지 않기). */
window.LISTEN_LESSONS=[
/* ───── 1단계: 아주 쉬운 디즈니 ───── */
{id:'s1',kind:'story',level:1,cat:'disney',title:'눈사람 만들기',
 script:[
  {who:'Narrator',en:'It is a snowy day.',ko:'눈 오는 날이에요.'},
  {who:'Anna',en:'Let\'s go outside and play!',ko:'밖에 나가서 놀자!'},
  {who:'Elsa',en:'Okay. Let\'s build a snowman.',ko:'좋아. 눈사람 만들자.'},
  {who:'Anna',en:'He needs a nose. Here is a carrot.',ko:'코가 필요해. 여기 당근.'},
  {who:'Elsa',en:'Now he needs a name. How about Snowy?',ko:'이제 이름이 필요해. 스노위 어때?'}],
 quiz:[
  {q:'What is the weather like?',options:['Sunny','Snowy','Rainy'],a:1},
  {q:'What do they build?',options:['A snowman','A castle','A boat'],a:0},
  {q:'What is the nose?',options:['A carrot','An apple','A stone'],a:0}],
 shadow:['Let\'s go outside and play!','Let\'s build a snowman.','Here is a carrot.']},
{id:'v1',kind:'video',level:1,cat:'disney',title:'겨울왕국: 눈사람 만들래?',
 video:{id:'xz4zU-XCsP0',ch:'Disney Club UK',note:'가사 자막이 나오는 노래 영상이에요. 처음엔 그냥 듣고, 두 번째엔 따라 불러요.'},
 quiz:[
  {q:'Who knocks on the door?',options:['Anna','Elsa','Olaf'],a:0},
  {q:'What does she want to build?',options:['A sandcastle','A snowman','A robot'],a:1},
  {q:'Does the door open?',options:['Yes, every day','No, it stays closed'],a:1}],
 dictation:['Anna knocks on the door.','She wants to play.','The door stays closed.'],
 words:[{en:'build',ko:'만들다'},{en:'door',ko:'문'},{en:'snowman',ko:'눈사람'},{en:'play',ko:'놀다'},{en:'alone',ko:'혼자'}]},
{id:'s2',kind:'story',level:1,cat:'disney',title:'가족 영화의 밤',
 script:[
  {who:'Ella',en:'Dad, can we watch a movie tonight?',ko:'아빠, 오늘 밤 영화 봐도 돼요?'},
  {who:'Dad',en:'Sure. Do you want a princess movie or an animal movie?',ko:'그럼. 공주 영화 볼래, 동물 영화 볼래?'},
  {who:'Ella',en:'An animal movie, please. The one with the brave little fox!',ko:'동물 영화요. 용감한 꼬마 여우 나오는 거!'},
  {who:'Dad',en:'Good choice. I will make popcorn with butter.',ko:'좋은 선택이야. 아빠가 버터 팝콘 만들게.'},
  {who:'Ella',en:'Yay! I will bring the big blanket.',ko:'야호! 제가 큰 담요 가져올게요.'}],
 quiz:[
  {q:'What kind of movie does Ella choose?',options:['A princess movie','An animal movie','A scary movie'],a:1},
  {q:'Who is brave in the movie?',options:['A little fox','A big bear','A cat'],a:0},
  {q:'What will Ella bring?',options:['Popcorn','A pillow','A big blanket'],a:2}],
 shadow:['Can we watch a movie tonight?','The one with the brave little fox!','I will bring the big blanket.']},
{id:'v2',kind:'video',level:1,cat:'kpop',title:'케이팝 데몬 헌터스: Golden 가사 영상',
 video:{id:'yebNIHKAC4A',ch:'Sony Pictures Animation',note:'공식 가사 영상이에요. 영어 가사를 눈으로 보면서 들어요.'},
 quiz:[
  {q:'What is the name of the girl group?',options:['HUNTR/X','Saja Boys','TWICE'],a:0},
  {q:'How many girls are in the group?',options:['Two','Three','Five'],a:1},
  {q:'What is the song title?',options:['Silver','Golden','Diamond'],a:1}],
 dictation:['The song is called Golden.','There are three singers.','They want to shine.'],
 words:[{en:'golden',ko:'금빛의'},{en:'shine',ko:'빛나다'},{en:'hide',ko:'숨다'},{en:'voice',ko:'목소리'},{en:'together',ko:'함께'}]},
{id:'s3',kind:'story',level:1,cat:'kpop',title:'새 안무 연습 날',
 script:[
  {who:'Mina',en:'Jay, are you ready for dance practice?',ko:'제이, 춤 연습 준비됐어?'},
  {who:'Jay',en:'Almost. I need to find my water bottle.',ko:'거의. 물병만 찾으면 돼.'},
  {who:'Mina',en:'Hurry! The teacher comes at four o\'clock.',ko:'서둘러! 선생님이 4시에 오셔.'},
  {who:'Jay',en:'Okay, I found it. Let\'s go to room three.',ko:'좋아, 찾았다. 3번 방으로 가자.'},
  {who:'Mina',en:'Today we learn the new chorus. I am so excited!',ko:'오늘 새 후렴 안무 배운대. 너무 신나!'}],
 quiz:[
  {q:'What is Jay looking for?',options:['His shoes','His water bottle','His phone'],a:1},
  {q:'When does the teacher come?',options:['At three','At four','At five'],a:1},
  {q:'Which room do they go to?',options:['Room two','Room three','Room four'],a:1}],
 shadow:['Are you ready for dance practice?','I need to find my water bottle.','I am so excited!']},

/* ───── 2단계: 디즈니·픽사 예고편 ───── */
{id:'s4',kind:'story',level:2,cat:'disney',title:'바다로 떠난 소녀',
 script:[
  {who:'Narrator',en:'A girl lives on a small island in the middle of the sea.',ko:'한 소녀가 바다 한가운데 작은 섬에 살아요.'},
  {who:'Narrator',en:'Every morning she looks at the waves and dreams of a long trip.',ko:'매일 아침 파도를 보며 긴 여행을 꿈꿔요.'},
  {who:'Narrator',en:'One day she builds a boat with her grandmother.',ko:'어느 날 할머니와 함께 배를 만들어요.'},
  {who:'Narrator',en:'She is a little scared, but she sings a song and sails away.',ko:'조금 무섭지만 노래를 부르며 항해를 떠나요.'}],
 quiz:[
  {q:'Where does the girl live?',options:['In a big city','On a small island','In the mountains'],a:1},
  {q:'Who helps her build a boat?',options:['Her grandmother','Her friend','Her teacher'],a:0},
  {q:'What does she do when she is scared?',options:['She cries','She sleeps','She sings a song'],a:2}],
 shadow:['She dreams of a long trip.','She builds a boat with her grandmother.','She sings a song and sails away.']},
{id:'v3',kind:'video',level:2,cat:'disney',title:'인사이드 아웃 2 예고편',
 video:{id:'LEjhY15eCx0',ch:'Pixar',note:'라일리의 머릿속 감정들이 나와요. 새로운 감정이 누구인지 잘 들어 보세요.'},
 quiz:[
  {q:'Whose mind do we see?',options:['Riley\'s','Joy\'s','Mom\'s'],a:0},
  {q:'Which new emotion arrives?',options:['Anxiety','Sleepy','Hungry'],a:0},
  {q:'What happens to Riley?',options:['She becomes a baby','She is growing up','She moves to the moon'],a:1}],
 dictation:['Riley is growing up.','A new emotion arrives.','Joy is surprised.'],
 words:[{en:'emotion',ko:'감정'},{en:'mind',ko:'마음, 머릿속'},{en:'grow up',ko:'자라다'},{en:'new',ko:'새로운'},{en:'surprised',ko:'놀란'}]},
{id:'s5',kind:'story',level:2,cat:'kpop',title:'팬사인회에 간 날',
 script:[
  {who:'Narrator',en:'Today Sora went to a fan sign event with her mom.',ko:'오늘 소라는 엄마와 팬사인회에 갔어요.'},
  {who:'Narrator',en:'She brought a pink light stick and a small letter.',ko:'분홍 응원봉과 작은 편지를 가져갔어요.'},
  {who:'Narrator',en:'The line was very long, but she waited for one hour.',ko:'줄이 아주 길었지만 한 시간을 기다렸어요.'},
  {who:'Narrator',en:'When she met the singer, she said, "Thank you for your music."',ko:'가수를 만났을 때 "음악 고마워요"라고 말했어요.'}],
 quiz:[
  {q:'Who did Sora go with?',options:['Her friend','Her mom','Her sister'],a:1},
  {q:'What color was the light stick?',options:['Blue','Yellow','Pink'],a:2},
  {q:'How long did she wait?',options:['One hour','Two hours','Ten minutes'],a:0}],
 shadow:['She brought a pink light stick.','The line was very long.','Thank you for your music.']},
{id:'v4',kind:'video',level:2,cat:'disney',title:'모아나 2 예고편',
 video:{id:'hDZ7y8RP5HE',ch:'Walt Disney Animation Studios',note:'모아나가 다시 바다로 떠나요. 누구를 다시 만나는지 들어 보세요.'},
 quiz:[
  {q:'Where does Moana go?',options:['Into the desert','Across the ocean','Into the city'],a:1},
  {q:'Who does Moana meet again?',options:['Maui','Elsa','Simba'],a:0},
  {q:'Which animals travel with her?',options:['A pig and a rooster','A cat and a dog','A horse and a cow'],a:0}],
 dictation:['Moana goes on a new trip.','She sails across the ocean.','She meets Maui again.'],
 words:[{en:'ocean',ko:'바다, 대양'},{en:'journey',ko:'여행, 여정'},{en:'island',ko:'섬'},{en:'brave',ko:'용감한'},{en:'again',ko:'다시'}]},
{id:'s6',kind:'story',level:2,cat:'kpop',title:'콘서트 티켓 대작전',
 script:[
  {who:'Luna',en:'Tickets go on sale at eight tonight. We have to be fast.',ko:'티켓이 오늘 밤 8시에 열려. 빨라야 해.'},
  {who:'Jay',en:'Should we use the laptop or the phone?',ko:'노트북으로 할까, 폰으로 할까?'},
  {who:'Luna',en:'Let\'s try both. You take the laptop, and I\'ll use my phone.',ko:'둘 다 해보자. 넌 노트북, 난 폰.'},
  {who:'Jay',en:'Got it! Two seats in the second row!',ko:'성공! 두 번째 줄 두 자리!'},
  {who:'Luna',en:'No way! That\'s even better than last year.',ko:'말도 안 돼! 작년보다 더 좋다.'}],
 quiz:[
  {q:'What time do tickets go on sale?',options:['Six','Seven','Eight'],a:2},
  {q:'What does Luna use?',options:['A laptop','A phone','A tablet'],a:1},
  {q:'Where are their seats?',options:['The first row','The second row','The last row'],a:1}],
 shadow:['We have to be fast.','Let\'s try both.','That\'s even better than last year.']},
{id:'v5',kind:'video',level:2,cat:'disney',title:'주토피아 2 예고편',
 video:{id:'kq_4X_lc2bo',ch:'Walt Disney Studios India',note:'토끼 경찰 주디와 여우 닉이 다시 나와요. 새로 나오는 동물을 찾아보세요.'},
 quiz:[
  {q:'What animal is Judy?',options:['A rabbit','A fox','A sheep'],a:0},
  {q:'What animal is Nick?',options:['A wolf','A fox','A lion'],a:1},
  {q:'Which new animal comes to the city?',options:['A snake','A shark','A penguin'],a:0}],
 dictation:['Judy is a police officer.','Nick is her partner.','They work together.'],
 words:[{en:'police officer',ko:'경찰관'},{en:'partner',ko:'짝, 동료'},{en:'city',ko:'도시'},{en:'case',ko:'사건'},{en:'snake',ko:'뱀'}]},

/* ───── 3단계: 진짜 사람들의 영어 ───── */
{id:'s7',kind:'story',level:3,cat:'kpop',title:'아이돌의 하루 브이로그',
 script:[
  {who:'Host',en:'Good morning! My day starts at seven with a big breakfast.',ko:'좋은 아침! 내 하루는 7시에 든든한 아침으로 시작해.'},
  {who:'Host',en:'Then I practice singing for two hours.',ko:'그다음 두 시간 동안 노래 연습을 해.'},
  {who:'Host',en:'After lunch, we film a music video in the park.',ko:'점심 후에는 공원에서 뮤직비디오를 찍어.'},
  {who:'Host',en:'At night, I read messages from fans. They make me smile.',ko:'밤에는 팬들 메시지를 읽어. 나를 웃게 해줘.'}],
 quiz:[
  {q:'What time does the day start?',options:['At six','At seven','At nine'],a:1},
  {q:'Where do they film the music video?',options:['In a park','At school','On a bus'],a:0},
  {q:'What makes the host smile?',options:['Food','Messages from fans','Rain'],a:1}],
 shadow:['My day starts at seven.','I practice singing for two hours.','They make me smile.']},
{id:'v6',kind:'video',level:3,cat:'kpop',title:'케데헌 목소리 배우들 녹음실 영상',
 video:{id:'OhkG1sSilxE',ch:'Netflix (Still Watching Netflix)',note:'루미·미라·조이 목소리를 맡은 배우들이 녹음실에서 영어로 이야기해요. 진짜 사람들의 빠른 영어예요.'},
 quiz:[
  {q:'Where are the actors?',options:['In a recording booth','On a beach','In a classroom'],a:0},
  {q:'Who is the voice of Rumi?',options:['Arden Cho','May Hong','Ji-young Yoo'],a:0},
  {q:'What are they doing?',options:['Cooking dinner','Recording their voices','Playing soccer'],a:1}],
 dictation:['They are in a recording booth.','Arden Cho is the voice of Rumi.','They sing together.'],
 words:[{en:'record',ko:'녹음하다'},{en:'booth',ko:'부스, 작은 방'},{en:'actor',ko:'배우'},{en:'character',ko:'등장인물'},{en:'practice',ko:'연습하다'}]},
{id:'s8',kind:'story',level:3,cat:'kpop',title:'월드투어 인터뷰',
 script:[
  {who:'Host',en:'Welcome back! You just finished your world tour. How do you feel?',ko:'다시 오신 걸 환영해요! 월드투어를 막 끝냈는데 기분이 어때요?'},
  {who:'Luna',en:'Tired, but really happy. We visited twelve cities in two months.',ko:'피곤하지만 정말 행복해요. 두 달 동안 열두 도시를 갔어요.'},
  {who:'Host',en:'Which city was your favorite?',ko:'어느 도시가 제일 좋았어요?'},
  {who:'Luna',en:'Probably Paris. The fans sang every word with us.',ko:'아마 파리요. 팬들이 모든 노래를 같이 불러줬어요.'}],
 quiz:[
  {q:'How does Luna feel?',options:['Sad and bored','Tired but happy','Angry'],a:1},
  {q:'How many cities did they visit?',options:['Two','Ten','Twelve'],a:2},
  {q:'What was her favorite city?',options:['London','Paris','Tokyo'],a:1}],
 shadow:['How do you feel?','We visited twelve cities.','Which city was your favorite?']}
];
