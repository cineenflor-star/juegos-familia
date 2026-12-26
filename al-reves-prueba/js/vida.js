/* Versión mejorada, 2.ª parte: los concursantes se mueven. Cada dibujo se corta en tiras y se dobla, se estira y se retuerce como un
   muñeco de goma; cada personaje tiene su manera de esperar, de celebrar y de llevarlo mal. Si el navegador no puede, quedan los dibujos fijos. */
{const PUEDE=window.CSS&&CSS.supports('object-view-box','inset(1%)')&&CSS.supports('overflow-clip-margin','1px');
const M=.34,AR=.36,AB=.05;// aire alrededor del dibujo: a los lados, arriba y abajo
const S1=Math.sin,PI=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),su=x=>{x=cl(x);return x*x*(3-2*x)},ida=(p,a,b)=>su(p/a)*(1-su((p-b)/(1-b))),R=(a,b)=>a+Math.random()*(b-a);
/* Un movimiento devuelve: x,y (en anchos/altos), r giro, d doblar, c cabeza, a ancho, l largo, o onda, e gesto suelto por encima */
const MV={
 // celebrar
 brinco:(p,t)=>{const s=Math.abs(S1(p*PI*3));return{y:-.26*s,l:1+.1*s-.16*(1-s)*ida(p,.1,.9),a:1-.06*s+.1*(1-s)*ida(p,.1,.9),r:S1(p*PI*6)*.06}},
 voltereta:p=>{const q=su((p-.16)/.6);return{y:-.34*S1(q*PI),r:q*2*PI,l:p<.16?1-.25*S1(p/.16*PI):1,a:p<.16?1.14:1,cen:1}},
 peonza:p=>({a:Math.cos(su(p)*PI*6),y:-.08*S1(p*PI),l:1.04}),
 flamenco:(p,t)=>({d:S1(t*7)*.16,c:-S1(t*7)*.2,a:1+.05*S1(t*14),y:-.03*Math.abs(S1(t*14)),e:p>.3&&p<.8?'💃':''}),
 robot:p=>{const k=Math.floor(p*8);return{r:[0,.12,.12,-.12,-.12,.1,-.1,0][k]||0,d:[0,0,.12,.12,-.12,-.1,.12,0][k]||0,l:[1,.94,1,.94,1,.94,1,1][k]||1}},
 cohete:p=>p<.28?{l:1-.36*su(p/.28),a:1+.24*su(p/.28),x:S1(p*160)*.012}:p<.62?{y:-1.5*su((p-.28)/.3),l:1.2,a:.86,e:'🔥',eb:1}:{y:-1.5*(1-su((p-.62)/.24)),l:p>.86?1-.2*S1((p-.86)/.14*PI):1.08},
 meneo:(p,t)=>({o:.09*ida(p,.15,.85),of:t*11,d:S1(t*5.5)*.08,y:-.04*Math.abs(S1(t*11))}),
 musculo:p=>({a:1+.2*ida(p,.2,.75)+.03*S1(p*50),l:1+.05*ida(p,.2,.75),c:S1(p*PI*4)*.12,e:p>.25&&p<.8?'💪':''}),
 reverencia:p=>({d:.55*ida(p,.35,.65),c:.3*ida(p,.35,.65),l:1-.1*ida(p,.35,.65)}),
 aspersor:(p,t)=>({r:S1(t*9)*.1,d:S1(t*9+1)*.22,y:-.1*Math.abs(S1(t*9)),e:'✨'}),
 rodar:p=>({x:S1(p*PI*2)*.55,r:S1(p*PI*2)*4.4,cen:1,y:-.02}),
 culebra:(p,t)=>({o:.17*ida(p,.2,.8),of:t*8,l:1+.12*ida(p,.2,.8)}),
 presumir:(p,t)=>({d:-.2*ida(p,.2,.8),c:.18*S1(t*4)*ida(p,.2,.8),x:.04*S1(t*4),e:p>.3&&p<.85?'😎':''}),
 // llevarlo mal
 desinfla:p=>{const k=ida(p,.3,.72);return{l:1-.52*k,a:1+.26*k,o:.05*k,of:p*30}},
 desplome:p=>{const k=p<.7?su(p/.22):1-su((p-.7)/.3);return{r:1.45*k,y:p<.3?-.04*S1(p/.3*PI):0,e:p>.25&&p<.7?'💫':''}},
 llanto:(p,t)=>({d:.2*ida(p,.2,.85),c:.25*ida(p,.2,.85),l:1-.08*ida(p,.2,.85)+.02*S1(t*20),x:.01*S1(t*22),e:'💧',ec:1}),
 rabieta:(p,t)=>({x:S1(t*48)*.028*ida(p,.1,.8),y:-.09*Math.abs(S1(t*17))*ida(p,.1,.8),l:1+.06*S1(t*34),e:p<.85?'💢':''}),
 cabezazo:p=>({d:.42*Math.max(0,S1(p*PI*6))*ida(p,.1,.9),c:.3*Math.max(0,S1(p*PI*6))*ida(p,.1,.9)}),
 hundido:p=>{const k=ida(p,.35,.75);return{y:.6*k,l:1-.1*k}},
 niega:(p,t)=>({c:S1(t*15)*.3*ida(p,.15,.85),d:-.04}),
 gelatina:(p,t)=>({o:.13*(1-p),of:t*24,l:1+.1*S1(t*17)*(1-p)}),
 noquiero:p=>({a:p<.18?Math.cos(su(p/.18)*PI):p>.82?-Math.cos(su((p-.82)/.18)*PI):-1,c:.12,l:.97}),
 fantasma:(p,t)=>({al:1-.75*ida(p,.3,.7),o:.06,of:t*6,y:-.12*ida(p,.4,.7)}),
 // esperar
 respira:()=>({}),mira:p=>({c:S1(p*PI*2)*.22,d:S1(p*PI*2)*.05}),bosteza:p=>({l:1+.12*ida(p,.4,.6),a:1-.05*ida(p,.4,.6),c:-.16*ida(p,.4,.6),e:p>.4&&p<.9?'🥱':''}),
 taconeo:(p,t)=>({y:-.025*Math.abs(S1(t*13)),r:.03*S1(t*6.5)}),estira:p=>({l:1+.18*ida(p,.4,.7),a:1-.08*ida(p,.4,.7)}),botecito:p=>({y:-.1*Math.abs(S1(p*PI*2)),l:1-.08*Math.abs(Math.cos(p*PI*2))*ida(p,.1,.9)}),
 asoma:p=>({d:.24*S1(p*PI*2),c:.12*S1(p*PI*2)}),rasca:(p,t)=>({c:.12+.05*S1(t*30),d:.06}),duerme:(p,t)=>({d:.16+.03*S1(t*1.6),c:.3,l:.95+.02*S1(t*1.6),e:'💤'}),
 // sueltos
 salto:p=>({y:-.2*S1(p*PI),l:1+.08*S1(p*PI)}),saluda:(p,t)=>({r:S1(t*9)*.09*ida(p,.2,.8),y:-.12*Math.abs(S1(t*4.5)),c:S1(t*9)*.12}),
 tiembla:(p,t)=>({x:S1(t*60)*.03,l:.93,a:1.04,e:'😱'}),pillo:(p,t)=>({d:.18*S1(t*5),y:-.07*Math.abs(S1(t*10)),e:'😈'}),
 corre:(p,t)=>({r:.13,d:.12+.06*S1(t*18),y:-.09*Math.abs(S1(t*18)),l:1+.09*S1(t*36),a:1-.05*S1(t*36)})};
