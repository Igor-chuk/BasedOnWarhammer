"use strict";
const W=1280,H=720, LENGTH=1710, DEP=246, PI=Math.PI, TAU=2*PI;
const min=Math.min,max=Math.max,abs=Math.abs,clamp=(n,a,b)=>min(b,max(a,n)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),len=(x,z)=>Math.hypot(x,z)||1,ang=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x),slug=(a,b)=>({x:b.x-a.x,z:b.z-a.z}),pick=(a,i)=>a[(i%a.length+a.length)%a.length],pos=(x,z)=>({x,z}),box=a=>{a.x=clamp(a.x,50,LENGTH-35);a.z=clamp(a.z,-DEP,DEP)};
const KEY='litany-xiii:campaign:v2', OPT='litany-xiii:settings';
let storageOK=true, S, mode="title", run, opts, cfg, p, mouse={x:850,y:390,active:false}, held={},pressed={},ui=[], activeMenu=0;
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){storageOK=false;return null}}
function store(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){storageOK=false}}
function fresh(diff=1){return{level:0,diff,game:0,kills:0,bosses:0,finish:0,parry:0,falls:0,shots:0,secret:[],perks:PERKS.map(()=>0),gun:0,won:false}}
function valid(r){return r&&Number.isInteger(r.level)&&r.level>=0&&r.level<30&&Array.isArray(r.perks)&&r.perks.length===9}
let saved=read(KEY);if(!valid(saved))saved=null;
opts=Object.assign({vol:.67,music:.52,shake:1,details:1,tips:1,diff:1},read(OPT)||{});
function save(){saved=structuredClone(run);store(KEY,run)}
function setMode(m){mode=m;held={};pressed={};ui=[];activeMenu=m==='difficulty'?1:0}
function playNew(diff=1){run=fresh(diff);save();stage()}
function resume(){if(valid(saved)){run=structuredClone(saved);stage()}}
function retry(){saved.falls++;store(KEY,saved);resume()}
function rng(){let u=(S.seed=(1664525*S.seed+1013904223)>>>0);return u/4294967296}
function perk(i){return run.perks[i]}
const mag=g=>Math.round(GUNS[g][3]*(1+.2*perk(4))), unlock=()=>run.level>=3?3:run.level>=1?2:1;
function stage(){
 const n=run.level,c=Math.floor(n/5),s=n%5,chapter=CAM[c];
 cfg=chapter[5+s].slice();let kind=cfg[1];
 if(CRISIS[n])cfg.splice(4,0,CRISIS[n][1]);
 p={x:208,z:37,r:29,hp:195+28*perk(0),shield:81+22*perk(1),face:1,angle:0,move:0,walk:0,vx:0,vz:0,ifr:0,roll:0,rollCD:0,guard:0,guardCD:0,melee:0,combo:0,comboT:0,fire:0,reload:0,aim:0,flash:0,fury:0,rage:15,execute:0,hit:0,contact:0,mag:[0,1,2].map(mag),heal:0,guardFlash:0};
 p.max=p.hp;p.armor=p.shield;
 S={n,c,s,kind,chapter,hero:p,time:0,seed:239+n*13,cam:600,enemies:[],bullets:[],effects:[],hazards:[],loot:[],objects:[],wave:0,count:cfg.length-2,gate:false,chosen:null,script:0,shake:0,freeze:0,tag:'',tagT:0,toast:'',toastT:0,boss:null,tele:[],relic:null,offers:[],drone:0,track:0,levelKills:0,goal:0,done:0,rumble:0,drift:0,phenom:5.7+(s%3)*1.8,vox:STEP_VOX[c][s],voxT:6.7,streak:0,chainT:0,hitTotal:0,camera:0};
 if(['rift','charge','save'].includes(kind)){
  let pts=[pos(433,n%2?144:-142),pos(899,n%2?-128:136),pos(1386,n%3?107:-128)];
  for(let a of pts)S.objects.push({...a,kind,r:35,hp:345+c*28,max:345+c*28,value:0,done:false,flash:0});
  S.goal=pts.length;
 }
 if(kind==='cart'){S.objects.push({kind,x:243,z:0,value:0,done:false});S.goal=1}
 if(kind==='hunt')S.goal=S.count;
 if(s===2&&!run.secret.includes(c))S.relic={x:1150,z:-189};
 setMode('play');spawn();S.tag=cfg[0];S.tagT=2.65;
 musicScene(c);
}
function toast(t,ttl=2.4){S.toast=t;S.toastT=ttl}
function tag(t,ttl=1.65){S.tag=t;S.tagT=ttl}
function enemy(type,x,z,lead=false,appear=.6){
 let [name,base,speed,r,range,dmg,color]=SPEC[type],boss=type===type.toUpperCase();
 let hp=Math.round(base*(boss?1:1+.105*S.c)*(lead?1.7:1)*[.79,1,1.21][run.diff]);
 let e={type,x,z,name,base,max:hp,hp,speed,r,range,dmg:dmg*[.62,1,1.3][run.diff],color,lead,boss,face:-1,wind:0,phase:0,move:0,walk:rng()*10,flash:0,stagger:0,slow:0,pushX:0,pushZ:0,last:0,appear,cd:rng()*.57+.28,tick:0,id:rng(),soul:false,death:0,stance:rng(),seq:0};
 box(e);S.enemies.push(e);if(boss)S.boss=e;return e
}
function spawn(){
 let pack=cfg[S.wave+2];S.wave++;let boss=pack.length===1;
 let target=clamp(435+(S.wave-1)*365,420,1479);
 S.track=target;
 for(let i=0;i<pack.length;i++){
  let left=S.wave===1?false:(i%4===0||p.x>LENGTH-307),dx=(left?-1:1)*(277+rng()*283);
  let x=clamp(p.x+dx,75,LENGTH-60);
  if(abs(p.x-x)<215)x=p.x+(p.x>LENGTH*.5?-1:1)*(268+180*rng());
  let z=clamp(-204+((i*105+S.wave*79)%412)+rng()*31,-229,229);
  enemy(pack[i],x,z,S.kind==='hunt'&&i===0,.5+(i%4)*.19)
 }
 if(boss){tag(S.chapter[3],2.65);toast(S.chapter[4],6);sfx('boss');p.shield=p.armor;p.hp=min(p.max,p.hp+p.max*.38)}
 else if(S.wave===3&&CRISIS[S.n]){tag(CRISIS[S.n][0],1.95);sfx('wave')}
 else if(S.wave>1){tag('Натиск  '+S.wave+' / '+S.count,1.24);sfx('wave')}
}
function fx(kind,x,z,col='#ffda91',life=.38,ext={}){if(S.effects.length<340||kind==='text')S.effects.push({kind,x,z,col,life,t:life,...ext})}
function burst(x,z,col,n=8,h=47,power=1){
 for(let i=0;i<(opts.details?n:Math.ceil(n*.6));i++){
 let a=Math.random()*TAU,r=(55+Math.random()*245)*power;
 fx('dust',x,z,col,.20+Math.random()*.37,{h,vx:Math.cos(a)*r,vz:Math.sin(a)*r,vy:-Math.random()*250*power,sz:1+3*Math.random()})
 }}
