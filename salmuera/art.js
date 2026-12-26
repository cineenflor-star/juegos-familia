// Todo el arte es original y se genera por código al arrancar.
const TS=64;
const E=(g,c,x,y,a,b=a,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(a,.1),Math.max(b,.1),r,0,7);g.fill()};
const P=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
const L=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rgb=(r,g,b)=>{const c=v=>v<0?0:v>255?255:v|0;return(255<<24|c(b)<<16|c(g)<<8|c(r))>>>0};
function noise(seed,n){ // ruido de valor que se repite sin costuras
  const r=rng(seed),g=Array.from({length:n*n},r);
  return(x,y)=>{x=x/TS*n;y=y/TS*n;const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,q=(i,j)=>g[(j%n+n)%n*n+(i%n+n)%n];
    return(q(a,b)*(1-u)+q(a+1,b)*u)*(1-v)+(q(a,b+1)*(1-u)+q(a+1,b+1)*u)*v}}
function tex(f){const t=new Uint32Array(TS*TS);for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const c=f(x,y);t[y*TS+x]=rgb(c[0],c[1],c[2])}return t}
const n4=noise(3,4),n8=noise(5,8),n16=noise(9,16),n32=noise(11,32);
const mul=(c,k)=>c.map(v=>v*k), q=(v,s)=>Math.round(v*s)/s;
const T={};
T.salt=tex((x,y)=>{ // bloques de sal rosa con vetas
  const row=y>>4,ox=(x+(row&1)*16)%64,bx=ox%32,by=y%16;
  let v=.66+n8(x,y+n4(x,y)*14)*.3+n32(x,y)*.14;
  if(by==0||bx==0)v*=.42;else if(by==1||bx==1)v*=1.16;else if(by==15||bx==31)v*=.72;
  if(n16(x+y,y)>.86)v*=1.25;
  const m=n8(x+9,y)*n16(y,x)>.4?.55:1;return[158*v*m,104*v*m*m,96*v*m*m]});
T.steel=tex((x,y)=>{let v=.75+n16(x,y>>2)*.22+n32(x,y)*.08,a=x%32,b=y%32;
  if(a==0||b==0)v*=.4;else if(a==1||b==1)v*=1.25;
  if((a==4||a==28)&&(b==4||b==28))v*=1.6;else if((a==5||a==29)&&(b==5||b==29))v*=.5;
  const rust=n8(x,y>>1)*n16(x,y)>.42&&y>14;
  return rust||n4(x,y)>.66?[118*v,50*v,32*v]:[78*v,92*v,90*v]});
T.wood=tex((x,y)=>{const b=x%16;let v=.62+n32(x>>1,y>>3)*.4;if(b==0)v*=.35;if(b==1)v*=1.2;
  if(y<9||y>54){v=.6+n32(x>>3,y)*.4;if(y==8||y==55||y==0||y==63)v*=.4;return[170*v,112*v,60*v]}return[142*v,88*v,50*v]});
const doorTex=(r,g,b)=>tex((x,y)=>{let v=.8+n32(x,y>>2)*.2;
  if(x<5||x>58||y<4||y>59)return mul([70,100,100],v*((x+y)%2?.9:1));
  const dx=x-32,dy=y-28,d=Math.hypot(dx,dy);
  if(d<14&&d>10)return mul([r,g,b],v*(dy<dx?.7:1.15));
  if(d<=10)return dx*dx+(dy+2)*(dy+2)<10?[255,240,200]:mul([28,66,74],v);
  if(y%14==0)v*=.5;if(y%14==1)v*=1.2;if(y>48)return(x+y>>3)&1?mul([r,g,b],v):mul([40,40,38],v);
  return[104*v,128*v,120*v]});
T.door=doorTex(170,176,160);T.doorC=doorTex(150,34,30);T.doorB=doorTex(150,130,88);
T.hatch=tex((x,y)=>{const d=Math.hypot(x-32,y-32),a=Math.atan2(y-32,x-32);let v=.8+n32(x,y)*.25;
  if(d<26&&d>21)return mul([110,84,62],v*(y<x?.75:1.1));if(d<=21){if(d<5||(d<17&&Math.abs(Math.sin(a*2))<.22))return mul([222,70,48],v);return mul([60,92,92],v)}return mul([92,116,112],v)});
