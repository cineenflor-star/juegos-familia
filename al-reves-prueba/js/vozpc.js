/* Voz del propio navegador (las «Natural» de Edge en Windows). Solo actúa si se ha elegido una en voces.html; si no arranca, suena la grabada. */
{const S0=window.speechSynthesis,CL='tar-voz-pc';let falla=0,habla2=false;
const quiere=()=>{try{return localStorage[CL]||''}catch(e){return''}},voz=()=>{const n=quiere();return n&&S0&&falla<3?S0.getVoices().find(v=>v.name===n):null};
if(S0)S0.getVoices();
const texto=k=>{const m=/^(.+)_(\d+)$/.exec(k),g=GUION.es;if(m&&g[m[1]])return g[m[1]][+m[2]];for(const l of [DATOS.q,DATOS.vf,DATOS.ma]){const q=l.find(q=>q.id===k);if(q)return q.es.q}return''};
const v0=vPlay;vPlay=async function(k,my){const v=A.ctx&&A.vOn?voz():null,t=v&&texto(k);if(!t)return v0(k,my);
  const u=new SpeechSynthesisUtterance(t.replace(/«|»/g,''));u.voice=v;u.lang=v.lang;u.rate=1.1;const fin=[];let acaba=false,vale=true;const ya=()=>{if(acaba)return;acaba=true;habla2=false;fin.forEach(f=>f())};
  const arranca=await new Promise(r=>{u.onstart=()=>r(true);u.onerror=()=>{r(false);ya()};u.onend=()=>{r(true);ya()};setTimeout(r,1600,false);window.__voz=u;S0.cancel();S0.speak(u)});
  if(my!==A.tk){S0.cancel();return 0}if(!arranca){falla++;vale=false;S0.cancel();return v0(k,my)}falla=0;habla2=!acaba;
  A.cur={stop(){if(vale){vale=false;S0.cancel();ya()}},addEventListener(e,f){acaba?f():fin.push(f)}};return 2+t.length*.085};
const l0=vLevel;vLevel=function(){return habla2?.12+.3*Math.abs(Math.sin(Date.now()/95)*Math.sin(Date.now()/230)):l0()};
}
