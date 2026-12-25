// Simula muchas partidas completas con el código real del juego, sin animaciones, eligiendo al azar.
// Uso (con mock.js en marcha): node pruebas/simula.js [partidas] [propuesta] [jugadores, p. ej. 5,8,10]
// «propuesta»: al vaciarse el montón la mitad abre su regalo, más peso a robar y abrir, y una ronda de robos más
const {chromium}=require('playwright');const N=+process.argv[2]||200,PROP=process.argv[3]==='propuesta',NS=(process.argv[4]||'5,8,10').split(',').map(Number);
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/comun/util.js*',async r=>{const x=await r.fetch();r.fulfill({response:x,body:(await x.text()).replace(/const sleep=.*/,'const sleep=()=>Promise.resolve();')})});
await p.goto('http://localhost:8099/?relay=x');
const out=await p.evaluate(async([N,PROP,NS])=>{
  const ch=new MessageChannel(),q=[];ch.port1.onmessage=()=>q.shift()();const soon=f=>{q.push(f);ch.port2.postMessage(0)};
  window.setTimeout=f=>{soon(f);return 0};
  let D=null,over=null,c;
  for(const k in sfx)sfx[k]=()=>{};
  for(const f of ['spinTo','charShow','drawRing','confetti','flash','shake','setMusic','mark','markMore','audioInit','pushState','drawQR','fillAvatars'])window[f]=f==='spinTo'?async t=>{S.spinPos=t}:async()=>{};
  localStorage.setItem=()=>{};
  const pan=panel;window.panel=(...a)=>{pan(...a);soon(()=>{const bs=[...document.querySelectorAll('#panel button:not([disabled])')];if(bs.length)bs[Math.floor(Math.random()*bs.length)].click()})};
  new MutationObserver(()=>{const k=document.getElementById('bk');if(k)soon(()=>{if(k.onclick){k.click();k.remove()}})}).observe(document.getElementById('blk'),{childList:true,subtree:true});
  const sw=swap;window.swap=(a,b)=>{const m=[S.hold[a],S.hold[b]];if(m[0]||m[1]){c.cambios++;if(m[0]===2||m[1]===2)c.cambiosAb++}sw(a,b)};
  const ro=rotate;window.rotate=s=>{c.pases++;if(S.hold.includes(2))c.pasesAb++;ro(s)};
  const rb=robo;window.robo=(a,b)=>{if(S.hold[b]){c.robos++;if(S.hold[b]===2)c.robosAb++}rb(a,b)};
  window.finalIntro=()=>over();
  if(PROP){const w=(k,f)=>{const o=ACTS[k].w;ACTS[k].w=i=>f(o(i))};w('robar',x=>S.pile?x:x*2.2);w('abrir',x=>x*1.8);w('pierde',x=>S.pile?x:0);
    const e=emptyIntro;window.emptyIntro=()=>{shuffle(all()).slice(0,Math.ceil(n()/2)).forEach(k=>S.hold[k]=2);e()}}
  const res={};
  for(const sp of ['r','n','l'])for(const n of NS){const L=[];
    for(let g=0;g<N;g++){c={turnos:0,abiertos:0,robos:0,robosAb:0,cambios:0,cambiosAb:0,pases:0,pasesAb:0};
      const names=Array.from({length:n},(_,i)=>'J'+i);
      S={names,rounds:DUR.find(d=>d.k===sp).r+(PROP?1:0),speed:sp,twists:true,minis:true,phase:'play',hold:names.map(()=>0),pile:n,queue:shuffle(names.map((x,i)=>i)),turnsDone:0,emptyAt:null,lastTwist:0,dir:1,spinPos:0,openQ:[],medals:{},hist:[],power:{}};
      const end=new Promise(r=>over=r);nextTurn();await end;c.turnos=S.turnsDone;c.abiertos=S.hold.filter(h=>h===2).length;L.push(c)}
    const m=k=>+(L.reduce((a,x)=>a+x[k],0)/N).toFixed(1),z=f=>Math.round(L.filter(f).length/N*100)+'%';
    res[sp+n]={turnos:m('turnos'),abiertos:m('abiertos'),robos:m('robos'),robosAb:m('robosAb'),cambios:m('cambios'),cambiosAb:m('cambiosAb'),pases:m('pases'),sinAbrir:z(x=>!x.abiertos),sinRoboAbierto:z(x=>!x.robosAb),sinRobos:z(x=>!x.robos)}}
  return res},[N,PROP,NS]);
console.table(out);console.log('errores',errs);await b.close()})().catch(e=>{console.log('FALLO',e.message);process.exit(1)});
