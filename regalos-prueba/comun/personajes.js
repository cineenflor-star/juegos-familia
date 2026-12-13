/* Parte común reutilizable para otros juegos: fotos, detector de caras y personajes con tu cara */
/* ---------- fotos de perfil con filtro ---------- */
const AV=store.get('rbs-av')||{};
const AVOK=s=>typeof s==='string'&&s.length<48000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s);
function avImg(name,cls){if(!AV[name])return'';const v=CH[name]&&charFor(name);return'<img class="'+(cls||'av')+'" alt="" src="'+(v?v.head:AV[name])+'">'}
function fillAvatars(root){(root||document).querySelectorAll('[data-av]').forEach(e=>{const nm=e.getAttribute('data-av');if(!AV[nm])return;const v=CH[nm]&&charFor(nm);const src=v?v.full:AV[nm],cur=e.querySelector('img');if(cur&&cur.getAttribute('src')===src)return;e.innerHTML=v?'<img class="bigchimg" alt="" src="'+src+'">':'<img class="bigav" alt="" src="'+src+'">'})}
function setAvatar(name,img,c){if(!AVOK(img)||!name)return;AV[name]=img;store.set('rbs-av',AV);if(c&&CHARS[c]){CH[name]=c;store.set('rbs-ch',CH)}if(S&&S.names&&$('#ring'))drawRing();fillAvatars()}
/* ---------- personajes (cara en el círculo y disfraz delante) ---------- */
/* ---------- personajes (render 3D generado por IA + tu cara encima) ---------- */
const CH=store.get('rbs-ch')||{};
const CHARS={astro:'Astronauta',dino:'Dinosaurio',elfo:'Elfa',noel:'Papá Noel',pirata:'Pirata',reina:'Reina',reno:'Reno',tiburon:'Tiburón',vikingo:'Vikingo',buzo:'Buzo',chef:'Chef',vaquero:'Vaquera'};
const CKEYS=Object.keys(CHARS);
const CV='20261213f';let CMETA=null;const CMP=fetch('chars/meta.json?v='+CV,{cache:'no-cache'}).then(r=>r.json()).then(m=>CMETA=m).catch(()=>null);
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
const CIMG={};const charImg=k=>CIMG[k]||(CIMG[k]=loadImg('chars/'+k+'.webp?v='+CV));
/* pone la cara del jugador (recorte canónico: ojos en (0.30,0.383) y (0.70,0.383)) sobre el personaje */
function featherFace(img){const w=img.width,h=img.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='destination-in';
  x.translate(w/2,h*.45);x.scale(1,h/w*1.05);const g=x.createRadialGradient(0,0,w*.4,0,0,w*.5);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(-w,-h,2*w,2*h);return c}
/* retoques por personaje encima de la cara (unidades: distancia entre ojos; origen: entre los ojos) */
const FX={
 stache(x,c1,c2,w,y,curl){x.save();x.lineJoin='round';
  [-1,1].forEach(s=>{x.beginPath();x.moveTo(0,y-.06);x.bezierCurveTo(s*.3,y-.22,s*.75*w,y-.16,s*1.02*w,y+.02);
   x.bezierCurveTo(s*1.18*w,y+.1,s*1.36*w,y-.02,s*(1.2+curl*.1)*w,y-.24*curl-.06);
   x.bezierCurveTo(s*1.48*w,y+.12,s*1.12*w,y+.42,s*.62*w,y+.32);x.bezierCurveTo(s*.32,y+.27,s*.1,y+.22,0,y+.12);x.closePath();
   const g=x.createLinearGradient(0,y-.2,0,y+.4);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fill();x.lineWidth=.03;x.strokeStyle='rgba(0,0,0,.35)';x.stroke();
   x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=.025;for(let k=1;k<6;k++){x.beginPath();x.moveTo(s*k*.17*w,y-.02+k*.01);x.quadraticCurveTo(s*(k*.17+.1)*w,y+.1,s*(k*.17+.05)*w,y+.22);x.stroke()}});x.restore()},
 brows(x,col,y){[-1,1].forEach(s=>{x.save();x.translate(s*.52,y);x.rotate(s*.18);x.fillStyle=col;x.beginPath();x.ellipse(0,0,.32,.1,0,0,7);x.fill();x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=.025;x.stroke();x.restore()})},
 cheeks(x,a){[-1,1].forEach(s=>{const g=x.createRadialGradient(s*.62,.58,0,s*.62,.58,.34);g.addColorStop(0,'rgba(255,60,90,'+a+')');g.addColorStop(1,'rgba(255,60,90,0)');x.fillStyle=g;x.beginPath();x.arc(s*.62,.58,.34,0,7);x.fill()})},
 nose(x,col,r){const g=x.createRadialGradient(-r*.3,.5-r*.35,r*.1,0,.52,r);g.addColorStop(0,'#fff');g.addColorStop(.25,col);g.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=col;x.beginPath();x.arc(0,.52,r,0,7);x.fill();x.fillStyle=g;x.fill()},
 glass(x){x.strokeStyle='rgba(255,255,255,.55)';x.lineCap='round';x.lineWidth=.14;x.beginPath();x.arc(0,.35,1.55,3.55,4.25);x.stroke();x.lineWidth=.07;x.beginPath();x.arc(0,.35,1.55,4.4,4.6);x.stroke()},
 freckles(x){x.fillStyle='rgba(150,70,30,.55)';[[-.75,.42],[-.6,.5],[-.82,.55],[-.5,.38],[.75,.42],[.6,.5],[.82,.55],[.5,.38],[-.68,.62],[.68,.62]].forEach(p=>{x.beginPath();x.arc(p[0],p[1],.035,0,7);x.fill()})},
 patch(x){x.strokeStyle='#111';x.lineWidth=.06;x.beginPath();x.moveTo(-1.5,-.55);x.quadraticCurveTo(0,-.75,1.5,-.2);x.stroke();x.fillStyle='#151515';x.beginPath();x.ellipse(-.5,.02,.33,.27,-.1,0,7);x.fill();x.fillStyle='rgba(255,255,255,.15)';x.beginPath();x.ellipse(-.58,-.06,.12,.07,-.3,0,7);x.fill()},
 beak(x){x.fillStyle='#ff9a1a';x.strokeStyle='#b85c00';x.lineWidth=.03;x.beginPath();x.moveTo(-.3,.42);x.quadraticCurveTo(0,.3,.3,.42);x.lineTo(0,.9);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(-.28,.47);x.lineTo(.28,.47);x.stroke()}
};
// teeth: dientes alrededor del óvalo de la cara (coordenadas de imagen)
function teeth(x,meta,W,H,ed,n,scale){const P=meta.oval.map(p=>[p[0]*W,p[1]*H]),cx=P.reduce((s,p)=>s+p[0],0)/P.length,cy=P.reduce((s,p)=>s+p[1],0)/P.length,L=P.length;
  x.save();x.fillStyle='#fbfbf4';x.strokeStyle='rgba(80,80,90,.6)';x.lineWidth=Math.max(1,ed*.03);x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=ed*.08;
  for(let k=0;k<n;k++){const t=k/n*L,i=Math.floor(t),f=t-i,a=P[i%L],b=P[(i+1)%L],px=a[0]+(b[0]-a[0])*f,py=a[1]+(b[1]-a[1])*f;
    const ox=cx+(px-cx)*1.14,oy=cy+(py-cy)*1.14,nx=cx-ox,ny=cy-oy,nl=Math.hypot(nx,ny),ux=nx/nl,uy=ny/nl,tw=ed*.17*scale,th=ed*(.32+.12*((k*7)%3)/2)*scale;
    x.beginPath();x.moveTo(ox-uy*tw,oy+ux*tw);x.quadraticCurveTo(ox+ux*th*.5-uy*tw*.4,oy+uy*th*.5+ux*tw*.4,ox+ux*th,oy+uy*th);x.quadraticCurveTo(ox+ux*th*.5+uy*tw*.4,oy+uy*th*.5-ux*tw*.4,ox+uy*tw,oy-ux*tw);x.closePath();x.fill();x.stroke()}
  x.restore()}
const FRONT={tiburon:{tint:'rgba(60,140,255,.25)'},dino:{tint:'rgba(90,220,90,.12)'},buzo:{tint:'rgba(60,200,220,.12)'}};
const OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
const CMASK={},MASKC={},SKINC={};
const maskImg=k=>CMASK[k]||(CMASK[k]=loadImg('chars/'+k+'_m.png?v='+CV));
// puntos ojo izq, ojo der y boca dentro del recorte de cara (formato nuevo 210x260 y formatos antiguos)
function srcPts(w,h){if(w===210||w===260||w===256)return[[.32*w,.40*h],[.68*w,.40*h],[.5*w,.71*h]];
  if(w===200){const x0=.14*w,y0=.10*h,rw=.72*w,rh=.84*h;return[[x0+.3*rw,y0+.42*rh],[x0+.7*rw,y0+.42*rh],[x0+.5*rw,y0+.78*rh]]}
  const ey=.3375*h;return[[.3125*w,ey],[.6875*w,ey],[.5*w,ey+.39*w]]}
