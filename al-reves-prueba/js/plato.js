/* Realización de la versión nueva: cabecera, desfile, cortinillas, focos, tensión y marcadores. Se carga después de tele.js.
   Cambia cómo se cuenta la partida, no las reglas: puntos, turnos y respuestas siguen en juego.js. */
{const st=$('#stage'),clase=(c,on)=>st.classList.toggle(c,!!on);
/* ---------- decorado ---------- */
$('#fondo').insertAdjacentHTML('beforeend','<div id="focos"><i></i><i></i><i></i><i></i><i></i></div><div id="suelo"></div>');
st.insertAdjacentHTML('beforeend','<div id="destello"></div><div id="cortina">'+'<i></i>'.repeat(7)+'<div class="logo">'+LOGO+'</div></div>');
$('#der').insertAdjacentHTML('beforebegin','<div id="dire"><i></i>'+esc(tr('directo'))+'</div>');
// margen de seguridad: muchas teles recortan los bordes de lo que llega por HDMI
const MARGEN=/ver\.html/.test(location.pathname)?0:.9,encaja=()=>{if(!MARGEN)return;const k=Math.min(innerWidth/1600,innerHeight/900)*MARGEN;$('#esc').style.transform='scale('+k+') translate(-50%,-50%)'};addEventListener('resize',encaja);encaja();
const amb=c=>document.body.dataset.luz=c;amb('oro');
const reanima=(e,c)=>{e.classList.remove(c);void e.offsetWidth;e.classList.add(c)};
const destello=c=>{const e=$('#destello');e.style.setProperty('--c',c);reanima(e,'ya')};
// modo ligero: si el ordenador va por debajo de 30 imágenes por segundo durante 8 s seguidos, se quitan los adornos que más pesan
{let n=0,t=0,mal=0;(function mide(a){if(document.body.classList.contains('ligero'))return;requestAnimationFrame(mide);if(!a)return;if(document.hidden||!t||a-t>6000){t=a;n=0;return}n++;if(a-t<4000)return;mal=n/(a-t)*1000<30?mal+1:0;t=a;n=0;if(mal>1)document.body.classList.add('ligero')})()}
function chispas(n,x,y,cs){if(document.hidden)return;if(document.body.classList.contains('ligero'))n=Math.ceil(n/4);const f=document.createDocumentFragment(),l=[];for(let i=0;i<n;i++){const e=document.createElement('i'),a=Math.random()*6.28,r=160+Math.random()*420;e.className='chis';e.style.cssText='left:'+x+'px;top:'+y+'px;background:'+rnd(cs)+';--x:'+Math.cos(a)*r+'px;--y:'+(Math.sin(a)*r-120)+'px;animation-duration:'+(.7+Math.random()*.7)+'s';f.append(e);l.push(e)}st.append(f);setTimeout(()=>l.forEach(e=>e.remove()),1500)}
const ORO=['#ffd45e','#fff3dc','#ff8a3c'],VERDE=['#7dffb0','#fff3dc','#ffd45e'];
// cortinilla: tapa la pantalla, se cambia el contenido debajo y se abre
async function cortina(){const e=$('#cortina');fx.barre();reanima(e,'pasa');setTimeout(()=>e.classList.remove('pasa'),1500);await sleep(620)}
/* ---------- cada pantalla ---------- */
const envuelve=(n,f)=>{const g=window[n];window[n]=function(...a){const r=g.apply(this,a);try{f(...a)}catch(e){console.error(e)}return r}};
const DIF=new Set(DATOS.q.filter(q=>q.n===3).map(q=>q.id));
envuelve('tvQ',(q,o)=>{const p=cen.querySelector('.pq');if(!p)return;p.insertAdjacentHTML('beforeend','<div class="reloj"><b></b></div>');if(DIF.has(q.id)&&!o.falla&&!o.doble){p.classList.add('dif');p.querySelector('small').insertAdjacentHTML('beforeend',' <em>'+esc(tr('dificil'))+'</em>')}
  if(TVQ!==q.id){TVQ=q.id;cen.classList.remove('visto');clase('sus',0);amb(o.falla?'rojo':'azul')}else cen.classList.add('visto');
  if(o.quien){amb('rojo');destello('#ff5a3c');const e=cen.querySelector('.dato');e.innerHTML='<div class="mando">'+av(o.quien)+'<b>'+esc(P(o.quien).n)+'</b></div>'}});
let TVQ='';
// juego sucio: si la tele enseñara las respuestas, las faenas no servirían de nada; se leen en el móvil hasta que se resuelve
const sucio=o=>o&&o.op&&o.fx&&Object.keys(o.fx).length;
envuelve('tvQ',(q,o)=>{if(!sucio(o))return;cen.querySelectorAll('.op').forEach((e,i)=>{e.dataset.t=q.o[i];e.classList.add('tapada');e.innerHTML='<u>'+'ABCD'[i]+'</u>'});const d=cen.querySelector('.dato');if(d)d.textContent='Las respuestas, en vuestro móvil'});
envuelve('tvSol',()=>cen.querySelectorAll('.op.tapada').forEach((e,i)=>{e.classList.remove('tapada');e.innerHTML='<u>'+'ABCD'[i]+'</u>'+esc(e.dataset.t)}));
envuelve('tvTick',()=>{const c=cur,b=cen.querySelector('.reloj');if(!b)return;if(!c||c.fin||c.k==='dj'){b.classList.remove('on');return}if(paused)return;const s=Math.max(0,Math.ceil((c.t1-Date.now())/1000*VEL)),q=Math.max(0,Math.min(1,(c.t1-Date.now())/c.dur));
  b.classList.add('on');if(b.dataset.s!==String(s)){b.dataset.s=s;b.firstChild.textContent=s;b.classList.toggle('ay',s<=5);if(s===5&&c.k==='op')aprieta(1.07)}b.style.setProperty('--q',q)});
envuelve('tvFinPregunta',()=>aprieta(1));
{const g=fx.redoble;fx.redoble=()=>{if(cen.querySelector('.op,.pq')){clase('sus',1);amb('negro')}g()}}
envuelve('tvSol',(q,r)=>{clase('sus',0);const n=r.ok.length,t=n+r.ko.length+r.no.length;amb(n?'verde':'rojo');destello(n?'#5dff9f':'#ff3b2a');const e=cen.querySelector('.op.ok');if(e&&n){const x=e.offsetLeft+e.offsetWidth/2+cen.offsetLeft,y=e.offsetTop+e.offsetHeight/2+cen.offsetTop;chispas(26,x,y,VERDE)}
  if(n&&n>=t/2)setTimeout(()=>fx.aplauso(),350)});
// el marcador sube contando
envuelve('deltas',(r,d)=>{Object.keys(d).forEach(u=>{const e=jE(u),p=P(u);if(!e||!p||!d[u])return;const b=e.querySelector('.pp'),fin=p.p,ini=fin-d[u],t0=Date.now();if(!b||ini<0)return;(function va(){const k=Math.min(1,(Date.now()-t0)/900);b.textContent=Math.round((ini+(fin-ini)*(1-(1-k)**3))/5)*5;if(k<1&&b.isConnected)requestAnimationFrame(va);else b.textContent=fin})()})});
envuelve('tvRobo',(a,b)=>{amb('rojo');fx.robo();destello('#ffb02e');const h=cen.querySelector('.quien');if(h&&b)h.innerHTML=av(a)+'<div class="monedas">'+'<i></i>'.repeat(8)+'</div>'+av(b)});
envuelve('tvBoom',()=>{destello('#fff');amb('rojo');chispas(60,950,330,['#ff8a3c','#e4432d','#ffd45e','#e8c48a'])});
envuelve('cut',()=>{clase('cine',0);clase('sus',0)});envuelve('tvOlla',()=>amb('rojo'));envuelve('tvTabla',()=>amb('oro'));envuelve('tvCarrera',()=>amb('oro'));envuelve('tvMsg',()=>amb('azul'));envuelve('tvNorma',()=>{amb('rojo');destello('#ff5a3c')});envuelve('tv123',()=>destello('#ffd45e'));envuelve('tvLobby',()=>amb('oro'));
const ICO={calenta:'🔥',dedo:'⚡',robo:'💰',reves:'🙃',mayoria:'🗳️',olla:'🍲',faenas:'😈',apuesta:'🎲',temas:'📜',elige:'🐢',vf:'🤥',final:'🏁',ojo:'👀',sacos:'🎒'};
envuelve('tvRonda',r=>{amb('oro');destello('#ffd45e');const b=cen.querySelector('.ban');b.classList.add('rda');b.insertAdjacentHTML('afterbegin','<div class="nr"><span>'+ICO[r]+'</span></div>');chispas(40,950,250,ORO)});
envuelve('tvPodio',()=>{amb('oro');cen.querySelector('.pod').classList.add('sale');const g=$('#rot').textContent;$('#rot').textContent='';setTimeout(()=>{if(S&&S.sc==='fin'&&cen.querySelector('.pod'))$('#rot').textContent=g},3300/VEL);document.querySelectorAll('.conf').forEach(e=>e.remove());setTimeout(()=>{if(S&&S.sc==='fin'){confeti(130);destello('#ffd45e');chispas(60,950,260,ORO)}},3300/VEL)});
/* ---------- cabecera y desfile ---------- */
function tvCabecera(){amb('negro');const l=shuffle(CH);pone('<div class="cabe"><div class="nums"><b>1</b><b>2</b><b>3</b></div><div class="fila1">'+l.slice(0,8).map(img).join('')+'</div><div class="fila2">'+l.slice(8,16).map(img).join('')+'</div><div class="logo gr">'+LOGO+'</div></div>',{ancho:1,claro:1})}
async function cabecera(){music('off');globo('');clase('cine',1);tvCabecera();fx.cabecera();for(let i=0;i<3;i++){await sleep(i?300:40);destello('#ffd45e')}
  await sleep(330);amb('oro');destello('#fff');chispas(50,800,420,ORO);await sleep(8950);destello('#fff');chispas(70,800,430,ORO);confeti(50);fx.ovacion();await sleep(1900);clase('cine',0)}
fx.ovacion=()=>rafaga('ovacion',.75);
function tvPresenta(p,i,n){amb(['azul','oro','rojo','verde'][i%4]);destello('#fff3dc');limpiaJ();const e=jE(p.u);if(e)e.classList.add('foco');$('#rot').textContent=tr('concursante',{a:i+1,b:n});pone('<div class="desf'+eqc(p)+'"><div class="cono"></div>'+img(p.c)+'<div class="cart"><b>'+esc(p.n)+'</b><span>'+esc(cn(p.c))+'</span></div></div>',{claro:1})}
async function desfile(){const l=jug(),n=l.length;music('tabla');await cortina();tvPortada();await di('desfile');for(let i=0;i<n;i++){const p=l[i];if(!P(p.u))continue;fx.barre();tvPresenta(p,i,n);fx.pum();await sleep(250);await di((n<=10?'p_':'n_')+p.c);await sleep(n<=5?500:350)}
  limpiaJ();await cortina();$('#rot').textContent='';tvPortada();fx.aplauso();await di('desfile2')}
// botón para ir directos a la primera ronda
const entra=document.createElement('button');entra.id='entra';entra.type='button';entra.hidden=true;entra.textContent='Saltar la entrada ⏭';document.body.append(entra);entra.onclick=()=>{entra.blur();if(!entra.hidden)salta('preg')};
envuelve('cut',()=>{entra.hidden=true;$('#rot').textContent=''});
/* ---------- la noche entera (sustituye a run, tabla y finPartida de juego.js con más puesta en escena) ---------- */
run=async function(){const f=FLOW;deshaz();clase('cine',0);try{
  if(!S.hola){S.hola=1;save();entra.hidden=false;await cabecera();music('tabla');tvPortada();await di('hola');if(P(BOT))await di('hola_solo');else await di('hola2');await desfile();await di('hola3');entra.hidden=true}
  while(S.ri<S.plan.length){const p=S.plan[S.ri],r=R[p.r];
    if(!S.ini){S.qi=0;S.rs=0;ultimo={};S.msg={k:'ronda',r:p.r};pushState(1);music('off');await cortina();tvRonda(p.r);fx.ronda();await sleep(2300);music('tabla');await di(p.r==='robo'&&S.plan.findIndex(x=>x.r==='robo')<S.ri?'r_robo2':'r_'+p.r);await sleep(700);await cortina();S.ini=1;S.rs=0;S.msg=null;reparte();save()}
    const med=()=>S.qi?S.rs/S.qi:0;
    while(p.r==='final'?!S.finfin:(!S.qi||S.rs+med()*.55<p.s)){foto();await r.q()}
    if(p.r!=='final')await tabla();
    S.ri++;S.ini=0;S.qi=0;S.rs=0;save()}
  await finPartida()
 }catch(e){console.error(e);if(f!==FLOW)return;cut();S.err=(S.err||0)+1;deshaz();S.qi++;save();globo(GUION.es.error[0]);setTimeout(()=>{if(S.sc==='juego')run()},1500)}};
{const g=tabla;tabla=async function(){await cortina();return g()}}
finPartida=async function(){S.sc='fin';S.msg=null;save();const m=meta();music('off');fx.ovacion();tvCarrera(null,true);if(m[0]&&m[0].v>=100)await di('meta');else{await sleep(900);tvMsg('Nadie ha llegado a la meta','Gana quien más lejos ha corrido.');await sleep(2600)}await cortina();S.gan=m;save();pushState(1);tvPodio();fx.zas();await sleep(2300);clase('sus',0);fx.redoble();await sleep(950);amb('oro');fx.gana();await sleep(2600);
  if(S.modo==='eq')await di('gana_equipo');else await di(nomv(m[0].u),'gana');music('tabla');await di('adios')};
/* ---------- la carrera final ----------
   Regla de Germán: se llega a la meta con hasta 3 fallos y con 4 ya no; gana quien más acierta y, a igualdad, quien responde antes.
   Cada acierto vale un paso entero; la rapidez y la ventaja de salida juntas nunca suman otro paso. */
const CARRERA={5:6,20:8,30:10,50:12},paso=()=>100.01/(CARRERA[S.dur]-3);
/* ventaja de salida (Germán, 26/12: los puntos tienen que notarse): quien llega primero sale con un acierto entero de ventaja sobre el
   último, y los demás en proporción. Si van muy igualados, la ventaja es menor. Por equipos cuenta la media del equipo. */
window.salida=b=>{const eq=S.modo==='eq',m=p=>{const l=eq?jug().filter(x=>x.tm===p.tm):[p];return l.reduce((s,x)=>s+x.p,0)/l.length},l=jug(),v=l.map(m),mx=Math.max(...v),mn=Math.min(...v),e=Math.max(mx-mn,.25*mx),o={};l.forEach((p,i)=>o[p.u]=mx>mn?b*(v[i]-mn)/e:0);return o};
R.final.q=async function(){const N=CARRERA[S.dur],b=paso();
  if(!S.pos){S.pos=salida(b);save();tvCarrera({...S.pos});await sleep(2800)}
  jug().forEach(p=>{if(S.pos[p.u]==null)S.pos[p.u]=0});const ult=S.qi>=N-1;if(ult){S.ultq=1;tvMsg('¡Última pregunta!','');fx.reves();await sleep(1500)}
  const q=pickQ(),r=await pregunta(q,{secs:9+Math.ceil(q.q.length/24)+Math.ceil(q.o.join('').length/50)}),d={},v={};
  // rapidez: de 0 a 1 según lo que se tarda; en toda la carrera suma como mucho el 70 % de un paso
  const c=r.tiempo||{t0:0,dur:1};r.ok.forEach(u=>d[u]=b+.7*b/N*Math.max(0,Math.min(1,1-(r.a[u].at-c.t0)/c.dur)));r.ko.concat(r.no).forEach(u=>d[u]=0);
  Object.keys(d).forEach(u=>{S.pos[u]+=d[u];v[u]=Math.round(d[u])});r.ok.forEach(u=>P(u).ok++);
  resultado(r,v,q.o[q.ok]);S.qi++;if(ult||meta().some(x=>x.v>=100))S.finfin=1;save();pushState(1);music('off');if(S.finfin){fx.redoble();await sleep(800)}else await sleep(150);tvSol(q,r,v,{metros:1});(r.ok.length?fx.bien:fx.mal)();await sleep(1100);tvCarrera(d);fx.corre();
  if(S.finfin)await sleep(2200);else if(Math.random()<.3){await comenta(r,q);await sleep(300)}else await sleep(1500)};
{let ultAsk=null;envuelve('tvPregunta',c=>{if(c.k==='op')ultAsk={t0:c.t0,dur:c.dur}});const h=pregunta;pregunta=async function(q,o){const r=await h(q,o);r.tiempo=ultAsk;return r}}
const cuenta=()=>{if(S.sc==='juego'&&S.ini&&S.plan[S.ri]&&S.plan[S.ri].r==='final'&&cur!==undefined){const e=$('#rot small');if(e)e.textContent='Pregunta '+Math.min(CARRERA[S.dur],S.qi+(cur||!S.finfin?1:0))+' de '+CARRERA[S.dur]}};
envuelve('tvQ',cuenta);envuelve('tvCarrera',cuenta);
/* ---------- preguntas: más nivel según avanza la noche, y se avisa cuando viene una difícil ---------- */
// preguntas que se destripan entre sí: nunca las dos en la misma partida
const PAR={q110:'q384',q384:'q110',q145:'q355',q355:'q145',m12:'m28',m28:'m12'};
{const g=toma;toma=function(l,f){const u=new Set(S.us),ok=l.filter(q=>!(PAR[q.id]&&u.has(PAR[q.id])));return g(ok.length?ok:l,f)}}
// la mezcla se reparte con una bolsa de diez, no al azar: en cada decena salen dos de peques y el resto entre fáciles, medias y difíciles
const BOLSAS=['KKFFFMMMMD','KKFFMMMMDD','KKFMMMMDDD'],DINO=/dinoflagelad|zooxantel/i;
function queToca(){const pr=S.ri/Math.max(1,S.plan.length-1);if(!S.bag||!S.bag.length){let b;for(let i=0;i<30;i++){b=shuffle([...BOLSAS[pr<.3?0:pr<.7?1:2]]);if(!/KK|DD|FFF/.test((S.lc||'')+b.join('')))break}S.bag=b}return S.lc=S.bag.shift()}
pickQ=function(o){o=o||{};let c=o.n?'':o.t?(o.t==='jov'?'':rnd([...'FFMMMMD'])):queToca(),n=o.n||{F:1,K:1,M:2,D:3}[c]||0;
  const q=toma(DATOS.q,q=>(!o.t||q.t===o.t)&&(!o.f||o.f(q))&&(o.t||q.t!==S.lt)&&(!n||q.n===n)&&(o.t||o.n||(c==='K')===(q.t==='jov'))&&!(DINO.test(q.es.q)&&S.dino))||0;S.lt=q.t;if(DINO.test(q.es.q))S.dino=1;
  const t=tx(q),ix=shuffle([0,1,2,3]),ok=ix.indexOf(q.c),hide={};jug().forEach(p=>{if(p.pk)hide[p.u]=rnd([0,1,2,3].filter(i=>i!==ok))});
  return{id:q.id,t:q.t,n:q.n,q:t.q,o:ix.map(i=>t.o[i]),ok,d:t.d,hide}};
{const g=pregunta;pregunta=async function(q,o){if(q.n===3&&!(o&&(o.md||o.sub||o.doble||o.fx))&&Math.random()<.38){amb('rojo');tvMsg('¡Pregunta difícil!',tr('t')[q.t]);const b=cen.querySelector('.tpo');if(b)b.remove();destello('#ff5a3c');fx.pum();await di('dificil')}fx.barre();return g(q,o)}}
// qué comenta el presentador: las frases con pocas variantes salen menos y los chistes, más
comenta=async function(r){const n=r.ok.length+r.ko.length+r.no.length,x=Math.random();if(Math.random()<.1)return;
  if(!r.ok.length)return di('ninguno');
  if(n>=2&&r.ok.length===n&&x<.6)return di('todos');
  if(n>=3&&r.ok.length===1&&x<.6){tvFoco(r.ok[0]);return di(nomv(r.ok[0]),'uno_solo')}
  if(n>=4&&r.ok.length===n-1&&x<.25)return di('uno_falla');
  const ra=r.ok.find(u=>P(u).ra===3);if(ra&&Math.random()<.25){tvFoco(ra);return di(nomv(ra),'racha')}
  const rm=r.ko.find(u=>P(u).rm===4);if(rm&&Math.random()<.6){tvFoco(rm);return di(nomv(rm),'racha_mala')}
  if(x<.32){tvFoco(r.ok[0]);return di(nomv(r.ok[0]),Math.random()<.5?'bien_rapido':'b_'+P(r.ok[0]).c)}
  if(x<.56&&r.ko.length){const u=rnd(r.ko);tvFoco(u);return di(nomv(u),'m_'+P(u).c)}
  if(x>.78)return di('chiste');
  return di('algunos')};
{const g=comenta;comenta=function(r,q){if(q&&q.n===3&&r.ok.length&&(r.ok.length===1||r.ok.length<=(r.ko.length+r.no.length)/2)&&Math.random()<.5){tvFoco(r.ok[0]);return di(nomv(r.ok[0]),'dificil_bien')}return g(r,q)}}
// de cada clave solo se turnan las frases que ya tienen voz
if(typeof FALTAN!=='undefined'){const f=new Set(FALTAN),g=GUION.es;linea=function(k){const l=g[k];if(!l)return null;let b=bolsa[k];if(!b||!b.length){const o=l.map((_,i)=>i),v=o.filter(i=>!f.has(k+'_'+i));b=bolsa[k]=shuffle(v.length?v:o)}const i=b.pop();return[k+'_'+i,l[i]]}}
TEMAS.push('ser','art','tec','jov','jue');
/* ---------- las dos pruebas de elegir tema: manda el último (elige) y manda la mayoría (temas) ----------
   Último: quien menos puntos lleva entre los que están conectados; por equipos, alguien del equipo que va peor. Los empates los rompe el azar. */
const cuatro=()=>{const l=shuffle(TEMAS.filter(t=>t!=='jov'&&t!=='jue')).slice(0,3).concat(rnd(['jov','jov','jue']));return shuffle(l)};
function colista(){let l=jug().filter(p=>p.u!==BOT&&alive(p.u));if(!l.length)l=jug();if(S.modo==='eq'){const t=teams().filter(t=>t.m.some(p=>l.includes(p))),mn=Math.min(...t.map(x=>x.p)),e=rnd(t.filter(x=>x.p===mn));if(e)return rnd(e.m.filter(p=>l.includes(p)))}const mn=Math.min(...l.map(p=>p.p));return rnd(l.filter(p=>p.p===mn))}
const rotulo=(t,s)=>{const e=cen.querySelector('.ban');if(e){e.querySelector('h1').innerHTML=t;const p=e.querySelector('p');if(p)p.textContent=s;else e.insertAdjacentHTML('beforeend','<p>'+esc(s)+'</p>')}};
const PROPINA=[50,30,10];
R.elige={async q(){const p=colista(),o=cuatro(),eq=S.modo==='eq';music('piensa');tvTemas(o);amb('oro');rotulo('Elige '+esc(p.n),jug().length<2?'El tema lo pones tú':eq?'Su equipo va el último':'Va en último lugar');const h=cen.querySelector('.ban h1');h.insertAdjacentHTML('afterbegin',av(p.u));h.classList.add('eli');tvFoco(p.u);
  await di(nomv(p.u),'elige_va');const a=await ask({k:'btn',who:[p.u],ti:tr('melige'),o:o.map(t=>tr('t')[t]),secs:10}),x=a[p.u],t=o[x?x.v:Math.floor(Math.random()*4)];
  tvTemas(o,null,t);rotulo(esc(tr('t')[t]),x?'Lo ha elegido '+p.n:'Se acabó el tiempo: decide el azar');fx.zas();chispas(24,950,300,ORO);if(x&&Math.random()<.45)await di('elige_ya');else await sleep(1300);
  const q=pickQ({t}),r=await pregunta(q);await cierra(q,r,anota(r,100,PROPINA))}};
R.temas={async q(){const o=cuatro();music('piensa');tvTemas(o);rotulo(esc(tr('votad')),'Gana la mayoría');await di('temas_va');const a=await ask({k:'btn',who:cont(),ti:tr('mtema'),o:o.map(t=>tr('t')[t]),secs:10});
  const n=o.map((_,i)=>Object.values(a).filter(x=>x.v===i).length),mx=Math.max(...n),g=n.map((x,i)=>x===mx?i:-1).filter(i=>i>=0),t=o[rnd(g)];tvTemas(o,n,t);rotulo(esc(tr('t')[t]),!mx?'Nadie ha votado: decide el azar':g.length>1?'Empate a votos: decide el azar':mx===1?'Gana con un voto':'Gana con '+mx+' votos');fx.zas();chispas(24,950,300,ORO);await sleep(1700);
  const q=pickQ({t}),r=await pregunta(q);await cierra(q,r,anota(r,100,PROPINA))}};
/* ---------- plan de la noche sin ronda de canciones ---------- */
Object.assign(PLAN,{5:[['calenta',40],['robo',40],['elige',40],['dedo',45],['final',100]],
 30:[['calenta',130],['dedo',145],['robo',130],['vf',90],['elige',130],['reves',165],['temas',130],['mayoria',80],['olla',100],['robo',95],['faenas',165],['final',180]],
 50:[['calenta',200],['robo',200],['dedo',205],['vf',140],['elige',190],['reves',225],['temas',190],['mayoria',145],['olla',160],['robo',160],['dedo',160],['apuesta',185],['faenas',225],['final',215]]});
// el mando nuevo no ofrece poner canciones
const urlMando=window.urlMando=()=>{const b=location.href.split(/[?#]/)[0].replace(/[^/]*$/,'')+'mando.html?sala='+S.room+['relay','mq'].map(k=>QS.has(k)?'&'+k+'='+encodeURIComponent(QS.get(k)):'').join('');return b+'#k='+S.key};
qrSvg=function(){const q=qrcode(0,'M');q.addData(urlMando());q.make();return q.createSvgTag({cellSize:4,margin:12,scalable:true})};
Object.assign(window,{platoCabecera:cabecera,platoDesfile:desfile,platoCortina:cortina});
}