const DUR={brinco:1500,voltereta:1300,peonza:1500,flamenco:2200,robot:2200,cohete:1900,meneo:2000,musculo:1700,reverencia:1700,aspersor:1800,rodar:1900,culebra:2200,presumir:2100,desinfla:2300,desplome:2300,llanto:2400,rabieta:1700,cabezazo:1700,hundido:2200,niega:1500,gelatina:1700,noquiero:2400,fantasma:2300,mira:1800,bosteza:2300,taconeo:1700,estira:1900,botecito:900,asoma:1800,rasca:1200,salto:420,saluda:1700,tiembla:1300,pillo:1700};
/* el carácter de cada uno: cómo celebra, cómo pierde, cómo espera; v = nervio */
const CAR={croqueta:{b:['musculo','rodar','brinco'],m:['desplome','rabieta','desinfla'],e:['taconeo','botecito'],v:1.1},abuela:{b:['peonza','presumir','flamenco'],m:['noquiero','niega','cabezazo'],e:['bosteza','taconeo'],v:.9},gamba:{b:['culebra','voltereta','flamenco'],m:['gelatina','hundido','llanto'],e:['asoma','mira'],v:1.2},pepino:{b:['musculo','robot','reverencia'],m:['desinfla','desplome','niega'],e:['estira','rasca'],v:.9},
 paloma:{b:['cohete','aspersor','presumir'],m:['cabezazo','noquiero','fantasma'],e:['mira','rasca'],v:1.3},vaca:{b:['meneo','brinco','reverencia'],m:['desplome','llanto','bosteza'],e:['bosteza','mira'],v:.75},pulpo:{b:['culebra','meneo','aspersor'],m:['gelatina','desinfla','fantasma'],e:['asoma','estira'],v:1.1},cactus:{b:['robot','flamenco','brinco'],m:['desinfla','rabieta','hundido'],e:['rasca','taconeo'],v:.95},
 caracol:{b:['rodar','estira','reverencia'],m:['hundido','desinfla','noquiero'],e:['bosteza','estira'],v:.65},oveja:{b:['aspersor','brinco','meneo'],m:['llanto','gelatina','cabezazo'],e:['botecito','mira'],v:1.05},tortilla:{b:['cohete','voltereta','musculo'],m:['desplome','rabieta','fantasma'],e:['taconeo','estira'],v:1.1},pinguino:{b:['peonza','rodar','flamenco'],m:['desplome','niega','llanto'],e:['asoma','botecito'],v:1},
 calcetin:{b:['culebra','peonza','robot'],m:['desinfla','gelatina','hundido'],e:['asoma','estira'],v:1.15},llama:{b:['presumir','aspersor','peonza'],m:['noquiero','rabieta','cabezazo'],e:['mira','rasca'],v:1},dino:{b:['brinco','musculo','voltereta'],m:['rabieta','desplome','llanto'],e:['taconeo','bosteza'],v:.9},buho:{b:['peonza','reverencia','cohete'],m:['fantasma','niega','desinfla'],e:['mira','bosteza'],v:.85}};