T.floor=tex((x,y)=>{let v=.55+n8(x,y)*.3+n32(x,y)*.16;return[128*v,88*v,82*v]});
T.grate=tex((x,y)=>{const a=x%16,b=y%8;let v=.75+n32(x,y)*.2;if(b>2&&b<6&&a>2&&a<14)return[18,34,36];if(b==2||a==2)v*=1.25;return[92*v,112*v,104*v]});
T.plank=tex((x,y)=>{let v=.55+n32(x>>3,y>>1)*.4;if(y%16==0||(x+(y>>4)*24)%64==0)v*=.35;return[136*v,92*v,58*v]});
T.rock=tex((x,y)=>{let v=.35+n8(x,y)*.4+n32(x,y)*.16;return[122*v,86*v,92*v]});
T.brine=[0,1,2,3].map(f=>tex((x,y)=>{const p=f*Math.PI/2,a=Math.sin(x*Math.PI/16+n8(x,y)*5+p)+Math.sin(y*Math.PI/16+n8(y,x)*5-p);
  const v=q((a+2)/4,5);return[34+v*70,58+v*88,22+v*30]}));
// panorama del vacío: planeta muerto, estrellas y algo que mira desde fuera
const SKW=512,SKH=128;T.sky=(()=>{const c=document.createElement('canvas');c.width=SKW;c.height=SKH;const g=c.getContext('2d'),r=rng(8);
  g.fillStyle='#030205';g.fillRect(0,0,SKW,SKH);for(let i=0;i<60;i++){const x=r()*SKW,y=r()*SKH,s=14+r()*30;g.fillStyle=i%3?'rgba(60,10,24,.10)':'rgba(24,34,44,.12)';g.beginPath();g.ellipse(x,y,s*2,s*.7,0,0,7);g.fill()}
  for(let i=0;i<260;i++){const v=70+r()*170|0;g.fillStyle=`rgb(${v},${v*.92|0},${v*.86|0})`;g.fillRect(r()*SKW|0,r()*SKH|0,1,1)}
  const wide=(x,f)=>{g.save();g.translate(x,0);g.scale(.36,1);g.translate(-x,0);f();g.restore()};wide(398,()=>{E(g,'#0c0608',398,64,50);E(g,'#4a1a18',392,62,47);E(g,'#2a0d10',402,68,43);for(let i=0;i<9;i++)L(g,'#7c2a20',1,360+r()*40,30+r()*50,370+r()*40,40+r()*50,366+r()*50,50+r()*50);});
  wide(150,()=>{g.fillStyle='#000';for(let i=0;i<11;i++){g.beginPath();g.ellipse(150+Math.cos(i*.571)*46,70+Math.sin(i*.571)*26,40,7,i*.571,0,7);g.fill()}E(g,'#000',150,70,46,34);E(g,'#8e8272',150,66,24,9);E(g,'#c9bba0',150,66,17,7);E(g,'#000',150,66,3,7);});
  g.fillStyle='#15110f';for(let x=0;x<SKW;x+=64)g.fillRect(x,0,5,SKH);g.fillRect(0,38,SKW,3);
  return new Uint32Array(g.getImageData(0,0,SKW,SKH).data.buffer)})();

/* ---------- sprites ---------- */
function sprite(w,h,draw,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});draw(g);
  const im=g.getImageData(0,0,w,h),d=im.data,src=new Uint8ClampedArray(d),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&src[(y*w+x)*4+3]>110,r=rng(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;
    if(A(x,y)){let k=1+(r()-.5)*.13;if(!o.flat){if(!A(x-1,y)||!A(x,y-1))k*=1.28;if(!A(x+1,y)||!A(x,y+1))k*=.58;if(!A(x+2,y+2))k*=.8}
      for(let j=0;j<3;j++)d[i+j]=Math.round(src[i+j]*k/12)*12;d[i+3]=255;if(src[i]==255&&src[i+1]==233&&src[i+2]==196){d[i]=255;d[i+1]=233;d[i+2]=196;d[i+3]=254}}
    else if(!o.flat&&(A(x+1,y)||A(x-1,y)||A(x,y+1)||A(x,y-1))){d[i]=24;d[i+1]=14;d[i+2]=22;d[i+3]=255}else d[i+3]=0}
  g.putImageData(im,0,0);return{w,h,c,px:new Uint32Array(im.data.buffer),glow:!!o.glow}}
