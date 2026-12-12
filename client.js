"use strict";
let audio,bus,score,noise,beat=0,nextNote=0,scene=0,volume=1,lastSfx={},menuBack='title',hoverMenu=-1,askAction,focusMode='mouse',lastClick=0;
function audioStart(){
 try{
 if(!audio){
  let A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  audio=new A();let limiter=audio.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=8;limiter.connect(audio.destination);
  bus=audio.createGain();bus.connect(limiter);score=audio.createGain();score.connect(bus);
  noise=audio.createBuffer(1,audio.sampleRate*1.6,audio.sampleRate);let v=noise.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;
  adjustAudio();nextNote=audio.currentTime+.05
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch(e){audio=null}
}
function adjustAudio(){if(!audio)return;bus.gain.setTargetAtTime(opts.vol,audio.currentTime,.035);score.gain.setTargetAtTime(opts.music,audio.currentTime,.05)}
function note(a,b,d,v,k='sine',delay=0,where=bus){
 if(!audio||!v||!where)return;
 let t=audio.currentTime+delay,amp=audio.createGain(),o,filter;
 if(k==='noise'){
  o=audio.createBufferSource();o.buffer=noise;o.loop=true;filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(a,t);filter.frequency.exponentialRampToValueAtTime(max(1,b),t+d);o.connect(filter);filter.connect(amp);
 }else{
 o=audio.createOscillator();o.type=k;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(max(1,b),t+d);o.connect(amp)
 }
 amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(v,t+min(d*.083,.084));amp.gain.exponentialRampToValueAtTime(.0001,t+d);amp.connect(where);o.start(t);o.stop(t+d+.03)
}
function sfx(k){
 if(!audio||!opts.vol)return;let now=audio.currentTime;
 if((lastSfx[k]||-1)>now-.055)return;lastSfx[k]=now;
 let hit=(f,v=.35)=>{note(f,32,.31,v);note(2200,110,.31,v*.8,'noise');note(85,28,.26,v*.7,'triangle',.023)};
 let bell=(f=449,d=.49,v=.12)=>{for(let m of [1,1.49,2.01,3.98])note(f*m,f*m*.986,d,v/m,'sine',m*.006)};
 switch(k){
 case 'shot':hit(173,.38);note(4900,590,.092,.52,'noise');note(810,80,.11,.08,'sawtooth');break;
 case 'boom':hit(129,.58);note(3500,312,.38,.55,'noise');note(75,25,.5,.32);break;
 case 'plasma':note(780,62,.32,.24,'triangle');note(112,214,.34,.15,'sawtooth');hit(134,.3);break;
 case 'guard':case 'swap':case 'load':note(5300,1100,.11,.21,'noise');bell(561,.16,.042);note(222,94,.12,.17,'triangle',.093);break;
 case 'heavy':case 'finish':case 'slash':note(300,3600,.17,.4,'noise');note(92,35,.29,.145,'sawtooth');note(123,36,.19,.33,'triangle',.1);if(k!=='slash')hit(140,.39);if(k==='finish')bell(243,.59,.19);break;
 case 'dash':note(1750,160,.28,.35,'noise');note(105,41,.19,.22);break;
 case 'step':note(78,39,.134,.21);note(770,140,.111,.14,'noise');break;
 case 'parry':bell(631,.71,.22);hit(165,.28);break;
 case 'hurt':case 'blast':hit(145,.42);note(66,49,.19,.14,'sawtooth');break;
 case 'chip':note(1682,390,.055,.07,'triangle');note(4100,194,.11,.12,'noise');break;
 case 'warn':case 'ping':bell(k==='warn'?223:839,.32,.066);break;
 case 'bolt':note(450,192,.27,.15,'triangle');break;
 case 'boss':case 'death':note(95,21,1.86,.42,'triangle');note(76,28,1.88,.18,'sawtooth');note(970,165,1.69,.2,'noise');break;
 case 'victory':case 'wave':bell(293,1.46,.17);note(220,247,1.4,.15,'triangle',.22);note(435,440,1.29,.135,'sine',.42);break;
 case 'spark':case 'pickup':bell(k==='spark'?477:739,.43,.12);break;
 default:bell(478,.19,.07)
 }}
function musicScene(c){scene=c;beat=0;if(audio)nextNote=audio.currentTime+.14}
function musicTick(){
 if(!audio||audio.state!=='running'||!opts.music||!opts.vol)return;
 let time=audio.currentTime;if(nextNote<time)nextNote=time+.025;
 let fight=mode==='play',intense=fight&&S.boss?.hp>0;
 while(nextNote<=time+.12){
 let i=beat%32,j=Math.floor(beat/8)%8,delay=nextNote-time,freq=[73.42,65.41,77.78,82.41,87.31,69.3][scene]*Math.pow(2,[0,-2,-5,-4,0,3,-2,-5][j]/12),step=(intense?.135:fight?.18:.26);
 if(i%8===0){
 for(let f of [.5,1,1.498,2.01])note(freq*f,freq*f*.993,step*14,.155/f,'triangle',delay,score);
 note(600,180,step*10,.099,'noise',delay,score)}
 if(i%4===0||fight&&[7,10,19,27,30].includes(i)){
 note(112,28,.46,fight?.46:.2,'sine',delay,score);note(830,85,.28,.25,'noise',delay,score)
 }
 if(fight&&i%2===0){note(3700,260,.09,i%4?.086:.038,'noise',delay,score);note(freq,freq*.47,.18,.113,'triangle',delay,score)}
 if([0,5,8,11,14,18,22,26,29].includes(i)){let k=[2,2.38,3,2.67,4,3.56,2,1.5][(i+j+scene)%8];note(freq*k,freq*k,step*5,.066,'sine',delay,score);note(freq*k*2.013,freq*k*2,step*7,.022,'triangle',delay,score)}
 beat++;nextNote+=step
 }}
function edge(x,y,w,h,c=gold){
 for(let sx of [1,-1])for(let sy of [1,-1]){let a=x+(sx<0?w:0),b=y+(sy<0?h:0);stroke([a,b+sy*14,a,b,a+sx*14,b],c,1.6)}
}
function label(t,x,y,size=13,c=gold,align='left'){text(t,x,y,size,c,align,'ui',2)}
function panel(x,y,w,h){rect(x,y,w,h,'#090d17ed');edge(x,y,w,h,gold+'c0')}
function button(x,y,w,h,t,fn,primary=false,small=false){
 let i=ui.length,over=focusMode==='mouse'?hoverMenu===i:activeMenu===i;ui.push({x,y,w,h,fn});
 if(focusMode==='keys')primary=over;
 let fill=over?'#f4d395':primary?'#d8ae6f':'#0a111dee';
 poly([x,y,x+w-12,y,x+w,y+12,x+w,y+h,x+11,y+h,x,y+h-11],fill,over?cream:gold+'a9',1.25);
 if(!small){line(x+6,y+4,x+6,y+h-12,(primary||over)?'#553218':gold,2);text(t,x+22,y+h*.51,18,(primary||over)?ink:cream);text('›',x+w-21,y+h*.48,30,(primary||over)?ink:gold,'center','book')}
 else text(t,x+w/2,y+h/2,15,(primary||over)?ink:cream,'center')
}
function uiAt(x,y){return ui.findIndex(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
function select(i){if(i>=0&&ui[i]){audioStart();sfx('select');ui[i].fn();hoverMenu=-1}}
function openHelp(){menuBack=mode==='play'?'pause':mode;setMode('help')}
function openOpts(){transferNotice='';menuBack=mode==='play'?'pause':mode;setMode('options')}
function ask(msg,fn){askAction=[msg,fn,mode];setMode('ask')}
function menu(){
 scenery(0,0,615+Math.sin(clock*.09)*64,clock);
 rect(0,0,1280,720,grad(0,0,0,720,'#07081322','#05071100','#080812ed'));
 glow(967,293,366,'#ff7024',.43);
 knight({face:-1,walk:0,move:0},987,1118+4*Math.sin(clock*.9),6.42,clock,true);
 rect(0,0,1280,720,grad(0,0,920,0,'#060810fa','#090b13f3','#090a12ae','#090b0f00'));
 vignette('#040711','bf');
 crest(107,83,.86,gold);line(145,79,178,79,gold,1);
 label('Б Р А Т С Т В О    /    X I I I',199,79,13,cream);
 text('ПОСЛЕДНЯЯ',80,194,71,cream,'left','serif',1.5);text('ЛИТАНИЯ',76,279,94,gold,'left','serif',.5);
 line(84,345,542,345,gold+'79');label('ШЕСТЬ ГЛАВ    /    ТРИДЦАТЬ ПРИКАЗОВ    /    1.1',86,325,12,soft);
 let y=382;
 if(saved){button(85,y,378,52,saved.won?'Итоги кампании':'Продолжить   •   '+ROM[Math.floor(saved.level/5)]+' / '+(saved.level%5+1),()=>{if(saved.won){run=structuredClone(saved);setMode('won')}else resume()},true);y+=62}
 button(85,y,378,52,'Новая кампания',()=>setMode('difficulty'),!saved);y+=63;
 button(85,y,378,49,'Управление',openHelp);y+=60;
 button(85,y,378,49,'Настройки',openOpts);label('ENTER    ВЫБОР     •     F11    ВЕСЬ ЭКРАН',85,669,12,soft);
 button(822,613,374,52,'Поединки с боссами    /    B',arenaOpen);
 if(!storageOK)text('Нет доступа к хранилищу. Прогресс только до закрытия окна.',84,700,14,red)
}
const DIFF=['Паломник','Рыцарь','Мученик'];
function difficulty(){
 panel(243,101,794,514);label('I   /   ВЫБОР ОБЕТА',308,159);text('Уровень сложности',307,210,39,cream,'left','serif');
 ['Для знакомства с боем. Враги слабее.','Возвращай здоровье ответом после парирования.','Атаки чаще. Восстановление требует точности.'].forEach((t,i)=>{
  let y=271+i*76;
  button(305,y,190,52,DIFF[i],()=>{let go=()=>{run=fresh(i);opts.diff=i;store(OPT,opts);setMode('brief')};saved?ask('Начать заново и заменить сохранение?',go):go()},i===1);
  block(t,519,y+20,440,16,soft)
 });button(307,524,190,42,'Назад',()=>setMode('title'),false,true)
}
function briefing(){
 let c=Math.floor(run.level/5),a=CAM[c];
 scenery(c,0,711,clock);rect(0,0,1280,720,'#0507139c');
 panel(184,75,912,568);label('ГЛАВА  '+ROM[c]+'   /   '+a[1].toUpperCase(),247,135,13);
 text(a[0],245,196,49,cream,'left','serif');line(246,239,1029,239,gold+'75',1);
 label('ЛИРА   •   ВХОДЯЩАЯ СВЯЗЬ',249,282,13,ice);block(a[2],247,326,780,23,cream,1.4,'book');
 if(!c){
  text('W A S D   движение в глубину      ЛКМ / J   огонь      ПКМ / K   клинок',248,444,17,cream);
  text('E   добивание и броня      Shift   отбить синий удар      Пробел   уклониться',248,477,17,cream);
  text('Q   ярость         1 / 2 / 3   арсенал         Esc   пауза         F1   все приёмы',248,510,17,cream)
 }else{label('ХРАНИТЕЛЬ   /   '+a[3],249,444,13);block(a[4],248,478,779,18,soft);text(RULES[c][0]+'   /   '+RULES[c][1],248,518,16,ice,'left','light')}
 button(248,555,370,54,'К бою   /   Enter',()=>{save();stage()},true);button(638,555,229,54,'Управление',openHelp,false,true)
}
function statrow(x,y,left,right,w=520){text(left,x,y,17,soft,'left','light');text(right,x+w,y,18,cream,'right');line(x,y+21,x+w,y+21,gold+'32')}
function shade(){rect(0,0,W,H,'#050811be')}
function upgrade(){
 shade();label('РУБЕЖ  '+(run.level+1)+' / 30    •    '+cfg[0].toUpperCase()+'    /    ЗАЧИЩЕНО',640,98,14,gold,'center');
 text('Выбери усиление',640,165,53,cream,'center','serif');text('Обет действует до конца кампании',640,218,18,soft,'center','light');
 for(let i=0;i<S.offers.length;i++){
  let id=S.offers[i],o=PERKS[id],x=88+i*377,y=274;
  let active=focusMode==='mouse'?hoverMenu===i:activeMenu===i;
  rect(x,y,348,282,grad(x,y,x,y+282,active?'#283c56':'#101d2e','#0a0d16'));edge(x,y,348,282,active?cream:gold);
  insignia(id,x+51,y+51,1.0);label('ОБЕТ   '+(perk(id)+1)+' / '+o[2],x+94,y+50,12,gold);
  text(o[0],x+29,y+108,27,cream,'left','serif');block(o[1],x+29,y+156,283,16,soft);
  button(x+28,y+214,290,43,(i+1)+'     Принять',()=>choose(i),active,true);
  Object.assign(ui[i],{x,y,w:348,h:282})
 }
 text(run.level%5===3?VOYAGES[S.c][2]:ORDERS[run.level+1][2],640,664,16,ice,'center','light');
 text('Следующий рубеж:  '+(run.level%5===3?'За Лиру  /  '+VOYAGES[S.c][0]:CAM[Math.floor((run.level+1)/5)][5+(run.level+1)%5][0])+'     •     Автосохранение после выбора',640,621,17,cream,'center','light')
}
// JSON contains a compact campaign checkpoint only. No path, profile or
// account information. Keep only the known primitive fields on input.
let transferNotice='';
function decodeRecord(source){
 if(!valid(source)||!Number.isInteger(source.diff)||source.diff<0||source.diff>2||!Number.isInteger(source.gun)||source.gun<0||source.gun>(source.level>=3?2:source.level>=1?1:0))return null;
 const r=fresh(source.diff);
 for(let k of ['level','game','kills','bosses','finish','parry','falls','shots','gun','chain']){
  let n=k==='chain'?(source.chain??0):source[k];if(!Number.isFinite(n)||n<0||n>1000000000||k!=='game'&&!Number.isSafeInteger(n))return null;r[k]=n
 }
 if(!Array.isArray(source.secret)||source.secret.length>6||source.secret.some(x=>!Number.isInteger(x)||x<0||x>5)||new Set(source.secret).size!==source.secret.length)return null;
 if(source.perks.some((x,i)=>!Number.isInteger(x)||x<0||x>PERKS[i][2])||source.perks.reduce((a,b)=>a+b,0)!==r.level)return null;
 if(typeof source.won!=='boolean'||source.won&&r.level!==29||r.bosses!==(source.won?6:Math.floor(r.level/5)))return null;
 let firstPage=3*Math.floor(r.level/5);
 r.passages=source.passages??(r.won?18:firstPage);r.choice=source.choice??0;
 if(!Number.isInteger(r.passages)||r.passages<firstPage||r.passages>firstPage+(r.level%5===4?3:0))return null;
 if(![0,1,2].includes(r.choice)||r.passages<18&&r.choice!==0||r.won&&r.passages!==18)return null;
 r.secret=source.secret.slice();r.perks=source.perks.slice();r.won=source.won;return r
}
saved=decodeRecord(saved);
function exportCheckpoint(){
 if(!saved){transferNotice='Сначала начни кампанию.';return}
 const a=document.createElement('a');
 let url=URL.createObjectURL(new Blob([JSON.stringify({format:'litany-xiii:1',save:saved})],{type:'application/json'}));
 a.href=url;a.download='Litany-XIII-'+String(saved.level+1).padStart(2,'0')+'.json';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 transferNotice='Отправлена копия точки '+(saved.level+1)+' / 30'
}
function importCheckpoint(){
 let f=document.createElement('input');f.type='file';f.accept='.json,application/json';
 f.onchange=async()=>{
  let src=f.files?.[0];if(!src||mode!=='options')return;
  try{
   if(src.size>4096)throw Error('oversize');
   let data=JSON.parse(await src.text()),r=data.format==='litany-xiii:1'&&decodeRecord(data.save);
   if(!r)throw Error('invalid');
   if(mode!=='options')return;
   ask('Загрузить рубеж '+(r.level+1)+' и заменить сохранение?',()=>{run=r;save();transferNotice='';setMode('title')})
  }catch{transferNotice='Нужна корректная копия из «Литании».'}
 };
 f.click()
}
function info(){
 let current=mode;shade();panel(165,61,950,598);
 if(mode==='help'){
  label('БРАТСТВО XIII     /     ПОЛЕВОЙ УСТАВ',221,115);
  let rows=[
   ['W A S D   /   стрелки','Идти в стороны и в глубину. Подбирай знаки жизни и брони.'],
   ['ЛКМ   /   J','Удерживай для стрельбы. J сам выбирает ближайшую цель.'],
   ['ПКМ   /   K','Связка трёх ударов цепным клинком. Третий бьёт вокруг.'],
   ['Shift   /   L','Отбей синий удар на вспышке, чтобы оглушить и вернуть броню.'],
   ['Пробел','Рывок в сторону движения. Уходи от красных атак.'],
   ['E   /   F','Добей врага ради брони. После блока — ещё и здоровье.'],
   ['E   /   Tab','E — механизм. Tab — открыть приказ с паузой.'],
   ['Q','Включи ярость при полной шкале: сила, скорость и защита.'],
   ['1   /   2   /   3     •     R','Смена оружия и перезарядка. Запас патронов не ограничен.'],
   ['Esc   /   F1   /   M','Пауза, эта справка и отключение звука.']
  ];
  rows.forEach(([a,b],i)=>{let y=169+i*40;line(215,y+19,1066,y+19,gold+'1d');text(a,220,y,15,gold);text(b,430,y,16,cream,'left','light')});
  button(220,584,225,44,'Назад',()=>setMode(menuBack),true,true)
 }else if(mode==='options'){
  label('НАСТРОЙКИ',239,121);text('Звук и изображение',234,181,40,cream,'left','serif');
  for(let [i,k,a] of [[0,'vol','Общая громкость'],[1,'music','Музыка'],[2,'shake','Тряска камеры'],[3,'details','Детализация'],[4,'tips','Подсказки']]){
   let y=249+i*59;text(a,239,y+20,19,soft);
   let val=i<2?Math.round(opts[k]*100)+' %':opts[k]?'ВКЛ':'ВЫКЛ';
   let change=d=>{opts[k]=i<2?clamp(Math.round(opts[k]*10+d)*.1,0,1):1-opts[k];store(OPT,opts);adjustAudio()};
   if(i<2){button(700,y,58,42,'−',()=>change(-1),false,true);text(val,815,y+21,18,cream,'center');button(873,y,58,42,'+',()=>change(1),false,true)}
   else button(700,y,231,42,val,()=>change(1),false,true)
  }
  button(239,577,187,45,'Назад',()=>setMode(menuBack),true,true);
  button(456,577,257,45,'Скачать сохранение',exportCheckpoint,false,true);
  button(736,577,260,45,'Загрузить из файла',importCheckpoint,false,true);
  if(transferNotice)text(transferNotice,732,640,13,soft,'center','light')
 }
}
function pause(){
 shade();panel(214,81,852,549);label('ПАУЗА    /    '+DIFF[run.diff].toUpperCase(),263,138);text(cfg[0],262,192,37,cream,'left','serif');
 button(264,254,283,48,'Продолжить',()=>setMode('play'),true);
 button(264,311,283,48,'Управление',openHelp);
 button(264,368,283,48,'Настройки',openOpts);
 button(264,425,283,48,run.challenge?'Начать поединок заново':'Начать рубеж заново',()=>ask(run.challenge?'Начать поединок сначала?':'Начать этот рубеж с контрольной точки?',run.challenge?()=>arenaStart():resume));
 button(264,482,283,48,'В главное меню',()=>ask(run.challenge?'Покинуть поединок? Кампания не изменится.':'Выйти? Сохранено начало этого рубежа.',()=>setMode('title')));
 label('УСИЛЕНИЯ',602,144);
 PERKS.forEach((v,i)=>{text(v[0],603,197+34*i,15,perk(i)?cream:soft,'left','light');for(let j=0;j<v[2];j++)rect(893+j*19,192+34*i,14,9,j<perk(i)?gold:'#313540')});
 text('Эхо  '+run.secret.length+' / 6    •    В бою  '+timeFmt(run.game),603,503,17,gold);
 text('Лучшая серия: '+(run.chain||0)+'    •    Уничтожено: '+run.kills,603,533,15,soft,'left','light');
 text(run.challenge?'Поединок не влияет на сохранение кампании.':storageOK?'Автосохранение: начало рубежа  '+(run.level+1)+' / 30':'Хранилище недоступно: прогресс до закрытия окна.',266,581,15,soft)
}
function endScreen(){
 if(mode==='dead'){
  shade();panel(314,164,652,401);label('РУБЕЖ  '+(run.level+1)+'   /   '+cfg[0].toUpperCase(),640,228,13,gold,'center');text(S.front.failed||'Обет не окончен',640,291,46,cream,'center','serif');
  text('Попытка  '+timeFmt(S.time)+'    /    Пало врагов  '+S.levelKills,640,349,17,soft,'center');
  button(446,401,388,52,'Вернуться в бой   /   Enter',retry,true);button(446,471,388,43,run.challenge?'Выбрать хранителя':'В меню',run.challenge?arenaOpen:()=>setMode('title'),false,true)
 }else if(mode==='won'){
  scenery(4,4,753,clock);rect(0,0,W,H,'#050810ae');panel(211,76,860,578);
  crest(278,148,.94,gold);label('КОНЕЦ КАМПАНИИ    /    '+DIFF[run.diff].toUpperCase(),333,139);
  text(run.choice===2?'Хранители имён':'Утро без эха',268,212,51,cream,'left','serif');block(run.secret.length===6?'Из тишины донёсся знакомый голос. «Я не запись, брат. Я выбрала остаться». Шесть отголосков вспыхнули разом. На мосту Лира встретила его живой.':run.choice===2?'К утру Вандер прочёл список вслух. После последнего имени Лира выдохнула: «А теперь ты знаешь, кого мы спасли». Корабли порта ответили один за другим.':'Впервые за девять лет колокола умолкли. Вандер снял шлем. Снизу, из порта, доносился детский смех. Ни одна башня не повторила его.',272,280,729,21,cream,1.35,'book');
  statrow(273,397,'Активное время пройденных рубежей',timeFmt(run.game),729);
  statrow(273,442,'Хранители  /  враги  /  отголоски',run.bosses+' / '+run.kills+' / '+run.secret.length+' из 6',729);
  statrow(273,488,'Добивания  /  парирования  /  поражения',run.finish+' / '+run.parry+' / '+run.falls,729);
  button(271,559,335,51,'Главное меню',()=>setMode('title'),true);button(631,559,372,51,'Новая кампания',()=>setMode('difficulty'))
 }else if(mode==='ask'){
  shade();panel(298,234,684,244);text(askAction[0],640,312,23,cream,'center','serif');
  button(370,372,245,48,'Отмена',()=>setMode(askAction[2]),true,true);button(664,372,245,48,'Да',askAction[1],false,true)
 }
}
function indicator(a,col,title){
 let q=proj(a.x,a.z);if(q.x>40&&q.x<W-40)return;
 let side=q.x<40?-1:1,x=side===-1?30:W-30,y=q.y-51;
 poly([x+side*12,y,x-side*5,y-11,x-side*5,y+11],col,ink,1.5);if(title)text(title,x-side*14,y,14,col,side<0?'left':'right')
}
function hud(){
 rect(0,0,W,162,grad(0,0,0,162,'#060810e6','#06091099','#05081100'));
 rect(0,599,W,129,grad(0,599,0,720,'#04071300','#04090ea8','#04070fff'));
 crest(59,55,.96,gold);label('ВАНДЕР   /   XIII',101,30,12,cream);
 text(Math.ceil(p.hp)+' / '+p.max,369,31,13,soft,'right','mono');
 bar(102,46,268,13,p.hp/p.max,'#d74843');bar(102,64,268,8,p.shield/p.armor,'#63b5ed');
 for(let i=1;i<4;i++)line(102+i*67,64,102+i*67,72,ink,2);
 label(ROM[S.c]+'  /  '+(S.s+1)+'     '+cfg[0].toUpperCase(),1240,31,12,gold,'right');
 let done=S.done>=S.goal;
 let task=S.boss&&S.boss.hp>0?'Одолей хранителя':S.gate?'Пройди в светящиеся врата':done&&S.goal>0?'Уничтожь остатки стаи':TASK[S.kind][0]+(S.goal?'   '+S.done+'/'+S.goal:'');
 text(orderTitle(),1241,60,18,cream,'right');text((run.challenge?'Поединок':'Натиск  '+S.wave+'/'+S.count)+'    •    Врагов  '+S.enemies.length+'    •    '+timeFmt(run.game),1240,84,14,soft,'right','light');
 orderBadge();if(S.boss&&S.boss.hp>0){
  let b=S.boss;text(b.name.toUpperCase()+'     /     '+ROM[b.phase],640,30,14,cream,'center','ui',1.2);bar(425,48,430,10,b.hp/b.max,b.color);for(let n of [.33,.68])rect(425+430*n,47,2,12,ink)
 }
 if(S.tagT>0){g.save();g.globalAlpha*=clamp(S.tagT*3,0,1);rect(392,103,496,50,grad(392,0,888,0,'#080d1800','#080d18cc','#080d18e8','#080d18cc','#080d1800'));
 text(S.tag.toUpperCase(),640,129,25,cream,'center','serif',1.4);g.restore()}
 if(!S.tagT&&(S.rumble>0||S.voxT>0)){
  let warning=S.rumble>0;
  let message=warning?RULES[S.c][0].toUpperCase():S.vox;
  g.save();g.globalAlpha*=clamp((warning?S.rumble:S.voxT)*4,0,1);
  text('',640,116,17,cream,'center','light');
  let w=Math.max(warning?360:414,g.measureText(message).width+114),x=640-w/2;
  rect(x-30,99,w+60,43,grad(x-30,0,x+w+30,0,'#080d1800','#080d18db','#080d18f2','#080d18db','#080d1800'));
  if(warning){let col=S.c===3?ice:'#ff8968';line(x+44,102,x+w-44,102,col,1.3);text('!   '+message+'   !',640,121,15,col,'center','ui',1.8)}
  else{let xx=x+24;for(let i=0;i<6;i++){let h=3+Math.abs(Math.sin(S.time*5+i*1.93))*13;rect(xx+3.4*i,120-h/2,1.8,h,ice)}
   text(message,657,121,17,cream,'center','light')}
  g.restore()
 }
 if(S.streak>1){
  let col=S.streak>=5?gold:cream;
  rect(100,82,218,36,grad(100,0,318,0,'#090d1786','#090d1700'));
  text('×'+S.streak,107,99,21,col);text('БЕЗ УРОНА',158,97,11,col,'left','ui',1.3);
  bar(157,107,91,2,S.chainT/3.8,col)
 }
 let id=run.gun,gdata=GUNS[id],gunCol=gdata[5];
 label((id+1)+'   /   '+gdata[0],42,646,14,gunCol);text(String(p.mag[id]).padStart(2,'0'),42,679,35,cream,'left','serif');text('/ '+mag(id),95,682,18,soft);
 bar(159,677,145,7,p.reload?1-p.reload/p.reloadMax:p.mag[id]/mag(id),gunCol);
 text(p.reload?'ПЕРЕЗАРЯДКА':'R    ПЕРЕЗАРЯДИТЬ',159,657,11,soft);
 let fury=p.rage>=99.99;
 label(p.fury>0?'ЯРОСТЬ!':fury?'Q    ЯРОСТЬ ГОТОВА':'Q    ЯРОСТЬ',1238,647,13,fury||p.fury>0?gold:cream,'right');
 bar(1006,665,232,9,p.fury?p.fury/(6+.68*perk(5)):p.rage/100,gold);
 text('SHIFT  защита',1005,693,13,p.guardCD?soft:ice);text('ПРОБЕЛ  рывок',1238,693,13,p.rollCD?soft:cream,'right');
 bar(1007,705,88,2,1-p.guardCD/.85,ice);
 bar(1140,705,98,2,1-p.rollCD/(1.05*(1-.085*perk(6))),cream);
 let hint='';
 if(S.gate)hint='ВЫХОД   →   держись середины моста';
 else if(S.front.lock)hint=duelBrief();
 else if(S.toastT>0)hint=S.toast;
 else if(orderAdvice())hint=orderAdvice();
 else if(S.near&&S.kind==='save')hint='Удерживай E, чтобы освободить пленников';
 else if(S.near&&S.kind==='cart')hint='Не отходи от ковчега   •   '+Math.floor(S.near.value*100)+'%';
 else if(S.near&&S.kind==='charge')hint='Не покидай круг   •   '+Math.floor(S.near.value*100)+'%';
 else if(canFinish())hint='E   •   добивание восстанавливает броню';
 else if(opts.tips&&S.n===0)hint=pick(['ЛКМ или J   •   огонь      ПКМ или K   •   связка ударов','W и S   •   двигайся по глубине      Пробел   •   рывок','Синий знак: Shift   •   красный: Пробел','Подсветка врага: E   •   добить и вернуть броню'],Math.floor(S.time/6));
 else if(opts.tips&&!done)hint=TASK[S.kind][1];
 else if(opts.tips)hint='F1   приёмы        Esc   пауза         1 – '+unlock()+'    арсенал';
 if(hint){
  text('',640,673,16,cream,'center','light');
  let long=g.measureText(hint).width>624;
  if(long){block(hint,640,660,617,15,cream,1.46,'light','center')}
  else text(hint,640,674,16,cream,'center','light')
 }
 if(S.gate)indicator({x:LENGTH-71,z:0},gold,'ВЫХОД');
 else{
  let next=hintNode();if(next)indicator(next,gold,'ЦЕЛЬ');
  let off=S.enemies.filter(e=>e.appear<=0);for(let z of [-1,1]){let a=off.filter(e=>(e.x-p.x)*z>0).sort((a,b)=>dist(p,b)-dist(p,a))[0];if(a)indicator(a,red,'')}
 }
 if(mouse.active&&mode==='play'){
 let {x,y}=mouse;for(let i=0;i<4;i++)arc(x,y,12,i*PI*.5+.15,i*PI*.5+1.06,cream,1.6);ellipse(x,y,1.7,1.7,gold)
 }
 if(!opts.vol)text('M  •  БЕЗ ЗВУКА',43,130,12,gold)
}
function paint(){
 g=view;g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);g.globalAlpha=1;
 g.lineJoin='round';ui=[];if(mode==='title')menu();
 else if(mode==='brief')briefing();
 else if(mode==='arena'||mode==='arenaWon')arenaScreen();
 else if(mode==='won')endScreen();
 else{
  if(S&&['play','pause','dead','upgrade','dispatch'].includes(mode)){if(S.mem)liraPaint();else{world();if(mode==='play')hud()}}
  else {scenery(0,0,733,clock);shade()}
  if(mode==='dispatch')dispatchBook();if(mode==='pause')pause();if(mode==='upgrade')upgrade();if(mode==='difficulty')difficulty();if(mode==='options'||mode==='help')info();if(mode==='dead'||mode==='ask')endScreen()
 }
 canvas.style.cursor=mode==='play'?'none':uiAt(mouse.x,mouse.y)>=0?'pointer':'default'
}
function keyDown(code,repeat=false){
 if(repeat)return;
 if(mode==='title'&&code==='KeyB'){arenaOpen();return}
 if(mode==='arena'&&/^Digit[1-6]$/.test(code)){arenaChoice=activeMenu=+code.slice(-1)-1;focusMode='keys';sfx('move');return}
 if(mode==='arena'&&code==='Space'){arenaStart();return}
 if(code==='Tab'&&mode==='play'){setMode('dispatch');return}
 if((code==='Tab'||code==='Escape')&&mode==='dispatch'){setMode('play');return}
 if(code==='KeyM'){if(opts.vol){volume=opts.vol;opts.vol=0}else opts.vol=volume||.67;store(OPT,opts);adjustAudio();return}
 if(code==='F1'&&['play','title','brief','pause','help'].includes(mode)){if(mode==='help')setMode(menuBack);else openHelp();return}
 if(code==='Escape'||code==='KeyP'&&['play','pause'].includes(mode)){
  if(mode==='play')setMode('pause');else if(mode==='pause')setMode('play');else if(['help','options'].includes(mode))setMode(menuBack);else if(mode==='ask')setMode(askAction[2]);else if(['difficulty','brief','dead','won','arena','arenaWon'].includes(mode))setMode('title');return
 }
 if(mode==='play'){
 if(code==='KeyJ')mouse.active=false;
 if(!held[code])pressed[code]=true;held[code]=true;return
 }
 if(mode==='upgrade'&&['Digit1','Digit2','Digit3'].includes(code)){choose(+code.slice(-1)-1);return}
 if(!ui.length)return;
 if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD'].includes(code)){
  focusMode='keys';activeMenu=(activeMenu+ui.length+(['ArrowDown','ArrowRight','KeyD','KeyS'].includes(code)?1:-1))%ui.length;if(mode==='arena'&&activeMenu<6)arenaChoice=activeMenu;sfx('move')
 }else if(code==='Enter'||code==='Space')select(activeMenu)
}
function releaseAll(){held={};pressed={};if(mode==='play'){setMode('pause');paint()}}
window.addEventListener('keydown',e=>{if(e.metaKey||e.altKey||e.ctrlKey||e.code==='F11'||e.code==='F5'||e.code==='F12')return;e.preventDefault();audioStart();keyDown(e.code,e.repeat)});
window.addEventListener('keyup',e=>{delete held[e.code]});
window.addEventListener('blur',releaseAll);document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll()});
for(let n of ['contextmenu','dragstart','selectstart'])window.addEventListener(n,e=>e.preventDefault());
function position(e){
 let r=canvas.getBoundingClientRect();mouse.x=(e.clientX-r.left)*W/r.width;mouse.y=(e.clientY-r.top)*H/r.height;
 if(mode==='play'&&!S.mem){if(!held.KeyJ)mouse.active=true}else{focusMode='mouse';hoverMenu=uiAt(mouse.x,mouse.y)}
}
canvas.addEventListener('pointermove',position);
canvas.addEventListener('pointerdown',e=>{
 e.preventDefault();audioStart();canvas.focus({preventScroll:true});position(e);
 if(mode==='play'){try{canvas.setPointerCapture(e.pointerId)}catch{}keyDown('Mouse'+e.button)}
 else if(!e.button)select(uiAt(mouse.x,mouse.y))
});
window.addEventListener('pointerup',e=>delete held['Mouse'+e.button]);
window.addEventListener('pointercancel',releaseAll);
canvas.addEventListener('wheel',e=>{e.preventDefault();if(mode==='play'&&!S.mem&&unlock()>1)switchGun((run.gun+(e.deltaY>0?1:-1)+unlock())%unlock())},{passive:false});
let last=0,acc=0;
function frame(ts){
 let dt=last?clamp((ts-last)*.001,0,.116):0;last=ts;clock+=dt;
 if(mode==='play'){acc+=dt;while(acc>=1/60){tick(1/60);acc-=1/60}}else acc=0;
 musicTick();paint();requestAnimationFrame(frame)
}
paint();requestAnimationFrame(frame);