function say(who,t,col){fx('text',who.x,who.z,col,.81,{h:97,txt:t})}
function shake(n){S.shake=max(S.shake,n)}
function shock(a,r,col,t=.34){fx('ring',a.x,a.z,col,t,{r});burst(a.x,a.z,col,10,7)}
function rage(n){if(p.fury<=0)p.rage=min(100,p.rage+n*(1+.18*perk(5)))}
function heal(n){p.hp=min(p.max,p.hp+n*(1+.12*perk(0)))}
function protect(n){p.shield=min(p.armor,p.shield+n)}
function goldColor(){return "#ffdf89"}
function reward(e){
 run.kills++;S.levelKills++;S.chainT=3.8;S.streak++;
 if(S.streak>=(run.chain||0))run.chain=S.streak;
 if(S.streak===5||S.streak%10===0){protect(10);say(p,S.streak+' БЕЗ УРОНА',goldColor());rage(5)}
 rage(e.boss?16:e.lead?8:2.1);
 if(e.boss){run.bosses++;shake(13);sfx('victory');shock(e,260,'#ffe996',.6)}
 else if(e.lead){S.done++;say(e,'ВОЖАК ПАЛ','#ffcc7c');for(let t of S.enemies)if(t.hp>0&&!t.boss)t.stagger=max(t.stagger,1.35)}
 if(e.lead||e.boss||S.levelKills%7===0||rng()<.065)S.loot.push({x:e.x,z:e.z,life:18,heal:S.levelKills%2===0||e.lead||e.boss});
 fx('ash',e.x,e.z,e.color,1.2,{r:e.r});burst(e.x,e.z,e.color,e.boss?40:11,e.r,1.23)
}
function harm(e,n,kind='shot',a=0){
 if(e.done||e.appear>0||e.hp<=0)return;
 if(e.kind==='rift'){e.hp=max(0,e.hp-n);e.flash=.12;if(!e.hp){e.done=true;S.done++;shock(e,128,'#df8aff');rage(14);protect(26);sfx('spark')}return}
 if((e.type==='p'||e.type==='D')&&kind==='shot'&&e.stagger<=0&&Math.cos(a)*e.face<0)n*=.49;
 if(e.lead&&kind==='shot')n*=.87;
 let was=e.hp;e.hp=max(0,e.hp-n);e.flash=.092;
 if(kind!=='shot'&&!e.boss&&kind!=='blast'){e.pushX=Math.cos(a)*106;e.pushZ=Math.sin(a)*106;if(e.type==='h')e.slow=.15}
 if(e.hp<=0){reward(e);return}
 if(e.hp<e.max*(e.boss?.087:.31)&&!e.soul){e.soul=true;e.stagger=e.boss?1.25:1.75;e.wind=0;e.dash=0;rage(1)}
 if(e.boss){let ph=e.hp<e.max*.33?2:e.hp<e.max*.68?1:0;
 if(ph>e.phase){e.phase=ph;tag('ФАЗА '+ROM[ph],1.15);shock(e,170,e.color);sfx('boss');shake(5);
   for(let i=0;i<2+ph;i++)enemy(pick(['h','s','r','g','w'],S.c+i+ph),clamp(e.x+180*(i%2?1:-1),83,LENGTH-87),-192+127*i,false,1)
 }}
}
function take(n,source,parryable=true){
 if(p.ifr>0||p.roll>0||p.execute>0||p.hp<=0)return;
 if(parryable&&p.guard>0){
  p.guard=0;p.guardCD=.27;p.ifr=.57;p.guardFlash=.42;run.parry++;protect(18+perk(1)*4);rage(16);shake(7);sfx('parry');
  say(p,'ОТРАЖЕНО','#78efff');shock(p,181+perk(8)*18,'#8dedff');
  for(let e of S.enemies)if(e===source||dist(e,p)<175+perk(8)*18){
   e.wind=0;e.dash=0;e.stagger=max(e.stagger,e.boss?.72:1.56);e.cd=.56;harm(e,(67+25*perk(8))*(e.boss?1.85:1),'parry',ang(p,e))}
  return
 }
 n*=p.fury>0?.52:1;n*=1+.067*S.c;
 if(S.kind==='hunt'&&source&&!source.lead&&S.enemies.some(e=>e.lead&&e.hp>0))n*=1.24;
 p.ifr=.39;p.hit=.28;S.hitTotal+=n;S.streak=0;S.chainT=0;
 let armour=min(n,p.shield);p.shield-=armour;p.hp=max(0,p.hp-(n-armour));shake(5);sfx('hurt');burst(p.x,p.z,armour?'#72caff':'#ff7763',10);
 if(!p.hp){setMode('dead');sfx('death')}
}
function switchGun(g){if(g>=unlock()){toast('Это оружие откроется после следующего рубежа');return}
 if(run.gun!==g){run.gun=g;p.reload=0;p.fire=.13;sfx('swap');toast(GUNS[g][0]+'   /   '+GUNS[g][6],1.8)}}
