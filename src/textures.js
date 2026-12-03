(function (SC) {
  'use strict';

  var TEX = { patterns: {} };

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
    alba: { base: '#332c3d', mid: '#4f435f', light: '#7d6c8c', dark: '#17131d', accent: '#f0d98d', kind: 'marble' }
  };

  function makeCanvas(w, h) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function paint(zone) {
    var s = STYLES[zone] || STYLES.santuario;
    var c = makeCanvas(128, 128);
    if (!c) return null;
    var g = c.getContext && c.getContext('2d');
    if (!g) return null;

    g.fillStyle = s.base;
    g.fillRect(0, 0, 128, 128);

    // Grain and mottling.
    for (var i = 0; i < 420; i++) {
      var x = hash(i * 1.31 + zone.length) * 128;
      var y = hash(i * 2.77 + 9) * 128;
      var r = 0.4 + hash(i * 5.17) * 2.4;
      g.globalAlpha = 0.05 + hash(i * 7.3) * 0.18;
      g.fillStyle = hash(i * 11.9) > 0.55 ? s.light : s.dark;
      g.fillRect(x, y, r, r * (0.6 + hash(i * 13.1)));
    }
    g.globalAlpha = 1;

    // Stone / brick joints.
    if (s.kind === 'stone' || s.kind === 'crypt' || s.kind === 'metal' || s.kind === 'marble' || s.kind === 'void') {
      g.strokeStyle = SC.shade(s.dark, 0.75);
      g.lineWidth = 1.5;
      for (var row = 0; row < 4; row++) {
        var yy = row * 32;
        g.beginPath(); g.moveTo(0, yy); g.lineTo(128, yy); g.stroke();
        for (var col = 0; col < 4; col++) {
          var xx = col * 32 + (row % 2 ? 16 : 0);
          g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 32); g.stroke();
        }
      }
      g.strokeStyle = SC.shade(s.light, 0.22);
      g.lineWidth = 1;
      for (row = 0; row < 4; row++) {
        g.beginPath(); g.moveTo(0, row * 32 + 1.5); g.lineTo(128, row * 32 + 1.5); g.stroke();
      }
    }

    if (s.kind === 'rock' || s.kind === 'ice') {
      for (i = 0; i < 26; i++) {
        var bx = hash(i * 3.3) * 128, by = hash(i * 7.7) * 128;
        g.strokeStyle = SC.shade(s.light, 0.16 + hash(i * 9.1) * 0.18);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(bx, by);
        g.lineTo(bx + 5 + hash(i * 5.5) * 15, by + 4 + hash(i * 6.2) * 9);
        g.lineTo(bx + 2, by + 12 + hash(i * 8.8) * 12);
        g.stroke();
      }
    }

    if (s.kind === 'moss' || s.kind === 'root') {
      for (i = 0; i < 18; i++) {
        var mx = hash(i * 2.1) * 128;
        var my = hash(i * 4.3) * 128;
        g.strokeStyle = SC.shade('#6f9b78', 0.16 + hash(i * 6.7) * 0.22);
        g.lineWidth = 1 + hash(i * 8.9) * 2;
        g.beginPath();
        g.moveTo(mx, my);
        g.quadraticCurveTo(mx + 8, my + 12, mx + 2 + hash(i * 3.1) * 8, my + 28);
        g.stroke();
      }
      for (i = 0; i < 42; i++) {
        var lx = hash(i * 1.9) * 128, ly = hash(i * 3.8) * 128;
        g.fillStyle = SC.shade('#8fc19a', 0.12 + hash(i * 5.2) * 0.2);
        g.fillRect(lx, ly, 1 + hash(i * 7.4) * 3, 1);
      }
    }

    if (s.kind === 'wet') {
      for (i = 0; i < 9; i++) {
        var wx = hash(i * 4.1) * 128, wy = hash(i * 6.3) * 128;
        g.strokeStyle = SC.shade(s.accent, 0.14);
        g.lineWidth = 1;
        g.beginPath(); g.ellipse(wx, wy, 6 + hash(i * 2.2) * 12, 2 + hash(i * 3.6) * 4, 0, 0, 6.283); g.stroke();
      }
    }

    if (s.kind === 'wood') {
      g.strokeStyle = SC.shade(s.dark, 0.55);
      g.lineWidth = 1;
      for (i = 0; i < 22; i++) {
        var gy = hash(i * 5.1) * 128;
        g.beginPath(); g.moveTo(0, gy); g.bezierCurveTo(36, gy - 4, 90, gy + 5, 128, gy - 2); g.stroke();
      }
    }

    if (s.kind === 'void' || s.kind === 'marble' || s.kind === 'crypt') {
      for (i = 0; i < 7; i++) {
        var cx = hash(i * 8.4) * 128, cy = hash(i * 9.6) * 128;
        g.strokeStyle = SC.shade(s.accent, 0.10 + hash(i * 2.8) * 0.14);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(cx, cy); g.lineTo(cx + 10, cy + 4); g.lineTo(cx + 4, cy + 16); g.lineTo(cx + 15, cy + 22);
        g.stroke();
      }
    }

    if (s.kind === 'rock' || s.kind === 'ice') {
      for (i = 0; i < 16; i++) {
        var px = hash(i * 4.7) * 128, py = hash(i * 6.9) * 128;
        g.fillStyle = SC.shade(s.accent, 0.15 + hash(i * 8.3) * 0.3);
        g.fillRect(px, py, 1 + hash(i * 9.7) * 2, 1 + hash(i * 2.4) * 2);
      }
    }

    // Vertical grime streaks.
    for (i = 0; i < 14; i++) {
      var sx = hash(i * 3.7 + 4) * 128;
      var sh = 16 + hash(i * 5.9) * 70;
      g.fillStyle = SC.shade(s.dark, 0.10 + hash(i * 7.2) * 0.12);
      g.fillRect(sx, hash(i * 2.3) * 40, 1 + hash(i * 6.1) * 2, sh);
    }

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

  SC.Textures = TEX;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
