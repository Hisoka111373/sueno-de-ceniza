# Registro de cambios

## 0.4 — Nuevo protagonista, renovación gráfica y regiones

- Nuevo protagonista: cuerpo articulado, traje, bufanda, pelo ceniza y armas visibles (sustituye al de máscara y cuernos).
- Escenarios, enemigos, jefes anteriores a la 0.3, objetos, hechizos, HUD y menús redibujados, sobre la naturaleza y el clima de la 0.3.
- Cuatro regiones nuevas (Ascuas, Glaciar, Abismo, Relojería): 20 salas, 4 jefes, 4 armas y 10 entradas de lore.
- Siete niveles ocultos y cuatro enemigos nuevos (brasa, arquero, murciélago, escarabajo).
- Opción «Gráficos: ALTOS/BAJOS».
- Corregido: los bancos de la Pesadilla y de los santuarios elementales no funcionaban (coordenadas inválidas).
- APK 0.4 firmado con una clave nueva: requiere desinstalar la versión anterior.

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