const claw=(g,x,y,s,f,open,c,c2)=>{g.save();g.translate(x,y);g.scale(s*f,s);g.rotate(-.5);E(g,c,0,0,8,6);g.rotate(-open);P(g,c,-5,-4,2,-17,9,-15,3,-9,4,-1);g.rotate(open*2);P(g,c2,2,-4,14,-12,16,-3,7,3);g.restore()};
const dead=(c1,c2,k,crys)=>sprite(64,64,g=>{const w=[20,26,30][k],h=[15,9,5][k];E(g,'#5e080d',32,59,w,5);
  if(k<2)for(let i=0;i<14;i++){const a=i*.45+k;L(g,i%3?'#a50f16':'#d32a26',3-k,32+Math.cos(a)*8,42+Math.sin(a)*8,32+Math.cos(a)*(15+k*13),42+Math.sin(a)*(16+k*4))}
  E(g,c1,32,59-h/2,w*.75,h);E(g,'#8c0f16',30,58-h/2,w*.5,h*.65);L(g,'#d32a26',3,18,58,25,60-h,32,58,40,60-h,48,58);
  for(let i=0;i<4;i++)L(g,'#ddd0b0',2,22+i*6,60-h,20+i*7,59);E(g,c2,14,59,5,3);E(g,c2,50,58,6,3);P(g,crys,40,60,44,50-h/3,49,60)});
const pack=(f,c1,c2,cr)=>({walk:[f(0,0),f(1,0)],atk:f(0,1),pain:f(0,2),die:[0,1,2].map(k=>dead(c1,c2,k,cr))});
const S={};
// Cara humana estropeada: cuencas negras, pupilas que brillan y una boca que no debería abrirse tanto
const EY='#ffe9c4';
function face(g,x,y,s,o=0,c='#b7a596',flip=1){E(g,c,x,y,6*s,8.5*s);E(g,'#7b6560',x+2.6*s,y+1.5*s,3*s,6*s);E(g,c,x-.6*s,y-.5*s,4.6*s,7*s);
  for(const f of[-1,1]){E(g,'#0b0507',x+f*2.6*s,y-2*s*flip,2.1*s,2.6*s);L(g,'#1c0a0e',Math.max(1,.7*s),x+f*2.6*s,y-s*flip,x+f*2.9*s,y+5*s*flip);g.fillStyle=EY;const p=Math.max(1,Math.round(.8*s));g.fillRect(Math.round(x+f*2.6*s-p/2),Math.round(y-2*s*flip-p/2),p,p)}
  const my=y+(4+o*1.8)*s*flip,mw=(2.6+o*.7)*s,mh=(1.1+o*3.6)*s;E(g,'#3d0a10',x,my,mw+.6*s,mh+.6*s);E(g,'#070204',x,my,mw,mh);const n=Math.max(3,Math.round(s*2.4));for(let i=0;i<n;i++){const X=x-mw*.8+i*mw*1.6/(n-1),k=Math.sqrt(Math.max(0,1-((X-x)/mw)**2))*mh,t=Math.min(k,(.9+o)*s);P(g,'#cbb98f',X-.45*s,my-k,X+.45*s,my-k,X,my-k+t);P(g,'#cbb98f',X-.45*s,my+k,X+.45*s,my+k,X,my+k-t)}}
