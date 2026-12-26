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
// Reptante: torso doblado al revés, costillar abierto como una mandíbula y dos cabezas que comparten cuello
S.crab=pack((w,m)=>sprite(64,64,g=>{const y=m==1?-3:m==2?5:w*2,c=m==2?'#d9b6a6':sk,op=m==1?7:2+w*2;
  for(const f of[-1,1])for(let i=0;i<3;i++){const k=(i+w+(f>0))%2*5,q=[c,sh,'#7b6560'][i];L(g,q,5-i,32+f*9,32+y,32+f*(16+i*5),15-i*4+k+y,32+f*(24+i*2),38-i*3,32+f*(16+i*6),60-k);E(g,q,32+f*(16+i*5),15-i*4+k+y,3);hand(g,32+f*(16+i*6),58-k,q,.9,-.7);L(g,bl,1.2,32+f*(17+i*5),19-i*4+k,32+f*(23+i*2),36)}
  E(g,'#2a070b',32,28+y,15,10);for(let i=0;i<7;i++){const x=20+i*4;P(g,'#cbb98f',x-1.5,30+y,x+1.5,30+y,x+(i-3)*1.2,14+y-op+Math.abs(i-3)*2)}for(let i=0;i<5;i++)L(g,i%2?bl:'#a5141a',1.6,24+i*4,28+y,22+i*5,21+y-op/2);E(g,'#5a1218',32,32+y,14,6);
  for(let i=0;i<7;i++)L(g,i%2?bl:'#4d0a10',1.6,24+i*2.6,36+y,22+i*3.2+w,48+i%3*6);
  L(g,sh,5,30,36+y,24-w,44+y);L(g,sh,5,34,36+y,42+w,42+y);for(let i=0;i<12;i++)L(g,'#0d0709',1.5,17+i*1.3,51+y,15+i*1.5+w*2,63);face(g,23-w,46+y,1.25,m==1?1.1:.6,c,-1);face(g,43+w,43+y,.95,m==1?1:.2+w*.5,'#7c5d58',-1)}),sh,dk,'#cbb98f');
// El Largo: la mandíbula le cuelga hasta el pecho y otra cara le crece en el hombro
S.shrimp=pack((w,m)=>sprite(64,64,g=>{const c=m==2?'#e0cdbb':'#8f8078',s=w*2,t=w*2-1,J=m==1?17:10+w*2;
  for(const f of[-1,1]){L(g,dk,4,32+f*3,38,32+f*(8+s),46,32+f*4,54,32+f*(7+s),62);L(g,sh,1.5,32+f*3,39,32+f*(7+s),46)}
  L(g,sh,3,26,23,14,30+s,20,41,12-s,51);hand(g,12-s,50,c,1.5,-1.2);L(g,'#7b6560',2,27,29,18,38,24,47+s,20,55);hand(g,20,54,'#7b6560',.8,-1);
  E(g,dk,32,31,8,13);E(g,sh,31,30,7,12);E(g,'#2a070b',32,33,5,9);for(let i=0;i<6;i++){L(g,'#cbb98f',1.3,25,23+i*3,29,25+i*3);L(g,'#cbb98f',1.3,39,23+i*3,35,25+i*3)}for(let i=0;i<5;i++)L(g,i%2?bl:'#a5141a',1.8,29+i*1.5,36,27+i*2.4+w,46+i%2*6);
  if(m==1){L(g,sh,5,37,22,46,28);E(g,'#cbb98f',48,29,6);E(g,'#120508',48,29,4);E(g,EY,48,29,2.5);for(let i=0;i<7;i++)L(g,'#cbb98f',1.6,48+Math.cos(i*.9)*5,29+Math.sin(i*.9)*5,48+Math.cos(i*.9)*11,29+Math.sin(i*.9)*11)}else{L(g,sh,3,37,22,48,31,45+s,45);P(g,'#cbb98f',43+s,43,48+s,43,47+s,62);L(g,bl,1.5,44+s,46,46+s,58)}
  face(g,42,19,.75,1-w*.6,'#7c5d58');L(g,sh,4,32,21,32+t,13);const x=32+t;E(g,c,x,8,6.5,8);E(g,sh,x+3,8,3,6);for(let i=0;i<5;i++)L(g,'#0d0709',1.2,x-6+i,3+i%2*3,x-9+i,12+i*3);
  for(const f of[-1,1]){E(g,'#080305',x+f*2.8,7,2.4,3.2);g.fillStyle=EY;g.fillRect(Math.round(x+f*2.8)-1,6,2,2)}
  P(g,'#5d4a49',x-5,11,x+5,11,x+4,12+J,x-4,12+J);P(g,'#080305',x-3.5,11,x+3.5,11,x+2.5,10+J,x-2.5,10+J);for(let i=0;i<4;i++){P(g,'#d8c79c',x-3.5+i*2,11,x-1.8+i*2,11,x-2.6+i*2,15);P(g,'#d8c79c',x-2.8+i*1.6,10+J,x-1.4+i*1.6,10+J,x-2+i*1.6,7+J)}}),sh,dk,'#cbb98f');
