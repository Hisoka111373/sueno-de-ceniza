(function (SC) {
  'use strict';

  var T = SC.TILE;

  function rect(x, y, w, h) {
    return { x: x * T, y: y * T, w: w * T, h: h * T };
  }

  function segments(total, gaps) {
    var sorted = gaps.slice().sort(function (a, b) { return a[0] - b[0]; });
    var out = [], at = 0;
    for (var i = 0; i < sorted.length; i++) {
      var g = sorted[i];
      if (g[0] > at) out.push([at, g[0]]);
      at = Math.max(at, g[1]);
    }
    if (at < total) out.push([at, total]);
    return out;
  }

  function makeRoom(cfg) {
    var w = cfg.w || SC.ROOM_W;
    var h = cfg.h || SC.ROOM_H;
    var room = {
      id: cfg.id, name: cfg.name, zone: cfg.zone || cfg.id,
      w: w, h: h, mapX: cfg.mapX, mapY: cfg.mapY,
      solids: [], oneway: [], hazards: [], water: [],
      exits: [], benches: [], enemies: [], pickups: [], signs: [],
      npcs: [], bosses: [], secrets: [], lore: [], traps: [], movers: [],
      decor: cfg.decor || []
    };
    var exits = cfg.exits || [];
    var gapsL = [], gapsR = [], gapsT = [], gapsB = [];
    for (var i = 0; i < exits.length; i++) {
      var e = exits[i];
      if (!e.to) continue;
      if (e.side === 'left') gapsL.push([e.pos, e.pos + e.span]);
      if (e.side === 'right') gapsR.push([e.pos, e.pos + e.span]);
      if (e.side === 'top') gapsT.push([e.pos, e.pos + e.span]);
      if (e.side === 'bottom') gapsB.push([e.pos, e.pos + e.span]);
    }
    var sL = segments(h, gapsL), sR = segments(h, gapsR);
    var sT = segments(w, gapsT), sB = segments(w, gapsB);
    for (i = 0; i < sL.length; i++) room.solids.push(rect(0, sL[i][0], 1, sL[i][1] - sL[i][0]));
    for (i = 0; i < sR.length; i++) room.solids.push(rect(w - 1, sR[i][0], 1, sR[i][1] - sR[i][0]));
    for (i = 0; i < sT.length; i++) room.solids.push(rect(sT[i][0], 0, sT[i][1] - sT[i][0], 1));
    for (i = 0; i < sB.length; i++) room.solids.push(rect(sB[i][0], h - 2, sB[i][1] - sB[i][0], 2));

    function addRects(field) {
      var arr = cfg[field] || [];
      for (var j = 0; j < arr.length; j++) room[field].push(rect(arr[j][0], arr[j][1], arr[j][2], arr[j][3]));
    }
    addRects('solids');
    addRects('oneway');
    addRects('hazards');
    addRects('water');
    if (cfg.floors) {
      room.solids = room.solids.filter(function (s) { return s.y !== (h - 2) * T; });
      for (var f = 0; f < cfg.floors.length; f++) room.solids.push(rect(cfg.floors[f][0], cfg.floors[f][1], cfg.floors[f][2], cfg.floors[f][3]));
    }

    for (i = 0; i < exits.length; i++) {
      var ex = exits[i];
      var r;
      if (ex.side === 'left') r = rect(0, ex.pos, 0.5, ex.span);
      else if (ex.side === 'right') r = rect(w - 0.5, ex.pos, 0.5, ex.span);
      else if (ex.side === 'top') r = rect(ex.pos, 0, ex.span, 0.5);
      else r = rect(ex.pos, h - 0.5, ex.span, 0.5);
      room.exits.push({
        side: ex.side, to: ex.to,
        spawn: ex.spawn ? { x: ex.spawn.x * T, y: ex.spawn.y * T } : { x: 3 * T, y: 19 * T },
        requires: ex.requires || null, lock: ex.lock || 'No puedes pasar todavía.',
        rect: r, once: ex.once || null, hidden: ex.hidden || null
      });
    }
    room.benches = (cfg.benches || []).map(function (b) { return { x: b.x * T, y: b.y * T }; });
    room.enemies = (cfg.enemies || []).map(function (e) {
      return {
        type: e.type, x: e.x * T, y: e.y * T, dir: e.dir || 1,
        hp: e.hp || 1, damage: e.damage || 1, soul: e.soul || 1,
        geo: e.geo === undefined ? 5 : e.geo, elite: !!e.elite, look: e.look || null
      };
    });
    room.pickups = (cfg.pickups || []).map(function (p) {
      var pk = { type: p.type, x: p.x * T, y: p.y * T, amount: p.amount || 0 };
      if (p.mask) pk.mask = p.mask;
      if (p.note) pk.note = p.note;
      return pk;
    });
    room.signs = (cfg.signs || []).map(function (s) {
      return { x: s.x * T, y: s.y * T, text: s.text };
    });
    room.npcs = (cfg.npcs || []).map(function (n) {
      var np = { type: n.type, x: n.x * T, y: n.y * T };
      for (var nk in n) if (nk !== 'x' && nk !== 'y' && nk !== 'type') np[nk] = n[nk];
      return np;
    });
    room.bosses = (cfg.bosses || []).map(function (b) {
      return { type: b.type, x: b.x * T, y: b.y * T };
    });
    room.secrets = (cfg.secrets || []).map(function (s) {
      return {
        id: s.id, x: s.x * T, y: s.y * T, to: s.to,
        spawn: s.spawn ? { x: s.spawn.x * T, y: s.spawn.y * T } : { x: 3 * T, y: 19 * T },
        text: s.text || 'Hay una grieta en la pared.'
      };
    });
    room.lore = (cfg.lore || []).slice();
    room.hint = cfg.hint || null;
    return room;
  }

  var DEFS = [
    {
      id: 'santuario', name: 'Santuario Olvidado', zone: 'santuario', mapX: 0, mapY: 2,
      solids: [[8, 17, 6, 1], [18, 14, 5, 1], [27, 18, 6, 1], [36, 15, 7, 1]],
      benches: [{ x: 6, y: 22 }],
      signs: [
        { x: 4, y: 20, text: 'Santuario Olvidado. Siéntate en el banco para descansar y guardar tu progreso.' },
        { x: 20, y: 12, text: 'Las palabras grabadas hablan de un reino que se apagó poco a poco.' },
        { x: 38, y: 13, text: 'Las sombras se quedan donde mueres. Recupera tu sombra para recuperar tu geo.' }
      ],
      npcs: [{ type: 'tienda', x: 41, y: 20 }],
      exits: [
        { side: 'left', pos: 18, span: 3, to: null },
        { side: 'right', pos: 17, span: 4, to: 'verde', spawn: { x: 3, y: 20 } },
        { side: 'top', pos: 20, span: 4, to: null },
        { side: 'bottom', pos: 22, span: 4, to: null }
      ],
      decor: 'santuario'
    },
    {
      id: 'verde', name: 'Sendero Verde', zone: 'verde', mapX: 1, mapY: 2,
      solids: [[6, 18, 5, 1], [14, 15, 5, 1], [22, 17, 4, 1], [29, 13, 7, 1], [38, 16, 6, 1]],
      hazards: [[20, 21, 3, 1]],
      floors: [[0, 22, 20, 2], [24, 22, 24, 2]],
      benches: [{ x: 3, y: 22 }],
      enemies: [
        { type: 'crawler', x: 11, y: 20 }, { type: 'crawler', x: 26, y: 20 },
        { type: 'flyer', x: 34, y: 10 }
      ],
      pickups: [{ type: 'dash', x: 32, y: 11 }],
      signs: [{ x: 8, y: 16, text: 'Correr no basta. Aprende a atravesar el vacío.' }],
      exits: [
        { side: 'left', pos: 17, span: 4, to: 'santuario', spawn: { x: 44, y: 20 } },
        { side: 'right', pos: 17, span: 4, to: 'cruce', spawn: { x: 3, y: 20 }, requires: 'dash', lock: 'Una grieta demasiado ancha. Necesitas una herramienta para cruzarla.' },
        { side: 'bottom', pos: 20, span: 4, to: 'fuente', spawn: { x: 22, y: 3 } },
        { side: 'top', pos: 24, span: 4, to: null }
      ],
      decor: 'verde'
    },
    {
      id: 'fuente', name: 'Fuente Sumergida', zone: 'fuente', mapX: 1, mapY: 3,
      solids: [[12, 6, 2, 16], [30, 8, 2, 14], [6, 19, 4, 1], [17, 16, 4, 1], [24, 13, 4, 1], [34, 17, 7, 1], [38, 15, 4, 1], [42, 13, 5, 1]],
      hazards: [[6, 21, 5, 1]],
      floors: [[0, 22, 6, 2], [11, 22, 37, 2]],
      water: [[0, 21, 6, 1]],
      benches: [{ x: 13, y: 22 }],
      enemies: [
        { type: 'spitter', x: 20, y: 20 }, { type: 'crawler', x: 36, y: 20 },
        { type: 'flyer', x: 25, y: 8 }
      ],
      pickups: [{ type: 'walljump', x: 38, y: 15 }],
      signs: [{ x: 16, y: 14, text: 'Las paredes guardan el secreto del salto. Golpéalas con tu espíritu.' }],
      exits: [
        { side: 'top', pos: 20, span: 4, to: 'verde', spawn: { x: 26, y: 20 } },
        { side: 'right', pos: 9, span: 4, to: 'cruce', spawn: { x: 43, y: 11 }, requires: 'walljump', lock: 'El pozo es demasiado alto para un salto normal.' },
        { side: 'left', pos: 18, span: 3, to: null },
        { side: 'bottom', pos: 24, span: 4, to: null }
      ],
      decor: 'fuente'
    },
    {
      id: 'cruce', name: 'Cruce de Raíces', zone: 'cruce', mapX: 2, mapY: 2,
      solids: [[6, 18, 5, 1], [13, 15, 5, 1], [20, 12, 5, 1], [27, 9, 5, 1], [34, 12, 5, 1]],
      hazards: [[16, 21, 2, 1]],
      floors: [[0, 22, 24, 2], [28, 22, 20, 2]],
      benches: [{ x: 3, y: 22 }],
      enemies: [
        { type: 'hopper', x: 14, y: 20 }, { type: 'flyer', x: 30, y: 7 },
        { type: 'crawler', x: 40, y: 20 }
      ],
      pickups: [{ type: 'doublejump', x: 29, y: 7 }],
      signs: [{ x: 9, y: 16, text: 'Un segundo salto sostiene a quien cae.' }],
      exits: [
        { side: 'left', pos: 17, span: 4, to: 'verde', spawn: { x: 44, y: 20 } },
        { side: 'right', pos: 17, span: 4, to: 'niebla', spawn: { x: 3, y: 20 } },
        { side: 'top', pos: 29, span: 4, to: 'cima', spawn: { x: 24, y: 19 }, requires: 'doublejump', lock: 'La corriente está muy arriba.' },
        { side: 'bottom', pos: 24, span: 4, to: 'fuente', spawn: { x: 43, y: 11 } }
      ],
      decor: 'cruce'
    },
    {
      id: 'niebla', name: 'Niebla Espesa', zone: 'niebla', mapX: 3, mapY: 2,
      solids: [[10, 17, 5, 1], [18, 14, 6, 1], [26, 17, 4, 1]],
      benches: [{ x: 4, y: 22 }],
      enemies: [{ type: 'crawler', x: 14, y: 20 }, { type: 'spitter', x: 24, y: 20 }],
      bosses: [{ type: 'guardian', x: 38, y: 18 }],
      pickups: [{ type: 'mask', x: 44, y: 20 }],
      signs: [{ x: 8, y: 15, text: 'Algo grande duerme tras la niebla.' }],
      exits: [
        { side: 'left', pos: 17, span: 4, to: 'cruce', spawn: { x: 44, y: 20 } },
        { side: 'right', pos: 17, span: 4, to: 'minas', spawn: { x: 3, y: 20 }, requires: 'bossGuardian', lock: 'El guardián bloquea el paso.' },
        { side: 'bottom', pos: 20, span: 4, to: 'cripta', spawn: { x: 12, y: 3 } }
      ],
      decor: 'niebla'
    },
    {
      id: 'cripta', name: 'Cripta de Ecos', zone: 'cripta', mapX: 3, mapY: 3,
      solids: [[8, 18, 5, 1], [16, 15, 5, 1], [26, 18, 5, 1], [36, 15, 6, 1]],
      floors: [[0, 22, 20, 2], [28, 22, 20, 2]],
      hazards: [[20, 22, 8, 1]],
      enemies: [
        { type: 'flyer', x: 12, y: 9 }, { type: 'spitter', x: 30, y: 20 },
        { type: 'crawler', x: 40, y: 20 }
      ],
      pickups: [{ type: 'charm:thorns', x: 38, y: 13 }, { type: 'geo', amount: 90, x: 18, y: 13 }],
      signs: [{ x: 8, y: 17, text: 'Duele más al que te hiere.' }],
      exits: [
        { side: 'top', pos: 20, span: 4, to: 'niebla', spawn: { x: 10, y: 20 } },
        { side: 'left', pos: 18, span: 3, to: null },
        { side: 'right', pos: 18, span: 3, to: null }
      ],
      decor: 'cripta'
    },
    {
      id: 'minas', name: 'Minas de Ceniza', zone: 'minas', mapX: 4, mapY: 2,
      solids: [[4, 18, 4, 1], [16, 16, 5, 1], [24, 19, 4, 1], [34, 15, 6, 1], [42, 18, 4, 1]],
      floors: [[0, 22, 12, 2], [17, 22, 11, 2], [33, 22, 15, 2]],
      hazards: [[12, 22, 5, 1], [28, 22, 5, 1]],
      benches: [{ x: 3, y: 22 }],
      enemies: [
        { type: 'crawler', x: 20, y: 20 }, { type: 'hopper', x: 36, y: 20 },
        { type: 'spitter', x: 44, y: 20 }
      ],
      pickups: [{ type: 'mask', x: 6, y: 16 }, { type: 'nail', x: 37, y: 13 }, { type: 'geo', amount: 120, x: 26, y: 17 }],
      signs: [{ x: 19, y: 14, text: 'El mineral afila la uña.' }],
      exits: [
        { side: 'left', pos: 17, span: 4, to: 'niebla', spawn: { x: 44, y: 20 } },
        { side: 'top', pos: 36, span: 4, to: 'fortaleza', spawn: { x: 14, y: 20 }, requires: 'doublejump' },
        { side: 'right', pos: 18, span: 3, to: null }
      ],
      decor: 'minas'
    },
    {
      id: 'cima', name: 'Cima Ventosa', zone: 'cima', mapX: 2, mapY: 1,
      solids: [[8, 18, 4, 1], [15, 15, 4, 1], [22, 12, 4, 1], [30, 15, 4, 1], [38, 11, 5, 1], [43, 8, 4, 1]],
      floors: [[0, 22, 10, 2], [14, 22, 34, 2]],
      hazards: [[10, 22, 4, 1]],
      enemies: [{ type: 'flyer', x: 20, y: 8 }, { type: 'flyer', x: 40, y: 7 }],
      pickups: [{ type: 'soul', x: 22, y: 10 }],
      signs: [{ x: 17, y: 13, text: 'El viento empuja, pero no decide.' }],
      exits: [
        { side: 'bottom', pos: 24, span: 4, to: 'cruce', spawn: { x: 30, y: 7 } },
        { side: 'right', pos: 8, span: 4, to: 'archivo', spawn: { x: 3, y: 20 }, requires: 'walljump', lock: 'Solo quien trepa por las paredes llega más alto.' },
        { side: 'left', pos: 18, span: 3, to: null }
      ],
      decor: 'cima'
    },
    {
      id: 'archivo', name: 'Archivo Polvoriento', zone: 'archivo', mapX: 3, mapY: 1,
      solids: [[6, 12, 2, 10], [10, 14, 2, 8], [14, 12, 2, 10], [30, 13, 2, 9], [34, 15, 2, 7], [38, 12, 2, 10]],
      benches: [{ x: 24, y: 22 }],
      enemies: [{ type: 'spitter', x: 26, y: 20 }, { type: 'flyer', x: 20, y: 9 }],
      pickups: [{ type: 'charm:glutton', x: 15, y: 11 }, { type: 'geo', amount: 150, x: 39, y: 11 }],
      signs: [
        { x: 4, y: 20, text: 'Los nombres aquí son los de quienes intentaron quedarse.' },
        { x: 22, y: 20, text: 'El alma se alimenta de cada golpe.' }
      ],
      exits: [
        { side: 'left', pos: 17, span: 4, to: 'cima', spawn: { x: 44, y: 20 } },
        { side: 'right', pos: 17, span: 4, to: 'fortaleza', spawn: { x: 3, y: 20 } }
      ],
      decor: 'archivo'
    },
    {
      id: 'fortaleza', name: 'Fortaleza Marchita', zone: 'fortaleza', mapX: 4, mapY: 1,
      solids: [[10, 18, 5, 1], [20, 15, 6, 1], [30, 18, 4, 1]],
      benches: [{ x: 4, y: 22 }],
      enemies: [{ type: 'crawler', x: 14, y: 20 }],
      bosses: [{ type: 'warden', x: 36, y: 16 }],
      npcs: [{ type: 'tienda', x: 8, y: 20 }],
      signs: [{ x: 6, y: 20, text: 'El guardián de arriba no duerme.' }],
      exits: [
        { side: 'left', pos: 17, span: 4, to: 'archivo', spawn: { x: 44, y: 20 } },
        { side: 'bottom', pos: 24, span: 4, to: 'minas', spawn: { x: 36, y: 19 } },
        { side: 'top', pos: 24, span: 4, to: 'trono', spawn: { x: 12, y: 20 }, requires: 'bossWarden', lock: 'El guardián aún resiste.' }
      ],
      decor: 'fortaleza'
    },
    {
      id: 'trono', name: 'Trono Hueco', zone: 'trono', mapX: 4, mapY: 0,
      solids: [[8, 17, 4, 1], [16, 14, 4, 1], [24, 17, 4, 1], [34, 14, 5, 1]],
      bosses: [{ type: 'vacio', x: 32, y: 14 }],
      signs: [{ x: 5, y: 20, text: 'Al final del sueño solo queda el silencio.' }],
      exits: [
        { side: 'bottom', pos: 24, span: 4, to: 'fortaleza', spawn: { x: 14, y: 20 } },
        { side: 'left', pos: 18, span: 3, to: null },
        { side: 'right', pos: 18, span: 3, to: null }
      ],
      decor: 'trono'
    }
  ];

  var rooms = {};
  for (var i = 0; i < DEFS.length; i++) {
    var def = DEFS[i];
    var r = makeRoom(def);
    if (def.floors) {
      r.solids = r.solids.filter(function (s) { return s.y !== (r.h - 2) * T; });
      for (var f = 0; f < def.floors.length; f++) {
        var fr = rect(def.floors[f][0], def.floors[f][1], def.floors[f][2], def.floors[f][3]);
        r.solids.push(fr);
      }
    }
    rooms[def.id] = r;
  }

  SC.World = {
    rooms: rooms,
    ids: DEFS.map(function (d) { return d.id; }),
    makeRoom: makeRoom,
    rect: rect,
    get: function (id) { return rooms[id]; },
    add: function (room) {
      rooms[room.id] = room;
      if (SC.World.ids.indexOf(room.id) < 0) SC.World.ids.push(room.id);
      return room;
    },
    mapBounds: function () {
      var minX = 0, maxX = 0, minY = 0, maxY = 0;
      for (var k in rooms) {
        minX = Math.min(minX, rooms[k].mapX); maxX = Math.max(maxX, rooms[k].mapX);
        minY = Math.min(minY, rooms[k].mapY); maxY = Math.max(maxY, rooms[k].mapY);
      }
      return { minX: minX, maxX: maxX, minY: minY, maxY: maxY };
    },
    colliders: function (room) {
      return room.solids;
    }
  };
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
