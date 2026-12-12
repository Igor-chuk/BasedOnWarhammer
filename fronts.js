"use strict";
// Per-sector rules and interaction; ordinary attacks, enemies and controls
// are shared. Objectives that allow evacuation need no cleanup after success.
const SCORE=[[1,0,2],[2,1,0],[0,2,1]];
const DIR=['→','↓','←','↑'],RAY=[0,1,0,3];
function startFront(){
 let n=S.n;S.order=ORDERS[n];S.early=EXTRACT.has(n);
 let m=S.front={z:[],clock:0,ix:0,drop:[],noise:0,shadow:null,load:-1,line:0,freeze:0,echoes:[],embers:0,queue:[],urgent:0,sun:6,wind:0,casts:0,cargo:0,repel:0,saved:0,trail:[],rest:0,echoCD:0,hum:0,curse:0,lock:false,shadowCD:0};
 let pads=(glyph,pts,r=92)=>pts.forEach(([x,z])=>m.z.push({id:m.z.length,x,z,x0:x,z0:z,glyph,r,done:false,value:0,cd:0}));
 let three=[[390,-147],[839,133],[1370,-82]],four=[[339,139],[620,-151],[1090,118],[1460,-138]];
 switch(n){
 case 2:pads('antenna',[[842,-63]]);break;
 case 4:pads('bell',[[359,-151],[782,134],[1320,-114]],93);break;
 case 5:S.goal=4;pads('tap',four,123);break;
 case 6:S.goal=2;pads('sailors',[[270,-145],[158,141]],177);break;
 case 8:S.goal=3;pads('grate',three,113);break;
 case 9:pads('tank',[[407,120],[1293,-131]],127);break;
 case 10:S.goal=3;pads('knot',three,111);break;
 case 11:S.goal=3;pads('note',[[310,-121],[854,132],[1398,-114]],108);break;
 case 13:S.goal=3;pads('mirror',[[306,-146],[670,99],[474,181]],93);break;
 case 15:S.goal=4;pads('crack',four,91);break;
 case 16:S.goal=3;pads('socket',[[402,-175],[1368,137],[1285,-186]],107);pads('flame',[[874,4]],96);break;
 case 17:S.goal=8;pads('path',[[221,-132],[379,78],[635,174],[832,-76],[993,-177],[1245,98],[1471,129],[1577,-65]],88);break;
 case 18:S.goal=1;pads('heart',[[848,0]],141);pads('stove',[[314,-162],[1397,168],[642,195],[1137,-180]],130);break;
 case 19:pads('door',[[314,99],[1426,-112]],124);break;
 case 20:S.goal=3;pads('flag',[[382,-114],[914,73],[1396,-95]],95);break;
 case 21:pads('tower',[[860,17]],170);m.z[0].value=1;break;
 case 22:S.goal=3;pads('dock',[[388,62],[827,62],[1293,62]],118);pads('cargo',[[590,-171],[1103,-171],[1463,-171]],91);m.ferry=249;break;
 case 23:S.goal=4;pads('prism',[[327,-151],[826,-151],[826,134],[1356,134]],104);m.z.forEach((v,i)=>v.turn=[1,3,3,0][i]);break;
 case 24:pads('shade',[[395,-99],[1241,116]],149);break;
 case 25:pads('ward',[[550,-51],[1159,72]],197);break;
 case 27:S.goal=6;pads('altar',[[836,5]],138);m.chips=0;break;
 case 28:S.goal=6;pads('string',[[343,123],[481,-148],[858,98],[946,-166],[1320,161],[1488,-121]],42);
  m.z.forEach((a,i)=>Object.assign(a,{g:[0,1,2,1,2,0][i],hp:456,max:456}));break;
 case 29:pads('seal',[[326,-136],[1392,147]],127);m.z.forEach(a=>a.done=true);break;
 }
}
function nearSign(a,who=p){return !!a&&dist(who,a)<=a.r}
function firstMark(){return S.front.z.find(v=>!v.done)}
function hintNode(){
 let m=S.front,z=m.z,n=S.n,first=firstMark();
 if(S.gate)return pos(LENGTH-64,0);
 if(m.lock)return sealNode();
 switch(n){
 case 1:return S.objects.find(a=>!a.done);
 case 2:return first||S.objects.find(a=>!a.done);
 case 3:return S.enemies.find(a=>a.lead&&a.hp>0);
 case 5:return z.find(a=>!a.done&&!a.hot)||first;
 case 6:return z.filter(a=>!a.done).sort((a,b)=>a.x-b.x)[0];
 case 7:return S.objects.find(a=>!a.done);
 case 8:case 10:case 15:case 20:return first;
 case 11:return z[SCORE[S.done]?.[m.ix]];
 case 13:return first&&(p.x>LENGTH*.5?pos(LENGTH-first.x,first.z):first);
 case 16:return S.done===3?null:m.cargo?z[S.done]:z[3];
 case 17:return z[m.lost?S.done-1:S.done];
 case 18:return !S.done&&(p.rage>=99.99?z[0]:z.find(a=>a.glyph==='stove'&&a.cd<=0)||z[1]);
 case 21:return z[0];
 case 22:return m.load===-1?z.find(a=>a.glyph==='cargo'&&!a.done):z[m.load];
 case 23:return z[S.done];
 case 24:return S.boss?.hp>0&&m.sun<2?z.slice().sort((a,b)=>dist(p,a)-dist(p,b))[0]:null;
 case 25:return z.slice().sort((a,b)=>dist(p,a)-dist(p,b))[0];
 case 27:return m.chips===2?z[0]:z.find(a=>a.glyph==='soul'&&!a.done);
 case 28:case 29:return first;
 }
}
function signOff(a,msg,count=true){
 if(!a||a.done)return;
 a.done=true;a.value=1;if(count)S.done++;
 shock(a,min(155,a.r+35),'#ffdf95');sfx('spark');if(msg)say(a,msg,'#ffe7a2')
}
function stunAround(a,r=192,dur=1.42){
 for(let e of S.enemies)if(dist(e,a)<r){e.wind=0;e.dash=0;e.stagger=max(e.stagger,dur)}
}
function frontHit(e,kind,n,a,sourceGun=run.gun){
 if(!frontTarget(e,sourceGun))return false;
 if(e.glyph==='string'){
  if(kind!=='shot'&&kind!=='blast')return false;
  e.hp=max(0,e.hp-n);e.flash=.12;
  if(e.hp<=0){signOff(e,'ОБРЫВ');stunAround(e,208)}
  return false
 }
 return true
}
function frontTarget(e,sourceGun=run.gun){
 if(S.n===2&&e.kind==='rift'&&!S.front.z[0].done)return false;
 if(S.n===3&&!e.lead&&S.enemies.some(b=>b.lead&&b.hp>0))return false;
 if(e.glyph==='string')return e.g===sourceGun&&!e.done;
 return !e.boss||!S.front.lock
}
function frontPhase(e,ph){newDuel(e,ph)}
function frontKill(e){
 let m=S.front;
 if(S.n===3&&e.lead){for(let q of S.enemies)if(!q.lead&&q.hp>0){q.hp=0;fx('ash',q.x,q.z,q.color,.72,{r:q.r})}}
 if(S.n===7&&m.drop.length<15)m.drop.push({...pos(e.x,e.z),life:13});
 if(S.n===27&&e.lastKind==='execute'&&m.chips<2&&S.done<6){m.chips++;m.casts++;sfx('pickup');say(p,'ДУША '+m.chips+'/2','#ffe995')}
}
function frontParry(){
 if(S.n===14){duelAct('parry');S.front.echoes.length=0;S.front.echoCD=5;say(p,'ТИШИНА','#95fbff');shock(p,220,'#abddff')}
}
function canFrontFire(){
 let m=S.front;
 if(S.n===25&&!m.z.some(v=>nearSign(v))){p.fire=.16;return false}
 if(S.n===12&&S.enemies.length){
  m.noise+=run.gun===0?.092:.19;
  if(m.noise>=1){m.noise=0;if(S.enemies.length<14){enemy('s',p.x<842?1430:229,-152,false,.8);enemy('w',p.x<842?1257:340,162,false,1);tag('ЭХО ПРОСНУЛОСЬ',1.45);sfx('boss')}}
 }
 return true
}
function frontMelee(){
 if(S.front.lock)duelAct('K');
 const m=S.front;
 if(S.n===5){let a=m.z.find(a=>!a.done&&nearSign(a));if(a){
   if(!a.hot)signOff(a,'ЗАКРЫТ');else if(a.cd<=0){a.cd=1.2;zone('blast',a.x,a.z,110,.74,{dmg:16,color:'#ff8b38'});sfx('warn')}
 }}
 if(S.n===8&&!S.enemies.length&&S.wave===S.count)for(let a of m.z)if(!a.done&&nearSign(a))signOff(a,'СЛОМАНО');
 if(S.n===12)m.noise=max(0,m.noise-.15)
}
function frontFury(){
 if(S.n===18&&!S.done&&nearSign(S.front.z[0])){signOff(S.front.z[0],'ОТТАЯЛО');S.front.freeze=0;stunAround(p,420,2.1)}
}
function frontRoll(){
 if(S.n===16&&S.front.cargo){let a=S.front.z[3];a.x=p.x;a.z=p.z;a.cd=.55;S.front.cargo=0;say(a,'ИСКРА','#ffcc7c')}
}
function frontMotion(vx,vz,dt){
 let n=S.n,m=S.front;
 if(n===15&&!S.gate){
  let grip=m.z.some(a=>a.done&&nearSign(a))?17:4.7;
  p.drx+=(vx-p.drx)*dt*grip;p.drz+=(vz-p.drz)*dt*grip;vx=p.drx;vz=p.drz
 }
 if(n===18&&m.freeze>4&&!S.done){vx*=.76;vz*=.76}
 if(n===20&&!S.gate)vx+=m.wind;
 p.x+=vx*dt;p.z+=vz*dt
}
function frontPath(e,d,a){
 if(S.n===21&&!e.boss&&d>145&&e.range<=208&&dist(e,S.front.z[0])>55)return ang(e,S.front.z[0]);
 // Mutated packs pressure new lanes, not larger health bars.
 if(S.c>=2&&e.type==='h'&&d>155&&d<430)a+=(e.stance<.5?-1:1)*.68;
 if(S.c>=3&&e.type==='r'&&d>242)a+=(e.stance<.5?-1:1)*.47;
 return a
}
function cartStep(a,dt){
 let m=S.front,hot=m.embers>0;
 if(hot||down('KeyE')){
  if(hot)m.embers=max(0,m.embers-dt);
  a.x+=dt*(hot?111:54);a.z=Math.sin((a.x-243)*.006)*112;a.value=(a.x-243)/1227
 }
}
function frontRelease(e){
 const m=S.front,n=S.n;
 if(n===14&&e.boss&&!m.echoCD)m.echoes.push({x:LENGTH-e.x,z:-e.z,t:1.04,tx:p.x,tz:p.z});
 if(S.c>=2&&e.type==='s'&&e.stance<.66){
  for(let offset of [-.30,.30])enemyOrb(e,e.a+offset,187,.7)
 }
 if(S.c>=3&&e.type==='t'){let sg=e.tz>0?-1:1;zone('blast',e.tx,e.tz+sg*174,74,1.36,e)}
 if(S.c>=4&&e.type==='u')zone('blast',e.x,e.z,98,1.24,e);
 if(S.c>=5&&e.type==='g'&&e.action==='slam')zone('line',0,e.z,49,1.1,e)
}
function interact(){
 if(S.front.lock)return duelAct('E');
 let n=S.n,m=S.front,z=m.z;
 if(n===11&&S.done<3){
  let k=z.find(a=>nearSign(a));if(!k)return false;
  if(k.id===SCORE[S.done][m.ix]){
   shock(k,103,'#b4faff');sfx('pickup');m.ix++;k.cd=.49;
   if(m.ix===3){m.ix=0;S.done++;stunAround(p,530);tag('ТАКТ '+ROM[S.done-1],.85)}
  }else{m.ix=0;say(k,'СНАЧАЛА','#ff7555');sfx('warn')}
  return true
 }
 if(n===9&&S.boss?.hp>0){let a=z.find(a=>nearSign(a)&&a.cd<=0);if(a){
  a.cd=9;S.hazards=S.hazards.filter(q=>q.kind!=='blast');shock(a,220,'#a6efff');stunAround(S.boss,115,1.3);sfx('spark');m.casts++;return true
 }}
 if(n===19&&S.boss?.hp>0&&m.rest<=0){
  let a=z.find(a=>nearSign(a));if(a){let b=z[1-a.id];m.rest=2.8;
   shock(a,164,'#91deff');p.x=b.x;p.z=b.z;p.ifr=.65;shock(b,134,'#91deff');sfx('dash');S.boss.stagger=.79;m.casts++;return true}
 }
 if(n===22&&m.load!==-1){let a=z[m.load];
  if(nearSign(a)){if(a.docked){signOff(a,'ПОГРУЖЕНО');m.load=-1}else say(a,'ЖДИ ПАРОМ','#ffe7a1');return true}
 }
 if(n===23&&S.done<4){let a=z[S.done];if(nearSign(a)){
  a.turn=(a.turn+1)%4;shock(a,91,'#b1f1ff');sfx('swap');if(a.turn===RAY[S.done])signOff(a,'ЛУЧ');return true
 }}
 if(n===27&&m.chips<2){let a=z.find(a=>a.glyph==='soul'&&!a.done&&nearSign(a));if(a){
  signOff(a,'ОСВОБОЖДЕНО',false);m.chips++;m.saved++;return true
 }}
 return false
}
function offSegment(a,b){
 let x=b.x-a.x,z=b.z-a.z,u=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1),0,1);
 return Math.hypot(p.x-a.x-u*x,p.z-a.z-u*z)
}
function frontStep(dt){
 if(S.gate)return;
 const m=S.front,z=m.z,n=S.n,t=S.time,b=S.boss,boss=b&&b.hp>0,enemyAlive=S.enemies.length;
 for(let a of z)decay(a,dt,['cd','flash']);
 decay(m,dt,['rest','echoCD','shadowCD','urgent']);
 duelStep(dt);if(mode!=='play')return;
 switch(n){
 case 2:if(!z[0].done&&nearSign(z[0])){signOff(z[0],'НАСТРОЕНО',false);toast('Сломай три лиловых столба',2.1)}break;
 case 4:if(boss&&!m.lock&&b.dash>0)for(let a of z)if(!a.done&&nearSign(a,b)){
  signOff(a,'ОБВАЛ',false);stunAround(b,148,2.1);harm(b,246,'bell');m.casts++;break
 }break;
 case 5:for(let a of z)a.hot=(t+a.id*1.35)%4.8<1.88;break;
 case 6:for(let a of z)if(!a.done){
  a.pinned=S.enemies.some(e=>dist(a,e)<147);
  if(!a.pinned||nearSign(a)&&down('KeyE'))a.x+=dt*(a.pinned?52:69);
  a.value=clamp((a.x-a.x0)/(1490-a.x0),0,1);a.z=a.z0+26*Math.sin(a.x*.009);
  if(a.x>=1490)signOff(a,'ВЫВЕДЕНЫ')
 }break;
 case 7:for(let a of m.drop){a.life-=dt;if(dist(a,p)<88){m.embers=min(9,m.embers+2.6);a.life=0;sfx('pickup')}}
 m.drop=m.drop.filter(a=>a.life>0);break;
 case 8:for(let a of z)if(!a.done&&S.enemies.some(e=>e.appear<=0&&nearSign(a,e))){signOff(a,'ЛОВУШКА');stunAround(a);for(let e of S.enemies)if(dist(a,e)<149)harm(e,83,'grate')}break;
 case 10:for(let a of z)if(!a.done&&nearSign(a)){a.value+=dt*.84;if(a.value>=1){signOff(a,'ОБРЫВ');stunAround(a,193)}}break;
 case 12:m.noise=max(0,m.noise-dt*.063);break;
 case 13:{
  m.shadow=pos(LENGTH-p.x,p.z);let a=firstMark();
  if(a&&(nearSign(a)||nearSign(a,m.shadow))){a.value+=dt*1.4;if(a.value>=1){signOff(a,'СОЗВУЧИЕ');stunAround(m.shadow,151)}}
  break}
 case 14:for(let a of m.echoes){
  a.t-=dt;
  if(a.t<=0&&boss){let echo={x:a.x,z:a.z,dmg:17,color:'#c482ff'};for(let i=-1;i<=1;i++)enemyOrb(echo,Math.atan2(a.tz-a.z,a.tx-a.x)+i*.23,234);shock(echo,117,echo.color);sfx('bolt');m.casts++}
 }m.echoes=m.echoes.filter(a=>a.t>0);break;
 case 15:if(p.roll>0)for(let a of z)if(!a.done&&nearSign(a)){signOff(a,'РАЗЛОМ');stunAround(a,212)}break;
 case 16:if(S.done<3){
  let a=z[3];
  if(!m.cargo&&a.cd<=0&&nearSign(a)){m.cargo=1;sfx('pickup');say(p,'ИСКРА','#ffdc6b')}
  if(m.cargo&&nearSign(z[S.done])){signOff(z[S.done],'ЗАРЯД');m.cargo=0;a.x=a.x0;a.z=a.z0}
 }break;
 case 17:if(S.done<8){
  let a=z[S.done],last=z[S.done-1];
  if(last&&!m.lost&&offSegment(last,a)>123){m.lost=true;m.saved++;say(p,'ВЕРНИСЬ','#ff9780')}
  if(m.lost&&nearSign(last))m.lost=false;
  if(!m.lost&&nearSign(a))signOff(a,'СЛЕД')
 }break;
 case 18:if(!S.done){
  m.freeze+=dt;
  for(let a of z)if(a.glyph==='stove'&&nearSign(a)){m.freeze=0;if(!a.cd&&!p.fury){a.cd=3.15;rage(55);sfx('pickup');shock(a,86,'#ffb476')}}
 }break;
 case 20:
  m.wind=63*Math.sin(t*.89);
  for(let a of z)if(!a.done){a.x=a.x0+161*Math.sin(t*1.04+2*a.id);a.z=a.z0+104*Math.cos(t*1.42+3*a.id);if(nearSign(a))signOff(a,'ПОДХВАЧЕНО')}
 break;
 case 21:{
   let a=z[0],close=S.enemies.filter(e=>!e.appear&&!e.stagger&&dist(a,e)<139).length;
   if(close)a.value-=dt*min(3,close)*[.012,.025,.032][run.diff];
   if(nearSign(a)&&down('KeyE'))a.value=min(1,a.value+dt*(close?.039:.14));
   if(a.value<=0){a.value=0;m.failed='Вышка пала';setMode('dead');sfx('death')}
  break}
 case 22:
  // The ferry crosses the three berths twice per cycle. Cargo can be
  // taken in any order, with the first free station suggested in the HUD.
  m.ferry=850-537*Math.cos(t*1.11);
  for(let a of z)if(!a.done){
   if(a.glyph==='cargo'){if(m.load===-1&&nearSign(a)){m.load=a.id-3;signOff(a,'ГРУЗ '+ROM[m.load],false)}}
   else a.docked=abs(m.ferry-a.x)<178
  }break;
 case 24:if(boss){
  for(let a of z)a.z=a.z0+Math.sin(t*.94+a.id)*82;
  m.sun-=dt;
  if(m.sun<1.25&&!m.warn){sfx('warn');m.warn=1}
  if(m.sun<=0){let safe=z.some(a=>nearSign(a));m.sun=5.8-b.phase*.5;m.warn=0;
   if(safe){m.casts++;shock(p,220,'#ffd265');harm(b,345,'sun');stunAround(b,80,.72)}
   else{take(26,null,false);shock(p,266,'#ff6e4a')}
   sfx('blast')
  }
 }break;
 case 25:
  for(let a of z){a.x=a.x0+Math.cos(t*.62+PI*a.id)*262;a.z=a.z0+Math.sin(t*.83+PI*a.id)*116}break;
 case 26:
  if(enemyAlive){m.trail.push({x:p.x,z:p.z,t});
   while(m.trail.length>1&&m.trail[0].t<t-2.1)m.shadow=m.trail.shift();
   if(m.shadow&&dist(m.shadow,p)<62&&!m.shadowCD){take(17,null,false);m.shadowCD=.91;shock(m.shadow,86,'#f16980')}
  }else m.shadow=null;break;
 case 27:
  if(m.chips===2&&nearSign(z[0])){S.done+=2;m.chips=0;shock(z[0],163,'#ffd991');sfx('pickup');say(z[0],'ДАР '+S.done+'/6','#ffe995')}
  if(!enemyAlive&&S.wave===S.count&&S.done<S.goal&&m.chips<2&&!z.some(a=>a.glyph==='soul'&&!a.done)){
   let missing=6-S.done-m.chips;
   for(let i=0;i<missing;i++)z.push({x:282+225*i,z:i%2?152:-144,r:98,done:false,id:z.length,glyph:'soul',cd:0})
  }
 break;
 case 29:break
 }
}
