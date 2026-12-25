/* Mando del móvil. Dibuja lo que dice la tele y devuelve pulsaciones con la hora en que se hicieron. */
const app=$('#app'),SALA=(QS.get('sala')||'').replace(/[^a-z0-9]/gi,''),CLAVE=(location.hash.match(/k=([\w-]+)/)||[])[1];
let yo=store.get('tar-yo')||{};if(yo.sala!==SALA)yo={...yo,sala:SALA,u:rid(10),dj:false,dentro:false};
let st=null,stAt=0,sig='',edita=false,env=null,off=0,muestras=[],arranque=Date.now(),conQ={},tm;
const guarda=()=>store.set('tar-yo',yo);guarda();
const img=(c,k)=>'<img '+(k?'class="'+k+'" ':'')+'src="img/s/'+esc(c)+'.webp" alt="" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{className:\'fal '+(k||'')+'\',textContent:\''+esc(c)[0].toUpperCase()+'\'}))">',LOGO='<div class="logo">1, 2, 3 <i>tot</i> al <b>revés!</b></div>';
const ahora=()=>Date.now()+off,mando=()=>st&&st.pl.map(a=>({u:a[0],n:a[1],c:a[2],tm:a[3],p:a[4],on:a[5],dj:a[6],pk:a[7]}));
const vibra=x=>{try{navigator.vibrate&&navigator.vibrate(x)}catch(e){}};
/* ---------- red ---------- */
function llega(m,arr){
  if(m.t==='hora'){if(m.p!==yo.u)return;const rtt=arr-m.c;if(rtt<0||rtt>8000)return;muestras.push([rtt,m.h-(m.c+rtt/2)]);muestras=muestras.slice(-10);off=muestras.slice().sort((a,b)=>a[0]-b[0])[0][1];return}
  if(m.t==='eres'&&m.p===yo.u){yo.u=m.u;yo.dentro=true;guarda();sig='';pide();return}
  if(m.t==='no'&&m.p===yo.u){aviso(tr(m.k==='lleno'?'mlleno':'motro'),6000);yo.pend=0;return}
  if(m.t!=='st'||(st&&m.n<=st.n))return;
  if(!muestras.length)off=m.now-arr;
  st=m;stAt=Date.now();if(TXT[m.lang]&&LG.l!==m.lang){LG.l=m.lang;document.documentElement.lang=m.lang;sig=''}pinta()}
