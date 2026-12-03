/* 계단영어 2 (엄마 12/3): 내신식 문법 문제 만들기.
   스피드영어 66단계 문장 생성기(window.TALK)에서 맞는 문장을 받아, 단계 문법에 맞춰 한 곳만 틀리게 바꿔요.
   문제 모양: 어법(틀린 문장 고르기, 5지선다) · 고쳐 쓰기(밑줄 한 낱말) · 배열(낱말 순서) */
(function(G){
'use strict';
function mk(TALK,TC){
  const EN=TC.EN,IRV=TC.IRV;
  // ---- 동사 모양 사전 ----
  const XV='play eat drink see make have go come get take give read write run swim sing dance like love want need know think feel look watch listen walk talk study clean cook wash open close help call visit live work stay start finish stop enjoy learn teach buy sell send build draw fly ride sleep wake sit stand wait carry catch climb jump kick throw find lose forget remember try use wear bring leave meet move pay put say tell speak show win begin break choose cut drive fall feed fight grow hear hide hit hold keep lend let lie mean ring rise sew shake shine shoot shut sink spend steal stick swing tear understand wear wet arrive cry laugh smile hope plan decide practice brush fix paint plant pick pull push rain snow shout smell taste touch travel turn worry'.split(' ');
  const BASE=new Set([...TC.VP.map(v=>v.e.split(' ')[0]),...Object.keys(IRV),...XV].filter(v=>/^[a-z]+$/.test(v)&&v!=='be'));
  const F={s3:{},past:{},pp:{},ing:{}},R={s3:{},past:{},pp:{},ing:{}};
  // 불규칙 (talk-core가 모르는 것까지): 원형: [과거, p.p.]
  const IRX={fight:['fought','fought'],hit:['hit','hit'],lend:['lent','lent'],let:['let','let'],mean:['meant','meant'],ring:['rang','rung'],rise:['rose','risen'],shake:['shook','shaken'],shoot:['shot','shot'],shut:['shut','shut'],sink:['sank','sunk'],steal:['stole','stolen'],stick:['stuck','stuck'],swing:['swung','swung'],tear:['tore','torn'],cut:['cut','cut'],put:['put','put'],set:['set','set'],hurt:['hurt','hurt'],quit:['quit','quit'],cost:['cost','cost'],read:['read','read'],begin:['began','begun'],break:['broke','broken'],choose:['chose','chosen'],drive:['drove','driven'],fall:['fell','fallen'],feed:['fed','fed'],grow:['grew','grown'],hear:['heard','heard'],hide:['hid','hidden'],hold:['held','held'],keep:['kept','kept'],lie:['lay','lain'],sew:['sewed','sewn'],shine:['shone','shone'],spend:['spent','spent'],understand:['understood','understood'],win:['won','won'],wake:['woke','woken'],sell:['sold','sold'],send:['sent','sent'],build:['built','built'],draw:['drew','drawn'],fly:['flew','flown'],ride:['rode','ridden'],catch:['caught','caught'],throw:['threw','thrown'],find:['found','found'],lose:['lost','lost'],forget:['forgot','forgotten'],bring:['brought','brought'],leave:['left','left'],meet:['met','met'],pay:['paid','paid'],say:['said','said'],tell:['told','told'],speak:['spoke','spoken'],show:['showed','shown'],sit:['sat','sat'],stand:['stood','stood'],sleep:['slept','slept'],teach:['taught','taught'],buy:['bought','bought'],think:['thought','thought'],feel:['felt','felt'],run:['ran','run'],swim:['swam','swum'],sing:['sang','sung'],come:['came','come'],get:['got','gotten'],take:['took','taken'],give:['gave','given'],write:['wrote','written'],know:['knew','known'],wear:['wore','worn'],go:['went','gone'],eat:['ate','eaten'],drink:['drank','drunk'],see:['saw','seen'],make:['made','made'],have:['had','had'],do:['did','done']};
  BASE.forEach(b=>{['s3','past','pp','ing'].forEach(k=>{let f;try{f=EN[k](b)}catch(e){f=null}if(IRX[b]&&(k==='past'||k==='pp'))f=IRX[b][k==='past'?0:1];if(f&&f!==b){F[k][b]=f;if(!R[k][f])R[k][f]=b}})});
  const SAMEPAST=new Set(Object.keys(IRX).filter(b=>IRX[b][0]===b));
  const ADJV=new Set('open clean close dry empty free clear warm cool wet tidy slow quiet fix'.split(' '));
  const isPast=w=>!!R.past[w],isPP=w=>!!R.pp[w],isS3=w=>!!R.s3[w]&&!['is','has','does','was'].includes(w);
  // ---- 낱말 나누기 ----
  const split=s=>String(s).trim().split(/\s+/);
  const core=t=>t.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g,'');
  const low=t=>core(t).toLowerCase();
  const swap=(t,w)=>{const c=core(t),i=t.indexOf(c);const W=c[0]&&c[0]===c[0].toUpperCase()&&c[0]!==c[0].toLowerCase()?w[0].toUpperCase()+w.slice(1):w;return t.slice(0,i)+W+t.slice(i+c.length)};
  const PERSON=new Set('friend friends boy boys girl girls teacher teachers man men woman women student students people children child kid kids doctor nurse player players singer baby who someone anyone everyone'.split(' '));
  const COLL=/\b(team|family|class|police|staff|group|audience|crowd|news|sheep|fish|deer)\b/i;
  const MODAL=new Set(['can','will','should','must','may','might','could','would','did','does','do',"don't","doesn't","didn't","can't","won't","shouldn't","couldn't","wouldn't","mustn't",'to',"let's"]);
  const W={be:'주어에 맞는 be동사: I는 am, 하나(he·she·it·이름)는 is, you·여럿은 are (과거는 was / were)',
    s3:'주어가 하나(he·she·it·이름)이고 지금 일이면 동사에 -s를 붙여요',
    dodoes:'주어가 하나(he·she·it·이름)면 does / doesn\'t, 아니면 do / don\'t',
    has:'주어가 하나(he·she·it·이름)면 has, 아니면 have',
    aux:'to · 조동사(can·will·should·must) · do/does/did 뒤에는 동사원형',
    past:'yesterday · last · ago가 있으면 과거형',
    an:'모음 소리(a·e·i·o·u) 앞은 an, 아니면 a',
    this:'하나면 this · that, 여럿이면 these · those',
    pron:'주어 자리는 I·he·she·we·they, 목적어 자리는 me·him·her·us·them, ~의는 my·his·their',
    cmp:'비교급은 -er 또는 more 하나만 써요 (more taller ✗)',
    sup:'최상급은 -est 또는 most 하나만 써요 (most tallest ✗)',
    qty:'셀 수 있는 것은 many · a few, 셀 수 없는 것은 much · a little',
    ing:'be + -ing가 "~하고 있어"예요',
    pass:'수동태는 be + 과거분사(p.p.)',
    perf:'have / has 뒤에는 과거분사(p.p.)',
    ger:'문장 맨 앞 주어 자리에는 -ing(동명사)나 to부정사',
    enjoy:'enjoy · finish · keep 뒤에는 -ing',
    emo:'감정을 일으키는 것(영화·책·이야기)은 -ing (boring), 느끼는 사람은 -ed (bored)',
    tag:'부가의문문: be동사 문장은 be동사로, 일반동사 문장은 do · does · did로',
    part:'스스로 ~하고 있는 것은 -ing, ~된 것은 p.p. (a sleeping baby, a broken window)',
    where:'장소 뒤에 완전한 문장이 이어지면 where',
    refl:'주어와 같은 사람을 다시 가리키면 -self (myself · herself …)',
    rel:'사람 뒤에는 who, 사물·동물 뒤에는 which',
    exc:'What a + 형용사 + 명사! / How + 형용사 + 주어 + 동사!'};
  // ---- 틀리게 바꾸기: 후보 {i(낱말 자리), to, why, k} ----
  function cands(toks,st){const L=toks.map(low),out=[],add=(i,to,k)=>{if(to&&to!==L[i])out.push({i,to,why:W[k],k})};
    const sent=L.join(' ');const subj0=L[0];
    // be
    L.forEach((w,i)=>{if(COLL.test(sent))return;const prev=L.slice(Math.max(0,i-3),i).join(' ');
      if(/\b(if|wish|as if)\b/.test(prev)&&w==='were')return;
      if(w==='am')add(i,'is','be');else if(w==='is')add(i,'are','be');else if(w==='are')add(i,'is','be');
      else if(w==='was')add(i,'were','be');else if(w==='were'&&st<58)add(i,'was','be');});
    // do/does/has
    L.forEach((w,i)=>{if(COLL.test(sent))return;
      if(i===0&&/^(don't|doesn't)$/.test(w)&&!/\?$/.test(toks[toks.length-1]))return;if(w==="doesn't")add(i,"don't",'dodoes');else if(w==="don't")add(i,"doesn't",'dodoes');
      else if(w==='does')add(i,'do','dodoes');else if(w==='do'&&i===0&&!(L[1]==='not'&&!/\?$/.test(toks[toks.length-1])))add(i,'does','dodoes');
      else if(w==='has'&&i>0)add(i,'have','has');else if(w==='have'&&i>0&&/^(i|you|we|they)$/.test(L[i-1]))add(i,'has','has');});
    // 3인칭 -s: 처음 나오는 -s 동사 하나
    if(!COLL.test(sent)){const i=L.findIndex((w,j)=>j>0&&j<5&&isS3(w)&&!/,$/.test(toks[j-1])&&!MODAL.has(L[j-1])&&!['the','a','an','my','his','her','your','their','our','some','many','two','three'].includes(L[j-1]));if(i>0&&!SAMEPAST.has(R.s3[L[i]]))add(i,R.s3[L[i]],'s3')}
    // 조동사·to·did 뒤 동사원형 → 과거형 / -s
    L.forEach((w,i)=>{if(!MODAL.has(w))return;let j=i+1;if(L[j]==='not')j++;
      if(i===0||/^(do|does|did|can|will|should|could|would|may|must)$/.test(w)&&/\?$/.test(toks[toks.length-1]))for(let k=i+1;k<Math.min(L.length,i+4);k++){if(BASE.has(L[k])){j=k;break}}
      const v=L[j];if(!v||!BASE.has(v))return;if(w==='to'&&!(i>0&&/^(want|wants|wanted|decide|decided|decides|hope|hopes|hoped|plan|plans|planned|need|needs|needed|going|have|has|had|like|likes|liked|try|tries|tried|learn|learned|used|how|what|where|enough|forget|forgot|remember|remembered|promise|promised|tell|told|ask|asked)$/.test(L[i-1])||/^(too|in order)$/.test(L[i-2]||'')))return;
      add(j,F.past[v]&&F.past[v]!==v?F.past[v]:F.s3[v],'aux')});
    // 과거 낱말이 있으면 과거형 → 원형
    if(/\b(yesterday|last|ago)\b/.test(sent)&&!/\b(will|going)\b/.test(sent)){const i=L.findIndex((w,j)=>j>0&&j<5&&isPast(w)&&!MODAL.has(L[j-1])&&!['was','were','is','are','been','be','had','has','have'].includes(L[j-1]));if(i>0)add(i,R.past[L[i]],'past')}
    // a / an
    L.forEach((w,i)=>{const n=L[i+1];if(!n)return;if(w==='a')add(i,'an','an');else if(w==='an')add(i,'a','an')});
    // this/these
    L.forEach((w,i)=>{if(w==='these')add(i,'this','this');else if(w==='those')add(i,'that','this');else if(w==='this'&&L[i+1]&&!/^(is|was|morning|afternoon|evening|week|year|month|time)$/.test(L[i+1]))add(i,'these','this')});
    // 대명사
    L.forEach((w,i)=>{const P0={i:'me',he:'him',she:'her',we:'us',they:'them'},P1={him:'he',them:'they',me:'I',us:'we'},P2={my:'me',his:'him',their:'them'};
      if(i===0&&P0[w])add(i,P0[w],'pron');else if(i>0&&P1[w]&&!/^(than|as|let)$/.test(L[i-1]))add(i,P1[w],'pron');else if(i>0&&P2[w])add(i,P2[w],'pron')});
    // 비교 · 최상
    L.forEach((w,i)=>{if(L[i+1]==='than'&&/er$/.test(w)&&L[i-1]!=='more'&&!/^(other|rather|never|ever|under|over|after|better|later)$/.test(w)&&w.length>3)add(i,'more '+w,'cmp');
      if(w==='better'&&L[i+1]==='than')add(i,'more better','cmp');
      if(L[i-1]==='the'&&/est$/.test(w)&&w.length>4)add(i,'most '+w,'sup')});
    // 수량
    L.forEach((w,i)=>{if(w==='many')add(i,'much','qty');else if(w==='much'&&L[i-1]!=='very'&&L[i-1]!=='so'&&L[i-1]!=='too'&&L[i-1]!=='how'&&L[i+1]&&!/^(than|better|more)$/.test(L[i+1]))add(i,'many','qty')});
    // be + -ing → be + 원형
    L.forEach((w,i)=>{if(st>=21&&/^(am|is|are|was|were|be|been)$/.test(L[i-1]||'')&&!/^(hobby|job|dream|goal|plan|favorite|wish)$/.test(L[i-2]||'')&&R.ing[w]&&!/^(interesting|exciting|boring|amazing|surprising|tiring)$/.test(w))add(i,R.ing[w],'ing')});
    // 수동 · 완료: p.p. → 원형 / 과거형
    L.forEach((w,i)=>{const p=L[i-1]||'';if(/^(was|were|is|are|be|been)$/.test(p)&&isPP(w)&&!R.ing[w]&&(L[i+1]==='by'||st===46)){const b=R.pp[w];if(b&&b!==w&&!ADJV.has(b))add(i,b,'pass')}
      if(/^(have|has|had|ever|never|already|just)$/.test(p)&&isPP(w)&&st>=47&&!/^(got|gotten|learnt|learned|dreamt|burnt)$/.test(w)){const b=R.pp[w],pa=F.past[b];if(ADJV.has(b))return;if(pa&&pa!==w)add(i,pa,'perf');else if(b&&b!==w)add(i,b,'perf')}});
    // 동명사 주어 · enjoy -ing
    if(R.ing[L[0]]&&/\b(is|was)\b/.test(sent))add(0,R.ing[L[0]],'ger');
    L.forEach((w,i)=>{if(/^(enjoy|enjoys|enjoyed|finish|finished|finishes|keep|keeps|kept|mind|practice|practiced)$/.test(w)&&R.ing[L[i+1]||''])add(i+1,'to '+R.ing[L[i+1]],'enjoy')});
    // 재귀
    L.forEach((w,i)=>{const M={myself:'me',himself:'him',herself:'her',themselves:'them',yourself:'you',ourselves:'us'};if(M[w]&&i>1)add(i,M[w],'refl')});
    // 관계사
    L.forEach((w,i)=>{if(i<2)return;const p=L[i-1];if(w==='who'&&PERSON.has(p))add(i,'which','rel');else if(w==='which'&&p&&!PERSON.has(p)&&/^[a-z]+$/.test(p)&&!/^(of|in|on|at|to|for|with|from|by)$/.test(p))add(i,'who','rel')});
    // 감정 -ing → -ed (물건·일이 주어)
    L.forEach((w,i)=>{const M={boring:'bored',exciting:'excited',interesting:'interested',surprising:'surprised',amazing:'amazed',tiring:'tired',shocking:'shocked',confusing:'confused',disappointing:'disappointed'};if(M[w]&&/^(is|was|are|were|very|so|really|too)$/.test(L[i-1]||'')&&!/^(i|you|he|she|we|they)$/.test(L[0])&&!/\b(class|team|group|audience|crowd|people|children|students|everyone|kids|fans|players)\b/.test(L.slice(0,i).join(' ')))add(i,M[w],'emo')});
    // 부가의문문
    {const n=toks.length;if(n>=3&&/\?$/.test(toks[n-1])&&/,$/.test(toks[n-3])){const x=L[n-2],T={"isn't":"doesn't","aren't":"don't","wasn't":"didn't","weren't":"didn't","doesn't":"isn't","don't":"aren't","didn't":"wasn't",is:'does',are:'do',was:'did',does:'is',do:'are',did:'was'};if(T[x])add(n-2,T[x],'tag')}}
    // 분사: a/the + -ing + 명사 → p.p.
    L.forEach((w,i)=>{if(st===48&&/^(a|an|the)$/.test(L[i-1]||'')&&R.ing[w]&&L[i+1]&&/^[a-z]+$/.test(L[i+1])){const b=R.ing[w],pp=F.pp[b];if(pp&&pp!==w)add(i,pp,'part')}});
    // 관계부사 where → which
    L.forEach((w,i)=>{if(w==='where'&&i>1&&/^(park|house|school|town|city|room|restaurant|place|store|library|village|country|beach|museum|hospital|street|shop|cafe|zoo|classroom|playground|island|building|farm|hotel|station)$/.test(L[i-1]))add(i,'which','where')});
    // 감탄문
    if(L[0]==='what'&&L[1]==='a'&&/!$/.test(toks[toks.length-1]))add(0,'how','exc');
    if(L[0]==='how'&&/!$/.test(toks[toks.length-1])&&!BASE.has(L[1]))add(0,'what','exc');
    return out}
  // 단계마다 먼저 쓰는 틀린 꼴
  const PREF={1:['be'],2:['an','be'],3:['this','be'],4:['be'],5:['be'],6:['be'],7:['dodoes','pron'],8:['s3'],9:['be','s3'],10:['pron'],11:['dodoes'],12:['aux','dodoes'],13:['aux','past'],14:['aux','be','past','dodoes'],15:['aux','be','dodoes'],16:['be','aux','dodoes'],17:['s3','be'],18:['be','s3'],19:['s3','past'],20:['be'],21:['ing','be'],22:['aux'],23:['aux','be'],24:['aux'],25:['aux','has'],26:['qty'],27:['cmp'],28:['sup'],29:['exc'],30:['ing','be'],
    32:['aux'],33:['refl'],34:['aux'],31:['tag'],35:['ger','enjoy'],36:['emo'],48:['part'],51:['where'],38:['aux','s3'],41:['aux'],43:['aux'],44:['aux','be'],46:['pass','be'],47:['perf'],49:['rel','s3'],50:['rel'],55:['perf'],56:['perf','ing'],57:['perf','aux'],58:['aux']};
  // ---- 문장 받기 ----
  const FUNC=new Set("the a an this that these those he she it we they you my his her its our their your there here what where when who why how which whose is are am was were do does did don't doesn't didn't isn't aren't wasn't weren't can can't will won't should could would may must have has had let's not never always usually sometimes often both either neither if although because without whenever whatever whoever however some any many much no yes one each every all most".split(' '));
  const PROPER=/^(Tom|Mina|Jake|Yuna|Ben|Sora|Coco|Max|Toby|Leo|Amy|Kevin|Emma|Lucy|Sam|Mr|Mrs|Ms|Korea|Korean|Seoul|Busan|Jeju|Canada|Japan|China|Russia|America|France|Spain|Italy|Germany|India|Brazil|Mexico|Egypt|Vietnam|Australia|England|London|Paris|Tokyo|New|Mount|Hallasan|Everest|English|Chinese|Japanese|French|Spanish|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|June|July|August|September|October|November|December|Christmas|Chuseok|Halloween|Earth|Mars|Moon|Sun)$/;
  const TIMEX=/\b(today|now|yesterday|tomorrow|tonight|every (day|morning|night|week|weekend|sunday|monday|saturday)|after school|after lunch|after dinner|last (night|week|weekend|year|month|sunday|monday|friday|saturday|summer|winter)|next (week|year|month|weekend|sunday|monday)|this (morning|afternoon|evening|week|weekend)|on (sundays|mondays|weekends|saturdays|fridays|sunday|monday|saturday|friday)|in the (morning|afternoon|evening)|at night|at (seven|eight|nine|ten|six|five|noon))$/i;
  const STG=TALK.STAGES;
  const formsOf=st=>{const S=STG[st-1];if(!S)return [];const s=new Set();S.blk.flat().forEach(f=>s.add(f));return [...s].filter(f=>f!=='_contr')};
  const OWN={};{const seen=new Set();STG.forEach((S,i)=>{OWN[i+1]=[];S.blk.flat().forEach(f=>{if(!seen.has(f)){seen.add(f);if(f!=='_contr')OWN[i+1].push(f)}})})}
  function sent(st,rnd,lv){const fs=OWN[st].length?OWN[st]:formsOf(st);for(let g=0;g<30;g++){const f=fs[Math.floor(rnd()*fs.length)];const seed=Math.floor(rnd()*4e9)>>>0;let it=null;try{it=TALK.make([lv||1,f,seed,f].join('.'))}catch(e){}
      if(it&&it.en&&it.ko&&!/[,;:]\s*$/.test(it.en)&&split(it.en).length>=3&&split(it.en).length<=14)return Object.assign({f,seed},it)}return null}
  function wrongOf(it,st,rnd){const toks=split(it.en);const cs=cands(toks,st);if(!cs.length)return null;const pref=PREF[st]||[];
    let pool=cs.filter(c=>pref.includes(c.k));if(!pool.length)pool=cs;const c=pool[Math.floor(rnd()*pool.length)];
    const wt=toks.slice();wt[c.i]=swap(toks[c.i],c.to);const wen=wt.join(' ');if(wen===it.en)return null;
    return {en:wen,i:c.i,n:String(c.to).split(' ').length,right:core(toks[c.i]),wrong:core(wt[c.i]),why:c.why,k:c.k}}
  const rng=s=>{s=s>>>0||1;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
  // ---- 문제 만들기 ----
  function q(type,st,seed,lv){const rnd=rng(seed);
    for(let g=0;g<20;g++){
      if(type==='pick'){const base=sent(st,rnd,lv);if(!base)continue;const w=wrongOf(base,st,rnd);if(!w)continue;const ok=[];let n=0;
        while(ok.length<4&&n++<40){const s=sent(st,rnd,lv);if(s&&s.en!==base.en&&!ok.some(o=>o.en===s.en)&&s.en.length<=70)ok.push(s)}if(ok.length<4)continue;
        const at=Math.floor(rnd()*5),o=ok.map(x=>x.en);o.splice(at,0,w.en);return {t:'pick',st,seed,o,a:at,right:base.en,ko:base.ko,why:w.why,fix:[w.wrong,w.right]}}
      if(type==='fix'){const base=sent(st,rnd,lv);if(!base)continue;const w=wrongOf(base,st,rnd);if(!w)continue;return {t:'fix',st,seed,en:w.en,i:w.i,n:w.n,a:w.right,ko:base.ko,right:base.en,why:w.why}}
      if(type==='order'){const base=sent(st,rnd,lv);if(!base)continue;const toks=split(base.en);if(toks.length<4||toks.length>11)continue;
        const tiles=toks.map((t,i)=>i===toks.length-1?t.replace(/[.?!]+$/,''):t);const end=(toks[toks.length-1].match(/[.?!]+$/)||['.'])[0];
        const words=tiles.map((t,i)=>i===0&&!/^(I|I'm|I'll|I've|I'd)$/.test(t)&&!/^[A-Z][a-z]+$/.test(t)?t:t);
        // 첫 낱말 대문자를 소문자로(이름·I는 그대로)
        // 첫 낱말은 흔한 낱말(관사·대명사·의문사·조동사·동사 …)일 때만 소문자로, 이름·나라는 그대로
        const c0=core(words[0]),lw=c0.toLowerCase();const t0=words.slice();
        if(lw!=='i'&&!/^i'/.test(lw)&&!PROPER.test(c0.replace(/'s$/,'')))t0[0]=t0[0][0].toLowerCase()+t0[0].slice(1);
        // 정답이 여럿인 배열: 끝 시간말을 앞으로, A and B 바꾸기
        const J=a=>a.join(' ');const alts=[J(t0)];
        const m=J(t0).match(TIMEX);if(m){const head=J(t0).slice(0,m.index).trim(),tm=m[0].trim();if(head)alts.push(tm+' '+head)}
        const ab=J(t0).match(/\b(both )?([A-Za-z']+) and ([A-Za-z']+)\b/);if(ab&&/^[A-Z]/.test(ab[2])&&/^[A-Z]/.test(ab[3]))alts.push(J(t0).replace(ab[0],(ab[1]||'')+ab[3]+' and '+ab[2]));
        const sh=t0.map((w,i)=>({w,i}));for(let k=sh.length-1;k>0;k--){const j=Math.floor(rnd()*(k+1));[sh[k],sh[j]]=[sh[j],sh[k]]}
        if(sh.every((x,k)=>x.i===k))continue;return {t:'order',st,seed,tiles:sh.map(x=>x.w),ans:t0,alts,end,ko:base.ko,right:base.en}}
    }return null}
  return {q,sent,wrongOf,cands,split,core,BASE,OWN,rng}}
G.EN2GEN=mk;
})(typeof window!=='undefined'?window:globalThis);