const BASE={b:['brinco','voltereta','meneo'],m:['desinfla','llanto','niega'],e:['mira','botecito'],v:1};
const IMG={},ULT={},vez={};
const carga=c=>IMG[c]||(IMG[c]=(()=>{const i=new Image();i.src='img/c/'+c+'.webp';return i})());CH.forEach(carga);
const rueda=(c,k)=>{const l=(CAR[c]||BASE)[k],q=c+k;vez[q]=vez[q]==null?Math.floor(Math.random()*l.length):vez[q]+1;return l[vez[q]%l.length]};
const V=new Set();
function viste(i){const c=(i.getAttribute('src').match(/img\/c\/(\w+)\.webp/)||[])[1];if(!c||c==='presen'||i.closest('#pres,#portada,#menu,.minip,.fila1,.fila2,.lob'))return;const I=carga(c);if(!I.complete||!I.naturalWidth)return;
  const e=document.createElement('canvas');e.className='mu '+i.className;e.setAttribute('role','img');e.setAttribute('aria-label',i.alt);e.style.cssText=i.style.cssText;const w=I.naturalWidth,h=I.naturalHeight;i.replaceWith(e);
  const g=Math.min(1,Math.max(e.clientHeight||150,60)*1.15/h),W=w*g,H=h*g;e.width=Math.round(W*(1+2*M));e.height=Math.round(H*(1+AR+AB));V.add({e,c,I,W,H,x:e.getContext('2d'),s:Math.random()*9,mv:null,ci:'',prox:performance.now()+R(600,5000),j:e.closest('.j'),donde:e.closest('.pi')?'pi':e.closest('.j')?'j':e.closest('.pod')?'pod':e.closest('.desf')?'desf':'',ult:0})}
