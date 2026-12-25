"""Voz nueva del presentador. Castellano: Qwen3-TTS 0.6B Base sobre una voz inventada (Qwen3-TTS VoiceDesign, a partir de una descripción).
Català: Matxa (BSC/AINA). Se puede cortar y repetir: solo hace lo que falta.
  voz2.py crea es VOZ        tomas en bruto en /tmp/w/raw_VOZ (entorno con qwen-tts)
  voz2.py acaba es VOZ       ce y zeta, comprobación con Whisper, mp3 en voz2/es; borra las tomas malas para repetirlas
  voz2.py ca                 todo el catalán en voz2/ca"""
import sys,os,json,re,time,hashlib,difflib,subprocess,numpy as np
sys.path.insert(0,'/tmp/w');A=os.path.dirname(os.path.abspath(__file__));R=A+'/../../al-reves-prueba'
def js(f,p):return json.loads(open(f'{R}/datos/{f}',encoding='utf8').read()[len(p):].rstrip().rstrip(';'))
D,G=js('preguntas.js','const DATOS='),js('guion.js','const GUION=')
SUB={'es':[(r'«|»',''),(r'\bE\.T\.','i ti'),(r'C-3PO','ce tres pe o'),(r"Hips Don't Lie",'jips dont lai'),(r'\bQueen\b','Cuin'),(r'\bShrek\b','Shrec'),(r'\bFe\b','efe e'),(r'\bScala\b','Escala')],'ca':[(r'«|»',''),(r'\bE\.T\.','i ti'),(r'C-3PO','ce tres pe o'),(r'\bFe\b','efa e')]}
def lista(L):
    J=[(f'{k}_{i}',t) for k,a in G[L].items() for i,t in enumerate(a)]+[(q['id'],q[L]['q']) for q in D['q']+D['vf']+D['ma'] if L in q];o=[]
    for k,t in J:
        for a,b in SUB[L]:t=re.sub(a,b,t)
        o.append((k,t,hashlib.md5(t.encode()).hexdigest()[:8]))
    return o
AF='highpass=f=80,equalizer=f=3200:t=q:w=1:g=2,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=90,loudnorm=I=-15:TP=-1.5,adelay=60,apad=pad_dur=0.12'
def mp3(x,r,f):subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(r),'-ac','1','-i','-','-af',AF,'-ar','32000','-ac','1','-b:a','48k',f],input=np.asarray(x,'f4').tobytes(),check=True)
nz=lambda x:re.sub(r'[^\wàèéíòóúüïçñ]+',' ',x.lower()).strip()
def oidor(L,nt=1):
    import sherpa_onnx as s;B='/tmp/w/tts/whs/sherpa-onnx-whisper-small/';W=[B+f for f in os.listdir(B)];wf=lambda k:[f for f in W if f.endswith(k)][0]
    a=s.OfflineRecognizer.from_whisper(encoder=wf('encoder.int8.onnx'),decoder=wf('decoder.int8.onnx'),tokens=wf('tokens.txt'),language=L,num_threads=nt)
    def f(x,r,t):
        st=a.create_stream();st.accept_waveform(r,np.concatenate([np.zeros(int(r*.4),'f4'),x.astype('f4'),np.zeros(int(r*.8),'f4')]));a.decode_stream(st);return difflib.SequenceMatcher(None,nz(t),nz(st.result.text)).ratio(),st.result.text
    return f
