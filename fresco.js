"use strict";
// Extra scenery is baked into the three independently scrolling layers.
// A backlit relief is deterministic for each chapter and district.
function sparkline(x,y,w,c,r){
 let n=Math.max(2,Math.floor(w/9));
 for(let j=0;j<n;j++){
  let h=r()*4+1;rect(x+j*9,y-h,4,h,c);
  if(r()<.24)line(x+j*9+1,y+h,x+j*9+1,y-6,c,1)
 }
}
function skyWash(c,s,P,r){
 const w=380,h=109,tex=layer(w,h,()=>{
  let src=g.createImageData(w,h),b=src.data,field=Float32Array.from({length:64*64},()=>r());
  function noise(x,y){
   let i=x|0,j=y|0,a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
   let u=(j&63)*64,v=((j+1)&63)*64;
   return (1-b)*(field[u+(i&63)]*(1-a)+field[u+((i+1)&63)]*a)+b*(field[v+(i&63)]*(1-a)+field[v+((i+1)&63)]*a)
  }
  for(let i=0;i<w*h;i++){
   let x=i%w,y=i/w,u=x/60,v=y/12;
   let a=noise(u+2,v)*.58+noise(u*2+9,v*1.6)*.22+noise(u*5,v*3+5)*.11+noise(u*14,v*8)*.087;
   let hue=a<.48?[255,214,178]:[4,5,14];
   if(c===3&&a<.48)hue=[140,231,255];
   b[i*4]=hue[0];b[i*4+1]=hue[1];b[i*4+2]=hue[2];b[i*4+3]=155*abs(a-.48)
  }
  g.putImageData(src,0,0)
 });
 g.drawImage(tex,0,0,1600,406);
}
function sunkenTower(x,y,k,P,r){
 tr(x,y,k);
 let body=P[0],edge=P[4],lit=P[2];
 for(let i=-1;i<=1;i+=2){
  tr(0,0,i,1);
  poly([32,19,49,-119,57,-126,71,-92,75,-40,95,-38,94,5],body);
  arch(58,-13,15,93,edge,ink,2);
  poly([38,-103,57,-194,73,-104],body);
  line(57,-143,57,-213,body,3);line(51,-206,63,-206,body,3);
  for(let j=0;j<4;j++)arch(52+j*5,-47,3,40+j*4,lit+'89');
  for(let j=0;j<3;j++)rect(40,-110+j*25,36,3,edge);pop()
 }
 rect(-46,-125,92,138,body);
 ellipse(0,-129,44,55,edge);
 for(let i=-3;i<=3;i++)arch(i*11,-126,7,41-abs(i)*5,P[3]+'aa',body,1);
 rect(-51,-130,102,7,body);
 poly([-39,-157,-18,-184,-9,-196,0,-227,7,-199,23,-175,39,-156],body);
 line(0,-250,0,-192,body,2);line(-8,-232,8,-232,body,3);
 arch(0,-8,75,111,edge);arch(0,-4,52,101,body,P[7],1.4);
 for(let j=-2;j<=2;j++)arch(8*j,-12,5,62-abs(j)*9,lit+'9f');
 for(let i=-3;i<=3;i++)line(15*i,-7,15*i,-120,'#060810a0',2);
 arc(0,-76,17,0,TAU,P[2]+'7a',2);
 for(let k=0;k<8;k++){let a=k*PI/4;line(0,-76,16*Math.cos(a),-76+16*Math.sin(a),lit+'a0',1)}
 glow(0,-76,31,P[3],.19);sparkline(-70,-9,145,P[3]+'c5',r);pop()
}
function spaceBarge(x,y,w,dir,c,col,alpha=.84){
 tr(x,y,dir*w/240,w/240);g.globalAlpha*=alpha;
 let steel=palettes[c][0];poly([-112,-10,-14,-13,-5,-26,18,-26,49,-13,105,-9,122,-1,96,6,43,9,38,18,-35,16,-56,10,-97,8,-106,3],steel);
 poly([-78,-5,-72,-23,-58,-31,-54,-52,-48,-28,-33,-29,-29,-41,-21,-21,18,-12],steel);
 rect(-94,-17,93,5,steel);rect(-116,-7,13,16,steel);rect(-20,10,78,4,steel);
 line(-54,-61,-54,-25,steel,2.1);line(25,-10,25,-36,steel,1.3);
 for(let j=0;j<21;j++)rect(-96+8*j,-5+Math.sin(j*.6)*1.5,4,2,col);
 for(let j=0;j<9;j++)rect(-34+11*j,9,7,3,col+'68');
 for(let i=0;i<3;i++){let b=-7+i*6;
  poly([-117,b-2,-118,b+4,-152-i*6,b],grad(-163,0,-117,0,col+'00',col+'ee'));line(-117,b,-199+i*7,b+2,col+'76',1)}
 glow(-118,0,16,col,.63);pop()
}
function rose(x,y,k,P,r,shape=0){
 tr(x,y,k);let a=shape?'#ffc475':'#ea8bab',b=shape?'#eb5752':'#9da5ec';
 ellipse(0,0,130,130,ink,P[7],6);
 ellipse(0,0,120,120,grad(-72,-94,31,104,P[1],b,a,P[1]),gold+'82',3);
 for(let i=0;i<18;i++){
  tr(0,0,1,1,TAU*i/18);
  poly([0,-118,15,-79,7,-69,0,-35,-6,-64,-16,-79],i%2?a:b,ink,4.2);
  line(0,-110,0,-54,ink,2.6);
  ellipse(0,-86,5,11,P[2],ink,2);
  rect(-2,-128,4,10,gold);pop()
 }
 arc(0,0,64,0,TAU,ink,7);arc(0,0,100,0,TAU,ink,4);
 for(let i=0;i<9;i++){
  tr(0,0,1,1,TAU*i/9);ellipse(0,-44,14,17,shape?'#ab353d':'#54598a',ink,4);ellipse(0,-49,7,10,a,ink,2);line(0,-61,0,-27,ink,2.4);pop()
 }
 ellipse(0,0,31,31,ink,gold,2);crest(0,5,.9,P[2]);glow(0,0,182,P[3],.21);pop()
}
function furnace(x,y,k,r,P){
 tr(x,y,k);let base=grad(-105,0,101,0,ink,P[4],P[5],P[1],P[5],ink);
 rect(-94,-382,188,403,base);
 for(let i=-3;i<=3;i++){
  let x=i*26;rect(x-9,-369,17,271,ink);rect(x-5,-369,9,271,P[1]);rect(x-2,-313,4,205,P[3]);glow(x,-117,28,P[3],.25)
 }
 for(let y=-315;y<-75;y+=77){
  rect(-115,y,230,18,base);line(-115,y,115,y,P[7],3);
  for(let i=-5;i<6;i++)ellipse(i*20,y+8,4,4,ink,P[7],1)
 }
 arch(0,11,190,195,ink,P[4],13);arch(0,11,142,163,grad(0,-152,0,8,'#641c23','#ff5e19','#ffe388'),P[3],3);
 for(let i=-2;i<=2;i++){let x=i*23;rect(x-6,-123+abs(i)*14,12,140-abs(i)*14,ink)}
 rect(-85,-85,170,11,ink);
 glow(0,-30,146,P[3],.54);pop()
}
function crystal(x,y,k,r,P,angle=0){
 tr(x,y,k,k,angle);let h=91+r()*110,w=15+r()*19;
 poly([-w,0,-w-3,-h*.63,w*.7,-h,w+6,-h*.48,w,0],grad(-w,-h,5,0,P[2],P[1],P[4]),P[4],1.3);
 poly([-w,-h*.65,w*.7,-h,4,-h*.51,0,-3],P[2]+'90');
 poly([5,-h*.51,w*.7,-h,w+6,-h*.48],P[2]+'e9');
 line(-w,-h*.64,w*.7,-h,'#cff6ff',1.8);
 stroke([-w,-h*.3,3,-h*.4,w+2,-h*.29],P[1]+'b0',1.4);pop()
}
function giantBell(x,y,k,P){
 tr(x,y,k);chain(-21,-47,-86,-300,4,ink,5);chain(21,-47,86,-300,5,ink,5);
 rect(-29,-66,58,18,ink);line(0,-57,0,-143,ink,9);
 let b=grad(-52,0,44,0,P[5],P[7],P[1],P[4],P[5]);
 poly([-63,58,-42,27,-37,-20,-22,-48,22,-48,37,-20,42,27,63,58],b,ink,6);
 ellipse(0,58,67,13,ink,P[7],5);ellipse(0,74,16,16,P[5],ink,5);
 line(0,58,0,76,ink,9);rect(-43,21,86,7,ink);crest(0,-1,.87,P[7]);
 for(let f of [-1,1]){line(29*f,-24,36*f,11,P[7],2);line(45*f,38,54*f,53,P[7],2)}pop()
}
function skyline(c,s,P,r){
 if(c===0){
  for(let i=0;i<4;i++){let x=160+i*462+s*38;sunkenTower(x,367,.8+r()*.46,P,r)}
  for(let b=0;b<3;b++){let x=296+b*531;tr(x,152+r()*40);
   line(12,178,12,-20,P[0],10);line(19,81,60,158,P[0],4);
   stroke([-48,-3,120,-53,8,-14,-11,-46,119,-54],P[0],4);
   line(118,-52,118,60,P[0],2);rect(101,58,34,25,P[0]);line(118,43,101,58,P[0],2);line(118,43,135,58,P[0],2);pop()}
 }else if(c===1){for(let j=0;j<5;j++)furnace(150+j*337-(s%3)*45,365,.9+r()*.35,r,P)}
 else if(c===2){
  rect(0,0,1600,377,'#0908195e');
  for(let j=0;j<4;j++){
   let x=178+j*407-21*s;
   arch(x,365,333,386,P[0],P[4],12);arch(x,365,303,361,P[4],P[7],3);
   for(let i=-3;i<=3;i++)arch(x+i*38,371,33,213-abs(i)*24,grad(x,172,x,356,P[3],P[1]),ink,7);
   rose(x,172,1.02,P,r,s%2)
  }
 }else if(c===3){
  for(let i=0;i<29;i++){let x=1600*r();crystal(x,380,.7+r()*.73,r,P,(r()-.5)*.76)}
  for(let i=0;i<17;i++){let x=r()*1600;crystal(x,-11,.38+r()*.56,r,P,PI+(r()-.5)*.5)}
 }else if(c===4){
  for(let j=0;j<7;j++){
   let x=146+r()*1470,y=158+r()*155,sz=.32+r()*.57;
   tr(x,y,sz);poly([-86,0,79,0,35,75,17,60,-15,125,-56,68],P[4]);
   for(let i=0;i<5;i++)tower(i*24-60,4,17+r()*28,r()*82+20,P[4],P[0],r,P,1);
   chain(-36,7,-17,234,64,P[4],2);pop()
  }
  for(let j=0;j<4;j++)spaceBarge(208+j*426,126+r()*53,188+r()*146,j%2?-1:1,4,P[2],.83)
 }else{
  for(let j=0;j<8;j++){
   let x=90+j*221,y=412;
   tr(x,y,1,1,(j%2?1:-1)*.15);
   for(let d=-1;d<=1;d++)poly([21*d-23,5,12*d-25,-145,41*d,-205-r()*126,21*d+24,-143,21*d+32,0],P[0],P[3]+'8e',2);
   for(let i=0;i<18;i++){let y=-r()*287;line(r()*29,y,38,y-17,P[3]+'8f',1.6)}pop()
  }
 }
 if(s===4){giantBell(317,146,1.11,P);giantBell(1235,97,1.39,P)}
 rect(0,221,1600,178,grad(0,221,0,399,P[3]+'00',P[3]+'46'))
}