function haz(o,n,rep){if(!MV[n])return;o.mv={n,t:performance.now(),d:(DUR[n]||1500)/Math.sqrt((CAR[o.c]||BASE).v),rep}}
const Z={x:0,y:0,r:0,d:0,c:0,a:1,l:1,o:0,of:0,al:1};
function pinta(o,t){const c=o.x,ca=CAR[o.c]||BASE,T=(t/1000+o.s),q={...Z};
  // siempre respira y se balancea un poco, cada uno a su ritmo
  const v=ca.v;q.l+=S1(T*2.1*v)*.014;q.a-=S1(T*2.1*v)*.01;q.d+=S1(T*.9*v)*.022;q.c+=S1(T*.7*v+1)*.03;
  let e='',ec=0,eb=0,cen=0;const m=o.mv;if(m){let p=(t-m.t)/m.d;if(p>=1){if(m.rep){m.t=t;p=0}else{o.mv=null}}if(o.mv){const z=MV[m.n](p,(t-m.t)/1000);for(const k in z)if(k in Z)q[k]=k==='a'||k==='l'?q[k]*z[k]:k==='al'||k==='of'?z[k]:q[k]+z[k];e=z.e||'';ec=z.ec;eb=z.eb;cen=z.cen}}
  const {W,H,I}=o,n=Math.max(12,Math.min(44,Math.round(H/9))),bx=W*(.5+M),by=H*(1+AR);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,o.e.width,o.e.height);c.globalAlpha=q.al;c.translate(bx+q.x*W,by+q.y*H);
  if(cen){c.translate(0,-H*.45);c.rotate(q.r);c.translate(0,H*.45)}else c.rotate(q.r);
  const ih=I.naturalHeight/n,h=H*q.l/n;for(let k=0;k<n;k++){const u=1-(k+.5)/n,cab=u>.55?(u-.55)*(u-.55)*2.2:0,dx=(q.d*u*u*.75+q.c*cab+(q.o?S1(u*7+q.of)*q.o*Math.min(1,u*2):0))*W,sx=q.a*(1+(q.l<1?(1-q.l)*.35*S1(u*PI):0));
    c.save();c.translate(dx,-H*q.l+k*h);c.scale(sx,1);c.drawImage(I,0,k*ih,I.naturalWidth,ih,-W/2,0,W,h+.8);c.restore()}
  if(e){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;const f=H*.2;c.font=f+'px sans-serif';c.textAlign='center';const x=bx+(q.d*.7+q.x)*W,y=by+q.y*H-H*q.l;if(ec)for(let k=0;k<2;k++){const z=(T*1.3+k*.5)%1;c.globalAlpha=1-z;c.fillText(e,x+(k?1:-1)*W*(.16+.2*z),y+H*(.34+.3*z))}else if(eb)c.fillText(e,x,by+q.y*H+f*.8);else c.fillText(e,x+W*.34,y+f*.7+S1(T*6)*f*.12)}}
