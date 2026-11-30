(function (SC) {
  'use strict';

  var W = SC.World;
  var T = SC.TILE;

  SC.WEAPONS = [
    { id: 'una', name: 'Uña', cls: 'Cuerpo a cuerpo', dmg: 1, reach: 30, speed: 0.32, kind: 'melee', color: '#e6e0cc', desc: 'El arma que te dio el Santuario. Simple y fiable.', price: 0 },
    { id: 'cuchillo', name: 'Daga de sombra', cls: 'Cuchillo', dmg: 1, reach: 22, speed: 0.2, kind: 'melee', pogo: 1.15, color: '#9aa1c4', desc: 'Muy rápida. Perfecta para botar sobre el enemigo.', price: 90 },
    { id: 'espada_ceniza', name: 'Espada de ceniza', cls: 'Espada', dmg: 2, reach: 36, speed: 0.36, kind: 'melee', color: '#b9b2a3', desc: 'Una hoja que aún conserva el calor del reino.', price: 140 },
    { id: 'hacha', name: 'Hacha de guerra', cls: 'Hacha', dmg: 3, reach: 32, speed: 0.5, kind: 'melee', kb: 320, color: '#c08a6b', desc: 'Lenta, pero lanza a quien golpea.', price: 180 },
    { id: 'lanza', name: 'Lanza de hierro', cls: 'Lanza', dmg: 2, reach: 52, speed: 0.4, kind: 'melee', color: '#9fb0b8', desc: 'Large alcance. Castiga sin exponerte.', price: 160 },
    { id: 'arco', name: 'Arco de cuerno', cls: 'Arco', dmg: 2, reach: 20, speed: 0.4, kind: 'projectile', pspeed: 430, color: '#d7c98e', desc: 'Dispara astillas de cuerno.', price: 150 },
    { id: 'baston', name: 'Bastón de alma', cls: 'Magia', dmg: 2, reach: 20, speed: 0.38, kind: 'magic', cost: 18, pspeed: 360, color: '#7ad6d0', desc: 'Convierte alma en luz perpendicular.', price: 170 },
    { id: 'martillo', name: 'Martillo de minero', cls: 'Martillo', dmg: 4, reach: 30, speed: 0.56, kind: 'melee', kb: 420, color: '#a08a70', desc: 'Aplasta. Los mineros lo usaban para abrir cuevas.', price: 260 },
    { id: 'hoz', name: 'Hoz de bruja', cls: 'Hoz', dmg: 2, reach: 34, speed: 0.3, kind: 'melee', pogo: 1.3, color: '#8fc19a', desc: 'El pogo con ella impulsa mucho más alto.', price: 190 },
    { id: 'arco_ecos', name: 'Arco de ecos', cls: 'Arco', dmg: 2, reach: 20, speed: 0.46, kind: 'projectile', pspeed: 400, pierce: 2, color: '#a493d8', desc: 'Sus flechas atraviesan varios cuerpos.', price: 230 },
    { id: 'dos_filos', name: 'Espada de dos filos', cls: 'Espada', dmg: 3, reach: 40, speed: 0.42, kind: 'melee', color: '#d2c8b0', desc: 'Cada filo corta por un lado distinto.', price: 240 },
    { id: 'puños', name: 'Puños de piedra', cls: 'Puño', dmg: 2, reach: 20, speed: 0.22, kind: 'melee', stun: 0.45, color: '#8d8b83', desc: 'Rápidos y aturden al enemigo.', price: 130 },
    { id: 'latigo', name: 'Látigo de raíz', cls: 'Látigo', dmg: 2, reach: 70, speed: 0.44, kind: 'melee', color: '#7f9c74', desc: 'Alcanza donde apenas llega la vista.', price: 210 },
    { id: 'cetro', name: 'Cetro de ceniza', cls: 'Magia', dmg: 3, reach: 20, speed: 0.5, kind: 'magic', cost: 33, pspeed: 330, fan: 3, color: '#8b6fc4', desc: 'Lanza tres chispas en abanico.', price: 280 },
    { id: 'espada_luna', name: 'Espada lunar', cls: 'Espada', dmg: 3, reach: 38, speed: 0.3, kind: 'melee', color: '#cdd9e8', desc: 'Tan rápida como la luz de la luna vieja.', price: 300 },
    { id: 'lanza_vacio', name: 'Lanza del vacío', cls: 'Lanza', dmg: 3, reach: 58, speed: 0.44, kind: 'melee', color: '#6f6a9c', desc: 'No atraviesa carne: atraviesa lo que queda de ella.', price: 0 },
    { id: 'cuchillo_arroyo', name: 'Cuchillo arrojadizo', cls: 'Arrojadiza', dmg: 2, reach: 20, speed: 0.26, kind: 'projectile', pspeed: 540, color: '#d8d2c0', desc: 'Vuela recto y lejos.', price: 0 },
    { id: 'escudo', name: 'Escudo del guardián', cls: 'Escudo', dmg: 1, reach: 20, speed: 0.34, kind: 'shield', block: 0.6, color: '#8d97a8', desc: 'Bloquea parte del daño mientras atacas.', price: 0 },
    { id: 'garra', name: 'Garra de sombra', cls: 'Garra', dmg: 2, reach: 26, speed: 0.2, kind: 'melee', lifesteal: 1, color: '#725f96', desc: 'Cada golpe devuelve un poco de alma.', price: 0 },
    { id: 'sierra', name: 'Sierra ósea', cls: 'Especial', dmg: 2, reach: 44, speed: 0.34, kind: 'melee', color: '#c8c0a8', desc: 'Dientes de hueso que barren un arco amplio.', price: 0 },
    { id: 'espada_trono', name: 'Espada del trono', cls: 'Espada', dmg: 5, reach: 46, speed: 0.4, kind: 'melee', color: '#e5caf7', desc: 'La hoja del último rey. Corta el vacío.', price: 0 },
    { id: 'varita_escarcha', name: 'Varita de escarcha', cls: 'Magia', dmg: 1, reach: 20, speed: 0.22, kind: 'magic', cost: 14, pspeed: 380, fan: 3, color: '#a7d8f2', desc: 'Tres agujas de frío que barren el camino.', price: 150 },
    { id: 'arco_aurora', name: 'Arco de aurora', cls: 'Arco', dmg: 2, reach: 20, speed: 0.34, kind: 'projectile', pspeed: 420, fan: 5, pierce: 1, color: '#d9b8ff', desc: 'Cinco flechas de luz que no se detienen.', price: 260 },
    { id: 'cayado_lunar', name: 'Cayado lunar', cls: 'Magia', dmg: 3, reach: 20, speed: 0.42, kind: 'magic', cost: 33, pspeed: 330, pierce: 2, homing: 0.9, color: '#cdd9e8', desc: 'La luna vieja guía cada disparo hacia su presa.', price: 0 },
    { id: 'libro_ecos', name: 'Libro de ecos', cls: 'Magia', dmg: 2, reach: 20, speed: 0.46, kind: 'magic', cost: 33, pspeed: 300, fan: 3, pierce: 3, homing: 0.5, color: '#9ad9e0', desc: 'Sus palabras atravesaron siglos y cuerpos.', price: 0 },
    { id: 'hoz_espiritual', name: 'Hoz espiritual', cls: 'Magia', dmg: 2, reach: 34, speed: 0.28, kind: 'magic', cost: 18, pspeed: 360, pogo: 1.5, color: '#8fc19a', desc: 'Corta hierro y alma; al botar, eleva como ninguna.', price: 0 },
    { id: 'campana_alma', name: 'Campana de alma', cls: 'Magia', dmg: 2, reach: 20, speed: 0.52, kind: 'magic', cost: 44, pspeed: 290, radial: 8, color: '#e0b661', desc: 'Su tañido sale en todas direcciones a la vez.', price: 0 },
    { id: 'arco_tormenta', name: 'Arco de tormenta', cls: 'Arco', dmg: 3, reach: 20, speed: 0.42, kind: 'projectile', pspeed: 480, pierce: 3, homing: 0.4, color: '#b9c9ff', desc: 'El rayo aprendió a seguir a quien huye.', price: 0 },
    { id: 'baston_amanecer', name: 'Bastón del amanecer', cls: 'Magia', dmg: 4, reach: 20, speed: 0.5, kind: 'magic', cost: 55, pspeed: 300, pierce: 4, homing: 1.4, color: '#f0d98d', desc: 'Lo que quedó del primer sol, todavía calculando su rumbo.', price: 0 },
    { id: 'daga_bruma', name: 'Daga de bruma', cls: 'Magia', dmg: 1, reach: 20, speed: 0.16, kind: 'magic', cost: 12, pspeed: 520, lifesteal: 2, color: '#b9a6ff', desc: 'Tan rápida que roba un poco de alma antes de herir.', price: 0 }
  ];
  SC.weaponById = {};
  for (var wi = 0; wi < SC.WEAPONS.length; wi++) SC.weaponById[SC.WEAPONS[wi].id] = SC.WEAPONS[wi];

  SC.SPELLS = [
    { id: 'espiritu', name: 'Espíritu vengativo', cls: 'Proyectil', cost: 33, dmg: 2, color: '#7ad6d0', desc: 'Un alma que atraviesa el vacío y hiere al pasar.' },
    { id: 'llama', name: 'Llama de ceniza', cls: 'Fuego', cost: 30, dmg: 2, color: '#e0a35b', desc: 'Una braza viva que rebota y perfora.' },
    { id: 'rayo', name: 'Rayo de medianoche', cls: 'Relámpago', cost: 42, dmg: 3, color: '#cdd9e8', desc: 'Encadena a todos los enemigos de una estocada.' },
    { id: 'escudo', name: 'Escudo de alma', cls: 'Defensa', cost: 25, dmg: 0, color: '#8b6fc4', desc: 'Una barrera temporal que devuelve los proyectiles.' },
    { id: 'parpadeo', name: 'Parpadeo', cls: 'Movimiento', cost: 20, dmg: 0, color: '#a493d8', desc: 'Te desplazas un salto hacia delante sin ser tocado.' },
    { id: 'lluvia', name: 'Lluvia de astillas', cls: 'Invocación', cost: 55, dmg: 2, color: '#b9b2a3', desc: 'Una lluvia de filos cae sobre la sala.' },
    { id: 'vendaval', name: 'Vendaval de ceniza', cls: 'Viento', cost: 28, dmg: 1, color: '#a7c0d0', desc: 'Arrastra, aturde y te levanta un poco del suelo.' },
    { id: 'ancla', name: 'Ancla de alma', cls: 'Sujeción', cost: 35, dmg: 2, color: '#8d97a8', desc: 'Clava a todo lo cercano y te vuelve intocable un instante.' },
    { id: 'meteoro', name: 'Meteoro de vidrio', cls: 'Invocación', cost: 50, dmg: 4, color: '#e0a35b', desc: 'Tres fragmentos caen y estallan al romperse.' },
    { id: 'sangre', name: 'Sangre de recuerdo', cls: 'Curación', cost: 33, dmg: 0, color: '#c96a70', desc: 'Cambia alma por una máscara al instante.' },
    { id: 'eco', name: 'Eco perseguidor', cls: 'Proyectil', cost: 40, dmg: 2, color: '#9ad9e0', desc: 'Tres ecos que giran hacia quien te hirió.' },
    { id: 'aurora', name: 'Aurora de doce filos', cls: 'Invocación', cost: 60, dmg: 3, color: '#d9b8ff', desc: 'Doce filos nacen de tu pecho en círculo.' }
  ];
  SC.spellById = {};
  for (var spi = 0; spi < SC.SPELLS.length; spi++) SC.spellById[SC.SPELLS[spi].id] = SC.SPELLS[spi];

  SC.LORE = {
    origen: { title: 'I. El primer sueño', chapter: 1, text: 'Antes del gris, el reino soñaba con luz. Los insectos construyeron templos bajo la tierra y colgaron sus nombres de las vigas.' },
    santuario: { title: 'II. El Santuario', chapter: 1, text: 'Quedaban cinco bancos cuando el sueño empezó a podrirse. Aquí se sentaba quien aún recordaba su propio nombre.' },
    sendero: { title: 'III. El sendero verde', chapter: 1, text: 'La vegetación creció hacia arriba buscando un sol que ya no salía. Las raíces aprendieron a correr.' },
    fuente: { title: 'IV. La fuente', chapter: 1, text: 'El agua limpia se volvió espejo. Quien se miraba en ella perdía un recuerdo y ganaba una pared que escalar.' },
    cruce: { title: 'V. Cruce de raíces', chapter: 1, text: 'Todos los caminos se encontraron aquí una vez. Ahora solo se cruzan las sombras.' },
    niebla: { title: 'VI. La niebla', chapter: 2, text: 'El guardián no protegía nada. Solo impedía que alguien descubriera que no quedaba nada que proteger.' },
    cripta: { title: 'VII. Cripta de ecos', chapter: 2, text: 'Los nombres grabados fueron borrados por las lágrimas. Aun así, las paredes siguen diciéndolos en voz baja.' },
    minas: { title: 'VIII. Minas de ceniza', chapter: 2, text: 'Extraían luz de la piedra. Cuanto más profundo cavaban, más oscura se volvía la piedra.' },
    cima: { title: 'IX. Cima ventosa', chapter: 2, text: 'El viento venía de abajo. El reino estaba del revés y nadie se había atrevido a decirlo.' },
    archivo: { title: 'X. El archivo', chapter: 2, text: 'Un escriba intentó registrar el final. Se quedó en la mitad de la frase: "Y entonces el sueño..."' },
    fortaleza: { title: 'XI. Fortaleza marchita', chapter: 3, text: 'El velador creía que si nadie subía al trono, el rey seguiría vivo. La esperanza también puede ser una pared.' },
    trono: { title: 'XII. El trono hueco', chapter: 3, text: 'El trono estaba vacío desde hacía siglos. Lo que se sentaba allí era el hueco que dejó el rey al irse.' },
    camaras: { title: 'XIII. Las cámaras del vacío', chapter: 4, text: 'Detrás del trono había quince puertas. Cada una guardaba un eco que no quiso morir con el reino.' },
    nihil: { title: 'XIV. El último eco', chapter: 5, text: 'El último eco no quería gobernar. Quería que alguien recordara el sueño entero, incluso la parte fea.' },
    despertar: { title: 'XV. El despertar', chapter: 5, text: 'Despertar no es volver a la luz. Es aceptar que la luz se fue y seguir caminando con la uña en la mano.' },
    espadas: { title: 'Armas de ceniza', chapter: 1, text: 'Cada arma fue hecha para una forma de morir. Elige la que mejor se ajuste a la tuya.' },
    sombras: { title: 'Sombras', chapter: 1, text: 'Al morir, el cuerpo se olvida pero la sombra recuerda dónde cayó. Vencerla es perdonarse.' },
    monedas: { title: 'Geo', chapter: 1, text: 'Pequeños fragmentos de luz antigua. Mora los cambio por todo lo que no se puede robar.' },
    secretos: { title: 'Paredes que hablan', chapter: 2, text: 'Hay grietas que no son grietas. Si te detienes a escuchar, algunas se abren.' },
    jefes1: { title: 'Los que guardaban', chapter: 2, text: 'Los guardianes no eras malvados. Eran cansancio con forma.' },
    jefes2: { title: 'Los que velaban', chapter: 3, text: 'El velador sostenía una promesa imposible: que alguien volvería a sentarse en el trono.' },
    jefes3: { title: 'Los ecos', chapter: 4, text: 'Los ecos repiten lo que oyeron una vez. Algunos lo recuerdan mejor que el que lo dijo.' },
    armas5: { title: 'Lanzas y arcos', chapter: 2, text: 'Aprender a matar a distancia fue el primer pecado del reino.' },
    armas6: { title: 'Magia de alma', chapter: 2, text: 'Toda alma gastada deja un hueco. Los bastones lo llenan de luz prestada.' },
    armas7: { title: 'El escudo', chapter: 3, text: 'Se forjó para proteger al rey. Acabó protegiendo a quienes huían de él.' },
    camara1: { title: 'I. El carcelero', chapter: 4, text: 'Tenía las llaves de todas las celdas. Nunca abrió ninguna.' },
    camara2: { title: 'II. La viuda de cristal', chapter: 4, text: 'Tejía hilos transparentes entre los ecos. Nadie vio la telaraña hasta que fue tarde.' },
    camara3: { title: 'III. Molino de huesos', chapter: 4, text: 'Molía los restos de los sueños fallidos y los convertía en polvo para el viento.' },
    camara4: { title: 'IV. Sacerdote ciego', chapter: 4, text: 'Predicaba la luz con los ojos vacíos. Su fe era más fuerte que su vista.' },
    camara5: { title: 'V. Jabalí de hierro', chapter: 4, text: 'Corría contra las paredes desde antes de que existieran las paredes.' },
    camara6: { title: 'VI. Búho de ceniza', chapter: 4, text: 'Cazaba recuerdos en el aire. Los guardaba en el pecho como quien guarda carbón.' },
    camara7: { title: 'VII. Espejo roto', chapter: 4, text: 'Cada fragmento creía ser el original. Por eso atacaban a la vez.' },
    camara8: { title: 'VIII. Gusano devorador', chapter: 4, text: 'Vivía debajo de la historia y se alimentaba de las palabras que se olvidaban.' },
    camara9: { title: 'IX. Campana hueca', chapter: 4, text: 'Sonaba cada vez que alguien mentía. Llegó a sonar sin parar.' },
    camara10: { title: 'X. La tejedora', chapter: 4, text: 'Unía los ecos con hilos de alma. Si cortabas uno, otro ocupaba su lugar.' },
    camara11: { title: 'XI. Guardia de latón', chapter: 4, text: 'Brillaba tanto que nadie se atrevió a decir que estaba oxidado por dentro.' },
    camara12: { title: 'XII. La llorona', chapter: 4, text: 'Lloró tanto que el suelo se volvió resbaladizo. Nadie supo si lloraba por el reino o por sí misma.' },
    camara13: { title: 'XIII. Rey sin rostro', chapter: 4, text: 'Se puso la corona del trono vacío y descubrió que pesaba más de lo que podía soportar.' },
    camara14: { title: 'XIV. Dragón de polvo', chapter: 4, text: 'No escupía fuego, escupía el polvo de todos los libros quemados.' },
    camara15: { title: 'XV. Nihil', chapter: 5, text: 'El último eco. No era el final del sueño: era el momento en que alguien se atreve a contarlo.' },
    alba1: { title: 'XVI. La semilla gris', chapter: 6, text: 'Bajo el último eco había una semilla. No crecía hacia la luz: crecía hacia quien recordaba.' },
    alba2: { title: 'XVII. El invernadero', chapter: 6, text: 'Las plantas allí no tenían hojas, solo nombres. Si las leías en voz alta, respondían.' },
    alba3: { title: 'XVIII. El horno sin fuego', chapter: 6, text: 'Calentaba recuerdos para hacerlos maleables. Todo lo que salía de allí volvía torcido.' },
    alba4: { title: 'XIX. El coro mudo', chapter: 6, text: 'Cantaban con la boca cerrada. El sonido vivía en las paredes y solo se oía al irse.' },
    alba5: { title: 'XX. La biblioteca andante', chapter: 6, text: 'Los libros caminaban de noche para cambiar de lugar. Nadie supo si buscaban lector o huían de él.' },
    alba6: { title: 'XXI. El sol mentiroso', chapter: 7, text: 'Prometió un amanecer. Era un reflejo cansado, pero brilló lo suficiente para que alguien lo creyera.' },
    magia1: { title: 'Bastones de alma', chapter: 2, text: 'El alma no se gasta: se presta. Los bastones solo recuerdan a quién perteneció.' },
    magia2: { title: 'El coste de la luz', chapter: 2, text: 'Cada hechizo deja un hueco más pequeño. Con suficientes huecos, uno se vuelve ventana.' },
    magia3: { title: 'Auras y ecos', chapter: 4, text: 'Los ecos no repiten palabras: repiten intenciones. Por eso a veces mienten sin querer.' },
    magia4: { title: 'Armas que piensan', chapter: 6, text: 'Las últimas armas no obedecen la mano. Obedecen al recuerdo de quien las sostenía.' },
    mora: { title: 'Mora, la recolectora', chapter: 1, text: 'Compraba recuerdos pequeños y vendía herramientas grandes. Nunca preguntaba de dónde venía el geo.' },
    semilla: { title: 'La semilla del despertar', chapter: 6, text: 'No era una semilla de planta. Era una semilla de frase: "todavía hay algo que contar".' },
    invernadero: { title: 'El invernadero de nombres', chapter: 6, text: 'Cada maceta guardaba un nombre que nadie pronunció. Al regarlas, brotaban como flores mudas.' },
    forja2: { title: 'La forja sin fuego', chapter: 6, text: 'Allí no se templaba metal: se templaba la paciencia. Lo que salía rajado era lo único sincero.' },
    coro: { title: 'El coro sin boca', chapter: 6, text: 'Cantaban para no olvidar la melodía. Con el tiempo, la melodía los olvidó a ellos.' },
    biblioteca: { title: 'La biblioteca que camina', chapter: 6, text: 'Los estantes se movían cuando nadie miraba. Los libros buscaban una página en blanco donde empezar de nuevo.' },
    sol: { title: 'El sol que mintió', chapter: 7, text: 'No era un sol, era el último reflejo en una cuchara. Aun así, dio sombra a quienes la necesitaban.' },
    despertar2: { title: 'Despertar dos veces', chapter: 7, text: 'La primera vez abres los ojos. La segunda decides qué hacer con lo que viste.' },
    ecos2: { title: 'Ecos que se quedan', chapter: 4, text: 'Algunos ecos se quedan porque nadie les dijo que ya podían irse.' },
    aurora2: { title: 'La aurora de ceniza', chapter: 7, text: 'No era luz nueva. Era toda la luz antigua aceptando que ya no volvería.' }
  };

  SC.STORY = [
    { id: 'prologo', title: 'Prólogo · El despertar', text: 'Te despiertas en un Santuario sin nombre. El reino lleva muerto tanto tiempo que hasta los bancos han olvidado a quién esperaban.', req: null },
    { id: 'cap1', title: 'Capítulo I · Raíces y alma', text: 'Sendero Verde, la Fuente y el Cruce guardan las tres habilidades que el reino les quitó: correr, trepar y volver a saltar.', req: 'doublejump' },
    { id: 'cap2', title: 'Capítulo II · Niebla y ceniza', text: 'El Guardián caído abre las Minas. Bajo la Fortaleza, el Velador sostiene todavía una promesa imposible.', req: 'bossGuardian' },
    { id: 'cap3', title: 'Capítulo III · El trono vacío', text: 'El Velador ha muerto. El Trono no sostiene a un rey, sostiene el hueco que dejó al marcharse.', req: 'bossWarden' },
    { id: 'cap4', title: 'Capítulo IV · El último rey', text: 'El Vacío se disuelve. Detrás de él aparecen quince puertas que nadie había visto antes.', req: 'bossVacio' },
    { id: 'cap5', title: 'Capítulo V · Las cámaras', text: 'Cada cámara es un eco que no quiso morir. Matarlos no los borra: los devuelve al sueño que los creó.', req: 'bossCarcelero' },
    { id: 'final', title: 'Final · Contar el sueño', text: 'Nihil solo quería que alguien recordara todo, incluso lo feo. Ahora eres tú quien lo lleva.', req: 'bossNihil' },
    { id: 'acto3', title: 'Capítulo VI · Lo que quedó debajo', text: 'Cuando el último eco se calla, queda una semilla. De ella crecen seis pruebas que no eran del rey: eran del sueño mismo.', req: 'bossNihil' },
    { id: 'cap7', title: 'Capítulo VII · Jardines de ceniza', text: 'La semilla gris florece en nombres. El horno, el coro y la biblioteca te devuelven pedazos que creías perdidos.', req: 'bossAlba1' },
    { id: 'cap8', title: 'Capítulo VIII · El sol prestado', text: 'La biblioteca andante te entrega la última página. Lo que parece un amanecer podría ser solo un reflejo... y eso también cuenta.', req: 'bossAlba3' },
    { id: 'final2', title: 'Final verdadero · La luz que se queda', text: 'No despertaste para volver atrás. Despertaste para cargar con todo lo que otros olvidaron y aún así seguir caminando.', req: 'bossAlba6' }
  ];

  SC.BOSS_ARCHETYPES = {
    carcelero: { name: 'EL CARCELERO', hp: 22, speed: 38, patterns: ['charge', 'slam'], color: '#3c404b', eye: '#e0b661', w: 54, h: 52, reward: 'cuchillo', lore: 'camara1' },
    arana: { name: 'VIUDA DE CRISTAL', hp: 24, speed: 52, patterns: ['fan', 'dive'], color: '#3a3348', eye: '#c8a6ff', w: 48, h: 44, reward: 'espada_ceniza', lore: 'camara2' },
    molino: { name: 'MOLINO DE HUESOS', hp: 28, speed: 30, patterns: ['spin', 'summon'], color: '#4a4038', eye: '#d9c39a', w: 54, h: 50, reward: 'hacha', lore: 'camara3' },
    sacerdote: { name: 'SACERDOTE CIEGO', hp: 26, speed: 42, patterns: ['fan', 'teleport'], color: '#39364a', eye: '#f0e1a8', w: 46, h: 48, reward: 'lanza', lore: 'camara4' },
    jabali: { name: 'JABALÍ DE HIERRO', hp: 32, speed: 60, patterns: ['charge', 'slam'], color: '#4d4140', eye: '#e28876', w: 58, h: 46, reward: 'arco', lore: 'camara5' },
    buho: { name: 'BÚHO DE CENIZA', hp: 24, speed: 56, patterns: ['dive', 'fan'], color: '#39404e', eye: '#d7c98e', w: 50, h: 42, reward: 'baston', lore: 'camara6' },
    espejo: { name: 'EL ESPEJO ROTO', hp: 28, speed: 46, patterns: ['clone', 'fan'], color: '#3b4252', eye: '#9ad9e0', w: 48, h: 48, reward: 'martillo', lore: 'camara7' },
    gusano: { name: 'GUSANO DEVORADOR', hp: 30, speed: 44, patterns: ['burrow', 'slam'], color: '#40392f', eye: '#b6d08a', w: 52, h: 40, reward: 'hoz', lore: 'camara8' },
    campana: { name: 'CAMPANA HUECA', hp: 26, speed: 36, patterns: ['shock', 'summon'], color: '#4a4438', eye: '#e6cf86', w: 48, h: 50, reward: 'arco_ecos', lore: 'camara9' },
    tejedora: { name: 'LA TEJEDORA', hp: 28, speed: 50, patterns: ['web', 'fan'], color: '#38304a', eye: '#c8a6e8', w: 48, h: 46, reward: 'dos_filos', lore: 'camara10' },
    guardia: { name: 'GUARDIA DE LATÓN', hp: 34, speed: 34, patterns: ['charge', 'shield'], color: '#565044', eye: '#f0d27a', w: 56, h: 54, reward: 'puños', lore: 'camara11' },
    llorona: { name: 'LA LLORONA', hp: 26, speed: 48, patterns: ['tears', 'teleport'], color: '#343b4c', eye: '#9fc3e0', w: 46, h: 46, reward: 'latigo', lore: 'camara12' },
    rey: { name: 'REY SIN ROSTRO', hp: 36, speed: 48, patterns: ['charge', 'fan', 'slam'], color: '#423a4e', eye: '#e5caf7', w: 56, h: 54, reward: 'cetro', lore: 'camara13' },
    dragon: { name: 'DRAGÓN DE POLVO', hp: 38, speed: 54, patterns: ['dive', 'fan', 'shock'], color: '#4a3f3a', eye: '#f0a070', w: 60, h: 48, reward: 'espada_luna', lore: 'camara14' },
    nihil: { name: 'NIHIL, ÚLTIMO ECO', hp: 44, speed: 58, patterns: ['fan', 'charge', 'slam', 'web', 'clone', 'tears'], color: '#2f2842', eye: '#d9b8ff', w: 58, h: 56, reward: 'espada_trono', lore: 'nihil', phases: 3 },
    alba1: { name: 'LA SEMILLA GRIS', hp: 42, speed: 44, patterns: ['leap', 'fan'], color: '#4a4d3e', eye: '#c8d98a', w: 52, h: 48, reward: 'cayado_lunar', lore: 'alba1' },
    alba2: { name: 'EL INVERNADERO', hp: 46, speed: 40, patterns: ['summon', 'web', 'shock'], color: '#3e4d3f', eye: '#a7d8b2', w: 50, h: 50, reward: 'libro_ecos', spell: 'sangre', lore: 'alba2' },
    alba3: { name: 'HORNO SIN FUEGO', hp: 50, speed: 46, patterns: ['charge', 'meteor', 'slam'], color: '#57463c', eye: '#f0a070', w: 56, h: 50, reward: 'hoz_espiritual', lore: 'alba3' },
    alba4: { name: 'EL CORO MUDO', hp: 54, speed: 50, patterns: ['laser', 'fan', 'whirl'], color: '#3f4358', eye: '#e5caf7', w: 50, h: 52, reward: 'campana_alma', spell: 'eco', lore: 'alba4' },
    alba5: { name: 'BIBLIOTECA ANDANTE', hp: 58, speed: 54, patterns: ['teleport', 'web', 'laser', 'clone'], color: '#4a4034', eye: '#d7c98e', w: 54, h: 54, reward: 'arco_tormenta', lore: 'alba5' },
    alba6: { name: 'EL SOL MENTIROSO', hp: 70, speed: 60, patterns: ['fan', 'leap', 'laser', 'meteor', 'whirl', 'clone'], color: '#6a5a3e', eye: '#fff0a8', w: 62, h: 58, reward: 'baston_amanecer', lore: 'alba6', spell: 'aurora', phases: 3 }
  };

  function addToRoom(id, data) {
    var r = W.get(id);
    if (!r) return;
    if (data.solids) r.solids = r.solids.concat(data.solids.map(function (s) { return W.rect(s[0], s[1], s[2], s[3]); }));
    if (data.oneway) r.oneway = r.oneway.concat(data.oneway.map(function (s) { return W.rect(s[0], s[1], s[2], s[3]); }));
    if (data.enemies) r.enemies = r.enemies.concat(data.enemies.map(function (e) {
      return {
        type: e.type, x: e.x * T, y: e.y * T, dir: e.dir || 1,
        hp: e.hp || 1, damage: e.damage || 1, soul: e.soul || 1,
        geo: e.geo === undefined ? 5 : e.geo
      };
    }));
    if (data.pickups) r.pickups = r.pickups.concat(data.pickups.map(function (p) {
      return { type: p.type, x: p.x * T, y: p.y * T, amount: p.amount || 0 };
    }));
    if (data.lore) r.lore = r.lore.concat(data.lore);
    if (data.signs) r.signs = r.signs.concat(data.signs.map(function (s) {
      return { x: s.x * T, y: s.y * T, text: s.text };
    }));
    if (data.benches) r.benches = r.benches.concat(data.benches.map(function (b) {
      return { x: b.x * T, y: b.y * T };
    }));
    if (data.secrets) r.secrets = r.secrets.concat(data.secrets.map(function (s) {
      return {
        id: s.id, x: s.x * T, y: s.y * T, to: s.to,
        spawn: { x: s.spawn.x * T, y: s.spawn.y * T },
        text: s.text || 'La pared suena hueca. Merece la pena insistir.'
      };
    }));
  }

  addToRoom('santuario', {
    lore: ['origen', 'espadas', 'sombras', 'monedas'],
    benches: [{ x: 31, y: 22 }],
    signs: [{ x: 16, y: 12, text: 'Con Q cambias de arma. Las armas que encuentres quedarán para siempre en tu inventario.' }],
    secrets: [{ id: 'muroSantuario', x: 45, y: 19, to: 'secreto1', spawn: { x: 4, y: 20 }, text: 'Una veta de luz serpentea bajo el yeso.' }]
  });
  addToRoom('verde', {
    lore: ['sendero', 'armas5'],
    benches: [{ x: 40, y: 22 }],
    secrets: [{ id: 'muroVerde', x: 44, y: 10, to: 'secreto2', spawn: { x: 4, y: 20 }, text: 'Las raíces rodean un hueco que no debería estar ahí.' }]
  });
  addToRoom('fuente', { lore: ['fuente', 'secretos'], benches: [{ x: 21, y: 22 }] });
  addToRoom('cruce', { lore: ['cruce', 'armas6'], benches: [{ x: 40, y: 22 }] });
  addToRoom('niebla', { lore: ['niebla', 'jefes1'], benches: [{ x: 30, y: 22 }] });
  addToRoom('cripta', {
    lore: ['cripta', 'jefes1'],
    secrets: [{ id: 'muroCripta', x: 6, y: 19, to: 'secreto3', spawn: { x: 44, y: 20 }, text: 'Un nombre ha sido raspado. Debajo hay un pasaje.' }]
  });
  addToRoom('minas', {
    lore: ['minas', 'monedas'],
    benches: [{ x: 40, y: 22 }],
    secrets: [{ id: 'muroMinas', x: 46, y: 11, to: 'secreto4', spawn: { x: 4, y: 20 }, text: 'El mineral brilla detrás de la pared.' }]
  });
  addToRoom('cima', {
    lore: ['cima', 'secretos'],
    secrets: [{ id: 'muroCima', x: 6, y: 11, to: 'secreto5', spawn: { x: 44, y: 20 }, text: 'El viento sale de una rendija invisible.' }]
  });
  addToRoom('archivo', {
    lore: ['archivo', 'armas7'],
    benches: [{ x: 28, y: 22 }],
    secrets: [{ id: 'muroArchivo', x: 46, y: 19, to: 'secreto6', spawn: { x: 4, y: 20 }, text: 'El estante más alto está vacío por detrás.' }]
  });
  addToRoom('fortaleza', { lore: ['fortaleza', 'jefes2'], benches: [{ x: 26, y: 22 }] });
  addToRoom('trono', {
    lore: ['trono', 'jefes3'],
    benches: [{ x: 6, y: 22 }],
    signs: [{ x: 24, y: 19, text: 'Cuando el Vacío caiga, mira hacia arriba. Siempre hay otra puerta.' }]
  });

  var expansions = {
    santuario: {
      oneway: [[12, 13, 6, 1], [34, 11, 6, 1]],
      enemies: [
        { type: 'crawler', x: 30, y: 20, hp: 2, soul: 2, geo: 10 },
        { type: 'flyer', x: 24, y: 8, hp: 2, soul: 2, geo: 14 }
      ],
      pickups: [{ type: 'soul', x: 16, y: 11 }, { type: 'geo', amount: 60, x: 36, y: 9 }]
    },
    verde: {
      oneway: [[10, 12, 6, 1], [32, 10, 5, 1]],
      enemies: [
        { type: 'hopper', x: 18, y: 20, hp: 2, soul: 2, geo: 10 },
        { type: 'wisp', x: 42, y: 8, hp: 2, soul: 2, geo: 14 }
      ],
      pickups: [{ type: 'geo', amount: 70, x: 12, y: 10 }, { type: 'soul', x: 34, y: 8 }]
    },
    fuente: {
      oneway: [[8, 12, 5, 1], [26, 9, 6, 1]],
      enemies: [
        { type: 'spitter', x: 39, y: 20, hp: 2, soul: 2, geo: 12 },
        { type: 'wisp', x: 44, y: 7, hp: 2, soul: 2, geo: 14 }
      ],
      pickups: [{ type: 'geo', amount: 80, x: 10, y: 10 }]
    },
    cruce: {
      oneway: [[10, 10, 5, 1], [32, 7, 5, 1]],
      enemies: [
        { type: 'sentinel', x: 44, y: 20, hp: 3, soul: 2, geo: 18 },
        { type: 'flyer', x: 16, y: 7, hp: 2, geo: 12 }
      ],
      pickups: [{ type: 'soul', x: 12, y: 8 }, { type: 'geo', amount: 90, x: 34, y: 5 }]
    },
    niebla: {
      oneway: [[14, 11, 6, 1], [30, 13, 5, 1]],
      enemies: [{ type: 'wisp', x: 20, y: 8, hp: 2, soul: 2, geo: 14 }],
      pickups: [{ type: 'geo', amount: 100, x: 16, y: 9 }]
    },
    cripta: {
      oneway: [[12, 11, 6, 1], [30, 10, 5, 1]],
      enemies: [
        { type: 'sentinel', x: 12, y: 20, hp: 3, soul: 2, geo: 18 },
        { type: 'wisp', x: 34, y: 8, hp: 2, soul: 2, geo: 14 }
      ],
      pickups: [{ type: 'soul', x: 14, y: 9 }, { type: 'geo', amount: 110, x: 32, y: 8 }]
    },
    minas: {
      oneway: [[8, 13, 5, 1], [26, 12, 5, 1], [40, 11, 5, 1]],
      enemies: [
        { type: 'sentinel', x: 20, y: 20, hp: 3, soul: 2, geo: 18 },
        { type: 'wisp', x: 38, y: 9, hp: 2, soul: 2, geo: 14 }
      ],
      pickups: [{ type: 'mask', x: 44, y: 9 }, { type: 'geo', amount: 120, x: 28, y: 10 }]
    },
    cima: {
      oneway: [[12, 11, 5, 1], [28, 8, 5, 1], [40, 6, 5, 1]],
      enemies: [
        { type: 'wisp', x: 26, y: 6, hp: 2, soul: 2, geo: 14 },
        { type: 'flyer', x: 34, y: 5, hp: 2, geo: 12 }
      ],
      pickups: [{ type: 'mask', x: 44, y: 5 }, { type: 'soul', x: 14, y: 9 }]
    },
    archivo: {
      oneway: [[18, 10, 5, 1], [36, 9, 5, 1]],
      enemies: [
        { type: 'sentinel', x: 22, y: 20, hp: 3, soul: 2, geo: 18 },
        { type: 'wisp', x: 40, y: 8, hp: 2, soul: 2, geo: 14 }
      ],
      pickups: [{ type: 'geo', amount: 160, x: 20, y: 8 }]
    },
    fortaleza: {
      oneway: [[14, 12, 6, 1], [28, 13, 6, 1]],
      enemies: [{ type: 'sentinel', x: 16, y: 20, hp: 3, soul: 2, geo: 18 }],
      pickups: [{ type: 'mask', x: 30, y: 11 }]
    },
    trono: {
      oneway: [[12, 11, 6, 1], [30, 10, 6, 1]],
      enemies: [{ type: 'wisp', x: 24, y: 7, hp: 3, soul: 3, geo: 20 }],
      pickups: [{ type: 'soul', x: 14, y: 9 }]
    }
  };
  for (var expId in expansions) addToRoom(expId, expansions[expId]);

  function roomGeometry(kind, hasBottom) {
    var solids = [], floors = [[0, 22, 48, 2]], hazards = [];
    if (kind === 'arena') solids = [[8, 17, 6, 1], [34, 17, 6, 1], [20, 13, 8, 1]];
    else if (kind === 'gauntlet') {
      floors = [[0, 22, 18, 2], [24, 22, 24, 2]];
      hazards = [[18, 22, 6, 1]];
      solids = [[6, 17, 5, 1], [30, 16, 6, 1]];
    } else if (kind === 'tower') solids = [[6, 18, 5, 1], [14, 15, 5, 1], [22, 12, 5, 1], [30, 15, 5, 1], [38, 11, 6, 1]];
    else if (kind === 'pillars') solids = [[10, 10, 2, 12], [24, 8, 2, 14], [38, 11, 2, 11], [6, 18, 5, 1], [32, 17, 5, 1]];
    else solids = [[5, 18, 6, 1], [16, 15, 5, 1], [28, 18, 6, 1], [38, 14, 6, 1]];
    if (hasBottom) {
      floors = [[0, 22, 24, 2], [28, 22, 20, 2]];
      hazards = hazards.filter(function (h) { return h[0] + h[2] <= 24 || h[0] >= 28; });
    }
    return { solids: solids, floors: floors, hazards: hazards };
  }

  var chamberData = [
    { id: 'camara1', name: 'Cámara I · La Celda', mx: 6, my: 4, kind: 'arena', boss: 'carcelero' },
    { id: 'camara2', name: 'Cámara II · La Telaraña', mx: 7, my: 4, kind: 'pillars', boss: 'arana' },
    { id: 'camara3', name: 'Cámara III · El Molino', mx: 8, my: 4, kind: 'gauntlet', boss: 'molino' },
    { id: 'camara4', name: 'Cámara IV · El Púlpito', mx: 9, my: 4, kind: 'tower', boss: 'sacerdote' },
    { id: 'camara5', name: 'Cámara V · La Forja', mx: 10, my: 4, kind: 'arena', boss: 'jabali' },
    { id: 'camara6', name: 'Cámara VI · El Nido', mx: 10, my: 3, kind: 'tower', boss: 'buho' },
    { id: 'camara7', name: 'Cámara VII · Los Fragmentos', mx: 9, my: 3, kind: 'pillars', boss: 'espejo' },
    { id: 'camara8', name: 'Cámara VIII · La Madriguera', mx: 8, my: 3, kind: 'gauntlet', boss: 'gusano' },
    { id: 'camara9', name: 'Cámara IX · El Campanario', mx: 7, my: 3, kind: 'arena', boss: 'campana' },
    { id: 'camara10', name: 'Cámara X · El Telar', mx: 6, my: 3, kind: 'tower', boss: 'tejedora' },
    { id: 'camara11', name: 'Cámara XI · La Guardia', mx: 6, my: 2, kind: 'pillars', boss: 'guardia' },
    { id: 'camara12', name: 'Cámara XII · La Lluvia', mx: 7, my: 2, kind: 'arena', boss: 'llorona' },
    { id: 'camara13', name: 'Cámara XIII · La Corona', mx: 8, my: 2, kind: 'ruins', boss: 'rey' },
    { id: 'camara14', name: 'Cámara XIV · La Ceniza', mx: 9, my: 2, kind: 'gauntlet', boss: 'dragon' },
    { id: 'camara15', name: 'Cámara XV · El Último Eco', mx: 10, my: 2, kind: 'arena', boss: 'nihil' }
  ];
  var steps = ['right', 'right', 'right', 'right', 'top', 'left', 'left', 'left', 'left', 'top', 'right', 'right', 'right', 'right'];
  var opposite = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' };

  function makeExit(side, to, spawn, requires, lock, hidden) {
    var r;
    if (side === 'left') r = SC.World.rect(0, 17, 0.5, 4);
    else if (side === 'right') r = SC.World.rect(47.5, 17, 0.5, 4);
    else if (side === 'top') r = SC.World.rect(24, 0, 4, 0.5);
    else r = SC.World.rect(24, 23.5, 4, 0.5);
    return {
      side: side, to: to,
      spawn: spawn ? { x: spawn.x * T, y: spawn.y * T } : { x: 3 * T, y: 19 * T },
      requires: requires || null, lock: lock || 'No puedes pasar todavía.',
      rect: r, hidden: hidden || null
    };
  }

  function spawnFor(side) {
    if (side === 'right') return { x: 4, y: 20 };
    if (side === 'left') return { x: 44, y: 20 };
    if (side === 'top') return { x: 12, y: 19 };
    return { x: 12, y: 3 };
  }

  function roomExit(side, to, spawn, requires, lock) {
    return {
      side: side, to: to,
      pos: (side === 'left' || side === 'right') ? 17 : 24, span: 4,
      spawn: spawn, requires: requires || null,
      lock: lock || 'No puedes pasar todavía.'
    };
  }

  for (var ci = 0; ci < chamberData.length; ci++) {
    var c = chamberData[ci];
    var arch = SC.BOSS_ARCHETYPES[c.boss];
    var hasBottom = ci > 0 && steps[ci - 1] === 'top';
    var geo = roomGeometry(c.kind, hasBottom);
    var cfg = {
      id: c.id, name: c.name, zone: 'camaras', mapX: c.mx, mapY: c.my,
      solids: geo.solids, floors: geo.floors, hazards: geo.hazards,
      benches: (ci === 0 || ci % 3 === 0 || ci === 14) ? [{ x: 4, y: 22 }] : [],
      enemies: ci % 2 === 0 ? [{ type: 'crawler', x: 14, y: 20 }] : [{ type: 'flyer', x: 20, y: 9 }],
      bosses: [{ type: c.boss, x: 36, y: 17 }],
      pickups: ci % 4 === 1 ? [{ type: 'mask', x: 12, y: 17 }] : [],
      signs: [{ x: 6, y: 19, text: arch.name + '. ' + (SC.LORE[arch.lore] ? SC.LORE[arch.lore].text : '') }],
      lore: ['camaras', arch.lore],
      decor: 'camaras',
      exits: []
    };
    if (ci === 0) {
      cfg.exits.push({
        side: 'bottom', pos: 24, span: 4, to: 'trono', spawn: { x: 12, y: 3 }
      });
    }
    if (ci > 0) {
      var back = opposite[steps[ci - 1]];
      var prev = chamberData[ci - 1];
      cfg.exits.push({
        side: back,
        pos: (back === 'left' || back === 'right') ? 17 : 24,
        span: 4,
        to: prev.id,
        spawn: spawnFor(back),
        rect: null
      });
    }
    if (ci < chamberData.length - 1) {
      var step = steps[ci];
      var next = chamberData[ci + 1];
      cfg.exits.push({
        side: step,
        pos: (step === 'left' || step === 'right') ? 17 : 24,
        span: 4,
        to: next.id,
        spawn: spawnFor(step),
        requires: 'boss:' + c.boss,
        lock: arch.name + ' aún resiste.',
        rect: null
      });
    }
    var room = W.makeRoom(cfg);
    for (var ei = 0; ei < room.exits.length; ei++) {
      if (!room.exits[ei].rect) {
        var ex = room.exits[ei];
        ex.rect = makeExit(ex.side, ex.to, ex.spawn, ex.requires, ex.lock).rect;
      }
    }
    W.add(room);
  }

  var trono = W.get('trono');
  trono.exits.push(makeExit('top', 'camara1', { x: 12, y: 19 }, 'boss:vacio', 'El Vacío todavía te mira.'));

  var dawnData = [
    { id: 'alba1', name: 'Alba I · La Semilla', mx: 11, my: 2, step: 'top', kind: 'arena', boss: 'alba1', lore: 'semilla' },
    { id: 'alba2', name: 'Alba II · El Invernadero', mx: 11, my: 1, step: 'right', kind: 'pillars', boss: 'alba2', lore: 'invernadero' },
    { id: 'alba3', name: 'Alba III · El Horno', mx: 12, my: 1, step: 'right', kind: 'gauntlet', boss: 'alba3', lore: 'forja2' },
    { id: 'alba4', name: 'Alba IV · El Coro', mx: 13, my: 1, step: 'bottom', kind: 'tower', boss: 'alba4', lore: 'coro' },
    { id: 'alba5', name: 'Alba V · La Biblioteca', mx: 13, my: 2, step: 'left', kind: 'pillars', boss: 'alba5', lore: 'biblioteca' },
    { id: 'alba6', name: 'Alba VI · El Sol Prestado', mx: 12, my: 2, step: null, kind: 'arena', boss: 'alba6', lore: 'sol' }
  ];
  var dawnExtra = {
    alba1: { mask: true, geo: 140 },
    alba2: { spell: 'sangre', geo: 160 },
    alba3: { mask: true, geo: 180 },
    alba4: { spell: 'eco', geo: 200 },
    alba5: { weapon: 'daga_bruma', geo: 220 },
    alba6: { mask: true, geo: 300 }
  };
  var prevId = 'camara15';
  var prevSide = 'right';
  for (var di = 0; di < dawnData.length; di++) {
    var d = dawnData[di];
    var dArch = SC.BOSS_ARCHETYPES[d.boss];
    var dGeo = roomGeometry(d.kind, di > 0 && opposite[prevSide] === 'bottom');
    var dCfg = {
      id: d.id, name: d.name, zone: 'alba', mapX: d.mx, mapY: d.my,
      solids: dGeo.solids, floors: dGeo.floors, hazards: dGeo.hazards,
      benches: [{ x: 4, y: 22 }],
      enemies: [
        { type: 'wisp', x: 20, y: 8, hp: 2, soul: 2, geo: 14 },
        { type: 'sentinel', x: 28, y: 20, hp: 3, soul: 2, geo: 18 }
      ],
      bosses: [{ type: d.boss, x: 36, y: 17 }],
      pickups: [{ type: 'geo', amount: dawnExtra[d.id].geo, x: 12, y: 17 }],
      signs: [{ x: 6, y: 19, text: dArch.name + '. ' + SC.LORE[d.lore].text }],
      lore: [d.lore, 'magia4', 'despertar2'],
      decor: 'alba',
      exits: [roomExit(opposite[prevSide], prevId, spawnFor(opposite[prevSide]))]
    };
    var extra = dawnExtra[d.id];
    if (extra.mask) dCfg.pickups.push({ type: 'mask', x: 16, y: 12 });
    if (extra.weapon) dCfg.pickups.push({ type: 'weapon:' + extra.weapon, x: 30, y: 12 });
    if (extra.spell) dCfg.pickups.push({ type: 'spell:' + extra.spell, x: 40, y: 15 });
    if (d.step) {
      dCfg.exits.push(roomExit(d.step, dawnData[di + 1].id, spawnFor(d.step),
        'boss:' + d.boss, dArch.name + ' aún resiste.'));
    }
    W.add(W.makeRoom(dCfg));
    prevId = d.id;
    prevSide = d.step || prevSide;
  }
  var camara15 = W.get('camara15');
  camara15.exits.push(makeExit('right', 'alba1', { x: 4, y: 20 }, 'boss:nihil', 'Nihil aún te mira.'));
  SC.DAWN = dawnData;

  var secretData = [
    { id: 'secreto1', name: 'Hueco del Santuario', mx: 11, my: 4, from: 'santuario', back: { x: 44, y: 19 }, weapon: 'lanza_vacio', spell: 'escudo', lore: 'secretos', geo: 120 },
    { id: 'secreto2', name: 'Raíz Hueca', mx: 12, my: 4, from: 'verde', back: { x: 4, y: 10 }, weapon: 'cuchillo_arroyo', spell: 'llama', lore: 'armas5', geo: 90 },
    { id: 'secreto3', name: 'Tumba sin Nombre', mx: 13, my: 4, from: 'cripta', back: { x: 40, y: 19 }, weapon: 'escudo', spell: 'parpadeo', lore: 'armas7', geo: 140 },
    { id: 'secreto4', name: 'Veta de Olvido', mx: 13, my: 3, from: 'minas', back: { x: 4, y: 11 }, weapon: 'garra', spell: 'rayo', lore: 'sombras', geo: 160 },
    { id: 'secreto5', name: 'Rendija del Viento', mx: 12, my: 3, from: 'cima', back: { x: 44, y: 20 }, weapon: 'sierra', spell: null, lore: 'cima', geo: 110 },
    { id: 'secreto6', name: 'Estante Prohibido', mx: 11, my: 3, from: 'archivo', back: { x: 4, y: 19 }, weapon: null, spell: 'lluvia', lore: 'archivo', geo: 260, mask: true }
  ];

  for (var si = 0; si < secretData.length; si++) {
    var sd = secretData[si];
    var pickups = [{ type: 'geo', amount: sd.geo, x: 24, y: 17 }];
    if (sd.weapon) pickups.push({ type: 'weapon:' + sd.weapon, x: 32, y: 17 });
    if (sd.spell) pickups.push({ type: 'spell:' + sd.spell, x: 40, y: 15 });
    if (sd.mask) pickups.push({ type: 'mask', x: 36, y: 17 });
    var sroom = W.makeRoom({
      id: sd.id, name: sd.name, zone: 'secreto', mapX: sd.mx, mapY: sd.my,
      solids: [[8, 17, 5, 1], [20, 14, 6, 1], [36, 17, 5, 1]],
      pickups: pickups,
      signs: [{ x: 6, y: 19, text: SC.LORE[sd.lore] ? SC.LORE[sd.lore].text : 'Un rincón que el reino olvidó.' }],
      lore: [sd.lore, 'secretos'],
      benches: [{ x: 4, y: 22 }],
      decor: 'secreto',
      exits: [{ side: 'bottom', pos: 24, span: 4, to: sd.from, spawn: sd.back }]
    });
    sroom.secrets.push({
      id: 'volver' + sd.id, x: 24 * T, y: 20 * T,
      to: sd.from, spawn: { x: sd.back.x * T, y: sd.back.y * T }, text: 'Volver por la grieta'
    });
    W.add(sroom);
  }

  SC.CHAMBERS = chamberData;
  SC.SECRETS = secretData;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
