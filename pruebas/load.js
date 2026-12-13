const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const P=await b.newPage();const e=[];P.on('pageerror',x=>e.push(x.message));P.on('console',m=>{if(m.type()==='error')e.push('c '+m.text())});
await P.goto('http://localhost:8099/?relay='+encodeURIComponent('http://localhost:8099/relay'));await P.waitForTimeout(1500);console.log(e);await b.close()})();