// transformación afín que lleva 3 puntos a otros 3: [a,b,c,d,e,f] para setTransform
function aff(S,D){const u1=[S[1][0]-S[0][0],S[1][1]-S[0][1]],u2=[S[2][0]-S[0][0],S[2][1]-S[0][1]],v1=[D[1][0]-D[0][0],D[1][1]-D[0][1]],v2=[D[2][0]-D[0][0],D[2][1]-D[0][1]],dt=u1[0]*u2[1]-u2[0]*u1[1];
  const a=(v1[0]*u2[1]-v2[0]*u1[1])/dt,c=(-v1[0]*u2[0]+v2[0]*u1[0])/dt,b=(v1[1]*u2[1]-v2[1]*u1[1])/dt,d=(-v1[1]*u2[0]+v2[1]*u1[0])/dt;return[a,b,c,d,D[0][0]-a*S[0][0]-c*S[0][1],D[0][1]-b*S[0][0]-d*S[0][1]]}
function featherPts(img,P){const w=img.width,h=img.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='destination-in';
  const ed=P[1][0]-P[0][0],cx=(P[0][0]+P[1][0])/2,cy=(P[0][1]+P[2][1])/2,rx=ed*1.45,ry=ed*1.75;x.translate(cx,cy);x.scale(1,ry/rx);const g=x.createRadialGradient(0,0,rx*.72,0,0,rx);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(-w*3,-h*3,w*6,h*6);return c}
// máscara de piel del personaje con bordes suaves (sin ctx.filter, que el iPhone no aplica)
function skinMask(key,mi,W,H){const id=key+W;if(MASKC[id])return MASKC[id];const q=1.5,sw=Math.round(W/q),sh=Math.round(H/q);
  const m=document.createElement('canvas');m.width=W;m.height=H;const x=m.getContext('2d');x.drawImage(mi,0,0,W,H);const d=x.getImageData(0,0,W,H);for(let i=0;i<d.data.length;i+=4){d.data[i+3]=d.data[i];d.data[i]=d.data[i+1]=d.data[i+2]=0}x.putImageData(d,0,0);
  const s=document.createElement('canvas');s.width=sw;s.height=sh;const sx=s.getContext('2d');sx.imageSmoothingQuality='high';sx.drawImage(m,0,0,sw,sh);
  const o=document.createElement('canvas');o.width=W;o.height=H;const ox=o.getContext('2d');ox.imageSmoothingEnabled=true;ox.imageSmoothingQuality='high';ox.drawImage(s,0,0,W,H);return MASKC[id]=o}
const CDATA={};
function charData(key,charImg,mi,W,H){const id=key+(mi&&mi.naturalWidth?'m':'');if(CDATA[id])return CDATA[id];const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(charImg,0,0,W,H);const px=x.getImageData(0,0,W,H).data;
  const m=new Uint8ClampedArray(W*H);if(mi&&mi.naturalWidth){x.clearRect(0,0,W,H);x.drawImage(mi,0,0,W,H);const md=x.getImageData(0,0,W,H).data;for(let i=0;i<m.length;i++)m[i]=md[i*4]}return CDATA[id]={px,m}}
function boxBlur(a,w,h,r){const t=new Float32Array(a.length),o=new Float32Array(a.length);
  for(let y=0;y<h;y++){let s=0;const b=y*w;for(let x=-r;x<=r;x++)s+=a[b+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){t[b+x]=s/(2*r+1);s+=a[b+Math.min(w-1,x+r+1)]-a[b+Math.max(0,x-r)]}}
  for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){o[y*w+x]=s/(2*r+1);s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}return o}