// Silk, gantries and environmental accents; kept away from the free movement band.
function filigree(c,s,P,r){
 for(let i=0;i<7;i++){
  let x=22+i*327+(s%3)*26,w=32;
  if((i+s)%3===1)continue;
  tr(x,0);
  for(let f of [-1,1]){
   tr(0,0,f,1);
   stroke([11,374,29,301,52,293,69,235,83,225,93,222],ink,5);
   stroke([17,373,34,307,58,292,74,237,90,225],P[7],1);
   rect(24,245,8,83,P[5]);line(24,245,24,329,P[7]);
   arch(66,361,19,88,ink,P[6],2);rect(53,329,26,4,P[7]);
   line(66,314,66,272,P[7],1);
   if(c===1){rect(66,0,9,338,P[0]);rect(67,0,3,308,P[3]+'b7');for(let j=0;j<12;j++)rect(61,j*29,18,5,ink)}
   if(c===2||c===5){
    poly([31,0,89,0,83,41,69,84,38,144],ink);stroke([37,133,64,78,78,39,85,-2],P[7],3);
    for(let n=0;n<3;n++)ellipse(48+11*n,51-12*n,3,3,P[3])
   }pop()
  }
  for(let y of [26,39,226,240]){line(-19,y,19,y,P[6],2);for(let n of [-1,1])ellipse(18*n,y,2,2,P[7])}
  if(c===3){for(let j=0;j<5;j++)crystal(r()*88-47,352,.18+r()*.32,r,P,(j-2)*.24)}
  if(c===4){for(let q=0;q<7;q++){let y=173+q*18;stroke([38,y,-28,y+9,-37,y+8],ink,4);stroke([35,y,-29,y+7],P[7],1)}}
  pop()
 }
 for(let j=0;j<25;j++){
  let x=20+j*87,y=337;rect(x-9,y+8,18,20,ink);poly([x-12,y+8,x,y-6,x+11,y+8],ink);
  line(x,y+5,x,y+12,P[2],2);glow(x,y+8,21,P[3],.48)
 }
}
function scarFloor(c,s,P,r){
 for(let n=0;n<85;n++){
  let x=r()*2360,y=r()<.53?r()*60:287+r()*52;
  let m=12+r()*37;
  ellipse(x,y,m,m*.26,'#05071556');
  for(let j=0;j<7;j++){
   let l=x+(r()-.5)*m,b=y+r()*5,u=r()*13;
   poly([l-u,b,l-u*.6,b-.36*u,l+u*.44,b-.77*u,l+u,b],P[5],ink,1);
   line(l-u*.57,b-.36*u,l+u*.4,b-.76*u,P[7],.96)
  }
 }
 for(let j=0;j<90;j++){
  let x=r()*2430,y=14+r()*300,a=r()*1.23;tr(x,y,1,.53,a);
  for(let i=0;i<4;i++){let b=r()*11;line(-b,r()*18,b,r()*13,'#0b071978',1.8)}pop()
 }
 for(let x=162;x<2360;x+=505){
  let y=26+Math.sin(s+x)*7;
  poly([x-78,y-11,x+53,y-11,x+78,y+7,x-66,y+7],P[5],ink,1.3);
  for(let i=0;i<21;i++){let p=x-66+i*6;line(p,y-7,p+11,y+5,ink,3.8);line(p,y-6,p+10,y+5,P[3]+'59',1)}
  if(c===1||c===3){glow(x,y,79,P[3],.37);line(x-58,y+10,x+65,y+10,P[3],1.7)}
 }
 if(c===3){
  for(let j=0;j<93;j++){
   let x=r()*2390,y=r()*325;line(x,y,x+13+r()*18,y+4,'#80e5fd40',1.6);line(x,y,x+6,y-5,'#8fe9fb45',1.2)
  }
 }
 if(c===5){
  for(let j=0;j<8;j++){
   let x=r()*2380,y=22;
   for(let i=0;i<11;i++){let l=x+r()*62-31,h=y+r()*21;line(x,y,l,h,'#ed3d5d4c',3);x=l;y=h}
  }
 }
 for(let j=0;j<19;j++){let x=r()*2420,y=79+r()*202;let w=r()*45+12;
  ellipse(x,y,w,w*.145,'#0d13224a');line(x-w*.9,y,x+w*.75,y,P[7]+'43',1.4)}
}
function weather(c,s,cam,t){
 if(!opts.details)return;
 let P=palettes[c];
 if(c===0||c===4){
  for(let i=0;i<2;i++){
   let x=(i*1288+t*(11+i*7)+412)%2400-149-cam*.14;
   spaceBarge(x,103+i*85+3*Math.sin(t*.3),90+37*i,1,c,P[2],.56)
  }
 }
 if(c===1){
  for(let i=0;i<5;i++){
   let x=152+i*337-(s%3)*45-56-(cam-560)*.167;
   let y=295+Math.sin(i+t*2)*4;
   glow(x,y,116+Math.sin(t*7+i)*13,'#ff4404',.36);
   for(let j=0;j<7;j++){
    let f=(j/7+t*.29+i*.37)%1;line(x+Math.cos(j*2.7+t*.3)*53,y-f*146,x+Math.cos(j*2.7+t*.3)*53+1,y-f*146-5,'#ffc0388d',1.6)
   }
  }
 }
 if(c===2){for(let i=0;i<4;i++){
  let x=i*405+178-cam*.16;
  poly([x-36,80,x,80,x+336,531,x+177,522],grad(0,88,0,529,'#d7c7ff21','#c3acff00'))
 }}
 if(c===3||c===5){
  for(let j=0;j<59;j++){
   let x=(j*337+t*(18+j%8*3)+3000-cam*.94)%1570-110;
   let y=(j*199+t*(33+j%14*4))%751-20;
   if(c===3)ellipse(x,y,1+(j%3)*.65,1.7,'#e1fbff87');
   else{tr(x,y,.5+(j%3)*.47);g.rotate(t*.07+j);poly([-3,-4,2,-3,3,0,-1,7,-5,2],P[0]+'bd',P[3]+'63',.8);pop()}
  }
 }
}
function reliefEyes(x,y,k,light){
 tr(x,y,k);for(let i of [-1,1]){
  tr(0,0,i,1);poly([1,0,9,-3,6,1,1,2],light);line(2,.3,6,-.5,cream,1);pop()
 }pop()
}
function warden(e,t){
 let c=e.color,ph=e.phase,signal=e.wind>0?1-e.wind/e.windMax:0;
 tr(0,-29);let a=e.type;
 if(a==='A'){
  for(let i of [-1,1]){
   tr(0,0,i,1);
   stroke([13,-38,30,-12,49,-18,57,-73],ink,9);
   stroke([13,-38,30,-12,49,-18,57,-73],gold,3);
   tr(57,-62,.42,.42,.17*Math.sin(t*3));
   plate([-35,27,-22,-9,-18,-34,18,-34,22,-9,35,27],-29,-3,61,1,brass,ink,5);
   ellipse(0,27,42,12,ink,gold,5);ellipse(0,36,9,12,gold,ink,3);pop();pop()
  }
 }else if(a==='B'){
  for(let i of [-1,1]){tr(0,0,i,1);
   for(let j=0;j<3;j++){
    let x=34+10*j,y=-51+j*17;rect(x-7,y,14,66,ink);rect(x-5,y+4,10,49,'#692115');
    for(let f=0;f<5;f++)rect(x-3,y+8+f*7,6,4,c);glow(x,y+9,16,c,.32)
   }pop()}
 }else if(a==='C'){
  for(let i=-1;i<=1;i++){let u=t*1.6+TAU*i/3,x=Math.cos(u)*62,y=-28+Math.sin(u)*31;
   tr(x,y,1);ellipse(0,0,12,12,ink,c,1.4);reliefEyes(0,0,.92,c);poly([-7,-8,-14,-21,-1,-10,5,-18,6,-8],cream,ink,1.2);
   stroke([-7,10,-4,19,5,14,0,27],c,1);pop()}
 }else if(a==='D'){
  for(let i=-4;i<=4;i++){tr(0,0,1,1,i*.23);
   poly([-4,-18,-7,-45,1,-81+abs(i)*3,9,-46,8,-22],grad(-4,-79,5,-26,'#ddfeff',c,'#26487b'),ink,1.9);line(-1,-72,6,-31,'#094971',1.5);pop()}
 }else if(a==='E'){
  for(let j=0;j<26;j++){let q=j*TAU/26+t*.32,d=78+8*Math.sin(.82*t+j*.95);tr(0,0,1,1,q);poly([-2,-59,0,-d,2,-59],c);pop()}
  arc(0,0,51,0,TAU,c,3);arc(0,0,46,0,TAU,'#fff5ce',1.2)
 }else if(a==='F'){
  for(let i of [-1,1]){tr(0,0,i,1);
   for(let j=0;j<3;j++){
    let x=35+j*6,y=j*11-17;
    let d=Math.sin(t*2.6+j)*14;stroke([x,y,x+28,y-27+d,x+48,y+3,x+36+d,y+26,x+46+d,y+33],ink,5);
    stroke([x,y,x+28,y-27+d,x+48,y+3,x+36+d,y+26,x+46+d,y+33],c,1.6)
   }pop()}
  for(let i=0;i<4+ph;i++){let u=TAU*i/(4+ph)-t*.6;let x=Math.cos(u)*67,y=Math.sin(u)*57;ellipse(x,y,6,6,ink,c,1.5);ellipse(x,y,2,4,c)}
 }
 if(ph||signal)glow(0,-26,86,c,.1*ph+.27*signal);
 pop()
}
function finisherFx(h,t){
 if(h.execute<=0)return;
 let a=clamp(1-h.execute/.49,0,1),q=proj(h.x,h.z);
 tr(q.x,q.y-71,h.face*q.k,q.k);
 let d=96*max(0,Math.sin(PI*a));g.globalAlpha*=Math.sin(PI*a);
 poly([-d,-d*.61,48,-10,d+91,d*.73,47,3],gold+'76');
 stroke([-d,-d*.6,39,-6,d+89,d*.72],cream,2.4);
 glow(49,0,d*.8+1,'#ffbe60',.6);pop()
}

