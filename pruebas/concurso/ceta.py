# convierte en θ las eses que en el texto son z/ce/ci: alinea con CTC y rehace ese ruido (más flojo y plano)
import sys,re,torch,numpy as np,librosa,unicodedata,torchaudio.functional as TF
from transformers import Wav2Vec2ForCTC,Wav2Vec2Processor
import soundfile as sf
from scipy.signal import butter,sosfilt,sosfiltfilt
D='/tmp/w/hf/ctc';import json
V=json.load(open(D+'/vocab.json'));IV={v:k for k,v in V.items()};OIDO='';M=Wav2Vec2ForCTC.from_pretrained(D).eval()
def quita(t):return ''.join(c for c in unicodedata.normalize('NFC',t.lower()))
def spans(x16,t):
    t=quita(t);cs=[]
    for i,c in enumerate(t):
        k='|' if c.isspace() else c
        if k in V and (k!='|' or (cs and cs[-1][1]!='|')) and c not in "'-":cs.append((i,k))
    y=(x16-x16.mean())/(x16.std()+1e-6)
    with torch.no_grad():lp=M(torch.tensor(y,dtype=torch.float32)[None]).logits.log_softmax(-1)
    global OIDO;g=[k for k,_ in __import__('itertools').groupby(lp[0].argmax(-1).tolist())];OIDO=''.join(' ' if IV[k]=='|' else IV[k] for k in g if IV[k] not in('<pad>','<s>','</s>','<unk>'))
    al,sc=TF.forced_align(lp,torch.tensor([[V[k] for _,k in cs]]),blank=V.get('<pad>',0))
    sp=TF.merge_tokens(al[0],sc[0],blank=V.get('<pad>',0));f=len(x16)/lp.shape[1]/16000
    return t,[(i,k,s.start*f,s.end*f,float(s.score)) for (i,k),s in zip(cs,sp)]
def ceta(x,r,t,ver=False):
    x=x.astype('float64').copy();x16=librosa.resample(x.astype('float32'),orig_sr=r,target_sr=16000);t,sp=spans(x16,t);n=0;rng=np.random.default_rng(1)
    S=np.abs(librosa.stft(x,n_fft=512,hop_length=int(r*.005)));fr=librosa.fft_frequencies(sr=r,n_fft=512);hi=S[fr>3500].sum(0);lo=S[(fr>100)&(fr<1500)].sum(0);q=hi/(hi+lo+1e-9);ref=np.percentile(lo+hi,90)
    fri=(q>.42)&(hi>.02*ref)
    for j,(i,k,a,b,_) in enumerate(sp):
        if not(k=='z' or (k=='c' and i+1<len(t) and t[i+1] in 'eiéí')):continue
        c0=int((a-.07)/.005);c1=int((b+.09)/.005);cand=[u for u in range(max(0,c0),min(len(fri),c1)) if fri[u]]
        if not cand:
            if ver:print('  sin ruido',t[max(0,i-3):i+4]);continue
            continue
        m=min(cand,key=lambda u:abs(u*.005-(a+.02)));p=m;z=m
        while p>0 and fri[p-1] and m-p<30:p-=1
        while z+1<len(fri) and fri[z+1] and z-m<30:z+=1
        s0=int(p*.005*r);s1=min(len(x),int((z+1)*.005*r));L=s1-s0
        if L<int(.02*r):continue
        f=int(.012*r);g0=max(0,s0-f//2);g1=min(len(x),s1+f//2);w=np.ones(g1-g0);w[:f]=np.linspace(0,1,f);w[-f:]=np.linspace(1,0,f)
        seg=x[g0:g1];loc=np.sqrt(np.mean(x[max(0,g0-int(.12*r)):g1+int(.12*r)]**2))
        low=sosfilt(butter(4,1200,'low',fs=r,output='sos'),seg)
        nz=sosfilt(butter(2,[1300,min(8800,r/2-200)],'band',fs=r,output='sos'),rng.normal(size=len(seg)));env=np.sin(np.linspace(0,np.pi,len(seg)))**.5;nz*=env*loc*.14/(nz.std()+1e-9)
        x[g0:g1]=seg*(1-w)+(low*.7+nz)*w;n+=1
        if ver:print('  θ',t[max(0,i-3):i+4],round(s0/r,2),round(L/r*1000),'ms')
    return x.astype('float32'),n
if __name__=='__main__':
    T="¡Buenas noches! Soy Don Cencerro. Colgué veinte años del cuello de una vaca, Paquita. Ella me dejó por un triángulo. ¡Y ahora me toca aguantaros a vosotros! ¡No! Pero lo has dicho con una elegancia..."
    for n in ['gamberro','abuelete','teatral']:
        x,r=librosa.load(f'/tmp/w/vd_{n}.wav',sr=None);y,k=ceta(x,r,T,True);sf.write(f'/tmp/w/vz_{n}.wav',y,r);print(n,k)
