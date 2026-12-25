/* Conexión tele-móviles sin registro.
   Principal: tres servidores MQTT públicos a la vez (WebSocket); todo sale por todos y los repetidos se descartan.
   Reserva: ntfy.sh (250 mensajes al día por casa), solo cuando un aparato no llega a ningún MQTT.
   Aquí no se garantiza la entrega: la tele repite el estado cada pocos segundos y el móvil repite su respuesta hasta verla aceptada.
   Todo va cifrado; la clave viaja en el enlace del QR detrás de #, que nunca llega a un servidor. */
const RELAY=QS.get('relay')||'https://ntfy.sh';
const BROKERS=QS.has('relay')||QS.has('mq')?(QS.get('mq')||'').split(',').filter(Boolean):['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const SRC=rid(8);
const NET={list:[],seen:new Set(),n:0,key:null,topic:null,host:false,fn:null,onOpen:null,es:null,esAt:0,lastId:null,needN:0,nOff:0,chk:{},t0:0,chain:Promise.resolve(),out:Promise.resolve()};
const b64u={enc:a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
  dec:s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4)),c=>c.charCodeAt(0))};
const newKey=()=>b64u.enc(crypto.getRandomValues(new Uint8Array(16)));
async function netKey(raw){NET.key=null;if(raw&&window.crypto&&crypto.subtle)try{NET.key=await crypto.subtle.importKey('raw',b64u.dec(raw),'AES-GCM',false,['encrypt','decrypt'])}catch(e){}}
async function encS(s){if(!NET.key)return s;const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},NET.key,new TextEncoder().encode(s))),o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);return'~'+b64u.enc(o)}
async function decS(s){if(s[0]!=='~')return NET.key?null:s;if(!NET.key)return null;try{const b=b64u.dec(s.slice(1));return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},NET.key,b.subarray(12)))}catch(e){return null}}
const u8=s=>new TextEncoder().encode(s),mqStr=s=>{const b=u8(s);return[b.length>>8,b.length&255,...b]};
function mqPkt(h,body){let n=body.length;const l=[];do{let d=n%128;n=Math.floor(n/128);if(n)d|=128;l.push(d)}while(n);const o=new Uint8Array(1+l.length+body.length);o[0]=h;o.set(l,1);o.set(body,1+l.length);return o}
// dos canales: «h» lo lee la tele, «m» lo leen los móviles
const tIn=()=>NET.topic+(NET.host?'h':'m'),tOut=()=>NET.topic+(NET.host?'m':'h');
const netUp=()=>NET.list.some(c=>c.up);
const mqSend=(c,p)=>{try{if(c.ws&&c.ws.readyState===1)c.ws.send(p)}catch(e){}};
function mqOpen(c){
  clearTimeout(c.reT);if(c.ws){const w=c.ws;c.ws=null;w.onopen=w.onmessage=w.onclose=w.onerror=null;try{w.close()}catch(e){}}
  c.up=false;c.buf=new Uint8Array(0);c.at=Date.now();let ws;
  const again=()=>{if(c.ws!==ws)return;c.ws=null;c.up=false;clearTimeout(c.reT);c.reT=setTimeout(()=>mqOpen(c),Math.min(12000,1000*Math.pow(1.6,c.fail++)))};
  try{ws=new WebSocket(c.url,'mqtt')}catch(e){c.reT=setTimeout(()=>mqOpen(c),12000);return}
  c.ws=ws;ws.binaryType='arraybuffer';
  ws.onopen=()=>ws.send(mqPkt(0x10,[...mqStr('MQTT'),4,2,0,60,...mqStr('jf-'+NET.topic.slice(-5)+'-'+SRC)]));
  ws.onclose=again;ws.onerror=()=>{};
  ws.onmessage=e=>{c.at=Date.now();const d=new Uint8Array(e.data),b=new Uint8Array(c.buf.length+d.length);b.set(c.buf);b.set(d,c.buf.length);c.buf=b;
    for(;;){const q=c.buf;let i=1,n=0,m=1,x;if(q.length<2)return;do{if(i>=q.length)return;x=q[i++];n+=(x&127)*m;m*=128}while(x&128);if(q.length<i+n)return;
      const body=q.slice(i,i+n);c.buf=q.slice(i+n);mqIn(c,q[0],body)}};
}
function mqIn(c,h,b){const t=h>>4;
  if(t===2){if(b[1]!==0){try{c.ws.close()}catch(e){}return}mqSend(c,mqPkt(0x82,[0,1,...mqStr('juegos-familia/'+tIn()),0]))}
  else if(t===9){if(b[2]===128){try{c.ws.close()}catch(e){}return}c.up=true;c.fail=0;if(NET.onOpen)NET.onOpen()}
  else if(t===3){const o=2+b[0]*256+b[1]+((h>>1)&3?2:0);netGot(new TextDecoder().decode(b.subarray(o)),false)}}
