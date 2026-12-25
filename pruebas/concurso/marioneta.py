"""Corta la imagen del presentador en piezas para animarlo (presen.js). Uso: python3 marioneta.py IMAGEN ALFA.png CARPETA_SALIDA
Coordenadas en píxeles de la imagen original (640x896)."""
import sys,json,numpy as np,cv2
src,alfa,out=sys.argv[1:4]
I=cv2.imread(src).astype('uint8');A=cv2.imread(alfa,0)
H,W=A.shape;K=2  # se trabaja al doble para que los cortes queden finos
I=cv2.resize(I,(W*K,H*K),interpolation=cv2.INTER_LANCZOS4);A=cv2.resize(A,(W*K,H*K),interpolation=cv2.INTER_CUBIC)
p1=lambda *l:np.array([(x+100,y) for x,y in l],'int32')           # puntos medidos sobre la imagen al doble, desplazada 100
p2=lambda *l:np.array([(x/2+340,y/2+40) for x,y in l],'int32')     # medidos sobre la cara a cuatro aumentos
def pol(P,blur=2):
    m=np.zeros(A.shape,'uint8');cv2.fillPoly(m,[P],255,cv2.LINE_AA);return cv2.GaussianBlur(m,(0,0),blur) if blur else m
def por(a,b):return (a.astype('f4')*b.astype('f4')/255).astype('uint8')
piezas={}
def guarda(n,img,al):
    ys,xs=np.where(al>4);x0,x1,y0,y1=xs.min()//2*2,xs.max()+2,ys.min()//2*2,ys.max()+2
    o=np.dstack([img,al])[y0:y1,x0:x1];h,w=o.shape[:2];f=1/K*1.25
    pm=o.astype('f4');pm[...,:3]*=pm[...,3:]/255;pm=cv2.resize(pm,(int(w*f),int(h*f)),interpolation=cv2.INTER_AREA);a=np.maximum(pm[...,3:],1e-3);pm[...,:3]=pm[...,:3]*255/a
    cv2.imwrite(f'{out}/{n}.webp',np.clip(pm,0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,90]);piezas[n]=[round(float(v),1) for v in(x0/K,y0/K,w/K,h/K)]
# --- brazos
bi=pol(p1((236,585),(200,640),(80,850),(40,900),(40,1180),(205,1180),(243,1062),(228,960),(226,905),(262,850),(268,760),(300,700),(306,640),(285,600)))
bd=pol(p1((800,560),(900,770),(1100,770),(1100,1110),(950,1140),(830,1740),(764,1724),(768,1690),(850,1130),(776,1075),(790,900),(766,850),(752,740),(735,690),(740,600),(760,580)))
guarda('brazoI',I,por(A,bi));guarda('brazoD',I,por(A,bd))
# --- cabeza y cuerpo
cab=pol(p1((180,0),(900,0),(900,300),(720,300),(722,470),(705,497),(680,522),(620,550),(565,580),(520,596),(480,583),(430,554),(370,522),(338,500),(318,470),(330,300),(180,300)),1)
sinI=pol(p1((0,560),(250,560),(262,700),(262,1070),(200,1200),(0,1200)),1);sinD=pol(p1((772,560),(1180,560),(1180,1740),(765,1740),(765,1715),(790,1640),(772,1200),(768,1050)),1)
cu=A.astype('f4')*(1-cab/255.)*(1-sinI/255.)*(1-sinD/255.)
body=I.copy();cue=np.zeros(A.shape,'uint8');cv2.ellipse(cue,(620,530),(130,75),0,0,360,255,-1,cv2.LINE_AA)
hue=por(cue,cab);body[hue>0]=(body[hue>0]*(1-hue[hue>0,None]/255.)+np.array([12,30,46])*(hue[hue>0,None]/255.)).astype('uint8')
guarda('cuerpo',body,np.maximum(cu.astype('uint8'),hue))
# --- sombrero, y la cabeza de cencerro que hay debajo
som=pol(p2((40,190),(330,-40),(840,-40),(1080,330),(1040,470),(850,490),(832,400),(790,345),(700,312),(560,300),(420,312),(335,345),(300,400),(290,470),(180,440),(40,330)),1)
guarda('sombrero',I,por(por(A,cab),som))
F=I.copy();rep=np.zeros(A.shape,'uint8')
def tapa(m,r=9):
    global F;F=cv2.inpaint(F,(m>20).astype('uint8')*255,r,cv2.INPAINT_TELEA)
