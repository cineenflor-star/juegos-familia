{
const $=i=>document.getElementById(i),cv=$('view'),cx=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MW=48,MH=44,LIMIT=300;
const DIFF=[{n:'Mal sueño',k:.6,dmg:.55},{n:'Pesadilla',k:1,dmg:1},{n:'Sin esperanza',k:1.5,dmg:1.3}];
const TYPE={
 crab:{hp:30,sp:2.7,r:.32,h:.8,pain:.6,melee:9,shot:'spit',dm:6,cd:3.6,range:9},
 shrimp:{hp:24,sp:1.7,r:.3,h:.98,pain:.5,snap:7,cd:1.9,range:13},
 anem:{hp:65,sp:1,r:.36,h:1,pain:.35,shot:'spit',cd:1.7,range:15},
 urchin:{hp:45,sp:2.2,r:.32,h:.75,pain:.5,shot:'orb',cd:2.4,range:11,fly:.15},
 mudo:{hp:95,sp:5.2,r:.3,h:.98,pain:0,melee:24,cd:1},
 boss:{hp:900,sp:1.7,r:.62,h:1.55,pain:.03,melee:22,shot:'spit',fan:5,cd:1.5,range:24}};
const WPN=[{n:'Cuchillo',cd:.34},{n:'Remaches',cd:.27,am:'riv',use:1,dmg:13,p:1,sp:.012},{n:'Cartuchos',cd:.85,am:'she',use:1,dmg:11,p:8,sp:.1},{n:'Remaches',cd:.085,am:'riv',use:1,dmg:11,p:1,sp:.045}];
const CAP={riv:250,she:60};
let G=null,mode='menu',diff=1,vw=256,vh=132,img,buf,zb,msgT=0,mapOn=false;
const inp={k:{},fire:false,mx:0,sx:0,sy:0};

/* ---------- nivel ---------- */
// cell: 0 libre, texto = textura de pared. doors: índice -> puerta
function level(d){
 const r=rng(77+d),cell=new Array(MW*MH).fill('salt'),fl=new Array(MW*MH).fill('floor'),ce=new Array(MW*MH).fill('rock'),room=new Array(MW*MH).fill(''),doors={};
 const at=(x,y)=>y*MW+x,rect=(x,y,w,h,f)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)f(at(i,j),i,j)};
 const rooms={A:[3,33,8,8,'grate','plank','steel'],B:[12,29,14,12,'grate','rock','steel'],C:[12,14,19,14,'floor','sky','salt'],D:[2,15,9,12,'plank','rock','wood'],E:[32,14,13,14,'floor','rock','salt'],F:[34,5,11,8,'plank','rock','wood'],G:[9,2,24,11,'grate','sky','steel'],H:[27,30,16,11,'plank','plank','wood'],S:[5,28,4,3,'floor','rock','salt']};
 for(const k in rooms){const[x,y,w,h,f,c,t]=rooms[k];rect(x-1,y-1,w+2,h+2,i=>{if(cell[i])cell[i]=t});rect(x,y,w,h,i=>{cell[i]=0;fl[i]=f;ce[i]=c;room[i]=k})}
 const door=(x,y,t,o={})=>{cell[at(x,y)]=t;doors[at(x,y)]={x,y,t,o:0,dir:0,wait:0,...o};fl[at(x,y)]='grate'};
 door(11,37,'door');door(18,28,'door');door(26,35,'door');door(11,20,'door');door(38,13,'door');door(31,20,'doorC',{key:'C'});door(21,13,'doorB',{key:'B'});
 door(6,27,'wood',{secret:1});door(38,28,'salt',{secret:1});cell[at(38,29)]=0;room[at(38,29)]='E';
 cell[at(21,1)]='hatch';
 for(const[x,y]of[[15,32],[15,37],[22,32],[22,37]])cell[at(x,y)]='steel';
 for(const[x,y]of[[35,17],[36,17],[40,17],[41,17],[35,23],[36,23],[40,23],[41,23],[38,20],[38,21]])cell[at(x,y)]='salt';
 for(const[x,y]of[[16,5],[25,5],[16,9],[25,9]])cell[at(x,y)]='steel';
 rect(31,33,2,2,i=>cell[i]='wood');rect(36,36,2,2,i=>cell[i]='wood');rect(36,32,1,2,i=>cell[i]='wood');rect(5,19,1,4,i=>cell[i]='wood');rect(8,19,1,3,i=>cell[i]='wood');
 for(const p of[[14,16,5,3],[24,16,5,3],[14,22,5,4],[24,22,5,4],[11,4,4,3],[27,4,4,3],[11,9,4,2],[27,9,4,2]])rect(...p,i=>fl[i]='brine');
 // mapa de luz, 4 muestras por celda
 const lamps=[[4,34,3.4],[9,39,3],[13,30,3.6],[24,30,3.6],[13,39,3.6],[24,39,3.6],[18.5,34.5,4],[21,20,7],[13,15,5],[29,15,5],[13,26,5],[29,26,5],[3,16,4],[9,25,4],[33,15,3.5],[43,26,3.5],[38,18.5,3.5],[33,26,3],[43,15,3],[35,6,3.5],[43,11,3.5],[21,7,8],[11,3,5],[31,3,5],[11,11,5],[31,11,5],[28,31,3.6],[41,39,4],[41,31,3],[34,35.5,3.5],[7,29,3]];
 const lm=new Float32Array(MW*MH*16);for(let y=0;y<MH*4;y++)for(let x=0;x<MW*4;x++){const X=(x+.5)/4,Y=(y+.5)/4;let v=ce[at(X|0,Y|0)]=='sky'?.09:.055;for(const l of lamps){const q=Math.hypot(X-l[0]-.5,Y-l[1]-.5)/l[2];if(q<1)v+=(1-q)*.3}lm[y*MW*4+x]=Math.min(1.1,Math.round(v*20)/20)}
 const blood=new Uint8Array(MW*MH*256),wall=new Map();const L={blood,wall,cell,fl,ce,room,doors,rooms,lm,at,things:[],en:[]};
 const T=(k,x,y)=>L.things.push({k,x:x+.5,y:y+.5});
 for(const l of lamps)if(l[2]<5&&!cell[at(l[0]|0,l[1]|0)]&&l[0]%1==0&&l[1]%1==0)T('lamp',l[0],l[1]);
 for(const a of[['gun3',9,37],['she',8,39],['she',12,34],['riv',19,31],['med',13,33],['med',24,34],['suit',7,28],['big',5,29],['she',8,29],['riv',6,30],['keyC',3,20],['riv',9,16],['she',9,22],['med',4,25],['she',41,33],['she',42,36],['riv',28,39],['big',42,40],['med',29,31],['riv',20,20],['she',22,20],['med',21,26],['med',12,20],['riv',30,18],['gun4',43,21],['riv',42,20],['riv',42,22],['she',33,19],['med',34,25],['big',44,24],['keyB',44,6],['she',36,7],['riv',38,11],['med',42,11],['she',20,11],['she',22,11],['riv',19,10],['riv',23,10],['big',10,7],['big',32,7],['she',12,7],['riv',30,7],['med',21,3]])T(...a);
 for(const p of[[17,33],[21,36],[34,39],[35,39],[30,36],[39,34],[13,21],[29,21],[21,17],[34,20],[42,18],[37,25],[36,10],[41,8],[14,7],[28,7],[21,5],[7,18]])L.things.push({k:'tank',x:p[0]+.5,y:p[1]+.5,hp:18,solid:.28});
 for(const p of[[12,14],[30,14],[12,27],[30,27],[44,14],[32,27],[2,26],[10,15]])L.things.push({k:'crys',x:p[0]+.5,y:p[1]+.5,solid:.3});
 const N={A:{crab:2},B:{crab:8,shrimp:3,mudo:1},H:{crab:5,shrimp:4,anem:3,mudo:1},C:{crab:7,shrimp:6,anem:3,urchin:3,mudo:2},D:{crab:6,shrimp:2,anem:3,mudo:1},E:{crab:5,shrimp:5,anem:3,urchin:4,mudo:2},F:{shrimp:3,anem:2,urchin:4},G:{crab:7,shrimp:5,mudo:1}};
 for(const k in N)for(const t in N[k])for(let n=Math.round(N[k][t]*DIFF[d].k);n--;){const[x,y,w,h]=rooms[k];for(let z=0;z<60;z++){const X=x+r()*w,Y=y+r()*h;
   if(cell[at(X|0,Y|0)]||Math.hypot(X-5,Y-38)<4.5||L.things.some(o=>o.solid&&Math.hypot(o.x-X,o.y-Y)<.8)||wallNear(L,X,Y,.4))continue;const e=mob(t,X,Y);if(t=='crab'&&k!='A'&&ce[at(X|0,Y|0)]!='sky'&&r()<.45)e.up=1;L.en.push(e);break}}
 L.en.push(mob('boss',21.5,6.5));
 for(const[x,y]of[[9,35],[24,38],[14,29],[41,40],[20,24],[30,25],[2,17],[44,25],[34,12],[18,11],[24,3]]){T('husk',x,y);splat(L,x+.5,y+.5,.9)}
 L.things.filter(o=>o.k=='husk').forEach((o,i)=>o.trap=i%2);
 for(let i=0;i<70;i++){const X=1+r()*(MW-2),Y=1+r()*(MH-2);if(!cell[at(X|0,Y|0)])splat(L,X,Y,.2+r()*.6)}
 for(const k in rooms){const[x,y,w,h]=rooms[k];for(let i=0;i<5;i++){const s=r()<.5;stain(L,s?at(x+(r()*w|0),r()<.5?y-1:y+h):at(r()<.5?x-1:x+w,y+(r()*h|0)),(s?2:0)+(r()*2|0),r(),.3+r()*.4,.5+r())}}return L}
