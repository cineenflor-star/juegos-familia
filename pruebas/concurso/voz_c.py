"""Voz C (F5 en español). voz_c.py lista | voz_c.py graba PARTE PARTES
lista: escribe frases.json (primero lo imprescindible para una partida). graba: hace su parte, comprueba cada toma con Whisper y repite las malas."""
import sys,os,re,json
G=os.environ.get('GRABAR','/mnt/project-files/concurso-voz/grabar')
W='/tmp/w'
def letras(t):
    from num2words import num2words as n
    for a,b in ((r'\bADN\b','a de ene'),(r'\bBTS\b','be te ese'),(r'\bGPS\b','ge pe ese'),(r'\bGG\b','ge ge'),(r'\b5G\b','cinco ge'),(r'\bL\b','ele'),(r'\bV\b','uve'),(r'\bX\b','equis')):t=re.sub(a,b,t)
    t=re.sub(r'(\d+),(\d+)',lambda m:n(int(m[1]),lang='es')+' coma '+n(int(m[2]),lang='es'),t)
    return re.sub(r'\d+',lambda m:n(int(m[0]),lang='es'),t)
if __name__=='__main__' and sys.argv[1]=='lista':
    import voz2,random;random.seed(5);L=voz2.lista('es');T={q['id']:q for q in voz2.D['q']};fz=[];n={}
    # imprescindible: todo el guion, los verdadero o falso, las de mayoría y una mezcla de preguntas por nivel
    pre=[x for x in L if not x[0].startswith('q')];q=[x for x in L if x[0].startswith('q')];random.shuffle(q);tope={'K':85,1:95,2:170,3:75}
    a,b=[],[]
    for x in q:
        k='K' if T[x[0]]['t']=='jov' else T[x[0]]['n'];n[k]=n.get(k,0)+1;(a if n[k]<=tope[k] else b).append(x)
    for p,l in ((1,pre+a),(2,b)):fz+=[dict(id=x[0],h=x[2],t=letras(x[1]).lower().strip(),p=p) for x in l]
    json.dump(fz,open(G+'/frases.json','w'),ensure_ascii=False);print(len(pre),len(a),len(b),sum(len(f['t']) for f in fz if f['p']==1),sum(len(f['t']) for f in fz))
if __name__=='__main__' and sys.argv[1]=='graba':
    P,N=int(sys.argv[2]),int(sys.argv[3]);sys.path[:0]=[W+'/shim'];sys.path.append(W+'/pip5')
    import torch,torchaudio,time,difflib,subprocess,numpy as np,soundfile as sf,sherpa_onnx as so
    torch.set_num_threads(4)
    from f5_tts.model import DiT;from f5_tts.infer.utils_infer import load_model,load_vocoder;from f5_tts.model.utils import convert_char_to_pinyin
    m=load_model(DiT,dict(dim=1024,depth=22,heads=16,ff_mult=2,text_dim=512,conv_layers=4,text_mask_padding=False,pe_attn_head=1),W+'/f5/m.safetensors',mel_spec_type='vocos',vocab_file=W+'/f5/vocab.txt',device='cpu');v=load_vocoder('vocos',is_local=True,local_path=W+'/voc',device='cpu')
    x,sr=sf.read(W+'/refC.wav');x=torch.tensor(x).float()[None];r=x.pow(2).mean().sqrt();x=x*.1/r if r<.1 else x;x=torchaudio.functional.resample(x,sr,24000);x=torch.cat([x,torch.zeros(1,6000)],1);rl=x.shape[-1]//256
    t0='¡buenas noches, familia! bienvenidos al concurso donde el que más sabe, gana, y el que no, friega los platos. ¡a ver quién se atreve! '
    def lote(L,seed):
        du=torch.tensor([rl+int(rl/len(t0.encode())*len(q.encode())/(.95 if len(q)>12 else .55))+14 for q in L])
        with torch.inference_mode(),torch.autocast('cpu',dtype=torch.bfloat16):o,_=m.sample(cond=x.expand(len(L),-1),text=convert_char_to_pinyin([t0+q for q in L]),duration=du,steps=16,cfg_strength=2.0,sway_sampling_coef=-1.0,seed=seed)
        with torch.inference_mode():return [v.decode(o[i:i+1,rl:du[i]].float().permute(0,2,1))[0].numpy() for i in range(len(L))]
    B=W+'/tts/whs/sherpa-onnx-whisper-small/';F=[B+f for f in os.listdir(B)];wf=lambda k:[f for f in F if f.endswith(k)][0]
    R=so.OfflineRecognizer.from_whisper(encoder=wf('encoder.int8.onnx'),decoder=wf('decoder.int8.onnx'),tokens=wf('tokens.txt'),language='es',num_threads=4)
    nz=lambda s:re.sub(r'[^\wàèéíòóúüïçñ]+',' ',letras(s).lower()).strip()
    def oye(y,t):
        z=torchaudio.functional.resample(torch.tensor(y),24000,16000).numpy();s=R.create_stream();s.accept_waveform(16000,np.concatenate([np.zeros(4800,'f4'),z.astype('f4'),np.zeros(12800,'f4')]));R.decode_stream(s);o=nz(s.result.text);a=nz(t);k=difflib.SequenceMatcher(None,a,o).ratio()
        if a.split()[:1]!=o.split()[:1]:k-=.04# el principio es donde se traba
        return k,o
    S=G+'/salida';os.makedirs(S,exist_ok=True);J=[f for i,f in enumerate(f for f in json.load(open(G+'/frases.json'))) if i%N==P]
    J=[f for f in J if not os.path.exists(f"{S}/{f['id']}.{f['h']}.wav")];E=f'{S}/informe_{P}.jsonl';mejor={};a0=time.time();h=0
    def pasa(L,seed):
        global h
        L=sorted(L,key=lambda f:len(f['t']))
        for i in range(0,len(L),4):
            b=L[i:i+4]
            for f,y in zip(b,lote([f['t'] for f in b],seed)):
                k,o=oye(y,f['t'])
                if k>mejor.get(f['id'],(-1,))[0]:
                    mejor[f['id']]=(k,o);d=f"{S}/{f['id']}.{f['h']}.wav";sf.write(d+'.tmp',y/max(1,np.abs(y).max()),24000,format='WAV');os.replace(d+'.tmp',d)
                h+=1
            print(h,'tomas de',len(J),'frases,',round((time.time()-a0)/h,1),'s cada una',flush=True)
    for p in (1,2):
        l=[f for f in J if f['p']==p]
        for i in range(0,len(l),24):
            c=[f for f in l[i:i+24] if not os.path.exists(f"{S}/{f['id']}.{f['h']}.wav")]# otra máquina puede haberlas hecho
            if not c:continue
            pasa(c,4)
            for s in (11,23):pasa([f for f in c if mejor[f['id']][0]<.93],s)
            with open(E,'a') as e:[e.write(json.dumps(dict(id=f['id'],k=round(mejor[f['id']][0],3),t=f['t'],o=mejor[f['id']][1]),ensure_ascii=False)+'\n') for f in c]
        print('FIN BLOQUE',p,flush=True)
