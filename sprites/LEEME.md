# Hojas de sprites (opcional)

Pon aquí un PNG por personaje y regístralo en `SC.SPRITE_CONFIG` (en `src/sprites.js`), luego ejecuta `node tools/build.js`.
Si el PNG no existe, el juego usa el dibujo por código de siempre.

- Filas = animaciones: `idle`, `run`, `attack`. Columnas = cuadros. Todos los cuadros del mismo tamaño (`fw` x `fh`), fondo transparente.
- El personaje debe mirar a la **derecha**; el juego lo voltea solo.
- La clave es el tipo de enemigo o jefe (por ejemplo `senisa`).
- Cuando el PNG se usa dentro del APK, cópialo también a `android/app/src/main/assets/sprites/`.

Ejemplo:

    senisa: { src: 'sprites/senisa.png', fw: 128, fh: 128, scale: 1, ax: 0.5, ay: 0.5,
      anims: { idle: { row: 0, frames: 8, fps: 10 }, run: { row: 1, frames: 8, fps: 14 }, attack: { row: 2, frames: 10, fps: 16 } } }
