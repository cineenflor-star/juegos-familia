const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const H=await (await b.newContext({viewport:{width:1180,height:820}})).newPage();H.on('pageerror',e=>errs.push(e.message));
await H.goto('http://localhost:8099/?relay='+encodeURIComponent('http://localhost:8099/relay'));await H.evaluate(()=>localStorage.clear());await H.reload();await H.waitForTimeout(400);
const ins=await H.$$('.nm input');const N=['Germán','Maripaz','Eli'];for(let i=0;i<3;i++)await ins[i].fill(N[i]);
console.log('durn',await H.$eval('#durn',e=>e.textContent));await H.selectOption('#speed','r');console.log('durn',await H.$eval('#durn',e=>e.textContent));
await H.screenshot({path:'/tmp/t/f_setup.png'});
await H.click('#start');await H.waitForTimeout(600);await H.click('#go');await H.waitForTimeout(500);await H.click('#go');await H.waitForTimeout(300);
// start a timer then jump to final mid-flow
H.evaluate(()=>timerRun(30));await H.waitForTimeout(1500);
await H.click('#bMenu');await H.waitForTimeout(300);await H.click('#mEnd');await H.waitForTimeout(300);await H.screenshot({path:'/tmp/t/f_conf.png'});await H.click('#mYes');
await H.waitForTimeout(3000);const t=await H.$eval('#panel',e=>e.innerText);console.log('panel:',t.slice(0,120).replace(/\n/g,' | '));
console.log('S',await H.evaluate(()=>JSON.stringify({ph:S.phase,pile:S.pile,hold:S.hold,speed:S.speed,rounds:S.rounds})));
await H.click('#go');await H.waitForTimeout(6000);console.log('panel2:',(await H.$eval('#panel',e=>e.innerText)).slice(0,120).replace(/\n/g,' | '));
console.log(errs);await b.close()})();
