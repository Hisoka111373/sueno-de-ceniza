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
    alba: { top: '#2a2338', bottom: '#0b0910', far: '#3c3450', mid: '#554a68', glow: '#f0d98d', accent: '#d9b8ff' },
    aurora: { top: '#0f2230', bottom: '#06080f', far: '#173a47', mid: '#225465', glow: '#9fe6f0', accent: '#f0d98d' },
    templo: { top: '#141b2a', bottom: '#070a10', far: '#202a3c', mid: '#33405a', glow: '#e0b661', accent: '#7ad6d0' },
    fuego: { top: '#2a1712', bottom: '#0b0605', far: '#3a2118', mid: '#5c3324', glow: '#e0a35b', accent: '#ffb36b' },
    agua: { top: '#0c222b', bottom: '#040d12', far: '#123441', mid: '#1d4b5a', glow: '#58c7d6', accent: '#9fe6f0' },
    tierra: { top: '#1e1a13', bottom: '#080604', far: '#2b2418', mid: '#443827', glow: '#a7c08b', accent: '#d7c98e' },
    aire: { top: '#1b2b38', bottom: '#080f16', far: '#274257', mid: '#3b5f78', glow: '#a7c0d0', accent: '#e6f2ff' },
    pesadilla: { top: '#1a1128', bottom: '#05040a', far: '#2a183e', mid: '#432a5c', glow: '#c8a6ff', accent: '#ff8d81' }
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

      if (zone === 'santuario' || zone === 'templo') {
        // Grand temple: rose window, distant colonnade and hanging banners.
        var templeX = 640 - (cam.x * 0.06) % 1600;
        if (templeX < -400) templeX += 1600;
        var roseY = 150;
        var rose = ctx.createRadialGradient(templeX, roseY, 8, templeX, roseY, 150);
        rose.addColorStop(0, SC.shade(p.glow, 0.18));
        rose.addColorStop(0.5, SC.shade(p.accent, 0.06));
        rose.addColorStop(1, SC.shade(p.bottom, 0));
        ctx.fillStyle = rose;
        ctx.fillRect(templeX - 160, roseY - 160, 320, 320);
        ctx.strokeStyle = SC.shade(p.glow, 0.12);
        ctx.lineWidth = 2;
        for (i = 0; i < 8; i++) {
          var ra = (i / 8) * Math.PI * 2 + Math.sin(t * 0.1) * 0.02;
          ctx.beginPath();
          ctx.moveTo(templeX + Math.cos(ra) * 24, roseY + Math.sin(ra) * 24);
          ctx.lineTo(templeX + Math.cos(ra) * 82, roseY + Math.sin(ra) * 82);
          ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(templeX, roseY, 84, 0, 6.283); ctx.stroke();
        ctx.beginPath(); ctx.arc(templeX, roseY, 26, 0, 6.283); ctx.stroke();
        for (i = 0; i < 7; i++) {
          var colX = ((i * 230 - cam.x * 0.22) % 1610 + 1610) % 1610 - 120;
          ctx.fillStyle = SC.shade(p.far, 0.5);
          ctx.fillRect(colX, 190 - (i % 3) * 12, 34, 320);
          ctx.fillStyle = SC.shade(p.mid, 0.35);
          ctx.fillRect(colX - 8, 182 - (i % 3) * 12, 50, 10);
          ctx.fillRect(colX - 10, 498, 54, 12);
          ctx.fillStyle = SC.shade(p.accent, 0.06);
          ctx.fillRect(colX + 8, 220, 4, 250);
        }
        // Long banners swaying in the still air.
        for (i = 0; i < 5; i++) {
          var bx3 = ((i * 300 + 140 - cam.x * 0.32) % 1500 + 1500) % 1500 - 120;
          var sway = Math.sin(t * 0.5 + i) * 6;
          ctx.fillStyle = SC.shade(i % 2 ? '#6a3340' : '#324a5e', 0.45);
          ctx.beginPath();
          ctx.moveTo(bx3, 110);
          ctx.lineTo(bx3 + 42, 110);
          ctx.lineTo(bx3 + 36 + sway, 292);
          ctx.lineTo(bx3 + 22 + sway, 270);
          ctx.lineTo(bx3 + 8, 292);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = SC.shade(p.accent, 0.16);
          ctx.fillRect(bx3 + 8, 128, 26, 2);
        }
      } else if (zone === 'fuego') {
        // Volcanic horizon and molten cracks.
        layer(ctx, SC.VIEW_W, SC.VIEW_H, cam.x * 0.16, 350, 90, 62, '#241009', 0.9);
        var lava = ctx.createLinearGradient(0, SC.VIEW_H - 120, 0, SC.VIEW_H);
        lava.addColorStop(0, SC.shade('#ff8d4a', 0));
        lava.addColorStop(0.65, SC.shade('#ff8d4a', 0.10 + Math.sin(t * 1.8) * 0.04));
        lava.addColorStop(1, SC.shade('#ffb36b', 0.24));
        ctx.fillStyle = lava;
        ctx.fillRect(0, SC.VIEW_H - 120, SC.VIEW_W, 120);
        for (i = 0; i < 6; i++) {
          var lx2 = ((i * 210 - cam.x * 0.2 + t * 6) % 1300 + 1300) % 1300 - 120;
          ctx.strokeStyle = SC.shade('#ffb36b', 0.14 + Math.sin(t * 2 + i) * 0.05);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(lx2, 400);
          ctx.lineTo(lx2 + 18, 430);
          ctx.lineTo(lx2 + 6, 470);
          ctx.lineTo(lx2 + 30, 510);
          ctx.stroke();
        }
      } else if (zone === 'agua') {
        // Underwater ceiling glow and distant kelp.
        var surface = ctx.createLinearGradient(0, 0, 0, 170);
        surface.addColorStop(0, SC.shade('#9fe6f0', 0.14));
        surface.addColorStop(1, SC.shade('#9fe6f0', 0));
        ctx.fillStyle = surface; ctx.fillRect(0, 0, SC.VIEW_W, 170);
        for (i = 0; i < 9; i++) {
          var kx = ((i * 150 - cam.x * 0.18 + Math.sin(t * 0.4 + i) * 12) % 1240 + 1240) % 1240 - 80;
          var kh = 90 + (i % 4) * 55;
          ctx.strokeStyle = SC.shade('#4f8f78', 0.16);
          ctx.lineWidth = 5 + (i % 3) * 2;
          ctx.beginPath();
          ctx.moveTo(kx, SC.VIEW_H);
          ctx.quadraticCurveTo(kx + Math.sin(t * 0.8 + i) * 26, SC.VIEW_H - kh * 0.55, kx + Math.sin(t * 0.5 + i) * 34, SC.VIEW_H - kh);
          ctx.stroke();
        }
      } else if (zone === 'tierra') {
        // Buried roots and floating stone dust.
        for (i = 0; i < 12; i++) {
          var rx4 = ((i * 118 - cam.x * 0.24) % 1400 + 1400) % 1400 - 100;
          ctx.strokeStyle = SC.shade('#7a6549', 0.16);
          ctx.lineWidth = 3 + (i % 4) * 2;
          ctx.beginPath();
          ctx.moveTo(rx4, SC.VIEW_H);
          ctx.bezierCurveTo(rx4 + 20, SC.VIEW_H - 60, rx4 - 26, SC.VIEW_H - 130, rx4 + 10, SC.VIEW_H - 190 - (i % 5) * 16);
          ctx.stroke();
        }
        for (i = 0; i < 7; i++) {
          var crx = ((i * 230 + 90 - cam.x * 0.3) % 1500 + 1500) % 1500 - 120;
          var cry = 340 + (i % 4) * 38 + Math.sin(t * 0.4 + i) * 4;
          ctx.fillStyle = SC.shade('#a7c08b', 0.13);
          ctx.beginPath();
          ctx.moveTo(crx, cry); ctx.lineTo(crx + 13, cry - 34); ctx.lineTo(crx + 26, cry);
          ctx.closePath(); ctx.fill();
        }
      } else if (zone === 'aire') {
        // Cloud banks and distant floating islands.
        for (i = 0; i < 6; i++) {
          var cx2 = ((i * 250 - cam.x * 0.14 + t * 14) % 1600 + 1600) % 1600 - 160;
          var cy2 = 110 + (i % 4) * 86;
          ctx.fillStyle = SC.shade(p.far, 0.16);
          ctx.beginPath();
          ctx.ellipse(cx2, cy2, 120, 22, 0, 0, 6.283);
          ctx.fill();
        }
        for (i = 0; i < 4; i++) {
          var ix2 = ((i * 360 + 120 - cam.x * 0.26 + Math.sin(t * 0.2 + i) * 18) % 1600 + 1600) % 1600 - 180;
          var iy2 = 210 + (i % 3) * 70;
          ctx.fillStyle = SC.shade(p.mid, 0.28);
          ctx.beginPath();
          ctx.moveTo(ix2, iy2); ctx.lineTo(ix2 + 70, iy2 + 16); ctx.lineTo(ix2 + 56, iy2 + 30); ctx.lineTo(ix2 + 12, iy2 + 22);
          ctx.closePath(); ctx.fill();
        }
        for (i = 0; i < 5; i++) {
          var wx3 = ((i * 260 + t * 60 - cam.x * 0.5) % 1500 + 1500) % 1500 - 120;
          ctx.strokeStyle = SC.shade(p.accent, 0.06);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(wx3, 170 + i * 54, 28 + i * 9, 3.6, 5.5);
          ctx.stroke();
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
        var texSize = (SC.Textures && SC.Textures.size) || 128;
        var ox = ((s.x % texSize) + texSize) % texSize;
        var oy = ((s.y % texSize) + texSize) % texSize;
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
      } else if (zone === 'santuario' || zone === 'templo') {
        // Gold inlay along the top and a faint rune seam in the middle.
        ctx.fillStyle = SC.shade('#e0b661', 0.30);
        ctx.fillRect(x, y + 1, s.w, 1);
        for (k = 0; k < Math.min(10, Math.floor(s.w / 48)); k++) {
          var gx = x + 14 + k * 48 + hash(s.x * 0.03 + k) * 12;
          ctx.fillStyle = SC.shade('#e0b661', 0.10 + Math.sin(time * 1.6 + k) * 0.04);
          ctx.fillRect(Math.round(gx), y + 6, 3, 3);
        }
        ctx.strokeStyle = SC.shade('#7ad6d0', 0.10);
        ctx.beginPath();
        ctx.moveTo(x + 6, y + s.h * 0.45);
        ctx.lineTo(x + s.w - 6, y + s.h * 0.45);
        ctx.stroke();
      } else if (zone === 'fuego') {
        var ember = 0.16 + Math.sin(time * 2.6 + s.x * 0.02) * 0.06;
        ctx.fillStyle = SC.shade('#ffb36b', ember);
        ctx.fillRect(x, y + s.h - 2, s.w, 2);
        ctx.fillStyle = SC.shade('#e0a35b', ember * 0.6);
        for (k = 0; k < Math.min(6, Math.floor(s.w / 40)); k++) {
          ctx.fillRect(x + hash(s.x + k * 13) * s.w, y + s.h - 5, 2, 3);
        }
      } else if (zone === 'agua') {
        ctx.fillStyle = SC.shade('#9fe6f0', 0.10);
        ctx.fillRect(x, y, s.w, 2);
        ctx.strokeStyle = SC.shade('#58c7d6', 0.13);
        for (k = 0; k < Math.min(5, Math.floor(s.w / 50)); k++) {
          var wx4 = x + hash(s.x * 0.05 + k * 7) * s.w;
          ctx.beginPath();
          ctx.moveTo(wx4, y + 4);
          ctx.lineTo(wx4 - 2, y + 12 + hash(k * 3) * 14);
          ctx.stroke();
        }
      } else if (zone === 'tierra') {
        ctx.fillStyle = SC.shade('#a7c08b', 0.14);
        for (k = 0; k < Math.min(9, Math.floor(s.w / 34)); k++) {
          var tx2 = x + 3 + hash(s.x * 0.08 + k * 11) * Math.max(1, s.w - 6);
          ctx.fillRect(tx2, y - 1, 1 + hash(k * 5) * 3, 3 + hash(k * 7) * 5);
        }
        ctx.strokeStyle = SC.shade('#7a6549', 0.16);
        for (k = 0; k < Math.min(3, Math.floor(s.w / 90)); k++) {
          var rx5 = x + 20 + hash(s.x + k * 31) * Math.max(1, s.w - 40);
          ctx.beginPath();
          ctx.moveTo(rx5, y + s.h);
          ctx.quadraticCurveTo(rx5 + 8, y + s.h - 18, rx5 - 4, y + s.h - 34);
          ctx.stroke();
        }
      } else if (zone === 'aire') {
        ctx.strokeStyle = SC.shade('#e6f2ff', 0.12);
        ctx.lineWidth = 1;
        for (k = 0; k < Math.min(5, Math.floor(s.w / 44)); k++) {
          var wx5 = x + hash(k * 9 + s.x * 0.04) * s.w;
          var wy5 = y + 5 + k * 6;
          ctx.beginPath();
          ctx.moveTo(wx5, wy5);
          ctx.lineTo(wx5 + 14, wy5 - 2);
          ctx.stroke();
        }
      }
      // Shared bottom shadow gives every platform weight.
      var shadow = ctx.createLinearGradient(0, y + s.h - 12, 0, y + s.h);
      shadow.addColorStop(0, 'rgba(0,0,0,0)');
      shadow.addColorStop(1, 'rgba(0,0,0,0.35)');
      ctx.fillStyle = shadow;
      ctx.fillRect(x, y + s.h - 12, s.w, 12);
    },

    // Background architecture and props: pillars, statues, altars, crystals,
    // vents, kelp and the rest of the set dressing drawn behind the platforms.
    drawDecor: function (ctx, game, cam) {
      var room = game.room;
      var zone = room.zone;
      var time = game.time;
      var W = room.w * SC.TILE, H = room.h * SC.TILE;
      var floorY = (room.h - 2) * SC.TILE;
      var x, y, i;
      function onScreen(px, pad) { return px > -pad - 120 && px < SC.VIEW_W + pad + 120; }

      if (zone === 'santuario' || zone === 'templo' || room.id === 'santuario') {
        // Grand colonnade with braziers, banners, statues and a central altar.
        for (i = 0; i < 8; i++) {
          var colX = i * 12 * SC.TILE + 4 * SC.TILE;
          if (!onScreen(colX - cam.x, 60)) continue;
          var sx = Math.round(colX - cam.x);
          var top = 3 * SC.TILE;
          ctx.fillStyle = '#2b3140';
          ctx.fillRect(sx, top, 26, floorY - top);
          ctx.fillStyle = '#3d465a';
          ctx.fillRect(sx + 4, top, 6, floorY - top);
          ctx.fillStyle = '#1a1f2b';
          ctx.fillRect(sx + 19, top, 7, floorY - top);
          ctx.fillStyle = '#4d586e';
          ctx.fillRect(sx - 6, top - 10, 38, 10);
          ctx.fillRect(sx - 8, floorY - 8, 42, 8);
          ctx.fillStyle = SC.shade('#e0b661', 0.20);
          ctx.fillRect(sx - 4, top - 8, 34, 2);
          // Capital scroll.
          ctx.strokeStyle = '#5d6a82';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx + 13, top + 6, 8, Math.PI, 0);
          ctx.stroke();
          // Hanging banner between columns.
          if (i < 7) {
            var banX = sx + 42;
            var sway = Math.sin(time * 0.7 + i) * 4;
            ctx.fillStyle = i % 2 ? 'rgba(98,52,64,0.55)' : 'rgba(46,70,92,0.55)';
            ctx.beginPath();
            ctx.moveTo(banX, top + 18);
            ctx.lineTo(banX + 34, top + 18);
            ctx.lineTo(banX + 30 + sway, top + 122);
            ctx.lineTo(banX + 17 + sway, top + 106);
            ctx.lineTo(banX + 4, top + 122);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = SC.shade('#e0b661', 0.18);
            ctx.fillRect(banX + 6, top + 30, 22, 2);
            ctx.beginPath(); ctx.arc(banX + 17, top + 58, 7, 0, 6.283); ctx.fill();
          }
        }
        // Statues flanking the altar.
        [10, 34, 58, 82].forEach(function (tile) {
          var px = tile * SC.TILE;
          if (!onScreen(px - cam.x, 40)) return;
          var sx2 = Math.round(px - cam.x);
          ctx.fillStyle = '#252b37';
          ctx.beginPath();
          ctx.ellipse(sx2 + 14, floorY - 4, 14, 5, 0, 0, 6.283); ctx.fill();
          ctx.fillStyle = '#343c4d';
          ctx.fillRect(sx2 + 5, floorY - 40, 18, 36);
          ctx.beginPath(); ctx.arc(sx2 + 14, floorY - 46, 8, 0, 6.283); ctx.fill();
          ctx.fillStyle = '#202630';
          ctx.beginPath();
          ctx.moveTo(sx2 + 6, floorY - 52); ctx.lineTo(sx2 + 10, floorY - 62); ctx.lineTo(sx2 + 18, floorY - 62); ctx.lineTo(sx2 + 22, floorY - 52);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = SC.shade('#7ad6d0', 0.18);
          ctx.fillRect(sx2 + 12, floorY - 47, 4, 2);
        });
        // Altar at the heart of the temple.
        var altarX = 46 * SC.TILE;
        if (onScreen(altarX - cam.x, 90)) {
          var ax = Math.round(altarX - cam.x);
          ctx.fillStyle = '#232936';
          ctx.fillRect(ax - 34, floorY - 12, 68, 12);
          ctx.fillStyle = '#3a4356';
          ctx.fillRect(ax - 26, floorY - 26, 52, 14);
          ctx.fillStyle = '#e0b661';
          ctx.globalAlpha = 0.35 + Math.sin(time * 1.8) * 0.08;
          ctx.fillRect(ax - 20, floorY - 24, 40, 2);
          ctx.globalAlpha = 1;
          var candle = ctx.createRadialGradient(ax, floorY - 40, 2, ax, floorY - 40, 46);
          candle.addColorStop(0, 'rgba(255,220,140,0.30)');
          candle.addColorStop(1, 'rgba(255,220,140,0)');
          ctx.fillStyle = candle;
          ctx.fillRect(ax - 48, floorY - 88, 96, 96);
          ctx.fillStyle = '#ffd27a';
          ctx.beginPath(); ctx.ellipse(ax, floorY - 38 + Math.sin(time * 8) * 2, 3, 7, 0, 0, 6.283); ctx.fill();
          ctx.fillStyle = '#fff2c0';
          ctx.beginPath(); ctx.ellipse(ax, floorY - 37 + Math.sin(time * 7) * 1.5, 1.5, 4, 0, 0, 6.283); ctx.fill();
        }
        // Pews and candles in the nave.
        [18, 26, 66, 74].forEach(function (tile, idx) {
          var px2 = tile * SC.TILE;
          if (!onScreen(px2 - cam.x, 40)) return;
          var bx = Math.round(px2 - cam.x);
          ctx.fillStyle = '#332a24';
          ctx.fillRect(bx, floorY - 10, 34, 5);
          ctx.fillRect(bx + 4, floorY - 5, 4, 5);
          ctx.fillRect(bx + 26, floorY - 5, 4, 5);
          ctx.fillStyle = SC.shade('#e0b661', 0.22);
          ctx.fillRect(bx + 2, floorY - 11, 30, 1);
          var flame = 0.5 + Math.sin(time * 6 + idx) * 0.2;
          ctx.fillStyle = 'rgba(255,210,122,' + flame + ')';
          ctx.fillRect(bx + 16, floorY - 20, 2, 5);
        });
      } else if (zone === 'fuego') {
        // Obsidian pillars, vents and falling magma.
        for (i = 0; i < 14; i++) {
          var fx = ((i * 187 - cam.x * 0.9) % (W + 200) + W + 200) % (W + 200);
          if (!onScreen(fx - cam.x, 80)) continue;
          var fxs = Math.round(fx - cam.x);
          var tall = 30 + hash(i * 3.1) * 90;
          ctx.fillStyle = '#1b0e0a';
          ctx.beginPath();
          ctx.moveTo(fxs, floorY);
          ctx.lineTo(fxs + 10, floorY - tall);
          ctx.lineTo(fxs + 24, floorY);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = SC.shade('#ff8d4a', 0.20 + Math.sin(time * 3 + i) * 0.05);
          ctx.fillRect(fxs + 8, floorY - tall + 8, 2, tall - 12);
        }
        for (i = 0; i < 6; i++) {
          var vx3 = ((i * 360 + 120 - cam.x) % (W + 120) + W + 120) % (W + 120);
          if (!onScreen(vx3 - cam.x, 60)) continue;
          var vxs = Math.round(vx3 - cam.x);
          ctx.fillStyle = '#120a08';
          ctx.fillRect(vxs, floorY - 8, 40, 8);
          var glow = ctx.createRadialGradient(vxs + 20, floorY - 18, 2, vxs + 20, floorY - 18, 54);
          glow.addColorStop(0, 'rgba(255,170,90,0.30)');
          glow.addColorStop(1, 'rgba(255,170,90,0)');
          ctx.fillStyle = glow;
          ctx.fillRect(vxs - 34, floorY - 72, 108, 72);
          ctx.fillStyle = SC.shade('#ffb36b', 0.5 + Math.sin(time * 9 + i) * 0.2);
          ctx.beginPath(); ctx.ellipse(vxs + 20, floorY - 16 + Math.sin(time * 7 + i) * 3, 9, 16, 0, 0, 6.283); ctx.fill();
        }
      } else if (zone === 'agua') {
        // Coral, pipes and waterfalls.
        for (i = 0; i < 10; i++) {
          var ax2 = ((i * 210 + 80 - cam.x) % (W + 160) + W + 160) % (W + 160);
          if (!onScreen(ax2 - cam.x, 60)) continue;
          var axs = Math.round(ax2 - cam.x);
          ctx.strokeStyle = SC.shade(i % 2 ? '#4f8f78' : '#58c7d6', 0.22);
          ctx.lineWidth = 3;
          for (var c = -1; c <= 1; c++) {
            ctx.beginPath();
            ctx.moveTo(axs + c * 8, floorY);
            ctx.quadraticCurveTo(axs + c * 16, floorY - 26, axs + c * 8 + Math.sin(time + i + c) * 6, floorY - 42);
            ctx.stroke();
          }
        }
        for (i = 0; i < 4; i++) {
          var wfx = ((i * 420 + 260 - cam.x) % (W + 200) + W + 200) % (W + 200);
          if (!onScreen(wfx - cam.x, 60)) continue;
          var wfxs = Math.round(wfx - cam.x);
          var wfall = ctx.createLinearGradient(wfxs, 0, wfxs + 30, 0);
          wfall.addColorStop(0, 'rgba(160,230,242,0)');
          wfall.addColorStop(0.5, 'rgba(160,230,242,0.16)');
          wfall.addColorStop(1, 'rgba(160,230,242,0)');
          ctx.fillStyle = wfall;
          ctx.fillRect(wfxs, 0, 30, floorY);
          for (var d2 = 0; d2 < 12; d2++) {
            ctx.fillStyle = 'rgba(200,240,250,0.20)';
            ctx.fillRect(wfxs + 4 + (d2 * 7) % 22, (time * 90 + d2 * 67) % floorY, 2, 10);
          }
        }
      } else if (zone === 'tierra') {
        // Crystal clusters and hanging roots.
        for (i = 0; i < 16; i++) {
          var tx3 = ((i * 173 + 60 - cam.x) % (W + 160) + W + 160) % (W + 160);
          if (!onScreen(tx3 - cam.x, 60)) continue;
          var txs = Math.round(tx3 - cam.x);
          var ch = 16 + hash(i * 5.7) * 34;
          ctx.fillStyle = SC.shade(i % 3 ? '#7fa88a' : '#a7c08b', 0.22);
          ctx.beginPath();
          ctx.moveTo(txs, floorY);
          ctx.lineTo(txs + 8, floorY - ch);
          ctx.lineTo(txs + 16, floorY);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = SC.shade('#e6f2d8', 0.16);
          ctx.fillRect(txs + 7, floorY - ch + 6, 2, ch - 8);
        }
        for (i = 0; i < 12; i++) {
          var rx6 = ((i * 240 + 30 - cam.x) % (W + 100) + W + 100) % (W + 100);
          if (!onScreen(rx6 - cam.x, 40)) continue;
          var rxs = Math.round(rx6 - cam.x);
          ctx.strokeStyle = SC.shade('#7a6549', 0.30);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(rxs, 0);
          ctx.bezierCurveTo(rxs + 10, 40, rxs - 8, 70, rxs + 4, 118 + (i % 4) * 20);
          ctx.stroke();
        }
      } else if (zone === 'aire') {
        // Wind chimes and floating stones.
        for (i = 0; i < 9; i++) {
          var ax3 = ((i * 233 + 70 - cam.x) % (W + 140) + W + 140) % (W + 140);
          if (!onScreen(ax3 - cam.x, 50)) continue;
          var axs2 = Math.round(ax3 - cam.x);
          var chY = 40 + (i % 5) * 38;
          ctx.strokeStyle = 'rgba(200,220,235,0.22)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(axs2, chY); ctx.lineTo(axs2, chY + 34); ctx.stroke();
          var swing = Math.sin(time * 1.4 + i) * 6;
          ctx.fillStyle = 'rgba(220,235,245,0.30)';
          ctx.fillRect(axs2 + swing - 2, chY + 34, 4, 12);
          ctx.fillRect(axs2 + swing - 5, chY + 50, 10, 6);
        }
        for (i = 0; i < 7; i++) {
          var fx2 = ((i * 310 + 150 - cam.x * 0.7) % (W + 160) + W + 160) % (W + 160);
          if (!onScreen(fx2 - cam.x, 70)) continue;
          var fxs2 = Math.round(fx2 - cam.x);
          var fy2 = 120 + (i % 4) * 74 + Math.sin(time * 0.5 + i) * 8;
          ctx.fillStyle = 'rgba(60,83,104,0.24)';
          ctx.beginPath();
          ctx.moveTo(fxs2, fy2);
          ctx.lineTo(fxs2 + 52, fy2 + 10);
          ctx.lineTo(fxs2 + 38, fy2 + 22);
          ctx.lineTo(fxs2 + 6, fy2 + 16);
          ctx.closePath(); ctx.fill();
        }
      } else {
        // Generic chains and cobwebs for the older rooms.
        for (i = 0; i < 8; i++) {
          var cx3 = ((i * 260 + 90 - cam.x) % (W + 120) + W + 120) % (W + 120);
          if (!onScreen(cx3 - cam.x, 30)) continue;
          var cxs = Math.round(cx3 - cam.x);
          ctx.strokeStyle = 'rgba(120,128,140,0.14)';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cxs, 0); ctx.lineTo(cxs + 3, 60 + (i % 4) * 24); ctx.stroke();
          ctx.beginPath(); ctx.arc(cxs + 4, 64 + (i % 4) * 24, 6, 0, 6.283); ctx.stroke();
        }
      }
    },

    // Foreground props: banners, vines, embers and light bloom that should sit
    // on top of the platforms but behind the player and enemies.
    drawDecorFront: function (ctx, game, cam) {
      var room = game.room;
      var time = game.time;
      var zone = room.zone;
      var i;
      var floorY = (room.h - 2) * SC.TILE;

      if (zone === 'santuario' || zone === 'templo' || room.id === 'santuario') {
        // Hanging roots and floating candle-light around the nave.
        for (i = 0; i < 10; i++) {
          var vx = ((i * 173 - cam.x + Math.sin(time * 0.5 + i) * 8) % (room.w * SC.TILE) + room.w * SC.TILE) % (room.w * SC.TILE);
          if (vx - cam.x < -40 || vx - cam.x > SC.VIEW_W + 40) continue;
          var vxs = Math.round(vx - cam.x);
          ctx.strokeStyle = 'rgba(111,155,120,0.16)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(vxs, 0);
          ctx.quadraticCurveTo(vxs + 6, 30, vxs - 2, 52 + (i % 5) * 18);
          ctx.stroke();
          ctx.fillStyle = 'rgba(143,193,154,0.14)';
          ctx.beginPath(); ctx.arc(vxs - 2, 54 + (i % 5) * 18, 3, 0, 6.283); ctx.fill();
        }
      } else if (zone === 'verde' || zone === 'secreto') {
        // Foreground fronds.
        for (i = 0; i < 12; i++) {
          var lx2 = ((i * 157 - cam.x + Math.sin(time * 0.8 + i) * 12) % (room.w * SC.TILE) + room.w * SC.TILE) % (room.w * SC.TILE);
          if (lx2 - cam.x < -30 || lx2 - cam.x > SC.VIEW_W + 30) continue;
          var lxs = Math.round(lx2 - cam.x);
          var ly2 = floorY - 30 - (i % 4) * 14;
          ctx.fillStyle = 'rgba(60,92,68,0.30)';
          ctx.beginPath();
          ctx.ellipse(lxs, ly2, 16, 4, Math.sin(time + i) * 0.3, 0, 6.283);
          ctx.fill();
        }
      } else if (zone === 'fuego') {
        // Floating sparks read as foreground depth.
        for (i = 0; i < 16; i++) {
          var ex3 = ((i * 137 + time * (20 + i % 5) - cam.x) % (SC.VIEW_W + 80) + SC.VIEW_W + 80) % (SC.VIEW_W + 80);
          var ey3 = SC.VIEW_H - ((time * (30 + (i % 6) * 18) + i * 37) % SC.VIEW_H);
          ctx.fillStyle = 'rgba(255,190,110,' + (0.25 + (i % 3) * 0.12) + ')';
          ctx.fillRect(ex3, ey3, 2, 3);
        }
      } else if (zone === 'aire') {
        ctx.strokeStyle = 'rgba(230,242,255,0.06)';
        ctx.lineWidth = 1;
        for (i = 0; i < 8; i++) {
          var wy3 = 60 + i * 58 + Math.sin(time * 0.6 + i) * 10;
          ctx.beginPath();
          ctx.moveTo(-20, wy3);
          ctx.bezierCurveTo(180, wy3 - 22, 620, wy3 + 26, SC.VIEW_W + 20, wy3 - 8);
          ctx.stroke();
        }
      } else if (zone === 'agua') {
        // Foreground bubbles and light shafts.
        for (i = 0; i < 14; i++) {
          var bx4 = ((i * 191 + Math.sin(time * 0.4 + i) * 16 - cam.x) % (SC.VIEW_W + 60) + SC.VIEW_W + 60) % (SC.VIEW_W + 60);
          var by4 = SC.VIEW_H - ((time * (20 + i % 4) + i * 53) % SC.VIEW_H);
          ctx.strokeStyle = 'rgba(180,240,250,0.16)';
          ctx.beginPath(); ctx.arc(bx4, by4, 2 + (i % 4) * 2, 0, 6.283); ctx.stroke();
        }
      }

      // Soft light bloom over braziers / lava / crystals.
      var bloomColor = zone === 'fuego' ? '#ff9d5a' : zone === 'agua' ? '#7ad6e0' :
        zone === 'tierra' ? '#a7c08b' : zone === 'aire' ? '#cfe6ff' : '#e0b661';
      var bloom = ctx.createRadialGradient(SC.VIEW_W / 2, SC.VIEW_H - 40, 30, SC.VIEW_W / 2, SC.VIEW_H - 40, 360);
      bloom.addColorStop(0, SC.shade(bloomColor, 0.03));
      bloom.addColorStop(1, SC.shade(bloomColor, 0));
      ctx.fillStyle = bloom;
      ctx.fillRect(0, SC.VIEW_H - 320, SC.VIEW_W, 320);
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