const hand=(g,x,y,c,s=1,up=1)=>{for(let i=-2;i<3;i++)L(g,c,1.4*s,x,y,x+i*2*s,y-4*s*up,x+i*2.8*s,y-8*s*up)};
const sk='#a89488',sh='#5d4a49',dk='#241519',bl='#7c0d13';
// Reptante: un cuerpo doblado al revés que corre a cuatro manos con la cabeza colgando
S.crab=pack((w,m)=>sprite(64,64,g=>{const y=m==1?-4:m==2?5:w*2,c=m==2?'#d9b6a6':sk;
  for(const f of[-1,1]){const k=(f>0)==!!w?4:0;L(g,sh,4,32+f*8,26+y,32+f*18,12+k,32+f*(17+k/2),36,32+f*20,59-k);hand(g,32+f*20,58-k,sh,.8,-.7);L(g,c,5,32+f*10,34+y,32+f*25,20+k,32+f*28,40,32+f*26,58-k/2);E(g,c,32+f*25,20+k,3.5);L(g,bl,1.5,32+f*24,24+k,32+f*27,38);hand(g,32+f*26,57-k/2,c,1,-.8)}
  E(g,sh,32,26+y,13,10);E(g,c,31,24+y,11,8);for(let i=0;i<5;i++)L(g,i%2?'#cbb98f':dk,1.6,22+i*1.5,19+i*3+y,32,17+i*3.4+y,42-i*1.5,19+i*3+y);E(g,bl,32,21+y,5,3);
  L(g,sh,6,32,32+y,32+w,40+y);for(let i=0;i<9;i++)L(g,'#0d0709',1.7,25+i*1.8,50+y,23+i*2.2+w*2,63);face(g,32+w,44+y,1.25,m==1?1:.45,c,-1)}),sh,dk,'#cbb98f');
// El Largo: altísimo, quieto, sonríe. Su brazo derecho es un cañón de hueso
S.shrimp=pack((w,m)=>sprite(64,64,g=>{const c=m==2?'#e0cdbb':'#8f8078',s=w*2,t=w*1.5;
  L(g,dk,4,30,38,26-s,50,27-s,62);L(g,dk,4,34,38,37+s,50,36+s,62);L(g,sh,2,29,40,25-s,50);
  L(g,sh,3,27,22,18,36,17-s,50);hand(g,17-s,50,c,1.1,-1);E(g,dk,32,30,7,12);E(g,sh,31,29,6,11);for(let i=0;i<6;i++)L(g,i%2?dk:c,1.4,26,22+i*3,31,24+i*3,37,22+i*3);E(g,bl,32,37,4,5);L(g,bl,1.5,32,40,31+w,50);
  if(m==1){L(g,sh,5,37,22,46,28);E(g,'#cbb98f',48,29,6);E(g,'#120508',48,29,4);E(g,EY,48,29,2.5);for(let i=0;i<7;i++)L(g,'#cbb98f',1.6,48+Math.cos(i*.9)*5,29+Math.sin(i*.9)*5,48+Math.cos(i*.9)*11,29+Math.sin(i*.9)*11)}else{L(g,sh,3,37,22,45,36,46+s,48);L(g,'#cbb98f',3,46+s,46,47+s,60);L(g,bl,1.5,44+s,46,45+s,56)}
  L(g,sh,4,32,20,32+t,14);const x=32+t;E(g,c,x,9,6,9);E(g,sh,x+3,10,3,7);for(const f of[-1,1]){E(g,'#080305',x+f*2.6,7,2,3);L(g,'#120609',1.2,x+f*2.8,8,x+f*3,17);g.fillStyle=EY;g.fillRect(Math.round(x+f*2.6)-1,6,1,2)}
  L(g,'#080305',m==1?5:3,x-4,12,x-2,14,x+2,14,x+4,12);for(let i=0;i<5;i++)L(g,'#d8c79c',.9,x-3+i*1.6,12.5,x-3+i*1.6,15)}),sh,dk,'#cbb98f');
// La Congregación: la tripulación, fundida en una sola columna que grita
S.anem=pack((w,m)=>sprite(64,64,g=>{const c=m==2?'#e0b8a4':'#8a6a62',o=m==1?1:.35+w*.35;P(g,'#3a1d20',10,62,17,34,22,14,42,12,48,34,54,62);P(g,'#5a3533',12,62,20,34,25,15,36,14,38,62);
  for(let i=0;i<6;i++){const f=i%2?1:-1,x=32+f*(9+i*1.5),y=16+i*6;L(g,sh,3,x,y,x+f*8,y-6-w*2+i);hand(g,x+f*8,y-6-w*2+i,c,.7)}
  for(let i=0;i<8;i++)L(g,i%2?bl:'#4d0a10',2,16+i*5,24+i%3*8,17+i*5,58);face(g,31,17,1.3,m==1?1:o,c);face(g,22,34,.95,o,'#977a70');face(g,41,33,1,1-o*.6,'#7c5d58');face(g,31,46,1.1,o,'#8a6a62');face(g,46,51,.8,1,'#6f504e');face(g,17,52,.8,.7,'#7c5d58');if(m==1)E(g,'#857f45',31,22,4,5)}),'#5a3533','#3a1d20','#cbb98f');
