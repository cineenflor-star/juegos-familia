// salto, recarga y pausa en la entrada
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const U='http://localhost:8100/al-reves-prueba/nueva.html?pc=0&vel=1&relay='+encodeURIComponent('http://localhost:8100/relay')+'&mq='+encodeURIComponent('ws://localhost:9101,ws://localhost:9102');
const una=async modo=>{const c=await b.newContext({viewport:{width:1600,height:900}}),H=await c.newPage(),m=await(await b.newContext({viewport:{width:390,height:844},hasTouch:true})).newPage();const er=[];for(const p of[H,m])p.on('pageerror',e=>er.push(e.message));H.on('response',r=>r.status()>=400&&er.push(r.url()));
await H.goto(U);await H.click('#go');await m.goto(await H.evaluate(()=>urlMando()));await m.fill('#nom','Ana');await m.click('#ent');await m.waitForSelector('#ed');await H.waitForTimeout(400);await H.click('#emp');await H.waitForTimeout(5000);
const s=()=>H.evaluate(()=>({ri:S.ri,ini:S.ini,h:S.hola,bt:!document.querySelector('#entra').hidden,t:cen.innerText.slice(0,60).replace(/\n/g,' '),rot:$('#rot').textContent,cine:document.body.className,mus:A.ctx&&A.ctx.state,niv:vLevel()}));
const l=[modo,await s()];if(modo==='salta'){await H.screenshot({path:'/tmp/w/entra.png'});await H.click('#entra')}
if(modo==='recarga'){await H.reload();await H.waitForTimeout(800);l.push(await H.evaluate(()=>[document.querySelector('#portada')?.innerText.slice(0,120),!!document.querySelector('#go')]));const g=await H.$('#go');if(g)await g.click()}
if(modo==='pausa'){await H.keyboard.press('p');await H.waitForTimeout(500);const a=await s();await H.waitForTimeout(3000);l.push(a,await s());await H.keyboard.press('p')}
await H.waitForTimeout(6000);l.push(await s());console.log(l.map(x=>JSON.stringify(x)).join('\n'),'\n',er);await c.close()};
await Promise.all(['salta','recarga','pausa'].map(una));await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
