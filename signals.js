"use strict";
const TEAL='#8af6c5',LAV='#d49bff',ORANGE='#ff9455',WINE='#ff6178';
const glyphNames={shadeVoice:'ГОЛОС · E',bell:'КОЛОКОЛ',tap:'УДАР K',antenna:'МАЯК',sailors:'СМЕНА',grate:'ЛОВУШКА',tank:'СБРОС · E',knot:'НИТЬ',note:'E',mirror:'ХОР',crack:'РЫВОК',socket:'РЕЛЕ',flame:'ИСКРА',path:'',heart:'ЯРОСТЬ · Q',stove:'ОГОНЬ',door:'АРКА · E',flag:'',tower:'ВЫШКА · E',dock:'ПРИЧАЛ',cargo:'ГРУЗ',prism:'ЗЕРКАЛО · E',shade:'ТЕНЬ',ward:'СВЕТ',altar:'АЛТАРЬ',soul:'ДУША · E',seal:'ПЕЧАТЬ',string:'СТРУНА'};
function dye(a){
 switch(a.glyph){
 case 'tap':return a.hot?WINE:ice;
 case 'stove':case 'flame':case 'heart':return ORANGE;
 case 'tank':return a.cd?soft:ice;
 case 'knot':case 'sailors':return a.pinned?WINE:TEAL;
 case 'string':return GUNS[a.g][5];
 case 'dock':return a.docked?TEAL:soft;
 case 'mirror':case 'note':return LAV;
 case 'tower':return a.value<.32?WINE:ice;
 case 'shade':return S.front.sun<1.6?gold:'#a9a7f9';
 case 'ward':case 'door':case 'path':case 'crack':case 'antenna':return ice;
 default:return gold
 }
}
function frontFloor(){
 let m=S.front,z=m.z,t=S.time,n=S.n,lead=hintNode();
 if(n===17||n===23){
  let a=n===23?pos(115,-151):z[0];
  for(let b of z){let col=b.done||n===23&&a.done?gold:ice+'a0';
   let aa=proj(a.x,a.z),bb=proj(b.x,b.z);
   stroke([aa.x,aa.y,bb.x,bb.y],ink,9);stroke([aa.x,aa.y,bb.x,bb.y],col,3);
   let k=(t*.96)%1;ellipse(aa.x+(bb.x-aa.x)*k,aa.y+(bb.y-aa.y)*k,4,3,cream);a=b
  }
  if(n===23){let q=proj(z[3].x,-164);ellipse(q.x,q.y,29,17,ink,gold,2);crest(q.x,q.y,.52,gold)}
 }
 if(n===26)for(let i=0;i<m.trail.length;i+=4){let point=m.trail[i],a=proj(point.x,point.z);ellipse(a.x,a.y,9,4,WINE+(i<21?'bc':'59'))}
 if(n===22){
  let q=proj(m.ferry,168);tr(q.x,q.y,q.k);
  ellipse(0,0,124,27,ink+'80');
  poly([-127,-5,96,-5,124,3,94,19,-102,19],'#684431',gold,2);
  poly([-127,-5,-92,-25,92,-25,124,3,-102,5],'#243549',gold,1.4);
  for(let dx of [-87,-22,43]){rect(dx,-22,48,22,'#744a2c');edge(dx,-22,48,22,gold)}
  for(let dx of [-96,91]){line(dx,-4,dx,-39,gold,4);glow(dx,-39,26,TEAL);ellipse(dx,-39,4,7,TEAL)}
  pop()
 }
 for(let a of z){
  if(a.done&&a.glyph!=='path'&&a.glyph!=='crack')continue;
  if(n===16&&a.glyph==='flame'&&m.cargo)continue;
  let c=dye(a),q=proj(a.x,a.z),selected=lead===a||n===13&&a===firstMark();
  if(n===13){let b=pos(LENGTH-a.x,a.z);oval(b,a.r,c+'bd',c+'24',2);if(selected){let other=proj(b.x,b.z);line(q.x,q.y,other.x,other.y,c+'80',1.8)}}
  let shade=a.glyph==='shade',ward=a.glyph==='ward',r=a.r;
  oval(a,r,c+(a.done?'63':selected?'fe':'b0'),shade?'#070821d6':c+(ward?'30':selected?'29':'13'),selected||ward?2.45:1.55);
  if(selected||shade||ward){oval(a,r-7,c+'77',null,1);tr(q.x,q.y,q.k,.527,t*.6);for(let i=0;i<4;i++){let b=i*PI/2;arc(0,0,r+5,b,b+.34,cream,2.1)}pop()}
  if(a.glyph==='grate'||a.glyph==='crack'){
   tr(q.x,q.y,q.k,.52);
   if(a.glyph==='grate')for(let i=-4;i<=4;i++){let dy=17*i,w=Math.sqrt(84**2-dy*dy);line(-w,dy,w,dy,ink,10);line(-w,dy-2,w,dy-2,gold+'c0',2)}
   else for(let i=0;i<8;i++){tr(0,0,1,1,i*.79);stroke([0,0,27,-4,43,9,70,-2],a.done?ink:ice,3);pop()}
   pop()
  }
  if(n===10)for(let e of S.enemies)if(e.type==='v'){let h=proj(e.x,e.z);stroke([q.x,q.y-28,(q.x+h.x)/2,q.y-62+8*Math.sin(t*4),h.x,h.y-65],TEAL+'97',2)}
 }
 for(let a of m.drop){let q=proj(a.x,a.z);glow(q.x,q.y,23,ORANGE);poly([q.x-8,q.y,q.x,q.y-15,q.x+7,q.y,q.x,q.y+4],gold,ORANGE,2)}
 if(n===24&&m.warn){let alpha=clamp(1.25-m.sun,0,1);g.save();g.globalAlpha*=alpha*.42;rect(-8,105,1296,487,grad(0,105,0,592,'#fff69700','#ffce68','#ff7a0e00'));g.restore()}
}
function markActor(a){
 let c=dye(a),q=proj(a.x,a.z),n=S.n,t=S.time,m=S.front,selected=hintNode()===a;
 if((a.done&&a.glyph!=='prism')||n===16&&a.glyph==='flame'&&m.cargo||q.x< -114||q.x>1393)return;
 let trigger=a.glyph,caption=glyphNames[trigger],h=49;
 tr(q.x,q.y,q.k);
 let metal='#334154',brass='#a37045',base='#141b29',phase=.5+.5*Math.sin(4*t+a.id);
 function stand(w=32){ellipse(0,1,w+7,10,'#040713ad');poly([-w,-6,-w*.69,-17,w*.69,-17,w,-6,w*.8,3,-w*.8,3],base,c,1.2);rect(-w*.71,-10,w*1.41,4,brass)}
 if(trigger==='door'||trigger==='antenna'||trigger==='seal'){
  h=trigger==='door'?123:83;stand(38);arch(0,0,72,h,ink+'a0',brass,5);arch(0,-4,60,h-12,c+'36',c,2);glow(0,-h*.43,56,c,.51);
  if(trigger==='antenna')for(let i=0;i<3;i++)arc(0,-74,15+8*i,-2.36,-.77,c,2);
  crest(0,-h*.44,.65,cream)
 }else if(trigger==='bell'||trigger==='note'){
  stand(28);h=79;tr(0,-9,1,1,Math.sin(t*2+a.id)*.09);line(0,-56,0,-68,c,4);
  poly([-26,-13,-18,-21,-14,-47,-8,-57,8,-57,14,-47,18,-21,26,-13],grad(-24,0,24,0,'#3b2420',c,brass,'#432a17'),ink,3);
  ellipse(0,-13,27,6,base,c,2);ellipse(0,-8,6,6,c);pop();
  if(trigger==='note')caption=ROM[a.id]+'  ·  E'
 }else if(trigger==='tap'||trigger==='prism'){
  stand(30);h=71;rect(-9,-42,18,33,metal);ellipse(0,-38,30,30,ink,c,4);
  if(trigger==='tap'){for(let i=0;i<5;i++){tr(0,-38,1,1,i*TAU/5);line(0,0,0,-29,c,3);pop()}ellipse(0,-38,9,9,brass,cream,1.5);caption=a.hot?'ЖАР':'УДАР · K'}
  else{text(DIR[a.turn],0,-39,35,cream,'center');caption=a.done?'':ROM[a.id]+'  ·  E'}
 }else if(trigger==='sailors'){
  h=82;for(let i=-1;i<=1;i++){tr(i*28,-3+Math.sin(7*t+i)*2);
   for(let j of [-7,7])rect(j-3,-20,7,20,base);
   poly([-13,-41,-8,-50,8,-50,13,-41,10,-16,-10,-16],i===0?metal:'#875a37',ink,2.2);ellipse(0,-52,10,11,ink,c,2);line(-7,-51,7,-51,c,3);pop()}
  caption=(a.pinned?'E  ·  ':'')+'СМЕНА '+ROM[a.id]
 }else if(trigger==='tower'||trigger==='socket'||trigger==='tank'||trigger==='string'){
  h=trigger==='tower'?139:trigger==='string'?102:83;stand(31);
  for(let d of [-1,1]){poly([d*27,-10,d*19,-h+16,d*11,-h+11,d*13,-10],metal,ink,2);line(d*24,-16,d*15,-h+17,c,2)}
  arch(0,-7,31,h-18,base,brass,3);rect(-5,-h+29,10,h-47,c);glow(0,-h+21,37,c,.6);ellipse(0,-h+15,12,12,base,c,2.3);
  if(trigger==='string'){text(a.g+1,0,-h+15,15,cream,'center');caption='№ '+(a.g+1);bar(-35,-h-9,70,6,a.hp/a.max,c);h+=11}
  if(trigger==='tank'&&a.cd)caption='СБРОС · '+Math.ceil(a.cd)
 }else if(trigger==='flag'){
  h=73;ellipse(0,0,24,7,ink+'8a');line(0,0,0,-70,cream,3);let d=m.wind<0?1:-1;
  poly([0,-66,d*24,-68+phase*6,d*64,-55+phase*7,d*32,-48+phase*6,0,-39],WINE,cream,1.3);ellipse(0,-72,4,4,c)
 }else if(trigger==='cargo'){
  stand(27);h=55;rect(-24,-47,48,40,'#895737');edge(-24,-47,48,40,gold);line(-22,-45,22,-9,gold,3);line(22,-45,-22,-9,gold,3);caption='ГРУЗ '+ROM[a.id-3]
 }else if(trigger==='stove'||trigger==='flame'){
  stand(22);h=62;poly([-12,-8,-21,-33,21,-33,12,-8],metal,gold,2);glow(0,-38,48,c);
  for(let i=-1;i<=1;i++){let f=Math.sin(8*t+i*3);poly([i*9-8,-34,i*9+f*5,-52+f*11,i*9+8,-34],i===0?cream:ORANGE)}
 }else if(trigger==='path'||trigger==='grate'||trigger==='crack'||trigger==='dock'||trigger==='ward'||trigger==='shade'){
  h=17;
  if(trigger==='path'){ellipse(0,0,19,10,ink,c,2);text(a.id+1,0,-1,12,c,'center')}
  if(trigger==='dock')caption=ROM[a.id]+(a.docked?'  ·  E':'  ·  ПРИЧАЛ')
 }else{
  stand(26);h=66;let rise=-39+phase*5;glow(0,rise,44,c);poly([0,rise-22,17,rise,0,rise+22,-17,rise],base,c,2.3);crest(0,rise,.42,c)
 }
 if(caption){
  text('',0,0,12,cream);let w=g.measureText(caption).width+14;
  rect(-w/2,-h-22,w,20,ink+'e3');text(caption,0,-h-12,12,selected?cream:c,'center')
 }
 if(a.value>0&&a.value<=1&&!a.done)bar(-38,6,76,5,a.value,c);
 if(selected){let top=-h-31-5*phase;poly([-9,top-5,0,top+3,9,top-5],cream,ink,1.3)}
 pop()
}
function frontOver(){
 duelGlow();
 let m=S.front,n=S.n,t=S.time,q=proj(p.x,p.z);
 if(m.shadow){let s=proj(m.shadow.x,m.shadow.z);g.save();g.globalAlpha*=n===13?.42:.52;knight({...p,face:-p.face},s.x,s.y,s.k,t);g.restore();oval(m.shadow,46,n===13?ice:WINE,null,2);text(n===13?'ОТРАЖЕНИЕ':'СЛЕД',s.x,s.y-155,11,n===13?ice:WINE,'center')}
 for(let a of m.echoes){let k=proj(a.x,a.z);glow(k.x,k.y-74,75,LAV,.62);crest(k.x,k.y-73,1.08,LAV);arc(k.x,k.y-73,45,-PI/2,-PI/2+TAU*(1-a.t/1.04),cream,2)}
 if(m.cargo||m.load>=0||m.chips>0){let s=m.cargo?'ИСКРА':m.chips?'ДУШИ  '+m.chips+'/2':'ГРУЗ '+ROM[m.load];
  rect(q.x-45,q.y-179,90,20,ink+'db');text(s,q.x,q.y-169,12,gold,'center')}
 if(m.lock&&S.boss){let b=proj(S.boss.x,S.boss.z);ellipse(b.x,b.y-95,89,116,'#cc83ff30',LAV,2.4);text('ЩИТ',b.x,b.y-223,13,cream,'center')}
 if(n===3)for(let a of S.enemies)if(!a.lead&&a.hp>0){let b=proj(a.x,a.z);ellipse(b.x,b.y-46,a.r*1.48,a.r*2.08,'#96cfff16',ice+'73',1.2)}
}
function orderTitle(){
 if(S.gate)return 'Иди в светящиеся врата';
 let m=S.front,n=S.n;
 if(m.lock)return ['Ударь по колоколу','Запусти охлаждение','Развей эхо','Шагни в арку','Затми свет','Свяжи печати'][S.c]+'  •  '+m.duel.queue.length;
 if(n===12)return 'Шум  '+Math.round(m.noise*100)+'%  /  клинок гасит эхо';
 if(n===11&&S.done<3)return 'Такт  '+(S.done+1)+'   /   '+SCORE[S.done].map((k,i)=>i===m.ix?'['+ROM[k]+']':ROM[k]).join('   ');
 if(n===21)return 'Вышка  '+Math.ceil(m.z[0].value*100)+'%   /   E — ремонт';
 if(n===24&&S.boss?.hp>0)return 'Вспышка через '+m.sun.toFixed(1)+' c';
 if(n===7&&!S.done)return 'Ковчег  '+Math.round(S.objects[0].value*100)+'%   /   угли '+m.embers.toFixed(1);
 if(S.done>=S.goal&&S.goal)return 'Отбей натиск';
 return S.order[1]+(S.goal?'   '+S.done+'/'+S.goal:'')
}
function orderAdvice(){
 let m=S.front,n=S.n,a=hintNode();
 if(m.lock)return duelBrief();
 if(n===2&&m.z[0].done&&S.done<S.goal)return 'Разбей три столба • 1 или 2, затем огонь';
 if(n===3)return 'Целься в золотого вожака. Остальные под щитом.';
 if(n===16&&m.cargo)return 'Донеси искру до светящегося реле. Рывок роняет искру.';
 if(n===17&&m.lost)return 'Линия прервана. Вернись к последнему огню.';
 if(n===18&&!S.done)return p.rage>=99.99?'В центр моста, затем Q • разморозь сердце':'Ищи огонь жаровен. Он наполняет шкалу ярости.';
 if(n===22&&m.load!==-1)return 'Причал '+ROM[m.load]+' • дождись зелёного сигнала и нажми E';
 if(n===23&&!S.gate&&S.done<4)return 'Зеркало '+ROM[S.done]+' • нажимай E до направления '+DIR[RAY[S.done]];
 if(n===27&&m.chips===2)return 'Неси обе души к золотому алтарю на середине моста';
 if(n===27&&a?.glyph==='soul')return 'Стая пала. Нажми E у недостающих душ.';
 if(n===28&&a)return 'Струна № '+(a.g+1)+' • нажми '+(a.g+1)+' и стреляй в неё с близкой дистанции';
 if(S.boss?.hp>0||S.done<S.goal||[12,21,25,26].includes(n))return S.order[2];
 if(S.s===4&&!S.boss)return 'Убери свиту • Tab покажет приём хранителя';
 return ''
}
function dispatchBook(){
 shade();panel(207,96,866,514);crest(271,156,.95,gold);
 label('ПОЛЕВОЙ ПРИКАЗ   /   '+(S.n+1)+' ИЗ 30',319,156,14);
 text(cfg[0],266,223,45,cream,'left','serif');
 line(266,267,1014,267,gold+'66',1);
 let y=block(S.front.lock?duelBrief():S.order[2],266,311,739,22,ice,1.35,'ui');
 y=block(S.front.lock?'Щит не принимает урон. Метка над целью и стрелка у края экрана показывают, куда идти. Сбей щит, пока хранитель готовится к следующему удару.':S.order[3],266,y+18,739,19,cream,1.42,'light');
 text(S.mem?'WASD — полёт, Пробел — рывок. После каждого пролёта — сохранение.':S.early?'Выполни цель и уходи. Зачищать мост не нужно.':'Выполни приказ и отбей все атаки.',266,493,17,gold,'left','light');
 button(265,527,330,51,'Назад в бой   /   Tab',()=>setMode('play'),true)
}
function orderBadge(){
 let m=S.front;
 label('TAB   •   ПРИКАЗ',1240,110,11,ice,'right');
 if(p.rally>0&&p.hp<p.max){rect(100,127,254,26,ink+'de');text('ОТВЕТ  '+p.rally.toFixed(1)+' c  •  F или третья K',110,140,13,TEAL)}
 else if(p.rallyCD>0&&p.hp<p.max){rect(100,127,209,26,ink+'c8');text('Ответ доступен через '+p.rallyCD.toFixed(1)+' с',110,140,13,soft)}
 text('БРОНЯ   '+Math.ceil(p.shield)+' / '+p.armor,374,88,11,ice,'right','ui');
 if(S.n===24&&m.warn)text('В ТЕНЬ',640,184,22,gold,'center')
}

function duelGlow(){
 let m=S.front,a=sealNode(),q=m.duel?.beam;
 if(m.lock&&a){
  let b=proj(a.x,a.z);g.save();g.globalCompositeOperation='lighter';glow(b.x,b.y-68,66,'#fecc65',.51);g.restore();
  let bob=5*Math.cos(S.time*6);tr(b.x,b.y-168+bob);
  poly([-22,-18,0,-8,22,-18,0,6],gold,ink,2);pop();
  if(q){let a1=proj(q.ox,q.oz),a2=proj(q.x,q.z);line(a1.x,a1.y,a2.x,a2.y,WINE+'72',57);oval(q,151,WINE,WINE+'51',2)}
 }
 for(let e of S.enemies)if(e.charged&&!e.appear&&e.hp>0){
  let h=proj(e.x,e.z);let x=h.x+e.r*.95,y=h.y-e.r*3.35-45;
  poly([x,y-9,x+9,y,x,y+9,x-9,y],ink,WINE,1.8);
  line(x,y-5,x,y+2,cream,1.5);ellipse(x,y+5,1.3,1.3,cream)
 }
}
