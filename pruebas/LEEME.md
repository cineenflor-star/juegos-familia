# Pruebas automáticas de «Regalos bajo sospecha»

- `mock.js`: servidor local que imita ntfy.sh (incluye `since` y el límite de 4 KB por mensaje). Arrancar con `ROOT=regalos-prueba node pruebas/mock.js` (puerto 8099).
- `audit2.js`: partida completa con iPad + 3 móviles; mide mensajes por minuto y comprueba que todo va cifrado.
- `recon.js`: un móvil se queda sin conexión durante una votación y debe recuperarla al volver.
- `gshot.js`, `run21.js`: capturas del móvil y de los personajes (necesitan una foto de prueba en /tmp/w/).

Usan playwright-core con Chrome.
