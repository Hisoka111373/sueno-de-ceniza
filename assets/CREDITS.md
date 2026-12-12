# Créditos de los recursos incluidos

Todos los recursos de esta carpeta son de dominio público (**CC0 1.0**); no exigen atribución, pero se agradece.

## Audio
- **Kenney** (www.kenney.nl) — *RPG Audio* (pasos, puerta, monedas, tela, cuchillo) e *Interface Sounds* (clic, rollover). CC0.
  Obtenidos del espejo `iwenzhou/kenney` en GitHub.
- **SFX Kit 1.0.0** por wyzowl (github.com/wyzowl/sfx-kit) — silbidos, impactos, golpes de cine, truenos, estruendos y apariciones. CC0.

Los sonidos se recortaron, se pasaron a mono y se comprimieron a Opus (`.ogg`) para que el juego pese poco.

## Efectos visuales
- **Kenney** — *Particle Pack* (slash, spark, magic, star, smoke, flare, light, circle, muzzle, flame). CC0.
  Obtenido del espejo `shorepine/kenney` en GitHub. Redimensionado a 128 px como máximo.

## Arte pixel-art (Ecos de otro sueño)
- **Kenney** — *Pixel Platformer* (tiles de suelo, tablones, púas y personajes/enemigos de 24 px). CC0. Obtenido del espejo `shorepine/kenney`.

## Sonidos retro
- **Kenney** — *Digital Audio* (phaseJump, powerUp, pepSound, lowDown, zapTwoTone, laser, phaserDown, threeTone) y *Jingles* (HIT03). CC0. Obtenido del espejo `iwenzhou/kenney`.

Para regenerar `src/samples.js` tras cambiar archivos: `node tools/pack-assets.js && node tools/build.js`.
