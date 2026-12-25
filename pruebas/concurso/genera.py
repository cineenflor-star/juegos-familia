"""Convierte los textos en datos del juego: datos/preguntas.js (y .json) y datos/guion.js.
Uso: python3 genera.py   (los índices de la correcta son siempre c=0; el juego baraja las opciones)"""
import json,os
A=os.path.dirname(os.path.abspath(__file__));D=os.path.join(A,'../../al-reves-prueba/datos')
def filas(f):
    p=os.path.join(A,f)
    if not os.path.exists(p):return []
    return [l.rstrip('\n').split('|') for l in open(p,encoding='utf8') if l.strip() and l[0]!='#']
Q=[]
es,ca=filas('preguntas.txt'),filas('preguntas_ca.txt')
for i,r in enumerate(es):
    assert len(r)>=7,r
    f=lambda r:{'q':r[2],'o':r[3:7],'d':r[7] if len(r)>7 else ''}
    q={'id':'q%03d'%(i+1),'t':r[0],'n':int(r[1]),'c':0,'es':f(r)};assert len(set(r[3:7]))==4,r
    if ca:
        assert len(ca)==len(es) and ca[i][0]==r[0] and ca[i][1]==r[1],(i,r,ca[i]);assert len(set(ca[i][3:7]))==4,ca[i];q['ca']=f(ca[i])
    Q.append(q)
V,M,C=[],[],[];oc=filas('otras_ca.txt');k=0
for i,r in enumerate(filas('otras.txt')):
    c=oc[i] if oc else None
    if r[0]=='vf':
        q={'id':'v%02d'%(len(V)+1),'v':r[2]=='V','es':{'q':r[1],'d':r[3]}}
        if c:assert c[0]=='vf' and c[2]==r[2],c;q['ca']={'q':c[1],'d':c[3]}
        V.append(q)
    elif r[0]=='ma':
        q={'id':'m%02d'%(len(M)+1),'es':{'q':r[1]}}
        if c:assert c[0]=='ma',c;q['ca']={'q':c[1]}
        M.append(q)
    else:
        a,t=r[3].split(';'),r[4].split(';');assert len(a)==3 and len(t)==3 and r[2] not in a and r[1] not in t,r
        C.append({'id':'c%02d'%(len(C)+1),'ti':r[1],'ar':r[2],'xa':a,'xt':t})
json.dump({'preguntas':Q,'verdadero_falso':V,'mayoria':M,'canciones':C},open(D+'/preguntas.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
open(D+'/preguntas.js','w',encoding='utf8').write('const DATOS='+json.dumps({'q':Q,'vf':V,'ma':M,'ca':C},ensure_ascii=False,separators=(',',':'))+';\n')
G={}
for L in ('es','ca'):
    g={}
    for r in filas('guion_%s.txt'%L):g.setdefault(r[0],[]).append(r[1])
    if g:G[L]=g
if 'ca' in G:assert set(G['ca'])==set(G['es']),set(G['ca'])^set(G['es'])
open(D+'/guion.js','w',encoding='utf8').write('const GUION='+json.dumps(G,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(Q),'preguntas',len(V),'vf',len(M),'mayoría',len(C),'canciones',{k:sum(map(len,v.values())) for k,v in G.items()},'frases')
