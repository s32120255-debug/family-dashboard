/* 🏋 드릴 문제 은행 · 3강 5형식. 2강 표시 문장(DR_S2) + 3강 문장. 형식은 표시에서 계산: O+OC → 5, IO → 4, O → 3, C → 2, 그 밖 1.
   S 주어 · V 동사 · O 목적어 · IO 간접목적어 · DO 직접목적어 · C 보어 · OC 목적격 보어 · M 수식어. 보기 첫 번째가 정답. */
window.LES=window.LES||{};
(function(){
const MORE=[
 'The sun|S / rises|V / in the east|M .','Leaves|S / fall|V / in autumn|M .','He|S / runs|V / every morning|M .','The guests|S / arrived|V / late|M .','My sister|S / smiled|V / at me|M .',
 'The pizza|S / smells|V / good|C .','You|S / look|V / great|C / today|M .','The music|S / sounds|V / loud|C .','My hands|S / feel|V / cold|C .','The room|S / got|V / dark|C .',
 'I|S / like|V / bananas|O .','Sam|S / kicked|V / the ball|O / hard|M .','We|S / need|V / some water|O .','She|S / plays|V / the piano|O / well|M .','They|S / built|V / a sandcastle|O / on the beach|M .',
 'Mom|S / made|V / me|IO / a sandwich|DO .','He|S / lent|V / me|IO / his umbrella|DO .','The waiter|S / brought|V / us|IO / menus|DO .','Mr. Lee|S / gave|V / the class|IO / homework|DO .',
 'The song|S / makes|V / me|O / happy|OC .','She|S / left|V / the door|O / open|OC .','We|S / call|V / him|O / Big Jim|OC .','The heat|S / made|V / the ice cream|O / soft|OC .','I|S / keep|V / my room|O / clean|OC .'];
const S=(window.DR_S2||[]).concat(MORE);
const parse=s=>s.replace(/ \.$/,'').split(' / ').map(t=>{const k=t.lastIndexOf('|');return {w:t.slice(0,k),g:t.slice(k+1)}});
const join=ws=>ws.map(x=>x.w).join(' ')+'.';
const form=ws=>{const g=ws.map(x=>x.g);return g.includes('OC')?5:g.includes('IO')?4:g.includes('O')?3:g.includes('C')?2:1};
const FW={1:'주어 + 동사뿐 (수식어는 안 셈)',2:'주어 = 보어',3:'목적어 하나 (주어 ≠ 목적어)',4:'~에게 + ~을, 목적어 둘',5:'목적어 = 목적격 보어'};
const NEAR={1:[2,3],2:[3,1],3:[2,4],4:[5,3],5:[4,3]};
const PREP={gave:'to',told:'to',showed:'to',sent:'to',teaches:'to',lent:'to',brought:'to',bought:'for',cooked:'for',made:'for'};
const A=[],B=[],C=[],E=[];
S.forEach(s=>{const ws=parse(s),f=form(ws);
  A.push({k:'몇 형식?',q:`"${join(ws)}" 는 몇 형식?`,o:[f+'형식',...NEAR[f].map(x=>x+'형식')],why:FW[f]});
  const core=ws.filter(x=>x.g!=='M');if(core.length<ws.length){const m=ws.filter(x=>x.g==='M');
    B.push({k:'뼈대 찾기',q:`"${join(ws)}" 에서 수식어를 빼면 남는 뼈대는?`,o:[join(core),join(core.slice(0,-1).length?core.slice(0,-1):core.concat(m)),join(core.concat(m).slice(1))].filter((x,i,a)=>a.indexOf(x)===i),why:`${m.map(x=>x.w).join(', ')} = 수식어 → ${f}형식`})}
  const v=ws.find(x=>x.g==='V');
  if(f===1)C.push({k:'자동사 · 타동사',q:`"${join(ws)}" 의 ${v.w}는?`,o:['자동사 (목적어 없이)','타동사 (목적어가 필요)'],why:'목적어 없이 문장이 돼요 → 자동사'});
  if(f===3)C.push({k:'자동사 · 타동사',q:`"${join(ws)}" 의 ${v.w}는?`,o:['타동사 (목적어가 필요)','자동사 (목적어 없이)'],why:`무엇을? → ${ws.find(x=>x.g==='O').w} → 타동사`});
  if(f===4&&PREP[v.w]){const mm=ws.filter(x=>x.g==='M').map(x=>' '+x.w).join(''),s0=ws.find(x=>x.g==='S').w,io=ws.find(x=>x.g==='IO').w,dobj=ws.find(x=>x.g==='DO').w,p=PREP[v.w],q=p==='to'?'for':'to';
    E.push({k:'4형식 → 3형식',q:`"${join(ws)}" 를 3형식으로 바꾸면?`,o:[`${s0} ${v.w} ${dobj} ${p} ${io}${mm}.`,`${s0} ${v.w} ${dobj} ${q} ${io}${mm}.`,`${s0} ${v.w} ${p} ${io} ${dobj}${mm}.`],why:`${v.w} → ${p} + 사람, 물건(직접목적어)이 먼저`})}});
const H=[
 {k:'개념',q:'형식은 무엇을 보고 정하나요?',o:['동사 (뒤에 무엇이 오는지)','주어','수식어'],why:'동사가 뒤에 올 것을 정해요'},
 {k:'개념',q:'형식을 셀 때 빼는 것은?',o:['수식어','목적어','보어'],why:'수식어는 뼈대가 아니에요'},
 {k:'개념',q:'1형식의 뼈대는?',o:['S + V','S + V + C','S + V + O'],why:'주어 + 동사'},
 {k:'개념',q:'2형식의 뼈대는?',o:['S + V + C','S + V + O','S + V'],why:'주어 + 동사 + 보어'},
 {k:'개념',q:'3형식의 뼈대는?',o:['S + V + O','S + V + C','S + V + IO + DO'],why:'주어 + 동사 + 목적어'},
 {k:'개념',q:'4형식의 뼈대는?',o:['S + V + IO + DO','S + V + O + OC','S + V + O'],why:'~에게 + ~을'},
 {k:'개념',q:'5형식의 뼈대는?',o:['S + V + O + OC','S + V + IO + DO','S + V + C'],why:'목적어 = 목적격 보어'},
 {k:'개념',q:'감각동사가 <b>아닌</b> 것은?',o:['give','look','smell'],why:'give는 수여동사'},
 {k:'개념',q:'수여동사는?',o:['send','taste','sleep'],why:'~에게 ~을 보내다'},
 {k:'빈칸',q:'"The cookie tastes ___." 빈칸은?',o:['sweet','sweetly'],why:'보어 자리 → 형용사'},
 {k:'빈칸',q:'"You look ___." 빈칸은?',o:['happy','happily'],why:'you = happy → 형용사'},
 {k:'빈칸',q:'"This blanket feels ___." 빈칸은?',o:['soft','softly'],why:'blanket = soft → 형용사'},
 {k:'개념',q:'4형식을 3형식으로 바꿀 때 buy · make · cook 뒤에 쓰는 전치사는?',o:['for','to','of'],why:'~을 위해 해 주는 동사 → for'},
 {k:'개념',q:'4형식을 3형식으로 바꿀 때 give · send · show 뒤에 쓰는 전치사는?',o:['to','for','of'],why:'건네주는 동사 → to'}];
LES[3]&&(LES[3].DR=H.concat(A,B,C,E));
})();