function nearest(valid=a=>true,lim=1e6){let b=null;
 for(let e of S.enemies){if(e.appear>0||e.hp<=0||!valid(e))continue;let d=dist(e,p);if(d<lim){lim=d;b=e}}return b}
function targets(){return S.enemies.concat(S.kind==='rift'?S.objects:[]).filter(e=>e.hp>0&&!(e.appear>0))}
function proj(x,z){let k=1+z*.0005;return{x:640+(x-S.cam)*k,y:492+z*.527,k}}
function atMouse(){let z=(mouse.y-492+46)/.527;return pos(S.cam+(mouse.x-640)/max(.6,1+z*.0005),z)}
function aim(){
 let sel=null,b=1e8;
 for(let e of targets()){let q=proj(e.x,e.z),d=dist(e,p),v=mouse.active?Math.hypot(mouse.x-q.x,mouse.y-q.y+1.66*e.r*q.k):d;
 if(v<b&&(!mouse.active||v<max(100,e.r*3.0))){b=v;sel=e}}
 p.aimTarget=sel;return sel?ang(p,sel):mouse.active?ang(p,atMouse()):(p.face<0?PI:0)
}
function reload(){if(!p.reload&&p.mag[run.gun]<mag(run.gun)){p.reload=GUNS[run.gun][4]*(1-.08*perk(4));p.reloadMax=p.reload;sfx('load')}}
function fire(){
 const g=run.gun, [name,base,cd,size,load,col]=GUNS[g]; if(p.mag[g]<=0){reload();return}
 p.mag[g]--;run.shots++;p.fire=cd/(p.fury>0?1.34:1);p.flash=.086;shake([2.6,4.2,5.3][g]);sfx(['shot','plasma','boom'][g]);
 for(let i=0;i<(g===2?6:1);i++){
 let a=p.angle+(g===2?(i-2.5)*.099:0),speed=g===1?850:1450;
 S.bullets.push({x:p.x,z:p.z,good:true,g,a,col,vx:Math.cos(a)*speed,vz:Math.sin(a)*speed,life:[.79,1.3,.27][g],hit:[],dmg:base*(1+.13*perk(2))*(p.fury>0?1.31:1),r:g===1?12:6})}
}
function strike(){
 let e=nearest(()=>true,212)||targets().sort((a,b)=>dist(p,a)-dist(p,b))[0];if(e)p.angle=ang(p,e);
 p.face=Math.cos(p.angle)>=0?1:-1;p.melee=.345;p.combo=p.comboT<=0?1:p.combo%3+1;
 p.comboT=.86;p.fire=.29;
 let heavy=p.combo===3;let found=0;
 if(e&&dist(p,e)>80&&dist(p,e)<210){p.x+=Math.cos(p.angle)*37;p.z+=Math.sin(p.angle)*37;box(p)}
 for(let t of targets()){
 let a=ang(p,t);
 if(dist(p,t)<t.r+(heavy?145:116)&&(heavy||Math.cos(a-p.angle)>-.14)){
 harm(t,(heavy?95:58)*(1+.17*perk(3))*(p.fury>0?1.5:1),'sword',a);burst(t.x,t.z,'#ffb35b',5);found++}}
 shake(found?(heavy?6:3):1);sfx(heavy?'heavy':'slash');
 if(found){rage(heavy?5:1.6);if(heavy)heal(2*perk(3));if(heavy)shock(p,158,'#efba60',.22)}
}
function canFinish(){return nearest(e=>e.hp<e.max*(e.boss?.088:.32)||(!e.boss&&e.stagger>.72&&e.hp<e.max*.57),188)}
function finish(e){
 p.execute=.488;p.ifr=.705;p.melee=0;p.guard=0;p.angle=ang(p,e);p.face=Math.cos(p.angle)>=0?1:-1;p.reload=0;p.x=e.x-p.face*47;p.z=e.z;box(p);
 run.finish++;protect(25);heal(4+9*perk(7));rage(12);
 harm(e,e.hp+1,'execute');shock(e,194,'#ffd476');sfx('finish');shake(10);
 say(p,'+ БРОНЯ','#9cd9ff');
 for(let t of S.enemies)if(t.hp>0&&dist(e,t)<163){t.stagger=.75;if(perk(7))harm(t,54*perk(7),'blast')}
}
function down(...k){return k.some(x=>held[x])}
function tap(...k){return k.some(x=>pressed[x])}
function decay(o,dt,keys){for(let k of keys)if(o[k]>0)o[k]=max(0,o[k]-dt)}
function player(dt){
 let old=p.reload;
 decay(p,dt,['fire','reload','guard','guardCD','guardFlash','melee','comboT','flash','hit','roll','rollCD','execute','ifr','fury','contact','heal']);
 if(old&&!p.reload){p.mag[run.gun]=mag(run.gun);sfx('swap')}
 for(let i=0;i<3;i++)if(tap('Digit'+(i+1)))switchGun(i);
 if(tap('KeyR'))reload();
 if(tap('KeyQ')&&p.rage>=99.99){p.fury=6+.68*perk(5);p.rage=0;protect(32);sfx('boss');shock(p,214,'#ffb32f');tag('ЯРОСТЬ',1.25)}
 let dx=+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),dz=+down('KeyS','ArrowDown')-down('KeyW','ArrowUp'),m=len(dx,dz);dx/=m;dz/=m;
 if(p.execute>0)return;
 if(tap('Space')&&!p.rollCD){
  if(!dx&&!dz){dx=p.face;dz=0}
  p.rx=dx;p.rz=dz;p.roll=.277;p.rollCD=1.05*(1-.12*perk(6));p.ifr=.35;p.guard=0;p.melee=0;p.struck=[];sfx('dash')
 }
 if(p.roll>0){
  p.x+=p.rx*702*dt;p.z+=p.rz*702*dt;box(p);p.move=0;
  if(perk(6))for(let e of S.enemies)if(dist(p,e)<e.r+47&&!p.struck.includes(e)){harm(e,33*perk(6),'roll',ang(p,e));p.struck.push(e)}
  if(rng()<.54)fx('trail',p.x,p.z,'#7fdaff',.23,{face:p.face});return
 }
 let moving=!!(dx||dz),shooting=down('KeyJ','Mouse0'),sword=down('KeyK','Mouse2');
 let v=(p.fury>0?276:238)*(p.melee>0?.57:shooting?.71:1);
 p.move=moving?1:0;
 if(moving){let before=Math.floor(p.walk/PI);p.walk+=dt*v*.049;
  if(Math.floor(p.walk/PI)>before){sfx('step');fx('dust',p.x,p.z,'#c7ab82',.25,{h:2,vx:-dx*52,vz:-dz*44,vy:-35,sz:3})}}
 p.x+=dx*v*dt;p.z+=dz*v*dt;box(p);
 if(tap('ShiftLeft','ShiftRight','KeyL')&&!p.guardCD){p.guard=.325+.042*perk(8);p.guardCD=.85;p.melee=0;sfx('guard')}
 if(tap('KeyE','KeyF')){let e=canFinish();if(e){finish(e);return}}
 if(!p.melee){
  if(sword&&!p.guard){strike();return}
  if(shooting||mouse.active){p.angle=aim();p.face=Math.cos(p.angle)>=0?1:-1}
  else {if(dx)p.face=Math.sign(dx);p.angle=p.face===-1?PI:0;p.aimTarget=null}
  if(shooting&&!p.fire&&!p.reload&&!p.guard)fire()
 }
 if(!p.mag[run.gun]&&!p.reload&&!p.fire)reload()
}
function zone(kind,x,z,r,delay,e,ext={}){S.hazards.push({kind,x,z,r,t:delay,max:delay,dmg:e.dmg,col:e.color,...ext})}
function enemyOrb(e,a,v=229,m=1){
 S.bullets.push({x:e.x,z:e.z,a,vx:Math.cos(a)*v,vz:Math.sin(a)*v,life:4.7,col:e.color,r:10,good:false,dmg:e.dmg*m,from:e})
}
const plans={A:['dash','slam','dash','pulse'],B:['fire','pulse','fire','fan'],C:['fan','choir','fire','shift'],D:['ice','dash','ice','slam'],E:['ray','fan','ray','shift'],F:['dash','ice','pulse','choir','ray','fire']};
function windup(e){
 let kind=e.boss?pick(plans[e.type],e.seq+++(e.type==='F'?e.phase*2:0)):({h:'claw',g:'slam',s:'bolt',r:'dash',t:'fire',w:'fan',p:'claw',v:'song',u:'leap'})[e.type];
 if(kind==='slam'&&dist(p,e)>165)kind='dash';
 e.action=kind;e.wind=e.windMax=({claw:.48,slam:.77,bolt:.68,dash:.69,fire:.55,fan:.77,choir:.86,shift:.66,ice:.53,pulse:.65,ray:.57,song:.85,leap:.9})[kind]-(e.boss?e.phase*.041:0);
 e.a=ang(e,p);e.tx=p.x;e.tz=p.z;e.reach=kind==='dash'?clamp(dist(p,e)+99,136,e.boss?502:304):kind==='slam'?e.boss?180:125:e.r+61;
 e.dodge=['fire','ice','ray','pulse','choir','shift','slam','leap'].includes(kind);
 if(e.boss||dist(e,p)<160)sfx(e.dodge?'warn':'ping')
}
function release(e){
 let a=e.a,d=dist(p,e),ph=e.phase;
 e.cd=(e.boss?1.26-.14*ph:1.04+e.stance*.67);
 switch(e.action){
 case 'claw':case 'slam':
  if(e.action==='slam'){shock(e,e.reach,'#ff734e');shake(4);sfx('heavy')}
  else fx('swipe',e.x,e.z,e.color,.24,{a,r:e.reach});
  if(d<e.reach+12&&(e.dodge||Math.cos(a-ang(e,p))>-.22))take(e.dmg,e,!e.dodge);break;
 case 'song':{
   let allies=S.enemies.filter(q=>q!==e&&q.hp>0&&!q.boss&&q.type!=='v'&&dist(e,q)<374&&q.hp<q.max&&!q.soul).sort((a,b)=>a.hp/a.max-b.hp/b.max);
   if(allies.length){for(let q of allies.slice(0,2)){q.hp=min(q.max,q.hp+q.max*.26);fx('link',e.x,e.z,e.color,.59,{tx:q.x,tz:q.z});shock(q,48,e.color,.26)}sfx('pickup');e.cd=1.84}
   else{enemyOrb(e,a,236);enemyOrb(e,a+.16,228);enemyOrb(e,a-.16,228)}break}
 case 'leap':{
   e.jumping=.39;e.fromX=e.x;e.fromZ=e.z;e.cd=1.44;
   zone('blast',e.tx,e.tz,90,.39,e);break}
 case 'dash':e.dash=e.reach/610;e.dashHit=false;break;
 case 'bolt':enemyOrb(e,a,265);sfx('bolt');break;
 case 'fan':{let m=e.boss?3+ph:1;
  for(let i=-m;i<=m;i++)enemyOrb(e,a+i*(e.boss?.224:.31),210+ph*35,.86);
  sfx('bolt');break}
 case 'fire':for(let i=0;i<(e.boss?3+ph:1);i++)zone('blast',clamp(e.tx+(i?Math.cos(i*2.35)*149:0),42,LENGTH-37),clamp(e.tz+(i?Math.sin(i*2.35)*149:0),-DEP,DEP),e.boss?102:80,.88+i*.13,e);break;
 case 'pulse':for(let i=0;i<14+ph*3;i++)enemyOrb(e,i*TAU/(14+ph*3),190+ph*36,.81);shock(e,180,e.color);break;
 case 'choir':for(let i=0;i<4+ph;i++)zone('blast',p.x+(i-2)*130,p.z+Math.sin(i*2)*96,109,.96+i*.16,e);if(S.enemies.length<6)enemy('w',e.x+115,e.z-89,false,.91);break;
 case 'shift':shock(e,112,e.color);e.x=clamp(p.x+(p.x<LENGTH*.5?1:-1)*315,65,LENGTH-65);e.z=-p.z;e.appear=.61;zone('blast',e.x,e.z,134,.86,e);break;
 case 'ice':for(let i=0;i<3;i++)zone('line',0,clamp(e.tz+(i===0?0:i===1?150:-150),-214,214),60,.77+i*.35,e);break;
 case 'ray':for(let i=0;i<2+(ph===2);i++)zone('column',clamp(e.tx+i*(e.tx<LENGTH/2?125:-125),50,LENGTH-50),0,100,.72+i*.32,e);break
 }
}
function enemyStep(e,dt){
 if(e.hp<=0)return;decay(e,dt,['flash','slow','appear','stagger','cd']);e.move=0;
 e.x+=e.pushX*dt;e.z+=e.pushZ*dt;e.pushX*=Math.exp(-dt*8);e.pushZ*=Math.exp(-dt*8);box(e);
 if(e.appear||e.stagger||e.slow)return;
 if(e.jumping>0){e.jumping=max(0,e.jumping-dt);let u=1-e.jumping/.39;e.x=e.fromX+(e.tx-e.fromX)*u;e.z=e.fromZ+(e.tz-e.fromZ)*u;box(e);return}
 if(e.dash>0){
  e.dash-=dt;e.x+=Math.cos(e.a)*610*dt;e.z+=Math.sin(e.a)*610*dt;box(e);
  if(!e.dashHit&&dist(p,e)<e.r+28){e.dashHit=true;take(e.dmg,e)}
  if(e.dash<=0){shock(e,74,e.color);e.cd=.75}return
 }
 if(e.wind>0){e.wind-=dt;if(e.wind<=0)release(e);return}
 let d=dist(e,p),a=ang(e,p);e.face=p.x>=e.x?1:-1;
 if(!e.cd&&d<e.range){windup(e);return}
 let v=e.speed*(1+S.c*.045)*(e.lead?1.16:1);
 let off=Math.sin(S.time*.86+e.id*21);
 if(d>e.range*.82)a+=off*.315;
 else if(d<e.range*.40&&e.range>274)a+=PI;
 else if(e.range>160){a+=Math.sign(off)*PI*.5;v*=.55}
 else v=0;
 if(v){e.x+=Math.cos(a)*dt*v;e.z+=Math.sin(a)*dt*v;e.move=1;e.walk+=dt*v*.091}
 let near=e.r+p.r-6;
 if(d<near){let r=ang(p,e);e.x+=Math.cos(r)*(near-d)*.37;e.z+=Math.sin(r)*(near-d)*.37}
 box(e)
}
function missiles(dt){
 for(let b of S.bullets){
  b.life-=dt;b.x+=b.vx*dt;b.z+=b.vz*dt;
  if(b.x<0||b.x>LENGTH||abs(b.z)>DEP+65){b.life=0;continue}
  if(b.good){
   for(let e of targets())if(!b.hit.includes(e)&&dist(b,e)<e.r+b.r+1){
    burst(b.x,b.z,b.col,4);b.hit.push(e);sfx('chip');harm(e,b.dmg,'shot',b.a);
    if(b.g===1){
     shock(b,114,b.col,.32);sfx('spark');
     for(let q of targets())if(q!==e&&dist(b,q)<116+q.r)harm(q,b.dmg*.78,'blast',b.a)}
    if(b.g!==0||b.hit.length===2){b.life=0;break}b.dmg*=.62
   }
  }else if(dist(b,p)<p.r+b.r-2){take(b.dmg,b.from);b.life=0;burst(b.x,b.z,b.col,6)}
 }
 S.bullets=S.bullets.filter(b=>b.life>0);
 for(let q of S.hazards){
  q.t-=dt;
  if(q.t<=0){
   if(q.kind==='blast')shock(q,q.r,q.col);
   else fx(q.kind,q.x,q.z,q.col,.34,{r:q.r});
   if((q.kind==='line'?abs(p.z-q.z):q.kind==='column'?abs(p.x-q.x):dist(p,q))<q.r+11)take(q.dmg,null,false);
   shake(2.5);sfx('blast')
  }
 }
 S.hazards=S.hazards.filter(q=>q.t>0)
}
function objectiveStep(dt){
 S.near=null;
 for(let a of S.objects)if(!a.done){
  let d=dist(p,a);decay(a,dt,['flash']);
  if(a.kind==='save'&&d<93){S.near=a;if(down('KeyE')&&!p.execute)a.value+=dt*1.03}
  if(a.kind==='rift'&&S.enemies.length){
    a.chant=(a.chant||0)+dt;
    if(a.chant>6.9){a.chant=0;const caster={x:a.x,z:a.z,color:'#ce72ff',dmg:[8,13,16][run.diff]};for(let k=-1;k<=1;k++)enemyOrb(caster,ang(a,p)+k*.29,177,.8);shock(a,64,'#b075fb')}
   }
  if(a.kind==='charge'&&d<104){S.near=a;a.value+=dt*.32}
  if(a.kind==='cart'&&d<206){S.near=a;a.x+=dt*66;a.z=Math.sin((a.x-243)*.006)*112;a.value=(a.x-243)/1227}
  if(a.value>=1){a.done=true;a.value=1;S.done++;shock(a,128,'#ffecaa');rage(14);protect(26);heal(14);sfx('spark');say(a,'ПРИНЯТО','#ffeda9')}
 }
 if(S.relic&&dist(S.relic,p)<72){
  S.relic=null;run.secret.push(S.c);protect(80);heal(95);p.rage=100;toast('Отголосок • '+LORE[S.c][1],6.25);sfx('victory')
 }
 for(let a of S.loot){a.life-=dt;
 if(dist(a,p)<65&&((a.heal&&p.hp<p.max)||(!a.heal&&p.shield<p.armor))){
  a.life=0;if(a.heal)heal(36);else protect(32);sfx('pickup');say(p,a.heal?'+ ЖИЗНЬ':'+ БРОНЯ',a.heal?'#7bffb5':'#88d4ff')}}
 S.loot=S.loot.filter(a=>a.life>0);
 if(!S.enemies.length&&S.wave<S.count){spawn();return}
 if(!S.enemies.length&&S.wave===S.count&&S.done>=S.goal){
  if(!S.gate){S.gate=true;tag('Выход открыт',1.45);sfx('wave');S.hazards=[];S.bullets=[]}
  if(p.x>LENGTH-126&&abs(p.z)<118)advance()
 }
}
function advance(){
 if(mode!=='play')return;
 if(run.level===29){run.won=true;save();setMode('won');sfx('victory');return}
 let pool=PERKS.map((_,i)=>i).filter(i=>perk(i)<PERKS[i][2]);
 while(pool.length&&S.offers.length<3){S.offers.push(pool.splice(Math.floor(rng()*pool.length),1)[0])}
 setMode('upgrade');sfx('victory')
}
function choose(i){if(mode!=='upgrade'||i<0||i>=S.offers.length)return;
 let v=S.offers[i];run.perks[v]++;run.level++;save();
 if(run.level%5===0){setMode('brief');sfx('wave')}else{stage();toast(run.level===1?'Открыта плазма «Искра»  •  2':run.level===3?'Открыт импульсник «Гром»  •  3':'Усилено: '+PERKS[v][0]);sfx('swap')}}
