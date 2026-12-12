(function (SC) {
  'use strict';

  // Capa de presentación: haces de luz, luces dinámicas aditivas, viñeta,
  // grano de película, tinte por zona y avisos de estado del jugador.
  // Todo se dibuja con primitivas de canvas, sin imágenes externas.
  var FX = { enabled: true };

  var ZONE_LOOK = {
    santuario: { grade: '#16263a', ray: '#e0b661', motes: '#7ad6d0', rays: 1, grain: 0.030 },
    templo: { grade: '#182337', ray: '#e0b661', motes: '#7ad6d0', rays: 1, grain: 0.030 },
    verde: { grade: '#122a24', ray: '#b8e0a8', motes: '#8fc19a', rays: 1, grain: 0.022 },
    fuente: { grade: '#0e2833', ray: '#8fdbe8', motes: '#58c7d6', rays: 1, grain: 0.020 },
    cruce: { grade: '#1a1f2c', ray: '#a493d8', motes: '#a493d8', rays: 0, grain: 0.024 },
    niebla: { grade: '#1e1d2b', ray: '#b0b6c4', motes: '#b0b6c4', rays: 0, grain: 0.034 },
    cripta: { grade: '#1b1727', ray: '#a493d8', motes: '#9b8bc4', rays: 1, grain: 0.032 },
    minas: { grade: '#2a1f1a', ray: '#e0b661', motes: '#e0a35b', rays: 1, grain: 0.026 },
    cima: { grade: '#182433', ray: '#cdd9e8', motes: '#b7ccdd', rays: 1, grain: 0.018 },
    archivo: { grade: '#26201a', ray: '#d7c98e', motes: '#c8b389', rays: 1, grain: 0.030 },
    fortaleza: { grade: '#1f1c2a', ray: '#8b6fc4', motes: '#a493d8', rays: 0, grain: 0.028 },
    trono: { grade: '#241a36', ray: '#b58fe0', motes: '#d9b8ff', rays: 1, grain: 0.028 },
    camaras: { grade: '#1c1530', ray: '#8b6fc4', motes: '#e5caf7', rays: 1, grain: 0.030 },
    secreto: { grade: '#14222c', ray: '#7ad6d0', motes: '#7ad6d0', rays: 1, grain: 0.024 },
    alba: { grade: '#2c2438', ray: '#f0d98d', motes: '#f7e7b0', rays: 1, grain: 0.020 },
    aurora: { grade: '#1c2438', ray: '#9fe6f0', motes: '#d9b8ff', rays: 1, grain: 0.018 },
    fuego: { grade: '#31170f', ray: '#ff9d5a', motes: '#ffb36b', rays: 1, grain: 0.034 },
    agua: { grade: '#0b2430', ray: '#8fdbe8', motes: '#58c7d6', rays: 1, grain: 0.018 },
    tierra: { grade: '#241d12', ray: '#c8b389', motes: '#a7c08b', rays: 1, grain: 0.028 },
    aire: { grade: '#1a2c3b', ray: '#cfe6ff', motes: '#a7c0d0', rays: 1, grain: 0.016 },
    pesadilla: { grade: '#1a102a', ray: '#c8a6ff', motes: '#b48cff', rays: 0, grain: 0.040 },
    senisa: { grade: '#2a1a3a', ray: '#ffe9a8', motes: '#f0b8d8', rays: 1, grain: 0.030 },
    aldea: { grade: '#2a1c16', ray: '#ffcf7a', motes: '#ffe0a0', rays: 1, grain: 0.022 },
    ecos: { grade: '#1a2438', ray: '#cfe6ff', motes: '#ffe9a8', rays: 1, grain: 0.012 }
  };

  var ZONE_NAMES = {
    santuario: 'SANTUARIO', verde: 'RAÍCES', fuente: 'ALJIBE', cruce: 'NUDO',
    niebla: 'VELO', cripta: 'OSARIO', minas: 'GALERÍA', cima: 'PUENTE',
    archivo: 'ARCHIVO', fortaleza: 'MURALLAS', trono: 'TRONO', camaras: 'CÁMARAS',
    secreto: 'SECRETO', alba: 'ALBA', aurora: 'AURORA ROTA', fuego: 'CALDERA',
    agua: 'MAREA', tierra: 'RAÍZ', aire: 'VIENTO', pesadilla: 'PESADILLA', senisa: 'SUEÑO DE SENISA', aldea: 'ALDEA', ecos: 'ECOS DE OTRO SUEÑO'
  };

  function look(zone) { return ZONE_LOOK[zone] || ZONE_LOOK.santuario; }

  function hash(n) {
    var v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  function glow(ctx, x, y, r, color, alpha) {
    if (r <= 0 || alpha <= 0) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, SC.shade(color, alpha));
    g.addColorStop(0.45, SC.shade(color, alpha * 0.42));
    g.addColorStop(1, SC.shade(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Haces de luz lejanos detrás de las plataformas. Aportan profundidad sin
  // tocar el fondo procedural de cada bioma.
  FX.drawBack = function (ctx, game, cam) {
    if (!FX.enabled || !game.room) return;
    var room = game.room;
    var z = look(room.zone);
    var t = game.time;
    if (z.rays) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var shafts = room.zone === 'aurora' || room.zone === 'alba' ? 5 : 3;
      for (var i = 0; i < shafts; i++) {
        var baseX = (hash(i * 4.7 + (room.mapX || 0) * 13) * room.w * SC.TILE - cam.x * 0.55) % (SC.VIEW_W + 320) - 160;
        var sway = Math.sin(t * 0.25 + i * 1.7) * 42;
        var w = 54 + hash(i * 9.1) * 70;
        ctx.fillStyle = SC.shade(z.ray, 0.022 + hash(i * 2.3) * 0.022);
        ctx.beginPath();
        ctx.moveTo(baseX + sway, -20);
        ctx.lineTo(baseX + sway + w, -20);
        ctx.lineTo(baseX + sway + w * 2.1 + 70, SC.VIEW_H);
        ctx.lineTo(baseX + sway + w * 0.3 - 70, SC.VIEW_H);
        ctx.closePath();
        ctx.fill();
      }
      if (room.zone === 'aurora') {
        // Cintas de aurora bordeando el techo de la cripta.
        for (var a = 0; a < 3; a++) {
          var ay = 40 + a * 34 + Math.sin(t * 0.6 + a) * 16;
          var grad = ctx.createLinearGradient(0, ay, SC.VIEW_W, ay + 30);
          grad.addColorStop(0, 'rgba(120,240,210,0)');
          grad.addColorStop(0.3, 'rgba(120,240,210,0.10)');
          grad.addColorStop(0.55, 'rgba(190,150,255,0.13)');
          grad.addColorStop(0.8, 'rgba(255,220,150,0.08)');
          grad.addColorStop(1, 'rgba(255,220,150,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, ay);
          for (var sx = 0; sx <= SC.VIEW_W; sx += 32) {
            ctx.lineTo(sx, ay + Math.sin(sx * 0.008 + t * 0.7 + a) * 12);
          }
          ctx.lineTo(SC.VIEW_W, ay + 34);
          for (var sx2 = SC.VIEW_W; sx2 >= 0; sx2 -= 32) {
            ctx.lineTo(sx2, ay + 34 + Math.sin(sx2 * 0.006 - t * 0.5 + a) * 10);
          }
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }
    // Polvo de luz suspendido: pocas motas, muy tenues.
    if (z.motes) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var m = 0; m < 16; m++) {
        var mx = (hash(m * 7.3 + (room.mapX || 0)) * SC.VIEW_W + t * (3 + hash(m) * 5) + cam.x * 0.08) % SC.VIEW_W;
        var my = (hash(m * 3.9 + (room.mapY || 0)) * SC.VIEW_H + Math.sin(t * 0.5 + m) * 18) % SC.VIEW_H;
        ctx.fillStyle = SC.shade(z.motes, 0.05 + hash(m * 1.7) * 0.06);
        ctx.fillRect(mx, my, 2, 2);
      }
      ctx.restore();
    }
  };

  // Luces aditivas delante de la escena: alma del jugador, antorchas, botín,
  // proyectiles y telegrafías enemigas.
  FX.drawWorld = function (ctx, game, cam) {
    if (!FX.enabled || !game.room) return;
    var room = game.room;
    var p = game.player;
    var t = game.time;
    var lights = [];

    function push(x, y, r, color, a) {
      if (lights.length > 48) return;
      if (x < cam.x - r || x > cam.x + SC.VIEW_W + r || y < cam.y - r || y > cam.y + SC.VIEW_H + r) return;
      lights.push({ x: x - cam.x, y: y - cam.y, r: r, color: color, a: a });
    }

    if (p && !p.dead) {
      var pulse = 1 + Math.sin(t * 3.2) * 0.06;
      push(p.x + p.w / 2, p.y + p.h / 2, (104 + p.soul * 0.22) * pulse, SC.PAL.pale, 0.13);
      if (p.spellShieldT > 0) push(p.x + p.w / 2, p.y + p.h / 2, 78, SC.PAL.violet, 0.18);
    }
    for (var i = 0; i < room.benches.length; i++) {
      var b = room.benches[i];
      push(b.x + 24, b.y - 12, 84, SC.PAL.gold, 0.12 + Math.sin(t * 2 + i) * 0.025);
    }
    for (i = 0; i < game.pickups.length; i++) {
      var pk = game.pickups[i];
      var pc = pk.type === 'geo' ? SC.PAL.gold : pk.type.indexOf('charm') === 0 ? SC.PAL.violet : SC.PAL.pale;
      push(pk.x + 8, pk.y - 4, 38, pc, 0.14 + Math.sin(t * 4 + i) * 0.04);
    }
    for (i = 0; i < game.projectiles.length; i++) {
      var pr = game.projectiles[i];
      var prc = pr.color || (pr.type === 'acid' ? '#9bcf87' : pr.type === 'shock' ? '#e0b661' : pr.type === 'fire' ? '#ff9d5a' : '#b48cff');
      if (i < 14) push(pr.x + pr.w / 2, pr.y + pr.h / 2, pr.type === 'shock' || pr.type === 'fire' ? 52 : 30, prc, 0.20);
    }
    for (i = 0; i < game.enemies.length; i++) {
      var en = game.enemies[i];
      if (en.dead) continue;
      if (en.telegraph > 0 || en.windup > 0 || en.chargeT > 0 || en.specialT > 0) {
        push(en.x + en.w / 2, en.y + en.h / 2, 46, en.enraged ? '#ff8d81' : '#ffd27a', 0.16);
      } else if (en.elite) {
        push(en.x + en.w / 2, en.y + en.h / 2, 40, '#e5caf7', 0.10 + Math.sin(t * 3 + i) * 0.03);
      }
    }
    for (i = 0; i < game.bosses.length; i++) {
      var bo = game.bosses[i];
      if (bo.dead || bo.hidden) continue;
      var bc = bo.def && bo.def.eye ? bo.def.eye : '#d9b8ff';
      push(bo.x + bo.w / 2, bo.y + bo.h / 2, 96, bc, 0.16 + Math.sin(t * 2.4) * 0.03);
    }
    for (i = 0; i < room.hazards.length; i++) {
      if (room.element === 'fire') {
        var hz = room.hazards[i];
        push(hz.x + hz.w / 2, hz.y + hz.h / 2, hz.w * 0.55, '#ff9d5a', 0.08);
      }
    }
    if (room.zone === 'aurora' || room.zone === 'alba' || room.zone === 'secreto') {
      // Cristales y velas fijas repartidos por la sala.
      var count = room.zone === 'aurora' ? 7 : 4;
      for (i = 0; i < count; i++) {
        var cx = hash(room.mapX * 31 + i * 8.7) * room.w * SC.TILE;
        var cy = 80 + hash(room.mapY * 17 + i * 5.3) * (room.h - 8) * SC.TILE;
        push(cx, cy, 54, room.zone === 'aurora' ? '#9fe6f0' : '#f0d98d', 0.07 + Math.sin(t * 1.4 + i) * 0.02);
      }
    }

    if (!lights.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < lights.length; i++) {
      var l = lights[i];
      glow(ctx, l.x, l.y, l.r, l.color, l.a);
    }
    ctx.restore();
  };

  // Efectos de pantalla completos. Se dibujan antes de la interfaz para que
  // el HUD permanezca nítido.
  FX.drawScreen = function (ctx, game) {
    if (!FX.enabled || !game.room) return;
    var p = game.player;
    var z = look(game.room.zone);
    var t = game.time;
    var W = SC.VIEW_W, H = SC.VIEW_H;

    // Tinte de zona muy suave.
    ctx.save();
    ctx.globalAlpha = 0.10;
    ctx.fillStyle = z.grade;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Viñeta dinámica.
    ctx.save();
    var vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, H * 0.88);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.72, 'rgba(2,4,8,0.22)');
    vg.addColorStop(1, 'rgba(1,2,5,0.62)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Grano de película.
    ctx.save();
    ctx.globalAlpha = z.grain * 0.7;
    var gseed = Math.floor(t * 10) * 64;   // el grano cambia 10 veces por segundo, no en cada cuadro
    for (var g = 0; g < 48; g++) {
      var gx = hash(gseed + g) * W, gy = hash(gseed + g + 500) * H;
      ctx.fillStyle = g % 3 === 0 ? '#ffffff' : '#000000';
      ctx.fillRect(gx, gy, 1 + (g % 2), 1);
    }
    ctx.restore();

    if (!p) return;

    // Latido rojo con poca vida.
    if (p.health > 0 && p.health <= 2 && !p.dead) {
      var beat = 0.5 + 0.5 * Math.sin(t * (5.2 - p.health));
      var hg = ctx.createRadialGradient(W / 2, H / 2, H * 0.24, W / 2, H / 2, H * 0.8);
      hg.addColorStop(0, 'rgba(120,10,16,0)');
      hg.addColorStop(1, 'rgba(150,14,22,' + (0.10 + beat * 0.16) + ')');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, W, H);
    }

    // Destello al recibir daño.
    if (p.hurtT > 0) {
      ctx.save();
      ctx.globalAlpha = SC.clamp(p.hurtT * 0.9, 0, 0.30);
      ctx.fillStyle = '#d15b63';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    var px = p.x - game.camera.x + p.w / 2;
    var py = p.y - game.camera.y + p.h / 2;

    // Líneas de velocidad al esprintar.
    if (p.dashT > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = SC.shade(SC.PAL.pale, 0.24);
      ctx.lineWidth = 1;
      for (var d = 0; d < 10; d++) {
        var ang = (d / 10) * Math.PI * 2 + t * 3;
        var r0 = 22 + (d % 3) * 7, r1 = r0 + 26 + (d % 4) * 9;
        ctx.beginPath();
        ctx.moveTo(px + Math.cos(ang) * r0, py + Math.sin(ang) * r0);
        ctx.lineTo(px + Math.cos(ang) * r1, py + Math.sin(ang) * r1);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Aro del escudo de alma.
    if (p.spellShieldT > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = SC.shade(SC.PAL.violet, 0.25 + Math.sin(t * 7) * 0.08);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 26 + Math.sin(t * 5) * 2, 0, 6.283);
      ctx.stroke();
      ctx.restore();
    }
  };

  // Cartel de entrada a la sala, con el nombre de la zona y un filete.
  FX.drawRoomBanner = function (ctx, game) {
    if (!game.room) return;
    var age = game.time - (game.roomEnterT || 0);
    if (age < 0 || age > 3.4) return;
    var fade = age < 0.35 ? age / 0.35 : age > 2.7 ? SC.clamp((3.4 - age) / 0.7, 0, 1) : 1;
    var room = game.room;
    var zoneName = ZONE_NAMES[room.zone] || room.zone.toUpperCase();
    var y = 132;
    ctx.save();
    ctx.globalAlpha = fade * 0.92;
    var g = ctx.createLinearGradient(SC.VIEW_W / 2 - 230, 0, SC.VIEW_W / 2 + 230, 0);
    g.addColorStop(0, 'rgba(6,9,14,0)');
    g.addColorStop(0.5, 'rgba(6,9,14,0.82)');
    g.addColorStop(1, 'rgba(6,9,14,0)');
    ctx.fillStyle = g;
    ctx.fillRect(SC.VIEW_W / 2 - 230, y - 24, 460, 52);
    ctx.strokeStyle = SC.shade(look(room.zone).ray, 0.5);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(SC.VIEW_W / 2 - 190, y + 17);
    ctx.lineTo(SC.VIEW_W / 2 + 190, y + 17);
    ctx.stroke();
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = SC.shade(look(room.zone).ray, 0.85);
    ctx.fillText(zoneName, SC.VIEW_W / 2, y - 8);
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#e8e2d0';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 8;
    ctx.fillText(room.name.toUpperCase(), SC.VIEW_W / 2, y + 4);
    ctx.restore();
  };

  FX.zoneName = function (zone) { return ZONE_NAMES[zone] || zone.toUpperCase(); };
  FX.look = look;

  SC.FX = FX;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
