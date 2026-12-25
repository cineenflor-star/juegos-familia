/* Pantalla de la tele: solo dibuja. Las decisiones están en juego.js */
const LOGO='<span>1, 2, 3 <i>tot</i> al <b>revés!</b></span>';
document.querySelectorAll('.logo').forEach(e=>e.innerHTML=LOGO);
const cen=$('#cen'),globoE=$('#globo'),FALLO='onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{className:\'fal\',textContent:this.alt[0]}))"';
const img=c=>'<img src="img/c/'+esc(c)+'.webp" alt="'+esc(cn(c))+'" '+FALLO+'>',av=u=>'<span class="av">'+(P(u)?img(P(u).c):'')+'</span>';
const eqc=p=>S.modo==='eq'?' eq'+p.tm:'';
function escala(){const k=Math.min(innerWidth/1600,innerHeight/900);$('#esc').style.transform='scale('+k+') translate(-50%,-50%)'}addEventListener('resize',escala);escala();
function globo(t){globoE.textContent=t||globoE.textContent;globoE.classList.toggle('on',!!t)}
const pone=(h,o)=>{o=o||{};cen.className=o.ancho?'ancho':'';cen.innerHTML=h;$('#pres').classList.toggle('no',!!o.ancho);$('#fondo').classList.toggle('suave',!o.claro)};
const cabeza=()=>{const p=S.plan[S.ri];$('#rot').innerHTML=S.sc==='juego'&&p&&S.ini?esc(tr('r')[p.r])+'<small>'+esc(tr('ronda',{a:S.ri+1,b:S.plan.length}))+'</small>':''};
function tvRed(){const up=NET.list.filter(c=>c.up).length,nt=NET.es&&NET.es.readyState===1;$('#der').innerHTML='<i class="'+(up?'':nt?'r':'n')+'"></i>'+esc(tr(up?'conbien':nt?'conres':'conno'))}
/* ---------- tira de jugadores ---------- */
let sigJ='';
function tvJugadores(){if(!S)return;if(S.sc==='lobby'){tvLobbyJ();return}
  const h=jug().concat(S.pl.filter(p=>p.solodj)).map(p=>'<div class="j'+eqc(p)+(alive(p.u)?'':' off')+'" data-u="'+esc(p.u)+'"><div class="m">'+img(p.c)+'</div><div class="k"><div class="nn">'+(p.dj?'🎧 ':'')+esc(p.n)+'</div><div class="pp">'+p.p+'</div></div></div>').join('');
  if(h===sigJ)return;sigJ=h;$('#tira').innerHTML=h;if(cur)Object.keys(cur.ans).forEach(u=>tvResp(cur,u))}
const jE=u=>[...document.querySelectorAll('.j')].find(e=>e.dataset.u===u);
const limpiaJ=()=>document.querySelectorAll('.j').forEach(e=>e.classList.remove('ya','si','nop','foco'));
function tvResp(c,u){const e=jE(u);if(e&&(c.k!=='dj'))e.classList.add('ya')}
function tvFoco(u){document.querySelectorAll('.j.foco').forEach(e=>e.classList.remove('foco'));const e=jE(u);if(e){e.classList.add('foco');setTimeout(()=>e.classList.remove('foco'),4200)}}
function deltas(r,d){sigJ='';tvJugadores();limpiaJ();Object.keys(d).forEach(u=>{const e=jE(u);if(!e)return;if(r)e.classList.add(r.ok.includes(u)?'si':r.ko.includes(u)?'nop':'x');if(d[u])e.insertAdjacentHTML('beforeend','<div class="dl'+(d[u]<0?' neg':'')+'">'+(d[u]>0?'+':'')+d[u]+'</div>')})}
/* ---------- pregunta ---------- */
let qv=null;
function tvQ(q,o){qv={q,o};$('#stage').classList.toggle('boca',!!o.boca);limpiaJ();cabeza();const t=o.ver||q.q;
  let h='<div class="pq'+(t.length>85?' l':'')+'"><small>'+esc(o.falla?tr('v').falla[0]:o.doble?tr('ultima'):(tr('t')[q.t]||tr('r').vf))+'</small><span>'+esc(t)+'</span></div><div class="ops">'+q.o.map((x,i)=>'<div class="op o'+i+(o.malas&&o.malas.includes(i)?' no':'')+'" style="'+(o.op?'':'visibility:hidden')+'"><u>'+'ABCD'[i]+'</u>'+esc(x)+'</div>').join('')+'</div><div class="tpo"><b></b></div><div class="dato"></div>';
  pone(h);if(o.quien)cen.querySelector('.dato').innerHTML='<b>'+esc(P(o.quien).n)+'</b>';if(o.quien){const e=jE(o.quien);if(e)e.classList.add('foco')}}
