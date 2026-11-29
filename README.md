# Sueño de Ceniza

Un **Metroidvania original** para el navegador, inspirado en la atmósfera y las mecánicas de Hollow Knight. No usa arte, música ni código de Hollow Knight: todo el dibujo, el sonido y los niveles se generan por código (Canvas 2D + WebAudio), sin dependencias externas.

> Aviso: es un homenaje independiente y no oficial. Recrear el contenido completo de Hollow Knight (40+ horas, decenas de jefes, arte y banda sonora originales) requiere un equipo y años de trabajo. Este proyecto es un juego **completo y jugable** con los sistemas esenciales del género y una campaña de principio a fin.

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
| Esprintar (requiere habilidad) | `K` / `Shift` | B / RT |
| Espíritu vengativo | `L` / `C` | Y |
| Curar | `H` / `V` | RB |
| Interactuar (banco, letreros, tienda) | `E` / `Enter` | LB |
| Mapa / pausa | `M` / `Esc` | Select / Start |
| Silenciar | `O` | — |

## Sistemas incluidas

- **Exploración entrelazada:** 11 salas en 6 zonas, con atajos, bucles y puertas que exigen habilidades o jefes vencidos.
- **Movimiento:** salto variable, coyote time, buffer de salto, doble salto, salto de pared, esprint, pogo y cancelación de caída.
- **Combate:** uña con 3 niveles de daño, ataques alto/bajo, Espíritu vengativo, curación con alma, knockback, hit-stop y sacudida de cámara.
- **Progresión:** 3 habilidades, 4 hechizos equipables (3 huecos), máscaras y vasos de alma, geo y tienda con 6 objetos.
- **Jefes:** Guardián de la Niebla, Velador Marchito y El Vacío, con fases y patrones propios.
- **Enemigos:** cuatro tipos con IA distinta (caminante, saltador, volador, escupidor) y sombras del jugador.
- **Bancos y sombras:** guarda, cura y decide dónde renacer. Al morir, tu sombra guarda tu geo y hay que derrotarla.
- **Interfaz:** HUD, mapa de salas descubiertas, menú de pausa con inventario/hechizos/controles, diálogos, tienda, barra de jefe, pantallas de título, muerte y final.
- **Audio y ambiente:** música procedural por zona, efectos sintetizados, partículas, parallax y niebla por sala.

## Recorrido

`Santuario → Sendero Verde → Fuente Sumergida → Cruce de Raíces → Cima Ventosa → Archivo → Niebla → Cripta → Minas → Fortaleza → Trono`

El esprint está en el Sendero, el doble salto en el Cruce y el salto de pared en la Fuente. Cada una abre caminos distintos; los jefes abren las puertas de las Minas y del Trono.

## Verificación

```bash
node --check src/*.js
node tools/smoke.js
```

El smoke test simula teclado, guarda, tienda, diálogos, muerte, renacimiento, los 11 cuartos y los jefes con un canvas y `localStorage` falsos.

## Licencia

MIT. Hecho con JavaScript puro, sin assets externos ni frameworks.