// sangre persistente: el suelo guarda 16×16 manchas por celda y cada cara de pared 32×32
function splat(L,x,y,s){const n=s*16,X=x*16|0,Y=y*16|0,R=Math.ceil(n),a=Math.random()*6,W=MW*16;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const d=Math.hypot(i,j),t=Math.atan2(j,i),e=n*(.55+.25*Math.sin(t*3+a)+.2*Math.sin(t*7+a*2));if(d<e||(d<n&&Math.random()<.1)){const u=X+i,v=Y+j;if(u>=0&&v>=0&&u<W&&v<MH*16)L.blood[v*W+u]=d<e*.55?2:1}}}
function stain(L,i,f,u,v,s){const k=i*4+f;let b=L.wall.get(k);if(!b)L.wall.set(k,b=new Uint8Array(1024));const put=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<32&&y<32)b[y*32+x]=c};for(let n=0;n<26*s;n++){const a=Math.random()*6.3,d=Math.random()**2*11*s,x=u*32+Math.cos(a)*d,y=v*32+Math.sin(a)*d;put(x,y,2);put(x+1,y,1);put(x,y+1,1);if(Math.random()<.22)for(let q=0,l=3+Math.random()*12;q<l;q++)put(x,y+q,1)}}
// salpicadura sobre el visor, sin tapar del todo la mira
function visor(n){while(n-->0&&G.vis.length<26){let x=Math.random(),y=Math.random();if(Math.abs(x-.5)<.2&&Math.abs(y-.5)<.28)x=x<.5?x*.5:1-(1-x)*.5;const q=[],s=4+Math.random()*10;for(let i=0;i<20;i++){const a=Math.random()*6.3,d=Math.random()**1.6*s*1.7,w=1+Math.random()*s*.55*(1-d/s/2);q.push([Math.cos(a)*d|0,Math.sin(a)*d|0,Math.ceil(w),Math.ceil(w*(.7+Math.random()*.6)),i%4])}G.vis.push({x,y,q,s,t:0,dr:[0,1,2].map(()=>[(Math.random()-.5)*s*1.5|0,8+Math.random()*32])})}}
function mob(t,x,y,awake){return{t,x,y,hp:TYPE[t].hp,max:TYPE[t].hp,st:awake?'go':'idle',tm:0,cd:.6+Math.random(),an:Math.random()*9,tgt:null,dx:0,dy:0,think:Math.random()*.3}}
const solid=(L,x,y)=>{const i=(y|0)*MW+(x|0),c=L.cell[i];if(!c)return false;const d=L.doors[i];return!(d&&d.o>.75)};
const wallNear=(L,x,y,r)=>solid(L,x-r,y-r)||solid(L,x+r,y-r)||solid(L,x-r,y+r)||solid(L,x+r,y+r);

function start(d){diff=d;const L=level(d);
 G={L,x:4.5,y:38.5,a:-.15,vx:0,vy:0,hp:100,arm:0,am:{riv:60,she:0},has:[1,1,0,0],w:1,nw:1,sw:0,cool:0,kick:0,flash:0,bob:0,keys:{},vis:[],z:0,vz:0,t:0,air:LIMIT,kills:0,sec:0,secs:2,shots:[],fxs:[],wave:[],hurt:0,pick:0,shake:0,burn:0,flow:null,flowT:0,total:L.en.length,bossDead:false,end:0,noise:0,sct:5,scq:['correr','apagon','detras','manos','apagon','cara','lejos','apagon']};
 mode='play';$('menu').hidden=true;mapOn=false;Snd.init();lock();say('Busca la trabuca antes de cruzar la compuerta');hud()}
function say(s,t=3.2){$('msg').textContent=s;msgT=t}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const vol=o=>.7/(1+dist(o,G)*.22);

/* ---------- rayos ---------- */
function cast(ox,oy,dx,dy,max=60){const L=G.L;let mx=ox|0,my=oy|0;const ix=Math.abs(1/dx),iy=Math.abs(1/dy),sx=dx<0?-1:1,sy=dy<0?-1:1;let tx=(dx<0?ox-mx:mx+1-ox)*ix,ty=(dy<0?oy-my:my+1-oy)*iy,side=0,t=0;
 for(let n=0;n<90;n++){if(tx<ty){t=tx;tx+=ix;mx+=sx;side=0}else{t=ty;ty+=iy;my+=sy;side=1}
  if(t>max)return null;const i=my*MW+mx,c=L.cell[i];if(!c)continue;const d=L.doors[i];let u=side?ox+dx*t:oy+dy*t;u-=Math.floor(u);
  if(d){if(d.secret){if(d.o>0){if(u<d.o)continue;u-=d.o}}else{const h=t+(side?iy:ix)/2;if(h>Math.min(tx,ty)+1e-9)continue;u=side?ox+dx*h:oy+dy*h;u-=Math.floor(u);if(u<d.o)continue;return{t:h,u:u-d.o,side,c,d,mx,my}}}
  return{t,u,side,c,d,mx,my}}return null}
function sees(a,b){const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;const h=cast(a.x,a.y,dx/l||1e-9,dy/l||1e-9,l);return!h||h.t>=l-.05}

/* ---------- caminos: una inundación desde el jugador ---------- */
function flow(){const L=G.L,f=new Int16Array(MW*MH).fill(-1),s=(G.y|0)*MW+(G.x|0),Q=[s];f[s]=0;for(let n=0;n<Q.length;n++){const c=Q[n];for(const o of[1,-1,MW,-MW]){const j=c+o;if(f[j]>=0)continue;const d=L.doors[j];if(L.cell[j]&&!(d&&(d.o>.5||(!d.key&&!d.secret))))continue;f[j]=f[c]+1;Q.push(j)}}G.flow=f}
function alarm(){ // el ruido despierta a los que oyen a través de puertas abiertas
 const L=G.L,s=(G.y|0)*MW+(G.x|0),f=new Uint8Array(MW*MH),Q=[s];f[s]=1;for(let n=0;n<Q.length;n++){const c=Q[n];if(f[c]>16)continue;for(const o of[1,-1,MW,-MW]){const j=c+o;if(f[j]||(L.cell[j]&&!(L.doors[j]&&L.doors[j].o>.2)))continue;f[j]=f[c]+1;Q.push(j)}}
 for(const e of L.en)if(e.st=='idle'&&f[(e.y|0)*MW+(e.x|0)])wake(e)}
function drop(e){e.up=0;e.fall=.32;e.mc=.5;e.cd=1.5;Snd.play('crab',.8);if(!calm)G.shake=Math.max(G.shake,.35)}
function wake(e){if(e.st!='idle')return;if(e.up){if(dist(e,G)>3.2)return;drop(e)}e.st='go';if(Math.random()<.45||e.t=='boss')Snd.play(e.t,vol(e))}

