# Registro de cambios

## 0.12 — Ecos de otro sueño (arte pixel-art CC0)

- **Nueva región a mitad de juego, "Ecos de otro sueño"**: 4 salas (`ecos1`–`ecos4`) con arte pixel-art CC0 de Kenney (*Pixel Platformer*): suelo y plataformas de bloques, tablones, púas, enemigos con hojas de sprites animadas (rastreador, saltador, volador, escupidor, caja y erizo) y un jefe nuevo, **El Centinela de Píxeles** (3 fases), que da el arma **Espada de eco**. Fondo nocturno de bloques (cielo, estrellas, nubes y colinas escalonadas).
- Entrada: una grieta en la sala **Archivo** (tecla E, junto al borde derecho). Hay banco en la entrada, en la tercera sala y en la sala del jefe, y 4 fragmentos de lore nuevos.
- **Sonidos retro CC0** (Kenney Digital y Jingles) que sustituyen a los habituales solo dentro de esa zona: salto, monedas, alma, curación, banco, hechizo, parpadeo, daño y victoria sobre jefe.
- Motor: los enemigos aceptan un `look` (hoja de sprites distinta de su IA), las hojas aceptan `pixel: true` (sin suavizado) e imágenes incrustadas.
- Créditos en `assets/CREDITS.md`.

## 0.11 — Sonido y efectos de golpe

- **29 sonidos reales (CC0)** mezclados con el sonido por código: pasos, puerta, monedas, espada, impactos, golpes de jefe, truenos, estruendos y apariciones. Siguen incrustados en `src/samples.js` (base64), así que el juego sigue siendo un solo archivo.
- **Efectos de impacto con imágenes CC0 de Kenney:** arco de espada con volumen, chispas al golpear y destellos al disiparse los proyectiles.
- Créditos y licencias en `assets/CREDITS.md`. Para regenerar: `node tools/pack-assets.js && node tools/build.js`.

## 0.10 — Animación más viva

- **Héroe:** mezcla suave entre poses (sin saltos), respiración y cambio de peso en reposo, zancada según velocidad, giro con compresión, derrape al frenar, agachada al aterrizar, pose de apogeo en el salto, ataque con anticipación y rebote final.
- **SENISA:** nueva animación procedural: flota, se agacha antes de atacar y se estira al soltar, ojos que siguen al jugador, parpadeo, vestido con dobladillo ondulante, cabello con retardo, brazo articulado con la aguja, hilo con holgura y detalles propios de cada fase (lágrima e hilos deshilachados en la fase 3).
- **Todos los jefes y enemigos:** capa común de movimiento: se aplastan al aterrizar, se estiran al saltar, se agachan antes de atacar, retroceden al recibir un golpe y se inclinan según su velocidad.
- **Hojas de sprites opcionales:** `SC.SPRITE_CONFIG` + carpeta `sprites/` (ver `sprites/LEEME.md`) para reemplazar el dibujo por código con arte propio.
- **Cámara centrada:** el héroe queda siempre en el centro de la pantalla y el mapa se mueve con él (solo se detiene en los bordes de cada sala), como en Hollow Knight.
- **Parpadeo suave:** el párpado del héroe y el de SENISA baja y sube gradualmente en vez de aparecer y desaparecer.
- **Proyectiles y hechizos:** estela, estiramiento según la velocidad, destello al nacer y destello, onda y chispas al impactar o disiparse.
- Nota: el APK no se regenera en este entorno (sin SDK de Android); el WebView usa `android/app/src/main/assets/index.html`, ya actualizado.

## 0.9 — Acto V: Las Tierras de Senisa

