"""Datos de la versión nueva (solo castellano): al-reves-prueba/datos/nueva/{preguntas,guion}.js. Uso: python3 genera.py"""
import json,os
A=os.path.dirname(os.path.abspath(__file__));D=os.path.join(A,'../../../al-reves-prueba/datos/nueva');os.makedirs(D,exist_ok=True)
fil=lambda f:[l.rstrip('\n').split('|') for l in open(os.path.join(A,f),encoding='utf8') if l.strip() and l[0]!='#']
Q=[];vis=set()
# los ficheros van siempre en este orden: el número de cada pregunta es el nombre de su grabación
FUE=[('../preguntas.txt',{1:1,2:1,3:2}),('preguntas_mas.txt',{1:1,2:2,3:2}),('../extra/preguntas.txt',{1:1,2:1,3:2}),('../extra/ninos.txt',{1:1,2:1,3:2}),('../extra/mayores.txt',{1:1,2:2,3:3})]
NIV=[(int(l[0]),l[2:].strip()) for l in open(os.path.join(A,'niveles.txt'),encoding='utf8') if l.strip() and l[0]!='#'];usa=set()
for f,regla in FUE:
    for r in fil(f):
        assert len(r)>=7 and len(set(r[3:7]))==4 and r[2] not in vis,r;vis.add(r[2])
        t,n=r[0],int(r[1])
        if t=='jov' and n==3 and 'extra/preguntas' in f:t='jue'
        n=regla[n]
        for k,(v,x) in enumerate(NIV):
            if x in r[2] and t!='jov':n=v;usa.add(k)
        Q.append({'id':'q%03d'%(len(Q)+1),'t':t,'n':n,'c':0,'es':{'q':r[2],'o':r[3:7],'d':r[7] if len(r)>7 else ''}})
print('niveles sin pregunta:',[x for k,(v,x) in enumerate(NIV) if k not in usa])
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
