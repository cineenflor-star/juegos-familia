const http=require('http'),fs=require('fs');const subs={},store={};let n=0;
http.createServer((q,r)=>{
  const u=new URL(q.url,'http://x');const h={'Access-Control-Allow-Origin':'*'};
  if(u.pathname==='/')u.pathname='/index.html';const fp=(process.env.ROOT||'/home/user/juegos-familia/regalos')+u.pathname;if(/^[\/\w.-]+$/.test(u.pathname)&&!u.pathname.includes('..')&&fs.existsSync(fp)&&fs.statSync(fp).isFile()){r.writeHead(200,{'Content-Type':/\.m?js$/.test(fp)?'text/javascript':fp.endsWith('.wasm')?'application/wasm':fp.endsWith('.png')?'image/png':fp.endsWith('.webp')?'image/webp':fp.endsWith('.json')?'application/json':'text/html'});return r.end(fs.readFileSync(fp))}
  const m=u.pathname.match(/^\/relay\/([\w-]+)(\/sse)?$/);if(!m){r.writeHead(404);return r.end()}
  if(m[2]){r.writeHead(200,Object.assign({'Content-Type':'text/event-stream'},h));r.write('data: {"event":"open"}\n\n');
    const since=u.searchParams.get('since');if(since){const L=store[m[1]]||[];const i=L.findIndex(x=>x.id===since);(i>=0?L.slice(i+1):[]).forEach(d=>r.write('data: '+JSON.stringify(d)+'\n\n'))}
    (subs[m[1]]=subs[m[1]]||[]).push(r);q.on('close',()=>subs[m[1]]=subs[m[1]].filter(x=>x!==r));return}
  if(q.method==='POST'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{n++;if(b.length>4096){r.writeHead(413,h);return r.end()}const d={id:''+n,event:'message',topic:m[1],message:b};(store[m[1]]=store[m[1]]||[]).push(d);(subs[m[1]]||[]).forEach(s=>s.write('data: '+JSON.stringify(d)+'\n\n'));r.writeHead(200,h);r.end('{}')});return}
  r.writeHead(200,h);r.end();
}).listen(8099,()=>console.log('up'));
