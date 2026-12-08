// Acto IV: cuatro regiones nuevas, siete niveles ocultos, enemigos y jefes añadidos.
(function (SC) {
  'use strict';

  var W = SC.World;
  var T = SC.TILE;

  SC.ENEMY_SIZE = {
    spitter: [24, 22], wisp: [24, 22], sentinel: [30, 28],
    knight: [36, 40], siren: [30, 30], thorn: [36, 36],
    brasa: [26, 22], arquero: [22, 32], murcielago: [24, 20], escarabajo: [34, 24],
    cuervo: [26, 22], polilla: [24, 20], babosa: [26, 20], topillo: [26, 20], escorpion: [30, 20], cangrejo: [28, 20],
    medusa_m: [26, 22], salamandra_m: [32, 20], nube: [32, 22], sombra_m: [24, 32]
  };

  // Zonas con vegetación propia: la capa verde de naturaleza no les corresponde.
  SC.OWN_SCENERY = { ascuas: 1, glaciar: 1, abismo: 1, relojeria: 1, tesoro: 1, espejismo: 1 };

  // ---------- Armas, jefes y memorias ----------

  [
    { id: 'hoja_magma', name: 'Hoja de magma', cls: 'Espada', dmg: 4, reach: 40, speed: 0.34, kind: 'melee', color: '#ff9a4a', desc: 'Todavía gotea el corazón del jardín.', price: 0 },
    { id: 'pica_escarcha', name: 'Pica de escarcha', cls: 'Lanza', dmg: 3, reach: 62, speed: 0.36, kind: 'melee', stun: 0.3, color: '#bfe6ff', desc: 'Larga y fría: detiene un instante a quien toca.', price: 0 },
    { id: 'garra_abisal', name: 'Garra abisal', cls: 'Garra', dmg: 3, reach: 30, speed: 0.2, kind: 'melee', lifesteal: 2, color: '#6af0d8', desc: 'Bebe alma como el fondo bebe la luz.', price: 0 },
    { id: 'martillo_reloj', name: 'Martillo de engranajes', cls: 'Martillo', dmg: 5, reach: 34, speed: 0.5, kind: 'melee', kb: 440, color: '#e0b661', desc: 'Cada golpe adelanta una hora.', price: 0 }
  ].forEach(function (w) {
    SC.WEAPONS.push(w);
    SC.weaponById[w.id] = w;
  });

  var bosses = {
    fenix: { name: 'FÉNIX DE ESCORIA', hp: 56, speed: 58, patterns: ['dive', 'meteor', 'fan'], color: '#7a3226', eye: '#ffd27a', w: 62, h: 52, reward: 'hoja_magma', lore: 'ascuas2', phases: 3 },
    yeti: { name: 'EL INVIERNO QUE ANDA', hp: 60, speed: 44, patterns: ['leap', 'shock', 'tears'], color: '#7d93ad', eye: '#c8f4ff', w: 62, h: 60, reward: 'pica_escarcha', lore: 'glaciar2' },
    leviatan: { name: 'LA LINTERNA ABISAL', hp: 62, speed: 52, patterns: ['teleport', 'whirl', 'web'], color: '#1f4a56', eye: '#7affdc', w: 64, h: 50, reward: 'garra_abisal', lore: 'abismo2', phases: 3 },
    relojero: { name: 'EL ÚLTIMO RELOJERO', hp: 68, speed: 48, patterns: ['laser', 'charge', 'spin', 'clone'], color: '#6a5534', eye: '#ffe29a', w: 56, h: 62, reward: 'martillo_reloj', lore: 'reloj2', phases: 3 }
  };
  for (var key in bosses) SC.BOSS_ARCHETYPES[key] = bosses[key];

  var lore = {
    ascuas1: ['XII. El jardín que arde', 'Plantaron brasas esperando flores. Algunas brotaron.'],
    ascuas2: ['El ave de escoria', 'Murió tantas veces que olvidó cómo quedarse en cenizas.'],
    glaciar1: ['XIII. El hielo paciente', 'Bajo la escarcha duermen cartas que nadie llegó a enviar.'],
    glaciar2: ['El invierno que anda', 'No quería hacer daño. Solo buscaba algo caliente que abrazar.'],
    abismo1: ['XIV. La luz de abajo', 'Donde no llega el sol, cada criatura aprendió a ser su propia lámpara.'],
    abismo2: ['La linterna', 'Quien siguió su luz no volvió a preguntar la hora.'],
    reloj1: ['XV. La relojería', 'Intentaron atrasar el final dando cuerda al reino entero.'],
    reloj2: ['El último relojero', 'Sigue contando. Nadie le dijo que ya podía parar.'],
    oculto1: ['La bóveda', 'Guardaron todo el oro. No les quedó nadie a quien pagar.'],
    oculto2: ['El primer sueño', 'Antes de la ceniza, alguien soñó este lugar y sonrió.']
  };
  for (var id in lore) SC.LORE[id] = { title: lore[id][0], chapter: 4, text: lore[id][1] };

  // ---------- Formas de sala (en casillas) ----------

  var SHAPES = {
    terrazas: {
      solids: [[8, 19, 6, 1], [15, 16, 5, 1], [22, 13, 6, 1], [30, 16, 5, 1], [37, 19, 5, 1]],
      oneway: [[14, 10, 5, 1], [31, 10, 5, 1]]
    },
    fosas: {
      floors: [[0, 22, 12, 2], [16, 22, 11, 2], [31, 22, 17, 2], [12, 23, 4, 1], [27, 23, 4, 1]],
      hazards: [[12, 22, 4, 1], [27, 22, 4, 1]],
      solids: [[8, 19, 4, 1], [19, 18, 5, 1], [34, 18, 5, 1]],
      oneway: [[13, 15, 4, 1], [26, 14, 5, 1]]
    },
    torre: {
      solids: [[7, 19, 5, 1], [14, 16, 5, 1], [7, 13, 5, 1], [14, 10, 6, 1], [23, 8, 9, 1], [35, 11, 5, 1], [35, 19, 6, 1]],
      oneway: [[29, 15, 5, 1]]
    },
    pilares: {
      solids: [[12, 19, 2, 3], [22, 19, 3, 3], [33, 19, 2, 3], [16, 15, 5, 1], [27, 15, 5, 1]],
      oneway: [[7, 16, 4, 1], [21, 11, 6, 1], [37, 16, 5, 1]]
    },
    caverna: {
      solids: [[9, 1, 5, 8], [25, 1, 7, 9], [40, 1, 3, 6], [7, 18, 5, 1], [18, 17, 6, 1], [35, 18, 6, 1]],
      oneway: [[13, 14, 4, 1], [30, 14, 4, 1]]
    },
    arena: {
      solids: [[6, 18, 6, 1], [36, 18, 6, 1]],
      oneway: [[13, 14, 7, 1], [28, 14, 7, 1]]
    },
    santuario: {
      solids: [[10, 19, 5, 1], [18, 16, 12, 1], [33, 19, 5, 1]],
      oneway: [[11, 13, 5, 1], [32, 13, 5, 1], [20, 10, 8, 1]]
    }
  };

  function px(list) {
    return list.map(function (r) { return W.rect(r[0], r[1], r[2], r[3]); });
  }

  function foe(type, x, y, hp) {
    return { type: type, x: x, y: y, hp: hp || 2, soul: 2, geo: 8 + (hp || 2) * 5 };
  }

  function sideExit(side, to, requires, lock) {
    return {
      side: side, to: to, pos: 18, span: 4,
      spawn: { x: side === 'right' ? 3 : 44, y: 20 },
      requires: requires || null, lock: lock || 'No puedes pasar todavía.'
    };
  }

  function build(cfg) {
    var shape = SHAPES[cfg.shape];
    var room = W.makeRoom({
      id: cfg.id, name: cfg.name, zone: cfg.zone, mapX: cfg.mapX, mapY: cfg.mapY,
      solids: shape.solids, floors: shape.floors, hazards: shape.hazards, oneway: shape.oneway,
      enemies: cfg.enemies, pickups: cfg.pickups, bosses: cfg.bosses, signs: cfg.signs,
      benches: cfg.benches, lore: cfg.lore, exits: cfg.exits || []
    });
    W.add(room);
    return room;
  }

  // Abre un hueco en el muro de una sala ya existente y añade la salida.
  function openDoor(roomId, side, to, requires, lock) {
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
      side: side, to: to,
      spawn: { x: (side === 'right' ? 3 : 44) * T, y: 20 * T },
      requires: requires || null, lock: lock || 'No puedes pasar todavía.',
      rect: W.rect(side === 'left' ? 0 : room.w - 0.5, 18, 0.5, 4), once: null, hidden: null
    });
  }

  // ---------- Regiones ----------

  var REGIONS = [
    {
      zone: 'ascuas', host: 'fuego', side: 'right', map: [0, 7], boss: 'fenix', lore: ['ascuas1', 'ascuas2'],
      lock: null, requires: null,
      names: ['Umbral de Brasas', 'Huerto Incandescente', 'Torre de Humo', 'Río de Escoria', 'Nido del Fénix'],
      shapes: ['terrazas', 'fosas', 'torre', 'caverna', 'arena'],
      enemies: [
        [foe('brasa', 22, 20), foe('murcielago', 26, 8), foe('crawler', 40, 20)],
        [foe('brasa', 20, 20), foe('brasa', 38, 20), foe('arquero', 36, 16, 3)],
        [foe('murcielago', 22, 4), foe('arquero', 25, 6, 3), foe('escarabajo', 28, 20, 3)],
        [foe('escarabajo', 16, 20, 3), foe('brasa', 30, 20, 3), foe('murcielago', 36, 6, 3)],
        []
      ],
      prize: 'geo'
    },
    {
      zone: 'glaciar', host: 'cima', side: 'left', map: [11, 7], boss: 'yeti', lore: ['glaciar1', 'glaciar2'],
      lock: null, requires: null,
      names: ['Paso Helado', 'Lago de Cristal', 'Campanas de Escarcha', 'Gruta Azul', 'Trono del Invierno'],
      shapes: ['pilares', 'fosas', 'terrazas', 'caverna', 'arena'],
      enemies: [
        [foe('arquero', 29, 13, 3), foe('crawler', 18, 20), foe('murcielago', 24, 6)],
        [foe('hopper', 20, 20, 3), foe('escarabajo', 38, 20, 3), foe('wisp', 26, 8)],
        [foe('arquero', 24, 11, 3), foe('murcielago', 12, 5, 3), foe('sentinel', 28, 20, 3)],
        [foe('escarabajo', 20, 20, 4), foe('murcielago', 18, 8, 3), foe('spitter', 30, 20, 3)],
        []
      ],
      prize: 'soul'
    },
    {
      zone: 'abismo', host: 'cripta', side: 'left', map: [0, 8], boss: 'leviatan', lore: ['abismo1', 'abismo2'],
      requires: 'doublejump', lock: 'La oscuridad es demasiado honda para un solo salto.',
      names: ['Boca del Abismo', 'Jardín de Medusas', 'Columnas Sumergidas', 'Pozo de Linternas', 'Corazón Abisal'],
      shapes: ['caverna', 'santuario', 'pilares', 'fosas', 'arena'],
      enemies: [
        [foe('wisp', 16, 8, 3), foe('murcielago', 22, 6, 3), foe('spitter', 30, 20, 3)],
        [foe('brasa', 16, 20, 3), foe('wisp', 24, 6, 3), foe('arquero', 23, 14, 3)],
        [foe('escarabajo', 18, 20, 4), foe('murcielago', 28, 5, 3), foe('wisp', 38, 8, 3)],
        [foe('sentinel', 20, 20, 4), foe('arquero', 36, 16, 3), foe('murcielago', 24, 6, 3)],
        []
      ],
      prize: 'mask'
    },
    {
      zone: 'relojeria', host: 'santuario', side: 'left', map: [6, 8], boss: 'relojero', lore: ['reloj1', 'reloj2'],
      requires: 'boss:warden', lock: 'La puerta de latón espera a que caiga el Velador.',
      names: ['Antesala de Latón', 'Sala de Péndulos', 'La Gran Torre', 'Fábrica de Horas', 'La Maquinaria'],
      shapes: ['santuario', 'pilares', 'torre', 'fosas', 'arena'],
      enemies: [
        [foe('sentinel', 24, 14, 4), foe('arquero', 40, 20, 3), foe('wisp', 20, 6, 3)],
        [foe('escarabajo', 18, 20, 4), foe('sentinel', 28, 20, 4), foe('murcielago', 24, 5, 4)],
        [foe('arquero', 27, 6, 4), foe('wisp', 12, 6, 3), foe('escarabajo', 28, 20, 4)],
        [foe('arquero', 36, 16, 4), foe('brasa', 20, 20, 4), foe('sentinel', 40, 20, 4)],
        []
      ],
      prize: 'nail'
    }
  ];

  var SIGNS = {
    ascuas: 'El suelo está tibio. Los escarabajos avisan antes de rodar: salta o haz parry.',
    glaciar: 'Los arqueros apuntan antes de soltar. Una flecha devuelta también hiere.',
    abismo: 'Los murciélagos tiemblan antes de caer en picado.',
    relojeria: 'Todo aquí repite su compás. Escúchalo.'
  };

  REGIONS.forEach(function (reg) {
    var dir = reg.side, back = dir === 'right' ? 'left' : 'right';
    var ids = reg.names.map(function (n, i) { return reg.zone + (i + 1); });
    reg.names.forEach(function (name, i) {
      var step = dir === 'right' ? i : 4 - i;
      var exits = [sideExit(back, i === 0 ? reg.host : ids[i - 1])];
      if (i < 4) exits.push(sideExit(dir, ids[i + 1]));
      var pickups = [];
      if (i === 1) pickups.push({ type: 'geo', amount: 140, x: 28, y: 12 });
      if (i === 2) pickups.push({ type: reg.prize, amount: 220, x: reg.shapes[i] === 'torre' ? 27 : 24, y: reg.shapes[i] === 'torre' ? 6 : 13 });
      if (i === 3) pickups.push({ type: 'geo', amount: 180, x: 9, y: 16 });
      var cfg = {
        id: ids[i], name: name, zone: reg.zone, mapX: reg.map[0] + step, mapY: reg.map[1], shape: reg.shapes[i],
        enemies: reg.enemies[i], pickups: pickups, exits: exits,
        benches: i === 0 || i === 3 ? [{ x: dir === 'right' ? 4 : 42, y: 22 }] : [],
        lore: [reg.lore[i === 4 ? 1 : 0]],
        bosses: i === 4 ? [{ type: reg.boss, x: 23, y: 12 }] : [],
        signs: i === 0 ? [{ x: dir === 'right' ? 9 : 38, y: 20, text: name + '. ' + SIGNS[reg.zone] }] : []
      };
      build(cfg);
    });
    openDoor(reg.host, reg.side, ids[0], reg.requires, reg.lock);
    var hostW = W.get(reg.host).w;
    W.get(ids[0]).exits.forEach(function (e) {
      if (e.to === reg.host && e.side === 'left') e.spawn.x = (hostW - 4) * T;
    });
    var climate = { ascuas: ['fire', 'heat'], glaciar: ['air', 'snow'], abismo: ['water', 'bubbles'], relojeria: ['earth', 'dust'] }[reg.zone];
    ids.forEach(function (id) { W.get(id).element = climate[0]; W.get(id).climate = climate[1]; });
  });

  // ---------- Niveles ocultos ----------

  var doors = ['muroSantuario', 'muroVerde', 'muroCripta', 'muroMinas', 'muroCima', 'muroArchivo'];
  for (var sn = 7; sn <= 14; sn++) doors.push('murosecreto' + sn);

  var HIDDEN = [
    { id: 'oculta1', name: 'Bóveda Dorada', zone: 'tesoro', shape: 'santuario', map: [0, 9], from: 'ascuas2', at: 22, back: 22,
      hint: 'El aire detrás de la roca huele a metal.', lore: 'oculto1', foes: [foe('escarabajo', 22, 20, 4)],
      loot: [['geo', 200, 12, 17], ['geo', 250, 23, 8], ['geo', 200, 35, 17], ['geo', 150, 13, 11]] },
    { id: 'oculta2', name: 'Cámara del Primer Sueño', zone: 'espejismo', shape: 'torre', map: [1, 9], from: 'oculta1', at: 42, back: 42,
      hint: 'Un secreto dentro de otro secreto.', lore: 'oculto2', foes: [],
      loot: [['mask', 0, 25, 6], ['soul', 0, 37, 9], ['geo', 400, 9, 11]] },
    { id: 'oculta3', name: 'Jardín del Espejismo', zone: 'espejismo', shape: 'terrazas', map: [2, 9], from: 'glaciar3', at: 26, back: 26,
      hint: 'El hielo refleja flores que no están aquí.', lore: 'oculto2', foes: [foe('wisp', 24, 6, 3)],
      loot: [['soul', 0, 24, 11], ['geo', 220, 16, 8], ['geo', 160, 33, 14]] },
    { id: 'oculta4', name: 'Nido de Luciérnagas', zone: 'secreto', shape: 'caverna', map: [3, 9], from: 'abismo2', at: 40, back: 40,
      hint: 'Una luz pequeña se cuela por la grieta.', lore: 'secretos', foes: [foe('murcielago', 20, 6, 3)],
      loot: [['mask', 0, 20, 15], ['geo', 260, 37, 16]] },
    { id: 'oculta5', name: 'Taller Olvidado', zone: 'relojeria', shape: 'pilares', map: [4, 9], from: 'relojeria2', at: 29, back: 29,
      hint: 'Se oye un tictac dentro del muro.', lore: 'reloj1', foes: [foe('sentinel', 28, 20, 4)],
      loot: [['nail', 0, 18, 13], ['geo', 300, 29, 13]] },
    { id: 'oculta6', name: 'Santuario Sumergido en Niebla', zone: 'tesoro', shape: 'fosas', map: [5, 9], from: 'niebla', at: 16, back: 16,
      hint: 'La niebla entra por una rendija que no sale a ningún sitio.', lore: 'oculto1', foes: [foe('arquero', 36, 16, 3)],
      loot: [['soul', 0, 21, 16], ['geo', 180, 36, 15]] },
    { id: 'oculta7', name: 'Armería del Velador', zone: 'fortaleza', shape: 'terrazas', map: [6, 9], from: 'fortaleza', at: 16, back: 16,
      hint: 'Detrás del estandarte hay aire frío.', lore: 'armas7', foes: [foe('escarabajo', 24, 20, 3), foe('arquero', 25, 11, 3)],
      loot: [['mask', 0, 24, 11], ['geo', 240, 39, 17]] }
  ];

  HIDDEN.forEach(function (h) {
    var room = build({
      id: h.id, name: h.name, zone: h.zone, mapX: h.map[0], mapY: h.map[1], shape: h.shape,
      enemies: h.foes, lore: [h.lore], benches: [], exits: [],
      pickups: h.loot.map(function (l) { return { type: l[0], amount: l[1], x: l[2], y: l[3] }; }),
      signs: [{ x: 5, y: 20, text: h.name + '. ' + SC.LORE[h.lore].text }]
    });
    var door = 'muro_' + h.id;
    doors.push(door);
    var from = W.get(h.from);
    from.secrets.push({ id: door, x: h.at * T, y: 20 * T, to: h.id, spawn: { x: 3 * T, y: 19 * T }, text: h.hint });
    room.secrets.push({ id: 'volver_' + h.id, x: 3 * T, y: 20 * T, to: h.from, spawn: { x: h.back * T, y: 19 * T }, text: 'Volver por la grieta' });
    var air = { tesoro: ['earth', 'dust'], espejismo: ['void', 'spores'], secreto: ['earth', 'spores'], relojeria: ['earth', 'dust'], fortaleza: ['earth', 'embers'] }[h.zone];
    room.element = air[0]; room.climate = air[1];
    SC.SECRETS.push({ id: h.id, name: h.name, from: h.from });
  });
  SC.SECRET_DOORS = doors;

  // ---------- Más contenido en las salas originales ----------

  var EXTRA = {
    verde: [foe('murcielago', 30, 6)],
    cruce: [foe('arquero', 22, 10)],
    minas: [foe('escarabajo', 36, 20, 3)],
    cripta: [foe('murcielago', 24, 6, 3)],
    fortaleza: [foe('arquero', 22, 13, 3)],
    cima: [foe('murcielago', 18, 5, 3)],
    archivo: [foe('arquero', 25, 20, 3)]
  };
  Object.keys(EXTRA).forEach(function (roomId) {
    var room = W.get(roomId);
    EXTRA[roomId].forEach(function (e) {
      room.enemies.push({ type: e.type, x: e.x * T, y: e.y * T, dir: -1, hp: e.hp, damage: 1, soul: e.soul, geo: e.geo });
    });
  });
  // Peldaños extra en salas abiertas.
  W.get('santuario').oneway = W.get('santuario').oneway.concat(px([[22, 10, 5, 1]]));
  W.get('cripta').oneway = W.get('cripta').oneway.concat(px([[21, 18, 4, 1]]));
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
