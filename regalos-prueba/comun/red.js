/* Parte común reutilizable para otros juegos: salas por QR, cifrado, reconexión y pantalla encendida */
/* ---------- red: salas sin registro ----------
   Vía principal: brokers MQTT públicos por WebSocket (varios a la vez, los repetidos se descartan).
   Reserva: ntfy.sh, que solo admite 250 mensajes al día por IP (toda la casa comparte wifi). */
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
    es.onopen=()=>{N.lastEv=Date.now();if(N.onOpen&&!netUp())N.onOpen()};
    es.onerror=()=>{if(es.readyState===2||!navigator.onLine){clearTimeout(N.reT);N.reT=setTimeout(netOpen,2500)}};
    es.onmessage=e=>{N.lastEv=Date.now();let d;try{d=JSON.parse(e.data)}catch(x){return}if(d.event&&d.event!=='message')return;if(d.id){if(N.seen.has(d.id))return;N.seen.add(d.id);N.lastId=d.id}
      netGot(d.message,false)};
  }catch(e){N.reT=setTimeout(netOpen,4000)}}
async function netIn(w,src,n){let m;try{m=JSON.parse(w)}catch(x){m=null}
  if(m&&m.t==='chk'){const b=NET.chk[m.c]||(NET.chk[m.c]={n:m.n,p:[]});b.p[m.k]=m.d;if(b.p.filter(x=>x!=null).length<b.n)return;delete NET.chk[m.c];return netIn(b.p.join(''),src,n)}
  const s=await decS(w);if(s==null)return;try{m=JSON.parse(s)}catch(x){return}if(m&&m.t==='st'&&src){if(n<(MQ.last[src]||0))return;MQ.last[src]=n}if(m&&NET.fn)NET.fn(m)}
/* MQTT 3.1.1 mínimo: QoS 1 y sesión persistente, así el broker guarda lo que llega durante un corte breve */
const BROKERS=QS.get('relay')?(QS.get('mq')||'').split(',').filter(Boolean):['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const SRC=Math.random().toString(36).slice(2,10);// identifica esta carga de la página
const MQ={list:[],pid:0,n:0,seen:new Set(),last:{},wait:{}};
const u8=s=>new TextEncoder().encode(s);
const mqStr=s=>{const b=u8(s);return[b.length>>8,b.length&255,...b]};
function mqPkt(h,body){let n=body.length;const l=[];do{let d=n%128;n=Math.floor(n/128);if(n)d|=128;l.push(d)}while(n);const o=new Uint8Array(1+l.length+body.length);o[0]=h;o.set(l,1);o.set(body,1+l.length);return o}
const mqTopic=()=>'juegos-familia/'+NET.topic;
const netUp=()=>MQ.list.some(c=>c.up);
function mqOpen(c){
  clearTimeout(c.reT);if(c.ws){const w=c.ws;c.ws=null;w.onopen=w.onmessage=w.onclose=w.onerror=null;try{w.close()}catch(e){}}
  c.up=false;c.buf=new Uint8Array(0);c.at=Date.now();
  const again=()=>{if(c.ws!==ws)return;c.ws=null;c.up=false;clearTimeout(c.reT);c.reT=setTimeout(()=>mqOpen(c),Math.min(15000,1500*Math.pow(1.6,c.fail++)))};
  let ws;try{ws=new WebSocket(c.url,'mqtt')}catch(e){c.reT=setTimeout(()=>mqOpen(c),15000);return}
  c.ws=ws;ws.binaryType='arraybuffer';
  ws.onopen=()=>ws.send(mqPkt(0x10,[...mqStr('MQTT'),4,0,0,60,...mqStr('jf-'+NET.topic.slice(-6)+'-'+SRC)]));
  ws.onclose=again;ws.onerror=()=>{};
  ws.onmessage=e=>{c.at=Date.now();const d=new Uint8Array(e.data),b=new Uint8Array(c.buf.length+d.length);b.set(c.buf);b.set(d,c.buf.length);c.buf=b;
    for(;;){const q=c.buf;let i=1,n=0,m=1,x;if(q.length<2)return;do{if(i>=q.length)return;x=q[i++];n+=(x&127)*m;m*=128}while(x&128);if(q.length<i+n)return;
      const body=q.slice(i,i+n);c.buf=q.slice(i+n);mqIn(c,q[0],body)}};
}
const mqSend=(c,p)=>{try{if(c.ws&&c.ws.readyState===1)c.ws.send(p)}catch(e){}};
function mqIn(c,h,b){const t=h>>4;
  if(t===2){if(b[1]!==0){try{c.ws.close()}catch(e){}return}const id=++MQ.pid&65535||(MQ.pid=1);mqSend(c,mqPkt(0x82,[id>>8,id&255,...mqStr(mqTopic()),1]))}
  else if(t===9){if(b[2]===128){try{c.ws.close()}catch(e){}return}c.up=true;c.fail=0;Object.values(MQ.wait).forEach(p=>mqSend(c,p.pkt));if(NET.onOpen)NET.onOpen();pump()}
  else if(t===4){const id=b[0]*256+b[1],w=MQ.wait[id];if(w){delete MQ.wait[id];w.ok()}}
  else if(t===3){const tl=b[0]*256+b[1];let o=2+tl;const qos=(h>>1)&3;if(qos){mqSend(c,mqPkt(0x40,[b[o],b[o+1]]));o+=2}
    netGot(new TextDecoder().decode(b.subarray(o)),true)}}
// cada paquete lleva «origen.número|contenido» para descartar repetidos y estados atrasados
function netGot(w,mq){let src=null,n=0;const k=w.match(/^([a-z0-9]{4,12})\.(\d+)\|/);
  if(k){src=k[1];n=+k[2];if(src===SRC||MQ.seen.has(k[0]))return;MQ.seen.add(k[0]);w=w.slice(k[0].length)}
  if(!mq)NET.needN=Date.now();// alguien solo llega por la reserva: hay que contestarle también por ahí
  NET.chain=NET.chain.then(()=>netIn(w,src,n)).catch(()=>{})}
function netStart(topic,fn,onOpen){NET.topic=topic;NET.fn=fn;NET.onOpen=onOpen;NET.t0=Date.now();
  MQ.list=BROKERS.map(url=>({url,up:false,fail:0,at:0,buf:new Uint8Array(0)}));MQ.list.forEach(mqOpen);netOpen();
  setInterval(()=>MQ.list.forEach(c=>{if(c.up)mqSend(c,mqPkt(0xC0,[]))}),20000);
  // vigilancia: si la conexión muere en silencio (móvil bloqueado, cambio de wifi), se reabre
  const chk=max=>{MQ.list.forEach(c=>{if(c.ws&&Date.now()-c.at>max)mqOpen(c)})};
  setInterval(()=>{if(document.visibilityState!=='visible')return;chk(50000);if(!NET.es||NET.es.readyState===2||Date.now()-NET.lastEv>80000)netOpen()},10000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;MQ.list.forEach(c=>{if(!c.up||Date.now()-c.at>25000){c.fail=0;mqOpen(c)}});if(!NET.es||NET.es.readyState!==1||Date.now()-NET.lastEv>20000)netOpen();if(NET.onWake)NET.onWake()});
  window.addEventListener('online',()=>{MQ.list.forEach(c=>{c.fail=0;mqOpen(c)});netOpen()});
}
// st=1: mensaje de estado; si hay uno más nuevo en la cola, el viejo no se manda. both: también por la reserva
function send(m,st,both){if(!NET.topic)return;NET.q.push({j:JSON.stringify(m),st:!!st,both:!!both});pump()}
function mqPub(w){return new Promise(res=>{const id=++MQ.pid&65535||(MQ.pid=1),pkt=mqPkt(0x32,[...mqStr(mqTopic()),id>>8,id&255,...u8(w)]);
  const t=setTimeout(()=>{delete MQ.wait[id];res(false)},5000);MQ.wait[id]={pkt,ok:()=>{clearTimeout(t);res(true)}};MQ.list.forEach(c=>{if(c.up)mqSend(c,pkt)})})}
