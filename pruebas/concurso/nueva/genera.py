"""Datos de la versión nueva (solo castellano): al-reves-prueba/datos/nueva/{preguntas,guion}.js. Uso: python3 genera.py"""
import json,os
A=os.path.dirname(os.path.abspath(__file__));D=os.path.join(A,'../../../al-reves-prueba/datos/nueva');os.makedirs(D,exist_ok=True)
fil=lambda f:[l.rstrip('\n').split('|') for l in open(os.path.join(A,f),encoding='utf8') if l.strip() and l[0]!='#']
Q=[];vis=set()
for i,r in enumerate(fil('../preguntas.txt')+fil('preguntas_mas.txt')):
    assert len(r)>=7 and len(set(r[3:7]))==4 and r[2] not in vis,r;vis.add(r[2])
    Q.append({'id':'q%03d'%(i+1),'t':r[0],'n':int(r[1]),'c':0,'es':{'q':r[2],'o':r[3:7],'d':r[7] if len(r)>7 else ''}})
V=[];M=[]
for r in fil('../otras.txt')+fil('otras_mas.txt'):
    if r[0]=='vf':V.append({'id':'v%02d'%(len(V)+1),'v':r[2]=='V','es':{'q':r[1],'d':r[3]}})
    elif r[0]=='ma':M.append({'id':'m%02d'%(len(M)+1),'es':{'q':r[1]}})
G={}
for k,t in fil('guion.txt'):G.setdefault(k,[]).append(t)
j=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
open(D+'/preguntas.js','w',encoding='utf8').write('const DATOS='+j({'q':Q,'vf':V,'ma':M,'ca':[]})+';\n')
open(D+'/guion.js','w',encoding='utf8').write('const GUION='+j({'es':G})+';\n')
print(len(Q),'preguntas',{n:sum(q['n']==n for q in Q) for n in (1,2,3)},len(V),'vf',len(M),'mayoría',sum(map(len,G.values())),'frases')