const dato=t=>{const e=cen.querySelector('.dato');if(e)e.innerHTML=t};
function tvAntes(t){if(t)dato(esc(t))}
function tvMal(u,v){const e=cen.querySelectorAll('.op')[v];if(e)e.classList.add('no');deltas({ok:[],ko:[u],no:[]},{[u]:ultimo[u]?ultimo[u][1]:0})}
let tic=0;
function tvPregunta(c){tic=0;if(c.k!=='op')cen.classList.remove('apaga')}
function tvFinPregunta(){cen.classList.remove('apaga');cen.querySelectorAll('.luz').forEach(e=>e.classList.remove('luz'))}
function tvTick(){const lv=A.ctx?vLevel():0,i=$('#pres img');if(i)i.style.transform='scale('+(1-lv*.1).toFixed(3)+','+(1+lv*.17).toFixed(3)+') rotate('+(lv?Math.sin(Date.now()/130)*3:Math.sin(Date.now()/900)*1.5).toFixed(2)+'deg)';
  const c=cur;if(!c||c.fin||paused)return;const now=Date.now(),b=cen.querySelector('.tpo b');const q=Math.max(0,Math.min(1,(c.t1-now)/c.dur));if(b&&c.k!=='dj'){b.style.transform='scaleX('+q+')';b.parentNode.classList.toggle('fin',c.t1-now<5000/VEL)}
  if(c.sp){const l=luz(c.sp,now);cen.classList.toggle('apaga',l!=null);cen.querySelectorAll('.op').forEach((e,k)=>e.classList.toggle('luz',k===l))}
  const s=Math.ceil((c.t1-now)/1000);if(c.k!=='dj'&&s<=5&&s>0&&s!==tic){tic=s;fx.tic();if(s===5&&c.cont&&Math.random()<.3&&!A.cur)di('prisa')}
  if(fuse){const o=cen.querySelector('.olla');if(o)o.style.setProperty('--v',Math.max(.12,fuse.left/60000)+'s')}}
const luz=(sp,t)=>t<sp.t0?null:sp.ord[Math.floor((t-sp.t0)/sp.st)%sp.ord.length];
function tvSol(q,r,d,o){o=o||{};$('#stage').classList.remove('boca');if(o.dj||o.metros||o.falla||o.lento||qv&&qv.q!==q||qv.o.ver)tvQ(q,{op:true});cen.querySelectorAll('.op').forEach((e,i)=>{e.style.visibility='';e.classList.remove('luz');const bien=i===q.ok;e.classList.toggle(o.falla?'no':'ok',bien);e.classList.toggle(o.falla?'ok':'no',!bien)});const t=cen.querySelector('.tpo');if(t)t.remove();
  dato([q.d?esc(q.d):'',o.antes?esc(o.antes):'',o.lento?'🐌 '+esc(P(o.lento)?P(o.lento).n:''):''].filter(Boolean).join('<br>'));
  if(o.metros){sigJ='';tvJugadores();limpiaJ();Object.keys(d).forEach(u=>{const e=jE(u);if(e){e.classList.add(r.ok.includes(u)?'si':r.ko.includes(u)?'nop':'x');if(d[u])e.insertAdjacentHTML('beforeend','<div class="dl'+(d[u]<0?' neg':'')+'">'+(d[u]>0?'+':'')+d[u]+' m</div>')}})}else deltas(r,d)}