const pide=()=>send({t:'estado',p:yo.u},1);
const reloj=n=>{for(let i=0;i<n;i++)setTimeout(()=>send({t:'reloj',p:yo.u,c:Date.now()},0),i*250)};
const hola=()=>send({t:'hola',p:yo.u,n:yo.n,c:yo.c,pk:yo.pk?1:0,dj:yo.dj?1:0,tm:yo.tm},1);
function abre(){if(yo.dentro&&(!st||!mando().some(p=>p.u===yo.u)))hola();else pide();reloj(5)}
let avT=0;function aviso(t,ms){$('#aviso').textContent=t||'';clearTimeout(avT);if(ms)avT=setTimeout(()=>$('#aviso').textContent='',ms)}
/* ---------- responder: se repite hasta que la tele confirma ---------- */
function manda(v){const q=st&&st.q;if(!q||env&&env.q===q.id)return;env={q:q.id,v,at:ahora(),n:0};vibra(40);reenvia();sig='';pinta()}
function reenvia(){if(!env||!st||!st.q||st.q.id!==env.q||st.q.done.includes(yo.u))return;send({t:'a',p:yo.u,q:env.q,v:env.v,at:env.at},env.n%6===0?1:0);env.n++;setTimeout(reenvia,env.n<4?500:1200)}
/* ---------- dibujo ---------- */
function pinta(){
  const T=mando(),p=T&&T.find(x=>x.u===yo.u),q=st&&st.q;
  $('#pau').classList.toggle('on',!!(st&&st.pa&&p));$('#pau').textContent=tr('mpausa');
  if(p){const s=T.slice().sort((a,b)=>b.p-a.p).findIndex(x=>x.u===p.u)+1,h=img(p.c)+'<b>'+esc(p.n)+(p.dj?' 🎧':'')+'</b>'+(st.sc==='lobby'?'':'<span>'+esc(tr('mpuesto',{a:s}))+'</span><em>'+p.p+'</em>');if($('#yo').dataset.h!==h){$('#yo').dataset.h=h;$('#yo').innerHTML=h}$('#yo').className=st.eq?'eq'+p.tm:''}else{$('#yo').innerHTML='';$('#yo').dataset.h=''}
  let k,f;
  if(!SALA)k='nosala',f=()=>cent('',tr('escanea'),'');
  else if(!st)k='con'+(Date.now()-arranque>15000),f=()=>cent(LOGO,tr('mconecta'),Date.now()-arranque>15000?tr('mconecta2'):'');
  else if(!p&&yo.dentro&&Date.now()-(yo.t||0)<6000)k='ent',f=()=>cent(LOGO,tr('menviando'),'');
  else if(!p||edita)k='form'+st.pl.map(a=>a[0]+a[2]+(edita?'':a[5])).join()+edita,f=form;
  else if(q){const el=(!q.w||q.w.includes(p.u))&&!(q.x||[]).includes(p.u),ya=q.done.includes(p.u),en=env&&env.q===q.id;
    if(q.pv&&q.pv.suena&&q.pv.u===p.u)k='djc',f=()=>cent(img(p.c,'g'),'🎧',tr('mdjcalla'));
    else if(!el)k='no'+q.id,f=()=>cent(img(p.c,'g'),tr((q.x||[]).includes(p.u)?'mrebote':'mfuera'),tr('mlisto2'));
    else if(ya||en)k='ya'+q.id+ya,f=()=>cent(img(p.c,'g'),tr(ya?'mlisto':'menviando'),tr('mlisto2'));
    else k='q'+q.id,f=()=>control(q,p,T)}
  else if(st.sc==='lobby')k='lob'+JSON.stringify(p)+st.eq+T.some(x=>x.dj),f=()=>lobby(p,T);
  else if(st.sc==='fin')k='fin'+T.map(x=>x.p).join(),f=()=>cent(img(p.c,'g'),tr('mfin'),tr('mlisto2'));
  else if(st.m&&st.m.k==='djfin'&&st.m.u===p.u)k='djfin',f=()=>cent(img(p.c,'g'),tr('mdjfin'),st.ul&&st.ul[p.u]?'+'+st.ul[p.u][1]:'');
  else if(st.ul&&st.ul[p.u]){const u=st.ul[p.u];k='r'+u.join()+st.m,f=()=>{const t=u[0]===1?'mbien':u[0]===0?'mmal':'mcero';app.innerHTML='<div class="cent">'+img(p.c,'g')+'<div class="res '+(u[0]===1?'b':u[0]===0?'m':'')+'">'+esc(tr(t))+'</div><div class="punt">'+(u[1]>0?'+':'')+(u[1]||'')+'</div>'+(u[2]?'<p>'+esc(tr('correcta'))+': <b>'+esc(u[2])+'</b></p>':'')+'</div>';if(u[0]===1)vibra([60,60,60])}}
  else k='mira'+(st.m?st.m.k+st.m.r:''),f=()=>cent(img(p.c,'g'),st.m&&st.m.k==='ronda'?tr('r')[st.m.r]:tr('mlisto2'),st.m&&st.m.k==='ronda'?tr('rr')[st.m.r]:'');
  if(k!==sig){sig=k;clearInterval(tm);app.scrollTop=0;f()}}
