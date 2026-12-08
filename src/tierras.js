// Acto V · Las Tierras de Senisa: cuatro biomas (tierra, agua, fuego, aire), veinte salas con jefe,
// la Antesala final y SENISA. Las salas ocultas, las trampas y las máscaras escondidas viven aquí.
(function (SC) {
  'use strict';

  var W = SC.World;
  var T = SC.TILE;

  SC.ENEMY_SIZE = SC.ENEMY_SIZE || {};

  // ---------- Armas nuevas ----------
  [
    { id: 'maza_raiz', name: 'Maza de raíz', cls: 'Martillo', dmg: 5, reach: 36, speed: 0.48, kind: 'melee', kb: 420, color: '#9ab05a', desc: 'Arranca la tierra y la devuelve en cada golpe.', price: 0 },
    { id: 'tridente_marea', name: 'Tridente de marea', cls: 'Lanza', dmg: 4, reach: 66, speed: 0.34, kind: 'melee', stun: 0.25, color: '#58d0d8', desc: 'Larga como una ola; deja a todos sin aire un instante.', price: 0 },
    { id: 'lanza_cirro', name: 'Lanza de cirro', cls: 'Lanza', dmg: 4, reach: 72, speed: 0.28, kind: 'melee', color: '#e8f4ff', desc: 'Ligera como una nube. Siempre llega primero.', price: 0 },
    { id: 'filo_cenizo', name: 'Filo del cenizo', cls: 'Espada', dmg: 6, reach: 44, speed: 0.36, kind: 'melee', lifesteal: 1, color: '#ff7a3a', desc: 'Forjado con la ira que no quiso apagarse.', price: 0 },
    { id: 'aguja_senisa', name: 'Aguja de Senisa', cls: 'Espada', dmg: 8, reach: 50, speed: 0.22, kind: 'melee', lifesteal: 1, color: '#fff0c0', desc: 'La aguja con la que se cosió el sueño. Corta hilos, no carne.', price: 0 }
  ].forEach(function (w) {
    if (!SC.weaponById[w.id]) { SC.WEAPONS.push(w); SC.weaponById[w.id] = w; }
  });

  // ---------- Jefes ----------
  // adaptive: la IA mide cómo juegas y contraataca. phases: 3 añade una tercera fase al 25 %.
  var B = SC.BOSS_ARCHETYPES;
  function boss(kind, d) { d.element = d.element || null; B[kind] = d; }

  // TIERRA · Las Raíces Hondas
  boss('raizmadre', { name: 'LA MADRE RAÍZ', hp: 74, speed: 40, patterns: ['stake', 'rain', 'shock'], color: '#4a3a22', eye: '#b8e070', w: 66, h: 60, reward: null, geo: 150, lore: 'tierra_b1', element: 'earth' });
  boss('cantero', { name: 'EL CANTERO MUDO', hp: 80, speed: 48, patterns: ['charge', 'slam', 'shock'], color: '#6a6a5a', eye: '#ffd27a', w: 56, h: 58, reward: null, geo: 160, lore: 'tierra_b2', element: 'earth' });
  boss('topo', { name: 'EL TOPO DE LAS CRIPTAS', hp: 84, speed: 54, patterns: ['burrow', 'shock', 'leap'], color: '#5a4838', eye: '#ffffff', w: 60, h: 44, reward: null, geo: 170, lore: 'tierra_b3', element: 'earth' });
  boss('obelisco', { name: 'EL OBELISCO PACIENTE', hp: 96, speed: 40, patterns: ['laser', 'slam', 'nova'], color: '#7a7a68', eye: '#9affd0', w: 60, h: 68, reward: 'maza_raiz', geo: 260, lore: 'tierra_b4', element: 'earth', phases: 3 });
  // AGUA · El Mar Dormido
  boss('coral', { name: 'LA REINA CORAL', hp: 82, speed: 44, patterns: ['web', 'tears', 'shock'], color: '#a8506a', eye: '#ffe0f0', w: 60, h: 60, reward: null, geo: 170, lore: 'agua_b1', element: 'water' });
  boss('medusa', { name: 'LA MEDUSA DEL LUTO', hp: 88, speed: 50, patterns: ['tears', 'whirl', 'nova'], color: '#4a6aa8', eye: '#c8f4ff', w: 62, h: 54, reward: null, geo: 180, lore: 'agua_b2', element: 'water' });
  boss('kraken', { name: 'EL ABRAZO PROFUNDO', hp: 94, speed: 46, patterns: ['slam', 'whirl', 'burrow'], color: '#2a4a5a', eye: '#ff8a6a', w: 70, h: 52, reward: null, geo: 190, lore: 'agua_b3', element: 'water' });
  boss('faro', { name: 'EL FARO AHOGADO', hp: 104, speed: 42, patterns: ['beam', 'ring', 'seeker', 'laser'], color: '#3a6a7a', eye: '#fff2a0', w: 56, h: 70, reward: 'tridente_marea', geo: 280, lore: 'agua_b4', element: 'water', phases: 3 });
  // FUEGO · La Forja Viva
  boss('salamandra', { name: 'SALAMANDRA ARDIENTE', hp: 92, speed: 66, patterns: ['charge', 'leap', 'meteor'], color: '#a8381e', eye: '#ffd070', w: 62, h: 40, reward: null, geo: 200, lore: 'fuego_b1', element: 'fire' });
  boss('forjador', { name: 'EL FORJADOR SIN MARTILLO', hp: 98, speed: 52, patterns: ['slam', 'shock', 'spin'], color: '#5a3a30', eye: '#ff9a4a', w: 58, h: 62, reward: null, geo: 210, lore: 'fuego_b2', element: 'fire' });
  boss('volcan', { name: 'CORAZÓN DE VOLCÁN', hp: 106, speed: 40, patterns: ['meteor', 'nova', 'rain'], color: '#7a2a18', eye: '#ffcf5a', w: 72, h: 64, reward: null, geo: 220, lore: 'fuego_b3', element: 'fire' });
  boss('cenizo', { name: 'EL CENIZO', hp: 116, speed: 62, patterns: ['dive', 'meteor', 'fan', 'comet'], color: '#3a2a2a', eye: '#ff6a3a', w: 64, h: 60, reward: 'filo_cenizo', geo: 300, lore: 'fuego_b4', element: 'fire', phases: 3 });
  // AIRE · Los Cielos Sin Suelo
  boss('harpia', { name: 'LA HARPÍA DE TORMENTA', hp: 86, speed: 70, patterns: ['dive', 'fan', 'teleport'], color: '#5a6a8a', eye: '#fff6a0', w: 62, h: 50, reward: null, geo: 190, lore: 'aire_b1', element: 'air' });
  boss('nimbo', { name: 'EL NIMBO CANTOR', hp: 92, speed: 54, patterns: ['rain', 'beam', 'spiral'], color: '#8a9ab8', eye: '#ffffff', w: 66, h: 56, reward: null, geo: 200, lore: 'aire_b2', element: 'air' });
  boss('cometa', { name: 'EL CAZADOR DE COMETAS', hp: 100, speed: 72, patterns: ['comet', 'dive', 'seeker'], color: '#b8a86a', eye: '#fff0a0', w: 60, h: 54, reward: null, geo: 210, lore: 'aire_b3', element: 'air' });
  boss('cartografo', { name: 'EL CARTÓGRAFO DEL VIENTO', hp: 112, speed: 58, patterns: ['teleport', 'clone', 'fan', 'laser'], color: '#6a8aa8', eye: '#e8fbff', w: 56, h: 64, reward: 'lanza_cirro', geo: 290, lore: 'aire_b4', element: 'air', phases: 3 });
  // ANTESALA · tres jefes que aprenden de ti y Senisa
  boss('ecoinverso', { name: 'EL ECO INVERSO', hp: 130, speed: 64, patterns: ['clone', 'teleport', 'spiral', 'laser'], color: '#2a2a44', eye: '#ffffff', w: 52, h: 62, reward: null, geo: 400, lore: 'senisa_b1', element: 'void', adaptive: true });
  boss('cantora', { name: 'LA ÚLTIMA CANTORA', hp: 140, speed: 58, patterns: ['spiral', 'ring', 'beam', 'seeker', 'nova'], color: '#6a4a7a', eye: '#ffd8f0', w: 60, h: 66, reward: null, geo: 420, lore: 'senisa_b2', element: 'void', adaptive: true });
  boss('guardiana', { name: 'LA GUARDIANA DEL UMBRAL', hp: 156, speed: 70, patterns: ['charge', 'slam', 'leap', 'spin', 'comet', 'nova'], color: '#8a8aa4', eye: '#ffe29a', w: 58, h: 64, reward: null, geo: 480, lore: 'senisa_b3', element: 'void', adaptive: true });
  boss('senisa', { name: 'SENISA', hp: 260, speed: 66, patterns: ['spiral', 'teleport', 'laser', 'comet', 'seeker', 'nova', 'clone', 'rain', 'ring'], color: '#e8dcc0', eye: '#ffe9a8', w: 52, h: 66, reward: 'aguja_senisa', geo: 1000, lore: 'senisa_b4', element: 'void', phases: 3, adaptive: true });

  // ---------- Plantillas de sala (72 x 24 casillas) ----------
  var LAYOUT = {
    terrazas: { solids: [[10, 19, 7, 1], [22, 16, 7, 1], [35, 13, 8, 1], [48, 16, 7, 1], [58, 19, 7, 1]], oneway: [[24, 10, 6, 1], [44, 10, 6, 1]], prize: [38, 11] },
    pilares: { solids: [[14, 19, 3, 3], [34, 19, 4, 3], [54, 19, 3, 3]], oneway: [[8, 16, 5, 1], [18, 16, 4, 1], [22, 13, 6, 1], [39, 16, 4, 1], [44, 13, 6, 1], [58, 16, 5, 1]], prize: [24, 11] },
    fosa: {
      floors: [[0, 22, 22, 2], [22, 23, 6, 1], [28, 22, 16, 2], [44, 23, 6, 1], [50, 22, 22, 2]],
      hazards: [[22, 22, 6, 1], [44, 22, 6, 1]], solids: [[23, 19, 4, 1], [45, 19, 4, 1]], oneway: [[34, 16, 6, 1]], prize: [36, 14]
    },
    escalera: { solids: [[6, 19, 6, 1], [14, 16, 6, 1], [22, 13, 6, 1], [30, 10, 8, 1], [42, 13, 6, 1], [50, 16, 6, 1], [58, 19, 6, 1]], oneway: [], prize: [33, 8] },
    islas: { solids: [[8, 19, 5, 1], [16, 16, 4, 1], [23, 13, 4, 1], [30, 10, 5, 1], [37, 13, 4, 1], [44, 16, 4, 1], [51, 19, 4, 1], [58, 19, 5, 1]], oneway: [], prize: [31, 8] },
    arena: { solids: [[6, 19, 7, 1], [59, 19, 7, 1]], oneway: [[16, 16, 8, 1], [48, 16, 8, 1], [30, 13, 12, 1]], prize: [36, 11] },
    caverna: { solids: [[12, 1, 6, 7], [30, 1, 8, 9], [52, 1, 6, 7], [8, 19, 6, 1], [28, 19, 8, 1], [56, 19, 6, 1]], oneway: [[19, 16, 5, 1], [46, 16, 5, 1]], prize: [31, 17] },
    torre: { solids: [[6, 19, 5, 1], [13, 16, 5, 1], [6, 13, 5, 1], [13, 10, 6, 1], [22, 8, 5, 1], [30, 8, 12, 1], [54, 10, 6, 1], [61, 13, 5, 1], [54, 16, 5, 1], [61, 19, 5, 1]], oneway: [[40, 16, 8, 1], [47, 12, 6, 1]], prize: [35, 6] }
  };

  function foe(type, x, y, hp) {
    return { type: type, x: x, y: y, hp: hp || 3, soul: 2, geo: 10 + (hp || 3) * 5 };
  }

  // Enemigos propios de cada bioma (los tipos nuevos los define entities.js).
  var BIOME_FOES = {
    tierra: [['topillo', 22, 20, 3], ['escorpion', 50, 20, 4], ['arquero', 36, 12, 3]],
    agua: [['cangrejo', 20, 20, 4], ['medusa_m', 40, 7, 3], ['wisp', 56, 9, 3]],
    fuego: [['salamandra_m', 24, 20, 4], ['brasa', 46, 20, 4], ['murcielago', 36, 6, 3]],
    aire: [['polilla', 24, 8, 3], ['nube', 44, 7, 4], ['arquero', 36, 12, 3]],
    senisa: [['sombra_m', 24, 20, 5], ['nube', 44, 8, 4], ['sombra_m', 52, 20, 5]]
  };

  var BIOMES = {
    tierra: {
      zone: 'tierra', climate: ['earth', 'sand'], title: 'Raíces Hondas',
      rooms: [
        ['Umbral de Raíces', 'pilares', 'raizmadre'], ['Cantera Dormida', 'terrazas', 'cantero'],
        ['Galerías del Topo', 'caverna', 'topo'], ['Plaza del Obelisco', 'arena', 'obelisco']
      ]
    },
    agua: {
      zone: 'agua', climate: ['water', 'bubbles'], title: 'Mar Dormido',
      rooms: [
        ['Orilla de Lágrimas', 'fosa', 'coral'], ['Jardín de Medusas', 'caverna', 'medusa'],
        ['Cala del Abrazo', 'pilares', 'kraken'], ['El Faro Hundido', 'torre', 'faro']
      ]
    },
    fuego: {
      zone: 'fuego', climate: ['fire', 'heat'], title: 'Forja Viva',
      rooms: [
        ['Cráter del Alba', 'fosa', 'salamandra'], ['Yunque Eterno', 'terrazas', 'forjador'],
        ['Venas de Lava', 'escalera', 'volcan'], ['Trono de Ceniza Viva', 'torre', 'cenizo']
      ]
    },
    aire: {
      zone: 'aire', climate: ['air', 'wind'], title: 'Cielos Sin Suelo',
      rooms: [
        ['Archipiélago de Nubes', 'islas', 'harpia'], ['Coro de Tormenta', 'torre', 'nimbo'],
        ['Cola del Cometa', 'escalera', 'cometa'], ['Mapa de los Vientos', 'arena', 'cartografo']
      ]
    },
    senisa: {
      zone: 'senisa', climate: ['void', 'spores'], title: 'Antesala del Sueño',
      rooms: [
        ['Espejo del Revés', 'arena', 'ecoinverso'], ['Coro de la Aguja', 'torre', 'cantora'],
        ['Umbral de Hilo', 'pilares', 'guardiana'], ['El Sueño de Senisa', 'arena', 'senisa']
      ]
    }
  };

  var ROOM_W = 72;

  function sideExit(side, to, requires, lock) {
    var left = side === 'left';
    return {
      side: side, to: to, pos: 18, span: 4,
      spawn: { x: left ? 68 : 3, y: 20 },
      requires: requires || null, lock: lock || 'Aún no puedes pasar.'
    };
  }

  function build(id, name, zone, mapX, mapY, layoutName, extra) {
    var lay = LAYOUT[layoutName];
    var cfg = {
      id: id, name: name, zone: zone, mapX: mapX, mapY: mapY, w: ROOM_W,
      solids: lay.solids, oneway: lay.oneway, floors: lay.floors, hazards: lay.hazards
    };
    for (var k in extra) cfg[k] = extra[k];
    var room = W.makeRoom(cfg);
    // Las plantillas con suelo propio sustituyen al suelo por defecto.
    W.add(room);
    return room;
  }

  function addTrap(room, type, x, y, w, h, opt) {
    opt = opt || {};
    room.traps.push({
      type: type, x: x * T, y: y * T, w: w * T, h: h * T,
      period: opt.period || 2.6, phase: opt.phase || 0, speed: opt.speed || 1,
      timer: opt.delay || 1.2, dir: opt.dir || 'left', active: false, pulse: 0
    });
  }
  function addMover(room, x, y, w, h, axis, travel, speed, phase) {
    room.movers.push({
      x: x * T, y: y * T, w: w * T, h: h * T, baseX: x * T, baseY: y * T, axis: axis || 'x',
      travel: (travel || 6) * T, speed: speed || 0.8, phase: phase || 0,
      prevX: x * T, prevY: y * T, dx: 0, dy: 0, t: phase || 0
    });
  }

  // ---------- Cadenas de salas ----------
  var created = [];
  var BOSS_OF = {};

  function chain(list, dir, startX, y) {
    // list[0] es la sala anterior ya creada; las demás se crean aquí. dir: 'left' | 'right'
    var back = dir === 'left' ? 'right' : 'left';
    for (var i = 1; i < list.length; i++) {
      var spec = list[i];
      var step = dir === 'left' ? -(i - 1) : (i - 1);
      var exits = [sideExit(back, list[i - 1].id)];
      if (i < list.length - 1) exits.push(sideExit(dir, list[i + 1].id, 'boss:' + spec.boss, 'Algo grande te cierra el paso: ' + SC.BOSS_ARCHETYPES[spec.boss].name + '.'));
      spec.mapX = startX + step; spec.mapY = y;
      spec.exits = exits;
    }
  }

  // Sala-aldea y sala de entrada.
  var hub = {
    id: 'brote', name: 'Aldea Brote', zone: 'aldea', mapX: 8, mapY: 12, w: ROOM_W,
    solids: [[8, 19, 6, 1], [58, 19, 6, 1]],
    oneway: [[28, 16, 5, 1], [44, 16, 5, 1], [36, 12, 6, 1]],
    exits: [
      sideExit('left', 'tierra1'), sideExit('right', 'fuego1')
    ],
    benches: [{ x: 36, y: 22 }],
    lore: ['brote'],
    signs: [{ x: 30, y: 20, text: 'Aldea Brote. Aquí vive quien sabe que es un recuerdo y aun así quiere seguir. Las cuatro tierras se abren a izquierda y derecha; la Antesala, abajo, espera a las cuatro.' }]
  };

  function make(def, extra) {
    var room = W.makeRoom(def);
    W.add(room);
    return room;
  }

  var hubRoom = make(hub);
  hubRoom.element = 'earth'; hubRoom.climate = 'leaves';

  var leftSeq = [{ id: 'brote' }], rightSeq = [{ id: 'brote' }];
  var specs = {};

  function spec(biomeKey, idx) {
    var b = BIOMES[biomeKey], r = b.rooms[idx];
    var id = (biomeKey === 'senisa' ? 'senisa' : biomeKey) + (idx + 1);
    var s = { id: id, name: r[0], layout: r[1], boss: r[2], biome: biomeKey, idx: idx };
    specs[id] = s;
    return s;
  }
  ['tierra', 'agua'].forEach(function (k) { for (var i = 0; i < 4; i++) leftSeq.push(spec(k, i)); });
  ['fuego', 'aire'].forEach(function (k) { for (var i = 0; i < 4; i++) rightSeq.push(spec(k, i)); });
  var finalSeq = [{ id: 'brote' }];
  for (var fi = 0; fi < 4; fi++) finalSeq.push(spec('senisa', fi));

  chain(leftSeq, 'left', 7, 12);
  chain(rightSeq, 'right', 9, 12);
  // La cadena final va por abajo, de izquierda a derecha, y entra por el techo.
  finalSeq.forEach(function (s, i) {
    if (!i) return;
    s.mapX = 8 + (i - 1); s.mapY = 13;
    s.exits = [];
    if (i > 1) s.exits.push(sideExit('left', finalSeq[i - 1].id));
    if (i < 4) s.exits.push(sideExit('right', finalSeq[i + 1].id, 'boss:' + s.boss, 'Un eco se interpone: ' + SC.BOSS_ARCHETYPES[s.boss].name + '.'));
  });
  // La primera sala de las dos cadenas se enlaza con el pueblo por el lado contrario.
  [leftSeq, rightSeq].forEach(function (seq, n) {
    var dir = n === 0 ? 'left' : 'right';
    seq[1].exits[0] = sideExit(dir === 'left' ? 'right' : 'left', 'brote');
  });
  // En la cadena izquierda los pasos hacia el pueblo van a la derecha; en la derecha, a la izquierda.

  var PRIZES = {
    tierra: [{ i: 1, type: 'geo', amount: 160 }, { i: 2, type: 'mask', mask: 'cantera' }, { i: 3, type: 'soul' }],
    agua: [{ i: 1, type: 'geo', amount: 200 }, { i: 2, type: 'mask', mask: 'perla' }, { i: 3, type: 'nail' }],
    fuego: [{ i: 1, type: 'geo', amount: 220 }, { i: 2, type: 'mask', mask: 'magma' }, { i: 3, type: 'soul' }],
    aire: [{ i: 1, type: 'geo', amount: 240 }, { i: 2, type: 'mask', mask: 'nube' }, { i: 3, type: 'soul' }],
    senisa: [{ i: 1, type: 'geo', amount: 300 }, { i: 2, type: 'geo', amount: 350 }]
  };

  var SIGN_TEXT = {
    tierra: 'Las raíces recuerdan a quienes se enterraron aquí. No pises sin pedir permiso.',
    agua: 'La marea sube cuando alguien recuerda. Respira hondo y no mires la luz.',
    fuego: 'El suelo late. Lo que arde aquí no es leña: es lo que no se dijo.',
    aire: 'Aquí no hay suelo, solo corrientes. Salta, y confía en el siguiente salto.',
    senisa: 'Ya no queda nadie más que tú y lo que queda de ella.'
  };

  var allSpecs = [];
  leftSeq.concat(rightSeq).concat(finalSeq).forEach(function (s) { if (s.biome) allSpecs.push(s); });

  allSpecs.forEach(function (s) {
    var b = BIOMES[s.biome];
    var foes = BIOME_FOES[s.biome].slice(0, s.idx === 3 ? 0 : 2 + (s.idx > 0 ? 1 : 0)).map(function (f) { return foe(f[0], f[1], f[2], f[3] + s.idx); });
    var pickups = [];
    PRIZES[s.biome].forEach(function (p) {
      if (p.i !== s.idx) return;
      var px = LAYOUT[s.layout].prize[0], py = LAYOUT[s.layout].prize[1];
      var pk = { type: p.type, amount: p.amount || 0, x: px, y: py };
      if (p.mask) pk.mask = p.mask;
      pickups.push(pk);
    });
    if (s.idx === 0) pickups.push({ type: 'geo', amount: 80, x: 30, y: 20 });
    var room = build(s.id, s.name, b.zone, s.mapX, s.mapY, s.layout, {
      exits: s.exits, enemies: foes, pickups: pickups,
      bosses: [{ type: s.boss, x: 46, y: 9 }],
      benches: s.idx === 0 ? [{ x: s.biome === 'senisa' ? 36 : (s.exits[0].side === 'left' ? 66 : 5), y: 22 }] : [],
      lore: [s.id],
      signs: s.idx === 0 ? [{ x: s.exits[0].side === 'left' ? 62 : 8, y: 20, text: b.title + '. ' + SIGN_TEXT[s.biome] }] : []
    });
    room.element = b.climate[0]; room.climate = b.climate[1];
    BOSS_OF[s.id] = s.boss;
    created.push(room);
  });

  // Pasajes por interacción (E): del pueblo a la Antesala (cerrado hasta vencer a las cuatro tierras) y de vuelta.
  W.get('brote').secrets.push({ id: 'brote_antesala', x: 46 * T, y: 20 * T, to: 'senisa1', spawn: { x: 6 * T, y: 20 * T },
    text: 'Descender a la Antesala del Sueño', requires: 'bosses:obelisco,faro,cenizo,cartografo',
    lock: 'Una escalera de hilo baja a la Antesala, pero las cuatro tierras aún no han hablado: Obelisco, Faro, Cenizo y Cartógrafo.' });
  W.get('brote').secrets.push({ id: 'brote_alba', x: 14 * T, y: 20 * T, to: 'alba6', spawn: { x: 4 * T, y: 20 * T }, text: 'Volver a la grieta del Alba' });
  W.get('senisa1').secrets.push({ id: 'antesala_arriba', x: 6 * T, y: 20 * T, to: 'brote', spawn: { x: 46 * T, y: 20 * T }, text: 'Subir a la Aldea Brote' });

  // La cadena final tiene sus propios bancos de descanso antes de Senisa.
  W.get('senisa3').benches.push({ x: 6 * T, y: 22 * T });
  W.get('senisa4').benches.push({ x: 6 * T, y: 22 * T });

  // Trampas y plataformas móviles de las salas principales.
  addTrap(W.get('tierra3'), 'spikes', 40, 21, 5, 1, { period: 3 });
  addTrap(W.get('agua2'), 'dart', 66, 18, 1, 1, { dir: 'left', period: 2.4 });
  addTrap(W.get('fuego2'), 'spikes', 30, 21, 6, 1, { period: 2.6 });
  addTrap(W.get('fuego3'), 'dart', 66, 18, 1, 1, { dir: 'left', period: 2 });
  addMover(W.get('aire1'), 15, 12, 4, 1, 'y', 6, 0.9);
  addMover(W.get('aire3'), 33, 18, 4, 1, 'x', 10, 0.8);
  addTrap(W.get('senisa2'), 'dart', 3, 18, 1, 1, { dir: 'right', period: 2.2 });
  addTrap(W.get('senisa3'), 'spikes', 33, 21, 6, 1, { period: 2.2 });

  // ---------- Entrada desde el Alba ----------
  // El alba no era el final: el sol mentiroso abre una grieta hacia las Tierras de Senisa.
  (function () {
    var room = W.get('alba6');
    var from = 18 * T, until = 22 * T, out = [];
    room.solids.forEach(function (s) {
      if (s.x !== 0 || s.w !== T || s.y >= until || s.y + s.h <= from) { out.push(s); return; }
      if (s.y < from) out.push({ x: s.x, y: s.y, w: s.w, h: from - s.y });
      if (s.y + s.h > until) out.push({ x: s.x, y: until, w: s.w, h: s.y + s.h - until });
    });
    room.solids = out;
    room.exits = room.exits.filter(function (e) { return e.side !== 'left' || e.to; });
    room.exits.push({
      side: 'left', to: 'brote', spawn: { x: 48 * T, y: 20 * T },
      requires: 'boss:alba6', lock: 'El sol mentiroso aún brilla. Derrótalo para que la grieta se abra.',
      rect: W.rect(0, 18, 0.5, 4), once: null, hidden: null
    });
  })();

  // ---------- Salas ocultas ----------
  // Cada una se abre con una grieta (E). Hay recompensas, máscaras y alguna trampa mortal.
  var HID = [
    { id: 'oculta8', name: 'Madriguera de Oro Viejo', zone: 'tesoro', layout: 'pilares', from: 'tierra2', at: 8, back: 8, hint: 'La roca suena hueca justo bajo las raíces.', lore: 'oculto_t',
      foes: [], trap: 'spikes', loot: [['geo', 350, 24, 11], ['geo', 350, 46, 11], ['mask', 0, 35, 17, 'cartografo']] },
    { id: 'oculta9', name: 'Nido de Cumulonimbo', zone: 'secreto', layout: 'islas', from: 'aire2', at: 36, back: 36, hint: 'Una corriente fría se cuela por una rendija del suelo.', lore: 'oculto_a',
      foes: [foe('polilla', 30, 8, 3)], loot: [['soul', 0, 31, 8], ['geo', 300, 38, 11], ['geo', 200, 17, 14]] },
    { id: 'oculta10', name: 'Perlera Sumergida', zone: 'tesoro', layout: 'fosa', from: 'agua3', at: 62, back: 62, hint: 'Hay un brillo que no refleja nada, detrás de la columna.', lore: 'oculto_w',
      foes: [foe('medusa_m', 36, 8, 3)], loot: [['geo', 450, 36, 14], ['nail', 0, 60, 20]] },
    { id: 'oculta11', name: 'Forja Prohibida', zone: 'fuego', layout: 'escalera', from: 'fuego3', at: 44, back: 44, hint: 'El muro está caliente solo en un punto.', lore: 'oculto_f',
      foes: [], trap: 'both', loot: [['soul', 0, 33, 8], ['geo', 600, 44, 11]] },
    { id: 'oculta12', name: 'Jaula Falsa', zone: 'camaras', layout: 'terrazas', from: 'brote', at: 62, back: 62, hint: 'Una puerta demasiado bonita para ser verdad.', lore: 'oculto_j',
      foes: [], trap: 'cage', loot: [['geo', 800, 38, 11]] },
    { id: 'oculta13', name: 'Cámara de los Nombres', zone: 'senisa', layout: 'arena', from: 'senisa1', at: 62, back: 62, hint: 'Alguien susurra tu nombre desde dentro de la pared.', lore: 'oculto_n',
      foes: [], loot: [['mask', 0, 36, 11, 'senisa'], ['soul', 0, 19, 14], ['geo', 500, 50, 14]] }
  ];

  var doors = SC.SECRET_DOORS || [];
  HID.forEach(function (h, n) {
    var room = build(h.id, h.name, h.zone, n + 1, 14, h.layout, {
      exits: [], enemies: h.foes, lore: [h.lore], benches: [],
      pickups: h.loot.map(function (l) { var pk = { type: l[0], amount: l[1], x: l[2], y: l[3] }; if (l[4]) pk.mask = l[4]; return pk; }),
      signs: [{ x: 6, y: 20, text: h.name + '. ' + (SC.LORE[h.lore] ? SC.LORE[h.lore].text : '') }]
    });
    var door = 'muro_' + h.id;
    doors.push(door);
    var from = W.get(h.from);
    from.secrets.push({ id: door, x: h.at * T, y: 20 * T, to: h.id, spawn: { x: 3 * T, y: 19 * T }, text: h.hint });
    room.secrets.push({ id: 'volver_' + h.id, x: 3 * T, y: 20 * T, to: h.from, spawn: { x: h.back * T, y: 19 * T }, text: 'Volver por la grieta' });
    var air = { tesoro: ['earth', 'dust'], secreto: ['earth', 'spores'], fuego: ['fire', 'embers'], camaras: ['void', 'void'], senisa: ['void', 'spores'] }[h.zone];
    room.element = air[0]; room.climate = air[1];
    if (h.trap === 'spikes' || h.trap === 'both') {
      addTrap(room, 'spikes', 18, 21, 6, 1, { period: 2.4 });
      addTrap(room, 'spikes', 44, 21, 6, 1, { period: 2.4, phase: 0.5 });
    }
    if (h.trap === 'both') {
      addTrap(room, 'dart', 66, 18, 1, 1, { dir: 'left', period: 1.8 });
      addTrap(room, 'dart', 66, 12, 1, 1, { dir: 'left', period: 1.8, delay: 0.9 });
    }
    if (h.trap === 'cage') {
      // La jaula falsa: la recompensa está rodeada de pinchos cíclicos y dardos cruzados.
      addTrap(room, 'spikes', 14, 21, 10, 1, { period: 1.9 });
      addTrap(room, 'spikes', 46, 21, 10, 1, { period: 1.9, phase: 0.5 });
      addTrap(room, 'dart', 3, 18, 1, 1, { dir: 'right', period: 1.6 });
      addTrap(room, 'dart', 68, 18, 1, 1, { dir: 'left', period: 1.6, delay: 0.8 });
    }
    SC.SECRETS.push({ id: h.id, name: h.name, from: h.from });
  });
  SC.SECRET_DOORS = doors;

  // ---------- Datos para otras partes del juego ----------
  SC.TIERRAS = { BIOMES: BIOMES, BOSS_OF: BOSS_OF, HIDDEN: HID, ROOMS: created, FINAL: ['ecoinverso', 'cantora', 'guardiana', 'senisa'] };

  // Aspecto de los jefes nuevos (los cuerpos propios se dibujan en sprites.js).
  var look = {
    raizmadre: 'plant', cantero: 'golem', topo: 'worm', obelisco: 'golem',
    coral: 'plant', medusa: 'medusa', kraken: 'worm', faro: 'bell',
    salamandra: 'salamandra', forjador: 'knight', volcan: 'furnace', cenizo: 'phoenix',
    harpia: 'harpia', nimbo: 'choir', cometa: 'phoenix', cartografo: 'mirror',
    ecoinverso: 'mirror', cantora: 'choir', guardiana: 'knight', senisa: 'senisa'
  };
  if (SC.Sprites && SC.Sprites.bossLook) for (var lk in look) SC.Sprites.bossLook[lk] = look[lk];
  SC.TIERRAS.LOOK = look;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
