# Sueño de Ceniza

Un **Metroidvania original** para el navegador, inspirado en la atmósfera y las mecánicas de Hollow Knight. No usa arte, música ni código de Hollow Knight: todo el dibujo, el sonido y los niveles se generan por código (Canvas 2D + WebAudio), sin dependencias externas.

> Aviso: es un homenaje independiente y no oficial. Todo el contenido es original. Esta versión amplía la campaña con el **Acto III** y la **expansión 0.2**: 42 salas, 30 armas, 12 hechizos, 24 jefes, 7 tipos de enemigo, 60 entradas de lore y tres finales. Versión actual: **0.2**.

## Jugar

[Jugar en GitHub Pages](https://Hisoka111373.github.io/sueno-de-ceniza/)

Abre `index.html` en cualquier navegador moderno. La versión `v0.2` está empaquetada en `juego/index.html` (un solo archivo, sin dependencias) y en `juego-v0.2.zip` (build web + documentación). El zip y el APK de `v0.1` siguen disponibles como archivos históricos: `juego-v0.1.zip` y `juego/SuenoDeCeniza-v0.1.apk`.

Para servirla localmente:

```bash
cd juego
python3 -m http.server 8000
# http://localhost:8000
```

El progreso se guarda en `localStorage` del navegador. Compatible con mando (Gamepad API) y con controles táctiles en pantalla en móviles/tablets.

### Android

El APK `juego/SuenoDeCeniza-v0.1.apk` es un WebView firmado en modo debug: se instala con «Orígenes desconocidos» y no necesita Google Play. El proyecto mínimo para reconstruirlo está en `android/`, con Gradle 7.5, AGP 7.4.2 y SDK 33. El proyecto ya apunta a la versión 0.2; desde la raíz:

```bash
node tools/build.js
cp juego/index.html android/app/src/main/assets/index.html
ANDROID_HOME=/ruta/al/sdk /ruta/a/gradle-7.5/bin/gradle -p android assembleDebug
cp android/app/build/outputs/apk/debug/app-debug.apk juego/SuenoDeCeniza-v0.2.apk
```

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
| Controles táctiles | D-pad + botones en pantalla | — |

## Menús

- **Título:** continuar, nueva partida, partidas, opciones, historia/lore y controles.
- **Partidas:** 3 ranuras independientes; cada una se puede continuar, empezar o borrar.
- **Opciones:** música, efectos, sacudida de cámara, dificultad y pistas.
- **Pausa:** mapa, inventario, armas, hechizos, historia/lore, opciones y controles.
- **Códex:** capítulos de la historia y 60 entradas de lore que se desbloquean al explorar.

## Sistemas incluidos

- **Exploración entrelazada:** 42 salas: las 11 originales (ampliadas al doble de longitud), 15 cámaras del vacío, 10 secretos y 6 del Alba. Las alas nuevas añaden tramos verticales, fosos, plataformas móviles, pinchos y dardos; hay cuatro cámaras ocultas nuevas con recompensas. Puertas que exigen habilidades o jefes vencidos; bancos en cada tramo y pistas en los letreros.
- **Personaje completo:** cuerpo articulado con capa, máscara, cuernos, brazos, piernas y pies; animaciones de carrera, salto, caída, esprint, ataque, curación y parry inspiradas en la lectura de Hollow Knight, con polvo en cada zancada y al aterrizar.
- **Movimiento:** salto variable, coyote time, buffer de salto, doble salto, salto de pared, esprint en ocho direcciones, pogo y cancelación de caída.
- **Combate:** 30 armas repartidas en 15 clases (cuerpo a cuerpo, cuchillo, espada, hacha, lanza, arco, magia, martillo, hoz, puño, látigo, arrojadiza, escudo, garra y especial), con daño, alcance, velocidad, coste de alma, perforación, homing, disparo radial, robo de alma y pogo propios. Cada 3 golpes se ejecuta un ataque pesado; el parry devuelve proyectiles, aturde enemigos y cancela ataques de jefe.
- **Hechizos:** 12 hechizos originales (espíritu, llama, rayo, escudo, parpadeo, lluvia, vendaval, ancla, meteoro, sangre, eco y aurora), curación y 3 huecos de franjas. Con el alma alta los hechizos se potencian: más daño, proyectiles, duración y área.
- **Progresión:** 3 habilidades, máscaras y vasos de alma, geo y tienda paginada con armas y hechizos. La franja Corazón amplía el límite de vida.
- **Jefes:** 3 jefes originales + 15 de las cámaras + 6 del Alba (21 arquetipos con patrones propios), con 17 patrones de ataque y hasta 3 fases. Los jefes conceden armas y los del Alba también hechizos.
- **Enemigos:** siete tipos con IA distinta (caminante, saltador, volador, escupidor, wisp, centinela y acechador), con telegrafías, puntería predictiva, control de bordes y embestidas. Tienen vida, daño, alma y geo configurables, además de las sombras del jugador.
- **Bancos y sombras:** guarda, cura y decide dónde renacer. Al morir, tu sombra guarda tu geo y hay que derrotarla.
- **Secretos:** paredes interactuables que abren salas ocultas con armas, geo, máscaras y lore; las alas nuevas esconden cuatro cámaras extra.
- **Interfaz:** HUD con arma equipada, mapa adaptable, menús completos, diálogos, tienda paginada, barra de jefe, título, muerte y tres finales.
- **Audio y ambiente:** música procedural por zona, efectos sintetizados, partículas, texturas de piedra, musgo, metal, hielo y madera generadas por Canvas, y fondos parallax animados con motas, esporas, ascuas, burbujas, lluvia y haces de luz.

## Recorrido

Campaña principal: `Santuario → Sendero Verde → Fuente Sumergida → Cruce de Raíces → Cima Ventosa → Archivo → Niebla → Cripta → Minas → Fortaleza → Trono`.

Tras derrotar a El Vacío se abre el **Acto II**: quince cámaras y quince jefes, desde `El Carcelero` hasta `Nihil, el Último Eco`. Cada jefe concede un arma y los secretos esconden las cinco armas restantes. Al vencer a Nihil se abre el **Acto III**: seis pruebas del Alba, desde `La Semilla Gris` hasta `El Sol Mentiroso`, que conceden hechizos, armas mágicas y el **final del alba**.

El esprint está en el Sendero, el doble salto en el Cruce y el salto de pared en la Fuente. Cada región principal ahora continúa tras su borde derecho en un ala nueva con trampas, plataformas móviles y un banco; cuatro de esas alas esconden cámaras secretas adicionales (`Nido de Raíces`, `Cámara del Eco`, `Balcón del Viento` y `Bóveda Oxidada`).

## Verificación

```bash
node --check src/*.js tools/*.js
node tools/smoke.js
node tools/build.js
SC_SMOKE_INLINE=juego/index.html node tools/smoke.js
unzip -t juego-v0.2.zip
```

El smoke test simula teclado, guardado en 3 ranuras, opciones, tienda paginada, diálogos, armas, 12 hechizos, parry, secretos, plataformas móviles, trampas, jefes, muerte, renacimiento, los tres finales y las 42 salas con un canvas y `localStorage` falsos. La segunda pasada ejecuta el mismo test sobre los módulos incrustados en `juego/index.html`.

## Licencia

MIT. Hecho con JavaScript puro, sin assets externos ni frameworks.
