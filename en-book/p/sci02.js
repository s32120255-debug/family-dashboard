/* 영어 그림책 견본: 과학 02 중력과 마찰력. 문장은 ../club-en/data.js 에서 가져와요. 그림은 직접 그린 SVG예요. */
(function(){
const B='#2f5fa3',G='#2f8a5a',O='#b5762b',OF='#f4c07a',K='#5d6b85',INK='#1d2a44';
const lab=(x,y,t,c,s)=>`<text x="${x}" y="${y}" font-family="Georgia,serif" font-size="${s||22}" fill="${c||B}" text-anchor="middle">${t}</text>`;
const arr=(x1,y1,x2,y2,c,dash)=>{const a=Math.atan2(y2-y1,x2-x1),h=14,p=(t)=>`${x2-h*Math.cos(a+t)},${y2-h*Math.sin(a+t)}`;return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c||B}" stroke-width="4" ${dash?'stroke-dasharray="8 8"':''} stroke-linecap="round"/><polyline points="${p(.5)} ${x2},${y2} ${p(-.5)}" fill="none" stroke="${c||B}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`};
const ground=(y)=>`<line x1="20" y1="${y}" x2="380" y2="${y}" stroke="${G}" stroke-width="3"/><path d="M40 ${y+18} l14 -10 M120 ${y+22} l14 -10 M220 ${y+16} l14 -10 M310 ${y+22} l14 -10" stroke="${G}" stroke-width="2" opacity=".5"/>`;
const kid=(x,y,lean)=>{const l=lean||0;return `<g transform="translate(${x},${y}) rotate(${l})" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"><circle cx="0" cy="-92" r="16" fill="#fff"/><line x1="0" y1="-76" x2="0" y2="-34"/><line x1="0" y1="-64" x2="-22" y2="-44"/><line x1="0" y1="-64" x2="22" y2="-44"/><line x1="0" y1="-34" x2="-16" y2="0"/><line x1="0" y1="-34" x2="16" y2="0"/></g>`};
const ball=(x,y,r,op)=>`<g opacity="${op||1}"><circle cx="${x}" cy="${y}" r="${r||26}" fill="${OF}" stroke="${O}" stroke-width="3"/><path d="M${x-20} ${y-6} q20 12 40 0" fill="none" stroke="${O}" stroke-width="2"/></g>`;
const svg=(b)=>`<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
const P={
forces:{c:'두 힘이 날마다 우리를 도와요',s:svg(ground(320)+kid(200,320)+arr(200,150,200,210,B)+lab(270,190,'gravity')+arr(240,340,170,340,G)+lab(205,375,'friction',G))},
fall:{c:'공은 땅으로 떨어져요',s:svg(`<circle cx="200" cy="560" r="300" fill="#e2f3ea" stroke="${G}" stroke-width="3"/>`+ball(200,80,30)+arr(200,128,200,220,B,1)+lab(262,185,'gravity')+lab(200,350,'the Earth',G,24))},
jump:{c:'뛰어도 다시 내려와요',s:svg(ground(330)+kid(200,250)+arr(130,290,130,190,K)+arr(270,190,270,290,B)+lab(130,175,'up',K)+lab(272,318,'down'))},
moon:{c:'달은 지구 둘레를 돌아요',s:svg(`<circle cx="200" cy="200" r="60" fill="#e2f3ea" stroke="${G}" stroke-width="3"/><ellipse cx="200" cy="200" rx="160" ry="120" fill="none" stroke="${K}" stroke-width="2" stroke-dasharray="6 8"/><circle cx="345" cy="150" r="20" fill="#eef1f6" stroke="${K}" stroke-width="3"/>`+arr(325,158,270,180,B)+lab(200,208,'Earth',G,20)+lab(345,112,'Moon',K,20)+lab(285,215,'gravity',B,18))},
roll:{c:'굴러가던 공이 점점 멈춰요',s:svg(ground(300)+ball(80,274,26,.25)+ball(190,274,26,.5)+ball(280,274,26)+`<path d="M20 266 h30 M30 282 h24" stroke="${K}" stroke-width="2"/>`+arr(330,330,250,330,G)+lab(290,368,'friction',G)+lab(200,150,'slows down → stops',B,22))},
shoe:{c:'신발 바닥이 땅을 붙잡아요',s:svg(ground(290)+`<path d="M110 290 L110 220 Q110 200 140 200 L200 200 Q230 200 250 230 L300 250 Q320 260 320 290 Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M115 290 l10 -10 l10 10 l10 -10 l10 10 l10 -10 l10 10 l10 -10 l10 10 l10 -10 l10 10 l10 -10 l10 10 l10 -10 l10 10 l10 -10 l10 10 l10 -10 l10 10 l10 -10 l10 10" fill="none" stroke="${O}" stroke-width="2"/>`+arr(290,330,200,330,G)+lab(245,368,'friction',G))},
ice:{c:'얼음 위에서는 미끄러워요',s:svg(`<rect x="20" y="300" width="360" height="40" rx="6" fill="#dbeaf7" stroke="#7fa6cf" stroke-width="3"/>`+kid(200,300,-22)+`<path d="M100 260 h40 M90 280 h40" stroke="${K}" stroke-width="2"/>`+lab(200,380,'ice',K)+lab(200,120,'slip!',B,26))},
cup:{c:'손이 컵을 붙잡아 들어요',s:svg(`<path d="M150 150 L170 330 L250 330 L270 150 Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M270 190 q50 10 30 70 q-10 20 -36 18" fill="none" stroke="${INK}" stroke-width="4"/>`+[0,1,2,3].map(i=>`<ellipse cx="148" cy="${190+i*28}" rx="24" ry="12" fill="${OF}" stroke="${O}" stroke-width="3"/>`).join('')+arr(100,300,100,200,B)+lab(100,345,'pick up')+lab(330,120,'friction',G))},
box:{c:'무거운 상자는 밀기 힘들어요',s:svg(ground(320)+`<rect x="200" y="200" width="150" height="120" fill="#f3e3cf" stroke="${O}" stroke-width="4"/><path d="M200 200 L350 320 M350 200 L200 320" stroke="${O}" stroke-width="2" opacity=".4"/>`+kid(130,320,18)+lab(275,180,'heavy',O,24)+arr(330,345,230,345,G)+lab(280,385,'more friction',G,20))},
bike:{c:'자전거도 안전하게 멈춰요',s:svg(ground(320)+`<g fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><circle cx="120" cy="270" r="50"/><circle cx="290" cy="270" r="50"/><path d="M120 270 L180 200 L270 200 L290 270 M180 200 L205 270 L270 200 M205 270 L120 270 M180 200 l-10 -24 h28 M270 200 l-6 -30 h26"/></g>`+arr(360,355,290,355,G)+lab(325,392,'stop',G))}
};
window.EB={id:'sci02',
 pics:P,
 picOf:['forces','forces','forces','forces','fall','fall','fall','fall','jump','jump','moon','roll','roll','roll','shoe','shoe','ice','cup','box','box','bike','bike','bike','forces'],
 words:[
  {w:'gravity',sy:['GRAV','i','ty'],ko:'중력',s:5},
  {w:'friction',sy:['FRIC','tion'],ko:'마찰력',s:12},
  {w:'force',sy:['FORCE'],ko:'힘',s:1},
  {w:'pull',sy:['PULL'],ko:'끌어당기다',s:5},
  {w:'slip',sy:['SLIP'],ko:'미끄러지다',s:17},
  {w:'heavy',sy:['HEAV','y'],ko:'무거운',s:19},
  {w:'annoying',sy:['an','NOY','ing'],ko:'귀찮은',s:21},
  {w:'safely',sy:['SAFE','ly'],ko:'안전하게',s:23}],
 match:{gravity:'gravity',friction:'friction',force:'force',forces:'force',pull:'pull',pulls:'pull',slip:'slip',heavy:'heavy',annoying:'annoying',safely:'safely'},
 qs:[
  {q:'What is this text about?',o:['Two forces that help us','How to ride a bike','The Moon and the stars'],a:0,r:'첫 문장과 마지막 문장이 모두 중력과 마찰력(두 힘) 이야기예요.',s:[1,24]},
  {q:'What does gravity do?',o:['It stops a rolling ball.','It pulls things toward the Earth.','It makes things hot.'],a:1,r:'"Gravity pulls things toward the Earth." 굴러가는 공을 멈추는 건 마찰력이에요.',s:[5]},
  {q:'True or False? "On ice, people slip easily."',o:['True','False','The text does not say.'],a:0,r:'"On ice, people slip easily." 글에 그대로 나와요.',s:[17]},
  {q:'Why can we walk?',o:['Because the Earth is big.','Because of ice.','Because of friction.'],a:2,r:'"We can walk because of friction." 신발이 미끄러지지 않아서 걸을 수 있어요.',s:[16]},
  {q:'Why does the Moon go around the Earth?',o:['Because of gravity.','Because of friction.','Because the Moon is heavy.'],a:0,r:'"The Moon goes around the Earth because of gravity."',s:[11]}]
};
})();
