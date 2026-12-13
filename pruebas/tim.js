const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const H=await (await b.newContext({viewport:{width:390,height:780}})).newPage();H.on('pageerror',e=>errs.push(e.message));
await H.goto('http://localhost:8099/?relay='+encodeURIComponent('http://localhost:8099/relay'));await H.waitForTimeout(400);
const ins=await H.$$('.nm input');const N=['Germán','Maripaz','Eli'];for(let i=0;i<3;i++)await ins[i].fill(N[i]);await H.click('#start');await H.waitForTimeout(600);await H.click('#go');await H.waitForTimeout(500);await H.click('#go');await H.waitForTimeout(800);
const p=H.evaluate(()=>timerRun(30,'¡Acertado!').then(r=>({r,t:Date.now()})));const t0=Date.now();await H.waitForTimeout(2500);await H.screenshot({path:'/tmp/t/n_t.png'});
await H.click('#tstop');const r=await p;console.log('result',r.r,'ms',r.t-t0);
// end screen
await H.evaluate(()=>{S.stat={roba:[2,2,0],robado:[1,1,0],gana:[0,2,2]};S.medals=[1,0,0];theEnd()});await H.waitForTimeout(1200);await H.screenshot({path:'/tmp/t/n_end.png',fullPage:true});
console.log(errs);await b.close()})();
