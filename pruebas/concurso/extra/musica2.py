"""Música de la versión mejorada: la final épica por capas y temas propios de cada ronda. Usa las piezas de ../nueva/musica.py. Uso: python3 musica2.py [nombre...]"""
import sys,os
AQ=os.path.dirname(os.path.abspath(__file__));__file__=os.path.join(AQ,'../nueva/musica.py');arg=sys.argv[1:]
exec(open(__file__,encoding='utf8').read().split("T0=dict(")[0])
# golpes graves hechos a mano: un bombo de película que el banco de sonidos no tiene
def bum(d=1.6,f0=95,f1=32,g=1.):
    t=np.arange(int(d*SR))/SR;f=f1+(f0-f1)*np.exp(-t*9);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3.2);r=np.random.default_rng(1).normal(size=len(t))*np.exp(-t*26)
    r=sosfilt(butter(2,[60,1400],'band',fs=SR,output='sos'),r);return np.tanh((x+r*.8)*1.6)*g
def braam(d,m=38,g=1.):# metal enorme y sucio, como en los tráilers
    t=np.arange(int(d*SR))/SR;x=np.zeros((len(t),2));rng=np.random.default_rng(2)
    for o,a in((0,1),(12,.7),(-12,.8),(19,.25)):
        for k in range(4):
            f=440*2**((m+o-69+rng.uniform(-.1,.1))/12);p=rng.uniform(0,1);w=2*((f*t+p)%1)-1;x[:,k%2]+=w*a
    e=np.minimum(1,t/.05)*np.exp(-t*(1.5/d));lo=sosfilt(butter(2,420,'low',fs=SR,output='sos'),x,axis=0);hi=sosfilt(butter(2,1700,'low',fs=SR,output='sos'),x,axis=0);k=np.exp(-t*2.2)[:,None]
    return np.tanh((lo*(1-k)+hi*k)*.55)*e[:,None]*g
def subida(d,g=.5):# viento que sube antes del golpe
    n=int(d*SR);t=np.linspace(0,1,n);r=np.random.default_rng(4).normal(size=(n,2));o=np.zeros_like(r);b=2048
    for i in range(0,n,b):
        f=300*2**(t[i]*4.2);o[i:i+b]=sosfilt(butter(2,[f*.7,min(f*1.5,18000)],'band',fs=SR,output='sos'),r[max(0,i-512):i+b],axis=0)[-len(r[i:i+b]):]
    return o*(t**2.4)[:,None]*g
def pon(x,y,t,g=1.):
    i=int(t*SR);y=y if y.ndim==2 else np.stack([y,y],1);n=min(len(y),len(x)-i)
    if n>0 and i>=0:x[i:i+n]+=y[:n]*g
INS.update(cello2=(42,112,64),coroa=(52,112,64),cuerg=(48,108,64),marcat=(48,116,58),trombg=(57,116,72),trompg=(60,112,54),tuba=(58,112,64),campg=(14,104,64))
PROG='Dm Bb F C Dm Bb Gm A'.split()
def ostinato(c,t,z,v,ins='marcat',o=0):# 3+3+2, el pulso de la carrera
    for i in range(16):c.n(ins,t+i/4,[z[0],z[0],z[2],z[0],z[1],z[0],z[2],z[1]][i%8]+o,.19,int(v+(22 if i in(0,3,6,8,11,14) else 0)))
def tambores(c,t,n,v):
    for i in range(16):
        a=i in(0,3,6,8,11,14)
        if a or n>1:c.b(t+i/4,TOMS[4] if a else TOMS[3],int(v+(26 if a else -14)))
        if n>1 and a:c.b(t+i/4,BOMBO,int(v+24));c.n('timb',t+i/4,38,.2,int(v+14))
        if n>2:c.b(t+i/4,CAJA,int(44+(48 if a else 0)))
