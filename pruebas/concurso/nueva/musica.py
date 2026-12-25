"""Música original del concurso: se escribe aquí nota a nota, la toca fluidsynth con FluidR3 GM (MIT) y sale en al-reves-prueba/mus/*.mp3
Motivo de la casa: tres notas que suben (un, dos, tres) y la frase dada la vuelta (tot al revés). Uso: python3 musica.py [nombre...]"""
import mido,subprocess,sys,os,random,numpy as np,json
from scipy.signal import butter,sosfilt
A=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(A,'../../../al-reves-prueba/mus');os.makedirs(OUT,exist_ok=True);SR=44100;T=480
BOMBO,CAJA,PALO,PALMAS,HH,HHA,CRASH,RIDE,COW,PAND,TOMS=36,38,37,39,42,46,49,51,56,54,(48,47,45,43,41)
class C:
    def __init__(s,bpm,bars,beats=4):s.bpm=bpm;s.L=bars*beats;s.beats=beats;s.tr={};s.r=random.Random(7)
    def n(s,ins,t,m,d,v=90):s.tr.setdefault(ins,[]).append((t,m,d,v))
    def acorde(s,ins,t,ms,d,v=90):[s.n(ins,t,m,d,v) for m in ms]
    def b(s,t,m,v=90):s.n('bat',t,m,.1,v)
    def frase(s,ins,t,txt,v=90,leg=.9,tr=0):# "nota:duración nota:duración"  r = silencio
        for x in txt.split():
            m,d=x.split(':');d=eval(d)
            if m!='r':s.n(ins,t,int(m)+tr,d*leg,v)
            t+=d
        return t
    def midi(s,f,rep=2):
        M=mido.MidiFile(ticks_per_beat=T);ch=0
        for ins,ns in s.tr.items():
            k=9 if ins=='bat' else ch
            if ins!='bat':ch+=1;ch+=ch==9
            pr,vol,pan=INS[ins];t=mido.MidiTrack();M.tracks.append(t)
            if k==0 or not t:t.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s.bpm)))
            if k!=9:t.append(mido.Message('program_change',channel=k,program=pr))
            for c,v in((7,vol),(10,pan),(91,45 if ins!='bajo' else 10)):t.append(mido.Message('control_change',channel=k,control=c,value=v))
            ev=[]
            for r in range(rep):
                for a,m,d,v in ns:
                    j=s.r.uniform(-.008,.008) if ins not in('bat',) else 0;a2=max(0,a+j)+r*s.L;v=max(1,min(127,int(v*s.r.uniform(.92,1.05))));ev+=[(a2,1,m,v),(a2+max(.05,d),0,m,0)]
            ev.sort(key=lambda e:(e[0],e[1]));p=0
            for a,on,m,v in ev:
                x=int(a*T);t.append(mido.Message('note_on' if on else 'note_off',channel=k,note=m,velocity=v,time=x-p));p=x
        M.save(f)
INS={'bat':(0,112,64),'bajo':(33,112,64),'slap':(36,110,64),'sbajo':(38,104,64),'contra':(32,118,64),'metal':(61,104,64),'tromp':(56,104,52),'tromb':(57,100,76),'cuerda':(48,92,60),'trem':(44,92,70),'pizz':(45,104,50),'cello':(42,96,78),
 'gtr':(28,84,92),'gtrw':(27,80,36),'piano':(0,88,44),'organo':(17,72,88),'vibra':(11,92,84),'marim':(12,104,40),'fagot':(70,96,78),'flauta':(73,88,44),'timb':(47,118,64),'golpe':(55,96,64),'coro':(52,84,64),'camp':(14,84,64),'pad':(89,72,64),'puls':(80,46,40),'saxo':(65,88,84),'sord':(59,92,50),'glock':(9,84,84),'trompa':(60,92,76)}
def tri(r,q='m',o=60):
    i={'m':(0,3,7),'M':(0,4,7),'7':(0,4,10),'m7':(3,7,10),'M7':(4,7,11),'d':(0,3,6),'s':(0,5,7),'9':(4,10,14)}[q];b=o+(r%12);b=b-12 if b>o+7 else b;return [b+x for x in i]
R0=dict(C=0,Db=1,D=2,Eb=3,E=4,F=5,Gb=6,G=7,Ab=8,A=9,Bb=10,B=11)
def ac(t):# "Gm7" -> (raíz, tipo)
    r=t[:2] if t[:2] in R0 else t[:1];return R0[r],(t[len(r):] or 'M')
