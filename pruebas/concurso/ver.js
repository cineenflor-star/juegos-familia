// Vista previa (ver.html): recorre todas las rondas pulsando solo en el móvil de muestra. Uso: node ver.js es|ca todo|color|rojo [vel]
const {chromium,devices}=require('playwright');const [L='es',PU='todo',V=6]=process.argv.slice(2);
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>m.type()==='error'&&err.push('consola '+m.text()));
let fuera=[];p.on('request',r=>{if(!/localhost|^blob|^data/.test(r.url()))fuera.push(r.url())});p.on('websocket',w=>fuera.push(w.url()));
await p.goto('http://localhost:8100/al-reves-prueba/ver.html?vel='+V);await p.tap('#ya');if(L==='ca')await p.tap('#len');await p.tap('[data-p=ron]');for(let i=0;i<['todo','color','rojo'].indexOf(PU);i++)await p.tap('#pul');
const g=()=>p.frames().find(x=>x.url().includes('movil.html'));let n=0,ok=0;const out=[];
for(const r of await p.evaluate(()=>RON)){await p.tap(`[data-r=${r}]`);const t=Date.now();let fin=false;while(Date.now()-t<60000){
  fin=await p.evaluate(()=>S.sc==='fin'&&!!document.querySelector('#otra')||/Fin de la muestra/.test(cen.textContent));if(fin)break;
  const id=await g().evaluate(async()=>{const q=st&&st.q;if(!q)return null;const s=document.querySelector('.siesta');if(s){s.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return null}if(document.querySelector('canvas.tapa'))return null;
    const l=[...document.querySelectorAll('#app [data-i]:not(.hid),#app [data-v],#app #bz:not(:disabled),#app #su')].filter(e=>e.offsetParent);if(!l.length)return null;l[Math.floor(Math.random()*l.length)].click();return q.id}).catch(()=>null);
  if(id){n++;if(await g().waitForFunction(id=>!st.q||st.q.id!==id||st.q.done.includes('yo'),id,{timeout:3000}).then(()=>1,()=>0))ok++;else err.push(r+': pulsación sin efecto')}await p.waitForTimeout(60)}
  out.push(r+(fin?'':' NO TERMINA'));if(!fin)err.push(r+' no termina '+await p.evaluate(()=>cen.textContent.slice(0,80)))}
console.log(L,PU,out.join(' '),'| pulsaciones',n,'atendidas',ok,'| peticiones fuera',fuera.length,'|',err.length?'ERRORES '+[...new Set(err)].join('\n'):'sin errores');await b.close()})().catch(e=>{console.log('FALLO',e.message);process.exit(1)});
