// Servidor local de pruebas: web en :8100 (raíz del repo), ntfy imitado en /relay y dos brokers MQTT en :9101 y :9102.
// Uso: NODE_PATH=<carpeta con aedes y ws>/node_modules node servidor.js
const http=require('http'),fs=require('fs'),path=require('path'),{Aedes}=require('aedes'),{WebSocketServer,createWebSocketStream}=require('ws');
const ROOT=path.join(__dirname,'../..'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg','.webp':'image/webp','.json':'application/json','.woff2':'font/woff2'};
const subs={};let id=0;
http.createServer((q,r)=>{const u=new URL(q.url,'http://x');r.setHeader('access-control-allow-origin','*');
  if(u.pathname.startsWith('/relay/')){const t=u.pathname.split('/')[2];if(u.pathname.endsWith('/sse')){r.writeHead(200,{'content-type':'text/event-stream'});r.write('data: {"event":"open"}\n\n');(subs[t]=subs[t]||new Set()).add(r);q.on('close',()=>subs[t].delete(r));return}
    let b='';q.on('data',d=>b+=d).on('end',()=>{(subs[t]||[]).forEach(s=>s.write('data: '+JSON.stringify({id:'m'+(++id),event:'message',message:b})+'\n\n'));r.end('{}')});return}
  let f=path.join(ROOT,decodeURIComponent(u.pathname));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.setHeader('content-type',T[path.extname(f)]||'text/plain');r.end(d)})}).listen(8100);
(async()=>{for(const p of [9101,9102]){const a=await Aedes.createBroker(),s=http.createServer();new WebSocketServer({server:s,handleProtocols:()=>'mqtt'}).on('connection',(c,r)=>{const st=createWebSocketStream(c);st.on('error',()=>{});a.handle(st,r)});s.listen(p)}console.log('listo')})();