/* ---------- carteles ---------- */
const ban=(t,s)=>'<div class="ban"><h1 class="'+(t.length>22?'la':'')+'">'+esc(t)+'</h1>'+(s?'<p>'+esc(s)+'</p>':'')+'</div>';
function tvMsg(t,s,px){limpiaJ();cabeza();pone(ban(t,s)+(px?'':'')+'<div class="tpo" style="width:600px;margin:20px auto"><b></b></div>')}
function tvPortada(){pone('<div class="ban"><div class="logo" style="font-size:120px">'+LOGO+'</div></div>',{claro:1})}
function tvRonda(r){limpiaJ();$('#rot').textContent=tr('ronda',{a:S.ri+1,b:S.plan.length});const k=r==='dedo'&&S.puls==='color'?'dedo_color':r;pone(ban(r==='robo'&&S.plan.findIndex(x=>x.r==='robo')<S.ri?tr('robo2'):tr('r')[r],tr('rr')[k]),{claro:1})}
function tv123(k){pone('<div class="ban"><div class="g">'+{uno:1,dos:2,tres:3}[k]+'</div></div>')}
function tvNorma(m){const v=tr('v')[m];pone(ban(v[0],v[1]))}
function tvElige(u,ti){pone('<div class="quien">'+av(u)+esc(ti==='mroba'?tr('roba',{a:P(u).n}):tr('tiene',{a:P(u).n}))+'</div><div class="tpo"><b></b></div>')}
function tvRobo(a,b,n){sigJ='';const d={[a]:n};if(b)d[b]=-n;pone('<div class="ban"><div class="quien" style="font-size:60px">'+av(a)+'<span style="font-size:80px">⟵</span>'+(b?av(b):'')+'</div><p>'+esc(b?tr('robo',{a:P(a).n,b:P(b).n,n}):P(a).n+' +'+n)+'</p></div>');deltas(null,d)}
function tvFaenas(l){pone('<div class="atq">'+l.slice(0,14).map(([a,b,f],i)=>'<div style="animation-delay:'+i*.16+'s">'+av(a)+esc(P(a).n)+' <em>'+esc(tr('f')[f][0])+' →</em> '+av(b)+esc(P(b).n)+'</div>').join('')+'</div>'||ban(tr('nadie')))}
function tvTemas(o,n,g){pone(ban(tr('votad'))+'<div class="ops">'+o.map((t,i)=>'<div class="op o'+i+(g?(t===g?' ok':' no'):'')+'"><u>'+'ABCD'[i]+'</u>'+esc(tr('t')[t])+(n?' · '+n[i]:'')+'</div>').join('')+'</div><div class="tpo"><b></b></div>')}
function tvVotos(t,n,top,d){pone('<div class="pq l">'+esc(t)+'</div><div class="quien">'+top.slice(0,4).map(u=>av(u)+esc(P(u).n)).join(' ')+(top.length?'':esc(tr('nadie')))+'</div><div class="dato">'+Object.keys(n).filter(u=>P(u)).sort((a,b)=>n[b]-n[a]).slice(0,7).map(u=>esc(P(u).n)+': '+n[u]).join(' · ')+'</div>');deltas(null,d);top.forEach(tvFoco)}
const OLLA='<svg class="o" viewBox="0 0 200 180" width="220"><g fill="none" stroke="#fff3dc" stroke-width="7" stroke-linecap="round" opacity=".7"><path d="M75 22q-14-10 0-20M100 18q-14-10 0-18M125 22q-14-10 0-20"/></g><rect x="88" y="26" width="24" height="16" rx="5" fill="#14272b"/><path d="M34 62q66-34 132 0z" fill="#d9dee0"/><rect x="24" y="60" width="152" height="14" rx="7" fill="#9aa5a8"/><path d="M32 74h136v70q0 26-28 26H60q-28 0-28-26z" fill="#e4432d"/><path d="M46 84v56q0 16 14 18" fill="none" stroke="#ff8f7d" stroke-width="8" stroke-linecap="round"/><rect x="4" y="88" width="28" height="16" rx="8" fill="#14272b"/><rect x="168" y="88" width="28" height="16" rx="8" fill="#14272b"/></svg>';
function tvOlla(u,q,v){limpiaJ();cabeza();const e=jE(u);if(e)e.classList.add('foco');pone('<div class="olla">'+av(u)+OLLA.replace('class="o"','class="o" style="height:200px;animation:hierve var(--v,.5s) infinite"')+'<h2>'+esc(tr('tiene',{a:P(u).n}))+'</h2></div>'+(q?'<div class="pq l" style="min-height:90px;padding:16px 30px">'+esc(q.q)+'</div><div class="ops">'+q.o.map((x,i)=>'<div class="op o'+i+(v!=null?(i===q.ok?' ok':' no'):'')+'" style="min-height:78px;font-size:30px"><u>'+'ABCD'[i]+'</u>'+esc(x)+'</div>').join('')+'</div><div class="tpo"><b></b></div>':''))}
function tvBoom(h,ac,d){pone('<div class="ban"><h1>'+esc(tr('boom'))+'</h1><div class="quien">'+(P(h)?av(h)+esc(P(h).n):'')+'</div></div>');cen.classList.add('boom');deltas({ok:ac,ko:[h],no:[]},d)}
function tvDj(u){limpiaJ();cabeza();pone(ban(tr('buscadj'),tr('buscadj2',{a:P(u).n}))+'<div style="text-align:center;margin-top:20px"><button class="gordo dos" id="ysu">▶ '+esc(tr('yasuena'))+'</button></div>');$('#ysu').onclick=()=>{if(cur&&cur.k==='dj'){cur.ans[u]={v:1,at:Date.now(),arr:Date.now()};checkAsk()}}}
/* ---------- clasificación, carrera y podio ---------- */
function tvTabla(pa){limpiaJ();$('#rot').textContent=tr('clasif');const l=rank(),two=l.length>8,n=Math.ceil(l.length/(two?2:1));let eq='';if(S.modo==='eq')eq='<div class="eqs">'+teams().map(t=>'<div class="eq'+t.i+'">'+esc(tr('equipos')[t.i])+'<b>'+t.p+'</b></div>').join('')+'</div>';
  pone(eq+'<div class="tab" style="grid-template-rows:repeat('+n+',auto);--h:'+Math.min(74,Math.floor((eq?370:500)/n)-8)+'px">'+l.map((p,i)=>{const k=pa&&pa[p.u]!=null?pa[p.u]-i:0;return'<div class="fila'+eqc(p)+'" style="animation-delay:'+(l.length-i)*.12+'s"><b>'+(i+1)+'</b>'+av(p.u)+'<span>'+esc(p.n)+'</span><s class="'+(k<0?'ba':'')+'">'+(k>0?'▲'+k:k<0?'▼'+-k:'')+'</s><em>'+p.p+'</em></div>'}).join('')+'</div>'+recu())}
