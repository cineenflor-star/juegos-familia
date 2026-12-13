/* Parte común reutilizable para otros juegos: utilidades */
/* ---------- utilidades ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const B=n=>'<b>'+esc(n)+'</b>';
const rnd=a=>a[Math.floor(Math.random()*a.length)];
// si se corta el juego a mitad (p. ej. «Ir a la gran final»), se sube FLOW y las esperas antiguas no siguen
let FLOW=0;const wait=ms=>new Promise(r=>setTimeout(r,ms));// espera que nunca se corta (red, cámara)
const sleep=ms=>{const f=FLOW;return new Promise(r=>setTimeout(()=>{if(f===FLOW)r()},ms))};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a};
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const pickW=list=>{let t=0;list.forEach(x=>t+=x.w);let r=Math.random()*t;for(const x of list){r-=x.w;if(r<=0)return x}return list[0]};