// La Congregación: la tripulación fundida; el vientre se abre para mirar
S.anem=pack((w,m)=>sprite(64,64,g=>{const c=m==2?'#e0b8a4':'#8a6a62',o=m==1?1:.35+w*.35;P(g,'#3a1d20',5,63,14,34,20,12,44,10,51,34,59,63);P(g,'#5a3533',8,63,18,34,24,13,36,12,38,63);
  for(let i=0;i<10;i++){const f=i%2?1:-1,x=32+f*(10+i),y=14+i*4.6,z=(i+w)%2*3;L(g,i%3?sh:'#7b6560',3,x,y,x+f*6,y-2-z,x+f*10,y-8-z);hand(g,x+f*10,y-8-z,c,.7)}
  for(let i=0;i<10;i++)L(g,i%2?bl:'#4d0a10',2,13+i*4.4,22+i%3*8,12+i*4.8,60);face(g,31,15,1.35,m==1?1.2:o,c);face(g,20,32,.95,o,'#977a70');face(g,43,31,1,1-o*.6,'#7c5d58');face(g,15,52,.8,.9,'#7c5d58');face(g,50,51,.85,1,'#6f504e');
  E(g,'#2a070b',32,45,9,12);for(let i=0;i<10;i++){const a=i*.628;P(g,'#cbb98f',32+Math.cos(a-.2)*9,45+Math.sin(a-.2)*12,32+Math.cos(a+.2)*9,45+Math.sin(a+.2)*12,32+Math.cos(a)*5,45+Math.sin(a)*7)}E(g,'#b8a88c',32,45,5,6);L(g,'#7c0d13',1,28,42,31,45);L(g,'#7c0d13',1,36,49,33,46);E(g,'#0a0305',32+w,45,2.4,4);g.fillStyle=EY;g.fillRect(31+w,44,2,2);if(m==1)E(g,'#857f45',31,21,5,6)}),'#5a3533','#3a1d20','#cbb98f');
// Velo: el pelo son dedos y la cara se abre de la frente a la barbilla
S.urchin=pack((w,m)=>sprite(64,64,g=>{const c=m==2?'#ecd8ca':'#b0a097',q=m==1?7:2+w*2;for(let i=0;i<10;i++)L(g,i%3?bl:'#a5141a',2.2,27+i,32,24+i*1.7+w*2,44,20+i*2.7-w*3,52+i%3*5);for(let i=0;i<7;i++)E(g,'#cbb98f',32+Math.sin(i+w)*3,33+i*4,2.6-i*.2,1.6);
  E(g,'#0d0709',32,18,17,16);for(let i=0;i<12;i++){const f=i<6?-1:1,k=i%6,x=32+f*(8+k*2.6),y=8+k*4;L(g,k%2?'#5d4a49':'#0d0709',2,x,y,x+f*(5+w*2),y+8,x+f*(3-w*3),y+17);if(k%2)E(g,'#cbb98f',x+f*(3-w*3),y+17,1,1.6)}
  E(g,'#2a070b',32,20,10,14);for(const f of[-1,1]){P(g,c,32+f*q*.6,6,32+f*8,8,32+f*12,20,32+f*7,32,32+f*q*.6,35,32+f*(q+1),20);E(g,'#0b0507',32+f*(q+5),17,2.6,3.6);L(g,'#1c0a0e',1.3,32+f*(q+5),20,32+f*(q+4),30);g.fillStyle=EY;g.fillRect(31+f*(q+5),16,2,2);for(let i=0;i<7;i++)P(g,'#d8c79c',32+f*(q+1),8+i*3.6,32+f*(q+1),10.6+i*3.6,32+f*(q-3),9.3+i*3.6)}}),'#7c0d13','#241519','#cbb98f');
