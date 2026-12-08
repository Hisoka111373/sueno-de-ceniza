// Lore unificado. Todo el reino es el sueño de Senisa, la Reina Costurera.
// Este archivo reescribe los textos antiguos para que cuenten una sola historia y añade los del Acto V.
(function (SC) {
  'use strict';

  // --- Texto de los fragmentos ya existentes (se conserva el título y el capítulo). ---
  var REWRITE = {
    origen: 'Antes del gris, una niña llamada Senisa soñó un reino entero para que su pueblo no tuviera miedo. Los insectos levantaron los templos; ella cosió el resto con una aguja de hueso.',
    santuario: 'El primer banco lo cosió Senisa para que los suyos descansaran dentro del sueño. Aún huele a su manta, y por eso nadie ha dejado de volver a él.',
    sendero: 'Senisa recordaba cada árbol de su aldea y los plantó todos aquí. Crecen hacia arriba porque buscan un hogar que ya no existe.',
    fuente: 'El agua es el llanto de Senisa el día que el gris tocó su aldea. Quien se mira en ella paga con un recuerdo: el sueño se alimenta de lo que le das.',
    cruce: 'Aquí se juntaron los caminos de los desterrados. Senisa los cosió en un nudo para que nadie caminara solo hacia el olvido.',
    niebla: 'El Guardián es el primer pedazo de Senisa: su miedo a que alguien entrara a despertarla. No protegía nada; la protegía a ella.',
    cripta: 'Los nombres de los muertos se grabaron aquí y las lágrimas de Senisa los borraron. Las paredes los repiten en voz baja, por ella.',
    minas: 'Los mineros extraían luz de la piedra: esquirlas del último día antes del gris. Senisa las llama geo y con ellas paga el sueño.',
    cima: 'El viento sopla desde abajo porque el reino está del revés: Senisa duerme en lo más hondo y todo lo demás cuelga de ella.',
    archivo: 'El escriba anotaba cada muerte para que Senisa no olvidara a nadie. Cuando se le acabó la tinta, siguió escribiendo con lo que quedaba de él.',
    fortaleza: 'El Velador esperaba al rey, el padre de Senisa, que nunca volvió. Su promesa sostenía el sueño; su esperanza lo pudría.',
    trono: 'El rey se fue y dejó un hueco. Senisa no pudo llenarlo ni borrarlo: lo vistió de silencio y puso guardia en la puerta.',
    camaras: 'Quince puertas, quince recuerdos que Senisa no supo soltar. Cada eco guarda a alguien que amó: un carcelero, una tejedora, un rey.',
    nihil: 'Nihil es lo que quedó de Senisa cuando soñó demasiado: el recuerdo completo, con lo bello y lo feo. Pidió que alguien lo cargara fuera del sueño.',
    despertar: 'Despertar no es salir del sueño: es ver quién lo sostiene. Detrás de cada guardián estaba la misma niña cansada.',
    espadas: 'Cada arma fue hecha para una forma de morir. Senisa las forjó para que su pueblo no estuviera indefenso dentro del sueño.',
    sombras: 'Al morir el cuerpo se olvida, pero la sombra recuerda. Es la manera que tiene el sueño de no perder a nadie.',
    monedas: 'Esquirlas de luz antigua: cada una es un minuto que alguien vivió. Mora las cambia por todo lo que no se puede robar.',
    secretos: 'Hay grietas que no son grietas: son costuras mal cerradas. Senisa dejó algunas abiertas por si alguien quería escapar.',
    jefes1: 'Los guardianes no eran malvados. Cada uno es un pedazo de Senisa con una sola misión: que nadie se acerque a la niña que duerme.',
    jefes2: 'El Velador sostenía una promesa imposible: que el rey volvería. Senisa la repetía en voz baja hasta creérsela.',
    jefes3: 'Los ecos repiten lo que oyeron una vez. Algunos lo recuerdan mejor que quien lo dijo: ese es el don y la condena de Senisa.',
    armas5: 'Aprender a matar a distancia fue el primer pecado del reino. Senisa lo permitió porque tenía miedo de perder a quien se acercara.',
    armas6: 'Toda alma gastada deja un hueco. Los bastones lo llenan con luz prestada: la de Senisa, que se agota.',
    armas7: 'Se forjó para proteger al rey. Acabó protegiendo a quienes huían de él, y Senisa los dejó pasar.',
    camara1: 'Tenía las llaves de las celdas donde Senisa encerró sus peores días. No abrió ninguna: esas celdas la protegían a ella.',
    camara2: 'Tejía hilos entre los ecos. Fue la primera aguja de Senisa: la que le enseñó que coser también es atar.',
    camara3: 'Molía los restos de los sueños fallidos y los convertía en viento. Senisa nunca tiró nada, ni siquiera lo roto.',
    camara4: 'Predicaba luz con los ojos vacíos. Era el confesor de Senisa; le prometió que el sueño la perdonaría. El perdón nunca llegó.',
    camara5: 'Corría contra las paredes desde antes de que existieran. Es la rabia de Senisa antes de aprender a callarla.',
    camara6: 'Cazaba recuerdos en el aire y los guardaba en el pecho. Senisa lo puso de vigía: que nada se perdiera... y nada pudiera irse.',
    camara7: 'Cada fragmento cree ser la Senisa verdadera. Ninguno lo es: se rompió en tantos pedazos que ya no se reconoce.',
    camara8: 'Vivía bajo la historia y se comía las palabras olvidadas. Senisa lo dejó crecer para no notar lo que ya no recordaba.',
    camara9: 'Sonaba cada vez que alguien mentía. Llegó a sonar sin parar el día que Senisa dijo en voz alta: «Todo está bien».',
    camara10: 'Unía los ecos con hilos de alma. Si cortabas uno, otro ocupaba su lugar: así cosió Senisa un reino que no podía deshacerse.',
    camara11: 'Brillaba tanto que nadie vio el óxido. Era la fachada de Senisa: fingir estar entera para que su pueblo lo creyera.',
    camara12: 'Lloró tanto que el suelo se volvió resbaladizo. Lloraba por el reino y por la niña que lo soñaba.',
    camara13: 'Se puso la corona del padre ausente y descubrió que pesaba más que el sueño entero. Es lo que Senisa temió ser.',
    camara14: 'Escupía el polvo de los libros quemados el día del gris. Quería quemarlo todo para que nada volviera a doler.',
    camara15: 'El último eco no quería gobernar. Quería que alguien recordara el sueño entero y lo sacara de aquí. Bajo él había una semilla.',
    alba1: 'Bajo el último eco había una semilla: la primera esperanza de Senisa, la que susurró «quizá alguien despierte».',
    alba2: 'Plantas con nombres en vez de hojas. Senisa sembraba aquí a quienes no tuvieron tumba; al leer sus nombres, respondían.',
    alba3: 'Calentaba los recuerdos hasta volverlos dóciles. Senisa aprendió aquí a doblar la verdad hasta que dejara de doler.',
    alba4: 'Cantaban con la boca cerrada para no despertarla: la nana que Senisa se cantaba a sí misma.',
    alba5: 'Los libros caminan de noche buscando una página en blanco. Es la que Senisa aún no se atreve a escribir: el final.',
    alba6: 'Prometió un amanecer y mintió: era el reflejo de la última esperanza de Senisa. Al romperse dejó entrar la luz verdadera: las Tierras que soñó primero.',
    magia1: 'El alma no se gasta: se presta. Cada bastón recuerda a quién perteneció, y todos pertenecieron a Senisa.',
    magia2: 'Cada hechizo deja un hueco más pequeño. Con suficientes huecos, uno se vuelve ventana hacia la niña que sueña.',
    magia3: 'Los ecos no repiten palabras: repiten intenciones. Por eso a veces mienten sin querer, igual que ella.',
    magia4: 'Las últimas armas obedecen al recuerdo de quien las empuñó. Cuando las empuñas tú, obedecen a Senisa.',
    mora: 'Mora fue la nodriza de Senisa. Compraba recuerdos pequeños y vendía herramientas grandes: sin ella, el sueño habría muerto de hambre.',
    semilla: 'No era una semilla de planta: era una semilla de frase. «Todavía hay algo que contar», pensó Senisa, y por eso no se detuvo.',
    invernadero: 'Cada maceta guardaba un nombre que nadie pronunció. Senisa los regaba de madrugada, sin que nadie la viera.',
    forja2: 'Allí no se templaba metal: se templaba la paciencia. Lo que salía rajado era lo único sincero que hizo Senisa.',
    coro: 'Cantaban para no olvidar la melodía. Con el tiempo, la melodía los olvidó a ellos, igual que a su reina.',
    biblioteca: 'Los estantes se movían cuando nadie miraba. Los libros buscaban una página en blanco donde Senisa pudiera empezar de nuevo.',
    sol: 'No era un sol: era el último reflejo en una cuchara. Aun así dio sombra a quienes la necesitaban, y Senisa se aferró a él.',
    despertar2: 'La primera vez abres los ojos. La segunda decides qué hacer con lo que viste: sacar a los muertos del sueño o seguir cosiéndolos.',
    ecos2: 'Algunos ecos se quedan porque nadie les dijo que ya podían irse. Senisa tampoco se lo dijo.',
    pesadilla1: 'Detrás del trono hay una puerta que lleva a lo que Senisa soñó mientras su reino moría: su culpa.',
    pesadilla2: 'Cada espejo devuelve una Senisa que no cosió: la que huyó, la que lloró, la que no se atrevió. Algunas aún sostienen la aguja.',
    pesadilla3: 'Los nombres caen aquí cuando nadie los dice. Senisa los oye y los recoge de uno en uno, de noche, para que no se ahoguen.',
    pesadilla4: 'Flores que crecieron hacia dentro: la culpa de Senisa por haber regado el sueño con los recuerdos de otros.',
    pesadilla5: 'No late: cuenta. Cada golpe es una promesa que Senisa no pudo cumplir con su pueblo.',
    pesadilla6: 'El Durmiente es el cuerpo real de Senisa, dormido bajo todo. Si lo despiertas, el sueño se deshace; si no, ella nunca vuelve.',
    vigia: 'Mira hacia dentro, a la niña que fue. Ve las intenciones antes que los cuerpos porque Senisa siempre supo por qué lo hacía.',
    devorador: 'Come nombres. Es el hambre del sueño: para mantenerse necesita un recuerdo nuevo cada día, y Senisa se lo da sin mirar.',
    reina: 'Reina de ecos sin boca: es la voz de Senisa cuando manda y nadie responde. Aún exige una respuesta.',
    titan: 'Se formó con todo lo que el fuego no quiso quemar: la dureza que Senisa se obligó a tener para no caerse.',
    durmiente: 'El primer sueño y la última pesadilla. No quiere despertar; quiere que alguien ocupe su lugar para poder descansar.',
    abismo: 'El abismo no está vacío: está lleno de todo lo que Senisa decidió no mirar.',
    vigilia: 'Los ojos del Vigía no duermen. Si los miras demasiado, empiezas a ver lo que Senisa ve.',
    aurora1: 'El reloj se detuvo cuando Senisa dijo «un día más». Desde entonces no ha dejado de decirlo.',
    aurora2: 'Flores de vidrio con una gota de luz dentro: los minutos que Senisa se guardó para no gastarlos.',
    aurora3: 'El coro roto: los cantos de su pueblo cuando entendió que el sueño era una jaula amable.',
    aurora4: 'El corazón del alba late al revés: primero amanece, luego oscurece. Cada día que Senisa suma le quita una noche a alguien.',
    aurora_reina: 'La primera luz del reino y la última en apagarse. Senisa la guardó en un frasco y todavía espera a quien la deje salir.',
    fuego: 'Bajo las minas late una caldera: Ignis, la ira de Senisa. Ardió para no sentir el frío y de ella salió la aguja.',
    agua: 'La marea sube cuando alguien recuerda y baja cuando olvida. Es el duelo de Senisa: no sabe parar.',
    tierra: 'La montaña es Coloso y Coloso es el deber. Carga el mundo porque alguien tiene que hacerlo: es el peso de ser reina.',
    aire: 'Serafín es la huida: la parte de Senisa que quiso volar lejos y no pudo. El viento lo adoptó como hijo.',
    elementos: 'Fuego, agua, tierra y aire: las cuatro heridas de Senisa. Cuando las cuatro se cierren, las Tierras que soñó primero se abrirán.',
    ignis: 'Ignis fue el primer guardián: la ira de Senisa vuelta forja. Quemó el frío para no recordar a quién perdió.',
    marea2: 'Marea es el duelo: cada ola es una frase que Senisa no terminó. Si escuchas mucho, aprendes a contestar.',
    coloso2: 'Coloso es el deber. No defiende la montaña: es la montaña, y cada paso suyo es un temblor pequeño y necesario.',
    serafin2: 'Serafín es la huida. Nadie supo si era un ángel o un pájaro que olvidó posarse; el viento lo adoptó como hijo.',
    vigia_: '',
    ascuas1: 'Plantaron brasas esperando flores: Senisa sembró aquí su ira por ver si algo crecía. Algunas brotaron.',
    ascuas2: 'El Fénix murió tantas veces que olvidó cómo quedarse en cenizas. Así vivió Senisa durante siglos: renaciendo sin aprender.',
    glaciar1: 'Bajo la escarcha duermen las cartas que Senisa escribió a su padre y nunca envió.',
    glaciar2: 'El Invierno que anda es la soledad de Senisa. No quería hacer daño: solo buscaba algo tibio que abrazar.',
    abismo1: 'Donde no llega el sol, cada criatura aprendió a ser su propia lámpara. Así sobrevivió Senisa bajo su propio sueño.',
    abismo2: 'La Linterna es la curiosidad de Senisa: bajó tanto que olvidó cómo era la superficie. Quien siguió su luz no volvió a preguntar la hora.',
    reloj1: 'Dieron cuerda al reino entero para atrasar el final: el miedo de Senisa a que alguien despertara.',
    reloj2: 'El Relojero sigue contando porque nadie le dijo que ya podía parar. A Senisa tampoco.',
    oculto1: 'La bóveda: el oro que Senisa no pudo gastar con quienes ya no estaban. No quedó nadie a quien pagar.',
    oculto2: 'El primer sueño de Senisa, antes del gris. Alguien sonreía y ella lo recordaba con una ternura que hoy duele.'
  };
  delete REWRITE.vigia_;
  Object.keys(REWRITE).forEach(function (id) {
    if (SC.LORE[id]) SC.LORE[id].text = REWRITE[id];
  });

  // --- Fragmentos nuevos (Acto V). ---
  function add(id, title, text) {
    SC.LORE[id] = { title: title, chapter: 5, text: text };
  }

  add('aldea1', 'Raíz Quieta', 'Aquí viven los primeros que dejaron de soñar. No recuerdan por qué se detuvieron; solo que fue un alivio. Mora les manda cartas que nadie contesta.');
  add('aldea2', 'Pueblo Cantera', 'Los mineros de las Minas de Ceniza fundaron este pueblo con la luz que sacaban de la piedra. Venden geo a quien tiene prisa y recuerdos a quien tiene tiempo.');
  add('brote', 'Aldea Brote', 'La única aldea que sabe que es un recuerdo. Sus vecinos sobrevivieron al Alba porque aceptaron lo que eran: algo que Senisa no quiso soltar y por eso sigue vivo.');

  add('tierra1', 'XXXII. Umbral de Raíces', 'Todo camino de las Tierras empieza por una raíz. Aquí crecieron los árboles de la aldea de Senisa, mucho antes del reino.');
  add('tierra2', 'XXXIII. Cantera Dormida', 'Con esta piedra se levantaron los primeros muros del sueño. El Cantero tallaba sin parar porque cada bloque era un nombre.');
  add('tierra3', 'XXXIV. Galerías del Topo', 'Los muertos de la aldea descansan bajo estas galerías. El Topo los cuida desde que Senisa le pidió que no dejara entrar al gris.');
  add('tierra4', 'XXXV. Plaza del Obelisco', 'Un monolito levantado el día del gris. Allí están grabados los nombres de todos los que Senisa soñó primero.');
  add('tierra_b1', 'La Madre Raíz', 'Fue la primera árbol-madre de la aldea. Senisa le dijo: «Aguanta» y ella aguanta todavía, sin saber que ya nadie vive arriba.');
  add('tierra_b2', 'El Cantero mudo', 'Hizo un voto de silencio al ver caer la primera casa. Talla con las manos lo que no puede decir con la voz.');
  add('tierra_b3', 'El Topo de las Criptas', 'Guarda a los muertos de la aldea. Atacó a todo el que se acercaba porque no sabía que alguien venía a recordarlos.');
  add('tierra_b4', 'El Obelisco paciente', 'Lleva los nombres de todos. Solo cae si alguien los lee en voz alta, y casi nadie lo hizo. Es el Deber que Coloso no pudo cargar solo.');

  add('agua1', 'XXXVI. Orilla de Lágrimas', 'La orilla del Mar Dormido, donde llegaron las lágrimas de Senisa. El agua sabe a sal y a nombre.');
  add('agua2', 'XXXVII. Jardín de Medusas', 'Flotan quietas, como luto. Si las tocas, recuerdas a alguien que no sabías que habías perdido.');
  add('agua3', 'XXXVIII. Cala del Abrazo', 'Aquí el mar abraza hasta ahogar. Es el cariño de una niña que no sabe soltar.');
  add('agua4', 'XXXIX. El Faro Hundido', 'Un faro que guía hacia nadie. Senisa lo encendió para que sus muertos encontraran el camino de vuelta.');
  add('agua_b1', 'La Reina Coral', 'Gobernó un arrecife de voces. Cuando el gris tocó el mar, cantó tan fuerte que sus súbditos se hicieron piedra.');
  add('agua_b2', 'La Medusa del Luto', 'Su veneno es la tristeza. Senisa la dejó flotar porque llorar le parecía mejor que olvidar.');
  add('agua_b3', 'El Abrazo Profundo', 'Nunca quiso ahogar a nadie. Abraza porque conoce el frío del fondo y no soporta que otro lo sienta.');
  add('agua_b4', 'El Faro Ahogado', 'Su luz atrae a los perdidos y los deja ante Senisa. Tiene el duelo en el centro de la lámpara: Marea es su sombra.');

  add('fuego1', 'XL. Cráter del Alba', 'Aquí empezó todo: la primera chispa de la ira de Senisa, y de ella el primer amanecer del reino.');
  add('fuego2', 'XLI. Yunque Eterno', 'En este yunque se forjó la aguja. Los golpes del martillo aún resuenan, aunque el martillo ya no está.');
  add('fuego3', 'XLII. Venas de Lava', 'La lava corre como pulso. Cada latido es una palabra que Senisa se tragó.');
  add('fuego4', 'XLIII. Trono de Ceniza Viva', 'Ceniza que aún arde. El Cenizo se sentó aquí cuando entendió que lo único que podía hacer con la ira era guardarla.');
  add('fuego_b1', 'Salamandra Ardiente', 'Nació de una brasa de la primera forja. Ataca porque cree que todo lo frío es amenaza.');
  add('fuego_b2', 'El Forjador sin Martillo', 'Forjó la aguja de Senisa y luego el martillo desapareció. Golpea con los puños para no olvidar su oficio.');
  add('fuego_b3', 'Corazón de Volcán', 'Late despacio, para no despertar al resto. Si se detiene, la forja entera se apaga.');
  add('fuego_b4', 'El Cenizo', 'Lo que queda cuando Ignis acabó de arder. No odia a nadie; solo no sabe cómo dejar de arder.');

  add('aire1', 'XLIV. Archipiélago de Nubes', 'Islas que flotan porque Senisa quiso que alguien pudiera irse. Nadie se atrevió.');
  add('aire2', 'XLV. Coro de Tormenta', 'Los truenos cantan en coro. Es la nana de la tormenta que Senisa aprendió de pequeña.');
  add('aire3', 'XLVI. Cola del Cometa', 'Un cometa pasó una vez por el cielo del sueño y Senisa pidió un deseo. El deseo sigue aquí, colgando.');
  add('aire4', 'XLVII. Mapa de los Vientos', 'Todas las rutas del cielo dibujadas en el aire. Una de ellas lleva fuera del sueño.');
  add('aire_b1', 'La Harpía de Tormenta', 'Vigilaba el cielo del sueño para que nadie escapara por él. Es la parte de Senisa que no soporta quedarse sola.');
  add('aire_b2', 'El Nimbo Cantor', 'Una nube que canta para que Senisa no oiga el silencio. Llora lluvia cuando ya no sabe qué letra sigue.');
  add('aire_b3', 'El Cazador de Cometas', 'Persigue los deseos que caen del cielo para que nadie los pida. Teme lo que pasaría si se cumplieran.');
  add('aire_b4', 'El Cartógrafo del Viento', 'Dibujó la ruta de salida y luego la ocultó. Es Serafín el que, de tanto huir, aprendió a quedarse.');

  add('senisa1', 'XLVIII. Espejo del Revés', 'La Antesala del Sueño. Todo está invertido: el techo es suelo, el miedo es valor, y tú eres lo que dejaste atrás.');
  add('senisa2', 'XLIX. Coro de la Aguja', 'Una voz canta cada puntada. Es la nana con la que Senisa cose, y cada nota es un nombre que no se pierde.');
  add('senisa3', 'L. Umbral de Hilo', 'La última puerta antes de Senisa. Está hecha de hilo y de la niña que fue: la que juró no dejar entrar a nadie.');
  add('senisa4', 'LI. El Sueño de Senisa', 'No es un lugar: es una habitación pequeña con una niña sentada en el centro, cosiendo. Siempre estuvo aquí.');
  add('senisa_b1', 'El Eco Inverso', 'Es lo que tú harías si estuvieras en su lugar. Te estudia porque todos los ecos, antes que tú, se aprendieron de memoria.');
  add('senisa_b2', 'La Última Cantora', 'La voz de Senisa cuando era niña. Canta para que el hilo no se rompa y aprende tu ritmo para no desafinar.');
  add('senisa_b3', 'La Guardiana del Umbral', 'La niña que juró proteger el sueño. Aprendió a luchar mirándote a ti. No quiere hacerte daño: quiere que no la dejes sola.');
  add('senisa_b4', 'SENISA', 'La Reina Costurera. Soñó el reino para que su pueblo no muriera y hoy no recuerda ni su nombre. Quiere seguir cosiendo; tú vienes a enseñarle que se puede soltar.');

  add('oculto_t', 'Madriguera de Oro Viejo', 'El Topo guardaba aquí lo que sus vecinos le dejaron: monedas, anillos y un cuaderno que nadie leyó.');
  add('oculto_a', 'Nido de Cumulonimbo', 'Un nido de nubes donde dormía la Harpía antes de tener que vigilar. Aún huele a lluvia nueva.');
  add('oculto_w', 'Perlera Sumergida', 'Cada perla es una lágrima que alguien guardó en vez de llorar. Hay muchas.');
  add('oculto_f', 'Forja Prohibida', 'Aquí se forjó la aguja de Senisa antes de la oficial. Esta salió mal: por eso corta el hilo.');
  add('oculto_j', 'Jaula Falsa', 'Una jaula con oro. La puerta está abierta y esa es la trampa: Senisa quiso que quien llegara aquí no quisiera seguir.');
  add('oculto_n', 'Cámara de los Nombres', 'Todos los nombres que Senisa pudo guardar, uno por uno. El tuyo está al final, escrito a mano.');

  add('senisa_final', 'El Final de Senisa', 'Senisa soltó la aguja. Cada nombre cosido se convirtió en luz y salió del sueño. El reino durmió por fin, sin miedo. Tú llevas todos los nombres; con ellos, empieza otro camino.');

  // --- La historia contada, capítulos de la vista de historia. ---
  SC.STORY = SC.STORY || [];
  SC.STORY.forEach(function (s) {
    if (s.id === 'final2') {
      s.title = 'Capítulo IX · La grieta';
      s.text = 'El sol mentiroso se rompió. Detrás de él hay luz de verdad, y una grieta que lleva a las Tierras que Senisa soñó primero.';
    }
  });
  SC.STORY.push(
    { id: 'acto5a', title: 'Acto V · Las Tierras de Senisa', text: 'La aldea Brote lo sabe todo: el reino es el sueño de una niña que cosió a su pueblo muerto para que no se fuera. Las cuatro Tierras guardan las promesas que hizo.', req: 'bossAlba6' },
    { id: 'acto5b', title: 'Acto V · Las cuatro promesas', text: 'Tierra, agua, fuego y aire: un deber, un duelo, una ira, una huida. Cierra las cuatro y la Antesala se abrirá.', req: 'bossObelisco' },
    { id: 'acto5c', title: 'Acto V · La Antesala', text: 'Tres ecos aprenderán de ti. Son lo último que queda entre el sueño y la niña.', req: 'bosses:obelisco,faro,cenizo,cartografo' },
    { id: 'acto5d', title: 'Final verdadero · Despertar con todos', text: 'Senisa no era un monstruo. Era el amor que no sabía soltar. Cortar el hilo es la única manera de que los muertos descansen.', req: 'bossSenisa' }
  );
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