- **El Alba no era el final:** al vencer al Sol Mentiroso se abre una grieta hacia las **Tierras de Senisa** (Aldea Brote). El final del alba pasa a ser un capítulo; el final verdadero es vencer a Senisa.
- **Cuatro biomas** (tierra, agua, fuego y aire) de cuatro salas cada uno, **20 salas con jefe** en total: Madre Raíz, Cantero, Topo, Obelisco; Reina Coral, Medusa, Abrazo Profundo, Faro Ahogado; Salamandra, Forjador, Volcán, Cenizo; Harpía, Nimbo, Cazador de Cometas, Cartógrafo. Cada bioma acaba con un jefe de tres fases y arma propia.
- **Antesala del Sueño** (se abre al cerrar las cuatro tierras): **Eco Inverso, Última Cantora y Guardiana del Umbral**, con dos fases y una **IA que aprende**: mide cuánto saltas, esprintas, peleas de cerca o de lejos y te curas, elige ataques que lo contrarrestan, castiga el esprint y las curaciones, y apunta adelantándose a tu movimiento.
- **SENISA**, jefa final: tres fases, la misma IA adaptativa, más ataques y nuevo diseño (la Reina Costurera con su aguja de hueso). Final verdadero nuevo («Despertar con todos»).
- **Seis salas ocultas** nuevas (grietas con E) con recompensas, máscaras escondidas y trampas: pinchos cíclicos, dardos cruzados y una *Jaula Falsa* con oro y mucha muerte.
- **Lore unificado:** todo el reino es el sueño de Senisa, la Reina Costurera. Se reescribieron los textos de todos los jefes y salas anteriores para contar una sola historia y hay 50 entradas nuevas.
- **Tres aldeas de gente normal con tiendas distintas:** Raíz Quieta (junto al Santuario), Pueblo Cantera (tras la Cripta) y Aldea Brote (Tierras de Senisa). Cada una con vendedor propio (Tila, Brann, Aranel), vecinos que cuentan historias y stock distinto.
- **Seis máscaras nuevas** con habilidades para avanzar: Cantera (temblor de roca), Nube (tercer salto), Perla (imán de geo y alma), Magma (pasar fuego/pinchos y esprint que quema), Cartógrafo (muestra y abre grietas desde lejos) y Senisa (+1 daño, esprint/parry rápidos y cura cada 12 muertes).
- **Diez enemigos nuevos** con IA y dibujo propios (cuervo, polilla, babosa, topillo, escorpión, cangrejo, medusa menor, salamandra menor, nube de tormenta y sombra menor), repartidos también por las zonas básicas.
- **Decorado de suelo** (`src/props.js`): árboles, pinos, árboles secos, rocas, arbustos, cabañas, ruinas, lápidas, farolas, banderas, vallas, pozos, forjas, cristales, corales y más, distintos en cada zona.
- Armas nuevas: Maza de raíz, Tridente de marea, Lanza de cirro, Filo del cenizo y Aguja de Senisa.
- **APK 0.9:** `juego/SuenoDeCeniza-v0.9.apk` (`versionCode 9`).

## 0.8 — Sin parpadeos y controles táctiles nuevos

- **Parpadeo arreglado:** el personaje ya no titila al esprintar o hacer parry (solo al recibir daño, más suave); el grano de película cambia 10 veces por segundo en vez de en cada cuadro; se quitaron las líneas de escaneo (causaban brillos en pantallas de móvil) y se suavizó la viñeta; las luces dejan de cortarse cuando hay muchos proyectiles.
- **Movimiento más fluido:** la simulación avanza en pasos pequeños y regulares aunque un cuadro se retrase, y si el dispositivo va justo los gráficos bajan solos a «BAJOS» con un aviso (sin tocar tu opción guardada).
- **Toques rápidos:** una pulsación muy corta ya no se pierde entre dos cuadros.
- **Controles táctiles rediseñados:** de 12 botones grandes a 10 más pequeños y translúcidos (ATAQUE y SALTO grandes; DASH, MAGIA, CURAR, PARRY, E; y tres mini para ARMA, HECHIZO y MÁSCARA). **MAPA y MENÚ** pasan arriba al centro, pequeños.
- Interfaz: el nombre de la sala ya no se repite con el cartel de entrada y la barra de jefe baja para dejar sitio a los botones de arriba.
- **APK 0.8:** `juego/SuenoDeCeniza-v0.8.apk` (`versionCode 8`).

## 0.7 — Máscaras de poder

