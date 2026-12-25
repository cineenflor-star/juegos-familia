"""Graba la voz del presentador con Piper (sherpa-onnx<2). Uso: python3 voz.py es|ca CARPETA_DEL_MODELO [parte total]
Hace hasta cinco tomas de cada frase, las transcribe con Whisper (WHISPER=carpeta) y se queda con la que mejor se entiende; solo graba lo que falta o ha cambiado."""
import sys,os,json,re,hashlib,subprocess,numpy as np,sherpa_onnx as s
L,MD=sys.argv[1:3];P,N=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (0,1)
A=os.path.dirname(os.path.abspath(__file__));R=os.path.join(A,'../../al-reves-prueba');OUT=f'{R}/voz/{L}';os.makedirs(OUT,exist_ok=True)
c=s.OfflineTtsConfig();c.model.num_threads=1;v=c.model.vits
v.model=[os.path.join(MD,f) for f in os.listdir(MD) if f.endswith('.onnx')][0];v.tokens=MD+'/tokens.txt';v.data_dir=MD+'/espeak-ng-data';v.noise_scale=.62;v.noise_scale_w=.75
T=s.OfflineTts(c);sr=T.sample_rate
def js(f,p):return json.loads(open(f'{R}/datos/{f}',encoding='utf8').read()[len(p):].rstrip().rstrip(';'))
D,G=js('preguntas.js','const DATOS='),js('guion.js','const GUION=')
J=[(q['id'],q[L]['q'],1) for q in D['q']+D['vf']+D['ma'] if L in q]+[(f'{k}_{i}',t,3) for k,a in G[L].items() for i,t in enumerate(a)]
SUB=[(r'«|»',''),(r'\bE\.T\.','i ti'),(r'C-3PO','ce tres pe o'),(r'\.\.\.»?\?$','...?'),(r"Hips Don't Lie",'jips dont lai' if L=='es' else 'hips dont lai'),(r'\bQueen\b','Cuin'),(r'\bShrek\b','Shrec'),(r'\bMatrix\b','Mátrix'),(r'\bToy Story\b','Toi Stori'),(r'\bFrozen\b','Frousen'),(r'\bFe\b','efe e'),(r'\bScala\b','Escala')] if L=='es' else [(r'«|»',''),(r'\bE\.T\.','i ti'),(r'C-3PO','ce tres pe o'),(r'\bFe\b','efa e')]
import difflib
W=os.environ['WHISPER'];W=[os.path.join(W,f) for f in sorted(os.listdir(W))];wf=lambda k:[f for f in W if f.endswith(k)][0]
ASR=s.OfflineRecognizer.from_whisper(encoder=wf('encoder.int8.onnx'),decoder=wf('decoder.int8.onnx'),tokens=wf('tokens.txt'),language=L,num_threads=1)
nz=lambda x:re.sub(r'[^\wàèéíòóúüïçñ]+',' ',x.lower()).strip()
def claro(x,t):
    st=ASR.create_stream();st.accept_waveform(sr,np.concatenate([np.zeros(int(sr*.4),'f4'),x.astype('f4'),np.zeros(int(sr*.8),'f4')]));ASR.decode_stream(st);return difflib.SequenceMatcher(None,nz(t),nz(st.result.text)).ratio()
NOTAS=[]
def f0sd(x):
    o=[];n=int(.04*sr)
    for i in range(0,len(x)-n,int(.03*sr)):
        f=x[i:i+n]
        if np.sqrt((f**2).mean())<.03:continue
        a=np.correlate(f,f,'full')[n-1:];lo,hi=int(sr/380),int(sr/70);k=lo+a[lo:hi].argmax()
        if a[k]>.55*a[0]:o.append(12*np.log2(sr/k/100))
    return np.std(o) if len(o)>4 else 0
for k,t,tk in J[P::N]:
    x=t
    for a,b in SUB:x=re.sub(a,b,x)
    h=hashlib.md5((x+'v3').encode()).hexdigest()[:8];f=f'{OUT}/{k}.mp3';m=f'/tmp/w/vh_{L}/{k}'
    os.makedirs(os.path.dirname(m),exist_ok=True)
    if os.path.exists(f) and os.path.exists(m) and open(m).read()==h:continue
    g=s.GenerationConfig();g.speed=(.98 if tk==1 else 1.04)*(1 if L=='es' else .96);g.silence_scale=.35
    best,bn=None,-1
    for _ in range(5):
        y=np.array(T.generate(x,g).samples);cl=claro(y,x);n=min(cl,.94)+(min(f0sd(y),5)*.008 if tk>1 else 0)
        if n>bn:best,bn,bc=y,n,cl
        if bc>.93:break
    NOTAS.append((round(bc,2),k,t))
    # un punto más agudo y con brillo: voz de dibujo animado sin perder claridad
    pt=(1.0 if tk==1 else 1.05)*(1 if L=='es' else .8)  # la voz catalana es de mujer: se baja para el senyor Esquellot
    af=f'asetrate={int(sr*1.05*pt)},aresample=32000,atempo={1/(1.05*pt)*1.02:.4f},highpass=f=90,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,loudnorm=I=-15:TP=-1.5,adelay=60,apad=pad_dur=0.12'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af',af,'-ar','32000','-ac','1','-b:a','48k',f],input=best.astype('float32').tobytes(),check=True)
    open(m,'w').write(h)
json.dump(sorted(NOTAS),open(f'/tmp/w/notas_{L}_{P}.json','w'),ensure_ascii=False)
print('fin',P,round(float(np.mean([n[0] for n in NOTAS])),3) if NOTAS else '',flush=True)