function ntOpen(){if(NET.es)try{NET.es.close()}catch(e){}NET.esAt=Date.now();
  try{const es=NET.es=new EventSource(RELAY+'/'+tIn()+'/sse'+(NET.lastId?'?since='+encodeURIComponent(NET.lastId):''));
    es.onopen=()=>{NET.esAt=Date.now();if(NET.onOpen&&!netUp())NET.onOpen()};
    es.onmessage=e=>{NET.esAt=Date.now();let d;try{d=JSON.parse(e.data)}catch(x){return}if(d.id)NET.lastId=d.id;if(d.event&&d.event!=='message')return;netGot(d.message,true)}}catch(e){}}
function netGot(w,nt){const k=w.match(/^([a-z0-9]{8})\.(\d+)\|/);if(!k||k[1]===SRC||NET.seen.has(k[0]))return;NET.seen.add(k[0]);if(NET.seen.size>6000)NET.seen=new Set([...NET.seen].slice(-3000));
  if(nt)NET.needN=Date.now();// alguien solo llega por la reserva: hay que contestarle también por ahí
  const at=Date.now();NET.chain=NET.chain.then(()=>netIn(w.slice(k[0].length),at,nt)).catch(e=>console.error(e))}
async function netIn(w,at,nt){let m;try{m=JSON.parse(w)}catch(e){}
  if(m&&m.t==='chk'){const b=NET.chk[m.c]||(NET.chk[m.c]=[]);b[m.k]=m.d;if(b.filter(x=>x!=null).length<m.n)return;delete NET.chk[m.c];return netIn(b.join(''),at,nt)}
  const s=await decS(w);if(s==null)return;try{m=JSON.parse(s)}catch(e){return}if(m&&NET.fn)NET.fn(m,at,nt)}
async function ntPub(w){if(NET.nOff>Date.now())return;
  const parts=[];if(w.length<3800)parts.push(w);else{const c=rid(8),n=Math.ceil(w.length/3500);for(let k=0;k<n;k++)parts.push(JSON.stringify({t:'chk',c,k,n,d:w.slice(k*3500,(k+1)*3500)}))}
  for(const p of parts)try{const r=await fetch(RELAY+'/'+tOut(),{method:'POST',body:SRC+'.'+(++NET.n)+'|'+p});if(r.status===429){NET.nOff=Date.now()+15000;return}}catch(e){return}}
// res: 1 = importante, que vaya también por la reserva si hace falta; 0 = solo por la vía principal (latidos, relojes)
function send(m,res){if(!NET.topic)return;const j=JSON.stringify(m);
  NET.out=NET.out.then(async()=>{const w=await encS(j);
    if(netUp()){const p=mqPkt(0x30,[...mqStr('juegos-familia/'+tOut()),...u8(SRC+'.'+(++NET.n)+'|'+w)]);NET.list.forEach(c=>{if(c.up)mqSend(c,p)})}
    if(res&&(!netUp()?Date.now()-NET.t0>4000:Date.now()-NET.needN<300000&&NET.needN))ntPub(w)}).catch(e=>console.error(e))}
function netWake(){NET.list.forEach(c=>{if(!c.up||Date.now()-c.at>12000){c.fail=0;mqOpen(c)}});if(NET.es&&(NET.es.readyState!==1||Date.now()-NET.esAt>60000))ntOpen()}
function netStart(topic,host,fn,onOpen){NET.topic=topic;NET.host=host;NET.fn=fn;NET.onOpen=onOpen;NET.t0=Date.now();
  NET.list=BROKERS.map(url=>({url,up:false,fail:0,at:0,buf:new Uint8Array(0)}));NET.list.forEach(mqOpen);if(host)ntOpen();
  setInterval(()=>{const vis=document.visibilityState==='visible';
    NET.list.forEach(c=>{if(c.up)mqSend(c,mqPkt(0xC0,[]));if(c.ws&&Date.now()-c.at>(vis?26000:60000))mqOpen(c)});
    if(!host&&!NET.es&&!netUp()&&Date.now()-NET.t0>5000)ntOpen();
    if(NET.es&&(NET.es.readyState===2||Date.now()-NET.esAt>100000))ntOpen()},8000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){netWake();if(NET.onWake)NET.onWake()}});
  addEventListener('pageshow',netWake);addEventListener('online',()=>{NET.list.forEach(c=>{c.fail=0;mqOpen(c)});if(NET.es)ntOpen()});
}
