const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const H=await (await b.newContext({viewport:{width:430,height:900}})).newPage();H.on('pageerror',e=>errs.push(e.message));
await H.goto('http://localhost:8099/?relay='+encodeURIComponent('http://localhost:8099/relay'));await H.waitForTimeout(400);
const ins=await H.$$('.nm input');const N=['Germán','Maripaz','Eli'];for(let i=0;i<N.length;i++)await ins[i].fill(N[i]);
await H.click('#start');await H.waitForTimeout(600);
const faces=process.argv[2].split(',');const C=['astro','dino','elfo','noel','pirata','reina','reno','tiburon','vikingo','buzo','chef','vaquero'];
for(let fi=0;fi<faces.length;fi++){await H.click('#pics');await H.click('#pn'+fi);await H.waitForSelector('#avf',{state:'attached'});await H.setInputFiles('#avf',faces[fi]);await H.waitForSelector('#avok:not([hidden])',{timeout:20000});
 for(const c of C){await H.click('[data-c="'+c+'"]');await H.waitForTimeout(700);await (await H.$('#chwrap')).screenshot({path:'/tmp/t/a_'+fi+'_'+c+'.png'})}
 await H.click('#avok');await H.waitForTimeout(500)}
console.log(errs);await b.close()})();