/* ---------- daño ---------- */
function fx(k,x,y,z,o={}){if(G.fxs.length<420)G.fxs.push({k,x,y,z,vx:0,vy:0,vz:0,g:0,t:0,life:.35,h:.6,...o})}
function gibs(e,n,k='gib'){for(let i=0;i<n;i++)fx(k,e.x,e.y,.3+Math.random()*.4,{vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,vz:1+Math.random()*2.6,g:9,life:.6+Math.random()*.4,h:.07+Math.random()*.06})}
function hit(e,d,by){if(e.st=='die')return;const T=TYPE[e.t];if(e.up)drop(e);wake(e);e.hp-=d;gibs(e,Math.min(10,4+d/5));if(!by&&dist(e,G)<1.9&&Math.random()<.5)visor(1);if(by&&by!=e&&by.st!='die')e.tgt=by;else if(!by)e.tgt=null;
 if(e.hp<=0){e.st='die';e.tm=0;G.kills++;Snd.play(e.t=='boss'?'boss':'die',vol(e)*1.3);gibs(e,18);Snd.play('gore',vol(e));splat(G.L,e.x,e.y,.75);const near=dist(e,G);if(near<6)visor(near<2.5?6:3);
  if(e.hp>-14&&!e.risen&&(e.t=='crab'||e.t=='shrimp')&&Math.random()<.22)e.rise=3.5+Math.random()*5;if(e.hp<-14||e.t=='boss'){e.tm=.27;splat(G.L,e.x,e.y,1.15);for(let i=0;i<(e.t=='boss'?26:9);i++)fx('meat'+(i%3),e.x,e.y,.35+Math.random()*.4,{vx:(Math.random()-.5)*5,vy:(Math.random()-.5)*5,vz:1.5+Math.random()*2.5,g:8,life:7,h:.13+Math.random()*.1})}
  if(e.t=='boss'){G.bossDead=true;G.shake=1;say('La Matriarca ha caído. ¡A la escotilla del norte!',7);for(let i=0;i<5;i++)fx('boom',e.x+Math.random()*2-1,e.y+Math.random()*2-1,.5,{t:-i*.18,life:.5,h:1.4})}
  else if(Math.random()<.24)G.L.things.push({k:e.t=='shrimp'||e.t=='crab'?(Math.random()<.5&&G.has[2]?'she':'riv'):'med',x:e.x,y:e.y,drop:1});return}
 if(Math.random()<T.pain){e.st='pain';e.tm=.22}}
function hurt(d,src){if(G.end)return;d*=DIFF[diff].dmg;const s=Math.min(G.arm,d*.4);G.arm-=s;G.hp-=d-s;G.hurt=Math.min(.6,G.hurt+.18+d/60);if(!calm)G.shake=Math.max(G.shake,Math.min(.5,d/40));Snd.play('hurt');visor(d>9?5:3);splat(G.L,G.x,G.y,.35);if(G.hp<=0){G.hp=0;die('Ahora formas parte de La Congregación')}}
function die(s){if(G.end)return;G.end=1.6;G.why=s}
function boom(o){Snd.play('boom',Math.min(1,vol(o)*1.6));fx('boom',o.x,o.y,.45,{life:.5,h:1.7});gibs(o,12,'spark');if(!calm)G.shake=Math.max(G.shake,.7/(1+dist(o,G)*.3));
 for(const e of[...G.L.en]){const d=dist(e,o);if(d<2.7&&sees(o,e))hit(e,95*(1-d/3.4),null)}const p=dist(G,o);if(p<2.5&&sees(o,G))hurt(48*(1-p/2.8));
 for(const b of G.L.things)if(b.k=='tank'&&b!=o&&!b.fuse&&dist(b,o)<2.6)b.fuse=.18}
function hitTank(b,d){b.hp-=d;fx('spark',b.x,b.y,.5,{h:.1,life:.2});if(b.hp<=0&&!b.fuse)b.fuse=.03}
function shoot(ang,dmg,range=60){const dx=Math.cos(ang)||1e-9,dy=Math.sin(ang)||1e-9,h=cast(G.x,G.y,dx,dy);let best=Math.min(range,h?h.t:60),who=null;
 const test=(o,r)=>{const X=o.x-G.x,Y=o.y-G.y,al=X*dx+Y*dy;if(al>.1&&al-r*.5<best&&Math.abs(X*dy-Y*dx)<r){best=al;who=o}};
 for(const e of G.L.en)if(e.st!='die')test(e,TYPE[e.t].r+.08);for(const b of G.L.things)if(b.k=='tank')test(b,.3);
 if(who){if(who.k)hitTank(who,dmg);else{hit(who,dmg,null);if(h&&h.t-best<3.2&&!h.d&&h.c!='hatch')stain(G.L,h.my*MW+h.mx,h.side*2+((h.side?dy:dx)<0?1:0),h.u,.3+Math.random()*.35,.7)}return who}
 if(h&&h.t<=range)fx('dust',G.x+dx*(h.t-.06),G.y+dy*(h.t-.06),.5+(Math.random()-.5)*.1*h.t**.5,{h:.13,life:.3,vz:.5});return h&&h.t<=range?h:null}
function fire(){const w=WPN[G.w];if(G.cool>0||G.sw>0)return;if(w.am&&G.am[w.am]<w.use){Snd.play('no');G.cool=.3;const o=[3,2,1,0].find(i=>G.has[i]&&(!WPN[i].am||G.am[WPN[i].am]>0));if(o!=null)change(o);return}
 G.cool=w.cd;G.kick=1;if(!w.am){Snd.play('w0');if(shoot(G.a,42,1.5))Snd.play('hit')}
 else{G.am[w.am]-=w.use;G.flash=.07;Snd.play('w'+G.w,G.w==2?.75:.5);for(let i=0;i<w.p;i++)shoot(G.a+(w.p>1?((i+Math.random())/w.p-.5)*w.sp*2:(Math.random()-.5)*w.sp*2),w.dmg*(.8+Math.random()*.4));if(G.am[w.am]<w.use){const o=[3,2,1].find(i=>G.has[i]&&G.am[WPN[i].am]>0)||0;change(o);if(!o)say('¡Sin balas! A cuchillo')}}
 alarm()}
function change(i){if(G.has[i]&&i!=G.nw){G.nw=i;G.sw=.3}}
function use(){if(mode!='play'||G.end)return;const dx=Math.cos(G.a)||1e-9,dy=Math.sin(G.a)||1e-9,h=cast(G.x,G.y,dx,dy,1.9);if(!h)return;
 if(h.c=='hatch'){if(G.bossDead)win();else{say('La escotilla no cede mientras viva La Matriarca');Snd.play('no')}return}
 const d=h.d;if(!d)return;if(d.key&&!G.keys[d.key]){say(d.key=='C'?'Necesitas la llave de coral':'Necesitas la llave de latón');Snd.play('no');return}open(d,true)}
function open(d,me){if(d.dir==1||(d.secret&&d.o))return;if(!d.secret&&me&&!d.sc){d.sc=1;if(!G.ev&&Math.random()<.5){const f=(d.x+.5-G.x),h=(d.y+.5-G.y),v=Math.abs(f)>Math.abs(h);G.ghost={x:d.x+.5+(v?Math.sign(f)*.9:0),y:d.y+.5+(v?0:Math.sign(h)*.9),s:[S.mudo.atk,S.shrimp.atk,S.urchin.atk][Math.random()*3|0]};scare('puerta')}}d.dir=1;Snd.play('door',vol({x:d.x+.5,y:d.y+.5}));if(d.secret&&me){G.sec++;Snd.play('sec');say('¡Has encontrado un secreto!')}}
function wave(list,s){say(s,4);const wet=[];G.L.fl.forEach((f,i)=>{if(f=='brine'&&G.L.room[i]=='C')wet.push(i)});let n=0;for(const[t,c]of list)for(let i=Math.round(c*DIFF[diff].k);i--;){const c0=wet[Math.random()*wet.length|0];G.wave.push({t,x:c0%MW+.5,y:(c0/MW|0)+.5,d:.4+n++*.12});G.total++}}
function win(){const b='salmuera-mejor-'+diff;let best=1e9;try{best=+localStorage.getItem(b)||1e9;if(G.t<best)localStorage.setItem(b,G.t)}catch(e){}finish('Escapaste',G.t<best?'¡Tu mejor tiempo en '+DIFF[diff].n+'! ':'')}
const mmss=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};
function finish(t,s){mode='over';$('ttl').textContent=t;$('lead').textContent=`${s} ${G.kills} de ${G.total} criaturas, ${G.sec} de ${G.secs} secretos, ${mmss(G.t)} de aire consumido. ¿Te atreves a volver?`;$('resume').hidden=true;$('menu').hidden=false;if(document.pointerLockElement)document.exitPointerLock()}
function pause(){if(mode!='play')return;mode='pause';inp.k={};inp.fire=false;$('ttl').textContent='Pausa';$('lead').textContent='El aire no corre mientras estás aquí. También puedes empezar de nuevo con otra dificultad.';$('resume').hidden=false;$('menu').hidden=false;if(document.pointerLockElement)document.exitPointerLock()}
function resume(){mode='play';$('menu').hidden=true;Snd.init();lock()}

