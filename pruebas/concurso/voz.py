"""Graba la voz del presentador con Piper (sherpa-onnx<2). Uso: python3 voz.py es|ca CARPETA_DEL_MODELO [parte total]
Hace varias tomas de cada frase y se queda con la más expresiva; solo graba lo que falta o ha cambiado."""
import sys,os,json,re,hashlib,subprocess,numpy as np,sherpa_onnx as s
L,MD=sys.argv[1:3];P,N=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (0,1)
A=os.path.dirname(os.path.abspath(__file__));R=os.path.join(A,'../../al-reves-prueba');OUT=f'{R}/voz/{L}';os.makedirs(OUT,exist_ok=True)
c=s.OfflineTtsConfig();c.model.num_threads=1;v=c.model.vits
v.model=[os.path.join(MD,f) for f in os.listdir(MD) if f.endswith('.onnx')][0];v.tokens=MD+'/tokens.txt';v.data_dir=MD+'/espeak-ng-data';v.noise_scale=.72;v.noise_scale_w=.85
T=s.OfflineTts(c);sr=T.sample_rate
def js(f,p):return json.loads(open(f'{R}/datos/{f}',encoding='utf8').read()[len(p):].rstrip().rstrip(';'))
D,G=js('preguntas.js','const DATOS='),js('guion.js','const GUION=')
J=[(q['id'],q[L]['q'],1) for q in D['q']+D['vf']+D['ma'] if L in q]+[(f'{k}_{i}',t,3) for k,a in G[L].items() for i,t in enumerate(a)]
SUB=[(r'«|»',''),(r'\bE\.T\.','i ti'),(r'C-3PO','ce tres pe o'),(r'\.\.\.»?\?$','...?'),(r"Hips Don't Lie",'jips dont lai' if L=='es' else 'hips dont lai'),(r'\bQueen\b','Cuin'),(r'\bShrek\b','Shrec'),(r'\bMatrix\b','Mátrix'),(r'\bToy Story\b','Toi Stori'),(r'\bFrozen\b','Frousen'),(r'\bFe\b','efe e'),(r'\bScala\b','Escala')] if L=='es' else [(r'«|»',''),(r'\bE\.T\.','i ti'),(r'C-3PO','ce tres pe o'),(r'\bFe\b','efa e')]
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
    h=hashlib.md5((x+'v1').encode()).hexdigest()[:8];f=f'{OUT}/{k}.mp3';m=f'/tmp/w/vh_{L}/{k}'
    os.makedirs(os.path.dirname(m),exist_ok=True)
    if os.path.exists(f) and os.path.exists(m) and open(m).read()==h:continue
    g=s.GenerationConfig();g.speed=(1.04 if tk==1 else 1.08)*(1 if L=='es' else .96);g.silence_scale=.35
    best=max((np.array(T.generate(x,g).samples) for _ in range(tk)),key=f0sd)
    # un punto más agudo y con brillo: voz de dibujo animado sin perder claridad
    pt=(1.0 if tk==1 else 1.05)*(1 if L=='es' else .8)  # la voz catalana es de mujer: se baja para el senyor Esquellot
    af=f'asetrate={int(sr*1.05*pt)},aresample=32000,atempo={1/(1.05*pt)*1.02:.4f},highpass=f=90,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,loudnorm=I=-15:TP=-1.5,silenceremove=start_periods=1:start_threshold=-45dB'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af',af,'-ar','32000','-ac','1','-b:a','48k',f],input=best.astype('float32').tobytes(),check=True)
    open(m,'w').write(h)
print('fin',P,flush=True)