const cent=(h,t,s)=>{app.innerHTML='<div class="cent">'+(h||'')+'<h1>'+esc(t)+'</h1>'+(s?'<p>'+esc(s)+'</p>':'')+'</div>'};
function form(){const T=mando(),mio=T.find(x=>x.u===yo.u),ocup=new Set(T.filter(x=>x.u!==yo.u).map(x=>x.c)),foco=document.activeElement&&document.activeElement.id==='nom',val=foco||$('#nom')?$('#nom').value:(yo.n||'');
  if(!yo.c||ocup.has(yo.c))yo.c=rnd(CH.filter(c=>!ocup.has(c)));const viejos=mio?[]:T.filter(x=>!x.on&&x.c!=='presen');
  app.innerHTML=(mio?'':LOGO)+(viejos.length?'<div class="pre">'+esc(tr('mya'))+'</div><div class="lista">'+viejos.map(v=>'<button data-v="'+esc(v.u)+'">'+img(v.c)+esc(v.n)+'</button>').join('')+'</div>':'')
   +'<label class="pre" style="text-align:left" for="nom">'+esc(tr('mnombre'))+'</label><input type="text" id="nom" maxlength="12" autocomplete="off" value="'+esc(val)+'"><button class="gordo" id="ent">'+esc(tr('mentrar'))+'</button><div class="pre" style="text-align:left">'+esc(tr('mpers'))+'</div><div class="pj">'+CH.map(c=>'<button data-c="'+c+'" class="'+(c===yo.c?'on':'')+'"'+(ocup.has(c)?' disabled':'')+'>'+img(c)+esc(cn(c))+'</button>').join('')+'</div>'
   +'<button class="tog'+(yo.pk?' on':'')+'" id="pk"><span>'+esc(tr('mpeque'))+'<small>'+esc(tr('mpeque2'))+'</small></span><i></i></button>';
  const n=$('#nom');if(foco){n.focus();n.setSelectionRange(val.length,val.length)}n.oninput=()=>{yo.n=n.value;guarda()};n.onkeydown=e=>{if(e.key==='Enter')$('#ent').click()};
  app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{yo.c=b.dataset.c;guarda();app.querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on',x===b))});
  app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>send({t:'soy',p:yo.u,v:b.dataset.v},1));
  $('#pk').onclick=()=>{yo.pk=!yo.pk;guarda();$('#pk').classList.toggle('on',yo.pk)};
  $('#ent').onclick=()=>{yo.n=n.value;yo.dentro=true;yo.t=Date.now();edita=false;guarda();hola();n.blur();sig='';pinta();[800,2000,3500].forEach(t=>setTimeout(()=>{if(!st||!mando().some(p=>p.u===yo.u&&p.c))hola()},t))}}
function lobby(p,T){const otro=T.find(x=>x.dj&&x.u!==p.u);app.innerHTML='<div class="cent">'+img(p.c,'g')+'<h1>'+esc(tr('mespera'))+'</h1><p>'+esc(tr('mespera2'))+'</p>'+(st.eq?'<div class="eqb">'+Array.from({length:st.eq},(_,i)=>'<button class="eq'+i+(p.tm===i?' on':'')+'" data-t="'+i+'">'+esc(tr('equipos')[i])+'</button>').join('')+'</div>':'')+(otro?'':'<button class="tog'+(p.dj?' on':'')+'" id="dj"><span>🎧 '+esc(tr('mdj'))+'<small>'+esc(tr('mdj2'))+'</small></span><i></i></button>')+'<button class="gordo g" id="ed">'+esc(tr('mcambiar'))+'</button></div>';
  app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{yo.tm=+b.dataset.t;hola()});if($('#dj'))$('#dj').onclick=()=>{yo.dj=!p.dj;guarda();yo.tm=p.tm;hola()};$('#ed').onclick=()=>{edita=true;yo.tm=p.tm;pinta()}}
