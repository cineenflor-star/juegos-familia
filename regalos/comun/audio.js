/* Parte común reutilizable para otros juegos: música y sonidos generados, confeti */
/* ---------- audio (todo generado, sin archivos) ---------- */
const A={ctx:null,master:null,music:null,on:true,timer:null,step:0,next:0,mode:'calm'};
function audioInit(){
  if(A.ctx)return;
  try{
    A.ctx=new (window.AudioContext||window.webkitAudioContext)();
    A.master=A.ctx.createGain();A.master.gain.value=.8;A.master.connect(A.ctx.destination);
    A.music=A.ctx.createGain();A.music.gain.value=A.on?.32:0;A.music.connect(A.master);
    const d=A.ctx.createDelay();d.delayTime.value=.33;const fb=A.ctx.createGain();fb.gain.value=.35;
    A.music.connect(d);d.connect(fb);fb.connect(d);const wet=A.ctx.createGain();wet.gain.value=.4;d.connect(wet);wet.connect(A.master);
    A.next=A.ctx.currentTime+.1;
    A.timer=setInterval(sched,40);
  }catch(e){A.ctx=null}
}
const hz=m=>440*Math.pow(2,(m-69)/12);
function tone(m,t,dur,type,vol,dest,cut){
  const c=A.ctx,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();
  o.type=type;o.frequency.value=hz(m);f.type='lowpass';f.frequency.value=cut||2400;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.04,dur/4));g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  o.connect(f);f.connect(g);g.connect(dest||A.master);o.start(t);o.stop(t+dur+.05);
}
function noise(t,dur,vol,freq,q){
  const c=A.ctx,b=c.createBuffer(1,c.sampleRate*dur,c.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  s.buffer=b;f.type='bandpass';f.frequency.value=freq||1200;f.Q.value=q||.8;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(f);f.connect(g);g.connect(A.master);s.start(t);
}
// progresión de misterio en re menor: Dm, Bb, Gm, A
const PROG=[[50,53,57,62],[46,50,53,58],[43,46,50,55],[45,49,52,57]];
function sched(){
  if(!A.ctx)return;
  const fast=A.mode==='crazy',spb=fast?.16:.36;
  while(A.next<A.ctx.currentTime+.2){
    const t=A.next,s=A.step,bar=Math.floor(s/8)%4,ch=PROG[bar],i=s%8;
    if(i===0){tone(ch[0]-12,t,spb*8,'sine',.35,A.music,400);ch.forEach(n=>tone(n,t,spb*8,'sawtooth',.03,A.music,fast?1600:700))}
    const arp=[0,1,2,3,2,1,2,3][i];
    tone(ch[arp]+12+(fast&&i%2?12:0),t,spb*1.6,'triangle',fast?.11:.09,A.music,fast?3500:2200);
    if(i===6&&bar===3&&!fast)tone(81,t,1.2,'sine',.05,A.music);
    if(fast&&i%2===0)noise(t,.05,.18,6000,1);
    if(fast&&i%4===0)tone(38,t,.15,'sine',.6,A.music,300);
    A.step++;A.next+=spb;
  }
}
const sfx={
  tick(){if(!A.ctx)return;tone(88,A.ctx.currentTime,.06,'square',.12)},
  reveal(){if(!A.ctx)return;const t=A.ctx.currentTime;[62,66,69,74,78].forEach((n,k)=>tone(n,t+k*.07,1.6,'triangle',.16))},
  gong(){if(!A.ctx)return;const t=A.ctx.currentTime;tone(33,t,3.5,'sine',.8,null,300);tone(45,t,3,'triangle',.3,null,900);noise(t,1.5,.5,180,.5)},
  buzz(){if(!A.ctx)return;const t=A.ctx.currentTime;tone(40,t,.7,'sawtooth',.4,null,1200);tone(41,t,.7,'square',.2,null,900)},
  whoosh(){if(!A.ctx)return;const t=A.ctx.currentTime;noise(t,.5,.35,900,.6)},
  roll(){if(!A.ctx)return;const t=A.ctx.currentTime;for(let k=0;k<14;k++)noise(t+k*.11*(1+k*.04),.06,.5,2500,2)},
  drum(sec){if(!A.ctx)return;const t=A.ctx.currentTime;let x=0;for(let k=0;x<sec;k++){noise(t+x,.07,.35+.4*x/sec,300,1);x+=.09}tone(26,t+sec,1.2,'sine',.9,null,200);noise(t+sec,.8,.6,4000,.4)},
  ding(){if(!A.ctx)return;const t=A.ctx.currentTime;tone(93,t,1,'sine',.25);tone(100,t+.12,1.2,'sine',.2)}
};
Object.keys(sfx).forEach(k=>{const f=sfx[k];sfx[k]=function(a){if(k!=='tick'&&!GUEST)NET.pend.push(k==='drum'?'drum:'+a:k);return f(a)}});
function playS(list){(list||[]).forEach(k=>{const p=k.split(':');if(sfx[p[0]])sfx[p[0]](p[1]?+p[1]:undefined)})}
function setMusic(on){A.on=on;if(A.music)A.music.gain.setTargetAtTime(on?.32:0,A.ctx.currentTime,.3);$('#bMusic').textContent='Música: '+(on?'sí':'no')}

/* ---------- confeti y efectos ---------- */
const cv=$('#fx'),cx=cv.getContext('2d');let parts=[];
function fit(){cv.width=innerWidth;cv.height=innerHeight}
addEventListener('resize',fit);fit();
function confetti(n){for(let i=0;i<(n||160);i++)parts.push({x:Math.random()*cv.width,y:-20-Math.random()*cv.height*.5,vx:(Math.random()-.5)*4,vy:2+Math.random()*4,r:Math.random()*6,a:Math.random()*6,c:rnd(['#e8c35f','#c3263f','#f6efdf','#3fa37a'])})}
(function loop(){cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.y<cv.height+30);for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.a+=.1;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;cx.fillRect(-5,-3,10+p.r,6);cx.restore()}requestAnimationFrame(loop)})();
function shake(){const a=$('#app');a.classList.remove('shake');void a.offsetWidth;a.classList.add('shake')}
function flash(){document.body.classList.remove('flash');void document.body.offsetWidth;document.body.classList.add('flash')}