const recu=()=>'';
function tvCarrera(d,fin){limpiaJ();$('#stage').classList.remove('boca');cabeza();const f=S.modo==='eq'?teams().sort((a,b)=>a.i-b.i).map(t=>({k:'eq'+t.i,v:t.m.reduce((s,p)=>s+(S.pos[p.u]||0),0)/t.m.length,n:tr('equipos')[t.i],c:t.m.slice(0,5).map(p=>p.c),d:d?t.m.reduce((s,p)=>s+(d[p.u]||0),0)/t.m.length:0})):jug().map(p=>({k:'',v:S.pos[p.u]||0,n:p.n,c:[p.c],d:d?d[p.u]||0:0}));
  const h=Math.min(110,Math.floor(570/f.length)-5),x=v=>'calc('+Math.min(100,v)*.86+'% + 4px)';
  pone('<div class="pistas" style="--h:'+h+'px">'+f.map(r=>'<div class="pi '+r.k+'"><div class="c'+(r.d?' anda':'')+'" style="left:'+x(r.v-r.d)+'" data-x="'+x(r.v)+'">'+r.c.map(img).join('')+'<b>'+esc(r.n)+'</b></div></div>').join('')+'</div>',{ancho:1});
  requestAnimationFrame(()=>requestAnimationFrame(()=>cen.querySelectorAll('.pi .c').forEach(e=>e.style.left=e.dataset.x)))}
function confeti(n){for(let i=0;i<n;i++){const e=document.createElement('i');e.className='conf';e.style.cssText='left:'+Math.random()*1600+'px;background:'+rnd(['#f5b82e','#e4432d','#fff3dc','#1f9d55','#2474d8'])+';animation-duration:'+(2.5+Math.random()*3)+'s;animation-delay:'+Math.random()*2+'s';$('#stage').append(e);setTimeout(()=>e.remove(),8000)}}
function tvPodio(){const m=S.gan||meta(),z=(x,k)=>x?'<div class="z p'+k+'"><span class="av">'+(x.u!=null?(P(x.u)?img(P(x.u).c):''):jug().filter(p=>p.tm===x.tm).slice(0,3).map(p=>img(p.c)).join(''))+'</span><div class="b"><b>'+k+'</b>'+esc(x.u!=null?(P(x.u)?P(x.u).n:''):tr('equipos')[x.tm])+'</div></div>':'';
  $('#rot').textContent=m[0]?tr('ganador',{a:m[0].u!=null?(P(m[0].u)||{n:''}).n:tr('equipos')[m[0].tm]}):'';pone('<div class="pod">'+z(m[1],2)+z(m[0],1)+z(m[2],3)+'</div><div style="text-align:center"><button class="gordo" id="otra">'+esc(tr('otra'))+'</button></div>',{claro:1});$('#otra').onclick=otraPartida;sigJ='';tvJugadores();confeti(120)}