const tBar='<div class="tpo"><b></b></div>';
function barra(q){const b=app.querySelector('.tpo b');clearInterval(tm);const f=()=>{if(st&&st.q&&st.q.id===q.id)q=st.q;if(b)b.style.transform='scaleX('+Math.max(0,Math.min(1,(q.t1-ahora())/(q.t1-q.t0)))+')';luzt(q)};f();tm=setInterval(f,80)}
const luz=(sp,t)=>t<sp.t0?null:sp.ord[Math.floor((t-sp.t0)/sp.st)%sp.ord.length];let luzN=null;
function luzt(q){if(!q.sp)return;const e=$('#luz');if(!e)return;let l=luz(q.sp,ahora());if(q.hide&&q.hide[yo.u]===l)l=null;if(l===luzN&&e.dataset.k)return;luzN=l;e.dataset.k=1;e.className='luzt '+(l==null?'':'o'+l);e.textContent=l==null?'…':'ABCD'[l]+'. '+txo(q,l);const b=$('#bz');if(b){b.disabled=l==null;b.firstChild.textContent=l==null?tr('mverdespulsa'):tr('mpulsa')}}
const txo=(q,i)=>{const f=(q.fx&&q.fx[yo.u])||[];return f.includes('vocales')?q.o[i].replace(/[aeiouáéíóúàèòïü]/gi,'·'):q.o[i]};
const pulsa=(e,f)=>{e.onpointerdown=ev=>{if(ev.button)return;ev.preventDefault();f()};e.onclick=f};
function control(q,p,T){const cab=(t,s)=>'<div class="pre">'+(s?'<small>'+esc(s)+'</small>':'')+esc(t)+'</div>',f=(q.fx&&q.fx[p.u])||[];luzN=null;
  if(q.k==='buzz'){app.innerHTML=cab(q.tx,q.ti)+'<button class="rojo" id="bz"><span>'+esc(tr('mpulsa'))+'</span></button>'+tBar;pulsa($('#bz'),()=>manda(1));barra(q);return}
  if(q.k==='pick'){const l=q.o.map(u=>T.find(x=>x.u===u)).filter(x=>x&&(!q.nomio||x.u!==p.u)&&!(q.nm&&(x.u===p.u||st.eq&&x.tm===p.tm)));const e=q.px&&q.px[p.u];
    app.innerHTML=cab(e?q.ti.replace('{a}',tr('f')[e][0]):(q.tx||q.ti),e?tr('f')[e][1]:q.tx?q.ti:'')+'<div class="lista">'+l.map(x=>'<button data-v="'+esc(x.u)+'" class="'+(st.eq?'eq'+x.tm:'')+'">'+img(x.c)+esc(x.n)+'</button>').join('')+'</div>'+tBar;app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>manda(b.dataset.v));barra(q);return}
  if(q.k==='btn'){app.innerHTML=cab(q.ti)+'<div class="ops'+(q.o.length<2?' uno':'')+'">'+q.o.map((t,i)=>'<button class="op o'+i+'" data-i="'+i+'">'+esc(t)+'</button>').join('')+'</div>'+tBar;app.querySelectorAll('[data-i]').forEach(b=>pulsa(b,()=>manda(+b.dataset.i)));barra(q);return}
  if(q.k==='dj'){if(q.pv.u===p.u){const s=encodeURIComponent(q.pv.ti+' '+q.pv.ar);app.innerHTML='<div class="cent"><p>'+esc(tr('mdjpon'))+'</p><h1>'+esc(q.pv.ti)+'</h1><h1 style="font-size:24px;color:#f5b82e">'+esc(q.pv.ar)+'</h1><p>'+esc(tr('mdjsolo'))+'</p><a class="b gordo v" target="_blank" rel="noopener" href="https://open.spotify.com/search/'+s+'">'+esc(tr('mspot'))+'</a><button class="gordo" id="su">'+esc(tr('msuena'))+'</button><button class="gordo g" id="nn">'+esc(tr('mnoesta'))+'</button></div>';$('#su').onclick=()=>manda(1);$('#nn').onclick=()=>manda(0)}
    else{app.innerHTML='<div class="cent">'+img(p.c,'g')+'<h1>'+esc(tr('buscadj'))+'</h1><button class="gordo g" id="oi">'+esc(tr('moigo'))+'</button></div>';$('#oi').onclick=()=>manda(1)}return}
  // cuatro colores, o el botón rojo con las respuestas que se van encendiendo
  const md=q.md==='falla'?tr('mfalla'):q.md==='lento'?tr('mlento'):q.ti,h=q.hide&&q.hide[p.u];
  if(q.sp){app.innerHTML=cab(q.tx,md)+'<div id="luz"></div><div class="ops uno"><button class="rojo" id="bz"><span>'+esc(tr('mpulsa'))+'</span></button></div>'+tBar;pulsa($('#bz'),()=>{if(luzN!=null)manda(luzN)})}
  else{app.innerHTML=cab(q.tx,md)+'<div class="ops'+(q.o.length<3?' uno':'')+'">'+q.o.map((t,i)=>'<button class="op o'+i+(h===i?' hid':'')+'" data-i="'+i+'"><u>'+'ABCD'[i]+'</u>'+esc(txo(q,i))+'</button>').join('')+'</div>'+tBar;const t0=Date.now(),guarda=st.puls==='todo'&&q.w&&q.w.length===1?280:0;app.querySelectorAll('[data-i]').forEach(b=>pulsa(b,()=>{if(Date.now()-t0>=guarda)manda(+b.dataset.i)}))}
  barra(q);const O=app.querySelector('.ops');
  if(f.includes('terremoto')&&!q.sp){const l=[...O.children];const mv=()=>{shuffle([0,1,2,3]).forEach((o,i)=>{if(l[i])l[i].style.order=o})};mv();let k=0;const t=setInterval(()=>{if(++k>5||!O.isConnected)clearInterval(t);else mv()},1300)}
  if(f.includes('niebla'))niebla(O);
  if(f.includes('siesta')){let n=8;const d=document.createElement('div');d.className='tapa siesta';const w=()=>d.innerHTML='<div>💤</div>'+esc(tr('mtoca',{n}));w();d.onpointerdown=e=>{e.preventDefault();vibra(20);if(--n<=0)d.remove();else w()};O.append(d)}}