// Velo: cabeza flotante con el pelo mojado y lo que le quedó colgando del cuello
S.urchin=pack((w,m)=>sprite(64,64,g=>{const c=m==2?'#ecd8ca':'#c2b3a8';for(let i=0;i<8;i++)L(g,i%3?bl:'#4d0a10',2.4,28+i,30,26+i*1.6+w*2,42,22+i*2.6-w*3,50+i%3*5);for(let i=0;i<6;i++)E(g,'#cbb98f',32+Math.sin(i+w)*2,32+i*4,2.4-i*.2,1.5);
  E(g,'#0d0709',32,17,15,15);for(let i=0;i<14;i++)L(g,'#0d0709',2.4,18+i*2.1,14,14+i*2.7+(w?2:-2),34+i%4*5);face(g,32,20,1.55,m==1?1.2:.25+w*.2,c);for(let i=0;i<6;i++)L(g,'#0d0709',1.8,25+i*2.8,6,22+i*3.8,17+i%2*9)}),'#7c0d13','#241519','#cbb98f');
// La Matriarca: una cara enorme que se abre para enseñar las que lleva dentro
const boss=(w,m)=>sprite(112,112,g=>{const y=w*2,c=m==2?'#e6c4b2':'#a08a80',q=m==1?9:3+w*2;
  for(const f of[-1,1])for(let i=0;i<5;i++){const k=(i+w)%2*5,x=56+f*(30+i*5),t=92-i*17-k;L(g,i%2?sh:'#7b6560',7-i*.6,56+f*18,70-i*5,56+f*(34+i*3),50-i*9+k,x,t);hand(g,x,t,i%2?sh:'#8f8078',1.5,i<2?-1:1)}
  P(g,'#3a1d20',26,111,30,66,82,66,88,111);for(let i=0;i<9;i++)L(g,i%2?bl:'#5a3533',3,30+i*6.5,70,28+i*7,110);E(g,'#5a2a26',56,92,24,17);for(let i=0;i<5;i++)face(g,40+i*8,90+(i%2)*9,1.1,i%2?1:.4,'#8f6a5f');
  for(let i=0;i<9;i++)L(g,'#cbb98f',2.5,38+i*4.5,18+y,30+i*6.5,4+Math.abs(i-4)*2+y);E(g,'#120609',56,42+y,24,32);
  for(const f of[-1,1]){P(g,c,56+f*q,12+y,56+f*20,18+y,56+f*25,42+y,56+f*17,66+y,56+f*q,73+y,56+f*(q+4),42+y);P(g,sh,56+f*20,24+y,56+f*25,42+y,56+f*17,66+y,56+f*18,42+y);E(g,'#080305',56+f*15,34+y,5.5,7);g.fillStyle=EY;g.fillRect(55+f*15,33+y,3,3);L(g,'#1c0a0e',2,56+f*15,38+y,56+f*16,60+y);for(let i=0;i<8;i++)P(g,'#cbb98f',56+f*(q+2),20+i*6+y,56+f*(q+2),24+i*6+y,56+f*(q-4),22+i*6+y)}
  if(m==1)for(let i=0;i<3;i++)face(g,56,28+i*14+y,1,1,'#b37a6c')});