function composeChar(meta,charImg,faceImg,out,key,mi){
  const W=meta.w,H=meta.h,c=out||document.createElement('canvas');if(c.width!==W)c.width=W;if(c.height!==H)c.height=H;const x=c.getContext('2d'),HO=meta.hole;x.clearRect(0,0,W,H);
  if(HO){x.fillStyle=meta.inner||'#300';x.beginPath();x.ellipse((HO[0]+HO[2])/2*W,(HO[1]+HO[3])/2*H,(HO[2]-HO[0])/2*W+2,(HO[3]-HO[1])/2*H+2,0,0,7);x.fill()}else x.drawImage(charImg,0,0,W,H);
  if(!faceImg){if(HO)x.drawImage(charImg,0,0,W,H);return c}
  const fw0=faceImg.width,fh0=faceImg.height,S=srcPts(fw0,fh0),Dp=[[meta.eL[0]*W,meta.eL[1]*H],[meta.eR[0]*W,meta.eR[1]*H],[meta.m[0]*W,meta.m[1]*H]],T=aff(S,Dp);
  const ed=Math.hypot(Dp[1][0]-Dp[0][0],Dp[1][1]-Dp[0][1]),ex=(Dp[0][0]+Dp[1][0])/2,ey=(Dp[0][1]+Dp[1][1])/2;
  const f=composeChar.f||(composeChar.f=document.createElement('canvas'));f.width=W;f.height=H;const fx=f.getContext('2d');
  let rx,ry,rw,rh,RC=null;const CDm=!HO&&mi&&mi.naturalWidth?charData(key,charImg,mi,W,H):null;
  const FT=meta.feat&&fw0===FCW&&CDm?{}:null;
  if(FT){// modo rasgos: tus ojos y tu boca fundidos con la piel, la luz y la nariz del muñeco
    const th=Math.atan2(Dp[1][1]-Dp[0][1],Dp[1][0]-Dp[0][0]),sp=ed/Math.hypot(S[1][0]-S[0][0],S[1][1]-S[0][1]),F=meta.feat;
    const parts=[[0,F.ez,F.ex,F.ey,0,F.cx||.36,F.cy||.15],[1,F.ez,F.ex,F.ey,0,F.cx||.36,F.cy||.15],[2,F.mz,F.mx,F.my,F.mo||0,F.qx||.48,F.qy||.17]];
    const E=parts.map(([i,z,ax,ay,oy,cx,cy])=>({i,z,X:Dp[i][0],Y:Dp[i][1]+oy*ed,ax:ax*ed,ay:ay*ed,cx:cx*ed,cy:cy*ed,oy}));
    let X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;E.forEach(e=>{X0=Math.min(X0,e.X-e.ax*2);X1=Math.max(X1,e.X+e.ax*2);Y0=Math.min(Y0,e.Y-e.ay*2.2);Y1=Math.max(Y1,e.Y+e.ay*2.2)});
    const qx=Math.max(0,X0|0),qy=Math.max(0,Y0|0),qw=Math.min(W,X1+1|0)-qx,qh=Math.min(H,Y1+1|0)-qy,n=qw*qh;
    const ell=(e,px,py,sx,sy)=>{const dx=(px-e.X)/sx,dy=(py-e.Y)/sy;return Math.sqrt(dx*dx+dy*dy)},smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
    // 1) borrar los ojos y la boca del muñeco: dentro se rellena con la luz de la piel de alrededor (ajuste suave)
    const bi=x.getImageData(qx,qy,qw,qh),b=bi.data,cov=e=>[e.i<2?(F.kx||.45)*ed:(F.lx||.43)*ed,e.i<2?(F.ky||.385)*ed:(F.ly||.15)*ed];
    const solve=(A,v)=>{const m=v.length;for(let c=0;c<m;c++){let piv=c;for(let r=c+1;r<m;r++)if(Math.abs(A[r][c])>Math.abs(A[piv][c]))piv=r;[A[c],A[piv]]=[A[piv],A[c]];[v[c],v[piv]]=[v[piv],v[c]];const d=A[c][c]||1e-9;
      for(let r=0;r<m;r++){if(r===c)continue;const f=A[r][c]/d;for(let k=c;k<m;k++)A[r][k]-=f*A[c][k];v[r]-=f*v[c]}}return v.map((x,c)=>x/(A[c][c]||1e-9))};
    for(const e of E){const[sx,sy]=cov(e),A=[...Array(6)].map(()=>new Float64Array(6)),V=[0,1,2].map(()=>new Float64Array(6));let cnt=0;
      const bas=(px,py)=>{const u=(px-e.X)/sx,v=(py-e.Y)/sy;return[1,u,v,0,0,0]};
      for(let py=Math.max(qy,e.Y-sy*1.9|0);py<Math.min(qy+qh,e.Y+sy*1.9);py++)for(let px=Math.max(qx,e.X-sx*1.9|0);px<Math.min(qx+qw,e.X+sx*1.9);px++){const d=ell(e,px,py,sx,sy);if(d<1.3||d>1.9||CDm.m[py*W+px]<235)continue;
        const f=bas(px,py),q=((py-qy)*qw+px-qx)*4;for(let a=0;a<6;a++){for(let c=0;c<6;c++)A[a][c]+=f[a]*f[c];for(let j=0;j<3;j++)V[j][a]+=f[a]*b[q+j]}cnt++}
      if(cnt<30)continue;for(let a=0;a<6;a++)A[a][a]+=1e-3*cnt;const C=V.map(v=>solve(A.map(r=>Array.from(r)),Array.from(v)));
      for(let py=Math.max(qy,e.Y-sy*1.3|0);py<Math.min(qy+qh,e.Y+sy*1.3);py++)for(let px=Math.max(qx,e.X-sx*1.3|0);px<Math.min(qx+qw,e.X+sx*1.3);px++){const d=ell(e,px,py,sx,sy),f=1-smooth(.7,1.3,d);if(f<=0)continue;
        const g=bas(px,py),q=((py-qy)*qw+px-qx)*4;for(let j=0;j<3;j++){let v=0;for(let a=0;a<6;a++)v+=C[j][a]*g[a];b[q+j]=b[q+j]*(1-f)+v*f}}}
    // 2) tu foto colocada sobre cada rasgo (girada y agrandada, sin deformar)
    const pc=composeChar.pc||(composeChar.pc=document.createElement('canvas'));pc.width=qw;pc.height=qh;const px2=pc.getContext('2d');
    for(const e of E){const k=sp*e.z,co=Math.cos(th)*k,si=Math.sin(th)*k,s=S[e.i];px2.save();px2.beginPath();px2.ellipse(e.X-qx,e.Y-qy,e.ax*1.3,e.ay*1.3,th,0,7);px2.clip();
      px2.setTransform(co,si,-si,co,e.X-qx-(co*s[0]-si*s[1]),e.Y-e.oy*ed-qy-(si*s[0]+co*s[1]));px2.drawImage(faceImg,0,0);px2.restore()}
    const P=px2.getImageData(0,0,qw,qh).data;
    // color de tu piel -> color de la piel del muñeco
    const t=document.createElement('canvas');t.width=fw0;t.height=fh0;const tx=t.getContext('2d');tx.drawImage(faceImg,0,0);const sF=[0,0,0];let nF=0;
    for(const[u,v]of[[.3,.56],[.7,.56],[.5,.22]]){const dd=tx.getImageData(u*fw0-8,v*fh0-8,16,16).data;for(let i=0;i<dd.length;i+=4)if(dd[i+3]>200){for(let j=0;j<3;j++)sF[j]+=dd[i+j];nF++}}
    if(!CDm.skin){const c=[0,0,0];let k=0;for(let q=0;q<W*H;q+=3)if(CDm.m[q]>220){for(let j=0;j<3;j++)c[j]+=CDm.px[q*4+j];k++}CDm.skin=c.map(v=>v/(k||1))}
    const GG=[0,1,2].map(j=>Math.min(2,Math.max(.5,CDm.skin[j]/Math.max(20,sF[j]/(nF||1))))),YS=.3*CDm.skin[0]+.59*CDm.skin[1]+.11*CDm.skin[2]||1;
    const LF=(.3*sF[0]+.59*sF[1]+.11*sF[2])/(nF||1)||1;
    // 3) separar la foto en luz (borrosa) y detalle; en la piel se queda la luz del muñeco + tu detalle; dentro del ojo y los labios, tu color
    const Yp=new Float32Array(n),Ap=new Float32Array(n);for(let p=0;p<n;p++){const i=p*4;Ap[p]=P[i+3]/255;Yp[p]=(.3*P[i]+.59*P[i+1]+.11*P[i+2])*Ap[p]}
    const rl=Math.max(2,Math.round(ed*.07)),YlN=boxBlur(Yp,qw,qh,rl),YlD=boxBlur(Ap,qw,qh,rl);
    for(let p=0;p<n;p++){const i=p*4;if(Ap[p]<.02)continue;const px=qx+p%qw,py=qy+(p/qw|0);let mo=0,mc=0;
      for(const e of E){const d=ell(e,px,py,e.ax,e.ay);mo=Math.max(mo,1-smooth(.55,1.15,d));mc=Math.max(mc,1-smooth(.75,1.12,ell(e,px,py,e.cx,e.cy)))}
      mo*=Ap[p];mc*=Ap[p];if(mo<=0)continue;
      const Yl=YlN[p]/(YlD[p]||1e-3)||LF,Yd=Yp[p]/(Ap[p]||1)-Yl,Yb=.3*b[i]+.59*b[i+1]+.11*b[i+2],sh=Yb/LF;
      for(let j=0;j<3;j++){const base=b[i+j],skin=base+Yd*(base/(Yb||1))*1.1,own=Math.min(255,P[i+j]*GG[j]*Math.min(1.25,Math.max(.6,Yb/YS)));
        let v=skin*(1-mc)+own*mc;b[i+j]=base*(1-mo)+v*mo}
      const Y=.3*b[i]+.59*b[i+1]+.11*b[i+2];for(let j=0;j<3;j++)b[i+j]=Y+(b[i+j]-Y)*(1+.15*mc)}
    x.putImageData(bi,qx,qy);rx=ry=rw=rh=0}
  else if(fw0===FCW&&CDm){// la cara ocupa toda la piel del personaje
    // sin deformar: solo girar y escalar tu cara entera (las proporciones de los muñecos no son humanas)
    const Dc=[(ex+Dp[2][0])/2,(ey+Dp[2][1])/2],B=charBound(key,CDm,W,H,Dc,ed),th=Math.atan2(Dp[1][1]-Dp[0][1],Dp[1][0]-Dp[0][0]),co=Math.cos(th),si=Math.sin(th);
    const sim=sc=>{const a=co/sc,c=si/sc,b=-si/sc,d=co/sc;return[a,b,c,d,FCC[0]-(a*Dc[0]+c*Dc[1]),FCC[1]-(b*Dc[0]+d*Dc[1])]};
    let sc=ed/(.36*FCW),Ai=sim(sc),Sc=FCC,Rd=polyPolar(B.map(p=>apA(Ai,p)),Sc,WN),Rs=polyPolar(ellPoly(FCC,CRX,CRY),Sc,WN),gs=[];
    for(let k=0;k<WN;k++){const t=k/WN*2*Math.PI;if(Math.abs(Math.cos(t))>.82)gs.push(Rd[k]/Rs[k])}gs.sort((a,b)=>a-b);
    sc*=Math.max(.7,Math.min(2.2,gs.length?gs[gs.length>>1]:1));Ai=sim(sc);
    Rd=polyPolar(B.map(p=>apA(Ai,p)),Sc,WN);const Re=fitRatio(Rs,Rd,1/1.06,1.04);
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;B.forEach(p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])});
    rx=Math.max(0,(x0|0)-8);ry=Math.max(0,(y0|0)-8);rw=Math.min(W,(x1|0)+9)-rx;rh=Math.min(H,(y1|0)+9)-ry;
    const img=fx.createImageData(rw,rh);warpInto(img.data,rw,rh,rx,ry,regionData(faceImg,0,0,fw0,fh0),fw0,fh0,0,0,Ai,Sc,Re,Rd,1.12,Rs,1);fx.putImageData(img,rx,ry)}
  else{fx.setTransform(T[0],T[1],T[2],T[3],T[4],T[5]);fx.drawImage(featherPts(faceImg,S),0,0);fx.setTransform(1,0,0,1,0,0);
  const cs=[[0,0],[fw0,0],[0,fh0],[fw0,fh0]].map(p=>[T[0]*p[0]+T[2]*p[1]+T[4],T[1]*p[0]+T[3]*p[1]+T[5]]);
  rx=Math.max(0,Math.min(...cs.map(p=>p[0]))|0);ry=Math.max(0,Math.min(...cs.map(p=>p[1]))|0);rw=Math.min(W,Math.max(...cs.map(p=>p[0]))+1|0)-rx;rh=Math.min(H,Math.max(...cs.map(p=>p[1]))+1|0)-ry}
  // reiluminar: quitar la luz de la foto y poner la luz y el volumen del muñeco
  if(rw>4&&rh>4){const img=fx.getImageData(rx,ry,rw,rh),d=img.data,n=rw*rh,CD=HO?null:CDm;
    const Yf=new Float32Array(n),Af=new Float32Array(n),Yc=new Float32Array(n),Mc=new Float32Array(n);let sF=[0,0,0],wF=0,sC=[0,0,0],wC=0;
    for(let p=0;p<n;p++){const i=p*4,a=d[i+3]/255;Af[p]=a;Yf[p]=(.3*d[i]+.59*d[i+1]+.11*d[i+2])*a;if(a>.6){sF[0]+=d[i]*a;sF[1]+=d[i+1]*a;sF[2]+=d[i+2]*a;wF+=a}
      if(CD){const xx=rx+p%rw,yy=ry+(p/rw|0),q=(yy*W+xx)*4,m=CD.m[yy*W+xx]/255;Mc[p]=m;Yc[p]=(.3*CD.px[q]+.59*CD.px[q+1]+.11*CD.px[q+2])*m;if(m>.6&&a>.3){sC[0]+=CD.px[q]*m;sC[1]+=CD.px[q+1]*m;sC[2]+=CD.px[q+2]*m;wC+=m}}}
    const r=Math.max(2,Math.round(ed*.75)),BfN=boxBlur(Yf,rw,rh,r),BfD=boxBlur(Af,rw,rh,r),mF=sF.map(v=>v/(wF||1)),LF=.3*mF[0]+.59*mF[1]+.11*mF[2]||1;
    let BcN,BcD,mC=mF,LC=LF;if(CD&&wC>20){BcN=boxBlur(Yc,rw,rh,r);BcD=boxBlur(Mc,rw,rh,r);mC=sC.map(v=>v/wC);LC=.3*mC[0]+.59*mC[1]+.11*mC[2]}
    if(BcN&&!FT)RC={mF,mC,r:[rx,ry,rw,rh]};
    const cr=[0,1,2].map(j=>Math.pow((mC[j]/LC)/(mF[j]/LF||1),.75)),lift=HO?Math.max(1,150/LF):1;
    for(let p=0;p<n;p++){const i=p*4;if(!d[i+3])continue;const bf=BfN[p]/(BfD[p]||1e-3)||LF;let bc=BcN&&BcD[p]>.05?BcN[p]/BcD[p]:LC*lift;
      const k=1+(Math.pow(Math.min(1.3,Math.max(.6,bc/Math.max(8,bf))),.7)-1)*(meta.rl==null?1:meta.rl);for(let j=0;j<3;j++){const base=bf*(mF[j]/LF),det=d[i+j]-base;let v=base*k*cr[j]+det;if(v>200)v=200+(v-200)*.45;d[i+j]=v}
      const Y=.3*d[i]+.59*d[i+1]+.11*d[i+2];d[i]=Y+(d[i]-Y)*1.15;d[i+1]=Y+(d[i+1]-Y)*1.15;d[i+2]=Y+(d[i+2]-Y)*1.15}
    fx.putImageData(img,rx,ry)}
  if(!HO&&!FT&&mi&&mi.naturalWidth){fx.globalCompositeOperation='destination-in';fx.drawImage(skinMask(key,mi,W,H),0,0)}
  const FR=FRONT[key]||{};fx.globalCompositeOperation='source-atop';
  if(FR.tint&&!FT){fx.fillStyle=FR.tint;fx.fillRect(rx,ry,rw,rh)}
  if(HO){const sg=fx.createRadialGradient(ex,ey+ed*.5,ed*.9,ex,ey+ed*.5,ed*2.1);sg.addColorStop(0,'rgba(0,0,0,0)');sg.addColorStop(1,'rgba(40,10,30,.25)');fx.fillStyle=sg;fx.fillRect(rx,ry,rw,rh)}
  fx.globalCompositeOperation='source-over';
  // la piel del personaje que tu cara no cubre (frente, sienes) toma tu tono de piel
  if(RC&&fw0===FCW&&CDm){const [qx,qy,qw,qh]=RC.r,im=x.getImageData(qx,qy,qw,qh),dd=im.data,kk=[0,1,2].map(j=>Math.min(1.8,Math.max(.5,RC.mF[j]/(RC.mC[j]||1))));
    for(let p=0;p<qw*qh;p++){const mm=CDm.m[(qy+(p/qw|0))*W+qx+p%qw]/255;if(!mm)continue;const i=p*4;for(let j=0;j<3;j++)dd[i+j]=dd[i+j]*(1+(kk[j]-1)*mm)}x.putImageData(im,qx,qy)}
  x.drawImage(f,0,0);
  if(HO)x.drawImage(charImg,0,0,W,H);
  return c}
