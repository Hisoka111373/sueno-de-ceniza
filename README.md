# Sueño de Ceniza

Un **Metroidvania original** para el navegador, inspirado en la atmósfera y las mecánicas de Hollow Knight. No usa arte, música ni código de Hollow Knight: todo el dibujo, el sonido y los niveles se generan por código (Canvas 2D + WebAudio), sin dependencias externas.

> Aviso: es un homenaje independiente y no oficial. Todo el contenido es original y se ha ampliado respecto a la primera versión: más salas, jefes, armas, secretos, lore y menús. Versión actual: **0.0**.

## Jugar

[Jugar en GitHub Pages](https://Hisoka111373.github.io/sueno-de-ceniza/)

Abre `index.html` en cualquier navegador moderno. La versión `v0.0` también está empaquetada en `juego/index.html` (un solo archivo, sin dependencias) y en `juego-v0.0.zip`.

Para servirla localmente:

```bash
cd juego
python3 -m http.server 8000
# http://localhost:8000
```

El progreso se guarda en `localStorage` del navegador. Compatible con mando (Gamepad API).

## Controles

| Acción | Teclado | Mando |
| --- | --- | --- |
| Moverse | `A`/`D` o `←`/`→` | Stick izquierdo / cruceta |
| Saltar (mantén para saltar más) | `Espacio` / `Z` | A |
| Atacar (cada 3 golpes, ataques pesados) | `J` / `X` | X |
| Ataque alto / pogo | `Arriba`+`J` / `Abajo`+`J` | — |
| Parry | `F` | RT |
| Cambiar de arma | `Q` | LT |
| Cambiar de hechizo | `T` | R3 |
| Esprintar (requiere habilidad) | `K` / `Shift` | B |
| Lanzar hechizo | `L` / `C` | Y |
| Curar | `H` / `V` | RB |
| Interactuar (banco, letreros, tienda, secretos) | `E` / `Enter` | LB |
| Mapa / pausa | `M` / `Esc` | Select / Start |
| Pantalla completa | `U` | — |
| Silenciar | `O` | — |
| Borrar partida (menú de partidas) | `R` | — |

## Menús

- **Título:** continuar, nueva partida, partidas, opciones, historia/lore y controles.
- **Partidas:** 3 ranuras independientes; cada una se puede continuar, empezar o borrar.
- **Opciones:** música, efectos, sacudida de cámara, dificultad y pistas.
- **Pausa:** mapa, inventario, armas, hechizos, historia/lore, opciones y controles.
- **Códex:** capítulos de la historia y 40 entradas de lore que se desbloquean al explorar.

## Sistemas incluidos

- **Exploración entrelazada:** 32 salas: las 11 originales, 15 cámaras del vacío y 6 salas secretas. Puertas que exigen habilidades o jefes vencidos.
- **Movimiento:** salto variable, coyote time, buffer de salto, doble salto, salto de pared, esprint, pogo y cancelación de caída.
- **Combate:** 21 armas repartidas en 10 clases (uña, dagas, espadas, hachas, lanzas, arcos, bastones, martillos, hoz, puños, látigo, arrojadizas, escudo y espada final), con daño, alcance, velocidad, coste de alma, perforación, robo de alma y pogo propios. Cada 3 golpes se ejecuta un ataque pesado; el parry devuelve proyectiles, aturde enemigos y cancela ataques de jefe.
- **Hechizos:** 6 hechizos originales (espíritu, llama, rayo, escudo, parpadeo y lluvia), curación y 3 huecos de franjas.
- **Progresión:** 3 habilidades, máscaras y vasos de alma, geo y tienda ampliada con armas y hechizos.
- **Jefes:** 3 jefes originales + 15 jefes de las cámaras, con 12 patrones de ataque y hasta 3 fases. Cada cámara concede un arma nueva.
- **Enemigos:** cuatro tipos con IA distinta (caminante, saltador, volador, escupidor) y sombras del jugador.
- **Bancos y sombras:** guarda, cura y decide dónde renacer. Al morir, tu sombra guarda tu geo y hay que derrotarla.
- **Secretos:** paredes interactuables que abren salas ocultas con armas, geo, máscaras y lore.
- **Interfaz:** HUD con arma equipada, mapa adaptable, menús completos, diálogos, tienda, barra de jefe, título, muerte y dos finales.
- **Audio y ambiente:** música procedural por zona, efectos sintetizados, partículas, parallax y niebla por sala.

## Recorrido

Campaña principal: `Santuario → Sendero Verde → Fuente Sumergida → Cruce de Raíces → Cima Ventosa → Archivo → Niebla → Cripta → Minas → Fortaleza → Trono`.

Tras derrotar a El Vacío se abre el **Acto II**: quince cámaras y quince jefes, desde `El Carcelero` hasta `Nihil, el Último Eco`. Cada jefe concede un arma y los secretos esconden las cinco armas restantes. El final de Nihil desbloquea el **final verdadero**.

El esprint está en el Sendero, el doble salto en el Cruce y el salto de pared en la Fuente.

## Verificación

```bash
node --check src/*.js tools/*.js
node tools/smoke.js
node tools/build.js
SC_SMOKE_INLINE=juego/index.html node tools/smoke.js
unzip -t juego-v0.0.zip
```

El smoke test simula teclado, guardado en 3 ranuras, opciones, tienda, diálogos, armas, 6 hechizos, parry, secretos, jefes, muerte, renacimiento y las 32 salas con un canvas y `localStorage` falsos. La segunda pasada ejecuta el mismo test sobre los módulos incrustados en `juego/index.html`.

## Licencia

MIT. Hecho con JavaScript puro, sin assets externos ni frameworks.