S.boss={walk:[boss(0,0),boss(1,0)],atk:boss(0,1),pain:boss(0,2),die:[0,1,2].map(k=>sprite(112,112,g=>{const h=[62,34,16][k];E(g,'#5e080d',56,106,52,6);for(let i=0;i<8;i++)L(g,i%2?sh:bl,6,56,104-h/3,12+i*13,106-(i%3)*h/3);E(g,'#5a2a26',56,106-h/2,34,h*.55);for(let i=0;i<12;i++)E(g,i&1?'#c21a1e':'#7c0d13',56+Math.cos(i)*(20+k*15),74+Math.sin(i*1.3)*(25-k*4)+k*10,6-k)}))};
// primerísimo plano para los sustos
S.scream=sprite(128,128,g=>{g.fillStyle='#050203';g.fillRect(0,0,128,128);for(let i=0;i<12;i++)L(g,i%2?'#cbb98f':'#8f7d5c',4,20+i*8,22,4+i*11,-4);
  E(g,'#2a070b',64,64,58,66);for(let i=0;i<16;i++)L(g,i%2?'#7c0d13':'#4d0a10',3,40+i*3,0,38+i*3.4,128);
  for(const f of[-1,1]){P(g,'#8d5f55',64+f*20,2,64+f*46,10,64+f*60,50,64+f*54,98,64+f*24,128,64+f*13,104,64+f*24,64);P(g,'#6b3f3c',64+f*50,20,64+f*60,50,64+f*54,98,64+f*40,112,64+f*48,60);
   E(g,'#3d0a10',64+f*39,46,14,13);E(g,'#d8c9a8',64+f*39,46,10,10);for(let i=0;i<6;i++)L(g,'#a5141a',1.2,64+f*39+Math.cos(i)*10,46+Math.sin(i)*10,64+f*39+Math.cos(i)*5,46+Math.sin(i)*5);E(g,'#0a0305',64+f*37,46,4);g.fillStyle=EY;g.fillRect(63+f*37,45,2,2);
   for(let i=0;i<10;i++)P(g,'#cbb98f',64+f*(22-i%2*2),8+i*11,64+f*(22-i%2*2),16+i*11,64+f*8,12+i*11);for(let i=0;i<6;i++)L(g,'#4d0a10',1.6,64+f*(28+i*5),66+i*3,64+f*(30+i*4),92+i%3*8)}
  face(g,64,26,1.9,.9,'#a87a6c');face(g,63,64,2.2,1.1,'#b58677');face(g,65,104,1.9,.8,'#946258')});