function tick(dt){
 if(mode!=='play')return;
 S.time+=dt;run.game+=dt;decay(S,dt,['tagT','toastT','voxT','chainT','rumble']);S.shake=max(0,S.shake-dt*43);
 if(!S.chainT)S.streak=0;
 player(dt);pressed={};
 for(let a of S.enemies)enemyStep(a,dt);
 for(let i=0;i<S.enemies.length;i++){
  let a=S.enemies[i];if(a.appear||a.dash>0)continue;
  for(let j=i+1;j<S.enemies.length;j++){
   let b=S.enemies[j];if(b.appear||b.dash>0)continue;
   let d=dist(a,b),g=(a.r+b.r)*.88-d;if(g<=0)continue;
   let q=ang(a,b),dx=Math.cos(q)*g*.27,dz=Math.sin(q)*g*.27;
   if(!a.wind){a.x-=dx;a.z-=dz;box(a)}
   if(!b.wind){b.x+=dx;b.z+=dz;box(b)}
  }
 }
 missiles(dt);S.enemies=S.enemies.filter(e=>e.hp>0);
 if(mode!=='play')return;
 region(dt);objectiveStep(dt);
 for(let e of S.effects){e.t-=dt;
 if(e.kind==='dust'){e.x+=e.vx*dt;e.z+=e.vz*dt;e.h-=e.vy*dt;e.vy+=dt*680;if(e.h<0)e.t=0}}
 S.effects=S.effects.filter(e=>e.t>0);
 S.cam+= (clamp(p.x+90*p.face,562,LENGTH-560)-S.cam)*(1-Math.exp(-dt*5.7))
}
function timeFmt(n){return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')}

function region(dt){
 if(S.gate||!S.enemies.length)return;
 if((S.phenom-=dt)>0)return;
 S.drift++;const type=S.c===5?[1,3,4][S.drift%3]:S.c;
 S.phenom=type===1?8.2:type===3?8.7:type===4?8.9:12;if(S.c===5)S.phenom*=.83;
 if(type===0||type===2)return;
 let e={dmg:[11,20,30][run.diff],color:['','#ff8a30','','#66cff7','#ff4538'][type]};
 if(type===1){
  for(let i=0;i<3;i++){let x=i===0?p.x:i===1?clamp(p.x+171,95,LENGTH-72):clamp(p.x-171,72,LENGTH-72);
   zone('blast',x,clamp(p.z+((i%3)*51),-185,185),86,1.3+i*.14,e)}
 }else if(type===3){
  let z=clamp(p.z,-192,192);
  zone('line',0,z,65,1.36,e);zone('line',0,z+(z>0?-137:137),62,1.98,e)
 }else if(type===4){
  let x=clamp(p.x,85,LENGTH-85),sgn=x>LENGTH/2?-1:1;
  for(let i=0;i<3;i++)zone('column',x+i*165*sgn,85,80,1.38+i*.39,e)
 }
 sfx('warn');S.rumble=.88
}
