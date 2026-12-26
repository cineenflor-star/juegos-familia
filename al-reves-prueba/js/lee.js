/* Turno de lectura (pedido por Germán el 26/12): primero se lee la pregunta entera; cuando la voz acaba de verdad, salen las
   respuestas, se abre el pulsador y empieza a contar el tiempo. Se carga después de tele.js y antes de plato.js.
   Ningún móvil puede contestar antes: hasta que la voz calla no existe la pregunta a la que responder. */
{const LEE=t=>(.55+.06*t.length)*1000;// lo que tarda la voz en leer un texto, por si no hay sonido
// espera al final real del audio. Si el sonido se atasca, un reloj de reserva (que respeta la pausa) deja seguir
async function finVoz(d,my,est){const f=FLOW,s=A.cur;if(d&&s&&A.tk===my){await Promise.race([new Promise(r=>s.addEventListener('ended',r)),sleep(d*1000+900)]);if(A.cur===s)A.cur=null;if(f!==FLOW)return gone();await sleep(90+Math.min(300,(A.ctx&&A.ctx.outputLatency||0)*1000))}else if(!d)await sleep(est);if(f!==FLOW)return gone()}
habla=async function(k,t){const f=FLOW;vStop();const my=A.tk;globo(t);if(VEL>1.5){await sleep(LEE(t));return A.tk===my}
  duck(true);const d=await vPlay(k,my);if(f!==FLOW)return gone();if(A.tk!==my)return false;await finVoz(d,my,900+t.length*62);if(my!==A.tk)return false;duck(false);return true};
/* quién está hablando: nada se puede contestar mientras quede una frase a medias */
const voces=new Set(),apunta=p=>{const x={f:FLOW,p};voces.add(x);const fin=()=>voces.delete(x);x.p=p.then(fin,fin);return p};
const hablando=()=>{voces.forEach(x=>x.f!==FLOW&&voces.delete(x));return[...voces]};
const h0=habla;habla=(k,t)=>apunta(h0(k,t));
di=(...ks)=>apunta((async()=>{for(const k of ks){const l=linea(k);if(l&&await h0(...l)===false)return}if(ks.length)globo('')})());
{const a0=ask;ask=function(o){const f=FLOW;if(o.mecha||fuse||!hablando().length)return a0(o);if(Object.keys(ultimo).length){ultimo={};pushState(1)}
  return(async()=>{for(let l;(l=hablando()).length;)await Promise.all(l.map(x=>x.p));if(f!==FLOW)return gone();return a0(o)})()}}
/* lee una pregunta en voz alta, con las respuestas todavía guardadas */
const lee=window.leePregunta=async(q,o)=>{o=o||{};const f=FLOW;for(let l;(l=hablando()).length;)await Promise.all(l.map(x=>x.p));if(f!==FLOW)return gone();ultimo={};S.msg={k:'lee'};pushState(1);music('piensa');tvQ(q,{op:false,...o});
  if(o.muda)await sleep(1500);else if(!A.ctx||VEL>1.5)await sleep(LEE(q.q));else{vStop();const my=A.tk;duck(true);const d=await vPlay(o.voz||q.id,my);if(f!==FLOW)return gone();await finVoz(d,my,LEE(q.q)*1.3);if(A.tk===my)duck(false)}
  S.msg=null};
pregunta=async function(q,o){o=o||{};await lee(q,o);tvQ(q,{op:true,...o});cen.classList.add('abre');fx.pum&&fx.pum();
  // el tiempo ya no incluye la lectura en voz alta
  const s=o.secs||secsQ(q),secs=o.muda?s:Math.max(9,Math.round(s-3-q.q.length/22));
  const a=await ask({k:'op',who:cont(o.sin),ti:tr('t')[q.t]||'',tx:o.txm||q.q,o:q.o,hide:o.sinayuda?null:q.hide,okI:o.falla?(q.ok+1)%q.o.length:q.ok,secs,lee:o.muda?null:1500,fx:o.fx,md:o.md,cont:1});
  if(A.cur)vStop();const r={a,ok:[],ko:[],no:[]};porHora(a).forEach(u=>{if(P(u))(((a[u].v===q.ok)!==!!o.falla)?r.ok:r.ko).push(u)});cont(o.sin).forEach(u=>{if(!a[u])r.no.push(u)});return r};
/* pulsador: se abre al acabar de leer, y tras un fallo, cuando el presentador deja de hablar */
{const color=R.dedo.q;R.dedo.q=async function(){if(S.puls==='color')return color();const q=pickQ(),r={a:{},ok:[],ko:[],no:[]},d={};let vis=false;await lee(q);
  for(let k=0;k<3;k++){const quien=cont().filter(u=>!r.ko.includes(u));if(!quien.length)break;
    const v=ask({k:'buzz',who:cont(),x:r.ko.slice(),ti:tr('t')[q.t],tx:q.q,o:vis?q.o:null,first:true,secs:10});if(!vis){fx.pum&&fx.pum();tvAntes('¡Ya podéis pulsar!')}const a=await v;
    const l=porHora(a).filter(u=>P(u));if(!l.length)break;const u=l[0];vStop();fx.dedo();music('prisa');vis=true;tvQ(q,{op:true,quien:u});cen.classList.add('abre');tvAntes(antes(a,l));
    if(Math.random()<.4||k)di(nomv(u));else di(nomv(u),'pulsa');
    const b=await ask({k:'op',who:[u],ti:tr('t')[q.t],tx:q.q,o:q.o,hide:q.hide,okI:q.ok,secs:9,lee:900});const x=b[u];const w=P(u)?u:null;if(!w)continue;
    if(x&&x.v===q.ok){r.ok.push(u);d[u]=pts(u,150);P(u).ok++;P(u).ra++;P(u).rm=0;break}
    r.ko.push(u);d[u]=(d[u]||0)+pts(u,-50);P(u).ra=0;P(u).rm++;ultimo={[u]:[0,d[u],'']};save();fx.mal();tvMal(u,x?x.v:null);pushState(1);
    await di(x?(Math.random()<.5?'mal_buzz':'m_'+P(u).c):'tarde_buzz');if(cont().some(z=>!r.ko.includes(z))&&k<2){await di('rebote');tvQ(q,{op:true,malas:Object.values(b).map(z=>z.v)});music('piensa')}}
  cont().forEach(u=>{if(d[u]==null)d[u]=0;if(!r.ok.includes(u)&&!r.ko.includes(u))r.no.push(u)});
  await cierra(q,r,d,{callado:true});
  if(r.ok.length){tvFoco(r.ok[0]);await di(Math.random()<.5?'bien_buzz':'b_'+P(r.ok[0]).c)}else await di(r.ko.length?'ninguno':'nadie_pulsa');await sleep(600)}}
/* las voces de la próxima pregunta se piden en cuanto se elige, para que no haya hueco */
{const t0=toma;toma=function(l,f){const q=t0(l,f);if(A.ctx&&q&&q.id)try{vLoad(q.id)}catch(e){}return q}}
}
/* Volumen (pedido por Germán el 26/12, jugando): la música calla del todo cuando habla el presentador, suena muy bajita durante las
   preguntas y vuelve a su sitio en las transiciones. Se mira a cada paso qué toca y solo se mueve el mando cuando cambia. */
{const PREG=.06,TRANS=.34;let voz=null,pide=false,fue=0,puesto=0,nivel=-1,ctx=null;const vivas=new Set();
 const va=(n,v,s)=>n&&n.gain.setTargetAtTime(v,A.ctx.currentTime,s),habla2=()=>!!voz&&A.cur===voz;
 const enPreg=()=>/^(piensa|prisa)$/.test(A.mode)&&!(!cur&&cen.querySelector('.gp'));
 const ajusta=()=>{if(!A.ctx||!A.mus)return;const h=pide||habla2(),v=!A.mOn||h||Date.now()-fue<350?0:enPreg()?PREG:TRANS;if(v!==nivel||ctx!==A.ctx){const sube=v>nivel&&ctx===A.ctx;nivel=v;ctx=A.ctx;puesto=Date.now();va(A.mus,v,sube?.12:.04)}
  // si el mando se hubiera quedado a medias, se coloca a mano
  else if(Date.now()-puesto>1800&&Math.abs(A.mus.gain.value-v)>.02){puesto=Date.now();A.mus.gain.cancelScheduledValues(0);A.mus.gain.value=v}};
 duck=function(on){if(!A.ctx)return;if(!on&&(pide||voz))fue=Date.now();pide=!!on;if(!on&&!habla2()){voz=null;va(A.sfx,.75,.02)}ajusta()};
 const v0=vPlay;vPlay=async function(k,my){const d=await v0(k,my),s=A.cur;if(!d||!s||my!==A.tk)return d;voz=s;ajusta();va(A.voz,1.6,.005);va(A.sfx,.22,.05);
  let ya=0;const fin=()=>{if(!ya){ya=1;if(voz===s){fue=Date.now();voz=null;duck(false)}}};s.addEventListener('ended',fin);const c=A.ctx,t=c.currentTime+d*1.3+1,mira=()=>{if(!ya)A.ctx!==c||c.currentTime>t?fin():setTimeout(mira,500)};mira();return d};
 setInterval(ajusta,60);
 // las melodías de cabecera, ronda y final también son música: obedecen a la M
 const MEL={cabecera:.8,ronda:.8,robo:.8,gana:.8,suspense:.5,epicain:.8,epicafin:.8},r0=rafaga;
 rafaga=async function(n,vol,sino){if(!MEL[n])return r0(n,vol,sino);if(!A.ctx||!A.mOn)return;const c=A.ctx,b=await Promise.race([busca(n),new Promise(r=>setTimeout(r,150,null))]);if(!b||c!==A.ctx||!A.mOn){if(sino&&A.mOn)sino();return}
  const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=vol*MEL[n];s.connect(g);g.connect(A.sfx);s.start();vivas.add(s);s.addEventListener('ended',()=>vivas.delete(s))};
 // hoy se guardó apagada a la fuerza: vuelve encendida una vez y desde ahí manda la M (o el menú)
 if(!store.get('tar-mus3')){store.set('tar-mus3',1);store.set('tar-mus',true);A.mOn=true}
 const rot=document.createElement('div');rot.style.cssText='position:fixed;left:50%;bottom:40px;transform:translateX(-50%);z-index:9999;font:700 26px Figtree,sans-serif;color:#14272b;background:#ffd45e;padding:8px 22px;border-radius:24px;pointer-events:none;opacity:0;transition:opacity .2s';document.body.appendChild(rot);
 let on=A.mOn,q=0;setInterval(()=>{if(on===A.mOn)return;on=A.mOn;if(!on){vivas.forEach(s=>{try{s.stop()}catch(e){}});vivas.clear()}rot.textContent=on?'Música encendida':'Música apagada';rot.style.opacity=1;clearTimeout(q);q=setTimeout(()=>rot.style.opacity=0,1600)},100)}
/* Una sola pestaña con sonido: al abrir el concurso en otra (sea nueva.html o mejorada.html), esta se queda muda y se retira.
   Antes la vieja decía «abierto en otra ventana» pero su música seguía. Va por localStorage directo, sin el prefijo de cada página. */
if(window.BroadcastChannel){let fuera=false;const YO='tar-tele-viva',calla2=()=>{if(fuera)return;fuera=true;const c=A.ctx;A.ctx=null;A.cur=null;audioInit=()=>{};if(c)try{c.close()}catch(e){}
  if(S){try{cut()}catch(e){}S=null;try{NET.list.forEach(c=>{if(c.ws){c.ws.onclose=null;c.ws.close()}c.up=false});NET.topic=null}catch(e){}}
  document.body.innerHTML='<div style="display:grid;place-content:center;height:100vh;text-align:center;font-size:40px">El concurso está abierto en otra pestaña.<br>Ya puedes cerrar esta.</div>'};
 addEventListener('storage',e=>{if(e.key===YO&&e.newValue)calla2()});try{localStorage[YO]=Date.now()+'-'+Math.random()}catch(e){}}