// Objetos
const I=(f,o)=>sprite(32,32,f,o);
S.tank=sprite(40,52,g=>{g.fillStyle='#5c2f22';g.fillRect(8,10,24,40);E(g,'#5c2f22',20,11,12,5);g.fillStyle='#2c1812';g.fillRect(8,20,24,3);g.fillRect(8,42,24,3);E(g,'#120c0b',20,32,7);P(g,'#a39683',20,26,24,34,16,34);g.fillStyle='#4a4443';g.fillRect(16,2,8,6)});
S.lamp=sprite(24,56,g=>{L(g,'#2e2620',4,12,54,12,20);E(g,'#2e2620',12,54,8,3);E(g,'#a8926c',12,13,8,10);E(g,'#d8c8a4',11,12,4,6);g.fillStyle='#3a2d20';g.fillRect(4,1,16,4);g.fillRect(4,21,16,3)},{glow:1});
S.crys=sprite(48,56,g=>{P(g,'#8a6f68',6,55,12,22,20,55);P(g,'#a89088',14,55,24,3,32,55);P(g,'#6f5550',27,55,38,18,44,55)});
S.med=I(g=>{E(g,'#b5a996',16,23,11,8);g.fillStyle='#b5a996';g.fillRect(12,7,8,12);g.fillStyle='#453630';g.fillRect(12,4,8,4);E(g,'#7c0d13',16,24,7,5)});
S.big=I(g=>{g.fillStyle='#b5a996';g.fillRect(3,11,26,19);g.fillStyle='#7c0d13';g.fillRect(3,17,26,5);L(g,'#3a2d20',3,11,11,12,6,20,6,21,11);E(g,'#fff',16,19,5)});
S.suit=I(g=>{E(g,'#453630',16,17,12,12);E(g,'#120c0b',16,17,7);E(g,'#8d7f70',14,15,3);P(g,'#2c1812',4,24,28,24,31,31,1,31)});
S.riv=I(g=>{g.fillStyle='#3a3433';g.fillRect(4,16,24,14);for(let i=0;i<4;i++){E(g,'#7d6a58',8+i*5.4,14,2.8);g.fillStyle='#453630';g.fillRect(7+i*5.4,14,2,5)}});
S.she=I(g=>{for(let i=0;i<4;i++){g.fillStyle='#6b1a18';g.fillRect(3+i*7,14,5,12);g.fillStyle='#7d6a58';g.fillRect(3+i*7,25,5,5)}});
S.gun3=sprite(56,28,g=>{L(g,'#2a1a15',7,6,22,22,14);L(g,'#453630',7,20,13,46,9);E(g,'#7d6a58',49,8,5,7);L(g,'#2a1a15',4,28,18,36,16)});
S.gun4=sprite(56,30,g=>{g.fillStyle='#3a3433';g.fillRect(12,8,26,14);E(g,'#453630',22,14,9);for(let i=0;i<3;i++)L(g,'#6b6360',3,36,9+i*5,53,9+i*5);L(g,'#2a1a15',5,12,20,6,27)});
const key=c=>I(g=>{L(g,c,4,16,14,16,29);L(g,c,4,16,22,22,22);L(g,c,4,16,28,23,28);E(g,c,16,9,8);E(g,'#20383b',16,9,3.5)},{glow:1});S.keyC=key('#b3322c');S.keyB=key('#b09a6a');
S.spit=I(g=>{E(g,'#3f3d1e',16,16,12);E(g,'#857f45',15,15,8);E(g,'#cfc8a0',13,13,4)},{flat:1,glow:1});
S.orb=I(g=>{for(let i=0;i<8;i++)L(g,'#ff8a4a',3,16,16,16+Math.cos(i*.785)*14,16+Math.sin(i*.785)*14);E(g,'#ffc65a',16,16,8);E(g,'#fff',16,16,4)},{flat:1,glow:1});
S.boom=[0,1,2,3].map(k=>sprite(64,64,g=>{const r=rng(k+4);for(let i=0;i<14;i++){const a=r()*6.3,d=r()*(8+k*6);E(g,['#fff6c9','#ffc65a','#f08a5c','#8b6f72'][Math.min(3,k+(r()*2|0))],32+Math.cos(a)*d,32+Math.sin(a)*d,(k<3?11:7)*(.5+r()*.7))}},{flat:1,glow:1}));
S.splash=[0,1,2].map(k=>sprite(48,48,g=>{for(let i=0;i<9;i++)L(g,i&1?'#7c0d13':'#3f3d1e',4-k,24+(i-4)*3,46,24+(i-4)*(4+k*1.5),40-(k+1)*11*(1-Math.abs(i-4)/6))},{flat:1,glow:1}));
const dot=(c,c2)=>sprite(8,8,g=>{E(g,c,4,4,3.4);E(g,c2,3,3,1.5)},{flat:1});S.gib=dot('#8c0b12','#d32a26');S.spark=dot('#ffc65a','#ffffff');S.dust=dot('#d98f86','#ffe0d6');
S.meat=[I(g=>{E(g,'#8c0f16',16,17,11,8);E(g,'#d32a26',13,14,5,4);E(g,'#ddd0b0',21,20,4,3)}),I(g=>{L(g,'#ddd0b0',5,6,24,25,8);E(g,'#ddd0b0',6,24,4);E(g,'#ddd0b0',25,8,4);E(g,'#a50f16',15,16,7,5)}),I(g=>{E(g,'#e8dcc0',16,16,8);E(g,'#a9c940',17,16,4);E(g,'#111',17,16,2);L(g,'#a50f16',4,9,18,2,27)})];
// buzo que no llegó a la escotilla
S.husk=sprite(64,48,g=>{E(g,'#5e080d',32,44,30,4);L(g,'#6b5a3a',10,26,40,44,40,58,43);L(g,'#6b5a3a',9,28,40,40,30,50,43);P(g,'#7d6a44',12,44,16,20,34,20,38,44);E(g,'#8c0f16',26,34,8,7);for(let i=0;i<3;i++)L(g,'#ddd0b0',2,20,30+i*4,32,31+i*4);L(g,'#6b5a3a',7,14,24,6,42);E(g,'#8a6a32',24,12,11);E(g,'#170a0c',25,13,7);E(g,'#ddd0b0',25,14,5);E(g,'#111',23,13,1.4);E(g,'#111',27,13,1.4)});
/* ---------- armas en primera persona ---------- */
const glove=(g,x,y,f)=>{g.save();g.translate(x,y);g.scale(f,1);P(g,'#2f2523',-14,8,14,2,30,50,-4,56);P(g,'#43342f',-14,8,-4,4,10,54,-4,56);g.fillStyle='#4d0a10';g.save();g.rotate(-.25);g.fillRect(-14,16,34,8);g.restore();E(g,'#392c29',0,0,17,13);for(let i=0;i<4;i++)E(g,i&1?'#2f2523':'#43342f',-11+i*7,-8+Math.abs(i-1.5)*2,5,7);g.restore()};
// metal negro manchado de sangre; cada arma tiene una copia casi negra para los apagones
const W=f=>{const s=sprite(160,110,g=>{f(g);g.globalCompositeOperation='source-atop';const r=rng(f.toString().length);for(let i=0;i<16;i++){const x=40+r()*80,y=25+r()*85;E(g,i%3?'#4d0a10':'#6b0d13',x,y,1+r()*4,1+r()*3);if(i%3==0)L(g,'#4d0a10',1.5,x,y,x+r()*2,y+6+r()*14)}g.globalCompositeOperation='source-over'});
 const c=document.createElement('canvas');c.width=160;c.height=110;const x=c.getContext('2d');x.drawImage(s.c,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(3,2,3,.8)';x.fillRect(0,0,160,110);s.dark=c;return s};
S.w=[W(g=>{P(g,'#565150',70,70,58,30,62,4,78,22,90,66);P(g,'#a9a49b',62,4,78,22,90,66,84,68,72,26);P(g,'#8c0b12',62,4,78,22,82,38,74,30,72,44,66,28);L(g,'#8c0b12',2,70,30,72,54);g.save();g.translate(80,70);g.rotate(-.25);g.fillStyle='#3a2a24';g.fillRect(-18,-3,38,8);g.fillStyle='#33222a';g.fillRect(-9,4,19,36);g.restore();glove(g,90,90,1)}),
 W(g=>{P(g,'#1d1b1c',64,52,96,52,104,110,56,110);P(g,'#343031',66,40,94,40,97,80,63,80);P(g,'#5a5250',66,40,74,40,72,80,63,80);E(g,'#3b2a24',80,40,14,9);E(g,'#080607',80,38,7,5);E(g,'#3b2a24',80,64,10);E(g,'#8d7f70',80,64,7);L(g,'#d8452e',2,80,64,84,60);glove(g,96,92,1)}),
 W(g=>{P(g,'#24130f',58,72,102,72,114,110,48,110);P(g,'#3a211b',60,72,78,72,72,110,48,110);P(g,'#3b2a24',68,34,92,34,98,82,62,82);P(g,'#6e5a4c',68,34,75,34,72,82,62,82);E(g,'#3b2a24',80,30,24,13);E(g,'#1c100d',80,29,19,9);E(g,'#160d0c',80,29,15,7);glove(g,54,86,-1);glove(g,112,98,1)}),
 W(g=>{P(g,'#1d1b1c',46,64,114,64,126,110,34,110);P(g,'#343031',46,64,60,64,52,110,34,110);for(const x of[62,74,86,98]){L(g,'#3a3838',8,80+(x-80)*.75,30,x,70);L(g,'#77706b',2,78+(x-80)*.75,30,x-2,70)}g.fillStyle='#3b2a24';g.fillRect(58,44,44,7);E(g,'#3b2a24',80,82,17);E(g,'#8d7f70',80,82,13);L(g,'#d8452e',3,80,82,88,74);glove(g,34,96,-1);glove(g,128,98,1)})];
S.flash=[0,1].map(k=>sprite(64,64,g=>{for(let i=0;i<9;i++){const a=i*.698+k*.35;P(g,'#ffb648',32+Math.cos(a-.25)*10,32+Math.sin(a-.25)*10,32+Math.cos(a)*(i&1?29:20),32+Math.sin(a)*(i&1?29:20),32+Math.cos(a+.25)*10,32+Math.sin(a+.25)*10)}E(g,'#fff29c',32,32,14);E(g,'#fff',32,32,8)},{flat:1}));
