/* Versión candidata: va antes que el resto. Memoria y canal propios, para no pisar la versión aprobada en el mismo portátil,
   solo castellano y con las voces de voz2/ (si faltara alguna, suena la de siempre). */
(()=>{const S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem,k=x=>'nva:'+x;S.getItem=function(x){const v=g.call(this,k(x));return v&&v.replace('"lang":"ca"','"lang":"es"')};S.setItem=function(x,v){return s.call(this,k(x),v)};S.removeItem=function(x){return r.call(this,k(x))};
const B=window.BroadcastChannel;if(B)window.BroadcastChannel=function(n){return new B('nva-'+n)};
const f=window.fetch;window.fetch=function(u,o){if(typeof u==='string'&&/^voz\/(es|ca)\//.test(u))return f.call(window,u.replace(/^voz/,'voz2'),o).then(x=>x.ok?x:f.call(window,u,o),()=>f.call(window,u,o));return f.call(window,u,o)}})();
