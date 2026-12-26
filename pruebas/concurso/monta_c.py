"""Pasa las tomas de la voz C (grabar/salida) a voz5/es en mp3, apunta en faltan.js lo que aún no la tiene y lista las tomas dudosas."""
import json,os,re,subprocess,glob
from concurrent.futures import ThreadPoolExecutor
A=os.path.dirname(os.path.abspath(__file__));R=A+'/../../al-reves-prueba';G=os.environ.get('GRABAR','/mnt/project-files/concurso-voz/grabar');D=R+'/voz5/es';os.makedirs(D,exist_ok=True)
F=json.load(open(G+'/frases.json'));s=set(os.listdir(G+'/salida'));k={}
def lee(pat,m):
    for i in glob.glob(G+'/salida/'+pat):
        for l in open(i):
            x=json.loads(l)
            if x['id'] not in m or x['k']>=m[x['id']]['k']:m[x['id']]=x
    return m
k={**lee('informe_*.jsonl',{}),**lee('buenas_*.jsonl',{})}# manda la segunda escucha (repasa_c.py)
CTL=set(re.search(r"CTL='([^']+)'",open(A+'/repasa_c.py').read())[1].split())-set(lee('buenas_*.jsonl',{}))# avisadas por el control y aún sin repetir
# presencia y volumen como el resto del concurso, sin tocar el timbre
AF='silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,highpass=f=70,acompressor=threshold=-20dB:ratio=2.2:attack=5:release=90,loudnorm=I=-13:TP=-1.2,adelay=40,apad=pad_dur=0.12'
def uno(f):
    n=f"{f['id']}.{f['h']}.wav";o=f"{D}/{f['id']}.mp3"
    if n not in s:return
    e=G+'/salida/'+n
    if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(e):return
    subprocess.run(['ffmpeg','-y','-v','error','-i',e,'-af',AF,'-ar','32000','-ac','1','-b:a','64k',o],check=True)
with ThreadPoolExecutor(2) as p:list(p.map(uno,F))
h=set(x[:-4] for x in os.listdir(D));ft=[f['id'] for f in F if f['id'] not in h]
# las tomas dudosas tampoco suenan hasta repetirlas, salvo que su frase no tenga otra variante buena
BIEN=set('p_buho_0 p_buho_1 n_buho_0 v39 q439 p_pepino_0 m_abuela_0 m_cactus_3 m_vaca_1 b_vaca_1 b_oveja_1 q052 q430 q556'.split())# el comprobador las escribe de otra forma, pero suenan igual
mal=[i for i,x in k.items() if i not in BIEN and (x['k']<.9 or i in CTL) and i in h];buena=lambda i:i[0] in 'qvm' and i[1:].isdigit() or any(j.rsplit('_',1)[0]==i.rsplit('_',1)[0] and j not in mal for j in h)
ft+=[i for i in mal if buena(i)];print('dudosas apartadas',len(mal),'sin alternativa',[i for i in mal if not buena(i)])
open(R+'/datos/nueva/faltan.js','w').write('const FALTAN='+json.dumps(ft)+';\n')
print('hechas',len(h),'de',len(F),'· faltan del primer bloque',sum(f['p']==1 and f['id'] not in h for f in F),'· con informe',len(k))
for x in sorted(k.values(),key=lambda x:x['k']):
    if x['k']<.9:print(x['k'],x['id'],x['t'],'//',x['o'])
