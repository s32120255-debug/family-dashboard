/* 🧱 명사 블록 문제 자동 만들기(엄마 12/21 「양을 엄청나게」 + 「탁 치면 탁 나오게」 = 체화)
   noun-data.js 의 손으로 쓴 문제는 그대로 두고, 낱말 목록 × 틀로 묶음마다 문제를 아주 많이 더 만들어 window.NOUN.G[*].I 뒤에 붙여요.
   · 늘 같은 순서로 만들어서 문제 id(묶음|정답)가 바뀌지 않아요 → 기록이 그대로 이어져요.
   · 낱말을 고치거나 지우면 그 문제의 기록은 끊겨요. 새 낱말·새 틀은 **목록 맨 뒤에** 붙이세요.
   · 같은 한국어에 다른 정답이 생기면(손 문제와 겹치는 등) 자동으로 만든 쪽을 빼요(맨 아래 검사).
   · 문제 = [한국어, 정답(띄어쓰기 = 블록), 함정 블록, 틀릴 때 이유, 낱말 열쇠(하루에 같은 낱말 겹치지 않게)] */
(function(){
'use strict';
const D=window.NOUN;if(!D||D.gen)return;D.gen=1;
const GB={};D.G.forEach(g=>GB[g.id]=g);
// ---------- 한국어 조사 ----------
function jong(w){const s=String(w).replace(/[^가-힣]+$/,'');const c=s.charCodeAt(s.length-1);return c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:0}
const 라는=w=>w+(jong(w)?'이라는':'라는'),을=w=>w+(jong(w)?'을':'를'),이=w=>w+(jong(w)?'이':'가'),은=w=>w+(jong(w)?'은':'는'),로=w=>{const j=jong(w);return w+(j&&j!==8?'으로':'로')};
const KN=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열'],EN=['','one','two','three','four','five','six','seven','eight','nine','ten'];
const NUMS=[2,3,4,5,6,7,8,9,10];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
// a / an: 글자 말고 첫 소리
function art(w){w=w.toLowerCase();if(/^(hour|honest|heir)/.test(w))return 'an';if(/^(uni|use|ukul|euro|one\b)/.test(w))return 'a';return /^[aeiou]/.test(w)?'an':'a'}
const other=a=>a==='a'?'an':'a';
// ---------- 셀 수 있는 낱말 ----------
// '영어|여럿(비우면 +s)|한국어|세는 말|종류|꼴'  종류: ani 동물, ppl 사람, thing 물건, tiny 작은 물건, book 책, veh 탈것, cont 담는 것, cloth 옷, food 먹을 것, sweet 단 것, place 곳
// 꼴: r 그냥 -s · x 철자 함정이지만 그냥 -s(toy·key·piano…) · es · ies · ves · oes · irr 통째 · same 같은 꼴
const NL=`dog||개|마리|ani|r
cat||고양이|마리|ani|r
rabbit||토끼|마리|ani|r
horse||말|마리|ani|r
pig||돼지|마리|ani|r
bird||새|마리|ani|r
frog||개구리|마리|ani|r
lion||사자|마리|ani|r
tiger||호랑이|마리|ani|r
bear||곰|마리|ani|r
snake||뱀|마리|ani|r
turtle||거북이|마리|ani|r
elephant||코끼리|마리|ani|r
owl||부엉이|마리|ani|r
eagle||독수리|마리|ani|r
ant||개미|마리|ani|r
alligator||악어|마리|ani|r
giraffe||기린|마리|ani|r
zebra||얼룩말|마리|ani|r
spider||거미|마리|ani|r
hamster||햄스터|마리|ani|r
dinosaur||공룡|마리|ani|r
shark||상어|마리|ani|r
whale||고래|마리|ani|r
dolphin||돌고래|마리|ani|r
penguin||펭귄|마리|ani|r
parrot||앵무새|마리|ani|r
insect||곤충|마리|ani|r
unicorn||유니콘|마리|ani|r
iguana||이구아나|마리|ani|r
camel||낙타|마리|ani|r
goat||염소|마리|ani|r
squirrel||다람쥐|마리|ani|r
lizard||도마뱀|마리|ani|r
bee||벌|마리|ani|r
monkey||원숭이|마리|ani|x
donkey||당나귀|마리|ani|x
kangaroo||캥거루|마리|ani|x
fox|foxes|여우|마리|ani|es
puppy|puppies|강아지|마리|ani|ies
butterfly|butterflies|나비|마리|ani|ies
wolf|wolves|늑대|마리|ani|ves
student||학생|명|ppl|r
teacher||선생님|명|ppl|r
doctor||의사|명|ppl|r
friend||친구|명|ppl|r
girl||여자아이|명|ppl|r
farmer||농부|명|ppl|r
artist||화가|명|ppl|r
astronaut||우주비행사|명|ppl|r
uncle||삼촌|명|ppl|r
nurse||간호사|명|ppl|r
singer||가수|명|ppl|r
pilot||조종사|명|ppl|r
soldier||군인|명|ppl|r
king||왕|명|ppl|r
queen||여왕|명|ppl|r
prince||왕자|명|ppl|r
scientist||과학자|명|ppl|r
cousin||사촌|명|ppl|r
player||선수|명|ppl|r
boy||남자아이|명|ppl|x
baby|babies|아기|명|ppl|ies
witch|witches|마녀|명|ppl|es
princess|princesses|공주|명|ppl|es
coach|coaches|코치|명|ppl|es
hero|heroes|영웅|명|ppl|oes
thief|thieves|도둑|명|ppl|ves
book||책|권|book|r
notebook||공책|권|book|r
pencil||연필|자루|tiny|r
pen||펜|자루|tiny|r
eraser||지우개|개|tiny|r
bag||가방|개|cont|r
chair||의자|개|thing|r
desk||책상|개|thing|r
cup||컵|개|cont|r
ball||공|개|thing|r
umbrella||우산|개|thing|r
ring||반지|개|tiny|r
map||지도|장|thing|r
card||카드|장|tiny|r
ticket||표|장|tiny|r
robot||로봇|대|thing|r
clock||시계|개|thing|r
hat||모자|개|cloth|r
balloon||풍선|개|thing|r
envelope||봉투|장|tiny|r
kite||연|개|thing|r
drum||북|개|thing|r
candle||양초|개|thing|r
computer||컴퓨터|대|thing|r
car||자동차|대|veh|r
bike||자전거|대|veh|r
truck||트럭|대|veh|r
airplane||비행기|대|veh|r
phone||휴대폰|대|thing|r
sticker||스티커|장|tiny|r
towel||수건|장|thing|r
pillow||베개|개|thing|r
blanket||담요|장|thing|r
button||단추|개|tiny|r
coin||동전|개|tiny|r
stamp||우표|장|tiny|r
picture||그림|장|thing|r
puzzle||퍼즐|개|thing|r
guitar||기타|대|thing|r
violin||바이올린|대|thing|r
helmet||헬멧|개|cloth|r
jacket||재킷|벌|cloth|r
coat||코트|벌|cloth|r
skirt||치마|벌|cloth|r
sweater||스웨터|벌|cloth|r
key||열쇠|개|tiny|x
toy||장난감|개|thing|x
piano||피아노|대|thing|x
photo||사진|장|tiny|x
radio||라디오|대|thing|x
roof||지붕|개|thing|x
tray||쟁반|개|thing|x
box|boxes|상자|개|cont|es
dish|dishes|접시|개|thing|es
brush|brushes|붓|개|tiny|es
watch|watches|손목시계|개|tiny|es
bus|buses|버스|대|veh|es
dress|dresses|원피스|벌|cloth|es
bench|benches|벤치|개|thing|es
glass|glasses|유리잔|개|cont|es
lunchbox|lunchboxes|도시락|개|cont|es
toothbrush|toothbrushes|칫솔|개|tiny|es
city|cities|도시|곳|place|ies
library|libraries|도서관|곳|place|ies
diary|diaries|일기장|권|book|ies
story|stories|이야기|개|story|ies
knife|knives|칼|자루|tiny|ves
leaf|leaves|나뭇잎|장|tiny|ves
shelf|shelves|선반|개|thing|ves
apple||사과|개|sweet|r
egg||달걀|개|food|r
orange||오렌지|개|sweet|r
onion||양파|개|food|r
banana||바나나|개|sweet|r
carrot||당근|개|food|r
cookie||쿠키|개|sweet|r
lemon||레몬|개|food|r
donut||도넛|개|sweet|r
muffin||머핀|개|sweet|r
melon||멜론|개|sweet|r
avocado||아보카도|개|food|r
candy|candies|사탕|개|sweet|ies
cherry|cherries|체리|개|sweet|ies
strawberry|strawberries|딸기|개|sweet|ies
peach|peaches|복숭아|개|sweet|es
sandwich|sandwiches|샌드위치|개|food|es
potato|potatoes|감자|개|food|oes
tomato|tomatoes|토마토|개|food|oes
man|men|남자|명|ppl|irr
woman|women|여자|명|ppl|irr
child|children|아이|명|ppl|irr
person|people|사람|명|ppl|irr
mouse|mice|생쥐|마리|ani|irr
goose|geese|거위|마리|ani|irr
ox|oxen|황소|마리|ani|irr
foot|feet|발|개|body|irr
tooth|teeth|이|개|body|irr
deer|deer|사슴|마리|ani|same
sheep|sheep|양|마리|ani|same
fish|fish|물고기|마리|ani|same
salmon|salmon|연어|마리|ani|same
trout|trout|송어|마리|ani|same
bison|bison|들소|마리|ani|same`;
const N=NL.split('\n').map(l=>{const [en,pl,ko,c,cat,ty]=l.split('|');return {en,pl:pl||en+'s',ko,c,cat,ty}});
const isCat=(n,cs)=>cs.split(' ').some(c=>c==='='+n.en||c===n.cat||(c==='thing'&&n.cat==='tiny')||(c==='food'&&n.cat==='sweet'));
// 틀린 여럿 꼴(함정)
function badPl(n){const e=n.en;switch(n.ty){case 'es':return e+'s';case 'ies':return e+'s';case 'ves':return e+'s';case 'oes':return e+'s';
  case 'x':return /y$/.test(e)?e.slice(0,-1)+'ies':/f$/.test(e)?e.slice(0,-1)+'ves':/o$/.test(e)?e+'es':e+'es';
  case 'irr':return e==='person'?'persons':e==='child'?'childs':e==='ox'?'oxes':e==='tooth'?'tooths':e==='foot'?'foots':e==='mouse'?'mouses':e==='goose'?'gooses':e+'s';
  case 'same':return e+(/sh$/.test(e)?'es':'s');default:return e}}
// 꾸미는 말(이름 앞): [영어, 한국어, 어울리는 종류]
const ADJ=[['big','큰','ani thing veh place cont food'],['small','작은','ani thing veh cont food'],['old','늙은','ani ppl'],['old','오래된','thing book veh cloth place'],['new','새','thing book veh cloth cont'],
 ['red','빨간','thing veh cloth cont'],['ugly','못생긴','ani'],['empty','빈','cont'],['angry','화난','ani ppl'],['expensive','비싼','thing veh cloth book'],['interesting','재미있는','=book story'],
 ['cute','귀여운','ani'],['hungry','배고픈','ani ppl'],['honest','정직한','ppl'],['useful','쓸모 있는','thing book'],['huge','아주 큰','ani veh place'],['young','어린','ani ppl'],
 ['tall','키 큰','ppl'],['kind','친절한','ppl'],['white','하얀','ani thing cloth'],['black','검은','ani thing cloth'],['brown','갈색','ani'],['fresh','신선한','food'],['sweet','달콤한','sweet'],['heavy','무거운','book cont veh']];
const adjOf=n=>ADJ.filter(a=>isCat(n,a[2])&&!(n.en==='baby'&&!/^(hungry|angry|cute)$/.test(a[0]))&&!(n.cat==='ppl'&&a[1]==='늙은')&&!(a[1]==='늙은'&&/^(ant|bee|butterfly|spider|insect|frog|lizard|snake|iguana|alligator|dinosaur|unicorn)$/.test(n.en))&&!(n.cat==='tiny'&&a[0]!=='new'&&a[0]!=='old'&&a[0]!=='red'&&a[0]!=='small'&&a[0]!=='useful'&&a[0]!=='expensive')&&!(n.cat==='sweet'&&a[0]==='fresh'&&/^(cookie|candy|donut|muffin)$/.test(n.en)));
// 서술하는 말: [영어, 한국어 지금, 한국어 지난, 어울리는 종류]
const PRED=[['cute','귀여워','귀여웠어','ani'],['big','커','컸어','ani thing veh place cont cloth food'],['small','작아','작았어','ani thing veh place cont cloth food'],['hungry','배고파','배고팠어','ani ppl'],
 ['fast','빨라','빨랐어','ani veh'],['slow','느려','느렸어','ani veh'],['noisy','시끄러워','시끄러웠어','ani ppl veh'],['quiet','조용해','조용했어','ani ppl'],['kind','친절해','친절했어','ppl'],
 ['busy','바빠','바빴어','ppl'],['tired','피곤해','피곤했어','ppl ani'],['happy','행복해','행복했어','ppl'],['new','새것이야','새것이었어','thing veh cloth cont book'],['heavy','무거워','무거웠어','book cont veh'],
 ['expensive','비싸','비쌌어','thing veh cloth book food'],['cheap','싸','쌌어','thing cloth book food'],['dirty','더러워','더러웠어','thing veh cloth cont ani'],['clean','깨끗해','깨끗했어','thing veh cloth cont place'],
 ['delicious','맛있어','맛있었어','food'],['sweet','달아','달았어','sweet'],['interesting','재미있어','재미있었어','book story']];
const predOf=n=>n.cat==='body'?[]:PRED.filter(p=>isCat(n,p[3])&&!(n.en==='baby'&&!/^(hungry|tired|happy|quiet|noisy)$/.test(p[0])));
// ---------- 셀 수 없는 낱말 ----------
// '영어|한국어|종류'  drink 마실 것, eat 먹을 것, food 재료, money, stuff 물건 묶음, mind 머릿속 것
const UL=`water|물|drink
milk|우유|drink
juice|주스|drink
coffee|커피|drink
bread|빵|eat
rice|밥|eat
cheese|치즈|eat
meat|고기|eat
sugar|설탕|food
salt|소금|food
butter|버터|food
honey|꿀|food
flour|밀가루|food
jam|잼|food
money|돈|money
homework|숙제|stuff
furniture|가구|stuff
luggage|짐|stuff
sand|모래|stuff
toothpaste|치약|stuff
shampoo|샴푸|stuff
information|정보|mind
advice|조언|mind
music|음악|mind`;
const U=UL.split('\n').map(l=>{const [en,ko,cat]=l.split('|');return {en,ko,cat}});
const uIn=(u,cs)=>cs.split(' ').includes(u.cat);
// 셀 수 없는 말을 서술: [영어, 지금, 지난, 낱말들]
const UPRED=[['cold','차가워','차가웠어','water milk juice coffee'],['hot','뜨거워','뜨거웠어','water coffee rice sand'],['fresh','신선해','신선했어','milk bread meat'],
 ['sweet','달아','달았어','juice honey jam'],['delicious','맛있어','맛있었어','bread rice cheese meat'],['expensive','비싸','비쌌어','furniture cheese meat honey'],
 ['heavy','무거워','무거웠어','furniture luggage'],['easy','쉬워','쉬웠어','homework'],['hard','어려워','어려웠어','homework'],['useful','쓸모 있어','쓸모 있었어','information advice'],
 ['loud','시끄러워','시끄러웠어','music'],['soft','부드러워','부드러웠어','sand bread butter']];
// 주어: [한국어, 영어, 3인칭?]
const SUBJ=[['나는','I',0],['엄마는','Mom',1],['아빠는','Dad',1],['우리는','We',0]];
const v3=(v,s)=>s[2]?(v==='have'?'has':/(s|sh|ch|x|o)$/.test(v)?v+'es':v+'s'):v;
const dont=s=>s[2]?"doesn't":"don't";
// ---------- 만들기 ----------
const OUT={};const add=(g,ko,en,wr,why,k)=>{(OUT[g]=OUT[g]||[]).push([ko,en,wr||'',why||'',k||'']);};
const C=N.filter(n=>n.cat!=='body'),reg=C.filter(n=>n.ty==='r'),sp=C.filter(n=>/^(es|ies|ves|oes|x)$/.test(n.ty)),irr=N.filter(n=>n.ty==='irr'),same=N.filter(n=>n.ty==='same');
const plain=C.filter(n=>n.ty!=='irr'&&n.ty!=='same');
const ani=C.filter(n=>n.cat==='ani');

// 1 aan: a / an + 하나
plain.forEach(n=>{const a=art(n.en);add('aan',`${n.ko} 한 ${n.c}`,`${a} ${n.en}`,`${other(a)} ${n.pl}`,`${n.en}는 ${a==='an'?'모음 소리':'자음 소리'}로 시작 → ${a}. 하나니까 -s 없음.`,n.en);
  adjOf(n).forEach(j=>{const a2=art(j[0]);add('aan',`${j[1]} ${n.ko} 한 ${n.c}`,`${a2} ${j[0]} ${n.en}`,`${other(a2)} ${n.pl}`,`a/an은 바로 뒤 낱말 ${j[0]}의 첫 소리로 골라요 → ${a2}.`,n.en)})});
// 2 pl: 둘 이상 -s (그냥 -s 낱말)
reg.forEach(n=>{NUMS.forEach(k=>{add('pl',`${n.ko} ${KN[k]} ${n.c}`,`${EN[k]} ${n.pl}`,`${n.en} a`,`${EN[k]}는 둘 이상 → ${n.pl}. 한국어에 "들"이 없어도 -s!`,n.en);
  adjOf(n).forEach(j=>add('pl',`${j[1]} ${n.ko} ${KN[k]} ${n.c}`,`${EN[k]} ${j[0]} ${n.pl}`,`${n.en} a`,`둘 이상 → -s는 이름(${n.en})에 붙어요. ${j[0]}엔 안 붙어요.`,n.en))})});
// 3 sp: 철자 바뀌는 -s (+ 그냥 -s인 함정 낱말)
const SPWHY={es:'s·x·sh·ch로 끝나면 -es',ies:'자음+y → y를 i로 바꾸고 -es',ves:'f·fe → v로 바꾸고 -es',oes:'자음+o → -es',x:'이 말은 그냥 -s'};
sp.forEach(n=>{const w=`${n.en} → ${n.pl} (${SPWHY[n.ty]}${n.ty==='x'&&/y$/.test(n.en)?': 모음+y':''}).`;
  NUMS.forEach(k=>{add('sp',`${n.ko} ${KN[k]} ${n.c}`,`${EN[k]} ${n.pl}`,`${badPl(n)} ${n.en}`,w,n.en);
    adjOf(n).forEach(j=>add('sp',`${j[1]} ${n.ko} ${KN[k]} ${n.c}`,`${EN[k]} ${j[0]} ${n.pl}`,`${badPl(n)} ${n.en}`,w,n.en))})});
// 4 irr: 통째로 바뀌는 여럿
const IADJ={ppl:[['tall','키 큰'],['young','어린'],['kind','친절한'],['hungry','배고픈'],['angry','화난']],ani:[['big','큰'],['small','작은'],['white','하얀'],['hungry','배고픈'],['young','어린']],body:[['big','큰'],['small','작은']]};
irr.forEach(n=>{const w=`${n.en} 여럿은 ${n.pl}. ${badPl(n)} ✗`;
  NUMS.forEach(k=>{add('irr',`${n.ko} ${KN[k]} ${n.c}`,`${EN[k]} ${n.pl}`,`${badPl(n)} ${n.en}`,w,n.en);
    (IADJ[n.cat]||[]).forEach(j=>add('irr',`${j[1]} ${n.ko} ${KN[k]} ${n.c}`,`${EN[k]} ${j[0]} ${n.pl}`,`${badPl(n)} ${n.en}`,w,n.en))});
  if(n.cat!=='body')SUBJ.forEach(s=>NUMS.forEach(k=>add('irr',`${s[0]} ${n.ko} ${KN[k]} ${n.c}${n.c==='명'?'을':'를'} 봤어`,`${s[1]} saw ${EN[k]} ${n.pl}`,`${badPl(n)} sees`,w,n.en)))});
// 5 same: 하나도 여럿도 같은 꼴
const SADJ=[['big','큰'],['small','작은'],['young','어린'],['hungry','배고픈']];
same.forEach(n=>{const w=`${n.en}는 하나든 여럿이든 ${n.en}. ${badPl(n)} ✗`;
  add('same',`${n.ko} 한 마리`,`${art(n.en)} ${n.en}`,`${badPl(n)} ${other(art(n.en))}`,w,n.en);
  NUMS.forEach(k=>{add('same',`${n.ko} ${KN[k]} 마리`,`${EN[k]} ${n.pl}`,`${badPl(n)} a`,w,n.en);
    SADJ.forEach(j=>add('same',`${j[1]} ${n.ko} ${KN[k]} 마리`,`${EN[k]} ${j[0]} ${n.pl}`,`${badPl(n)} a`,w,n.en));
    SUBJ.forEach(s=>{add('same',`${s[0]} ${n.ko} ${KN[k]} 마리를 봤어`,`${s[1]} saw ${EN[k]} ${n.pl}`,`${badPl(n)} sees`,w,n.en);
      if(n.en!=='deer'&&n.en!=='bison'&&n.en!=='sheep')add('same',`${s[0]} ${n.ko} ${KN[k]} 마리를 잡았어`,`${s[1]} caught ${EN[k]} ${n.pl}`,`${badPl(n)} catches`,w,n.en)})})});
// 6 pair: 늘 여럿 꼴 (두 쪽이 한 벌)
const PL=[['pants','바지','벌',1],['jeans','청바지','벌',1],['shorts','반바지','벌',1],['pajamas','잠옷','벌',1],['leggings','레깅스','벌',1],['glasses','안경','개',1],['sunglasses','선글라스','개',1],['scissors','가위','개',1],
 ['shoes','신발','켤레',0],['socks','양말','켤레',0],['gloves','장갑','켤레',0],['sneakers','운동화','켤레',0]];
const PP=[['new','새것이야','새것이었어'],['dirty','더러워','더러웠어'],['clean','깨끗해','깨끗했어'],['too big','너무 커','너무 컸어'],['too small','너무 작아','너무 작았어'],['expensive','비싸','비쌌어']];
PL.forEach(([en,ko,c,always])=>{const sg=/sses$/.test(en)?en.slice(0,-2):en.slice(0,-1),w=always?`${en}는 두 쪽이 한 몸이라 늘 -s. 세는 건 pair.`:`두 짝이 한 켤레 → 세는 건 pair: ${en}.`;
  add('pair',`${ko} 한 ${c}`,`a pair of ${en}`,`${sg} pairs`,w,en);
  NUMS.forEach(k=>add('pair',`${ko} ${KN[k]} ${c}`,`${EN[k]} pairs of ${en}`,`pair ${sg}`,`여럿이면 pair에 -s: ${EN[k]} pairs of ${en}.`,en));
  if(!always)return;
  PP.forEach(p=>{add('pair',`내 ${은(ko)} ${p[1]}`,`My ${en} are ${p[0]}`,`${sg} is`,`${en}는 하나여도 여럿 꼴 → are.`,en);
    add('pair',`이 ${은(ko)} ${p[1]}`,`These ${en} are ${p[0]}`,`This ${sg} is`,`${en}는 여럿 꼴이라 this 말고 these, is 말고 are.`,en);
    add('pair',`그 ${은(ko)} ${p[2]}`,`The ${en} were ${p[0]}`,`${sg} was`,`${en}는 여럿 꼴 → were.`,en)});
  SUBJ.forEach(s=>add('pair',`${s[0]} 새 ${이(ko)} 필요해`,`${s[1]} ${v3('need',s)} new ${en}`,`a ${sg}`,`${en}는 늘 -s 꼴, a도 안 붙어요.`,en))});
// 7 unc: 셀 수 없는 말
const pls=u=>u.en+(/(sh|ch|s|x)$/.test(u.en)?'es':'s');
U.forEach(u=>{const w=`${u.en}는 셀 수 없어서 a도 -s도 없어요.`;
  if(uIn(u,'drink eat food money'))add('unc',`${u.ko} 좀 줘`,`Give me some ${u.en}`,`a ${pls(u)}`,w,u.en);
  add('unc',`${이(u.ko)} 없어`,`There is no ${u.en}`,`are ${pls(u)}`,`${u.en}는 셀 수 없음 → 하나 덩어리로 봐서 is. -s 없음.`,u.en);
  SUBJ.forEach(s=>{if(uIn(u,'drink eat mind')&&u.en!=='information'&&u.en!=='advice')add('unc',`${s[0]} ${을(u.ko)} 좋아해`,`${s[1]} ${v3('like',s)} ${u.en}`,`a ${pls(u)}`,w,u.en);
    if(uIn(u,'food money mind stuff')&&!/sand|luggage|furniture|homework/.test(u.en))add('unc',`${s[0]} ${이(u.ko)} 필요해`,`${s[1]} ${v3('need',s)} ${u.en}`,`a ${pls(u)}`,w,u.en);
    if(uIn(u,'drink eat food stuff')&&!/sand|homework|luggage|rice/.test(u.en))add('unc',`${s[0]} ${을(u.ko)} 좀 샀어`,`${s[1]} bought some ${u.en}`,`a ${pls(u)}`,w,u.en);
    if(uIn(u,'drink'))add('unc',`${s[0]} ${을(u.ko)} 마셨어`,`${s[1]} drank ${u.en}`,`a ${pls(u)}`,w,u.en);
    if(uIn(u,'eat'))add('unc',`${s[0]} ${을(u.ko)} 먹었어`,`${s[1]} ate ${u.en}`,`a ${pls(u)}`,w,u.en)});
  [['cold','차가운','water milk juice coffee'],['warm','따뜻한','water milk'],['hot','뜨거운','water coffee'],['fresh','신선한','milk juice bread'],['more','더','water milk juice bread rice money']].forEach(([e,k,ws])=>{if(ws.split(' ').includes(u.en))add('unc',e==='more'?`${u.ko} 좀 더 줘`:`${k} ${u.ko} 좀 줘`,e==='more'?`Give me more ${u.en}`:`Give me some ${e} ${u.en}`,`a ${pls(u)}`,w,u.en)})});
// 8 unit: 세는 말 (잔·병·그릇·조각)
const UNIT=[['water','물','glass','잔','drink'],['milk','우유','glass','잔','drink'],['juice','주스','glass','잔','drink'],['coffee','커피','cup','잔','drink'],['tea','차','cup','잔','drink'],
 ['water','물','bottle','병','drink'],['juice','주스','bottle','병','drink'],['soda','탄산음료','can','캔','drink'],['rice','밥','bowl','그릇','eat'],['soup','수프','bowl','그릇','eat'],['cereal','시리얼','bowl','그릇','eat'],
 ['cake','케이크','piece','조각','eat'],['bread','빵','slice','조각','eat'],['pizza','피자','slice','조각','eat'],['cheese','치즈','slice','장','eat'],['paper','종이','sheet','장','x'],['bread','빵','loaf','덩이','x'],['bananas','바나나','bunch','송이','x'],['grapes','포도','bunch','송이','x']];
const upl=c=>c==='glass'?'glasses':c==='loaf'?'loaves':c==='bunch'?'bunches':c+'s';
UNIT.forEach(([en,ko,c,kc,ty])=>{const bad=/s$/.test(en)?en.replace(/s$/,''):en+'s',w1=`${en==='bananas'||en==='grapes'?'송이로 셀 땐':en+'는 셀 수 없어서'} ${c}을(를) 세요.`;
  for(let k=1;k<=10;k++){const one=k===1,cw=one?c:upl(c),num=one?'a':EN[k];
    add('unit',`${ko} ${KN[k]} ${kc}`,`${num} ${cw} of ${en}`,one?`${bad} an`:`${c} ${bad}`,one?w1:`여럿이면 -s는 세는 말에: ${cw} of ${en}${c==='loaf'?' (loaf → loaves)':c==='glass'||c==='bunch'?' (-es)':''}.`,en+c);
    SUBJ.forEach(s=>{if(ty==='drink')add('unit',`${s[0]} ${ko} ${KN[k]} ${kc}${kc==='병'?'을':'을'} 마셨어`,`${s[1]} drank ${num} ${cw} of ${en}`,one?`${bad}`:`${c} ${bad}`,one?w1:`-s는 세는 말에: ${cw}.`,en+c);
      if(ty==='eat')add('unit',`${s[0]} ${ko} ${KN[k]} ${kc}${jong(kc)?'을':'를'} 먹었어`,`${s[1]} ate ${num} ${cw} of ${en}`,one?`${bad}`:`${c} ${bad}`,one?w1:`-s는 세는 말에: ${cw}.`,en+c)})}});
// 9 both: 뜻에 따라 둘 다
const BA=[['chicken','닭','닭고기'],['duck','오리','오리고기'],['turkey','칠면조','칠면조 고기'],['lamb','새끼 양','양고기'],['fish','물고기','생선']];
BA.forEach(([en,ani,meat])=>{const pl=en==='fish'?'fish':en+'s',bp=en==='fish'?'fishes':pl;
  SUBJ.forEach(s=>{add('both',`${s[0]} ${ani} 한 마리를 봤어`,`${s[1]} saw a ${en}`,`${bp}`,`살아 있는 ${ani} 한 마리 → a ${en}.`,en);
    add('both',`${s[0]} ${을(meat)} 먹었어`,`${s[1]} ate ${en}`,`a ${en==='fish'?'fishes':pl}`,`먹는 ${은(meat)} 덩어리 → a 없음. "a ${en}"이면 한 마리 통째!`,en);
    add('both',`${s[0]} ${을(meat)} 좋아해`,`${s[1]} ${v3('like',s)} ${en}`,`a ${en==='fish'?'fishes':pl}`,`음식 ${meat} → 셀 수 없음, a 없음.`,en);
    [2,3,4,5].forEach(k=>add('both',`${s[0]} ${ani} ${KN[k]} 마리를 봤어`,`${s[1]} saw ${EN[k]} ${pl}`,en==='fish'?'fishes':en,`살아 있는 ${은(ani)} 셀 수 있어요${en==='fish'?' (fish는 여럿도 fish)':''}.`,en))});
  add('both',`${meat} 좀 먹을래?`,`Do you want some ${en}`,`a ${bp}`,`음식 ${은(meat)} 덩어리 → some ${en}.`,en)});
const BW=[['cake','케이크','개'],['pie','파이','개'],['pizza','피자','판'],['watermelon','수박','통']];
BW.forEach(([en,ko,c])=>{SUBJ.forEach(s=>{add('both',`${s[0]} ${ko} 한 ${c}${jong(c)?'을':'를'} 샀어 (통째로)`,`${s[1]} bought a ${en}`,`${en}s some`,`통째로 하나 → a ${en}.`,en);
    add('both',`${s[0]} ${을(ko)} 좀 먹었어 (잘라서)`,`${s[1]} ate some ${en}`,`a ${en}s`,`잘라 먹는 ${은(ko)} 덩어리 → some ${en}, -s 없음.`,en);
    [2,3,4,5].forEach(k=>add('both',`${s[0]} ${ko} ${KN[k]} ${c}${jong(c)?'을':'를'} 샀어 (통째로)`,`${s[1]} bought ${EN[k]} ${en}s`,`${en} some`,`통째 ${은(ko)} 셀 수 있어요 → ${en}s.`,en))});
  add('both',`${ko} 좀 먹을래?`,`Do you want some ${en}`,`a ${en}s`,`잘라 먹는 ${ko} → some ${en}.`,en)});
// 10 agr: is / are 맞추기
N.forEach(n=>{predOf(n).forEach(p=>{const sgw=n.ty==='same'?`${n.en}는 꼴이 같아도 하나 → is.`:`하나 → is.`,plw=n.ty==='irr'?`${n.pl}는 -s가 없어도 여럿 → are.`:n.ty==='same'?`그 ${n.ko}들 = 여럿 → are. (${n.en}는 여럿도 ${n.en})`:`여럿 → are.`;
  add('agr',`그 ${은(n.ko)} ${p[1]}`,`The ${n.en} is ${p[0]}`,'are',sgw,n.en);
  add('agr',`그 ${n.ko}들은 ${p[1]}`,`The ${n.pl} are ${p[0]}`,`is${n.ty==='irr'||n.ty==='same'?' '+badPl(n):''}`,plw,n.en);
  add('agr',`그 ${은(n.ko)} ${p[2]}`,`The ${n.en} was ${p[0]}`,'were',sgw.replace('is','was'),n.en);
  add('agr',`그 ${n.ko}들은 ${p[2]}`,`The ${n.pl} were ${p[0]}`,`was${n.ty==='irr'||n.ty==='same'?' '+badPl(n):''}`,plw.replace('are','were'),n.en)});
  if(n.cat==='body')return;
  add('agr',`${n.ko} 한 ${이(n.c)} 있어`,`There is ${art(n.en)} ${n.en}`,'are',`하나 → There is.`,n.en);
  NUMS.forEach(k=>add('agr',`${n.ko} ${KN[k]} ${이(n.c)} 있어`,`There are ${EN[k]} ${n.pl}`,`is${n.ty==='irr'||n.ty==='same'?' '+badPl(n):''}`,`${EN[k]} = 여럿 → There are.`,n.en))});
U.forEach(u=>UPRED.forEach(p=>{if(!p[3].split(' ').includes(u.en))return;add('agr',`그 ${은(u.ko)} ${p[1]}`,`The ${u.en} is ${p[0]}`,'are',`${u.en}는 셀 수 없음 → 하나 덩어리 → is.`,u.en);add('agr',`그 ${은(u.ko)} ${p[2]}`,`The ${u.en} was ${p[0]}`,'were',`셀 수 없는 말 → was.`,u.en)}));
PL.filter(x=>x[3]).forEach(([en,ko])=>PP.forEach(p=>add('agr',`그 ${은(ko)} ${p[1]}`,`The ${en} are ${p[0]}`,'is',`${en}는 하나여도 여럿 꼴 → are.`,en)));
[['좋아','좋았어','good'],['슬퍼','슬펐어','sad']].forEach(p=>{add('agr',`그 소식은 ${p[0]}`,`The news is ${p[2]}`,'are',`news는 -s로 끝나도 하나 → is.`,'news');add('agr',`그 소식은 ${p[1]}`,`The news was ${p[2]}`,'were',`news → was.`,'news')});
// 11 qty: 수량 말
const QC=C.filter(n=>/^(friend|book|toy|pencil|card|ticket|balloon|sticker|cookie|candy|coin|stamp|puzzle|picture|key|photo|notebook|story|robot|egg|apple|banana|strawberry)$/.test(n.en));
const QU=U.filter(u=>/^(water|milk|juice|money|homework|sugar|salt|bread|rice|cheese|information|time|honey|butter)$/.test(u.en));
QC.forEach(n=>{const w=`${n.en}는 셀 수 있음 → many·a few·few + ${n.pl}.`;
  SUBJ.forEach(s=>{add('qty',`${s[0]} ${이(n.ko)} 많아`,`${s[1]} ${v3('have',s)} many ${n.pl}`,`much ${n.en}`,w,n.en);
    add('qty',`${s[0]} ${이(n.ko)} 많지 않아`,`${s[1]} ${dont(s)} have many ${n.pl}`,`much ${n.en}`,w,n.en);
    add('qty',`${s[0]} ${이(n.ko)} 거의 없어`,`${s[1]} ${v3('have',s)} few ${n.pl}`,`little ${n.en}`,`셀 수 있는 것이 "거의 없음" → few.`,n.en);
    if(n.en!=='friend')add('qty',`${s[0]} ${n.ko} 몇 ${n.c}${jong(n.c)?'을':'를'} 샀어`,`${s[1]} bought a few ${n.pl}`,`little ${n.en}`,`셀 수 있는 것 "몇 개" → a few + ${n.pl}.`,n.en)});
  add('qty',`${n.ko} 몇 ${n.c}`,`a few ${n.pl}`,`little ${n.en}`,`셀 수 있음 → a few + ${n.pl}.`,n.en);
  add('qty',`${이(n.ko)} 몇 ${n.c} 있어`,`There are a few ${n.pl}`,`is little ${n.en}`,`셀 수 있음 → a few, 여럿이라 are.`,n.en)});
[...QU,{en:'time',ko:'시간'}].forEach(u=>{const w=`${u.en}는 셀 수 없음 → much·a little·little, -s 없음.`;
  SUBJ.forEach(s=>{add('qty',`${s[0]} ${이(u.ko)} 많이 없어`,`${s[1]} ${dont(s)} have much ${u.en}`,`many ${pls(u)}`,w,u.en);
    add('qty',`${s[0]} ${이(u.ko)} 거의 없어`,`${s[1]} ${v3('have',s)} little ${u.en}`,`few ${pls(u)}`,`셀 수 없는 것이 "거의 없음" → little.`,u.en)});
  add('qty',`${u.ko} 조금`,`a little ${u.en}`,`few ${pls(u)}`,w,u.en);
  add('qty',`${이(u.ko)} 조금 있어`,`There is a little ${u.en}`,`are few ${pls(u)}`,`셀 수 없음 → a little, 하나 덩어리라 is.`,u.en)});
// 12 ath: a / the = 듣는 사람이 아나?
C.forEach(n=>{const a=art(n.en),A=cap(a);
  if(isCat(n,'ani thing veh cloth cont book food'))add('ath',`(처음 말할 때) 나 ${n.ko} 한 ${n.c} 봤어`,`I saw ${a} ${n.en}`,'the',`친구는 아직 그 ${n.ko}을(를) 몰라요 → ${a}.`.replace(`${n.ko}을(를)`,을(n.ko)),n.en);
  if(isCat(n,'thing cloth cont book food'))add('ath',`(처음 말할 때) 나 ${n.ko} 하나 샀어`,`I bought ${a} ${n.en}`,'the',`처음 꺼내는 ${n.ko} → ${a}.`,n.en);
  if(isCat(n,'ani thing cont book'))add('ath',`(처음 말할 때) 우리 집에 ${n.ko} 한 ${이(n.c)} 있어`,`There is ${a} ${n.en} in my house`,'the',`처음 꺼내는 하나 → ${a}.`,n.en);
  predOf(n).forEach(p=>add('ath',`(방금 말한 그 ${n.ko}) 그 ${은(n.ko)} ${p[2]}`,`The ${n.en} was ${p[0]}`,A==='A'?'A':'An',`방금 말해서 친구도 어느 ${n.ko}인지 알아요 → the.`,n.en))});
// 13 the0: 처음 나와도 the
const SCN=[['(교실에서)','칠판','board',[['봐','Look at']]],['(교실에서)','문','door',[['열어','Open'],['닫아','Close']]],['(교실에서)','창문','window',[['열어','Open'],['닫아','Close']]],['(교실에서)','불','light',[['켜','Turn on'],['꺼','Turn off']]],['(교실에서)','시계','clock',[['봐','Look at']]],
 ['(거실에서)','TV','TV',[['켜','Turn on'],['꺼','Turn off']]],['(거실에서)','창문','window',[['열어','Open'],['닫아','Close']]],['(거실에서)','에어컨','air conditioner',[['켜','Turn on'],['꺼','Turn off']]],['(부엌에서)','냉장고','fridge',[['열어','Open'],['닫아','Close']]],['(부엌에서)','불','light',[['켜','Turn on'],['꺼','Turn off']]],['(차 안에서)','창문','window',[['열어','Open'],['닫아','Close']]],['(차 안에서)','라디오','radio',[['켜','Turn on'],['꺼','Turn off']]]];
SCN.forEach(([ctx,ko,en,vs])=>vs.forEach(([kv,ev])=>add('the0',`${ctx} ${을(ko)} ${kv}`,`${ev} the ${en}`,'a',`${ctx.replace(/[()]/g,'')} 같이 보고 있는 그 ${ko} → 처음 말해도 the.`,en+ctx)));
[['소금','salt'],['물','water'],['우유','milk'],['빵','bread'],['케첩','ketchup'],['버터','butter'],['설탕','sugar'],['주스','juice']].forEach(([ko,en])=>add('the0',`(식탁 위에 있는) ${ko} 좀 건네줄래?`,`Can you pass me the ${en}`,'a some',`식탁 위에서 둘 다 보고 있는 ${ko} → the.`,en));
const UNQ=[['해','sun',[['밝아','bright'],['뜨거워','hot']]],['달','moon',[['밝아','bright'],['둥글어','round'],['커','big']]],['하늘','sky',[['파래','blue'],['어두워','dark'],['맑아','clear']]],['바다','sea',[['파래','blue'],['차가워','cold'],['잔잔해','calm']]]];
UNQ.forEach(([ko,en,ps])=>{const w=`${은(ko)} 세상에 하나뿐 → the.`;ps.forEach(([kp,ep])=>add('the0',`${이(ko)} ${kp}`,`The ${en} is ${ep}`,'A',w,en));
  SUBJ.forEach(s=>{add('the0',`${s[0]} ${을(ko)} 봤어`,`${s[1]} saw the ${en}`,'a',w,en);add('the0',`${s[0]} ${을(ko)} 그렸어`,`${s[1]} drew the ${en}`,'a',w,en)})});
const SUP=[['큰','biggest','ani thing veh place cont'],['작은','smallest','ani thing veh cont'],['키 큰','tallest','ppl'],['빠른','fastest','ani veh'],['귀여운','cutest','ani'],['무거운','heaviest','book cont veh'],['싼','cheapest','thing cloth book'],['오래된','oldest','thing book veh place'],['비싼','most expensive','thing veh cloth book'],['재미있는','most interesting','book story']];
C.forEach(n=>{SUP.forEach(([k,e,cs])=>{if(!isCat(n,cs))return;add('the0',`가장 ${k} ${n.ko}`,`the ${e} ${n.en}`,'a',`"가장"은 하나뿐 → 처음 말해도 the.`,n.en)});
  add('the0',`첫 번째 ${n.ko}`,`the first ${n.en}`,'a',`"첫 번째"는 하나뿐 → the.`,n.en);add('the0',`마지막 ${n.ko}`,`the last ${n.en}`,'a',`"마지막"은 하나뿐 → the.`,n.en);
  add('the0',`같은 ${n.ko}`,`the same ${n.en}`,'a',`"같은"은 the same.`,n.en);
  if(isCat(n,'thing book veh cloth cont')||/^(dog|cat|rabbit|hamster|parrot|turtle|puppy)$/.test(n.en)){add('the0',`내 ${n.ko}`,`my ${n.en}`,'the',`my가 이미 어느 건지 정해 줘서 the를 또 붙이지 않아요 (the my ✗).`,n.en);
  add('the0',`엄마의 ${n.ko}`,`Mom's ${n.en}`,'the',`Mom's가 이미 정해 줘서 the 없음.`,n.en)}});
// 14 kind: 관사 없음 ① 그런 것 전부
ani.filter(n=>n.ty!=='same').forEach(n=>{const a=art(n.en);
  SUBJ.forEach(s=>{add('kind',`${s[0]} ${을(n.ko)} 좋아해 (${라는(n.ko)} 동물)`,`${s[1]} ${v3('like',s)} ${n.pl}`,`${n.en} a`,`${n.ko} "전부"를 좋아해요 → 관사 없이 ${n.pl}.`,n.en);
    if(/^(dog|cat|rabbit|hamster|parrot|turtle|puppy|iguana|lizard|horse|goat|squirrel|monkey|penguin|dolphin|unicorn|frog|duck)$/.test(n.en))add('kind',`${s[0]} ${n.ko} 한 마리를 갖고 싶어`,`${s[1]} ${v3('want',s)} ${a} ${n.en}`,`${n.pl} the`,`"한 마리" → ${a} + 하나.`,n.en);
    add('kind',`${s[0]} ${이(n.ko)} 정말 좋아 (${라는(n.ko)} 동물)`,`${s[1]} ${v3('love',s)} ${n.pl}`,`${n.en} the`,`그런 동물 전부 → ${n.pl}.`,n.en);
    if(/^(spider|snake|bee|ant|shark|wolf|alligator|insect|mouse|lizard|frog)$/.test(n.en))add('kind',`${s[0]} ${이(n.ko)} 싫어`,`${s[1]} ${v3('hate',s)} ${n.pl}`,`${n.en} a`,`${n.ko} "전부"가 싫은 거라 → ${n.pl}.`,n.en)})});
C.filter(n=>isCat(n,'food')).forEach(n=>SUBJ.forEach(s=>{add('kind',`${s[0]} ${을(n.ko)} 좋아해 (그런 것 전부)`,`${s[1]} ${v3('like',s)} ${n.pl}`,`${n.en} the`,`그런 것 전부 → 관사 없이 ${n.pl}.`,n.en);
  add('kind',`${s[0]} ${n.ko} 하나를 먹었어`,`${s[1]} ate ${art(n.en)} ${n.en}`,`${n.pl} the`,`"하나" → ${art(n.en)} ${n.en}.`,n.en)}));
[['꿀','honey','달아','sweet'],['잼','jam','달아','sweet'],['소금','salt','짜','salty'],['커피','coffee','써','bitter'],['버터','butter','부드러워','soft'],['모래','sand','부드러워','soft'],['빵','bread','맛있어','delicious'],['돈','money','중요해','important'],['음악','music','재미있어','fun'],['물','water','투명해','clear'],['치즈','cheese','맛있어','delicious']].forEach(([ko,en,kp,ep])=>add('kind',`${은(ko)} ${kp} (${라는(ko)} 것 전부)`,`${cap(en)} is ${ep}`,'The A',`${ko} 전부 이야기 + 셀 수 없는 말 → 관사 없이 ${cap(en)}.`,en));
const GEN=[['cute','귀여워','dog cat rabbit hamster puppy penguin dolphin squirrel owl parrot'],['big','커','elephant whale giraffe bear camel shark'],['small','작아','ant bee mouse squirrel hamster'],['fast','빨라','horse rabbit dolphin shark eagle'],['slow','느려','turtle'],['scary','무서워','shark snake spider wolf alligator tiger lion bear'],['smart','똑똑해','dolphin parrot monkey elephant']];
ani.forEach(n=>GEN.forEach(([e,k,ws])=>{if(ws.split(' ').includes(n.en))add('kind',`${은(n.ko)} ${k} (${라는(n.ko)} 동물 전부)`,`${cap(n.pl)} are ${e}`,`${cap(n.en)} The is`,`${n.ko} 전부 이야기 → 관사 없이 ${n.pl}, 여럿이라 are.`,n.en)}));
// 15 act: 관사 없음 ② 거기서 하는 일
const VEH=[['버스','bus'],['지하철','subway'],['기차','train'],['택시','taxi'],['자전거','bike'],['차','car'],['비행기','plane']];
const DEST=[['학교에','to school','bus subway bike car taxi',0],['회사에','to work','bus subway train car taxi bike',1],['부산에','to Busan','train plane car bus'],['서울에','to Seoul','train plane car bus'],['집에','home','bus subway taxi car bike']];
SUBJ.forEach(s=>{DEST.forEach(([kd,ed,vs,who])=>{if(who===1&&!s[2])return;if(who===0&&s[2])return;VEH.forEach(([kv,ev])=>{if(!vs.split(' ').includes(ev))return;
    const why=`by + 탈것 = 가는 방법 → 관사 없음.${ed==='home'?' home 앞엔 to도 없어요.':''}`,wr=ed==='home'?'the to':'the a';
    add('act',`${s[0]} ${로(kv)} ${kd} 가`,`${s[1]} ${v3('go',s)} ${ed} by ${ev}`,wr,why,ev);
    add('act',`${s[0]} ${로(kv)} ${kd} 갔어`,`${s[1]} went ${ed} by ${ev}`,wr,why,ev)})});
  [[8,'여덟','eight'],[9,'아홉','nine'],[10,'열','ten']].forEach(([,kh,eh])=>{add('act',`${s[0]} ${kh} 시에 자러 가`,`${s[1]} ${v3('go',s)} to bed at ${eh}`,'the a',`"잠자는 일" → go to bed, 관사 없음.`,'bed');
    add('act',`${s[0]} ${kh} 시에 자러 갔어`,`${s[1]} went to bed at ${eh}`,'the a',`"잠자는 일" → 관사 없음.`,'bed')});
  [['아침을','breakfast',[['일곱','seven'],['여덟','eight']]],['점심을','lunch',[['열두','twelve'],['한','one']]],['저녁을','dinner',[['여섯','six'],['일곱','seven']]]].forEach(([km,em,ts])=>ts.forEach(([kh,eh])=>{
    add('act',`${s[0]} ${kh} 시에 ${km} 먹어`,`${s[1]} ${v3('have',s)} ${em} at ${eh}`,'the a',`끼니는 "먹는 일" → 관사 없음.`,em);
    add('act',`${s[0]} ${kh} 시에 ${km} 먹었어`,`${s[1]} had ${em} at ${eh}`,'the a',`끼니 이름 → 관사 없음.`,em)}));
  add('act',`${s[0]} 학교에 걸어가`,`${s[1]} ${v3('walk',s)} to school`,'the',`공부하러 다니는 일 → 관사 없음.`,'school');
  add('act',`${s[0]} TV를 봐`,`${s[1]} ${v3('watch',s)} TV`,'the a',`watch TV(보는 일) → 관사 없음.`,'TV');
  add('act',`${s[0]} 저녁에 TV를 봤어`,`${s[1]} watched TV in the evening`,'a',`watch TV → TV 앞 관사 없음.`,'TV')});
['TV','라디오'].forEach((ko,i)=>{const en=i?'radio':'TV';add('act',`${ko} 켜`,`Turn on the ${en}`,'a',`기계 자체 → the.`,en);add('act',`${ko} 꺼`,`Turn off the ${en}`,'a',`기계 자체 → the.`,en)});
// ---------- 붙이기 + 검사 ----------
const KO={},ID={};D.G.forEach(g=>g.I.forEach(x=>{KO[x[0]]=KO[x[0]]||{};KO[x[0]][x[1]]=1;ID[g.id+'|'+x[1]]=1}));
let added=0,dropped=0;D.G.forEach(g=>{(OUT[g.id]||[]).forEach(x=>{const id=g.id+'|'+x[1];
  if(ID[id]){return}if(KO[x[0]]&&!KO[x[0]][x[1]]){dropped++;return}
  if(KO[x[0]]){return}/* 같은 한국어·같은 정답이 다른 묶음에 이미 있음 → 겹치지 않게 뺌 */
  KO[x[0]]={[x[1]]:1};ID[id]=1;g.I.push([x[0],x[1],x[2],x[3]||'',x[4]||'',1]);added++})});
D.genInfo={added,dropped};
})();