def baja(r,o=36):r=o+r%12;return r-12 if r>o+7 else r
def finaliza(x,nombre,loop=None,lufs=-16,br='112k'):
    f=f'{OUT}/{nombre}.mp3';subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'acompressor=threshold=-16dB:ratio=2:attack=12:release=160,volume={GAN.get(nombre,0)}dB,alimiter=limit=.93','-b:a',br,f],input=x.astype('f4').tobytes(),check=True);print(nombre,round(len(x)/SR,1),'s',os.path.getsize(f)//1024,'KB',flush=True)
GAN={};BUC={}
def toca(c,nombre,loop=True,cola=2.5,mezcla=None):
    m=f'/tmp/w/{nombre}.mid';w=f'/tmp/w/{nombre}.f32';c.midi(m,2 if loop else 1)
    subprocess.run(['fluidsynth','-ni','-q','-g','.55','-r',str(SR),'-o','synth.reverb.room-size=0.55','-o','synth.reverb.level=0.5','-o','synth.chorus.active=0','-O','float','-T','raw','-F',w,'/usr/share/sounds/sf2/FluidR3_GM.sf2',m],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    x=np.fromfile(w,'f4').reshape(-1,2);L=c.L*60/c.bpm
    if loop:a=int((L-.1)*SR);b=int((2*L+.15)*SR);x=x[a:b];BUC[nombre]=round(L,5)
    else:x=x[:int((L+cola)*SR)];n=int(.4*SR);x[-n:]*=np.linspace(1,0,n)[:,None]
    if mezcla is not None:x=mezcla(x)
    x=x/np.sqrt((x**2).mean())*(.13 if loop else .16);p=np.abs(x).max();x=np.tanh(x/max(1,p/1.3)) if p>1.3 else x
    finaliza(x,nombre)
# ---------- ritmos
def funk(c,a,b,lleno=1):
    for k in range(a,b):
        t=k*4
        for x in (0,1.5,2.5 if k%2 else 2.75):c.b(t+x,BOMBO,112)
        for x in (1,3):c.b(t+x,CAJA,108);lleno and c.b(t+x,PALMAS,80)
        for i in range(16):c.b(t+i/4,HHA if i==14 else HH,(84,48,66,48)[i%4])
        for x in (0,.75,1.5,2.5,3.25):c.b(t+x,COW,62)
        if k%4==3:[c.b(t+3+i/4,m,90+i*8) for i,m in enumerate((48,47,45,43))]
def marcha(c,a,b):
    for k in range(a,b):
        t=k*4
        for i in range(4):c.b(t+i,BOMBO,115)
        for x in (1,3):c.b(t+x,CAJA,112)
        for i in range(8):c.b(t+i/2,HHA if i%2 else HH,78 if i%2 else 60)
        if k%4==0:c.b(t,CRASH,96)
TEMA="67:.5 70:.5 74:1 r:.25 79:.25 77:.25 74:.25 72:.5 70:.5 r:0"   # un, dos, tres... tot al revés
def sala():
    c=C(116,32);P='Gm7 C7 Gm7 C7 Ebmaj D7 Gm7 D7'.replace('Ebmaj','EbM').split()
    for k in range(32):
        r,q=ac(P[k%8]);t=k*4;b=baja(r,31);z=tri(r,q,60)
        for x,m,d in ((0,b,.4),(.75,b,.2),(1.5,b+12,.2),(2,b+7,.4),(2.75,b+10 if q!='M' else b+7,.2),(3.5,b+12,.3)):c.n('slap',t+x,m,d,104)
        for x in (.5,1.25,2.5,3.25):c.acorde('gtr',t+x,z,.12,80)
        if k%2==0:c.acorde('organo',t,z,7.6,62)
        if k>=16 and k%2:c.acorde('metal',t+2.5,[m+12 for m in z],.18,104);c.acorde('metal',t+3,[m+12 for m in z],.4,108)
    funk(c,0,32)
    for o,ins in ((8,'saxo'),(24,'tromp')):
        for g in (0,4):
            c.frase(ins,(o+g)*4,TEMA,98);c.frase(ins,(o+g)*4+4,"r:1 72:.5 69:.25 72:.75 66:1.5" if g else "r:1 72:.5 70:.25 72:.75 67:1.5",92);c.frase(ins,(o+g)*4+8,"67:.5 70:.5 74:1 r:.25 82:.25 79:.25 77:.25 74:.5 72:.5",100);c.frase(ins,(o+g)*4+12,"70:.5 69:.5 66:.5 69:.5 67:2" if g else "74:1.5 72:.5 74:2",96)
    for g in range(16,24):c.frase('flauta',g*4,("79:.25 r:.25 79:.25 77:.25 74:.5 72:.5 74:1 r:1" if g%2==0 else "r:2 70:.25 72:.25 74:.5 77:1"),84)
    toca(c,'sala')
def piensa1():# latido: cuerda en semicorcheas que va cargando la escena
    c=C(108,24);P='Gm Gm Ebm7 D Gm Cm Eb D'.replace('Ebm7','EbM').split()
    for k in range(24):
        r,q=ac(P[k%8]);t=k*4;z=tri(r,q if q!='M7' else 'M',60);b=baja(r,31);v=66+min(k,16)*1.6
        pat=[z[0],z[2],z[1],z[2]]
        for i in range(16):c.n('pizz' if k<8 else 'cuerda',t+i/4,pat[i%4]+(12 if i%8==7 else 0),.2,int(v+(14 if i%4==0 else 0)))
        for x in (0,1.5,3):c.n('timb',t+x,b+12,.6,int(v+8))
        c.n('cello',t,b+12,3.9,int(v));c.n('contra',t,b,.8,92);c.n('contra',t+2.5,b,.4,84)
        for i in range(8):c.b(t+i/2,HH,46 if i%2 else 62)
        for i in (0,2):c.b(t+i,PALO,58)
        if k>=8:c.acorde('trem',t,[m+12 for m in z],3.9,int(48+k*1.3))
        if k>=16:
            c.b(t,BOMBO,96);c.b(t+2.5,BOMBO,84);c.b(t+3,CAJA,56)
            if k%2:c.frase('trompa',t,"r:2 "+f"{z[0]}:.5 {z[1]}:.5 {z[2]}:1",82)
    toca(c,'piensa1')
def piensa2():# espías: contrabajo que camina, vibráfono y trompeta con sordina
    c=C(122,24);P='Gm Gm Cm Gm Eb D7 Gm D7'.split()
    for k in range(24):
        r,q=ac(P[k%8]);t=k*4;b=baja(r,31);z=tri(r,q,60);nx=baja(ac(P[(k+1)%8])[0],31)
        for i,m in enumerate((b,b+(3 if q=='m' else 4),b+7,nx+(1 if nx<=b else -1))):c.n('contra',t+i,m,.85,106)
        for i in range(4):c.b(t+i,RIDE,58);c.b(t+i+.66,RIDE,38) if i%2 else None
        for i in (1,3):c.b(t+i,PALO,78);c.b(t+i,HH,50)
        if k%2==0:c.acorde('vibra',t+.66,[m+12 for m in z],1.2,70)
        if k%4==3:c.acorde('vibra',t+2,[m+12 for m in tri(r,'d' if q=='m' else q,60)],1.5,66)
        if k>=8:c.acorde('gtrw',t+1,z,.12,70);c.acorde('gtrw',t+3,z,.12,70)
        if k>=16:c.b(t,BOMBO,70);c.b(t+2.66,BOMBO,60)
    for g in (8,16):
        c.frase('sord',g*4,"67:.66 70:.34 73:1 74:1.34 r:.66",92);c.frase('sord',g*4+4,"r:1 72:.34 70:.66 67:2",84);c.frase('sord',g*4+8,"r:.66 75:.34 74:.66 72:.34 70:1 67:1",90);c.frase('sord',g*4+16,"79:1.66 78:.34 75:1 74:1",90);c.frase('sord',g*4+20,"r:.66 72:.34 69:.66 66:.34 67:2",88)
    toca(c,'piensa2')
def piensa3():# electrónica: bajo sintetizado que no para
    c=C(126,32);P='Gm Gm Eb F Gm Bb Cm D'.split()
    for k in range(32):
        r,q=ac(P[(k//2)%8]);t=k*4;b=baja(r,31);z=tri(r,q,60);v=70+min(k,20)
        for i in range(16):
            if i%4:c.n('sbajo',t+i/4,b+(12 if i%4==2 else 0),.2,int(v+10))
        for i in range(4):c.b(t+i,BOMBO,100 if k>=8 else 78)
        for i in range(4):c.b(t+i+.5,HHA if k>=16 else HH,62)
        if k%2==0:c.acorde('pad',t,z,7.8,78)
        ar=[z[0],z[1],z[2],z[0]+12]
        for i in range(8):c.n('puls',t+i/2,ar[(i*3+k)%4]+12,.25,58+min(k,24))
        if k>=16:c.b(t+1,CAJA,74);c.b(t+3,CAJA,78);[c.n('cuerda',t+x,z[2]+12,.4,82) for x in (0,1.5,3)]
        if k>=24:c.acorde('trem',t,[m+12 for m in z],3.9,70)
        for x in (.75,2.25):c.b(t+x,PALO,52)
    toca(c,'piensa3')
def piensa4():# traviesa: fagot, marimba y cencerro de puntillas
    c=C(112,24);P='Gm D7 Gm D7 Cm Gm D7 Gm'.split()
    for k in range(24):
        r,q=ac(P[k%8]);t=k*4;b=baja(r,43);z=tri(r,q,60)
        c.n('fagot',t,b,.3,96);c.n('fagot',t+1,b+7,.3,80);c.n('fagot',t+2,b,.3,92);c.n('fagot',t+3,b+7,.25,80);c.n('contra',t,b-12,.5,96);c.n('contra',t+2,b-12+7,.5,88)
        for x in (.5,1.5,2.5,3.5):c.acorde('pizz',t+x,z,.15,72)
        for i in range(4):c.b(t+i,HH,56);c.b(t+i+.75,HH,34)
        for x in ((0,1.5,3) if k%2==0 else (.5,2)):c.b(t+x,COW,50)
        if k>=16:c.b(t+1,CAJA,58);c.b(t+3,CAJA,62);c.b(t,BOMBO,84);c.b(t+2,BOMBO,80)
        if k>=8:c.frase('marim',t,["79:.25 78:.25 79:.5 74:.5 r:.5 70:.25 72:.25 74:.5 r:1","r:.5 78:.25 76:.25 74:.5 72:.5 r:.5 69:.5 66:1"][k%2] if k%8<4 else f"{z[2]+12}:.25 {z[1]+12}:.25 {z[2]+12}:.5 {z[0]+12}:.5 r:.5 {z[2]}:.5 {z[0]+12}:.5 r:1",92)
        if k>=16 and k%4==0:c.frase('flauta',t,"86:.25 85:.25 86:1.5 r:2",76)
    toca(c,'piensa4')
def prisa(n):
    c=C(150 if n==1 else 164,24);P=('Gm Gm Eb D Gm Bb Cm D' if n==1 else 'Am Am F E Am G F E').split()
    for k in range(24):
        r,q=ac(P[k%8]);t=k*4;b=baja(r,31);z=tri(r,q,60)
        for i in range(8):c.n('bajo' if n==1 else 'sbajo',t+i/2,b+(12 if i%4==3 else 0),.35,104)
        for i in range(16):c.n('cuerda',t+i/4,[z[0],z[1],z[2],z[1]][i%4]+12,.2,74+(18 if i%4==0 else 0))
        for x in (0,1.5,3):c.acorde('metal',t+x,z,.2,100) if k%2==0 else None
        for i in range(4):c.b(t+i,BOMBO,112)
        for i in range(8):c.b(t+i/2,HH,72)
        c.b(t+1,CAJA,104);c.b(t+3,CAJA,108)
        for x in (0,1.5,3):c.n('timb',t+x,b+12,.4,100)
        if k%4==3:[c.b(t+2+i/4,TOMS[i//2],92+i*4) for i in range(8)]
        if k>=8:c.frase('tromp' if n==1 else 'saxo',t,[f"{z[2]+12}:.75 {z[1]+12}:.75 {z[0]+12}:.5 r:2",f"r:1 {z[0]+12}:.5 {z[1]+12}:.5 {z[2]+12}:1.5 r:.5"][k%2],92)
        if k%8==0:c.b(t,CRASH,104)
    toca(c,f'prisa{n}')
def fanfarria(c,t,tr=0,v=112):
    for ins,o in (('tromp',12),('metal',0),('trompa',0),('tromb',-12)):c.frase(ins,t,TEMA,v,tr=o+tr);c.frase(ins,t+4,"74:.5 77:.5 79:3",v,tr=o+tr)
def tabla(n):
    c=C(128 if n==1 else 120,16);P=('Gm Bb Eb F Gm Bb Cm D' if n==1 else 'Bb F Gm Eb Bb F Cm F').split()
    for k in range(16):
        r,q=ac(P[k%8]);t=k*4;b=baja(r,31);z=tri(r,q,60)
        for x,d in ((0,.7),(1,.3),(1.5,.3),(2,.7),(3,.3),(3.5,.3)):c.n('bajo',t+x,b+(12 if x in(1.5,3.5) else 0),d,106)
        for x in (.5,1.5,2.5,3.5):c.acorde('piano',t+x,z,.2,84)
        c.acorde('cuerda',t,[m+12 for m in z],3.8,72)
        for x in (0,1.5,2.5):c.acorde('metal',t+x,z,.25,98)
        for i in range(4):c.n('timb',t+i,b+12,.3,72) if k%4==3 else None
    marcha(c,0,16);[c.b(k*4+x,COW,66) for k in range(16) for x in (0,.75,1.5,2.5,3.25)]
    if n==1:
        for o in (0,8):fanfarria(c,o*4,0,100);c.frase('tromp',o*4+16,"74:.5 77:.5 82:1 r:.25 86:.25 84:.25 82:.25 79:.5 77:.5",100);c.frase('tromp',o*4+20,"79:1.5 77:.5 75:1 74:1",96);c.frase('tromp',o*4+24,"75:.5 74:.5 72:.5 70:.5 69:1 66:1",96);c.frase('tromp',o*4+28,"67:.5 70:.5 74:.5 78:.5 r:2",100)
    else:
        for o in (0,8):
            for i,x in enumerate(("74:.5 74:.25 77:.75 74:.5 70:2","72:.5 72:.25 74:.75 72:.5 69:2","70:.5 70:.25 74:.75 77:.5 79:1 77:1","75:.5 74:.5 72:.5 70:.5 72:2","82:.5 82:.25 81:.75 79:.5 77:2","81:.5 79:.5 77:.5 72:.5 74:2","75:1 74:.5 72:.5 70:1 67:1","69:.5 72:.5 77:1 r:2")):c.frase('saxo' if o else 'tromp',(o+i)*4,x,98)
    toca(c,f'tabla{n}')
def final():
    c=C(144,48);P='Gm Eb Bb F Gm Eb Cm D'.split()
    for k in range(48):
        s=k//16;tr=s if s<3 else 0;r,q=ac(P[k%8]);r+=tr;t=k*4;b=baja(r,31);z=tri(r,q,60)
        for i in range(16):c.n('cuerda',t+i/4,[z[0],z[1],z[2],z[1]+12][i%4]+12,.2,78+(16 if i%4==0 else 0))
        for i in range(8):c.n('bajo',t+i/2,b+(12 if i%2 else 0),.35,108)
        c.acorde('trompa',t,z,3.8,92);c.acorde('coro',t,[m+12 for m in z],3.8,70+s*10)
        for x in (0,1,1.5,2.5,3):c.n('timb',t+x,b+12,.3,100)
        if k%8==0:c.acorde('golpe',t,[b+24],.5,96)
        if k%4==3:[c.b(t+2+i/4,TOMS[i//2],90+i*4) for i in range(8)]
    marcha(c,0,48)
    for s in range(3):
        for g in (0,8):fanfarria(c,(s*16+g)*4,s,104);c.frase('tromp',(s*16+g)*4+16,"79:.5 82:.5 86:1 r:.25 84:.25 82:.25 79:.25 77:.5 74:.5",102,tr=s);c.frase('tromp',(s*16+g)*4+20,"75:.5 77:.5 79:2 77:1",100,tr=s);c.frase('tromp',(s*16+g)*4+24,"75:1 74:.5 72:.5 74:1 75:1",100,tr=s);c.frase('tromp',(s*16+g)*4+28,"74:.5 72:.5 69:.5 72:.5 74:2",104,tr=s)
    toca(c,'final')
# ---------- sintonía y ráfagas
def golpe(c,t,r='G',q='m',v=120,d=2):
    n=R0[r];z=tri(n,q,60)
    for i,o in (('metal',0),('metal',12),('tromp',12),('tromb',-12),('trompa',0),('cuerda',12)):c.acorde(i,t,[m+o for m in z],d,v)
    b=baja(n,31);c.n('timb',t,b+12,d,v);c.n('bajo',t,b,d,v);c.n('golpe',t,b+24,.6,v-14);c.b(t,CRASH,v);c.b(t,BOMBO,v)
def redoble(c,t,d,v0=50,v1=120):
    n=int(d*8)
    for i in range(n):c.b(t+i/8,CAJA,int(v0+(v1-v0)*i/n));c.n('timb',t+i/8,43,.1,int(v0+(v1-v0)*i/n))
def cabecera():
    c=C(132,8);redoble(c,0,2);c.frase('camp',0,"67:.66 70:.67 74:.67",100,leg=2)
    for i in range(16):c.n('cuerda',.0+i/8,55+i*2,.12,70+i*3)
    marcha(c,.0 or 0,0)
    for k in range(5):
        t=2+k*4;r,q=ac('Gm Eb Bb Cm D'.split()[k]);z=tri(r,q,60);b=baja(r,31)
        for i in range(16):c.n('cuerda',t+i/4,[z[0],z[2],z[1],z[2]][i%4]+12,.2,86)
        for i in range(8):c.n('bajo',t+i/2,b+(12 if i%2 else 0),.35,110)
        for i in range(4):c.b(t+i,BOMBO,116);c.b(t+i+.5,HHA,78);c.n('timb',t+i,b+12,.3,104)
        c.b(t+1,CAJA,112);c.b(t+3,CAJA,114);c.acorde('trompa',t,z,3.7,96)
        for x in (0,.75,1.5,2.5,3.25):c.b(t+x,COW,76)
    c.b(2,CRASH,120);c.b(10,CRASH,112);fanfarria(c,2);c.frase('tromp',10,"74:.5 77:.5 82:1 r:.25 86:.25 84:.25 82:.25 79:.5 77:.5",114);c.frase('metal',10,"74:.5 77:.5 82:1 r:.25 86:.25 84:.25 82:.25 79:.5 77:.5",108,tr=-12)
    c.frase('tromp',14,"75:.5 74:.5 72:.5 75:.5 79:2",114);c.frase('tromp',18,"78:.5 81:.5 84:1 86:2",116);redoble(c,20,2,60,122);golpe(c,22,'G','m',126,.4);golpe(c,22.75,'G','m',120,.3);golpe(c,23.5,'G','M',127,3)
    c.L=27;toca(c,'cabecera',False,1.5)
def ronda():
    c=C(140,3);[c.n('cuerda',i/8,50+i*2,.12,70+i*3) for i in range(16)];redoble(c,0,2,50,110)
    for ins,o in(('tromp',12),('metal',0),('tromb',-12)):c.frase(ins,2,"67:.5 70:.5 74:.75",118,tr=o)
    golpe(c,4,'G','m',122,.35);golpe(c,4.75,'G','m',124,2.6);c.L=8;toca(c,'ronda',False,1.2)
def bien():
    c=C(150,2);z="67:.25 71:.25 74:.25 79:.25 83:1.5";c.frase('tromp',0,z,116);c.frase('metal',0,z,104,tr=-12);c.frase('glock',0,z,108,tr=12);c.acorde('cuerda',1,(67,71,74,79),1.6,96);c.n('timb',1,43,1,110);c.b(1,CRASH,96);c.b(0,CAJA,90);c.b(.5,CAJA,96);c.b(1,BOMBO,116);c.b(1,COW,90);c.b(1.25,COW,80);c.b(1.5,COW,96);c.L=3;toca(c,'bien',False,1.2)
def dificilbien():
    c=C(140,3);z="67:.25 71:.25 74:.25 79:.5 78:.25 79:.5 83:.25 86:2.5"
    for ins,o in(('tromp',0),('metal',-12),('glock',12),('trompa',-12)):c.frase(ins,0,z,116,tr=o)
    redoble(c,0,2.2,60,110);golpe(c,2.25,'G','M',120,2.5);c.acorde('coro',2.25,(67,71,74,79),2.5,100);c.L=5.5;toca(c,'bien2',False,1)
def mal():
    c=C(120,2)
    for i,(m,d) in enumerate(((62,.45),(61,.45),(60,.45),(59,1.6))):
        for ins,o in(('tromb',-12),('sord',0),('fagot',-24)):c.n(ins,i*.5,m+o,d,108)
    c.n('timb',1.5,41,1,108);c.b(1.5,BOMBO,110);c.b(1.5,CRASH,60);c.L=3.2;toca(c,'mal',False,.8)
def suspense():# un segundo largo de redoble con golpe final
    c=C(120,1);redoble(c,0,1.75,46,118);c.acorde('trem',0,(55,58,61,67),1.75,104);[c.n('cuerda',i/8,62+i,.12,60+i*4) for i in range(14)];c.L=1.8;toca(c,'suspense',False,.35)
def robo():
    c=C(150,2);c.frase('pizz',0,"67:.25 r:.25 66:.25 r:.25 65:.25 r:.25 64:.25 r:.25",110);c.frase('fagot',0,"43:.25 r:.25 42:.25 r:.25 41:.25 r:.25 40:.25 r:.25",110);golpe(c,2,'Eb','m7',116,.3);c.n('tromb',2.5,51,1.5,100);c.L=4;toca(c,'robo',False,.8)
def dedo():
    c=C(140,1);golpe(c,0,'D','d',124,.5);c.acorde('trem',.5,(62,65,68,74),2,100);c.n('timb',.5,38,1.6,100);c.L=2;toca(c,'dedo',False,.8)
def gana():
    c=C(132,6);fanfarria(c,0,0,122);marcha(c,0,4)
    for k in range(4):
        r,q=ac('Gm Bb Eb F'.split()[k]);z=tri(r,q,60);b=baja(r,31);t=k*4
        [c.n('cuerda',t+i/4,z[i%3]+12,.2,90) for i in range(16)];[c.n('bajo',t+i/2,b,.35,110) for i in range(8)];c.acorde('coro',t,z,3.8,96)
    c.frase('tromp',8,"79:.5 82:.5 86:1.5 84:.5 82:1",120);c.frase('tromp',12,"81:.5 82:.5 84:.5 86:.5 89:1 r:1",120);redoble(c,14,2);golpe(c,16,'G','M',127,.4);golpe(c,16.75,'G','M',122,.3);golpe(c,17.5,'G','M',127,4);c.acorde('coro',17.5,(67,71,74,79),4,110);c.L=22;toca(c,'gana',False,1.5)
# ---------- público (sintético: miles de palmadas; murmullo de voces filtradas)
def publico():
    rng=np.random.default_rng(3)
    def palmas(d,n,env):
        x=np.zeros((int((d+.2)*SR),2))
        for _ in range(60):# cada persona aplaude a su ritmo
            f=rng.uniform(700,2100);q=rng.uniform(.0025,.006);L=int(.035*SR);tt=np.arange(L)/SR;k=rng.normal(size=L)*np.exp(-tt/q);k=sosfilt(butter(2,[f*.6,min(f*1.9,9000)],'band',fs=SR,output='sos'),k);k/=np.abs(k).max();p=rng.uniform(.15,.85);am=rng.uniform(.3,1);t=rng.uniform(0,.3);h=rng.uniform(.19,.29)
            while t<d:
                if rng.random()<env(t/d)*1.1:i=int(t*SR);g=am*env(t/d)*rng.uniform(.6,1);x[i:i+L,0]+=k[:len(x)-i]*g*(1-p);x[i:i+L,1]+=k[:len(x)-i]*g*p
                t+=h*rng.uniform(.9,1.1)
        r=np.zeros_like(x)# sala
        for dl,g in((.013,.5),(.027,.42),(.041,.34),(.067,.26),(.093,.2),(.13,.12)):
            i=int(dl*SR);r[i:]+=x[:-i,::-1]*g
        x=x+r;return x/np.sqrt((x**2).mean())*.09
    finaliza(np.tanh(palmas(3.4,60,lambda u:min(1,u*9)*min(1,(1-u)*1.7))),'aplauso')
    finaliza(np.tanh(palmas(8,60,lambda u:min(1,u*12)*min(1,(1-u)*3)*1.0)*1.25),'ovacion')
T0=dict(sala=sala,piensa1=piensa1,piensa2=piensa2,piensa3=piensa3,piensa4=piensa4,prisa1=lambda:prisa(1),prisa2=lambda:prisa(2),tabla1=lambda:tabla(1),tabla2=lambda:tabla(2),final=final,cabecera=cabecera,ronda=ronda,bien=bien,bien2=dificilbien,mal=mal,suspense=suspense,robo=robo,dedo=dedo,gana=gana,publico=publico)
for n in (sys.argv[1:] or T0):T0[n]()
f=OUT+'/bucles.json';o=json.load(open(f)) if os.path.exists(f) else {};o.update(BUC);json.dump(o,open(f,'w'))
