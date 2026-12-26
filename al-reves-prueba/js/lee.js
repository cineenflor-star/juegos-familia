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
/* Cuando habla el presentador, la música se calla del todo y los efectos quedan al fondo; la música vuelve al acabar, no entre frase y frase. */
{let voz=null,tm=0;const va=(n,v,s)=>n&&n.gain.setTargetAtTime(v,A.ctx.currentTime,s),musica=(v,s)=>va(A.mus,A.mOn?v:0,s);
 duck=function(on){if(!A.ctx)return;clearTimeout(tm);if(on||!A.mOn){musica(0,.03);if(on)return}
  if(!voz||A.cur!==voz)va(A.sfx,.75,.02);tm=setTimeout(function f(){if(voz&&A.cur===voz)tm=setTimeout(f,150);else musica(NIVEL[0],.2)},900)};
 const v0=vPlay;vPlay=async function(k,my){const d=await v0(k,my),s=A.cur;if(!d||!s||my!==A.tk)return d;voz=s;duck(true);va(A.voz,1.6,.005);va(A.sfx,.22,.05);
  let ya=0;const fin=()=>{if(!ya){ya=1;if(voz===s){voz=null;duck(false)}}};s.addEventListener('ended',fin);const c=A.ctx,t=c.currentTime+d*1.3+1,mira=()=>{if(!ya)A.ctx!==c||c.currentTime>t?fin():setTimeout(mira,500)};mira();return d}}
/* Germán, en plena partida (26/12): sin música. Va apagada de entrada, también las melodías de cabecera, ronda y final, y no hay forma de encenderla.
   Para recuperarla, quitar este bloque. */
{Object.defineProperty(A,'mOn',{get:()=>false,set(){}});
 const MEL=new Set(['cabecera','ronda','robo','gana','suspense','epicain','epicafin']),r0=rafaga;rafaga=function(n,v,s){if(!A.mOn&&MEL.has(n))return;return r0(n,v,s)};
 const s0=sched;sched=function(){if(A.ctx&&!A.mOn){if(BAN.src){calla(.1);BAN.modo='off'}BAN.n++;BAN.pide='';BAN.espera=0;return}return s0()};
 addEventListener('keydown',e=>{if(e.key&&e.key.toLowerCase()==='m'&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName||'')){e.stopImmediatePropagation()}},true)
 // para saber de un vistazo que no es una copia vieja
 const c=document.createElement('div');c.textContent='Versión sin música';c.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;font:700 20px sans-serif;color:#14272b;background:#ffd45e;padding:6px 16px;border-radius:20px;pointer-events:none';document.body.appendChild(c);const q=setInterval(()=>{if(A.ctx){clearInterval(q);setTimeout(()=>c.remove(),2500)}},300)}
