/* 🏋 드릴 문제 은행 · 5강 준동사. 덩어리 " / " 로 나누고 표시: V 서술어(진짜 동사) · tn to부정사 명사처럼 · ta 형용사처럼 · td 부사처럼 · g 동명사 · pr 현재분사 · pp 과거분사.
   보기 첫 번째가 정답(화면에서 섞음). */
window.LES=window.LES||{};
(function(){
const NM={tn:'to부정사 · 명사처럼 (~하는 것)',ta:'to부정사 · 형용사처럼 (~할)',td:'to부정사 · 부사처럼 (~하기 위해)',g:'동명사 (~하기)',pr:'현재분사 (~하는)',pp:'과거분사 (~된)'};
const NEAR={tn:['ta','td'],ta:['td','tn'],td:['tn','ta'],g:['pr','tn'],pr:['g','pp'],pp:['pr','g']};
const WHY={tn:'주어 · 목적어 · 보어 자리 → 명사처럼',ta:'앞의 명사를 꾸밈 → 형용사처럼',td:'왜? 목적을 알려 줌 → 부사처럼',g:'-ing가 「~하기」로 주어 · 목적어 자리 → 동명사',pr:'-ing가 명사를 꾸밈 → 현재분사',pp:'「~된 · 당한」 모양이 명사를 꾸밈 → 과거분사'};
const S=[
 'I / want|V / to eat|tn / pizza .','She / likes|V / to dance|tn .','We / decided|V / to stay|tn / home .','To read|tn / is|V / fun .','My dream / is|V / to fly|tn / a plane .','He / hopes|V / to win|tn .',
 'I / have|V / homework / to do|ta .','There / is|V / no time / to waste|ta .','I / bought|V / a book / to read|ta / on the bus .','He / has|V / many friends / to help|ta / him .','We / need|V / water / to drink|ta .','Seoul / has|V / many places / to visit|ta .',
 'He / went|V / to the store / to buy|td / bread .','I / study|V / hard / to pass|td / the test .','She / got up|V / early / to catch|td / the bus .','We / ran|V / to see|td / the parade .','Tom / saved|V / money / to buy|td / a bike .','They / came|V / to help|td / us .',
 'Swimming|g / is|V / good exercise .','I / enjoy|V / reading|g / comics .','He / finished|V / cleaning|g / his room .','She / stopped|V / crying|g .','Walking|g / in the rain / is|V / fun .','I / love|V / baking|g / cookies .',
 'I / saw|V / a sleeping|pr / baby .','The crying|pr / boy / found|V / his mom .','We / watched|V / the rising|pr / sun .','A barking|pr / dog / woke|V / me up .','There / is|V / a smiling|pr / girl / in the photo .',
 'He / fixed|V / the broken|pp / chair .','I / found|V / a lost|pp / cat .','She / ate|V / a boiled|pp / egg .','The stolen|pp / bike / was|V / red .','We / washed|V / the used|pp / cups .','He / opened|V / the closed|pp / door .'];
const parse=s=>s.replace(/ \.$/,'').split(' / ').map(t=>{const k=t.lastIndexOf('|');return k<0?{w:t,g:''}:{w:t.slice(0,k),g:t.slice(k+1)}});
const txt=(ws,u)=>ws.map((x,i)=>i===u?`<u>${x.w}</u>`:x.w).join(' ')+'.';
const A=[],B=[];
S.forEach((s,k)=>{const ws=parse(s),v=ws.findIndex(x=>x.g==='V'),u=ws.findIndex(x=>x.g&&x.g!=='V');const g=ws[u].g;
  A.push({k:'준동사 찾기',q:`"${txt(ws,u)}" 밑줄은?`,o:[NM[g],...NEAR[g].map(x=>NM[x])],why:`${ws[u].w}: ${WHY[g]}`});
  const oth=ws.filter((x,i)=>i!==v&&i!==u&&x.w.length>1);B.push({k:'진짜 동사',q:`"${txt(ws,-1)}" 에서 서술어(진짜 동사)는?`,o:[ws[v].w,ws[u].w,...(oth.length?[oth[k%oth.length].w]:[])],why:`${ws[v].w} = 서술어. ${ws[u].w}는 준동사라 서술어가 아니에요`})});
const H=[
 {k:'모양',q:'동사원형은?',o:['write','writes','wrote'],why:'아무것도 안 붙은 처음 모양'},
 {k:'모양',q:'동사원형은?',o:['make','making','made'],why:'아무것도 안 붙은 처음 모양'},
 {k:'모양',q:'to부정사는?',o:['to sing','to singing','sings'],why:'to + 동사원형'},
 {k:'모양',q:'to부정사는?',o:['to go','to went','going to'],why:'to + 동사원형'},
 {k:'개념',q:'준동사가 할 수 <b>없는</b> 일은?',o:['서술어','주어','목적어'],why:'준동사는 서술어가 아니에요'},
 {k:'개념',q:'「~하기 위해」 뜻의 to부정사는?',o:['부사처럼','명사처럼','형용사처럼'],why:'목적 → 부사처럼'},
 {k:'개념',q:'명사를 뒤에서 꾸미는 to부정사 뜻은?',o:['~할','~하기 위해','~된'],why:'형용사처럼'},
 {k:'개념',q:'과거분사를 줄여 부르는 말은?',o:['p.p.','-ing','to'],why:'past participle'},
 {k:'뜻',q:'"a running boy" 의 뜻은?',o:['달리는 소년','달려진 소년','달리기 위한 소년'],why:'-ing → 하는 쪽'},
 {k:'뜻',q:'"a broken toy" 의 뜻은?',o:['고장 난 장난감','고장 내는 장난감','고장 낼 장난감'],why:'p.p. → 당한 쪽'},
 {k:'뜻',q:'"a boring class" 의 뜻은?',o:['지루하게 하는 수업','지루해진 수업','지루할 수업'],why:'-ing → 하는 쪽'},
 {k:'뜻',q:'"a bored student" 의 뜻은?',o:['지루해진 학생','지루하게 하는 학생','지루하기 위한 학생'],why:'p.p. → 당한(느끼는) 쪽'},
 {k:'빈칸',q:'"I enjoy ___ songs." (노래 부르기를 즐긴다) 빈칸은?',o:['singing','sang','sings'],why:'목적어 자리 → 동명사'},
 {k:'빈칸',q:'"a ___ window" (깨진 창문) 빈칸은?',o:['broken','breaking','breaks'],why:'당한 쪽 → p.p.'}];
LES[5]&&(LES[5].DR=H.concat(A,B));
})();