function stats(d){const r=[0,0,0],q=[0,0,0];let n=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;n++;for(let j=0;j<3;j++){r[j]+=d[i+j];q[j]+=d[i+j]*d[i+j]}}n=n||1;return r.map((v,j)=>{const mu=v/n;return[mu,Math.sqrt(Math.max(25,q[j]/n-mu*mu))]})}
// --- encaje por deformación: dentro se respeta ojos-boca, el borde de la cara se estira hasta el borde de la piel ---
const WN=120,FCW=256,FCH=344,FCC=[.5*FCW,.555*FCH],CRX=.44*FCW,CRY=.44*FCH;
const apA=(A,p)=>[A[0]*p[0]+A[2]*p[1]+A[4],A[1]*p[0]+A[3]*p[1]+A[5]];
function polyPolar(poly,c,N){const R=new Float32Array(N),L=poly.length;for(let k=0;k<N;k++){const t=k/N*2*Math.PI,dx=Math.cos(t),dy=Math.sin(t);let b=0;
  for(let i=0;i<L;i++){const a=poly[i],e=poly[(i+1)%L],ex=e[0]-a[0],ey=e[1]-a[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-9)continue;const wx=a[0]-c[0],wy=a[1]-c[1],sv=(wx*ey-wy*ex)/den,u=(wx*dy-wy*dx)/den;if(u>=-1e-6&&u<=1+1e-6&&sv>b)b=sv}R[k]=b}
  for(let k=0;k<N;k++)if(!R[k]){let j=1;while(j<N&&!R[(k+j)%N]&&!R[(k-j+N)%N])j++;R[k]=R[(k+j)%N]||R[(k-j+N)%N]||1}return R}
// cuánto se estira la cara en cada dirección: suave (sin saltos entre rayos) y con tope, para no deformarla
function fitRatio(Rs,Rd,lo,hi){lo=lo||1/1.3;hi=hi||1.25;const N=Rs.length,L=new Float32Array(N);for(let k=0;k<N;k++)L[k]=Math.log(Rs[k]/Rd[k]);
  const sg=9,W=[];for(let j=-27;j<=27;j++)W.push(Math.exp(-j*j/(2*sg*sg)));const O=new Float32Array(N);
  for(let k=0;k<N;k++){let a=0,w=0;for(let j=-27;j<=27;j++){a+=L[(k+j+N)%N]*W[j+27];w+=W[j+27]}let v=Math.exp(a/w);v=Math.max(lo,Math.min(hi,v));O[k]=v*Rd[k]}return O}
function rAt(R,t){const N=R.length;let f=t/(2*Math.PI)*N;f=((f%N)+N)%N;const i=f|0,u=f-i;return R[i]*(1-u)+R[(i+1)%N]*u}
const ellPoly=(c,rx,ry,n=72)=>Array.from({length:n},(_,k)=>[c[0]+rx*Math.cos(k/n*2*Math.PI),c[1]+ry*Math.sin(k/n*2*Math.PI)]);
// rellena out (región ox0,oy0 de tamaño ow×oh) muestreando sd (región sx0,sy0 de tamaño sw×sh); Ai lleva destino->origen
function warpInto(od,ow,oh,ox0,oy0,sd,sw,sh,sx0,sy0,Ai,Sc,Rs,Rd,hi,Rm,fade){Rm=Rm||Rs;
  for(let y=0;y<oh;y++)for(let x=0;x<ow;x++){const X=ox0+x+.5,Y=oy0+y+.5,ax=Ai[0]*X+Ai[2]*Y+Ai[4]-Sc[0],ay=Ai[1]*X+Ai[3]*Y+Ai[5]-Sc[1],r=Math.hypot(ax,ay),t=Math.atan2(ay,ax),rd=rAt(Rd,t),rs=rAt(Rs,t),q=r/rd,o=(y*ow+x)*4;
    if(q>hi){od[o+3]=0;continue}let u=(q-.45)/.55;u=u<0?0:u>1?1:u*u*(3-2*u);let rr=r*(1+(rs/rd-1)*u);const lim=.985*rAt(Rm,t),e=rr/lim;if(rr>lim)rr=lim;const k=r>1e-6?rr/r:1;
    // fuera de tu cara no se estira el borde: se funde con la piel del personaje
    const al=!fade||e<=.9?255:e>=1.04?0:255*(1.04-e)/.14;if(!al){od[o+3]=0;continue}
    let px=Sc[0]+ax*k-sx0-.5,py=Sc[1]+ay*k-sy0-.5;px=px<0?0:px>sw-1.001?sw-1.001:px;py=py<0?0:py>sh-1.001?sh-1.001:py;const ix=px|0,iy=py|0,fx=px-ix,fy=py-iy,i0=(iy*sw+ix)*4,i1=i0+sw*4;
    for(let j=0;j<3;j++)od[o+j]=(sd[i0+j]*(1-fx)+sd[i0+4+j]*fx)*(1-fy)+(sd[i1+j]*(1-fx)+sd[i1+4+j]*fx)*fy;od[o+3]=al}}
function regionData(src,x0,y0,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(src,-x0,-y0);return x.getImageData(0,0,w,h).data}
// recorte 256x344 normalizado: ojos y boca en sitios fijos y el óvalo de la cara estirado a una elipse fija
function cropFace(src,face){const w=FCW,h=FCH,P=srcPts(w,h),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  let U=face.e1&&face.mo?[face.e1,face.e2,face.mo]:null;if(!U){const ca=Math.cos(face.a),sn=Math.sin(face.a),r=face.d/2,l=face.d*1.05;U=[[face.ex-r*ca,face.ey-r*sn],[face.ex+r*ca,face.ey+r*sn],[face.ex-l*sn,face.ey+l*ca]]}
  const Ai=aff(P,U),Sc=apA(Ai,FCC);let poly;
  if(face.ov&&face.ov.length>8)poly=face.ov.map(p=>[Sc[0]+(p[0]-Sc[0])*.93,Sc[1]+(p[1]-Sc[1])*.95]);else poly=ellPoly(CC,CRX*.92,CRY*.92).map(p=>apA(Ai,p));
  const Rs=polyPolar(poly,Sc,WN),Rd=polyPolar(ellPoly(FCC,CRX,CRY).map(p=>apA(Ai,p)),Sc,WN);
  const sW=src.videoWidth||src.naturalWidth||src.width,sH=src.videoHeight||src.naturalHeight||src.height;let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;
  [[0,0],[w,0],[0,h],[w,h]].map(p=>apA(Ai,p)).concat(poly).forEach(p=>{bx0=Math.min(bx0,p[0]);by0=Math.min(by0,p[1]);bx1=Math.max(bx1,p[0]);by1=Math.max(by1,p[1])});
  if(!isFinite(bx0+by0+bx1+by1))return c;
  bx0=Math.max(0,Math.floor(bx0)-2);by0=Math.max(0,Math.floor(by0)-2);bx1=Math.min(sW,Math.ceil(bx1)+2);by1=Math.min(sH,Math.ceil(by1)+2);
  const sw=Math.max(2,bx1-bx0),sh=Math.max(2,by1-by0),sd=regionData(src,bx0,by0,sw,sh),img=x.createImageData(w,h);
  warpInto(img.data,w,h,0,0,sd,sw,sh,bx0,by0,Ai,Sc,Rs,Rd,1e9);x.putImageData(img,0,0);return c}