// Carved helmet etching on the far plane, embossed crest and wear.
// All angles use the original hero's nearest side rather than a billboard.
function engraveHelmet(){
 stroke([-18,-7,-13,-18,-7,-20,1,-20,7,-16,11,-7],'#101f40b9',.82);
 stroke([-16,-7,-12,-17,-7,-19,1,-19,7,-15,10,-7],'#99dcff8c',.48);
 poly([-14,-9,-11,-15,-5,-17,-2,-16,-7,-10,-6,-5],grad(-12,-19,-7,-5,'#406db6','#17294b'),ink,.52);
 for(let i=0;i<3;i++){let x=-11+i*2;line(x,-12-i*.73,x+1,-9-i*.73,'#96cdea',.37)}
 for(let i=0;i<7;i++)line(4+i*.52,-16+i,7+i*.44,-18+i,cream+'7a',.26);
 line(-4,-7,8,-4,'#5989d0',.7);line(10,-6,19,-9,'#ffd991',.57);
 for(let i=0;i<3;i++)bolt(-6+i*5,-19+i*.82,.59);
 stroke([0,5,-2,7,-1,13,5,18,11,19],'#f4f3e889',.83);
 stroke([14,18,18,14,20,7,17,5],ink,.85);
 for(let i=0;i<3;i++)line(-11-i,9+i*1.6,-7-i,12+i*1.6,ink,.68);
 for(let i=0;i<12;i++){let a=TAU*i/12;line(-13+5.9*Math.cos(a),1+6.6*Math.sin(a),-13+6.6*Math.cos(a),1+7.5*Math.sin(a),ink,.43)}
 bolt(-2,8,.64);bolt(18,9,.48)
}
function engraveShoulder(){
 stroke([-25,7,-22,-9,-10,-17,2,-19,13,-15,22,0,22,10,7,16,-14,13,-25,7],gold+'83',.52);
 for(let i of [-1,1]){
  tr(0,0,i,1);
  stroke([11,9,16,6,19,1,18,-6],gold,.61);
  for(let j=0;j<4;j++){let x=14+j*1.13,y=7-j*2.7;
   poly([x,y,x+1,y-2.7,x+4,y-4,x+2,y-1],gold+'c5');
   poly([x,y,x-2,y-2,x-1,y-4,x+.5,y-1.6],gold+'ae')
  }pop()
 }
 for(let i=0;i<8;i++){let x=-28+i*3.1,y=5+i*1.6;line(x,y,x+2.7,y-.9,'#99dafb7c',.35)}
}
function masque(e,C,bone,shades,t){
 let a=e.type,gall=e.lead;
 const slit=(x,y,n=1)=>{tr(x,y,n);poly([-9,-3,6,-5,13,-1,5,4,-5,5],ink);line(-5,0,7,-1,C,2.4);line(2,-1,6,-1,cream,.86);glow(2,0,12,C,.71);pop()};
 const hood=(tone=shades)=>{
  plate([-22,16,-24,-10,-18,-24,-3,-35,16,-24,24,-6,30,6,19,6,13,24,-1,14,-13,22],-14,-26,20,46,tone);
  poly([-8,-10,5,-20,17,-12,22,5,11,20,-7,9],ink,C,1.1);
  stroke([-19,4,-18,-13,-2,-30,14,-20],C,1.1)
 };
 if(a==='A'){
   plate([-22,-1,-17,-24,-10,-32,7,-31,17,-20,16,-10,29,6,20,9,17,22,-13,11],-21,-18,43,4,brass);
   stroke([-19,-18,14,-20,22,-8],cream,1.05);stroke([-18,0,21,4,24,7],ink,2.1);
   for(let i=0;i<4;i++){let x=-6+i*6;line(x,7,x+1,13+i,ink,2.7)}
   slit(7,-8,1.37);tr(-6,-29,.5);arc(0,-2,11,0,TAU,ink,7);arc(0,-2,11,0,TAU,gold,3);pop();
 }else if(a==='B'||a==='g'){
   let ore=a==='B'?['#ffeab4','#d8a75e','#8d3131','#311726']:shades;
   plate([-23,-6,-20,-22,-6,-27,11,-23,18,-14,23,14,12,20,-12,15,-18,6],-12,-19,22,32,ore);
   poly([-10,-19,16,-21,23,-12,17,-9,-18,-5],ink);
   for(let i=0;i<3;i++){let x=-5+i*8;line(x,-14,x+1,-9,C,2.9)}
   plate([-9,-2,19,-6,26,10,17,23,-8,15],-10,0,35,3,iron);
   for(let i=0;i<5;i++){let x=-5+i*5;line(x,2-i*.43,x+2,11+i*.94,ink,3);line(x,3-i*.43,x+2,10+i*.91,C,1.2)}
   if(a==='B'){for(let i=-1;i<=1;i++){let x=i*12;plate([x-6,-23,x-3,-47+abs(i)*10,x+5,-36+abs(i)*7,x+7,-23],x-4,-23,12,0,ore);ellipse(x,-28,2.5,2.5,C,ink,1)}glow(7,8,21,C,.42)}
 }else if(a==='C'||a==='w'||a==='v'){
   hood(a==='C'?['#ffe5f8','#754a99','#331842','#170e22']:shades);
   for(let i=-1;i<=1;i++){let x=6+i*6;ellipse(x,-6+abs(i)*3,2.3,5-abs(i),C);line(x,2,x+1,12-abs(i)*4,C,.9)}
   if(a==='C'){for(let i=-1;i<=1;i++){tr(0,-20,1,1,i*.58);plate([-6,-5,0,-34,6,-5],-4,-24,8,19,brass);ellipse(0,-13,1.9,3.8,C);pop()}}
   if(a==='v'){arc(0,-26,13,0,TAU,C,2.5);rect(-7,-27,14,3,cream);rect(-1.5,-32,3,13,cream)}
   glow(7,-5,21,C,.41)
 }else if(a==='D'||a==='p'){
   plate([-24,1,-22,-20,-6,-29,14,-22,27,5,14,21,-4,17,-19,6],-11,-24,16,47,shades);
   for(let j=0;j<3;j++){let x=-13+j*10;poly([x,-19,x+9,-21,x+13,3,x+7,17,x+5,3],grad(x,-15,x+5,15,'#cbf3f5','#4a8ba9','#203f58'),ink,1.12)}
   slit(8,-6,1.24);
   if(a==='D'){for(let s of [-1,1]){tr(-2,-21,s,1);poly([4,1,16,-17,24,-41,24,-12,17,-3,9,7],bone[0],ink,2);line(14,-5,21,-19,'#619ab4',1.8);pop()}}
 }else if(a==='E'||a==='t'||a==='s'){
   let f=a==='E'?1.39:1;
   tr(0,-6,f);ellipse(0,0,24,24,ink,C,1.4);
   for(let i=0;i<10;i++){tr(0,0,1,1,i*TAU/10+t*(a==='E'?.4:.23));poly([-6,-14,1,a==='E'?-35:-24,8,-19,7,-14],i%2?gold:brass[0],ink,1);pop()}
   ellipse(0,0,18,18,ink,gold,1);
   let w=2*Math.sin(t*2.4);
   ellipse(3+w,0,13,12,C);ellipse(6+w,-1,4,11,ink);ellipse(9+w,-5,2.8,2.8,cream);
   arc(1,0,15,PI+.44,TAU-.29,cream,1.1);glow(3,-1,19,C,.39);pop()
 }else if(a==='F'){
   for(let s of [-1,1]){tr(-1,-18,s,1);poly([3,5,23,-10,31,-43,37,-12,25,4,13,16],grad(15,-7,30,-12,'#713448','#250918',C),ink,2);stroke([14,5,32,-14,31,-33],C,1.32);pop()}
   plate([-25,-15,-9,-28,5,-24,16,-28,28,-14,22,4,10,25,-4,19,-17,5],-20,-23,42,37,['#fff3da','#efcab8','#bb746e','#4c1a34']);
   poly([-18,-12,-4,-10,6,-5,22,-13,18,-3,5,2,-13,-3],ink);
   line(-10,-8,-2,-5,C,2.2);line(9,-5,18,-9,C,2.6);
   for(let j=-1;j<3;j++){let x=5+j*4;line(x,6,x+1,20-abs(j)*3,ink,2.1)}
   poly([-8,-22,-4,-49,3,-33,11,-58,17,-27,23,-40,21,-19],gold,ink,1.9);
   ellipse(8,-22,5,7,ink,C,1.7);ellipse(8,-23,2,4,cream);glow(7,-14,29,C,.54)
 }else return false;
 if(gall){poly([-12,-28,-18,-46,-6,-36,1,-51,9,-35,16,-45,15,-26],gold,ink,1.4)}
 return true
}


