// Terror sintetizado con WebAudio: nada grabado, todo propio.
// music(play, tensión 0..1) mantiene drones, cuerdas disonantes, latido y ruidos lejanos.
const Snd=(()=>{let a,out,mus,rev,buf,on=true,str,strF,sub,wind,beat=0,odd=0,box=0,bi=0,quiet=0;const live=()=>a&&a.state=='running',R=(x,y)=>x+Math.random()*(y-x);
 function init(){if(!a){try{a=new(window.AudioContext||webkitAudioContext)()}catch(e){return}
   const c=a.createDynamicsCompressor();out=a.createGain();out.gain.value=.55;out.connect(c);c.connect(a.destination);
   buf=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   const ir=a.createBuffer(2,a.sampleRate*4,a.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);let l=0;for(let i=0;i<q.length;i++){l+=(Math.random()*2-1-l)*.35;q[i]=l*(1-i/q.length)**3}}
   rev=a.createConvolver();rev.buffer=ir;const rg=a.createGain();rg.gain.value=.9;rev.connect(rg);rg.connect(out);
   mus=a.createGain();mus.gain.value=0;mus.connect(out);mus.connect(rev);
   const osc=(t,f,v,dst)=>{const o=a.createOscillator(),g=a.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(dst);o.start();return o};
   const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=170;sub=a.createGain();sub.gain.value=.5;lp.connect(sub);sub.connect(mus);osc('sawtooth',32.7,.4,lp);osc('sawtooth',33.3,.4,lp);osc('sawtooth',46.2,.22,lp);osc('sine',27,.5,lp);
   const w=a.createBufferSource();w.buffer=buf;w.loop=true;const wf=a.createBiquadFilter();wf.type='bandpass';wf.frequency.value=320;wf.Q.value=4;wind=a.createGain();wind.gain.value=.12;w.connect(wf);wf.connect(wind);wind.connect(mus);w.start();osc('sine',.07,190,wf.frequency);
   strF=a.createBiquadFilter();strF.type='bandpass';strF.frequency.value=700;strF.Q.value=1.2;str=a.createGain();str.gain.value=0;strF.connect(str);str.connect(mus);
   [311,329.6,349,370,392.5,622,659].forEach((f,i)=>{const o=osc('sawtooth',f,.09,strF);osc('sine',4+i*.7,3+i,o.frequency)})}
   if(a.state!='running')a.resume().catch(()=>{});beat=odd=box=0}
 const to=(p,v,k)=>p.setTargetAtTime(v,a.currentTime,k);
 function env(t,v,d,dst,at=.004){const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(v,.0002),t+at);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(dst);return g}
 function tone(type,f0,f1,d,v,t=a.currentTime,dst=out,at){const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(f1,15),t+d);o.connect(env(t,v,d,dst,at));o.start(t);o.stop(t+d)}
 function hiss(f0,f1,d,v,t=a.currentTime,dst=out,type='lowpass',q=1,at){const s=a.createBufferSource(),f=a.createBiquadFilter();s.buffer=buf;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);s.connect(f);f.connect(env(t,v,d,dst,at));s.start(t,Math.random());s.stop(t+d)}
 // garganta: sierra ronca modulada y pasada por dos formantes
 function throat(f0,f1,d,v,rough=28,dst=rev,F=[620,1150]){const t=a.currentTime,o=a.createOscillator(),m=a.createOscillator(),mg=a.createGain(),e=env(t,v,d,dst,d*.12);o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*1.25,t+d*.2);o.frequency.exponentialRampToValueAtTime(f1,t+d);m.frequency.value=rough;mg.gain.value=f0*.35;m.connect(mg);mg.connect(o.frequency);for(const f of F){const b=a.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=4;o.connect(b);b.connect(e)}e.connect(out);o.start(t);m.start(t);o.stop(t+d);m.stop(t+d)}
 function whisper(v){const t=a.currentTime;for(let i=0;i<9;i++)hiss(R(1500,4200),R(1200,3600),R(.09,.22),v*R(.4,1),t+i*.17+R(0,.06),rev,'bandpass',7,.04)}
 const fx={w0:v=>hiss(5000,900,.13,v*.6),jump:v=>hiss(500,1100,.12,v*.3),hit:v=>{hiss(1200,200,.12,v*1.3);tone('sine',140,50,.12,v)},w1:v=>{hiss(5000,300,.16,v);tone('square',200,50,.1,v*.5);hiss(900,100,.5,v*.4,a.currentTime,rev)},w2:v=>{hiss(3500,90,.5,v*1.6);tone('sine',140,26,.4,v*1.4);hiss(700,60,.9,v*.8,a.currentTime,rev)},w3:v=>{hiss(7000,900,.09,v*.8);tone('sawtooth',160,60,.07,v*.5)},
  gore:v=>{hiss(600,80,.35,v*1.8);for(let i=0;i<4;i++)hiss(R(600,1800),200,.07,v*.8,a.currentTime+.05+i*R(.04,.09));tone('sine',95,30,.25,v)},no:v=>tone('square',90,70,.1,v*.4),door:v=>{throat(70,45,1.1,v*.5,9,rev,[240,900]);hiss(500,120,.8,v*.6)},pick:v=>{tone('sine',420,415,.2,v*.5);tone('sine',445,440,.3,v*.35)},key:v=>[220,233,311,330].forEach((f,i)=>tone('triangle',f,f*.98,1.4,v*.5,a.currentTime+i*.13,rev)),
  hurt:v=>{tone('sawtooth',120,50,.22,v*.7);hiss(900,150,.2,v*.8)},crab:v=>{throat(260,70,.7,v*1.4,43);for(let i=0;i<7;i++)hiss(3500,2500,.02,v*.6,a.currentTime+i*.055)},shrimp:v=>throat(110,62,1.5,v*1.6,13,rev,[380,800]),anem:v=>[180,191,237].forEach(f=>throat(f,f*.6,1.6,v*.7,7)),urchin:v=>throat(620,340,1.3,v*.9,6,rev,[1100,2400]),boss:v=>{throat(58,26,2.6,v*3,17,rev,[180,520]);throat(400,90,2,v,31);tone('sine',42,20,2,v*1.6)},
  snap:v=>{hiss(9000,1200,.08,v*1.3);tone('square',900,120,.06,v*.6)},spit:v=>{throat(170,60,.3,v,50,out);hiss(500,1800,.2,v*.6)},die:v=>{throat(330,45,.9,v*1.5,36);hiss(1200,90,.4,v)},boom:v=>{hiss(1500,30,1.2,v*2);tone('sine',100,18,.9,v*1.8)},splash:v=>{hiss(1500,150,.6,v);throat(90,50,.8,v,20)},sec:v=>[262,277,392,415].forEach((f,i)=>tone('sine',f,f,.9,v*.5,a.currentTime+i*.16,rev)),low:v=>tone('sine',880,870,.15,v*.6),
  scream:v=>{throat(760,300,1.3,v*2.4,71,rev,[1250,2700]);throat(810,410,1.1,v*1.8,53,rev,[900,3100]);[587,622,659,698,1245,1319].forEach(f=>tone('sawtooth',f,f*.94,1.5,v*.22,a.currentTime,rev));hiss(6000,400,.7,v*1.2);tone('sine',75,20,1.1,v*2)},
  far:v=>{[196,207.6,220].forEach(f=>tone('sawtooth',f,f*1.02,2.8,v*.3,a.currentTime,rev,1.9));tone('sine',48,40,3,v*1.2,a.currentTime,out,1)},bang:v=>{hiss(800,60,.5,v*2,a.currentTime,rev);tone('sine',85,30,.6,v*1.8);[211,347,563].forEach(f=>tone('triangle',f,f*.99,1.8,v*.4,a.currentTime,rev))},whisper};
 const tune=[12,11,15,null,8,7,null,6,null,12,13,null,3,null,2,null];
 function music(play,x=0){if(!a)return;const t=a.currentTime;if(!live())return;if(!play||!on){to(mus.gain,0,.25);beat=odd=box=0;return}
  to(mus.gain,t<quiet?0:.42+x*.2,t<quiet?.05:.5);to(str.gain,x<.12?0:x*.75,1);to(strF.frequency,550+x*1500,1.5);to(sub.gain,.5+x*.35,1);if(t<quiet){beat=odd=box=0;return}
  if(!beat){beat=t+.5;odd=t+R(3,7);box=t+R(5,12)}
  if(t>beat-.1){tone('sine',62,34,.16,.5+x*.9,beat,mus);tone('sine',54,30,.18,.35+x*.7,beat+.2,mus);if(x>.45){hiss(300,60,.3,x*.8,beat,mus)}beat+=1.35-x*.78}
  if(t>odd){const k=Math.random()*5|0,v=R(.15,.4);if(k==0){const f=R(700,1900);tone('sawtooth',f,f*R(.6,1.5),R(1,2.4),v*.12,t,rev,.5)}else if(k==1)whisper(v*.7);else if(k==2)throat(R(70,130),50,2.6,v*.5,R(4,10),rev,[300,700]);else if(k==3)for(let i=0;i<5;i++)tone('triangle',R(130,190),90,.13,v,t+i*(.32-i*.04),rev);else fx.bang(v*.4);odd=t+R(4,10)-x*2}
  // cajita de música rota, desafinada y a destiempo
  if(t>box){const n=tune[bi++%tune.length];if(n!=null&&x<.6){const f=523*2**(n/12)*R(.988,1.01);tone('sine',f,f*.985,1.7,.09,t,rev);tone('sine',f*2.76,f*2.7,.5,.03,t,rev)}box=t+(bi%tune.length?R(.38,.52):R(14,24))}}
 return{init,music,toggle:()=>on=!on,hush(s){if(a)quiet=a.currentTime+s},play(n,v=.6){if(live()&&v>.02)try{fx[n](v)}catch(e){}}}})();
