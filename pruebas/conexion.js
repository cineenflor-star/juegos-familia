const {chromium}=require('playwright');
// modos: mq (ntfy agotado), nt (sin brokers), mix (un invitado solo tiene ntfy)
const mode=process.argv[2],R='http://localhost:8099/relay',base='http://localhost:8099/?relay='+encodeURIComponent(R)+'&mq=';
const MQS=encodeURIComponent('ws://localhost:9001,ws://localhost:9002,ws://localhost:9'),DEAD=encodeURIComponent('ws://localhost:9');
(async()=>{const b=await chromium.launch(),errs=[],posts={};
const mk=async(w,h,t)=>{const c=await b.newContext({viewport:{width:w,height:h},screen:{width:w,height:h}});if(mode==='mq')await c.route('**/relay/*',r=>r.request().method()==='POST'?r.fulfill({status:429,headers:{'Access-Control-Allow-Origin':'*'},contentType:'application/json',body:'{"code":42908}'}):r.continue());
 const p=await c.newPage();p.on('pageerror',e=>errs.push(t+' '+e.message));p.on('request',r=>{if(r.method()==='POST')posts[t]=(posts[t]||0)+1});return [p,c]};
const [H,hc]=await mk(1180,820,'host');await H.goto(base+(mode==='nt'?DEAD:MQS));await H.waitForTimeout(400);
const ins=await H.$$('.nm input');for(let i=0;i<4;i++)await ins[i].fill(['Ana','Beto','Caro','Dani'][i]);await H.click('#start');await H.waitForTimeout(700);
let url=await H.$eval('#jurl',e=>e.textContent);const G=[];
for(let k=0;k<3;k++){const [g,c]=await mk(390,844,'g'+k);const t=Date.now();let u=url;if(mode==='mix'&&k===2)u=url.replace(/mq=[^#&]*/,'mq='+DEAD);
 await g.goto(u);await g.waitForSelector('[data-k]',{timeout:60000});console.log('g'+k,'unido en ms',Date.now()-t);await g.click('[data-k="'+(k+1)+'"]');await g.waitForSelector('#avskip',{timeout:20000});await g.click('#avskip');G.push([g,c])}
await H.waitForTimeout(2500);console.log('lobby',await H.$eval('#glist',e=>e.innerText));
await H.click('#go');await H.waitForTimeout(500);
// corte breve del invitado 0 durante una votación
await G[0][1].setOffline(true);await G[0][0].waitForTimeout(500);H.evaluate(()=>{__t.voto(0)});await H.waitForTimeout(3000);await G[0][1].setOffline(false);
for(const [g] of G){const t=Date.now();await g.waitForSelector('[data-v]',{timeout:40000});await g.click('[data-v="2"]');console.log('votó',Date.now()-t)}
await H.waitForTimeout(3000);console.log('panel',(await H.$eval('#panel',e=>e.innerText)).slice(0,160).replace(/\n/g,' | '),'votos',await H.evaluate(()=>JSON.stringify(NET.votes)));
// foto grande, en trozos
await G[1][0].evaluate(()=>send({t:'ava',id:store.get('rbs-gid'),name:'Caro',img:'data:image/jpeg;base64,'+'A'.repeat(30000),c:null}));await H.waitForTimeout(mode==='nt'?6000:2000);
console.log('foto',await H.evaluate(()=>AV['Caro']?AV['Caro'].length:null),'posts ntfy',JSON.stringify(posts));
if(mode==='mq'){const [w]=await mk(390,844,'solo');await hc.setOffline(true);await w.goto(url.replace(/sala=[^&]+/,'sala=rbs-noexiste'));await w.waitForTimeout(8000);await w.screenshot({path:'/tmp/w/espera.png'});await w.click('#asHost');await w.waitForSelector('#start');console.log('pasa a principal',w.url().includes('sala')?'NO':'ok');await w.screenshot({path:'/tmp/w/setup.png',fullPage:true})}
console.log('errores',errs);await b.close()})().catch(e=>{console.log('FALLO',e.message);process.exit(1)});
