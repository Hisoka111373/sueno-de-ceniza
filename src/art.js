// Escenarios: fondos con parallax por zona, terreno texturizado, objetos animados, clima e iluminación.
(function (SC) {
  'use strict';

  var G = SC.Gfx;
  var hash = G.hash;
  var TAU = G.TAU;

  var PALETTES = {
    santuario: { top: '#1d2c47', bottom: '#0b101b', far: '#27374f', mid: '#1b2639', near: '#111827', glow: '#7ad6d0', accent: '#e0b661', rock: '#2c3547', edge: '#64758f', moss: '#6fa6a0' },
    verde: { top: '#1c3b32', bottom: '#09140f', far: '#285043', mid: '#1b372d', near: '#10241c', glow: '#a4e3ac', accent: '#e3d68e', rock: '#2a3d33', edge: '#6a9672', moss: '#7dc072' },
    fuente: { top: '#153a4d', bottom: '#06121c', far: '#1f536a', mid: '#153a4c', near: '#0c2531', glow: '#68dcee', accent: '#b6ecf4', rock: '#23404b', edge: '#5d93a4', moss: '#4fb3a3' },
    cruce: { top: '#2a2a42', bottom: '#0c0d15', far: '#38374f', mid: '#272638', near: '#191924', glow: '#b6a4ec', accent: '#9d7fd6', rock: '#30323f', edge: '#68687f', moss: '#78906a' },
    niebla: { top: '#34334a', bottom: '#12111c', far: '#4b4a63', mid: '#343347', near: '#21202f', glow: '#c6ccdc', accent: '#a58bd4', rock: '#34333f', edge: '#6f6e82', moss: '#8a8da0' },
    cripta: { top: '#2a2140', bottom: '#0b0912', far: '#3a2f54', mid: '#29213b', near: '#1a1526', glow: '#b9a2ee', accent: '#e06a76', rock: '#322d42', edge: '#6b5e85', moss: '#6d5d8c' },
    minas: { top: '#3d291f', bottom: '#100b09', far: '#533a2b', mid: '#39281f', near: '#251a15', glow: '#f2c46a', accent: '#e09a70', rock: '#40322a', edge: '#8a6c55', moss: '#a8805a' },
    cima: { top: '#3d5578', bottom: '#162031', far: '#5a7294', mid: '#3b4f6c', near: '#26364d', glow: '#e4eefc', accent: '#b6d2e6', rock: '#354357', edge: '#7f97b4', moss: '#dbe8f5' },
    archivo: { top: '#3a2e1f', bottom: '#100c08', far: '#4f402c', mid: '#372c1f', near: '#241d15', glow: '#eddc9a', accent: '#c9ac78', rock: '#3b3329', edge: '#80705a', moss: '#a39468' },
    fortaleza: { top: '#33263f', bottom: '#0e0a13', far: '#473456', mid: '#31243d', near: '#201828', glow: '#b690e4', accent: '#dd7078', rock: '#342d3f', edge: '#6e5f84', moss: '#7a5f8a' },
    trono: { top: '#3b2260', bottom: '#0d0818', far: '#503280', mid: '#37235a', near: '#23163b', glow: '#cba0ff', accent: '#e46a74', rock: '#32274a', edge: '#7a5ea8', moss: '#9a6fd0' },
    camaras: { top: '#2d2058', bottom: '#0a0716', far: '#3f2f72', mid: '#2c2150', near: '#1c1535', glow: '#a98cf0', accent: '#eed4ff', rock: '#2f2848', edge: '#6e5c9e', moss: '#8b6fc4' },
    secreto: { top: '#17404a', bottom: '#061116', far: '#215866', mid: '#173d48', near: '#0e272f', glow: '#88f0e6', accent: '#f0c874', rock: '#25404a', edge: '#5f98a2', moss: '#58c0b0' },
    alba: { top: '#5a4670', bottom: '#2a1c2c', far: '#7a5a76', mid: '#503c58', near: '#34273b', glow: '#ffe7a0', accent: '#e8c4ff', rock: '#43384c', edge: '#a28c9c', moss: '#d8b878' }
  };

  var WEATHER = {
    santuario: 'ash', verde: 'leaves', fuente: 'bubbles', cruce: 'fireflies', niebla: 'fog', cripta: 'souls',
    minas: 'embers', cima: 'snow', archivo: 'pages', fortaleza: 'ash', trono: 'void', camaras: 'void',
    secreto: 'fireflies', alba: 'petals'
  };

  function pal(zone) { return PALETTES[zone] || PALETTES.santuario; }

  // ---------- Motivos de fondo ----------

  function ridge(c, w, h, base, amp, step, color, seed) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, h);
    for (var x = 0; x <= w + step; x += step) c.lineTo(x, base - hash(seed + x * 0.017) * amp);
    c.lineTo(w, h);
    c.closePath(); c.fill();
  }

  function arch(c, x, base, wid, hei, color, hole) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, base); c.lineTo(x, base - hei);
    c.quadraticCurveTo(x + wid / 2, base - hei - wid * 0.75, x + wid, base - hei);
    c.lineTo(x + wid, base); c.closePath(); c.fill();
    if (hole) {
      var m = wid * 0.2;
      c.fillStyle = hole;
      c.beginPath();
      c.moveTo(x + m, base); c.lineTo(x + m, base - hei * 0.82);
      c.quadraticCurveTo(x + wid / 2, base - hei - wid * 0.35, x + wid - m, base - hei * 0.82);
      c.lineTo(x + wid - m, base); c.closePath(); c.fill();
    }
  }

  function trunk(c, x, base, hei, thick, color, seed, bare) {
    G.poly(c, [x - thick, base, x - thick * 0.45, base - hei, x + thick * 0.45, base - hei, x + thick, base], color);
    for (var i = 0; i < 5; i++) {
      var y = base - hei * (0.45 + i * 0.12), d = i % 2 ? 1 : -1;
      var len = 30 + hash(seed + i) * 55;
      G.line(c, [x, y, x + d * len * 0.6, y - 14, x + d * len, y - 32 - hash(seed + i * 3) * 22], color, Math.max(2, thick * 0.35 - i));
      if (!bare) G.ellipse(c, x + d * len, y - 36, 34 + hash(seed * 2 + i) * 26, 20 + hash(seed * 3 + i) * 12, color);
    }
    if (!bare) G.ellipse(c, x, base - hei, thick * 3.4, thick * 2, color);
  }

  var MOTIFS = {
    santuario: function (c, i, x, base, col, hole, near) {
      var h = 130 + hash(i * 7.1) * 120;
      if (i % 3 === 0) arch(c, x, base, 84, h * 0.8, col, hole);
      else {
        c.fillStyle = col;
        c.fillRect(x + 20, base - h, 22, h);
        c.fillRect(x + 12, base - h - 8, 38, 10);
        G.poly(c, [x + 20, base - h - 8, x + 26, base - h - 30 - hash(i) * 18, x + 34, base - h - 14, x + 42, base - h - 8], col);
        if (near && i % 3 === 1) {
          G.circle(c, x + 31, base - h - 40, 10, col);
          G.poly(c, [x + 14, base - h - 8, x + 31, base - h - 36, x + 48, base - h - 8], col);
        }
      }
    },
    verde: function (c, i, x, base, col) { trunk(c, x + 30, base, 210 + hash(i * 5.3) * 170, 10 + hash(i) * 12, col, i * 13, false); },
    cruce: function (c, i, x, base, col) {
      var h = 190 + hash(i * 3.3) * 170;
      for (var k = 0; k < 3; k++) {
        c.strokeStyle = col; c.lineWidth = 16 - k * 5; c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x + k * 24, base);
        c.bezierCurveTo(x + 70 - k * 30, base - h * 0.4, x - 40 + k * 50, base - h * 0.7, x + 30 + hash(i + k) * 60, base - h);
        c.stroke();
      }
    },
    niebla: function (c, i, x, base, col) { trunk(c, x + 30, base, 150 + hash(i * 5.3) * 150, 7 + hash(i) * 7, col, i * 17, true); },
    cripta: function (c, i, x, base, col, hole) {
      if (i % 2) arch(c, x, base, 96, 120 + hash(i) * 90, col, hole);
      else {
        var h = 40 + hash(i * 9) * 40;
        arch(c, x + 22, base, 34, h, col);
        c.fillStyle = col; c.fillRect(x + 72, base - h - 36, 8, h + 36); c.fillRect(x + 62, base - h - 22, 28, 8);
      }
    },
    minas: function (c, i, x, base, col, hole, near) {
      var h = 170 + hash(i * 2.2) * 140;
      c.fillStyle = col;
      c.fillRect(x, base - h, 13, h); c.fillRect(x + 82, base - h, 13, h);
      c.fillRect(x - 10, base - h, 116, 14);
      G.line(c, [x + 12, base - h + 42, x + 44, base - h + 12], col, 7);
      G.line(c, [x + 82, base - h + 42, x + 50, base - h + 12], col, 7);
      if (near) G.poly(c, [x + 30, base, x + 44, base - 46, x + 52, base - 20, x + 62, base - 62, x + 74, base], col);
    },
    cima: function (c, i, x, base, col, hole, near) {
      var h = 160 + hash(i * 4.4) * 190;
      G.poly(c, [x - 90, base, x + 40, base - h, x + 175, base], col);
      if (!near) G.poly(c, [x + 14, base - h * 0.8, x + 40, base - h, x + 70, base - h * 0.78, x + 52, base - h * 0.82, x + 40, base - h * 0.72, x + 28, base - h * 0.83], 'rgba(230,240,255,0.22)');
    },
    archivo: function (c, i, x, base, col, hole) {
      var h = 200 + hash(i * 6.1) * 130;
      c.fillStyle = col; c.fillRect(x, base - h, 104, h); c.fillRect(x - 6, base - h - 8, 116, 10);
      for (var row = 0; row < Math.floor((h - 20) / 34); row++) {
        var y = base - h + 12 + row * 34;
        c.fillStyle = hole; c.fillRect(x + 8, y, 88, 25);
        var bx = x + 10, k = 0;
        while (bx < x + 90) {
          var bw = 4 + hash(i * 31 + row * 7 + k) * 6, bh = 13 + hash(i + row * 3 + k * 5) * 11;
          c.fillStyle = col; c.fillRect(bx, y + 25 - bh, bw, bh);
          bx += bw + 2; k++;
        }
      }
    },
    fortaleza: function (c, i, x, base, col, hole) {
      var h = 180 + hash(i * 8.8) * 150;
      c.fillStyle = col; c.fillRect(x, base - h, 76, h);
      for (var k = 0; k < 4; k++) c.fillRect(x - 4 + k * 23, base - h - 16, 14, 18);
      arch(c, x + 28, base - h + 70, 20, 24, hole);
      arch(c, x + 28, base - h + 140, 20, 24, hole);
      c.fillRect(x + 76, base - 70, 60, 70);
    },
    trono: function (c, i, x, base, col, hole) {
      var h = 250 + hash(i * 3.9) * 120;
      arch(c, x, base, 100, h, col, hole);
      c.fillStyle = col; c.fillRect(x + 47, base - h, 6, h); c.fillRect(x + 20, base - h * 0.55, 60, 6);
      G.ring(c, x + 50, base - h - 6, 20, col, 6);
    },
    camaras: function (c, i, x, base, col, hole) {
      var y = base - 140 - hash(i * 5.7) * 220, h = 60 + hash(i) * 100;
      G.poly(c, [x + 30, y - h / 2, x + 62, y - h / 4, x + 52, y + h / 2, x + 30, y + h * 0.72, x + 8, y + h / 2, x, y - h / 4], col);
      G.line(c, [x + 30, y - h / 2 + 8, x + 24, y, x + 36, y + h / 3], hole, 3);
      c.fillStyle = col; c.fillRect(x + 80, base - 60 - hash(i * 2) * 60, 30, 130);
    },
    secreto: function (c, i, x, base, col) {
      for (var k = 0; k < 4; k++) {
        var h = 60 + hash(i * 11 + k) * 150, ox = x + k * 24, lean = (k - 1.5) * 18;
        G.poly(c, [ox - 14, base, ox - 9 + lean, base - h, ox + lean * 1.2, base - h - 24, ox + 10 + lean, base - h, ox + 14, base], col);
      }
    },
    fuente: function (c, i, x, base, col, hole) {
      arch(c, x, base, 120, 120 + hash(i * 1.7) * 90, col, hole);
      c.fillStyle = col; c.fillRect(x - 20, base - 250, 160, 16); c.fillRect(x + 126, base - 250, 12, 250);
    },
    alba: function (c, i, x, base, col, hole) {
      var h = 90 + hash(i * 12.1) * 190;
      if (i % 2) arch(c, x, base, 90, h * 0.75, col, hole);
      else G.poly(c, [x + 20, base, x + 24, base - h, x + 34, base - h + 18, x + 46, base - h - 10, x + 50, base], col);
    }
  };

  var BG_W = 1200, BG_H = 600;

  function buildLayer(zone, depth) {
    var cv = G.canvas(BG_W, BG_H);
    if (!cv) return null;
    var c = cv.getContext('2d');
    var p = pal(zone);
    var col = depth === 0 ? p.far : depth === 1 ? p.mid : p.near;
    var hole = SC.shade(p.top, depth === 0 ? 0.55 : 0.4);
    var base = [430, 480, 535][depth];
    var spacing = [150, 205, 300][depth];
    var motif = MOTIFS[zone] || MOTIFS.santuario;
    var scale = [0.7, 0.95, 1.1][depth];
    for (var i = 0; i * spacing < BG_W + spacing; i++) {
      if (depth === 2 && hash(i * 3.1 + zone.length) < 0.25) continue;
      var x = i * spacing + hash(i * 17 + depth * 91 + zone.length * 5) * spacing * 0.5 - 40;
      c.save();
      c.translate(x, base);
      c.scale(scale, scale);
      motif(c, i + depth * 20 + zone.length, 0, 0, col, hole, depth > 0);
      c.restore();
    }
    ridge(c, BG_W, BG_H, base + 14, [70, 48, 32][depth], [56, 40, 26][depth], col, depth * 40 + zone.length);
    var fade = c.createLinearGradient(0, base - 160, 0, BG_H);
    fade.addColorStop(0, SC.shade(p.bottom, 0));
    fade.addColorStop(1, SC.shade(p.bottom, depth === 0 ? 0.6 : 0.4));
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = fade; c.fillRect(0, 0, BG_W, BG_H);
    return cv;
  }

  var bgCache = {};
  function layers(zone) {
    if (!bgCache[zone]) bgCache[zone] = [buildLayer(zone, 0), buildLayer(zone, 1), buildLayer(zone, 2)];
    return bgCache[zone];
  }

  function sky(ctx, p, t, cam, zone) {
    var g = ctx.createLinearGradient(0, 0, 0, SC.VIEW_H);
    g.addColorStop(0, p.top); g.addColorStop(1, p.bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);

    var i, x, y;
    for (i = 0; i < 80; i++) {
      x = hash(i * 3 + 1) * SC.VIEW_W; y = hash(i * 7 + 2) * 320;
      ctx.globalAlpha = 0.15 + 0.45 * Math.abs(Math.sin(t * (0.4 + hash(i) * 1.2) + i));
      ctx.fillStyle = i % 6 === 0 ? p.accent : '#dfe8f5';
      var s = i % 11 === 0 ? 2 : 1;
      ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;

    var mx = 730 - cam.x * 0.05, my = 118 + Math.sin(t * 0.08) * 6;
    if (zone === 'alba') {
      G.glow(ctx, mx - 90, my + 190, 360, '#ffb870', 0.55);
      G.glow(ctx, mx - 90, my + 190, 120, '#ffe7a0', 0.9);
      G.circle(ctx, mx - 90, my + 190, 46, '#ffeebb');
      ctx.save(); ctx.translate(mx - 90, my + 190); ctx.rotate(t * 0.03);
      for (i = 0; i < 12; i++) {
        ctx.rotate(TAU / 12);
        G.poly(ctx, [0, 0, 520, -22, 520, 22], 'rgba(255,225,160,0.045)');
      }
      ctx.restore();
    } else if (zone === 'trono' || zone === 'camaras') {
      G.glow(ctx, mx, my + 40, 220, p.glow, 0.4);
      G.circle(ctx, mx, my + 40, 52, '#07040f');
      for (i = 0; i < 4; i++) {
        var from = t * (0.2 + i * 0.09) * (i % 2 ? -1 : 1);
        G.ring(ctx, mx, my + 40, 62 + i * 24, SC.shade(p.glow, 0.34 - i * 0.06), 3 - i * 0.5, from, from + 4.2);
      }
    } else {
      G.glow(ctx, mx, my, 170, p.glow, 0.3);
      G.circle(ctx, mx, my, 40, SC.mix(p.glow, '#ffffff', 0.55));
      G.circle(ctx, mx - 12, my + 8, 8, SC.shade(p.mid, 0.18));
      G.circle(ctx, mx + 10, my - 14, 5, SC.shade(p.mid, 0.16));
      G.circle(ctx, mx + 14, my + 14, 11, SC.shade(p.mid, 0.12));
    }

    // Nubes lentas
    for (i = 0; i < 7; i++) {
      x = ((hash(i * 41) * 1300 + t * (5 + i * 1.7) - cam.x * 0.06) % 1300) - 170;
      y = 60 + hash(i * 43) * 190;
      ctx.globalAlpha = 0.07;
      G.ellipse(ctx, x, y, 90 + hash(i) * 70, 13, p.glow);
      G.ellipse(ctx, x + 40, y - 8, 55, 13, p.glow);
    }
    ctx.globalAlpha = 1;
  }

  function godRays(ctx, p, t, cam) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 4; i++) {
      var x = 120 + i * 250 - cam.x * 0.12 + Math.sin(t * 0.15 + i) * 30;
      var a = 0.025 + 0.018 * Math.sin(t * 0.5 + i * 2);
      G.poly(ctx, [x, -10, x + 50 + i * 8, -10, x - 90 + i * 8, SC.VIEW_H, x - 220, SC.VIEW_H], SC.shade(p.glow, a));
    }
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
  }

  function weather(ctx, kind, p, t, cam, front) {
    var n = front ? 14 : 46, i, x, y, k;
    var W = SC.VIEW_W + 80, H = SC.VIEW_H + 40;
    var depth = front ? 1.1 : 0.35;
    var vy = { ash: 22, leaves: 38, bubbles: -34, fireflies: 0, fog: 0, souls: -20, embers: -42, snow: 58, pages: 26, void: -14, petals: 34 }[kind];
    var vx = { ash: 8, leaves: 24, bubbles: 2, fireflies: 3, fog: 14, souls: 4, embers: 10, snow: 46, pages: 20, void: 0, petals: 26 }[kind];
    if (kind === 'fog') {
      for (i = 0; i < (front ? 4 : 7); i++) {
        x = ((hash(i * 7 + (front ? 90 : 0)) * 1500 + t * (10 + i * 3) - cam.x * depth * 0.4) % 1500) - 270;
        y = (front ? 430 : 220) + hash(i * 13) * (front ? 100 : 240);
        ctx.globalAlpha = front ? 0.07 : 0.06;
        G.ellipse(ctx, x, y, 210, 34, p.glow);
        G.ellipse(ctx, x + 80, y - 12, 130, 28, p.glow);
      }
      ctx.globalAlpha = 1;
      return;
    }
    for (i = 0; i < n; i++) {
      k = i + (front ? 200 : 0);
      var sp = 0.5 + hash(k * 5) * 0.9;
      x = (hash(k * 3 + 1) * W + t * vx * sp - cam.x * depth + Math.sin(t * sp + k) * 18) % W;
      y = (hash(k * 7 + 2) * H + t * vy * sp - cam.y * depth + Math.cos(t * sp * 0.7 + k) * 8) % H;
      if (x < 0) x += W;
      if (y < 0) y += H;
      x -= 40; y -= 20;
      var s = (front ? 3 : 1.6) * (0.6 + hash(k * 11));
      ctx.globalAlpha = front ? 0.4 : 0.55;
      if (kind === 'leaves') G.ellipse(ctx, x, y, s * 2, s * 0.8, i % 3 ? '#6fa862' : '#c0b25c', t * sp * 2 + k);
      else if (kind === 'petals') G.ellipse(ctx, x, y, s * 1.7, s * 0.8, i % 3 ? '#ffd6c0' : '#ffe7a0', t * sp * 2 + k);
      else if (kind === 'pages') {
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * sp + k));
        ctx.fillStyle = '#d9cfae'; ctx.fillRect(-s * 1.5, -s, s * 3 * Math.abs(Math.cos(t * sp + k)) + 1, s * 2);
        ctx.restore();
      } else if (kind === 'bubbles') G.ring(ctx, x, y, s * 1.4, p.accent, 1);
      else if (kind === 'snow') G.circle(ctx, x, y, s * 0.9, '#eef5ff');
      else if (kind === 'ash') G.circle(ctx, x, y, s * 0.8, i % 9 === 0 ? p.accent : '#a8b0c0');
      else if (kind === 'embers') {
        G.glow(ctx, x, y, s * 5, '#ff9b4a', 0.5);
        G.circle(ctx, x, y, s * 0.7, '#ffd28a');
      } else if (kind === 'fireflies') {
        var blink = Math.max(0, Math.sin(t * 2 * sp + k));
        G.glow(ctx, x, y, s * 7, p.glow, blink * 0.6);
        G.circle(ctx, x, y, s * 0.6, p.accent);
      } else if (kind === 'souls') {
        G.glow(ctx, x, y, s * 5, p.glow, 0.35);
        G.ellipse(ctx, x, y, s * 0.7, s * 1.6, p.glow);
      } else {
        ctx.fillStyle = i % 3 ? p.glow : p.accent;
        ctx.fillRect(x, y, s * 0.8, s * 3);
      }
    }
    ctx.globalAlpha = 1;
  }

  // ---------- Terreno ----------

  function inside(room, x, y) {
    for (var i = 0; i < room.solids.length; i++) {
      var s = room.solids[i];
      if (x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) return true;
    }
    return false;
  }

  // Tramos del borde expuesto de un bloque: lado 'top', 'bottom', 'left' o 'right'.
  function exposed(room, s, side) {
    var horizontal = side === 'top' || side === 'bottom';
    var len = horizontal ? s.w : s.h, out = [], start = -1;
    for (var d = 0; d < len + 12; d += 12) {
      var open = false;
      if (d < len) {
        var x = horizontal ? s.x + d + 6 : side === 'left' ? s.x - 4 : s.x + s.w + 4;
        var y = horizontal ? (side === 'top' ? s.y - 4 : s.y + s.h + 4) : s.y + d + 6;
        open = x > 0 && x < room.w * SC.TILE && y > 0 && y < room.h * SC.TILE && !inside(room, x, y);
      }
      if (open && start < 0) start = d;
      if (!open && start >= 0) { out.push([start, Math.min(d, len)]); start = -1; }
    }
    return out;
  }

  function paintBlock(c, room, s, p) {
    var zone = room.zone, seed = s.x * 0.37 + s.y * 0.91;
    var g = c.createLinearGradient(0, s.y, 0, s.y + Math.min(s.h, 96));
    g.addColorStop(0, SC.mix(p.rock, p.edge, 0.28));
    g.addColorStop(1, SC.mix(p.rock, '#000000', 0.38));
    c.fillStyle = g; c.fillRect(s.x, s.y, s.w, s.h);

    c.save();
    c.beginPath(); c.rect(s.x, s.y, s.w, s.h); c.clip();
    var masonry = zone === 'santuario' || zone === 'archivo' || zone === 'fortaleza' || zone === 'trono' || zone === 'cripta' || zone === 'alba';
    var rowH = 16, row, bx, k = 0;
    for (row = 0; row * rowH < s.h; row++) {
      var y = s.y + row * rowH;
      bx = s.x - hash(seed + row) * 24;
      while (bx < s.x + s.w) {
        var bw = 20 + hash(seed + k * 1.7) * 26, tone = hash(seed + k * 3.1);
        c.fillStyle = tone > 0.5 ? 'rgba(255,255,255,' + (tone - 0.5) * 0.1 + ')' : 'rgba(0,0,0,' + (0.5 - tone) * 0.3 + ')';
        if (masonry) {
          c.fillRect(bx + 1, y + 1, bw - 2, rowH - 2);
          c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(bx + 1, y + 1, bw - 2, 1);
          c.fillStyle = 'rgba(0,0,0,0.38)'; c.fillRect(bx, y, 1, rowH); c.fillRect(bx, y + rowH - 1, bw, 1);
        } else {
          G.ellipse(c, bx + bw / 2, y + rowH / 2, bw * 0.52, rowH * 0.56, c.fillStyle, (tone - 0.5) * 0.4);
          G.ring(c, bx + bw / 2, y + rowH / 2, rowH * 0.5, 'rgba(0,0,0,0.2)', 1, 0.3, 2.8);
        }
        if (tone > 0.9) G.line(c, [bx + 5, y + 2, bx + 11, y + 8, bx + 7, y + 14], 'rgba(0,0,0,0.45)', 1);
        if (tone < 0.04 && (zone === 'minas' || zone === 'secreto' || zone === 'camaras' || zone === 'fuente')) {
          G.poly(c, [bx + 8, y + 3, bx + 12, y + 9, bx + 8, y + 14, bx + 4, y + 9], p.glow);
        }
        bx += bw; k++;
      }
    }
    if (s.h >= 40 && s.w >= 40) {
      for (var r = 0; r < s.w * s.h / 9000; r++) {
        var rx = s.x + 14 + hash(seed + r * 12.1) * (s.w - 28), ry = s.y + 16 + hash(seed + r * 7.7) * (s.h - 30);
        G.ring(c, rx, ry, 7, 'rgba(0,0,0,0.35)', 2);
        G.line(c, [rx - 4, ry + 3, rx, ry - 5, rx + 4, ry + 3, rx - 4, ry + 3], SC.shade(p.glow, 0.28), 1);
      }
    }
    for (var n = 0; n < s.w * s.h / 260; n++) {
      c.fillStyle = n % 3 ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.08)';
      c.fillRect(s.x + hash(seed + n * 5.3) * s.w, s.y + hash(seed + n * 9.7) * s.h, 2, 1);
    }
    c.restore();
  }

  function paintEdges(c, room, s, p) {
    var zone = room.zone;
    var mossy = zone === 'verde' || zone === 'fuente' || zone === 'secreto' || zone === 'cruce';
    exposed(room, s, 'top').forEach(function (r) {
      var x0 = s.x + r[0], w = r[1] - r[0], y = s.y, x;
      c.fillStyle = p.edge; c.fillRect(x0, y, w, 4);
      c.fillStyle = SC.mix(p.edge, '#ffffff', 0.3); c.fillRect(x0, y, w, 1);
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x0, y + 4, w, 3);
      for (x = x0; x < x0 + w; x += 5) {
        var h = hash(x * 0.31 + y);
        if (mossy) G.ellipse(c, x + 2, y + 2, 4, 2 + h * 4, SC.mix(p.moss, '#000000', h * 0.35));
        else if (zone === 'cima') G.ellipse(c, x + 2, y + 1, 5, 2 + h * 3, '#e6f0fb');
        else if (h > 0.55) G.ellipse(c, x + 2, y + 1, 3, 1 + h * 2, SC.shade(p.moss, 0.55));
      }
    });
    exposed(room, s, 'bottom').forEach(function (r) {
      var y = s.y + s.h;
      c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(s.x + r[0], y - 4, r[1] - r[0], 4);
      for (var x = s.x + r[0] + 4; x < s.x + r[1] - 4; x += 11) {
        var h = hash(x * 0.73 + y);
        if (h < 0.45) continue;
        if (mossy) G.line(c, [x, y, x + (h - 0.7) * 10, y + h * 12, x + 2, y + h * 20], SC.mix(p.moss, '#000000', 0.45), 1.5);
        else G.poly(c, [x - 4, y, x + 4, y, x, y + (h - 0.4) * 24], SC.mix(p.rock, '#000000', 0.3));
      }
    });
    ['left', 'right'].forEach(function (side) {
      exposed(room, s, side).forEach(function (r) {
        c.fillStyle = SC.shade(p.edge, 0.6);
        c.fillRect(side === 'left' ? s.x : s.x + s.w - 2, s.y + r[0], 2, r[1] - r[0]);
      });
    });
  }

  var terrain = { room: null, canvas: null };
  function terrainFor(room) {
    if (terrain.room === room) return terrain.canvas;
    var cv = G.canvas(room.w * SC.TILE, room.h * SC.TILE);
    terrain.room = room;
    terrain.canvas = cv;
    if (cv) {
      var c = cv.getContext('2d'), p = pal(room.zone), i;
      for (i = 0; i < room.solids.length; i++) paintBlock(c, room, room.solids[i], p);
      for (i = 0; i < room.solids.length; i++) paintEdges(c, room, room.solids[i], p);
    }
    return cv;
  }

  // ---------- Decoración ----------

  var deco = { room: null, list: [] };

  var DECOR = {
    santuario: ['grass', 'candles', 'lantern', 'pot', 'grass'],
    verde: ['grass', 'grass', 'flower', 'mushroom', 'fern', 'grass'],
    fuente: ['reeds', 'crystal', 'grass', 'mushroom'],
    cruce: ['grass', 'mushroom', 'fern', 'lantern'],
    niebla: ['grass', 'pot', 'bones', 'lantern'],
    cripta: ['candles', 'bones', 'tomb', 'pot'],
    minas: ['crystal', 'lantern', 'bones', 'pot', 'crystal'],
    cima: ['grass', 'flag', 'grass', 'crystal'],
    archivo: ['books', 'candles', 'books', 'pot'],
    fortaleza: ['brazier', 'bones', 'pot', 'candles'],
    trono: ['brazier', 'candles', 'crystal'],
    camaras: ['crystal', 'candles', 'bones'],
    secreto: ['crystal', 'mushroom', 'flower', 'grass'],
    alba: ['flower', 'grass', 'flower', 'crystal']
  };

  function clearOf(room, x, y) {
    var lists = [room.benches, room.signs, room.npcs, room.secrets, room.pickups], i, j;
    for (i = 0; i < lists.length; i++) {
      for (j = 0; j < lists[i].length; j++) {
        if (Math.abs(lists[i][j].x - x) < 44 && Math.abs(lists[i][j].y - y) < 60) return false;
      }
    }
    for (i = 0; i < room.hazards.length; i++) {
      var h = room.hazards[i];
      if (x > h.x - 12 && x < h.x + h.w + 12 && Math.abs(h.y - y) < 40) return false;
    }
    return true;
  }

  function decorFor(room) {
    if (deco.room === room) return deco.list;
    var list = [], kinds = DECOR[room.zone] || DECOR.santuario;
    room.solids.forEach(function (s) {
      exposed(room, s, 'top').forEach(function (r) {
        for (var x = s.x + r[0] + 12; x < s.x + r[1] - 10; x += 34) {
          var h = hash(x * 0.19 + s.y * 0.07);
          if (h < 0.3 || !clearOf(room, x, s.y)) continue;
          list.push({ kind: kinds[Math.floor(hash(x * 0.53 + s.y) * kinds.length)], x: x + (h - 0.5) * 16, y: s.y, seed: h * 100 });
        }
      });
      if (s.y > 0 || s.w < 72) {
        exposed(room, s, 'bottom').forEach(function (r) {
          for (var x = s.x + r[0] + 20; x < s.x + r[1] - 12; x += 62) {
            var h = hash(x * 0.41 + s.y * 0.23);
            if (h < 0.5) continue;
            var z = room.zone;
            var kind = z === 'verde' || z === 'cruce' || z === 'secreto' || z === 'fuente' || z === 'alba' ? 'vine' :
              z === 'fortaleza' || z === 'trono' ? (h > 0.75 ? 'banner' : 'chain') :
                z === 'cima' ? 'icicle' : h > 0.8 ? 'hanglamp' : 'chain';
            list.push({ kind: kind, x: x, y: s.y + s.h, seed: h * 100 });
          }
        });
      }
    });
    deco.room = room;
    deco.list = list;
    return list;
  }

  function flame(ctx, x, y, t, seed, size) {
    var f = Math.sin(t * 11 + seed) * 0.18 + Math.sin(t * 17 + seed * 2) * 0.12;
    G.glow(ctx, x, y - size, size * (9 + f * 3), '#ffab52', 0.45);
    G.poly(ctx, [x - size, y, x - size * 0.5, y - size, x + f * size * 2, y - size * (2.6 + f), x + size * 0.7, y - size, x + size, y], '#ff9a3c');
    G.ellipse(ctx, x, y - size * 0.6, size * 0.5, size * 0.9, '#fff0b8');
  }

  function drawDecor(ctx, d, x, y, t, p) {
    var sway = Math.sin(t * 1.8 + d.seed) * 2.4, i, s = d.seed;
    switch (d.kind) {
      case 'grass':
        for (i = -3; i <= 3; i++) {
          var h = 6 + hash(s + i) * 11;
          ctx.strokeStyle = SC.mix(p.moss, '#000000', 0.15 + hash(s * 2 + i) * 0.4); ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(x + i * 2.4, y + 1);
          ctx.quadraticCurveTo(x + i * 2.8, y - h * 0.6, x + i * 3.4 + sway * (h / 14), y - h);
          ctx.stroke();
        }
        break;
      case 'fern':
        for (i = -2; i <= 2; i++) {
          var ex = x + i * 9 + sway, ey = y - 20 + Math.abs(i) * 6;
          ctx.strokeStyle = SC.mix(p.moss, '#000000', 0.3); ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + i * 3, ey - 4, ex, ey); ctx.stroke();
          G.ellipse(ctx, ex, ey, 5, 2.5, p.moss, i * 0.4);
        }
        break;
      case 'flower':
        for (i = 0; i < 3; i++) {
          var fx = x + (i - 1) * 7 + sway * 0.7, fy = y - 10 - hash(s + i) * 10;
          G.line(ctx, [x + (i - 1) * 5, y, fx, fy], SC.mix(p.moss, '#000000', 0.3), 1.5);
          G.glow(ctx, fx, fy, 10, p.accent, 0.35);
          for (var q = 0; q < 5; q++) G.circle(ctx, fx + Math.cos(q * TAU / 5 + s) * 2.6, fy + Math.sin(q * TAU / 5 + s) * 2.6, 2, p.accent);
          G.circle(ctx, fx, fy, 1.5, '#fff6d8');
        }
        break;
      case 'mushroom':
        for (i = 0; i < 2; i++) {
          var mx = x + i * 9 - 4, mh = 8 + hash(s + i) * 8, br = 1 + Math.sin(t * 2 + s + i) * 0.05;
          G.line(ctx, [mx, y, mx, y - mh], '#c9c1ae', 3);
          G.glow(ctx, mx, y - mh, 20, p.glow, 0.28 + Math.sin(t * 2 + s) * 0.08);
          ctx.fillStyle = p.glow; ctx.beginPath(); ctx.ellipse(mx, y - mh, 6 * br, 5 * br, 0, Math.PI, 0); ctx.fill();
          G.circle(ctx, mx - 2, y - mh - 2, 1, '#ffffff');
        }
        break;
      case 'reeds':
        for (i = 0; i < 4; i++) {
          var rx = x + i * 4 - 6, rh = 14 + hash(s + i) * 16;
          G.line(ctx, [rx, y, rx + sway * (rh / 18), y - rh], '#3f7a70', 1.5);
          G.ellipse(ctx, rx + sway * (rh / 18), y - rh, 1.8, 4.5, '#8a7050');
        }
        break;
      case 'crystal':
        var pulse = 0.35 + Math.sin(t * 1.6 + s) * 0.15;
        G.glow(ctx, x, y - 8, 34, p.glow, pulse);
        for (i = -1; i <= 1; i++) {
          var ch = 11 + hash(s + i * 3) * 12 - Math.abs(i) * 4;
          G.poly(ctx, [x + i * 5 - 3, y, x + i * 8 - 2, y - ch * 0.8, x + i * 9, y - ch, x + i * 8 + 3, y - ch * 0.75, x + i * 5 + 3, y], SC.mix(p.glow, p.rock, 0.3));
          G.line(ctx, [x + i * 5, y - 2, x + i * 9, y - ch], 'rgba(255,255,255,0.65)', 1);
        }
        break;
      case 'candles':
        for (i = 0; i < 3; i++) {
          var cx = x + (i - 1) * 7, chh = 5 + hash(s + i) * 9;
          ctx.fillStyle = '#d8ceb4'; ctx.fillRect(cx - 2, y - chh, 4, chh);
          ctx.fillStyle = '#f2ead2'; ctx.fillRect(cx - 3, y - chh, 6, 2);
          flame(ctx, cx, y - chh, t, s + i * 4, 2);
        }
        break;
      case 'lantern':
        G.line(ctx, [x, y, x, y - 36, x + 9, y - 36], '#1c1a1c', 3);
        var lx = x + 9 + sway * 0.4;
        G.line(ctx, [x + 9, y - 36, lx, y - 30], '#1c1a1c', 1);
        G.glow(ctx, lx, y - 23, 46, p.accent, 0.35 + Math.sin(t * 6 + s) * 0.04);
        ctx.fillStyle = '#241f20'; ctx.fillRect(lx - 6, y - 31, 12, 3); ctx.fillRect(lx - 5, y - 17, 10, 3);
        ctx.fillStyle = p.accent; ctx.fillRect(lx - 4, y - 28, 8, 11);
        ctx.fillStyle = '#fff4cc'; ctx.fillRect(lx - 1.5, y - 25, 3, 5);
        break;
      case 'hanglamp':
        var hx = x + sway * 1.6;
        G.line(ctx, [x, y, hx, y + 26], '#2a2628', 1.5);
        G.glow(ctx, hx, y + 32, 48, p.accent, 0.38 + Math.sin(t * 5 + s) * 0.05);
        G.poly(ctx, [hx - 7, y + 28, hx, y + 22, hx + 7, y + 28], '#2a2426');
        G.circle(ctx, hx, y + 32, 5, p.accent);
        G.circle(ctx, hx, y + 32, 2, '#fff4cc');
        break;
      case 'brazier':
        G.line(ctx, [x - 6, y, x, y - 13, x + 6, y], '#24202a', 3);
        G.poly(ctx, [x - 10, y - 18, x + 10, y - 18, x + 6, y - 11, x - 6, y - 11], '#38313f');
        flame(ctx, x - 3, y - 17, t, s, 3.5);
        flame(ctx, x + 3, y - 17, t, s + 9, 3);
        flame(ctx, x, y - 17, t, s + 4, 4.5);
        break;
      case 'pot':
        G.ellipse(ctx, x, y - 8, 7, 8, SC.mix(p.rock, p.accent, 0.22));
        ctx.fillStyle = SC.mix(p.rock, p.accent, 0.4); ctx.fillRect(x - 5, y - 18, 10, 3);
        G.line(ctx, [x - 6, y - 8, x + 6, y - 8], 'rgba(0,0,0,0.35)', 2);
        G.ellipse(ctx, x - 3, y - 11, 1.5, 3, 'rgba(255,255,255,0.18)');
        break;
      case 'bones':
        G.line(ctx, [x - 10, y - 2, x + 6, y - 6], '#b9b3a2', 2.4);
        G.line(ctx, [x - 8, y - 6, x + 8, y - 1], '#a39d8e', 2);
        G.circle(ctx, x + 7, y - 6, 5, '#cdc6b2');
        G.circle(ctx, x + 5, y - 6, 1.4, '#14131a');
        G.circle(ctx, x + 9, y - 6, 1.4, '#14131a');
        break;
      case 'tomb':
        arch(ctx, x - 9, y, 18, 18, SC.mix(p.edge, '#000000', 0.35));
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x - 1.5, y - 20, 3, 12); ctx.fillRect(x - 5, y - 17, 10, 3);
        break;
      case 'books':
        var by = y;
        var cols = ['#7a4a40', '#4a5a6e', '#6a6240', '#5a4468'];
        for (i = 0; i < 3 + Math.floor(hash(s) * 3); i++) {
          var bw = 14 + hash(s + i) * 6, off = (hash(s * 3 + i) - 0.5) * 5;
          by -= 4;
          ctx.fillStyle = cols[(i + Math.floor(s)) % 4]; ctx.fillRect(x - bw / 2 + off, by, bw, 4);
          ctx.fillStyle = '#d9cfae'; ctx.fillRect(x - bw / 2 + off + 2, by + 1, 2, 2);
        }
        break;
      case 'flag':
        G.line(ctx, [x, y, x, y - 42], '#3a3440', 2.5);
        ctx.fillStyle = p.accent;
        ctx.beginPath(); ctx.moveTo(x, y - 42);
        ctx.quadraticCurveTo(x + 12, y - 46 + sway * 2, x + 28, y - 36 + sway * 1.6);
        ctx.quadraticCurveTo(x + 14, y - 32 - sway, x, y - 29);
        ctx.fill();
        break;
      case 'vine':
        var len = 22 + hash(s) * 46, tipX = x + sway * 2.2;
        ctx.strokeStyle = SC.mix(p.moss, '#000000', 0.4); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - sway, y + len * 0.55, tipX, y + len); ctx.stroke();
        for (i = 1; i < 5; i++) {
          var k = i / 5;
          G.ellipse(ctx, x + (tipX - x) * k * k + (i % 2 ? 3 : -3), y + len * k, 4, 2, SC.mix(p.moss, '#000000', 0.18), i % 2 ? 0.6 : -0.6);
        }
        G.glow(ctx, tipX, y + len, 9, p.glow, 0.35);
        break;
      case 'chain':
        var cl = 20 + hash(s) * 40;
        for (i = 0; i < cl / 7; i++) {
          var k2 = i * 7 / cl;
          ctx.strokeStyle = '#5a5866'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.ellipse(x + sway * k2 * k2, y + i * 7 + 4, i % 2 ? 1.4 : 3, 4.4, 0, 0, TAU); ctx.stroke();
        }
        break;
      case 'banner':
        var bl = 42 + hash(s) * 26;
        ctx.fillStyle = '#4a3a2c'; ctx.fillRect(x - 13, y, 26, 3);
        ctx.fillStyle = SC.mix(p.accent, p.bottom, 0.4);
        ctx.beginPath(); ctx.moveTo(x - 11, y + 3); ctx.lineTo(x + 11, y + 3);
        ctx.quadraticCurveTo(x + 11 + sway, y + bl * 0.5, x + 10 + sway * 1.8, y + bl);
        ctx.lineTo(x + sway * 1.8, y + bl - 9); ctx.lineTo(x - 10 + sway * 1.8, y + bl);
        ctx.quadraticCurveTo(x - 11 + sway, y + bl * 0.5, x - 11, y + 3);
        ctx.fill();
        G.ring(ctx, x + sway * 0.7, y + bl * 0.4, 5, p.glow, 1.5);
        break;
      case 'icicle':
        for (i = -1; i <= 1; i++) {
          var il = 8 + hash(s + i) * 16;
          G.poly(ctx, [x + i * 6 - 3, y, x + i * 6 + 3, y, x + i * 6, y + il], 'rgba(205,232,255,0.75)');
        }
        var drip = (t * 0.7 + s) % 1;
        G.circle(ctx, x, y + 18 + drip * drip * 70, 1.4, 'rgba(215,240,255,' + (1 - drip) + ')');
        break;
    }
  }

  // ---------- Objetos interactivos ----------

  function oneway(ctx, s, cam, p) {
    var x = Math.round(s.x - cam.x), y = Math.round(s.y - cam.y);
    ctx.fillStyle = SC.mix(p.rock, p.edge, 0.45); ctx.fillRect(x, y, s.w, 7);
    ctx.fillStyle = SC.mix(p.edge, '#ffffff', 0.3); ctx.fillRect(x, y, s.w, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y + 5, s.w, 2);
    for (var i = 8; i < s.w - 4; i += 22) {
      ctx.fillRect(x + i, y + 1, 1, 6);
      G.line(ctx, [x + i + 6, y + 7, x + i + 11, y + 13, x + i + 16, y + 7], SC.mix(p.rock, '#000000', 0.2), 2);
    }
  }

  function water(ctx, s, cam, p, t) {
    var x = Math.round(s.x - cam.x), y = Math.round(s.y - cam.y), i;
    function wave(dx) { return Math.sin(t * 2.4 + (s.x + dx) * 0.05) * 2 + Math.sin(t * 3.7 + (s.x + dx) * 0.11); }
    ctx.fillStyle = 'rgba(60,165,200,0.30)';
    ctx.beginPath(); ctx.moveTo(x, y + s.h);
    for (i = 0; i <= s.w; i += 8) ctx.lineTo(x + i, y + 3 + wave(i));
    ctx.lineTo(x + s.w, y + s.h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(190,245,255,0.75)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y + 3 + wave(0));
    for (i = 8; i <= s.w; i += 8) ctx.lineTo(x + i, y + 3 + wave(i));
    ctx.stroke();
    for (i = 0; i < s.w / 22; i++) {
      var k = (t * (0.35 + hash(i) * 0.4) + hash(i * 3)) % 1;
      G.ring(ctx, x + hash(i * 7 + s.x) * s.w, y + s.h - k * (s.h - 6), 1.5, 'rgba(210,250,255,' + (0.6 * (1 - k)) + ')', 1);
    }
    G.glow(ctx, x + s.w / 2, y + 6, Math.min(90, s.w), p.glow, 0.16);
  }

  function hazard(ctx, s, cam, p, t) {
    var x = Math.round(s.x - cam.x), y = Math.round(s.y - cam.y);
    G.glow(ctx, x + s.w / 2, y + s.h, Math.max(40, s.w * 0.7), p.accent, 0.16 + Math.sin(t * 2 + s.x) * 0.05);
    var n = Math.floor(s.w / 12);
    for (var i = 0; i < n; i++) {
      var px = x + i * 12, tall = s.h * (0.8 + hash(s.x + i) * 0.45);
      var by = y + s.h;
      G.poly(ctx, [px, by, px + 6, by - tall, px + 6, by], '#d4dbe6');
      G.poly(ctx, [px + 6, by, px + 6, by - tall, px + 12, by], '#737c8c');
      G.line(ctx, [px + 3, by - 3, px + 5, by - tall + 4], 'rgba(255,255,255,0.7)', 1);
      var glint = (t * 0.6 + hash(i + s.x)) % 3;
      if (glint < 0.18) G.glow(ctx, px + 6, by - tall, 9, '#ffffff', 0.9);
    }
  }

  function bench(ctx, x, y, t) {
    G.glow(ctx, x + 24, y - 8, 66, '#ffcf82', 0.22 + Math.sin(t * 2) * 0.04);
    G.line(ctx, [x + 3, y - 20, x + 3, y + 8], '#2b2321', 4);
    G.line(ctx, [x + 45, y - 20, x + 45, y + 8], '#2b2321', 4);
    ctx.strokeStyle = '#6b5446'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 3, y - 18); ctx.quadraticCurveTo(x + 24, y - 26, x + 45, y - 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 3, y - 12); ctx.quadraticCurveTo(x + 24, y - 17, x + 45, y - 12); ctx.stroke();
    ctx.fillStyle = '#7d6250'; ctx.fillRect(x - 2, y - 6, 52, 6);
    ctx.fillStyle = '#c29c72'; ctx.fillRect(x - 2, y - 6, 52, 1);
    G.line(ctx, [x + 8, y, x + 6, y + 8], '#3a2e28', 3);
    G.line(ctx, [x + 40, y, x + 42, y + 8], '#3a2e28', 3);
    G.circle(ctx, x + 3, y - 22, 2.5, '#ffe2a8');
    G.circle(ctx, x + 45, y - 22, 2.5, '#ffe2a8');
    for (var i = 0; i < 4; i++) {
      var k = (t * 0.28 + i * 0.25) % 1;
      G.circle(ctx, x + 8 + i * 11 + Math.sin(t + i) * 4, y - 8 - k * 38, 1.2, 'rgba(255,225,160,' + (1 - k) + ')');
    }
  }

  function sign(ctx, x, y, t, p, near) {
    G.line(ctx, [x + 12, y + 2, x + 12, y + 24], '#3b3028', 5);
    G.poly(ctx, [x, y - 11, x + 24, y - 13, x + 23, y + 5, x + 1, y + 4], '#6a5a48');
    G.line(ctx, [x, y - 11, x + 24, y - 13], '#a89274', 2);
    var glow = near ? 0.55 : 0.22 + Math.sin(t * 2 + x) * 0.08;
    G.glow(ctx, x + 12, y - 4, 24, p.glow, glow);
    for (var i = 0; i < 3; i++) G.line(ctx, [x + 5, y - 7 + i * 4, x + 12 + hash(x + i) * 7, y - 7 + i * 4], SC.shade(p.glow, 0.85), 1);
  }

  function npc(ctx, x, y, t, face) {
    var br = Math.sin(t * 2) * 1.2;
    // Puesto de Mora: toldo, mochila y farol
    G.line(ctx, [x - 20, y + 32, x - 20, y - 24], '#33282a', 3);
    G.line(ctx, [x + 46, y + 32, x + 46, y - 24], '#33282a', 3);
    for (var i = 0; i < 6; i++) {
      var ax = x - 24 + i * 12.4;
      G.poly(ctx, [ax, y - 28, ax + 12.4, y - 28, ax + 12.4, y - 20, ax + 6.2, y - 15 + Math.sin(t * 2 + i) * 1.2, ax, y - 20], i % 2 ? '#7a3f56' : '#c9a15c');
    }
    G.ellipse(ctx, x + 2, y + 14, 12, 17, '#4a3a30');
    G.ring(ctx, x + 2, y + 6, 6, '#8a7058', 2);
    ctx.fillStyle = '#2b2540';
    ctx.beginPath(); ctx.moveTo(x - 1, y + 32); ctx.quadraticCurveTo(x - 1, y + br, x + 13, y - 2 + br);
    ctx.quadraticCurveTo(x + 28, y + br, x + 27, y + 32); ctx.closePath(); ctx.fill();
    G.ellipse(ctx, x + 13 + face * 2, y - 1 + br, 9, 8, '#d9d0bc');
    ctx.fillStyle = '#5c4a78';
    ctx.beginPath(); ctx.ellipse(x + 13, y - 3 + br, 12, 11, 0, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
    G.poly(ctx, [x + 8, y - 12 + br, x + 13 - face * 6, y - 23 + br, x + 18, y - 12 + br], '#5c4a78');
    var blink = (t % 3.6) < 0.12 ? 0.2 : 1;
    G.ellipse(ctx, x + 10 + face * 3, y + br, 1.6, 2.4 * blink, '#1a1420');
    G.ellipse(ctx, x + 17 + face * 3, y + br, 1.6, 2.4 * blink, '#1a1420');
    G.line(ctx, [x + 14, y + 12 + br, x + 14 + face * 15, y + 9 + br], '#2b2540', 4);
    var lx = x + 14 + face * 17 + Math.sin(t * 1.6) * 1.5;
    G.glow(ctx, lx, y + 17, 40, '#ffcc6a', 0.45);
    G.circle(ctx, lx, y + 16 + br, 4, '#ffd98a');
  }

  function secret(ctx, x, y, t, open, p) {
    var c = open ? p.glow : '#9a8f7e';
    G.glow(ctx, x + 9, y + 9, open ? 34 : 18, c, (open ? 0.5 : 0.18) + Math.sin(t * 2.2 + x) * 0.07);
    G.line(ctx, [x + 4, y - 7, x + 10, y + 3, x + 6, y + 9, x + 13, y + 15, x + 9, y + 24], 'rgba(0,0,0,0.75)', 3);
    G.line(ctx, [x + 4, y - 7, x + 10, y + 3, x + 6, y + 9, x + 13, y + 15, x + 9, y + 24], c, 1);
    G.line(ctx, [x + 10, y + 3, x + 17, y + 6], c, 1);
    G.line(ctx, [x + 6, y + 9, x - 1, y + 14], c, 1);
  }

  function portal(ctx, ex, cam, t, open) {
    var r = ex.rect, x = r.x - cam.x, y = r.y - cam.y;
    var c = open ? '#7ad6d0' : '#e0636c';
    var vertical = ex.side === 'left' || ex.side === 'right';
    var cx = x + r.w / 2, cy = y + r.h / 2, i;
    for (i = 0; i < 3; i++) {
      var off = (i - 1) * (vertical ? r.h : r.w) * 0.3;
      G.glow(ctx, cx + (vertical ? 0 : off), cy + (vertical ? off : 0), 34, c, 0.22);
    }
    for (i = 0; i < 9; i++) {
      var k = (t * 0.45 + i * 0.113) % 1, u = hash(i * 9 + r.x);
      var px = vertical ? (ex.side === 'left' ? x + k * 34 : x + r.w - k * 34) : x + u * r.w;
      var py = vertical ? y + u * r.h : (ex.side === 'top' ? y + k * 34 : y + r.h - k * 34);
      G.circle(ctx, px, py, 1.6 * (1 - k) + 0.4, SC.shade(c, 0.9 * (1 - k)));
    }
    if (!open) {
      var n = Math.floor((vertical ? r.h : r.w) / 14);
      for (i = 0; i <= n; i++) {
        var a = i * 14;
        G.ring(ctx, vertical ? cx : x + a, vertical ? y + a : cy, 4 + Math.sin(t * 3 + i) * 1, SC.shade(c, 0.85), 1.6);
      }
    }
  }

  // ---------- Animales y plano delantero ----------

  var CRITTER = {
    santuario: 'moth', verde: 'butterfly', fuente: 'fish', cruce: 'butterfly', niebla: 'crow', cripta: 'bat',
    minas: 'bat', cima: 'bird', archivo: 'moth', fortaleza: 'crow', trono: 'bat', camaras: 'moth',
    secreto: 'butterfly', alba: 'butterfly'
  };

  function critters(ctx, game, cam, p, t) {
    var kind = CRITTER[game.room.zone] || 'moth';
    var count = kind === 'bird' || kind === 'crow' ? 4 : 6;
    var hero = game.player;
    for (var i = 0; i < count; i++) {
      var seed = i * 17.3 + game.room.id.length;
      var wx = 80 + hash(seed) * (game.room.w * SC.TILE - 160) + Math.sin(t * (0.3 + hash(seed + 1) * 0.4) + i) * 90;
      var wy = 90 + hash(seed + 2) * 300 + Math.sin(t * (0.8 + hash(seed + 3)) + i * 2) * 26;
      if (kind === 'fish') wy = 490 + Math.sin(t + i) * 8;
      // Se apartan cuando el viajero se acerca.
      var dx = wx - (hero.x + hero.w / 2), dy = wy - (hero.y + hero.h / 2), d = Math.hypot(dx, dy) || 1;
      if (d < 90) { wx += dx / d * (90 - d) * 0.9; wy += dy / d * (90 - d) * 0.9; }
      var x = wx - cam.x, y = wy - cam.y, flap = Math.sin(t * 14 + i * 3);
      var dir = Math.cos(t * (0.3 + hash(seed + 1) * 0.4) + i) > 0 ? 1 : -1;
      if (kind === 'butterfly' || kind === 'moth') {
        var wing = kind === 'moth' ? '#d8d0bc' : i % 2 ? p.accent : p.glow;
        G.glow(ctx, x, y, 12, wing, 0.35);
        var open = 1.2 + Math.abs(flap) * 3.4;
        G.ellipse(ctx, x - open * 0.7, y - 1, open, 3.2, wing, -0.5);
        G.ellipse(ctx, x + open * 0.7, y - 1, open, 3.2, wing, 0.5);
        G.ellipse(ctx, x, y, 0.9, 3, '#1a1618');
      } else if (kind === 'fish') {
        G.ellipse(ctx, x, y, 6, 2.6, SC.shade(p.accent, 0.7));
        G.poly(ctx, [x - dir * 5, y, x - dir * 10, y - 3.5 + flap, x - dir * 10, y + 3.5 + flap], SC.shade(p.accent, 0.55));
        G.circle(ctx, x + dir * 3, y - 0.6, 0.8, '#08141a');
      } else {
        var body = kind === 'bird' ? '#d4e2f2' : '#14111c';
        var span = kind === 'bat' ? 11 : 9, lift = flap * 6;
        G.poly(ctx, [x - 2, y, x - span, y - lift, x - span * 0.6, y - lift * 0.3 + 3, x - span * 0.3, y + 1], body);
        G.poly(ctx, [x + 2, y, x + span, y - lift, x + span * 0.6, y - lift * 0.3 + 3, x + span * 0.3, y + 1], body);
        G.ellipse(ctx, x, y + 0.5, 3.4, 2.4, body);
        if (kind === 'bat') {
          G.circle(ctx, x - 1.2, y, 0.7, '#ff6a5a');
          G.circle(ctx, x + 1.2, y, 0.7, '#ff6a5a');
        } else G.poly(ctx, [x + dir * 3, y - 1, x + dir * 7, y, x + dir * 3, y + 1], '#d9a84a');
      }
    }
  }

  // Siluetas muy cercanas en los bordes, que dan profundidad sin tapar el camino.
  function frame(ctx, game, cam, p, t) {
    var zone = game.room.zone, i;
    var dark = SC.mix(p.near, '#000000', 0.55);
    var leafy = zone === 'verde' || zone === 'fuente' || zone === 'secreto' || zone === 'cruce' || zone === 'alba';
    for (i = 0; i < 9; i++) {
      var x = ((i * 173 + hash(i + zone.length) * 90 - cam.x * 1.5) % 1400 + 1400) % 1400 - 200;
      var sway = Math.sin(t * 1.3 + i) * 3;
      if (leafy) {
        for (var b = -3; b <= 3; b++) {
          var h = 24 + hash(i * 7 + b) * 26;
          G.poly(ctx, [x + b * 7 - 4, SC.VIEW_H + 4, x + b * 11 + sway, SC.VIEW_H - h, x + b * 7 + 5, SC.VIEW_H + 4], dark);
        }
        if (i % 3 === 0) {
          G.line(ctx, [x + 60, -4, x + 66 + sway, 34, x + 58 + sway * 2, 62], dark, 4);
          for (b = 1; b < 5; b++) G.ellipse(ctx, x + 62 + sway * b * 0.4 + (b % 2 ? 7 : -7), b * 14, 9, 4, dark, b % 2 ? 0.6 : -0.6);
        }
      } else {
        var rock = 14 + hash(i * 5) * 24;
        G.poly(ctx, [x - 40, SC.VIEW_H + 4, x - 18, SC.VIEW_H - rock * 0.6, x, SC.VIEW_H - rock, x + 14, SC.VIEW_H - rock * 0.45, x + 46, SC.VIEW_H + 4], dark);
        if (i % 3 === 0) {
          for (b = 0; b < 8; b++) {
            ctx.strokeStyle = dark; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(x + 70 + sway * b * 0.15, b * 11, b % 2 ? 2.5 : 5, 7, 0, 0, TAU); ctx.stroke();
          }
        }
      }
    }
  }

  // ---------- Iluminación ----------

  var light = null;
  var DARK = { santuario: 0.30, verde: 0.26, fuente: 0.34, cruce: 0.36, niebla: 0.22, cripta: 0.52, minas: 0.50, cima: 0.12, archivo: 0.42, fortaleza: 0.40, trono: 0.40, camaras: 0.46, secreto: 0.42, alba: 0.14 };

  function lighting(ctx, game, cam) {
    var scale = 0.25;
    if (!light) light = G.canvas(SC.VIEW_W * scale, SC.VIEW_H * scale);
    if (!light) return;
    var l = light.getContext('2d'), room = game.room, t = game.time;
    l.globalCompositeOperation = 'source-over';
    l.clearRect(0, 0, light.width, light.height);
    l.fillStyle = SC.shade('#03040a', DARK[room.zone] || 0.3);
    l.fillRect(0, 0, light.width, light.height);
    l.globalCompositeOperation = 'destination-out';
    function hole(wx, wy, r, a) {
      var x = (wx - cam.x) * scale, y = (wy - cam.y) * scale, rr = r * scale;
      if (x < -rr || y < -rr || x > light.width + rr || y > light.height + rr) return;
      var g = l.createRadialGradient(x, y, 0, x, y, rr);
      g.addColorStop(0, 'rgba(0,0,0,' + a + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      l.fillStyle = g;
      l.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    var p = game.player, i;
    hole(p.x + p.w / 2, p.y + p.h / 2, 230, 1);
    for (i = 0; i < room.benches.length; i++) hole(room.benches[i].x + 24, room.benches[i].y - 8, 170, 0.95);
    for (i = 0; i < room.npcs.length; i++) hole(room.npcs[i].x + 14, room.npcs[i].y, 170, 0.95);
    var list = decorFor(room);
    for (i = 0; i < list.length; i++) {
      var d = list[i];
      if (d.kind === 'lantern' || d.kind === 'brazier' || d.kind === 'candles') hole(d.x, d.y - 18, 120 + Math.sin(t * 7 + d.seed) * 5, 0.9);
      else if (d.kind === 'hanglamp') hole(d.x, d.y + 32, 130, 0.9);
      else if (d.kind === 'crystal' || d.kind === 'mushroom') hole(d.x, d.y - 8, 70, 0.7);
    }
    for (i = 0; i < game.projectiles.length; i++) hole(game.projectiles[i].x + 8, game.projectiles[i].y + 8, 90, 0.85);
    for (i = 0; i < game.pickups.length; i++) hole(game.pickups[i].x, game.pickups[i].y, 80, 0.85);
    for (i = 0; i < game.bosses.length; i++) {
      var b = game.bosses[i];
      if (!b.dead) hole(b.x + b.w / 2, b.y + b.h / 2, 170, 0.85);
    }
    for (i = 0; i < game.enemies.length; i++) hole(game.enemies[i].x + 13, game.enemies[i].y + 11, 64, 0.6);
    ctx.drawImage(light, 0, 0, SC.VIEW_W, SC.VIEW_H);
  }

  function visible(x, y, cam, m) {
    return x > cam.x - m && x < cam.x + SC.VIEW_W + m && y > cam.y - m && y < cam.y + SC.VIEW_H + m;
  }

  var Art = {
    palette: pal,

    drawBackground: function (ctx, game, cam) {
      var zone = game.room.zone, p = pal(zone), t = game.time;
      sky(ctx, p, t, cam, zone);
      var l = layers(zone), factor = [0.18, 0.42, 0.7];
      for (var i = 0; i < 3; i++) {
        if (l[i] && (G.high || i < 2)) ctx.drawImage(l[i], -20 - cam.x * factor[i], -10 - cam.y * factor[i]);
        if (i === 0 && G.high && zone !== 'cripta' && zone !== 'minas') godRays(ctx, p, t, cam);
        if (i === 1 && zone === 'fuente') {
          for (var f = 0; f < 3; f++) {
            var wx = 150 + f * 360 - cam.x * 0.42;
            ctx.fillStyle = 'rgba(150,230,245,0.07)'; ctx.fillRect(wx, 0, 30, SC.VIEW_H);
            for (var q = 0; q < 16; q++) {
              var fy = (q * 47 + t * (230 + q % 4 * 30)) % SC.VIEW_H;
              ctx.fillStyle = 'rgba(200,245,255,0.18)'; ctx.fillRect(wx + hash(q + f * 20) * 28, fy, 1.5, 26);
            }
            G.glow(ctx, wx + 15, 500, 70, p.glow, 0.3);
          }
        }
      }
      if (G.high) weather(ctx, WEATHER[zone] || 'ash', p, t, cam, false);
    },

    drawWorld: function (ctx, game, cam) {
      var room = game.room, p = pal(room.zone), t = game.time, i;
      var cv = terrainFor(room);
      if (cv) ctx.drawImage(cv, -cam.x, -cam.y);
      else {
        for (i = 0; i < room.solids.length; i++) {
          var s = room.solids[i];
          ctx.fillStyle = p.rock; ctx.fillRect(s.x - cam.x, s.y - cam.y, s.w, s.h);
        }
      }
      var list = decorFor(room);
      for (i = 0; i < list.length; i++) {
        var d = list[i];
        if (visible(d.x, d.y, cam, 90)) drawDecor(ctx, d, d.x - cam.x, d.y - cam.y, t, p);
      }
      for (i = 0; i < room.exits.length; i++) {
        if (room.exits[i].to) portal(ctx, room.exits[i], cam, t, game.canPass(room.exits[i]));
      }
      for (i = 0; i < room.oneway.length; i++) oneway(ctx, room.oneway[i], cam, p);
      for (i = 0; i < room.hazards.length; i++) hazard(ctx, room.hazards[i], cam, p, t);
      for (i = 0; i < room.benches.length; i++) bench(ctx, room.benches[i].x - cam.x, room.benches[i].y - cam.y, t);
      for (i = 0; i < room.signs.length; i++) {
        var sg = room.signs[i];
        sign(ctx, sg.x - cam.x, sg.y - cam.y, t, p, game.player && Math.abs(game.player.x - sg.x) < 40 && Math.abs(game.player.y - sg.y) < 50);
      }
      for (i = 0; i < room.secrets.length; i++) {
        var sc = room.secrets[i];
        secret(ctx, sc.x - cam.x, sc.y - cam.y, t, game.save.secretsFound && game.save.secretsFound[sc.id], p);
      }
      for (i = 0; i < room.npcs.length; i++) {
        var n = room.npcs[i];
        npc(ctx, n.x - cam.x, n.y - cam.y, t, game.player && game.player.x < n.x ? -1 : 1);
      }
    },

    // Se pinta encima de los personajes: agua, clima cercano, iluminación y niebla de suelo.
    drawForeground: function (ctx, game, cam) {
      var room = game.room, p = pal(room.zone), t = game.time, i;
      for (i = 0; i < room.water.length; i++) water(ctx, room.water[i], cam, p, t);
      if (!G.high) return;
      critters(ctx, game, cam, p, t);
      lighting(ctx, game, cam);
      frame(ctx, game, cam, p, t);
      weather(ctx, WEATHER[room.zone] || 'ash', p, t, cam, true);
      var mist = ctx.createLinearGradient(0, SC.VIEW_H - 90, 0, SC.VIEW_H);
      mist.addColorStop(0, SC.shade(p.far, 0));
      mist.addColorStop(1, SC.shade(p.far, 0.22));
      ctx.fillStyle = mist; ctx.fillRect(0, SC.VIEW_H - 90, SC.VIEW_W, 90);
    },

    drawTitle: function (ctx, game) {
      var t = game.time, p = pal('santuario'), cam = { x: 90 + Math.sin(t * 0.12) * 80, y: 20 };
      sky(ctx, p, t, cam, 'santuario');
      var l = layers('santuario'), factor = [0.18, 0.42, 0.7];
      for (var i = 0; i < 3; i++) {
        if (l[i]) ctx.drawImage(l[i], -20 - cam.x * factor[i], -10 - cam.y * factor[i]);
        if (i === 0) godRays(ctx, p, t, cam);
      }
      weather(ctx, 'ash', p, t, cam, false);
      weather(ctx, 'fireflies', p, t, { x: 0, y: 0 }, true);
    }
  };

  SC.Art = Art;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
