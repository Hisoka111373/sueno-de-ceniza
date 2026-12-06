(function (SC) {
  'use strict';

  var W = SC.World;
  var T = SC.TILE;

  function rect(x, y, w, h) { return { x: x * T, y: y * T, w: w * T, h: h * T }; }
  function solid(room, x, y, w, h) { room.solids.push(rect(x, y, w, h)); }
  function oneway(room, x, y, w, h) { room.oneway.push(rect(x, y, w, h)); }
  function hazard(room, x, y, w, h) { room.hazards.push(rect(x, y, w, h)); }
  function water(room, x, y, w, h) { room.water.push(rect(x, y, w, h)); }
  function pickup(room, type, x, y, amount) {
    room.pickups.push({ type: type, x: x * T, y: y * T, amount: amount || 0 });
  }
  function enemy(room, type, x, y, opt) {
    opt = opt || {};
    room.enemies.push({
      type: type, x: x * T, y: y * T, dir: opt.dir || -1,
      hp: opt.hp || 2, damage: opt.damage || 1, soul: opt.soul || 2,
      geo: opt.geo === undefined ? 9 : opt.geo
    });
  }
  function sign(room, x, y, text) { room.signs.push({ x: x * T, y: y * T, text: text }); }
  function benchAt(b) { return { x: b[0], y: b[1] }; }
  function bench(room, x, y) { room.benches.push({ x: x * T, y: y * T }); }
  function secret(room, sec) {
    room.secrets.push({
      id: sec.id, x: sec.x * T, y: sec.y * T, to: sec.to,
      spawn: { x: sec.spawn.x * T, y: sec.spawn.y * T },
      text: sec.text || 'La pared suena hueca. Merece la pena insistir.'
    });
  }
  function trap(room, type, x, y, w, h, opt) {
    opt = opt || {};
    room.traps.push({
      type: type, x: x * T, y: y * T, w: w * T, h: h * T,
      period: opt.period || 2.6, phase: opt.phase || 0,
      speed: opt.speed || 1, timer: opt.delay || 1.2,
      dir: opt.dir || 'left', active: false, pulse: 0
    });
  }
  function mover(room, x, y, w, h, axis, travel, speed, phase) {
    var m = {
      x: x * T, y: y * T, w: w * T, h: h * T,
      baseX: x * T, baseY: y * T, axis: axis || 'x',
      travel: (travel || 6) * T, speed: speed || 0.8, phase: phase || 0,
      prevX: x * T, prevY: y * T, dx: 0, dy: 0, t: phase || 0
    };
    room.movers.push(m);
    return m;
  }

  // Break an opening in an existing border wall and register an exit. This is
  // used to connect the new elemental rooms without touching the original
  // room definitions or their save IDs.
  function addDoor(room, side, pos, span, to, spawn) {
    if (!room) return;
    var start = pos * T, end = (pos + span) * T;
    var out = [];
    for (var i = 0; i < room.solids.length; i++) {
      var s = room.solids[i];
      var vertical = side === 'left' || side === 'right';
      var onWall = vertical
        ? (side === 'left' ? Math.abs(s.x) < 0.01 : Math.abs(s.x + s.w - room.w * T) < 0.01)
        : (side === 'top' ? Math.abs(s.y) < 0.01 : Math.abs(s.y + s.h - room.h * T) < 0.01);
      if (!onWall) { out.push(s); continue; }
      var a = vertical ? s.y : s.x;
      var b = a + (vertical ? s.h : s.w);
      if (b <= start || a >= end) { out.push(s); continue; }
      if (a < start) {
        if (vertical) out.push(rect(s.x / T, a / T, s.w / T, (start - a) / T));
        else out.push(rect(a / T, s.y / T, (start - a) / T, s.h / T));
      }
      if (b > end) {
        if (vertical) out.push(rect(s.x / T, end / T, s.w / T, (b - end) / T));
        else out.push(rect(end / T, s.y / T, (b - end) / T, s.h / T));
      }
    }
    room.solids = out;
    var r;
    if (side === 'left') r = rect(0, pos, 0.5, span);
    else if (side === 'right') r = rect(room.w - 0.5, pos, 0.5, span);
    else if (side === 'top') r = rect(pos, 0, span, 0.5);
    else r = rect(pos, room.h - 0.5, span, 0.5);
    room.exits.push({
      side: side, to: to,
      spawn: { x: spawn.x * T, y: spawn.y * T },
      requires: null, lock: 'No puedes pasar todavía.',
      rect: r, once: null, hidden: null
    });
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

  function widen(room, newW) {
    var oldW = room.w;
    if (newW <= oldW) return false;
    var height = room.h;
    // Remove the old right border. Extension wings are joined through it.
    room.solids = room.solids.filter(function (s) {
      return !(Math.abs(s.x - (oldW - 1) * T) < 0.01 && Math.abs(s.w - T) < 0.01);
    });
    // Extend the floor and the ceiling.
    room.solids.push(rect(oldW, height - 2, newW - oldW, 2));
    room.solids.push(rect(oldW, 0, newW - oldW, 1));
    // Rebuild the right wall, keeping the gaps of every right-side exit.
    var gaps = [];
    for (var i = 0; i < room.exits.length; i++) {
      var ex = room.exits[i];
      if (ex.side === 'right' && ex.to) gaps.push([ex.rect.y, ex.rect.y + ex.rect.h]);
    }
    var segs = segments(height * T, gaps);
    for (i = 0; i < segs.length; i++) {
      solid(room, newW - 1, segs[i][0] / T, 1, (segs[i][1] - segs[i][0]) / T);
    }
    room.w = newW;
    for (i = 0; i < room.exits.length; i++) {
      ex = room.exits[i];
      if (ex.side === 'right') {
        ex.rect = { x: (newW - 0.5) * T, y: ex.rect.y, w: 0.5 * T, h: ex.rect.h };
      }
    }
    return true;
  }

  // Widened main rooms. Every wing keeps the original right-edge layout and
  // adds a completely new half to explore, with traps, moving platforms and
  // hidden rewards.
  var WINGS = {
    santuario: {
      name: 'Claustro de Ceniza',
      solids: [[54, 19, 7, 1], [64, 16, 6, 1], [73, 19, 7, 1], [83, 16, 6, 1], [90, 20, 3, 1]],
      oneway: [[59, 13, 5, 1], [78, 12, 6, 1]],
      hazards: [[70, 21, 3, 1]],
      enemies: [['crawler', 60, 20], ['flyer', 76, 10], ['sentinel', 87, 20, { hp: 3, geo: 14 }]],
      pickups: [['geo', 56, 17, 80], ['mask', 85, 14], ['soul', 76, 10]],
      movers: [[68, 18, 4, 1, 'x', 9, 1.1]],
      traps: [['spikes', 70, 21, 3, 1, { period: 2.4 }]],
      signs: [[52, 20, 'El claustro sigue en pie. Las lámparas no.']],
      benches: [[91, 22]]
    },
    verde: {
      name: 'Raíces Profundas',
      solids: [[52, 18, 7, 1], [61, 14, 5, 1], [70, 18, 6, 1], [79, 12, 7, 1], [88, 17, 6, 1]],
      oneway: [[56, 10, 5, 1], [74, 8, 6, 1], [84, 13, 4, 1]],
      hazards: [[65, 21, 5, 1], [90, 21, 3, 1]],
      enemies: [['hopper', 60, 20], ['crawler', 55, 17, { hp: 2, geo: 10 }], ['wisp', 82, 8, { hp: 2, geo: 13 }], ['flyer', 72, 10]],
      pickups: [['soul', 63, 12], ['geo', 81, 10, 90], ['mask', 90, 15]],
      movers: [[66, 19, 4, 1, 'x', 10, 0.9]],
      traps: [['spikes', 65, 21, 5, 1, { period: 3 }], ['dart', 86, 18, 1, 1, { dir: 'left', period: 2.2 }]],
      signs: [[51, 20, 'Las raíces crecieron hacia arriba. Nadie les dijo que ya no había sol.']],
      benches: [[91, 22]]
    },
    fuente: {
      name: 'Aljibe Hundido',
      solids: [[52, 18, 6, 1], [60, 7, 2, 11], [68, 15, 6, 1], [76, 7, 2, 11], [84, 18, 6, 1], [89, 13, 5, 1]],
      oneway: [[64, 11, 4, 1], [80, 10, 4, 1]],
      hazards: [[60, 21, 3, 1], [85, 21, 4, 1]],
      water: [[49, 21, 11, 1], [68, 21, 9, 1], [82, 21, 13, 1]],
      enemies: [['spitter', 58, 20], ['wisp', 72, 8, { hp: 2, geo: 14 }], ['flyer', 86, 10], ['sentinel', 90, 20, { hp: 3 }]],
      pickups: [['mask', 70, 13], ['geo', 90, 11, 100], ['soul', 61, 6]],
      movers: [[64, 16, 4, 1, 'y', 8, 0.8]],
      traps: [['dart', 67, 12, 1, 1, { dir: 'left', period: 2.4 }], ['spikes', 85, 21, 4, 1, { period: 2.8 }]],
      signs: [[50, 20, 'El agua recuerda a todos los que bebieron de ella.']],
      benches: [[91, 22]]
    },
    cruce: {
      name: 'Nudo de Raíces',
      solids: [[53, 18, 5, 1], [60, 14, 5, 1], [68, 10, 5, 1], [76, 14, 5, 1], [84, 18, 5, 1], [89, 9, 5, 1]],
      oneway: [[63, 7, 4, 1], [80, 6, 4, 1]],
      hazards: [[72, 21, 4, 1], [88, 21, 3, 1]],
      enemies: [['sentinel', 87, 20, { hp: 3, geo: 16 }], ['hopper', 66, 20], ['flyer', 70, 6], ['wisp', 89, 6, { hp: 2, geo: 15 }]],
      pickups: [['soul', 70, 8], ['mask', 90, 6], ['geo', 82, 16, 120]],
      movers: [[72, 17, 4, 1, 'x', 9, 1.1]],
      traps: [['spikes', 72, 21, 4, 1, { period: 2.3 }], ['dart', 75, 13, 1, 1, { dir: 'right', period: 2.6 }]],
      signs: [[51, 20, 'Aquí se juntaban los caminos. Ahora se juntan las trampas.']],
      benches: [[92, 22]]
    },
    niebla: {
      name: 'Velo de los Ausentes',
      solids: [[52, 18, 6, 1], [60, 14, 6, 1], [70, 18, 5, 1], [78, 14, 6, 1], [87, 18, 6, 1]],
      oneway: [[56, 10, 5, 1], [74, 9, 5, 1], [84, 11, 4, 1]],
      hazards: [[66, 21, 4, 1], [82, 21, 3, 1]],
      enemies: [['wisp', 62, 12, { hp: 2, geo: 13 }], ['spitter', 76, 20], ['lurker', 84, 21, { hp: 3, geo: 15 }], ['flyer', 90, 8]],
      pickups: [['mask', 79, 12], ['geo', 86, 9, 140], ['soul', 58, 8]],
      traps: [['dart', 68, 10, 1, 1, { dir: 'left', period: 2.2 }], ['spikes', 66, 21, 3, 1, { period: 2.6 }]],
      signs: [[50, 20, 'No camines hacia la luz. Puede ser otra trampa.']],
      benches: [[91, 22]]
    },
    cripta: {
      name: 'Osario Interminable',
      solids: [[52, 18, 5, 1], [59, 14, 5, 1], [67, 18, 5, 1], [75, 14, 5, 1], [83, 18, 5, 1], [89, 11, 5, 1]],
      oneway: [[63, 10, 5, 1], [79, 9, 5, 1]],
      hazards: [[72, 21, 4, 1], [88, 21, 4, 1]],
      enemies: [['lurker', 62, 21, { hp: 3, geo: 14 }], ['sentinel', 77, 20, { hp: 3 }], ['wisp', 87, 8], ['spitter', 56, 20]],
      pickups: [['geo', 68, 16, 120], ['mask', 90, 9], ['soul', 64, 8]],
      traps: [['spikes', 72, 21, 3, 1, { period: 2.1 }], ['dart', 80, 16, 1, 1, { dir: 'left', period: 2.5 }]],
      signs: [[51, 20, 'Los huesos aquí no están muertos. Solo esperan.']],
      benches: [[92, 22]]
    },
    minas: {
      name: 'Galería del Eco',
      solids: [[51, 18, 5, 1], [58, 14, 2, 8], [64, 15, 6, 1], [73, 14, 2, 8], [79, 18, 6, 1], [87, 13, 6, 1]],
      oneway: [[61, 11, 4, 1], [75, 11, 4, 1], [84, 9, 4, 1]],
      hazards: [[69, 21, 5, 1], [86, 21, 4, 1]],
      enemies: [['sentinel', 63, 20, { hp: 3, geo: 15 }], ['wisp', 71, 7], ['spitter', 84, 20], ['hopper', 90, 20]],
      pickups: [['nail', 88, 11], ['geo', 66, 13, 140], ['mask', 76, 6]],
      movers: [[70, 16, 4, 1, 'y', 10, 0.7]],
      traps: [['dart', 62, 12, 1, 1, { dir: 'right', period: 2.2 }], ['spikes', 69, 21, 5, 1, { period: 2.7 }]],
      signs: [[50, 20, 'La veta brilla porque algo se mueve dentro.']],
      benches: [[92, 22]]
    },
    cima: {
      name: 'Puente de los Suspiros',
      solids: [[52, 18, 5, 1], [59, 15, 5, 1], [66, 11, 5, 1], [74, 15, 5, 1], [81, 18, 5, 1], [88, 13, 6, 1]],
      oneway: [[63, 8, 4, 1], [78, 10, 4, 1], [85, 9, 4, 1]],
      hazards: [[70, 21, 5, 1], [86, 21, 3, 1]],
      enemies: [['flyer', 60, 8], ['wisp', 72, 6, { hp: 2, geo: 14 }], ['flyer', 84, 6], ['hopper', 88, 20]],
      pickups: [['mask', 67, 9], ['soul', 89, 11], ['geo', 76, 13, 100]],
      movers: [[70, 19, 4, 1, 'x', 10, 1]],
      traps: [['spikes', 70, 21, 4, 1, { period: 2.5 }], ['dart', 80, 14, 1, 1, { dir: 'left', period: 2.7 }]],
      signs: [[51, 20, 'El viento no empuja: señala. Aprende a leerlo.']],
      benches: [[92, 22]]
    },
    archivo: {
      name: 'Estantería Prohibida',
      solids: [[51, 18, 5, 1], [58, 18, 2, 4], [64, 14, 6, 1], [72, 10, 2, 4], [79, 17, 6, 1], [87, 12, 6, 1]],
      oneway: [[61, 11, 4, 1], [76, 10, 4, 1], [84, 8, 4, 1]],
      hazards: [[68, 21, 5, 1], [88, 21, 3, 1]],
      enemies: [['sentinel', 66, 20, { hp: 3, geo: 16 }], ['spitter', 82, 20], ['wisp', 88, 8], ['lurker', 90, 21, { hp: 3, geo: 16 }]],
      pickups: [['mask', 88, 10], ['geo', 73, 7, 180], ['soul', 62, 9]],
      traps: [['dart', 70, 14, 1, 1, { dir: 'left', period: 2.1 }], ['spikes', 68, 21, 5, 1, { period: 2.9 }]],
      signs: [[50, 20, 'Los libros que faltan están detrás de ti. No mires.']],
      benches: [[92, 22]]
    },
    fortaleza: {
      name: 'Muralla Interior',
      solids: [[52, 18, 6, 1], [60, 14, 5, 1], [68, 10, 6, 1], [76, 14, 5, 1], [84, 18, 6, 1], [90, 12, 5, 1]],
      oneway: [[64, 7, 4, 1], [81, 8, 4, 1]],
      hazards: [[73, 21, 4, 1], [88, 21, 4, 1]],
      enemies: [['sentinel', 56, 20, { hp: 3 }], ['crawler', 70, 20], ['hopper', 82, 20], ['wisp', 86, 8]],
      pickups: [['mask', 69, 8], ['soul', 91, 10], ['geo', 78, 12, 150]],
      traps: [['spikes', 73, 21, 3, 1, { period: 2.2 }], ['dart', 66, 12, 1, 1, { dir: 'right', period: 2.3 }], ['dart', 89, 14, 1, 1, { dir: 'left', period: 2.6 }]],
      signs: [[51, 20, 'La muralla no protege de nada. Solo hace más largo el camino.']],
      benches: [[92, 22]]
    },
    trono: {
      name: 'Galería del Trono',
      solids: [[52, 18, 5, 1], [59, 14, 5, 1], [67, 10, 5, 1], [75, 14, 5, 1], [83, 18, 5, 1], [89, 9, 6, 1]],
      oneway: [[63, 8, 4, 1], [80, 7, 4, 1]],
      hazards: [[72, 21, 4, 1], [87, 21, 3, 1]],
      enemies: [['wisp', 62, 10, { hp: 2, geo: 15 }], ['sentinel', 78, 20, { hp: 3 }], ['wisp', 90, 7, { hp: 3, geo: 18 }]],
      pickups: [['mask', 90, 7], ['soul', 68, 8], ['geo', 84, 16, 250]],
      traps: [['dart', 70, 12, 1, 1, { dir: 'left', period: 2 }], ['spikes', 72, 21, 3, 1, { period: 2.4 }]],
      signs: [[51, 20, 'El rey no está. La galería todavía le hace reverencias.']],
      benches: [[92, 22]]
    }
  };

  var MAIN_IDS = Object.keys(WINGS);

  // Capture original objects before any room changes, so only objects that
  // lived near the old right edge are moved with it.
  var INCOMING = [];
  var SECRETS = [];
  var ORIGINAL_W = {};
  var ROOMS = {};
  for (var mi = 0; mi < MAIN_IDS.length; mi++) {
    var mid = MAIN_IDS[mi];
    var mroom = W.get(mid);
    if (!mroom) continue;
    ROOMS[mid] = mroom;
    ORIGINAL_W[mid] = mroom.w;
  }
  var allIds = W.ids.slice();
  for (var ai = 0; ai < allIds.length; ai++) {
    var ar = W.get(allIds[ai]);
    if (!ar) continue;
    ORIGINAL_W[allIds[ai]] = ar.w;
    for (var ei = 0; ei < ar.exits.length; ei++) INCOMING.push(ar.exits[ei]);
    for (var si = 0; si < ar.secrets.length; si++) SECRETS.push({ room: ar, sec: ar.secrets[si] });
  }

  // Extend main rooms to twice their original width.
  for (mi = 0; mi < MAIN_IDS.length; mi++) {
    mid = MAIN_IDS[mi];
    mroom = ROOMS[mid];
    if (mroom) widen(mroom, 96);
  }

  // Shift original right-edge content and spawns into the new layout.
  function shiftedX(x, roomId) {
    var old = ORIGINAL_W[roomId] || 48;
    return x >= (old - 8) * T ? x + (96 - old) * T : x;
  }
  for (mi = 0; mi < MAIN_IDS.length; mi++) {
    mid = MAIN_IDS[mi];
    mroom = ROOMS[mid];
    if (!mroom) continue;
    ['enemies', 'pickups', 'signs', 'benches', 'npcs', 'bosses'].forEach(function (field) {
      for (var k = 0; k < mroom[field].length; k++) {
        var obj = mroom[field][k];
        if (obj && obj.x >= (ORIGINAL_W[mid] - 8) * T) obj.x += (96 - ORIGINAL_W[mid]) * T;
      }
    });
  }
  for (ai = 0; ai < INCOMING.length; ai++) {
    var ex = INCOMING[ai];
    if (!ex.to) continue;
    var target = W.get(ex.to);
    if (!target) continue;
    var oldTargetW = ORIGINAL_W[ex.to] || 48;
    if (ROOMS[ex.to] && ex.spawn && ex.spawn.x >= (oldTargetW - 8) * T) {
      ex.spawn.x += (96 - oldTargetW) * T;
    }
  }
  for (si = 0; si < SECRETS.length; si++) {
    var entry = SECRETS[si];
    var sec = entry.sec;
    if (ROOMS[entry.room.id] && sec.x >= (ORIGINAL_W[entry.room.id] - 8) * T) {
      sec.x += (96 - ORIGINAL_W[entry.room.id]) * T;
    }
    if (ROOMS[sec.to]) {
      var ow = ORIGINAL_W[sec.to] || 48;
      if (sec.spawn && sec.spawn.x >= (ow - 8) * T) sec.spawn.x += (96 - ow) * T;
    }
  }

  // Add the wings.
  for (mi = 0; mi < MAIN_IDS.length; mi++) {
    mid = MAIN_IDS[mi];
    mroom = ROOMS[mid];
    if (!mroom) continue;
    var wg = WINGS[mid];
    var i;
    for (i = 0; i < wg.solids.length; i++) solid(mroom, wg.solids[i][0], wg.solids[i][1], wg.solids[i][2], wg.solids[i][3]);
    for (i = 0; i < (wg.oneway || []).length; i++) oneway(mroom, wg.oneway[i][0], wg.oneway[i][1], wg.oneway[i][2], wg.oneway[i][3]);
    for (i = 0; i < (wg.hazards || []).length; i++) hazard(mroom, wg.hazards[i][0], wg.hazards[i][1], wg.hazards[i][2], wg.hazards[i][3]);
    for (i = 0; i < (wg.water || []).length; i++) water(mroom, wg.water[i][0], wg.water[i][1], wg.water[i][2], wg.water[i][3]);
    for (i = 0; i < (wg.enemies || []).length; i++) {
      var en = wg.enemies[i];
      enemy(mroom, en[0], en[1], en[2], en[3]);
    }
    for (i = 0; i < (wg.pickups || []).length; i++) {
      var pk = wg.pickups[i];
      pickup(mroom, pk[0], pk[1], pk[2], pk[3]);
    }
    for (i = 0; i < (wg.movers || []).length; i++) {
      var mv = wg.movers[i];
      mover(mroom, mv[0], mv[1], mv[2], mv[3], mv[4], mv[5], mv[6]);
    }
    for (i = 0; i < (wg.traps || []).length; i++) {
      var tp = wg.traps[i];
      trap(mroom, tp[0], tp[1], tp[2], tp[3], tp[4], tp[5]);
    }
    for (i = 0; i < (wg.signs || []).length; i++) {
      var sg = wg.signs[i];
      sign(mroom, sg[0], sg[1], sg[2]);
    }
    for (i = 0; i < (wg.benches || []).length; i++) {
      var bn = wg.benches[i];
      bench(mroom, bn[0], bn[1]);
    }
  }

  // Chambers and dawn sanctuaries get larger arenas and a small side gallery.
  function widenArena(room, newW, extra) {
    if (!room) return;
    var oldW = room.w;
    widen(room, newW);
    var delta = newW - oldW;
    for (var i = 0; i < room.enemies.length; i++) {
      if (room.enemies[i].x >= (oldW - 8) * T) room.enemies[i].x += delta * T;
    }
    for (i = 0; i < room.bosses.length; i++) {
      if (room.bosses[i].x >= (oldW - 8) * T) room.bosses[i].x += delta * T;
    }
    var start = oldW + 4;
    solid(room, start, 18, 5, 1);
    solid(room, start + 7, 14, 6, 1);
    solid(room, start + 15, 18, 4, 1);
    oneway(room, start + 5, 10, 4, 1);
    hazard(room, start + 6, 21, 3, 1);
    trap(room, 'dart', start + 4, 12, 1, 1, { dir: 'left', period: 2.4 });
    if (extra) {
      pickup(room, extra.type, extra.x, extra.y, extra.amount);
    }
  }
  for (ai = 0; ai < W.ids.length; ai++) {
    var rid = W.ids[ai];
    if (rid.indexOf('camara') === 0) {
      widenArena(W.get(rid), 72, { type: ai % 3 === 0 ? 'mask' : 'geo', x: 60, y: 12, amount: 80 + ai * 6 });
    } else if (rid.indexOf('alba') === 0) {
      widenArena(W.get(rid), 72, { type: 'soul', x: 60, y: 12 });
    } else if (rid.indexOf('secreto') === 0) {
      var sr = W.get(rid);
      if (sr && sr.w < 64) {
        widen(sr, 64);
        solid(sr, 50, 18, 5, 1);
        oneway(sr, 57, 13, 4, 1);
        pickup(sr, 'geo', 58, 11, 60);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // La Pesadilla: the hidden descent behind the last chamber. Five long arenas
  // with new enemies, spike/dart gauntlets, moving platforms and one guardian
  // per floor. Each gate opens only when the previous dreamer falls.
  // ---------------------------------------------------------------------------
  var NIGHTMARE = [
    {
      id: 'pesadilla1', name: 'Pesadilla I · El Umbral', mx: 10, my: 5, w: 72,
      solids: [[8, 18, 6, 1], [18, 14, 6, 1], [28, 10, 5, 1], [38, 14, 6, 1],
        [50, 18, 7, 1], [58, 12, 6, 1], [64, 16, 4, 1]],
      oneway: [[14, 10, 5, 1], [33, 7, 5, 1], [53, 9, 5, 1]],
      hazards: [[43, 21, 4, 1]],
      floors: [[0, 22, 34, 2], [38, 22, 34, 2]],
      enemies: [
        { type: 'serpent', x: 14, y: 20, hp: 4, damage: 2, soul: 3, geo: 20 },
        { type: 'golem', x: 46, y: 20, hp: 6, damage: 2, soul: 4, geo: 26 },
        { type: 'hunter', x: 30, y: 8, hp: 4, soul: 3, geo: 22 },
        { type: 'wraith', x: 62, y: 10, hp: 4, soul: 3, geo: 22 }
      ],
      bosses: [{ type: 'vigia', x: 60, y: 17 }],
      pickups: [
        { type: 'mask', x: 10, y: 16 },
        { type: 'geo', amount: 220, x: 45, y: 12 },
        { type: 'soul', x: 55, y: 7 }
      ],
      signs: [
        { x: 6, y: 20, text: 'PESADILLA I · EL UMBRAL. Lo que el reino soñó mientras moría sigue aquí abajo.' },
        { x: 50, y: 16, text: 'EL VIGÍA DEL ABISMO mira hacia dentro. No le enseñes lo que recuerdas.' }
      ],
      benches: [[4, 22]],
      lore: ['pesadilla1'],
      traps: [['spikes', 22, 21, 4, 1, { period: 2.2 }], ['dart', 40, 13, 1, 1, { dir: 'left', period: 2.4 }]],
      movers: [[34, 18, 5, 1, 'y', 7, 0.8]],
      exits: [
        { side: 'bottom', pos: 34, span: 4, to: 'camara15', spawn: { x: 12, y: 3 } },
        { side: 'right', pos: 10, span: 4, to: 'pesadilla2', spawn: { x: 5, y: 19 }, requires: 'boss:vigia', lock: 'El Vigía aún te mira.' }
      ]
    },
    {
      id: 'pesadilla2', name: 'Pesadilla II · Galería de Espejos', mx: 10, my: 6, w: 72,
      solids: [[6, 18, 5, 1], [10, 9, 2, 13], [24, 7, 2, 15], [30, 17, 5, 1],
        [38, 9, 2, 13], [44, 18, 5, 1], [52, 7, 2, 15], [60, 17, 6, 1], [64, 12, 2, 10]],
      oneway: [[14, 12, 5, 1], [34, 12, 5, 1], [56, 11, 5, 1]],
      hazards: [[20, 21, 4, 1], [48, 21, 4, 1]],
      enemies: [
        { type: 'hunter', x: 18, y: 8, hp: 4, soul: 3, geo: 22 },
        { type: 'wraith', x: 34, y: 8, hp: 4, soul: 3, geo: 22 },
        { type: 'oracle', x: 60, y: 11, hp: 5, soul: 4, geo: 26 },
        { type: 'serpent', x: 46, y: 20, hp: 4, damage: 2, soul: 3, geo: 22 }
      ],
      bosses: [{ type: 'devorador', x: 57, y: 17 }],
      pickups: [
        { type: 'soul', x: 28, y: 15 },
        { type: 'geo', amount: 240, x: 42, y: 15 },
        { type: 'mask', x: 8, y: 16 }
      ],
      signs: [
        { x: 6, y: 20, text: 'PESADILLA II · GALERÍA DE ESPEJOS. Cada reflejo sostiene una uña distinta.' },
        { x: 46, y: 16, text: 'EL DEVORADOR DE NOMBRES escupe los nombres que no puede tragar.' }
      ],
      benches: [[4, 22]],
      lore: ['pesadilla2'],
      traps: [['dart', 16, 14, 1, 1, { dir: 'right', period: 2.1 }], ['spikes', 30, 21, 5, 1, { period: 2.8 }]],
      movers: [[20, 18, 4, 1, 'x', 8, 0.9]],
      exits: [
        { side: 'left', pos: 10, span: 4, to: 'pesadilla1', spawn: { x: 66, y: 19 } },
        { side: 'right', pos: 10, span: 4, to: 'pesadilla3', spawn: { x: 5, y: 19 }, requires: 'boss:devorador', lock: 'El Devorador aún mastica tu nombre.' }
      ]
    },
    {
      id: 'pesadilla3', name: 'Pesadilla III · Pozo de Nombres', mx: 9, my: 6, w: 72,
      solids: [[6, 18, 5, 1], [15, 15, 5, 1], [24, 12, 5, 1], [33, 9, 5, 1],
        [42, 12, 5, 1], [51, 15, 5, 1], [60, 18, 5, 1], [35, 5, 5, 1]],
      oneway: [[10, 10, 5, 1], [28, 7, 5, 1], [46, 7, 5, 1], [58, 10, 5, 1]],
      hazards: [[20, 21, 4, 1], [52, 21, 4, 1]],
      enemies: [
        { type: 'oracle', x: 20, y: 8, hp: 5, soul: 4, geo: 26 },
        { type: 'golem', x: 44, y: 19, hp: 6, damage: 2, soul: 4, geo: 28 },
        { type: 'serpent', x: 56, y: 19, hp: 4, damage: 2, soul: 3, geo: 22 },
        { type: 'hunter', x: 62, y: 9, hp: 4, soul: 3, geo: 22 }
      ],
      bosses: [{ type: 'reina', x: 52, y: 17 }],
      pickups: [
        { type: 'mask', x: 36, y: 15 },
        { type: 'soul', x: 30, y: 5 },
        { type: 'geo', amount: 260, x: 56, y: 12 }
      ],
      signs: [
        { x: 6, y: 20, text: 'PESADILLA III · POZO DE NOMBRES. Aquí caen las palabras cuando nadie las pronuncia.' },
        { x: 44, y: 16, text: 'LA REINA DE LOS ECOS exige que le respondas con tu nombre verdadero.' }
      ],
      benches: [[4, 22]],
      lore: ['pesadilla3'],
      traps: [['dart', 12, 12, 1, 1, { dir: 'right', period: 2.3 }], ['spikes', 42, 21, 5, 1, { period: 2.6 }]],
      movers: [[24, 18, 4, 1, 'y', 8, 0.8], [50, 18, 5, 1, 'x', 8, 0.7]],
      exits: [
        { side: 'left', pos: 10, span: 4, to: 'pesadilla2', spawn: { x: 66, y: 19 } },
        { side: 'top', pos: 34, span: 4, to: 'pesadilla4', spawn: { x: 36, y: 20 }, requires: 'boss:reina', lock: 'La Reina aún espera tu respuesta.' }
      ]
    },
    {
      id: 'pesadilla4', name: 'Pesadilla IV · Jardín Marchito', mx: 8, my: 6, w: 72,
      solids: [[7, 18, 6, 1], [16, 14, 5, 1], [25, 10, 6, 1], [35, 14, 5, 1],
        [44, 10, 6, 1], [54, 14, 5, 1], [62, 18, 5, 1]],
      oneway: [[12, 10, 5, 1], [30, 8, 5, 1], [50, 8, 5, 1]],
      hazards: [[18, 21, 5, 1], [46, 21, 5, 1]],
      floors: [[0, 22, 34, 2], [38, 22, 34, 2]],
      enemies: [
        { type: 'golem', x: 22, y: 19, hp: 6, damage: 2, soul: 4, geo: 28 },
        { type: 'serpent', x: 40, y: 19, hp: 4, damage: 2, soul: 3, geo: 22 },
        { type: 'hunter', x: 30, y: 7, hp: 4, soul: 3, geo: 22 },
        { type: 'hunter', x: 56, y: 7, hp: 4, soul: 3, geo: 22 },
        { type: 'wraith', x: 64, y: 10, hp: 4, soul: 3, geo: 22 }
      ],
      bosses: [{ type: 'titan', x: 56, y: 17 }],
      pickups: [
        { type: 'mask', x: 12, y: 16 },
        { type: 'geo', amount: 300, x: 38, y: 16 },
        { type: 'soul', x: 48, y: 7 }
      ],
      signs: [
        { x: 6, y: 20, text: 'PESADILLA IV · JARDÍN MARCHITO. Las flores crecieron hacia dentro para buscar la lluvia.' },
        { x: 45, y: 16, text: 'EL TITÁN DE CENIZA camina despacio para que el mundo tenga tiempo de apartarse.' }
      ],
      benches: [[4, 22]],
      lore: ['pesadilla4'],
      traps: [['spikes', 18, 21, 5, 1, { period: 2.4 }], ['dart', 38, 13, 1, 1, { dir: 'right', period: 2.5 }]],
      movers: [[24, 19, 5, 1, 'x', 9, 0.85]],
      exits: [
        { side: 'bottom', pos: 34, span: 4, to: 'pesadilla3', spawn: { x: 36, y: 3 } },
        { side: 'right', pos: 10, span: 4, to: 'pesadilla5', spawn: { x: 5, y: 19 }, requires: 'boss:titan', lock: 'El Titán aún sostiene el jardín.' }
      ]
    },
    {
      id: 'pesadilla5', name: 'Pesadilla V · Corazón de Ceniza', mx: 7, my: 6, w: 72,
      solids: [[6, 18, 5, 1], [14, 15, 5, 1], [23, 12, 5, 1], [32, 9, 5, 1],
        [41, 12, 5, 1], [50, 15, 5, 1], [59, 18, 5, 1], [64, 13, 4, 1]],
      oneway: [[10, 10, 5, 1], [27, 7, 5, 1], [45, 7, 5, 1]],
      hazards: [[20, 21, 4, 1], [54, 21, 4, 1]],
      enemies: [
        { type: 'wraith', x: 24, y: 8, hp: 5, soul: 4, geo: 24 },
        { type: 'oracle', x: 38, y: 7, hp: 5, soul: 4, geo: 26 },
        { type: 'serpent', x: 48, y: 19, hp: 5, damage: 2, soul: 4, geo: 24 },
        { type: 'golem', x: 60, y: 19, hp: 7, damage: 2, soul: 5, geo: 30 }
      ],
      bosses: [{ type: 'durmiente', x: 52, y: 17 }],
      pickups: [
        { type: 'mask', x: 36, y: 16 },
        { type: 'soul', x: 28, y: 5 },
        { type: 'geo', amount: 400, x: 60, y: 12 }
      ],
      signs: [
        { x: 6, y: 20, text: 'PESADILLA V · CORAZÓN DE CENIZA. No late: cuenta las promesas que el reino no cumplió.' },
        { x: 45, y: 16, text: 'EL DURMIENTE DE CENIZA no quiere despertar. Quiere que alguien ocupe su lugar.' }
      ],
      benches: [[4, 22]],
      lore: ['pesadilla5', 'pesadilla6'],
      traps: [['spikes', 20, 21, 4, 1, { period: 2.2 }], ['dart', 44, 12, 1, 1, { dir: 'left', period: 2.1 }], ['dart', 60, 15, 1, 1, { dir: 'right', period: 2.5 }]],
      movers: [[32, 18, 5, 1, 'y', 8, 0.9]],
      exits: [
        { side: 'left', pos: 10, span: 4, to: 'pesadilla4', spawn: { x: 66, y: 19 } }
      ]
    }
  ];

  for (var ni = 0; ni < NIGHTMARE.length; ni++) {
    var nd = NIGHTMARE[ni];
    var nroom = W.makeRoom({
      id: nd.id, name: nd.name, zone: 'pesadilla', mapX: nd.mx, mapY: nd.my,
      w: nd.w, h: 24,
      solids: nd.solids, oneway: nd.oneway, hazards: nd.hazards,
      floors: nd.floors, enemies: nd.enemies, bosses: nd.bosses,
      pickups: nd.pickups, signs: nd.signs, benches: nd.benches.map(benchAt),
      lore: nd.lore, decor: 'pesadilla', exits: nd.exits
    });
    for (var nti = 0; nti < (nd.traps || []).length; nti++) {
      var ntp = nd.traps[nti];
      trap(nroom, ntp[0], ntp[1], ntp[2], ntp[3], ntp[4], ntp[5]);
    }
    for (var nmi = 0; nmi < (nd.movers || []).length; nmi++) {
      var nmv = nd.movers[nmi];
      mover(nroom, nmv[0], nmv[1], nmv[2], nmv[3], nmv[4], nmv[5], nmv[6]);
    }
    W.add(nroom);
  }

  // ---------------------------------------------------------------------------
  // La Cripta del Alba Rota: rama opcional que se abre tras el último eco.
  // Tres galerías de cristal y una arena final para un superboss vespertino.
  // ---------------------------------------------------------------------------
  var AURORA = [
    {
      id: 'aurora1', name: 'Cripta I · El Reloj Detenido', mx: 8, my: 7, w: 72,
      solids: [[8, 18, 6, 1], [18, 14, 5, 1], [26, 10, 6, 1], [36, 14, 5, 1],
        [44, 18, 6, 1], [54, 12, 5, 1], [62, 16, 4, 1]],
      oneway: [[14, 10, 4, 1], [31, 7, 5, 1], [48, 9, 5, 1]],
      hazards: [[22, 21, 4, 1], [52, 21, 3, 1]],
      floors: [[0, 22, 72, 2]],
      enemies: [
        { type: 'knight', x: 18, y: 20, hp: 5, damage: 2, soul: 3, geo: 24 },
        { type: 'siren', x: 34, y: 8, hp: 4, soul: 3, geo: 24 },
        { type: 'thorn', x: 48, y: 20, hp: 5, soul: 3, geo: 26 },
        { type: 'knight', x: 58, y: 14, hp: 5, damage: 2, soul: 3, geo: 28, elite: true }
      ],
      pickups: [
        { type: 'mask', x: 10, y: 16 },
        { type: 'geo', amount: 320, x: 28, y: 8 },
        { type: 'soul', x: 56, y: 10 }
      ],
      signs: [
        { x: 66, y: 20, text: 'CRIPTA I · EL RELOJ DETENIDO. La aguja marca la hora en que el sol decidió no salir.' }
      ],
      benches: [[64, 22]],
      lore: ['aurora1'],
      traps: [['spikes', 22, 21, 4, 1, { period: 2.2 }], ['dart', 40, 12, 1, 1, { dir: 'left', period: 2.4 }]],
      movers: [[30, 18, 5, 1, 'y', 7, 0.8]],
      exits: [
        { side: 'right', pos: 10, span: 4, to: 'camara15', spawn: { x: 5, y: 19 } },
        { side: 'left', pos: 10, span: 4, to: 'aurora2', spawn: { x: 66, y: 19 } }
      ]
    },
    {
      id: 'aurora2', name: 'Cripta II · Jardín de Cristal', mx: 7, my: 5, w: 72,
      solids: [[6, 18, 5, 1], [14, 15, 6, 1], [23, 11, 5, 1], [31, 15, 6, 1],
        [40, 11, 5, 1], [48, 15, 6, 1], [57, 18, 5, 1], [64, 13, 4, 1]],
      oneway: [[11, 10, 5, 1], [27, 8, 4, 1], [44, 7, 5, 1], [60, 9, 4, 1]],
      hazards: [[19, 21, 4, 1], [52, 21, 4, 1]],
      floors: [[0, 22, 72, 2]],
      enemies: [
        { type: 'thorn', x: 16, y: 20, hp: 5, soul: 3, geo: 26 },
        { type: 'thorn', x: 44, y: 20, hp: 5, soul: 3, geo: 26, elite: true },
        { type: 'siren', x: 30, y: 8, hp: 4, soul: 3, geo: 24 },
        { type: 'knight', x: 56, y: 20, hp: 5, damage: 2, soul: 3, geo: 28 }
      ],
      pickups: [
        { type: 'soul', x: 26, y: 6 },
        { type: 'geo', amount: 360, x: 42, y: 9 },
        { type: 'mask', x: 62, y: 11 }
      ],
      signs: [
        { x: 66, y: 20, text: 'CRIPTA II · JARDÍN DE CRISTAL. Las flores guardan una gota de luz. No bebas dos veces.' }
      ],
      benches: [[64, 22]],
      lore: ['aurora2'],
      traps: [['dart', 12, 13, 1, 1, { dir: 'right', period: 2.1 }], ['spikes', 52, 21, 4, 1, { period: 2.6 }]],
      movers: [[20, 18, 4, 1, 'x', 9, 0.9], [50, 18, 5, 1, 'y', 8, 0.75]],
      exits: [
        { side: 'right', pos: 10, span: 4, to: 'aurora1', spawn: { x: 66, y: 19 } },
        { side: 'left', pos: 10, span: 4, to: 'aurora3', spawn: { x: 66, y: 19 } }
      ]
    },
    {
      id: 'aurora3', name: 'Cripta III · El Coro Roto', mx: 6, my: 6, w: 72,
      solids: [[6, 18, 5, 1], [13, 13, 2, 10], [20, 17, 6, 1], [30, 9, 2, 14],
        [38, 16, 6, 1], [48, 11, 2, 12], [55, 17, 6, 1], [63, 14, 4, 1]],
      oneway: [[24, 12, 5, 1], [43, 8, 5, 1]],
      hazards: [[17, 21, 4, 1], [46, 21, 4, 1]],
      floors: [[0, 22, 72, 2]],
      enemies: [
        { type: 'siren', x: 18, y: 8, hp: 5, soul: 3, geo: 26, elite: true },
        { type: 'knight', x: 32, y: 8, hp: 5, damage: 2, soul: 3, geo: 26 },
        { type: 'thorn', x: 50, y: 20, hp: 5, soul: 3, geo: 26 },
        { type: 'siren', x: 60, y: 10, hp: 4, soul: 3, geo: 24 }
      ],
      pickups: [
        { type: 'mask', x: 28, y: 7 },
        { type: 'soul', x: 54, y: 9 },
        { type: 'geo', amount: 420, x: 64, y: 12 }
      ],
      signs: [
        { x: 66, y: 20, text: 'CRIPTA III · EL CORO ROTO. Aún cantan. Ya no saben para quién.' },
        { x: 12, y: 20, text: 'LA AURORA QUE NO LLEGÓ espera detrás del último compás. Solo la pesadilla abre esa puerta.' }
      ],
      benches: [[64, 22]],
      lore: ['aurora3'],
      traps: [['spikes', 17, 21, 4, 1, { period: 2.4 }], ['dart', 43, 11, 1, 1, { dir: 'left', period: 2.2 }]],
      movers: [[24, 18, 4, 1, 'y', 9, 0.8]],
      exits: [
        { side: 'right', pos: 10, span: 4, to: 'aurora2', spawn: { x: 66, y: 19 } },
        { side: 'left', pos: 10, span: 4, to: 'aurora4', spawn: { x: 58, y: 19 }, requires: 'boss:durmiente', lock: 'La Aurora duerme tras la Pesadilla. Aún no la has soñado entera.' }
      ]
    },
    {
      id: 'aurora4', name: 'Cripta IV · El Corazón del Alba', mx: 5, my: 6, w: 64,
      solids: [[8, 18, 5, 1], [16, 14, 5, 1], [24, 10, 5, 1], [33, 14, 5, 1],
        [41, 18, 5, 1], [50, 13, 4, 1]],
      oneway: [[12, 10, 4, 1], [28, 7, 4, 1], [45, 9, 4, 1]],
      hazards: [[21, 21, 3, 1], [47, 21, 3, 1]],
      floors: [[0, 22, 64, 2]],
      enemies: [
        { type: 'knight', x: 16, y: 13, hp: 6, damage: 2, soul: 4, geo: 34, elite: true },
        { type: 'siren', x: 46, y: 9, hp: 5, soul: 4, geo: 30, elite: true }
      ],
      bosses: [{ type: 'aurora', x: 38, y: 17 }],
      pickups: [
        { type: 'mask', x: 12, y: 16 },
        { type: 'soul', x: 28, y: 6 }
      ],
      signs: [
        { x: 54, y: 20, text: 'CRIPTA IV · EL CORAZÓN DEL ALBA. La primera luz del reino. La última en apagarse.' }
      ],
      benches: [[56, 22]],
      lore: ['aurora4', 'aurora_reina'],
      traps: [['spikes', 21, 21, 3, 1, { period: 2.2 }], ['dart', 36, 13, 1, 1, { dir: 'right', period: 2.3 }]],
      movers: [[24, 18, 4, 1, 'x', 8, 0.9]],
      exits: [
        { side: 'right', pos: 10, span: 4, to: 'aurora3', spawn: { x: 66, y: 19 } }
      ]
    }
  ];

  for (var ai2 = 0; ai2 < AURORA.length; ai2++) {
    var ad = AURORA[ai2];
    var aroom = W.makeRoom({
      id: ad.id, name: ad.name, zone: 'aurora', mapX: ad.mx, mapY: ad.my,
      w: ad.w, h: 24,
      solids: ad.solids, oneway: ad.oneway, hazards: ad.hazards,
      floors: ad.floors, enemies: ad.enemies, bosses: ad.bosses,
      pickups: ad.pickups, signs: ad.signs, benches: ad.benches.map(benchAt),
      lore: ad.lore, decor: 'aurora', exits: ad.exits
    });
    aroom.element = 'air';
    aroom.climate = 'fog';
    for (var ati = 0; ati < (ad.traps || []).length; ati++) {
      var atp = ad.traps[ati];
      trap(aroom, atp[0], atp[1], atp[2], atp[3], atp[4], atp[5]);
    }
    for (var ami = 0; ami < (ad.movers || []).length; ami++) {
      var amv = ad.movers[ami];
      mover(aroom, amv[0], amv[1], amv[2], amv[3], amv[4], amv[5], amv[6]);
    }
    W.add(aroom);
  }

  // The last chamber grows a door in its ceiling after the final echo falls.
  var camara15 = W.get('camara15');
  if (camara15) {
    addDoor(camara15, 'top', 22, 4, 'pesadilla1', { x: 34, y: 20 });
    addDoor(camara15, 'left', 17, 4, 'aurora1', { x: 66, y: 19 });
    camara15.signs.push({
      x: 6 * T, y: 19 * T,
      text: 'La pared izquierda zumba como un reloj viejo. Tras vencer al Durmiente, la Cripta del Alba Rota se abre para quien vuelva a soñarla.'
    });
    for (var cxi = 0; cxi < camara15.exits.length; cxi++) {
      if (camara15.exits[cxi].to === 'pesadilla1') {
        camara15.exits[cxi].requires = 'boss:nihil';
        camara15.exits[cxi].lock = 'Nihil aún te mira. La pesadilla espera detrás del último eco.';
      }
      if (camara15.exits[cxi].to === 'aurora1') {
        camara15.exits[cxi].requires = 'boss:durmiente';
        camara15.exits[cxi].lock = 'La cripta del alba se abre solo para quien soñó la pesadilla entera.';
      }
    }
  }

  // New hidden rooms, reachable from the wings.
  var HIDDEN = [
    {
      id: 'secreto7', name: 'Nido de Raíces', mx: 14, my: 5, from: 'verde',
      entrance: { x: 70, y: 17 }, back: { x: 70, y: 20 },
      picks: [['mask', 34, 17], ['geo', 26, 17, 220], ['soul', 42, 14]],
      text: 'La raíz tiene un hueco con forma de puerta.'
    },
    {
      id: 'secreto8', name: 'Cámara del Eco', mx: 14, my: 4, from: 'minas',
      entrance: { x: 52, y: 17 }, back: { x: 52, y: 20 },
      picks: [['soul', 32, 17], ['geo', 42, 15, 260], ['nail', 38, 12]],
      text: 'El eco rebota detrás del mineral.'
    },
    {
      id: 'secreto9', name: 'Balcón del Viento', mx: 13, my: 3, from: 'cima',
      entrance: { x: 93, y: 7 }, back: { x: 93, y: 20 },
      picks: [['geo', 28, 17, 300], ['mask', 40, 14], ['soul', 34, 12]],
      text: 'El viento silba desde una grieta del balcón.'
    },
    {
      id: 'secreto10', name: 'Bóveda Oxidada', mx: 14, my: 2, from: 'fortaleza',
      entrance: { x: 93, y: 9 }, back: { x: 93, y: 20 },
      picks: [['mask', 30, 17], ['soul', 38, 14], ['geo', 46, 17, 280]],
      text: 'La muralla tiene una puerta que no está en los planos.'
    },
    {
      id: 'secreto11', name: 'Grieta del Umbral', mx: 11, my: 5, from: 'pesadilla1',
      entrance: { x: 6, y: 19 }, back: { x: 6, y: 20 },
      picks: [['mask', 30, 17], ['geo', 34, 14, 320], ['charm:swift', 40, 15], ['soul', 44, 12]],
      lore: ['pesadilla1', 'secretos'],
      text: 'El umbral tiene una grieta que respira cuando el Vigía parpadea.'
    },
    {
      id: 'secreto12', name: 'Tras el Espejo Roto', mx: 12, my: 5, from: 'pesadilla2',
      entrance: { x: 6, y: 19 }, back: { x: 5, y: 20 },
      picks: [['nail', 28, 16], ['geo', 34, 15, 340], ['soul', 39, 13], ['charm:glutton', 44, 16]],
      lore: ['pesadilla2', 'armas5'],
      text: 'Detrás del espejo hay otra galería, y en ella nadie te devuelve la mirada.'
    },
    {
      id: 'secreto13', name: 'Raíz del Jardín Marchito', mx: 13, my: 5, from: 'pesadilla4',
      entrance: { x: 6, y: 19 }, back: { x: 6, y: 20 },
      picks: [['mask', 27, 17], ['soul', 33, 15], ['geo', 39, 13, 380], ['charm:thorns', 45, 16]],
      lore: ['pesadilla4', 'secretos'],
      text: 'La raíz busca hacia abajo el recuerdo de la lluvia. Hay una cámara en su nudo.'
    },
    {
      id: 'secreto14', name: 'Última Promesa', mx: 14, my: 5, from: 'pesadilla5',
      entrance: { x: 6, y: 19 }, back: { x: 6, y: 20 },
      picks: [['mask', 26, 17], ['nail', 32, 16], ['soul', 37, 14], ['geo', 42, 12, 460], ['charm:longnail', 46, 16]],
      lore: ['pesadilla5', 'pesadilla6'],
      text: 'El corazón de ceniza guarda una puerta para la promesa que nunca se dijo.'
    }
  ];

  SC.SECRETS = SC.SECRETS || [];
  for (var hi = 0; hi < HIDDEN.length; hi++) {
    var hd = HIDDEN[hi];
    var fromRoom = W.get(hd.from);
    if (!fromRoom) continue;
    secret(fromRoom, {
      id: 'muro' + hd.id, x: hd.entrance.x, y: hd.entrance.y,
      to: hd.id, spawn: { x: 4, y: 20 }, text: hd.text
    });
    var picks = hd.picks.map(function (p) {
      return { type: p[0], x: p[1] * T, y: p[2] * T, amount: p[3] || 0 };
    });
    var hiddenRoom = W.makeRoom({
      id: hd.id, name: hd.name, zone: 'secreto', mapX: hd.mx, mapY: hd.my,
      solids: [[8, 18, 5, 1], [16, 14, 6, 1], [26, 17, 6, 1], [36, 13, 6, 1], [46, 17, 5, 1]],
      oneway: [[22, 10, 4, 1], [32, 8, 4, 1]],
      hazards: [[30, 21, 3, 1]],
      pickups: picks,
      benches: [{ x: 4, y: 22 }],
      signs: [{ x: 6, y: 19, text: 'Un lugar que el reino escondió de sí mismo.' }],
      lore: hd.lore || ['secretos', hd.id === 'secreto8' ? 'sombras' : 'armas5'],
      decor: 'secreto',
      exits: [{ side: 'bottom', pos: 24, span: 4, to: hd.from, spawn: hd.back }]
    });
    W.add(hiddenRoom);
    SC.SECRETS.push(hd);
  }

  // ---------------------------------------------------------------------------
  // Elemental sanctuaries. Four optional wings of the map, each with its own
  // climate, hazard language, elite enemies and guardian. They are connected
  // through carved side doors so the original room layout and save IDs remain
  // untouched.
  // ---------------------------------------------------------------------------
  var ELEMENTAL = [
    {
      id: 'fuego', name: 'Horno de la Caldera', zone: 'fuego', element: 'fire', climate: 'heat',
      mapX: 15, mapY: 0, from: 'minas', doorPos: 17,
      solids: [[8, 18, 5, 1], [16, 14, 5, 1], [24, 17, 6, 1], [33, 13, 5, 1], [42, 17, 6, 1], [51, 14, 5, 1], [58, 18, 4, 1]],
      oneway: [[12, 10, 4, 1], [29, 9, 5, 1], [47, 10, 4, 1], [55, 12, 4, 1]],
      hazards: [[13, 21, 4, 1], [37, 21, 5, 1], [56, 21, 4, 1]],
      enemies: [['brute', 20, 20, { hp: 7, damage: 2, geo: 25 }], ['spitter', 31, 20, { hp: 3, geo: 16 }],
        ['sentinel', 45, 20, { hp: 4, geo: 20 }], ['wisp', 53, 10, { hp: 3, geo: 18 }]],
      bosses: [{ type: 'ignis', x: 52, y: 18 }],
      pickups: [['mask', 10, 17], ['geo', 30, 12, 220], ['soul', 49, 9], ['charm:thorns', 40, 12]],
      traps: [['dart', 27, 12, 1, 1, { dir: 'right', period: 2.1 }], ['spikes', 37, 21, 5, 1, { period: 2.4 }]],
      signs: [[6, 20, 'El horno respira. Cada brasa es un recuerdo que no quiso apagarse.'], [44, 16, 'IGNIS, EL CORAZÓN DE LA CALDERA']],
      benches: [[4, 22]]
    },
    {
      id: 'agua', name: 'Pozo de las Mareas', zone: 'agua', element: 'water', climate: 'bubbles',
      mapX: 15, mapY: 1, from: 'fuente', doorPos: 16,
      solids: [[7, 17, 5, 1], [15, 13, 5, 1], [23, 17, 6, 1], [32, 14, 5, 1], [41, 18, 6, 1], [51, 15, 5, 1], [58, 18, 4, 1]],
      oneway: [[11, 9, 4, 1], [28, 10, 5, 1], [46, 11, 4, 1], [55, 12, 4, 1]],
      water: [[0, 20, 15, 2], [20, 19, 20, 3], [43, 20, 13, 2], [58, 20, 6, 2]],
      hazards: [[12, 21, 3, 1], [36, 21, 4, 1]],
      enemies: [['weaver', 18, 19, { hp: 5, geo: 22 }], ['spitter', 30, 20, { hp: 3, geo: 16 }],
        ['wisp', 44, 9, { hp: 3, geo: 18 }], ['brute', 47, 20, { hp: 6, damage: 2, geo: 24 }]],
      bosses: [{ type: 'marea', x: 52, y: 18 }],
      pickups: [['mask', 9, 15], ['geo', 27, 10, 240], ['soul', 48, 10], ['spell:marea', 40, 14]],
      traps: [['dart', 25, 12, 1, 1, { dir: 'left', period: 2.3 }]],
      signs: [[6, 20, 'El agua guarda la forma de todo lo que cayó en ella.'], [45, 16, 'MAREA, LA VOZ DEL POZO']],
      benches: [[4, 22]]
    },
    {
      id: 'tierra', name: 'Raíz de la Montaña', zone: 'tierra', element: 'earth', climate: 'sand',
      mapX: 15, mapY: 2, from: 'verde', doorPos: 17,
      solids: [[8, 18, 5, 1], [15, 15, 6, 1], [24, 11, 5, 1], [32, 16, 6, 1], [41, 12, 5, 1], [49, 17, 6, 1], [58, 14, 4, 1]],
      oneway: [[12, 9, 4, 1], [28, 7, 5, 1], [45, 8, 4, 1], [54, 10, 4, 1]],
      hazards: [[13, 21, 4, 1], [37, 21, 5, 1], [56, 21, 4, 1]],
      enemies: [['brute', 20, 20, { hp: 7, damage: 2, geo: 25 }], ['lurker', 29, 21, { hp: 4, geo: 18 }],
        ['hopper', 43, 20, { hp: 3, geo: 16 }], ['weaver', 54, 18, { hp: 5, geo: 22 }]],
      bosses: [{ type: 'coloso', x: 53, y: 18 }],
      pickups: [['mask', 10, 16], ['geo', 26, 9, 240], ['soul', 47, 8], ['charm:longnail', 34, 9]],
      movers: [[30, 19, 4, 1, 'x', 10, 0.85]],
      traps: [['spikes', 37, 21, 5, 1, { period: 2.8 }], ['dart', 22, 13, 1, 1, { dir: 'right', period: 2.4 }]],
      signs: [[6, 20, 'La montaña no duerme: solo aprieta los dientes.'], [45, 16, 'COLOSO, LA RAÍZ QUE CAMINA']],
      benches: [[4, 22]]
    },
    {
      id: 'aire', name: 'Jardín de los Vientos', zone: 'aire', element: 'air', climate: 'wind',
      mapX: 15, mapY: 3, from: 'cima', doorPos: 14,
      solids: [[8, 18, 4, 1], [16, 14, 4, 1], [24, 10, 4, 1], [32, 15, 5, 1], [41, 11, 4, 1], [49, 16, 5, 1], [58, 13, 4, 1]],
      oneway: [[12, 8, 4, 1], [28, 6, 4, 1], [45, 7, 4, 1], [54, 9, 4, 1]],
      hazards: [[12, 21, 4, 1], [37, 21, 5, 1], [56, 21, 4, 1]],
      enemies: [['priest', 22, 11, { hp: 5, geo: 22 }], ['flyer', 30, 7, { hp: 3, geo: 16 }],
        ['wisp', 46, 8, { hp: 3, geo: 18 }], ['weaver', 54, 18, { hp: 5, geo: 22 }]],
      bosses: [{ type: 'serafin', x: 53, y: 17 }],
      pickups: [['mask', 10, 16], ['geo', 27, 8, 260], ['soul', 46, 5], ['spell:ciclon', 34, 13]],
      movers: [[30, 18, 4, 1, 'y', 9, 0.9], [44, 17, 4, 1, 'x', 11, 1.05]],
      traps: [['dart', 20, 13, 1, 1, { dir: 'left', period: 2.2 }], ['spikes', 37, 21, 5, 1, { period: 2.6 }]],
      signs: [[6, 20, 'El viento no tiene casa. Por eso entra en todas.'], [45, 15, 'SERAFÍN, EL ALA SIN CUERPO']],
      benches: [[4, 22]]
    }
  ];

  for (var ee = 0; ee < ELEMENTAL.length; ee++) {
    var ed = ELEMENTAL[ee];
    var eroom = W.makeRoom({
      id: ed.id, name: ed.name, zone: ed.zone, mapX: ed.mapX, mapY: ed.mapY,
      w: 64, h: 24,
      solids: ed.solids, oneway: ed.oneway, hazards: ed.hazards, water: ed.water || [],
      enemies: ed.enemies.map(function (e) {
        return { type: e[0], x: e[1], y: e[2], hp: e[3].hp, damage: e[3].damage || 1, soul: 3, geo: e[3].geo || 10 };
      }),
      bosses: ed.bosses,
      pickups: ed.pickups.map(function (p) { return { type: p[0], x: p[1], y: p[2], amount: p[3] || 0 }; }),
      traps: ed.traps,
      signs: ed.signs.map(function (s) { return { x: s[0], y: s[1], text: s[2] }; }),
      benches: ed.benches.map(benchAt),
      lore: [ed.id, 'elementos'],
      decor: ed.zone,
      exits: [{ side: 'left', pos: 17, span: 4, to: ed.from, spawn: { x: 91, y: 19 } }]
    });
    eroom.element = ed.element;
    eroom.climate = ed.climate;
    eroom.temple = false;
    W.add(eroom);
    var source = W.get(ed.from);
    addDoor(source, 'right', ed.doorPos, 4, ed.id, { x: 5, y: 19 });
  }

  // Elemental identity for the original rooms. Weather and rendering read this
  // metadata, so every chamber has a coherent tint and ambience.
  var ELEMENTS = {
    santuario: 'earth', verde: 'earth', fuente: 'water', cruce: 'earth',
    niebla: 'water', cripta: 'void', minas: 'fire', cima: 'air',
    archivo: 'earth', fortaleza: 'earth', trono: 'void',
    camaras: 'void', alba: 'void', secreto: 'earth'
  };
  for (var ei = 0; ei < W.ids.length; ei++) {
    var er = W.get(W.ids[ei]);
    if (!er) continue;
    if (!er.element) er.element = ELEMENTS[er.zone] || 'void';
    if (er.id === 'santuario') {
      er.temple = true;
      er.climate = 'dust';
      er.element = 'earth';
    }
  }

  // Spike traps own their own damage windows, so drop the always-on hazard
  // duplicate that shares their exact rect.
  for (var ci = 0; ci < W.ids.length; ci++) {
    var cr = W.get(W.ids[ci]);
    if (!cr || !cr.traps || !cr.traps.length) continue;
    for (var ti = 0; ti < cr.traps.length; ti++) {
      var trp = cr.traps[ti];
      if (trp.type !== 'spikes') continue;
      cr.hazards = cr.hazards.filter((function (t) {
        return function (h) {
          return !(Math.abs(h.x - t.x) < 2 && Math.abs(h.y - t.y) < 2 && Math.abs(h.w - t.w) < 2);
        };
      })(trp));
    }
  }

  SC.WINGS = WINGS;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