- **12 máscaras de poder** nuevas (`src/masks.js`), cada una con su color, tema, diseño y una habilidad única: Alba (rayo cada tercer golpe), Ascua (enemigos explotan al morir), Escarcha (esprint que congela), Viento (planeo), Raíz (inmune a pinchos), Marea (esprint casi sin espera), Eco (hechizos −40 % y más alma), Velador (parry largo y rápido), Sombra (intocable tras esprintar), Tormenta (ataques +28 % más rápidos), Carmesí (+1 de daño con poca vida) y Última Vela (sobrevives a un golpe mortal por sala).
- **Se consiguen con las máscaras del mapa:** cada máscara que recoges, además de darte vida, te entrega la máscara temática de la zona (o la primera que te falte).
- **Se ven en el personaje:** la máscara se dibuja en su cara y tiñe la bufanda, las brasas del pelo, los ojos y los adornos, con motas de luz de su color.
- **Menú y controles:** nueva pestaña MÁSCARAS en la pausa, tecla **B** para cambiar en juego (botón MÁSC en el móvil, L3 en mando), icono y nombre en el HUD. Se guardan en la partida.
- **APK 0.7:** `juego/SuenoDeCeniza-v0.7.apk` (`versionCode 7`).

## 0.6 — Caballero, Sirena y Zarza con fases

- **Tres enemigos con IA rehecha y fases:** el **Caballero hueco** (2 fases), la **Sirena de cristal** (2 fases) y la **Zarza** (3 fases). Cada cambio de fase llega con aura, onda, sacudida y rugido, y los puntos de fase se ven sobre el enemigo.
- **Caballero:** esquiva si le atacas de cerca y contraataca, castiga con un tajo ascendente si saltas encima, lanza su escudo a distancia; en la fase 2 rompe su coraza y encadena dos embestidas o salta con ondas sísmicas.
- **Sirena:** apunta adelantándose a tu movimiento, huye por teletransporte si te acercas, y alterna abanico de notas y lluvia marcada en el suelo; en la fase 2 añade un anillo de notas y más densidad.
- **Zarza:** fase 2, raíces que brotan bajo tus pies tras una marca; fase 3, se entierra, reaparece a tu lado, siembra brotes y lanza espinas en espiral.
- **Dibujo nuevo** de los tres, con detalles que cambian según la fase (grietas incandescentes, cristales orbitando, flor que se abre).
- **Aparecen por la historia:** Caballero en Sendero Verde, Cruce y Niebla; Sirena en Cripta, Minas y Cima; Zarza en Archivo, Fortaleza y Trono. En la Cripta del Alba Rota se mezclan.
- **APK 0.6:** `juego/SuenoDeCeniza-v0.6.apk` (`versionCode 6`).

## 0.5 — Gráficos nuevos, protagonista rehecho y regiones ocultas

- **Unión de ramas:** esta versión integra la v0.4 (Cripta del Alba Rota, élites, `src/fx.js`) con la capa gráfica nueva, sin perder nada de ninguna.
- **Protagonista rehecho (`src/hero.js`):** cabeza propia con mechón blanco, banda roja y ojos ámbar; torso con traje, bufanda animada, brazos con guantes, piernas y botas; correr, saltar, caer, esprintar, pared, parry, hechizo y sentado; las armas se dibujan en la mano. Ahora un 12 % más grande para leerse mejor.
- **Gráficos:** fondos animados por zona, texturas de terreno, decoración, iluminación, jefes y enemigos con dibujo propio (`src/art.js`, `src/sprites.js`, `src/gfx.js`, `src/spellfx.js`); opción «Gráficos: ALTOS/BAJOS». Los jefes de la Pesadilla y de la Caldera (Ignis, Marea, Coloso, Serafín, Vigía, Devorador, Reina, Titán, Durmiente, Aurora) ya usan cuerpos con detalle en lugar de la forma simple.
- **Cuatro regiones nuevas:** Ascuas (desde el Horno de la Caldera), Glaciar (desde la Cima), Abismo (desde la Cripta, requiere doble salto) y Relojería (desde el Santuario, tras el Velador), con 4 jefes, 4 armas, 10 entradas de lore y 7 salas ocultas.
- **Cuatro enemigos nuevos:** brasa, arquero, murciélago y escarabajo, con IA propia.
- **Arreglo:** los bancos de la Pesadilla y de la Cripta del Alba Rota estaban escritos como listas y causaban un error de dibujo (`NaN`).
- **Mapa:** las salas nuevas ya no se solapan con las existentes.
- **APK 0.5:** `juego/SuenoDeCeniza-v0.5.apk` (`versionCode 5`). Firmada con una clave nueva: hay que desinstalar la versión anterior antes de instalarla.
- Smoke test: 86 salas, 44 armas, 19 hechizos, 35 arquetipos, 96 entradas de lore y 21 módulos.