/* ---------- objetos ---------- */
function take(o){const P=G,a=(k,n)=>{if(P.am[k]>=CAP[k])return false;P.am[k]=Math.min(CAP[k],P.am[k]+n);return true};
 switch(o.k){case'med':if(P.hp>=100)return;P.hp=Math.min(100,P.hp+15);say('Tónico: +15 salud');break;case'big':if(P.hp>=100)return;P.hp=Math.min(100,P.hp+40);say('Botiquín: +40 salud');break;
 case'suit':P.arm=100;say('Traje reforzado');break;case'riv':if(!a('riv',o.drop?10:35))return;say('Remaches');break;case'she':if(!a('she',o.drop?4:10))return;say('Cartuchos de sal');break;
 case'gun3':P.has[2]=1;a('she',12);change(2);say('¡La trabuca! Sal gorda a quemarropa');break;case'gun4':P.has[3]=1;a('riv',80);change(3);say('¡La vaporizadora! Remaches a chorro');break;
 case'keyC':P.keys.C=1;P.sct=.9;P.scq.unshift('apagon');Snd.play('key');wave([['crab',7],['shrimp',3],['urchin',2]],'Llave de coral. Algo sube de la salmuera…');break;case'keyB':P.keys.B=1;P.sct=.9;P.scq.unshift('cara');Snd.play('key');wave([['crab',7],['shrimp',4],['anem',3],['urchin',3]],'Llave de latón. ¡La salmuera hierve!');break;default:return}
 if(!o.k.startsWith('key'))Snd.play('pick');G.pick=.25;o.gone=1}

/* ---------- simulación ---------- */
function move(o,dx,dy,r){const L=G.L;const free=(x,y)=>!wallNear(L,x,y,r)&&!L.things.some(b=>b.solid&&Math.hypot(b.x-x,b.y-y)<b.solid+r&&Math.hypot(b.x-x,b.y-y)<Math.hypot(b.x-o.x,b.y-o.y));let ok=false;if(free(o.x+dx,o.y)){o.x+=dx;ok=Math.abs(dx)>1e-4}if(free(o.x,o.y+dy)){o.y+=dy;ok=ok||Math.abs(dy)>1e-4}return ok}
function step(dt){const P=G,L=P.L,K=inp.k;P.t+=dt;
 if(P.end){P.end-=dt;if(P.end<=0)return finish('Nadie te oyó',P.why+'.')}
 const was=P.air;P.air=LIMIT-P.t;if(P.air<=0){P.air=0;die('Se acabó el aire')}else if(P.air<30&&Math.ceil(P.air)!=Math.ceil(was))Snd.play('low');if(was>60&&P.air<=60)say('Queda un minuto de aire');
 // jugador
 if(!P.end){P.a+=inp.mx;inp.mx=0;P.a+=((K.KeyX?1:0)-(K.KeyZ?1:0))*2.7*dt;
  let f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-inp.sy,s=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+inp.sx;const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}
  const v=(K.ShiftLeft||K.ShiftRight?3.2:5.8),c=Math.cos(P.a),n=Math.sin(P.a),k=1-Math.exp(-dt*11);P.vx+=((c*f-n*s)*v-P.vx)*k;P.vy+=((n*f+c*s)*v-P.vy)*k;move(P,P.vx*dt,P.vy*dt,.24);P.bob+=Math.hypot(P.vx,P.vy)*dt*2.1;
  if((K.Space||inp.jump)&&P.z<=0){P.vz=2.5;P.z=.001;Snd.play('jump')}inp.jump=false;if(P.z>0){P.vz-=8.5*dt;P.z=Math.max(0,P.z+P.vz*dt)}
  P.cool-=dt;if(inp.fire||K.Enter||K.NumpadEnter)fire();
  if(f||s){const h=cast(P.x,P.y,Math.cos(P.a)||1e-9,Math.sin(P.a)||1e-9,1);if(h&&(h.d?!h.d.secret&&!h.d.dir&&!h.d.o:h.c=='hatch')&&!(P.nag>P.t)){P.nag=P.t+1.5;use();if(mode!='play')return}}
  if(L.fl[(P.y|0)*MW+(P.x|0)]=='brine'&&P.z<=0){P.burn-=dt;if(P.burn<0){P.burn=.7;hurt(5);say('¡La salmuera quema!',1)}}else P.burn=Math.min(P.burn,.2)}
 for(const k of['kick','flash','hurt','pick','shake'])P[k]=Math.max(0,P[k]-dt*(k=='kick'?5:k=='flash'?1:k=='shake'?1.6:.9));
 if(P.sw>0){const b=P.sw;P.sw-=dt;if(b>.15&&P.sw<=.15)P.w=P.nw}
 director(dt);
 if((P.flowT-=dt)<0){P.flowT=.2;flow()}
 // puertas
 for(const i in L.doors){const d=L.doors[i];if(!d.dir&&!d.o)continue;if(d.dir==1){d.o=Math.min(1,d.o+dt*(d.secret?.9:2.4));if(d.o==1){d.dir=0;d.wait=4}}else if(d.dir==-1){d.o=Math.max(0,d.o-dt*2);if(!d.o)d.dir=0}
  else if(!d.secret&&(d.wait-=dt)<0){const o={x:d.x+.5,y:d.y+.5};if(dist(P,o)<1.2||L.en.some(e=>dist(e,o)<1.1))d.wait=.5;else d.dir=-1}}
 for(const w of P.wave)if((w.d-=dt)<=0){const e=mob(w.t,w.x,w.y,1);L.en.push(e);fx('splash',e.x,e.y,.45,{life:.45,h:1.1});Snd.play('splash',vol(e))}P.wave=P.wave.filter(w=>w.d>0);
 for(const e of[...L.en])think(e,dt);
 // separación entre criaturas
 for(let i=0;i<L.en.length;i++){const a=L.en[i];if(a.st=='die'||a.st=='idle')continue;for(let j=0;j<L.en.length;j++){const b=L.en[j];if(i==j||b.st=='die')continue;const dx=a.x-b.x,dy=a.y-b.y,m=TYPE[a.t].r+TYPE[b.t].r,q=dx*dx+dy*dy;if(q<m*m&&q>1e-6){const d=Math.sqrt(q),k=(m-d)*.35;move(a,dx/d*k,dy/d*k,TYPE[a.t].r*.8)}}}
 // proyectiles
 for(const s of P.shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.t+=dt;if(solid(L,s.x,s.y)||s.t>6)s.gone=1;else if(!P.end&&P.z<.24&&dist(s,P)<.36){hurt(s.d);s.gone=1}else for(const e of L.en)if(e!=s.by&&e.st!='die'&&dist(e,s)<TYPE[e.t].r+.1){if(e.t!=s.by.t)hit(e,s.d*1.5,s.by);s.gone=1;break}
  if(!s.gone)for(const b of L.things)if(b.k=='tank'&&dist(b,s)<.35){hitTank(b,20);s.gone=1}if(s.gone)for(let i=0;i<5;i++)fx(s.k=='orb'?'spark':'gib',s.x-s.vx*.03,s.y-s.vy*.03,.45,{vx:Math.random()*2-1,vy:Math.random()*2-1,vz:Math.random()*2,g:6,h:.1})}
 P.shots=P.shots.filter(s=>!s.gone);
 for(const f of P.fxs){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vz-=f.g*dt;f.z+=f.vz*dt;if(f.z<.03){f.z=.03;if(f.vx&&(f.k=='gib'||f.k[0]=='m'))splat(L,f.x,f.y,f.k=='gib'?.1:.25);f.vx=f.vy=0}}P.fxs=P.fxs.filter(f=>f.t<f.life);for(const v of P.vis)v.t+=dt;P.vis=P.vis.filter(v=>v.t<5);
 for(const o of[...L.things]){if(o.fuse&&(o.fuse-=dt)<=0){o.gone=1;o.solid=0;boom(o)}else if(o.trap&&dist(o,P)<1.9&&!P.end){o.gone=1;const e=mob('shrimp',o.x,o.y,1);e.cd=1.2;L.en.push(e);P.total++;Snd.play('scream',.55);if(!calm)P.shake=.5}else if(!o.solid&&!P.end&&dist(o,P)<.55)take(o)}L.things=L.things.filter(o=>!o.gone)}