/* qué le pasa a cada uno */
function decide(o,t){const j=o.j;if(o.donde==='j'&&j){const k=j.classList,s=k.contains('si')?'si':k.contains('nop')?'nop':k.contains('foco')?'foco':k.contains('ya')?'ya':'';if(s!==o.ci){const u=j.dataset.u,r=ULT[u];o.ci=s;if(!(r&&r.s===s&&t-r.t<2500)){ULT[u]={s,t};if(s==='si')haz(o,rueda(o.c,'b'));else if(s==='nop')haz(o,rueda(o.c,'m'));else if(s==='foco')haz(o,'saluda');else if(s==='ya')haz(o,'salto');return}}
    if(s==='si'&&!o.mv&&t-o.ult>2600){o.ult=t;if(Math.random()<.5)haz(o,rueda(o.c,'b'))}}
  if(o.donde==='pi'){const c=o.e.closest('.c');if(c&&c.classList.contains('anda')){if(!o.mv&&!o.lleg){haz(o,'corre',1);o.lleg=t+(document.body.classList.contains('lenta')?3200:1450)}else if(o.lleg&&t>o.lleg&&o.mv&&o.mv.rep){o.mv=null;haz(o,rueda(o.c,'b'))}}else if(c&&c.classList.contains('tropieza')&&!o.lleg){o.lleg=1;setTimeout(()=>haz(o,'rabieta'),1500)}}
  if(o.donde==='pod'){const z=o.e.closest('.z');if(!o.mv)haz(o,z&&z.classList.contains('p1')?rueda(o.c,'b'):Math.random()<.5?'reverencia':rueda(o.c,'e'))}
  if(o.donde==='desf'&&!o.mv&&!o.lleg){o.lleg=1;setTimeout(()=>haz(o,rueda(o.c,'b')),380)}
  if(!o.mv&&t>o.prox){const pens=cur&&!cur.fin&&o.donde==='j'&&!o.ci;o.prox=t+R(2600,7500)/((CAR[o.c]||BASE).v);haz(o,pens&&t%7<1?'duerme':rueda(o.c,'e'))}}
let an=0;function bucle(t){requestAnimationFrame(bucle);const lig=document.body.classList.contains('ligero');if(document.hidden||t-an<(lig?90:30))return;an=t;for(const o of V){if(!o.e.isConnected){V.delete(o);continue}if(!o.e.clientHeight)continue;decide(o,t);pinta(o,t)}}
if(PUEDE){// las reglas de estilo de los dibujos valen también para los muñecos
  [...document.styleSheets].forEach(s=>{let l;try{l=[...s.cssRules]}catch(e){return}l.forEach((r,i)=>{if(r.selectorText&&/(^|[\s>+,])img\b/.test(r.selectorText)&&!/#pres|mari/.test(r.selectorText))try{s.insertRule(r.cssText.replace(r.selectorText,r.selectorText.replace(/(^|[\s>+,])img\b/g,'$1canvas.mu')),s.cssRules.length)}catch(e){}})});
  const e=document.createElement('style');e.textContent='canvas.mu{object-view-box:inset('+(AR/(1+AR+AB)*100)+'% '+(M/(1+2*M)*100)+'% '+(AB/(1+AR+AB)*100)+'% '+(M/(1+2*M)*100)+'%);overflow:visible;overflow-clip-margin:content-box 900px}.gp .anda canvas.mu,.gp .tropieza canvas.mu,.j canvas.mu,.desf>canvas.mu,.pod .p1 canvas.mu{animation:none!important}.gp .tropieza canvas.mu{animation:trop0 1.5s both!important}.gp .t1 canvas.mu{animation-name:trop1!important}.gp .t2 canvas.mu{animation-name:trop2!important}.gp .t3 canvas.mu{animation-name:trop3!important}.desf>canvas.mu{animation:salta .7s cubic-bezier(.2,1.5,.4,1) backwards!important}';document.head.append(e);
  const mira=n=>{if(n.nodeType!==1)return;if(n.tagName==='IMG')viste(n);else n.querySelectorAll&&n.querySelectorAll('img').forEach(viste)};
  new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(mira))).observe($('#stage'),{childList:true,subtree:true});requestAnimationFrame(bucle)}
window.muneco=(u,n)=>{for(const o of V)if(o.j&&o.j.dataset.u===u)haz(o,n)};window.MUNECOS=V}
