# Sueño de Ceniza

Un **Metroidvania original** para el navegador, inspirado en la atmósfera y las mecánicas de Hollow Knight. No usa arte, música ni código de Hollow Knight: todo el dibujo, el sonido y los niveles se generan por código (Canvas 2D + WebAudio), sin dependencias externas.

> Aviso: es un homenaje independiente y no oficial. Todo el contenido es original. Esta versión **0.12** une la expansión 0.4 con la capa gráfica nueva: 119 salas, 49 armas, 19 hechizos, 56 arquetipos de jefe, 32 tipos de enemigo, 150 entradas de lore, 18 máscaras de poder, 20 salas nuevas con jefe, tres aldeas con tiendas y el **Acto V: Las Tierras de Senisa**, con el jefe final **SENISA** (3 fases e IA que aprende de ti). Versión actual: **0.12** (incluye la región pixel-art "Ecos de otro sueño").

## Jugar

[Jugar en GitHub Pages](https://Hisoka111373.github.io/sueno-de-ceniza/)

Abre `index.html` en cualquier navegador moderno. La versión `v0.9` está empaquetada en `juego/index.html` (un solo archivo, sin dependencias), en la carpeta `apk/` (APK y build web listos para llevar) y en el APK `juego/SuenoDeCeniza-v0.9.apk`. Los zips y los APK de versiones anteriores siguen disponibles como archivos históricos: `juego-v0.1.zip`, `juego-v0.2.zip` y `juego/SuenoDeCeniza-v0.1.apk`.

Para servirla localmente:

```bash
cd juego
python3 -m http.server 8000
# http://localhost:8000
```

El progreso se guarda en `localStorage` del navegador. Compatible con mando (Gamepad API) y con controles táctiles en pantalla en móviles/tablets.

### Android

El APK `juego/SuenoDeCeniza-v0.9.apk` es un WebView firmado en modo debug: se instala con «Orígenes desconocidos» y no necesita Google Play. El proyecto mínimo para reconstruirlo está en `android/`, con Gradle 7.5, AGP 7.4.2 y SDK 33. El proyecto ya apunta a la versión 0.9 (`versionCode 9`); desde la raíz:

```bash
node tools/build.js
cp juego/index.html android/app/src/main/assets/index.html
ANDROID_HOME=/ruta/al/sdk /ruta/a/gradle-7.5/bin/gradle -p android assembleDebug
cp android/app/build/outputs/apk/debug/app-debug.apk juego/SuenoDeCeniza-v0.9.apk
cp android/app/build/outputs/apk/debug/app-debug.apk apk/SuenoDeCeniza-v0.4.apk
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
- **Códex:** capítulos de la historia y 86 entradas de lore que se desbloquean al explorar.

## Sistemas incluidos

- **Exploración entrelazada:** 59 salas: las 11 originales (ampliadas al doble de longitud), 15 cámaras del vacío, 6 del Alba, 5 de la Pesadilla, 4 de la Cripta del Alba Rota, 4 santuarios elementales y 14 cámaras ocultas. Las alas nuevas añaden tramos verticales, fosos, plataformas móviles, pinchos, dardos, salas de espejos y descensos de una sola salida. Puertas que exigen habilidades o jefes vencidos; bancos en cada tramo y pistas en los letreros.
- **Personaje completo:** cuerpo articulado con capa, máscara, cuernos, brazos, piernas y pies; animaciones de carrera, salto, caída, esprint, ataque, curación y parry inspiradas en la lectura de Hollow Knight, con polvo en cada zancada y al aterrizar.
- **Movimiento:** salto variable, coyote time, buffer de salto, doble salto, salto de pared, esprint en ocho direcciones, pogo y cancelación de caída.
- **Combate:** 40 armas repartidas en 15 clases (cuerpo a cuerpo, cuchillo, espada, hacha, lanza, arco, magia, martillo, hoz, puño, látigo, arrojadiza, escudo, garra y especial), con daño, alcance, velocidad, coste de alma, perforación, homing, disparo radial, robo de alma y pogo propios. Cada 3 golpes se ejecuta un ataque pesado; el parry devuelve proyectiles, aturde enemigos y cancela ataques de jefe.
- **Hechizos:** 19 hechizos originales (espíritu, llama, rayo, escudo, parpadeo, lluvia, vendaval, ancla, meteoro, sangre, eco, aurora, erupción, marea, terremoto, ciclón, eclipse, gravedad y amanecer), curación y 3 huecos de franjas. Con el alma alta los hechizos se potencian: más daño, proyectiles, duración y área.
- **Progresión:** 3 habilidades, máscaras y vasos de alma, geo y tienda paginada con armas y hechizos. La franja Corazón amplía el límite de vida.
- **Jefes:** 34 jefes (31 arquetipos): 3 originales, 15 de las cámaras, 6 del Alba, 4 elementales, 4 de la Pesadilla y la Aurora del Alba Rota, con 24 patrones de ataque y hasta 3 fases. Los jefes conceden armas, hechizos y lore; los de la Pesadilla cierran su propio final y la Aurora es contenido opcional de pospartida.
- **Enemigos:** dieciocho tipos con IA distinta (caminante, saltador, volador, escupidor, wisp, centinela, acechador, bruto, oráculo, sacerdote, tejedor, espectro, cazador, serpiente, gólem, caballero hueco, sirena de cristal y zarza), con telegrafías, puntería predictiva, control de bordes, embestidas, proyectiles ácidos y golpes sísmicos. Tienen vida, daño, alma y geo configurables, **variantes de élite** con más vida, armadura y recompensa, y las sombras del jugador.
- **Bancos y sombras:** guarda, cura y decide dónde renacer. Al morir, tu sombra guarda tu geo y hay que derrotarla.
- **Secretos:** paredes interactuables que abren 14 cámaras ocultas con armas, hechizos, geo, máscaras, uñas y franjas; las alas elementales y la Pesadilla esconden cámaras extra tras sus muros.
- **Interfaz:** HUD con arma equipada, medidor de hechizo, combo, escudo activo, contador de élites, mapa adaptable, menús completos, diálogos, tienda paginada, barra de jefe con fases, título, muerte y cuatro finales (vacío, verdadero, alba y pesadilla). Una capa de posprocesado añade luces dinámicas, haces de luz, viñeta, grano de película, tinte por zona, latido con poca vida y cartel de entrada a cada sala.
- **Audio y ambiente:** música procedural por capas para 22 zonas (arpegios, pads, bajo, melodía, percusión y eco), ambiente propio de cada bioma (bosque, agua, cueva, fuego, viento, tormenta, vacío y pesadilla), más de 40 efectos sintetizados, pasos y aterrizajes, latido con poca vida y fanfarria de victoria. Texturas procedurales sin costuras de piedra, musgo, metal, hielo, madera, lava, agua, tierra y nubes generadas por Canvas, y fondos parallax animados con motas, esporas, ascuas, burbujas, lluvia, ceniza y haces de luz.
- **Naturaleza procedural:** un módulo independiente dibuja bosques con parallax, árboles de ocho siluetas, ríos con destellos, cascadas, doseles, helechos, flores, setas, rocas, corales, cristales, raíces, lianas, luciérnagas, hojas y esporas. Cada una de las 20 zonas tiene su bioma, su paleta y su fauna ambiental; el agua ondulada, las cáusticas y la espuma se aplican también a los lagos y al Pozo de las Mareas.

## Recorrido

Campaña principal: `Santuario → Sendero Verde → Fuente Sumergida → Cruce de Raíces → Cima Ventosa → Archivo → Niebla → Cripta → Minas → Fortaleza → Trono`.

Tras derrotar a El Vacío se abre el **Acto II**: quince cámaras y quince jefes, desde `El Carcelero` hasta `Nihil, el Último Eco`. Cada jefe concede un arma y los secretos esconden las cinco armas restantes. Al vencer a Nihil se abre el **Acto III**: seis pruebas del Alba, desde `La Semilla Gris` hasta `El Sol Mentiroso`, que conceden hechizos, armas mágicas y el **final del alba**.

Cuatro alas elementales opcionales cuelgan de las regiones principales: `Horno de la Caldera` (desde Minas), `Pozo de las Mareas` (desde la Fuente), `Raíz de la Montaña` (desde el Sendero Verde) y `Jardín de los Vientos` (desde la Cima). Cada una tiene su clima, sus trampas, un jefe propio (`Ignis`, `Marea`, `Coloso` y `Serafín`) y recompensas elementales.

La Cámara XV también guarda una puerta en el techo que solo se abre con Nihil derrotado. Detrás espera la **cadena de la Pesadilla**: `El Umbral`, `Galería de Espejos`, `Pozo de Nombres`, `Jardín Marchito` y `Corazón de Ceniza`, con cinco jefes nuevos (`El Vigía del Abismo`, `El Devorador de Nombres`, `La Reina de los Ecos`, `El Titán de Ceniza` y `El Durmiente de Ceniza`) y el **final que nadie soñó**.

El esprint está en el Sendero, el doble salto en el Cruce y el salto de pared en la Fuente. Cada región principal continúa tras su borde derecho en un ala nueva con trampas, plataformas móviles y un banco. Además de las cámaras ocultas de las alas, la Pesadilla esconde cuatro más: `Grieta del Umbral`, `Tras el Espejo Roto`, `Raíz del Jardín Marchito` y `Última Promesa`.

Tras vencer al Durmiente, la Cámara XV abre una puerta lateral hacia la **Cripta del Alba Rota**, una rama opcional de cuatro galerías (`El Reloj Detenido`, `Jardín de Cristal`, `El Coro Roto` y `El Corazón del Alba`) poblada por caballeros huecos, sirenas de cristal, zarzas y enemigos de élite. Al final espera **La Aurora que no Llegó**, un superboss de tres fases que entrega el `Filo de la aurora` y el hechizo `Amanecer prestado` sin sustituir ninguno de los cuatro finales.

## Verificación

```bash
node --check src/*.js tools/*.js
node tools/smoke.js
node tools/build.js
SC_SMOKE_INLINE=juego/index.html node tools/smoke.js
unzip -t juego-v0.9.zip
```

El smoke test simula teclado, guardado en 3 ranuras, opciones, tienda paginada, diálogos, armas, 19 hechizos, parry, secretos, plataformas móviles, trampas, jefes, muerte, renacimiento, los cuatro finales, las alas elementales, la cadena de la Pesadilla, la Cripta del Alba Rota y las 86 salas con un canvas y `localStorage` falsos. La segunda pasada ejecuta el mismo test sobre los módulos incrustados en `juego/index.html`.

## Licencia

MIT. Hecho con JavaScript puro, sin assets externos ni frameworks.


## Créditos de audio e imágenes

Incluye sonidos y partículas de dominio público (CC0) de Kenney (kenney.nl) y de SFX Kit (wyzowl). Detalles en `assets/CREDITS.md`.
