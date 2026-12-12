// Acto IV½ · Ecos de otro sueño: retazos de sueños ajenos que se colaron en el reino.
// Usa arte pixel-art CC0 (Kenney, Pixel Platformer; ver assets/CREDITS.md) mezclado con el estilo oscuro del juego.
(function (SC) {
  'use strict';

  var W = SC.World, T = SC.TILE, G = SC.Gfx;
  SC.OWN_SCENERY = SC.OWN_SCENERY || {};
  SC.OWN_SCENERY.ecos = 1;
  SC.ENEMY_SIZE = SC.ENEMY_SIZE || {};

  // ---------- Hojas de sprites (3 columnas x 3 filas: idle, run, attack; cuadros de 24 px) ----------
  function sheet(fx, sc, extra) {
    var c = { fx: fx, fw: 24, fh: 24, scale: sc, ax: 0.5, ay: 0.5, pixel: true,
      anims: { idle: { row: 0, frames: 3, fps: 4 }, run: { row: 1, frames: 3, fps: 9 }, attack: { row: 2, frames: 3, fps: 8 } } };
    for (var k in extra) c[k] = extra[k];
    return c;
  }
  SC.SPRITE_CONFIG = SC.SPRITE_CONFIG || {};
  SC.SPRITE_CONFIG.px_crawler = sheet('px_crawler', 1.9, { ay: 0.62 });
  SC.SPRITE_CONFIG.px_hopper = sheet('px_hopper', 1.9, { ay: 0.62 });
  SC.SPRITE_CONFIG.px_flyer = sheet('px_flyer', 1.9);
  SC.SPRITE_CONFIG.px_spitter = sheet('px_spitter', 1.9, { ay: 0.62 });
  SC.SPRITE_CONFIG.px_crate = sheet('px_crate', 1.9, { ay: 0.62 });
  SC.SPRITE_CONFIG.px_spiky = sheet('px_spiky', 1.9, { ay: 0.62 });
  SC.SPRITE_CONFIG.eco_guardian = sheet('px_boss', 4.6, { ay: 0.58 });

  // ---------- Arma y jefe ----------
  var wp = { id: 'espada_eco', name: 'Espada de eco', cls: 'Espada', dmg: 6, reach: 46, speed: 0.3, kind: 'melee', kb: 300, color: '#9fe6f0',
    desc: 'Un filo de píxeles que recuerda un sueño ajeno. Golpea dos veces en el mismo latido.', price: 0 };
  if (!SC.weaponById[wp.id]) { SC.WEAPONS.push(wp); SC.weaponById[wp.id] = wp; }

  SC.BOSS_ARCHETYPES.eco_guardian = { name: 'EL CENTINELA DE PÍXELES', hp: 90, speed: 58, patterns: ['charge', 'leap', 'fan', 'slam'],
    color: '#6a8aa8', eye: '#ffe9a8', w: 64, h: 70, reward: 'espada_eco', geo: 260, lore: 'ecos_b', element: 'air', phases: 3 };

  // ---------- Lore ----------
  function add(id, title, text) { SC.LORE[id] = { title: title, chapter: 'Ecos de otro sueño', text: text }; }
  add('ecos_1', 'LXX. Cuadros de otro mundo', 'Estos muros están hechos de cuadrados. Alguien soñó con un reino de bloques y su sueño cayó aquí, como una carta mal enviada.');
  add('ecos_2', 'LXXI. El sueño sin dueño', 'No son recuerdos de nadie del reino. Son los juegos que otros soñaron al dormir. Senisa los guardó porque no quería que nada se perdiera.');
  add('ecos_3', 'LXXII. Pequeños guardianes', 'Los habitantes de los ecos no saben que son ecos. Caminan, saltan y te atacan con la misma ilusión de la primera vez.');
  add('ecos_b', 'LXXIII. El Centinela de Píxeles', 'Guarda la última sala porque es lo único que sabe hacer. Nadie le dijo que el sueño que cuidaba se terminó hace mucho.');

  // ---------- Salas ----------
  var ROOM_W = 72;
  var L = {
    a: { solids: [[10, 19, 8, 1], [24, 16, 6, 1], [36, 13, 8, 1], [50, 16, 6, 1], [60, 19, 8, 1]], oneway: [[28, 10, 6, 1], [46, 10, 6, 1]] },
    b: { floors: [[0, 22, 20, 2], [20, 23, 8, 1], [28, 22, 16, 2], [44, 23, 8, 1], [52, 22, 20, 2]], hazards: [[20, 22, 8, 1], [44, 22, 8, 1]],
      solids: [[21, 19, 6, 1], [45, 19, 6, 1], [34, 15, 6, 1]], oneway: [[10, 16, 6, 1], [56, 16, 6, 1]] },
    c: { solids: [[8, 19, 5, 1], [16, 16, 5, 1], [24, 13, 5, 1], [32, 10, 8, 1], [43, 13, 5, 1], [51, 16, 5, 1], [59, 19, 5, 1]], oneway: [[30, 17, 4, 1]] },
    d: { solids: [[6, 19, 7, 1], [59, 19, 7, 1]], oneway: [[16, 16, 8, 1], [48, 16, 8, 1], [30, 13, 12, 1]] }
  };
  function exit(side, to, requires, lock) {
    var left = side === 'left';
    return { side: side, to: to, pos: 18, span: 4, spawn: { x: left ? 68 : 3, y: 20 }, requires: requires || null, lock: lock || 'Aún no puedes pasar.' };
  }
  function px(type, look, x, y, hp) { return { type: type, look: look, x: x, y: y, hp: hp || 3, soul: 2, geo: 10 + (hp || 3) * 5 }; }
  function room(id, name, mapX, lay, extra) {
    var l = L[lay];
    var cfg = { id: id, name: name, zone: 'ecos', mapX: mapX, mapY: 10, w: ROOM_W, solids: l.solids, oneway: l.oneway, floors: l.floors, hazards: l.hazards };
    for (var k in extra) cfg[k] = extra[k];
    var r = W.makeRoom(cfg);
    W.add(r);
    r.element = 'air'; r.climate = 'wind';
    return r;
  }
  function geo(x, y, a) { return { type: 'geo', amount: a, x: x, y: y }; }

  var r1 = room('ecos1', 'Umbral de Cuadros', 2, 'a', {
    exits: [exit('right', 'ecos2')], lore: ['ecos_1'], benches: [{ x: 6, y: 22 }],
    enemies: [px('crawler', 'px_crawler', 30, 20, 2), px('hopper', 'px_hopper', 52, 20, 2)],
    pickups: [geo(40, 11, 40), geo(28, 8, 25)],
    signs: [{ x: 8, y: 20, text: 'Estos muros son cuadrados. Alguien más soñó este lugar.' }]
  });
  var r2 = room('ecos2', 'Foso de Bloques', 3, 'b', {
    exits: [exit('left', 'ecos1'), exit('right', 'ecos3')], lore: ['ecos_2'], benches: [],
    enemies: [px('spitter', 'px_spitter', 14, 20, 3), px('flyer', 'px_flyer', 34, 8, 2), px('crawler', 'px_crate', 62, 20, 3)],
    pickups: [geo(36, 13, 60), { type: 'soul', amount: 0, x: 12, y: 14 }]
  });
  var r3 = room('ecos3', 'Escalera de Nubes', 4, 'c', {
    exits: [exit('left', 'ecos2'), exit('right', 'ecos4')], lore: ['ecos_3'], benches: [{ x: 62, y: 22 }],
    enemies: [px('hopper', 'px_spiky', 20, 20, 3), px('flyer', 'px_flyer', 36, 6, 2), px('spitter', 'px_spitter', 52, 14, 3), px('flyer', 'px_flyer', 26, 9, 2)],
    pickups: [geo(36, 8, 80), { type: 'soul', amount: 0, x: 62, y: 17 }]
  });
  var r4 = room('ecos4', 'Sala del Centinela', 5, 'd', {
    exits: [exit('left', 'ecos3')], lore: ['ecos_b'], benches: [{ x: 8, y: 22 }],
    enemies: [], bosses: [{ type: 'eco_guardian', x: 44, y: 17 }], pickups: []
  });

  // Portales: entrada desde el Archivo y regreso desde el umbral.
  var arch = W.get('archivo');
  arch.secrets.push({ id: 'archivo_ecos', x: 74 * T, y: 20 * T, to: 'ecos1', spawn: { x: 5 * T, y: 20 * T },
    text: 'Entre dos estanterías hay una grieta hecha de cuadrados diminutos.' });
  r1.secrets.push({ id: 'ecos_volver', x: 3 * T, y: 20 * T, to: 'archivo', spawn: { x: 74 * T, y: 20 * T }, text: 'Volver al Archivo' });

  // ---------- Fondo y suelo pixel-art ----------
  var imgs = {};
  function im(name) {
    if (typeof Image === 'undefined') return null;
    var o = imgs[name];
    if (!o) {
      o = imgs[name] = { img: new Image(), ok: false };
      o.img.onload = function () { o.ok = true; };
      try { o.img.src = SC.FXIMG[name]; } catch (e) { /* sin imagen */ }
    }
    return o.ok ? o.img : null;
  }
  var S = 3; // cada píxel del arte se ve de 3x3
  var A = SC.Art, bgOrig = A.drawBackground, worldOrig = A.drawWorld;
  // Fondo: degradado nocturno + nubes y colinas escalonadas dibujadas por bloques de 3x3 px (mismo look que los tiles).
  function pxRect(ctx, x, y, w, h) { ctx.fillRect(Math.round(x / S) * S, Math.round(y / S) * S, Math.round(w / S) * S, Math.round(h / S) * S); }
  function cloud(ctx, x, y, k) {
    pxRect(ctx, x, y + 9 * k, 60 * k, 9 * k);
    pxRect(ctx, x + 9 * k, y + 3 * k, 24 * k, 9 * k);
    pxRect(ctx, x + 27 * k, y, 21 * k, 12 * k);
  }
  A.drawBackground = function (ctx, game, cam) {
    if (game.room.zone !== 'ecos') return bgOrig.call(A, ctx, game, cam);
    var w = SC.VIEW_W, h = SC.VIEW_H, t = game.time || 0, i, x;
    var g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#16203a'); g.addColorStop(0.55, '#2a3a63'); g.addColorStop(1, '#4a4468');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.save();
    // estrellas fijas
    ctx.fillStyle = 'rgba(255,240,200,0.7)';
    for (i = 0; i < 40; i++) {
      var sx = (i * 197) % w, sy = (i * 83) % (h * 0.5);
      if (Math.sin(t * 2 + i) > -0.6) pxRect(ctx, sx - (cam.x * 0.02 % w), sy, 3, 3);
    }
    ctx.fillStyle = 'rgba(214,226,250,0.32)';
    for (i = 0; i < 6; i++) {
      var span = w + 240;
      var cx = ((i * 230 + t * (5 + i) - cam.x * 0.1) % span + span) % span - 120;
      cloud(ctx, cx, 50 + (i % 3) * 55, 1 + (i % 2) * 0.4);
    }
    var layers = [['#26325a', 0.16, 0.55, 90], ['#1c2748', 0.3, 0.72, 70]];
    layers.forEach(function (L2, li) {
      ctx.fillStyle = L2[0];
      var step = 24 * S, off = -((cam.x * L2[1]) % (step * 8));
      for (x = off - step * 8; x < w + step; x += step) {
        var n = Math.floor((x - off) / step);
        var hh = L2[3] + (Math.sin(n * 1.7 + li * 3) * 0.5 + 0.5) * 60;
        pxRect(ctx, x, h * L2[2] + 40 - hh, step + 3, hh + 400);
      }
    });
    ctx.restore();
  };

  function tilesRow(ctx, name, x0, y0, wpx, hpx, cam, tile) {
    var img = im(name); if (!img) return false;
    var ts = 18 * S;
    for (var x = x0; x < x0 + wpx; x += ts) {
      var dw = Math.min(ts, x0 + wpx - x);
      for (var y = y0; y < y0 + hpx; y += ts) {
        var dh = Math.min(ts, y0 + hpx - y);
        ctx.drawImage(img, 0, 0, 18 * dw / ts, 18 * dh / ts, Math.round(x - cam.x), Math.round(y - cam.y), dw, dh);
      }
    }
    return true;
  }
  A.drawWorld = function (ctx, game, cam) {
    worldOrig.call(A, ctx, game, cam);
    var room = game.room;
    if (room.zone !== 'ecos') return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    var ts = 18 * S, i, s, x, y;
    for (i = 0; i < room.solids.length; i++) {
      s = room.solids[i];
      if (s.x + s.w < cam.x - 8 || s.x > cam.x + SC.VIEW_W + 8 || s.y + s.h < cam.y - 8 || s.y > cam.y + SC.VIEW_H + 8) continue;
      var top = im('px_t_top'), top2 = im('px_t_top2'), fill = im('px_t_fill'), fill2 = im('px_t_fill2');
      if (!top || !fill) continue;
      for (x = s.x; x < s.x + s.w; x += ts) {
        var dw = Math.min(ts, s.x + s.w - x);
        for (y = s.y; y < s.y + s.h; y += ts) {
          var dh = Math.min(ts, s.y + s.h - y);
          var n = Math.floor(x / ts) + Math.floor(y / ts);
          var img = y === s.y ? (n % 3 === 0 ? top2 : top) : (n % 4 === 0 ? fill2 : fill);
          ctx.drawImage(img, 0, 0, 18 * dw / ts, 18 * dh / ts, Math.round(x - cam.x), Math.round(y - cam.y), dw, dh);
        }
      }
    }
    for (i = 0; i < room.oneway.length; i++) {
      s = room.oneway[i];
      tilesRow(ctx, 'px_t_plank', s.x, s.y - 4, s.w, 18 * S - 6, cam);
    }
    for (i = 0; i < room.hazards.length; i++) {
      s = room.hazards[i];
      var sp = im('px_t_spike'); if (!sp) continue;
      for (x = s.x; x < s.x + s.w; x += ts) {
        var w2 = Math.min(ts, s.x + s.w - x);
        ctx.drawImage(sp, 0, 0, 18 * w2 / ts, 18, Math.round(x - cam.x), Math.round(s.y + s.h - ts - cam.y), w2, ts);
      }
    }
    ctx.restore();
  };
})(window.SC);
