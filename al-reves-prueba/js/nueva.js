/* Versión candidata: va antes que el resto. Memoria y canal propios, para no pisar la versión aprobada en el mismo portátil,
   solo castellano y con la voz C de voz5/ (lo que no la tiene no sale: datos/nueva/faltan.js). */
(()=>{const S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem,k=x=>'nva:'+x;S.getItem=function(x){const v=g.call(this,k(x));return v&&v.replace('"lang":"ca"','"lang":"es"')};S.setItem=function(x,v){return s.call(this,k(x),v)};S.removeItem=function(x){return r.call(this,k(x))};
const B=window.BroadcastChannel;if(B)window.BroadcastChannel=function(n){return new B('nva-'+n)};
const f=window.fetch;window.fetch=function(u,o){return f.call(window,typeof u==='string'?u.replace(/^voz\/es\//,'voz5/es/'):u,o)}})();
