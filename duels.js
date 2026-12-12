"use strict";
// City keepers have two break points, not extra hit-point pools.
// Each one asks the player to read a different signal in the arena.
const SEALS=[
 ['Раскачай колокол ударом K. Уйди до падения Звонаря.','Удар K у колокола. Рывком уйди с линии сближения.'],
 ['Нажми E у синего бака. Охлади щит Литейщика.','Пройди к следующему баку через огненный ряд. Нажми E.'],
 ['Отрази синий призыв или рассей двойника клавишей E.','Два голоса. Лови вспышки Shift или гаси тени вблизи E.'],
 ['Уйди через подсвеченную арку, нажав E.','Пройди сквозь обе арки, чтобы расколоть лёд.'],
 ['Укройся в тени. E напомнит Солнцу о затмении.','Меняй тень после каждой вспышки. Нажми E в круге.'],
 ['Соедини печати: коснись их по очереди.','Беги по созвездию. Береги рывок для последней печати.']
];
function sealNode(){let m=S.front;return m.duel?.queue[0]}
function duelBrief(){return SEALS[S.c][S.boss?.phase===2?1:0]}
function newDuel(e,phase){
 let c=S.c,m=S.front,z=m.z,pickOne=points=>points.reduce((best,a)=>dist(a,p)>dist(best,p)?a:best);
 let q=[],phase3=phase===2,k=phase3&&run.diff>0?2:1,begin;
 m.lock=true;m.warn=0;
 if(c===0){z.forEach(a=>a.done=false);begin=pickOne(z);q=[begin,...z.filter(a=>a!==begin).sort((a,b)=>dist(b,begin)-dist(a,begin))].slice(0,k)}
 if(c===1){begin=pickOne(z);q=[begin,z[1-begin.id]].slice(0,k)}
 if(c===2){
  z.length=0;
  for(let i=0;i<k;i++){let b={glyph:'shadeVoice',id:i,x:(i===0)===(p.x<851)?1365:330,z:i===0?-147:148,done:false,r:124,value:0,cd:0};z.push(b);q.push(b)}
 }
 if(c===3){begin=pickOne(z);q=[begin,z[1-begin.id]].slice(0,k);m.rest=0}
 if(c===4){begin=pickOne(z);q=[begin,z[1-begin.id]].slice(0,k);m.sun=[5.62,4.35,3.8][run.diff]}
 if(c===5){
  z.length=0;let points=phase3?[[1427,-174],[485,-74],[915,184],[283,142]]:[[390,-144],[1343,151]];
  for(let [i,[x,d]] of points.entries()){let b={glyph:'seal',id:i,x,z:d,done:i>0,r:117,value:0,cd:0};z.push(b);q.push(b)}
 }
 for(let a of q)a.cd=0;
 m.duel={queue:q,at:0,beam:null,time:0,beat:0,rest:0,alarm:1.04,phase};
 e.wind=0;e.dash=0;e.cd=.78;e.stagger=.46;e.jumping=0;
 toast(duelBrief(),3.4);shock(e,219,'#cca3ff');sfx('boss')
}
function breakDuet(){
 let m=S.front,b=S.boss,du=m.duel,c=S.c;
 if(!m.lock||!du||!du.queue.length||!b)return;
 let a=du.queue.shift();du.at++;m.casts++;du.rest=.38;du.beam=null;
 if(c===0||c===2||c===5)a.done=true;
 if(c===5&&du.queue.length)du.queue[0].done=false;
 shock(a,146,'#8be2ff');sfx('spark');
 if(!du.queue.length){
  m.lock=false;m.breaks=(m.breaks||0)+1;du.rest=0;S.toastT=0;
  b.stagger=1.27;b.wind=0;b.dash=0;b.jumping=0;b.cd=1.18;
  shock(b,229,'#ffec92');tag('ЩИТ РАЗБИТ',1.14);
  if(c===4){m.sun=5.32;m.warn=0}
 }else{toast('Следующий знак  •  '+duelBrief(),2.13);m.sun=max(m.sun,3.05);m.warn=0}
}
function duelAct(method){
 let m=S.front,b=S.boss,c=S.c,a=sealNode(),du=m.duel;
 if(!m.lock||!a||!b||du.rest>0||du.beam)return false;
 if(c===2&&method==='parry'){breakDuet();return true}
 if(!nearSign(a))return false;
 if(c===0&&method==='K'){
  du.beam={x:a.x,z:a.z,ox:b.x,oz:b.z,t:1.06,kind:'bell'};b.wind=0;b.dash=0;b.stagger=1.2;
  sfx('warn');say(a,'УЙДИ','#ff8169');return true
 }
 if(method!=='E')return false;
 if(c===1){
  S.hazards=S.hazards.filter(a=>a.kind!=='blast');a.cd=6.7;shock(a,226,'#99deff');breakDuet();return true
 }
 if(c===2){m.echoes.length=0;breakDuet();return true}
 if(c===3){
  let dest=m.z[1-a.id];p.x=dest.x;p.z=dest.z;p.ifr=.57;m.rest=1.6;shock(p,123,'#a2edff');
  breakDuet();return true
 }
 if(c===4){breakDuet();shock(b,197,'#ffdc7e');return true}
 return false
}
function duelStep(dt){
 let m=S.front,b=S.boss,c=S.c;
 if(!b||b.hp<=0)return;
 if(m.lock){
  let du=m.duel,a=sealNode();du.time+=dt;du.rest=max(0,du.rest-dt);
  if(c===5&&a&&nearSign(a))breakDuet();
  if(c===4&&m.sun<=dt&&nearSign(a)){breakDuet();return}
  if(du.beam){
   let q=du.beam;q.t-=dt;
   if(q.t<.37){let u=clamp(1-q.t/.37,0,1);b.x=q.ox+(q.x-q.ox)*u;b.z=q.oz+(q.z-q.oz)*u}
   if(q.t<=0){shock(a,165,'#ffab69');if(dist(p,a)<151)take(b.dmg,b,false);breakDuet()}
  }
 }
 if(mode!=='play')return;
 // Parallel, clearly marked patterns stay active during the fight. A
 // perfect counter and the right route can prevent the cast entirely.
 m.chime=(m.chime??1.48)-dt;if(m.chime>0)return;
 let ph=b.phase,hard=run.diff===2,i=m.rhythm=(m.rhythm||0)+1;
 m.chime=[4.65,3.46,2.77][run.diff]-ph*.29;
 if(!run.diff&&ph===0)return;
 let hazard=(type,x,z,r,delay,mult=1)=>zone(type,x,z,r,delay,{dmg:b.dmg*mult,color:b.color});
 let warn=run.diff===0?1.33:run.diff===1?1.06:.887,sgn=p.x<855?1:-1;
 if(c===0){
  // Concentric hammer beats leave a safe channel between the lanes.
  hazard('line',0,p.z,55,warn,.94);
  if(ph>0)hazard('line',0,p.z+(p.z<0?150:-150),53,warn+.47,.85);
  if(ph===2&&hard)hazard('blast',p.x,p.z,79,warn+1.14,.91)
 }else if(c===1){
  // Fire walks along the bridge. Run towards the empty edge or use a tank.
  for(let j=0;j<3+ph;j++)hazard('blast',p.x+sgn*j*104,p.z+Math.sin(j*1.6)*69,94,warn+j*.21);
  if(hard)hazard('blast',p.x-146*sgn,p.z,76,warn+.34,.81)
 }else if(c===2){
  for(let a of m.z.filter(a=>!a.done))m.echoes.push({x:a.x,z:a.z,tx:p.x,tz:p.z,t:.76});
  if(!m.lock||hard){for(let j=-1;j<=1;j++)enemyOrb(b,ang(b,p)+j*.17,231+ph*33,.82)}
  if(ph===2)hazard('column',p.x,0,72,warn+.35,.83)
 }else if(c===3){
  let from=p.z>=0?1:-1;
  for(let j=0;j<2+ph;j++)hazard('line',0,from*(202-125*j),54,warn+j*.32);
  if(hard||ph===2)hazard('column',p.x,0,69,warn+.37,.84)
 }else if(c===4){
  hazard('column',p.x,0,85,warn);
  if(ph>0)hazard('column',p.x-144*sgn,0,77,warn+.4);
  if(ph===2||hard)hazard('line',0,p.z,51,warn+.83)
 }else{
  // Each measure is a distorted motif from a different district.
  if(i%3===0){for(let j=0;j<3+ph;j++)hazard('blast',p.x+sgn*j*103,p.z-j*54*Math.sign(p.z),91,warn+j*.18)}
  else if(i%3===1){hazard('line',0,p.z,66,warn);hazard('column',p.x,0,80,warn+.51)}
  else{for(let j=-2-ph;j<=2+ph;j++)enemyOrb(b,ang(b,p)+j*.225,238+ph*24,.69);hazard('blast',p.x,p.z,107,warn+.21)}
  if(hard&&ph>0)hazard('column',p.x+sgn*161,0,59,warn+1.01,.71)
 }
 sfx('warn')
}
function designate(e,i){
 if(e.boss||run.diff===0||S.n===0&&S.wave<3||!S.n&&i>0)return;
 if(i!==1&&!(run.diff===2&&i===5))return;
 e.charged=1+(S.n+S.wave+i)%4;e.charmTime=1.8+i*.23
}
function lastSignal(e){
 if(!e.charged||e.boss||e.lastKind==='parry')return;
 if(e.lastKind==='execute'&&e.riposte)return;
 let dir=p.x<855?1:-1,t=[1.54,1.04,.89][run.diff];
 let sig={color:'#ff6c5a',dmg:[11,20,23][run.diff]};
 if(e.charged===1)zone('line',0,p.z,58,t,sig);
 if(e.charged===2)zone('column',p.x,0,84,t,sig);
 if(e.charged===3)for(let i=0;i<2;i++)zone('blast',p.x+i*148*dir,p.z,91,t+.33*i,sig);
 if(e.charged===4){zone('blast',p.x,p.z,103,t,sig);if(run.diff===2)zone('blast',p.x-dir*163,p.z,90,t+.4,sig)}
 sfx('warn')
}
