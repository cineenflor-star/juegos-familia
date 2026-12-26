// la regla de la carrera: con 3 fallos se llega, con 4 no; gana quien más acierta y, a igualdad, quien responde antes
const {chromium}=require('playwright');const P=process.env.PAG||'nueva.html';(async()=>{const b=await chromium.launch();let mal=0;
const uno=async(dur,casos,espera)=>{const p=await b.newPage({viewport:{width:1600,height:900}}),er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('http://localhost:8100/al-reves-prueba/'+P+'?pc=0&vel=6&relay=http://localhost:8100/relay&mq=ws://localhost:9101');await p.click('#go');await p.waitForTimeout(400);
await p.evaluate(({dur,casos})=>{S.dur=dur;S.pl=casos.map((x,i)=>({u:x.n,n:x.n,c:CH[i],p:x.p||0,tm:0,ok:0,ra:0,rm:0}));setInterval(()=>S.pl.forEach(p=>seenAt[p.u]=Date.now()),300);let ult='',n=0;const N={5:6,20:8,30:10,50:12}[dur];
setInterval(()=>{const c=cur;if(!c||c.fin||c.k!=='op'||c.id===ult)return;ult=c.id;const k=n++;casos.forEach(x=>{const falla=(x.f||[]).includes(k);setTimeout(()=>responde(x.n,c.id,falla?(c.okI+1)%c.o.length:c.okI,Date.now(),Date.now()),30+c.dur*x.t)})},20);
$('#stage').classList.remove('sala');S.sc='juego';S.plan=[{r:'final',s:100}];S.ri=0;S.ini=1;S.qi=0;S.rs=0;S.hola=1;run()},{dur,casos});
let r;for(let i=0;i<300;i++){r=await p.evaluate(()=>({sc:S.sc,qi:S.qi,g:S.gan&&S.gan.map(x=>[x.u,Math.round(x.v)])}));if(r.g)break;await p.waitForTimeout(150)}
const ok=r.g&&espera(r)&&!er.length;if(!ok)mal++;console.log(dur,ok?'BIEN':'MAL',JSON.stringify(r),er.join());await p.close()};
const u3=[0,1,2],T=[];for(const[d,N]of[[5,6],[20,8],[30,10],[50,12]]){const u=k=>Array.from({length:k},(_,i)=>i),v=(r,n)=>r.g.find(x=>x[0]===n)[1];
// sin puntos de por medio: con 3 fallos se llega y con 4 no
T.push(uno(d,[{n:'tres',f:u(3),t:.6},{n:'cuatro',f:u(4),t:.05}],r=>r.g[0][0]==='tres'&&r.g[0][1]>=100&&r.g[1][1]<100));
T.push(uno(d,[{n:'lento',f:u(3),t:.8},{n:'rapido',f:u(3),t:.1}],r=>r.g[0][0]==='rapido'&&r.g.every(x=>x[1]>=100)));
// con los mismos aciertos los puntos mandan: el líder gana aunque conteste algo más lento, y el último llega igualmente
T.push(uno(d,[{n:'puntos',f:u(3),t:.6,p:3000},{n:'cero',f:u(3),t:.2}],r=>r.g[0][0]==='puntos'&&v(r,'puntos')-v(r,'cero')>3));
// se puede remontar: dos aciertos más valen más que toda la ventaja
if(N>6)T.push(uno(d,[{n:'puntos',f:u(3),t:.5,p:3000},{n:'cero',f:u(1),t:.5}],r=>r.g[0][0]==='cero'));
T.push(uno(d,[{n:'cinco',f:u(5),t:.7,p:3000},{n:'cuatro',f:u(4),t:.1}],r=>v(r,'cuatro')<100&&v(r,'cinco')<100))}
await Promise.all(T);await b.close();process.exit(mal)})().catch(e=>{console.log(e.message);process.exit(1)})