// borde de la piel del personaje visto desde el centro de la cara (rayos sobre la máscara)
const CBND={};
function charBound(key,CD,W,H,Dc,ed){const id=key+W+'_'+(Dc[0]|0)+'_'+(Dc[1]|0);if(CBND[id])return CBND[id];const N=WN,R=new Float32Array(N),mx=ed*3.4;
  for(let k=0;k<N;k++){const t=k/N*2*Math.PI,dx=Math.cos(t),dy=Math.sin(t);let b=0;for(let r=2;r<mx;r+=1){const xx=Dc[0]+dx*r|0,yy=Dc[1]+dy*r|0;if(xx<0||yy<0||xx>=W||yy>=H)break;if(CD.m[yy*W+xx]>110)b=r}R[k]=Math.max(b,ed*.6)}
  const S=new Float32Array(N);for(let k=0;k<N;k++){const v=[];for(let j=-2;j<=2;j++)v.push(R[(k+j+N)%N]);v.sort((a,b)=>a-b);S[k]=v[2]}
  return CBND[id]=Array.from(S,(r,k)=>[Dc[0]+Math.cos(k/N*2*Math.PI)*r,Dc[1]+Math.sin(k/N*2*Math.PI)*r])}
function faceOf(L,W,H){const P=i=>[L[i].x*W,L[i].y*H],av=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let e1=av(P(33),P(133)),e2=av(P(362),P(263));if(e1[0]>e2[0]){const t=e1;e1=e2;e2=t}
  const mo=av(P(13),P(14)),ov=OVAL.map(P);return{ov,ex:(e1[0]+e2[0])/2,ey:(e1[1]+e2[1])/2,d:Math.hypot(e2[0]-e1[0],e2[1]-e1[1]),a:Math.atan2(e2[1]-e1[1],e2[0]-e1[0]),e1,e2,mo}}
function cardRect(m){const fr=m.fr,fw=(fr[2]-fr[0])*m.w,fh=(fr[3]-fr[1])*m.h,cx=(fr[0]+fr[2])/2*m.w,cw=Math.min(m.w,fw*2.5),ch=Math.min(m.h,cw*1.25);return[Math.max(0,Math.min(m.w-cw,cx-cw/2)),Math.max(0,Math.min(m.h-ch,fr[1]*m.h-fh*.45)),cw,ch]}


async function buildChar(key,faceURL){await CMP;const m=CMETA&&CMETA[key];if(!m)return null;
  const [ci,fi,mi]=await Promise.all([charImg(key),faceURL?loadImg(faceURL):null,m.hole?null:maskImg(key).catch(()=>null)]);const c=composeChar(m,ci,fi,null,key,mi);
  const fr=m.fr,fw=(fr[2]-fr[0])*m.w,fh=(fr[3]-fr[1])*m.h,hcx=(fr[0]+fr[2])/2*m.w,hcy=(fr[1]+fr[3])/2*m.h,r=Math.max(fw,fh)*.68,h=document.createElement('canvas');h.width=h.height=160;
  const hx=h.getContext('2d');cardBG(hx,160,160);hx.drawImage(c,hcx-r,hcy-r,2*r,2*r,0,0,160,160);
  const cr=cardRect(m),cd=document.createElement('canvas');cd.width=600;cd.height=750;const cx_=cd.getContext('2d');cardBG(cx_,600,750);cx_.drawImage(c,cr[0],cr[1],cr[2],cr[3],0,0,600,750);
  let b=c.toDataURL('image/webp',.85);if(!b.startsWith('data:image/webp'))b=c.toDataURL('image/png');
  return{full:cd.toDataURL('image/jpeg',.9),body:b,head:h.toDataURL('image/jpeg',.85)}}

/* ---------- personaje entero en escena ---------- */
async function charBody(name){const k=CH[name],f=AV[name];if(!k||!f||!CHARS[k])return null;const v=charFor(name);if(v&&v.body)return v.body;try{const r=await buildChar(k,f);return r&&r.body}catch(e){return null}}
async function charShow(idx,opt){opt=opt||{};if(GUEST)return;const names=idx.map(i=>S.names[i]);const bodies=await Promise.all(names.map(charBody));
  if(!bodies.some(Boolean))return;const vs=names.length>1;
  const st=document.createElement('div');st.className='stage '+(vs?'st-vs':rnd(['st-drop','st-spin','st-jump']));
  st.innerHTML=(opt.cap?'<div class="cap">'+esc(opt.cap)+'</div>':'')+names.map((n,k)=>'<div class="fig '+(k?'r':'l')+'"><div class="shadow"></div>'+(bodies[k]?'<img alt="" src="'+bodies[k]+'">':'<img alt="" src="'+(AV[n]||'')+'" style="height:40%;border-radius:50%;align-self:center;margin-bottom:20vh">')+'<div class="nm">'+esc(n)+'</div></div>').join('')+(vs?'<div class="vs">'+(opt.vs||'VS')+'</div>':'');
  document.body.appendChild(st);if(sfx.whoosh)sfx.whoosh();setTimeout(()=>{if(vs){sfx.gong();shake()}else sfx.reveal()},vs?600:700);
  await new Promise(res=>{const t=setTimeout(res,opt.ms||(vs?3000:2600));st.onclick=()=>{clearTimeout(t);res()}});
  st.classList.add('out');await sleep(300);st.remove()}
const CC={};
function charFor(name){const k=CH[name],f=AV[name];if(!k||!f||!CHARS[k])return null;const id=k+'|'+f.length+f.slice(-24),e=CC[name];
  if(e&&e.id===id)return e.v;CC[name]={id,v:null};
  buildChar(k,f).then(v=>{if(!CC[name]||CC[name].id!==id||!v)return;CC[name].v=v;if(typeof S!=='undefined'&&S&&S.names&&$('#ring'))drawRing();fillAvatars()}).catch(()=>{});return null}


