# Sueño de Ceniza

Un **Metroidvania original** para el navegador, inspirado en la atmósfera y las mecánicas de Hollow Knight. No usa arte, música ni código de Hollow Knight: todo el dibujo, el sonido y los niveles se generan por código (Canvas 2D + WebAudio), sin dependencias externas.

> Aviso: es un homenaje independiente y no oficial. Todo el contenido es original. Esta versión amplía la campaña con el **Acto III**, las **alas elementales** y la **cadena de la Pesadilla** de la expansión 0.3, más las **cuatro regiones y siete niveles ocultos** de la 0.4: 82 salas, 43 armas, 18 hechizos, 34 arquetipos de jefe más 3 jefes originales, 92 entradas de lore y cuatro finales. Versión actual: **0.4**.

## Jugar

[Jugar en GitHub Pages](https://Hisoka111373.github.io/sueno-de-ceniza/)

Abre `index.html` en cualquier navegador moderno. La versión `v0.4` está empaquetada en `juego/index.html` (un solo archivo, sin dependencias), en `juego-v0.4.zip` (build web + documentación) y en el APK `juego/SuenoDeCeniza-v0.4.apk`. Los zips y APK anteriores siguen disponibles como archivos históricos.

Para servirla localmente:

```bash
cd juego
python3 -m http.server 8000
# http://localhost:8000
```

El progreso se guarda en `localStorage` del navegador. Compatible con mando (Gamepad API) y con controles táctiles en pantalla en móviles/tablets.

### Android

El APK `juego/SuenoDeCeniza-v0.4.apk` es un WebView que se instala con «Orígenes desconocidos». Se armó reempaquetando el APK 0.3 con el juego nuevo y **está firmado con una clave distinta**: antes de instalarlo hay que desinstalar una versión anterior (se pierde el progreso guardado). El proyecto para compilarlo está en `android/`, con Gradle 7.5, AGP 7.4.2 y SDK 33 (`versionCode 4`); desde la raíz:

```bash
node tools/build.js
cp juego/index.html android/app/src/main/assets/index.html
ANDROID_HOME=/ruta/al/sdk /ruta/a/gradle-7.5/bin/gradle -p android assembleDebug
cp android/app/build/outputs/apk/debug/app-debug.apk juego/SuenoDeCeniza-v0.4.apk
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
- **Códex:** capítulos de la historia y 82 entradas de lore que se desbloquean al explorar.

## Sistemas incluidos

- **Exploración entrelazada:** 82 salas: 20 de las regiones nuevas, 7 niveles ocultos, las 11 originales (ampliadas al doble de longitud), 15 cámaras del vacío, 6 del Alba, 5 de la Pesadilla, 4 santuarios elementales y 14 cámaras ocultas. Las alas nuevas añaden tramos verticales, fosos, plataformas móviles, pinchos, dardos, salas de espejos y descensos de una sola salida. Puertas que exigen habilidades o jefes vencidos; bancos en cada tramo y pistas en los letreros.
- **Personaje completo:** cuerpo articulado con capa, máscara, cuernos, brazos, piernas y pies; animaciones de carrera, salto, caída, esprint, ataque, curación y parry inspiradas en la lectura de Hollow Knight, con polvo en cada zancada y al aterrizar.
- **Movimiento:** salto variable, coyote time, buffer de salto, doble salto, salto de pared, esprint en ocho direcciones, pogo y cancelación de caída.
- **Combate:** 43 armas repartidas en 15 clases (cuerpo a cuerpo, cuchillo, espada, hacha, lanza, arco, magia, martillo, hoz, puño, látigo, arrojadiza, escudo, garra y especial), con daño, alcance, velocidad, coste de alma, perforación, homing, disparo radial, robo de alma y pogo propios. Cada 3 golpes se ejecuta un ataque pesado; el parry devuelve proyectiles, aturde enemigos y cancela ataques de jefe.
- **Hechizos:** 18 hechizos originales (espíritu, llama, rayo, escudo, parpadeo, lluvia, vendaval, ancla, meteoro, sangre, eco, aurora, erupción, marea, terremoto, ciclón, eclipse y gravedad), curación y 3 huecos de franjas. Con el alma alta los hechizos se potencian: más daño, proyectiles, duración y área.
- **Progresión:** 3 habilidades, máscaras y vasos de alma, geo y tienda paginada con armas y hechizos. La franja Corazón amplía el límite de vida.
- **Jefes:** 33 jefes (30 arquetipos): 3 originales, 15 de las cámaras, 6 del Alba, 4 elementales y 5 de la Pesadilla, con 24 patrones de ataque y hasta 3 fases. Los jefes conceden armas, hechizos y lore; los de la Pesadilla cierran su propio final.
- **Enemigos:** quince tipos con IA distinta (caminante, saltador, volador, escupidor, wisp, centinela, acechador, bruto, oráculo, sacerdote, tejedor, espectro, cazador, serpiente y gólem), con telegrafías, puntería predictiva, control de bordes, embestidas, proyectiles ácidos y golpes sísmicos. Tienen vida, daño, alma y geo configurables, además de las sombras del jugador.
- **Bancos y sombras:** guarda, cura y decide dónde renacer. Al morir, tu sombra guarda tu geo y hay que derrotarla.
- **Secretos:** paredes interactuables que abren 14 cámaras ocultas con armas, hechizos, geo, máscaras, uñas y franjas; las alas elementales y la Pesadilla esconden cámaras extra tras sus muros.
- **Interfaz:** HUD con arma equipada, mapa adaptable, menús completos, diálogos, tienda paginada, barra de jefe, título, muerte y cuatro finales (vacío, verdadero, alba y pesadilla).
- **Audio y ambiente:** música procedural por capas para 21 zonas (arpegios, pads, bajo, melodía, percusión y eco), ambiente propio de cada bioma (bosque, agua, cueva, fuego, viento, tormenta, vacío y pesadilla), más de 40 efectos sintetizados, pasos y aterrizajes, latido con poca vida y fanfarria de victoria. Texturas procedurales sin costuras de piedra, musgo, metal, hielo, madera, lava, agua, tierra y nubes generadas por Canvas, y fondos parallax animados con motas, esporas, ascuas, burbujas, lluvia, ceniza y haces de luz.
- **Naturaleza procedural:** un módulo independiente dibuja bosques con parallax, árboles de ocho siluetas, ríos con destellos, cascadas, doseles, helechos, flores, setas, rocas, corales, cristales, raíces, lianas, luciérnagas, hojas y esporas. Cada una de las 19 zonas tiene su bioma, su paleta y su fauna ambiental; el agua ondulada, las cáusticas y la espuma se aplican también a los lagos y al Pozo de las Mareas.

## Recorrido

Campaña principal: `Santuario → Sendero Verde → Fuente Sumergida → Cruce de Raíces → Cima Ventosa → Archivo → Niebla → Cripta → Minas → Fortaleza → Trono`.

Tras derrotar a El Vacío se abre el **Acto II**: quince cámaras y quince jefes, desde `El Carcelero` hasta `Nihil, el Último Eco`. Cada jefe concede un arma y los secretos esconden las cinco armas restantes. Al vencer a Nihil se abre el **Acto III**: seis pruebas del Alba, desde `La Semilla Gris` hasta `El Sol Mentiroso`, que conceden hechizos, armas mágicas y el **final del alba**.

Cuatro alas elementales opcionales cuelgan de las regiones principales: `Horno de la Caldera` (desde Minas), `Pozo de las Mareas` (desde la Fuente), `Raíz de la Montaña` (desde el Sendero Verde) y `Jardín de los Vientos` (desde la Cima). Cada una tiene su clima, sus trampas, un jefe propio (`Ignis`, `Marea`, `Coloso` y `Serafín`) y recompensas elementales.

La Cámara XV también guarda una puerta en el techo que solo se abre con Nihil derrotado. Detrás espera la **cadena de la Pesadilla**: `El Umbral`, `Galería de Espejos`, `Pozo de Nombres`, `Jardín Marchito` y `Corazón de Ceniza`, con cinco jefes nuevos (`El Vigía del Abismo`, `El Devorador de Nombres`, `La Reina de los Ecos`, `El Titán de Ceniza` y `El Durmiente de Ceniza`) y el **final que nadie soñó**.

El esprint está en el Sendero, el doble salto en el Cruce y el salto de pared en la Fuente. Cada región principal continúa tras su borde derecho en un ala nueva con trampas, plataformas móviles y un banco. Además de las cámaras ocultas de las alas, la Pesadilla esconde cuatro más: `Grieta del Umbral`, `Tras el Espejo Roto`, `Raíz del Jardín Marchito` y `Última Promesa`.

## Regiones nuevas de la 0.4

| Región | Entrada | Requisito | Jefe |
| --- | --- | --- | --- |
| Ascuas | Horno de la Caldera, salida derecha | Ninguno | Fénix de Escoria |
| Glaciar | Cima Ventosa, salida izquierda | Ninguno | El Invierno que Anda |
| Abismo | Cripta de Ecos, salida izquierda | Doble salto | La Linterna Abisal |
| Relojería | Santuario Olvidado, salida izquierda | Vencer al Velador | El Último Relojero |

Los siete niveles ocultos se abren interactuando (`E`) con grietas en las paredes.

## Verificación

```bash
node --check src/*.js tools/*.js
node tools/smoke.js
node tools/build.js
SC_SMOKE_INLINE=juego/index.html node tools/smoke.js
node tools/reach.js          # alcanzabilidad de las salas nuevas
unzip -t juego-v0.4.zip
```

El smoke test simula teclado, guardado en 3 ranuras, opciones, tienda paginada, diálogos, armas, 18 hechizos, parry, secretos, plataformas móviles, trampas, jefes, muerte, renacimiento, los cuatro finales, las alas elementales, la cadena de la Pesadilla y las 82 salas con un canvas y `localStorage` falsos. La segunda pasada ejecuta el mismo test sobre los módulos incrustados en `juego/index.html`.

## Licencia

MIT. Hecho con JavaScript puro, sin assets externos ni frameworks.
