/* Versión mejorada, 1.ª parte: el sonido por etapas y la gran final. Se carga después de plato.js. No cambia las reglas. */
{const st=$('#stage'),env=(n,f)=>{const g=window[n];window[n]=function(...a){const r=g.apply(this,a);try{f(...a)}catch(e){console.error(e)}return r}};
const amb=c=>document.body.dataset.luz=c,re=(e,c)=>{e.classList.remove(c);void e.offsetWidth;e.classList.add(c)},flash=c=>{const e=$('#destello');e.style.setProperty('--c',c);re(e,'ya')},ligero=()=>document.body.classList.contains('ligero');
const rondaDe=()=>S&&S.sc==='juego'&&S.ini&&S.plan[S.ri]?S.plan[S.ri].r:'',enF=()=>rondaDe()==='final';
/* ---------- música: cada prueba tiene su tema y cada pregunta, sus etapas ---------- */
Object.assign(BUCLE,{epica1:29.09091,epica2:27.42857,epica3:25.94595,latido:25.26316,sucio:36.92308,casino:32.72727,misterio:41.73913,batuca:30.47619});
Object.assign(BPM,{epica1:132,epica2:140,epica3:148,latido:76,sucio:104,casino:176,misterio:92,batuca:126});
const TEMA_R={calenta:['piensa1','piensa3'],dedo:['piensa3','prisa2'],robo:['casino','piensa2'],vf:['misterio'],reves:['piensa4','batuca'],mayoria:['batuca'],olla:['prisa1'],temas:['piensa2','batuca'],elige:['piensa4','piensa2'],faenas:['sucio'],apuesta:['casino'],ojo:['misterio','piensa2'],sacos:['prisa2']},vez={};
const altura=()=>{const m=Math.max(0,...Object.values(S.pos||{})),q=S.qi/((CARR[S.dur]||10)-1);return Math.max(m/100,q)};
let elegida='',clave='';
function cancion(){if(window.MUDA)return'off';const m=A.mode;if(m==='off'||!S)return m;if(enF())return S.ultq&&!S.finfin?'latido':altura()<.3?'epica1':altura()<.62?'epica2':'epica3';if(m==='sala')return'sala';if(m==='tabla')return S.sc==='fin'?'tabla1':'tabla2';
  const r=rondaDe(),l=TEMA_R[r]||['piensa1'];if(m==='prisa')return r==='olla'?'prisa1':'prisa2';const k=r+S.ri+':'+S.qi;if(k!==clave){clave=k;const v=vez[r]=(vez[r]||0)+1;elegida=l[(v>>1)%l.length]}return elegida}
async function suena(n){const yo=++BAN.n,b=await busca(n);if(!b||yo!==BAN.n||A.mode==='off'||!A.ctx)return;const c=A.ctx,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter(),t=c.currentTime+.02,ep=/^(epica|latido)/.test(n),sigue=BAN.pos[n]||0,o=ep?0:sigue;calla(ep?.5:.25);
  f.type='lowpass';f.frequency.value=20000;s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=.1+BUCLE[n];g.gain.setValueAtTime(o?0:.9,t);g.gain.linearRampToValueAtTime(ep&&n!=='latido'?1.45:1,t+.2);s.connect(f);f.connect(g);g.connect(A.mus);s.start(t,.1+o);Object.assign(BAN,{src:s,g,f,ctx:c,nom:n,modo:n,ini:t-o});if(MUS[A.mode])MUS[A.mode].bpm=BPM[n];st.style.setProperty('--pulso',60/BPM[n]+'s')}
{const c0=calla;calla=function(seg){if(BAN.src&&BAN.ctx===A.ctx)BAN.pos[BAN.nom]=(A.ctx.currentTime-BAN.ini)%BUCLE[BAN.nom];return c0(seg)}}
sched=function(){if(!A.ctx)return;if(BAN.ctx&&BAN.ctx!==A.ctx){BAN.src=null;BAN.ctx=A.ctx;BAN.pide='';BAN.espera=0;duck(false)}const n=cancion();if(n===BAN.pide&&(n==='off'||BAN.src||BAN.espera>Date.now()))return;
  BAN.pide=n;if(n==='off'){BAN.n++;calla(.12)}else{BAN.espera=Date.now()+6000;suena(n)}};
// etapas de una pregunta: mientras se lee, la música suena lejana; se abre según pasa el tiempo y en los últimos segundos aprieta
let et='';
env('tvTick',()=>{const c=cur;if(!c||c.fin||paused||!BAN.f||!BAN.src||BAN.ctx!==A.ctx||c.k==='dj'){if(et&&BAN.f&&(!c||c.fin)){et='';BAN.f.frequency.setTargetAtTime(20000,A.ctx.currentTime,.05)}return}
  const q=(Date.now()-c.t0)/c.dur,e=q<.3?'lejos':q<.62?'media':'llena';if(e===et)return;et=e;const f=BAN.f.frequency,t=A.ctx.currentTime;if(e==='lejos'){f.cancelScheduledValues(t);f.setValueAtTime(enF()?1500:650,t)}else f.setTargetAtTime(e==='media'?3200:18000,t,.9)});
const fx2=(n,v,s)=>()=>rafaga(n,v,s);fx.epicain=fx2('epicain',1.15,fx.boom);fx.epicafin=fx2('epicafin',1.2,fx.gana);
fx.latir=()=>{if(A.ctx){const t=A.ctx.currentTime;for(const [d,v] of [[0,1],[.2,.6]]){tone(38,t+d,.28,'sine',v,null,260,24);noise(t+d,.05,.25*v,120,.7)}}};
fx.golpazo=()=>{if(A.ctx){const t=A.ctx.currentTime;tone(48,t,1.3,'sine',1,null,400,20);tone(26,t,1.1,'sawtooth',.4,null,360);noise(t,.7,.7,180,.4);noise(t,.18,.5,2600,.6)}};
/* ---------- partículas en un solo lienzo ---------- */
st.insertAdjacentHTML('beforeend','<canvas id="piro" width="800" height="450"></canvas><div id="franjas"><i></i><i></i></div><div id="grito"></div>');
const cv=$('#piro'),cx=cv.getContext('2d'),PS=[];let va=0;
const mete=p=>{if(PS.length<(ligero()?160:700))PS.push(p);if(!va){va=1;let a=performance.now();requestAnimationFrame(function f(n){const d=Math.min(.05,(n-a)/1000);a=n;cx.clearRect(0,0,800,450);for(let i=PS.length;i--;){const p=PS[i];p.v-=d;if(p.v<=0||p.y>470){if(p.fin)p.fin(p);PS[i]=PS[PS.length-1];PS.pop();continue}p.vy+=p.g*d;p.vx*=1-p.r*d;p.vy*=1-p.r*d;p.x+=p.vx*d;p.y+=p.vy*d;cx.globalAlpha=Math.min(1,p.v*p.k);cx.fillStyle=p.c;const s=p.s;if(p.t){cx.save();cx.translate(p.x,p.y);cx.rotate(p.v*p.t);cx.fillRect(-s,-s*.4,2*s,s*.8);cx.restore()}else cx.fillRect(p.x-s/2,p.y-s/2,s,s)}
  if(PS.length)requestAnimationFrame(f);else{va=0;cx.clearRect(0,0,800,450)}})}};
const RND=(a,b)=>a+Math.random()*(b-a),COL=[['#ffd45e','#fff6d8','#ff9d2e'],['#7de3ff','#ffffff','#4a7dff'],['#ff6a8a','#ffd0dc','#ff2e55'],['#8dffb0','#ffffff','#2fd06c'],['#e6a0ff','#fff','#a04dff']];
function cohete(x,y,n){if(document.hidden)return;const c=rnd(COL);mete({x,y:460,vx:RND(-12,12),vy:-(460-y)*1.55,g:120,r:.3,v:.72,k:4,s:3,c:'#ffe9a8',fin:p=>{for(let i=0;i<(n||70);i++){const a=Math.random()*6.283,r=RND(40,210);mete({x:p.x,y:p.y,vx:Math.cos(a)*r,vy:Math.sin(a)*r,g:90,r:1.5,v:RND(.7,1.5),k:1.6,s:RND(2,4),c:rnd(c)})}}})}
function fuegos(n,ms){for(let i=0;i<n;i++)setTimeout(()=>cohete(RND(90,710),RND(60,210)),i*(ms||230)/VEL+RND(0,120))}
function lluvia(n){for(let i=0;i<n;i++)mete({x:RND(0,800),y:RND(-300,-5),vx:RND(-20,20),vy:RND(60,140),g:20,r:.1,v:RND(4,7),k:1,s:RND(3,6),t:RND(3,9),c:rnd(['#ffd45e','#fff1b8','#f0a818','#ffe07a','#ff7a4a'])})}
function chorro(x,y,n,cs,f){for(let i=0;i<n;i++)mete({x:x/2,y:y/2,vx:RND(-1,1)*(f||150),vy:RND(-1,.2)*(f||150),g:260,r:.6,v:RND(.4,1),k:2,s:RND(2,5),c:rnd(cs)})}
/* ---------- rótulos gigantes ---------- */
const GR=$('#grito');function grito(t,s,c){GR.className=c||'';GR.innerHTML='<b style="--n:'+Math.max(9,t.length)+'">'+esc(t)+'</b>'+(s?'<span>'+s+'</span>':'');re(GR,'on')}
const calladito=()=>{GR.className='';GR.innerHTML=''};
const tiembla=()=>re($('#cen'),'seismo');
/* ---------- la gran final ---------- */
const CARR={5:6,20:8,30:10,50:12},paso=()=>100.01/(CARR[S.dur]-3),jefes=()=>S.modo==='eq'?teams().map(t=>({n:tr('equipos')[t.i],l:t.m,i:t.i})):rank().map(p=>({n:p.n,l:[p]}));
const grada=()=>{let e=$('#estadio');if(e)return;const c=document.createElement('canvas');c.width=1600;c.height=300;const x=c.getContext('2d');for(let f=0;f<11;f++)for(let i=0;i<105;i++){const X=i*15.6+(f%2)*7+RND(-2,2),Y=16+f*26+Math.abs(X-800)*-.02;x.fillStyle='hsl('+RND(200,250)+',45%,'+(12+f*2.4+RND(0,7))+'%)';x.beginPath();x.arc(X,Y,7.5,0,7);x.fill();x.fillRect(X-10,Y+6,20,18)}
  $('#fondo').insertAdjacentHTML('beforeend','<div id="estadio"><div class="gr1"></div><div class="fl"></div><div class="torre a"></div><div class="torre b"></div><div class="hz"><i></i><i></i><i></i><i></i></div><div class="tierra"></div></div>');e=$('#estadio');e.querySelector('.gr1').style.backgroundImage='url('+c.toDataURL()+')';e.querySelector('.fl').innerHTML=Array.from({length:26},()=>'<i style="left:'+RND(1,99)+'%;top:'+RND(4,92)+'%;animation-delay:-'+RND(0,4)+'s"></i>').join('')};
const epica=on=>{if(on)grada();document.body.classList.toggle('epica',!!on);if(!on)document.body.classList.remove('oscuro')};
async function entradaFinal(){const f=FLOW;music('off');globo('');limpiaJ();$('#rot').textContent='';for(const n of ['epicain','epicafin','epica1','epica2','epica3','latido'])if(A.ctx)busca(n);
  st.classList.add('cine');document.body.classList.add('oscuro');pone('',{ancho:1,claro:1});if(A.ctx&&VEL<=1.5)await Promise.race([busca('epicain'),new Promise(r=>setTimeout(r,2500))]);if(f!==FLOW)return new Promise(()=>{});await sleep(900);
  fx.epicain();const t=[950,2000,2000];for(const [i,x] of ['Queda una sola prueba','Todo lo de antes era calentar','Y solo puede ganar uno'].entries()){await sleep(t[i]);grito(i===2&&S.modo==='eq'?'Y solo puede ganar un equipo':x,'','humo')}
  await sleep(1350);grito('','','tunel');await sleep(1650);// a los 8 s, luz y todos los concursantes a toda pantalla
  document.body.classList.remove('oscuro');epica(1);amb('oro');const js=jefes(),n=Math.min(4,js.length),g=Array.from({length:4},(_,i)=>js.filter((_,k)=>k%n===i%n));
  for(let i=0;i<4;i++){calladito();flash('#fff');const l=g[i],a=l.flatMap(x=>x.l).slice(0,5);pone('<div class="heroe h'+i+' n'+a.length+'">'+a.map(p=>img(p.c)).join('')+'<div class="hn">'+esc(l.map(x=>x.n).join(' · '))+'</div></div>',{ancho:1,claro:1});tiembla();await sleep(1000)}
  flash('#ffd45e');pone('<div class="titf"><small>La gran final</small><b>La carrera</b><i></i></div>',{ancho:1,claro:1});tiembla();fuegos(9,240);lluvia(90);await sleep(3300);st.classList.remove('cine')}
/* la pista: estadio, meta con arco y corredores que corren de verdad */
const lider=()=>{const m=meta()[0];return m?m.v:0};
const tv0=tvCarrera;
tvCarrera=function(d,fin,lento){if(!(enF()||S.sc==='fin'))return tv0(d,fin);epica(1);limpiaJ();st.classList.remove('boca');cabeza();cuantas();
  const f=S.modo==='eq'?teams().sort((a,b)=>a.i-b.i).map(t=>({k:'eq'+t.i,v:t.m.reduce((s,p)=>s+(S.pos[p.u]||0),0)/t.m.length,n:tr('equipos')[t.i],c:t.m.slice(0,5).map(p=>p.c),d:d?t.m.reduce((s,p)=>s+(d[p.u]||0),0)/t.m.length:0})):jug().map(p=>({k:'',v:S.pos[p.u]||0,n:p.n,c:[p.c],d:d?d[p.u]||0:0}));
  const h=Math.min(112,Math.floor(560/f.length)-5),x=v=>'calc('+Math.min(100,v)*.86+'% + 4px)',mx=Math.max(...f.map(r=>r.v)),seg=lento?3.1:1.25;
  pone('<div class="pistas gp" style="--h:'+h+'px;--sg:'+seg+'s"><div class="meta"><span>META</span></div>'+f.map((r,i)=>'<div class="pi '+r.k+(r.v>=mx-.01&&mx>0?' va1':'')+'"><div class="c'+(r.d?' anda':d?' tropieza t'+i%4:'')+'" style="left:'+x(r.v-r.d)+'" data-x="'+x(r.v)+'">'+r.c.map(img).join('')+'<b>'+esc(r.n)+(r.d?' <em>+'+Math.round(r.d)+' m</em>':'')+'</b></div></div>').join('')+'</div>'+(d?'<div class="viento">'+'<i></i>'.repeat(ligero()?4:12)+'</div>':''),{ancho:1,claro:1});
  requestAnimationFrame(()=>requestAnimationFrame(()=>cen.querySelectorAll('.pi .c').forEach(e=>e.style.left=e.dataset.x)))};
const cuantas=()=>{const e=$('#rot small');if(e)e.textContent=S.finfin?'':'Pregunta '+Math.min(CARR[S.dur],S.qi+1)+' de '+CARR[S.dur]};
// durante las preguntas de la final: metros en vez de puntos y la carrera en pequeño arriba
env('tvQ',(q,o)=>{const on=enF();epica(on);if(!on)return;amb('final');cuantas();metros();const p=cen.querySelector('.pq');if(!p)return;const l=S.modo==='eq'?meta().map(x=>({v:x.v,c:(teams().find(t=>t.i===x.tm)||{m:[]}).m.slice(0,1).map(p=>p.c)[0]})):jug().map(p=>({v:S.pos[p.u]||0,c:p.c}));
  p.insertAdjacentHTML('beforebegin','<div class="minip">'+l.sort((a,b)=>a.v-b.v).map(r=>'<span style="left:'+Math.min(97,r.v*.97)+'%">'+img(r.c)+'</span>').join('')+'</div>');if(S.ultq)cen.classList.add('ulti')});
const metros=()=>{if(!S.pos||!enF())return;const l=Math.max(...jug().map(p=>S.pos[p.u]||0));document.querySelectorAll('#tira .j').forEach(e=>{const b=e.querySelector('.pp'),v=S.pos[e.dataset.u];if(b&&v!=null){b.textContent=Math.min(100,Math.round(v))+' m';e.classList.toggle('lid',v>=l-.01&&l>0)}})};
env('tvJugadores',metros);env('tvSol',()=>{if(enF()){amb('final');metros()}});
env('tvCarrera',()=>amb('final'));env('tvLobby',()=>epica(0));env('tvRonda',()=>epica(0));env('cut',()=>{calladito();document.body.classList.remove('oscuro');if(!enF())epica(0)});
R.final.q=async function(){const N=CARR[S.dur],b=paso();
  if(!S.pos){const l=jug(),mx=Math.max(...l.map(p=>p.p)),mn=Math.min(...l.map(p=>p.p));S.pos={};l.forEach(p=>S.pos[p.u]=mx>mn?.02*(p.p-mn)/(mx-mn):0);save();music('piensa');tvCarrera();await sleep(1500);for(const k of ['Preparados','Listos','¡Ya!']){grito(k,'',k==='¡Ya!'?'oro':'');(k==='¡Ya!'?fx.golpazo:fx.pum)();if(k==='¡Ya!')tiembla();await sleep(720)}calladito()}
  jug().forEach(p=>{if(S.pos[p.u]==null)S.pos[p.u]=0});const ult=S.qi>=N-1;
  if(ult){S.ultq=1;music('off');document.body.classList.add('oscuro');pone('',{claro:1});await sleep(500);for(let i=0;i<3;i++){fx.latir();if(!i)grito('Última pregunta','','cor');await sleep(780)}calladito();document.body.classList.remove('oscuro')}
  else{const l=meta().filter(x=>x.v+b>=100),k=l.map(x=>x.u!=null?x.u:x.tm).join();if(l.length&&!S.bola){S.bola=1;music('off');pone('',{claro:1});await sleep(250);fx.golpazo();tiembla();const n=l.slice(0,3).map(x=>x.u!=null?P(x.u).n:tr('equipos')[x.tm]);grito('¡A un acierto!',esc(n.length>1?n.slice(0,-1).join(', ')+' y '+n[n.length-1]+' pueden ganar ahora':n[0]+' puede ganar ahora'),'oro');await sleep(2300);calladito()}}
  const q=pickQ(),r=await pregunta(q,{secs:9+Math.ceil(q.q.length/24)+Math.ceil(q.o.join('').length/50)}),d={},v={},c=r.tiempo||{t0:0,dur:1};
  r.ok.forEach(u=>d[u]=b+.7*b/N*Math.max(0,Math.min(1,1-(r.a[u].at-c.t0)/c.dur)));r.ko.concat(r.no).forEach(u=>d[u]=0);
  Object.keys(d).forEach(u=>{S.pos[u]+=d[u];v[u]=Math.round(d[u])});r.ok.forEach(u=>P(u).ok++);
  resultado(r,v,q.o[q.ok]);S.qi++;const llega=meta().some(x=>x.v>=100);if(ult||llega)S.finfin=1;save();pushState(1);music('off');if(S.finfin){fx.redoble();await sleep(1500)}else await sleep(250);tvSol(q,r,v,{metros:1});(r.ok.length?fx.bien:fx.mal)();if(!r.ok.length)tiembla();
  if(S.finfin){await sleep(2300);return llegada(d,llega)}
  await sleep(1100);music('piensa');tvCarrera(d);fx.corre();
  if(Math.random()<.3){await sleep(1000);await comenta(r,q);await sleep(200)}else await sleep(1700)};
// la llegada: cámara lenta, corazón, silencio y explosión
async function llegada(d,llega){music('off');document.body.classList.add('lenta');tvCarrera(d,false,true);const p=cen.querySelector('.gp');for(let i=0;i<3;i++){fx.latir();await sleep(870)}await sleep(300);document.body.classList.remove('lenta');
  if(llega){flash('#fff');grito('¡META!','','oro');fx.epicafin();fx.ovacion();tiembla();cen.classList.add('rota');fuegos(16,330);lluvia(260);chorro(1380,430,90,COL[0],330);await sleep(4300)}
  else{fx.golpazo();const m=meta()[0];grito('Fin de la carrera','Nadie ha pisado la meta. Gana quien más lejos ha corrido.','');await sleep(3300)}
  const m=meta();if(m[1]&&m[0].v-m[1].v<3){calladito();flash('#fff');fx.pum();grito('¡Foto finish!','Entre los dos primeros hay '+(m[0].v-m[1].v<1?'menos de un metro':'menos de tres metros'),'foto');await sleep(2700)}calladito()}
/* ---------- la noche entera: igual que en plato.js, con la entrada propia de la final ---------- */
run=async function(){const f=FLOW;deshaz();st.classList.remove('cine');const entra=$('#entra');try{
  if(!S.hola){S.hola=1;save();entra.hidden=false;await platoCabecera();music('tabla');tvPortada();await di('hola');if(P(BOT))await di('hola_solo');else await di('hola2');await platoDesfile();await di('hola3');entra.hidden=true}
  while(S.ri<S.plan.length){const p=S.plan[S.ri],r=R[p.r],F=p.r==='final';
    if(!S.ini){S.qi=0;S.rs=0;ultimo={};S.msg={k:'ronda',r:p.r};pushState(1);music('off');
      if(F){await entradaFinal();S.ini=1;music('tabla');await di('r_final');S.ini=0;await sleep(300)}
      else{await platoCortina();tvRonda(p.r);fx.ronda();await sleep(2300);music('tabla');await di(p.r==='robo'&&S.plan.findIndex(x=>x.r==='robo')<S.ri?'r_robo2':'r_'+p.r);await sleep(700);await platoCortina()}
      S.ini=1;S.rs=0;S.msg=null;reparte();save()}
    const med=()=>S.qi?S.rs/S.qi:0;
    while(F?!S.finfin:(!S.qi||S.rs+med()*.55<p.s)){foto();await r.q()}
    if(!F)await tabla();
    S.ri++;S.ini=0;S.qi=0;S.rs=0;save()}
  await finPartida()
 }catch(e){console.error(e);if(f!==FLOW)return;cut();S.err=(S.err||0)+1;deshaz();S.qi++;save();globo(GUION.es.error[0]);setTimeout(()=>{if(S.sc==='juego')run()},1500)}};
/* ---------- podio ---------- */
env('tvPodio',()=>{epica(1);amb('final');const p=cen.querySelector('.pod');if(!p)return;p.classList.add('gran');p.insertAdjacentHTML('afterbegin','<div class="rayos"></div>');const g=p.querySelector('.p1 .av');if(g)g.insertAdjacentHTML('beforeend','<i class="corona"></i>');const T=ms=>ms/VEL;setTimeout(()=>{if(S&&S.sc==='fin'&&p.isConnected){p.classList.add('gana');fuegos(26,420);lluvia(320);tiembla()}},T(3300))});
finPartida=async function(){S.sc='fin';S.msg=null;const m=meta();S.gan=m;save();music('off');epica(1);document.body.classList.add('oscuro');pone('',{claro:1,ancho:1});pushState(1);await sleep(700);fx.latir();grito('Y el concurso lo gana…','','humo');await sleep(2300);calladito();document.body.classList.remove('oscuro');
  tvPodio();fx.golpazo();await sleep(900);fx.golpazo();await sleep(1000);fx.redoble();await sleep(1400);fx.epicafin();fx.ovacion();await sleep(3600);
  if(S.modo==='eq')await di('gana_equipo');else await di(nomv(m[0].u),'gana');music('tabla');await di('adios')};
Object.assign(window,{entradaFinal,llegada,fuegos,lluvia,chorro,grito,calladito,epica,tiembla,ambienta:amb,destella:flash});
}
