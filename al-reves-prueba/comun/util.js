/* Utilidades compartidas por la tele y los móviles */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const rid=n=>{const a=new Uint8Array(n);(window.crypto||{}).getRandomValues?crypto.getRandomValues(a):a.forEach((_,i)=>a[i]=Math.random()*256);return[...a].map(x=>'abcdefghijkmnpqrstuvwxyz23456789'[x&31]).join('')};
// los 16 personajes; el 17.º es el presentador, que juega cuando solo hay una persona
const CH=['croqueta','abuela','gamba','pepino','paloma','vaca','pulpo','cactus','caracol','oveja','tortilla','pinguino','calcetin','buho','llama','dino'];
const QS=new URLSearchParams(location.search);
// pantalla encendida mientras se juega
let WL=null;async function keepAwake(){try{if(navigator.wakeLock&&document.visibilityState==='visible'&&(!WL||WL.released))WL=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',keepAwake);['click','touchend'].forEach(ev=>document.addEventListener(ev,keepAwake,{passive:true}));