function insignia(id,x,y,k){
 tr(x,y,k);
 let c=[red,ice,gold,'#e9ad72','#d2c2a8','#b991f4',ice,'#fb875f',gold][id];
 glow(0,0,45,c,.19);
 for(let i=0;i<4;i++){tr(0,0,1,1,PI*i*.5);arc(0,0,25,.07,PI*.5-.07,gold+'c0',1.2);poly([-3,-26,0,-31,3,-26,0,-24],gold);pop()}
 if(id===0){poly([-4,-16,4,-16,4,-4,15,-4,15,4,4,4,4,16,-4,16,-4,4,-15,4,-15,-4,-4,-4],c);line(0,-11,0,10,cream,1.3)}
 if(id===1){poly([-14,-10,0,-16,14,-10,13,3,7,12,0,18,-7,12,-13,3],c);poly([-9,-7,0,-12,9,-7,8,2,0,12,-8,2],ink);line(0,-11,0,11,c,3)}
 if(id===2){for(let z=-1;z<=1;z++){tr(z*9,abs(z)*3,.88);poly([-3,-11,0,-19,3,-11,3,7,-3,7],c);rect(-3,9,6,3,cream);pop()}}
 if(id===3){tr(0,0,1,1,.65);poly([-4,8,-4,-13,0,-20,4,-13,4,8],c);rect(-9,6,18,3,gold);rect(-2,9,4,9,cream);for(let n=0;n<4;n++)line(-6,-9+4*n,-4,-10+4*n,c,1.6);pop()}
 if(id===4){for(let n=-1;n<=1;n++){let u=9*n;rect(u-3,-13,6,26,c);line(u-3,-9,u+3,-9,ink,1);line(u-3,8,u+3,8,ink,1)}}
 if(id===5){for(let a=0;a<3;a++)arc(-4,0,8+5*a,-1.11,1.11,c,2.1);ellipse(-9,0,3.8,3.8,cream)}
 if(id===6){for(let i=-1;i<=1;i++){let q=i*8;poly([q-10,-11,q+5,0,q-10,11,q-3,0],c)}}
 if(id===7){poly([-14,1,-9,-11,3,-14,14,-7,15,6,6,8,6,14,-5,14,-7,8,-14,5],c);ellipse(-6,-1,4,3,ink);ellipse(6,-1,4,3,ink);for(let a=-1;a<=1;a++)rect(a*4-1,10,2,5,ink)}
 if(id===8){for(let n of [-1,1]){tr(0,0,n,1);poly([-1,-16,3,-10,5,-2,14,-1,5,1,3,10,-1,16],c);stroke([6,-13,14,-7,16,2,12,10,6,13],cream,1.1);pop()}}
 pop()
}