/* ---------- sala ---------- */
const urlM=()=>{const b=location.href.split(/[?#]/)[0].replace(/[^/]*$/,'')+'m.html?sala='+S.room+['relay','mq'].map(k=>QS.has(k)?'&'+k+'='+encodeURIComponent(QS.get(k)):'').join('');return b+'#k='+S.key};
function qrSvg(){const q=qrcode(0,'M');q.addData(urlM());q.make();return q.createSvgTag({cellSize:4,margin:12,scalable:true})}
function tvLobby(){$('#pres').classList.add('no');$('#rot').textContent='';$('#tira').innerHTML='';sigJ='';
  const g=(k,l)=>'<div><label>'+esc(tr(k==='lang'?'idioma':k==='modo'?'modo':k==='dur'?'dur':k==='puls'?'puls':'neq'))+'</label>'+l.map(([v,t])=>'<button data-k="'+k+'" data-v="'+v+'" class="'+(String(S[k])===String(v)?'on':'')+'" aria-pressed="'+(String(S[k])===String(v))+'">'+esc(t)+'</button>').join('')+'</div>';
  cen.className='ancho';$('#fondo').classList.add('suave');
  cen.innerHTML='<div class="lob"><div class="qr">'+qrSvg()+'<p><b>'+esc(tr('escanea'))+'</b></p></div><div><div class="js"></div><div class="cfg">'+(TXT.ca?g('lang',[['es','Castellano'],['ca','Català']]):'')+g('dur',[[30,tr('d30')],[50,tr('d50')],[5,tr('d5')]])+g('modo',[['ind',tr('ind')],['eq',tr('eq')]].concat())+(S.modo==='eq'?g('neq',[[2,'2'],[3,'3'],[4,'4']]):'')+g('puls',[['todo',tr('p_todo')],['color',tr('p_color')],['rojo',tr('p_rojo')]])+'<p>'+esc(tr('pd_'+S.puls))+'</p></div><div style="margin-top:14px;display:flex;align-items:center;gap:24px"><button class="gordo" id="emp">'+esc(tr('empezar'))+'</button><span id="solo" style="font-size:22px;flex:1"></span></div></div></div>';
  $('#stage').classList.add('sala');cen.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;S[k]=['dur','neq'].includes(k)?+b.dataset.v:b.dataset.v;if(k==='neq'||k==='modo')S.pl.forEach((p,i)=>p.tm=i%S.neq);LG.l=S.lang;document.documentElement.lang=S.lang;save();pushState(1);tvLobby()});
  $('#emp').onclick=()=>{$('#stage').classList.remove('sala');globo('');empieza()};tvLobbyJ()}
function tvLobbyJ(){const e=cen.querySelector('.js');if(!e)return;const l=S.pl;e.innerHTML=l.map(p=>'<div class="x'+eqc(p)+'" style="'+(alive(p.u)?'':'opacity:.45')+'">'+av(p.u)+'<span>'+(p.dj?'🎧 ':'')+esc(p.n)+'</span></div>').join('')||'<p style="grid-column:1/-1;font-size:32px;padding:40px 0">'+esc(tr('faltan'))+'</p>';$('#emp').disabled=!l.length;$('#solo').textContent=l.length===1?tr('contra'):l.length?l.length+' '+tr('jugadores'):''}
/* ---------- pausa y menú ---------- */
function tvPausa(){$('#velo').classList.toggle('on',paused);$('#velo').textContent=tr('pausa')}
const M=$('#menu');
function menu(){const j=S.sc==='juego';M.innerHTML='<h2>'+esc(tr('menu'))+'</h2>'+(j?'<button data-a="pausa">'+esc(tr(paused?'seguir':'pausa'))+'</button><button data-a="preg">'+esc(tr('mpreg'))+'</button><button data-a="ronda">'+esc(tr('mronda'))+'</button><button data-a="final">'+esc(tr('mfinal'))+'</button><br>':'')+'<button data-a="voz">'+esc(tr('mvoz'))+': '+(A.vOn?'✔':'✘')+'</button><button data-a="mus">'+esc(tr('mmus'))+': '+(A.mOn?'✔':'✘')+'</button><button data-a="pant">'+esc(tr('mpant'))+'</button><button data-a="nueva" class="pel">'+esc(tr('nueva'))+'</button>'
  +(j?'<div style="display:flex;gap:20px;align-items:center;margin-top:12px"><div style="width:230px;background:#fff;border-radius:12px;padding:8px">'+qrSvg()+'</div><div>'+esc(tr('tarde'))+'</div></div>':'')+(S.pl.length?'<h2 style="margin-top:16px">'+esc(tr('mquitar'))+'</h2>'+S.pl.filter(p=>p.u!==BOT).map(p=>'<button data-q="'+esc(p.u)+'">✕ '+esc(p.n)+'</button>').join(''):'')+'<br><button data-a="x" style="background:var(--tomate)">'+esc(tr('cerrar'))+'</button>';
  let seg=0;M.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.q){quita(b.dataset.q);if(!jug().some(p=>p.u!==BOT)&&j){M.close();nueva()}else menu();return}const a=b.dataset.a;
    if(a==='voz'){A.vOn=!A.vOn;store.set('tar-voz',A.vOn);if(!A.vOn)vStop();menu();return}if(a==='mus'){A.mOn=!A.mOn;store.set('tar-mus',A.mOn);duck(false);menu();return}
    if(a==='nueva'&&!seg){seg=1;b.textContent=tr('seguro');return}M.close();
    if(a==='pausa')pausa(!paused);else if(a==='pant')pantalla();else if(a==='nueva')nueva();else if(['preg','ronda','final'].includes(a))salta(a)};if(!M.open)M.showModal()}
