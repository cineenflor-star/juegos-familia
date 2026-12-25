// partida ya acabada -> abrir de nuevo -> ronda extra con 2 móviles, recargando el iPad a mitad
const {chromium}=require('playwright');const R='http://localhost:8099/relay';
const base='http://localhost:8099/?relay='+encodeURIComponent(R)+'&mq='+encodeURIComponent('ws://localhost:9001,ws://localhost:9002');
const OUT=process.env.OUT||'/tmp/';
(async()=>{const b=await chromium.launch(),errs=[];
const mk=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));return p};
const H=await mk(1180,820);await H.goto(base);
const N=['Ana','Beto','Caro','Dani','Eva'];
await H.evaluate(N=>{store.set('rbs-game',{names:N,rounds:0,speed:'r',twists:true,minis:true,phase:'end',hold:[2,2,2,2,2],lab:['gorro','taza','libro','vela','puzle'],pile:0,queue:[],turnsDone:7,emptyAt:5,lastTwist:0,dir:1,spinPos:0,openQ:[],medals:{0:1},hist:[],power:{},stat:{roba:[1]}});store.set('rbs-cfg',{names:N})},N);
await H.reload();console.log('botón:',await H.$eval('#resume',e=>e.textContent));await H.click('#resume');await H.waitForSelector('#extra');
const url=await H.evaluate(()=>joinURL());const G=[];
for(const k of [1,2]){const g=await mk(390,844);await g.goto(url);await g.waitForSelector('[data-k]');await g.click('[data-k="'+k+'"]');await g.waitForSelector('#avskip',{timeout:20000});await g.click('#avskip');G.push(g)}
await H.waitForTimeout(1000);await H.screenshot({path:OUT+'fin.png'});await H.click('#extra');await H.waitForTimeout(500);await H.screenshot({path:OUT+'intro.png'});await H.click('#go');
let reloaded=false,ipad=0,movil=0,mal=0,prev='',mov=0,foto=0;const end=Date.now()+75000;
while(Date.now()<end){
  const s=await H.evaluate(()=>S&&({p:S.phase,h:S.hold,l:S.lab,x:S.xq,c:S.cur}));if(s.p==='end')break;
  if(s.h.join()!=='2,2,2,2,2'||s.l.slice().sort().join()!=='gorro,libro,puzle,taza,vela')mal++;
  const l=s.l.join();if(prev&&l!==prev)mov++;prev=l;
  if(!reloaded&&s.x.length===2&&s.c!=null){reloaded=true;await H.reload();await H.click('#resume');await H.waitForTimeout(4000);console.log('tras recargar, móviles:',await H.evaluate(()=>guestCount()));continue}
  for(const g of G)for(const q of ['[data-b]','[data-n]:not([disabled])']){const e=await g.$(q);if(e){if(!foto){foto=1;await g.screenshot({path:OUT+'movil.png'})}await e.click({timeout:500}).catch(()=>{});movil++}}
  for(const e of await H.$$('.stage'))await e.click({timeout:300}).catch(()=>{});
  const who=await H.evaluate(()=>NET.ask&&NET.ask.who);
  if(who!=='Beto'&&who!=='Caro'){const e=await H.$('#panel button:not([disabled])');if(e){await e.click({timeout:500}).catch(()=>{});ipad++}}
  await H.waitForTimeout(250)}
console.log(JSON.stringify({fase:await H.evaluate(()=>S.phase),movimientos:mov,movil,ipad,mal,errs}));await b.close();
})().catch(e=>{console.log('FALLO',e.message);process.exit(1)});
