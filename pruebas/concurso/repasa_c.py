"""Repite las tomas flojas o con una sílaba de más al empezar: repasa_c.py PARTE PARTES [todo]
«¡» y «¿» se quitan del texto que se graba (al motor le añaden un ruidito delante). Una toma solo vale si la primera palabra es la suya. todo: escucha antes todas."""
import sys,os,glob,time
A=os.path.dirname(os.path.abspath(__file__));PP,NN=int(sys.argv[1]),int(sys.argv[2]);TODO='todo' in sys.argv;SOLO=set(sys.argv[3:])-{'todo'}
sys.argv=['x','graba','0','1'];exec(open(A+'/voz_c.py').read().split("    S=G+'/salida'")[0].replace("__name__=='__main__'","True"))
S=G+'/salida';T={f['id']:f for f in json.load(open(G+'/frases.json'))};w=lambda f:f"{S}/{f['id']}.{f['h']}.wav"
CTL='hola_1 hola_2 seguimos_0 r_dedo_0 r_dedo_1 r_temas_0 r_temas_1 v_boca_0 prisa_0 todos_2 dificil_bien_1 bien_rapido_3 mal_buzz_1 mal_buzz_4 mal_buzz_6 roba_elige_1 robado_0 apuesta_ruina_0 sube_0 empate_0 gana_1 m_croqueta_1 m_croqueta_3 b_gamba_2 b_gamba_3 m_gamba_3 p_vaca_0 b_vaca_2 n_pulpo_0 p_pulpo_1 p_cactus_0 b_cactus_0 n_caracol_0 p_tortilla_1 b_tortilla_3 p_pinguino_1 b_pinguino_2 b_pinguino_3 m_calcetin_0 b_presen_1 ojo_foto_1 olla_boom_2 vf_verdad_1 n_pinguino_0 q440 q321 q499 olla_va_0 n_croqueta_0 robado_2 p_buho_1 p_oveja_1 m_gamba_0 b_pulpo_2 b_calcetin_1 p_pepino_0'.split()
sin=lambda t:re.sub(r'[^a-z0-9ñ ]','',''.join({'á':'a','é':'e','í':'i','ó':'o','ú':'u','ü':'u','v':'b','z':'s','k':'c'}.get(c,c) for c in t.lower()))
def nota(t,o,k):
    a,b=sin(nz(t)).split(),sin(o).split()
    if not a or not b:return 0
    r=lambda x,y:difflib.SequenceMatcher(None,x,y).ratio()
    k=max(k,r(' '.join(a),' '.join(b)))
    if b[0].strip('h')!=a[0].strip('h'):k-=.1 if r(a[0],b[0])<.75 or len(b)>len(a) else .03
    return k
DI={'búho':'buo','trasnochador':'tras nochador','olla':'oya','psicosis':'sicosis','punki':'panqui','quiquiriquí':'kikirikí'}
def dice(t):
    t=re.sub('[¡¿]','',t)
    for a,b in DI.items():t=re.sub(r'\b'+a+r'\b',b,t)
    return t
E=S+f'/buenas_{PP}.jsonl';k={}
def lee():
    for i in glob.glob(S+'/buenas_*.jsonl'):
        for l in open(i):
            if l.endswith('\n'):d=json.loads(l);k[d['id']]=max(k.get(d['id'],-1),d['k'])
def apunta(f,q,o):
    k[f['id']]=q
    with open(E,'a') as e:e.write(json.dumps(dict(id=f['id'],k=round(q,3),t=f['t'],o=o),ensure_ascii=False)+'\n')
lee();m_=[f for i,f in enumerate(T.values()) if i%NN==PP and (not SOLO or f['id'] in SOLO) and os.path.exists(w(f))]
if TODO:
    for f in m_:
        if f['id'] not in k:q,o=oye(sf.read(w(f))[0].astype('f4'),f['t']);apunta(f,nota(f['t'],o,q)-(.3 if f['id'] in CTL else 0),o)
    print('escuchadas',len(m_),flush=True)
for s in (137,51,223,77,301):
    lee();b0=sorted([f for f in m_ if k.get(f['id'],1)<.95],key=lambda f:len(f['t']));print('a repetir',len(b0),'semilla',s,flush=True)
    for i in range(0,len(b0),4):
        b=b0[i:i+4]
        for f,y in zip(b,lote([dice(f['t']) for f in b],s)):
            q,o=oye(y,f['t']);q=nota(f['t'],o,q)
            if q>k[f['id']]:sf.write(w(f)+'.tr',y/max(1,np.abs(y).max()),24000,format='WAV');os.replace(w(f)+'.tr',w(f));apunta(f,q,o)
for f in m_:
    if k.get(f['id'],1)<.95:print(round(k[f['id']],3),f['id'],f['t'])
print('FIN REPASO',flush=True)
