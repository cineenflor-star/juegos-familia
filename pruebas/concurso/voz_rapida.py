import subprocess,sys,numpy as np,os
from concurrent.futures import ThreadPoolExecutor
from scipy.ndimage import maximum_filter1d
S='/home/user/juegos-familia/al-reves-prueba/voz2/es/';T=float(sys.argv[1]);O=sys.argv[2];R=32000;os.makedirs(O,exist_ok=True)
def lee(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True).stdout,'f4')
def aprieta(x,mx=.13):
    h=R//100;e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h+1,h)]);ref=np.percentile(e,90);s=e<ref*.045;out=[];i=0;n=len(s)
    ini=np.argmax(~s);fin=n-np.argmax(~s[::-1]);k=max(0,ini-3);keep=[]
    while k<min(n,fin+6):
        if s[k]:
            j=k
            while j<n and s[j]:j+=1
            L=j-k;m=int(mx*100)
            if L>m+3 and j<fin:keep.append((k,k+m//2));keep.append((j-(m-m//2),j))
            else:keep.append((k,j))
            k=j
        else:
            j=k
            while j<n and not s[j]:j+=1
            keep.append((k,j));k=j
    y=np.zeros(0,'f4');f=R*6//1000;w=np.linspace(0,1,f,dtype='f4')
    for a,b in keep:
        p=x[a*h:b*h].copy()
        if len(y)>=f and len(p)>=f:y=np.concatenate([y[:-f],y[-f:]*(1-w)+p[:f]*w,p[f:]])
        else:y=np.concatenate([y,p])
    return y
def uno(f):
    x=lee(S+f);y=aprieta(x)
    r=subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-af',f'{FI},adelay=40,apad=pad_dur=0.08','-b:a','48k',O+'/'+f],input=y.tobytes(),capture_output=True);return len(x)/R,len(y)/R/T
FI=f'rubberband=tempo={T}:formant=preserved:transients=mixed' if 'rubberband' in subprocess.run(['ffmpeg','-hide_banner','-filters'],capture_output=True,text=True).stdout else f'atempo={T}'
fs=sys.argv[3:] or sorted(os.listdir(S))
with ThreadPoolExecutor(4) as p:d=list(p.map(uno,fs))
print(FI,len(d),'antes',round(sum(a for a,_ in d)),'s, ahora',round(sum(b for _,b in d)),'s')
