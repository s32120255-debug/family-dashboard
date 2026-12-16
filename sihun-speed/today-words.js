/* 📌 말하기에 「그날 배운 말」 넣기(엄마 12/16 「말하기를 그날 해 본 동사·명사로 할 수 있니」 → 카드 「10문장 중 5문장」)
   그날 ① 불규칙 동사에서 본 동사 + ② 명사 블록에서 본 말을 어울리는 짝으로 묶어, 지금 문법 단계 꼴로 말하기 5문장을 만들어요.
   문장 번호 = 원래 번호 + '.T~동사열쇠~말번호' (말번호 '-' = 그 동사의 원래 목적어). talk-gen.js make()가 읽어요.
   ⚠ O·V 목록은 번호가 문장 번호에 들어가니 **맨 뒤에만** 붙이기. */
(function(){
'use strict';
// 동사: 열쇠 → [영어 원형, 한국어 기본형, 조사, 어울리는 말 종류, 과거, 과거분사, 'p'=과거 꼴로만(일부러 하는 일이 아니라 「~하려고 해」가 어색)]
const V={
 buy:['buy','사다','을','food drink thing cl1 cl2 cl3 book big pet','bought','bought'],
 sell:['sell','팔다','을','food thing cl1 cl2 cl3 book big','sold','sold'],
 bring:['bring','가져오다','을','food drink thing cl1 cl2 cl3 book','brought','brought'],
 eat:['eat','먹다','을','food','ate','eaten'],
 drink:['drink','마시다','을','drink','drank','drunk'],
 see:['see','보다','을','pet ani big thing bug','saw','seen'],
 find:['find','찾다','을','thing book pet ani bug money cl3','found','found','p'],
 catch:['catch','잡다','을','bug fish ball','caught','caught'],
 draw:['draw','그리다','을','pet ani big thing bug nat','drew','drawn'],
 feed:['feed','먹이를 주다','에게','pet ani fish','fed','fed'],
 cut:['cut','자르다','을','cut paper','cut','cut'],
 break:['break','깨다','을','brk','broke','broken','p'],
 read:['read','읽다','을','book rd','read','read'],
 write:['write','쓰다','을','rd','wrote','written'],
 hear:['hear','듣다','을','news','heard','heard','p'],
 lose:['lose','잃어버리다','을','thing money cl3 book','lost','lost','p'],
 choose:['choose','고르다','을','food thing cl1 cl2 cl3 book pet','chose','chosen'],
 hide:['hide','숨기다','을','thing food money book','hid','hidden'],
 leave:['leave','두고 오다','을','thing cl3 book','left','left','p'],
 send:['send','보내다','을','thing book','sent','sent'],
 throw:['throw','던지다','을','ball','threw','thrown'],
 wear_i:['wear','입다','을','cl1','wore','worn'],
 wear_s:['wear','신다','을','cl2','wore','worn'],
 wear_g:['wear','쓰다','을','cl3','wore','worn'],
 get:['get','받다','을','thing book news money','got','gotten'],
 keep:['keep','키우다','을','pet','kept','kept']
};
// 명사 블록 말: [영어, 한국어, 종류, 표시(xK=아이 빼기), 명사 블록 문제 id]  (some·a little·another는 한국어 목적어가 어색해서 뺌)
const O=[
 ['a dog','개 한 마리','pet','','aan|a dog'],['a book','책 한 권','book','','aan|a book'],['a pencil','연필 한 자루','thing','','aan|a pencil'],
 ['an apple','사과 한 개','food cut','','aan|an apple'],['an egg','달걀 한 개','food brk','','aan|an egg'],['an orange','오렌지 한 개','food cut','','aan|an orange'],
 ['an ant','개미 한 마리','bug','','aan|an ant'],['an elephant','코끼리 한 마리','ani','','aan|an elephant'],['an umbrella','우산 하나','thing','','aan|an umbrella'],
 ['an old house','오래된 집 한 채','big','','aan|an old house'],['a big apple','큰 사과 한 개','food cut','','aan|a big apple'],['a uniform','교복 한 벌','cl1','','aan|a uniform'],
 ['a useful tool','쓸모 있는 도구 하나','thing','','aan|a useful tool'],
 ['three apples','사과 세 개','food','','pl|three apples'],['two dogs','개 두 마리','pet','','pl|two dogs'],['five pencils','연필 다섯 자루','thing','','pl|five pencils'],
 ['many books','많은 책','book','','pl|many books'],['one ball','공 하나','thing ball','','pl|one ball'],
 ['three boxes','상자 세 개','thing','','sp|three boxes'],['four dishes','접시 네 개','thing brk','','sp|four dishes'],['two brushes','붓 두 개','thing','','sp|two brushes'],
 ['two watches','손목시계 두 개','thing','','sp|two watches'],['two glasses','유리컵 두 개','thing brk','','sp|two glasses'],['five stories','이야기 다섯 개','rd','','sp|five stories'],
 ['three keys','열쇠 세 개','thing','','sp|three keys'],['five toys','장난감 다섯 개','thing','','sp|five toys'],['two monkeys','원숭이 두 마리','ani','','sp|two monkeys'],
 ['three leaves','나뭇잎 세 장','nat','','sp|three leaves'],['four wolves','늑대 네 마리','ani','','sp|four wolves'],['two loaves','빵 두 덩이','food cut','','sp|two loaves'],
 ['three giraffes','기린 세 마리','ani','','sp|three giraffes'],['three potatoes','감자 세 개','food cut','','sp|three potatoes'],['two tomatoes','토마토 두 개','food cut','','sp|two tomatoes'],
 ['two pianos','피아노 두 대','big','','sp|two pianos'],['three photos','사진 세 장','thing','','sp|three photos'],['two kangaroos','캥거루 두 마리','ani','','sp|two kangaroos'],
 ['two mice','생쥐 두 마리','bug','','irr|two mice'],['four geese','거위 네 마리','ani','','irr|four geese'],['two oxen','황소 두 마리','ani','','irr|two oxen'],
 ['three deer','사슴 세 마리','ani','','same|three deer'],['a deer','사슴 한 마리','ani','','same|a deer'],['two sheep','양 두 마리','ani','','same|two sheep'],
 ['a sheep','양 한 마리','ani','','same|a sheep'],['five fish','물고기 다섯 마리','fish','','same|five fish'],['two salmon','연어 두 마리','fish','','same|two salmon'],
 ['a pair of pants','바지 한 벌','cl1','','pair|a pair of pants'],['two pairs of jeans','청바지 두 벌','cl1','','pair|two pairs of jeans'],['a pair of shorts','반바지 한 벌','cl1','','pair|a pair of shorts'],
 ['a pair of glasses','안경 하나','cl3','','pair|a pair of glasses'],['a pair of scissors','가위 하나','thing','','pair|a pair of scissors'],['a pair of binoculars','쌍안경 하나','thing','','pair|a pair of binoculars'],
 ['a pair of shoes','신발 한 켤레','cl2','','pair|a pair of shoes'],['two pairs of socks','양말 두 켤레','cl2','','pair|two pairs of socks'],
 
['new furniture','새 가구','big','','unc|new furniture'],['camping equipment','캠핑 장비','thing','','unc|camping equipment'],
 ['useful information','쓸모 있는 정보','news','','unc|useful information'],['good news','좋은 소식','news','','unc|good news'],
 ['a glass of water','물 한 잔','drink','','unit|a glass of water'],['a glass of milk','우유 한 잔','drink','','unit|a glass of milk'],['a cup of coffee','커피 한 잔','drink','xK','unit|a cup of coffee'],
 ['a cup of tea','차 한 잔','drink','','unit|a cup of tea'],['a bottle of water','물 한 병','drink','','unit|a bottle of water'],['a can of soda','탄산음료 한 캔','drink','','unit|a can of soda'],
 ['a bowl of rice','밥 한 그릇','food','','unit|a bowl of rice'],['a bowl of soup','수프 한 그릇','food','','unit|a bowl of soup'],['a slice of bread','빵 한 조각','food','','unit|a slice of bread'],
 ['a slice of pizza','피자 한 조각','food','','unit|a slice of pizza'],['a slice of cheese','치즈 한 장','food','','unit|a slice of cheese'],['a loaf of bread','빵 한 덩이','food cut','','unit|a loaf of bread'],
 ['a piece of cake','케이크 한 조각','food','','unit|a piece of cake'],['a sheet of paper','종이 한 장','thing paper','','unit|a sheet of paper'],['a piece of furniture','가구 한 점','big','','unit|a piece of furniture'],
 ['a piece of information','정보 하나','news','','unit|a piece of information'],['a piece of news','소식 하나','news','','unit|a piece of news'],['a bar of chocolate','초콜릿 바 하나','food','','unit|a bar of chocolate'],
 ['a bar of soap','비누 한 개','thing','','unit|a bar of soap'],['a carton of milk','우유 한 팩','drink','','unit|a carton of milk'],['a bag of rice','쌀 한 봉지','thing','','unit|a bag of rice'],
 ['a bunch of bananas','바나나 한 송이','food','','unit|a bunch of bananas'],['a tube of toothpaste','치약 한 통','thing','','unit|a tube of toothpaste'],
 ['two cups of coffee','커피 두 잔','drink','xK','unit|two cups of coffee'],['three pieces of cake','케이크 세 조각','food','','unit|three pieces of cake'],
 ['two slices of bread','빵 두 조각','food','','unit|two slices of bread'],['two bottles of water','물 두 병','drink','','unit|two bottles of water'],
 ['five sheets of paper','종이 다섯 장','thing paper','','unit|five sheets of paper'],['three glasses of juice','주스 세 잔','drink','','unit|three glasses of juice'],
 ['two bowls of rice','밥 두 그릇','food','','unit|two bowls of rice'],['an iron','다리미 하나','thing','','both|an iron'],
 ['a few apples','사과 몇 개','food','','qty|a few apples']
];
const BYN={};O.forEach((o,i)=>BYN[o[4]]=i);
const BYB={};Object.keys(V).forEach(k=>{const b=V[k][0];(BYB[b]=BYB[b]||[]).push(k)});
// 짝이 되는지
const fits=(vk,oi)=>{const vs=V[vk][3].split(' '),os=O[oi][2].split(' ');return os.some(x=>vs.includes(x))};
// 말하기에 쓸 꼴: 과거·미래만(「사과 세 개를 사」 같은 현재·진행·can은 어색해서 뺌). 지금 단계가 이 꼴이 아니면 과거(긍정·부정·질문)로 — 불규칙 동사 과거 연습도 돼요
const SAFE=new Set(['v_ppos','v_pneg','v_pq','v_fut','v_futneg','v_futq','v_gon','v_gonneg','v_gonq']);
const NEGQ=f=>/neg$|q$|^v_cant$/.test(f);
// 불규칙 동사 모양을 문장 만들기에 알려 줘요(이미 있으면 그대로)
function teach(){const C=window.TALKCORE;if(!C||!C.IRV)return;Object.keys(V).forEach(k=>{const v=V[k];if(!C.IRV[v[0]])C.IRV[v[0]]=[v[4],v[5]]})}
teach();
// 오늘 본 동사(원형)·명사 블록 문제 id → 문장 번호 n개
// forms: 지금 작은 단계의 꼴들, lap: 단어 수준, verbs: ['buy',…], nouns: ['aan|a dog',…], mk: talk-gen make, seed(): 씨앗
function build(o){const {forms,lap,verbs,nouns,mk,seed,n,avoid}=o;teach();
  const fs=(forms||[]).filter(f=>SAFE.has(f));const FS=fs.length?fs:['v_ppos','v_pneg','v_pq'];
  const vks=[...new Set((verbs||[]).flatMap(b=>BYB[b]||[]))],ois=[...new Set((nouns||[]).map(x=>BYN[x]).filter(x=>x!=null))];
  const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  // 짝 후보: ① 오늘 동사 + 오늘 말 ② 오늘 동사 + 원래 목적어 ③ 기본 동사(buy·see·eat·drink·find) + 오늘 말
  const P1=[],P2=[],P3=[];sh(vks).forEach(vk=>sh(ois).forEach(oi=>{if(fits(vk,oi))P1.push([vk,oi])}));
  sh(vks).forEach(vk=>P2.push([vk,'-']));
  const BASE=['see','buy','eat','drink','find','read','wear_i','wear_s','wear_g','feed','hear'];sh(ois).forEach(oi=>sh(BASE).forEach(vk=>{if(fits(vk,oi))P3.push([vk,oi])}));
  const out=[],usedV={},usedO={},seen=avoid||new Set();let fi=Math.floor(Math.random()*FS.length);
  const tryAdd=(vk,oi,strict)=>{if(out.length>=n)return;if(strict&&(usedV[vk]||usedO[oi]))return;
    for(let g=0;g<FS.length;g++){const f=FS[(fi+g)%FS.length];if(oi!=='-'&&NEGQ(f)&&O[oi][3]==='sm')continue;if(V[vk][6]==='p'&&!/^v_p/.test(f))continue;if(oi!=='-'&&/neg$/.test(f)&&/^(two|three|four|five|many) /.test(O[oi][0]))continue;
      for(let t=0;t<6;t++){const id=[lap,f,seed(),f,'T~'+vk+'~'+oi].join('.');const it=mk(id);if(!it||!it.en||seen.has(it.en))continue;
        seen.add(it.en);out.push(id);usedV[vk]=1;if(oi!=='-')usedO[oi]=1;fi=(fi+g+1)%FS.length;return}}};
  [P1,P2,P3].forEach(P=>{P.forEach(([vk,oi])=>tryAdd(vk,oi,true))});
  if(out.length<n)P1.concat(P3).forEach(([vk,oi])=>tryAdd(vk,oi,false));
  return out}
window.TW={V,O,BYN,BYB,fits,build,SAFE};
})();
