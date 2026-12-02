// 대분류(종류) — 우리집 냉장고(fridge/)와 우리집 푸드(food/)가 같이 씀(sy 12/2 「푸드앱이랑 대분류는 연동해야지」)
// pantry.group 이 있으면 그걸, 없으면 이름·cat·place로 자동. frozen=냉동 칸에 있으면 냉동 섹션
export const FROZEN=[["❄️ 냉동 고기·생선","🥩"],["❄️ 만두·간편식","🥟"],["❄️ 냉동 채소·과일","🥦"],["❄️ 떡·빵·밥","🍞"],["❄️ 아이스크림·얼음","🍦"],["❄️ 냉동 기타","🧊"]];
export const GROUPS=[["반찬","🍱"],["남은 음식","⏰"],["고기·생선","🥩"],["채소","🥬"],["과일","🍎"],["계란·두부·유제품","🥚"],["양념·소스","🧂"],["음료","🧃"],["간식","🍬"],["기타","📦"],...FROZEN];
export const GKW=[["남은 음식",/남은|먹던|어제|배달|포장해/],["양념·소스",/간장|된장|고추장|쌈장|소스|케찹|케첩|마요|참기름|들기름|식초|물엿|올리고당|드레싱|잼|꿀|액젓|굴소스|맛술|미림|와사비|머스타드|고춧가루|다시다|양념/],
 ["반찬",/김치|깍두기|볶음|무침|나물|조림|장아찌|젓갈|피클|절임|전$|부침|진미채|멸치볶|콩자반|단무지/],["계란·두부·유제품",/우유|계란|달걀|메추리알|치즈|요거트|요구르트|버터|생크림|크림치즈|두부|유부/],
 ["음료",/음료|주스|콜라|사이다|탄산|맥주|두유|커피|아이스티|생수|식혜|에이드/],["과일",/사과|배$|귤|딸기|바나나|포도|키위|오렌지|감$|곶감|블루베리|토마토|수박|참외|복숭아|망고|자몽|레몬|체리|파인애플|샤인머스캣/],
 ["고기·생선",/고기|돼지|소고기|한우|닭|삼겹|목살|앞다리|등심|안심|갈비|불고기|다짐육|생선|고등어|연어|새우|오징어|낙지|문어|조개|굴$|홍합|명태|동태|대구|갈치|조기|햄|소시지|베이컨|어묵|맛살/],
 ["채소",/양파|파$|대파|쪽파|마늘|생강|감자|고구마|당근|배추|양배추|무$|시금치|상추|깻잎|버섯|애호박|호박|오이|고추|피망|파프리카|브로콜리|콩나물|숙주|미나리|부추|가지|비트|샐러드|양상추|청경채/]];
// 냉동식품도 섹션별로(sy 12/2): 냉동 칸(place freezer)에 있는 건 냉동 섹션으로
export function frozenOf(x){const n=String(x.name||"");if(x.snack||/아이스|얼음|빙수|뽕따|하드|콘$|바$|셔벗|젤라또/.test(n))return"❄️ 아이스크림·얼음";
 if(/떡|빵|베이글|식빵|밥$|햇반|누룽지|가래떡|떡국/.test(n))return"❄️ 떡·빵·밥";
 if(/만두|피자|볶음밥|돈까스|돈가스|너겟|핫도그|치킨|간편|동그랑땡|함박|튀김|감자튀김|떡볶이|탕수육|교자/.test(n))return"❄️ 만두·간편식";
 for(const[g,re]of GKW){if(g==="고기·생선"&&re.test(n))return"❄️ 냉동 고기·생선";if((g==="채소"||g==="과일")&&re.test(n))return"❄️ 냉동 채소·과일"}return"❄️ 냉동 기타"}
export function groupOf(x,frozen=x.place==="freezer"){if(x.group==="유제품·계란")return"계란·두부·유제품";if(x.group&&GROUPS.some(g=>g[0]===x.group))return x.group;const n=String(x.name||"");if(frozen)return frozenOf(x);
 if(/남은|먹던/.test(n))return"남은 음식";if(x.place==="sauce")return"양념·소스";if(x.cat==="반찬")return"반찬";if(x.snack)return x.kind==="음료"?"음료":"간식";
 for(const[g,re]of GKW)if(re.test(n))return g;return"기타"}
// 종류 → 푸드 예전 cat(반찬/신선) 맞춤(AI 식단이 cat을 봄)
export const catFor=g=>g==="반찬"||g==="남은 음식"?"반찬":["고기·생선","채소","과일","계란·두부·유제품"].includes(g)?"신선":"";

// 칸 기본값(냉장고 앱 「칸 고치기」로 바꾸면 settings/fridge.layout)
export const DEF_LAYOUT={fridge:[{id:"m-tl",name:"왼쪽 선반 1칸",kind:"fridge",half:true},{id:"m-r1",name:"오른쪽 선반 1칸",kind:"fridge",half:true},{id:"m-s2",name:"왼쪽 선반 2칸",kind:"fridge",half:true},{id:"m-r2",name:"오른쪽 선반 2칸",kind:"fridge",half:true},{id:"m-s3",name:"왼쪽 선반 3칸",kind:"fridge",half:true},{id:"m-r3",name:"오른쪽 선반 3칸",kind:"fridge",half:true},{id:"m-fresh",name:"신선칸",kind:"fresh"},{id:"m-drink",name:"음료 칸",kind:"drink"},{id:"m-dl",name:"문짝 왼쪽",kind:"door",half:true},{id:"m-tr",name:"문짝 오른쪽",kind:"door",half:true},{id:"m-bl",name:"냉동 왼쪽 1칸",kind:"freezer",half:true},{id:"m-br",name:"냉동 오른쪽 1칸",kind:"freezer",half:true},{id:"m-bl2",name:"냉동 왼쪽 2칸",kind:"freezer",half:true},{id:"m-br2",name:"냉동 오른쪽 2칸",kind:"freezer",half:true},{id:"m-bl3",name:"냉동 왼쪽 3칸",kind:"freezer",half:true},{id:"m-br3",name:"냉동 오른쪽 3칸",kind:"freezer",half:true},{id:"m-fdl",name:"냉동 문짝 왼쪽",kind:"fdoor",half:true},{id:"m-fdr",name:"냉동 문짝 오른쪽",kind:"fdoor",half:true}],
 kim:[{id:"k-tl",name:"위 왼쪽",kind:"freezer",half:true},{id:"k-tr",name:"위 오른쪽",kind:"fridge",half:true},{id:"k-mid",name:"가운데 김치칸",kind:"kimchi"},{id:"k-bot",name:"아래 냉장",kind:"fridge"}],
 cab:[{id:"cab-top",name:"위 문 · 부식",kind:"storage"},{id:"store",name:"첫째 서랍 · 간식",kind:"snack"},{id:"cab-d2",name:"둘째 서랍",kind:"storage"}],
 sauce:[{id:"rack-1",name:"위 바구니",kind:"sauce"},{id:"rack-2",name:"아래 바구니",kind:"sauce"}]};
export const LAYOUT_NAME={fridge:"냉장고",kim:"김냉",cab:"간식장",sauce:"양념칸"};
// 칸 이름(📍): 「냉장고 왼쪽 선반 1칸」. layout = settings/fridge.layout (없으면 기본)
export function spotName(id,layout){if(!id)return"";const L=layout||{};for(const t in DEF_LAYOUT){const cs=Array.isArray(L[t])?L[t]:DEF_LAYOUT[t];const c=cs.find(c=>c.id===id);if(c)return LAYOUT_NAME[t]+" "+c.name}return""}