async function nPub(w){if(NET.nOff>Date.now())return false;
  try{const r=await fetch(RELAY+'/'+NET.topic,{method:'POST',body:w});if(r.ok){NET.sent++;return true}
    if(r.status===429){const j=await r.json().catch(()=>({}));NET.nOff=Date.now()+(j.code===42908?600000:6000)}}catch(e){}
  return false}
async function pump(){
  if(NET.busy)return;NET.busy=true;
  while(NET.q.length){
    const it=NET.q[0],old=()=>it.st&&NET.q.some((x,k)=>k>0&&x.st);if(old()){NET.q.shift();continue}
    let parts;try{const w=await encS(it.j);if(w.length<3800)parts=[w];else{const c=Math.random().toString(36).slice(2,10),n=Math.ceil(w.length/3500);parts=[];for(let k=0;k<n;k++)parts.push(JSON.stringify({t:'chk',c,k,n,d:w.slice(k*3500,(k+1)*3500)}))}}catch(e){NET.q.shift();continue}
    for(const part of parts){const w=SRC+'.'+(++MQ.n)+'|'+part;let ok=false,nok=false;
      for(let tries=0;!ok&&tries<40&&!old();tries++){
        if(netUp())ok=await mqPub(w);
        // la reserva solo se gasta si no hay otra vía o si alguien la necesita
        if(!nok&&((!ok&&Date.now()-NET.t0>6000)||it.both||Date.now()-(NET.needN||-1e9)<600000)){nok=await nPub(w);ok=ok||nok}
        if(!ok)await wait(1500)}}
    NET.q.shift();
  }
  NET.busy=false;
}
// pantalla siempre encendida mientras se juega
let WL=null;async function keepAwake(){try{if(navigator.wakeLock&&document.visibilityState==='visible'&&(!WL||WL.released))WL=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',keepAwake);['click','touchend'].forEach(ev=>document.addEventListener(ev,keepAwake,{passive:true}));
