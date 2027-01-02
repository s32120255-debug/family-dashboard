/* 🗺 함께 쓰는 세계 지도 — 세계사 지도(history/)와 세계 랜선 투어(heritage/)가 같이 써요 (엄마 12/3)
   쓰는 법: <script src="../shared/world.js"></script><script src="../shared/worldmap.js"></script>
     WorldMap.mount(el, {has:{'프랑스':3,'한국':5,...}, onPick:name=>{...}, onContinent:c=>{...}, unit:'곳', start:'전체'})
   - WorldMap.josa(이름,'이','가') → 받침에 맞는 조사
   - has: 내용이 있는 나라(호출하는 앱의 이름 그대로) → 개수. 띄어쓰기는 달라도 맞춰요(남아프리카 공화국 = 남아프리카공화국).
   - 대륙(유럽·아시아·아프리카·아메리카·오세아니아)을 먼저 고르고, 그 대륙 안에서 나라를 눌러요. 내용 있는 나라만 파랗고 눌려요.
   - 지도에 안 보일 만큼 작은 나라(바티칸·싱가포르 등)는 점으로, 그리고 지도 아래 나라 단추로도 고를 수 있어요.
   지도 모양: Natural Earth 1:110m(공공 데이터). 움직이는 효과 없이 차분하게. */