// The far-signal cage and charge coil have different silhouettes and readable
// completed states. A single cape shape doubles as the evacuee's rescue beacon.
function prison(o,t,c){
 let open=o.done;
 plate([-45,-6,-37,-16,34,-16,44,-6,39,4,-42,4],-39,-11,75,7,iron);
 plate([-40,-14,-40,-74,-22,-99,19,-99,39,-75,39,-14],-42,-78,83,60,iron);
 arch(0,-14,65,79,ink,c,2);
 for(let i of [-1,1]){
  tr(0,0,i,1);
  rect(29,-74,9,65,ink);line(30,-75,30,-15,gold,2);
  rect(24,-74,17,5,gold);rect(26,-22,14,5,gold);
  bolt(35,-67);bolt(34,-26);
  pop()
 }
 line(-22,-94,22,-94,c,4);
 if(!open){
  for(let i=0;i<2;i++){let x=i*21-12,y=-20-i*6+Math.sin(t*2+i)*1.5;
   tr(x,y,.76);
   poly([-14,0,-12,-29,-6,-38,5,-39,14,-27,15,-9,10,0],grad(-12,-37,14,-9,'#94d9d4','#37839e','#1e384b'),ink,1.3);
   ellipse(0,-42,7,9,'#f1bc8d',ink,2);poly([-9,-42,-7,-51,-2,-55,7,-51,9,-45,1,-48,-2,-43],ink);
   stroke([9,-27,14,-32,13,-44],cream,4);pop()
  }
  for(let i=-2;i<=2;i++){let x=i*11;rect(x-1.6,-71,3.8,56,ink);line(x,-69,x,-17,gold,.99)}
  rect(-26,-43,52,4,ink);ellipse(0,-41,8,7,gold,ink,1.3);line(0,-44,0,-39,ink,2.4)
 }else{
  stroke([-14,-47,-4,-34,18,-64],c,4);
  for(let i=-2;i<=2;i++){let x=-34+2*i,y=-38+i*3;line(x,y-20,x,y+19,'#9b7952',1)}
 }
 glow(0,-90,26,c,.46)
}
function powerNode(o,t,c){
 plate([-32,-2,-30,-16,-15,-24,15,-24,33,-16,34,2],-31,-12,64,16,iron);
 tr(0,-51);
 for(let i of [-1,1]){
  tr(0,0,i,1);
  stroke([10,33,26,25,32,-14,19,-39],ink,12);
  stroke([10,33,26,25,32,-14,19,-39],gold,6);
  line(30,8,32,-11,cream,2);
  bolt(28,19,3);pop()
 }
 ellipse(0,0,19,27,ink,c,1.6);
 let d=10+Math.sin(t*4)*2;
 ellipse(0,0,d*.72,d*1.6,c);
 for(let i=0;i<3;i++){let f=((t*.49+i/3)%1);ellipse(0,20-f*46,21-abs(.5-f)*9,6,null,c+'a4',1.8)}
 arc(0,0,43,-PI*.5,-PI*.5+TAU*o.value,c,3);
 glow(0,0,50,c,o.done?.3:.6);pop()
}
function blessingGlow(x,y,k,t){
 let level=run.level;
 if(level<4||p.roll>0)return;
 tr(x,y,k*p.face,k);
 let d=5+level*.44;
 let col=(p.fury?'#ff8b38':(perk(1)>2||perk(8)>2)?'#79dafd':gold);
 tr(-23,-98,1,1,Math.sin(t*2.7)*.055);
 for(let i=0;i<Math.floor(level/5);i++){let step=i*4;
   poly([-14+step,14,-11+step,23,-8+step,14],gold,ink,.68)
 }
 if(level>=10){
  for(let i=0;i<min(3,Math.floor(level/8));i++){tr(-11+i*7,16,.68,.72,.24*Math.sin(t*4+i));poly([-3,0,3,0,3,17,0,13,-3,19],cream,ink,.9);for(let n=0;n<3;n++)line(-2,3+n*3,2,3+n*3,'#5e271f',.78);ellipse(0,0,5,4,'#a72f30',ink,1);pop()}
 }
 pop();
 if(p.fury>0||level>=18){
  tr(8,-130);let size=27+Math.sin(t*3)*2;
  for(let i=0;i<7;i++){tr(0,0,1,1,-1.23+i*.41);line(0,-size,0,-size-d*.8,col,1.4);pop()}
  arc(0,0,size,-2.81,-.32,col,1.4);arc(0,0,size+3,-2.24,-.96,col+'a9',1);pop()
 }
 pop()
}
function helpLocate(){
 let q=proj(p.x,p.z);
 let mob=S.enemies.some(a=>a.z>=p.z&&a.z<p.z+180&&abs(a.x-p.x)<(a.boss?150:96));
 let blocked=S.objects.some(a=>a.z>=p.z&&a.z<p.z+132&&abs(a.x-p.x)<73);
 if(mob||blocked){
  g.save();g.globalAlpha*=.43;knight(p,q.x,q.y,q.k,S.time);g.restore();
  tr(q.x,q.y);stroke([-13,29,0,37,13,29],ink,6);stroke([-12,29,0,36,12,29],ice,3);pop()
 }
 blessingGlow(q.x,q.y,q.k,S.time)
}
function splinterZone(e,u){
 const a=proj(e.x,e.z),col=e.col;
 if(e.kind==='column'){
   let intensity=u*u*.49;let q=proj(e.x,0);
   let w=e.r*1.19;
   poly([q.x-w,-8,q.x+w,-8,q.x+w*.86,616,q.x-w*.86,616],grad(0,-8,0,616,col+'ab',col+'67',col+'03'));
   glow(q.x,351,w*1.32,col,intensity);
   for(let j=0;j<7;j++){let x=q.x+(j-3)*w*.26;line(x,90,x,385+(j%4)*55,col+'ab',2+u*(j%3)*1.2)}
 }else if(e.kind==='line'){
   for(let n=0;n<16;n++){let q=proj(n*101+33,e.z),x=q.x,y=q.y;
    poly([x-9,y+8,x-4,y-8,x+4,y-19-52*u*(1+Math.sin(n)*.37),x+14,y-3,x+18,y+9],grad(x,y-42,x+5,y+7,'#e1feff',col,'#13375b'),ink,1.3);line(x+4,y-18,x+7,y+6,cream,1)}
 }else if(e.kind==='ring'&&e.r>85&&u>.56){
   for(let j=0;j<6;j++){let f=TAU*j/6-.1;let x=a.x+Math.cos(f)*e.r*.82,y=a.y+Math.sin(f)*e.r*.4;
    line(x,y,x+Math.cos(f)*12,y-11,col+'ac',1.6)}
 }
}

