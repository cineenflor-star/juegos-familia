const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const H=await (await b.newContext({viewport:{width:390,height:780}})).newPage();H.on('pageerror',e=>errs.push(e.message));
await H.goto('http://localhost:8099/?relay='+encodeURIComponent('http://localhost:8099/relay'));await H.evaluate(()=>localStorage.clear());await H.reload();await H.waitForTimeout(400);
const ins=await H.$$('.nm input');const N=['Germán','Maripaz','Eli','Nit','Tete'];for(let i=0;i<Math.min(ins.length,5);i++)await ins[i].fill(N[i]);
await H.click('#start');await H.waitForTimeout(600);await H.click('#go');await H.waitForTimeout(500);await H.click('#go');await H.waitForTimeout(800);
await H.evaluate(()=>{__t.sec()});await H.waitForTimeout(6000);await H.screenshot({path:'/tmp/t/n_sec.png'});
// try clicking through to a timer
for(let k=0;k<3;k++){const g=await H.$('#go');if(g){await g.click();await H.waitForTimeout(1500)}}
await H.screenshot({path:'/tmp/t/n_t.png'});const st=await H.$('#tstop');console.log('tstop',!!st);if(st){await st.click();await H.waitForTimeout(800);await H.screenshot({path:'/tmp/t/n_t2.png'})}
console.log(errs);await b.close()})();
