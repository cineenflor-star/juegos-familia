/* Parte común reutilizable para otros juegos: salas por QR vía ntfy.sh, cifrado, reconexión y pantalla encendida */
/* ---------- red: salas vía ntfy.sh (sin registro) ---------- */
const QS=new URLSearchParams(location.search);
const KEYH=(location.hash.match(/k=([\w-]+)/)||[])[1]||null;
const RELAY=QS.get('relay')||'https://ntfy.sh';
const ROOM=(QS.get('sala')||'').replace(/[^a-z0-9-]/gi,'');
const GUEST=!!ROOM;
const NET={chk:{},topic:null,q:[],busy:false,guests:{},votes:null,onVote:null,pend:[],key:null,es:null,lastId:null,seen:new Set(),lastEv:0,chain:Promise.resolve(),ask:null,onAct:null,cap:'',stJ:null,stAt:0,stT:null,sent:0};
// clave de cifrado: va en el enlace del QR detrás de #, así nunca llega a ningún servidor
const b64u={enc:a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
  dec:s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4)),c=>c.charCodeAt(0))};
async function netKey(raw){NET.rawKey=raw||null;if(!raw||!window.crypto||!crypto.subtle){NET.key=null;return}try{NET.key=await crypto.subtle.importKey('raw',b64u.dec(raw),'AES-GCM',false,['encrypt','decrypt'])}catch(e){NET.key=null}}
async function encS(s){if(!NET.key)return s;const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},NET.key,new TextEncoder().encode(s))),o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);return '~'+b64u.enc(o)}
async function decS(s){if(s[0]!=='~')return NET.key?null:s;if(!NET.key)return null;try{const b=b64u.dec(s.slice(1));return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},NET.key,b.subarray(12)))}catch(e){return null}}
function netOpen(){const N=NET;if(N.es){try{N.es.close()}catch(e){}}clearTimeout(N.reT);N.lastEv=Date.now();
  try{const es=new EventSource(RELAY+'/'+N.topic+'/sse'+(N.lastId?'?since='+encodeURIComponent(N.lastId):''));N.es=es;
    es.onopen=()=>{N.lastEv=Date.now();if(N.onOpen)N.onOpen()};
    es.onerror=()=>{if(es.readyState===2||!navigator.onLine){clearTimeout(N.reT);N.reT=setTimeout(netOpen,2500)}};
    es.onmessage=e=>{N.lastEv=Date.now();let d;try{d=JSON.parse(e.data)}catch(x){return}if(d.event&&d.event!=='message')return;if(d.id){if(N.seen.has(d.id))return;N.seen.add(d.id);N.lastId=d.id}
      const w=d.message;N.chain=N.chain.then(()=>netIn(w)).catch(()=>{})};
  }catch(e){N.reT=setTimeout(netOpen,4000)}}
async function netIn(w){let m;try{m=JSON.parse(w)}catch(x){m=null}
  if(m&&m.t==='chk'){const b=NET.chk[m.c]||(NET.chk[m.c]={n:m.n,p:[]});b.p[m.k]=m.d;if(b.p.filter(x=>x!=null).length<b.n)return;delete NET.chk[m.c];return netIn(b.p.join(''))}
  const s=await decS(w);if(s==null)return;try{m=JSON.parse(s)}catch(x){return}if(m&&NET.fn)NET.fn(m)}
function netStart(topic,fn,onOpen){NET.topic=topic;NET.fn=fn;NET.onOpen=onOpen;netOpen();
  // vigilancia: si la conexión muere en silencio (móvil bloqueado, cambio de wifi), se reabre y se piden los mensajes perdidos
  setInterval(()=>{if(document.visibilityState==='visible'&&(!NET.es||NET.es.readyState===2||Date.now()-NET.lastEv>80000))netOpen()},10000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;if(!NET.es||NET.es.readyState!==1||Date.now()-NET.lastEv>20000)netOpen();if(NET.onWake)NET.onWake()});
  window.addEventListener('online',()=>netOpen());
}
// st=1: mensaje de estado; si hay uno más nuevo en la cola, el viejo no se manda
function send(m,st){if(!NET.topic)return;NET.q.push({j:JSON.stringify(m),st:!!st});pump()}
async function pump(){
  if(NET.busy)return;NET.busy=true;
  while(NET.q.length){
    const it=NET.q[0];if(it.st&&NET.q.some((x,k)=>k>0&&x.st)){NET.q.shift();continue}
    let parts;try{const w=await encS(it.j);if(w.length<3800)parts=[w];else{const c=Math.random().toString(36).slice(2,10),n=Math.ceil(w.length/3500);parts=[];for(let k=0;k<n;k++)parts.push(JSON.stringify({t:'chk',c,k,n,d:w.slice(k*3500,(k+1)*3500)}))}}catch(e){NET.q.shift();continue}
    for(let k=0;k<parts.length;k++){let ok=false,tries=0;
      while(!ok&&tries<40){try{const r=await fetch(RELAY+'/'+NET.topic,{method:'POST',body:parts[k]});if(r.ok){ok=true;NET.sent++}else{await sleep(r.status===429?6000:2500)}}catch(e){await sleep(2500)}tries++}}
    NET.q.shift();
  }
  NET.busy=false;
}
// pantalla siempre encendida mientras se juega
let WL=null;async function keepAwake(){try{if(navigator.wakeLock&&document.visibilityState==='visible'&&(!WL||WL.released))WL=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',keepAwake);['click','touchend'].forEach(ev=>document.addEventListener(ev,keepAwake,{passive:true}));