/* El director mide la tensión, calla la música y elige el susto */
function ahead(a,b,spread){for(let i=0;i<40;i++){const A=G.a+(Math.random()-.5)*spread,d=a+Math.random()*(b-a),o={x:G.x+Math.cos(A)*d,y:G.y+Math.sin(A)*d};if(o.x>1&&o.y>1&&o.x<MW-1&&o.y<MH-1&&!wallNear(G.L,o.x,o.y,.3)&&sees(G,o))return o}return null}
function ambush(){const L=G.L,c=[];if(!G.flow)return;G.flow.forEach((f,i)=>{const o={x:i%MW+.5,y:(i/MW|0)+.5};if(f>2&&f<8&&!L.cell[i]&&dist(o,G)>2.6&&!wallNear(L,o.x,o.y,.3)&&!L.things.some(b=>b.solid&&dist(b,o)<.7))c.push(o)});
 let n=Math.min(Math.round((4+Math.min(3,G.t/60))*DIFF[diff].k),26-L.en.filter(e=>e.st!='die'&&e.st!='idle').length);n=Math.max(n,3);while(n-->0&&c.length){const o=c.splice(Math.random()*c.length|0,1)[0],e=mob(['crab','crab','crab','shrimp','urchin','mudo'][Math.random()*6|0],o.x,o.y,1);e.cd=1+Math.random()*2;L.en.push(e);G.total++}}
function scare(k){if(G.ev||G.end)return;G.ev={k,t:0,p:0,d:3.6+Math.random()*1.6};if(k=='apagon'){Snd.hush(1.6);Snd.play('bang',1)}else if(k=='cara')Snd.hush(1.3);else if(k=='detras'){G.ev.a=G.a;Snd.hush(3);Snd.play('breath',.9)}else if(k=='manos')Snd.hush(.8);else if(k=='correr'){const A=G.a,o=ahead(4,8,.7);if(!o){G.ev=null;return}const s=Math.random()<.5?-1:1;o.x+=Math.sin(A)*s*2.5;o.y-=Math.cos(A)*s*2.5;o.vx=-Math.sin(A)*s*8;o.vy=Math.cos(A)*s*8;o.s=S.mudo.walk[1];G.ghost=o;Snd.play('steps',.8)}
 else if(k=='puerta'){Snd.play('scream',.6);if(!calm)G.shake=.6}else if(k=='lejos'){G.ghost=ahead(8,15,1);if(!G.ghost){G.ev=null;return}Snd.play('far',.6)}else{Snd.play('bang',.8);
  const c=[];G.flow&&G.flow.forEach((f,i)=>{if(f>5&&f<10&&!G.L.cell[i]&&!sees(G,{x:i%MW+.5,y:(i/MW|0)+.5}))c.push(i)});if(c.length){const i=c[Math.random()*c.length|0];G.L.en.push(mob('crab',i%MW+.5,(i/MW|0)+.5,1));G.total++}G.ev=null}}
function director(dt){const P=G;let n=0,near=99;for(const e of P.L.en)if(e.st!='die'&&e.st!='idle'){const d=dist(e,P);if(d<9)n++;near=Math.min(near,d)}
 const goal=Math.min(1,n*.13+(P.hp<35?.3:0)+(P.air<60?.3:0)+(P.ev?.4:0)+(P.L.en.some(e=>e.t=='boss'&&e.st!='idle'&&e.st!='die')?.4:0));P.ten=(P.ten||0)+(goal-(P.ten||0))*Math.min(1,dt*.8);
 if((P.br=(P.br||0)-dt)<0){P.br=.5;for(const e of P.L.en)if(e.st=='go'&&dist(e,P)<2.6&&Math.cos(Math.atan2(e.y-P.y,e.x-P.x)-P.a)<-.2){Snd.play('breath',.7);P.br=3.5;break}}
 P.lamp=P.tf=1;P.face=Math.max(0,(P.face||0)-dt);const v=P.ev;
 if(v){v.t+=dt;if(v.k=='apagon'){ // golpe, penumbra, susurros… y al volver la luz ya están aquí
   if(v.t<v.d){P.lamp=0;P.tf=.26;P.ten=Math.max(P.ten,Math.min(1,v.t/v.d));if(!v.p&&v.t>1.1){v.p=1;Snd.play('whisper',.8)}if(v.p==1&&v.t>v.d*.55){v.p=2;Snd.play(Math.random()<.5?'shrimp':'crab',.35)}if(v.p==2&&v.t>v.d-.3){v.p=3;ambush()}}
   else{const u=v.t-v.d;if(v.p<4){v.p=4;Snd.play('bang',.9);Snd.play('scream',.4);if(!calm)P.shake=.6}P.lamp=P.tf=calm||u<.18||u>.42?1:.12;if(u>.6)P.ev=null}}
  else if(v.k=='puerta'){P.lamp=.3;if(v.t>.75){P.ghost=null;P.tf=.08;if(v.t>1.3)P.ev=null}}
  else if(v.k=='correr'){const o=P.ghost;P.lamp=.5;o.x+=o.vx*dt;o.y+=o.vy*dt;o.s=S.mudo.walk[(v.t*11|0)&1];if(v.t>.8){P.ghost=null;P.ev=null}}
  else if(v.k=='manos'){P.tf=.5;if(v.t>.7+v.p*.28){v.p++;Snd.play('slap',.9);if(!calm)P.shake=.45;P.vis.push({hand:1,x:.12+Math.random()*.76,y:.2+Math.random()*.5,w:(Math.random()<.5?-1:1)*(44+Math.random()*22),t:0,q:[],dr:[]});if(v.p>4)P.ev=null}}
  else if(v.k=='detras'){ // te respiran en la nuca; si te giras, ahí está
   P.lamp=.35;if(!v.p&&(Math.abs(P.a-v.a)>1.9||v.t>6)){v.p=1;v.q=v.t;P.ghost=ahead(.95,1.3,.15);if(P.ghost)P.ghost.s=S.mudo.atk;Snd.play('scream',.75);if(!calm)P.shake=.8}if(v.p&&v.t>v.q+.55){P.ghost=null;P.tf=.06;if(v.t>v.q+1.2)P.ev=null}}
  else if(v.k=='cara'){if(v.t<1.2)P.tf=.45;else{P.face=.5;P.fi=((P.fi??-1)+1)%3;Snd.play('scream',.75);P.ev=null}}
  else if(v.k=='lejos'){const g=P.ghost;P.lamp=.6;if(v.p){P.tf=P.lamp=.05;if((v.p+=dt)>1.5){P.ev=null;P.ghost=null}else P.ghost=null}else if(dist(g,P)<5||v.t>5||!sees(P,g)){v.p=1;Snd.play(dist(g,P)<5?'shrimp':'whisper',.6)}}}
 else if((P.sct-=dt)<0){const nx=P.scq[0]||(P.scq[0]=['lejos','apagon','apagon','apagon','golpe','cara','detras','detras','manos','correr','correr'][Math.random()*11|0]);if(near<3.5&&nx!='apagon')P.sct=2;else{const q=P.scq.shift();P.sct=6+Math.random()*6;scare(q)}}}
