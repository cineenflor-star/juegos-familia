/* Sonido de la tele: música y efectos generados aquí mismo, voz del presentador en mp3 */
const A={ctx:null,mus:null,sfx:null,voz:null,an:null,mode:'off',step:0,next:0,mOn:store.get('tar-mus')!==false,vOn:store.get('tar-voz')!==false,buf:new Map(),cur:null};
function audioInit(){if(A.ctx){A.ctx.resume();return}
  try{const c=A.ctx=new(window.AudioContext||window.webkitAudioContext)(),m=c.createDynamicsCompressor();m.connect(c.destination);
    const g=v=>{const x=c.createGain();x.gain.value=v;x.connect(m);return x};A.mus=g(A.mOn?.3:0);A.sfx=g(.75);A.voz=g(1.25);A.an=c.createAnalyser();A.an.fftSize=512;A.an.connect(A.voz);
    const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A.nb=nb;A.next=c.currentTime+.1;setInterval(sched,60);c.resume()}catch(e){A.ctx=null}}
const hz=m=>440*Math.pow(2,(m-69)/12);
function tone(m,t,dur,type,vol,dest,cut,m2){const c=A.ctx,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type=type;o.frequency.setValueAtTime(hz(m),t);if(m2!=null)o.frequency.exponentialRampToValueAtTime(hz(m2),t+dur);
  f.type='lowpass';f.frequency.value=cut||3000;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(f);f.connect(g);g.connect(dest||A.sfx);o.start(t);o.stop(t+dur+.03)}
