import json,glob,os,re,html
from collections import defaultdict
from PIL import Image,ImageOps,ImageDraw
R='/home/user/juegos-familia/al-reves-prueba/';os.makedirs(R+'fotos',exist_ok=True)
G={}
for d in('a','m','m2','p'):
    g=defaultdict(list)
    for f in sorted(glob.glob(f'/tmp/{d}/*.jpg')): g[os.path.basename(f).rsplit('_',1)[0]].append(f)
    G[d]=g
M={}
for d in('a','m','m2'):
    for k,c in json.load(open(f'/tmp/{d}/meta.json')): M[c['id']]=c
T=dict(a='¿Qué animal es?',m='¿Qué lugar es?',c='¿Cómo se llama este cuadro?')
F=defaultdict(list);cr={};tot=0;sh=[]
for l in open('/tmp/w/tabla.txt'):
    p=l.rstrip('\n').split('|');cat,src,i,n=p[:4];r=p[4:];asp=None
    if re.fullmatch(r'\d?\.\d+',r[-1]): asp=float(r.pop())
    q=r.pop(0) if r[0].startswith('¿') else T[cat[0]]
    assert len(r)==4 and len(set(r))==4,(n,r)
    d,k=src.split('/');f=G[d][k.rstrip('_')][int(i)]
    im=ImageOps.exif_transpose(Image.open(f)).convert('RGB')
    if asp: im=im.resize((round(im.height*asp),im.height) if asp>1 else (im.width,round(im.width/asp)),Image.LANCZOS)
    w,h=im.size
    if cat[0]!='c':
        if w/h>1.6: x=(w-1.6*h)/2;im=im.crop((int(x),0,int(w-x),h))
        elif w/h<.8: y=(h-w/.8);im=im.crop((0,int(y*.35),w,int(h-y*.65)))
    im.thumbnail((720,440),Image.LANCZOS)
    o=R+f'fotos/{n}.webp'
    if n not in cr:
        im.save(o,quality=78,method=6);tot+=os.path.getsize(o);sh.append((n,im,cat))
        cr[n]=(r[0],M.get(f[-20:-4]),cat)
    F[cat].append('|'.join([n,q]+r))
print({k:len(v) for k,v in F.items()},tot//1024,'KB')
js="/* Preguntas con fotos reales de «Ojo y oreja»: archivo, pregunta, respuesta buena y tres malas.\n   a animales, m lugares, c cuadros; 1 fáciles (también para niños), 2 difíciles. Las fotos están en fotos/ y sus autores en fotos/CREDITOS.md. */\nwindow.FOTOS="+json.dumps(F,ensure_ascii=False,indent=1)+";\n"
open(R+'js/fotos.js','w').write(js)
L=['# Créditos de las fotos','','Todas las fotos se han recortado, reducido y convertido a WebP; en el juego se muestran primero pixeladas.','','## Animales y lugares','']
for n,(a,c,cat) in cr.items():
    if c:
        li=re.sub(r'\s+',' ',c['lic']);li='CC BY 2.0 (https://creativecommons.org/licenses/by/2.0/)' if li=='https://creativecommons.org/licenses/by/2.0/' else li
        L.append(f"- `{n}.webp`, {a}: «{html.unescape(c['title']).replace('File:','')}», de {re.sub(r'\s+',' ',html.unescape(c['author'])).strip() or 'autor indicado en la página'}. {li}. {c['url']}")
L+=['','## Cuadros','','Obras en dominio público. Reproducciones tomadas de los conjuntos WikiArt de Hugging Face (Artificio/WikiArt_Full y asahi417/wikiart-all).','']+[f'- `{n}.webp`' for n,(a,c,cat) in cr.items() if not c]
open(R+'fotos/CREDITOS.md','w').write('\n'.join(L)+'\n')
from collections import Counter
print(Counter(re.sub(r'\(.*','',c['lic'])[:40] for _,c,_ in cr.values() if c))
W=230
for s in range(0,len(sh),48):
    S=Image.new('RGB',(8*W,6*165),'white');q=ImageDraw.Draw(S)
    for j,(n,im,c) in enumerate(sh[s:s+48]):
        t=im.copy();t.thumbnail((W-4,145));S.paste(t,(j%8*W,j//8*165+14));q.text((j%8*W,j//8*165),c+' '+n,fill='red')
    S.save(f'/tmp/w/F{s//48}.jpg',quality=85)
