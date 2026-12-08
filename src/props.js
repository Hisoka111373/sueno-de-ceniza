// Decorado de suelo: árboles, rocas, arbustos, casas, ruinas, lápidas, faroles y más.
// Se reparte de forma determinista por sala y zona, se dibuja detrás de los personajes.
(function (SC) {
  'use strict';

  var G = SC.Gfx;
  var T = SC.TILE;

  // Qué props lleva cada zona (se repiten para dar más peso) y cuántos por cada 24 casillas de suelo.
  var SETS = {
    santuario: { kinds: ['ruin', 'rock', 'lamp', 'bush', 'grave', 'rock'], d: 2.4 },
    verde: { kinds: ['tree', 'tree', 'bush', 'rock', 'cabin', 'fence', 'tree', 'bush'], d: 3.4 },
    fuente: { kinds: ['rock', 'bush', 'statue', 'rock', 'lamp'], d: 2.2 },
    cruce: { kinds: ['tree', 'signpost', 'rock', 'cabin', 'bush', 'deadtree'], d: 2.6 },
    niebla: { kinds: ['deadtree', 'rock', 'ruin', 'deadtree', 'grave'], d: 2.6 },
    cripta: { kinds: ['grave', 'grave', 'ruin', 'candle', 'rock'], d: 3 },
    minas: { kinds: ['crates', 'rock', 'lamp', 'cart', 'rock', 'crystal'], d: 2.6 },
    cima: { kinds: ['rock', 'flag', 'deadtree', 'rock', 'pine'], d: 2.4 },
    archivo: { kinds: ['ruin', 'crates', 'candle', 'statue'], d: 2.2 },
    fortaleza: { kinds: ['banner', 'crates', 'statue', 'lamp', 'rock'], d: 2.4 },
    trono: { kinds: ['banner', 'statue', 'candle'], d: 1.6 },
    tierra: { kinds: ['tree', 'rock', 'bush', 'cabin', 'rock', 'tree', 'grave'], d: 3 },
    agua: { kinds: ['coral', 'rock', 'coral', 'bubble'], d: 3 },
    fuego: { kinds: ['rock', 'forge', 'rock', 'deadtree', 'crystal'], d: 2.4 },
    aire: { kinds: ['pine', 'flag', 'rock', 'cloudstone'], d: 2 },
    ascuas: { kinds: ['rock', 'deadtree', 'forge', 'rock'], d: 2.4 },
    glaciar: { kinds: ['pine', 'rock', 'crystal', 'pine'], d: 2.6 },
    abismo: { kinds: ['coral', 'bubble', 'rock', 'coral'], d: 2.6 },
    relojeria: { kinds: ['crates', 'lamp', 'statue', 'cart'], d: 2 },
    camaras: { kinds: ['candle', 'crystal', 'grave'], d: 1.4 },
    alba: { kinds: ['bush', 'statue', 'rock', 'lamp'], d: 1.8 },
    secreto: { kinds: ['bush', 'rock', 'crystal'], d: 1.4 },
    tesoro: { kinds: ['crates', 'candle', 'rock'], d: 1.4 },
    espejismo: { kinds: ['crystal', 'bush', 'rock'], d: 1.4 },
    senisa: { kinds: ['candle', 'crystal', 'statue', 'candle'], d: 1.6 },
    aldea: { kinds: ['tree', 'bush', 'fence', 'lamp', 'haystack', 'barrel'], d: 1.6 }
  };

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Segmentos de suelo (a la altura del piso de la sala) y plataformas anchas.
  function grounds(room) {
    var floorY = (room.h - 2) * T, out = [], i, s;
    for (i = 0; i < room.solids.length; i++) {
      s = room.solids[i];
      if (s.y === floorY && s.h >= T) out.push({ x0: s.x, x1: s.x + s.w, y: s.y });
    }
    return out;
  }

  function blocked(room, x, pad) {
    var i, lists = [room.benches, room.signs, room.npcs, room.secrets];
    for (var l = 0; l < lists.length; l++) {
      for (i = 0; i < lists[l].length; i++) if (Math.abs(lists[l][i].x - x) < pad) return true;
    }
    for (i = 0; i < room.hazards.length; i++) {
      var hz = room.hazards[i];
      if (x > hz.x - 30 && x < hz.x + hz.w + 30) return true;
    }
    for (i = 0; i < room.pickups.length; i++) if (Math.abs(room.pickups[i].x - x) < 30) return true;
    for (i = 0; i < room.exits.length; i++) {
      var e = room.exits[i];
      if (e.to && (e.side === 'left' || e.side === 'right') && Math.abs(e.rect.x - x) < 120) return true;
    }
    return false;
  }

  function prepare(room) {
    if (room.props) return room.props;
    var set = SETS[room.zone] || SETS.santuario;
    var rand = rng(hash(room.id));
    var list = (room.manualProps || []).slice();
    var gs = grounds(room);
    for (var gi = 0; gi < gs.length; gi++) {
      var g = gs[gi];
      var span = g.x1 - g.x0;
      var n = Math.round(span / (T * 24) * set.d * (0.7 + rand() * 0.6));
      for (var k = 0; k < n; k++) {
        var x = g.x0 + 60 + rand() * Math.max(10, span - 120);
        var kind = set.kinds[Math.floor(rand() * set.kinds.length)];
        var wide = kind === 'cabin' ? 130 : kind === 'ruin' || kind === 'cart' ? 80 : 50;
        if (blocked(room, x, wide)) continue;
        var clash = false;
        for (var j = 0; j < list.length; j++) if (Math.abs(list[j].x - x) < (wide + (list[j].w || 50)) * 0.7) { clash = true; break; }
        if (clash) continue;
        list.push({ kind: kind, x: x, y: g.y, v: rand(), w: wide, depth: rand() < 0.5 ? 0 : 1 });
      }
    }
    list.sort(function (a, b) { return a.depth - b.depth; });
    room.props = list;
    return list;
  }

  // Mezcla que devuelve siempre hexadecimal (SC.mix devuelve rgb() y no se puede volver a mezclar).
  function mix(a, b, t) {
    function parse(c) {
      var h = String(c).replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var n = parseInt(h, 16) || 0;
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    var A = parse(a), B = parse(b), out = '#';
    for (var i = 0; i < 3; i++) {
      var v = Math.round(A[i] + (B[i] - A[i]) * t);
      out += (v < 16 ? '0' : '') + v.toString(16);
    }
    return out;
  }
  function dark(c, f) { return mix(c, '#000000', f); }
  function light(c, f) { return mix(c, '#ffffff', f); }

  var DRAW = {
    tree: function (ctx, o, p, t) {
      var h = 70 + o.v * 60, tw = 6 + o.v * 5, sway = Math.sin(t * 0.8 + o.x) * 2;
      var trunk = dark(mix(p.rock, '#6a4a2a', 0.55), 0.2), leaf = mix(p.moss, '#2e5a34', 0.45);
      G.poly(ctx, [-tw, 0, -tw * 0.6, -h * 0.5, -tw * 0.4, -h, tw * 0.4, -h, tw * 0.6, -h * 0.5, tw, 0], trunk);
      G.line(ctx, [-tw * 0.2, 0, -tw * 0.1, -h * 0.8], light(trunk, 0.15), 1.4);
      var r = 22 + o.v * 14, cy = -h - r * 0.2;
      G.circle(ctx, -r * 0.7 + sway, cy + r * 0.3, r * 0.8, dark(leaf, 0.2));
      G.circle(ctx, r * 0.7 + sway, cy + r * 0.3, r * 0.8, dark(leaf, 0.2));
      G.circle(ctx, sway, cy - r * 0.1, r, leaf);
      G.circle(ctx, sway - r * 0.3, cy - r * 0.35, r * 0.55, light(leaf, 0.14));
    },
    deadtree: function (ctx, o, p) {
      var h = 70 + o.v * 50, c = dark(mix(p.rock, '#4a3a2a', 0.5), 0.1);
      G.line(ctx, [0, 0, 1, -h * 0.5, -2, -h], c, 6 - o.v * 2);
      G.line(ctx, [1, -h * 0.45, 18, -h * 0.7, 26, -h * 0.9], c, 3);
      G.line(ctx, [-1, -h * 0.65, -16, -h * 0.82, -24, -h * 1.02], c, 3);
      G.line(ctx, [18, -h * 0.7, 28, -h * 0.66], c, 2);
      G.line(ctx, [-16, -h * 0.82, -26, -h * 0.76], c, 2);
    },
    pine: function (ctx, o, p) {
      var h = 70 + o.v * 50, c = mix(p.moss, '#2a4a3a', 0.6);
      G.poly(ctx, [-3, 0, -3, -14, 3, -14, 3, 0], '#3a2a1a');
      for (var i = 0; i < 4; i++) {
        var yy = -10 - i * h * 0.22, w = 24 - i * 5;
        G.poly(ctx, [-w, yy, 0, yy - h * 0.3, w, yy], i % 2 ? c : dark(c, 0.15));
      }
    },
    bush: function (ctx, o, p, t) {
      var c = mix(p.moss, '#335a3a', 0.45), s = 0.8 + o.v * 0.6;
      G.circle(ctx, -9 * s, -7 * s, 9 * s, dark(c, 0.15)); G.circle(ctx, 9 * s, -6 * s, 8 * s, dark(c, 0.15));
      G.circle(ctx, 0, -11 * s, 11 * s, c); G.circle(ctx, -3 * s, -14 * s, 5 * s, light(c, 0.14));
      if (o.v > 0.6) { G.circle(ctx, 6 * s, -9 * s, 1.8, '#ff9ab0'); G.circle(ctx, -6 * s, -12 * s, 1.6, '#ffe08a'); }
    },
    rock: function (ctx, o, p) {
      var s = 0.8 + o.v * 1.0, c = mix(p.rock, p.edge, 0.2);
      G.poly(ctx, [-18 * s, 0, -14 * s, -14 * s, -4 * s, -22 * s, 10 * s, -18 * s, 20 * s, 0], c);
      G.poly(ctx, [-4 * s, -22 * s, 10 * s, -18 * s, 20 * s, 0, 4 * s, 0], dark(c, 0.18));
      G.line(ctx, [-14 * s, -14 * s, -4 * s, -22 * s, 10 * s, -18 * s], light(c, 0.3), 1.2);
      if (o.v > 0.5) G.poly(ctx, [22 * s, 0, 24 * s, -9 * s, 32 * s, -5 * s, 34 * s, 0], dark(c, 0.1));
      G.poly(ctx, [-14 * s, -14 * s, -8 * s, -16 * s, -10 * s, -12 * s], p.moss);
    },
    cabin: function (ctx, o, p, t) {
      var w = 96 + o.v * 30, h = 58 + o.v * 14, wall = mix(p.rock, '#8a6a46', 0.5), roof = mix('#7a3a2a', p.accent, 0.12);
      if (o.roof) roof = o.roof;
      var ruined = o.ruined || (SC.OWN_SCENERY && !p.moss);
      // chimenea y humo
      G.poly(ctx, [w * 0.2, -h - 8, w * 0.2, -h - 32, w * 0.34, -h - 32, w * 0.34, -h - 4], dark(wall, 0.2));
      for (var i = 0; i < 3; i++) G.circle(ctx, w * 0.27 + Math.sin(t + i) * 4, -h - 40 - i * 12 - ((t * 10 + i * 8) % 12), 5 + i * 2, 'rgba(200,200,210,' + (0.22 - i * 0.05) + ')');
      G.poly(ctx, [-w / 2, 0, -w / 2, -h, w / 2, -h, w / 2, 0], wall);
      for (var b = 0; b < 4; b++) G.line(ctx, [-w / 2, -b * h / 4 - 8, w / 2, -b * h / 4 - 8], dark(wall, 0.2), 1);
      G.poly(ctx, [-w / 2 - 8, -h + 4, 0, -h - 34, w / 2 + 8, -h + 4], roof);
      G.line(ctx, [-w / 2 - 8, -h + 4, 0, -h - 34, w / 2 + 8, -h + 4], light(roof, 0.25), 1.6);
      G.poly(ctx, [-12, 0, -12, -32, 12, -32, 12, 0], '#2a1c14');
      G.circle(ctx, 8, -16, 1.4, '#e0b661');
      G.poly(ctx, [-w / 2 + 12, -h + 14, -w / 2 + 12, -h + 34, -w / 2 + 28, -h + 34, -w / 2 + 28, -h + 14], '#1c1612');
      G.glow(ctx, -w / 2 + 20, -h + 24, 24, p.glow, 0.5 + Math.sin(t * 2 + o.x) * 0.1);
      G.poly(ctx, [-w / 2 + 14, -h + 16, -w / 2 + 14, -h + 32, -w / 2 + 26, -h + 32, -w / 2 + 26, -h + 16], mix(p.glow, '#ffcf7a', 0.5));
      G.line(ctx, [-w / 2 + 20, -h + 16, -w / 2 + 20, -h + 32], '#2a1c14', 1.2);
    },
    house: function (ctx, o, p, t) { DRAW.cabin(ctx, o, p, t); },
    ruin: function (ctx, o, p) {
      var c = mix(p.rock, p.edge, 0.35), h = 54 + o.v * 24;
      G.poly(ctx, [-30, 0, -30, -h, -20, -h, -20, 0], c); G.poly(ctx, [20, 0, 20, -h * 0.6, 30, -h * 0.7, 30, 0], c);
      G.poly(ctx, [-30, -h, -22, -h - 10, -6, -h - 4, -14, -h + 4], c);
      G.poly(ctx, [-20, 0, -20, -8, 20, -8, 20, 0], dark(c, 0.3));
      G.line(ctx, [-30, -h * 0.4, -20, -h * 0.5], dark(c, 0.4), 1);
      G.poly(ctx, [-30, -h * 0.5, -22, -h * 0.55, -26, -h * 0.35], p.moss);
    },
    grave: function (ctx, o, p) {
      var c = mix(p.rock, p.edge, 0.4), h = 22 + o.v * 12;
      G.poly(ctx, [-9, 0, -9, -h + 6, -4, -h, 4, -h, 9, -h + 6, 9, 0], c);
      G.line(ctx, [-5, -h + 6, 5, -h + 6], dark(c, 0.4), 1.2); G.line(ctx, [0, -h + 3, 0, -h + 12], dark(c, 0.4), 1.2);
      G.ellipse(ctx, 0, 1, 14, 3, dark(c, 0.3));
    },
    candle: function (ctx, o, p, t) {
      G.poly(ctx, [-3, 0, -3, -14, 3, -14, 3, 0], '#e8dcc0');
      G.glow(ctx, 0, -20, 22, '#ffcf7a', 0.5 + Math.sin(t * 6 + o.x) * 0.1);
      G.poly(ctx, [-2, -14, 0, -22 - Math.sin(t * 8 + o.x), 2, -14], '#ffd070');
    },
    crates: function (ctx, o, p) {
      var c = mix('#6a4a2a', p.rock, 0.3);
      G.poly(ctx, [-16, 0, -16, -20, 4, -20, 4, 0], c); G.poly(ctx, [4, 0, 4, -14, 20, -14, 20, 0], dark(c, 0.15));
      G.line(ctx, [-16, -20, 4, 0], dark(c, 0.4), 1.2); G.line(ctx, [-16, 0, 4, -20], dark(c, 0.4), 1.2);
      G.poly(ctx, [-10, -20, -10, -32, 8, -32, 8, -20], light(c, 0.05));
    },
    cart: function (ctx, o, p) {
      var c = mix('#6a4a2a', p.rock, 0.3);
      G.poly(ctx, [-26, -8, -22, -26, 22, -26, 28, -8], c); G.line(ctx, [-24, -16, 26, -16], dark(c, 0.4), 1.2);
      G.circle(ctx, -14, -2, 7, '#222'); G.circle(ctx, 14, -2, 7, '#222'); G.circle(ctx, -14, -2, 3, p.edge); G.circle(ctx, 14, -2, 3, p.edge);
      G.poly(ctx, [-18, -26, -10, -33, 0, -28, 10, -34, 18, -26], mix(p.accent, '#444', 0.5));
    },
    lamp: function (ctx, o, p, t) {
      G.line(ctx, [0, 0, 0, -58], '#2a2a2e', 3);
      G.poly(ctx, [-6, -58, -6, -72, 6, -72, 6, -58], '#2a2a2e');
      G.glow(ctx, 0, -64, 46, p.glow, 0.55 + Math.sin(t * 3 + o.x) * 0.06);
      G.circle(ctx, 0, -65, 4, mix(p.glow, '#ffffff', 0.5));
    },
    banner: function (ctx, o, p, t) {
      var sw = Math.sin(t * 1.6 + o.x) * 3;
      G.line(ctx, [0, 0, 0, -80], '#3a3a40', 3);
      G.poly(ctx, [0, -78, 26 + sw, -74, 20 + sw, -60, 26 + sw, -44, 0, -48], mix('#7a2a3a', p.accent, 0.1));
      G.circle(ctx, 9 + sw * 0.5, -62, 4, p.glow);
    },
    flag: function (ctx, o, p, t) {
      var sw = Math.sin(t * 2.4 + o.x) * 4;
      G.line(ctx, [0, 0, 0, -64], '#4a3a2a', 2.4);
      G.poly(ctx, [0, -62, 20 + sw, -58, 14 + sw, -52, 20 + sw, -46, 0, -48], p.accent);
    },
    fence: function (ctx, o, p) {
      var c = mix('#6a4a2a', p.rock, 0.3);
      for (var i = -2; i <= 2; i++) { G.poly(ctx, [i * 14 - 2, 0, i * 14 - 2, -22, i * 14, -26, i * 14 + 2, -22, i * 14 + 2, 0], c); }
      G.line(ctx, [-30, -9, 30, -9], dark(c, 0.2), 2.4); G.line(ctx, [-30, -18, 30, -18], dark(c, 0.2), 2.4);
    },
    signpost: function (ctx, o, p) {
      G.line(ctx, [0, 0, 0, -40], '#4a3a2a', 3);
      G.poly(ctx, [0, -38, 22, -36, 26, -30, 22, -24, 0, -26], '#8a6a3a');
      G.poly(ctx, [0, -26, -20, -24, -24, -18, -20, -12, 0, -14], '#7a5a30');
    },
    statue: function (ctx, o, p) {
      var c = mix(p.rock, p.edge, 0.5);
      G.poly(ctx, [-14, 0, -14, -10, 14, -10, 14, 0], dark(c, 0.2));
      G.poly(ctx, [-7, -10, -9, -42, -4, -52, 4, -52, 9, -42, 7, -10], c);
      G.circle(ctx, 0, -58, 7, c);
      G.line(ctx, [-9, -40, -20, -26], c, 4);
      G.line(ctx, [-4, -50, -4, -52], p.moss, 3);
    },
    haystack: function (ctx, o, p) {
      G.ellipse(ctx, 0, -12, 24, 14, '#c8a850'); G.ellipse(ctx, -6, -16, 12, 7, '#e0c872');
      G.line(ctx, [-20, -10, -6, -16, 10, -8], '#8a7030', 1.2);
    },
    barrel: function (ctx, o, p) {
      G.ellipse(ctx, 0, -12, 11, 14, '#6a4a2a');
      G.line(ctx, [-11, -18, 11, -18], '#2a2a2e', 1.6); G.line(ctx, [-11, -6, 11, -6], '#2a2a2e', 1.6);
      G.line(ctx, [-3, -26, -3, 2], dark('#6a4a2a', 0.3), 1);
    },
    well: function (ctx, o, p) {
      var c = mix(p.rock, p.edge, 0.4);
      G.poly(ctx, [-18, 0, -18, -20, 18, -20, 18, 0], c); G.ellipse(ctx, 0, -20, 18, 5, '#10202a');
      G.line(ctx, [-18, -20, -18, -52], '#4a3a2a', 3); G.line(ctx, [18, -20, 18, -52], '#4a3a2a', 3);
      G.poly(ctx, [-24, -50, 0, -66, 24, -50], '#7a3a2a');
      G.line(ctx, [0, -56, 0, -30], '#c8b890', 1.2); G.circle(ctx, 0, -28, 3, '#6a4a2a');
    },
    forge: function (ctx, o, p, t) {
      G.poly(ctx, [-20, 0, -20, -26, 20, -26, 20, 0], dark(p.rock, 0.2));
      G.poly(ctx, [-12, -26, -8, -42, 8, -42, 12, -26], dark(p.rock, 0.1));
      G.glow(ctx, 0, -14, 34, '#ff7a30', 0.6 + Math.sin(t * 7 + o.x) * 0.12);
      G.poly(ctx, [-8, -12, 0, -26 - Math.sin(t * 9 + o.x) * 3, 8, -12], '#ffb347');
      G.poly(ctx, [24, 0, 22, -16, 34, -16, 32, 0], '#3a3a40'); G.poly(ctx, [20, -16, 38, -16, 36, -22, 22, -22], '#4a4a52');
    },
    crystal: function (ctx, o, p, t) {
      var c = mix(p.glow, p.accent, 0.4), s = 0.8 + o.v;
      G.glow(ctx, 0, -14 * s, 26 * s, c, 0.3 + Math.sin(t * 2 + o.x) * 0.06);
      G.poly(ctx, [-10 * s, 0, -6 * s, -30 * s, -1 * s, 0], dark(c, 0.3)); G.poly(ctx, [-3 * s, 0, 3 * s, -40 * s, 9 * s, 0], c);
      G.poly(ctx, [6 * s, 0, 11 * s, -24 * s, 16 * s, 0], dark(c, 0.15));
      G.line(ctx, [3 * s, -40 * s, 0, -4 * s], light(c, 0.5), 1);
    },
    coral: function (ctx, o, p, t) {
      var c = mix('#d86a8a', p.accent, 0.3), sw = Math.sin(t * 1.4 + o.x) * 2;
      for (var i = -2; i <= 2; i++) {
        var h = 20 + (3 - Math.abs(i)) * 10 + o.v * 10;
        G.line(ctx, [i * 7, 0, i * 8 + sw, -h * 0.6, i * 10 + sw * 1.5, -h], i % 2 ? c : dark(c, 0.2), 4);
        G.circle(ctx, i * 10 + sw * 1.5, -h, 3.2, light(c, 0.3));
      }
    },
    bubble: function (ctx, o, p, t) {
      for (var i = 0; i < 4; i++) {
        var k = (t * 0.3 + i * 0.25 + o.v) % 1;
        G.ring(ctx, Math.sin(k * 6 + i) * 6, -k * 70, 2 + i, 'rgba(200,245,255,' + (0.6 - k * 0.5) + ')', 1);
      }
      G.ellipse(ctx, 0, 0, 12, 3, dark(p.rock, 0.2));
    },
    cloudstone: function (ctx, o, p, t) {
      G.circle(ctx, -10, -8, 9, 'rgba(235,242,255,0.9)'); G.circle(ctx, 4, -12, 12, 'rgba(245,248,255,0.95)'); G.circle(ctx, 16, -7, 8, 'rgba(235,242,255,0.9)');
      G.ellipse(ctx, 2, -3, 24, 6, 'rgba(220,230,250,0.9)');
    }
  };

  // Aldeanos: túnica de color, cabeza, peinado o sombrero; los vendedores llevan toldo.
  function villager(ctx, n, x, y, t, face) {
    var s = n.small ? 0.74 : 1, br = Math.sin(t * 2 + x) * 1.1;
    var robe = n.color || '#6a5a8a', skin = n.skin || '#e0c0a0', hat = n.hat || 'none', i;
    ctx.save();
    ctx.translate(x + 12, y + 32);
    ctx.scale(s, s);
    if (n.type === 'tienda') {
      G.line(ctx, [-30, 0, -30, -56], '#3a2a24', 3); G.line(ctx, [32, 0, 32, -56], '#3a2a24', 3);
      for (i = 0; i < 5; i++) {
        var ax = -34 + i * 13.6;
        G.poly(ctx, [ax, -58, ax + 13.6, -58, ax + 13.6, -50, ax + 6.8, -45 + Math.sin(t * 2 + i) * 1, ax, -50], i % 2 ? (n.awning || '#a84a3a') : '#e8dcc0');
      }
      G.poly(ctx, [10, 0, 10, -12, 34, -12, 34, 0], '#5a3a28'); G.poly(ctx, [8, -12, 36, -12, 36, -15, 8, -15], '#7a5a38');
      G.circle(ctx, 18, -19, 3, '#ffd070'); G.circle(ctx, 26, -18, 2.4, '#8fd8b0');
    }
    G.ellipse(ctx, 0, 1, 14, 3, 'rgba(0,0,0,0.25)');
    G.poly(ctx, [-11, 0, -8, -28 + br, 8, -28 + br, 11, 0], robe);
    G.poly(ctx, [-4, -28 + br, 0, -12, 4, -28 + br], dark(robe, 0.3));
    G.line(ctx, [-9, -22 + br, -14, -10 + br], robe, 4); G.line(ctx, [9, -22 + br, 14, -10 + br], robe, 4);
    G.circle(ctx, 0, -36 + br, 8, skin);
    var blink = (t + x * 0.01) % 3.8 < 0.12 ? 0.3 : 1;
    G.ellipse(ctx, -3 + face * 1.5, -36 + br, 1.2, 1.8 * blink, '#2a1c14'); G.ellipse(ctx, 3 + face * 1.5, -36 + br, 1.2, 1.8 * blink, '#2a1c14');
    if (hat === 'sombrero') { G.ellipse(ctx, 0, -42 + br, 13, 3, '#8a6a3a'); G.poly(ctx, [-7, -42 + br, -5, -52 + br, 5, -52 + br, 7, -42 + br], '#9a7a44'); }
    else if (hat === 'capucha') { ctx.fillStyle = robe; ctx.beginPath(); ctx.arc(0, -37 + br, 10, Math.PI, 0); ctx.fill(); G.poly(ctx, [-10, -37 + br, -9, -30 + br, -6, -34 + br], robe); }
    else if (hat === 'panuelo') { ctx.fillStyle = '#c04a5a'; ctx.beginPath(); ctx.arc(0, -39 + br, 8.4, Math.PI, 0); ctx.fill(); G.poly(ctx, [6, -40 + br, 14, -36 + br, 8, -34 + br], '#c04a5a'); }
    else if (hat === 'casco') { ctx.fillStyle = '#8a8e9a'; ctx.beginPath(); ctx.arc(0, -38 + br, 9, Math.PI, 0); ctx.fill(); G.circle(ctx, 0, -48 + br, 2, '#ffd070'); G.glow(ctx, 0, -47 + br, 14, '#ffd070', 0.35); }
    else if (hat === 'gorro') { G.poly(ctx, [-8, -41 + br, 0, -54 + br, 9, -41 + br], '#5a8a6a'); G.circle(ctx, 0, -54 + br, 2.4, '#e8dcc0'); }
    else if (hat === 'canoso') { ctx.fillStyle = '#e8e4dc'; ctx.beginPath(); ctx.arc(0, -39 + br, 8.4, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); G.line(ctx, [-6, -34 + br, 0, -28 + br, 6, -34 + br], '#e8e4dc', 3); }
    else { ctx.fillStyle = n.hair || '#4a3424'; ctx.beginPath(); ctx.arc(0, -38 + br, 8.6, Math.PI, 0); ctx.fill(); }
    if (n.staff) { G.line(ctx, [16, 0, 16, -40], '#6a4a2a', 2.4); G.circle(ctx, 16, -42, 3, n.staffColor || '#8fd8b0'); }
    ctx.restore();
  }

  var Props = {
    prepare: prepare,
    npc: villager,
    draw: function (ctx, room, cam, t, pal) {
      var list = prepare(room);
      for (var i = 0; i < list.length; i++) {
        var o = list[i];
        var x = o.x - cam.x, y = o.y - cam.y;
        if (x < -150 || x > SC.VIEW_W + 150 || y < -60 || y > SC.VIEW_H + 160) continue;
        var fn = DRAW[o.kind];
        if (!fn) continue;
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        if (o.scale) ctx.scale(o.scale, o.scale);
        if (o.depth) ctx.globalAlpha = 0.82;
        fn(ctx, o, pal, t);
        ctx.restore();
      }
    }
  };
  SC.Props = Props;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
