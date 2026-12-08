(function (SC) {
  'use strict';

  // Texturas procedurales de 128x128 px, deterministas y sin costuras.
  // Cada zona tiene piedra, musgo, metal, lava, agua o nubes propias.
  var TEX = { patterns: {}, size: 128, version: 2 };
  var S = TEX.size;

  function hash(n) {
    var v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  var STYLES = {
    santuario: { base: '#2a303b', mid: '#3b4454', light: '#586475', dark: '#171c25', accent: '#7ad6d0', kind: 'stone' },
    verde: { base: '#26352d', mid: '#38503f', light: '#5d7a60', dark: '#121c17', accent: '#8fc19a', kind: 'moss' },
    fuente: { base: '#22333b', mid: '#33525e', light: '#5b8491', dark: '#0d181d', accent: '#58c7d6', kind: 'wet' },
    cruce: { base: '#2a2d36', mid: '#3d4350', light: '#5b6372', dark: '#151820', accent: '#a493d8', kind: 'root' },
    niebla: { base: '#292834', mid: '#3c3a4c', light: '#5c5a70', dark: '#14131c', accent: '#b0b6c4', kind: 'stone' },
    cripta: { base: '#262331', mid: '#3a3349', light: '#5b4f6c', dark: '#100e18', accent: '#a493d8', kind: 'crypt' },
    minas: { base: '#332a25', mid: '#4c3d33', light: '#75604e', dark: '#17100d', accent: '#e0b661', kind: 'rock' },
    cima: { base: '#2b3340', mid: '#414e60', light: '#6d8198', dark: '#141a22', accent: '#a7c0d0', kind: 'ice' },
    archivo: { base: '#2f2a23', mid: '#4a4034', light: '#74634f', dark: '#16120e', accent: '#d7c98e', kind: 'wood' },
    fortaleza: { base: '#2b2833', mid: '#403b4d', light: '#625b73', dark: '#15131b', accent: '#8b6fc4', kind: 'metal' },
    trono: { base: '#2b233b', mid: '#443259', light: '#6c5187', dark: '#120d1c', accent: '#b58fe0', kind: 'marble' },
    camaras: { base: '#29233a', mid: '#40325a', light: '#655080', dark: '#110d1a', accent: '#8b6fc4', kind: 'void' },
    secreto: { base: '#223038', mid: '#344f57', light: '#5c7d82', dark: '#0e171b', accent: '#7ad6d0', kind: 'moss' },
    alba: { base: '#332c3d', mid: '#4f435f', light: '#7d6c8c', dark: '#17131d', accent: '#f0d98d', kind: 'marble' },
    aurora: { base: '#22323d', mid: '#34505e', light: '#5f8494', dark: '#0c161d', accent: '#9fe6f0', kind: 'ice' },
    templo: { base: '#2d3140', mid: '#414a5f', light: '#6f7c95', dark: '#171b25', accent: '#e0b661', kind: 'temple' },
    fuego: { base: '#3a2620', mid: '#5a3528', light: '#9a5b3d', dark: '#170d09', accent: '#e0a35b', kind: 'lava' },
    agua: { base: '#1d3a45', mid: '#2c5a69', light: '#5f99a8', dark: '#081820', accent: '#58c7d6', kind: 'water' },
    tierra: { base: '#30291f', mid: '#4b3f2f', light: '#7a6549', dark: '#14100a', accent: '#a7c08b', kind: 'soil' },
    aire: { base: '#2a3946', mid: '#40596a', light: '#7396a8', dark: '#101a22', accent: '#a7c0d0', kind: 'cloud' },
    senisa: { base: '#2c2438', mid: '#46385a', light: '#7a6a9a', dark: '#120d1a', accent: '#f0b8d8', kind: 'cloud' },
    aldea: { base: '#3a2e24', mid: '#5a4636', light: '#9a7a54', dark: '#1a120c', accent: '#ffcf7a', kind: 'stone' },
    tormenta: { base: '#252d3d', mid: '#3b4760', light: '#6b7c99', dark: '#0e121b', accent: '#b9c9ff', kind: 'cloud' }
  };

  function makeCanvas(w, h) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function zoneSeed(zone) {
    var s = 0;
    for (var i = 0; i < zone.length; i++) s += zone.charCodeAt(i) * (i + 3);
    return s;
  }

  // Repite una operación en las nueve posiciones del mosaico para que las
  // texturas puedan repetirse sin costuras visibles.
  function each(x, y, r, fn) {
    for (var ox = -S; ox <= S; ox += S) {
      for (var oy = -S; oy <= S; oy += S) {
        var nx = x + ox, ny = y + oy;
        if (nx < -r || nx > S + r || ny < -r || ny > S + r) continue;
        fn(ox, oy);
      }
    }
  }

  function wline(g, x1, y1, x2, y2, color, width, alpha) {
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    var r = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)) / 2 + 3;
    each(mx, my, r, function (ox, oy) {
      g.globalAlpha = alpha === undefined ? 1 : alpha;
      g.strokeStyle = color;
      g.lineWidth = width || 1;
      g.beginPath();
      g.moveTo(x1 + ox, y1 + oy);
      g.lineTo(x2 + ox, y2 + oy);
      g.stroke();
    });
    g.globalAlpha = 1;
  }

  function wcurve(g, x1, y1, cx, cy, x2, y2, color, width, alpha) {
    var minX = Math.min(x1, cx, x2), maxX = Math.max(x1, cx, x2);
    var minY = Math.min(y1, cy, y2), maxY = Math.max(y1, cy, y2);
    each((minX + maxX) / 2, (minY + maxY) / 2, Math.max(maxX - minX, maxY - minY) / 2 + 4, function (ox, oy) {
      g.globalAlpha = alpha === undefined ? 1 : alpha;
      g.strokeStyle = color;
      g.lineWidth = width || 1;
      g.beginPath();
      g.moveTo(x1 + ox, y1 + oy);
      g.quadraticCurveTo(cx + ox, cy + oy, x2 + ox, y2 + oy);
      g.stroke();
    });
    g.globalAlpha = 1;
  }

  function wpoly(g, pts, color, width, alpha, close) {
    var minX = pts[0], maxX = pts[0], minY = pts[1], maxY = pts[1];
    for (var i = 2; i < pts.length; i += 2) {
      if (pts[i] < minX) minX = pts[i];
      if (pts[i] > maxX) maxX = pts[i];
      if (pts[i + 1] < minY) minY = pts[i + 1];
      if (pts[i + 1] > maxY) maxY = pts[i + 1];
    }
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    var r = Math.max(maxX - minX, maxY - minY) / 2 + 4;
    each(cx, cy, r, function (ox, oy) {
      g.globalAlpha = alpha === undefined ? 1 : alpha;
      g.strokeStyle = color;
      g.lineWidth = width || 1;
      g.beginPath();
      g.moveTo(pts[0] + ox, pts[1] + oy);
      for (var k = 2; k < pts.length; k += 2) g.lineTo(pts[k] + ox, pts[k + 1] + oy);
      if (close) g.closePath();
      g.stroke();
    });
    g.globalAlpha = 1;
  }

  function wdot(g, x, y, r, color, alpha) {
    each(x, y, r + 1, function (ox, oy) {
      g.globalAlpha = alpha === undefined ? 1 : alpha;
      g.fillStyle = color;
      g.beginPath();
      g.arc(x + ox, y + oy, r, 0, 6.283);
      g.fill();
    });
    g.globalAlpha = 1;
  }

  function wellipse(g, x, y, rx, ry, color, alpha) {
    each(x, y, Math.max(rx, ry) + 1, function (ox, oy) {
      g.globalAlpha = alpha === undefined ? 1 : alpha;
      g.fillStyle = color;
      g.beginPath();
      g.ellipse(x + ox, y + oy, rx, ry, 0, 0, 6.283);
      g.fill();
    });
    g.globalAlpha = 1;
  }

  function wrect(g, x, y, w, h, color, alpha) {
    each(x + w / 2, y + h / 2, Math.max(w, h) / 2 + 1, function (ox, oy) {
      g.globalAlpha = alpha === undefined ? 1 : alpha;
      g.fillStyle = color;
      g.fillRect(x + ox, y + oy, w, h);
    });
    g.globalAlpha = 1;
  }

  function wradial(g, x, y, r, color, alpha) {
    each(x, y, r + 1, function (ox, oy) {
      var cx = x + ox, cy = y + oy;
      var grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, SC.shade(color, alpha));
      grad.addColorStop(1, SC.shade(color, 0));
      g.fillStyle = grad;
      g.fillRect(cx - r, cy - r, r * 2, r * 2);
    });
  }

  function baseFill(g, s, rnd) {
    g.fillStyle = s.base;
    g.fillRect(0, 0, S, S);
    for (var i = 0; i < 16; i++) {
      var x = rnd(i * 3.1 + 1) * S;
      var y = rnd(i * 5.7 + 2) * S;
      var r = 14 + rnd(i * 7.3 + 3) * 34;
      wradial(g, x, y, r, i % 3 ? s.mid : s.dark, 0.045 + rnd(i * 2.3) * 0.05);
    }
  }

  function grain(g, s, rnd, count) {
    for (var i = 0; i < count; i++) {
      var x = rnd(i * 1.31 + 5) * S;
      var y = rnd(i * 2.77 + 9) * S;
      var r = 0.4 + rnd(i * 5.17 + 4) * 1.9;
      var col = rnd(i * 11.9 + 6) > 0.45 ? s.light : s.dark;
      wrect(g, x, y, r, r * (0.6 + rnd(i * 13.1 + 7)), col, 0.04 + rnd(i * 7.3) * 0.13);
    }
  }

  function chips(g, s, rnd, n) {
    for (var i = 0; i < n; i++) {
      var x = rnd(i * 4.9 + 11) * S;
      var y = rnd(i * 6.3 + 13) * S;
      wdot(g, x, y, 0.5 + rnd(i * 8.1) * 1.4, s.dark, 0.18 + rnd(i * 9.7) * 0.22);
    }
  }

  function cracks(g, s, rnd, n, color) {
    for (var i = 0; i < n; i++) {
      var x = rnd(i * 7.1 + 15) * S;
      var y = rnd(i * 3.7 + 17) * S;
      var pts = [x, y];
      var px = x, py = y;
      var steps = 3 + Math.floor(rnd(i * 5.3 + 19) * 3);
      for (var k = 0; k < steps; k++) {
        px += (rnd(i * 9.9 + k * 3.1 + 21) - 0.5) * 18;
        py += 4 + rnd(i * 11.3 + k * 5.7 + 23) * 14;
        pts.push(px, py);
      }
      wpoly(g, pts, color || SC.shade(s.dark, 0.9), 0.7 + rnd(i * 6.7) * 1.1, 0.35 + rnd(i * 4.1) * 0.25);
    }
  }

  function stoneBase(g, s, rnd, rows, cols) {
    rows = rows || 4;
    cols = cols || 3;
    var rh = S / rows;
    for (var r = 0; r < rows; r++) {
      var y = r * rh;
      var n = cols + (r % 2);
      var off = (r % 2) * 0.5;
      for (var c = 0; c < n; c++) {
        var x = ((c + off) / n) * S;
        var w = S / n;
        var tone = rnd(r * 7.3 + c * 3.9 + 31);
        wrect(g, x + 1, y + 1, w - 2, rh - 2, tone > 0.5 ? s.mid : s.light, 0.035 + tone * 0.07);
        wline(g, x, y, x, y + rh, SC.shade(s.dark, 0.92), 1.2, 0.75);
      }
      wline(g, 0, y, S, y, SC.shade(s.dark, 0.95), 1.4, 0.85);
      wline(g, 0, y + 1.4, S, y + 1.4, SC.shade(s.light, 0.55), 1, 0.20);
      // Desgaste del borde superior de cada hilada.
      for (c = 0; c < 5; c++) {
        var cx = rnd(r * 5.1 + c * 9.7 + 33) * S;
        wrect(g, cx, y + 1.4, 2 + rnd(c * 3.3) * 5, 1, s.light, 0.08);
      }
    }
    chips(g, s, rnd, 26);
  }

  function moss(g, s, rnd, dense) {
    var greens = ['#6f9b78', '#8fc19a', '#4d7259', '#a9cf9f'];
    var i, k;
    for (i = 0; i < (dense ? 20 : 14); i++) {
      var cx = rnd(i * 3.7 + 41) * S;
      var cy = rnd(i * 5.3 + 43) * S;
      var rad = 4 + rnd(i * 7.7) * 13;
      wradial(g, cx, cy, rad, greens[i % greens.length], 0.10 + rnd(i * 2.9) * 0.10);
      for (k = 0; k < 9; k++) {
        var a = rnd(i * 11.1 + k * 2.3 + 45) * 6.283;
        var d = rnd(i * 13.7 + k * 3.1 + 47) * rad;
        wdot(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d,
          0.8 + rnd(i * 5.1 + k * 7.3) * 2.2, greens[(i + k) % greens.length],
          0.10 + rnd(k * 3.7 + i) * 0.16);
      }
    }
    for (i = 0; i < 10; i++) {
      var x = rnd(i * 8.3 + 49) * S;
      var y = rnd(i * 6.1 + 51) * S;
      wcurve(g, x, y, x + (rnd(i * 3.1) - 0.5) * 12, y + 12, x + (rnd(i * 4.7) - 0.5) * 8, y + 24,
        greens[1], 1 + rnd(i * 9.1), 0.16 + rnd(i * 3.3) * 0.18);
    }
    for (i = 0; i < 18; i++) {
      wellipse(g, rnd(i * 2.7 + 53) * S, rnd(i * 4.9 + 55) * S,
        0.8 + rnd(i * 6.3) * 1.6, 0.5 + rnd(i * 8.9), greens[2], 0.12 + rnd(i * 5.7) * 0.16);
    }
  }

  function roots(g, s, rnd) {
    var i;
    for (i = 0; i < 7; i++) {
      var x = rnd(i * 4.3 + 61) * S;
      var y = rnd(i * 7.9 + 63) * S;
      var pts = [x, y];
      var px = x, py = y;
      for (var k = 0; k < 5; k++) {
        px += (rnd(i * 3.7 + k * 6.1 + 65) - 0.5) * 16;
        py += 8 + rnd(i * 5.9 + k * 2.7 + 67) * 12;
        pts.push(px, py);
      }
      wpoly(g, pts, SC.shade('#2a1c15', 0.95), 2.4 + rnd(i * 8.3), 0.55);
      wpoly(g, pts, SC.shade(s.light, 0.55), 1 + rnd(i * 4.1), 0.28);
    }
    moss(g, s, rnd, false);
  }

  function wood(g, s, rnd) {
    var rows = 3, rh = S / rows, i, c;
    for (var r = 0; r < rows; r++) {
      var y = r * rh;
      wrect(g, 0, y, S, rh, r % 2 ? s.mid : s.light, 0.06 + rnd(r * 3.1) * 0.05);
      wline(g, 0, y, S, y, SC.shade(s.dark, 0.95), 2, 0.75);
      wline(g, 0, y + 2, S, y + 2, SC.shade(s.light, 0.55), 1, 0.18);
      for (i = 0; i < 9; i++) {
        var gy = y + 4 + rnd(r * 5.7 + i * 3.3 + 71) * (rh - 8);
        wcurve(g, -4, gy, S * 0.5, gy + (rnd(i * 7.1) - 0.5) * 7, S + 4, gy - 2,
          SC.shade(s.dark, 0.7), 0.7 + rnd(i * 3.9) * 0.9, 0.20 + rnd(i * 6.1) * 0.16);
      }
      // Nudos de la madera.
      c = 1 + Math.floor(rnd(r * 8.3 + 73) * 2);
      for (i = 0; i < c; i++) {
        var kx = rnd(r * 9.1 + i * 7.7 + 75) * S;
        var ky = y + rh * (0.3 + rnd(r * 4.3 + i * 3.1) * 0.4);
        wellipse(g, kx, ky, 4 + rnd(i * 5.9) * 3, 2 + rnd(i * 7.3) * 2, s.dark, 0.35);
        wellipse(g, kx, ky, 2 + rnd(i * 3.7) * 2, 1 + rnd(i * 9.1), s.mid, 0.6);
      }
      // Clavos en las juntas.
      for (c = 0; c < 3; c++) {
        var nx = 10 + c * 52 + rnd(r * 6.7 + c * 3.9) * 6;
        wdot(g, nx, y + 5, 1.3, SC.shade('#c9b07a', 0.85), 0.7);
      }
    }
  }

  function metal(g, s, rnd) {
    var i;
    stoneBase(g, s, rnd, 3, 2);
    for (i = 0; i < 7; i++) {
      var x = rnd(i * 3.9 + 81) * S;
      var y = rnd(i * 5.7 + 83) * S;
      wpoly(g, [x, y, x + 10, y + 5, x + 6, y + 18, x - 4, y + 12], SC.shade(s.light, 0.5), 0.8, 0.20);
    }
    for (i = 0; i < 18; i++) {
      var rx = rnd(i * 7.1 + 85) * S;
      var ry = rnd(i * 9.3 + 87) * S;
      wdot(g, rx, ry, 1.2 + rnd(i * 3.1), SC.shade(s.light, 0.85), 0.45);
      wdot(g, rx + 0.8, ry + 0.8, 0.7, SC.shade(s.dark, 0.7), 0.45);
    }
    // Óxido y arañazos.
    for (i = 0; i < 6; i++) {
      var ox = rnd(i * 4.1 + 89) * S, oy = rnd(i * 6.7 + 91) * S;
      wradial(g, ox, oy, 4 + rnd(i * 8.3) * 9, '#a86b3c', 0.08 + rnd(i * 3.3) * 0.08);
    }
    for (i = 0; i < 9; i++) {
      var sx = rnd(i * 5.3 + 93) * S, sy = rnd(i * 7.9 + 95) * S;
      wline(g, sx, sy, sx + 8 + rnd(i * 9.7) * 16, sy + 2, s.light, 0.7, 0.18);
    }
  }

  function marble(g, s, rnd) {
    stoneBase(g, s, rnd, 4, 2);
    var i, k;
    for (i = 0; i < 8; i++) {
      var x = rnd(i * 5.1 + 101) * S;
      var y = rnd(i * 7.3 + 103) * S;
      var pts = [x, y];
      var px = x, py = y;
      for (k = 0; k < 4; k++) {
        px += (rnd(i * 9.1 + k * 3.7 + 105) - 0.4) * 22;
        py += 6 + rnd(i * 3.3 + k * 5.9 + 107) * 14;
        pts.push(px, py);
      }
      wpoly(g, pts, SC.shade(s.accent, 0.55), 0.8 + rnd(i * 6.1), 0.14 + rnd(i * 2.7) * 0.14);
      wpoly(g, pts, s.dark, 0.7, 0.18);
    }
    for (i = 0; i < 10; i++) {
      wellipse(g, rnd(i * 3.7 + 109) * S, rnd(i * 5.9 + 111) * S,
        2 + rnd(i * 7.1) * 5, 1 + rnd(i * 4.3) * 2, s.light, 0.10);
    }
  }

  function crypt(g, s, rnd) {
    stoneBase(g, s, rnd, 4, 3);
    var i;
    for (i = 0; i < 7; i++) {
      var x = rnd(i * 4.7 + 113) * S;
      var y = rnd(i * 6.3 + 115) * S;
      // Arcos y runas talladas.
      wcurve(g, x - 8, y + 10, x, y - 10, x + 8, y + 10, SC.shade(s.accent, 0.55), 1, 0.24);
      wline(g, x - 5, y + 11, x + 5, y + 11, s.dark, 1, 0.4);
      wdot(g, x, y + 2, 1.2, s.accent, 0.26);
    }
    for (i = 0; i < 5; i++) {
      wcurve(g, rnd(i * 8.9 + 117) * S, rnd(i * 3.3 + 119) * S,
        rnd(i * 5.7 + 121) * S, rnd(i * 7.1 + 123) * S,
        rnd(i * 9.3 + 125) * S, rnd(i * 2.9 + 127) * S,
        SC.shade(s.light, 0.45), 1.4, 0.13);
    }
    cracks(g, s, rnd, 5);
  }

  function ice(g, s, rnd) {
    stoneBase(g, s, rnd, 3, 3);
    var i, k;
    for (i = 0; i < 12; i++) {
      var x = rnd(i * 3.3 + 131) * S;
      var y = rnd(i * 6.1 + 133) * S;
      var w = 6 + rnd(i * 7.9) * 24;
      var h = 5 + rnd(i * 5.3) * 18;
      wpoly(g, [x, y, x + w * 0.5, y - h, x + w, y, x + w * 0.6, y + h * 0.5], SC.shade(s.light, 0.5), 0.8, 0.16);
      wpoly(g, [x, y, x + w * 0.5, y - h, x + w, y], SC.shade('#e6f2ff', 0.55), 0.8, 0.14);
    }
    for (i = 0; i < 16; i++) {
      wdot(g, rnd(i * 4.1 + 135) * S, rnd(i * 7.7 + 137) * S,
        0.7 + rnd(i * 2.3), '#e6f2ff', 0.22 + rnd(i * 3.9) * 0.25);
    }
    for (i = 0; i < 5; i++) {
      var cx = rnd(i * 5.9 + 139) * S, cy = rnd(i * 8.1 + 141) * S;
      var pts = [cx, cy];
      for (k = 0; k < 3; k++) {
        cx += (rnd(i * 3.1 + k * 7.3 + 143) - 0.5) * 18;
        cy += 5 + rnd(i * 6.7 + k * 2.9 + 145) * 10;
        pts.push(cx, cy);
      }
      wpoly(g, pts, SC.shade(s.dark, 0.8), 0.8, 0.3);
    }
  }

  function lava(g, s, rnd) {
    g.fillStyle = s.dark;
    g.fillRect(0, 0, S, S);
    var i, k;
    for (i = 0; i < 9; i++) {
      var x = rnd(i * 3.1 + 151) * S;
      var y = rnd(i * 5.7 + 153) * S;
      var w = 10 + rnd(i * 7.3) * 26;
      var h = 8 + rnd(i * 4.9) * 20;
      wpoly(g, [x, y, x + w, y + 3, x + w - 4, y + h, x + 3, y + h - 2],
        SC.shade(s.base, 0.85), 1, 0.7, true);
    }
    for (i = 0; i < 12; i++) {
      var cx = rnd(i * 6.1 + 155) * S;
      var cy = rnd(i * 8.3 + 157) * S;
      var pts = [cx, cy];
      for (k = 0; k < 4; k++) {
        cx += (rnd(i * 5.3 + k * 3.7 + 159) - 0.5) * 16;
        cy += 4 + rnd(i * 9.7 + k * 6.3 + 161) * 12;
        pts.push(cx, cy);
      }
      wpoly(g, pts, SC.shade(s.accent, 0.75), 3 + rnd(i * 2.3), 0.16);
      wpoly(g, pts, SC.shade('#ffd08a', 0.95), 1, 0.45);
    }
    for (i = 0; i < 22; i++) {
      wdot(g, rnd(i * 7.7 + 163) * S, rnd(i * 3.3 + 165) * S,
        0.5 + rnd(i * 5.1) * 1.4, '#ffb36b', 0.18 + rnd(i * 2.7) * 0.26);
    }
    wradial(g, S * 0.5, S * 0.5, S * 0.7, '#e0a35b', 0.05);
  }

  function water(g, s, rnd) {
    g.fillStyle = s.base;
    g.fillRect(0, 0, S, S);
    var i;
    for (i = 0; i < 11; i++) {
      var x = rnd(i * 3.7 + 171) * S;
      var y = rnd(i * 5.9 + 173) * S;
      var rx = 6 + rnd(i * 7.1) * 17;
      var ry = 2 + rnd(i * 4.3) * 4;
      wellipse(g, x, y, rx, ry, s.accent, 0.08 + rnd(i * 6.1) * 0.10);
      wcurve(g, x - rx * 0.7, y, x, y - ry * 1.3, x + rx * 0.7, y, SC.shade(s.accent, 0.5), 0.7, 0.15);
    }
    for (i = 0; i < 18; i++) {
      wdot(g, rnd(i * 8.3 + 175) * S, rnd(i * 2.7 + 177) * S,
        0.6 + rnd(i * 5.3) * 1.4, s.light, 0.10 + rnd(i * 3.9) * 0.14);
    }
    for (i = 0; i < 7; i++) {
      var bx = rnd(i * 4.9 + 179) * S, by = rnd(i * 6.7 + 181) * S;
      wcurve(g, bx, by, bx + 5, by - 7, bx + 10, by, SC.shade('#bff4ff', 0.55), 1, 0.22);
      wdot(g, bx + 10, by + 1, 1, '#bff4ff', 0.28);
    }
  }

  function soil(g, s, rnd) {
    g.fillStyle = s.base;
    g.fillRect(0, 0, S, S);
    var i;
    for (i = 0; i < 46; i++) {
      var x = rnd(i * 3.3 + 183) * S;
      var y = rnd(i * 5.7 + 185) * S;
      var rx = 1 + rnd(i * 7.9) * 3;
      var ry = 0.6 + rnd(i * 4.1) * 1.5;
      wellipse(g, x, y, rx, ry, i % 3 ? s.light : s.dark, 0.10 + rnd(i * 6.3) * 0.16);
    }
    for (i = 0; i < 9; i++) {
      var rx2 = rnd(i * 8.1 + 187) * S;
      var ry2 = rnd(i * 6.3 + 189) * S;
      wcurve(g, rx2, ry2, rx2 + 6, ry2 + 10, rx2 - 3, ry2 + 24, SC.shade(s.accent, 0.45), 1, 0.16);
    }
    moss(g, s, rnd, false);
  }

  function cloud(g, s, rnd) {
    g.fillStyle = s.base;
    g.fillRect(0, 0, S, S);
    var i;
    for (i = 0; i < 12; i++) {
      var x = rnd(i * 2.9 + 191) * S;
      var y = rnd(i * 5.1 + 193) * S;
      wcurve(g, x, y, x + 12, y - 10, x + 26, y - 2, SC.shade(s.light, 0.5), 1, 0.10 + rnd(i * 7.3) * 0.08);
      wcurve(g, x, y + 6, x + 14, y + 14, x + 30, y + 4, SC.shade(s.accent, 0.5), 1, 0.08);
    }
    for (i = 0; i < 28; i++) {
      wdot(g, rnd(i * 6.7 + 195) * S, rnd(i * 8.9 + 197) * S,
        0.4 + rnd(i * 3.1) * 1, s.accent, 0.06 + rnd(i * 4.7) * 0.10);
    }
  }

  function temple(g, s, rnd) {
    stoneBase(g, s, rnd, 8, 4);
    var i;
    for (i = 0; i < 9; i++) {
      var x = 8 + rnd(i * 4.1 + 201) * (S - 16);
      var y = 8 + rnd(i * 6.3 + 203) * (S - 16);
      // Rosetas doradas.
      wpoly(g, [x, y - 5, x + 5, y, x, y + 5, x - 5, y], SC.shade(s.accent, 0.55), 0.8, 0.25, true);
      wdot(g, x, y, 1.2, s.accent, 0.35);
    }
    for (i = 0; i < 6; i++) {
      var gy = 8 + i * 20;
      wline(g, 0, gy, S, gy, SC.shade(s.accent, 0.35), 1, 0.18);
    }
    for (i = 0; i < 8; i++) {
      var px = 8 + i * 16;
      wline(g, px, 0, px + 4, S, SC.shade(s.light, 0.35), 0.8, 0.10);
    }
  }

  function paint(zone) {
    var s = STYLES[zone] || STYLES.santuario;
    var c = makeCanvas(S, S);
    if (!c) return null;
    var g = c.getContext && c.getContext('2d');
    if (!g) return null;
    var seed = zoneSeed(zone);
    function rnd(n) { return hash(n + seed); }

    baseFill(g, s, rnd);

    switch (s.kind) {
      case 'stone':
        stoneBase(g, s, rnd, 4, 3);
        cracks(g, s, rnd, 5);
        break;
      case 'crypt':
        crypt(g, s, rnd);
        break;
      case 'metal':
        metal(g, s, rnd);
        break;
      case 'marble':
        marble(g, s, rnd);
        break;
      case 'void':
        stoneBase(g, s, rnd, 5, 2);
        cracks(g, s, rnd, 7, SC.shade(s.accent, 0.75));
        for (var v = 0; v < 20; v++) {
          wdot(g, rnd(v * 7.3 + 211) * S, rnd(v * 3.9 + 213) * S,
            0.4 + rnd(v * 5.1) * 0.9, '#d8d2ff', 0.16 + rnd(v * 2.3) * 0.22);
        }
        wradial(g, S / 2, S / 2, S * 0.6, s.accent, 0.06);
        break;
      case 'moss':
        stoneBase(g, s, rnd, 3, 3);
        cracks(g, s, rnd, 3);
        moss(g, s, rnd, true);
        break;
      case 'root':
        stoneBase(g, s, rnd, 3, 2);
        roots(g, s, rnd);
        break;
      case 'wet':
        stoneBase(g, s, rnd, 3, 3);
        cracks(g, s, rnd, 3);
        for (var w = 0; w < 8; w++) {
          var wx = rnd(w * 4.7 + 215) * S;
          var wy = rnd(w * 6.1 + 217) * S;
          wellipse(g, wx, wy, 6 + rnd(w * 8.3) * 14, 2 + rnd(w * 3.7) * 4, s.accent, 0.10 + rnd(w * 5.9) * 0.10);
        }
        for (w = 0; w < 12; w++) {
          var dx = rnd(w * 9.1 + 219) * S;
          var dy = rnd(w * 2.3 + 221) * S;
          wcurve(g, dx, dy, dx - 1, dy + 7, dx, dy + 14, s.accent, 0.8, 0.18);
        }
        moss(g, s, rnd, false);
        break;
      case 'rock':
        stoneBase(g, s, rnd, 3, 2);
        for (var r = 0; r < 6; r++) {
          var ry = rnd(r * 4.9 + 223) * S;
          wcurve(g, -6, ry, S * 0.5, ry + (rnd(r * 7.1) - 0.5) * 10, S + 6, ry,
            SC.shade(s.light, 0.45), 1 + rnd(r * 3.3), 0.12);
        }
        cracks(g, s, rnd, 6);
        for (r = 0; r < 18; r++) {
          wdot(g, rnd(r * 8.7 + 225) * S, rnd(r * 5.3 + 227) * S,
            0.6 + rnd(r * 2.9), s.accent, 0.18 + rnd(r * 6.1) * 0.22);
        }
        break;
      case 'ice':
        ice(g, s, rnd);
        break;
      case 'wood':
        wood(g, s, rnd);
        break;
      case 'temple':
        temple(g, s, rnd);
        break;
      case 'lava':
        lava(g, s, rnd);
        break;
      case 'water':
        water(g, s, rnd);
        break;
      case 'soil':
        soil(g, s, rnd);
        break;
      case 'cloud':
        cloud(g, s, rnd);
        break;
      default:
        stoneBase(g, s, rnd, 4, 3);
        cracks(g, s, rnd, 4);
        break;
    }

    // Capa final: grano fino, vetas de suciedad y brillos.
    grain(g, s, rnd, 340);
    for (var i = 0; i < 12; i++) {
      var sx = rnd(i * 3.7 + 229) * S;
      var sy = rnd(i * 5.9 + 231) * S;
      var sh = 10 + rnd(i * 7.1) * 46;
      wrect(g, sx, sy, 0.8 + rnd(i * 4.3) * 1.4, sh, s.dark, 0.08 + rnd(i * 6.7) * 0.10);
    }
    for (i = 0; i < 20; i++) {
      wdot(g, rnd(i * 8.9 + 233) * S, rnd(i * 2.7 + 235) * S,
        0.3 + rnd(i * 5.3) * 0.7, s.light, 0.10 + rnd(i * 3.1) * 0.14);
    }
    g.globalAlpha = 1;
    return c;
  }

  TEX.style = function (zone) { return STYLES[zone] || STYLES.santuario; };

  TEX.pattern = function (ctx, zone) {
    var key = zone || 'santuario';
    if (TEX.patterns[key]) return TEX.patterns[key];
    if (!ctx || typeof ctx.createPattern !== 'function') return null;
    var c = paint(key);
    if (!c) return null;
    try {
      var pat = ctx.createPattern(c, 'repeat');
      TEX.patterns[key] = pat;
      return pat;
    } catch (e) { return null; }
  };

  // Devuelve una textura suelta (útil para pruebas o para menús).
  TEX.canvas = function (zone) { return paint(zone || 'santuario'); };

  SC.Textures = TEX;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