HIMNO=["74:1.5 77:.5 81:1.5 79:.5","77:1.5 74:.5 70:2","72:1 77:1 81:1.5 84:.5","79:3 76:1","81:1.5 82:.5 86:1.5 84:.5","82:1.5 81:.5 77:2","79:1 82:1 86:1 82:1","85:2 81:1 88:1"]
def capa(n):# tres capas del mismo tema: la carrera va subiendo de una a otra
    bpm={1:132,2:140,3:148}[n];c=C(bpm,16);tr={1:0,2:0,3:2}[n]
    for k in range(16):
        r,q=ac(PROG[k%8]);r+=tr;t=k*4;b=baja(r,31);z=tri(r,q,50)
        ostinato(c,t,z,62+n*8,'marcat',0);n>1 and ostinato(c,t,[m+12 for m in z],56+n*8,'cuerda',0)
        c.n('cello2',t,b+12,3.9,84+n*8);c.n('contra',t,b,3.9,90+n*6)
        tambores(c,t,n,56+n*12)
        if n==1:
            if k%2==0:c.acorde('trem',t,[m+12 for m in z],7.8,58)
            if k%4==3:c.frase('trompg',t,f"r:2 {z[0]+12}:.5 {z[1]+12}:.5 {z[2]+12}:1",84)
        else:
            c.acorde('coroa',t,[m+12 for m in z],3.9,78+n*10);c.acorde('trombg',t,[m for m in z],3.7,84+n*9);c.n('tuba',t,b,3.7,100)
            for x in (0,.75,1.5):c.n('bajo',t+x,b,.5,108);c.n('bajo',t+x+2,b,.5,104)
            for ins,o in ([('trompg',0),('cuerg',12)] if n==2 else [('trompg',0),('tromp',0),('cuerg',12),('metal',-12)]):c.frase(ins,t,HIMNO[k%8],92+n*7,tr=o+tr)
            if k%2==0:c.b(t,CRASH,86+n*8)
        if n==3:
            for i in range(8):c.b(t+i/2,HHA,70)
            c.n('campg',t,z[0]+24,2,90)
        if k%8==7:[c.b(t+2+i/4,TOMS[i//2],84+i*5) for i in range(8)]
    sp=60/bpm
    def mez(x):
        y=x.copy();of=.1 if 1 else 0
        for k in range(16):
            for q in ((0,) if n==1 else (0,2) if n==2 else (0,1.5,3)):pon(y,bum(1.2,g=.34+.1*n),of+(k*4+q)*sp)
            if n>1 and k%4==0:pon(y,braam(2.6,38+tr,.2+.06*n),of+k*4*sp)
        return y
    toca(c,f'epica{n}',mezcla=mez)
def entrada():# apagón, latidos, tres golpes, subida y el tema a pleno pulmón: 15 s
    c=C(120,30);T=.5
    for k in range(6):c.n('contra',k*2,26,1.8,70+k*6)
    c.acorde('trem',4,(50,53,57),8,60);c.acorde('coroa',8,(62,65,69),6,72)
    for i in range(24):c.n('marcat',8+i/4,[50,50,57,50,53,50,57,53][i%8],.19,60+i*2)
    redoble(c,11,3,40,124)
    for k in range(4):
        r,q=ac('Dm Bb F A'.split()[k]);t=16+k*2;z=tri(r,q,50);b=baja(r,31)
        for i in range(8):c.n('marcat',t+i/4,[z[0],z[0],z[2],z[0],z[1],z[0],z[2],z[1]][i],.19,104);c.n('cuerda',t+i/4,z[i%3]+12,.19,96);c.b(t+i/4,CAJA,92 if i in(0,3,6) else 54)
        for i in ('coroa','cuerg'):c.acorde(i,t,[m+12 for m in z],1.95,112)
        c.acorde('trombg',t,z,1.9,116);c.n('tuba',t,b,1.9,116);c.b(t,CRASH,116)
        for x in (0,.75,1.5):c.n('timb',t+x,38,.4,118);c.b(t+x,BOMBO,120)
    for ins,o in(('trompg',0),('tromp',0),('metal',-12)):c.frase(ins,16,"74:1 77:.5 81:.5 82:1 81:.5 77:.5 84:1 81:.5 79:.5 81:2",118,tr=o)
    for i,o in(('metal',0),('tromp',12),('trombg',0),('coroa',12),('cuerg',12)):c.acorde(i,24,[50+o,54+o,57+o],3.6,122)
    c.n('timb',24,38,3,126);c.b(24,CRASH,124)
    c.L=29
    def mez(x):
        y=x*1.0
        for k,g in((0,.7),(.5,.45),(2,.75),(2.5,.5),(4,.8),(4.5,.55)):pon(y,bum(1.1,70,30),k,g*.7)# latidos
        for t,m in((1,38),(3,36),(5,33)):pon(y,braam(1.9,m,.5),t);pon(y,bum(1.6,g=.9),t)
        pon(y,subida(2.1,.55),5.9)
        for t in(8,9,10,11,12):pon(y,bum(1.6,g=.9 if t<12 else 1.1),t)
        pon(y,braam(3.2,38,.45),12);return y
    toca(c,'epicain',False,1.2,mez)
def victoria():# alguien cruza la meta: corte, silencio de un latido y explosión
    c=C(132,14);s=60/132
    for k in range(4):
        r,q=ac('D Bb C D'.split()[k]);t=1+k*4;z=tri(r,q,50);b=baja(r,31)
        for i in range(16):c.n('cuerda',t+i/4,z[i%3]+12+(12 if i%4==3 else 0),.2,100)
        for i in('coroa','cuerg'):c.acorde(i,t,[m+12 for m in z],3.9,116)
        c.acorde('trombg',t,z,3.8,118);c.n('tuba',t,b,3.8,116);c.b(t,CRASH,122)
        for x in (0,1.5,3):c.n('timb',t+x,38,.4,118);c.b(t+x,BOMBO,122)
        for x in (1,3):c.b(t+x,CAJA,112)
    for ins,o in(('trompg',0),('tromp',0),('metal',-12),('campg',0)):c.frase(ins,1,"74:1 78:.5 81:2.5 82:1 81:.5 77:2.5 79:1 84:.5 88:2.5 90:1 86:3",120,tr=o)
    redoble(c,15,2,60,124);golpe(c,17,'D','M',127,5);c.acorde('coroa',17,(62,66,69,74),5,122);c.L=23
    def mez(x):
        y=x*1.0
        for k in range(4):pon(y,bum(1.6),(1+k*4)*s,.8)
        pon(y,braam(2.5,38,.4),s);pon(y,bum(2.2),17*s,1.1);return y
    toca(c,'epicafin',False,1.8,mez)
def latido():# última pregunta: solo un corazón y una nota tenida
    c=C(76,8);c.n('contra',0,26,31.8,84);c.acorde('trem',0,(62,),31.8,46)
    for k in range(4):c.acorde('coroa',k*8+4,(50,57),3.6,48)
    sp=60/76
    def mez(x):
        y=x*.55
        for k in range(16):pon(y,bum(.9,70,34),.1+k*2*sp,.95);pon(y,bum(.7,62,34),.1+(k*2+.42)*sp,.6)
        return y
    toca(c,'latido',mezcla=mez)
# ---------- temas de ronda
def sucio():# juego sucio: tuba y clarinete de puntillas, tropezando
    c=C(104,16);INS.update(clar=(71,104,50));P='Dm A7 Dm A7 Gm Dm A7 Dm'.split()
    for k in range(16):
        r,q=ac(P[k%8]);t=k*4;b=baja(r,31);z=tri(r,q,57)
        c.n('tuba',t,b,.5,108);c.n('tuba',t+2,b+7,.4,98);k%2 and c.n('tuba',t+3.5,b+6,.25,92)
        for x in(1,3):c.acorde('pizz',t+x,z,.15,92);c.b(t+x,PALO,72)
        for i in range(4):c.b(t+i+.66,HH,44)
        c.frase('clar',t,["69:.33 70:.33 69:.34 65:.66 62:.34 r:2","r:.66 73:.34 76:.66 79:.34 76:1 73:1","69:.33 70:.33 69:.34 74:.66 77:.34 74:1 r:1","r:.5 81:.5 80:.25 79:.25 78:.25 77:.25 76:1 r:1"][k%4],98)
        if k>=8:c.frase('fagot',t,["r:2 50:.33 53:.33 57:.34 62:1","r:3 61:.5 57:.5"][k%2],96);c.b(t,BOMBO,88);c.b(t+2,BOMBO,80)
    toca(c,'sucio')
def casino():# apuestas y robos: swing rápido con metales
    c=C(176,24);P='Dm Dm Gm Gm Bb A7 Dm A7'.split()
    for k in range(24):
        r,q=ac(P[k%8]);t=k*4;b=baja(r,31);z=tri(r,q,60);nx=baja(ac(P[(k+1)%8])[0],31)
        for i,m in enumerate((b,b+(3 if q=='m' else 4),b+7,nx+(1 if nx<=b else -1))):c.n('contra',t+i,m,.9,112)
        for i in range(4):c.b(t+i,RIDE,74);i%2 and c.b(t+i+.66,RIDE,52)
        for x in(1,3):c.b(t+x,HH,72)
        for x in((.66,2.66) if k%2 else (0,1.66)):c.acorde('metal',t+x,[m+12 for m in z],.25,100);c.b(t+x,CAJA,74)
        if k>=8 and k%4<2:c.frase('saxo',t,["74:.66 77:.34 81:1 79:.66 77:.34 74:1","r:.66 70:.34 74:.66 77:.34 74:2"][k%2],102)
        if k>=16 and k%4>1:c.frase('tromp',t,["82:.66 81:.34 77:1 r:2","81:.66 79:.34 76:.66 73:.34 74:2"][k%2],102)
    toca(c,'casino')
def misterio():# ¿cuela o no cuela?: theremín, arpa y campanas
    c=C(92,16);INS.update(ther=(78,92,50),arpa=(46,104,80));P='Dm Gm Bb A7'.split()
    for k in range(16):
        r,q=ac(P[(k//1)%4]);t=k*4;b=baja(r,38);z=tri(r,q,62)
        for i in range(8):c.n('arpa',t+i/2,[z[0]-12,z[0],z[1],z[2],z[0]+12,z[2],z[1],z[0]][i],.9,84)
        c.n('contra',t,b-12,3.5,86);c.b(t,BOMBO,60);c.b(t+2.5,PALO,54);c.b(t+3,COW,38)
        if k%2==0:c.acorde('trem',t,z,7.6,52)
        if k>=4:c.frase('ther',t,["74:2 77:1 76:1","74:1 70:3","r:1 77:1 81:2","79:1 76:1 73:2"][k%4],80)
    toca(c,'misterio')
def fiesta():# clasificar y mirar: batucada
    c=C(126,16);P='Dm Dm C C Bb Bb A7 A7'.split()
    for k in range(16):
        r,q=ac(P[k%8]);t=k*4;b=baja(r,31);z=tri(r,q,60)
        for i in range(16):c.b(t+i/4,70,64 if i%4 in(0,3) else 40);i in(0,3,6,10,12) and c.b(t+i/4,COW,82);i in(2,5,9,12,14) and c.b(t+i/4,64,88);i in(3,7,11,15) and c.b(t+i/4,62,70)
        for x in(0,2):c.b(t+x,BOMBO,108);c.b(t+x+1,BOMBO,118)
        for x,m in((0,b),(1.5,b),(2,b+7),(3.5,b+12)):c.n('bajo',t+x,m,.4,108)
        for x in(.5,1.25,2.5,3.25):c.acorde('piano',t+x,z,.2,88)
        if k>=8:c.frase('flauta',t,["86:.5 84:.25 81:.75 77:.5 r:2","r:2 77:.25 79:.25 81:.5 84:1"][k%2],96);c.frase('metal',t,["r:3 74:.5 77:.5","74:1 r:3"][k%2],96)
    toca(c,'batuca')
T0=dict(epica1=lambda:capa(1),epica2=lambda:capa(2),epica3=lambda:capa(3),epicain=entrada,epicafin=victoria,latido=latido,sucio=sucio,casino=casino,misterio=misterio,batuca=fiesta)
for n in (arg or T0):T0[n]()
f=os.path.join(AQ,'../../../al-reves-prueba/mus/bucles2.json');o=json.load(open(f)) if os.path.exists(f) else {};o.update(BUC);json.dump(o,open(f,'w'));print(BUC)
