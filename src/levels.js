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
      lore: ['secretos', hd.id === 'secreto8' ? 'sombras' : 'armas5'],
      decor: 'secreto',
      exits: [{ side: 'bottom', pos: 24, span: 4, to: hd.from, spawn: hd.back }]
    });
    W.add(hiddenRoom);
    SC.SECRETS.push(hd);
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