## 0.4 — La Cripta del Alba Rota

- **Cripta opcional de pospartida:** cuatro galerías nuevas (`aurora1` a `aurora4`) detrás de una puerta en la Cámara XV que exige `boss:durmiente`. Se añaden a las 55 salas anteriores para un total de **59**.
- **Superboss `La Aurora que no Llegó`:** tres fases, patrones nova/láser/anillo/meteoro/haz/invocación/teletransporte y recompensa doble: el arma `Filo de la aurora` y el hechizo `Amanecer prestado`. No crea un quinto final: los cuatro finales existentes se conservan intactos.
- **Tres enemigos nuevos con IA y dibujo propios:** el `knight` avanza con guardia frontal y embiste con ondas de choque; la `siren` flota, guarda distancia y lanza notas teledirigidas; la `thorn` siembra espinas en arco y coronas de semillas. Integrados en las alas elementales, el archivo, la fortaleza, el trono y la nueva cripta.
- **Sistema de élites:** variantes con +80 % de vida, armadura, daño de contacto, más alma y geo, aura y marca propias. Presentes ya en las alas y en la cripta.
- **Nuevo módulo `src/fx.js`:** luces dinámicas aditivas para alma, antorchas, botín, proyectiles y telegrafías; haces de luz y motas por zona; cintas de aurora; tinte de color, viñeta, grano de película, latido con poca vida, destello de daño, estelas de esprint, aro de escudo y cartel de entrada a cada sala con nombre de zona.
- **HUD y jefes más legibles:** medidor de hechizo, indicador de combo y de escudo, contador de élites, barra de jefe con marcas de fase y texto `FASE n/n`.
- **Zona `aurora` completa:** paleta, textura procedural, bioma de naturaleza, clima de niebla, música procedural propia y entradas de lore (capítulo 9).
- **APK 0.4:** `juego/SuenoDeCeniza-v0.4.apk` y copia en `apk/SuenoDeCeniza-v0.4.apk`; `versionCode 4`, `versionName '0.4'`.
- Smoke test ampliado a 59 salas, 40 armas, 19 hechizos, 31 arquetipos, 86 entradas de lore y 16 módulos.

## 0.3 — Naturaleza viva y la Pesadilla

