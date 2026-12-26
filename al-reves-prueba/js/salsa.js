/* Versión mejorada, 4.ª parte: qué ha marcado cada uno, robos, castigos y faenas que se ven, premios de guasa y «La familia opina» con dos votos. */
{const env=(n,f)=>{const g=window[n];window[n]=function(...a){const r=g.apply(this,a);try{f(...a)}catch(e){console.error(e)}return r}};
const est=u=>{S.est=S.est||{};return S.est[u]=S.est[u]||{t:0,n:0,ok:0,ko:0,no:0,rob:0,vic:0,fae:0}};
/* ---------- quién ha marcado qué ---------- */
function marcas(a){const g=cen.querySelector('.ops');if(!g||!a)return;g.querySelectorAll('.mq').forEach(e=>e.remove());const op=[...g.querySelectorAll('.op')];g.style.position='relative';
  op.forEach((e,i)=>{const l=porHora(a).filter(u=>P(u)&&a[u].v===i);if(!l.length)return;const m=document.createElement('div');m.className='mq'+(l.length>7?' mu2':'')+(op.length<3?' an':'');m.style.cssText='left:'+e.offsetLeft+'px;width:'+e.offsetWidth+'px;top:'+(e.offsetTop+e.offsetHeight)+'px';m.innerHTML=l.map((u,k)=>'<span style="animation-delay:'+(.25+k*.07)+'s"><img src="img/s/'+esc(P(u).c)+'.webp" alt="'+esc(P(u).n)+'"></span>').join('');g.append(m)})}
env('tvSol',(q,r)=>{if(jug().length>1)marcas(r&&r.a)});
/* ---------- cuentas para los premios ---------- */
let t0=0;env('tvPregunta',c=>{if(c.k==='op')t0=c.sp?c.sp.t0:c.t0});
env('resultado',r=>{if(!S||!r||!r.a)return;for(const k of ['ok','ko','no'])(r[k]||[]).forEach(u=>{if(P(u))est(u)[k]++});Object.keys(r.a).forEach(u=>{const s=(r.a[u].at-t0)/1000*VEL;if(P(u)&&s>0&&s<40&&typeof r.a[u].v==='number'){est(u).t+=s;est(u).n++}})});
env('empieza',()=>{if(S)S.est={}});
/* ---------- robo: entra de puntillas, agarra el botín y sale corriendo ---------- */
env('tvRobo',(a,b,n)=>{if(b){est(a).rob++;est(b).vic++}const bx=cen.querySelector('.ban');if(!bx)return;
  bx.innerHTML='<div class="atraco'+(b?'':' solo')+'">'+(b?'<div class="vi">'+img(P(b).c)+'<i>😱</i></div>':'<div class="vi cofre"><i>🏦</i></div>')+'<div class="la">'+img(P(a).c)+'<b>💰</b></div><div class="mon">'+Array.from({length:10},(_,i)=>'<i style="--x:'+(Math.random()*500-250|0)+'px;--y:'+(-80-Math.random()*220|0)+'px;animation-delay:'+(1.02+i*.03)+'s">🪙</i>').join('')+'</div></div><p>'+esc(b?tr('robo',{a:P(a).n,b:P(b).n,n}):P(a).n+' +'+n)+'</p>'});
/* ---------- castigo: a quien pierde puntos le cae algo encima ---------- */
env('deltas',(r,d)=>{Object.keys(d||{}).forEach(u=>{const e=jE(u);if(!e||!(d[u]<0)||e.querySelector('.cae'))return;const g=document.createElement('span');g.className='cae';g.textContent=rnd(['🍅','🥧','🥚','🧦','🪣','🐟']);e.append(g);setTimeout(()=>g.remove(),2600)})});
/* ---------- faenas en grande: el ataque vuela hasta su víctima ---------- */
const IC={niebla:'🌫️',terremoto:'🌋',siesta:'😴',vocales:'✂️'};
tvFaenas=function(l){l.forEach(([a,b])=>{est(b).fae++});if(!l.length)return pone(ban('Qué educados','Nadie ha hecho ninguna faena.'));const n=l.length,c=n<4?1:n<9?2:3;
  pone('<div class="fas c'+c+'">'+l.map(([a,b,f],i)=>'<div class="fa" style="--t:'+(i*.22)+'s"><span class="q">'+img(P(a).c)+'<b>'+esc(P(a).n)+'</b></span><em>'+IC[f]+'</em><small>'+esc(tr('f')[f][0])+'</small><span class="q z">'+img(P(b).c)+'<b>'+esc(P(b).n)+'</b></span></div>').join('')+'</div>',{ancho:1})};
/* ---------- la familia opina: hacen falta dos votos ---------- */
R.mayoria.q=async function(){const m=toma(DATOS.ma),t=tx(m).q,o=jug().map(p=>p.u);music('piensa');tvMsg(t,tr('mvota'));habla(m.id,t).then(()=>globo(''));const a=await ask({k:'pick',who:cont(),ti:tr('mvota'),tx:t,o,secs:17});
  const n={};Object.values(a).forEach(x=>n[x.v]=(n[x.v]||0)+1);const mx=Math.max(0,...Object.values(n)),vale=mx>=(o.length>2?2:1),top=vale?Object.keys(n).filter(u=>n[u]===mx&&P(u)):[],r={a,ok:[],ko:[],no:[]},d={};
  cont().forEach(u=>{if(!a[u])r.no.push(u);else(top.includes(a[u].v)?r.ok:r.ko).push(u);d[u]=0});r.ok.forEach(u=>d[u]+=pts(u,100));top.forEach(u=>{if(d[u]!=null)d[u]+=pts(u,50)});
  resultado(vale?r:{ok:[],ko:[],no:Object.keys(d)},d);S.qi++;save();pushState(1);music('off');fx.redoble();await sleep(1000);
  if(!vale){tvMsg('Aquí nadie se pone de acuerdo','Hacen falta dos votos iguales. Nadie suma.');fx.mal();await sleep(3200);return}
  tvVotos(t,n,top,d);if(top.length){fx.gana();await sleep(900);if(top.length===1)await di(nomv(top[0]),'mayoria_gana');else await di('mayoria_gana')}await sleep(1500)};
/* ---------- premios que nadie ha pedido ---------- */
function premios(){const E=S.est||{},l=jug().filter(p=>p.u!==BOT&&E[p.u]).map(p=>({p,...E[p.u],m:E[p.u].n?E[p.u].t/E[p.u].n:0})),g=meta()[0]||{},gana=x=>g.u!=null?g.u===x.p.u:g.tm===x.p.tm,out=[],ya=new Set();if(!l.length)return out;
  const mejor=(f,min,no)=>{const c=l.filter(x=>!ya.has(x.p.u)&&f(x)>=min&&!(no&&no(x)));return c.sort((a,b)=>f(b)-f(a))[0]},pon=(x,i,t,s)=>{if(x){ya.add(x.p.u);out.push([x.p,i,t,s(x)])}},co=x=>x.toFixed(1).replace('.',',');
  const T=[()=>pon(mejor(x=>x.vic,1),'🏦','Medalla al Mecenas',x=>x.vic>1?'Le han robado '+x.vic+' veces. Hay fundaciones que reparten menos.':'Le han robado y ha seguido sonriendo. O no se ha enterado.'),
   ()=>pon(mejor(x=>x.rob,1),'🧤','Premio Dedos Largos',x=>(x.rob>1?x.rob+' robos':'Un robo')+' esta noche. Antes de irse, que alguien cuente los cubiertos.'),
   ()=>pon(mejor(x=>x.ko,4),'🎯','Premio a la Seguridad en Uno Mismo',x=>x.ko+' fallos, y ni uno con dudas.'),
   ()=>l.length>1&&pon(mejor(x=>x.n>4?x.m:0,3),'🐌','Caracol de Oro',x=>co(x.m)+' segundos de media. Aún está pensando la primera.'),
   ()=>pon(mejor(x=>x.fae,2),'🎁','Premio al Más Querido',x=>'Ha recibido '+x.fae+' faenas. Algo habrá hecho.'),
   ()=>pon(mejor(x=>x.no,3),'👻','Premio a la Presencia',x=>x.no+' preguntas sin contestar. Ha venido en espíritu.'),
   ()=>pon(mejor(x=>x.ok,5,gana),'🧠','Campeonato Moral',x=>x.ok+' aciertos y no ha ganado. Para enmarcarlo. O para llorarlo.'),
   ()=>l.length>1&&pon(mejor(x=>x.n>4&&x.m?20-x.m:0,8),'⚡','Dedo Más Nervioso',x=>co(x.m)+' segundos de media. Leer las respuestas era opcional, por lo visto.')];
  shuffle(T.slice()).forEach(f=>{if(out.length<4)f()});return out}
const fin0=finPartida;finPartida=async function(){const l=premios();if(l.length&&S.sc!=='fin'){music('tabla');globo('');limpiaJ();document.body.classList.remove('oscuro');fx.zas();pone('<div class="prem ini"><h1>Antes del podio…</h1><p>los premios que nadie ha pedido</p></div>',{claro:1,ancho:1});await sleep(2300);
    for(const [p,i,t,s] of l){fx.redoble();pone('<div class="prem"><div class="foc"></div><div class="per">'+img(p.c)+'<i>'+i+'</i></div><div class="tx"><small>'+esc(t)+'</small><h1>'+esc(p.n)+'</h1><p>'+esc(s)+'</p></div></div>',{claro:1,ancho:1});await sleep(900);fx.gana();await sleep(4100)}music('off')}
  return fin0.apply(this,arguments)};
}