function niebla(O){const c=document.createElement('canvas');c.className='tapa';const r=O.getBoundingClientRect(),w=c.width=Math.max(50,r.width|0),h=c.height=Math.max(50,r.height|0);c.style.width='100%';c.style.height='100%';const x=c.getContext('2d');x.fillStyle='#c9d6d8';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle='rgba(255,255,255,'+Math.random()*.35+')';x.beginPath();x.arc(Math.random()*w,Math.random()*h,20+Math.random()*60,0,7);x.fill()}
  x.fillStyle='#14272b';x.font='700 20px Figtree,sans-serif';x.textAlign='center';x.fillText(tr('mlimpia'),w/2,h/2,w-20);x.globalCompositeOperation='destination-out';let u=null,G=new Set();const s=Math.min(w,h)*.2;
  const f=e=>{e.preventDefault();const b=c.getBoundingClientRect(),px=(e.clientX-b.left)*w/b.width,py=(e.clientY-b.top)*h/b.height;x.lineWidth=s*2;x.lineCap='round';x.beginPath();x.moveTo(u?u[0]:px,u?u[1]:py);x.lineTo(px+.1,py);x.stroke();u=[px,py];G.add((px/w*6|0)+','+(py/h*6|0));if(G.size>=11)c.remove()};
  c.onpointerdown=e=>{u=null;f(e)};c.onpointermove=e=>{if(e.buttons||e.pointerType==='touch')f(e)};O.append(c);
  // quien no se aclare no se queda fuera: se levanta sola a los seis segundos
  setTimeout(()=>c.remove(),6500)}
/* ---------- vigilancia ---------- */
setInterval(()=>{if(document.visibilityState!=='visible')return;send({t:'v',p:yo.u},0)},4000);
setInterval(()=>reloj(2),20000);
setInterval(()=>{if(document.visibilityState!=='visible')return;const m=Date.now()-stAt;
  if(st&&m>8000){aviso(tr('mperdida')+' '+tr('mperdida2'));if(m%6000<1100)netWake();pide()}else if($('#aviso').textContent.startsWith(tr('mperdida')))aviso('');
  if(!st){pinta();if((Date.now()-arranque)%5000<1100)abre()}else if(!mando().some(p=>p.u===yo.u)){pinta();if(yo.dentro&&Date.now()-(yo.t||0)>6000&&!edita){yo.dentro=false;sig='';pinta()}}},1000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){if(st)send({t:'adios',p:yo.u},0)}else{abre();setTimeout(()=>{if(Date.now()-stAt>2500){NET.list.forEach(c=>{c.fail=0;mqOpen(c)})}},2500)}});
addEventListener('pageshow',e=>{if(e.persisted)abre()});
document.addEventListener('dblclick',e=>e.preventDefault());
(async()=>{if(!SALA){pinta();return}if(yo.dentro)yo.t=Date.now();await netKey(CLAVE);netStart('tar'+SALA,false,llega,abre);pinta()})();