const OV={
 perro:(c,s)=>{c.fillStyle='#7a4a24';[[.12,.3],[.88,.3]].forEach(p=>{c.save();c.translate(p[0]*s,p[1]*s);c.rotate(p[0]<.5?.35:-.35);c.beginPath();c.ellipse(0,0,s*.11,s*.24,0,0,7);c.fill();c.restore()});
   c.fillStyle='#1b1b1b';c.beginPath();c.ellipse(s*.5,s*.6,s*.07,s*.05,0,0,7);c.fill();c.fillStyle='#ff7aa8';c.beginPath();c.ellipse(s*.5,s*.78,s*.05,s*.08,0,0,7);c.fill()},
 gato:(c,s)=>{c.fillStyle='#f0a24b';[[.22,.04,.1,.32,.36,.3],[.78,.04,.9,.32,.64,.3]].forEach(t=>{c.beginPath();c.moveTo(t[0]*s,t[1]*s);c.lineTo(t[2]*s,t[3]*s);c.lineTo(t[4]*s,t[5]*s);c.fill()});
   c.fillStyle='#ff8fb0';c.beginPath();c.moveTo(s*.46,s*.58);c.lineTo(s*.54,s*.58);c.lineTo(s*.5,s*.63);c.fill();c.strokeStyle='#fff';c.lineWidth=s*.012;
   [[-1,-.03],[-1,.02],[1,-.03],[1,.02]].forEach(w=>{c.beginPath();c.moveTo(s*(.5+w[0]*.08),s*.62);c.lineTo(s*(.5+w[0]*.3),s*(.6+w[1]*3));c.stroke()})},
 hotdog:(c,s)=>{c.fillStyle='#e0a458';c.beginPath();c.ellipse(s*.06,s*.5,s*.16,s*.52,0,0,7);c.fill();c.beginPath();c.ellipse(s*.94,s*.5,s*.16,s*.52,0,0,7);c.fill();
   c.strokeStyle='#ffd400';c.lineWidth=s*.035;c.lineJoin='round';c.beginPath();for(let k=0;k<=8;k++){const x=s*(.18+k*.08),y=s*(k%2?.1:.18);k?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
   c.strokeStyle='#d62828';c.beginPath();for(let k=0;k<=8;k++){const x=s*(.18+k*.08),y=s*(k%2?.9:.82);k?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()},
 casco:(c,s)=>{c.strokeStyle='#e9edf2';c.lineWidth=s*.12;c.beginPath();c.arc(s*.5,s*.5,s*.44,0,7);c.stroke();c.strokeStyle='#9aa4b1';c.lineWidth=s*.02;c.beginPath();c.arc(s*.5,s*.5,s*.38,0,7);c.stroke();
   c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=s*.03;c.beginPath();c.arc(s*.5,s*.5,s*.3,3.6,4.4);c.stroke();c.fillStyle='#e9edf2';c.fillRect(s*.47,0,s*.06,s*.08);c.fillStyle='#ff3b3b';c.beginPath();c.arc(s*.5,s*.03,s*.035,0,7);c.fill()},
 reno:(c,s)=>{c.strokeStyle='#6b3e1e';c.lineWidth=s*.04;c.lineCap='round';[1,-1].forEach(d=>{const x=s*(.5+d*.22);c.beginPath();c.moveTo(x,s*.2);c.lineTo(x+d*s*.1,s*.02);c.moveTo(x+d*s*.05,s*.11);c.lineTo(x+d*s*.17,s*.1);c.moveTo(x+d*s*.02,s*.15);c.lineTo(x-d*s*.06,s*.04);c.stroke()});
   c.fillStyle='#e01e1e';c.beginPath();c.arc(s*.5,s*.6,s*.075,0,7);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(s*.48,s*.58,s*.02,0,7);c.fill()},
 noel:(c,s)=>{c.fillStyle='#d62828';c.beginPath();c.moveTo(s*.15,s*.22);c.quadraticCurveTo(s*.55,-s*.12,s*.92,s*.05);c.lineTo(s*.85,s*.22);c.fill();c.fillStyle='#fff';c.fillRect(s*.1,s*.18,s*.8,s*.09);c.beginPath();c.arc(s*.92,s*.07,s*.06,0,7);c.fill();
   for(let k=0;k<9;k++){c.beginPath();c.arc(s*(.2+k*.075),s*(.86+Math.sin(k)*.04),s*.09,0,7);c.fill()}},
 pirata:(c,s)=>{c.fillStyle='#b5172b';c.beginPath();c.moveTo(0,s*.25);c.quadraticCurveTo(s*.5,-s*.05,s,s*.25);c.lineTo(s,s*.12);c.lineTo(0,s*.12);c.fill();c.fillRect(0,0,s,s*.14);
   c.fillStyle='#111';c.beginPath();c.ellipse(s*.38,s*.44,s*.09,s*.07,0,0,7);c.fill();c.strokeStyle='#111';c.lineWidth=s*.015;c.beginPath();c.moveTo(s*.05,s*.3);c.lineTo(s*.95,s*.5);c.stroke()},
 corona:(c,s)=>{c.fillStyle='#f2c230';c.beginPath();c.moveTo(s*.22,s*.24);c.lineTo(s*.22,s*.06);c.lineTo(s*.36,s*.16);c.lineTo(s*.5,s*.02);c.lineTo(s*.64,s*.16);c.lineTo(s*.78,s*.06);c.lineTo(s*.78,s*.24);c.fill();
   ['#d62828','#2a9d8f','#3a86ff'].forEach((col,k)=>{c.fillStyle=col;c.beginPath();c.arc(s*(.35+k*.15),s*.2,s*.025,0,7);c.fill()})},
 antenas:(c,s)=>{c.strokeStyle='#5fd35f';c.lineWidth=s*.02;[[.38,-1],[.62,1]].forEach(a=>{c.beginPath();c.moveTo(s*a[0],s*.2);c.quadraticCurveTo(s*(a[0]+a[1]*.05),s*.08,s*(a[0]+a[1]*.12),s*.04);c.stroke();c.fillStyle='#c6ff3d';c.beginPath();c.arc(s*(a[0]+a[1]*.12),s*.04,s*.04,0,7);c.fill()})},
 puntos:(c,s)=>{c.strokeStyle='#2b2b2b';c.lineWidth=s*.012;for(let k=0;k<5;k++){const x=s*(.3+k*.03),y=s*(.25+k*.012);c.beginPath();c.moveTo(x,y-s*.02);c.lineTo(x,y+s*.02);c.stroke()}
   c.beginPath();c.moveTo(s*.6,s*.7);c.lineTo(s*.75,s*.72);c.stroke();for(let k=0;k<4;k++){c.beginPath();c.moveTo(s*(.62+k*.04),s*.69);c.lineTo(s*(.62+k*.04),s*.73);c.stroke()}},
 chupete:(c,s)=>{c.fillStyle='#57c7ff';c.beginPath();c.ellipse(s*.5,s*.72,s*.12,s*.07,0,0,7);c.fill();c.strokeStyle='#ff6fa5';c.lineWidth=s*.025;c.beginPath();c.arc(s*.5,s*.76,s*.06,0,Math.PI);c.stroke();
   c.fillStyle='#ffb3d1';c.beginPath();c.moveTo(s*.42,s*.06);c.quadraticCurveTo(s*.5,s*.18,s*.58,s*.06);c.quadraticCurveTo(s*.5,s*.12,s*.42,s*.06);c.fill()},
 abuelo:(c,s)=>{c.strokeStyle='#222';c.lineWidth=s*.02;c.beginPath();c.arc(s*.38,s*.43,s*.08,0,7);c.arc(s*.62,s*.43,s*.08,0,7);c.stroke();c.beginPath();c.moveTo(s*.46,s*.43);c.lineTo(s*.54,s*.43);c.stroke();
   c.fillStyle='#eee';c.beginPath();c.moveTo(s*.3,s*.62);c.quadraticCurveTo(s*.5,s*.54,s*.7,s*.62);c.quadraticCurveTo(s*.62,s*.66,s*.5,s*.62);c.quadraticCurveTo(s*.38,s*.66,s*.3,s*.62);c.fill();
   c.fillStyle='rgba(240,240,240,.9)';[[.12,.25],[.88,.25]].forEach(p=>{c.beginPath();c.arc(s*p[0],s*p[1],s*.1,0,7);c.fill()})},
 bigote:(c,s)=>{c.fillStyle='#2a1a10';c.beginPath();c.moveTo(s*.5,s*.6);c.bezierCurveTo(s*.42,s*.54,s*.28,s*.56,s*.2,s*.52);c.bezierCurveTo(s*.24,s*.62,s*.38,s*.68,s*.5,s*.63);c.bezierCurveTo(s*.62,s*.68,s*.76,s*.62,s*.8,s*.52);c.bezierCurveTo(s*.72,s*.56,s*.58,s*.54,s*.5,s*.6);c.fill();
   c.strokeStyle='#d4af37';c.lineWidth=s*.018;c.beginPath();c.arc(s*.62,s*.43,s*.08,0,7);c.stroke();c.beginPath();c.moveTo(s*.7,s*.45);c.lineTo(s*.78,s*.8);c.stroke()},
 pollo:(c,s)=>{c.fillStyle='#e0261d';for(let k=0;k<3;k++){c.beginPath();c.arc(s*(.42+k*.08),s*(.1-Math.sin(k*1.5)*.03),s*.055,0,7);c.fill()}
   c.fillStyle='#ffb000';c.beginPath();c.moveTo(s*.42,s*.58);c.lineTo(s*.58,s*.58);c.lineTo(s*.5,s*.72);c.fill();c.fillStyle='#e08a00';c.beginPath();c.moveTo(s*.44,s*.6);c.lineTo(s*.56,s*.6);c.lineTo(s*.5,s*.64);c.fill()},
 cerdo:(c,s)=>{c.fillStyle='#ff9ec0';[[.2,-1],[.8,1]].forEach(p=>{c.beginPath();c.moveTo(s*p[0],s*.08);c.lineTo(s*(p[0]-p[1]*.1),s*.26);c.lineTo(s*(p[0]+p[1]*.08),s*.24);c.fill()});
   c.beginPath();c.ellipse(s*.5,s*.6,s*.11,s*.08,0,0,7);c.fill();c.fillStyle='#b8466e';c.beginPath();c.ellipse(s*.46,s*.6,s*.025,s*.035,0,0,7);c.ellipse(s*.54,s*.6,s*.025,s*.035,0,0,7);c.fill()},
 payaso:(c,s)=>{['#ff3b3b','#ffb000','#2bd16b','#3a86ff','#b14bff'].forEach((col,k)=>{c.fillStyle=col;[[.1,.3],[.9,.3],[.15,.15],[.85,.15],[.05,.45],[.95,.45]].forEach((p,j)=>{if((j+k)%5==0){c.beginPath();c.arc(s*p[0],s*p[1],s*.09,0,7);c.fill()}})});
   c.fillStyle='#ff1a1a';c.beginPath();c.arc(s*.5,s*.56,s*.07,0,7);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(s*.48,s*.54,s*.02,0,7);c.fill()},
 vikingo:(c,s)=>{c.fillStyle='#8d99a6';c.beginPath();c.arc(s*.5,s*.24,s*.3,Math.PI,0);c.fill();c.fillStyle='#f3ead2';[[.2,-1],[.8,1]].forEach(p=>{c.beginPath();c.moveTo(s*p[0],s*.2);c.quadraticCurveTo(s*(p[0]+p[1]*.15),s*.15,s*(p[0]+p[1]*.12),s*.0);c.lineTo(s*(p[0]-p[1]*.02),s*.12);c.fill()});
   c.fillStyle='#c0662b';c.beginPath();c.moveTo(s*.25,s*.66);c.quadraticCurveTo(s*.5,s*1.1,s*.75,s*.66);c.quadraticCurveTo(s*.5,s*.76,s*.25,s*.66);c.fill()},
 cuernos:(c,s)=>{c.fillStyle='#b30000';[[.28,-1],[.72,1]].forEach(p=>{c.beginPath();c.moveTo(s*(p[0]-.05),s*.2);c.quadraticCurveTo(s*(p[0]+p[1]*.02),s*.08,s*(p[0]+p[1]*.1),s*.02);c.quadraticCurveTo(s*(p[0]+p[1]*.06),s*.12,s*(p[0]+.05),s*.2);c.fill()});
   c.beginPath();c.moveTo(s*.5,s*.78);c.lineTo(s*.47,s*.92);c.lineTo(s*.53,s*.92);c.fill()},
 zombi:(c,s)=>{c.strokeStyle='#3b2a1a';c.lineWidth=s*.012;c.beginPath();c.moveTo(s*.25,s*.3);c.lineTo(s*.4,s*.38);c.stroke();for(let k=0;k<4;k++){const x=s*(.27+k*.04),y=s*(.31+k*.02);c.beginPath();c.moveTo(x-s*.01,y-s*.025);c.lineTo(x+s*.01,y+s*.025);c.stroke()}
   c.fillStyle='rgba(120,0,0,.6)';c.beginPath();c.ellipse(s*.38,s*.44,s*.07,s*.04,0,0,7);c.ellipse(s*.62,s*.44,s*.07,s*.04,0,0,7);c.fill()},
 bocadillo:(c,s)=>{c.fillStyle='#fff';c.strokeStyle='#111';c.lineWidth=s*.015;c.beginPath();c.ellipse(s*.78,s*.14,s*.18,s*.1,0,0,7);c.fill();c.stroke();c.fillStyle='#111';c.font='900 '+(s*.08)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('¡OH!',s*.78,s*.145)}
};
const FILTERS={
 'Cabezón':{w:[['b',.5,.5,.36,2.3]],o:OV.bocadillo},
 'Ojos saltones':{w:[['b',.38,.43,.13,3],['b',.62,.43,.13,3]]},
 'Morritos':{w:[['b',.5,.66,.15,3]]},
 'Hámster':{w:[['b',.32,.62,.16,2.6],['b',.68,.62,.16,2.6]]},
 'Cara de pera':{w:[['pear',1.7,.55]]},
 'Cara de caballo':{w:[['s',.7,1.75]]},
 'Cara chafada':{w:[['s',1.75,.6]]},
 'Remolino':{w:[['t',3]]},
 'Cara chupada':{w:[['b',.5,.56,.34,.45]]},
 'Bebé gigante':{w:[['b',.5,.4,.34,2],['b',.38,.43,.12,2.6],['b',.62,.43,.12,2.6],['b',.5,.7,.16,.5]],o:OV.chupete},
 'Alien':{w:[['b',.5,.3,.3,2],['b',.38,.44,.13,3],['b',.62,.44,.13,3],['b',.5,.7,.18,.45]],fx:'alien',o:OV.antenas},
 'Zombi':{w:[['b',.5,.6,.3,.5],['t',.8]],fx:'zombi',o:OV.zombi},
 'Diablillo':{w:[['b',.5,.66,.2,2.4],['s',.85,1.2]],fx:'rojo',o:OV.cuernos},
 'Perrito':{w:[['b',.5,.62,.2,2.4]],o:OV.perro},
 'Gatito':{w:[['b',.38,.43,.13,2.5],['b',.62,.43,.13,2.5]],o:OV.gato},
 'Cerdito':{w:[['b',.5,.5,.36,1.8],['b',.5,.6,.16,2.4]],fx:'rosa',o:OV.cerdo},
 'Pollo':{w:[['b',.5,.62,.2,.5],['s',1.2,.85]],fx:'amarillo',o:OV.pollo},
 'Perrito caliente':{w:[['s',.65,1.5]],o:OV.hotdog},
 'Astronauta':{w:[['b',.5,.5,.34,2]],o:OV.casco},
 'Reno':{w:[['b',.5,.58,.16,2.6]],o:OV.reno},
 'Papá Noel':{w:[['b',.5,.5,.34,2],['b',.5,.66,.14,2.2]],o:OV.noel},
 'Pirata':{w:[['b',.62,.43,.14,3],['s',1.2,.9]],o:OV.pirata},
 'Rey o reina':{w:[['s',.75,1.35],['b',.5,.66,.15,.5]],o:OV.corona},
 'Vikingo':{w:[['s',1.5,.75]],o:OV.vikingo},
 'Payaso':{w:[['b',.5,.66,.18,2.6],['b',.5,.5,.34,1.8]],o:OV.payaso},
 'Abuelete':{w:[['pear',.65,1.4],['b',.5,.66,.15,.5]],fx:'sepia',o:OV.abuelo},
 'Bigotón':{w:[['b',.62,.43,.13,3],['s',1.3,.85]],o:OV.bigote},
 'Sin filtro':{w:[]}
};
const FKEYS=Object.keys(FILTERS);
function warpPt(x,y,ops){/* x,y en 0..1 destino -> origen */
  for(let i=ops.length-1;i>=0;i--){const o=ops[i];
    if(o[0]==='b'){const dx=x-o[1],dy=y-o[2],d=Math.hypot(dx,dy),R=o[3];if(d<R&&d>0){const k=Math.pow(d/R,o[4]-1);const f=k*(1-Math.pow(d/R,4))+Math.pow(d/R,4);x=o[1]+dx*f;y=o[2]+dy*f}}
    else if(o[0]==='s'){const dx=x-.5,dy=y-.5,d=Math.hypot(dx,dy),w=Math.max(0,1-(d/.55)**2);x=.5+dx*(1+(1/o[1]-1)*w);y=.5+dy*(1+(1/o[2]-1)*w)}
    else if(o[0]==='t'){const dx=x-.5,dy=y-.5,d=Math.hypot(dx,dy),w=Math.max(0,1-d/.5),a=o[1]*w*w,c=Math.cos(a),s=Math.sin(a);x=.5+dx*c-dy*s;y=.5+dx*s+dy*c}
    else if(o[0]==='pear'){const t=Math.min(1,Math.max(0,y)),sc=o[1]+(o[2]-o[1])*t;const w=Math.max(0,1-(Math.abs(y-.5)/.55)**2);x=.5+(x-.5)*(1+(sc-1)*w)}
  }return[x,y]}
function toon(d,s,fx){const n=s*s,L=new Float32Array(n);
  for(let i=0;i<n;i++){const p=i*4;L[i]=.3*d[p]+.59*d[p+1]+.11*d[p+2]}
  const out=new Uint8ClampedArray(d);
  for(let y=1;y<s-1;y++)for(let x=1;x<s-1;x++){const i=y*s+x,p=i*4;
    const g=Math.abs(L[i-1]-L[i+1])+Math.abs(L[i-s]-L[i+s]);
    let r=d[p],gg=d[p+1],b=d[p+2];
    if(fx==='alien'){const l=L[i];r=l*.45;gg=Math.min(255,l*1.15+30);b=l*.4}
    else if(fx==='zombi'){const l=L[i];r=l*.7+20;gg=l*.85+30;b=l*.6+10}
    else if(fx==='rojo'){r=Math.min(255,r*1.25+30);gg*=.65;b*=.6}
    else if(fx==='rosa'){r=Math.min(255,r*1.1+25);gg=gg*.85+10;b=Math.min(255,b*.95+30)}
    else if(fx==='amarillo'){r=Math.min(255,r*1.1+25);gg=Math.min(255,gg*1.05+20);b*=.6}
    else if(fx==='sepia'){const l=L[i];r=Math.min(255,l*1.07+30);gg=l*.9+15;b=l*.7}
    const q=v=>Math.round(v/48)*48+16;
    let e=g>70?.15:g>40?.55:1;
    out[p]=Math.min(255,q(r*1.08))*e;out[p+1]=Math.min(255,q(gg*1.08))*e;out[p+2]=Math.min(255,q(b*1.08))*e}
  d.set(out)}
let FL=null,FLp=null,FLpct=0;
function faceLM(){if(FL)return Promise.resolve(FL);if(FLp)return FLp;
  FLp=(async()=>{const base=new URL('mp/',location.href).href;
    // descarga previa con progreso (el detector pesa unos 18 MB); luego MediaPipe lo coge de la caché
    try{const urls=[base+'wasm/vision_wasm_internal.wasm',base+'face_landmarker.task'],tot=18.5e6;let got=0;
      await Promise.all(urls.map(async u=>{const r=await fetch(u);if(!r.body)return;const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;got+=value.length;FLpct=Math.min(99,Math.round(got/tot*100));if(window.onFLp)onFLp()}}))}catch(e){}
    const v=await import(base+'vision_bundle.mjs');const fs=await v.FilesetResolver.forVisionTasks(base+'wasm');
    FL=await v.FaceLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:base+'face_landmarker.task',delegate:'CPU'},runningMode:'IMAGE',numFaces:1});return FL})().catch(e=>{console.warn('face',e);FLp=null;return null});return FLp}
