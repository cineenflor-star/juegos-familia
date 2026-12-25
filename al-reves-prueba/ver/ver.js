/* Vista previa para verlo todo desde un solo móvil: la tele y el pulsador son los de verdad; los demás jugadores son simulados. */
const LINEAS=[['Saludo',['hola','hola2','hola3','lobby','hola_solo']],['Explica cada ronda',['r_calenta','r_dedo','r_robo','r_dj','r_reves','r_mayoria','r_olla','r_faenas','r_apuesta','r_temas','r_vf','r_final']],
  ['Normas de «al revés»',['v_falla','v_boca','v_letras','v_lento']],['Cuando aciertan',['bien_rapido','bien_buzz','algunos','todos','uno_solo','racha']],['Cuando fallan',['mal_buzz','ninguno','tarde_buzz','racha_mala','uno_falla']],
  ['Chistes sueltos',['chiste']],['Robos, olla y faenas',['roba_elige','robado','olla_va','olla_pasa','olla_boom','faena_elige','faena_mucha']],['Clasificación',['tabla','lider','ultimo','sube','empate']],['Final y despedida',['final_doble','meta','gana','adios']],['Pausas e imprevistos',['pausa','seguimos','r_dj_no','error']]];
const NOM=['Marta','Pepe','Lucía','Abuelo','Quim'],EXTRA=['Rosa','Jordi','Laia','Toni','Aina','Biel','Carme','Nil','Maria'],YO='yo';
const RON=['calenta','dedo','robo','reves','olla','faenas','dj','mayoria','temas','vf','apuesta','final'];
let pan='pre',sonando=null,verPj='vaca',quePon=null;
window.verPj=verPj;
/* ---------- escala de la tele dentro de su hueco ---------- */
const encaja=()=>{const c=$('#caja'),k=Math.min(c.clientWidth/1600,c.clientHeight/900)||.2;$('#esc').style.transform='scale('+k+') translate(-50%,-50%)';
  // el pulsador se encoge lo justo para que quepa entero
  const m=$('#cm'),e=Math.max(.4,Math.min(.6,m.clientHeight/480)),f=$('#mov').style;f.width=f.height=100/e+'%';f.transform='scale('+e+')'};
addEventListener('resize',()=>{encaja();setTimeout(encaja,300)});new ResizeObserver(encaja).observe($('#cm'));
$('#grande').onclick=e=>{e.stopPropagation();$('#grande').textContent=document.body.classList.toggle('gr')?'✕':'⤢';encaja()};
// lo que dice el presentador, también en letra grande debajo de la tele
new MutationObserver(()=>{const t=globoE.classList.contains('on')?globoE.textContent:'';if($('#sub').textContent!==t)$('#sub').textContent=t}).observe(globoE,{childList:true,characterData:true,subtree:true,attributes:true});
/* ---------- presentador ---------- */
presenPon($('#gran'));
const GL=()=>GUION[LG.l]||GUION.es;
async function dice(k,t,fin){cut();sonando=k;marcaF();if(pan==='pre'){$('#boca').textContent=t;$('#boca').classList.toggle('largo',t.length>130)}await habla(k,t);if(sonando===k){sonando=null;marcaF();if(fin)fin()}}
// voces candidatas: la misma presentación con cada una, para compararlas con la de ahora
const PRUEBA={es:'¡Buenas noches! Soy Don Cencerro. Colgué veinte años del cuello de una vaca, Paquita. Ella me dejó por un triángulo. ¡Y ahora me toca aguantaros a vosotros! ¡No! Pero lo has dicho con una elegancia...',ca:"Bona nit! Soc el senyor Esquellot. Vaig penjar vint anys del coll d'una vaca, la Paquita. Em va deixar per un triangle! I ara em toca aguantar-vos a vosaltres. No! Però ho has dit amb una elegància..."};
const VOCES={es:[['../muestra/es1','Voz 1 · Maestro de circo'],['../muestra/es2','Voz 2 · Gamberro'],['../muestra/es3','Voz 3 · Abuelo guasón'],['hola2_0','La de ahora']],ca:[['../muestra/ca1','Veu 1 · Showman'],['../muestra/ca2','Veu 2 · Jove'],['hola2_0',"La d'ara"]]};
const marcaF=()=>document.querySelectorAll('#frases button').forEach(b=>b.classList.toggle('on',b.dataset.k===sonando));
function frases(){const G=GL(),q=DATOS.q.filter((_,i)=>i%44===7).map(x=>[x.id,(x[LG.l]||x.es).q]);
  const bl=(t,l)=>'<h3>'+esc(t)+'</h3>'+l.map(([k,x])=>'<button data-k="'+esc(k)+'">'+esc(x)+'</button>').join('');
  const v='<h3>'+(LG.l==='ca'?'Tria la veu':'Elige la voz')+'</h3><div class="voces">'+VOCES[LG.l].map(([k,n])=>'<button data-k="'+k+'" data-t="'+esc(k==='hola2_0'?G.hola2[0]:PRUEBA[LG.l])+'">'+n+'</button>').join('')+'</div>';
  $('#frases').innerHTML=v+LINEAS.map(([t,ks])=>bl(t,ks.flatMap(k=>(G[k]||[]).map((x,i)=>[k+'_'+i,x])))).join('')+bl('Leyendo preguntas',q);
  $('#frases').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(sonando===b.dataset.k){cut();sonando=null;marcaF();return}dice(b.dataset.k,b.dataset.t||b.textContent)})}
