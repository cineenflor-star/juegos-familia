/* Música grabada (mus/*.mp3, hecha con pruebas/concurso/nueva/musica.py) en lugar de la que se generaba sobre la marcha.
   Cada momento tiene varios temas que se turnan; las ráfagas sustituyen a los efectos. Si un archivo no llega, queda el efecto de antes. */
/* Salida limpia: el compresor de fábrica sube el volumen y, con voz, música y ráfagas a la vez, la suma pasaba del máximo y saturaba.
   Todo entra más bajo, se comprime poco y un limitador final guarda el margen. audio.js y sonido.js piden aquí su compresor. */
{const P=(window.AudioContext||window.webkitAudioContext).prototype,crea=P.createDynamicsCompressor,pon=(n,o)=>{for(const k in o)n[k].value=o[k];return n};
 P.createDynamicsCompressor=function(){const e=this.createGain(),c=pon(crea.call(this),{threshold:-12,knee:8,ratio:3,attack:.005,release:.2}),b=this.createGain(),l=pon(crea.call(this),{threshold:-4,knee:0,ratio:20,attack:.001,release:.12}),s=this.createGain();
  e.gain.value=.62;b.gain.value=.8;s.gain.value=.93;e.connect(c);c.connect(b);b.connect(l);l.connect(s);e.connect=d=>s.connect(d);return e}}
const BUCLE={sala:66.2069,piensa1:53.33333,piensa2:47.21311,piensa3:60.95238,piensa4:51.42857,prisa1:38.4,prisa2:35.12195,tabla1:30,tabla2:32,final:80};
const TEMAS_MUS={sala:['sala'],piensa:['piensa1','piensa3','piensa2','piensa4'],prisa:['prisa1','prisa2'],tabla:['tabla1','tabla2'],final:['final']},BPM={sala:116,piensa1:108,piensa2:122,piensa3:126,piensa4:112,prisa1:150,prisa2:164,tabla1:128,tabla2:120,final:144};
const BAN={buf:new Map(),ix:{},src:null,g:null,ctx:null,modo:'off',pos:{},ini:0,nom:'',n:0};
const NIVEL=[.46,.15];
function busca(n){let p=BAN.buf.get(n);if(p){BAN.buf.delete(n);BAN.buf.set(n,p);return p}
  p=fetch('mus/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>A.ctx.decodeAudioData(b,ok,no))).catch(()=>{BAN.buf.delete(n);return null});
  BAN.buf.set(n,p);const l=[...BAN.buf.keys()].filter(k=>BUCLE[k]&&k!==BAN.nom);if(l.length>4)BAN.buf.delete(l[0]);return p}
const enFinal=()=>S&&S.sc==='juego'&&S.plan[S.ri]&&S.plan[S.ri].r==='final'&&S.ini;
const siguiente=m=>TEMAS_MUS[m][(BAN.ix[m]||0)%TEMAS_MUS[m].length];
function calla(seg){if(!BAN.src)return;const s=BAN.src,g=BAN.g,c=BAN.ctx;BAN.src=null;if(c!==A.ctx)return;const t=c.currentTime,L=BUCLE[BAN.nom];if(BAN.nom==='final')BAN.pos.final=(t-BAN.ini)%L;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,seg/3);try{s.stop(t+seg*1.5)}catch(e){}}
async function arranca(m){const yo=++BAN.n,n=siguiente(m),b=await busca(n);if(!b||yo!==BAN.n||A.mode==='off'||!A.ctx)return;calla(.25);const c=A.ctx,s=c.createBufferSource(),g=c.createGain(),t=c.currentTime+.02,o=n==='final'?BAN.pos.final||0:0;
  s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=.1+BUCLE[n];g.gain.setValueAtTime(o?0:.9,t);g.gain.linearRampToValueAtTime(1,t+.25);s.connect(g);g.connect(A.mus);s.start(t,.1+o);Object.assign(BAN,{src:s,g,ctx:c,nom:n,modo:m,ini:t-o});if(MUS[A.mode])MUS[A.mode].bpm=BPM[n];
  if(m!=='final'){BAN.ix[m]=(BAN.ix[m]||0)+1;setTimeout(()=>busca(siguiente(m)),4000)}}
// ocupa el sitio del compositor en vivo: vigila qué toca y lo arranca o lo para
sched=function(){if(!A.ctx)return;if(BAN.ctx&&BAN.ctx!==A.ctx){BAN.src=null;BAN.ctx=A.ctx;BAN.modo='off';BAN.espera=0;duck(false)}
  const m=A.mode==='off'?'off':A.mode==='piensa'&&enFinal()?'final':A.mode;if(m===BAN.pide&&(m==='off'||BAN.src||BAN.espera>Date.now()))return;
  BAN.pide=m;if(m==='off'){BAN.n++;calla(.12)}else{BAN.espera=Date.now()+6000;arranca(m)}};
duck=function(on){if(A.mus)A.mus.gain.setTargetAtTime(A.mOn?NIVEL[on?1:0]:0,A.ctx.currentTime,.12)};
// los últimos segundos aprietan
function aprieta(k){if(BAN.src&&BAN.ctx===A.ctx)BAN.src.playbackRate.setTargetAtTime(k,A.ctx.currentTime,.6)}
async function rafaga(n,vol,sino){if(!A.ctx)return;const c=A.ctx,b=await Promise.race([busca(n),new Promise(r=>setTimeout(r,150,null))]);if(!b||c!==A.ctx){if(sino)sino();return}const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=vol;s.connect(g);g.connect(A.sfx);s.start()}
const RAFAGAS=['cabecera','ronda','bien','bien2','mal','suspense','robo','dedo','gana','aplauso','ovacion'];
{const v=(k,n,vol)=>{const f=fx[k];fx[k]=()=>rafaga(n,vol,f)};v('bien','bien',.95);v('mal','mal',.8);v('redoble','suspense',1);v('dedo','dedo',1);
 const g=fx.gana;fx.gana=()=>{rafaga('gana',1,g);rafaga('ovacion',.8)};
 fx.ronda=()=>rafaga('ronda',.95,fx.zas);fx.robo=()=>rafaga('robo',.9,fx.zas);fx.aplauso=()=>rafaga('aplauso',.55);fx.bien2=()=>rafaga('bien2',1,fx.bien);fx.cabecera=()=>rafaga('cabecera',1.1);
 fx.barre=()=>{if(A.ctx){const t=A.ctx.currentTime,c=A.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=A.nb;s.loop=true;f.type='bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(5200,t+.32);f.frequency.exponentialRampToValueAtTime(500,t+.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.3);g.gain.linearRampToValueAtTime(0,t+.85);s.connect(f);f.connect(g);g.connect(A.sfx);s.start(t);s.stop(t+.9)}};
 fx.pum=()=>{if(A.ctx){const t=A.ctx.currentTime;tone(40,t,.3,'sine',.9,null,400,24);noise(t,.08,.3,2400,.8)}};
 const a0=audioInit;audioInit=function(){const n=!A.ctx;a0();if(n&&A.ctx){duck(false);RAFAGAS.forEach(busca)}}}
