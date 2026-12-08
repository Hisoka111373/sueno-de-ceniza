// Tres aldeas de gente normal que vende cosas y cuenta la historia del reino:
// Raíz Quieta (inicio), Pueblo Cantera (mitad) y Aldea Brote (las Tierras de Senisa).
(function (SC) {
  'use strict';

  var W = SC.World;
  var T = SC.TILE;
  var GROUND = 22 * T;

  function openSide(roomId, side, to, spawn, lock) {
    var room = W.get(roomId);
    var wallX = side === 'left' ? 0 : (room.w - 1) * T;
    var from = 18 * T, until = 22 * T, out = [];
    room.solids.forEach(function (s) {
      if (s.x !== wallX || s.w !== T || s.y >= until || s.y + s.h <= from) { out.push(s); return; }
      if (s.y < from) out.push({ x: s.x, y: s.y, w: s.w, h: from - s.y });
      if (s.y + s.h > until) out.push({ x: s.x, y: until, w: s.w, h: s.y + s.h - until });
    });
    room.solids = out;
    room.exits = room.exits.filter(function (e) { return e.side !== side || e.to; });
    room.exits.push({
      side: side, to: to, spawn: { x: spawn[0] * T, y: spawn[1] * T }, requires: null, lock: lock || 'Aún no.',
      rect: W.rect(side === 'left' ? 0 : room.w - 0.5, 18, 0.5, 4), once: null, hidden: null
    });
  }

  function npc(room, tileX, def) {
    var n = { x: tileX * T, y: 20 * T };
    for (var k in def) n[k] = def[k];
    room.npcs.push(n);
  }
  function prop(room, kind, tileX, extra) {
    var o = { kind: kind, x: tileX * T, y: GROUND, v: 0.4, w: 60, depth: 0 };
    for (var k in extra || {}) o[k] = extra[k];
    (room.manualProps = room.manualProps || []).push(o);
  }

  // ---------- Raíz Quieta (inicio, junto al Santuario) ----------
  var rq = W.makeRoom({
    id: 'raizquieta', name: 'Raíz Quieta', zone: 'aldea', mapX: -1, mapY: 2, w: 72,
    oneway: [[18, 18, 4, 1], [50, 18, 4, 1]],
    exits: [{ side: 'right', pos: 18, span: 4, to: 'santuario', spawn: { x: 3, y: 20 } }],
    benches: [{ x: 36, y: 22 }], lore: ['aldea1'],
    signs: [{ x: 8, y: 20, text: 'Raíz Quieta. Aquí viven los primeros que dejaron de soñar. No recuerdan por qué se detuvieron, solo que fue un alivio.' }]
  });
  W.add(rq);
  prop(rq, 'cabin', 14, { v: 0.2, roof: '#8a3a2a' }); prop(rq, 'cabin', 30, { v: 0.7, roof: '#3a5a6a' }); prop(rq, 'cabin', 56, { v: 0.5, roof: '#6a4a2a' });
  prop(rq, 'well', 42); prop(rq, 'tree', 4, { v: 0.9 }); prop(rq, 'tree', 66, { v: 0.5 }); prop(rq, 'fence', 22); prop(rq, 'lamp', 34); prop(rq, 'haystack', 48);
  prop(rq, 'barrel', 24); prop(rq, 'bush', 64);
  npc(rq, 26, { type: 'tienda', name: 'Tila', title: 'la mercera', look: 'v', shop: 'a', color: '#7a4a6a', hat: 'panuelo', awning: '#a84a3a',
    quote: 'Poco, pero honrado. Lo que no vendo lo regalo.' });
  npc(rq, 38, { type: 'charla', name: 'Abuelo Musgo', look: 'v', color: '#4a6a4a', hat: 'canoso', staff: true, lore: 'aldea1',
    lines: ['Dicen que el reino es el sueño de una niña. Yo digo que es un buen sueño, y que a los buenos sueños no se les pregunta quién los sueña.',
      'Mi nieta se fue hacia la Fuente y volvió sin recuerdos. Me quiso igual. Eso también cuenta.',
      'Cuando el banco del Santuario se vuelve cálido, es que alguien aún se acuerda de ti.'] });
  npc(rq, 46, { type: 'charla', name: 'Pipa', look: 'v', small: true, color: '#c8a050', hat: 'gorro',
    lines: ['¡Una vez vi una sombra que tenía mi cara! Mamá dice que fue un sueño dentro del sueño.', '¿Eres tú quien rompe a los guardianes? Pues ten cuidado con la niebla.', 'Si ves una grieta en la pared, ¡toca! A veces hay tesoros.'] });
  npc(rq, 60, { type: 'charla', name: 'Elda la sorda', look: 'v', color: '#5a5a7a', hat: 'capucha',
    lines: ['No oigo, pero siento las puertas cuando se abren. Hoy se abrió una muy lejos, hacia abajo.', 'El Guardián de la niebla era el primero en cansarse. Ten compasión.', 'Mora vende lo que otros olvidaron. No preguntes de dónde lo saca.'] });

  // ---------- Pueblo Cantera (mitad, junto a la Cripta) ----------
  var cq = W.makeRoom({
    id: 'cantera', name: 'Pueblo Cantera', zone: 'aldea', mapX: 4, mapY: 3, w: 72,
    oneway: [[16, 18, 4, 1], [34, 15, 5, 1], [52, 18, 4, 1]],
    exits: [{ side: 'left', pos: 18, span: 4, to: 'cripta', spawn: { x: 92, y: 20 } }],
    benches: [{ x: 38, y: 22 }], lore: ['aldea2'],
    signs: [{ x: 62, y: 20, text: 'Pueblo Cantera. Fundado por los mineros con la luz que sacaban de la piedra. Aquí se vende geo y se compra tiempo.' }]
  });
  W.add(cq);
  prop(cq, 'cabin', 14, { v: 0.9, roof: '#3a4a5a' }); prop(cq, 'cabin', 30, { v: 0.3, roof: '#6a3a2a' }); prop(cq, 'cabin', 56, { v: 0.6, roof: '#4a3a5a' });
  prop(cq, 'forge', 44); prop(cq, 'cart', 22); prop(cq, 'crates', 50); prop(cq, 'lamp', 36); prop(cq, 'lamp', 66); prop(cq, 'rock', 6, { v: 0.9 });
  prop(cq, 'barrel', 52); prop(cq, 'crystal', 4);
  npc(cq, 18, { type: 'tienda', name: 'Brann', title: 'el herrero', look: 'v', shop: 'b', color: '#6a4a3a', hat: 'casco', awning: '#4a6a8a',
    quote: 'Una buena hoja es lo único que no miente en este reino.' });
  npc(cq, 34, { type: 'charla', name: 'Veta', look: 'v', color: '#8a5a7a', hat: 'panuelo',
    lines: ['Mi marido bajó a la mina con el Velador y no volvió. El Velador tampoco, creo.', 'La luz que sacamos no es piedra: son minutos de vida. Cada geo que llevas es alguien.', 'Si ves a la reina, dile que ya puede dormir. Nadie se enfadará.'] });
  npc(cq, 48, { type: 'charla', name: 'Cobre', look: 'v', color: '#6a6a4a', hat: 'casco',
    lines: ['En lo hondo hay una caldera que respira. Ignis. No es un monstruo: es una pena que se quedó caliente.', 'Los mineros hablamos con los ecos. Ellos nos cuentan los nombres que se olvidan.', 'Tras la Cripta hay una fosa. Yo no saltaría sin un doble salto.'] });
  npc(cq, 58, { type: 'charla', name: 'Capataz Ceniza', look: 'v', color: '#4a4a5a', hat: 'gorro', staff: true, staffColor: '#ffd070', lore: 'aldea2',
    lines: ['Senisa nos dejó este pueblo para que descansáramos. Y para que no la dejáramos sola.', 'Cuando el reino se acabe, nos iremos con él. Todos juntos. No tenemos miedo.', 'Las campanas del archivo suenan solas cuando alguien dice la verdad.'] });

  // ---------- Aldea Brote (Tierras de Senisa) ----------
  var br = W.get('brote');
  prop(br, 'cabin', 10, { v: 0.4, roof: '#4a7a5a' }); prop(br, 'cabin', 22, { v: 0.8, roof: '#7a4a6a' }); prop(br, 'cabin', 52, { v: 0.2, roof: '#4a5a8a' });
  prop(br, 'well', 40); prop(br, 'tree', 4, { v: 0.3 }); prop(br, 'tree', 68, { v: 0.8 }); prop(br, 'lamp', 31); prop(br, 'lamp', 44); prop(br, 'fence', 62);
  prop(br, 'bush', 36, { v: 0.9 }); prop(br, 'haystack', 6); prop(br, 'flag', 64);
  npc(br, 15, { type: 'tienda', name: 'Aranel', title: 'tejedora de nombres', look: 'v', shop: 'c', color: '#5a7a9a', hat: 'capucha', awning: '#5a8a6a',
    quote: 'Cada cosa que vendo recuerda a quien la usó. Trátala bien.' });
  npc(br, 27, { type: 'charla', name: 'Hilo', look: 'v', color: '#c8b89a', hat: 'canoso', staff: true, staffColor: '#ffe9a8', lore: 'brote',
    lines: ['Aquí sabemos lo que somos: recuerdos. Senisa nos cosió para que no nos perdiéramos. No somos infelices.',
      'Los cuatro guardianes de las tierras son las promesas que ella hizo a los muertos: deber, duelo, ira y huida.',
      'La Antesala está abajo. Quien baja sin las cuatro promesas cumplidas no vuelve igual.'] });
  npc(br, 34, { type: 'charla', name: 'Sal', look: 'v', color: '#4a7a8a', hat: 'sombrero',
    lines: ['Pesco recuerdos en el mar dormido. A veces pican nombres que nadie pronuncia hace siglos.', 'El Faro Hundido no mira al mar: mira hacia dentro, hacia Senisa.', 'Respira hondo antes de bajar a la cala.'] });
  npc(br, 48, { type: 'charla', name: 'Perla', look: 'v', color: '#8a6a9a', hat: 'panuelo', small: true,
    lines: ['¿Sabías que la aguja de Senisa corta hilos, no carne? Me lo dijo mi madre.', 'Quiero ser cantora cuando crezca. Pero aquí nadie crece. ¿No es raro?', 'El Cartógrafo dibuja el camino de salida. Pero nadie quiere salir.'] });
  npc(br, 56, { type: 'charla', name: 'Anciana Nube', look: 'v', color: '#7a8aaa', hat: 'canoso', staff: true,
    lines: ['Cuando Senisa se rinda, no habrá final: habrá despertar. Para nosotros, descanso.', 'Si la vences, hazlo con ternura. Ella nos cuidó todo este tiempo.', 'Recuerda: llevas todos nuestros nombres. No los pierdas.'] });

  // ---------- Conexiones con el resto del mundo ----------
  openSide('santuario', 'left', 'raizquieta', [68, 20]);
  openSide('cripta', 'right', 'cantera', [3, 20]);
  W.get('raizquieta').exits[0].spawn = { x: 3 * T, y: 20 * T };
  var cw = W.get('cripta').w;
  W.get('raizquieta').exits[0].spawn = { x: 3 * T, y: 20 * T };
  W.get('cantera').exits[0].spawn = { x: (cw - 4) * T, y: 20 * T };
  W.get('raizquieta').element = 'earth'; W.get('raizquieta').climate = 'leaves';
  W.get('cantera').element = 'earth'; W.get('cantera').climate = 'dust';


  // ---------- Fauna nueva en las zonas básicas y en el resto del reino ----------
  var FLY = { cuervo: 1, polilla: 1, medusa_m: 1, nube: 1 };
  var EXTRA = {
    santuario: [['babosa', 62, 20, 2], ['cuervo', 50, 6, 2]],
    verde: [['babosa', 14, 20, 2], ['babosa', 60, 20, 2], ['cuervo', 46, 6, 2], ['topillo', 76, 20, 3]],
    fuente: [['cangrejo', 24, 20, 3], ['polilla', 40, 8, 2]],
    cruce: [['topillo', 30, 20, 3], ['polilla', 58, 8, 2], ['babosa', 72, 20, 2]],
    niebla: [['cuervo', 40, 7, 3], ['babosa', 60, 20, 3]],
    cripta: [['cuervo', 34, 6, 3]],
    minas: [['topillo', 44, 20, 3], ['escorpion', 70, 20, 4], ['cuervo', 24, 6, 3]],
    cima: [['nube', 40, 6, 3], ['cuervo', 70, 6, 3]],
    archivo: [['polilla', 36, 8, 3], ['escorpion', 62, 20, 4]],
    fortaleza: [['escorpion', 50, 20, 4], ['polilla', 70, 8, 3]],
    ascuas1: [['salamandra_m', 30, 20, 3]], ascuas2: [['salamandra_m', 26, 20, 3]], ascuas3: [['salamandra_m', 20, 20, 3]],
    glaciar2: [['nube', 24, 6, 3]], glaciar3: [['nube', 30, 6, 3]], glaciar4: [['nube', 20, 6, 3]],
    abismo2: [['medusa_m', 24, 7, 3]], abismo3: [['medusa_m', 30, 7, 3], ['cangrejo', 14, 20, 3]], abismo4: [['cangrejo', 24, 20, 4]],
    relojeria2: [['escorpion', 36, 20, 4]], relojeria3: [['escorpion', 14, 20, 4]],
    camara2: [['sombra_m', 46, 20, 5]], camara5: [['sombra_m', 40, 20, 5]], camara8: [['sombra_m', 36, 20, 5]], camara11: [['sombra_m', 30, 20, 5]]
  };
  function supported(room, x, y) {
    var px = x * T, py = y * T, i, s;
    for (i = 0; i < room.solids.length; i++) {
      s = room.solids[i];
      if (px + 20 > s.x && px < s.x + s.w && py + 20 > s.y && py < s.y + s.h) return false;   // dentro de un sólido
    }
    for (i = 0; i < room.hazards.length; i++) {
      s = room.hazards[i];
      if (px + 30 > s.x && px < s.x + s.w + 10) return false;
    }
    for (i = 0; i < room.solids.length; i++) {
      s = room.solids[i];
      if (px + 10 > s.x && px + 10 < s.x + s.w && s.y >= py && s.y - py < 8 * T) return true;
    }
    return false;
  }
  Object.keys(EXTRA).forEach(function (id) {
    var room = W.get(id);
    if (!room) return;
    EXTRA[id].forEach(function (e) {
      if (!FLY[e[0]] && !supported(room, e[1], e[2])) return;
      room.enemies.push({ type: e[0], x: e[1] * T, y: e[2] * T, dir: -1, hp: e[3], damage: 1, soul: 2, geo: 8 + e[3] * 5, elite: false });
    });
  });

  SC.ALDEAS = ['raizquieta', 'cantera', 'brote'];
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
