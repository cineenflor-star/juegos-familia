/* Vista previa: va antes que el resto. Memoria aparte y sin hablar con otras pestañas, para no tocar una partida de verdad. */
(()=>{const S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem,k=x=>'ver:'+x;S.getItem=function(x){return g.call(this,k(x))};S.setItem=function(x,v){return s.call(this,k(x),v)};S.removeItem=function(x){return r.call(this,k(x))}})();
window.BroadcastChannel=undefined;
// la voz C, de voz5/
(()=>{const f=window.fetch;window.fetch=function(u,o){return f.call(window,typeof u==='string'?u.replace(/^voz\/es\//,'voz5/es/'):u,o)}})();
