const ID=EB.id,PS=EB.sents?{t:EB.title,s:EB.sents.map(x=>[x.en,x.gl,x.ko])}:CE.P[ID];const plain=m=>m.replace(/[A-Z]\{([^}]*)\}/g,'$1');
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FN=new Set('a an the and but or of to for on in at by with toward around we they it us you he she i is are was were am be do does did can could will these this that those their its when so if there would should our your my his her them from into than as while because without even just has have had'.split(' '));
function chunks(m){if(m.includes(' / '))return m.split(' / ');const re=/([A-Z])\{([^}]*)\}/g;const out=[];let last=0,r;while((r=re.exec(m))){const gap=m.slice(last,r.index);const mm=gap.match(/^([,.!?;:"]*)([\s\S]*)$/);if(out.length&&mm[1])out[out.length-1]+=mm[1];const pre=mm[2].trim();out.push((pre?pre+' ':'')+r[2]);last=re.lastIndex}if(out.length)out[out.length-1]+=m.slice(last).trim();return out}
function mark(t,last){const toks=t.match(/[A-Za-z']+|[^A-Za-z']+/g)||[];return toks.map((k,j)=>{if(/^[A-Za-z']/.test(k))return FN.has(k.toLowerCase())?esc(k):'<span class="st">'+esc(k)+'</span>';let p=esc(k);if(/,/.test(k))p=p.replace(',',',<span class="ar">↗</span>');if(last&&j===toks.length-1&&/[.!?]/.test(k))p=p.replace(/([.!?])/,'$1<span class="ar">↘</span>');return p}).join('')}
const sentHtml=m=>{const cs=chunks(m);return cs.map((c,i)=>mark(c,i===cs.length-1)).join('<span class="sl"> / </span>')};
const no=ID.replace(/\D/g,'');const sub=ID.startsWith('sci')?'과학':'역사';
const hd=(t)=>'<div class="hd"><span class="no">'+sub+' '+no+'</span><h1>'+esc(t)+'</h1><span class="k">영어 그림책</span></div>';
const ans=new URLSearchParams(location.search).get('ans');
const picKeys=EB.sents?['s1','s7','s11','s17']:['fall','moon','roll','bike'];
let h='';
if(!ans){
h+='<div class="page">'+hd(PS.t)+'<div class="two"><div class="pics">'+picKeys.map(k=>'<figure>'+EB.pics[k].s+'<figcaption>'+esc(EB.pics[k].c)+'</figcaption></figure>').join('')+'</div><div class="txt">'+
 PS.s.map((s,i)=>'<div><span class="n">'+(i+1)+'</span>'+sentHtml(s[0])+'</div>').join('')+
 '<div class="legend">/ 덩어리로 끊어 읽어요 · <b>진한 낱말</b>은 세게 · ↗ 올려 · ↘ 내려 읽어요</div></div></div><div class="foot">영어 그림책 · '+sub+' '+no+'</div></div>';
h+='<div class="page">'+hd('단어와 문제')+'<h2>① 단어 — 뜻을 써 보아요</h2><table class="w">'+EB.words.map(w=>'<tr><td class="en">'+esc(w.w)+'</td><td class="en sy">'+w.sy.map(x=>x===x.toUpperCase()?'<b>'+esc(x.toLowerCase())+'</b>':esc(x)).join(' · ')+'</td><td>뜻: <span class="blank"></span></td><td style="font-size:9pt;color:#5d6b85">'+w.s+'번 문장</td></tr>').join('')+'</table>'+
 '<h2>② Reading Check</h2>'+EB.qs.map((q,i)=>'<div class="q">'+(i+1)+'. '+esc(q.q)+'<div class="o">'+q.o.map((o,j)=>'('+'abc'[j]+') '+esc(o)).join('<br>')+'</div></div>').join('')+
 '<div class="note">③ 소리 내어 두 번 읽어요. 두 번째가 더 매끄러우면 □에 표시해요. &nbsp; 첫 번째 □ &nbsp; 두 번째 □</div><div class="foot">영어 그림책 · '+sub+' '+no+'</div></div>';
}else{
h+='<div class="page">'+hd(PS.t+' — 정답과 풀이')+'<h2>① 단어</h2><p class="ko">'+EB.words.map(w=>'<span class="en">'+esc(w.w)+'</span> '+esc(w.ko)).join(' · ')+'</p>'+
 '<h2>② Reading Check</h2>'+EB.qs.map((q,i)=>'<p class="ko">'+(i+1)+'. ('+'abc'[q.a]+') <span class="en">'+esc(q.o[q.a])+'</span> — '+esc(q.r)+'</p>').join('')+
 '<h2>우리말 풀이</h2><div class="ko">'+PS.s.map((s,i)=>(i+1)+'. '+esc(s[2])).join('<br>')+'</div><div class="foot">영어 그림책 정답지 · '+sub+' '+no+'</div></div>';
}
document.body.insertAdjacentHTML("beforeend",h);