def recorta(x,r):
    e=np.array([np.abs(x[i:i+r//100]).max() for i in range(0,len(x),r//100)]);v=np.where(e>.012*max(1,e.max()/.5))[0];return x if not len(v) else x[max(0,v[0]-4)*r//100:min(len(x),(v[-1]+12)*r//100)]
if __name__=='__main__':
    m=sys.argv[1]
    if m=='crea':
        import soundfile as sf;n=sys.argv[3];sys.argv=['x'];exec(open('/tmp/w/qb.py').read().split("if __name__")[0]);O=f'/tmp/w/raw_{n}';os.makedirs(O,exist_ok=True);mod=globals()['m'];p=voz(n)
        L=[x for x in lista('es') if not os.path.exists(f'{O}/{x[0]}.{x[2]}.wav')];g=[x for x in L if not re.match(r'(q|v|m)\d',x[0])];q=[x for x in L if x not in g]
        B=[]
        for l in (g,q):
            for i in range(0,len(l),48):
                s=sorted(l[i:i+48],key=lambda x:len(x[1]));B+=[s[j:j+8] for j in range(0,len(s),8)]
        a=time.time();h=0
        for b in B:
            w,sr=mod.generate_voice_clone(text=[x[1] for x in b],language=['Spanish']*len(b),voice_clone_prompt=p*len(b),max_new_tokens=int(24+max(len(x[1]) for x in b)*1.2))
            for x,y in zip(b,w):sf.write(f'{O}/{x[0]}.{x[2]}.wav',y,sr)
            h+=len(b);print(h,'/',len(L),round(time.time()-a),'s',flush=True)
        print('FIN',flush=True)
    if m=='acaba':
        import librosa;n=sys.argv[3];from ceta import ceta;oye=oidor('es',2);O=f'/tmp/w/raw_{n}';S=f'{R}/voz2/es';os.makedirs(S,exist_ok=True);E=f'/tmp/w/est_{n}.json';est=json.load(open(E)) if os.path.exists(E) else {};c=0
        for k,t,h in lista('es'):
            f=f'{O}/{k}.{h}.wav'
            if not os.path.exists(f):continue
            v=est.get(k,{})
            if v.get('h')==h and v.get('mt')==os.path.getmtime(f):continue
            x,r=librosa.load(f,sr=None);x=recorta(x,r);nota,o=oye(x,r,t);d=len(x)/r;cps=len(t)/d;mt=os.path.getmtime(f)
            raro=nota<.86 or cps<7 or cps>24
            tr=v.get('tr',0)+1 if v.get('h')==h else 1
            if nota>v.get('nota',-1) or v.get('h')!=h:
                y,z=ceta(x,r,t);mp3(y,r,f'{S}/{k}.mp3');v=dict(nota=round(nota,3),o=o,t=t,cps=round(cps,1),z=z)
            v.update(h=h,mt=mt,tr=tr);est[k]=v;c+=1
            if raro and tr<3:os.remove(f)
            json.dump(est,open(E,'w'),ensure_ascii=False)
        l=[(v['nota'],k,v['t'],v['o']) for k,v in est.items() if v['nota']<.86];print('hechas',c,'total',len(est),'flojas',len(l))
        for z in sorted(l)[:25]:print(z)
    if m=='ca':
        import matxa;oye=oidor('ca');sp=int(sys.argv[2]) if len(sys.argv)>2 else 2;P,N=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (0,1);S=f'{R}/voz2/ca';os.makedirs(S,exist_ok=True);mar=f'/tmp/w/mk_ca{sp}';os.makedirs(mar,exist_ok=True);fl=[]
        for k,t,h in lista('ca')[P::N]:
            if os.path.exists(f'{mar}/{k}.{h}') and os.path.exists(f'{S}/{k}.mp3'):continue
            best=(-1,)
            for i in range(4):
                x,r=matxa.parla(t,sp,.9 if i<2 else .6,.92);nota,o=oye(x,r,t)
                if nota>best[0]:best=(nota,x,r,o)
                if nota>.9:break
            mp3(best[1],best[2],f'{S}/{k}.mp3');open(f'{mar}/{k}.{h}','w').write('');fl.append((round(best[0],2),k,t,best[3]))
        print('ca',len(fl),'media',np.mean([f[0] for f in fl]) if fl else '')
        for z in sorted(fl)[:15]:print(z)