- **Música de fondo renovada:** motor procedural por capas con 21 zonas, cada una con escala, tempo, acordes, arpegios, colchón armónico, bajo, melodía, percusión y eco propios.
- **Ambiente por bioma:** bosque con aves, agua con goteos y cáusticas, cueva, fuego con chispas, viento, tormenta, vacío, amanecer, metal y susurros de pesadilla.
- **Más efectos:** pasos, aterrizajes, muerte de enemigos, rugido e intro de jefe, derrota de jefe, victoria, secretos, desbloqueos, compras, denegación, salpicaduras y latido con poca vida.
- **Texturas renovadas:** generación determinista y sin costuras con losas irregulares, grietas, desconchones, musgo, raíces, vetas de mármol, remaches, óxido, madera con nudos, hielo facetado, lava, agua, tierra y nubes; grano fino, suciedad y brillos.
- **APK 0.3:** `juego/SuenoDeCeniza-v0.3.apk` compilado desde este código (`versionCode 3`).
- Nueva cadena opcional de cinco salas (`pesadilla1` a `pesadilla5`) detrás de una puerta en el techo de la Cámara XV, abierta solo tras derrotar a Nihil: `El Umbral`, `Galería de Espejos`, `Pozo de Nombres`, `Jardín Marchito` y `Corazón de Ceniza`.
- Cinco jefes nuevos con tres fases y patrones propios: `El Vigía del Abismo`, `El Devorador de Nombres`, `La Reina de los Ecos`, `El Titán de Ceniza` y `El Durmiente de Ceniza`.
- Cuatro cámaras ocultas nuevas (`secreto11` a `secreto14`) con máscaras, alma, geo, uñas y franjas, más sus muros secretos en las salas de la Pesadilla.
- Nuevo final de la Pesadilla al derrotar al Durmiente, con texto y pantalla propios; el juego pasa a tener cuatro finales.
- Cinco armas nuevas (`espada_pesadilla`, `guadana_eco`, `cetro_abismo`, `arco_sueno` y `corona_sueno`) y dos hechizos nuevos (`eclipse` y `gravedad`).
- Dos enemigos nuevos integrados en la IA y el dibujo: la serpiente (`serpent`) dispara ácido y embiste; el gólem (`golem`) golpea el suelo con ondas sísmicas.
- Nuevos patrones de jefe: estacas, nova, espiral, perseguidores, invocación de élites y cometas.
- Paleta, bioma, clima y música propios de la zona `pesadilla`, además de proyectiles enemigos teledirigidos.
- Nuevo módulo procedural `src/nature.js`: capas de bosque con parallax, árboles detallados (ciprés, copa redonda, pino, sauce, árbol seco, cristal, cerezo y kelp), arbustos, helechos, flores, setas, rocas, corales y cristales.
- Trece biomas visuales asignados a las 18 zonas: jardín, bosque, ciénaga, cripta, caverna, montaña, ceniza, vacío, amanecer, volcán, fondo marino y nubes.
- Ríos lejanos con brillos animados, cascadas con espuma, cañadas de niebla y dosel con hojas colgantes en las zonas naturales.
- Flora sobre las plataformas: musgo, hierba, juncos, flores y setas al borde de cada sólido, además de raíces y lianas en techos de cuevas y criptas.
- Fauna ambiental: luciérnagas, esporas, hojas y pétalos a la deriva, burbujas, ascuas y niebla baja según el bioma.
- Agua mejorada: degradados por bioma, superficie ondulada, cáusticas, destellos, espuma y juncos en las orillas; se aplica a los rectángulos de agua de `fuente` y del Pozo de las Mareas.
- Render conectado en `game.js` en tres capas (fondo, vegetación tras las plataformas y primer plano), sin romper colisiones, guardado ni la estética sin assets externos.

## 0.2 — Cuerpo completo, alas y trampas

- Personaje articulado con capa, máscara, cuernos, brazos, piernas y pies; animaciones de carrera, salto, caída, esprint, ataque, curación y parry.
- Las 12 regiones principales duplican su longitud con alas nuevas, plataformas móviles, pinchos rítmicos, dardos, trampas y bancos.
- Cuatro cámaras ocultas nuevas (`secreto7` a `secreto10`) con máscaras, alma, geo y una uña; las arenas de cámara y Alba también crecen.
- Texturas procedurales de piedra, musgo, agua, raíz, roca, hielo, madera, metal y mármol; fondos con capas parallax extra, motas, esporas, ascuas, burbujas, lluvia y haces de luz.
- Enemigos más listos: telegrafías, puntería predictiva, control de bordes, embestidas y el nuevo acechador (`lurker`).
- Esprint en ocho direcciones, giro más ágil al cambiar de sentido y polvo al correr/aterrizar.
- Hechizos potenciados con alma alta: más daño, proyectiles, perforación, duración, radio y escudo.
- Smoke test ampliado a las 42 salas, plataformas móviles, pinchos y salas ocultas.

## 0.1 — Acto III y APK

- Campaña ampliada a 38 salas con seis pruebas del Alba y tres finales.
- 30 armas, 12 hechizos, 24 jefes (21 arquetipos), 6 tipos de enemigo y 60 entradas de lore.
- Combate con homing, disparo radial, explosiones, stun/knockback y parry corregido.
- Vida inicial de 6 máscaras, límite de vida con la franja Corazón y tienda paginada.
- Controles táctiles en pantalla para Android y APK WebView firmado en `juego/SuenoDeCeniza-v0.1.apk`.
- Proyecto Android mínimo en `android/` para reconstruir el APK.
- Correcciones de guardado/carga, coordenadas de salida, daño mínimo y audio de los nuevos hechizos.

## 0.0 — Primera versión jugable

- 32 salas, 21 armas, 6 hechizos, 15 arquetipos de jefe y build standalone.
