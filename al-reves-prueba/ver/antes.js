/* Vista previa: va antes que el resto. Memoria aparte y sin hablar con otras pestañas, para no tocar una partida de verdad. */
(()=>{const S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem,k=x=>'ver:'+x;S.getItem=function(x){return g.call(this,k(x))};S.setItem=function(x,v){return s.call(this,k(x),v)};S.removeItem=function(x){return r.call(this,k(x))}})();
window.BroadcastChannel=undefined;
// voces nuevas de voz2/; las preguntas tienen de repuesto la grabación antigua
(()=>{const f=window.fetch;window.fetch=function(u,o){if(typeof u==='string'&&/^voz\/es\//.test(u)){const n=u.replace(/^voz/,'voz3');return /\/[qvm]\d+\.mp3$/.test(u)?f.call(window,n,o).then(x=>x.ok?x:f.call(window,u,o),()=>f.call(window,u,o)):f.call(window,n,o)}return f.call(window,u,o)}})();