$('#bmenu').onclick=()=>S&&menu();
const pantalla=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}};
addEventListener('keydown',e=>{if(!S||M.open||e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;const k=e.key.toLowerCase();if(k==='p'&&S.sc==='juego')pausa(!paused);else if(k==='f')pantalla();else if(k==='m'){A.mOn=!A.mOn;store.set('tar-mus',A.mOn);duck(false)}});
/* ---------- arranque ---------- */
// si ya había sala se conserva: los móviles siguen dentro y no hay que volver a escanear
async function nueva(){if(paused)pausa(false);if(S&&S.room){otraPartida();return}cut();S=nuevaS({room:rid(7),key:newKey()});save();await conecta()}
async function conecta(){LG.l=S.lang;document.documentElement.lang=S.lang;await netKey(S.key);netStart('tar'+S.room,true,recibe,()=>{pushState(1);tvRed()});setInterval(()=>{tvRed();if(S.sc!=='lobby'){document.querySelectorAll('.j').forEach(e=>e.classList.toggle('off',!alive(e.dataset.u)))}else tvLobbyJ()},2000)}
// una sola tele: si se abre el juego en otra pestaña, la vieja se calla
try{const bc=new BroadcastChannel('tar-tele');bc.postMessage('soy');bc.onmessage=()=>{cut();S=null;NET.list.forEach(c=>{if(c.ws){c.ws.onclose=null;c.ws.close()}c.up=false});NET.topic=null;document.body.innerHTML='<div style="display:grid;place-content:center;height:100vh;text-align:center;font-size:40px">El juego está abierto en otra ventana.<br>El joc està obert en una altra finestra.</div>'}}catch(e){}
(async()=>{const g=store.get(SAVE),medias=g&&g.room&&g.sc!=='lobby'&&Date.now()-g.at<14*36e5,sala=g&&g.room&&g.sc==='lobby'&&Date.now()-g.at<14*36e5;const pt=$('#portada');
  if(g&&g.lang)LG.l=g.lang;if(medias||sala){delete g.at;S=g;await conecta()}
  pt.innerHTML='<div class="logo">'+LOGO+'</div>'+(medias?'<p>'+esc(tr('haypart'))+'</p>':'')+'<button class="gordo" id="go">'+esc(tr(medias?'continuar':'entrar'))+'</button>'+(medias?'<button class="gordo dos" id="nv">'+esc(tr('nueva'))+'</button>':'');
  $('#go').onclick=async()=>{audioInit();if(!S)await nueva();pt.remove();if(QS.get('pc')!=='0'&&!document.fullscreenElement&&innerWidth>900)pantalla();
    if(S.sc==='lobby'){music('sala');tvLobby();di('lobby')}else if(S.sc==='fin'){if(S.gan){music('tabla');tvPodio()}else finPartida()}else{tvJugadores();cabeza();lastT=Date.now();await di('seguimos');run()}};
  if(medias)$('#nv').onclick=()=>{if($('#nv').dataset.s){audioInit();pt.remove();otraPartida();music('sala')}else{$('#nv').dataset.s=1;$('#nv').textContent=tr('seguro')}}})();
