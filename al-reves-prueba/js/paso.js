/* Versión mejorada, 3.ª parte: transiciones. Diez cortinillas que se turnan y seis formas de entrar cada pregunta. Duran lo mismo que la de siempre. */
{const c=$('#cortina'),NOM=['franjas','persiana','iris','telon','fichas','abanico','arrastre','cuchilla','apagon','dominó'];let bolsa=[],ult='',en=0;
c.insertAdjacentHTML('beforeend','<div class="arr"></div>');
const quien=()=>{const l=typeof S!=='undefined'&&S&&S.pl&&S.pl.length?S.pl.map(p=>p.c):CH;return rnd(l)};
{const b=fx.barre;fx.barre=function(){const t=Date.now();if(t-en>1600){if(!bolsa.length){bolsa=shuffle(NOM.map((_,i)=>i));if(bolsa[0]===ult)bolsa.push(bolsa.shift())}const n=ult=bolsa.shift();c.dataset.t=n;
  if(n===6)c.querySelector('.arr').innerHTML='<img src="img/c/'+quien()+'.webp" alt="">'}return b()}}
// el momento en que la cortinilla tapa de verdad
new MutationObserver(()=>{if(c.classList.contains('pasa')&&Date.now()-en>1500){en=Date.now();const n=+c.dataset.t;st8.classList.toggle('crt',n===8);setTimeout(()=>st8.classList.remove('crt'),1450);if([3,5,7,9].includes(n))setTimeout(()=>fx.pum&&fx.pum(),430);if(n===6)setTimeout(()=>fx.corre&&fx.corre(),40)}}).observe(c,{attributes:true,attributeFilter:['class']});
const st8=$('#stage');
/* cada pregunta entra de una manera */
let be=[],uq='';{const g=tvQ;tvQ=function(q,o){if(uq!==q.id){uq=q.id;if(!be.length)be=shuffle([0,1,2,3,4,5]);cen.dataset.en=be.pop()}return g(q,o)}}
}
