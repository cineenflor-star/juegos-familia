// Cada tipo de pregunta se contesta SOLO desde el móvil: el iPad no pulsa nada. Si el iPad no avanza, falla.
// Uso (con mock.js y broker.js en marcha): node pruebas/botones.js
const {chromium}=require('playwright');const R='http://localhost:8099/relay';
const base='http://localhost:8099/?relay='+encodeURIComponent(R)+'&mq='+encodeURIComponent('ws://localhost:9001,ws://localhost:9002');
(async()=>{const b=await chromium.launch(),errs=[];let mal=0;
const mk=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/comun/util.js*',async r=>{const x=await r.fetch();r.fulfill({response:x,body:(await x.text()).replace('const sleep=ms=>{','const sleep=ms=>{ms=Math.min(ms,40);')})});return p};
const H=await mk(1180,820);await H.goto(base);await H.waitForSelector('.nm input');
const ins=await H.$$('.nm input');for(let i=0;i<4;i++)await ins[i].fill(['Ana','Beto','Caro','Dani'][i]);await H.click('#start');await H.waitForSelector('#jurl',{state:'attached'});
const url=await H.$eval('#jurl',e=>e.textContent),G=[];
for(const k of [0,1]){const g=await mk(390,844);await g.goto(url);await g.waitForSelector('[data-k]');await g.click('[data-k="'+k+'"]');await g.waitForSelector('#avskip');await g.click('#avskip');G.push(g)}
await H.waitForFunction(()=>guestCount()===2);
// prepara la partida y deja la respuesta en window.R
const prep=()=>H.evaluate(()=>{cutFlow();S.pile=0;S.emptyAt=0;S.phase='play';S.hold=[1,1,1,1];S.lab=[];S.power={Ana:['doble'],Beto:['hielo']};S.minis=true;layoutGame();window.R=undefined;window.done=(i,t)=>{window.R='done: '+t};window.showAct=(i,k)=>{window.R='showAct '+k};window.charShow=async()=>{}});
const caso=async(nombre,ini,movil,espera)=>{await prep();try{await H.evaluate(ini);await movil();await H.waitForFunction(espera||(()=>window.R!==undefined),null,{timeout:6000});console.log('OK  ',nombre)}catch(e){mal++;console.log('MAL ',nombre,e.message.split('\n')[0])}};
const toca=(g,s)=>G[g].click(s,{timeout:8000});
await caso('tirar el dado',()=>{hostOrPhone(['go'],{k:'btn',title:'x',opts:['Tirar']},0).then(v=>window.R=v)},()=>toca(0,'[data-b="0"]'));
await caso('segunda opción',()=>{hostOrPhone(['a','b'],{k:'btn',title:'x',opts:['A','B']},0,v=>v===0||v===1).then(v=>window.R=v)},()=>toca(0,'[data-b="1"]'),()=>window.R===1);
await caso('robar: elegir a quién',()=>{ACTS.robar.run(0)},()=>toca(0,'[data-n="2"]'),()=>/Ana.*Caro/.test(window.R));
await caso('elegir a dos personas',()=>{ACTS.otros.run(1)},async()=>{await toca(1,'[data-n="2"]');await toca(1,'[data-n="3"]')},()=>/Caro.*Dani/.test(window.R));
await caso('quedarse como está',()=>{pickNames('¿Qué regalo?','x',[1,2],1,'Me quedo como estoy',0).then(v=>window.R=v)},()=>toca(0,'[data-n="x"]'),()=>window.R===null);
await caso('elegir reto',()=>{reto(0)},()=>toca(0,'[data-b="2"]'),()=>!!document.querySelector('#ok'));
await caso('elige tu destino',()=>{destino(0)},async()=>{await toca(0,'[data-b="1"]')});
await caso('ganar un duelo',()=>{S.hold=[1,1,0,0];const r=Math.random;let k=0;Math.random=()=>[.1,.9,.1][k++%3];duel(0);window._r=r;},async()=>{await H.waitForSelector('#go');await H.click('#go');
  const w=await H.waitForFunction(()=>NET.ask&&NET.ask.who).then(h=>h.jsonValue());await H.evaluate(()=>{Math.random=window._r});await toca(w==='Ana'?0:1,'[data-b="0"]')});
await H.evaluate(()=>{if(window._r)Math.random=window._r});
await caso('poder sobre uno mismo y contra otro, y votar',()=>{phoneVote('cante').then(v=>window.R=JSON.stringify({w:v.w,v:NET.votes}))},async()=>{await toca(0,'[data-p="doble"]');await toca(1,'[data-p="hielo"]');await toca(1,'[data-t="Ana"]');
  await G[0].waitForSelector('.ice',{timeout:9000});for(let k=0;k<12;k++)await G[0].click('.ice',{force:true});await toca(0,'[data-v="3"]');await toca(1,'[data-v="3"]');await H.waitForFunction(()=>Object.keys(NET.votes).length===2);await H.click('#go')},()=>/"w":3/.test(window.R));
await caso('palabra secreta en el móvil',()=>{const id=phoneAsk({k:'secret',who:'Ana',title:'Mímica',text:'un reno'});window._s=id},async()=>{await G[0].waitForSelector('.mission',{timeout:8000});await H.evaluate(()=>{askDone(window._s);window.R=1})});
await caso('misión secreta',()=>{window._sh=window.shuffle;missionTwist()},async()=>{const k=await H.evaluate(()=>S.mis.Ana?0:1);await G[k].waitForSelector('#hideM',{timeout:8000});await toca(k,'#hideM');await H.evaluate(()=>{window.R=1})});
await caso('final: abrir mi regalo',()=>{S.phase='final';S.openQ=[0];openNext()},()=>toca(0,'[data-b="0"]'),()=>S.hold[0]===2&&!!document.querySelector('#ac'));
await caso('escribir qué me ha tocado',()=>{S.hold=[2,1,1,1];NET.stJ=null;pushState(true)},async()=>{await G[0].fill('#labi','bufanda');await toca(0,'#labb')},()=>S.lab[0]==='bufanda');
await caso('llega mi turno mientras escribo',()=>{S.hold=[2,1,1,1];S.lab=[];NET.stJ=null;pushState(true)},async()=>{await G[0].fill('#labi','buf');await G[0].focus('#labi');await H.evaluate(()=>{hostOrPhone(['go'],{k:'btn',title:'x',opts:['Tirar']},0).then(v=>window.R=v)});await G[0].waitForTimeout(500);await toca(0,'[data-b="0"]')});
console.log(mal?mal+' FALLOS':'todo bien',errs);await b.close();process.exit(mal?1:0)})().catch(e=>{console.log('FALLO',e.message);process.exit(1)});
