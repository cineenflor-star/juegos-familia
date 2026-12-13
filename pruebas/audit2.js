const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const errs=[],posts=[],T0=Date.now();const ctxs=[];
const mk=async(w,h,t)=>{const c=await b.newContext({viewport:{width:w,height:h},permissions:['camera']});ctxs.push(c);const p=await c.newPage();p.on('pageerror',e=>errs.push(t+': '+e.message));p.on('request',r=>{if(r.method()==='POST'&&r.url().includes('/relay/'))posts.push([Date.now()-T0,t,(r.postData()||'').length,(r.postData()||'').slice(0,1)])});return p};
const H=await mk(1180,820,'host');
await H.goto('http://localhost:8099/?relay='+encodeURIComponent('http://localhost:8099/relay'));await H.waitForTimeout(400);
await H.evaluate(()=>{localStorage.clear()});await H.reload();await H.waitForTimeout(400);
const N=['Germán','Maripaz','Eli','Tete','Nit','Ana'];
for(let i=0;i<N.length;i++){let ins=await H.$$('.nm input');if(ins.length<=i){await H.click('#add');ins=await H.$$('.nm input')}await ins[i].fill(N[i])}
await H.selectOption('#rounds','1');
await H.click('#start');await H.waitForTimeout(800);
const url=await H.$eval('#jurl',e=>e.textContent);console.log('url has key',/#k=/.test(url));
const G=[];
for(let k=0;k<3;k++){const g=await mk(390,844,'g'+k);await g.goto(url);await g.waitForSelector('[data-k]',{timeout:20000});await g.click('[data-k="'+(k+1)+'"]');await g.waitForSelector('#avskip',{timeout:20000});await g.click('#avskip');G.push(g)}
await H.waitForTimeout(2000);
await G[0].screenshot({path:'/tmp/t/n_g0_lobby.png'});
let clicks=0,phases={},gacts=0,shot=0,off=false;
const end=Date.now()+9*60000;
while(Date.now()<end){
  const tt=Date.now()-T0;
  if(!off&&tt>90000&&tt<91000){await ctxs[2].setOffline(true);off=true;console.log('g1 offline')}
  if(off===true&&tt>130000){await ctxs[2].setOffline(false);off='back';console.log('g1 online')}
  for(const g of G){try{for(const sel of ['[data-b]','[data-v]','[data-t]','#hideM']){const v=await g.$(sel);if(v){await v.click();gacts++;if(shot<6){shot++;}}}
     const ns=await g.$$('[data-n]:not([disabled])');if(ns.length){await ns[Math.floor(Math.random()*ns.length)].click();gacts++}
     const p=await g.$('[data-p]');if(p){await (Math.random()<.5?p:await g.$('[data-p=""]')).click()}
     const li=await g.$('#labi');if(li){await li.fill('Regalo '+Math.floor(Math.random()*99));await g.click('#labb')}}catch(e){}}
  try{
    const st=await H.$('.stage');if(st&&await st.isVisible()){await st.click().catch(()=>{});}
    const bk=await H.$('#bk');if(bk&&await bk.isVisible()){await bk.click();clicks++;continue}
    const txt=await H.$eval('#panel',e=>e.innerText.slice(0,80)).catch(()=>'');
    if(/Feliz Navidad/.test(txt)){phases.end=Date.now()-T0;break}
    // el iPad espera a veces a los móviles: solo pulsa si lleva un rato igual
    const btns=await H.$$('#panel button:not([disabled])');
    if(btns.length&&Math.random()<.35){let bt=await H.$('#panel button.primary:not([disabled])');if(!bt||Math.random()<.2)bt=btns[Math.floor(Math.random()*btns.length)];await bt.click().catch(()=>{});clicks++}
  }catch(e){}
  await H.waitForTimeout(300);
}
await H.screenshot({path:'/tmp/t/n_host_end.png'});await G[1].screenshot({path:'/tmp/t/n_g1_end.png',fullPage:true});
const S=await H.evaluate(()=>__t.S());
console.log(JSON.stringify({endMs:phases.end||null,clicks,gacts,turns:S.turnsDone,phase:S.phase,lab:S.lab,stat:S.stat,errs:errs.slice(0,8)}));
const byWho={};posts.forEach(p=>byWho[p[1]]=(byWho[p[1]]||0)+1);console.log('posts',posts.length,JSON.stringify(byWho));
const host=posts.filter(p=>p[1]==='host');const perMin={};host.forEach(p=>{const m=Math.floor(p[0]/60000);perMin[m]=(perMin[m]||0)+1});console.log('host per min',JSON.stringify(perMin));
console.log('plaintext posts',posts.filter(p=>p[3]!=='~'&&p[3]!=='{').length,'chunk/other',posts.filter(p=>p[3]==='{').length,'max len',Math.max(...posts.map(p=>p[2])));
await b.close()})();
