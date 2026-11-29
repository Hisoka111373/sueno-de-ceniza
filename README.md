# Sueño de Ceniza

Un **Metroidvania original** para el navegador, inspirado en la atmósfera y las mecánicas de Hollow Knight. No usa arte, música ni código de Hollow Knight: todo el dibujo, el sonido y los niveles se generan por código (Canvas 2D + WebAudio), sin dependencias externas.

> Aviso: es un homenaje independiente y no oficial. Todo el contenido es original y se ha ampliado respecto a la primera versión: más salas, jefes, armas, secretos, lore y menús.

## Jugar

[Jugar en GitHub Pages](https://Hisoka111373.github.io/sueno-de-ceniza/)

Abre `index.html` en cualquier navegador moderno. También puedes servirlo localmente:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

El progreso se guarda en `localStorage` del navegador. Compatible con mando (Gamepad API).

## Controles

| Acción | Teclado | Mando |
| --- | --- | --- |
| Moverse | `A`/`D` o `←`/`→` | Stick izquierdo / cruceta |
| Saltar (mantén para saltar más) | `Espacio` / `Z` | A |
| Atacar | `J` / `X` | X |
| Ataque alto / pogo | `Arriba`+`J` / `Abajo`+`J` | — |
| Cambiar de arma | `Q` | RB |
| Esprintar (requiere habilidad) | `K` / `Shift` | B / RT |
| Espíritu vengativo | `L` / `C` | Y |
| Curar | `H` / `V` | RB |
| Interactuar (banco, letreros, tienda, secretos) | `E` / `Enter` | LB |
| Mapa / pausa | `M` / `Esc` | Select / Start |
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
- **Combate:** 21 armas repartidas en 10 clases (uña, dagas, espadas, hachas, lanzas, arcos, bastones, martillos, hoz, puños, látigo, arrojadizas, escudo y espada final), con daño, alcance, velocidad, coste de alma, perforación, robo de alma y pogo propios.
- **Hechizos:** Espíritu vengativo, curación y 5 hechizos equipables con 3 huecos.
- **Progresión:** 3 habilidades, máscaras y vasos de alma, geo y tienda ampliada con armas.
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
node --check src/*.js
node tools/smoke.js
```

El smoke test simula teclado, guardado en 3 ranuras, opciones, tienda, diálogos, armas, secretos, jefes, muerte, renacimiento y las 32 salas con un canvas y `localStorage` falsos.

## Licencia

MIT. Hecho con JavaScript puro, sin assets externos ni frameworks.
