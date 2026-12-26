/* Va antes que nada en mejorada.html: memoria y canal propios (para no pisar nueva.html en el mismo portátil), castellano y voz C de voz5/. */
(()=>{const S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem,k=x=>'mej:'+x;S.getItem=function(x){return g.call(this,k(x))};S.setItem=function(x,v){return s.call(this,k(x),v)};S.removeItem=function(x){return r.call(this,k(x))};
const B=window.BroadcastChannel;if(B)window.BroadcastChannel=function(n){return new B('mej-'+n)};
const f=window.fetch;window.fetch=function(u,o){return f.call(window,typeof u==='string'?u.replace(/^voz\/es\//,'voz5/es/'):u,o)}})();