// El Mudo: no tiene cara. La boca la lleva en el pecho. Solo se mueve cuando nadie lo mira
S.mudo=pack((w,m)=>sprite(64,64,g=>{const c=m==2?'#e6dccd':'#a39a90',a=m==1;
  for(const f of[-1,1]){L(g,'#6f6660',4,32+f*3,44,32+f*(4+w*2),62)}P(g,'#6f6660',22,20,42,20,39,48,25,48);P(g,c,22,20,34,20,32,48,25,48);
  E(g,'#2a070b',32,32,a?11:7,a?13:4+w*6);E(g,'#050203',32,32,a?9:5,a?11:3+w*5);for(let i=0;i<8;i++){const x=(a?23:26)+i*(a?2.6:1.7),h=a?9:3+w*4;P(g,'#d8c79c',x-1,32-h,x+1.4,32-h,x,32-h+4+i%2*2);P(g,'#d8c79c',x-1,32+h,x+1.4,32+h,x,32+h-4-i%2*2)}for(let i=0;i<4;i++)L(g,bl,1.4,27+i*3,38,26+i*3.4,50+i%2*6);
  for(const f of[-1,1]){const q=f>0?c:'#857b74';if(a||w){L(g,q,4,32+f*10,21,32+f*22,14,32+f*(a?15:25),a?6:30);hand(g,32+f*(a?15:25),a?8:30,q,1.4,a?1:-1)}else{L(g,q,4,32+f*10,21,32+f*13,34,32+f*3,14);hand(g,32+f*3,13,q,1.1,1)}}
  L(g,c,4,32,20,33+w*3,13);const x=33+w*3;E(g,c,x,8,6,8);E(g,'#6f6660',x+3,8,3,6);L(g,'#5d5350',1,x-3,6,x-1,7);L(g,'#5d5350',1,x+1,7,x+3,6);for(let i=0;i<3;i++)L(g,'#4d0a10',1,x-3+i*3,11,x-2+i*3,14)}),'#6f6660','#2a070b','#d8c79c');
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
// otras dos caras para los sustos
S.faces=[S.scream,sprite(128,128,g=>{ // una boca llena de ojos, sin nada más en la cara
  g.fillStyle='#040203';g.fillRect(0,0,128,128);E(g,'#6b4b45',64,60,56,70);E(g,'#8d6a60',56,56,46,64);for(let i=0;i<24;i++){const a=i*.262;L(g,'#4d2522',2,64+Math.cos(a)*56,66+Math.sin(a)*62,64+Math.cos(a)*36,66+Math.sin(a)*40)}
  E(g,'#3d0a10',64,66,42,48);E(g,'#070204',64,66,37,43);const r=rng(5);for(let i=0;i<22;i++){const a=r()*6.3,d=Math.sqrt(r())*30,x=64+Math.cos(a)*d,y=66+Math.sin(a)*d*1.15,s=3+r()*5;E(g,'#cdbf9f',x,y,s,s);E(g,'#7c0d13',x,y,s*.6,s*.6);E(g,'#050203',x,y,s*.38,s*.38);g.fillStyle=EY;g.fillRect(x|0,y|0,2,2)}
  for(let i=0;i<26;i++){const a=i*.2417,l=i%2?14:9;P(g,'#cbb98f',64+Math.cos(a-.09)*39,66+Math.sin(a-.09)*45,64+Math.cos(a+.09)*39,66+Math.sin(a+.09)*45,64+Math.cos(a)*(39-l),66+Math.sin(a)*(45-l))}}),
 sprite(128,128,g=>{ // manos que asoman desde dentro de una garganta
  g.fillStyle='#040203';g.fillRect(0,0,128,128);E(g,'#4d0a10',64,64,66,66);for(let i=0;i<6;i++)E(g,i%2?'#2a070b':'#5e080d',64,66,58-i*8,58-i*8);E(g,'#030102',64,68,18,18);face(g,64,66,1.9,1.1,'#8f7a70');
  for(let i=0;i<11;i++){const a=i*.571+.2,x=64+Math.cos(a)*46,y=64+Math.sin(a)*46,c=i%2?'#8f8078':'#6f5c55';L(g,c,8,64+Math.cos(a)*22,66+Math.sin(a)*22,x,y);E(g,c,x,y,8,8);for(let k=-2;k<3;k++){const b=a+k*.33;L(g,c,4,x,y,x+Math.cos(b)*13,y+Math.sin(b)*13,x+Math.cos(b-.1*k)*21,y+Math.sin(b-.1*k)*21);E(g,'#cbb98f',x+Math.cos(b-.1*k)*21,y+Math.sin(b-.1*k)*21,2)}L(g,'#7c0d13',2,x,y,64+Math.cos(a)*24,64+Math.sin(a)*24)}})];
// huella de mano ensangrentada contra el visor
S.print=sprite(48,56,g=>{E(g,'#7c0d13',24,38,12,12);for(let i=0;i<4;i++){L(g,'#7c0d13',5,16+i*5.4,32,10+i*8.6,8+Math.abs(i-1.5)*4);E(g,'#a50f16',10+i*8.6,8+Math.abs(i-1.5)*4,3,3.6)}L(g,'#7c0d13',5,33,40,43,30);for(let i=0;i<4;i++)L(g,'#7c0d13',1.6,15+i*6,46,15+i*6,52+i%2*4)},{flat:1});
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