function think(e,dt){const T=TYPE[e.t],P=G,L=P.L;e.an+=dt;e.cd-=dt;e.mc=(e.mc||0)-dt;
 if(e.fall>0)e.fall-=dt;
 if(e.st=='die'){e.tm+=dt;if(e.rise&&(e.rise-=dt)<0){e.rise=0;if(dist(e,P)>1){e.st='go';e.hp=e.max*.6;e.risen=1;G.kills--;Snd.play(e.t,vol(e)*1.4)}}return}
 // El Mudo se queda de piedra mientras lo iluminas con la mirada
 if(e.t=='mudo'&&e.st!='idle'){let q=Math.atan2(e.y-P.y,e.x-P.x)-P.a;q=Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));const lit=q<.8&&(P.tf??1)>.5&&sees(P,e);if(lit){e.an-=dt;if(!e.lit&&dist(e,P)<3.5&&!(e.st_>P.t)){e.st_=P.t+5;Snd.play('scream',.3);if(!calm)P.shake=Math.max(P.shake,.4)}e.lit=1;if(e.st=='atk')e.st='go';return}if(e.lit){e.lit=0;Snd.play('mudo',vol(e))}}
 if(e.st=='idle'){if((e.think-=dt)<0){e.think=.25;const d=dist(e,P);if(d<(e.up?2.9:e.t=='boss'?9:12)&&sees(e,P))wake(e)}return}
 if(e.tgt&&e.tgt.st=='die')e.tgt=null;const o=e.tgt||P,d=dist(e,o);
 if(e.st=='pain'){if((e.tm-=dt)<0)e.st='go';return}
 if(e.st=='atk'){const b=e.tm;e.tm-=dt;if(b>.22&&e.tm<=.22){
   if(e.mel){if(d<1.05+T.r){const q=T.melee*(.7+Math.random()*.6);o==P?hurt(q):hit(o,q,e)}Snd.play('hit',vol(e)*.6)}
   else if(T.snap){Snd.play('snap',vol(e));if(sees(e,o)&&Math.random()<Math.max(.25,.85-d*.05-(o==P&&Math.hypot(P.vx,P.vy)>4?.18:0))){const q=T.snap*(.6+Math.random()*.8);o==P?hurt(q):hit(o,q,e)}}
   else{Snd.play('spit',vol(e));const a=Math.atan2(o.y-e.y,o.x-e.x),n=T.fan||1;for(let i=0;i<n;i++){const A=a+(i-(n-1)/2)*.17,v=T.shot=='orb'?6.6:5.2;P.shots.push({k:T.shot,x:e.x+Math.cos(A)*.4,y:e.y+Math.sin(A)*.4,vx:Math.cos(A)*v,vy:Math.sin(A)*v,d:T.dm?T.dm:e.t=='boss'?13:T.shot=='orb'?8:11,by:e,t:0})}
    if(e.t=='boss'&&e.hp<e.max*.6&&Math.random()<.4&&L.en.filter(x=>x.st!='die').length<130){const w=[[13,5],[29,5],[13,10],[29,10]][Math.random()*4|0];P.wave.push({t:Math.random()<.7?'crab':'urchin',x:w[0]+.5,y:w[1]+.5,d:.2});P.total++}}}
  if(e.tm<0){e.st='go';if(e.mel)e.mc=.6;else e.cd=T.cd*(.7+Math.random()*.7)}return}
 if((e.think-=dt)<0){e.think=.12+Math.random()*.14;const see=d<T.range+4&&sees(e,o);
  if(T.melee&&d<1+T.r&&see&&e.mc<0){e.st='atk';e.mel=1;e.tm=.42;return}
  if((T.snap||T.shot)&&e.cd<0&&see&&d<T.range){e.st='atk';e.mel=0;e.tm=.6;return}
  let a=Math.atan2(o.y-e.y,o.x-e.x);const c=(e.y|0)*MW+(e.x|0);
  if(o==P&&!(see&&d<7)&&P.flow&&P.flow[c]>0){let b=c;for(const q of[1,-1,MW,-MW])if(P.flow[c+q]>=0&&P.flow[c+q]<P.flow[b])b=c+q;const D=L.doors[b];if(D&&D.o<.5&&D.dir!=1&&!D.key&&!D.secret)open(D);a=Math.atan2((b/MW|0)+.5-e.y,b%MW+.5-e.x)}
  else if(!T.melee&&see&&d<4)a+=1.7;else if(see)a+=(Math.random()-.5)*1.1;
  if(e.stuck>2){a+=(Math.random()-.5)*4;e.stuck=0;e.think=.35}e.dx=Math.cos(a);e.dy=Math.sin(a)}
 if(o==P&&d<.75+T.r)return;const s=T.sp*dt*(e.t=='crab'?(Math.sin(e.an*6)>-.3?1.45:.15):1);e.stuck=move(e,e.dx*s,e.dy*s,T.r*.8)?0:(e.stuck||0)+dt*8}