(function(){
const CONTS=['유럽','아시아','아프리카','아메리카','오세아니아'];
const VIEW={'전체':[-170,190,80,-57],'유럽':[-25,45,71,34],'아시아':[25,150,56,-11],'아프리카':[-20,55,38,-36],'아메리카':[-170,-30,73,-56],'오세아니아':[110,192,2,-48]};
/* 작은 나라: [위도, 경도, 대륙] */
const SMALL={'바티칸':[41.9,12.45,'유럽'],'산마리노':[43.94,12.46,'유럽'],'모나코':[43.74,7.42,'유럽'],'몰타':[35.9,14.51,'유럽'],'안도라':[42.51,1.52,'유럽'],'리히텐슈타인':[47.16,9.55,'유럽'],
 '싱가포르':[1.35,103.82,'아시아'],'바레인':[26.07,50.56,'아시아'],'몰디브':[3.2,73.22,'아시아'],
 '세이셸':[-4.68,55.49,'아프리카'],'모리셔스':[-20.35,57.55,'아프리카'],'코모로':[-11.7,43.25,'아프리카'],'카보베르데':[16.0,-24.0,'아프리카'],'상투메 프린시페':[0.19,6.61,'아프리카'],
 '바베이도스':[13.19,-59.54,'아메리카'],'그레나다':[12.11,-61.68,'아메리카'],'세인트루시아':[13.9,-60.98,'아메리카'],'도미니카 연방':[15.41,-61.37,'아메리카'],'앤티가 바부다':[17.06,-61.8,'아메리카'],'세인트키츠 네비스':[17.3,-62.7,'아메리카'],'세인트빈센트 그레나딘':[13.25,-61.2,'아메리카'],
 '팔라우':[7.5,134.6,'오세아니아'],'미크로네시아 연방':[6.9,158.2,'오세아니아'],'마셜 제도':[7.1,171.2,'오세아니아'],'나우루':[-0.52,166.93,'오세아니아'],'투발루':[-8.5,179.2,'오세아니아'],'사모아':[-13.76,-172.1,'오세아니아'],'통가':[-21.18,-175.2,'오세아니아'],'키리바시':[1.87,173.0,'오세아니아']};
const norm=s=>String(s||'').replace(/[\s·.]/g,'');
const my=lat=>-(180/Math.PI)*1.25*Math.log(Math.tan(Math.PI/4+0.4*Math.max(-80,Math.min(84,lat))*Math.PI/180));
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const CSS=`.wm{background:#fff;border:1.5px solid #d6dfee;border-radius:16px;padding:12px}
.wm .wmc{display:flex;flex-wrap:wrap;gap:6px}.wm .wmc button{flex:1;min-width:70px;border:1.5px solid #2f5fa3;background:#fff;color:#2f5fa3;border-radius:10px;padding:8px 4px;font:400 17px 'Do Hyeon',sans-serif;cursor:pointer}
.wm .wmc button.on{background:#2f5fa3;color:#fff}.wm svg{display:block;width:100%;height:auto;margin-top:10px;background:#eef4fb;border-radius:12px;touch-action:manipulation}
.wm path{stroke:#fff;stroke-width:.25;vector-effect:non-scaling-stroke}.wm path.has{fill:#7fa3d6;cursor:pointer}.wm path.no{fill:#dfe4ec}.wm path.far{fill:#eceff4}.wm path.has.far{fill:#c9d6ea}
.wm circle{fill:#2f5fa3;stroke:#fff;stroke-width:1;vector-effect:non-scaling-stroke;cursor:pointer}
.wm .wml{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.wm .wml button{border:1.5px solid #d6dfee;background:#fff;border-radius:999px;padding:5px 12px;font-size:16px;cursor:pointer;color:#1d2a44}
.wm .wml button b{color:#2f5fa3;font-weight:400;margin-left:4px}.wm .wmh{color:#5d6b85;font-size:15px;margin-top:8px}`;
function mount(el,o){o=o||{};const has={},orig={};Object.entries(o.has||{}).forEach(([k,v])=>{if(v){has[norm(k)]=(has[norm(k)]||0)+v;orig[norm(k)]=orig[norm(k)]||k}});
  const SH=(window.WORLD_SHAPES||[]),contOf={};SH.forEach(s=>contOf[norm(s[0])]=s[1]);Object.entries(SMALL).forEach(([k,v])=>contOf[norm(k)]=contOf[norm(k)]||v[2]);
  let cur=o.start&&VIEW[o.start]?o.start:'전체';
  if(!document.getElementById('wm-css')){const st=document.createElement('style');st.id='wm-css';st.textContent=CSS;document.head.appendChild(st)}
  function pick(n){if(cur==='전체'){const c=contOf[n];if(c){cur=c;draw();o.onContinent&&o.onContinent(cur);return}}if(has[n]&&o.onPick)o.onPick(orig[n])}
  function draw(){const [x0,x1,la0,la1]=VIEW[cur],y0=my(la0),y1=my(la1),w=x1-x0,h=y1-y0;
    const paths=SH.map(s=>{const n=norm(s[0]),far=cur!=='전체'&&s[1]!==cur;let d=s[2];
      if(cur==='오세아니아'&&n==='피지')d=d.replace(/-1(7\d|8\d)\.\d/g,m=>(360+parseFloat(m)).toFixed(1));
      return `<path class="${has[n]?'has':'no'}${far?' far':''}" data-n="${esc(n)}" d="${d}"><title>${esc(s[0])}</title></path>`}).join('');
    const r=Math.max(w,h)/110;
    const dots=Object.entries(SMALL).filter(([k,v])=>has[norm(k)]&&(cur==='전체'||v[2]===cur)).map(([k,v])=>{let x=v[1];if(cur==='오세아니아'&&x<-150)x+=360;return `<circle data-n="${esc(norm(k))}" cx="${x}" cy="${my(v[0]).toFixed(1)}" r="${r.toFixed(2)}"><title>${esc(k)}</title></circle>`}).join('');
    const list=Object.keys(has).filter(n=>cur==='전체'||contOf[n]===cur).sort((a,b)=>has[b]-has[a]);
    el.innerHTML=`<div class="wm"><div class="wmc">${['전체'].concat(CONTS).map(c=>`<button data-c="${c}" class="${c===cur?'on':''}">${c}</button>`).join('')}</div>
      <svg viewBox="${x0} ${y0.toFixed(1)} ${w} ${h.toFixed(1)}" preserveAspectRatio="xMidYMid meet">${paths}${dots}</svg>
      <div class="wmh">${cur==='전체'?'대륙을 골라요. 지도에서 대륙을 눌러도 돼요.':'파란 나라를 눌러요. 작은 나라는 아래 단추로도 골라요.'}</div>
      <div class="wml">${cur==='전체'?'':list.map(n=>`<button data-n="${esc(n)}">${esc(orig[n])}<b>${has[n]}${esc(o.unit||'')}</b></button>`).join('')}</div></div>`;
    el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{cur=b.dataset.c;draw();o.onContinent&&o.onContinent(cur)});
    el.querySelectorAll('[data-n]').forEach(b=>b.addEventListener('click',()=>pick(b.dataset.n)))}
  draw();return {show(c){if(VIEW[c]){cur=c;draw()}},get continent(){return cur}}}
const josa=(w,a,b)=>{const c=String(w).trim().slice(-1).charCodeAt(0)-0xAC00;return (c>=0&&c<11172&&c%28)?a:b};
window.WorldMap={mount,CONTS,norm,josa};
})();
