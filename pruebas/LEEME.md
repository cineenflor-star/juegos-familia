# Pruebas automáticas de «Regalos bajo sospecha»

- `mock.js`: servidor local que imita ntfy.sh (incluye `since` y el límite de 4 KB por mensaje). Arrancar con `ROOT=regalos-prueba node pruebas/mock.js` (puerto 8099).
- `audit2.js`: partida completa con iPad + 3 móviles; mide mensajes por minuto y comprueba que todo va cifrado.
- `recon.js`: un móvil se queda sin conexión durante una votación y debe recuperarla al volver.
- `gshot.js`, `run21.js`: capturas del móvil y de los personajes (necesitan una foto de prueba en /tmp/w/).

Usan playwright-core con Chrome.
- `broker.js` + `conexion.js mq|nt|mix`: brokers MQTT locales y prueba de unión, corte, voto y foto con la vía principal, solo con la reserva y mezclando (necesita aedes, ws y playwright).
- `extra.js`: abre una partida ya acabada y juega la ronda extra con 2 móviles, recargando el iPad a mitad (con mock.js y broker.js en marcha).
- `botones.js`: cada tipo de pregunta se contesta solo desde el móvil. Pasarla siempre antes de publicar: `audit2.js` no detecta botones del móvil rotos porque también pulsa en el iPad.
- `simula.js [partidas] [actual|propuesta] [jugadores]`: mide turnos, aperturas y robos en partidas completas al azar.
