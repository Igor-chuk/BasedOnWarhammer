"use strict";
// Standalone sparring with the six keepers. No campaign save, restore, or
// earned perks are involved. Each opponent, loadout and difficulty has its
// own local best time; the roster opens even with no campaign progress.
const ARENA_KEY='litany-xiii:duels:v1';
const KITS=[
 ['Дозор','Парирование и броня', [7,8,2,8,1,1,2,8,3,3,8,3,1,7,3,5,1,5,3,2,0,1,2,7,2,0,0,7,0]],
 ['Буря','Огонь и боезапас', [2,4,2,6,2,5,4,3,2,4,6,6,2,4,5,3,7,5,1,0,1,3,7,8,1,6,5,3,8]],
 ['Натиск','Клинок и добивания', [3,0,7,3,8,3,0,3,7,6,0,7,1,3,6,0,7,8,0,6,1,5,8,2,6,5,8,1,2]]
];
let arenaChoice=0,arenaDiff=1,arenaKit=0,arenaNew=false;
function arenaId(){return [arenaChoice,arenaDiff,arenaKit].join(':')}
let arenaMemory=null;
function arenaScores(){
 if(arenaMemory)return arenaMemory;
 const value=read(ARENA_KEY);
 return arenaMemory=value&&typeof value==='object'&&!Array.isArray(value)?value:{}
}
function arenaBest(){
 const v=arenaScores()[arenaId()];
 return Number.isFinite(v)&&v>0?v:0
}
function duelTime(t){
 const tenths=Math.floor(t*10);
 return timeFmt(tenths/10)+','+tenths%10
}
function arenaLoad(){
 let a=Array(9).fill(0);
 for(let id of KITS[arenaKit][2].slice(0,4+arenaChoice*5))a[id]++;
 return a
}
function arenaOpen(){setMode('arena');activeMenu=arenaChoice}
function arenaStart(falls=0){
 run=fresh(arenaDiff);run.challenge=true;run.level=arenaChoice*5+4;
 run.passages=(arenaChoice+1)*3;run.perks=arenaLoad();run.falls=falls;
 stage()
}
function arenaComplete(){
 if(!run?.challenge||mode!=='play')return;
 let records=arenaScores(),old=arenaBest();
 arenaNew=!old||S.time<old;
 if(arenaNew){records[arenaId()]=S.time;store(ARENA_KEY,records)}
 setMode('arenaWon');sfx('victory')
}
function arenaPortrait(c,x,y,k){
 let type='ABCDEF'[c],cfg=SPEC[type],C=cfg[6];
 ellipse(x,y,145*k,22*k,'#080c19bc',C+'4a',2);
 glow(x,y-131*k,169*k,C,.32);
 let actor={type,boss:true,r:cfg[3],face:-1,id:c,phase:1,walk:0,move:0,wind:0,color:C};
 creature(actor,x,y,k*45/cfg[3],clock)
}
function arenaScreen(){
 let c=arenaChoice,kit=KITS[arenaKit],a=CAM[c];
 scenery(c,4,727+Math.sin(clock*.13)*45,clock);shade();vignette('#060812','cc');
 panel(72,40,1136,642);
 if(mode==='arenaWon'){
  arenaPortrait(c,897,501,1.18);label('ПОЕДИНОК   /   '+DIFF[arenaDiff].toUpperCase(),143,122);
  text('Хранитель пал',141,196,56,cream,'left','serif');
  label(a[3],144,251,15,ice);
  statrow(143,317,'Время поединка',duelTime(S.time),465);
  statrow(143,368,'Парирования  /  добивания',run.parry+' / '+run.finish,465);
  statrow(143,419,'Комплект',kit[0],465);
  text(arenaNew?'Личный рекорд!':'Лучшее время: '+duelTime(arenaBest()),144,479,23,gold,'left','serif');
  button(143,555,261,53,'Повторить',()=>arenaStart(),true);
  button(421,555,287,53,'Выбрать хранителя',arenaOpen);
  button(729,555,285,53,'Главное меню',()=>setMode('title'));
  return
 }
 label('БРАТСТВО XIII     /     ИСПЫТАНИЯ',128,90,13);
 text('Поединки',125,150,51,cream,'left','serif');text('Сразу к боссу. Сохранение кампании не меняется.',129,200,17,soft,'left','light');
 for(let i=0;i<6;i++){
  const y=243+i*52;
  button(128,y,355,43,(i+1)+'    '+SPEC['ABCDEF'[i]][0],()=>{arenaChoice=i;activeMenu=i},i===c);
  if(i===c){poly([106,y+21,117,y+13,117,y+29],gold);line(502,y+21,536,y+21,gold,2)}
 }
 label(ROM[c]+'   /   '+a[9][0].toUpperCase(),835,100,13,ice,'center');
 arenaPortrait(c,836,415,.98);
 line(550,441,1134,441,gold+'66');
 const tips=['Ударь K по колоколу и уйди из-под обвала.','Сбрось жар через отмеченный бак клавишей E.','Отрази голос или нажми E рядом с двойником.','Нажми E у подсвеченной арки, чтобы пройти за спину.','Скройся в тени. E в круге отразит вспышку.','Следуй за светом: две печати, затем четыре.'];
 text(tips[c],839,478,18,cream,'center');
 let best=arenaBest();
 text(best?'Рекорд этого комплекта: '+duelTime(best):'Три фазы   •   Два разрыва щита   •   '+(4+c*5)+(c===0||c===4?' обета':' обетов'),839,529,15,gold,'center','light');
 button(128,574,142,48,'Назад',()=>setMode('title'),false,true);
 button(287,574,230,48,'Сложность: '+DIFF[arenaDiff]+'  ›',()=>{arenaDiff=(arenaDiff+1)%3},false,true);
 button(534,574,253,48,'Комплект: '+kit[0]+'  ›',()=>{arenaKit=(arenaKit+1)%3},false,true);
 button(805,574,327,48,'В бой    /    Пробел',()=>arenaStart(),true);
 text(kit[1]+'    •    Клавиши 1–6: выбрать хранителя.  Tab в бою: открыть приказ.',129,650,14,soft,'left','light')
}
