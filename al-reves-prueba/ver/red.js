/* Vista previa: sustituye la conexión por un enlace directo entre esta página y el móvil de muestra. No usa internet. */
const verCopia=m=>JSON.parse(JSON.stringify(m));
function verIn(m){if(NET.fn)NET.fn(m,Date.now())}
function send(m){const o=parent===window?($('#mov')||{}).contentWindow:parent,c=verCopia(m);setTimeout(()=>{try{if(o&&o.verIn)o.verIn(c)}catch(e){}},25)}
function netStart(t,host,fn,abierto){NET.topic=t;NET.host=host;NET.fn=fn;NET.list=[{up:true}];NET.t0=Date.now();setTimeout(abierto,0)}
function mqOpen(){}
function netWake(){}