(function mueve(){const lv=A.ctx?vLevel():0,t=Date.now();const i=$('#ficha img');if(i&&i.offsetParent)i.style.transform='rotate('+(Math.sin(t/500)*2).toFixed(2)+'deg) translateY('+(-lv*14).toFixed(1)+'px)';requestAnimationFrame(mueve)})();
/* ---------- personajes ---------- */
function personajes(){const G=GL();$('#todos').innerHTML=CH.map(c=>'<button data-c="'+c+'"'+(c===verPj?' class="on"':'')+'><img src="img/s/'+c+'.webp" alt="">'+esc(cn(c))+'</button>').join('');$('#todos').querySelectorAll('button').forEach(b=>b.onclick=()=>{ficha(b.dataset.c);dice('n_'+b.dataset.c+'_0',G['n_'+b.dataset.c][0])});ficha(verPj)}
function ficha(c){const G=GL();verPj=window.verPj=c;document.querySelectorAll('#todos button').forEach(b=>b.classList.toggle('on',b.dataset.c===c));
  $('#ficha').innerHTML='<img src="img/c/'+c+'.webp" alt=""><div><h2>'+esc(cn(c))+'</h2><p id="fd"></p><button data-l="b_">Si acierta</button><button data-l="m_">Si falla</button></div>';
  $('#ficha').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.l+c,t=G[k][0];$('#fd').textContent=t;dice(k+'_0',t)})}
/* ---------- rondas, con la tele y el pulsador de verdad ---------- */
const jugador=(u,n,c,i)=>({u,n,c,p:0,tm:i%2,ok:0,ra:0,rm:0});
function gente(mas){const l=shuffle(CH.filter(c=>c!==verPj)),n=NOM.concat(mas?EXTRA:[]);S.pl=[jugador(YO,LG.l==='ca'?'Tu':'Tú',verPj,0)].concat(n.map((x,i)=>jugador('v'+i,x,l[i],i+1)));late()}
const late=()=>S&&S.pl.forEach(p=>seenAt[p.u]=Date.now());setInterval(late,1000);
const puntos=()=>S.pl.forEach((p,i)=>p.p=[650,900,750,400,550,200][i%6]+(i>5?i*30:0));
let atendida=null;
setInterval(()=>{const c=cur;if(!S||!c||c.fin||c.id===atendida)return;atendida=c.id;const f=FLOW;
  elegibles(c).filter(u=>u!==YO&&u!==BOT).forEach(u=>{let v,ms=2500+Math.random()*6500;const solo=c.who&&c.who.length===1;
    if(c.k==='op'){v=c.okI!=null&&Math.random()<.6?c.okI:Math.floor(Math.random()*c.o.length);if(solo)ms=1800+Math.random()*2200;if(c.sp)ms=c.sp.t0-c.t0+c.sp.st*(c.sp.ord.indexOf(v)+.5)}
    else if(c.k==='buzz'){if(Math.random()<.6)return;v=1;ms=6000+Math.random()*4000}
    else if(c.k==='pick'){const o=c.o.filter(x=>x!==u&&(!c.nomio||rival(u,x)));if(!o.length)return;v=rnd(o);ms=solo?1500+Math.random()*1200:2000+Math.random()*4500}
    else if(c.k==='btn'){v=Math.floor(Math.random()*c.o.length);ms=1500+Math.random()*4000}
    else return;
    sleep(ms).then(()=>{if(f===FLOW&&cur&&cur.id===c.id)responde(u,c.id,v,Date.now(),Date.now())})})},120);
