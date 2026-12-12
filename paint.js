"use strict";
const canvas=document.querySelector('#game'),view=canvas.getContext('2d',{alpha:false});
let g=view,clock=0,back=[],tileMap={},lastBiome=-1,lastSector=-1,grain=null;
const ink='#070b12',black='#04060b',gold='#e2b974',cream='#f3e7cc',ice='#89d7fe',red='#ff6252',soft='#b3afab';
const palettes=[
 ['#160f20','#b13d24','#ffba62','#ff733c','#391522','#181624','#4c4040','#88725a'],
 ['#150d19','#611b16','#fe661b','#ff9c32','#470c06','#201721','#48342e','#806146'],
 ['#130f26','#40437c','#dc8d9f','#bf8fff','#2b1d44','#100f23','#303044','#65577e'],
 ['#061a28','#255876','#88e3ed','#7ce2ff','#184059','#0d202f','#27475c','#638191'],
 ['#27182b','#c6684a','#ffd994','#ffc548','#672629','#2b1b2c','#524042','#a57b58'],
 ['#0e0616','#5b1934','#f73945','#ff3f58','#381125','#1d0f24','#412a3b','#87605e']
];
const ran=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function line(x,y,X,Y,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function path(pts,close=true){g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);if(close)g.closePath()}
function poly(pts,c,s,w=1){path(pts);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}}
function stroke(pts,c,w=1){path(pts,false);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function ellipse(x,y,rx,ry,c,s,w=1){g.beginPath();g.ellipse(x,y,Math.max(.05,rx),Math.max(.05,ry),0,0,TAU);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}}
function arc(x,y,r,a,b,c,w=1){g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function grad(x,y,X,Y,...cs){let f=g.createLinearGradient(x,y,X,Y);cs.forEach((v,i)=>f.addColorStop(i/(cs.length-1),v));return f}
function glow(x,y,r,c,a=.48){let b=g.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,c);b.addColorStop(1,c+'00');g.save();g.globalAlpha*=a;g.globalCompositeOperation='lighter';rect(x-r,y-r,2*r,2*r,b);g.restore()}
function tr(x,y,u=1,v=u,r=0){g.save();g.translate(x,y);g.scale(u,v);if(r)g.rotate(r)}
function pop(){g.restore()}
function layer(w,h,fn,scale=1){let e=document.createElement('canvas'),o=g;e.width=w*scale;e.height=h*scale;g=e.getContext('2d');g.scale(scale,scale);fn();g=o;return e}
function text(t,x,y,size=16,c=cream,align='left',font='ui',extra=0){
 g.font=(font==='book'?'normal ':font==='light'?'500 ':'bold ')+size+'px '+(font==='serif'||font==='book'?'Georgia,"Times New Roman",serif':font==='mono'?'monospace':'"Arial Narrow",Arial,sans-serif');
 g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';if(extra)g.letterSpacing=extra+'px';g.fillText(t,x,y);if(extra)g.letterSpacing='0px'
}
function block(msg,x,y,width,size=18,c=soft,leading=1.42,font='light',align='left'){
 let row='';text('',x,y,size,c,align,font);
 for(let word of msg.split(' ')){let trial=row?row+' '+word:word;if(row&&g.measureText(trial).width>width){text(row,x,y,size,c,align,font);row=word;y+=size*leading}else row=trial}
 text(row,x,y,size,c,align,font);return y+size*leading
}
function crest(x,y,k,col=cream){
 tr(x,y,k);for(let i=-1;i<=1;i++){let h=i===0?-27:-17;poly([i*12-1,4,i*12-1,h+6,i*12-4,h+8,i*12,h-2,i*12+4,h+8,i*12+1,h+6,i*12+1,4],col)}
 for(let i=0;i<11;i++){let a=PI+i*PI*.1;line(0,12,Math.cos(a)*25,12+Math.sin(a)*16,col,1.3)}
 arc(0,12,10,PI,TAU,col,5);line(-25,13,25,13,col,2);pop()
}
function arch(x,y,w,h,col,lit,strokeWidth=0){
 g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x-w/2,y-h*.62);g.quadraticCurveTo(x-w/2,y-h*.85,x,y-h);g.quadraticCurveTo(x+w/2,y-h*.85,x+w/2,y-h*.62);g.lineTo(x+w/2,y);g.closePath();if(col){g.fillStyle=col;g.fill()}if(lit&&strokeWidth){g.lineWidth=strokeWidth;g.strokeStyle=lit;g.stroke()}
}
function tower(x,y,w,h,body,shade,r,P,level){
 tr(x,y);rect(-w/2,-h,w,h,body);rect(-w/2,-h,w*.39,h,shade);
 let sp=h*(.12+r()*.42);poly([-w*.65,-h,w*.62,-h,w*.27,-h-sp*.29,0,-h-sp,-w*.22,-h-sp*.32],body);
 poly([-w*.65,-h,0,-h,0,-h-sp,-w*.23,-h-sp*.3],shade);
 for(let side of [-1,1]){
  let xx=w*.41*side;
  rect(xx-w*.06,-h*1.08,w*.13,h*1.08,shade);
  poly([xx-w*.11,-h*1.04,xx,-h*1.26,xx+w*.11,-h*1.04],body);
  line(xx,-h*1.15,xx,0,'#0000006e',max(1,w*.019))
 }
 for(let k=0;k<4;k++)rect(-w*.54,-h*(1-.23*k),w*1.08,max(1,h*.025),shade);
 if(level>0)for(let j=0;j<4;j++)for(let m=-1;m<=1;m++)if(r()>.3){
 g.globalAlpha=.35+r()*.54;arch(m*w*.19,-h*(.8-j*.21),w*.071,h*.102,r()>.7?P[2]:P[3]);g.globalAlpha=1}
 if(w>41){line(0,-h-sp-29,0,-h-sp+3,body,2);line(-6,-h-sp-16,6,-h-sp-16,body,2)}
 pop()
}
function chain(x,y,X,Y,sag,c,w=3){
 let n=Math.ceil(Math.hypot(X-x,Y-y)/9);
 for(let i=0;i<n;i++){let a=i/n,b=(i+1)/n,q=y+(Y-y)*a+4*a*(1-a)*sag,l=y+(Y-y)*b+4*b*(1-b)*sag;
 let sx=x+(X-x)*a,ex=x+(X-x)*b;
 line(sx,q,ex,l,c,w);if(i%2===0)ellipse(sx,q,w*.87,w*.87,null,c,1.5)}
}
function drawSky(c,s,P,r){
 rect(0,0,1600,430,grad(0,0,0,378,P[0],P[1],P[2],P[3]));
 for(let i=0;i<220;i++){
 let x=r()*1600,y=r()*265;rect(x,y,r()*1.8,.85+r(),'#ffedbc8c');
 if(i%30===0)line(x,y,x+12,y-5,'#ffb2755e',1)
 }
 let x=738+s*83,y=142+(s%2)*30,rad=[73,105,66,111,113,93][c];
 glow(x,y,rad*2.7,P[2],.91);
 if(c===2||c===1){
  for(let i=0;i<17;i++){let xx=i*101+26;
   arch(xx,365,100,377,P[0]+'91',P[4],12);arch(xx,333,70,308,grad(xx,15,xx,300,P[0],P[1],P[2]),P[2]+'7a',4);
   for(let j=-1;j<=1;j++)line(xx+j*15,330,xx+j*15,84+abs(j)*40,P[0]+'9c',4);
   if(c===1){rect(xx-31,0,42,339,grad(xx-31,0,xx+11,0,ink,P[4],P[0]));for(let j=0;j<6;j++)rect(xx-39,j*57,59,9,P[0])}
  }
 }
 if(c===3){for(let i=0;i<21;i++){let xx=r()*1500;poly([xx,0,xx+r()*128,0,xx+48,r()*266],P[0]+'cb');poly([xx,0,xx+39,0,xx+48,r()*266],P[1]+'55')}}
 if(c!==1){ellipse(x,y,rad,rad,c===3||c===4?'#ffe9b0':'#190e20','#fff3b7',4);arc(x,y,rad+10,0,TAU,'#fff6ceaa',1.2);
 for(let i=0;i<138;i++){let a=i*TAU/138,d=rad+r()*28;line(x+Math.sin(a)*rad,y+Math.cos(a)*rad,x+Math.sin(a)*d,y+Math.cos(a)*d,'#ffebb590',1)}}
 if(c===2||c===5){
  for(let i=0;i<32;i++){let a=i*PI/16;let t=rad+35;line(x+Math.cos(a)*(rad+9),y+Math.sin(a)*(rad+9),x+Math.cos(a)*t,y+Math.sin(a)*t,P[2],2)}
  arc(x,y,rad+35,0,TAU,P[2],3);crest(x,y+13,2.4,P[2])
 }
 for(let i=0;i<87;i++){let xx=r()*1800,yy=r()*271,wd=60+r()*180;g.globalAlpha=.018+r()*.08;ellipse(xx,yy,wd,3+16*r(),r()>.5?P[0]:P[2]);g.globalAlpha=1}
 skyWash(c,s,P,r);
 for(let i=0;i<40;i++){let xx=r()*1600;tower(xx,401,13+r()*58,42+r()*143,P[4]+'ad',P[4]+'ae',r,P,0)}
 for(let i=0;i<10;i++){let xx=i*196-97;rect(xx,245+15*Math.sin(i),212,18,P[4]);for(let j=0;j<4;j++){rect(xx+j*47,245+15*Math.sin(i),11,150,P[4]);arc(xx+28+j*47,282+15*Math.sin(i),23,PI,TAU,P[4],7)}}
 for(let i=0;i<14;i++){let xx=i*124+r()*56;let h=xx>x-115&&xx<x+115?96:99+r()*183;tower(xx,391,29+r()*81,h,P[4],P[0]+'c9',r,P,1)}
 skyline(c,s,P,r);
 rect(0,146,1600,272,grad(0,146,0,405,P[3]+'00',P[3]+'0c',P[3]+'93'));
 for(let i=0;i<5;i++){let u=r()*1600;poly([u,0,u+42,0,u+283,393,u+96,390],'#fff9e50c')}
}
function drawNear(c,s,P,r){
 for(let i=0;i<21;i++){let x=i*102;
  poly([x,378,x-4,328,x+3,319,x+9,328,x+11,378],ink);
  line(x,340,x+102,340,ink,6);line(x,355,x+102,355,ink,4);
  for(let j=1;j<=6;j++)line(x+j*15,337,x+j*15,372,ink,3)
 }
 for(let i=0;i<7;i++){
  let x=22+i*327+(s%3)*26,w=32+r()*53,h=170+r()*140;
  if((i+s)%3===1){tower(x,365,w,h,ink,P[5],r,P,1);glow(x,344,52,P[3],.65);continue}
  tr(x,0);let q=grad(-w/2,0,w/2,0,ink,P[5],P[6],P[5],ink);
  rect(-w*.6,-2,w*1.2,370,q);
  for(let k=-2;k<=2;k++)line(k*w*.21,0,k*w*.21,345,'#060912aa',k===0?8:4);
  for(let k=0;k<5;k++){rect(-w*.68,k*81+9,w*1.36,9,ink);rect(-w*.66,k*81+8,w*1.32,2,P[7])}
  let l=120+r()*114;
  poly([-26,63,26,63,26,l,4,l-19,-4,l-14,-26,l+13],grad(-24,0,24,0,'#3a0d15','#962725','#611721','#300914'),ink,3);
  line(-21,68,-21,l-1,gold,1);line(20,68,20,l-11,gold,1);crest(0,102,.72,gold);
  rect(-43,58,86,5,gold);rect(-w*.84,331,w*1.68,41,ink);
  line(-w*.76,333,w*.76,333,P[7],3);
  rect(-14,280,28,47,ink);arch(0,312,17,28,P[2]);glow(0,298,48,P[3],.79);pop();
  chain(x,54,x+322,1,122+r()*50,ink,3);
 }
 filigree(c,s,P,r);
 rect(0,365,2200,23,ink);line(0,365,2200,365,P[7],3)
}
function makeGround(c,s,P,r){
 rect(0,0,2450,420,grad(0,0,0,370,P[5],P[6],P[5],ink));
 for(let row=0;row<8;row++){
  let y=4+row*38+row*row*1.35,Y=y+38+row*2.7;
  for(let n=-1;n<22;n++){
   let x=135*n+(row%2)*68;
   let a=(x-1200)*.021;
   let points=[x,y,x+132,y,x+132+a,Y-3,x+a,Y-3];
   poly(points,grad(x,y,x,Y,P[6],r()>.5?P[6]:P[5]),ink,2);
   stroke([x+a,Y-5,x+1,y+1,x+132,y+1],P[7]+'81',1.8);
   for(let j=0;j<4;j++){let sx=x+10+(j%2)*110,sy=y+7+Math.floor(j/2)*(Y-y-18);ellipse(sx,sy,2.1,1.3,ink);line(sx-2,sy+1,sx+2,sy+1,P[7])}
   if(r()<.34)stroke([x+65,y+1,x+54,y+9,x+68,y+22,x+47,Y-4],P[5]+'bb',1.5)
  }
 }
 for(let y of [63,313]){
  rect(0,y-1,2440,17,ink);line(0,y,2440,y,P[7],2);line(0,y+14,2440,y+14,P[7],2);
  for(let x=0;x<2440;x+=16){poly([x,y+3,x+10,y+3,x+5,y+11,x-5,y+11],(x%512<116&&s!==4)?P[3]+'78':P[6])}
 }
 for(let i=0;i<4400;i++){let x=r()*2410,y=r()*371;line(x,y,x+r()*14,y+(r()-.5)*3,r()>.46?'#05020c40':'#fcf0dc18',r()*1.8)}
 for(let i=0;i<3;i++){let x=436+i*645;ellipse(x,172,140,68,null,P[7]+'6a',2);ellipse(x,172,132,64,null,ink+'96',3);tr(x,178,3,1.45);crest(0,0,1,P[7]+'71');pop()}
 scarFloor(c,s,P,r);
 for(let i=0;i<15;i++){let x=i*188,y=359;rect(x,y,176,35,ink);rect(x,y,176,8,P[6]);line(x,y,x+165,y,P[7],2);rect(x+19,y+15,85,2,P[3])}
}
function prepare(c,s){
 if(lastBiome===c&&lastSector===s)return;
 lastBiome=c;lastSector=s;let r=ran(17+c*49+s*2073),P=palettes[c];
 back=[layer(1600,406,()=>drawSky(c,s,P,r),1.25),layer(2180,390,()=>drawNear(c,s,P,r),1.25),layer(2430,406,()=>makeGround(c,s,P,r),1.25)];
 if(!grain)grain=layer(1280,720,()=>{let b=g.createImageData(1280,720);for(let i=0;i<b.data.length;i+=4){let x=255*(r()>.52);b.data[i]=b.data[i+1]=b.data[i+2]=x;b.data[i+3]=r()*15}g.putImageData(b,0,0)})
}
function scenery(c,s,cam,t){
 prepare(c,s);let P=palettes[c];
 rect(-15,-15,1320,757,P[0]);g.drawImage(back[0],-56-(cam-560)*.167,-4,1600,406);
 weather(c,s,cam,t);
 g.drawImage(back[1],-85-(cam-560)*.68,-8,2180,390);
 g.drawImage(back[2],212-cam,348,2430,406);
 rect(-15,347,1330,150,grad(0,347,0,497,P[3]+'30',P[3]+'08',P[3]+'00'));
 for(let i=0;i<(opts.details?64:24);i++){let x=((i*197.9+Math.sin(t*.43+i)*53-cam*.52+t*13)%1360+1400)%1360-24,y=(i*67.37+(c===3?1:-1)*t*(19+i%32)+100000)%728;
 let a=1.2+i%4*.43;line(x,y,x+a,y-a*1.7,(i%3===0?cream:P[3])+'a6',i%3*.65+.5)}
}
function vignette(color='#060617',opacity='99'){
 let q=g.createRadialGradient(640,368,218,640,368,771);q.addColorStop(0,color+'00');q.addColorStop(1,color+opacity);rect(-9,-9,1300,750,q);
 if(opts.details&&grain)g.drawImage(grain,0,0)
}
function plate(pts,x,y,w,h,cs,edge='#080c14',weight=2.2){poly(pts,grad(x,y,x+w,y+h,...cs),edge,weight)}
const cobalt=['#78c4ff','#2e75c7','#154797','#0b2159','#060c22'],brass=['#fff0aa','#cb9747','#84542c','#ffe392','#71431c'],iron=['#b5b3a5','#68697a','#232838','#10111a'];
function bolt(x,y,r=1.5){ellipse(x,y,r,r,'#dec58f',ink,.8);ellipse(x-.35,y-.42,r*.42,r*.4,'#ffffe1')}
function armorHelmet(x,y,k=1){
 tr(x,y,k);
 plate([-18,9,-20,-6,-15,-19,-6,-24,8,-24,18,-16,22,-4,20,7,10,19,-6,19],-12,-19,18,37,cobalt);
 poly([7,-23,13,-21,20,-7,14,-4,10,-16],cream);stroke([-18,-8,-16,-16,-7,-22,5,-23],'#93d9ff',1.3);
 plate([-9,-1,8,1,22,-6,22,10,12,22,2,20,-8,11],-4,2,23,9,iron);
 poly([-7,-5,9,-2,23,-8,21,0,12,5,0,2],black);
 poly([-5,-3,9,-.5,22,-6,17,-1,10,2,1,1],'#ff6e1d');line(2,0,15,0,'#ffec9c',1.35);glow(12,-1,11,'#ff560d',.87);
 for(let i=0;i<4;i++){let a=3+i*4;line(a,7-i*.7,a+2,16-i*.8,black,2.8);line(a+1.5,6-i*.7,a+3,15-i*.8,gold,.75)}
 ellipse(-13,1,7,8,ink,gold,1.7);ellipse(-13,1,4,5,'#182a42',soft,1);bolt(-13,1,1.45);
 line(-8,7,-4,15,gold,1.5);if(opts.details)engraveHelmet();pop()
}
function pauldron(x,y,k=1){
 tr(x,y,k);
 plate([-33,11,-29,-10,-15,-23,1,-27,18,-21,29,-5,30,17,8,26,-18,23],-26,-19,44,43,brass);
 plate([-29,8,-25,-9,-12,-20,1,-22,16,-16,25,-2,25,11,7,19,-16,16],-16,-20,20,37,cobalt,ink,1.5);
 stroke([-25,-6,-12,-19,2,-21,14,-16],'#84bbfe',1.5);
 if(opts.details)engraveShoulder();crest(0,3,.61,'#f3d9a1');
 for(let i=0;i<5;i++)bolt(-22+11*i,15+Math.sin(i*.87)*7,1.32);
 for(let j=0;j<9;j++){let a=16*Math.sin(j*6.76),b=(j%3)*8-11;line(a,b,a+4,b-4,'#c7e9ff85',.75)}
 pop()
}
function armoredLeg(x,y,a,k){
 tr(x,y,k,k,a);
 plate([-13,-6,9,-4,12,20,-7,26,-13,15],-14,0,30,2,cobalt);
 ellipse(3,19,12,11,ink,gold,1.5);
 tr(1,20,1,1,-a*.7);
 plate([-12,-1,12,-5,15,14,9,32,-13,32,-15,7],-13,1,31,9,cobalt);
 plate([-10,0,5,-8,14,-2,13,9,1,15,-9,10],0,-6,4,22,cobalt,gold,1.6);bolt(6,5);
 plate([-14,27,6,26,19,31,24,41,20,44,-15,43],-12,22,8,19,cobalt);
 line(-14,42,23,42,ink,4);line(12,33,21,35,'#84baf1',2);pop();pop()
}
function sword(x,y,a){
 tr(x,y,1,1,a);
 plate([-14,-5,12,-6,12,6,-14,6],0,-5,0,9,iron);rect(6,-16,6,31,gold);
 for(let i=0;i<14;i++){let u=16+i*6;poly([u,-8,u+6,-13,u+8,-7],'#ffe39b',ink,1);poly([u,8,u+6,12,u+8,7],'#ccbb96',ink,1)}
 plate([12,-9,95,-9,104,-4,104,4,95,9,12,9],0,-11,0,21,iron);
 rect(15,-4,82,8,'#de9d38');for(let i=0;i<8;i++){let u=21+i*9;poly([u,-4,u+5,-4,u+1,4,u-4,4],ink)}
 line(18,-7,96,-7,cream,1);ellipse(95,0,6,6,ink,gold,1);pop()
}
function blaster(x,y,a,gid,flash){
 tr(x,y,1,1,a);let col=GUNS[gid][5];
 plate([-15,-12,32,-12,38,-8,57,-8,57,7,33,7,24,14,-13,11],0,-13,0,27,iron);
 rect(-7,-16,32,5,ink);rect(10,9,16,14,ink);rect(14,11,7,9,'#7c735f');
 rect(-13,-8,39,14,gid===1?'#055e7a':gid===2?'#682c24':'#9d3627');bolt(-7,-2);line(-12,-7,25,-7,gold,1.8);
 for(let j=0;j<5;j++)rect(23+j*5,-5,2,8,gid===1?col:ink);
 rect(52,-10,10,19,'#252434');line(54,-7,54,6,gold,2);line(8,3,18,3,col,1);
 if(flash>0){let l=flash*565;glow(64,0,50,col,.75);poly([61,0,75,-21,74,-4,66+l,-12,79,0,71+l,9,77,5,70,19],col);poly([61,-5,72+l*.65,0,61,5],'#fff9ce')}
 pop()
}
function knight(h,x,y,k,t,show=false){
 let w=h.walk||0,m=h.move||0,a=Math.sin(w)*m,u=Math.cos(w)*m;
 let atk=h.execute>0?1-h.execute/.526:h.melee>0?1-h.melee/.345:0,emb=h.execute>0;
 tr(x,y,h.face*k,k);
 if(h.roll>0){g.translate(0,-54);g.rotate((1-h.roll/.277)*TAU);g.translate(0,52);g.scale(1,.82)}
 let dip=abs(u)*4+Math.sin(t*2.6)*1.13+(atk?Math.sin(PI*atk)*7:0);
 let tail=8*Math.sin(t*4)+13*m;
 poly([-24,-119,-69-tail,-68,-88-tail,-25,-58,-36,-53,-28,-29,-44,-13,-22,-9,-107],grad(-62,-88,-33,-29,'#3c111d','#aa2525','#380d1a'),ink,2.2);
 stroke([-87-tail,-27,-57,-40,-49,-34,-29,-50],gold,1.45);
 for(let i=0;i<3;i++)line(-23,-98,-67-tail+i*16,-41,'#23091c82',3);
 armoredLeg(12,-60+dip*.3,-a*.51,.98);armoredLeg(-12,-61+dip*.35,a*.51,1.03);
 tr(0,dip,1,1,atk?Math.sin(PI*atk)*.13:0);
 plate([-46,-126,-25,-130,-14,-77,-41,-75,-52,-99],-52,-94,32,0,iron);
 rect(-52,-120,19,44,'#122a57');rect(-56,-127,24,11,ink);rect(-55,-125,22,5,'#665c4a');
 for(let i=0;i<5;i++)rect(-50,-114+i*5,12,2,ice);
 pauldron(24,-101,.83);
 plate([-35,-94,-26,-123,15,-125,32,-107,28,-83,9,-57,-17,-57,-32,-79],-14,-124,22,66,cobalt);
 poly([-25,-105,3,-97,28,-109,24,-95,6,-86,-19,-95],gold,ink,1);
 ellipse(11,-96,6,6,ink,gold,2);bolt(11,-96,2);
 poly([1,-61,14,-62,21,-24,12,-31,5,-21,-4,-27],'#a63228',ink,1.3);
 rect(-23,-71,45,11,ink);rect(-3,-70,15,9,gold);bolt(4,-66,2);
 armorHelmet(11,-130,1);
 if(!show){
 let aimAngle=Math.atan2(Math.sin(h.angle)*.52,abs(Math.cos(h.angle))+.38);
 if(atk||h.guard>0){
  let aa=h.guard>0?-1.26:((h.combo%2===0&&!emb)?1:-1)*(1.43-atk*2.72);
  sword(26,-83,aa);
  if(atk){let angle=aa*.7;tr(19,-82);g.scale(1,.82);arc(0,0,112,angle-.75,angle+.6,'#ffd57f97',8);arc(0,0,119,angle-.7,angle+.48,'#fff1c9',2);pop()}
 }else blaster(29-h.flash*51,-89+Math.sin(aimAngle)*31,aimAngle,run.gun,h.flash);
 }
 plate([-21,-93,-6,-95,20,-90,26,-73,-3,-69,-25,-77],-4,-97,-3,28,cobalt);
 ellipse(22,-82,11,10,'#343c52',ink,2);for(let i=0;i<3;i++)line(15+i*5,-87,17+i*5,-78,'#8e98ab',1.8);
 pauldron(-21,-102,1.03);pop();
 if(h.fury>0)glow(3,-83,79,'#ff6a08',.5);
 if(h.guard>0||h.guardFlash>0){arc(0,-72,91,-1.4,1.33,'#79daff',4);arc(0,-72,97,-1.01,1.1,'#e1faff',1.7);glow(50,-77,73,'#4499ff',.4)}
 if(h.hit>0)glow(0,-64,90,'#fc4625',h.hit);pop()
}
function creature(e,x,y,k,t){
 let type=e.type,C=e.color,ph=e.phase,wind=e.wind>0?1-e.wind/e.windMax:0,walk=e.walk,m=e.move,step=m*Math.sin(walk);
 let small=type==='h'||type==='r',hover=type==='v'||type==='w'||type==='C'||type==='E',bulky=type==='g'||type==='B'||type==='D'||type==='F',boss=e.boss;
 let size=(small?.78:e.r/30)*(e.lead?1.12:1)*(boss?1.04:1);
 let shades=[C,'#984456','#472134','#21172a','#100f20'],bone=['#fff1c4','#dca676','#884e4f','#441b33'];
 if(type==='p'||type==='D')shades=['#b8f5f4','#4a879c','#29465b','#152136','#0e101d'];
 if(type==='u')shades=['#f9a49a','#cb4563','#8a2838','#46263a','#270f23'];
 if(type==='v')shades=['#beffcb','#4cab85','#1c564d','#15343a','#0b1c2a'];
 if(type==='w'||type==='C')shades=['#f7acff','#9841b2','#52295b','#2d1b3c','#161325'];
 if(e.appear>0){let s=clamp(1-e.appear,0,1);ellipse(x,y,68*k*(1-s*.6),19*k,null,C,2);glow(x,y-11,49,C,.54);g.save();g.globalAlpha*=s;y+=23*(1-s);k*=.42+.58*s}
 tr(x,y,e.face*k*size,k*size);
 if(e.stagger>0)g.rotate(-.27);
 if(e.jumping>0){g.translate(0,-95*Math.sin(PI*e.jumping/.39));g.rotate(.26)}
 let h=small?-38:hover?-85:-64,bob=Math.sin(t*4+e.id)*3+abs(step)*3;
 let b=h+bob;
 if(hover){
  for(let i=-2;i<3;i++){let f=Math.sin(3*t+i)*11;stroke([i*9,b,i*10+f,b+28,i*8-4,b+44,i*11+f,b+61-abs(i)*5],ink,5);stroke([i*9,b,i*10+f,b+28,i*8-4,b+44,i*11+f,b+61-abs(i)*5],C,1.3)}
 }else{
  let legs=small?4:2;
  for(let i=0;i<legs;i++){
   let l=i%2?1:-1,off=small?(i>1?17:-17):0;
   let a=off+10*l,foot=a+l*step*18,knee=a+14*l-step*4;
   if(small&&i>1){knee+=18;foot+=15}
   let j=b*.46-7;
   stroke([a,b+5,knee,j,foot,-4,foot+10,-2],ink,11);
   stroke([a,b+5,knee,j,foot,-4,foot+10,-2],C+'ad',6);
   plate([knee-8,j-5,knee+10,j-10,foot+6,-9,foot+14,-3,foot-4,-3],knee,j,4,26,shades)
  }
 }
 tr(e.dash>0?12:-wind*6,b,1,1,e.dash>0?.2:-wind*.15);
 if(small){
  let l=-(70+Math.sin(t*3)*11);
  stroke([-8,-5,-47,-13,l,-34,l+12,-49],ink,6);stroke([-8,-5,-47,-13,l,-34,l+12,-49],C,2.4);
  poly([l+4,-41,l+22,-58,l+20,-43],cream,ink,1)
 }
 if(boss){
  warden(e,t);
  let spin=t*(.22+.17*ph);
  tr(0,-29);g.rotate(spin);
  for(let i=0;i<6+ph*2;i++){g.rotate(TAU/(6+ph*2));poly([-5,-63,0,-82-5*ph,5,-63],ink,C,1.2)}
  arc(0,0,61,0,TAU,C,1.4);arc(0,0,56,0,TAU,C+'97',1);pop();
  for(let s of [-1,1]){tr(0,-7,s,1);if(hover||type==='F'){
   for(let j=0;j<5;j++){let v=Math.sin(t*2+j)*6;poly([8,-24,67+v-j*7,-84+j*26,52,-43+j*16,23,1],grad(10,-16,75,-40,ink,C,ink),ink,2)}
  }else if(type==='A'||type==='D'){
   for(let j=0;j<3;j++)poly([s*4,-36,43+12*j,-58+10*j,20,-18+j*7],C,ink,2)
  }else{ellipse(42,-30,18,27,ink,C,2);for(let i=0;i<3;i++)rect(31,-39+i*8,22,4,C)}pop()}
 }
 if(type==='u'||type==='v'){
  let a=type==='u';tr(3,-27,1,1,a?.23:Math.sin(t*2.7)*.14);
  for(let i=0;i<5;i++){tr(0,0,1,1,-1.7+i*.53);plate([-6,-13,-10,-44,0,a?-84:-66,7,-34,3,-17],0,-70,0,43,[C,shades[2],ink]);line(-2,-24,-1,-50,C,1.3);pop()}
  if(!a){arc(0,0,47,0,TAU,C,1.5);arc(0,0,52,t,t+3.45,C+'96',2)}pop()
 }
 if(!small&&(type==='s'||type==='t'||type==='w'||type==='C'||type==='E')){
  tr(-16,-19,1,1,Math.sin(t*3)*.14);
  for(let i=0;i<6;i++)poly([-19,2,-27-i*4,-20-i*4,2,2],shades[i%4],ink,1);
  ellipse(-17,-2,23,26,ink,C,2);glow(-17,-3,38,C,.58);ellipse(-17,-5,13,16,C,ink,2);ellipse(-18,-10,5,7,cream);pop()
 }
 let wide=bulky?1.24:small?1.21:1;
 tr(0,0,wide,small?.78:1);
 plate([-31,0,-29,-24,-8,-38,17,-29,26,-11,11,15,-18,13],-33,-25,54,24,shades);
 for(let i=0;i<4;i++){let q=-27+i*8;poly([-21,q,-2,q+6,10,q,1,q+11,-18,q+5],i===0?bone[1]:shades[1],ink,1.6)}
 for(let i=0;i<3;i++){let xx=-26+i*10;poly([xx-9,-18,xx-12,-42-i*4,xx+9,-21],bone[1],ink,1.6)}
 pop();
 if(bulky||small||type==='p'){
  for(let side of [-1,1]){tr(4,-15,side,1,wind*-.55+(e.dash>0?.6:step*.1));let r=bulky?1.18:1;
   stroke([4,3,33,-12,39,14],ink,11);stroke([4,3,33,-12,39,14],shades[1],6);
   plate([9,0,22,-21,38,-23,41,-7,31,5],30,-24,5,20,shades);
   if(type==='p'||type==='D'){
    plate([24,-16,48,-31,56,7,40,44,25,24],26,-21,24,47,shades,ink,2.5);
    stroke([46,-23,50,5,39,36],C,2.1);
   }else{
    plate([31,-5,43,3,50*r,24,39,39,43,21],42,5,1,27,bone);if(bulky)poly([33,-17,44,-45,47,-12],shades[0],ink,2)
   }pop()}
 }else{
  stroke([5,-18,19,6,36,-8],ink,11);stroke([5,-18,19,6,36,-8],shades[1],6);ellipse(38,-11,7+wind*3,7+wind*3,C);glow(38,-11,18,C,.7)
 }
 tr(small?27:12,small?-18:-35,bulky?1.2:1,bulky?1.2:1);
 if(!masque(e,C,bone,shades,t)){
 plate([-21,-9,-18,-17,2,-20,17,-8,17,7,8,15,-6,9,-12,-2],-13,-15,15,29,bone);
 poly([-14,-14,-21,-28,3,-17,14,-11,-7,-13],shades[1],ink,1.6);
 if(boss||e.lead){poly([-14,-13,-23,-43,-3,-18,4,-47,14,-15],gold,ink,2);ellipse(-2,-22,4,5,C,ink,1)}
 poly([-2,-8,16,-5,9,1,1,-1],ink);line(4,-4,13,-4,C,2.6);glow(8,-5,11,C,.83);
 poly([4,3,20,0,13,7,10,14,9,7],ink);
 for(let j=0;j<3;j++)poly([7+j*4,4-j,10+j*4,3-j,12+j*4,12-j*2],cream);
 }
 pop();if(e.flash>0)glow(3,-15,57,'#ffefe9',e.flash*8.1);pop();pop();if(e.appear>0)g.restore()
}
function oval(o,r,col,fill,w=2){let q=proj(o.x,o.z);ellipse(q.x,q.y,r*q.k,r*.527,fill,col,w)}
function lineZone(o,col,alpha='50'){
 if(o.kind==='line'){let a=proj(-200,o.z-o.r),b=proj(2000,o.z+o.r);rect(a.x,a.y,b.x-a.x,b.y-a.y,col+alpha);line(a.x,a.y,b.x,a.y,col,2);line(a.x,b.y,b.x,b.y,col,2)}
 else{let points=[];for(let [x,z] of [[o.x-o.r,-260],[o.x+o.r,-260],[o.x+o.r,260],[o.x-o.r,260]]){let a=proj(x,z);points.push(a.x,a.y)}poly(points,col+alpha,col,2)}
}
function warnZone(e){
 if(!e.wind||e.wind<=0)return;let u=clamp(1-e.wind/e.windMax,0,1),col=e.dodge?'#ff6340':'#74ceff';
 if(e.action==='leap'){oval({x:e.tx,z:e.tz},89,'#ff746f','#ff5c5444',2)}else if(e.action==='dash'){
 let pts=[],a=e.a;for(let [dx,dz] of [[0,-1],[1,-1],[1,1],[0,1]]){let q=proj(e.x+Math.cos(a)*dx*e.reach-Math.sin(a)*e.r*dz,e.z+Math.sin(a)*dx*e.reach+Math.cos(a)*e.r*dz);pts.push(q.x,q.y)}poly(pts,col+'36',col,1.5)
 }else if(e.action==='claw'||e.action==='slam'){oval(e,e.reach,col,col+'1a',1.2);oval(e,e.reach*u,col+'aa',col+'16',1.5)}
}
function prop(o,t){
 let q=proj(o.x,o.z),x=q.x,y=q.y,k=q.k,c=o.done?'#88c78c':o.kind==='rift'?'#d475fe':gold;
 tr(x,y,k);ellipse(0,0,46,16,'#05050dbb');
 if(o.kind==='save'){prison(o,t,c)}else if(o.kind==='charge'){powerNode(o,t,c)}else if(o.kind==='cart'){
  tr(0,-10+Math.sin(t*2)*4);plate([-61,-7,-51,-28,-33,-31,-22,-55,23,-55,36,-31,52,-28,61,-7,47,0,-48,0],-66,-47,59,69,iron,gold,2);
  for(let i=-2;i<=2;i++){line(i*20,-8,i*20,-24,gold,3);rect(i*20-6,-3,12,4,ice);glow(i*20,3,17,ice,.75)}
  crest(0,-33,.75,gold);pop()
 }else{
 plate([-28,3,-32,-11,-20,-18,-17,-71,0,-95,17,-71,20,-18,32,-11,28,3],-22,-56,46,26,iron,ink,2.6);
 arch(0,-18,31,56,ink,c,1.7);
 for(let j=-1;j<2;j++)line(8*j,-26,8*j,-62+abs(j)*7,c,1.5);
 line(-27,-11,27,-11,c,3);ellipse(0,-78,5,5,c);
 glow(0,-52,60,c,o.done?.1:.53);
 if(o.kind==='rift'&&!o.done){tr(0,-105+Math.sin(t*3)*4);poly([-16,0,0,-31,16,0,0,25],c,cream,2);poly([0,-31,16,0,0,25],ink+'a0');pop()}
 }
 if(!o.done){let y=o.kind==='cart'?-95:o.kind==='rift'?-151:-116;rect(-49,y-24,98,35,'#050813ac');bar(-45,y,90,6,o.kind==='rift'?o.hp/o.max:o.value,c);text(o.kind==='rift'?'УЗЕЛ':o.kind==='save'?'[E]':o.kind==='cart'?'КОВЧЕГ':'РЕЛЕ',0,y-14,12,c,'center')}
 pop()
}
function paintFx(e){
 let u=e.t/e.life,a=1-u,q=proj(e.x,e.z);g.save();g.globalAlpha*=clamp(u*1.6,0,1);
 let x=q.x,y=q.y-q.k*(e.h||0),col=e.col;
 if(opts.details&&(e.kind==='line'||e.kind==='column'||e.kind==='ring'))splinterZone(e,u);
 switch(e.kind){
 case 'link':{let b=proj(e.tx,e.tz);line(x,y-66,b.x,b.y-46,col,3);glow(b.x,b.y-47,32,col,.74);break}
 case 'dust':line(x,y,x-e.vx*.028,y-e.vy*.024,col,e.sz);break;
 case 'text':text(e.txt,x,y-a*52,15,col,'center','ui',1);break;
 case 'ring':oval(e,e.r*(1-u*u),col,col+'15',2+4*u);break;
 case 'swipe':tr(x,y-29,1,.6);arc(0,0,e.r,e.a-.7,e.a+.6,col,5*u);pop();break;
 case 'ash':ellipse(x,y,e.r*1.7,e.r*.54,'#0d0714bb');break;
 case 'trail':ellipse(x,y-42,30,39,col+'4c');break;
 case 'line':case 'column':lineZone(e,col,'89');break
 }
 g.restore()
}
function bar(x,y,w,h,t,c,a='#0c101b'){rect(x-1,y-1,w+2,h+2,'#000000ac');rect(x,y,w,h,a);rect(x,y,w*clamp(t||0,0,1),h,c)}
function world(){
 let t=S.time;tr((Math.random()-.5)*S.shake*opts.shake,(Math.random()-.5)*S.shake*opts.shake);
 scenery(S.c,S.s,S.cam,t);
 frontFloor();
 const targetsDraw=S.enemies.concat(p,S.objects,S.front.z).sort((a,b)=>a.z-b.z),finisher=canFinish();
 if(S.gate){
  let q=proj(LENGTH-70,0);glow(q.x,q.y-80,151,gold,.5);arch(q.x,q.y,110,224,'#fff0af35',gold,3);text('ВЫХОД',q.x,q.y-153,16,cream,'center','ui',1.5);
  for(let i=0;i<3;i++)stroke([q.x-63+i*28,q.y-94,q.x-42+i*28,q.y-73,q.x-63+i*28,q.y-52],cream,4)
 }
 for(let a of S.objects)if(!a.done){let r={save:93,charge:104,cart:206,rift:53}[a.kind];oval(a,r,gold+'c0',gold+'1c',1.5);if(a===S.near)oval(a,r-6,cream,null,2)}
 for(let q of S.hazards)if(q.kind==='blast'){oval(q,q.r,red,red+'42');oval(q,q.r*(1-q.t/q.max),cream,red+'52')}else lineZone(q,red);
 for(let e of S.enemies)warnZone(e);
 for(let a of S.loot.concat(S.relic?[S.relic]:[])){
 let q=proj(a.x,a.z),col=a===S.relic?gold:a.heal?'#83ffba':ice;tr(q.x,q.y-13-3*Math.sin(t*4));glow(0,0,21,col,.54);
 poly([0,-13,13,0,0,13,-13,0],ink,col,1.7);if(a===S.relic){crest(0,0,.33,col);text('ЭХО',0,-24,11,col,'center')}else{rect(-6,-1.5,12,3,col);rect(-1.5,-6,3,12,col)}pop()}
 for(let a of targetsDraw){
  let q=proj(a.x,a.z),x=q.x,y=q.y,k=q.k;
  if(x<-134||x>1414)continue;
  if(a.glyph){markActor(a);continue}
  if(a.kind){prop(a,t);continue}
  let rad=k*a.r;ellipse(x,y+1,rad*1.44,rad*.48,'#01040b9a');ellipse(x,y,rad,rad*.23,'#02040ad6');
  if(a===p){oval(p,43,ice+'9a',null,1.3);knight(p,x,y,k,t);continue}
  creature(a,x,y,k,t);
  let top=max(137,y-k*(a.type==='h'||a.type==='r'?89:a.boss?a.r*4.05:(a.type==='w'||a.type==='v'?146:a.r*4.3)));
  if(!a.boss&&(a.hp<a.max||a.lead||a===p.aimTarget)){bar(x-22,top,44,4,a.hp/a.max,a.lead?gold:red)}
  if(a===p.aimTarget&&mouse.active&&a!==finisher&&a.wind<=0){text(a.name,x,top-12,13,cream,'center')}
  if(a.lead)text('◆',x,top-12,16,gold,'center');
  if(a.wind>0){let c=a.dodge?'#ff693b':ice;
   ellipse(x,top-23,13,13,ink,c,1.4);arc(x,top-23,17,-PI*.5,-PI*.5+TAU*(1-a.wind/a.windMax),c,3);text(a.dodge?'!':'✦',x,top-22,18,c,'center')}
  if(a===finisher){ rect(x-45,top-41,90,23,gold);text('E • КАЗНЬ',x,top-29,13,ink,'center')}
 }
 helpLocate();frontOver();
 for(let b of S.bullets){let q=proj(b.x,b.z),x=q.x,y=q.y-51*q.k;
 if(b.good){let d=dist(b,p),a=clamp(1-d/256,0,1);
 let meleeDistance=clamp(d/69,0,1);
 let base=proj(p.x,p.z);let bx=base.x+84*p.face*base.k;
 let by=base.y-89*base.k+Math.sin(b.a)*39*base.k;
 y-=39*a*q.k;if(d<79){x=bx+(x-bx)*meleeDistance;y=by+(y-by)*meleeDistance}}
 if(b.good){line(x,y,x-b.vx*.032,y-b.vz*.017,b.col,4);line(x,y,x-b.vx*.016,y-b.vz*.008,cream,1.4);if(b.g===1)glow(x,y,25,b.col,.84)}
 else{ellipse(x,q.y,10,5,'#06040bb0');glow(x,y,23,b.col,.73);ellipse(x,y,8,8,b.col,cream,1.6);ellipse(x,y,3,3,cream)}
 }
 for(let e of S.effects)paintFx(e);
 finisherFx(p,t);
 vignette(p.hit>0?'#ab161a':'#060613',p.hit>0?'cd':'a3');pop()
}
