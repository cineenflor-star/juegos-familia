/* Contenido de la versión nueva: solo castellano, sin ronda de canciones y con tres temas más. Va entre los datos y el motor. */
delete TXT.ca;delete GUION.ca;
Object.assign(TXT.es.t,{cin:'Cine',ser:'Series y tele',nat:'Ciencia y naturaleza',his:'Historia',art:'Arte y libros',tec:'Tecnología e inventos'});
Object.assign(TXT.es,{dificil:'Difícil',directo:'En directo',concursante:'Concursante {a} de {b}',tercero:'Tercer puesto',segundo:'Segundo puesto',primero:'¡Gana el concurso!'});
// lo que todavía no tiene voz no se dice: FALTAN lo escribe pruebas/concurso/nueva/faltan.py
if(typeof FALTAN!=='undefined'&&FALTAN.length){const f=new Set(FALTAN);DATOS.q=DATOS.q.filter(q=>!f.has(q.id));DATOS.vf=DATOS.vf.filter(q=>!f.has(q.id));DATOS.ma=DATOS.ma.filter(q=>!f.has(q.id))}

TXT.es.rr.final='Con hasta 3 fallos se llega a la meta. Gana quien más acierta y, si hay empate, el más rápido.';
