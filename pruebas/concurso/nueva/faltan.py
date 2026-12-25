"""Apunta en datos/nueva/faltan.js las frases que aún no tienen mp3 en voz2/es."""
import sys,os
A=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,A+'/..')
import voz2,json
h=set(f[:-4] for f in os.listdir(voz2.R+'/voz2/es'));f=[k for k,_,_ in voz2.lista('es') if k not in h]
open(voz2.R+'/datos/nueva/faltan.js','w').write('const FALTAN='+json.dumps(f)+';\n');print('faltan',len(f))
