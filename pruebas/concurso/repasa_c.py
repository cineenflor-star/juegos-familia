"""Escucha con Whisper las tomas que no tienen informe (una máquina se paró antes de comprobarlas) y repite las dudosas: repasa_c.py [umbral] [semilla...]"""
import sys,os
A=os.path.dirname(os.path.abspath(__file__));U=float(sys.argv[1]) if len(sys.argv)>1 else .9;SE=[int(x) for x in sys.argv[2:]]
sys.argv=['x','graba','0','1'];exec(open(A+'/voz_c.py').read().split("    S=G+'/salida'")[0].replace("__name__=='__main__'","True"))
import glob
S=G+'/salida';FZ=json.load(open(G+'/frases.json'));T={f['id']:f for f in FZ};k={}
for i in glob.glob(S+'/informe*.jsonl'):
    for l in open(i):
        x=json.loads(l);k[x['id']]=max(k.get(x['id'],0),x['k']) if 'repaso' not in i else x['k']
hay=set(os.listdir(S));w=lambda f:f"{S}/{f['id']}.{f['h']}.wav"
E=open(S+'/informe_repaso.jsonl','a')
def apunta(f,q,o):k[f['id']]=q;E.write(json.dumps(dict(id=f['id'],k=round(q,3),t=f['t'],o=o),ensure_ascii=False)+'\n');E.flush()
n=0
for f in FZ:
    if f"{f['id']}.{f['h']}.wav" in hay and f['id'] not in k:apunta(f,*oye(sf.read(w(f))[0].astype('f4'),f['t']));n+=1
print('escuchadas',n,flush=True)
for s in SE:
    m_=sorted([T[i] for i in k if k[i]<U and i in T],key=lambda f:len(f['t']));print('a repetir',len(m_),'semilla',s,flush=True)
    for i in range(0,len(m_),4):
        b=m_[i:i+4]
        for f,y in zip(b,lote([f['t'] for f in b],s)):
            q,o=oye(y,f['t'])
            if q>k[f['id']]:sf.write(w(f)+'.tmpr',y/max(1,np.abs(y).max()),24000,format='WAV');os.replace(w(f)+'.tmpr',w(f));apunta(f,q,o)
for i in sorted(k,key=k.get):
    if k[i]<U and i in T:print(round(k[i],3),i,T[i]['t'])