async function findFace(src){try{const fl=await faceLM();if(!fl)return null;const r=fl.detect(src);const L=r&&r.faceLandmarks&&r.faceLandmarks[0];if(!L)return null;return faceOf(L,src.width||src.videoWidth,src.height||src.videoHeight)}catch(e){console.warn(e);return null}}
function blur3(d,s){const t=new Uint8ClampedArray(d.length);for(let pass=0;pass<2;pass++){const a=pass?t:d,b=pass?d:t;for(let y=0;y<s;y++)for(let x=0;x<s;x++){const p=(y*s+x)*4;for(let ch=0;ch<3;ch++){let sum=0,n=0;for(let k=-1;k<=1;k++){const xx=x+k;if(xx<0||xx>=s)continue;sum+=a[(y*s+xx)*4+ch];n++}b[p+ch]=sum/n}b[p+3]=255}
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){const p=(y*s+x)*4;for(let ch=0;ch<3;ch++){let sum=0,n=0;for(let k=-1;k<=1;k++){const yy=y+k;if(yy<0||yy>=s)continue;sum+=b[(yy*s+x)*4+ch];n++}a[p+ch]=sum/n}}}}
function renderAvatar(c,s,img,f,cartoon,face){
  const F=FILTERS[f]||FILTERS['Sin filtro'];
  const o=document.createElement('canvas');o.width=o.height=s;const oc=o.getContext('2d');oc.fillStyle='#24145e';oc.fillRect(0,0,s,s);
  const W=img.width||img.videoWidth,H=img.height||img.videoHeight;
  if(face){oc.save();oc.translate(s/2,s*.43);oc.rotate(-face.a);const k=.24*s/face.d;oc.scale(k,k);oc.translate(-face.ex,-face.ey);oc.drawImage(img,0,0);oc.restore()}
  else{const m=Math.min(W,H);oc.drawImage(img,(W-m)/2,(H-m)/2,m,m,0,0,s,s)}
  const src=oc.getImageData(0,0,s,s),dst=oc.createImageData(s,s),a=src.data,b=dst.data;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){let[u,v]=F.w.length?warpPt((x+.5)/s,(y+.5)/s,F.w):[(x+.5)/s,(y+.5)/s];
    const sx=Math.min(s-1,Math.max(0,u*s|0)),sy=Math.min(s-1,Math.max(0,v*s|0)),p=(y*s+x)*4,q=(sy*s+sx)*4;b[p]=a[q];b[p+1]=a[q+1];b[p+2]=a[q+2];b[p+3]=255}
  if(cartoon){blur3(b,s);toon(b,s,F.fx)}else if(F.fx)toon(b,s,F.fx);
  oc.putImageData(dst,0,0);c.drawImage(o,0,0);if(F.o)F.o(c,s)}
