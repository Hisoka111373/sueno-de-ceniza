(function (SC) {
  'use strict';

  var PALETTES = {
    santuario: { top: '#121a28', bottom: '#080b12', far: '#1d2634', mid: '#2b3544', glow: '#7ad6d0', accent: '#e0b661' },
    verde: { top: '#15241f', bottom: '#070d0e', far: '#1e332a', mid: '#2f4c3c', glow: '#8fc19a', accent: '#d7c98e' },
    fuente: { top: '#10202a', bottom: '#060d12', far: '#193342', mid: '#274b5a', glow: '#58c7d6', accent: '#9fd8e4' },
    cruce: { top: '#191d25', bottom: '#090b10', far: '#242a34', mid: '#343c49', glow: '#a493d8', accent: '#8b6fc4' },
    niebla: { top: '#1b1a25', bottom: '#0a0910', far: '#272637', mid: '#3a384d', glow: '#b0b6c4', accent: '#8b6fc4' },
    cripta: { top: '#171522', bottom: '#07070d', far: '#242033', mid: '#373045', glow: '#a493d8', accent: '#d15b63' },
    minas: { top: '#241d1a', bottom: '#0a0808', far: '#332925', mid: '#4a3b33', glow: '#e0b661', accent: '#c08a6b' },
    cima: { top: '#1d2532', bottom: '#090d14', far: '#2b3748', mid: '#405067', glow: '#cdd9e8', accent: '#a7c0d0' },
    archivo: { top: '#211c16', bottom: '#090807', far: '#302a21', mid: '#474037', glow: '#d7c98e', accent: '#b9a179' },
    fortaleza: { top: '#1d1a26', bottom: '#08080d', far: '#2a2535', mid: '#3d364b', glow: '#8b6fc4', accent: '#c96a70' },
    trono: { top: '#211632', bottom: '#08060e', far: '#2e2043', mid: '#45315f', glow: '#b58fe0', accent: '#d15b63' },
    camaras: { top: '#1b1530', bottom: '#07060f', far: '#2a2044', mid: '#3d2d5c', glow: '#8b6fc4', accent: '#e5caf7' },
    secreto: { top: '#14202a', bottom: '#060d11', far: '#1d3440', mid: '#2c4b58', glow: '#7ad6d0', accent: '#e0b661' },
    alba: { top: '#2a2338', bottom: '#0b0910', far: '#3c3450', mid: '#554a68', glow: '#f0d98d', accent: '#d9b8ff' }
  };

  function hash(n) {
    var v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  function layer(ctx, width, height, offset, baseY, amp, step, color, alpha) {
    ctx.fillStyle = SC.shade(color, alpha);
    ctx.beginPath();
    ctx.moveTo(-10, height);
    for (var x = -10; x <= width + 20; x += step) {
      var n = hash((x + offset) * 0.013);
      ctx.lineTo(x, baseY + n * amp);
    }
    ctx.lineTo(width + 20, height);
    ctx.closePath();
    ctx.fill();
  }

  var Art = {
    palette: function (zone) { return PALETTES[zone] || PALETTES.santuario; },

    drawBackground: function (ctx, game, cam) {
      var p = this.palette(game.room.zone);
      var t = game.time;
      var g = ctx.createLinearGradient(0, 0, 0, SC.VIEW_H);
      g.addColorStop(0, p.top); g.addColorStop(1, p.bottom);
      ctx.fillStyle = g; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);

      var moonX = 748 - (cam.x * 0.05) % 1200;
      var moonY = 122 + Math.sin(t * 0.08) * 7;
      var halo = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 116);
      halo.addColorStop(0, SC.shade(p.glow, 0.30));
      halo.addColorStop(0.45, SC.shade(p.glow, 0.08));
      halo.addColorStop(1, SC.shade(p.glow, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(moonX - 120, moonY - 120, 240, 240);
      ctx.fillStyle = SC.shade(p.glow, 0.16);
      ctx.beginPath(); ctx.arc(moonX, moonY, 38, 0, 6.283); ctx.fill();
      ctx.fillStyle = SC.shade(p.bottom, 0.88);
      ctx.beginPath(); ctx.arc(moonX + 15, moonY - 9, 35, 0, 6.283); ctx.fill();

      for (var i = 0; i < 58; i++) {
        var sx = (hash(i * 3 + 1) * SC.VIEW_W + t * (i % 3 + 0.3) * 2.5 - cam.x * 0.03) % SC.VIEW_W;
        if (sx < 0) sx += SC.VIEW_W;
        var sy = hash(i * 7 + 2) * 330 + Math.sin(t * 0.6 + i) * 5;
        ctx.globalAlpha = 0.10 + hash(i * 11) * 0.28;
        ctx.fillStyle = i % 5 === 0 ? p.accent : p.glow;
        ctx.fillRect(Math.round(sx), Math.round(sy), i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
      }
      ctx.globalAlpha = 1;

      layer(ctx, SC.VIEW_W, SC.VIEW_H, cam.x * 0.08, 320, 110, 74, p.far, 0.64);
      layer(ctx, SC.VIEW_W, SC.VIEW_H, cam.x * 0.17 + 400, 390, 96, 58, p.mid, 0.52);
      layer(ctx, SC.VIEW_W, SC.VIEW_H, cam.x * 0.30 + 900, 458, 74, 44, p.bottom, 0.72);

      var zone = game.room.zone;
      if (zone === 'verde' || zone === 'fuente' || zone === 'secreto') {
        ctx.strokeStyle = SC.shade(p.glow, 0.11);
        ctx.lineWidth = 2;
        for (i = 0; i < 18; i++) {
          var rx = (hash(i * 5) * (SC.VIEW_W + 120) - cam.x * 0.34 + t * 9) % (SC.VIEW_W + 120);
          if (rx < -60) rx += SC.VIEW_W + 120;
          var ry = 90 + (i * 67) % 330;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.quadraticCurveTo(rx + 16, ry + 18, rx + 6, ry + 48);
          ctx.stroke();
        }
      } else if (zone === 'cima') {
        ctx.strokeStyle = SC.shade(p.glow, 0.15);
        ctx.lineWidth = 1;
        for (i = 0; i < 26; i++) {
          var wx = (hash(i * 9) * SC.VIEW_W + t * (40 + i % 6) * 2 - cam.x * 0.4) % SC.VIEW_W;
          if (wx < 0) wx += SC.VIEW_W;
          var wy = 70 + hash(i * 13) * 400;
          ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 24 + i % 8, wy + 4); ctx.stroke();
        }
      } else if (zone === 'minas' || zone === 'archivo') {
        for (i = 0; i < 12; i++) {
          var cx = (hash(i * 17) * SC.VIEW_W - cam.x * 0.22 + SC.VIEW_W) % SC.VIEW_W;
          var cy = 250 + hash(i * 19) * 180;
          ctx.strokeStyle = SC.shade(p.accent, 0.16);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy + 40); ctx.lineTo(cx + 8, cy); ctx.lineTo(cx + 16, cy + 40);
          ctx.stroke();
        }
      }

      if (zone === 'niebla' || zone === 'cripta' || zone === 'trono' || zone === 'camaras') {
        for (i = 0; i < 8; i++) {
          ctx.fillStyle = SC.shade(i % 2 ? p.glow : p.accent, 0.018 + i * 0.006);
          var fy = 110 + i * 58 + Math.sin(t * 0.32 + i * 1.4) * 13;
          var fx = (t * (i % 2 ? 7 : -5) - cam.x * 0.12) % 240;
          ctx.fillRect(fx - 240, fy, SC.VIEW_W + 480, 26 + i * 3);
        }
      }

      if (zone === 'camaras' || zone === 'trono') {
        ctx.strokeStyle = SC.shade(p.glow, 0.09);
        ctx.lineWidth = 2;
        for (i = 0; i < 4; i++) {
          var rr = 96 + i * 58 + Math.sin(t * 0.4 + i) * 6;
          ctx.beginPath(); ctx.arc(moonX, moonY + 80, rr, 0.2, 2.7); ctx.stroke();
        }
      }

      for (i = 0; i < 34; i++) {
        var ax = (hash(i * 23) * (SC.VIEW_W + 60) + t * (4 + i % 5) - cam.x * 0.1) % (SC.VIEW_W + 60);
        if (ax < -30) ax += SC.VIEW_W + 60;
        var ay = (hash(i * 29) * SC.VIEW_H + t * (5 + i % 4) * 2) % SC.VIEW_H;
        ctx.globalAlpha = 0.06 + hash(i * 31) * 0.16;
        ctx.fillStyle = i % 4 === 0 ? p.accent : p.glow;
        ctx.fillRect(Math.round(ax), Math.round(ay), 2, 2);
      }
      ctx.globalAlpha = 1;

      // Soft glowing motes that drift against the parallax.
      for (i = 0; i < 18; i++) {
        var gx = (hash(i * 37) * (SC.VIEW_W + 80) + Math.sin(t * 0.4 + i) * 30 - cam.x * 0.06) % (SC.VIEW_W + 80);
        if (gx < -40) gx += SC.VIEW_W + 80;
        var gy = 80 + ((hash(i * 41) * 380 + t * (4 + i % 5)) % 380);
        var gr = 1.5 + hash(i * 43) * 3;
        ctx.globalAlpha = 0.10 + hash(i * 47) * 0.20;
        ctx.fillStyle = i % 3 === 0 ? p.accent : p.glow;
        ctx.beginPath(); ctx.arc(gx, gy, gr, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (zone === 'fuente') {
        // Rising bubbles in the drowned cistern.
        for (i = 0; i < 22; i++) {
          var bx2 = (hash(i * 53) * SC.VIEW_W - cam.x * 0.18 + SC.VIEW_W) % SC.VIEW_W;
          var by2 = SC.VIEW_H - ((t * (18 + i % 7) * 2 + hash(i * 59) * SC.VIEW_H) % SC.VIEW_H);
          ctx.strokeStyle = SC.shade(p.glow, 0.16);
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(bx2, by2, 1.5 + hash(i * 61) * 3, 0, 6.283); ctx.stroke();
        }
      } else if (zone === 'cima' || zone === 'fortaleza' || zone === 'trono') {
        // Slanted rain / ash streaks.
        ctx.strokeStyle = SC.shade(p.glow, 0.12);
        ctx.lineWidth = 1;
        for (i = 0; i < 30; i++) {
          var rx2 = (hash(i * 67) * (SC.VIEW_W + 120) + t * (120 + i % 5 * 24) - cam.x * 0.42) % (SC.VIEW_W + 120);
          if (rx2 < -60) rx2 += SC.VIEW_W + 120;
          var ry2 = (hash(i * 71) * SC.VIEW_H + t * (260 + i % 4 * 40)) % SC.VIEW_H;
          ctx.beginPath(); ctx.moveTo(rx2, ry2); ctx.lineTo(rx2 - 5, ry2 + 16); ctx.stroke();
        }
      } else if (zone === 'minas' || zone === 'archivo') {
        // Embers climbing out of the dark.
        for (i = 0; i < 20; i++) {
          var ex2 = (hash(i * 73) * SC.VIEW_W - cam.x * 0.14 + SC.VIEW_W) % SC.VIEW_W;
          var ey2 = SC.VIEW_H - ((t * (12 + i % 6) * 2 + hash(i * 79) * SC.VIEW_H) % SC.VIEW_H);
          ctx.globalAlpha = 0.18 + hash(i * 83) * 0.32;
          ctx.fillStyle = i % 3 === 0 ? p.glow : p.accent;
          ctx.fillRect(ex2, ey2, 2, 3);
        }
        ctx.globalAlpha = 1;
      } else if (zone === 'verde' || zone === 'secreto' || zone === 'cruce') {
        // Spores and pollen.
        for (i = 0; i < 24; i++) {
          var px2 = (hash(i * 89) * (SC.VIEW_W + 60) + Math.sin(t * 0.5 + i) * 24 - cam.x * 0.2) % (SC.VIEW_W + 60);
          if (px2 < -30) px2 += SC.VIEW_W + 60;
          var py2 = (hash(i * 97) * SC.VIEW_H + Math.sin(t * 0.7 + i * 1.7) * 16) % SC.VIEW_H;
          ctx.globalAlpha = 0.12 + hash(i * 101) * 0.24;
          ctx.fillStyle = i % 4 === 0 ? p.accent : '#9fce9c';
          ctx.fillRect(px2, py2, 2, 2);
        }
        ctx.globalAlpha = 1;
      }

      if (zone === 'camaras' || zone === 'trono' || zone === 'alba') {
        // Slow shafts of borrowed light.
        for (i = 0; i < 4; i++) {
          var shaftX = 180 + i * 210 + Math.sin(t * 0.22 + i) * 34;
          var grad = ctx.createLinearGradient(shaftX, 0, shaftX + 120, SC.VIEW_H);
          grad.addColorStop(0, SC.shade(p.accent, 0.055));
          grad.addColorStop(1, SC.shade(p.accent, 0));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(shaftX, 0); ctx.lineTo(shaftX + 70, 0);
          ctx.lineTo(shaftX + 210, SC.VIEW_H); ctx.lineTo(shaftX + 60, SC.VIEW_H);
          ctx.closePath(); ctx.fill();
        }
      }

      var mist = ctx.createLinearGradient(0, SC.VIEW_H - 190, 0, SC.VIEW_H);
      mist.addColorStop(0, SC.shade(p.bottom, 0));
      mist.addColorStop(1, SC.shade(p.bottom, 0.75));
      ctx.fillStyle = mist; ctx.fillRect(0, SC.VIEW_H - 190, SC.VIEW_W, 190);
    },

    drawSolid: function (ctx, s, pal, cam, time, zone) {
      var x = Math.round(s.x - cam.x), y = Math.round(s.y - cam.y);
      if (x > SC.VIEW_W + 20 || y > SC.VIEW_H + 20 || x + s.w < -20 || y + s.h < -20) return;
      var pattern = SC.Textures && SC.Textures.pattern ? SC.Textures.pattern(ctx, zone) : null;
      if (pattern) {
        // Align the repeating texture to world space so it does not swim
        // while the camera scrolls.
        var ox = ((s.x % 128) + 128) % 128;
        var oy = ((s.y % 128) + 128) % 128;
        ctx.save();
        ctx.fillStyle = pattern;
        ctx.translate(x - ox, y - oy);
        ctx.fillRect(ox, oy, s.w, s.h);
        ctx.restore();
        ctx.fillStyle = SC.shade(pal[0], 0.22);
        ctx.fillRect(x, y, s.w, s.h);
      } else {
        ctx.fillStyle = pal[0];
        ctx.fillRect(x, y, s.w, s.h);
      }
      ctx.fillStyle = pal[1];
      ctx.fillRect(x, y, s.w, 3);
      ctx.fillStyle = SC.shade(pal[1], 0.36);
      ctx.fillRect(x, y + 3, s.w, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      var count = Math.min(26, Math.floor(s.w * s.h / 900) + 6);
      for (var k = 0; k < count; k++) {
        var px = x + 5 + hash(s.x * 0.11 + k * 3.7) * Math.max(1, s.w - 12);
        var py = y + 7 + hash(s.y * 0.13 + k * 5.9) * Math.max(1, s.h - 14);
        var sz = 1 + Math.floor(hash(k * 13 + s.x) * 3);
        ctx.fillRect(Math.round(px), Math.round(py), sz * 2, sz);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 1;
      for (k = 0; k < Math.min(4, Math.floor(s.w / 90)); k++) {
        var cx = x + 18 + hash(s.x + k * 41) * Math.max(1, s.w - 36);
        ctx.beginPath();
        ctx.moveTo(cx, y + 5);
        ctx.lineTo(cx + 5 + hash(k * 7) * 9, y + 12 + hash(k * 3) * 14);
        ctx.lineTo(cx - 3, y + 24 + hash(k * 5) * 18);
        ctx.stroke();
      }
      if (zone === 'verde' || zone === 'fuente' || zone === 'secreto') {
        ctx.fillStyle = SC.shade('#6f9b78', 0.20);
        for (k = 0; k < Math.min(8, Math.floor(s.w / 40)); k++) {
          var mx = x + 4 + hash(s.x * 0.07 + k * 9) * Math.max(1, s.w - 10);
          ctx.fillRect(Math.round(mx), y, 2 + hash(k * 17) * 4, 3 + hash(k * 19) * 5);
        }
      } else if (zone === 'camaras' || zone === 'trono') {
        var pulse = 0.08 + Math.sin(time * 2 + s.x * 0.01) * 0.04;
        ctx.fillStyle = SC.shade(zone === 'camaras' ? '#8b6fc4' : '#b58fe0', pulse);
        ctx.fillRect(x, y, s.w, 4);
      }
    },

    drawTitle: function (ctx, game) {
      var t = game.time;
      var g = ctx.createLinearGradient(0, 0, 0, SC.VIEW_H);
      g.addColorStop(0, '#0c1320'); g.addColorStop(0.55, '#171020'); g.addColorStop(1, '#07080d');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
      var halo = ctx.createRadialGradient(480, 250, 10, 480, 250, 330);
      halo.addColorStop(0, SC.shade('#7ad6d0', 0.20));
      halo.addColorStop(0.5, SC.shade('#8b6fc4', 0.07));
      halo.addColorStop(1, SC.shade('#07080d', 0));
      ctx.fillStyle = halo; ctx.fillRect(150, 0, 660, 560);
      ctx.fillStyle = SC.shade('#7ad6d0', 0.12);
      ctx.beginPath(); ctx.arc(480, 232, 58 + Math.sin(t * 0.4) * 2, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#0a0d15';
      ctx.beginPath(); ctx.arc(500, 220, 55, 0, 6.283); ctx.fill();
      layer(ctx, SC.VIEW_W, SC.VIEW_H, t * 6, 340, 120, 80, '#1d2634', 0.7);
      layer(ctx, SC.VIEW_W, SC.VIEW_H, t * 12 + 300, 420, 100, 52, '#2b3544', 0.6);
      for (var i = 0; i < 52; i++) {
        var px = (hash(i * 3 + 1) * SC.VIEW_W + Math.sin(t * 0.3 + i) * 24 + t * (i % 4 + 1)) % SC.VIEW_W;
        var py = (hash(i * 7 + 2) * SC.VIEW_H + t * (3 + i % 5)) % SC.VIEW_H;
        ctx.globalAlpha = 0.08 + hash(i * 11) * 0.24;
        ctx.fillStyle = i % 3 === 0 ? '#e0b661' : '#7ad6d0';
        ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
      }
      ctx.globalAlpha = 1;
      var mist = ctx.createLinearGradient(0, 360, 0, SC.VIEW_H);
      mist.addColorStop(0, SC.shade('#07080d', 0));
      mist.addColorStop(1, SC.shade('#07080d', 0.82));
      ctx.fillStyle = mist; ctx.fillRect(0, 360, SC.VIEW_W, SC.VIEW_H - 360);
    }
  };

  SC.Art = Art;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