function noise(t,dur,vol,freq,q,dest,type){const c=A.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=A.nb;s.loop=true;f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q||.8;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(dest||A.sfx);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
// el instrumento de la casa: un cencerro (dos ondas cuadradas desafinadas)
function bell(t,vol,k,dest){const c=A.ctx,g=c.createGain(),f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=900*(k||1);f.Q.value=1.2;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(vol*.3,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+.38);
  [562,845].forEach(h=>{const o=c.createOscillator();o.type='square';o.frequency.value=h*(k||1);o.connect(f);o.start(t);o.stop(t+.4)});f.connect(g);g.connect(dest||A.sfx)}
// música original: charanga en sol menor con cencerro
const MUS={
  sala:{bpm:112,ch:[[43,58,62,67],[48,60,63,67],[41,57,60,65],[46,58,62,65]],mel:[74,0,0,72,0,70,0,0,67,0,70,0,72,0,0,0,72,0,0,70,0,69,0,0,65,0,69,0,70,0,0,0],sw:1},
  piensa:{bpm:104,ch:[[43,58,62,0],[43,58,63,0],[39,58,62,0],[38,57,60,0]],mel:[0,0,0,0,86,0,0,0,0,0,0,0,85,0,0,0,0,0,0,0,86,0,0,0,0,0,82,0,81,0,0,0],soft:1},
  prisa:{bpm:152,ch:[[43,55,58,62],[43,55,58,62],[44,56,60,63],[42,54,57,62]],mel:[67,0,67,70,0,67,0,72,73,0,72,70,0,67,0,0,67,0,67,70,0,67,0,74,75,0,74,70,0,66,0,0],hard:1},
  tabla:{bpm:128,ch:[[43,58,62,67],[46,58,62,65],[48,60,63,67],[50,57,62,66]],mel:[67,70,74,0,79,0,74,0,77,0,74,70,0,0,0,0,75,0,72,0,67,0,72,0,74,0,72,69,66,0,0,0]}};
function sched(){if(!A.ctx)return;const M=MUS[A.mode];if(!M||!A.mOn){A.next=A.ctx.currentTime+.1;return}
  if(A.next<A.ctx.currentTime-.3)A.next=A.ctx.currentTime+.05;
  while(A.next<A.ctx.currentTime+.3){const s=A.step,sp=60/M.bpm/4,t=A.next+(M.sw&&s%2?sp*.3:0),b=Math.floor(s/16)%4,i=s%16,c=M.ch[b],d=A.mus;
    if(i%8===0)tone(c[0],t,sp*4,'triangle',.7,d,500);if(i===6||i===14)tone(c[0]+(i===14?7:12),t,sp*2,'triangle',.5,d,600);
    if(!M.soft){if(i%8===0)tone(38,t,.14,'sine',.9,d,300,24);if(i%8===4)noise(t,.12,.4,1900,.7,d);if(i%2===0)noise(t,.04,.16,8000,1,d,'highpass');if([0,3,6,10,12].includes(i))bell(t,.13,1,d)}else{if(i%4===0)noise(t,.03,.2,5000,1,d);if(i===10)bell(t,.06,1,d)}
    if(i%8===4||(M.hard&&i%4===2))c.slice(1).forEach(n=>n&&tone(n,t,sp*1.6,'sawtooth',.11,d,1500));
    const m=M.mel[s%32];if(m)tone(m,t,sp*2.4,M.soft?'triangle':'square',M.soft?.16:.1,d,M.soft?4000:2200);
    A.step++;A.next+=sp}}
const music=m=>{if(A.mode!==m){A.mode=m;A.step=0}};
const fx={
  dedo(){const t=A.ctx.currentTime;bell(t,.9,.8);bell(t+.09,.9,.8);tone(43,t,.45,'sawtooth',.4,null,900)},
  bien(){const t=A.ctx.currentTime;[67,71,74,79].forEach((n,k)=>tone(n,t+k*.07,.5,'square',.16,null,3500));bell(t+.28,.4,1.3)},
  mal(){const t=A.ctx.currentTime;tone(50,t,.32,'sawtooth',.35,null,900,47);tone(46,t+.3,.7,'sawtooth',.35,null,800,38)},
  tic(){bell(A.ctx.currentTime,.12,1.6)},
  redoble(){const t=A.ctx.currentTime;for(let k=0;k<22;k++)noise(t+k*.045,.05,.14+.014*k,320,1)},
  zas(){const t=A.ctx.currentTime;noise(t,.4,.6,1400,.6);tone(80,t,.35,'sine',.3,null,4000,50)},
  boom(){const t=A.ctx.currentTime;tone(45,t,1.6,'sine',1,null,300,20);noise(t,1.4,1,200,.4);noise(t,.5,.6,2500,.4);for(let k=0;k<9;k++)bell(t+.3+Math.random()*.9,.2,.6+Math.random())},
  uno(){const t=A.ctx.currentTime;bell(t,.7,.8);tone(55,t,.3,'square',.2)},dos(){const t=A.ctx.currentTime;bell(t,.7,1);tone(59,t,.3,'square',.2)},tres(){const t=A.ctx.currentTime;bell(t,.7,1.2);tone(62,t,.3,'square',.2)},
  reves(){const t=A.ctx.currentTime;tone(79,t,.8,'sawtooth',.25,null,3000,40);[0,.12,.24,.36].forEach((x,k)=>bell(t+x,.6,1.5-k*.25))},
  entra(){const t=A.ctx.currentTime;bell(t,.4,1.1);tone(74,t+.05,.25,'square',.12);tone(79,t+.14,.3,'square',.12)},
  gana(){const t=A.ctx.currentTime;[[67,0],[67,.15],[67,.3],[74,.45],[72,.8],[74,.95],[79,1.15]].forEach(([n,x])=>{tone(n,t+x,.5,'sawtooth',.2,null,2600);tone(n-12,t+x,.5,'square',.14,null,1600)});for(let k=0;k<12;k++)bell(t+1.2+k*.1,.3,1+(k%3)*.15)},
  corre(){const t=A.ctx.currentTime;for(let k=0;k<6;k++)noise(t+k*.09,.05,.3,700+k*90,2)}};
Object.keys(fx).forEach(k=>{const f=fx[k];fx[k]=()=>{if(A.ctx)try{f()}catch(e){}}});
/* ---------- voz ---------- */
const vUrl=k=>'voz/'+LG.l+'/'+k+'.mp3';
function vLoad(k){const u=vUrl(k);if(!A.buf.has(u)){if(A.buf.size>90)A.buf.delete(A.buf.keys().next().value);
  A.buf.set(u,fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>A.ctx.decodeAudioData(b,ok,no))).catch(()=>{A.buf.delete(u);return null}))}return A.buf.get(u)}
// reproduce una clave; devuelve la duración en segundos, o 0 si no hay audio (entonces manda el subtítulo)
async function vPlay(k,my){if(!A.ctx||!A.vOn)return 0;const b=await Promise.race([vLoad(k),new Promise(r=>setTimeout(r,2500,null))]);if(!b||my!==A.tk)return 0;
  const s=A.ctx.createBufferSource();s.buffer=b;s.connect(A.an);A.cur=s;s.start();return b.duration}
function vStop(){A.tk=(A.tk||0)+1;if(A.cur){try{A.cur.stop()}catch(e){}A.cur=null}duck(false)}
function duck(on){if(A.mus)A.mus.gain.setTargetAtTime(A.mOn?(on?.1:.3):0,A.ctx.currentTime,.12)}
function vLevel(){if(!A.an||!A.cur)return 0;const d=A._d||(A._d=new Uint8Array(256));A.an.getByteTimeDomainData(d);let m=0;for(let i=0;i<256;i+=4)m=Math.max(m,Math.abs(d[i]-128));return m/128}
