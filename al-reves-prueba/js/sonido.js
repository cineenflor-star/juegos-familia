/* Que el sonido vuelva siempre: al salir de la pantalla, bloquear, suspender el portátil o cambiar de altavoz, el navegador puede
   dejar el sonido parado, o «en marcha» pero mudo (pasa en iPhone). Aquí se detecta y, si hace falta, se monta de nuevo. */
(()=>{const MOVIL=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent);
let sucio=false,t0=-1,quieto=0,rehaciendo=false;
function monta(){const viejo=A.ctx;let c;try{c=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return false}
  if(A.cur){try{A.cur.stop()}catch(e){}A.cur=null}const m=c.createDynamicsCompressor(),g=v=>{const x=c.createGain();x.gain.value=v;x.connect(m);return x};m.connect(c.destination);
  const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  Object.assign(A,{ctx:c,mus:g(A.mOn?.3:0),sfx:g(.75),voz:g(1.25),nb,next:c.currentTime+.1});A.an=c.createAnalyser();A.an.fftSize=512;A.an.connect(A.voz);
  if(viejo)try{viejo.close()}catch(e){}t0=-1;quieto=0;c.resume().catch(()=>{});return true}
const enPausa=()=>typeof paused!=='undefined'&&paused;
const marca=()=>{if(A.ctx)sucio=true};
const prueba=()=>{if(A.ctx&&!enPausa()&&A.ctx.state!=='running')A.ctx.resume().catch(()=>{})};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')marca();else{prueba();setTimeout(prueba,400)}});
addEventListener('pagehide',marca);addEventListener('pageshow',e=>{if(e.persisted)marca();prueba()});addEventListener('focus',prueba);
try{navigator.mediaDevices.addEventListener('devicechange',()=>setTimeout(prueba,300))}catch(e){}
// en iPhone el sonido solo se puede rehacer dentro de un toque, y antes de que ese toque pida nada
function toque(){if(!A.ctx)return;if(sucio&&MOVIL){sucio=false;monta();return}sucio=false;prueba()}
['touchend','click','keydown'].forEach(e=>document.addEventListener(e,toque,true));
// vigilante: si el reloj del sonido no avanza, se reactiva y, si no basta, se monta otra vez
setInterval(()=>{if(!A.ctx||enPausa()||document.visibilityState!=='visible'){t0=-1;quieto=0;return}const t=A.ctx.currentTime;if(t===t0)quieto++;else quieto=0;t0=t;if(quieto===1||A.ctx.state!=='running')prueba();if(quieto>=4&&!MOVIL){quieto=0;monta()}
  A.muda=quieto>1||A.ctx.state!=='running';document.body.classList.toggle('mudo',A.muda)},700);
window.sonidoMonta=monta})();
