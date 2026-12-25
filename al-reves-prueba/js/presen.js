/* El presentador como marioneta: piezas recortadas de su figura (pruebas/concurso/marioneta.py) que se mueven con la voz,
   la música y lo que pasa en la partida. Si algo falla al cargar, se queda la figura fija de siempre. */
const PIEZAS={"brazoI":[81.0,292.0,125.0,286.0],"brazoD":[415.0,290.0,162.0,571.0],"cuerpo":[163.0,227.0,283.5,632.0],"sombrero":[186.0,14.0,247.0,130.5],"bigote":[234.0,161.0,151.0,58.5],"barba":[281.0,233.0,55.0,48.5],"cabeza":[211.0,43.0,196.0,257.0]};
const PRE={pz:{},listas:false,todos:[],gesto:null,emo:'normal',emoFin:0,habla:0,boca:0,ancho:.5,clave:''};
PRE.carga=Promise.all(Object.keys(PIEZAS).map(n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{PRE.pz[n]=i;ok()};i.onerror=no;i.src='img/p/'+n+'.webp?v=1'}))).then(()=>PRE.listas=true).catch(()=>{});
(()=>{'use strict';
const ENC={x:-110,y:-100,w:860,h:1000};// trozo del dibujo original que cabe en el lienzo, con sitio para levantar los brazos
/* ---------- qué cara y qué gesto pide cada frase ---------- */
const HUMOR=[[/^(hola_|adios|seguimos|lobby|desfile)/,'saludo'],[/^(chiste|algunos|p_)/,'guasa'],[/^(olla_boom|error|prisa|final_doble)/,'susto'],[/^(mal_|m_|ninguno|tarde|ultimo|racha_mala|apuesta_ruina|nadie|r_dj_no|vf_mentira|robo_nadie|uno_falla|rebote)/,'pena'],
  [/^(bien_|b_|dificil_bien|todos|racha|robado|gana|lider|sube|mayoria_gana|meta|uno_solo|apuesta_gorda|pulsa|n_|vf_verdad|empate|olla_pasa)/,'fiesta'],[/^(dificil|olla_|roba_|faena_|apuesta_|dj_|pausa)/,'pillo'],[/^(r_|v_|hola2|hola3|temas|tabla)/,'explica'],[/^[qvm]\d/,'lee']];
const humor=k=>(HUMOR.find(x=>x[0].test(k))||[0,'normal'])[1];
function presenDice(k){const h=humor(k);PRE.clave=k;PRE.emo=h;PRE.emoFin=Date.now()+20000;
  presenGesto({saludo:/^hola_/.test(k)?'entra':'sombrero',fiesta:rnd(['salto','brazos','sombrero']),pena:rnd(['no','hombros','no']),susto:'susto',guasa:rnd(['hombros','inclina']),pillo:'inclina',explica:'senala',lee:'lee'}[h]||'hombros')}
const DUR={entra:1500,sombrero:1500,salto:1100,brazos:1500,no:1300,hombros:1200,susto:1200,inclina:1500,senala:1700,lee:1300,risa:1500,reloj:1700,mira:1500,baila:1800};
function presenGesto(n){PRE.gesto={n,t:performance.now(),d:DUR[n]||1200}}
/* ---------- muelles: cada valor persigue a su destino con un poco de rebote ---------- */
const REPOSO={x:0,y:0,ex:1,ey:1,rot:0,hr:0,hy:0,hat:0,hatr:0,bi:0,bd:0,ox:0,oy:0,lid:.08,lidA:0,ce:0,ceA:0,ceD:0,bg:0,son:.35,pup:1};
const RIG={bi:[90,11],bd:[90,11],hr:[120,12],hat:[130,10],hatr:[130,10],y:[260,17],ox:[300,30],oy:[300,30],lid:[900,60],ex:[260,14],ey:[260,14]};
const V={},Q={...REPOSO};Object.keys(REPOSO).forEach(k=>V[k]=0);
let pT=0,parpa=1500,mirada=[0,0],mirT=0,pose={bi:0,bd:0,hr:0,rot:0,ce:0},poseT=0,callado=0,ultGesto=0,reido='';
const sua=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},arco=(p,a,b)=>sua(0,a,p)*(1-sua(b,1,p));
function oido(dt){// abre la boca con el volumen y la ensancha con las vocales claras (e, i) o la redondea (o, u)
  const lv=A.ctx&&A.cur&&!A.muda?vLevel():0;let o=Math.max(0,Math.min(1,(lv-.035)*2.3));if(o>0){const f=PRE.f||(PRE.f=new Uint8Array(256));A.an.getByteFrequencyData(f);const hz=A.ctx.sampleRate/512;let g=1,a=1;for(let i=1;i<60;i++){const h=i*hz;if(h<900)g+=f[i];else if(h<4200)a+=f[i]}PRE.ancho+=(Math.max(0,Math.min(1,a/(g*3.2)))-PRE.ancho)*Math.min(1,dt*14)}
  PRE.boca+=(o-PRE.boca)*Math.min(1,dt*(o>PRE.boca?32:17));if(lv>.04)PRE.habla=performance.now()}
function destino(now){const D={...REPOSO},s=now/1000,hab=now-PRE.habla<260,e=Date.now()<PRE.emoFin?PRE.emo:'normal';
  D.ey+=Math.sin(s*1.9)*.008;D.hr+=Math.sin(s*.9)*.018;D.bi+=Math.sin(s*1.3)*.04;D.bd-=Math.sin(s*1.1)*.02;
  // la música le puede: marca el compás con el cuerpo
  const M=typeof MUS!=='undefined'&&A.mOn&&A.ctx?MUS[A.mode]:null;if(M){const b=s*M.bpm/60*Math.PI,f=hab?.35:M.soft?.35:1;D.y-=Math.abs(Math.sin(b))*9*f;D.ey+=(Math.abs(Math.sin(b))-.6)*.022*f;D.rot+=Math.sin(b)*.022*f;D.hr-=Math.sin(b)*.05*f;if(!M.soft&&!hab){D.bi+=.35+Math.sin(b)*.28;D.bd-=.12+Math.sin(b)*.12}}
  if(now>mirT){mirT=now+500+Math.random()*2200;mirada=[(Math.random()-.35)*1.3,(Math.random()-.4)*.8]}D.ox=mirada[0];D.oy=mirada[1];
  if(hab){callado=now;if(now>poseT){poseT=now+500+Math.random()*900;const r=Math.random;pose={bi:rnd([.15,.55,.95,1.35,.3]),bd:-rnd([0,.1,.22,.35]),hr:(r()-.5)*.24,rot:(r()-.5)*.07,ce:r()*7}}
    D.bi+=pose.bi;D.bd+=pose.bd;D.hr+=pose.hr;D.rot+=pose.rot;D.ce+=pose.ce;D.ox*=.35;D.oy*=.35;D.hy-=PRE.boca*5;D.ey+=PRE.boca*.018;D.bg-=PRE.boca*3.5}
  if(e==='fiesta'){D.ce+=6;D.son=1;D.lid=0;D.pup=1.1}else if(e==='pena'){D.ceA=-.38;D.ce+=3;D.son=-.6;D.lid=.26;D.lidA=-.25;D.hr+=.05}else if(e==='pillo'){D.ceA=.34;D.ceD=9;D.lid=.34;D.son=.8;D.ox=.75}else if(e==='susto'){D.ce+=12;D.lid=-.05;D.pup=.68;D.son=-.2}else if(e==='guasa'){D.ceD=10;D.lid=.2;D.son=.9}else if(e==='saludo'){D.ce+=5;D.son=1}else if(e==='explica'){D.ce+=3;D.son=.6}else if(e==='lee'){D.ox=hab?.9:.3;D.oy=-.2}
  if(!hab&&now-callado>400&&e!=='normal'&&callado&&A.cur===null)PRE.emoFin=Math.min(PRE.emoFin,Date.now()+1200);
  // cuando acaba un chiste, se ríe solo
  if(e==='guasa'&&!hab&&callado&&now-callado>280&&now-callado<900&&reido!==PRE.clave+PRE.emoFin){reido=PRE.clave+PRE.emoFin;presenGesto('risa')}
  if(!hab&&!PRE.gesto&&now-callado>2500&&now-ultGesto>5200){ultGesto=now;presenGesto(rnd(A.mode==='piensa'||A.mode==='prisa'?['reloj','mira','hombros','mira']:['baila','sombrero','mira','inclina']))}
  const g=PRE.gesto;if(g){const p=(now-g.t)/g.d,a=arco(p,.22,.72),t=(now-g.t)/1000;if(p>=1){PRE.gesto=null;ultGesto=now}else switch(g.n){
    case'entra':D.x=-520*(1-sua(0,.45,p));D.y-=Math.abs(Math.sin(p*18))*26*(1-sua(.4,.5,p));D.bi+=2.3*arco(p,.55,.9)+Math.sin(t*14)*.3*arco(p,.55,.9);break;
    case'sombrero':D.hat=-74*a;D.hatr=-.32*a;D.bi+=2.35*a;D.rot+=.05*a;D.hr+=.12*a;D.son=1;break;
    case'salto':{const j=Math.max(0,Math.sin(sua(.12,.8,p)*Math.PI));D.y-=95*j;D.ey+=p<.14?-.12:.07*j;D.ex+=p<.14?.09:-.04*j;D.bi+=2.4*a;D.bd-=.55*a;D.hat=-34*j;break}
    case'brazos':D.bi+=2.5*a+Math.sin(t*16)*.22*a;D.bd-=.5*a+Math.sin(t*16)*.1*a;D.y-=Math.abs(Math.sin(t*9))*22*a;D.rot+=Math.sin(t*9)*.05*a;break;
    case'no':D.hr+=Math.sin(t*15)*.2*a;D.ox=Math.sin(t*15)*-.6;D.bi+=.9*a;D.ey-=.03*a;break;
    case'hombros':D.bi+=1.05*a;D.bd-=.38*a;D.hy+=11*a;D.hr+=.13*a;D.ce+=7*a;break;
    case'susto':D.hat=-120*Math.sin(Math.PI*sua(0,.7,p));D.hatr=.6*Math.sin(Math.PI*sua(0,.7,p));D.y-=60*Math.sin(Math.PI*sua(0,.4,p));D.bi+=2.2*a;D.bd-=.6*a;D.ey+=.08*a;D.rot+=Math.sin(t*45)*.02*a;D.ce+=8;break;
    case'inclina':D.rot+=.12*a;D.hr+=.12*a;D.bi+=1.5*a;D.ox=.9;D.ceD=9;break;
    case'senala':D.bd-=.62*a;D.rot+=.06*a;D.ox=.9*a;D.bi+=.4*a;break;
    case'lee':D.bd-=.42*a;D.hr+=.07*a;D.ox=1;break;
    case'risa':D.y-=Math.abs(Math.sin(t*17))*13*a;D.ey+=Math.sin(t*34)*.022*a;D.hr-=.16*a;D.lid=.8*a;D.son=1;D.risa=a*(.45+.4*Math.abs(Math.sin(t*17)));D.bi+=.5*a;break;
    case'reloj':D.bi+=1.25*a;D.ox=-1*a;D.oy=.7*a;D.hr-=.14*a;D.ceD=8*a;D.y-=Math.max(0,Math.sin(t*12))*5*a;break;
    case'mira':D.ox=Math.sin(p*Math.PI*2)*1.1;D.oy=.5;D.hr+=Math.sin(p*Math.PI*2)*.15;D.rot+=Math.sin(p*Math.PI*2)*.04;break;
    case'baila':D.bi+=(1.3+Math.sin(t*10)*.7)*a;D.bd-=(.3-Math.sin(t*10)*.22)*a;D.rot+=Math.sin(t*10)*.09*a;D.hr-=Math.sin(t*10)*.14*a;D.y-=Math.abs(Math.sin(t*10))*20*a;break}}
  D.bi=Math.min(1.9,D.bi);D.bd=Math.max(-.95,D.bd);parpa-=pasoMs;if(parpa<0){D.lid=1.05;if(parpa<-110)parpa=900+Math.random()*3600}
  return D}
let pasoMs=16,risaB=0;
function paso(now){let dt=(now-pT)/1000;pT=now;if(dt>.25||dt<=0)dt=.016;pasoMs=dt*1000;oido(dt);const D=destino(now);risaB=D.risa||0;
  for(let h=dt;h>0;h-=.008){const d=Math.min(h,.008);for(const k in REPOSO){const [r,a]=RIG[k]||[150,16];V[k]+=((D[k]-Q[k])*r-V[k]*a)*d;Q[k]+=V[k]*d}}}
/* ---------- dibujo ---------- */
function pieza(c,n,px,py,r,dx,dy,ex,ey){const [x,y,w,h]=PIEZAS[n];c.save();c.translate(px+(dx||0),py+(dy||0));if(r)c.rotate(r);if(ex)c.scale(ex,ey);c.drawImage(PRE.pz[n],x-px,y-py,w,h);c.restore()}
function ojo(c,x,y,r,q,lado){c.save();c.beginPath();c.arc(x,y,r+1.2,0,7);c.fillStyle='#2a1c08';c.fill();c.beginPath();c.arc(x,y,r,0,7);c.clip();const g=c.createRadialGradient(x-4,y-5,2,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.75,'#eceaf0');g.addColorStop(1,'#a9a3ad');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  const px=x+q.ox*7,py=y+q.oy*6,pr=10.5*q.pup,h=c.createRadialGradient(px-2,py-2,1,px,py,pr);h.addColorStop(0,'#130b08');h.addColorStop(.55,'#1d100b');h.addColorStop(1,'#4a2413');c.fillStyle=h;c.beginPath();c.arc(px,py,pr,0,7);c.fill();c.fillStyle='#fffd';c.beginPath();c.arc(px-3.6,py-4.2,2.9,0,7);c.fill();c.fillStyle='#fff7';c.beginPath();c.arc(px+3.5,py+4,1.5,0,7);c.fill();
  if(q.lid>.01){c.translate(x,y);c.rotate(q.lidA*lado);const b=-r-3+(2*r+6)*Math.min(1,q.lid),k=c.createLinearGradient(-r,-r,r,r);k.addColorStop(0,'#8c5f16');k.addColorStop(.4,'#e9bf62');k.addColorStop(.6,'#c08f35');k.addColorStop(1,'#80540f');c.fillStyle=k;c.beginPath();c.moveTo(-r-6,-r-8);c.lineTo(r+6,-r-8);c.lineTo(r+6,b-3);c.quadraticCurveTo(0,b+5,-r-6,b-3);c.fill();c.strokeStyle='#3a2508';c.lineWidth=2;c.stroke()}c.restore()}
function ceja(c,x,y,a,lado){c.save();c.translate(x,y);c.rotate(a);c.scale(lado,1);c.beginPath();c.moveTo(-17,2);c.quadraticCurveTo(-4,-8,19,3);c.quadraticCurveTo(20,7,16,7);c.quadraticCurveTo(-2,1,-17,7);c.closePath();c.fillStyle='#17120f';c.fill();c.strokeStyle='#0008';c.lineWidth=.8;c.stroke();c.restore()}
function bocaD(c,q,o){const w=(15+PRE.ancho*13)*(1+.12*Math.max(0,q.son)),x=310.5,t=207,h=5+o*32,cu=q.son*5*(1-o*.6);c.save();const f=()=>{c.beginPath();c.moveTo(x-w,t-cu);c.quadraticCurveTo(x,t+cu*.8,x+w,t-cu);c.bezierCurveTo(x+w*.95,t+h*.75+cu*.4,x+w*.5,t+h+cu*.4,x,t+h+cu*.6);c.bezierCurveTo(x-w*.5,t+h+cu*.4,x-w*.95,t+h*.75+cu*.4,x-w,t-cu);c.closePath()};
  f();c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#8e1220';c.stroke();c.lineWidth=6.5;c.strokeStyle='#cf2437';c.stroke();const g=c.createLinearGradient(0,t,0,t+h);g.addColorStop(0,'#2b0509');g.addColorStop(1,'#5e0e17');c.fillStyle=g;c.fill();c.save();f();c.clip();
  if(o>.1){c.fillStyle='#fdf8ea';c.beginPath();c.roundRect?c.roundRect(x-w*.72,t-6,w*1.44,6+Math.min(8,o*12),4):c.rect(x-w*.72,t-6,w*1.44,6+Math.min(8,o*12));c.fill();c.fillStyle='#ef6f7b';c.beginPath();c.ellipse(x,t+h+2,w*.62,h*.42,0,0,7);c.fill()}c.restore();
  c.strokeStyle='#ff8f97aa';c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.arc(x,t+h-6,w*.62,.9,2.1);c.stroke();c.restore()}
function pinta(cv){const c=cv.c2||(cv.c2=cv.getContext('2d')),q=Q,k=cv.width/ENC.w,o=Math.max(PRE.boca,risaB);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(k,0,0,k,-ENC.x*k,-ENC.y*k);
  const alto=Math.min(1,-q.y/140);c.save();c.globalAlpha=.32*(1-alto*.6);c.fillStyle='#000';c.beginPath();c.ellipse(305+q.x,852,150*(1-alto*.35),17*(1-alto*.35),0,0,7);c.fill();c.restore();
  c.translate(305+q.x,850+q.y);c.rotate(q.rot);c.scale(q.ex*(2-q.ey),q.ey);c.translate(-305,-850);
  pieza(c,'cuerpo',305,850,0);pieza(c,'brazoD',440,322,q.bd);
  c.save();c.translate(309,280+q.hy);c.rotate(q.hr);c.translate(-309,-280);pieza(c,'cabeza',309,280,0);
  ojo(c,275,139,19.5,q,1);ojo(c,345,143,20,q,-1);ceja(c,277,113-q.ce,q.ceA,-1);ceja(c,347,117-q.ce-Math.max(0,q.ceD),-q.ceA,1);
  bocaD(c,q,o);pieza(c,'barba',309,255,0,0,o*17);pieza(c,'bigote',310,186,Math.sin(performance.now()/310)*.012+q.hr*.12,0,q.bg-Math.max(0,q.son)*1.5,1+PRE.ancho*.05*o,1);
  if(q.hat<-4){c.save();c.globalAlpha=Math.min(1,-q.hat/26);c.translate(309,110+q.hat);c.rotate(q.hatr);c.fillStyle='#5b0c17';c.beginPath();c.ellipse(-3,-4,72,20,.05,0,7);c.fill();c.restore()}
  pieza(c,'sombrero',309,110,q.hatr,0,q.hat);c.restore();pieza(c,'brazoI',228,322,q.bi)}
function presenPon(cv){cv.width=ENC.w;cv.height=ENC.h;PRE.todos.push(cv)}
(function gira(now){requestAnimationFrame(gira);if(!PRE.listas||!now)return;const l=PRE.todos.filter(c=>c.offsetParent);if(!l.length)return;paso(now);l.forEach(pinta)})();
/* ---------- enganche con la partida ---------- */
{const v0=vPlay;vPlay=function(k,my){try{presenDice(k)}catch(e){}return v0(k,my)};
 const con=(n,f)=>{const g=fx[n];fx[n]=()=>{f();g()}};con('boom',()=>{PRE.emo='susto';PRE.emoFin=Date.now()+2500;presenGesto('susto')});con('redoble',()=>{PRE.emo='pillo';PRE.emoFin=Date.now()+1000;presenGesto('inclina')});
 con('bien',()=>{PRE.emo='fiesta';PRE.emoFin=Date.now()+2500;presenGesto('brazos')});con('mal',()=>{PRE.emo='pena';PRE.emoFin=Date.now()+2500;presenGesto('no')});con('gana',()=>{PRE.emo='fiesta';PRE.emoFin=Date.now()+4000;presenGesto('salto')});con('reves',()=>presenGesto('sombrero'))}
PRE.carga.then(()=>{const d=$('#pres');if(!PRE.listas||!d||d.querySelector('.mari'))return;const cv=document.createElement('canvas');cv.className='mari';d.append(cv);d.classList.add('viva');presenPon(cv)});
Object.assign(window,{presenDice,presenGesto,presenPon,humor});
})();