/* ---------- render por software ---------- */
const PROJ=1.02;
function size(){const r=$('stage').getBoundingClientRect();vw=Math.max(100,Math.min(320,Math.round(vh*r.width/Math.max(1,r.height)/2)*2));cv.width=vw;cv.height=vh;img=cx.createImageData(vw,vh);buf=new Uint32Array(img.data.buffer);zb=new Float32Array(vw);for(let x=0;x<vw;x++){const k=(x/vw*2-1)*vw/vh*.62;torch0[x]=.4*Math.max(0,1-k*k*2.4)}}
const shade=(c,l)=>(0xff000000|((c&0xff00ff)*l>>>8&0xff00ff)|((c>>>8&255)*l&0xff00))>>>0;
let FL=1,torch=new Float32Array(460),torch0=new Float32Array(460);const BL=[0,rgb(112,8,12),rgb(78,4,9)];
function light(x,y,d,ex){const L=G.L.lm,i=(y*4|0)*MW*4+(x*4|0),v=((L[i]||.2)*FL+ex)*255/(1+d*d*.03+d*.06);return v>240?240:v<8?5:v<16?10:v&248}
function render(){const L=G.L,H=vh,F=H*PROJ,ca=Math.cos(G.a),sa=Math.sin(G.a),pl=vw/2/F,ex=G.flash>0?.35:0,px=G.x,py=G.y,sh=G.shake&&!calm?Math.sin(G.t*70)*G.shake*9:0,hz=Math.round(H/2+sh+(G.end?-0:0)),eye=G.end?Math.max(.12,.5*G.end/1.6):.5+G.z,B=L.blood,wf=T.brine[(G.t*5|0)%4];
 FL=calm?1:Math.sin(G.t*1.7)+Math.sin(G.t*2.9)>1.72?.35:1;FL*=G.lamp??1;for(let x=0;x<vw;x++)torch[x]=torch0[x]*(G.tf??1);
 // suelo y techo
 for(let y=0;y<H;y++){const dn=y>=hz,q=dn?y-hz+.5:hz-y-.5,D=(dn?eye:1-eye)*F/q;let fx_=px+D*(ca+sa*pl),fy=py+D*(sa-ca*pl);const s=D*2*pl/vw,dx=-sa*s,dy=ca*s;let o=y*vw;
  for(let x=0;x<vw;x++,o++,fx_+=dx,fy+=dy){if(D>50||fx_<0||fy<0||fx_>=MW||fy>=MH){buf[o]=0xff000000;continue}const c=(fy|0)*MW+(fx_|0);let t;
   if(dn){const n=L.fl[c];t=n=='brine'?wf:T[n];const v=light(fx_,fy,D,n=='brine'?ex+.25:ex+torch[x]),b=n=='brine'?0:B[(fy*16|0)*MW*16+(fx_*16|0)];buf[o]=shade(b?BL[b]:t[((fy*64&63)<<6)|(fx_*64&63)],v)}
   else{const n=L.ce[c];if(n=='sky'){let A=(G.a+Math.atan((x/vw*2-1)*pl))/6.28318;A-=Math.floor(A);buf[o]=T.sky[Math.min(127,Math.max(0,y*250/H|0))*SKW+(A*SKW|0)]}else buf[o]=shade(T[n][((fy*64&63)<<6)|(fx_*64&63)],light(fx_,fy,D,ex+torch[x]*.6))}}}
 // paredes
 for(let x=0;x<vw;x++){const k=(x+.5)/vw*2-1,dx=ca-sa*pl*k||1e-9,dy=sa+ca*pl*k||1e-9,h=cast(px,py,dx,dy);if(!h){zb[x]=60;continue}const D=Math.max(h.t,.02);zb[x]=D;const t=T[h.c]||T.salt,hh=F/D,top=hz-hh*(1-eye),y0=Math.max(0,Math.ceil(top)),y1=Math.min(H,Math.ceil(top+hh));
  const l=light(px+dx*(D-.05),py+dy*(D-.05),D,ex+torch[x])*(h.side?.78:1)|0,u=Math.min(63,h.u*64|0),st=64/hh;const w=h.d?null:L.wall.get((h.my*MW+h.mx)*4+h.side*2+((h.side?dy:dx)<0?1:0));let v=(y0-top)*st;for(let y=y0,o=y0*vw+x;y<y1;y++,o+=vw,v+=st){const b=w?w[((v&63)>>1)*32+(u>>1)]:0;buf[o]=shade(b?BL[b]:t[((v&63)<<6)|u],l)}}
 // sprites de atrás hacia delante
 const Q=[],add=(s,x,y,z,h,f)=>{const X=x-px,Y=y-py,d=X*ca+Y*sa;if(d>.15&&d<45)Q.push({s,d,o:-X*sa+Y*ca,z,h,x,y,f})};
 const HT={tank:.62,lamp:.8,husk:.5,crys:.85,gun3:.3,gun4:.34,keyC:.42,keyB:.42,big:.4,suit:.42,med:.32,riv:.32,she:.32};
 for(const o of L.things)add(S[o.k],o.x,o.y,o.k[0]=='k'?.18+Math.sin(G.t*4)*.05:0,HT[o.k]);
 for(const e of L.en){const s=S[e.t],Ty=TYPE[e.t],m=e.st;let f;if(m=='die'){const k=Math.min(2,e.tm/.13|0);add(s.die[k],e.x,e.y,(Ty.fly||0)*(1-k/2),Ty.h);continue}f=m=='atk'?s.atk:m=='pain'?s.pain:s.walk[(e.an*(m=='idle'?1.5:5)|0)&1];if(e.up){add(s.walk[(e.an*.7|0)&1],e.x,e.y,1-Ty.h,Ty.h,1);continue}const j=e.t!='mudo'&&!calm&&m!='idle'&&Math.sin((e.an*14|0)*7.3)>.72?1:0,k=(m=='atk'?1.1:1)+j*.09;add(f,e.x+j*(Math.sin(e.an*91)*.09),e.y,Ty.fly?Ty.fly+Math.sin(e.an*3)*.06:e.fall>0?(1-Ty.h)*e.fall/.32:0,Ty.h*k)}
 if(G.ghost)add(G.ghost.s||S.shrimp.walk[0],G.ghost.x,G.ghost.y,0,.98);
 for(const s of G.shots)add(S[s.k],s.x,s.y,.33,.32);
 for(const f of G.fxs){if(f.t<0)continue;let s=f.k.startsWith('meat')?S.meat[f.k[4]]:S[f.k];if(Array.isArray(s))s=s[Math.min(s.length-1,f.t/f.life*s.length|0)];if(f.k=='boom'||dist(f,G)>.7)add(s,f.x,f.y,f.z-f.h/2,f.h)}
 Q.sort((a,b)=>b.d-a.d);
 for(const q of Q){const s=q.s,sc=F/q.d,hh=q.h*sc,ww=hh*s.w/s.h,bot=hz+(eye-q.z)*sc,top=bot-hh,lf=vw/2+q.o*sc-ww/2,l=s.glow&&!(s==S.lamp&&(G.lamp??1)<.2)?250:light(q.x,q.y,q.d,ex+.12+(torch[Math.max(0,Math.min(vw-1,vw/2+q.o*sc|0))]||0));if(hh<1||lf>vw||lf+ww<0)continue;
  const x0=Math.max(0,Math.ceil(lf)),x1=Math.min(vw,Math.ceil(lf+ww)),y0=Math.max(0,Math.ceil(top)),y1=Math.min(H,Math.ceil(bot)),su=s.w/ww,sv=s.h/hh;
  for(let x=x0;x<x1;x++){if(zb[x]<q.d)continue;const u=Math.min(s.w-1,(x-lf)*su|0);for(let y=y0,o=y0*vw+x;y<y1;y++,o+=vw){const c=s.px[(q.f?s.h-1-Math.min(s.h-1,(y-top)*sv|0):Math.min(s.h-1,(y-top)*sv|0))*s.w+u];const al=c>>>24;if(al)buf[o]=al==254||l>=250?(c|0xff000000)>>>0:shade(c,l)}}}
 for(let i=0;i<buf.length;i++){const c=buf[i],R=c&255,g=c>>>8&255,b=c>>>16&255,l=R*.3+g*.59+b*.11,k=R>g*1.9&&R>30?.9:.3;buf[i]=(0xff000000|(l*.94+(b-l)*k)<<16|(l*.92+(g-l)*k)<<8|(l+(R-l)*k))>>>0}
 cx.putImageData(img,0,0);cx.imageSmoothingEnabled=false;
 if(mode!='menu'&&!G.end){cx.save();cx.translate(vw/2,H);cx.scale(H/200,H/200);cx.translate(-vw/2,-H);const b=calm?0:1,mvd=Math.min(1,Math.hypot(G.vx,G.vy)/5)*b,sw=G.sw>0?(1-Math.abs(G.sw-.15)/.15)*110:0,k=G.kick,bx=vw/2-80+Math.cos(G.bob)*7*mvd+(G.w?0:-k*42),by=H-104+Math.abs(Math.sin(G.bob))*6*mvd+sw+(G.w?k*[0,9,17,5][G.w]:-k*16)+4;
  if(G.flash>0){const r=[0,44,76,56][G.w];cx.drawImage(S.flash[G.t*30&1].c,bx+80-r/2,by+[0,36,26,30][G.w]-r/2-6,r,r)}cx.drawImage((G.tf??1)<.5&&!(G.flash>0)?S.w[G.w].dark:S.w[G.w].c,bx|0,by|0);cx.restore();
  cx.fillStyle='#8d7f70';cx.fillRect(vw/2,H/2-3,1,2);cx.fillRect(vw/2,H/2+2,1,2);cx.fillRect(vw/2-3,H/2,2,1);cx.fillRect(vw/2+2,H/2,2,1)}
 for(const v of G.vis){cx.globalAlpha=Math.min(.92,(5-v.t)*.7);const X=v.x*vw|0,Y=v.y*H|0;if(v.hand){const w=Math.abs(v.w);cx.save();cx.translate(X,Y+v.t*3);cx.scale(Math.sign(v.w),1);cx.drawImage(S.print.c,-w/2,-w/2,w,w*1.17);cx.restore();continue}cx.fillStyle='#7a0a10';for(const d of v.dr)cx.fillRect(X+d[0],Y,2,Math.min(d[1],v.t*16)|0);for(const q of v.q){cx.fillStyle=['#8c0b12','#a50f16','#5e060b','#c21a1e'][q[4]];cx.fillRect(X+q[0],Y+q[1],q[2],q[3])}}cx.globalAlpha=1;
 if(G.end){cx.fillStyle='#6b070d';for(let x=0;x<vw;x+=4){const n=.55+.45*Math.abs(Math.sin(x*12.9+x*x*.7));cx.fillRect(x,0,4,(1.6-G.end)/1.6*H*1.5*n)}}
 const tint=(c,a)=>{cx.globalAlpha=Math.min(.55,a);cx.fillStyle=c;cx.fillRect(0,0,vw,H);cx.globalAlpha=1};if(G.end)tint('#3a0508',.4);else if(G.hurt)tint('#a3151a',Math.min(.3,G.hurt*.7));else if(G.pick)tint('#8d7f70',G.pick*.4);
 if(G.face>0){const k=1.15+(.5-G.face)*.9,j=calm?0:Math.sin(G.t*47)*4,w=H*k*1.25;cx.fillStyle='#050203';cx.fillRect(0,0,vw,H);cx.drawImage(S.faces[G.fi||0].c,vw/2-w/2+j,H*.47-w*.47,w,w)}
 if(mapOn)automap()}
function automap(){cx.fillStyle='#080506e0';cx.fillRect(0,0,vw,vh);const s=3,ox=Math.round(vw/2-G.x*s),oy=Math.round(vh/2-G.y*s),L=G.L;for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x,c=L.cell[i];if(c){const d=L.doors[i];cx.fillStyle=d&&!d.secret?{C:'#b3322c',B:'#b09a6a'}[d.key]||'#8d7f70':c=='hatch'?'#d8452e':'#8c5a58'}else cx.fillStyle=L.fl[i]=='brine'?'#3f3d1e':'#241a1a';if(L.seen[i])cx.fillRect(ox+x*s,oy+y*s,s-(c?0:0),s)}
 for(const o of L.things)if(o.k[0]=='k'&&L.seen[(o.y|0)*MW+(o.x|0)]){cx.fillStyle=o.k=='keyC'?'#b3322c':'#b09a6a';cx.fillRect(ox+o.x*s-2,oy+o.y*s-2,4,4)}
 cx.strokeStyle='#fff';cx.beginPath();const c=Math.cos(G.a)*6,n=Math.sin(G.a)*6,X=vw/2,Y=vh/2;cx.moveTo(X+c,Y+n);cx.lineTo(X-c*.6-n*.6,Y-n*.6+c*.6);cx.lineTo(X-c*.6+n*.6,Y-n*.6-c*.6);cx.closePath();cx.stroke()}
