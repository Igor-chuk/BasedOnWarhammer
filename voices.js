"use strict";
// Lira is a playable character, not a cutscene. Three short passages in
// each chapter unlock the keeper. Pages persist independently of combat.
const VOYAGES=[
 ['Крылья порта','Я заберу тех, кого колокол ещё не назвал.','Собирай голоса клавишей E. Подведи их к столбу света.',
  ['Затопленная улица','Все трое ещё на связи. Найду их по голосам.','flock',[1,6,8]],
  ['Устаревший адрес','Мы переехали. Машины всё ещё ищут нас дома.','drift',[8,2,7,4]],
  ['Список пассажиров','Последнее имя — моё. Вычеркни его, Вандер.','rescue',[2,7,0,6,5]]],
 ['Две печи','Город питают две печи. Они должны работать вместе.','Набери искру у печи нужного цвета. Отнеси её к гнезду.',
  ['Уголь и соль','Ты слышишь этот треск? У ламп внутри тоже есть сердце.','fuel',[5,3,7]],
  ['Реверс','Песочные часы перевёрнуты. Верни течение вспять.','reverse',[3,8,2]],
  ['Отлив','Помнишь бумажные кораблики? Мы пускали их здесь.','tide',[1,6,2,7]]],
 ['Отражённый хор','Теперь меня слышно в двух местах сразу.','Поставь тень клавишей E на одном конце нити. Коснись второго.',
  ['Левый голос','Сначала я слышала только маму.','duet',[1,8,4,0,5,6]],
  ['Правый голос','Потом услышала себя. Только маленькую.','counter',[7,0,5,1,6,2]],
  ['Граница','Два голоса спорят, кому из нас возвращаться.','harmonic',[3,2,7,0,8,4,1,6]]],
 ['Сломанный лёд','Ниже — первая запись. Кто-то нарочно запутал обратный путь.','Влетай рывком в ромбы. Круги возьми на обычном ходу.',
  ['Шов','Здесь жгли карты. Я запомнила дорогу.','slalom',[1,3,5,7,2,8,4]],
  ['Против течения','По ту сторону — снег. Не пепел, Вандер, настоящий снег.','backflow',[5,6,1,8,2,4,0,7]],
  ['Быстрый лёд','Нельзя дать этой памяти снова замёрзнуть.','cross',[7,1,8,3,0,5,6,2,4]]],
 ['Слепое пятно','Солнце ищет нас по свету крыльев. Придётся их гасить.','Меняй свет и тень клавишей E. Твой цвет должен совпадать с целью.',
  ['Неполная луна','Тьма ослепляет его. Не бойся выключить свет.','night',[2,6,4,1,8,3]],
  ['В кольце','Слушай: здесь звонят уже не колокола.','ring',[4,8,0,7,3,2,5]],
  ['Граница тени','Он видит тысячи крыльев. Пусть гадает, где мои.','orbit',[6,5,1,8,0,7,3,2]]],
 ['Последний ответ','Вандер, я узнала голос, который украл наши имена.','Верни голоса, свяжи пары и заглуши запись в последней башне.',
  ['Имена','Я не родилась здесь. Меня записали, когда город ещё был жив.','rescue',[3,8,1,6,2,7]],
  ['Память','Настоящая я давно ушла. Но разве поэтому я не могу выбирать?','harmonic',[3,8,0,5,7,1,6,2]],
  ['Завещание','Последняя нота твоя. Ты решишь, куда пойдёт этот голос.','will',[1,6,2,4,7,0,8,3]]]
];
const LIRA_COLOURS=['#87f3ff','#ffbf71','#f3a5ff','#afffff','#ffe49a','#ffa9ab'];
const TRIP_KEYS=['flock','drift','rescue','fuel','reverse','tide','duet','counter','harmonic','slalom','backflow','cross','night','ring','orbit','will'];
function liraStart(){
 let c=S.c,i=(run.passages||0)%3,chapter=VOYAGES[c],page=chapter[i+3],type=page[2];
 let modeId=TRIP_KEYS.indexOf(type),which=min(5,Math.floor(modeId/3));
 let grid=[[212,-155],[652,167],[1450,-154],[322,167],[857,-158],[1427,112],[592,-173],[1098,182],[1112,-75]];
 let points=page[3].map((id,j)=>{
  let [x,z]=grid[id];return {x,z,x0:x,z0:z,id:j,done:false,pulse:0,dim:((j*5+i+Math.floor(j/3))%2),dash:(j+i)%3!==1}
 });
 let l=S.mem={i,c,which,type,chapter,page,stage:c*3+i,z:points,count:points.length,score:0,carry:null,dim:0,gate:false,echo:null,
   streak:0,cd:0,roll:0,rx:0,rz:0,blink:0,hop:0,tail:[],hurt:0,spark:0,cells:[7,5,4][run.diff],max:[7,5,4][run.diff],hazards:[],
   pulse:0,next:2.4,compass:0,echoes:[],finish:false,seed:67+c*3+i,trace:[],flare:0,gatePos:pos(1591,15),wells:[pos(168,-49),pos(1536,45)]};
 if(which===1)for(let [j,a] of points.entries())a.dim=(j+i)%2;
 if(which===5){l.left=pos(216,-84);l.right=pos(1470,107)}
 S.order=['lira',page[0],chapter[2],chapter[1]+' '+page[1]];cfg[0]=page[0];S.voxT=0;
 p.x=100;p.z=1;p.ifr=.8;S.cam=559;S.time=0;S.goal=points.length;
 musicScene(c);setMode('play')
}
function liraNode(){
 let l=S.mem,a=l.z[l.score];
 if(l.gate)return l.gatePos;
 if(l.which===5&&l.finish)return l.right;
 if(l.which===0)return l.z.filter(q=>!q.done).sort((a,b)=>dist(p,a)-dist(p,b))[0];
 if(l.which===1&&l.carry===null&&a)return l.wells[a.dim];
 return a
}
function liraHint(){
 let l=S.mem,a=liraNode();
 if(l.gate)return 'К лучу справа  •  впереди новая запись';
 if(l.which===0)return 'Удерживай E у каждого голоса • проводи их к лучу справа';
 if(l.which===1)return l.carry===null?'Нужна '+(l.z[l.score].dim?'янтарная':'голубая')+' искра  •  E у светящейся печи':'Доставь огонь в отмеченное гнездо  •  Пробел для рывка';
 if(l.which===2)return l.score%2?'Соедини нить с противоположным концом':'Стань на отмеченный круг и оставь там тень  •  E';
 if(l.which===3)return a?.dash?'Пробел  •  рывком сквозь ромб':'Влети в круг без рывка';
 if(l.which===4)return 'E  •  свет ↔ тень. Сейчас '+(l.dim?'свет':'тень')+', нужна '+(a?.dim?'светлая звезда':'тёмная звезда');
 if(l.finish)return 'Выбери: слева — отпустить хор. Справа — сохранить имена. Нажми E.';
 return a?.dash?'Рывком сквозь ромб  •  Пробел':'Отзовись у круга клавишей E'
}
function liraDamage(){
 let l=S.mem;if(l.hurt||l.roll>0)return;l.hurt=1.18;l.cells--;sfx('hurt');S.shake=5;
 if(l.cells<=0){S.front.failed='Утеряна связь';setMode('dead');sfx('death')}
}
function liraTake(a){
 let l=S.mem;if(!a||a.done)return;
 a.done=true;l.score++;S.done=l.score;l.flare=.19;
 sfx(l.score%2?'pickup':'spark');l.echoes.push({x:a.x,z:a.z,age:.39});
 if(l.score>=l.count){if(l.which===5)l.finish=true;else l.gate=true;sfx('wave')}
}
function liraStep(dt){
 let l=S.mem,t=S.time,n=l.which;
 decay(l,dt,['cd','roll','hurt','flare']);decay(p,dt,['ifr']);
 let dx=+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),dz=+down('KeyS','ArrowDown')-down('KeyW','ArrowUp'),d=len(dx,dz);dx/=d;dz/=d;
 if(tap('Space')&&!l.cd){l.rx=dx||(!dz?p.face:0);l.rz=dz;l.roll=.242;l.cd=.94;sfx('dash')}
 let v=184+(l.type==='cross'?37:0);
 if(dx)p.face=Math.sign(dx);
 if(l.roll){p.x+=l.rx*dt*711;p.z+=l.rz*dt*711}
 else{p.x+=dx*v*dt;p.z+=dz*v*dt}
 if(l.type==='backflow')p.x-=dt*48;
 box(p);let used=tap('KeyE','KeyF','KeyJ','Mouse0'),e=used||down('KeyE','KeyJ','Mouse0');
 if(n===4&&used){l.dim=1-l.dim;l.flare=.27;sfx('swap')}
 for(let a of l.z){
  let r=t*1.07+a.id*PI*.66;
  if(['drift','tide','rescue','harmonic','counter','ring','orbit'].includes(l.type)){
   a.x=a.x0+Math.cos(r)*88;a.z=a.z0+Math.sin(r*1.41)*56
  }
  if(l.type==='orbit'){a.x=a.x0+Math.cos(r*1.3)*134;a.z=a.z0+Math.sin(r*1.27)*70}
 }
 if(l.type==='reverse'||l.type==='tide')for(let [i,a] of l.wells.entries())a.z=Math.sin(t*1.13+i*PI)*173;
 if(!l.gate&&!l.finish){
  let a=liraNode(),near=!!a&&dist(a,p)<(n===0?94:79);
  if(n===0&&near&&e)liraTake(a);
  if(n===1&&near){if(l.carry===null&&e){l.carry=l.z[l.score].dim;l.flare=.28;sfx('pickup')}
   else if(l.carry!==null){l.carry=null;liraTake(a)}}
  if(n===2&&near){if(l.score%2){l.echo=null;liraTake(a)}
   else if(e){l.echo={x:a.x,z:a.z};liraTake(a)}}
  if(n===3&&near&&a.dash===!!l.roll)liraTake(a);
  if(n===4&&near&&a.dim===l.dim)liraTake(a);
  if(n===5&&near&&(a.dash?l.roll:e))liraTake(a);
  if((l.next-=dt)<=0){
   let i=l.pulse++,kind=(i+l.stage)%3;
   // A narrow lane, a spotlight, or a chain aimed at the last position.
   let x=p.x,z=p.z;
   l.next=[3.5,2.68,2.16][run.diff]-l.i*.15;
   if(l.stage===0)l.next=4;
   let add=(kind,x,z,life,r)=>l.hazards.push({kind,x,z,t:life,d:life,r});
   let warn=[1.54,1.23,1.01][run.diff];
   add(kind,x,z,warn,[61,94,83][kind]);
   if(l.stage>2&&l.i>0&&i%2===1)add(1,clamp(x+(x>863?-194:194),112,1595),clamp(z+(z>0?-46:46),-183,183),warn+.38,91);
   if(l.stage>10&&run.diff===2&&i%3===0)add(2,clamp(x+(x<852?327:-327),123,1580),0,warn+.57,53);
   sfx('warn')
  }
 }else if(l.finish&&e){
  if(dist(p,l.left)<109||dist(p,l.right)<109){run.choice=dist(p,l.left)<109?1:2;l.gate=true;l.finish=false;l.gatePos=pos(p.x,p.z);sfx('victory')}
 }
 for(let a of l.hazards)if((a.t-=dt)<=0){
  let d=a.kind===0?abs(p.z-a.z):a.kind===1?dist(a,p):abs(p.x-a.x);
  if(d<=a.r&&!p.ifr)liraDamage();l.echoes.push({x:a.x,z:a.z,age:.32,bad:true});sfx('blast')
 }
 l.hazards=l.hazards.filter(a=>a.t>0);l.echoes=l.echoes.filter(a=>(a.age-=dt)>0);
 l.trace.unshift({x:p.x,z:p.z});if(l.trace.length>84)l.trace.pop();
 S.cam+=(clamp(p.x+62*p.face,560,LENGTH-560)-S.cam)*(1-Math.exp(-dt*5.8));
 if(mode==='play'&&l.gate&&dist(p,l.gatePos)<103){
  const carry=held;
  run.passages=l.stage+1;save();sfx('victory');stage();
  // Seamless transitions preserve physically held movement. Do not retain
  // a tap, menu activation or an attack when control returns to Vander.
  for(let key of ['KeyA','KeyS','KeyD','KeyW','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'])if(carry[key])held[key]=true;
  if(S.mem)for(let key of ['KeyE','KeyJ','Mouse0'])if(carry[key])held[key]=true
 }
}