function limpiaTele(){cut();$('#stage').classList.remove('sala','boca');S.msg=null;ultimo={};S.pos=null;S.finfin=S.ultq=0;S.gan=null;S.prev=null;S.rv=null;sigJ='';globo('')}
async function ronda(r){limpiaTele();const f=FLOW;gente();puntos();S.sc='juego';S.modo='ind';S.hola=1;S.pl[0].dj=r==='dj';S.dur=RON.slice(0,8).concat('final').includes(r)?30:50;
  const l=PLAN[S.dur];S.plan=l.map(([x,s])=>({r:x,s}));S.ri=Math.max(0,S.plan.findIndex(x=>x.r===r));S.ini=S.qi=S.rs=S.tt=0;
  S.msg={k:'ronda',r};pushState(1);tvJugadores();music('tabla');tvRonda(r);fx.zas();await sleep(500);await di('r_'+r);await sleep(900);S.ini=1;S.rs=0;S.msg=null;pushState(1);
  if(r==='final'){S.plan[S.ri].s=110;while(!S.finfin)await R.final.q();await finPartida();return}
  const n={olla:1,dj:1,faenas:2,mayoria:2,robo:2}[r]||3;for(let k=0;k<n&&S.qi<90;k++)await R[r].q();
  await tabla();if(f===FLOW){music('off');tvMsg('Fin de la muestra','Elige otra ronda debajo');const b=cen.querySelector('.tpo');if(b)b.remove()}}
const FIJAS={
  sala(){limpiaTele();gente(1);S.sc='lobby';music('sala');tvLobby();pushState(1);di('lobby')},
  tabla(){limpiaTele();gente(1);puntos();S.sc='juego';S.plan=PLAN[30].map(([r,s])=>({r,s}));S.ri=3;S.ini=1;tvJugadores();S.prev={};rank().reverse().forEach((p,i)=>S.prev[p.u]=i);pushState(1);tabla()},
  equipos(){limpiaTele();gente(1);puntos();S.modo='eq';S.neq=3;S.pl.forEach((p,i)=>p.tm=i%3);S.sc='juego';S.plan=PLAN[30].map(([r,s])=>({r,s}));S.ri=3;S.ini=1;tvJugadores();pushState(1);tabla()},
  podio(){limpiaTele();gente(1);puntos();S.modo='ind';S.plan=PLAN[30].map(([r,s])=>({r,s}));S.pos={};S.pl.forEach((p,i)=>S.pos[p.u]=i?Math.min(98,20+i*5):101);tvJugadores();finPartida()},
  entera(){limpiaTele();gente();S.sc='lobby';S.modo='ind';S.dur=5;S.pl[0].dj=true;S.hola=0;S.us=[];empieza()}};
const NF={sala:'Sala de espera',tabla:'Clasificación',equipos:'Por equipos',podio:'Podio',entera:'Partida de 6 min'};
function pon(k){quePon=k;document.querySelectorAll('#chips [data-r]').forEach(b=>{b.classList.toggle('on',b.dataset.r===k);if(b.dataset.r===k)$('#chips').scrollLeft=b.offsetLeft-70});Promise.resolve((FIJAS[k]||(()=>ronda(k)))()).catch(e=>console.error(e))}
function chips(){const P3=['todo','color','rojo'];$('#chips').innerHTML='<button id="pul"></button>'+['entera'].concat(RON,['sala','tabla','equipos','podio']).map(k=>'<button data-r="'+k+'"'+(k===quePon?' class="on"':'')+'>'+esc(NF[k]||tr('r')[k])+'</button>').join('');
  const p=$('#pul'),t=()=>p.textContent='🔴 '+tr('p_'+S.puls)+' ⟳';t();p.onclick=()=>{S.puls=P3[(P3.indexOf(S.puls)+1)%3];t();if(quePon)pon(quePon)};
  $('#chips').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>pon(b.dataset.r))}
/* ---------- navegación ---------- */
function abre(p){pan=p;cut();sonando=null;music('off');document.querySelectorAll('.pan').forEach(e=>e.classList.toggle('on',e.id===p));document.querySelectorAll('#nav [data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===p));
  if(p==='pre')frases();if(p==='per')personajes();if(p==='ron'){encaja();chips();$('#mov').src='ver/movil.html?sala=ver&t='+Date.now();pon(quePon||'calenta')}}
document.querySelectorAll('#nav [data-p]').forEach(b=>b.onclick=()=>abre(b.dataset.p));
$('#len').onclick=()=>{LG.l=S.lang=LG.l==='es'?'ca':'es';document.documentElement.lang=LG.l;$('#len').textContent=LG.l==='es'?'Castellano':'Català';$('#boca').textContent='';abre(pan)};
$('#lg').innerHTML=LOGO;
$('#ya').onclick=async()=>{try{navigator.audioSession.type='playback'}catch(e){}// en iPhone suena aunque esté en silencio
  audioInit();$('#tapa').remove();S=nuevaS({room:'ver',key:null});S.us=[];await conecta();gente();abre('pre');const G=GL();dice('hola_0',G.hola[0],()=>dice('hola2_0',G.hola2[0]))};
// al salir se corta lo que estuviera diciendo; al volver, el sonido lo recupera js/sonido.js
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&S&&pan!=='ron'){cut();sonando=null;marcaF()}});