window.__av={FKEYS,renderAvatar,findFace};
function cardBG(g,w,h){const gr=g.createRadialGradient(w/2,h*.35,0,w/2,h*.35,Math.max(w,h)*.8);gr.addColorStop(0,'#5a8cff');gr.addColorStop(.55,'#3b2bb8');gr.addColorStop(1,'#1a0d4a');g.fillStyle=gr;g.fillRect(0,0,w,h)}
function avatarEditor(name,onDone){
  let faceURL=null,ch=CH[name]||rnd(CKEYS),stream=null,live=false,lastF=null,fn=0,lastT=0;
  app.className='setup';app.dataset.mode='pick';
  app.innerHTML='<div style="text-align:center"><div class="kicker">'+esc(name)+'</div><h1 style="font-size:clamp(30px,7vw,56px)">Crea tu personaje</h1><p class="note" id="avprog" hidden></p><p class="note" id="avmsg">Ponte de cara a una luz y mira a la cámara: tu cara aparece dentro del personaje. Pulsa ¡Foto! cuando te guste.</p>'+
    '<div class="chview livev" id="chwrap"><canvas id="livec" width="600" height="750"></canvas><video id="avv" playsinline muted autoplay></video><div class="cd" id="avcd"></div><div class="fl" id="avfl"></div></div>'+
    '<div class="row" style="margin:.6em 0" id="shotrow"><button class="primary" id="avshot">📸 ¡Foto!</button><label class="btnlike">Subir foto<input id="avf" type="file" accept="image/*" hidden></label></div>'+
    '<div class="row" style="margin:.4em 0" id="againrow" hidden><button id="avagain">Repetir foto</button></div>'+
    '<div class="row" style="margin:.4em 0"><button id="avprev">◀</button><button class="gold" id="avrnd">🎲 Otro disfraz</button><button id="avnext">▶</button></div><div id="chl" class="chlist">'+CKEYS.map(k=>'<button data-c="'+k+'">'+CHARS[k]+'</button>').join('')+'</div>'+
    '<div class="row" style="margin-top:1em"><button class="primary" id="avok" hidden>¡Este soy yo!</button><button id="avskip">Ahora no</button></div></div>';
  const vid=$('#avv'),lc=$('#livec'),lx=lc.getContext('2d'),big=document.createElement('canvas'),sq=document.createElement('canvas');faceLM();
  {const pg=$('#avprog'),up=()=>{if(!pg.isConnected)return;if(FL){pg.hidden=true;window.onFLp=null;return}pg.hidden=false;pg.textContent='Preparando el detector de caras… '+FLpct+'%'};window.onFLp=up;up();faceLM().then(up)}
  const marks=()=>document.querySelectorAll('#chl button').forEach(b=>b.classList.toggle('gold',b.dataset.c===ch));marks();
  const stop=()=>{live=false;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}};
  // pinta el personaje con una cara (recorte 192x240) en el lienzo visible
  const paint=async(face)=>{await CMP;const m=CMETA&&CMETA[ch];if(!m)return;const ci=await charImg(ch);if(!ci.complete&&ci.decode)await ci.decode().catch(()=>{});
    const mi=m.hole?null:await maskImg(ch).catch(()=>null);composeChar(m,ci,face,big,ch,mi);const r=cardRect(m);lx.clearRect(0,0,600,750);cardBG(lx,600,750);lx.drawImage(big,r[0],r[1],r[2],r[3],0,0,600,750)};
  const frame=()=>{const vw=vid.videoWidth,vh=vid.videoHeight,sc=Math.min(1,1280/Math.max(vw,vh)),w=Math.round(vw*sc),h=Math.round(vh*sc);if(sq.width!==w)sq.width=w;if(sq.height!==h)sq.height=h;const x=sq.getContext('2d');x.save();x.translate(w,0);x.scale(-1,1);x.drawImage(vid,0,0,w,h);x.restore();return sq};
  const sm=document.createElement('canvas'),small=c=>{const k=480/Math.max(c.width,c.height);if(k>=1)return c;sm.width=Math.round(c.width*k);sm.height=Math.round(c.height*k);sm.getContext('2d').drawImage(c,0,0,sm.width,sm.height);return sm};
  const loop=async t=>{if(!live)return;requestAnimationFrame(loop);if(t-lastT<60||!stream||vid.readyState<2||loop.busy)return;lastT=t;loop.busy=1;
    try{const s=frame();if(FL&&fn++%2===0){const r=FL.detect(small(s)),L=r&&r.faceLandmarks&&r.faceLandmarks[0];if(L){const f=faceOf(L,s.width,s.height);
        lastF=lastF?(()=>{const g=(p,q)=>[p[0]*.4+q[0]*.6,p[1]*.4+q[1]*.6];return{ex:lastF.ex*.4+f.ex*.6,ey:lastF.ey*.4+f.ey*.6,d:lastF.d*.4+f.d*.6,a:lastF.a*.4+f.a*.6,e1:g(lastF.e1,f.e1),e2:g(lastF.e2,f.e2),mo:g(lastF.mo,f.mo),ov:f.ov.map((p,i)=>g(lastF.ov[i],p))}})():f}}
      const f=lastF||{ex:s.width/2,ey:s.height*.43,d:s.width*.15,a:0};await paint(cropFace(s,f))}catch(e){console.warn(e)}loop.busy=0};
  const startCam=async()=>{try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:1280}},audio:false});vid.srcObject=stream;await vid.play();live=true;requestAnimationFrame(loop)}
    catch(e){stream=null;$('#avshot').hidden=true;$('#avmsg').textContent='No puedo abrir la cámara aquí: usa «Subir foto».';paint(null)}};
  const show=async anim=>{marks();if(live)return;const f=faceURL?await loadImg(faceURL):null;await paint(f);if(anim){const w=$('#chwrap');w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop')}};
  const got=async(src,hint)=>{stop();$('#avmsg').textContent='Transformando…';
    const W=src.width||src.videoWidth,H=src.height||src.videoHeight;let face=await findFace(src);if(!face&&hint)face=hint;
    if(!face){const m=Math.min(W,H);face={ex:W/2,ey:H*.43,d:m*.15,a:0}}
    const cf=cropFace(src,face);let q=.88;faceURL=cf.toDataURL('image/jpeg',q);while(faceURL.length>32000&&q>.6){q-=.1;faceURL=cf.toDataURL('image/jpeg',q)}
    await show(true);if(sfx.reveal)sfx.reveal();$('#shotrow').hidden=true;$('#againrow').hidden=false;$('#avok').hidden=false;
    $('#avmsg').textContent='¡Ya eres un personaje! Cambia de disfraz si quieres.'};
  $('#avshot').onclick=async()=>{if(!stream)return;$('#avshot').disabled=true;for(const k of ['3','2','1']){$('#avcd').textContent=k;if(sfx.tick)sfx.tick();await sleep(800)}$('#avcd').textContent='';
    const fl=$('#avfl');fl.style.transition='none';fl.style.opacity=1;void fl.offsetWidth;fl.style.transition='opacity .6s';fl.style.opacity=0;
    const vw=vid.videoWidth,vh=vid.videoHeight,k=document.createElement('canvas');k.width=vw;k.height=vh;const kc=k.getContext('2d');kc.translate(vw,0);kc.scale(-1,1);kc.drawImage(vid,0,0,vw,vh);
    const sc=vw/(sq.width||vw),hint=lastF&&{ex:lastF.ex*sc,ey:lastF.ey*sc,d:lastF.d*sc,a:lastF.a,e1:lastF.e1.map(v=>v*sc),e2:lastF.e2.map(v=>v*sc),mo:lastF.mo.map(v=>v*sc),ov:lastF.ov.map(p=>p.map(v=>v*sc))};$('#avshot').disabled=false;got(k,hint)};
  $('#avf').onchange=e=>{const fl=e.target.files&&e.target.files[0];if(!fl)return;const u=URL.createObjectURL(fl),im=new Image();im.onload=()=>got(im);im.src=u};
  document.querySelectorAll('#chl button').forEach(b=>b.onclick=()=>{ch=b.dataset.c;show(true)});
  const step=d=>{ch=CKEYS[(CKEYS.indexOf(ch)+d+CKEYS.length)%CKEYS.length];show(true)};
  $('#avprev').onclick=()=>step(-1);$('#avnext').onclick=()=>step(1);
  $('#avrnd').onclick=()=>{let k;do{k=rnd(CKEYS)}while(k===ch);ch=k;show(true)};
  $('#avagain').onclick=()=>{faceURL=null;$('#shotrow').hidden=false;$('#againrow').hidden=true;$('#avok').hidden=true;$('#avmsg').textContent='Ponte de cara a una luz y mira a la cámara: tu cara aparece dentro del personaje. Pulsa ¡Foto! cuando te guste.';startCam()};
  $('#avok').onclick=()=>{if(!faceURL)return;stop();onDone(AVOK(faceURL)?faceURL:null,ch)};
  $('#avskip').onclick=()=>{stop();onDone(null)};
  paint(null);startCam();
}

