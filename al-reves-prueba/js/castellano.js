/* Contenido de la versión nueva: solo castellano, sin ronda de canciones y con tres temas más. Va entre los datos y el motor. */
delete TXT.ca;delete GUION.ca;
Object.assign(TXT.es.t,{cin:'Cine',ser:'Series y tele',nat:'Ciencia y naturaleza',his:'Historia',art:'Arte y libros',tec:'Tecnología e inventos',jov:'Para peques',jue:'Juegos y pantallas'});
Object.assign(TXT.es,{dificil:'Difícil',directo:'En directo',concursante:'Concursante {a} de {b}',tercero:'Tercer puesto',segundo:'Segundo puesto',primero:'¡Gana el concurso!'});
// lo que todavía no tiene voz no se dice: FALTAN lo escribe pruebas/concurso/nueva/faltan.py
if(typeof FALTAN!=='undefined'&&FALTAN.length){const f=new Set(FALTAN);DATOS.q=DATOS.q.filter(q=>!f.has(q.id));DATOS.vf=DATOS.vf.filter(q=>!f.has(q.id));DATOS.ma=DATOS.ma.filter(q=>!f.has(q.id))}

TXT.es.rr.final='Con hasta 3 fallos se llega a la meta. Gana quien más acierta y, si hay empate, el más rápido.';
Object.assign(TXT.es.r,{elige:'Manda el último'});Object.assign(TXT.es.rr,{elige:'En cada pregunta, elige el tema quien va perdiendo.',temas:'Se vota el tema de cada pregunta y gana la mayoría.'});
Object.assign(TXT.es,{melige:'Vas en último lugar: elige tema'});
