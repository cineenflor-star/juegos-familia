/* Motor de la partida (solo en la tele). Todo lo que importa está en S y se guarda a cada paso:
   si se recarga la página, run() continúa en la ronda y pregunta que tocaban. */
const VEL=+QS.get('vel')||1,SAVE='tar-partida',MAXP=15,BOT='bot';
let S=null,cur=null,paused=false,FLOW=0,timers=[],fuse=null,ultimo={},vista={sc:'lobby'};
const seenAt={};
const save=()=>store.set(SAVE,{...S,at:Date.now()});
const gone=()=>new Promise(()=>{});
/* ---------- reloj de juego: se para en pausa y no se frena con la pestaña en segundo plano ---------- */
let lastT=Date.now();
function tick(){const now=Date.now(),dt=Math.min(now-lastT,3000);lastT=now;if(paused)return;const g=dt*VEL;
  if(S&&S.sc==='juego')S.rs=(S.rs||0)+g/1000,S.tt=(S.tt||0)+g/1000;
  if(fuse)fuse.left-=g;
  const l=timers;timers=[];const due=[];l.forEach(t=>{t.left-=g;(t.left<=0?due:timers).push(t)});due.forEach(t=>t.res());
  checkAsk();tvTick()}
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),100)'])));w.onmessage=tick;w.onerror=()=>setInterval(tick,100)}catch(e){setInterval(tick,100)}
const sleep=ms=>{const f=FLOW;return new Promise(r=>timers.push({left:ms,res:()=>{if(f===FLOW)r()}}))};
function cut(){FLOW++;timers=[];cur=null;fuse=null;A.ctx&&vStop();globo('')}
/* ---------- jugadores ---------- */
const P=u=>S.pl.find(p=>p.u===u);
const alive=u=>u===BOT||Date.now()-(seenAt[u]||0)<13000;
const jug=()=>S.pl.filter(p=>!p.solodj);
const cont=x=>jug().filter(p=>p.u!==x).map(p=>p.u);
const rival=(a,b)=>a!==b&&(S.modo!=='eq'||P(a).tm!==P(b).tm);
const pts=(u,d)=>{const p=P(u);const v=Math.max(0,p.p+d);const r=v-p.p;p.p=v;return r};
const rank=()=>jug().slice().sort((a,b)=>b.p-a.p);
const teams=()=>{const o=[];for(let i=0;i<S.neq;i++){const m=jug().filter(p=>p.tm===i);if(m.length)o.push({i,m,p:Math.round(m.reduce((s,p)=>s+p.p,0)/m.length)})}return o.sort((a,b)=>b.p-a.p)};
function freeTeam(){let b=0,n=99;for(let i=0;i<S.neq;i++){const k=S.pl.filter(p=>p.tm===i&&!p.solodj).length;if(k<n){n=k;b=i}}return b}
const limpia=n=>[...String(n||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim()].slice(0,12).join('');
function nombreLibre(n,u,c){n=limpia(n)||cn(c).split(' ')[0].slice(0,12);let b=n,k=2;while(S.pl.some(p=>p.u!==u&&p.n.toLowerCase()===n.toLowerCase()))n=[...b].slice(0,10).join('')+' '+k++;return n}
function entra(m){let p=P(m.p);const nuevo=!p;
  if(nuevo){if(S.pl.filter(x=>x.u!==BOT).length>=MAXP){send({t:'no',p:m.p,k:'lleno'},1);return}
    if(S.sc==='fin')return;
    p={u:m.p,n:'',c:'',p:0,tm:freeTeam(),ok:0,ra:0,rm:0};
    if(S.sc==='juego'&&jug().length)p.p=Math.min(...jug().map(x=>x.p));
    S.pl.push(p)}
  const libre=c=>CH.includes(c)&&!S.pl.some(x=>x.u!==m.p&&x.c===c);
  p.c=libre(m.c)?m.c:(libre(p.c)?p.c:rnd(CH.filter(libre)));
  p.n=nombreLibre(m.n,m.p,p.c);p.pk=!!m.pk;
  if(m.dj&&!S.pl.some(x=>x.dj&&x.u!==m.p))p.dj=true;else if(!m.dj)p.dj=false;
  if(S.modo==='eq'&&m.tm!=null&&S.sc==='lobby'&&m.tm>=0&&m.tm<S.neq)p.tm=m.tm;
  seenAt[m.p]=Date.now();if(nuevo)fx.entra();
  // con una sola persona juega también el presentador; si entra alguien más antes de empezar, se retira
  if(S.sc==='lobby')S.pl=S.pl.filter(x=>x.u!==BOT);
  save();pushState(1);tvJugadores()}
function quita(u){S.pl=S.pl.filter(p=>p.u!==u);delete seenAt[u];if(cur){delete cur.ans[u];if(cur.who)cur.who=cur.who.filter(x=>x!==u)}save();pushState(1);tvJugadores()}
/* ---------- red ---------- */
let stN=0,stT=null,stImp=0,stSig='';
function pushState(imp){stImp=stImp||imp;if(stT)return;stT=setTimeout(()=>{stT=null;const i=stImp;stImp=0;sendState(i)},30)}
function sendState(imp){if(!S||!NET.topic)return;stN=Math.max(stN+1,Date.now());
  const q=cur&&!cur.fin?{id:cur.id,k:cur.k,t0:cur.t0,t1:cur.t1,w:cur.who,x:cur.x,ti:cur.ti,tx:cur.tx,o:cur.o,hide:cur.hide,fx:cur.fx,px:cur.px,nm:cur.nomio,sp:cur.sp,pv:cur.pv,md:cur.md,done:Object.keys(cur.ans)}:null;
  send({t:'st',n:stN,now:Date.now(),sc:S.sc,lang:S.lang,puls:S.puls,eq:S.modo==='eq'?S.neq:0,vel:VEL,
    pl:S.pl.map(p=>[p.u,p.n,p.c,p.tm,p.p,alive(p.u)?1:0,p.dj?1:0,p.pk?1:0,p.solodj?1:0]),q,m:S.msg||null,pa:paused?1:0,ul:ultimo},imp)}
setInterval(()=>sendState(0),2500);
function recibe(m,arr){if(!S||!m||typeof m!=='object'||!m.p)return;
  if(m.t==='reloj'){send({t:'hora',p:m.p,c:m.c,h:arr},0);if(P(m.p))vivo(m.p);return}
  if(m.t==='hola'){entra(m);return}
  if(m.t==='estado'){if(P(m.p))vivo(m.p);pushState(1);return}
  if(m.t==='soy'){const v=S.pl.find(p=>p.u===m.v);if(!v||v.u===BOT)return;if(alive(v.u)&&v.u!==m.p){send({t:'no',p:m.p,k:'otro'},1);return}
    // el móvil nuevo adopta la identidad de siempre: puntos, equipo y turno siguen igual
    vivo(v.u);send({t:'eres',p:m.p,u:v.u},1);tvJugadores();return}
  const p=P(m.p);if(!p)return;
  if(m.t==='v'){vivo(m.p);return}
  if(m.t==='adios'){seenAt[m.p]=0;tvJugadores();return}
  if(m.t==='a'){vivo(m.p);responde(m.p,m.q,m.v,m.at,arr)}}
function vivo(u){const a=alive(u);seenAt[u]=Date.now();if(!a){tvJugadores();pushState(0)}}
/* ---------- preguntar a los móviles ----------
   Cada respuesta trae la hora de la tele a la que se pulsó (reloj sincronizado); manda esa hora, no el orden de llegada. */
let askN=0;
function ask(o){const f=FLOW,now=Date.now();return new Promise(res=>{
  cur={k:'op',who:null,x:null,ans:{},...o,id:now.toString(36)+(askN++%36).toString(36),t0:now+120};
  cur.dur=(o.secs||15)*1000/VEL;cur.t1=cur.t0+cur.dur;
  if(cur.k==='op'&&S.puls==='rojo'){const st=Math.max(300,1700/VEL),lee=(o.lee==null?2600+(o.tx||'').length*35:o.lee)/VEL,n=cur.o.length;cur.sp={t0:cur.t0+lee,st,ord:shuffle(cur.o.map((_,i)=>i))};cur.t1=Math.max(cur.t0+(o.max||1e9),0)<cur.sp.t0+n*3*st?cur.t0+o.max:cur.sp.t0+n*3*st;cur.dur=cur.t1-cur.t0}
  cur.res=a=>{if(f===FLOW)res(a)};ultimo={};bot();pushState(1);tvPregunta(cur)})}
const elegibles=c=>(c.who||S.pl.map(p=>p.u)).filter(u=>P(u)&&!(c.x||[]).includes(u));
function responde(u,id,v,at,arr){const c=cur;if(!c||c.fin||paused||c.id!==id||c.ans[u]||!elegibles(c).includes(u))return;
  if(c.k==='op'&&!(v>=0&&v<c.o.length))return;if(c.k==='pick'&&!c.o.includes(v))return;if(c.k==='btn'&&!(v>=0&&v<c.o.length))return;
  if(c.k==='pick'&&c.nomio&&!rival(u,v))return;
  at=typeof at==='number'?Math.min(arr,Math.max(c.t0,at)):arr;if(at>c.t1+250)return;
  c.ans[u]={v,at,arr};if(!c.first1)c.first1=arr;c.lastA=arr;pushState(0);tvResp(c,u);checkAsk()}
function checkAsk(){const c=cur;if(!c||c.fin||paused)return;const now=Date.now(),falta=elegibles(c).filter(u=>alive(u)&&!c.ans[u]);
  let ya=false;
  if(c.hasta){if(c.hasta(c.ans))ya=true}
  else if(c.first){if(c.first1&&(now-c.first1>1100||(!falta.length&&now-c.lastA>250)))ya=true}
  else if(!falta.length&&Object.keys(c.ans).length&&now-c.lastA>350)ya=true;
  if(fuse&&fuse.left<=0&&c.mecha)ya=true;
  if(!ya&&now<=c.t1+900)return;
  c.fin=true;cur=null;const a=c.ans;pushState(1);tvFinPregunta();c.res(a)}
const porHora=a=>Object.keys(a).sort((x,y)=>a[x].at-a[y].at||(Math.random()-.5));
/* Don Cencerro como rival cuando juega una sola persona */
function bot(){const c=cur;if(!P(BOT)||!elegibles(c).includes(BOT))return;const f=FLOW,id=c.id;let v,ms;
  if(c.k==='buzz'){if(Math.random()<.35)return;ms=5200+Math.random()*4500}
  else if(c.k==='op'){v=Math.random()<.55&&c.okI!=null?c.okI:Math.floor(Math.random()*c.o.length);ms=4500+Math.random()*5500}
  else if(c.k==='pick'){const o=c.o.filter(x=>x!==BOT&&(!c.nomio||rival(BOT,x)));v=o.length?rnd(o):c.o[0];ms=1500+Math.random()*2000}
  else if(c.k==='btn'){v=Math.floor(Math.random()*Math.min(3,c.o.length));ms=1500+Math.random()*2500}
  else return;
  if(c.sp&&v!=null){const k=c.sp.ord.indexOf(v);ms=(c.sp.t0-c.t0+c.sp.st*(k+.5+(Math.random()<.5?c.o.length:0)))*VEL}
  timers.push({left:ms,res:()=>{if(f===FLOW&&cur&&cur.id===id)responde(BOT,id,v==null?1:v,Date.now(),Date.now())}})}
/* ---------- voz con subtítulos ---------- */
const bolsa={};
function linea(k){const g=(GUION[S.lang]||GUION.es)[k];if(!g)return null;let b=bolsa[k];if(!b||!b.length)b=bolsa[k]=shuffle(g.map((_,i)=>i));const i=b.pop();return[k+'_'+i,g[i]]}
async function habla(k,t){const f=FLOW;if(f!==FLOW)return;vStop();const my=A.tk;globo(t);const est=900+t.length*62;
  if(VEL>1.5){await sleep(Math.min(est,4000));return}
  duck(true);const d=await vPlay(k,my);if(f!==FLOW)return gone();
  await sleep(d?d*1000+120:est);if(my===A.tk)duck(false)}
async function di(...ks){for(const k of ks){const l=linea(k);if(l)await habla(...l)}if(ks.length)globo('')}
const nomv=u=>'n_'+P(u).c;
/* ---------- preguntas ---------- */
const vistas=()=>store.get('tar-usadas')||[];
function marca(id){S.us.push(id);const v=vistas().filter(x=>x!==id);v.push(id);store.set('tar-usadas',v.slice(-900));save()}
// nunca repite en la partida; prefiere lo que no ha salido en partidas anteriores
function toma(l,filtro){let c=l.filter(q=>!S.us.includes(q.id));if(filtro){const d=c.filter(filtro);if(d.length)c=d}if(!c.length){const ids=new Set(l.map(q=>q.id));S.us=S.us.filter(x=>!ids.has(x));c=l}
  const v=new Set(vistas()),n=c.filter(q=>!v.has(q.id));const q=rnd(n.length?n:c);marca(q.id);return q}
const tx=q=>q[S.lang]||q.es;
function pickQ(o){o=o||{};const pr=S.ri/Math.max(1,S.plan.length-1),r=Math.random(),n=o.n||(r<.45-pr*.25?1:r<.93-pr*.08?2:3);
  const q=toma(DATOS.q,q=>(!o.t||q.t===o.t)&&(!o.f||o.f(q))&&(o.t||q.t!==S.lt)&&q.n===n)||0;S.lt=q.t;
  const t=tx(q),ix=shuffle([0,1,2,3]),ok=ix.indexOf(q.c),hide={};
  jug().forEach(p=>{if(p.pk)hide[p.u]=rnd([0,1,2,3].filter(i=>i!==ok))});
  return{id:q.id,t:q.t,q:t.q,o:ix.map(i=>t.o[i]),ok,d:t.d,hide}}
const secsQ=q=>13+Math.ceil(q.q.length/22)+Math.ceil(q.o.join('').length/40);
/* ---------- piezas comunes ---------- */
async function pregunta(q,o){o=o||{};// todos contestan
  music('piensa');tvQ(q,{op:true,...o});const f=FLOW;if(!o.muda&&A.ctx&&VEL<=1.5){vStop();const my=A.tk;duck(true);vPlay(o.voz||q.id,my).then(d=>{if(d&&f===FLOW)sleep(d*1000+100).then(()=>{if(my===A.tk)duck(false)})})}
  const a=await ask({k:'op',who:cont(o.sin),ti:tr('t')[q.t]||'',tx:o.txm||q.q,o:q.o,hide:o.sinayuda?null:q.hide,okI:o.falla?(q.ok+1)%q.o.length:q.ok,secs:o.secs||secsQ(q),fx:o.fx,md:o.md,cont:1});
  if(A.cur)vStop();const r={a,ok:[],ko:[],no:[]};porHora(a).forEach(u=>{if(P(u))(((a[u].v===q.ok)!==!!o.falla)?r.ok:r.ko).push(u)});cont(o.sin).forEach(u=>{if(!a[u])r.no.push(u)});return r}
const PROP=[50,30,10];
function anota(r,base,prop,mal){const d={};r.ok.forEach((u,i)=>d[u]=pts(u,base+((prop||[])[i]||0)));r.ko.forEach(u=>d[u]=mal?pts(u,-mal):0);r.no.forEach(u=>d[u]=0);
  r.ok.forEach(u=>{const p=P(u);p.ok++;p.ra++;p.rm=0});r.ko.concat(r.no).forEach(u=>{const p=P(u);p.ra=0;p.rm++});return d}
function resultado(r,d,txt){ultimo={};Object.keys(d).forEach(u=>ultimo[u]=[r.ok.includes(u)?1:r.ko.includes(u)?0:2,d[u],txt||''])}
async function cierra(q,r,d,o){o=o||{};// marca avance antes de enseñar nada: una recarga no repite ni duplica puntos
  resultado(r,d,q.o&&!o.sintxt?q.o[q.ok]:'');S.qi++;save();pushState(1);music('off');fx.redoble();await sleep(900);
  tvSol(q,r,d,o);(r.ok.length?fx.bien:fx.mal)();await sleep(700);if(!o.callado)await comenta(r,q);await sleep(q.d?2600:1300)}
async function comenta(r){const n=r.ok.length+r.ko.length+r.no.length,x=Math.random();if(Math.random()<.1)return;
  if(!r.ok.length)return di('ninguno');
  if(n>=2&&r.ok.length===n&&x<.75)return di('todos');
  if(n>=3&&r.ok.length===1&&x<.6){tvFoco(r.ok[0]);return di(nomv(r.ok[0]),'uno_solo')}
  if(n>=4&&r.ok.length===n-1&&x<.6)return di('uno_falla');
  const ra=r.ok.find(u=>P(u).ra===3);if(ra){tvFoco(ra);return di(nomv(ra),'racha')}
  const rm=r.ko.find(u=>P(u).rm===4);if(rm){tvFoco(rm);return di(nomv(rm),'racha_mala')}
  if(x<.36){tvFoco(r.ok[0]);return di(nomv(r.ok[0]),Math.random()<.5?'bien_rapido':'b_'+P(r.ok[0]).c)}
  if(x<.62&&r.ko.length){const u=rnd(r.ko);tvFoco(u);return di(nomv(u),'m_'+P(u).c)}
  if(x>.9)return di('chiste');
  return di('algunos')}
const TEMAS=['mus','cin','dep','geo','nat','his','com','len','gen'];
/* ---------- rondas ---------- */
const R={
calenta:{async q(){const q=pickQ(),r=await pregunta(q);await cierra(q,r,anota(r,100,PROP))}},
vf:{async q(){const v=toma(DATOS.vf),t=tx(v),q={id:v.id,t:'vf',q:t.q,o:[tr('verdad'),tr('mentira')],ok:v.v?0:1,d:t.d,hide:{}};const r=await pregunta(q,{secs:14+t.q.length/20});const d=anota(r,100,PROP);
  resultado(r,d,q.o[q.ok]);S.qi++;save();pushState(1);music('off');fx.redoble();await sleep(900);tvSol(q,r,d);(r.ok.length?fx.bien:fx.mal)();await sleep(500);await di(v.v?'vf_verdad':'vf_mentira');await sleep(2400)}},
temas:{async q(){const o=shuffle(TEMAS).slice(0,4);music('piensa');tvTemas(o);di('temas_va');const a=await ask({k:'btn',who:cont(),ti:tr('mtema'),o:o.map(t=>tr('t')[t]),secs:11});
  const n=o.map((_,i)=>Object.values(a).filter(x=>x.v===i).length),mx=Math.max(...n),t=o[rnd(n.map((x,i)=>x===mx?i:-1).filter(i=>i>=0))];tvTemas(o,n,t);fx.zas();await sleep(1700);
  const q=pickQ({t}),r=await pregunta(q);await cierra(q,r,anota(r,100,PROP))}},
dedo:{async q(){const q=pickQ();
  if(S.puls==='color'){const r=await pregunta(q),d={};r.ko.forEach(u=>d[u]=pts(u,-50));r.ok.forEach((u,i)=>d[u]=i?0:pts(u,200));r.no.forEach(u=>d[u]=0);r.ok.forEach(u=>{P(u).ok++;P(u).ra++;P(u).rm=0});r.ko.forEach(u=>{P(u).ra=0;P(u).rm++});await cierra(q,r,d,{antes:antes(r.a,r.ok)});return}
  const r={a:{},ok:[],ko:[],no:[]},d={};let vis=false;music('piensa');tvQ(q,{op:false});const f=FLOW;let my=null;if(A.ctx&&VEL<=1.5){vStop();my=A.tk;duck(true);vPlay(q.id,my).then(x=>{if(x&&f===FLOW)sleep(x*1000).then(()=>{if(my===A.tk)duck(false)})})}
  for(let k=0;k<3;k++){const quien=cont().filter(u=>!r.ko.includes(u));if(!quien.length)break;
    const a=await ask({k:'buzz',who:cont(),x:r.ko.slice(),ti:tr('t')[q.t],tx:q.q,o:vis?q.o:null,first:true,secs:(vis?9:13)+q.q.length/22});
    const l=porHora(a).filter(u=>P(u));if(!l.length)break;const u=l[0];vStop();fx.dedo();music('prisa');vis=true;tvQ(q,{op:true,quien:u});tvAntes(antes(a,l));
    if(Math.random()<.4||k)di(nomv(u));else di(nomv(u),'pulsa');
    const b=await ask({k:'op',who:[u],ti:tr('t')[q.t],tx:q.q,o:q.o,hide:q.hide,okI:q.ok,secs:9,lee:900});const x=b[u];const w=P(u)?u:null;if(!w)continue;
    if(x&&x.v===q.ok){r.ok.push(u);d[u]=pts(u,150);P(u).ok++;P(u).ra++;P(u).rm=0;break}
    r.ko.push(u);d[u]=(d[u]||0)+pts(u,-50);P(u).ra=0;P(u).rm++;ultimo={[u]:[0,d[u],'']};save();fx.mal();tvMal(u,x?x.v:null);pushState(1);
    await di(x?(Math.random()<.5?'mal_buzz':'m_'+P(u).c):'tarde_buzz');if(cont().some(z=>!r.ko.includes(z))&&k<2){await di('rebote');tvQ(q,{op:true,malas:Object.values(b).map(z=>z.v)});music('piensa')}}
  cont().forEach(u=>{if(d[u]==null)d[u]=0;if(!r.ok.includes(u)&&!r.ko.includes(u))r.no.push(u)});
  await cierra(q,r,d,{callado:true});
  if(r.ok.length){tvFoco(r.ok[0]);await di(Math.random()<.5?'bien_buzz':'b_'+P(r.ok[0]).c)}else await di(r.ko.length?'ninguno':'nadie_pulsa');await sleep(600)}},
robo:{async q(){const q=pickQ(),r=await pregunta(q),d=anota(r,50);const ladron=r.ok[0];
  if(!ladron){await cierra(q,r,d,{callado:true});await di('robo_nadie');return}
  // el avance se guarda después del robo, para que no se pierda si se recarga en medio
  resultado(r,d,q.o[q.ok]);save();pushState(1);music('off');fx.redoble();await sleep(900);tvSol(q,r,d,{antes:antes(r.a,r.ok)});fx.bien();await sleep(1900);
  const v=await victima(ladron,'mroba',10,'roba_elige');if(P(ladron)){const n=v?-pts(v,-150):0;pts(ladron,v?n:150);S.qi++;S.robos=(S.robos||0)+1;save();ultimo={[ladron]:[1,v?n:150,'']};if(v)ultimo[v]=[0,-n,''];pushState(1);
    fx.zas();tvRobo(ladron,v,v?n:150);await di('robado');await sleep(900)}else S.qi++}},
faenas:{async q(){const tipos=['niebla','siesta','vocales'].concat(S.puls==='rojo'?[]:['terremoto']),px={};cont().forEach(u=>px[u]=rnd(tipos));music('prisa');tvMsg(tr('faenas'),'',px);di('faena_elige');
  const obj=cont(),a=await ask({k:'pick',who:cont(),nomio:1,ti:tr('mfaena'),px,o:obj,secs:13}),fxs={},l=[];
  porHora(a).forEach(u=>{const v=a[u].v;if(!P(u)||!P(v))return;const e=fxs[v]=fxs[v]||[];l.push([u,v,px[u]]);if(e.length<2&&!e.includes(px[u]))e.push(px[u])});
  tvFaenas(l);if(l.length){fx.zas();const m=Object.keys(fxs).find(v=>l.filter(x=>x[1]===v).length>=3);if(m){tvFoco(m);await di(nomv(m),'faena_mucha')}else await sleep(1800+l.length*250)}
  const q=pickQ(),r=await pregunta(q,{fx:fxs,secs:secsQ(q)+3});await cierra(q,r,anota(r,100,PROP))}},
apuesta:{async q(){const q=pickQ();music('piensa');tvMsg(tr('t')[q.t],tr('apostad'));di('apuesta_va');const V=[50,100,200,500],a=await ask({k:'btn',who:cont(),ti:tr('mapuesta')+' · '+tr('t')[q.t],o:['50','100','200',tr('todo')+' (500)'],secs:12}),ap={};
  cont().forEach(u=>{const n=a[u]?V[a[u].v]:50;ap[u]=Math.min(n,Math.max(50,P(u).p))});const r=await pregunta(q,{sub:ap}),d={};
  r.ok.forEach(u=>{d[u]=pts(u,ap[u]);P(u).ok++;P(u).ra++;P(u).rm=0});r.ko.concat(r.no).forEach(u=>{d[u]=pts(u,-ap[u]);P(u).ra=0;P(u).rm++});
  const g=r.ok.find(u=>ap[u]>=400),m=r.ko.find(u=>ap[u]>=400);await cierra(q,r,d,{callado:!!(g||m)});if(g||m){tvFoco(g||m);await di(nomv(g||m),g?'apuesta_gorda':'apuesta_ruina');await sleep(600)}}},
mayoria:{async q(){const m=toma(DATOS.ma),t=tx(m).q,o=jug().map(p=>p.u);music('piensa');tvMsg(t,tr('mvota'));habla(m.id,t).then(()=>globo(''));const a=await ask({k:'pick',who:cont(),ti:tr('mvota'),tx:t,o,secs:17});
  const n={};Object.values(a).forEach(x=>n[x.v]=(n[x.v]||0)+1);const mx=Math.max(0,...Object.values(n)),top=Object.keys(n).filter(u=>n[u]===mx&&P(u)),r={a,ok:[],ko:[],no:[]},d={};
  cont().forEach(u=>{if(!a[u])r.no.push(u);else(top.includes(a[u].v)?r.ok:r.ko).push(u);d[u]=0});r.ok.forEach(u=>d[u]+=pts(u,100));top.forEach(u=>{if(d[u]!=null)d[u]+=pts(u,50)});
  resultado(r,d);S.qi++;save();pushState(1);music('off');fx.redoble();await sleep(1000);tvVotos(t,n,top,d);if(top.length){fx.gana();await sleep(900);if(top.length===1)await di(nomv(top[0]),'mayoria_gana');else await di('mayoria_gana')}await sleep(1500)}},
olla:{async q(){music('prisa');const js=cont();let porra={};if(js.length>2){tvMsg(tr('porra'),'');di('olla_porra');porra=await ask({k:'pick',who:js,ti:tr('mporra'),o:js,secs:10})}
  let h=rnd(js.filter(alive).length?js.filter(alive):js);fuse={left:32000+Math.random()*24000};tvOlla(h);await di('olla_va');
  const corta=q=>tx(q).q.length<66&&tx(q).o.every(x=>x.length<22);let ult=null;
  while(fuse.left>0){const q=pickQ({n:Math.random()<.65?1:2,f:corta});tvOlla(h,q);const a=await ask({k:'op',who:[h],ti:tr('mtienes'),tx:q.q,o:q.o,hide:q.hide,okI:q.ok,secs:11,mecha:1,lee:700,max:15000/VEL});if(!P(h)){h=rnd(cont());continue}
    if(fuse.left<=0)break;const x=a[h];
    if(x&&x.v===q.ok){pts(h,30);fx.bien();tvOlla(h,q,x.v);const v=S.pl.length<2?h:await victima(h,'mpasa',5,null,true);if(fuse.left<=0)break;ult=h;h=v||rnd(cont().filter(u=>u!==h));tvOlla(h);if(Math.random()<.6)di('olla_pasa');else fx.zas();await sleep(700)}
    else{fx.mal();tvOlla(h,q,x?x.v:-1);await sleep(1300);if(!alive(h)&&cont().filter(alive).length)h=rnd(cont().filter(alive))}}
  fuse=null;vStop();const d={};cont().forEach(u=>d[u]=0);if(P(h))d[h]=pts(h,-200);const ac=Object.keys(porra).filter(u=>porra[u].v===h&&P(u));ac.forEach(u=>d[u]=(d[u]||0)+pts(u,100));
  ultimo={};Object.keys(d).forEach(u=>ultimo[u]=[u===h?0:ac.includes(u)?1:2,d[u],'']);S.qi++;save();pushState(1);music('off');fx.boom();tvBoom(h,ac,d);await sleep(1300);if(P(h))await di(nomv(h),'olla_boom');await sleep(1500)}},
reves:{async q(){if(!S.rv||!S.rv.length)S.rv=shuffle(['falla','boca','letras','lento']);const md=S.rv.pop(),q=pickQ(md==='letras'?{f:q=>tx(q).q.length<75}:{});
  music('off');for(const k of ['uno','dos','tres']){tv123(k);fx[k]();await sleep(620)}fx.reves();tvNorma(md);await di('v_'+md);await sleep(700);
  const alr=s=>[...s].reverse().join(''),o={md};
  if(md==='letras'){o.muda=1;o.txm=alr(q.q);o.ver=alr(q.q);o.secs=secsQ(q)+9}if(md==='falla'){o.falla=1;o.sinayuda=1}if(md==='boca')o.boca=1;
  const r=await pregunta(q,o);let d;if(md==='falla')d=anota(r,100,PROP,50);else if(md==='lento'){d=anota(r,100);const u=r.ok[r.ok.length-1];if(u)d[u]+=pts(u,100)}else d=anota(r,120,PROP);
  await cierra(q,r,d,{falla:md==='falla',lento:md==='lento'?r.ok[r.ok.length-1]:null})}},
dj:{async listo(){let d=S.pl.find(p=>p.dj&&alive(p.u))||null;if(S.pl.filter(p=>p.u!==BOT).length<2)return false;if(d)return true;
    music('piensa');tvMsg(tr('quiendj'),tr('quiendj2'));di('dj_quien');const a=await ask({k:'btn',who:S.pl.filter(p=>p.u!==BOT).map(p=>p.u),ti:tr('quiendj'),o:[tr('yo')],secs:22,first:true}),u=porHora(a)[0];if(!u||!P(u))return false;
    S.pl.forEach(p=>p.dj=p.u===u);save();return true},
  async q(){let d=S.pl.find(p=>p.dj);if(!d){if(!await R.dj.listo()){S.rs=1e6;S.qi=99;return}d=S.pl.find(p=>p.dj)}music('off');let suena=false,c;
  for(let k=0;k<4&&!suena;k++){c=toma(DATOS.ca);tvDj(d.u);if(!k&&Math.random()<.7)di('dj_busca');const otros=S.pl.filter(p=>p.u!==d.u&&p.u!==BOT).map(p=>p.u);
    const a=await ask({k:'dj',who:S.pl.filter(p=>p.u!==BOT).map(p=>p.u),pv:{u:d.u,ti:c.ti,ar:c.ar},o:[0,1],secs:150,hasta:a=>a[d.u]||otros.filter(u=>a[u]).length>=Math.max(1,Math.ceil(otros.filter(alive).length/2))});
    if(!P(d.u))return;const x=a[d.u];if(x&&x.v===0)continue;if(!x&&!Object.keys(a).length)break;suena=true}
  if(!suena){S.qi++;S.djf=(S.djf||0)+1;if(S.djf>=2)S.rs=1e6;return}
  vStop();globo('');const art=Math.random()<.5,ix=shuffle([0,1,2,3]),op=[art?c.ar:c.ti].concat(art?c.xa:c.xt),q={id:c.id,t:'mus',q:tr(art?'cancion1':'cancion2'),o:ix.map(i=>op[i]),ok:ix.indexOf(0),d:'«'+c.ti+'», '+c.ar,hide:{}};
  jug().forEach(p=>{if(p.pk)q.hide[p.u]=rnd([0,1,2,3].filter(i=>i!==q.ok))});
  const r=await preguntaDj(q,d.u),x=anota(r,100,PROP);const n=r.ok.length+r.ko.length+r.no.length;if(!d.solodj&&n)x[d.u]=pts(d.u,Math.round(r.ok.reduce((s,u)=>s+x[u],0)/n/10)*10);
  S.msg={k:'djfin',u:d.u};await cierra(q,r,x,{callado:true,dj:d.u});await di('dj_fin');await sleep(1500);S.msg=null}},
final:{async q(){if(!S.pos){const l=jug(),mx=Math.max(...l.map(p=>p.p)),mn=Math.min(...l.map(p=>p.p));S.pos={};l.forEach(p=>S.pos[p.u]=mx>mn?Math.round(20*(p.p-mn)/(mx-mn)):0);save();tvCarrera();await sleep(3000)}
  jug().forEach(p=>{if(S.pos[p.u]==null)S.pos[p.u]=0});const pl=S.plan[S.ri],ult=S.rs>pl.s-28||S.qi>=26;if(ult){S.ultq=1;tvMsg(tr('ultima'),'');fx.reves();await di('final_doble')}
  const q=pickQ(),r=await pregunta(q,{doble:ult}),k=ult?2:1,d={};r.ok.forEach((u,i)=>d[u]=(8+([4,2,1][i]||0))*k);r.ko.forEach(u=>d[u]=-3*k);r.no.forEach(u=>d[u]=0);
  Object.keys(d).forEach(u=>{S.pos[u]=Math.max(0,S.pos[u]+d[u])});r.ok.forEach(u=>P(u).ok++);
  resultado(r,d,q.o[q.ok]);S.qi++;if(ult||meta().some(x=>x.v>=100))S.finfin=1;save();pushState(1);music('off');fx.redoble();await sleep(900);tvSol(q,r,d,{metros:1});(r.ok.length?fx.bien:fx.mal)();await sleep(1500);tvCarrera(d);fx.corre();if(S.finfin)await sleep(2600);else{await comenta(r);await sleep(900)}}}
};
// quién va dónde en la carrera: personas, o equipos por la media
function meta(){if(S.modo!=='eq')return jug().map(p=>({u:p.u,v:S.pos[p.u]||0,p:p.p})).sort((a,b)=>b.v-a.v||b.p-a.p);
  return teams().map(t=>({tm:t.i,v:t.m.reduce((s,p)=>s+(S.pos[p.u]||0),0)/t.m.length,p:t.p})).sort((a,b)=>b.v-a.v||b.p-a.p)}
async function preguntaDj(q,dj){tvQ(q,{op:true});const a=await ask({k:'op',who:cont(dj),ti:tr('t').mus,tx:q.q,o:q.o,hide:q.hide,okI:q.ok,secs:26,pv:{u:dj,suena:1}});const r={a,ok:[],ko:[],no:[]};porHora(a).forEach(u=>{if(P(u))(a[u].v===q.ok?r.ok:r.ko).push(u)});cont(dj).forEach(u=>{if(!a[u])r.no.push(u)});return r}
function antes(a,l){if(l.length<2)return'';const s=(a[l[1]].at-a[l[0]].at)/1000;return s<.01?'':s<2?tr('antes',{a:P(l[0]).n,b:P(l[1]).n,s:s.toFixed(2).replace('.',',')}):''}
async function victima(u,ti,secs,frase,mecha){let o=cont().filter(v=>rival(u,v));if(!mecha){const c=o.filter(v=>P(v).p>0);if(!c.length)return null;o=c}if(!o.length)return null;if(o.length===1&&mecha)return o[0];
  tvElige(u,ti);if(frase)di(nomv(u),frase);const a=await ask({k:'pick',who:[u],ti:tr(ti),o,secs,mecha,max:1e9});if(a[u])return a[u].v;const mx=rank().find(p=>o.includes(p.u));return mecha?rnd(o):mx?mx.u:o[0]}
/* ---------- plan de la noche: [ronda, segundos de juego] ---------- */
const PLAN={5:[['calenta',45],['robo',45],['dj',50],['faenas',50],['final',75]],
 30:[['calenta',145],['robo',150],['dedo',160],['dj',200],['reves',190],['mayoria',95],['olla',105],['robo',110],['faenas',185],['final',250]],
 50:[['calenta',200],['robo',210],['dedo',210],['vf',140],['dj',290],['temas',190],['reves',220],['mayoria',140],['olla',160],['robo',150],['apuesta',180],['faenas',230],['final',290]]};
function hazPlan(){const n=S.pl.filter(p=>p.u!==BOT).length;let l=PLAN[S.dur].map(([r,s])=>({r,s}));
  const otra=()=>['vf','temas','apuesta'].find(r=>!l.some(x=>x.r===r))||'calenta';
  l.forEach(x=>{if((x.r==='mayoria'&&jug().length<3)||(x.r==='dj'&&n<2))x.r=otra()});S.plan=l;S.corta=0}
// La partida se ajusta sola a la hora prometida: cada ronda recibe su parte del tiempo que queda (S.tt no cuenta las pausas).
const META={30:33*60,50:52.5*60};
function reparte(){const T=META[S.dur],l=S.plan.slice(S.ri),p=l[0];if(!T||!p)return;p.b=p.b||p.s;
  const queda=T-(S.tt||0)-l.length*14,k=queda/l.reduce((a,x)=>a+(x.b||x.s),0);p.s=Math.round(p.b*Math.min(S.corta?1:1.7,Math.max(.7,k)))}
/* ---------- la partida ---------- */
// copia de los puntos al empezar cada pregunta: si se recarga a medias, se vuelve a ella y nada se suma dos veces
const foto=()=>{S.foto={ri:S.ri,qi:S.qi,p:S.pl.map(p=>[p.u,p.p,p.ok,p.ra,p.rm]),pos:S.pos?{...S.pos}:null};save()};
function deshaz(){const x=S.foto;if(!x||x.ri!==S.ri||x.qi!==S.qi)return;x.p.forEach(([u,p,ok,ra,rm])=>{const j=P(u);if(j)Object.assign(j,{p,ok,ra,rm})});if(x.pos)S.pos=x.pos}
async function run(){const f=FLOW;deshaz();try{
  if(!S.hola){S.hola=1;save();music('tabla');tvPortada();await di('hola');if(P(BOT))await di('hola_solo');else await di('hola2');await di('hola3')}
  while(S.ri<S.plan.length){const p=S.plan[S.ri],r=R[p.r];
    if(!S.ini){if(r.listo&&!await r.listo()){await di('r_dj_no');p.r=S.plan.some(x=>x.r==='vf')?'temas':'vf';save();continue}
      S.qi=0;S.rs=0;ultimo={};S.msg={k:'ronda',r:p.r};pushState(1);music('tabla');tvRonda(p.r);fx.zas();await sleep(500);await di(p.r==='robo'&&S.plan.findIndex(x=>x.r==='robo')<S.ri?'r_robo2':'r_'+p.r);await sleep(900);S.ini=1;S.rs=0;S.msg=null;reparte();save()}
    // siempre al menos una pregunta; luego, mientras quede tiempo para otra
    const med=()=>S.qi?S.rs/S.qi:0;
    while(p.r==='final'?!S.finfin:(!S.qi||S.rs+med()*.55<p.s)){foto();await r.q()}
    if(p.r!=='final')await tabla();
    S.ri++;S.ini=0;S.qi=0;S.rs=0;save()}
  await finPartida()
 }catch(e){console.error(e);if(f!==FLOW)return;// un error nunca deja la tele parada: se salta a la siguiente pregunta
  cut();S.err=(S.err||0)+1;deshaz();S.qi++;save();globo((GUION[S.lang]||GUION.es).error[0]);setTimeout(()=>{if(S.sc==='juego')run()},1500)}}
async function tabla(){music('tabla');ultimo={};const l=rank(),pa=S.prev||{};S.msg={k:'tabla'};pushState(1);tvTabla(pa);await di('tabla');
  if(l.length>1){const sub=l.filter(p=>pa[p.u]!=null&&pa[p.u]-l.indexOf(p)>=2).sort((a,b)=>(pa[b.u]-l.indexOf(b))-(pa[a.u]-l.indexOf(a)))[0];
    if(l[0].p===l[1].p)await di('empate');else if(sub&&Math.random()<.6)await di(nomv(sub.u),'sube');else if(Math.random()<.6||l.length<3)await di(nomv(l[0].u),'lider');else await di(nomv(l[l.length-1].u),'ultimo')}
  S.prev={};l.forEach((p,i)=>S.prev[p.u]=i);save();await sleep(l.length>8?3800:2500);S.msg=null}
async function finPartida(){S.sc='fin';S.msg=null;save();const m=meta();music('off');tvCarrera(null,true);await di('meta');S.gan=m;save();pushState(1);tvPodio();fx.gana();await sleep(1200);
  if(S.modo==='eq')await di('gana_equipo');else await di(nomv(m[0].u),'gana');music('tabla');await di('adios')}
function nuevaS(o){return{v:1,room:null,key:null,sc:'lobby',lang:'es',modo:'ind',neq:2,dur:30,puls:'todo',pl:[],plan:[],ri:0,qi:0,rs:0,us:[],...o}}
function empieza(){if(S.sc!=='lobby'||!S.pl.some(p=>!p.solodj))return;if(jug().length===1&&!P(BOT))S.pl.push({u:BOT,n:S.lang==='ca'?'Sr. Esquellot':'D. Cencerro',c:'presen',p:0,tm:1,ok:0,ra:0,rm:0});
  if(S.modo==='eq'){const n=new Set(jug().map(p=>p.tm));if(jug().length<2)S.modo='ind';else if(n.size<2)jug().forEach((p,i)=>p.tm=i%S.neq)}
  hazPlan();S.sc='juego';S.ri=S.qi=S.rs=S.tt=0;save();pushState(1);tvJugadores();run()}
function salta(q){cut();if(paused)pausa(false);S.msg=null;if(S.sc!=='juego')return;
  if(q==='preg'){S.ini?S.qi++:0;if(S.plan[S.ri].r==='final'&&S.ultq)S.finfin=1}else if(q==='ronda'){if(S.plan[S.ri].r==='final')return;S.corta=1;S.ri++;S.ini=0;S.qi=0;S.rs=0}else if(q==='final'){const i=S.plan.findIndex(x=>x.r==='final');if(S.ri<i){S.corta=1;S.ri=i;S.ini=0;S.qi=0;S.rs=0}}
  save();pushState(1);run()}
let pauAt=0;function pausa(v){if(v===paused)return;paused=v;if(v){pauAt=Date.now();A.ctx&&A.ctx.suspend()}else{const d=Date.now()-pauAt;lastT=Date.now();if(cur){cur.t0+=d;cur.t1+=d;if(cur.sp)cur.sp.t0+=d;Object.values(cur.ans).forEach(a=>{a.at+=d})}A.ctx&&A.ctx.resume()}pushState(1);tvPausa()}
function otraPartida(){cut();const o=S;S=nuevaS({room:o.room,key:o.key,lang:o.lang,modo:o.modo,neq:o.neq,dur:o.dur,puls:o.puls,us:o.us});S.pl=o.pl.filter(p=>p.u!==BOT).map(p=>({...p,p:0,ok:0,ra:0,rm:0}));ultimo={};save();pushState(1);tvLobby()}