function explore(){const L=G.L;L.seen=L.seen||new Uint8Array(MW*MH);const r=L.room[(G.y|0)*MW+(G.x|0)];if(!r||!L.rooms[r])return;const[x,y,w,h]=L.rooms[r];for(let j=y-1;j<=y+h;j++)for(let i=x-1;i<=x+w;i++)L.seen[j*MW+i]=1}

/* ---------- tablero ---------- */
const last={},put=(id,v)=>{if(last[id]!==v){last[id]=v;$(id).textContent=v}};
function hud(){const w=WPN[G.w];put('ammo',w.am?G.am[w.am]:'∞');put('an',w.n);put('hp',Math.ceil(G.hp));put('arm','Traje '+Math.ceil(G.arm));put('air',mmss(G.air));put('kc','Bajas '+G.kills+'/'+G.total);
 $('hH').classList.toggle('low',G.hp<30);$('hO').classList.toggle('low',G.air<60);$('hA').classList.toggle('low',!!w.am&&G.am[w.am]<8);
 [...$('slots').children].forEach((e,i)=>e.className=(G.has[i]?'has ':'')+(G.nw==i?'on':''));$('keys').children[0].classList.toggle('has',!!G.keys.C);$('keys').children[1].classList.toggle('has',!!G.keys.B);
 put('obj',G.bossDead?'Sal por la escotilla norte':!G.keys.B&&!G.keys.C?'Llave de coral: galería oeste':!G.keys.B?'Llave de latón: galería este':'La Matriarca: cúpula norte');
 const b=G.L.en.find(e=>e.t=='boss'),on=b.st!='idle'&&b.st!='die';$('boss').style.display=on?'block':'none';if(on)$('boss').firstChild.style.width=b.hp/b.max*100+'%';helm()}
const hc=$('helm').getContext('2d');
function helm(){ // escafandra: el visor se llena de agua al perder salud
 const g=hc,p=1-G.hp/100;g.clearRect(0,0,44,44);E(g,'#1c1412',22,23,20);E(g,'#4a3a32',21,22,19);E(g,'#7d6a58',15,13,5,3,-.6);g.fillStyle='#1c1412';g.fillRect(6,37,32,7);g.fillStyle='#4a3a32';g.fillRect(7,38,30,4);for(let i=0;i<8;i++)E(g,'#1c1412',22+Math.cos(i*.785)*16,22+Math.sin(i*.785)*16,1.6);
 g.save();g.beginPath();g.arc(22,22,13,0,7);g.clip();g.fillStyle='#0a0708';g.fillRect(0,0,44,44);const y=36-p*28+Math.sin(G.t*3);g.fillStyle=G.hp<30?'#d8251e':'#8c0b12';g.fillRect(0,y,44,44);g.fillStyle='#e0584c';g.fillRect(0,y,44,1);for(let i=0;i<4;i++){const q=(G.t*.5+i*.27)%1;if(36-q*28>y)E(g,'#d9fff2',14+i*5,36-q*28,1.3)}g.restore();L(g,'#fbeee4',2,13,18,18,13)}

/* ---------- entrada ---------- */
function lock(){if(matchMedia('(pointer:fine)').matches)try{const p=$('stage').requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(e){}}
let locked=false;document.addEventListener('pointerlockchange',()=>{const n=document.pointerLockElement==$('stage');if(locked&&!n)pause();locked=n});
addEventListener('keydown',e=>{if(mode!='play'){if(e.code=='Escape'&&mode=='pause')resume();return}if(e.ctrlKey&&e.code!='ControlLeft'||e.metaKey)return;inp.k[e.code]=true;if(/^(Arrow|Space|Tab|Enter|Numpad)/.test(e.code))e.preventDefault();if(e.repeat)return;if(e.code=='KeyE')use();else if(/^Digit[1-4]$/.test(e.code))change(e.code[5]-1);else if(e.code=='KeyM'||e.code=='Tab')mapOn=!mapOn;else if(e.code=='KeyN')say(Snd.toggle()?'Música encendida':'Música apagada');else if(e.code=='Escape'||e.code=='KeyP')pause()});
addEventListener('keyup',e=>{inp.k[e.code]=false});addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>document.hidden&&pause());
const st=$('stage');st.addEventListener('contextmenu',e=>e.preventDefault());
const cyc=d=>{for(let i=1;i<5;i++){const n=(G.nw+d*i+8)%4;if(G.has[n])return change(n)}};
st.addEventListener('wheel',e=>{if(mode=='play'){e.preventDefault();cyc(e.deltaY>0?1:-1)}},{passive:false});
let sid=null,lid=null,s0,lx;
st.addEventListener('pointerdown',e=>{if(mode!='play'||e.target.closest('button'))return;if(e.pointerType=='mouse'){if(!locked)lock();if(e.button==0)inp.fire=true;else if(e.button==2)use();return}
 const r=st.getBoundingClientRect();if(e.clientX-r.left<r.width*.45){sid=e.pointerId;s0=[e.clientX,e.clientY]}else{lid=e.pointerId;lx=e.clientX}});
addEventListener('pointermove',e=>{if(mode!='play')return;if(e.pointerType=='mouse'){inp.mx+=Math.max(-.6,Math.min(.6,e.movementX*.0026));return}
 if(e.pointerId==sid){let x=(e.clientX-s0[0])/45,y=(e.clientY-s0[1])/45;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}inp.sx=x;inp.sy=y;$('stick').firstChild.style.transform=`translate(${x*30}px,${y*30}px)`}else if(e.pointerId==lid){inp.mx+=(e.clientX-lx)*.008;lx=e.clientX}});
const up=e=>{if(e.pointerType=='mouse')inp.fire=false;if(e.pointerId==sid){sid=null;inp.sx=inp.sy=0;$('stick').firstChild.style.transform=''}if(e.pointerId==lid)lid=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
// el pulgar que dispara también puede girar
$('tf').addEventListener('pointerdown',e=>{inp.fire=true;lid=e.pointerId;lx=e.clientX});for(const t of['pointerup','pointercancel'])$('tf').addEventListener(t,()=>inp.fire=false);$('tj').addEventListener('pointerdown',()=>inp.jump=true);$('tu').addEventListener('pointerdown',use);$('tw').addEventListener('pointerdown',()=>mode=='play'&&cyc(1));
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{b.blur();start(+b.dataset.d)});$('resume').onclick=()=>{$('resume').blur();resume()};

/* ---------- arranque ---------- */
function idle(){const L=level(1);G={L,x:21.5,y:26.6,a:-1.3,vx:0,vy:0,hp:100,arm:0,am:{riv:60,she:0},has:[1,1,0,0],w:1,nw:1,sw:0,kick:0,flash:0,bob:0,keys:{},vis:[],z:0,vz:0,t:0,air:LIMIT,kills:0,sec:0,secs:2,shots:[],fxs:[],hurt:0,pick:0,shake:0,end:0,total:L.en.length};
 for(const[t,x,y]of[['crab',22.5,22.8],['anem',24.2,21.2],['shrimp',23.6,23.6],['urchin',25,19],['crab',26.6,21.5],['shrimp',21.6,19]])L.en.push(mob(t,x,y));hud();put('obj','')}
let pt=0;function loop(t){const dt=Math.min(.05,(t-pt)/1000||0);pt=t;if(mode=='play'){explore();step(dt);if(msgT>0&&(msgT-=dt)<=0)$('msg').textContent='';hud()}else if(mode=='menu'){G.t+=dt;for(const e of G.L.en)e.an+=dt*.6;if(!calm)G.a=-1.2+Math.sin(G.t*.25)*.12}
 if(mode!='pause'&&mode!='over')render();Snd.music(mode=='play',G.ten||0);requestAnimationFrame(loop)}
addEventListener('resize',()=>{size();explore();render()});new ResizeObserver(()=>{size();if(G){explore();render()}}).observe($('stage'));
size();idle();explore();requestAnimationFrame(loop);
self.__juego={get g(){return G},get mode(){return mode},step,start,render,use,scare,flow,hud,explore};
}