# piezas de la cara: se recortan por color dentro de su zona
g=cv2.cvtColor(I,cv2.COLOR_BGR2HSV)
def oscuro(P,v=95,cre=1):
    m=((g[...,2]<v)&(pol(P,0)>0)).astype('uint8')*255;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),'uint8'));n,l,s,_=cv2.connectedComponentsWithStats(m);k=1+s[1:,4].argmax();m=(l==k).astype('uint8')*255
    c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);m[:]=0;cv2.drawContours(m,c,-1,255,-1);return cv2.GaussianBlur(m,(0,0),cre)
big=pol(p2((265,700),(275,675),(300,662),(332,660),(326,685),(345,700),(375,690),(410,640),(450,590),(500,572),(540,580),(565,603),(590,585),(640,576),(685,594),(720,640),(760,680),(795,702),(790,678),(820,678),(850,708),(850,750),(822,780),(770,788),(710,776),(655,745),(605,705),(563,688),(520,715),(470,747),(420,769),(350,773),(290,755),(265,725)),1.2)
cejaI=oscuro(p2((335,345),(530,335),(535,388),(440,384),(360,415),(335,415)),90,.8);cejaD=oscuro(p2((600,340),(800,375),(815,440),(780,430),(700,392),(605,396)),90,.8)
bar=pol(p2((470,858),(645,858),(655,1000),(625,1036),(470,1036),(452,1000)),1.5)
guarda('bigote',I,big);guarda('barba',I,por(por(A,cab),bar))
d=lambda m,n:cv2.dilate(m,np.ones((n,n),'uint8'))
boca=pol(p2((330,735),(560,640),(790,735),(800,800),(735,880),(640,890),(480,890),(385,880),(325,800)),0)
tapa(d(cejaI,13));tapa(d(cejaD,13));tapa(np.maximum(np.maximum(d(big,17),boca),d(pol(p2((455,840),(660,840),(662,1000),(628,1040),(465,1040),(448,1000)),0),5)),12)
ruido=np.random.default_rng(3).normal(0,5,F.shape[:2])[...,None];cam=np.any(F!=I,2);F[cam]=np.clip(cv2.GaussianBlur(F,(0,0),4)[cam]+cv2.GaussianBlur(ruido,(0,0),.8)[cam][...,None]*1.6,0,255).astype('uint8')
# parte alta del cencerro: cúpula dorada bajo el sombrero, con su asa
yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]].astype('f4');cx=622;top=150;base=208
dome=np.zeros(A.shape,'uint8');cv2.fillPoly(dome,[np.array([(490,base+30),(505,175),(530,152),(575,140),(670,140),(715,152),(742,175),(758,base+30)],'int32')],255,cv2.LINE_AA)
t=np.clip((xx-490)/268,0,1);lum=.32+.68*np.exp(-((t-.34)/.13)**2)+.35*np.exp(-((t-.8)/.09)**2)-.12*(yy-140)/70
oro=np.stack([lum*70,lum*165,lum*222],2);asa=np.zeros(A.shape,'uint8');cv2.ellipse(asa,(cx,142),(38,46),0,180,360,255,15,cv2.LINE_AA)
la=.45+.55*np.exp(-((xx-cx+22)/14)**2);cabA=por(A,cab).astype('f4')*(1-som/255.)
mez=np.maximum(cv2.GaussianBlur(dome,(0,0),1.5),asa);cop=np.where(asa[...,None]>dome[...,None],np.stack([la*52,la*130,la*186],2),oro);w=((1-cabA/255.)*(mez/255.))[...,None]
F=np.clip(F*(1-w)+cop*w,0,255).astype('uint8');guarda('cabeza',F,np.maximum(cabA,mez).astype('uint8'))
json.dump(piezas,open(f'{out}/piezas.json','w'));print(piezas)