// The quiet side of the city. Lira's reflection is built from ink and glass.
function liraSpirit(x,y,k,t,face,col,light,alpha=1,fly=0){
 tr(x,y+3*Math.sin(t*4.8),k*face,k);g.globalAlpha*=alpha;
 let linen=light?'#e7ebd8':'#3e5282',night=light?'#688ba0':'#202243';
 // Quills move independently; the underwing is a stack of coloured panes.
 for(let s of [-1,1]){
  let f=s<0?1:.76;tr(-7,-47,f*s,.93,Math.cos(t*6)*.17*s);
  for(let i=0;i<6;i++){
   let x1=15+11*i,y1=31-i*14-9*fly+Math.sin(t*5+i)*3.3;
   poly([0,2,x1*.56,y1*.55-12,x1,y1-9-x1*.31,x1*.68,y1+4,10,7],i%2?night:linen,col,.9);
   stroke([0,2,x1*.64,y1*.48,x1-5,y1-8],col+'bf',.84)
  }
  pop()
 }
 glow(-2,-66,40,col,.37);
 ellipse(-1,-68,23,23,null,col+'ad',1.31);arc(-1,-68,29,-2.45,-.66,col,2);
 for(let i=0;i<5;i++){tr(0,-68,1,1,i*.45-.9);line(0,-24,0,-34-(i===2?6:1),col,1.3);pop()}
 // Bronze mask and long translucent tabard.
 poly([-13,-49,-14,-70,-7,-82,6,-82,13,-73,12,-60,7,-54,-2,-52],ink,col,1.4);
 poly([-10,-67,-4,-74,10,-72,9,-65,5,-58,0,-57,-5,-61],'#eec298',ink,.8);line(3,-65,10,-66,ink,1.7);
 poly([-13,-66,-14,-75,-7,-83,9,-80,17,-73,5,-74,-3,-69,-7,-60,-8,-42,-16,-48],night,col,1.1);
 let wave=Math.sin(t*5)*3;
 poly([-11,-54,8,-51,14,-37,8,-27,13,-12,6,0,-1,-8,-12,-1,-22,-9,-28+wave,-2,-13,-31,-18,-46],grad(-16,-35,15,-26,night,linen,night),col,1.1);
 stroke([-8,-46,3,-33,-2,-13],col,2.1);ellipse(0,-45,4.1,4.1,gold,cream,1);
 poly([-13,-50,-25,-51,-57+wave,-39,-72,-47,-46,-32,-20,-42],WINE,ink,.96);line(-13,-49,-57,-37,gold,1);
 stroke([8,-45,17,-34,29,-40],ink,6);stroke([8,-45,17,-34,29,-40],linen,4);ellipse(30,-41,3,3,col);glow(30,-43,12,col);
 pop()
}
function memoryLight(a,l,c,active,q,kind){
 let t=S.time,rad=active?66:43;
 tr(q.x,q.y,q.k);
 ellipse(0,0,rad,rad*.45,c+'26',active?cream:c+'b3',active?1.8:1);
 let hover=-38+Math.sin(t*3+a.id)*5;
 if(active){glow(0,hover,61,c,.4);line(0,hover+8,0,0,c+'bb',2)}
 if(kind==='well'){
  arch(0,0,61,83,ink,c,3);for(let i=-1;i<=1;i++)line(i*12,-56,i*12,-4,c,2);
  glow(0,-66,58,c,.7);ellipse(0,-61,13,16,cream,c,2);hover=-77
 }else if(kind==='twin'||kind==='rescue'){
  liraSpirit(0,0,.62,t+a.id*.7,1,c,true,active?1:.65,0);hover=-68
 }else if(kind==='ring'||kind==='dash'){
  if(kind==='dash'){tr(0,hover,1,1,PI*.25);rect(-21,-21,42,42,ink);edge(-21,-21,42,42,c);pop();stroke([-11,hover-3,0,hover+4,11,hover-3],cream,4)}
  else{ellipse(0,hover,24,24,ink,c,4);ellipse(0,hover,17,17,null,c+'94',1)}
 }else if(kind==='sun'){
  tr(0,hover);ellipse(0,0,22,22,ink,c,2);if(a.dim){ellipse(0,0,10,10,c);for(let i=0;i<8;i++){tr(0,0,1,1,i*.785);line(0,-12,0,-17,c,2);pop()}}
  else{ellipse(0,0,15,15,c);ellipse(6,-4,12,12,ink)}
  pop()
 }else{
  poly([0,hover-23,20,hover,0,hover+23,-20,hover],ink,c,2);crest(0,hover,.4,c)
 }
 if(active){poly([-8,hover-51,0,hover-43,8,hover-51],cream,ink,1);ellipse(0,0,rad-6,rad*.45-3,null,c+'da',1)}
 pop()
}
function liraPaint(){
 const l=S.mem,t=S.time,n=l.which,c=LIRA_COLOURS[l.c],to=liraNode();
 scenery(l.c,l.i,S.cam,t);
 rect(0,0,W,H,grad(0,0,0,H,'#05061be6','#09102984','#051125bb'));
 let q=proj(p.x,p.z);
 for(let i=0;i<42;i++){
  let x=(i*187+t*(11+i%11)-S.cam*.15+W)%W,y=173+(i*178)%451+18*Math.sin(t+i*4);
  ellipse(x,y,i%3+1,1.5,c+(i%3===0?'ca':'72'))
 }
 let story=l.page[1];text('«'+story+'»',640,176,21,cream,'center','book');
 for(let i=0;i<7;i++){let x=i*277+17,q=proj(x,-241);let k=(i+l.i)%2?1:.73;
  tr(q.x,q.y,k);g.globalAlpha*=.53;arch(0,0,115,125,'#0c0a23ce',c+'76',2.2);arch(0,0,94,115,ink,c+'78',1);
  stroke([-55,0,-55,-72,0,-115,55,-72,55,0],c+'44',1);crest(0,-65,.84,c);pop()}
 for(let a of l.hazards){
  let k=1-a.t/a.d;g.save();let b=proj(a.x,a.z);
  if(a.kind===1){oval(a,a.r,WINE,WINE+'3d');oval(a,k*a.r,cream,WINE+'50',1.3)}
  else if(a.kind===0){rect(0,b.y-a.r*.527,W,a.r*1.054,WINE+'44');line(0,b.y,W,b.y,WINE,2+k*8)}
  else{rect(b.x-a.r,345,a.r*2,295,WINE+'42');line(b.x,335,b.x,650,WINE,2+k*8)}
  g.restore()
 }
 for(let a of l.echoes){let z=proj(a.x,a.z);g.save();g.globalAlpha=clamp(a.age*3,0,1);ellipse(z.x,z.y-36,71*(1-a.age*2),38*(1-a.age*2),null,a.bad?WINE:c,3);g.restore()}
 if(!l.gate&&!l.finish){
  if(n===1)for(let [i,a] of l.wells.entries()){let b=proj(a.x,a.z);memoryLight({...a,id:i},l,i?gold:ice,a===to,b,'well')}
  if(n===2){
   let a=l.z[Math.floor(l.score/2)*2],b=l.z[Math.floor(l.score/2)*2+1],A=proj(a.x,a.z),B=proj(b.x,b.z);
   stroke([A.x,A.y-9,(A.x+B.x)/2,(A.y+B.y)/2+13,B.x,B.y-9],c+'9a',1.8);
   if(l.echo){let o=proj(l.echo.x,l.echo.z);liraSpirit(o.x,o.y,.88,t,-1,c,true,.6);line(o.x,o.y-32,q.x,q.y-39,c+'ba',2)}
  }
  for(let a of l.z)if(!a.done){
   let kind=n===0?'rescue':n===2?'twin':n===3||n===5?a.dash?'dash':'ring':n===4?'sun':'ember',tone=n===1||n===4?a.dim?gold:ice:c;
   if(n===2&&a.id>l.score+1)continue;
   g.save();if(n!==0&&a!==to)g.globalAlpha*=.43;
   memoryLight(a,l,tone,a===to||n===0,proj(a.x,a.z),kind);g.restore()
  }
 }
 if(l.gate||l.finish){
  for(let a of l.finish?[l.left,l.right]:[l.gatePos]){
   let b=proj(a.x,a.z),tone=a===l.left?ice:gold;
   glow(b.x,b.y-69,145,tone,.59);arch(b.x,b.y,112,171,ink+'91',tone,2.3);crest(b.x,b.y-87,1.1,tone);
   text(l.finish?a===l.left?'ОТПУСТИТЬ':'СОХРАНИТЬ':'ВПЕРЁД',b.x,b.y-27,12,cream,'center','ui',1.3)
  }
 }
 for(let i=0;i<l.trace.length;i+=3){let a=l.trace[i],b=proj(a.x,a.z);ellipse(b.x,b.y-34,1+(84-i)*.08,2,c+'6b')}
 if(n===0&&l.score)for(let i=0;i<l.score;i++){let a=l.trace[min(l.trace.length-1,12+12*i)];if(!a)continue;let r=proj(a.x,a.z);liraSpirit(r.x,r.y,.39,t+i,p.face,c,true,.55)}
 if(l.carry!==null)glow(q.x,q.y-113,39,l.carry?gold:ice,.85);
 let hue=l.hurt>.8?WINE:l.dim?gold:ice;
 ellipse(q.x,q.y+9,37,8,ink+'aa');liraSpirit(q.x,q.y,q.k*1.26,t,p.face,hue,!!l.dim,1,l.roll?1:0);
 if(l.roll||l.hurt)ellipse(q.x,q.y-47,87,68,null,hue+'cd',2);
 if(to)indicator(to,c,l.gate?'СВЕТ':'ЦЕЛЬ');
 if(l.finish)indicator(l.left,ice,'ОТПУСТИТЬ');
 vignette(l.hurt>.9?'#9c2635':'#08122b','b8');
 rect(0,0,W,136,grad(0,0,0,136,'#080c19fe','#090d1bf0','#08091a00'));
 label('ЛИРА   /   ПЕРЕХОД '+ROM[l.c]+'    •    '+(l.i+1)+' ИЗ 3',55,36,13,c);text(l.page[0],54,77,32,cream,'left','serif');
 for(let i=0;i<l.max;i++){let x=573+i*25;poly([x,35,x+9,46,x,57,x-9,46],i<l.cells?c:ink,c,1.2)}
 text('Связь   '+l.cells+' / '+l.max,640,79,14,cream,'center');
 text(l.chapter[0]+'    '+l.score+' / '+l.count,1227,46,22,cream,'right');label('TAB    ПРИКАЗ       '+timeFmt(run.game),1227,83,12,c,'right');
 rect(0,608,W,112,grad(0,608,0,717,'#070d1d00','#070d1df3','#07091d'));
 text('WASD    Полёт',44,661,16,c);text(liraHint(),640,666,17,cream,'center');text('Пробел    Рывок',1235,659,16,c,'right');bar(1110,683,125,4,1-l.cd/.94,c)
}
