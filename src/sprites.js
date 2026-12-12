// Personajes, enemigos, jefes, proyectiles y objetos recogibles, con sus animaciones.
(function (SC) {
  'use strict';

  var G = SC.Gfx;
  var TAU = G.TAU;
  var E = SC.Entities;

  // Los enemigos usan su propio reloj para que la animación no dependa de la lógica.
  function clock(o) { return o.age || 0; }

  function eye(ctx, x, y, rx, ry, color, glow) {
    G.glow(ctx, x, y, (glow || 3) * rx, color, 0.7);
    G.ellipse(ctx, x, y, rx, ry, color);
    G.ellipse(ctx, x + rx * 0.25, y - ry * 0.25, rx * 0.4, ry * 0.4, '#ffffff');
  }

  function shadow(ctx, w, y) {
    G.ellipse(ctx, 0, y, w, 3.2, 'rgba(0,0,0,0.35)');
  }

  // ---------- Armas ----------

  var CLASS = {
    'Cuerpo a cuerpo': 'nail', 'Cuchillo': 'dagger', 'Espada': 'sword', 'Hacha': 'axe', 'Lanza': 'spear',
    'Arco': 'bow', 'Magia': 'staff', 'Martillo': 'hammer', 'Hoz': 'sickle', 'Puño': 'fist', 'Látigo': 'whip',
    'Arrojadiza': 'dagger', 'Escudo': 'shield', 'Garra': 'claw', 'Especial': 'saw'
  };

  // Dibuja el arma con la empuñadura en (0,0) apuntando hacia +x.
  function weaponShape(ctx, w, t, whipReach) {
    var c = w.color || '#e6e0cc', type = CLASS[w.cls] || 'nail', i;
    var steel = SC.mix(c, '#ffffff', 0.45), wood = '#6a4c38';
    // Contorno suave y gema propia para distinguir cada arma.
    if (type !== 'whip' && type !== 'fist' && type !== 'claw') G.line(ctx, [0, 0, type === 'spear' ? 40 : 17, 0], 'rgba(8,10,16,0.5)', 5);
    switch (type) {
      case 'nail':
        G.poly(ctx, [4, -2.4, 20, -1.6, 25, 0, 20, 1.6, 4, 2.4], c);
        G.line(ctx, [5, 0, 22, 0], '#ffffff', 0.8);
        G.line(ctx, [4, -4.5, 4, 4.5], '#8a7d6b', 2.4);
        G.line(ctx, [-2, 0, 4, 0], wood, 3);
        break;
      case 'dagger':
        G.poly(ctx, [3, -2.6, 13, -2, 17, 0, 12, 2.4, 3, 2.2], c);
        G.line(ctx, [3, -4, 3, 4], '#55506a', 2);
        G.line(ctx, [-2, 0, 3, 0], wood, 3);
        break;
      case 'sword':
        G.poly(ctx, [5, -3.6, 25, -3, 31, 0, 25, 3, 5, 3.6], c);
        G.line(ctx, [6, 0, 27, 0], steel, 1.2);
        G.line(ctx, [5, -7, 5, 7], '#c9a15c', 3);
        G.line(ctx, [-3, 0, 4, 0], wood, 3.4);
        G.circle(ctx, -4, 0, 2.4, '#c9a15c');
        break;
      case 'axe':
        G.line(ctx, [-4, 0, 26, 0], wood, 3.4);
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(17, -2); ctx.quadraticCurveTo(14, -13, 24, -15);
        ctx.quadraticCurveTo(36, -4, 31, 8); ctx.lineTo(23, 2); ctx.closePath(); ctx.fill();
        G.line(ctx, [25, -14, 34, -3, 31, 7], steel, 1.4);
        break;
      case 'spear':
        G.line(ctx, [-10, 0, 36, 0], wood, 2.8);
        G.poly(ctx, [34, -4.5, 48, 0, 34, 4.5, 37, 0], c);
        G.line(ctx, [30, 0, 27, 6 + Math.sin(t * 9) * 2], '#c96a70', 1.6);
        break;
      case 'bow':
        G.ring(ctx, 2, 0, 13, c, 3, -1.25, 1.25);
        G.line(ctx, [6, -12.4, 1, 0, 6, 12.4], '#e8e2d0', 0.9);
        G.line(ctx, [1, 0, 19, 0], steel, 1.2);
        break;
      case 'staff':
        G.line(ctx, [-8, 0, 22, 0], wood, 3);
        G.glow(ctx, 26, 0, 18, c, 0.7 + Math.sin(t * 6) * 0.2);
        G.circle(ctx, 26, 0, 4.4, c);
        G.circle(ctx, 25, -1.4, 1.5, '#ffffff');
        for (i = 0; i < 3; i++) G.circle(ctx, 26 + Math.cos(t * 4 + i * 2.1) * 8, Math.sin(t * 4 + i * 2.1) * 8, 1.3, c);
        break;
      case 'hammer':
        G.line(ctx, [-4, 0, 22, 0], wood, 4);
        ctx.fillStyle = c; ctx.fillRect(19, -10, 13, 20);
        ctx.fillStyle = steel; ctx.fillRect(30, -10, 2, 20);
        ctx.fillStyle = '#4a3e34'; ctx.fillRect(19, -3, 13, 6);
        break;
      case 'sickle':
        G.line(ctx, [-4, 0, 18, 0], wood, 3);
        G.ring(ctx, 18, 8, 10, c, 3.4, -1.7, 0.9);
        G.ring(ctx, 18, 8, 11.5, steel, 1, -1.7, 0.7);
        break;
      case 'fist':
        G.circle(ctx, 8, 0, 6.5, c);
        for (i = -1; i <= 1; i++) G.circle(ctx, 13, i * 3.6, 2.2, steel);
        break;
      case 'whip':
        var len = whipReach || 18;
        ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.bezierCurveTo(len * 0.3, Math.sin(t * 14) * 12, len * 0.65, -Math.sin(t * 14) * 14, len, Math.sin(t * 20) * 4);
        ctx.stroke();
        G.circle(ctx, len, Math.sin(t * 20) * 4, 2.4, steel);
        break;
      case 'shield':
        G.poly(ctx, [4, -12, 14, -10, 13, 5, 9, 13, 4, 5], c);
        G.line(ctx, [9, -9, 9, 8], steel, 1.4);
        G.circle(ctx, 9, -2, 2.6, '#c9a15c');
        break;
      case 'claw':
        for (i = -1; i <= 1; i++) G.line(ctx, [3, i * 3, 12, i * 5, 18, i * 4 + 2], c, 2.2);
        break;
      case 'saw':
        G.line(ctx, [-3, 0, 6, 0], wood, 3.4);
        ctx.fillStyle = c; ctx.fillRect(6, -4, 24, 6);
        for (i = 0; i < 6; i++) G.poly(ctx, [7 + i * 4, 2, 9 + i * 4, 7, 11 + i * 4, 2], steel);
        break;
    }
    // Empuñadura vendada
    if (type !== 'whip' && type !== 'fist' && type !== 'claw' && type !== 'bow' && type !== 'shield') {
      for (i = 0; i < 3; i++) G.line(ctx, [-2 + i * 2.4, -1.8, -0.8 + i * 2.4, 1.8], '#2a1c16', 0.9);
    }
    // Las armas con nombre propio brillan y llevan runas.
    if (w.id !== 'una') {
      var gem = w.id.length % 3 === 0 ? '#ff7a6a' : w.id.length % 3 === 1 ? '#7ae8ff' : '#c8a0ff';
      G.glow(ctx, 5, 0, 7, gem, 0.7);
      G.circle(ctx, 5, 0, 1.5, gem);
    }
    if (w.price === 0 || w.dmg >= 3) {
      G.glow(ctx, 20, 0, 16, c, 0.35 + Math.sin(t * 4) * 0.12);
      for (i = 0; i < 3; i++) G.line(ctx, [11 + i * 5, -1.4, 13 + i * 5, 1.4], 'rgba(255,255,255,0.75)', 0.8);
    }
  }

  // ---------- Enemigos ----------

  var ENEMY_DRAW = {
    crawler: function (ctx, e, t) {
      var c = e.flash > 0 ? '#ffffff' : null, i;
      shadow(ctx, 15, 12);
      for (i = -1; i <= 1; i++) {
        var st = Math.sin(t * 12 + i * 2.1) * 3;
        G.line(ctx, [i * 7, 5, i * 8 + st, 8 - Math.max(0, st), i * 9 + st * 1.4, 11], '#131a1c', 2.2);
      }
      var br = Math.sin(t * 6) * 0.8;
      ctx.fillStyle = c || '#43584f';
      ctx.beginPath(); ctx.ellipse(-2, 5 + br * 0.4, 14, 13 + br, 0, Math.PI, 0); ctx.fill();
      for (i = 0; i < 3; i++) G.ring(ctx, -10 + i * 7, 5, 9 - i, c || '#6d8c7a', 1.4, -2.5, -0.9);
      G.poly(ctx, [-8, -6, -6, -13 - br, -3, -7], c || '#6d8c7a');
      G.poly(ctx, [-1, -8, 2, -15 - br, 4, -7], c || '#6d8c7a');
      G.ellipse(ctx, 9, 2, 7, 6, c || '#1f2a2c');
      G.line(ctx, [11, -3, 15, -9 + br], '#1f2a2c', 1.5);
      G.line(ctx, [14, 5, 17, 7 + br, 14, 8], '#9a9484', 1.6);
      eye(ctx, 11, 0, 2, 2.4, '#a6f2d6');
    },
    hopper: function (ctx, e, t) {
      var c = e.flash > 0 ? '#ffffff' : null;
      var air = !e.onGround;
      shadow(ctx, air ? 8 : 13, 12);
      var squash = e.onGround && e.timer < 0.22 ? (0.22 - e.timer) / 0.22 : 0;
      ctx.translate(0, 11);
      ctx.scale(1 + squash * 0.3 - (air ? 0.12 : 0), 1 - squash * 0.3 + (air ? 0.18 : 0));
      ctx.translate(0, -11);
      var kick = air ? 6 : 0;
      G.line(ctx, [-6, 4, -13, 3 + kick, -9, 11 + kick * 0.3], c || '#3a2e28', 3);
      G.line(ctx, [4, 5, 11, 4 + kick, 8, 11], c || '#4a3a30', 3);
      G.ellipse(ctx, -1, 1, 11, 10, c || '#6a5042');
      G.ellipse(ctx, 1, 5, 8, 5, c || '#c2a27c');
      G.poly(ctx, [-8, -5, -12, -17 + (air ? 5 : Math.sin(t * 3) * 2), -2, -9], c || '#6a5042');
      G.poly(ctx, [1, -8, 4, -19 + (air ? 6 : Math.sin(t * 3 + 1) * 2), 7, -7], c || '#6a5042');
      eye(ctx, 4, -3, 2.4, 3, '#ffc45e');
      eye(ctx, 10, -2, 1.8, 2.4, '#ffc45e');
    },
    flyer: function (ctx, e, t) {
      var c = e.flash > 0 ? '#ffffff' : null;
      ctx.translate(0, Math.sin(t * 5) * 2);
      var flap = Math.sin(t * 22);
      for (var s = -1; s <= 1; s += 2) {
        ctx.fillStyle = c || 'rgba(150,170,220,0.55)';
        ctx.beginPath(); ctx.moveTo(s * 5, -2);
        ctx.quadraticCurveTo(s * 15, -18 - flap * 8, s * 23, -8 - flap * 11);
        ctx.quadraticCurveTo(s * 16, -6 - flap * 4, s * 18, 1 - flap * 4);
        ctx.quadraticCurveTo(s * 11, -2, s * 5, 3);
        ctx.fill();
        G.line(ctx, [s * 5, -1, s * 15, -9 - flap * 8, s * 22, -8 - flap * 11], c || '#a8b8e8', 1);
      }
      G.ellipse(ctx, -2, 2, 9, 8, c || '#3b4668');
      G.ellipse(ctx, 4, -2, 7, 6.5, c || '#55628c');
      G.line(ctx, [3, -7, 0, -14, -3, -13], '#2a3048', 1.4);
      G.line(ctx, [7, -7, 9, -14, 12, -13], '#2a3048', 1.4);
      G.poly(ctx, [-9, 4, -15, 9 + Math.sin(t * 8) * 2, -6, 8], c || '#2a3048');
      eye(ctx, 7, -2, 2.4, 2.4, '#ffe28a');
    },
    spitter: function (ctx, e, t) {
      var c = e.flash > 0 ? '#ffffff' : null;
      var charge = SC.clamp(1 - e.shotTimer / 0.5, 0, 1);
      if (e.aggro <= 0) charge = 0;
      shadow(ctx, 14, 11);
      var br = Math.sin(t * 3) * 1;
      for (var i = -2; i <= 2; i++) G.line(ctx, [i * 4, 6, i * 7, 11], c || '#3c4a30', 2.6);
      G.ellipse(ctx, -1, 2, 10 + charge * 3, 10 + br, c || '#5a6e44');
      G.ellipse(ctx, -4, 0, 3, 3, c || '#a6cc6a');
      G.ellipse(ctx, 1, 6, 2.4, 2, c || '#a6cc6a');
      ctx.fillStyle = c || '#3e4c32';
      ctx.beginPath(); ctx.moveTo(1, -6); ctx.quadraticCurveTo(9, -14 - br, 15 + charge * 2, -9);
      ctx.lineTo(14 + charge * 2, -1); ctx.quadraticCurveTo(8, -2, 5, 3); ctx.fill();
      G.ellipse(ctx, 15 + charge * 2, -5, 2.4 + charge, 4 + charge, '#1c2416');
      if (charge > 0) {
        G.glow(ctx, 16, -5, 20 * charge, '#b6ee6a', 0.9);
        G.circle(ctx, 16, -5, 3 * charge, '#d8ff9a');
      }
      eye(ctx, 7, -8, 1.8, 1.8, '#f2e27a');
    },
    wisp: function (ctx, e, t) {
      var c = e.flash > 0 ? '#ffffff' : '#b9a6ff', i;
      var r = 9 + Math.sin(t * 8) * 1.2;
      G.glow(ctx, 0, 0, 34, '#9a80f0', 0.55);
      for (i = 4; i > 0; i--) {
        G.circle(ctx, -i * 5 - Math.abs(e.vx) * i * 0.01, Math.sin(t * 7 - i) * 3, r * (1 - i * 0.18), 'rgba(140,115,220,' + (0.5 - i * 0.09) + ')');
      }
      for (i = 0; i < 5; i++) {
        var a = -Math.PI + i * 0.55;
        G.poly(ctx, [Math.cos(a) * 6, Math.sin(a) * 6, Math.cos(a - 0.2) * (15 + Math.sin(t * 13 + i * 2) * 4), Math.sin(a - 0.2) * 14, Math.cos(a + 0.4) * 7, Math.sin(a + 0.4) * 7], 'rgba(185,166,255,0.65)');
      }
      G.circle(ctx, 0, 0, r, c);
      G.circle(ctx, 1, -1, r * 0.55, '#eee6ff');
      G.ellipse(ctx, 1, -1, 1.5, 2.6, '#2a1c50');
      G.ellipse(ctx, 6, -1, 1.5, 2.6, '#2a1c50');
    },
    sentinel: function (ctx, e, t) {
      var c = e.flash > 0 ? '#ffffff' : null;
      var charging = e.chargeT > 0;
      shadow(ctx, 17, 15);
      var step = Math.sin(t * (charging ? 22 : 7));
      G.line(ctx, [-6, 5, -8 + step * 4, 14], c || '#34322e', 5);
      G.line(ctx, [5, 5, 7 - step * 4, 14], c || '#46433c', 5);
      if (charging) ctx.rotate(0.16);
      G.poly(ctx, [-13, 7, -11, -9, 9, -10, 13, 6, 0, 9], c || '#625e52');
      G.line(ctx, [-11, -8, 9, -9], '#a8a08a', 1.6);
      G.circle(ctx, -1, 0, 3.4, charging ? '#ff7a52' : '#d8b45e');
      G.glow(ctx, -1, 0, 16, charging ? '#ff7a52' : '#d8b45e', 0.55);
      G.poly(ctx, [-7, -10, -6, -20, 7, -20, 10, -10], c || '#7c766a');
      G.poly(ctx, [-5, -19, -13, -27, -2, -21], c || '#a8a08a');
      ctx.fillStyle = '#14120e'; ctx.fillRect(-1, -16, 10, 4);
      eye(ctx, 6, -14, 2.4, 1.6, charging ? '#ff7a52' : '#ffe08a');
      ctx.save(); ctx.translate(9, 1); ctx.rotate(charging ? -0.05 : -0.9 + Math.sin(t * 2) * 0.05);
      G.line(ctx, [-8, 0, 18, 0], '#4a382a', 3);
      G.poly(ctx, [16, -5, 28, 0, 16, 5], '#c8ced8');
      ctx.restore();
    }
  };

  ENEMY_DRAW.brasa = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, i;
    var air = !e.onGround, sq = e.windup > 0 ? 1 - e.windup / 0.35 : 0;
    shadow(ctx, 14, 11);
    G.glow(ctx, 0, 2, 30, '#ff7a30', 0.55);
    ctx.translate(0, 11); ctx.scale(1 + sq * 0.35 - (air ? 0.15 : 0), 1 - sq * 0.35 + (air ? 0.22 : 0)); ctx.translate(0, -11);
    var wob = Math.sin(t * 7) * 1.4;
    ctx.fillStyle = c || '#5a2420';
    ctx.beginPath(); ctx.moveTo(-14, 11); ctx.quadraticCurveTo(-13, -9 - wob, 0, -10 + wob);
    ctx.quadraticCurveTo(13, -9 - wob, 14, 11); ctx.closePath(); ctx.fill();
    G.ellipse(ctx, 0, 5, 9, 5 + wob * 0.4, c || '#ff8a34');
    G.line(ctx, [-9, 2, -4, -3, -6, -7], '#ffb347', 1.4);
    G.line(ctx, [8, 4, 6, -2, 10, -4], '#ffb347', 1.4);
    for (i = -1; i <= 1; i++) {
      var f = Math.abs(Math.sin(t * 9 + i * 2)) * 6;
      G.poly(ctx, [i * 6 - 3, -7, i * 6, -12 - f, i * 6 + 3, -7], i ? '#ff7a30' : '#ffd070');
    }
    eye(ctx, 3, -1, 2.2, 2.8, '#ffe9a0'); eye(ctx, 9, -1, 1.8, 2.4, '#ffe9a0');
  };
  ENEMY_DRAW.arquero = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null;
    var draw = e.windup > 0 ? SC.clamp(1 - e.windup / 0.6, 0, 1) : 0;
    shadow(ctx, 11, 17);
    var step = Math.abs(e.vx) > 5 ? Math.sin(t * 14) * 4 : 0;
    G.line(ctx, [-3, 6, -5 + step, 11, -6 + step, 16], c || '#2c2630', 3.4);
    G.line(ctx, [3, 6, 5 - step, 11, 5 - step, 16], c || '#3a3240', 3.4);
    G.poly(ctx, [-9, -5, -13, 10 + Math.sin(t * 3) * 1.5, -5, 6, 0, -8], c || '#3c2e44');
    G.poly(ctx, [-6, 8, -5, -7, 5, -7, 6, 8], c || '#5a4660');
    G.line(ctx, [-5, 2, 6, 2], '#a8845a', 2);
    for (var i = 0; i < 3; i++) G.line(ctx, [-7 - i * 2, -3, -11 - i * 2, -14], '#c8b48c', 1.2);
    G.line(ctx, [-8, 4, -5, -6], '#6a4c38', 4);
    G.circle(ctx, 0, -11, 6.5, c || '#d8d0c0');
    ctx.fillStyle = c || '#4a3652';
    ctx.beginPath(); ctx.moveTo(-8, -7); ctx.quadraticCurveTo(-10, -21, 2, -19); ctx.quadraticCurveTo(10, -17, 8, -11);
    ctx.lineTo(1, -14); ctx.lineTo(-2, -7); ctx.closePath(); ctx.fill();
    eye(ctx, 4, -11, 1.7, 1.7, draw > 0 ? '#ff6a5a' : '#ffd070');
    G.ring(ctx, 7, -2, 11, '#c8a46a', 2.6, -1.3, 1.3);
    var pull = 11 - draw * 9;
    G.line(ctx, [10, -12.6, pull, -2, 10, 8.6], '#e8e2d0', 0.9);
    if (draw > 0) {
      G.line(ctx, [pull, -2, pull + 17, -2], '#d8c8a0', 1.6);
      G.poly(ctx, [pull + 16, -5, pull + 22, -2, pull + 16, 1], '#ffb48a');
      G.glow(ctx, pull + 20, -2, 12 * draw, '#ff8a6a', 0.9);
    }
    G.line(ctx, [1, -4, pull, -2], c || '#5a4660', 3);
  };
  ENEMY_DRAW.murcielago = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null;
    var tense = e.windup > 0;
    if (tense) ctx.translate(Math.sin(t * 70) * 1.6, 0);
    var flap = tense ? 0.9 : Math.sin(t * 17);
    for (var s = -1; s <= 1; s += 2) {
      G.poly(ctx, [s * 4, -3, s * 14, -13 - flap * 8, s * 25, -6 - flap * 11, s * 19, -3 - flap * 6, s * 18, 3 - flap * 5, s * 12, -1 - flap * 2, s * 9, 5, s * 4, 3], c || '#4a2440');
      G.line(ctx, [s * 4, -3, s * 14, -13 - flap * 8, s * 25, -6 - flap * 11], c || '#8a4a6a', 1.4);
      G.line(ctx, [s * 14, -13 - flap * 8, s * 18, 3 - flap * 5], 'rgba(160,90,120,0.6)', 1);
    }
    G.ellipse(ctx, 0, 1, 7, 8.5, c || '#35192e');
    G.ellipse(ctx, 1, 3, 3.6, 4.6, c || '#6a3450');
    G.poly(ctx, [-6, -4, -8, -14, -1, -7], c || '#35192e');
    G.poly(ctx, [2, -7, 8, -14, 7, -3], c || '#35192e');
    eye(ctx, 0, -2, 1.7, 1.7, tense ? '#ffffff' : '#ff5a68'); eye(ctx, 5, -2, 1.5, 1.5, tense ? '#ffffff' : '#ff5a68');
    G.poly(ctx, [1, 2, 2, 5.5, 3, 2], '#f4f0e8'); G.poly(ctx, [4, 2, 5, 5.5, 6, 2], '#f4f0e8');
  };
  ENEMY_DRAW.escarabajo = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, i;
    var rolling = e.specialT > 0;
    shadow(ctx, 18, 13);
    if (rolling) {
      ctx.rotate(t * 20);
      G.circle(ctx, 0, 0, 14, c || '#2f5a62');
      for (i = 0; i < 5; i++) {
        var a = i * TAU / 5;
        G.poly(ctx, [Math.cos(a - 0.25) * 13, Math.sin(a - 0.25) * 13, Math.cos(a) * 20, Math.sin(a) * 20, Math.cos(a + 0.25) * 13, Math.sin(a + 0.25) * 13], '#e0c47a');
      }
      G.ring(ctx, 0, 0, 9, '#7ac0c0', 2);
      G.circle(ctx, 0, 0, 4, '#173036');
      return;
    }
    if (e.windup > 0) ctx.translate(Math.sin(t * 80) * 1.5, 0);
    for (i = -1; i <= 1; i++) {
      var st = Math.sin(t * 9 + i * 2.2) * 2.4;
      G.line(ctx, [i * 8, 5, i * 10 + st, 7, i * 12 + st, 12], '#101c20', 3);
    }
    ctx.fillStyle = c || '#2f5a62';
    ctx.beginPath(); ctx.ellipse(-2, 6, 16, 17, 0, Math.PI, 0); ctx.fill();
    G.line(ctx, [-3, -11, -3, 6], '#173036', 1.4);
    G.ring(ctx, -2, 4, 11, c || '#7ac0c0', 2, 3.5, 4.5);
    G.ring(ctx, -2, 6, 16, '#e0c47a', 1.4, 3.14, 6.28);
    for (i = 0; i < 3; i++) G.circle(ctx, -12 + i * 9, -3 - (i === 1 ? 3 : 0), 1.5, '#e0c47a');
    G.ellipse(ctx, 13, 2, 7, 6.5, c || '#1c3a42');
    ctx.strokeStyle = c || '#e0c47a'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(15, -2); ctx.quadraticCurveTo(22, -4, 21, -13); ctx.stroke();
    G.line(ctx, [18, -6, 23, -7], '#e0c47a', 2);
    eye(ctx, 15, 1, 2, 2, e.windup > 0 ? '#ff6a5a' : '#8ff0d0');
  };



  // ---------- Fauna del Acto V y de las zonas básicas ----------
  ENEMY_DRAW.cuervo = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, tense = e.windup > 0;
    var flap = tense ? 0.9 : Math.sin(t * 13);
    if (tense) ctx.translate(Math.sin(t * 70) * 1.4, 0);
    for (var s = -1; s <= 1; s += 2) {
      G.poly(ctx, [s * 3, -2, s * 13, -11 - flap * 8, s * 26, -4 - flap * 9, s * 20, 0 - flap * 5, s * 14, 4 - flap * 4, s * 8, 3], c || '#1c1a26');
      G.line(ctx, [s * 3, -2, s * 13, -11 - flap * 8, s * 26, -4 - flap * 9], c || '#55506e', 1.3);
    }
    G.ellipse(ctx, 0, 1, 8, 8, c || '#232030');
    G.circle(ctx, 5, -6, 5, c || '#2a2638');
    G.poly(ctx, [9, -7, 16, -5, 9, -3], c || '#c8a84a');
    eye(ctx, 6, -7, 1.6, 1.6, tense ? '#ff6a5a' : '#ffe08a');
    G.poly(ctx, [-6, 6, -12, 12, -3, 8], c || '#1c1a26');
  };
  ENEMY_DRAW.polilla = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, tense = e.windup > 0;
    var flap = Math.sin(t * 18);
    G.glow(ctx, 0, 0, 24, '#f0e0a0', 0.25);
    for (var s = -1; s <= 1; s += 2) {
      G.poly(ctx, [s * 2, -1, s * 14, -12 - flap * 6, s * 24, -3 - flap * 5, s * 17, 6 - flap * 3, s * 6, 4], c || '#cdbb90');
      G.poly(ctx, [s * 5, 0, s * 13, -6 - flap * 4, s * 17, 0, s * 11, 4], c || '#7a5a3a');
      G.circle(ctx, s * 14, -2 - flap * 3, 2.4, '#1a1410'); G.circle(ctx, s * 14, -2 - flap * 3, 1, '#ffe9a0');
    }
    G.ellipse(ctx, 0, 1, 4, 9, c || '#5a4630');
    G.line(ctx, [-1, -7, -5, -15, -9, -14], '#3a2c1c', 1.2); G.line(ctx, [1, -7, 5, -15, 9, -14], '#3a2c1c', 1.2);
    eye(ctx, -1, -5, 1.4, 1.4, tense ? '#ff6a5a' : '#fff0b0');
  };
  ENEMY_DRAW.babosa = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, sq = e.windup > 0 ? 1 - e.windup / 0.4 : 0;
    shadow(ctx, 13, 11);
    var wob = Math.sin(t * 3) * 1.2;
    ctx.translate(0, 11); ctx.scale(1 - sq * 0.18, 1 + sq * 0.5); ctx.translate(0, -11);
    ctx.fillStyle = c || '#5a8a4a';
    ctx.beginPath(); ctx.moveTo(-13, 11); ctx.quadraticCurveTo(-11, -4 + wob, 2, -3); ctx.quadraticCurveTo(14, -3, 13, 11); ctx.closePath(); ctx.fill();
    G.ellipse(ctx, 0, 8, 10, 3, c || '#7fb060');
    G.line(ctx, [8, -2, 11, -11, 14, -13], c || '#6a9a50', 1.8); G.line(ctx, [4, -3, 5, -11, 8, -14], c || '#6a9a50', 1.8);
    G.circle(ctx, 14, -13, 1.8, '#f0ffd0'); G.circle(ctx, 8, -14, 1.8, '#f0ffd0');
    G.circle(ctx, -6, 3, 2, '#a8d880'); G.circle(ctx, -1, 5, 1.4, '#a8d880');
    if (sq > 0) G.glow(ctx, 10, -2, 10 * sq, '#a0f08a', 0.7);
  };
  ENEMY_DRAW.topillo = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, run = e.specialT > 0, tense = e.windup > 0;
    shadow(ctx, 14, 11);
    if (tense) ctx.translate(Math.sin(t * 70) * 1.3, 0);
    var st = run ? Math.sin(t * 22) * 3 : 0;
    G.line(ctx, [-5, 6, -6 + st, 11], '#2a1c12', 3); G.line(ctx, [5, 6, 6 - st, 11], '#2a1c12', 3);
    G.ellipse(ctx, -2, 2, 12, 9, c || '#6a4e34');
    G.ellipse(ctx, -3, 5, 8, 5, c || '#8a6a48');
    G.circle(ctx, 9, 1, 6, c || '#7a5a3c');
    G.poly(ctx, [13, 1, 21, 3, 13, 6], c || '#d8a8a0');
    G.circle(ctx, 20.5, 3, 1.6, '#3a1c1c');
    G.poly(ctx, [6, -4, 4, -9, 9, -5], c || '#5a4028');
    G.line(ctx, [10, 7, 15, 11, 18, 10], '#e8d8b8', 2.4);
    eye(ctx, 10, -1, 1.4, 1.4, run ? '#ff6a5a' : '#fff0c8');
    G.line(ctx, [-13, 3, -19, -2], c || '#8a6a48', 2);
  };
  ENEMY_DRAW.escorpion = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, raise = e.windup > 0 ? 1 - e.windup / 0.55 : 0, i;
    shadow(ctx, 16, 11);
    for (i = -1; i <= 1; i++) {
      var st = Math.sin(t * 9 + i * 2) * 2;
      G.line(ctx, [i * 6, 5, i * 9 + st, 8, i * 11 + st, 12], '#4a2a14', 2);
    }
    G.ellipse(ctx, 0, 3, 12, 7, c || '#a8683a');
    G.line(ctx, [-4, -3, -4, 9], '#7a4624', 1.2); G.line(ctx, [3, -3, 3, 9], '#7a4624', 1.2);
    for (var s = -1; s <= 1; s += 2) {
      G.line(ctx, [11, 1 + s * 3, 17, 0 + s * 5, 20, 3 + s * 6], c || '#8a5230', 2.4);
      G.circle(ctx, 20, 3 + s * 6, 2.4, c || '#c8844a');
    }
    G.circle(ctx, 13, 0, 4, c || '#8a5230');
    ctx.strokeStyle = c || '#a8683a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-10, 2); ctx.quadraticCurveTo(-20, -2 - raise * 10, -14, -13 - raise * 6); ctx.quadraticCurveTo(-8, -17 - raise * 5, -3, -11 - raise * 4); ctx.stroke();
    G.poly(ctx, [-4, -13 - raise * 4, 1, -9 - raise * 4, -4, -8 - raise * 4], raise > 0.3 ? '#ffd070' : '#e8d8a8');
    if (raise > 0.3) G.glow(ctx, -2, -11 - raise * 4, 10, '#ffb04a', 0.7);
    eye(ctx, 14, -1, 1.2, 1.2, '#ffe9a0');
  };
  ENEMY_DRAW.cangrejo = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, snap = e.windup > 0 ? 1 - e.windup / 0.38 : (e.specialT > 0 ? 1 : 0), i;
    shadow(ctx, 15, 11);
    for (i = -1; i <= 1; i += 1) {
      var st = Math.sin(t * 10 + i * 2) * 2.4;
      G.line(ctx, [i * 7, 4, i * 11 + st, 8, i * 13 + st, 12], '#5a2a2a', 2.2);
    }
    ctx.fillStyle = c || '#c04a3a';
    ctx.beginPath(); ctx.ellipse(0, 3, 13, 9, 0, Math.PI, 0); ctx.fill();
    G.ellipse(ctx, 0, 5, 12, 4, c || '#e0765a');
    for (i = 0; i < 4; i++) G.circle(ctx, -7 + i * 5, -1 + (i % 2) * 2, 1.4, '#f0a080');
    G.line(ctx, [-3, -5, -3, -10], '#8a3a2a', 1.4); G.line(ctx, [3, -5, 3, -10], '#8a3a2a', 1.4);
    G.circle(ctx, -3, -11, 1.8, '#fff0d0'); G.circle(ctx, 3, -11, 1.8, '#fff0d0');
    for (var s = -1; s <= 1; s += 2) {
      var op = s > 0 ? snap * 0.7 : 0.2;
      G.line(ctx, [s * 11, 2, s * 17, -3], c || '#c04a3a', 3);
      G.poly(ctx, [s * 15, -3, s * 24, -4 - op * 8, s * 22, 0, s * 24, 2 + op * 6, s * 15, 1], c || '#d85a44');
    }
  };
  ENEMY_DRAW.medusa_m = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, pulse = e.windup > 0 ? 1 - e.windup / 0.6 : 0, i;
    G.glow(ctx, 0, -2, 26 + pulse * 10, '#7ad8f0', 0.35 + pulse * 0.3);
    for (i = -2; i <= 2; i++) {
      var sw = Math.sin(t * 4 + i) * 3;
      G.line(ctx, [i * 4, 4, i * 4 + sw, 11, i * 5 - sw, 18], c || 'rgba(160,220,255,0.8)', 1.6);
    }
    ctx.fillStyle = c || 'rgba(120,190,240,0.85)';
    ctx.beginPath(); ctx.ellipse(0, 0, 13 + pulse * 3, 10 - pulse * 2, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    G.ellipse(ctx, 0, 1, 13, 3.4, c || '#9ad8ff');
    G.circle(ctx, -4, -3, 1.6, '#e8fbff'); G.circle(ctx, 4, -4, 1.3, '#e8fbff');
    eye(ctx, 0, -1, 1.4, 1.4, pulse > 0 ? '#ffffff' : '#d0f4ff');
  };
  ENEMY_DRAW.salamandra_m = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, run = e.specialT > 0, tense = e.windup > 0;
    shadow(ctx, 16, 11);
    if (tense) ctx.translate(Math.sin(t * 70) * 1.3, 0);
    var st = run ? Math.sin(t * 20) * 4 : Math.sin(t * 6) * 1.5;
    G.line(ctx, [-8, 5, -10 + st, 10], '#4a1a10', 3); G.line(ctx, [8, 5, 10 - st, 10], '#4a1a10', 3);
    G.line(ctx, [-12, 1, -22, 4 + Math.sin(t * 6) * 3, -26, -2], c || '#8a2a18', 4);
    G.ellipse(ctx, 0, 2, 14, 7, c || '#b8381e');
    for (var i = -2; i <= 2; i++) G.poly(ctx, [i * 5 - 2, -3, i * 5, -8 - Math.abs(Math.sin(t * 8 + i)) * 3, i * 5 + 2, -3], '#ff9a3a');
    G.ellipse(ctx, 14, 0, 7, 5, c || '#d84a28');
    eye(ctx, 15, -2, 1.6, 1.6, run ? '#ffffff' : '#ffe08a');
    if (run) G.glow(ctx, -14, 4, 14, '#ff7a30', 0.7);
  };
  ENEMY_DRAW.nube = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, charge = e.windup > 0 ? 1 - e.windup / 0.7 : 0;
    G.glow(ctx, 0, 0, 30, charge > 0 ? '#fff6a0' : '#c0d0e8', 0.25 + charge * 0.4);
    var col = c || (charge > 0 ? '#8a8ca8' : '#aab4c8');
    G.circle(ctx, -10, 2, 8, col); G.circle(ctx, 2, -3, 11, col); G.circle(ctx, 12, 2, 8, col); G.ellipse(ctx, 1, 5, 17, 6, col);
    G.ellipse(ctx, 1, 8, 15, 3, c || '#6a748c');
    if (charge > 0) { G.line(ctx, [-2, 8, 2, 14, -1, 18], '#fff6a0', 2); G.line(ctx, [8, 8, 4, 13], '#fff6a0', 1.6); }
    eye(ctx, -3, 0, 1.6, 2, charge > 0 ? '#ffffff' : '#2a3040'); eye(ctx, 6, 0, 1.6, 2, charge > 0 ? '#ffffff' : '#2a3040');
  };
  ENEMY_DRAW.sombra_m = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null;
    var fade = e.special === 'fade' ? 1 - e.specialT / 0.5 : 0;
    var strike = e.special === 'strike';
    ctx.globalAlpha *= SC.clamp(1 - fade * 0.9, 0.1, 1);
    shadow(ctx, 12, 16);
    G.glow(ctx, 0, 0, 26, '#8a6af0', 0.28);
    G.poly(ctx, [-9, -8, -12, 12 + Math.sin(t * 5) * 2, -5, 8, 0, 14, 5, 8, 12, 12 + Math.cos(t * 5) * 2, 9, -8, 0, -14], c || '#1a1430');
    G.poly(ctx, [-5, -6, 0, -11, 5, -6, 4, 4, -4, 4], c || '#2c2250');
    G.line(ctx, [-5, -10, -8, -18], c || '#4a3a80', 2); G.line(ctx, [5, -10, 8, -18], c || '#4a3a80', 2);
    eye(ctx, -3, -4, 2, 1.4, '#e0d0ff'); eye(ctx, 3, -4, 2, 1.4, '#e0d0ff');
    if (strike) { G.ring(ctx, 14, 0, 16, '#c8b6ff', 3, -1.1, 1.1); }
  };

  // ---------- Los tres enemigos con fases: caballero hueco, sirena y zarza ----------

  ENEMY_DRAW.knight = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, i;
    var ph = e.phase || 1, p2 = ph > 1;
    var charge = e.chargeT > 0, wind = e.windup > 0, leap = e.special === 'leap', up = e.special === 'up';
    var moving = Math.abs(e.vx) > 20 && e.onGround;
    var step = moving ? Math.sin(t * 13) * 4 : 0;
    var steel = c || (p2 ? '#4a4852' : '#5a5f6e'), dark = c || '#23252d', trim = c || '#e0b661';
    var glowc = p2 ? '#ff7a4a' : '#9fb4ff';
    shadow(ctx, 17, 20);
    if (charge) { ctx.translate(3, 0); ctx.rotate(0.16); }
    if (leap) ctx.rotate(-0.12);
    // Capa hecha jirones
    var sway = charge ? 14 : 5 + Math.sin(t * 3) * 2;
    ctx.fillStyle = c || (p2 ? '#5a1f26' : '#3a3150');
    ctx.beginPath(); ctx.moveTo(-5, -12); ctx.lineTo(-10 - sway, 8); ctx.lineTo(-8 - sway, 14 + Math.sin(t * 4) * 2);
    ctx.lineTo(-13 - sway * 0.6, 19); ctx.lineTo(-3, 12); ctx.closePath(); ctx.fill();
    // Piernas con grebas
    for (i = -1; i <= 1; i += 2) {
      var st = i * step * (leap ? 0 : 1);
      G.line(ctx, [i * 4, 6, i * 4 + st, 13, i * 4 + st * 1.3, 19], dark, 5.5);
      G.line(ctx, [i * 4 + st * 0.2, 8, i * 4 + st, 14], steel, 3.4);
      G.poly(ctx, [i * 4 + st * 1.3 - 4, 17, i * 4 + st * 1.3 + 7, 17, i * 4 + st * 1.3 + 8, 20, i * 4 + st * 1.3 - 4, 20], dark);
    }
    // Torso: peto con ribetes y cinturón
    G.poly(ctx, [-9, -12, 9, -12, 10, 4, 6, 9, -6, 9, -10, 4], steel);
    G.poly(ctx, [-9, -12, 0, -9, 9, -12, 9, -14, -9, -14], trim);
    G.line(ctx, [0, -9, 0, 8], dark, 1.4);
    G.line(ctx, [-9, 3, 9, 3], trim, 2);
    G.circle(ctx, 0, 3, 2.2, c || (p2 ? '#ff9a5a' : '#bcd0ff'));
    if (p2) {
      G.line(ctx, [-5, -8, -2, -2, -5, 4], '#ff8a4a', 1.2);
      G.line(ctx, [5, -6, 3, 0, 6, 6], '#ff8a4a', 1.2);
      G.glow(ctx, 0, -2, 14, '#ff6a3a', 0.35 + Math.sin(t * 6) * 0.1);
    }
    // Hombreras
    G.ellipse(ctx, -9, -11, 5.5, 4.2, steel); G.ellipse(ctx, 9, -11, 5.5, 4.2, steel);
    G.ring(ctx, 9, -11, 5, trim, 1, -2.8, -0.3);
    // Espada: alzada al cargar, atrás en guardia
    var sa = wind ? -2.1 : up ? -1.5 : charge ? 0.1 : -0.9 + Math.sin(t * 2) * 0.05;
    ctx.save(); ctx.translate(-6, -3); ctx.rotate(sa);
    G.line(ctx, [0, 0, 8, 0], '#5a3d2a', 3.2);
    G.line(ctx, [8, -5, 8, 5], trim, 2.6);
    G.poly(ctx, [9, -2.6, 30, -2, 36, 0, 30, 2, 9, 2.6], c || '#cfd6e4');
    G.line(ctx, [10, 0, 33, 0], '#ffffff', 0.9);
    if (wind || charge) G.glow(ctx, 26, 0, 16, p2 ? '#ff8a4a' : '#ffd27a', 0.6);
    ctx.restore();
    // Yelmo con cresta y visera
    G.poly(ctx, [-6, -13, -6, -22, 0, -26, 6, -22, 6, -13], steel);
    G.poly(ctx, [-6, -22, 0, -26, 6, -22, 4, -22, 0, -24, -4, -22], trim);
    var plume = Math.sin(t * 5) * 2;
    G.poly(ctx, [-1, -26, -7 - plume - (charge ? 6 : 0), -33, -3, -29, 4, -34 + plume, 3, -26], c || (p2 ? '#ff6a3a' : '#7a5ac0'));
    G.line(ctx, [1, -22, 9, -21], dark, 3);
    var ec = wind || charge ? '#ffd27a' : glowc;
    G.glow(ctx, 6, -21, 7, ec, 0.7);
    G.line(ctx, [3, -21, 9, -20.6], ec, 1.6);
    if (p2) { G.line(ctx, [-3, -25, -1, -19, -4, -15], '#ff8a4a', 1.1); }
    // Escudo torre
    var by = Math.sin(t * 3) * 0.8;
    ctx.fillStyle = c || (p2 ? '#3a3640' : '#42485a');
    ctx.beginPath(); ctx.moveTo(10, -16 + by); ctx.lineTo(24, -12 + by); ctx.lineTo(24, 6 + by); ctx.lineTo(17, 15 + by); ctx.lineTo(10, 8 + by); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = charge || wind ? '#ffd27a' : trim; ctx.lineWidth = 1.6; ctx.stroke();
    G.line(ctx, [17, -13 + by, 17, 12 + by], 'rgba(224,182,97,0.55)', 1);
    G.line(ctx, [11, -2 + by, 24, -2 + by], 'rgba(224,182,97,0.55)', 1);
    G.circle(ctx, 17, -2 + by, 2.6, trim);
    if (p2) { G.line(ctx, [13, -12 + by, 18, -4 + by, 14, 4 + by], '#ff8a4a', 1.3); G.poly(ctx, [24, -12 + by, 24, -6 + by, 20, -9 + by], 'rgba(0,0,0,0.6)'); }
    if (e.recover > 0) {   // aturdido tras el golpe: chispas
      for (i = 0; i < 3; i++) G.circle(ctx, Math.sin(t * 9 + i * 2) * 10, -30 + Math.cos(t * 7 + i) * 3, 1.6, '#ffe28a');
    }
  };

  ENEMY_DRAW.siren = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, i;
    var ph = e.phase || 1, p2 = ph > 1;
    var singing = e.telegraph > 0;
    var tint = p2 ? '#d9b8ff' : '#9fe6f0', body = c || (p2 ? '#6a58a8' : '#4e8aa8');
    ctx.translate(0, Math.sin(t * 3) * 2);
    // Alas de vidrio
    for (var s = -1; s <= 1; s += 2) {
      var fl = Math.sin(t * 5 + s) * 3 + (singing ? 6 : 0);
      G.poly(ctx, [s * 4, -4, s * 16, -14 - fl, s * 27, -8 - fl, s * 20, -3, s * 24, 4 - fl * 0.5, s * 9, 1], 'rgba(170,230,245,0.35)');
      G.line(ctx, [s * 4, -4, s * 16, -14 - fl, s * 27, -8 - fl, s * 24, 4 - fl * 0.5], c || tint, 1.1);
      G.line(ctx, [s * 5, -3, s * 20, -3], 'rgba(255,255,255,0.35)', 0.8);
    }
    // Velo inferior que se deshace en hebras
    for (i = -2; i <= 2; i++) {
      var w = Math.sin(t * 4 + i) * 3;
      G.line(ctx, [i * 3, 6, i * 4 + w, 13, i * 5 - w, 20 + (i % 2) * 3], 'rgba(150,215,240,0.6)', 2.4 - Math.abs(i) * 0.4);
    }
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-7, -4); ctx.quadraticCurveTo(-9, 6, -3, 14); ctx.lineTo(3, 14); ctx.quadraticCurveTo(9, 6, 7, -4); ctx.closePath(); ctx.fill();
    G.poly(ctx, [-5, -3, 0, 1, 5, -3, 0, 8], c || '#bfe8f4');
    G.circle(ctx, 0, 1, 2, c || tint);
    G.glow(ctx, 0, 1, 12, tint, 0.45 + (singing ? 0.4 : 0));
    // Cabeza, cabello de cristal y corona
    G.circle(ctx, 0, -10, 6, c || '#dfeaf0');
    for (i = -2; i <= 2; i++) {
      var hl = 9 + (i % 2 ? 3 : 0) + Math.sin(t * 3 + i) * 1.2;
      G.poly(ctx, [i * 2.6 - 2, -14, i * 3.4, -14 - hl, i * 2.6 + 2, -14], c || (Math.abs(i) === 2 ? '#8fd4ea' : '#cdf4ff'));
    }
    G.ring(ctx, 0, -22, 9, 'rgba(255,255,255,' + (0.35 + Math.sin(t * 4) * 0.1) + ')', 1, 0, TAU);
    // Rostro: ojos cerrados y boca que canta
    G.line(ctx, [-3.4, -10.5, -1, -9.8], '#2a3a4a', 1.2); G.line(ctx, [1.4, -9.8, 4, -10.5], '#2a3a4a', 1.2);
    if (singing) { G.ellipse(ctx, 0.4, -6.6, 1.8, 2.6 + Math.sin(t * 30), '#3a1f40'); G.glow(ctx, 0, -6.6, 10, tint, 0.8); }
    else G.line(ctx, [-1.4, -6.6, 2, -6.6], '#3a5060', 1);
    // Cristales que orbitan (más en fase 2)
    var n = p2 ? 4 : 2;
    for (i = 0; i < n; i++) {
      var a = t * (p2 ? 2.2 : 1.4) + i * TAU / n;
      var ox = Math.cos(a) * 21, oy = Math.sin(a) * 8 - 2;
      G.glow(ctx, ox, oy, 7, tint, 0.6);
      G.poly(ctx, [ox, oy - 5, ox + 3, oy, ox, oy + 5, ox - 3, oy], c || tint);
    }
    if (e.special === 'rain' && singing) G.glow(ctx, 0, -28, 14, '#d9b8ff', 0.9);
  };

  ENEMY_DRAW.thorn = function (ctx, e, t) {
    var c = e.flash > 0 ? '#ffffff' : null, i;
    var ph = e.phase || 1;
    if (e.burrow > 0) {   // enterrada: solo un montículo que tiembla
      var shake = Math.sin(t * 50) * 1.2;
      G.ellipse(ctx, shake, 17, 17, 5, 'rgba(40,30,20,0.9)');
      for (i = -2; i <= 2; i++) G.poly(ctx, [i * 6 - 2 + shake, 17, i * 6 + shake, 10 - Math.abs(i) * 1.5, i * 6 + 2 + shake, 17], '#5a7a44');
      return;
    }
    var rise = e.rise > 0 ? e.rise / 0.4 : 0;
    ctx.translate(0, rise * 14);
    var sing = e.telegraph > 0 || e.rootT > 0;
    var bark = c || (ph > 2 ? '#4a2c2c' : ph > 1 ? '#4a3a2a' : '#3e4a30');
    var leaf = c || (ph > 2 ? '#9a4a3a' : ph > 1 ? '#7f9a4a' : '#6f9a5a');
    var glowc = ph > 2 ? '#ff6a5a' : ph > 1 ? '#e8d070' : '#b6e880';
    var breathe = Math.sin(t * 2.4) * 1.2;
    shadow(ctx, 18, 18);
    // Raíces que agarran el suelo
    for (i = -3; i <= 3; i++) {
      var rw = Math.sin(t * 2 + i) * 1.4;
      G.line(ctx, [i * 3, 10, i * 7 + rw, 15, i * 9 + rw * 1.5, 18], bark, 3.2 - Math.abs(i) * 0.3);
    }
    // Tronco retorcido con corteza
    ctx.fillStyle = bark;
    ctx.beginPath(); ctx.moveTo(-11, 14); ctx.quadraticCurveTo(-15, -2, -7, -10 - breathe);
    ctx.quadraticCurveTo(0, -14, 7, -10 - breathe); ctx.quadraticCurveTo(15, -2, 11, 14); ctx.closePath(); ctx.fill();
    for (i = -1; i <= 1; i++) G.line(ctx, [i * 5, -6, i * 6 + 1, 0, i * 5 - 1, 10], 'rgba(0,0,0,0.35)', 1.2);
    // Vetas que brillan según la fase
    G.line(ctx, [-6, 10, -4, 2, -7, -6], glowc, 1.2);
    G.line(ctx, [6, 11, 4, 3, 7, -5], glowc, 1.2);
    G.glow(ctx, 0, 0, 20, glowc, 0.18 + (sing ? 0.3 : 0));
    // Brazos de zarza con espinas
    for (var s = -1; s <= 1; s += 2) {
      var sw = Math.sin(t * 3 + s) * 3 + (sing ? -6 : 0);
      G.line(ctx, [s * 10, -2, s * 19, -8 + sw, s * 25, -2 + sw * 1.4], bark, 4);
      for (i = 0; i < 3; i++) G.poly(ctx, [s * (14 + i * 4), -6 + sw * (0.4 + i * 0.3), s * (15 + i * 4), -12 + sw * (0.4 + i * 0.3), s * (17 + i * 4), -6 + sw * (0.4 + i * 0.3)], c || '#cdd9a0');
    }
    // Cara hueca
    G.ellipse(ctx, 0, -4, 8, 8, c || '#1c2218');
    var ecol = sing ? '#ffffff' : glowc;
    eye(ctx, -3, -6, 1.8, 2.4, ecol); eye(ctx, 4, -6, 1.8, 2.4, ecol);
    if (sing) G.ellipse(ctx, 0.5, 0, 2.4, 3 + Math.sin(t * 25), '#0a0e08');
    else G.line(ctx, [-3, 0, -1, 1.4, 1, 0.4, 3, 1.6, 5, 0], '#5a6a40', 1.1);
    // Corona de espinas y flor (se abre al avanzar de fase)
    for (i = -3; i <= 3; i++) {
      var hh = 8 + (i % 2 ? 3 : 0) + (sing ? 3 : 0);
      G.poly(ctx, [i * 3.2 - 2, -11 - breathe, i * 3.6, -11 - hh - breathe, i * 3.2 + 2, -11 - breathe], c || '#cdd9a0');
    }
    var open = ph > 2 ? 1 : ph > 1 ? 0.6 : 0.2;
    for (i = 0; i < 5; i++) {
      var pa = -1.57 + (i - 2) * (0.35 + open * 0.3);
      G.poly(ctx, [Math.cos(pa) * 3, -17 + Math.sin(pa) * 2, Math.cos(pa) * (5 + open * 7), -17 + Math.sin(pa) * (6 + open * 8), Math.cos(pa + 0.3) * 4, -16], c || (ph > 2 ? '#e0504a' : ph > 1 ? '#e8c050' : '#a8d070'));
    }
    G.circle(ctx, 0, -16, 2.6, c || '#f6e8a0');
    // Semillas flotando
    for (i = 0; i < (ph > 1 ? 4 : 2); i++) {
      var d = (t * 0.45 + i * 0.27) % 1;
      G.circle(ctx, Math.sin(i * 2.7 + t) * 16, 8 - d * 38, 1.4 * (1 - d) + 0.5, glowc);
    }
  };

  // Adorno según la región, para que cada zona tenga sus propias variantes.
  function regionTrait(ctx, e, zone, t) {
    var i, d;
    if (zone === 'glaciar') {
      for (i = -1; i <= 1; i++) G.poly(ctx, [i * 6 - 3, -e.h * 0.32, i * 7, -e.h * 0.32 - 8 + Math.abs(i) * 3, i * 6 + 3, -e.h * 0.32], 'rgba(205,236,255,0.9)');
      d = (t * 0.8) % 1;
      G.circle(ctx, -8, -e.h * 0.2 + d * 22, 1.4, 'rgba(235,248,255,' + (1 - d) + ')');
    } else if (zone === 'ascuas' || zone === 'abismo' || zone === 'relojeria' || zone === 'alba') {
      var col = zone === 'ascuas' ? '#ffae4a' : zone === 'abismo' ? '#6affd8' : zone === 'alba' ? '#ffe7a0' : '#e8c070';
      for (i = 0; i < 3; i++) {
        d = (t * 0.7 + i * 0.33) % 1;
        var px = Math.sin(i * 3.1 + t) * e.w * 0.4, py = e.h * 0.3 - d * e.h * 1.2;
        G.glow(ctx, px, py, 6, col, 1 - d);
        G.circle(ctx, px, py, 1.3 * (1 - d) + 0.3, col);
      }
    }
  }

  var ownEnemy = E.Enemy.prototype.draw, ownBoss = E.Boss.prototype.draw;

  // ---------- Hojas de sprites opcionales ----------
  // Si existe un PNG para un enemigo o jefe (ver SC.SPRITE_CONFIG), se dibuja en lugar del dibujo por código.
  // Cada hoja: filas = animaciones (idle, run, attack), columnas = cuadros, todos del mismo tamaño fw x fh.
  SC.SPRITE_CONFIG = SC.SPRITE_CONFIG || {
    // ejemplo (déjalo vacío si no hay arte):
    // senisa: { src: 'sprites/senisa.png', fw: 128, fh: 128, scale: 1, ax: 0.5, ay: 0.5,
    //           anims: { idle: { row: 0, frames: 8, fps: 10 }, run: { row: 1, frames: 8, fps: 14 }, attack: { row: 2, frames: 10, fps: 16 } } }
  };
  var SHEETS = {};
  function sheetFor(kind) {
    var c = SC.SPRITE_CONFIG[kind];
    if (!c) return null;
    if (!c.src && c.fx) c.src = SC.FXIMG && SC.FXIMG[c.fx];
    if (!c.src || typeof Image === 'undefined') return null;
    var s = SHEETS[kind];
    if (!s) {
      s = SHEETS[kind] = { img: new Image(), ok: false, bad: false };
      s.img.onload = function () { s.ok = true; };
      s.img.onerror = function () { s.bad = true; };
      try { s.img.src = c.src; } catch (e) { s.bad = true; }
    }
    return s.ok ? { img: s.img, c: c } : null;
  }
  function drawSheet(ctx, ent, boss) {
    var sh = sheetFor(ent.look || ent.kind);
    if (!sh) return false;
    var c = sh.c, an = c.anims || {}, name = 'idle';
    if ((boss && ent.attack) || ent.windup > 0) name = an.attack ? 'attack' : 'idle';
    else if (Math.abs(ent.vx || 0) > 20 && an.run) name = 'run';
    var a = an[name] || an.idle; if (!a) return false;
    var fr = Math.floor((ent.age || 0) * (a.fps || 10)) % a.frames;
    var sc = c.scale || 1;
    if (c.pixel) ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sh.img, fr * c.fw, a.row * c.fh, c.fw, c.fh, -c.fw * sc * (c.ax == null ? 0.5 : c.ax), -c.fh * sc * (c.ay == null ? 0.5 : c.ay), c.fw * sc, c.fh * sc);
    if (c.pixel) ctx.imageSmoothingEnabled = true;
    return true;
  }

  // Capa de movimiento común: aplastar/estirar, anticipación, retroceso al ser golpeado e inclinación por velocidad.
  function motionFx(ent, ctx, boss) {
    var t = ent.age || 0;
    var m = ent._mf || (ent._mf = { last: t, vx: 0, sq: 0, air: false, kick: 0, flash: 0, vy: 0, crouch: 0 });
    var dt = SC.clamp(t - m.last, 0, 0.05); m.last = t;
    var air = !ent.onGround;
    if (m.air && !air) m.sq = Math.max(m.sq, SC.clamp(m.vy / 520, 0.08, 0.26));
    else if (!m.air && air && (ent.vy || 0) < -120) m.sq = -0.18;
    m.air = air; m.vy = ent.vy || 0;
    if ((ent.flash || 0) > m.flash + 0.01) m.kick = 1;
    m.flash = ent.flash || 0;
    m.kick = Math.max(0, m.kick - dt * 6);
    m.sq *= Math.exp(-9 * dt);
    var want = 0;
    if (boss) { if (!ent.attack && ent.nextAttack < 0.35 && ent.nextAttack >= 0) want = 1 - ent.nextAttack / 0.35; }
    else if (ent.windup > 0 || ent.telegraph > 0) want = 1;
    m.crouch += (want - m.crouch) * Math.min(1, 16 * dt);
    var vf = (ent.vx || 0) * (ent.dir || 1);
    m.vx += (vf - m.vx) * Math.min(1, 8 * dt);
    var ground = !!ent.onGround || boss;
    var lean = SC.clamp(m.vx / 260, -1, 1) * 0.1 - m.kick * 0.12;
    var st = air ? SC.clamp(-(ent.vy || 0) / 900, -0.07, 0.12) : 0;
    var sq = m.sq + m.crouch * 0.1;
    var br = 1 + Math.sin(t * 2.4 + (ent.baseX || 0)) * 0.012;
    var sx = (1 + sq * 0.8 - st * 0.5) * (1 - 0.1 * m.kick), sy = (1 - sq + st) * br * (1 + 0.07 * m.kick);
    var pv = ground ? ent.h / 2 : 0;
    ctx.translate(0, pv); ctx.rotate(lean); ctx.scale(sx, sy); ctx.translate(0, -pv);
  }

  E.Enemy.prototype.draw = function (ctx, camera) {
    if (!ENEMY_DRAW[this.kind]) return ownEnemy.call(this, ctx, camera);
    var x = this.x + this.w / 2 - camera.x, y = this.y + this.h / 2 - camera.y;
    if (x < -60 || x > SC.VIEW_W + 60 || y < -60 || y > SC.VIEW_H + 60) return;
    ctx.save();
    G.glow(ctx, x, y, this.w * 1.35, this.kind === 'wisp' ? '#9a80f0' : '#e8a0a0', 0.17);
    if (this.onGround) G.ellipse(ctx, x, y + this.h / 2, this.w * 0.55, 3, 'rgba(0,0,0,0.35)');
    ctx.translate(x, y);
    ctx.scale(this.dir, 1);
    if (this.stun > 0) ctx.rotate(Math.sin(this.age * 60) * 0.12);
    var elite = (this.kind === 'knight' || this.kind === 'siren' || this.kind === 'thorn') ? !!this.elite : this.maxHp >= 4;
    if (elite) {
      ctx.scale(1.14, 1.14);
      G.glow(ctx, 0, 0, this.w * 1.2, '#ffd27a', 0.3 + Math.sin(this.age * 4) * 0.08);
    }
    ctx.save();
    motionFx(this, ctx, false);
    if (!drawSheet(ctx, this, false)) ENEMY_DRAW[this.kind](ctx, this, clock(this) + this.baseX);
    ctx.restore();
    var room = SC.currentRoom;
    if (room) regionTrait(ctx, this, room.zone, this.age + this.baseX);
    if (elite) G.poly(ctx, [-7, -this.h * 0.72, -8, -this.h * 0.72 - 8, -3, -this.h * 0.72 - 4, 0, -this.h * 0.72 - 10, 3, -this.h * 0.72 - 4, 8, -this.h * 0.72 - 8, 7, -this.h * 0.72], '#ffd27a');
    ctx.restore();
    // Marcas de ataque en el suelo y aura de cambio de fase
    if (this.rootT > 0) {
      var rx = this.rootX - camera.x, ry = this.rootY - camera.y, k = 1 - this.rootT / 0.75;
      G.glow(ctx, rx, ry, 30 + k * 14, '#c0d88a', 0.35 + k * 0.5);
      for (var rq = -1; rq <= 1; rq++) G.poly(ctx, [rx + rq * 26 - 4, ry, rx + rq * 26, ry - 6 - k * 10, rx + rq * 26 + 4, ry], '#c0d88a');
    }
    if (this.kind === 'siren' && this.special === 'rain' && this.telegraph > 0) {
      var sx2 = this.rootX - camera.x;
      var sg = ctx.createLinearGradient(0, 0, 0, SC.VIEW_H);
      sg.addColorStop(0, 'rgba(217,184,255,0)'); sg.addColorStop(1, 'rgba(217,184,255,0.35)');
      ctx.fillStyle = sg; ctx.fillRect(sx2 - 34, 0, 68, SC.VIEW_H);
    }
    if (this.phaseFx > 0) {
      var pk = 1 - this.phaseFx;
      G.ring(ctx, x, y, 18 + pk * 70, 'rgba(255,210,122,' + (1 - pk) + ')', 3);
      G.glow(ctx, x, y, 50, '#ffd27a', 0.6 * (1 - pk));
    }
    // Aviso antes de un ataque especial
    if (this.windup > 0) {
      var wy = y - this.h / 2 - 20;
      G.glow(ctx, x, wy, 16, '#ff6a5a', 0.9);
      ctx.fillStyle = '#ffe29a'; ctx.fillRect(x - 1.5, wy - 7, 3, 8); ctx.fillRect(x - 1.5, wy + 3, 3, 3);
    }
    if (this.stun > 0.25) {
      for (var i = 0; i < 3; i++) {
        var a = this.age * 7 + i * TAU / 3;
        G.circle(ctx, x + Math.cos(a) * 11, y - 18 + Math.sin(a) * 3, 2, '#ffe28a');
      }
    }
    if (this.phaseMax > 1 && this.burrow <= 0) {
      for (var pp = 0; pp < this.phaseMax; pp++) {
        G.circle(ctx, x + (pp - (this.phaseMax - 1) / 2) * 7, y - this.h / 2 - 18, 2.1, pp < this.phase ? '#ffd27a' : 'rgba(255,255,255,0.22)');
      }
    }
    if (this.hp < this.maxHp && this.maxHp > 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - 13, y - this.h / 2 - 12, 26, 4);
      ctx.fillStyle = '#e06a72'; ctx.fillRect(x - 12, y - this.h / 2 - 11, 24 * SC.clamp(this.hp / this.maxHp, 0, 1), 2);
    }
  };

  // ---------- Jefes ----------

  var LOOK = {
    guardian: 'knight', warden: 'wraith', vacio: 'void', carcelero: 'knight', arana: 'spider', molino: 'mill',
    sacerdote: 'wraith', jabali: 'beast', buho: 'bird', espejo: 'mirror', gusano: 'worm', campana: 'bell',
    tejedora: 'spider', guardia: 'knight', llorona: 'wraith', rey: 'king', dragon: 'bird', nihil: 'void',
    alba1: 'plant', alba2: 'plant', alba3: 'furnace', alba4: 'choir', alba5: 'library', alba6: 'sun',
    fenix: 'phoenix', yeti: 'yeti', leviatan: 'angler', relojero: 'clock',
    ignis: 'furnace', marea: 'angler', coloso: 'mill', serafin: 'choir', vigia: 'mirror', devorador: 'worm',
    reina: 'king', titan: 'knight', durmiente: 'void', aurora: 'sun'
  };
  var BASE_STYLE = {
    guardian: { color: '#4a5266', eye: '#e6cf86' },
    warden: { color: '#3c3550', eye: '#e6cf86' },
    vacio: { color: '#2a2444', eye: '#c8a6ff' }
  };

  var BODY = {
    knight: function (ctx, b, w, h, k) {
      var step = Math.sin(k.t * 7) * Math.min(1, Math.abs(b.vx) / 60) * 5;
      G.line(ctx, [-w * 0.2, h * 0.2, -w * 0.24 + step, h * 0.48], k.dark, 9);
      G.line(ctx, [w * 0.2, h * 0.2, w * 0.24 - step, h * 0.48], k.dark, 9);
      G.poly(ctx, [-w * 0.3, -h * 0.2, -w * 0.6, h * 0.4 + Math.sin(k.t * 3) * 3, -w * 0.15, h * 0.25], k.dark);
      G.poly(ctx, [-w * 0.42, h * 0.28, -w * 0.45, -h * 0.2, 0, -h * 0.3, w * 0.45, -h * 0.2, w * 0.4, h * 0.28, 0, h * 0.36], k.main);
      G.line(ctx, [0, -h * 0.24, 0, h * 0.3], k.light, 2);
      G.circle(ctx, -w * 0.4, -h * 0.16, w * 0.17, k.light);
      G.circle(ctx, w * 0.4, -h * 0.16, w * 0.17, k.light);
      G.poly(ctx, [-w * 0.22, -h * 0.22, -w * 0.24, -h * 0.5, 0, -h * 0.6, w * 0.24, -h * 0.5, w * 0.22, -h * 0.22], k.light);
      G.poly(ctx, [-w * 0.22, -h * 0.48, -w * 0.46, -h * 0.72, -w * 0.08, -h * 0.55], k.main);
      G.poly(ctx, [w * 0.22, -h * 0.48, w * 0.46, -h * 0.72, w * 0.08, -h * 0.55], k.main);
      ctx.fillStyle = '#0a0a10'; ctx.fillRect(-w * 0.18, -h * 0.43, w * 0.38, h * 0.11);
      eye(ctx, -w * 0.05, -h * 0.375, 3, 2, k.eye); eye(ctx, w * 0.13, -h * 0.375, 3, 2, k.eye);
      var raise = b.attack === 'slam' || b.attack === 'leap' ? -1.3 : b.attack === 'charge' ? 0.05 : 0.6 + Math.sin(k.t * 2) * 0.08;
      ctx.save(); ctx.translate(w * 0.38, 0); ctx.rotate(raise);
      G.line(ctx, [-6, 0, w * 0.65, 0], '#4a382a', 5);
      G.poly(ctx, [w * 0.45, -13, w * 0.8, -16, w * 0.85, 16, w * 0.45, 13], k.light);
      G.line(ctx, [w * 0.8, -15, w * 0.84, 15], '#ffffff', 1.4);
      ctx.restore();
    },
    wraith: function (ctx, b, w, h, k) {
      var i, pts = [-w * 0.2, -h * 0.28];
      for (i = 0; i <= 6; i++) {
        pts.push(-w * 0.52 + i * w * 0.173, h * (i % 2 ? 0.34 : 0.52) + Math.sin(k.t * 5 + i) * 4);
      }
      pts.push(w * 0.2, -h * 0.28);
      G.poly(ctx, pts, k.main);
      G.line(ctx, [0, -h * 0.1, Math.sin(k.t * 2) * 3, h * 0.3], k.dark, 3);
      ctx.fillStyle = k.light; ctx.beginPath(); ctx.ellipse(0, -h * 0.25, w * 0.32, h * 0.32, 0, Math.PI * 0.85, Math.PI * 2.15); ctx.fill();
      G.ellipse(ctx, 3, -h * 0.22, w * 0.2, h * 0.2, '#0a0810');
      var cast = b.attack ? -10 : 0;
      for (i = -1; i <= 1; i += 2) {
        var hx = i * w * 0.62, hy = Math.sin(k.t * 3 + i) * 5 + cast;
        G.line(ctx, [i * w * 0.25, -h * 0.05, i * w * 0.46, h * 0.08, hx, hy], k.main, 5);
        G.glow(ctx, hx, hy, b.attack ? 30 : 16, k.eye, 0.8);
        G.circle(ctx, hx, hy, 4, k.eye);
      }
      eye(ctx, -1, -h * 0.24, 2.6, 4, k.eye); eye(ctx, 10, -h * 0.24, 2.2, 3.6, k.eye);
      if (b.kind === 'llorona') {
        for (i = 0; i < 2; i++) {
          var d = (k.t * 1.4 + i * 0.5) % 1;
          G.ellipse(ctx, -1 + i * 11, -h * 0.18 + d * h * 0.4, 1.8, 3, 'rgba(160,200,240,' + (1 - d) + ')');
        }
      }
    },
    beast: function (ctx, b, w, h, k) {
      var run = Math.sin(k.t * (b.attack === 'charge' ? 24 : 9)) * Math.min(1, Math.abs(b.vx) / 40);
      for (var i = 0; i < 4; i++) {
        var lx = -w * 0.34 + i * w * 0.22, s = run * (i % 2 ? 7 : -7);
        G.line(ctx, [lx, h * 0.15, lx + s, h * 0.47], i % 2 ? k.dark : k.main, 8);
      }
      G.ellipse(ctx, -w * 0.06, 0, w * 0.48, h * 0.34, k.main);
      for (i = 0; i < 6; i++) G.poly(ctx, [-w * 0.42 + i * 9, -h * 0.22, -w * 0.42 + i * 9, -h * 0.5 - (i % 2) * 5, -w * 0.28 + i * 9, -h * 0.28], k.light);
      G.ellipse(ctx, w * 0.32, h * 0.06, w * 0.24, h * 0.27, k.light);
      G.ellipse(ctx, w * 0.53, h * 0.16, w * 0.1, h * 0.13, k.dark);
      ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(w * 0.4, h * 0.24); ctx.quadraticCurveTo(w * 0.68, h * 0.28, w * 0.64, -h * 0.06); ctx.stroke();
      eye(ctx, w * 0.36, -h * 0.05, 3.4, 2.6, k.eye);
      if (b.attack === 'charge') {
        for (i = 0; i < 3; i++) G.circle(ctx, w * 0.62 + i * 5, h * 0.12 - i * 3, 3 + i, 'rgba(220,220,230,' + (0.4 - i * 0.1) + ')');
      }
    },
    spider: function (ctx, b, w, h, k) {
      for (var s = -1; s <= 1; s += 2) {
        for (var i = 0; i < 4; i++) {
          var phase = Math.sin(k.t * 8 + i * 1.6 + s) * 4;
          var kx = s * (w * 0.4 + i * 6), ky = -h * 0.36 + i * 7 + phase;
          G.line(ctx, [s * w * 0.12, i * 3 - 4, kx, ky, s * (w * 0.55 + i * 5), h * 0.46 - Math.max(0, phase)], k.dark, 3.6);
          G.circle(ctx, kx, ky, 2.4, k.light);
        }
      }
      G.ellipse(ctx, -w * 0.18, -h * 0.06, w * 0.3, h * 0.32 + Math.sin(k.t * 4), k.main);
      G.poly(ctx, [-w * 0.2, -h * 0.28, -w * 0.08, -h * 0.06, -w * 0.2, h * 0.14, -w * 0.32, -h * 0.06], SC.shade(k.eye, 0.55));
      G.ellipse(ctx, w * 0.18, h * 0.08, w * 0.22, h * 0.22, k.light);
      eye(ctx, w * 0.22, 0, 3, 3, k.eye); eye(ctx, w * 0.34, h * 0.03, 2.4, 2.4, k.eye);
      G.circle(ctx, w * 0.14, -h * 0.03, 1.8, k.eye); G.circle(ctx, w * 0.29, -h * 0.08, 1.5, k.eye);
      G.line(ctx, [w * 0.24, h * 0.22, w * 0.3, h * 0.36], '#e8e0c8', 2.4);
      G.line(ctx, [w * 0.36, h * 0.2, w * 0.36, h * 0.34], '#e8e0c8', 2.4);
    },
    bird: function (ctx, b, w, h, k) {
      var flap = Math.sin(k.t * 8), i;
      var dragon = b.kind === 'dragon';
      for (var s = -1; s <= 1; s += 2) {
        var pts = [s * w * 0.18, -h * 0.1, s * w * 0.6, -h * 0.55 - flap * 14, s * w * 1.05, -h * 0.28 - flap * 24];
        for (i = 3; i >= 0; i--) pts.push(s * (w * 0.24 + i * w * 0.19), h * (i % 2 ? 0.2 : 0.02) - flap * i * 6);
        G.poly(ctx, pts, s < 0 ? k.dark : k.main);
        G.line(ctx, [s * w * 0.18, -h * 0.1, s * w * 0.6, -h * 0.55 - flap * 14, s * w * 1.05, -h * 0.28 - flap * 24], k.light, 3);
      }
      if (dragon) {
        for (i = 5; i > 0; i--) G.circle(ctx, -w * 0.2 - i * 8, h * 0.2 + Math.sin(k.t * 4 - i * 0.7) * i * 2, 9 - i, k.main);
      }
      G.ellipse(ctx, 0, h * 0.05, w * 0.3, h * 0.4, k.main);
      for (i = 0; i < 3; i++) G.ring(ctx, 0, h * 0.02 + i * 7, 9, k.light, 1.4, 0.5, 2.6);
      G.circle(ctx, w * 0.1, -h * 0.28, w * 0.22, k.light);
      G.poly(ctx, [-w * 0.04, -h * 0.42, -w * 0.14, -h * 0.68, w * 0.08, -h * 0.48], k.main);
      G.poly(ctx, [w * 0.18, -h * 0.46, w * 0.34, -h * 0.68, w * 0.28, -h * 0.38], k.main);
      eye(ctx, w * 0.06, -h * 0.3, 4.4, 4.4, k.eye); eye(ctx, w * 0.24, -h * 0.3, 3.6, 3.6, k.eye);
      G.poly(ctx, [w * 0.26, -h * 0.22, w * (dragon ? 0.52 : 0.38), -h * 0.12, w * 0.2, -h * 0.1], '#d9b46a');
    },
    mill: function (ctx, b, w, h, k) {
      G.poly(ctx, [-w * 0.34, h * 0.48, -w * 0.18, -h * 0.2, w * 0.18, -h * 0.2, w * 0.34, h * 0.48], k.main);
      for (var j = 0; j < 4; j++) G.line(ctx, [-w * 0.28 + j * 2, h * 0.36 - j * 9, w * 0.28 - j * 2, h * 0.36 - j * 9], k.dark, 2);
      ctx.save(); ctx.translate(0, -h * 0.18); ctx.rotate(k.t * (b.attack ? 9 : 1.4));
      for (var i = 0; i < 4; i++) {
        ctx.rotate(TAU / 4);
        G.line(ctx, [0, 0, w * 0.76, 0], '#d8d0b8', 6);
        G.circle(ctx, w * 0.76, 0, 5, '#e8e0c8');
        G.poly(ctx, [w * 0.22, 3, w * 0.68, 3, w * 0.68, 15, w * 0.3, 12], k.light);
      }
      ctx.restore();
      G.circle(ctx, 0, -h * 0.18, w * 0.18, '#d8d0b8');
      eye(ctx, -5, -h * 0.2, 3, 3.6, k.eye); eye(ctx, 6, -h * 0.2, 3, 3.6, k.eye);
    },
    mirror: function (ctx, b, w, h, k) {
      G.ring(ctx, 0, -h * 0.04, w * 0.44, k.light, 5);
      G.ellipse(ctx, 0, -h * 0.04, w * 0.42, h * 0.46, k.main);
      G.line(ctx, [-w * 0.3, -h * 0.34, -2, -h * 0.06, -w * 0.18, h * 0.28], '#dff6ff', 1.4);
      G.line(ctx, [-2, -h * 0.06, w * 0.34, h * 0.08], '#dff6ff', 1.4);
      var shine = (k.t * 0.7) % 1;
      G.line(ctx, [-w * 0.3 + shine * w * 0.6, -h * 0.3, -w * 0.4 + shine * w * 0.6, h * 0.1], 'rgba(255,255,255,0.35)', 5);
      eye(ctx, -6, -h * 0.12, 3, 4, k.eye); eye(ctx, 10, -h * 0.1, 3, 4, k.eye);
      for (var i = 0; i < 6; i++) {
        var a = k.t * 1.2 + i * TAU / 6, px = Math.cos(a) * w * 0.68, py = Math.sin(a) * h * 0.55;
        G.poly(ctx, [px, py - 9, px + 5, py + 2, px - 3, py + 7], i % 2 ? k.eye : k.light);
      }
    },
    worm: function (ctx, b, w, h, k) {
      for (var i = 5; i >= 1; i--) {
        var x = w * 0.2 - i * w * 0.17, y = h * 0.22 - Math.abs(Math.sin(k.t * 5 - i * 0.8)) * 12;
        G.circle(ctx, x, y, h * (0.36 - i * 0.028), i % 2 ? k.main : k.dark);
        G.ring(ctx, x, y, h * (0.27 - i * 0.025), k.light, 2, 3.6, 5.8);
      }
      var open = b.attack ? 0.55 : 0.2 + Math.abs(Math.sin(k.t * 3)) * 0.15;
      ctx.save(); ctx.translate(w * 0.26, 0);
      G.circle(ctx, 0, 0, h * 0.44, k.light);
      G.poly(ctx, [0, 0, Math.cos(-open) * h * 0.46, Math.sin(-open) * h * 0.46, h * 0.46, 0, Math.cos(open) * h * 0.46, Math.sin(open) * h * 0.46], '#200c10');
      for (i = 0; i < 4; i++) {
        var r = h * (0.18 + i * 0.08);
        G.circle(ctx, Math.cos(-open) * r, Math.sin(-open) * r, 2.4, '#f0e8d0');
        G.circle(ctx, Math.cos(open) * r, Math.sin(open) * r, 2.4, '#f0e8d0');
      }
      eye(ctx, -2, -h * 0.28, 3.4, 3.4, k.eye);
      ctx.restore();
    },
    bell: function (ctx, b, w, h, k) {
      var swing = Math.sin(k.t * 3) * (b.attack ? 0.35 : 0.12);
      ctx.save(); ctx.translate(0, -h * 0.5); ctx.rotate(swing); ctx.translate(0, h * 0.5);
      G.ring(ctx, 0, -h * 0.44, 8, k.light, 4);
      ctx.fillStyle = k.main; ctx.beginPath(); ctx.moveTo(-w * 0.5, h * 0.3);
      ctx.quadraticCurveTo(-w * 0.3, h * 0.18, -w * 0.28, -h * 0.14);
      ctx.quadraticCurveTo(-w * 0.2, -h * 0.4, 0, -h * 0.4);
      ctx.quadraticCurveTo(w * 0.2, -h * 0.4, w * 0.28, -h * 0.14);
      ctx.quadraticCurveTo(w * 0.3, h * 0.18, w * 0.5, h * 0.3); ctx.closePath(); ctx.fill();
      G.line(ctx, [-w * 0.46, h * 0.27, w * 0.46, h * 0.27], k.light, 5);
      G.line(ctx, [-w * 0.27, -h * 0.1, w * 0.27, -h * 0.1], k.light, 2);
      G.line(ctx, [4, -h * 0.34, -3, -h * 0.1, 5, h * 0.06], '#08060a', 2);
      eye(ctx, -8, h * 0.05, 4, 3, k.eye); eye(ctx, 11, h * 0.05, 4, 3, k.eye);
      G.circle(ctx, -swing * 40, h * 0.42, 7, k.dark);
      ctx.restore();
      if (b.attack) {
        var r = (k.t * 2) % 1;
        G.ring(ctx, 0, 0, w * (0.5 + r), SC.shade(k.eye, 1 - r), 2);
      }
    },
    king: function (ctx, b, w, h, k) {
      BODY.knight(ctx, b, w, h, k);
      G.poly(ctx, [-w * 0.26, -h * 0.55, -w * 0.3, -h * 0.82, -w * 0.12, -h * 0.66, 0, -h * 0.9, w * 0.12, -h * 0.66, w * 0.3, -h * 0.82, w * 0.26, -h * 0.55], '#d9b46a');
      G.circle(ctx, 0, -h * 0.64, 3, '#e06a74');
      G.glow(ctx, 0, -h * 0.7, 26, '#ffd98a', 0.4);
    },
    void: function (ctx, b, w, h, k) {
      var i;
      for (i = 0; i < 7; i++) {
        var a = 0.4 + i * 0.39;
        ctx.strokeStyle = k.main; ctx.lineWidth = 7 - (i % 3) * 1.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(Math.cos(a) * w * 0.7 + Math.sin(k.t * 3 + i) * 14, Math.sin(a) * h * 0.5,
          Math.cos(a) * w * 0.82 + Math.sin(k.t * 2 + i * 2) * 18, Math.sin(a) * h * 0.72);
        ctx.stroke();
      }
      G.ellipse(ctx, 0, -h * 0.05, w * 0.4, h * 0.4, k.main);
      G.ellipse(ctx, 0, -h * 0.02, w * 0.22, h * 0.24, '#030206');
      G.glow(ctx, 0, 0, w * 0.45, k.eye, 0.4 + Math.sin(k.t * 4) * 0.15);
      for (i = -2; i <= 2; i++) {
        G.poly(ctx, [i * w * 0.14 - 5, -h * 0.38 + Math.abs(i) * 4, i * w * 0.21, -h * 0.74 + Math.abs(i) * 9 + Math.sin(k.t * 3 + i) * 3, i * w * 0.14 + 5, -h * 0.38 + Math.abs(i) * 4], k.light);
      }
      eye(ctx, -w * 0.13, -h * 0.17, 4.4, 3, k.eye); eye(ctx, w * 0.15, -h * 0.17, 4.4, 3, k.eye);
      eye(ctx, 1, h * 0.04, 3, 5, k.eye);
    },
    plant: function (ctx, b, w, h, k) {
      var i;
      for (i = -2; i <= 2; i++) G.line(ctx, [i * 5, h * 0.15, i * 12 + Math.sin(k.t * 2 + i) * 3, h * 0.34, i * 16, h * 0.48], k.dark, 5);
      var bloom = b.attack ? 1.2 : 1 + Math.sin(k.t * 2) * 0.06;
      for (i = 0; i < 9; i++) {
        var a = i * TAU / 9 + Math.sin(k.t * 0.8) * 0.2;
        G.ellipse(ctx, Math.cos(a) * w * 0.34 * bloom, -h * 0.1 + Math.sin(a) * h * 0.34 * bloom, w * 0.24, h * 0.11, i % 2 ? k.main : k.light, a);
      }
      G.circle(ctx, 0, -h * 0.1, w * 0.25, k.dark);
      G.glow(ctx, 0, -h * 0.1, w * 0.42, k.eye, 0.4);
      eye(ctx, 0, -h * 0.1, 7, 9, k.eye);
      G.ellipse(ctx, 1, -h * 0.1, 2, 7, '#101408');
    },
    furnace: function (ctx, b, w, h, k) {
      G.line(ctx, [-w * 0.28, h * 0.3, -w * 0.34, h * 0.48], k.dark, 10);
      G.line(ctx, [w * 0.28, h * 0.3, w * 0.34, h * 0.48], k.dark, 10);
      ctx.fillStyle = k.dark; ctx.fillRect(-w * 0.34, -h * 0.66, w * 0.17, h * 0.3);
      G.poly(ctx, [-w * 0.46, h * 0.34, -w * 0.4, -h * 0.4, w * 0.4, -h * 0.4, w * 0.46, h * 0.34], k.main);
      G.line(ctx, [-w * 0.42, -h * 0.22, w * 0.42, -h * 0.22], k.light, 4);
      G.ellipse(ctx, 2, h * 0.09, w * 0.28, h * 0.2, '#120806');
      var hot = b.attack ? 1 : 0.5 + Math.sin(k.t * 5) * 0.12;
      G.glow(ctx, 2, h * 0.09, w * 0.55, '#ff8a3a', hot);
      for (var i = -2; i <= 2; i++) {
        var f = Math.abs(Math.sin(k.t * 9 + i * 1.7)) * h * 0.14 * (b.attack ? 1.6 : 1);
        G.poly(ctx, [i * 6 - 3, h * 0.22, i * 6, h * 0.14 - f, i * 6 + 5, h * 0.22], i % 2 ? '#ffc45e' : '#ff7a3a');
        G.line(ctx, [i * 7 + 2, h * 0.0, i * 7 + 2, h * 0.22], k.dark, 2);
      }
      eye(ctx, -9, -h * 0.31, 4, 2.6, k.eye); eye(ctx, 12, -h * 0.31, 4, 2.6, k.eye);
      for (var s = 0; s < 3; s++) {
        var d = (k.t * 0.8 + s * 0.33) % 1;
        G.circle(ctx, -w * 0.25 + Math.sin(d * 5) * 5, -h * 0.68 - d * 30, 4 + d * 8, 'rgba(160,150,150,' + (0.4 * (1 - d)) + ')');
      }
    },
    choir: function (ctx, b, w, h, k) {
      for (var i = 2; i >= 0; i--) {
        var x = (i - 1) * w * 0.32, y = (i === 1 ? -h * 0.14 : h * 0.08) + Math.sin(k.t * 3 + i * 2) * 5;
        G.poly(ctx, [x - w * 0.2, h * 0.48, x - w * 0.14, y, x + w * 0.14, y, x + w * 0.2, h * 0.48], i === 1 ? k.main : k.dark);
        G.ellipse(ctx, x, y - 3, w * 0.15, h * 0.18, k.light);
        G.ellipse(ctx, x - 4, y - 7, 2.4, 1.4, '#0c0a12'); G.ellipse(ctx, x + 6, y - 7, 2.4, 1.4, '#0c0a12');
        var open = b.attack ? 7 : 2.5 + Math.abs(Math.sin(k.t * 4 + i)) * 3;
        G.ellipse(ctx, x + 1, y + 4, 3.4, open, '#0c0a12');
        G.glow(ctx, x + 1, y + 4, 14, k.eye, 0.5);
        var n = (k.t * 0.8 + i * 0.4) % 1;
        G.circle(ctx, x + 8 + n * 16, y - n * 32, 2.4, SC.shade(k.eye, 1 - n));
        G.line(ctx, [x + 10 + n * 16, y - n * 32, x + 10 + n * 16, y - 9 - n * 32], SC.shade(k.eye, 1 - n), 1.4);
      }
    },
    library: function (ctx, b, w, h, k) {
      var step = Math.sin(k.t * 6) * 5;
      G.line(ctx, [-w * 0.22, h * 0.26, -w * 0.28 + step, h * 0.48], k.dark, 8);
      G.line(ctx, [w * 0.22, h * 0.26, w * 0.28 - step, h * 0.48], k.dark, 8);
      ctx.fillStyle = k.main; ctx.fillRect(-w * 0.4, -h * 0.46, w * 0.8, h * 0.76);
      var cols = ['#8a4a40', '#4a6076', '#7a7040', '#66487a'];
      for (var r = 0; r < 3; r++) {
        ctx.fillStyle = k.dark; ctx.fillRect(-w * 0.34, -h * 0.4 + r * h * 0.23, w * 0.68, h * 0.18);
        for (var i = 0; i < 7; i++) {
          var bh = h * (0.1 + G.hash(r * 9 + i) * 0.07);
          ctx.fillStyle = cols[(r + i) % 4]; ctx.fillRect(-w * 0.32 + i * w * 0.093, -h * 0.22 + r * h * 0.23 - bh, w * 0.07, bh);
        }
      }
      G.line(ctx, [-w * 0.46, -h * 0.46, w * 0.46, -h * 0.46], k.light, 5);
      eye(ctx, -7, -h * 0.07, 4.4, 3.4, k.eye); eye(ctx, 12, -h * 0.07, 4.4, 3.4, k.eye);
      for (var p = 0; p < 4; p++) {
        var a = k.t * 1.5 + p * TAU / 4, px = Math.cos(a) * w * 0.72, py = Math.sin(a) * h * 0.3 - h * 0.1;
        ctx.fillStyle = '#e4dab8'; ctx.fillRect(px - 5, py - 4, 10 * Math.abs(Math.cos(k.t * 3 + p)) + 1, 8);
      }
    },
    sun: function (ctx, b, w, h, k) {
      G.glow(ctx, 0, 0, w * 1.7, '#ffcf6a', 0.5 + Math.sin(k.t * 3) * 0.1);
      ctx.save(); ctx.rotate(k.t * (b.attack ? 2.4 : 0.5));
      for (var i = 0; i < 14; i++) {
        ctx.rotate(TAU / 14);
        var len = w * (i % 2 ? 0.74 : 0.9) + Math.sin(k.t * 4 + i) * 4;
        G.poly(ctx, [w * 0.34, -6, len, 0, w * 0.34, 6], i % 2 ? '#e89a4a' : '#ffd070');
      }
      ctx.restore();
      G.circle(ctx, 0, 0, w * 0.42, k.main);
      G.circle(ctx, 0, 0, w * 0.34, '#ffe9a8');
      G.ellipse(ctx, -9, -5, 4.4, b.phase >= 2 ? 6 : 2, '#4a2c10', 0.2);
      G.ellipse(ctx, 11, -5, 4.4, b.phase >= 2 ? 6 : 2, '#4a2c10', -0.2);
      ctx.strokeStyle = '#4a2c10'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-12, 9);
      ctx.quadraticCurveTo(1, b.phase >= 2 ? 2 : 20, 14, 9); ctx.stroke();
    }
  };

  BODY.phoenix = function (ctx, b, w, h, k) {
    var flap = Math.sin(k.t * 7), i, s;
    for (i = 6; i > 0; i--) {
      var tx = -w * 0.2 - i * 9, ty = h * 0.2 + Math.sin(k.t * 5 - i * 0.6) * i * 2.4;
      G.glow(ctx, tx, ty, 18, '#ff7a30', 0.55 - i * 0.05);
      G.ellipse(ctx, tx, ty, 11 - i, 5 - i * 0.5, i % 2 ? '#ff9a3c' : '#ffd070', -0.2);
    }
    for (s = -1; s <= 1; s += 2) {
      for (i = 0; i < 5; i++) {
        var a = s * (0.2 + i * 0.1), len = w * (0.95 - i * 0.08);
        G.poly(ctx, [s * w * 0.12, -h * 0.06 + i * 4, s * len * 0.6, -h * 0.5 - flap * 16 + i * 9, s * len, -h * 0.2 - flap * 24 + i * 13, s * w * 0.3, h * 0.02 + i * 5],
          i % 2 ? '#e8582c' : i === 0 ? '#ffb347' : k.main);
      }
    }
    G.ellipse(ctx, 0, h * 0.04, w * 0.24, h * 0.36, k.main);
    G.ellipse(ctx, 3, h * 0.1, w * 0.13, h * 0.22, '#ffb347');
    G.circle(ctx, w * 0.08, -h * 0.3, w * 0.15, k.light);
    for (i = 0; i < 3; i++) {
      G.poly(ctx, [w * 0.02 - i * 5, -h * 0.4, -w * 0.12 - i * 8, -h * 0.72 + Math.sin(k.t * 9 + i) * 4, w * 0.04 - i * 3, -h * 0.45], '#ffd070');
    }
    G.poly(ctx, [w * 0.2, -h * 0.34, w * 0.42, -h * 0.24, w * 0.2, -h * 0.22], '#f0c060');
    eye(ctx, w * 0.11, -h * 0.32, 3.6, 3, k.eye);
  };
  BODY.yeti = function (ctx, b, w, h, k) {
    var step = Math.sin(k.t * 5) * Math.min(1, Math.abs(b.vx) / 40) * 6, i, s;
    G.line(ctx, [-w * 0.18, h * 0.18, -w * 0.24 + step, h * 0.46], k.dark, 13);
    G.line(ctx, [w * 0.18, h * 0.18, w * 0.24 - step, h * 0.46], k.dark, 13);
    G.ellipse(ctx, 0, -h * 0.04, w * 0.42, h * 0.36, k.main);
    for (i = 0; i < 12; i++) {
      var x = -w * 0.38 + i * w * 0.07;
      G.poly(ctx, [x - 4, h * 0.16, x, h * 0.34 + Math.sin(k.t * 3 + i) * 2, x + 5, h * 0.16], k.main);
    }
    var raise = b.attack ? -h * 0.34 : Math.sin(k.t * 2) * 3;
    for (s = -1; s <= 1; s += 2) {
      G.line(ctx, [s * w * 0.32, -h * 0.16, s * w * 0.56, h * 0.04 + raise * 0.5, s * w * 0.5, h * 0.3 + raise], k.light, 12);
      G.circle(ctx, s * w * 0.5, h * 0.3 + raise, 8, k.dark);
    }
    G.ellipse(ctx, w * 0.04, -h * 0.28, w * 0.22, h * 0.18, k.light);
    G.ellipse(ctx, w * 0.08, -h * 0.24, w * 0.15, h * 0.11, '#31435c');
    eye(ctx, w * 0.02, -h * 0.27, 3.2, 2.4, k.eye); eye(ctx, w * 0.16, -h * 0.27, 3.2, 2.4, k.eye);
    G.line(ctx, [-2, -h * 0.18, 2, -h * 0.14, 6, -h * 0.18, 10, -h * 0.14, 14, -h * 0.18], '#ffffff', 1.4);
    for (s = -1; s <= 1; s += 2) {
      G.poly(ctx, [s * w * 0.14, -h * 0.4, s * w * 0.4, -h * 0.62, s * w * 0.28, -h * 0.36], '#dff4ff');
      G.poly(ctx, [s * w * 0.34, -h * 0.22, s * w * 0.46, -h * 0.46, s * w * 0.46, -h * 0.18], '#aadcff');
    }
  };
  BODY.angler = function (ctx, b, w, h, k) {
    var i, swim = Math.sin(k.t * 4);
    G.poly(ctx, [-w * 0.3, 0, -w * 0.72, -h * 0.34 + swim * 6, -w * 0.58, 0, -w * 0.72, h * 0.34 - swim * 6], k.dark);
    G.ellipse(ctx, 0, h * 0.04, w * 0.45, h * 0.38 + swim, k.main);
    for (i = 0; i < 5; i++) G.poly(ctx, [-w * 0.3 + i * 9, -h * 0.27, -w * 0.34 + i * 9, -h * 0.55 + Math.sin(k.t * 5 + i) * 3, -w * 0.18 + i * 9, -h * 0.3], k.light);
    var open = b.attack ? h * 0.2 : h * 0.09 + Math.abs(swim) * 3;
    G.poly(ctx, [w * 0.04, h * 0.1, w * 0.46, h * 0.1 - open, w * 0.44, h * 0.1 + open], '#06141a');
    for (i = 0; i < 5; i++) {
      var fx = w * 0.14 + i * w * 0.065, f = (fx - w * 0.04) / (w * 0.42);
      G.poly(ctx, [fx - 2, h * 0.1 - open * f, fx, h * 0.1 - open * f + 7, fx + 2, h * 0.1 - open * f], '#e8fff8');
      G.poly(ctx, [fx - 2, h * 0.1 + open * f, fx, h * 0.1 + open * f - 7, fx + 2, h * 0.1 + open * f], '#e8fff8');
    }
    for (i = 0; i < 6; i++) G.circle(ctx, -w * 0.3 + i * 8, h * 0.18 + Math.sin(i * 2) * 4, 1.8, SC.shade('#7affdc', 0.5 + Math.sin(k.t * 3 + i) * 0.4));
    eye(ctx, w * 0.16, -h * 0.14, 5, 5, k.eye);
    var lx = w * 0.52 + Math.sin(k.t * 2) * 6, ly = -h * 0.56 + Math.cos(k.t * 2.6) * 4;
    ctx.strokeStyle = k.light; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(w * 0.04, -h * 0.34); ctx.quadraticCurveTo(w * 0.2, -h * 0.92, lx, ly); ctx.stroke();
    G.glow(ctx, lx, ly, 42, '#7affdc', 0.8 + Math.sin(k.t * 5) * 0.2);
    G.circle(ctx, lx, ly, 6, '#e8fff8');
  };
  function gear(ctx, x, y, r, rot, color, hole) {
    var pts = [], n = 10;
    for (var i = 0; i < n * 4; i++) {
      var a = rot + i * TAU / (n * 4), rr = i % 4 < 2 ? r : r * 0.8;
      pts.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    G.poly(ctx, pts, color);
    G.circle(ctx, x, y, r * 0.3, hole);
  }
  BODY.clock = function (ctx, b, w, h, k) {
    var step = Math.sin(k.t * 6) * Math.min(1, Math.abs(b.vx) / 40) * 5;
    G.line(ctx, [-w * 0.18, h * 0.28, -w * 0.3 + step, h * 0.48], k.dark, 6);
    G.line(ctx, [w * 0.18, h * 0.28, w * 0.3 - step, h * 0.48], k.dark, 6);
    gear(ctx, -w * 0.46, -h * 0.12, w * 0.24, k.t * 1.6, k.light, k.dark);
    gear(ctx, w * 0.46, h * 0.1, w * 0.19, -k.t * 2.1, k.light, k.dark);
    G.poly(ctx, [-w * 0.34, h * 0.34, -w * 0.28, -h * 0.2, w * 0.28, -h * 0.2, w * 0.34, h * 0.34], k.main);
    var swing = Math.sin(k.t * 3) * 0.5;
    G.line(ctx, [0, h * 0.02, Math.sin(swing) * h * 0.26, h * 0.02 + Math.cos(swing) * h * 0.26], '#d9b46a', 2.4);
    G.circle(ctx, Math.sin(swing) * h * 0.26, h * 0.02 + Math.cos(swing) * h * 0.26, 5, '#ffe29a');
    G.circle(ctx, 0, -h * 0.24, w * 0.3, '#d9b46a');
    G.circle(ctx, 0, -h * 0.24, w * 0.25, '#f4ead0');
    for (var i = 0; i < 12; i++) {
      var a = i * TAU / 12;
      G.circle(ctx, Math.cos(a) * w * 0.2, -h * 0.24 + Math.sin(a) * w * 0.2, 1.1, '#3a2c18');
    }
    var fast = b.attack ? 9 : 1.2;
    G.line(ctx, [0, -h * 0.24, Math.cos(k.t * fast) * w * 0.18, -h * 0.24 + Math.sin(k.t * fast) * w * 0.18], '#3a2c18', 2);
    G.line(ctx, [0, -h * 0.24, Math.cos(k.t * fast / 8) * w * 0.12, -h * 0.24 + Math.sin(k.t * fast / 8) * w * 0.12], '#3a2c18', 3);
    eye(ctx, -6, -h * 0.28, 2.6, 2.6, k.eye); eye(ctx, 8, -h * 0.28, 2.6, 2.6, k.eye);
    G.poly(ctx, [-w * 0.22, -h * 0.44, -w * 0.16, -h * 0.66, w * 0.16, -h * 0.66, w * 0.22, -h * 0.44], k.dark);
    G.line(ctx, [-w * 0.34, -h * 0.43, w * 0.34, -h * 0.43], k.dark, 4);
    G.line(ctx, [-w * 0.18, -h * 0.5, w * 0.18, -h * 0.5], '#d9b46a', 3);
  };


  // ---------- Cuerpos del Acto V ----------
  BODY.golem = function (ctx, b, w, h, k) {
    var step = Math.sin(k.t * 5) * Math.min(1, Math.abs(b.vx) / 50) * 4;
    G.poly(ctx, [-w * 0.34, h * 0.5, -w * 0.38, h * 0.18, -w * 0.18, h * 0.18, -w * 0.14 + step, h * 0.5], k.dark);
    G.poly(ctx, [w * 0.34, h * 0.5, w * 0.38, h * 0.18, w * 0.18, h * 0.18, w * 0.14 - step, h * 0.5], k.dark);
    G.poly(ctx, [-w * 0.42, h * 0.22, -w * 0.5, -h * 0.2, -w * 0.28, -h * 0.34, w * 0.28, -h * 0.34, w * 0.5, -h * 0.2, w * 0.42, h * 0.22], k.main);
    G.poly(ctx, [-w * 0.28, -h * 0.34, -w * 0.2, -h * 0.58, w * 0.2, -h * 0.58, w * 0.28, -h * 0.34], k.light);
    var arm = b.attack === 'slam' || b.attack === 'charge' ? -1.2 : 0.3 + Math.sin(k.t * 2) * 0.1;
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      ctx.save(); ctx.translate(s2 * w * 0.5, -h * 0.2); ctx.rotate(s2 * arm);
      G.poly(ctx, [-8, 0, -11, h * 0.3, 0, h * 0.42, 11, h * 0.3, 8, 0], k.light);
      G.line(ctx, [-6, 6, 6, 10], k.dark, 1.5);
      ctx.restore();
    }
    G.line(ctx, [-w * 0.3, -h * 0.08, -w * 0.1, h * 0.1, w * 0.12, -h * 0.02, w * 0.3, h * 0.12], k.dark, 1.4);
    for (var m = 0; m < 4; m++) G.poly(ctx, [-w * 0.24 + m * w * 0.15, -h * 0.34, -w * 0.2 + m * w * 0.15, -h * 0.42, -w * 0.16 + m * w * 0.15, -h * 0.34], '#5a8a4a');
    G.glow(ctx, 0, -h * 0.04, 20, k.eye, 0.35 + Math.sin(k.t * 3) * 0.12);
    G.circle(ctx, 0, -h * 0.04, 5, k.eye);
    eye(ctx, -w * 0.09, -h * 0.46, 3, 2, k.eye); eye(ctx, w * 0.09, -h * 0.46, 3, 2, k.eye);
  };
  BODY.medusa = function (ctx, b, w, h, k) {
    var i, pulse = Math.sin(k.t * 2.4);
    for (i = -3; i <= 3; i++) {
      var sw = Math.sin(k.t * 3 + i) * 6;
      G.line(ctx, [i * w * 0.1, h * 0.05, i * w * 0.1 + sw, h * 0.3, i * w * 0.13 - sw, h * 0.52], 'rgba(150,200,255,0.75)', 2.6 - Math.abs(i) * 0.3);
    }
    ctx.fillStyle = k.main;
    ctx.beginPath(); ctx.ellipse(0, -h * 0.05, w * 0.46, h * (0.34 + pulse * 0.03), 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    G.ellipse(ctx, 0, -h * 0.03, w * 0.46, h * 0.07, k.light);
    for (i = 0; i < 6; i++) G.circle(ctx, -w * 0.3 + i * w * 0.12, -h * 0.18 + Math.sin(i + k.t) * 3, 2.2, 'rgba(240,250,255,0.7)');
    G.glow(ctx, 0, -h * 0.12, w * 0.5, k.eye, 0.28);
    eye(ctx, -w * 0.1, -h * 0.1, 3, 3.4, k.eye); eye(ctx, w * 0.1, -h * 0.1, 3, 3.4, k.eye);
    G.ring(ctx, 0, -h * 0.05, w * 0.58 + pulse * 3, 'rgba(160,220,255,0.3)', 1.4);
  };
  BODY.salamandra = function (ctx, b, w, h, k) {
    var run = b.attack === 'charge' || b.attack === 'leap';
    var st = Math.sin(k.t * (run ? 18 : 6)) * 4;
    G.line(ctx, [-w * 0.22, h * 0.2, -w * 0.28 + st, h * 0.5], k.dark, 7); G.line(ctx, [w * 0.22, h * 0.2, w * 0.28 - st, h * 0.5], k.dark, 7);
    G.line(ctx, [-w * 0.4, 0, -w * 0.62, h * 0.12 + Math.sin(k.t * 4) * 4, -w * 0.78, -h * 0.1], k.main, 9);
    G.poly(ctx, [-w * 0.42, h * 0.26, -w * 0.4, -h * 0.12, w * 0.3, -h * 0.16, w * 0.4, h * 0.24, 0, h * 0.32], k.main);
    for (var i = -3; i <= 3; i++) G.poly(ctx, [i * w * 0.1 - 4, -h * 0.14, i * w * 0.1, -h * 0.34 - Math.abs(Math.sin(k.t * 6 + i)) * 7, i * w * 0.1 + 4, -h * 0.14], '#ff9a3a');
    G.ellipse(ctx, w * 0.44, -h * 0.04, w * 0.2, h * 0.2, k.light);
    G.poly(ctx, [w * 0.52, h * 0.02, w * 0.66, h * 0.08, w * 0.5, h * 0.14], k.dark);
    eye(ctx, w * 0.46, -h * 0.1, 3, 2.4, k.eye);
    G.glow(ctx, -w * 0.5, h * 0.05, 22, '#ff7a30', run ? 0.6 : 0.3);
  };
  BODY.harpia = function (ctx, b, w, h, k) {
    var flap = Math.sin(k.t * 8);
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      G.poly(ctx, [s2 * w * 0.12, -h * 0.1, s2 * w * 0.5, -h * 0.6 - flap * 10, s2 * w * 0.95, -h * 0.2 - flap * 14, s2 * w * 0.75, h * 0.02 - flap * 8, s2 * w * 0.6, h * 0.14, s2 * w * 0.34, h * 0.06], k.main);
      G.line(ctx, [s2 * w * 0.12, -h * 0.1, s2 * w * 0.5, -h * 0.6 - flap * 10, s2 * w * 0.95, -h * 0.2 - flap * 14], k.light, 2);
      for (var f = 0; f < 4; f++) G.line(ctx, [s2 * w * (0.3 + f * 0.13), -h * 0.12 - flap * (3 + f * 3), s2 * w * (0.42 + f * 0.13), h * 0.08 - flap * f], k.dark, 1.2);
    }
    G.poly(ctx, [-w * 0.18, -h * 0.1, 0, h * 0.5, w * 0.18, -h * 0.1, 0, -h * 0.3], k.dark);
    G.poly(ctx, [-w * 0.12, 0, -w * 0.18, h * 0.4, -w * 0.06, h * 0.3], k.light); G.poly(ctx, [w * 0.12, 0, w * 0.18, h * 0.4, w * 0.06, h * 0.3], k.light);
    G.circle(ctx, 0, -h * 0.32, w * 0.15, k.light);
    G.poly(ctx, [-w * 0.1, -h * 0.4, -w * 0.3, -h * 0.62, w * 0.0, -h * 0.5], k.main); G.poly(ctx, [w * 0.1, -h * 0.4, w * 0.3, -h * 0.62, 0, -h * 0.5], k.main);
    G.poly(ctx, [0, -h * 0.3, w * 0.14, -h * 0.24, 0, -h * 0.2], '#e0b661');
    eye(ctx, -w * 0.05, -h * 0.34, 2.6, 2.4, k.eye); eye(ctx, w * 0.07, -h * 0.34, 2.6, 2.4, k.eye);
    G.glow(ctx, 0, -h * 0.1, w * 0.6, k.eye, 0.15);
  };
  BODY.senisa = function (ctx, b, w, h, k) {
    var i, ph = b.phase || 1, t = k.t, P3 = ph >= 3;
    // Estado de animación propio: suaviza movimiento, anticipación y mirada.
    var a = b._an || (b._an = { last: t, at: 0, atk: null, vx: 0, arm: -0.9, look: 0, lookY: 0, crouch: 0, kick: 0, blink: 0, nb: 2 });
    var dt = Math.min(0.05, Math.max(0, t - a.last)); a.last = t;
    var sm = function (cur, to, rate) { return cur + (to - cur) * Math.min(1, rate * dt); };
    if (b.attack !== a.atk) { a.atk = b.attack; a.at = 0; if (b.attack) a.kick = 1; }
    a.at += dt; a.kick = sm(a.kick, 0, 5);
    a.vx = sm(a.vx, b.vx || 0, 6);
    var run = SC.clamp(a.vx / 160, -1, 1);                       // avance (en espacio espejado)
    var pl = window.game && window.game.player, dx = 0, dy = 0;
    if (pl) { dx = ((pl.x + pl.w / 2) - (b.x + b.w / 2)) * (b.dir || 1); dy = (pl.y + pl.h / 2) - (b.y + b.h / 2); }
    a.look = sm(a.look, SC.clamp(dx / 160, -1, 1), 8); a.lookY = sm(a.lookY, SC.clamp(dy / 120, -1, 1), 8);
    // Anticipación: se agacha y se recoge (0..0.45s), se estira al soltar.
    var atk = !!b.attack, wind = atk ? SC.clamp(1 - a.at / 0.45, 0, 1) : 0;
    var rel = atk ? SC.clamp(1 - Math.abs(a.at - 0.45) / 0.3, 0, 1) * (a.at > 0.4 ? 1 : 0) : 0;
    a.crouch = sm(a.crouch, wind, 14);
    var sq = a.crouch * 0.12 - rel * 0.1, sx = 1 + sq * 0.9, sy = 1 - sq;
    var hover = Math.sin(t * 2.1) * 3.2 + Math.sin(t * 0.9) * 1.5;
    var lean = run * 0.14 + (atk ? 0.1 - wind * 0.2 : 0);
    // Parpadeo.
    a.nb -= dt; if (a.nb <= 0 && a.blink <= 0) { a.blink = 0.16; a.nb = 2 + Math.random() * 3.5; }
    if (a.blink > 0) a.blink -= dt;
    var lid = a.blink > 0 ? Math.sin((1 - a.blink / 0.16) * Math.PI) : 0;   // 0 abierto .. 1 cerrado, suave
    var eyeC = P3 ? '#ffffff' : k.eye, dress = P3 ? '#f4efe4' : k.main;

    // Hilos de ensueño alrededor (más en fases altas).
    var nT = 6 + ph * 3;
    for (i = 0; i < nT; i++) {
      var an = i * TAU / nT + t * 0.6;
      G.line(ctx, [Math.cos(an) * w * 0.3, Math.sin(an) * h * 0.2 + hover, Math.cos(an) * w * 0.9, Math.sin(an) * h * 0.55 + Math.sin(t * 2 + i) * 6 + hover], 'rgba(255,233,168,' + (0.25 + ph * 0.1) + ')', 1.1);
    }
    G.glow(ctx, 0, -h * 0.1 + hover, w * (1.1 + a.kick * 0.5 + rel * 0.4), eyeC, 0.2 + ph * 0.06 + a.kick * 0.18);

    ctx.save();
    ctx.translate(0, h * 0.5 + hover); ctx.rotate(lean); ctx.scale(sx, sy); ctx.translate(0, -h * 0.5);
    // Cabello trasero: mechones con retardo, flotan hacia arriba en fases altas.
    var lift = ph >= 2 ? 0.6 : 0.15;
    for (i = 0; i < 3; i++) {
      var d = i * 0.7, wv = Math.sin(t * 2.2 - d) * (4 + i * 2) - run * (8 + i * 4);
      var s = i % 2 ? 1 : -1;
      G.poly(ctx, [s * w * 0.12, -h * 0.4, s * (w * 0.3 + i * 5) + wv, -h * (0.18 - lift * 0.18 * (1 + i * 0.3)) , s * (w * 0.22 + i * 7) + wv * 1.6, h * (0.06 + i * 0.07 - lift * 0.1), s * w * 0.1, -h * 0.2], i === 1 ? '#2a1d38' : '#3a2a4a');
    }
    // Vestido: 3 capas con dobladillo ondulante opuesto al avance.
    var hem = function (wd, base, amp, ph0, col) {
      var pts = [-wd * 0.55, -h * 0.08, wd * 0.55, -h * 0.08], N = 7;
      for (var j = N; j >= 0; j--) {
        var f = j / N, x = wd * (2 * f - 1), yy = base + Math.sin(t * 3 + f * 5 + ph0) * amp - Math.abs(run) * 3 * f;
        pts.push(x - run * 10 * (1 - Math.abs(0.5 - f)) - Math.sin(t * 2 + ph0) * 2, yy);
      }
      G.poly(ctx, pts, col);
    };
    hem(w * 0.36, h * 0.52, 3.2, 0, P3 ? '#ddd5c4' : k.dark);
    hem(w * 0.31, h * 0.48, 2.6, 1.3, dress);
    hem(w * 0.2, h * 0.43, 2.0, 2.4, k.dark);
    // Costuras doradas que laten.
    var pulse = 0.55 + Math.sin(t * 3) * 0.25 + a.kick * 0.4;
    G.line(ctx, [0, -h * 0.04, 0.5 * run * 6, h * 0.44], 'rgba(255,233,168,' + SC.clamp(pulse, 0, 1) + ')', 1.4);
    for (i = 0; i < 4; i++) { var yy2 = h * (0.0 + i * 0.1); G.line(ctx, [-3, yy2, 3, yy2 + 3], 'rgba(255,233,168,' + SC.clamp(pulse - 0.2, 0, 1) + ')', 1); }
    // Brazo trasero: sostiene el hilo, balancea con el movimiento.
    var bx = -w * 0.2, by = -h * 0.06, bhx = -w * 0.38 - run * 6 + Math.sin(t * 1.7) * 3, bhy = h * 0.08 + Math.sin(t * 2.3) * 3 - wind * 6;
    G.line(ctx, [bx, by, (bx + bhx) / 2 - 2, (by + bhy) / 2 + 4, bhx, bhy], '#f0e2cc', 2.4);
    G.circle(ctx, bhx, bhy, 2.2, '#f0e2cc');

    // Cabeza: sigue al jugador con retardo, inclina con el cuerpo.
    var hx = a.look * 2.6 - run * 2 + Math.sin(t * 1.6) * 1.2, hy = -h * 0.3 + a.lookY * 1.5 + Math.sin(t * 2.1 - 0.5) * 1.2 + wind * 3;
    G.circle(ctx, hx, hy, w * 0.17, '#f0e2cc');
    ctx.fillStyle = ph >= 2 ? '#5a3a6a' : '#3a2a4a';
    ctx.beginPath(); ctx.ellipse(hx, hy - h * 0.04, w * 0.19, h * 0.12, 0, Math.PI, 0); ctx.fill();
    // Flequillo y mechones laterales con retardo.
    G.poly(ctx, [hx - w * 0.17, hy - h * 0.02, hx - w * 0.2 + Math.sin(t * 2.4) * 2, hy + h * 0.2 + run * -3, hx - w * 0.1, hy + h * 0.06], '#3a2a4a');
    G.poly(ctx, [hx + w * 0.17, hy - h * 0.02, hx + w * 0.2 + Math.sin(t * 2.4 + 1) * 2, hy + h * 0.2 + run * -3, hx + w * 0.1, hy + h * 0.06], '#3a2a4a');
    // Ojos: pupilas siguen; párpado al parpadear; en fase 3 caen lágrimas.
    var ex = hx + a.look * 1.8, ey = hy + a.lookY * 1.2 + 1;
    var ry = 2.6 * (1 - wind * 0.4 + rel * 0.2) * (1 - lid * 0.92);
    eye(ctx, ex - w * 0.06, ey, 2.2, Math.max(0.3, ry), eyeC); eye(ctx, ex + w * 0.07, ey, 2.2, Math.max(0.3, ry), eyeC);
    if (lid > 0.05) {   // párpado: cae desde arriba con el color de la piel y deja una pestaña oscura
      var ly = ey - 2.8 + lid * 2.7;
      G.ellipse(ctx, ex - w * 0.06, (ey - 3 + ly) / 2, 2.9, Math.max(0.2, (ly - ey + 3) / 2), '#f0e2cc');
      G.ellipse(ctx, ex + w * 0.07, (ey - 3 + ly) / 2, 2.9, Math.max(0.2, (ly - ey + 3) / 2), '#f0e2cc');
      G.line(ctx, [ex - w * 0.06 - 2.8, ly, ex - w * 0.06 + 2.8, ly + 0.3], '#3a2a4a', 1.1);
      G.line(ctx, [ex + w * 0.07 - 2.8, ly, ex + w * 0.07 + 2.8, ly + 0.3], '#3a2a4a', 1.1);
    }
    if (P3) {
      var tp = (t * 0.7) % 1;
      G.circle(ctx, ex + w * 0.07 + 2, ey + 4 + tp * h * 0.2, 1.6 * (1 - tp * 0.5), 'rgba(255,255,255,' + (0.9 - tp * 0.9) + ')');
      G.line(ctx, [hx - 3, hy + h * 0.09, hx, hy + h * 0.1 + 1, hx + 3, hy + h * 0.09], '#7a5a6a', 1);
    }
    ctx.restore();

    // Aguja de hueso: se alza al cargar, se clava al soltar, vuelve con inercia.
    var base = -0.9 + Math.sin(t * 2) * 0.15 - run * 0.2;
    var tgt = atk ? (a.at < 0.45 ? -1.9 - wind * 0.3 : 0.5 + rel * 0.2) : base;
    a.arm = sm(a.arm, tgt, atk ? 16 : 7);
    var sh = [w * 0.26, -h * 0.04 + hover - a.crouch * 5];
    var reach = 1 + rel * 0.35;
    var hand = [sh[0] + Math.cos(a.arm) * w * 0.22 * reach, sh[1] + Math.sin(a.arm) * w * 0.22 * reach];
    G.line(ctx, [sh[0], sh[1], (sh[0] + hand[0]) / 2 + 2, (sh[1] + hand[1]) / 2 + 3, hand[0], hand[1]], '#f0e2cc', 2.6);
    ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(a.arm - 0.1);
    G.line(ctx, [-w * 0.1, 0, w * 0.55 * reach, 0], '#f4ead0', 2.6); G.circle(ctx, w * 0.5 * reach, 0, 1.6, '#ffe9a8');
    G.line(ctx, [w * 0.55 * reach, 0, w * 0.72 * reach, 0], '#fffbe8', 1);
    if (rel > 0) G.glow(ctx, w * 0.7, 0, 24, '#fff2c0', 0.5 * rel);
    ctx.restore();
    // Hilo desde el ojo de la aguja hasta la mano trasera (cuelga con holgura).
    var nx = hand[0] + Math.cos(a.arm) * w * 0.5 * reach, ny = hand[1] + Math.sin(a.arm) * w * 0.5 * reach;
    var tx = -w * 0.38 - run * 6, ty = h * 0.08 + hover, sag = 14 + Math.sin(t * 3) * 3 + rel * 8, th = [];
    for (i = 0; i <= 8; i++) { var f2 = i / 8; th.push(nx + (tx - nx) * f2, ny + (ty - ny) * f2 + Math.sin(f2 * Math.PI) * sag); }
    G.line(ctx, th, 'rgba(255,233,168,0.7)', 1);
    // Fase 3: hilos deshilachados que se sueltan.
    if (P3) for (i = 0; i < 5; i++) { var fr = (t * 0.4 + i * 0.2) % 1; G.line(ctx, [Math.cos(i * 1.7) * w * 0.3, h * 0.35 + hover, Math.cos(i * 1.7) * w * 0.4 + Math.sin(t * 2 + i) * 6, h * 0.35 + hover + fr * h * 0.6], 'rgba(255,255,255,' + (0.6 - fr * 0.6) + ')', 1); }
    if (ph >= 2) G.ring(ctx, 0, -h * 0.1 + hover, w * 0.62 + Math.sin(t * 3) * 3, 'rgba(255,233,168,0.4)', 1.6);
    if (P3) G.ring(ctx, 0, -h * 0.1 + hover, w * 0.85 + Math.sin(t * 4) * 4, 'rgba(255,255,255,0.5)', 1.6);
  };

  // Detalles propios para los jefes que comparten silueta.
  var EXTRA = {
    carcelero: function (ctx, b, w, h, k) {
      for (var i = -2; i <= 2; i++) G.line(ctx, [i * 6, -h * 0.18, i * 6, h * 0.24], '#16161c', 2.4);
      var sw = Math.sin(k.t * 4) * 4, x = -w * 0.46 + sw;
      G.line(ctx, [-w * 0.34, h * 0.04, x, h * 0.22], '#8a8478', 1.6);
      G.ring(ctx, x, h * 0.28, 6, '#d9b46a', 2);
      G.line(ctx, [x, h * 0.34, x - 2, h * 0.46, x + 3, h * 0.45], '#d9b46a', 2);
    },
    guardia: function (ctx, b, w, h, k) {
      G.poly(ctx, [w * 0.12, -h * 0.24, w * 0.56, -h * 0.18, w * 0.52, h * 0.2, w * 0.34, h * 0.4, w * 0.16, h * 0.2], '#8a763e');
      G.line(ctx, [w * 0.12, -h * 0.24, w * 0.56, -h * 0.18, w * 0.52, h * 0.2, w * 0.34, h * 0.4, w * 0.16, h * 0.2, w * 0.12, -h * 0.24], '#f0d27a', 2.4);
      G.circle(ctx, w * 0.34, 0, 6, '#f0d27a');
      G.glow(ctx, w * 0.34, 0, 20, '#f0d27a', 0.4 + Math.sin(k.t * 3) * 0.2);
    },
    sacerdote: function (ctx, b, w, h, k) {
      G.ring(ctx, 0, -h * 0.58, w * 0.22, '#f0e1a8', 2.4);
      G.glow(ctx, 0, -h * 0.58, w * 0.45, '#f0e1a8', 0.45);
      G.line(ctx, [-9, -h * 0.24, 17, -h * 0.2], '#d8d0bc', 4);
      G.line(ctx, [-w * 0.56, -h * 0.4, -w * 0.56, h * 0.45], '#7a6448', 3);
      G.line(ctx, [-w * 0.7, -h * 0.28, -w * 0.42, -h * 0.28], '#d9b46a', 3);
    },
    tejedora: function (ctx, b, w, h, k) {
      for (var i = -2; i <= 2; i++) G.line(ctx, [i * 4, -h * 0.2, i * w * 0.34, -h * 0.95 + Math.sin(k.t * 2 + i) * 3], 'rgba(220,210,255,0.4)', 1);
      G.ring(ctx, 0, -h * 0.62, w * 0.34, 'rgba(220,210,255,0.35)', 1, 3.5, 5.9);
      G.ring(ctx, 0, -h * 0.62, w * 0.18, 'rgba(220,210,255,0.35)', 1, 3.3, 6.1);
    },
    nihil: function (ctx, b, w, h, k) {
      for (var i = 0; i < 7; i++) {
        var a = -k.t * 1.3 + i * TAU / 7, x = Math.cos(a) * w * 0.82, y = Math.sin(a) * h * 0.66;
        G.glow(ctx, x, y, 13, k.eye, 0.55);
        G.poly(ctx, [x, y - 8, x + 4, y, x, y + 8, x - 4, y], '#eee0ff');
      }
      G.ring(ctx, 0, -h * 0.62, w * 0.2, k.eye, 2);
    },
    alba2: function (ctx, b, w, h, k) {
      G.ring(ctx, 0, -h * 0.08, w * 0.6, 'rgba(200,240,230,0.55)', 2, Math.PI * 0.9, Math.PI * 2.1);
      for (var i = -1; i <= 1; i++) G.line(ctx, [i * w * 0.3, h * 0.14, i * w * 0.16, -h * 0.56, 0, -h * 0.68], 'rgba(200,240,230,0.4)', 1.4);
      for (i = 0; i < 4; i++) {
        var d = (k.t * 0.5 + i * 0.25) % 1;
        G.circle(ctx, Math.sin(i * 2.3 + k.t) * w * 0.4, h * 0.2 - d * h * 0.8, 2, 'rgba(190,255,200,' + (1 - d) + ')');
      }
    }
  };

  E.Boss.prototype.draw = function (ctx, camera) {
    if (!LOOK[this.kind] && !(SC.SPRITE_CONFIG[this.kind] && sheetFor(this.kind))) return ownBoss.call(this, ctx, camera);
    var x = this.x + this.w / 2 - camera.x, y = this.y + this.h / 2 - camera.y;
    var t = this.age;
    var style = this.def || BASE_STYLE[this.kind] || BASE_STYLE.guardian;
    var flash = this.flash > 0;
    var k = {
      t: t,
      main: flash ? '#ffffff' : style.color,
      light: flash ? '#ffffff' : SC.mix(style.color, '#ffffff', 0.26),
      dark: flash ? '#e8e4da' : SC.mix(style.color, '#000000', 0.42),
      eye: this.phase >= 2 && this.kind !== 'senisa' ? '#ff7a70' : style.eye
    };
    var look = LOOK[this.kind] || 'knight';
    var intro = SC.clamp(1 - this.intro / 1.1, 0, 1);
    ctx.save();
    ctx.globalAlpha = this.dead ? SC.clamp(1 - this.deathT / 1.4, 0, 1) : 0.25 + intro * 0.75;
    if (this.hidden) ctx.globalAlpha *= 0.12;

    G.glow(ctx, x, y, this.w * 1.5, this.phase >= 2 ? '#e0535d' : style.eye, 0.16 + (this.phase >= 2 ? 0.14 : 0));
    if (this.phase >= 2 && !this.dead) {
      for (var f = 0; f < 10; f++) {
        var d = (t * 0.9 + f * 0.1) % 1;
        G.circle(ctx, x + (G.hash(f * 3) - 0.5) * this.w * 1.2, y + this.h / 2 - d * this.h * 1.4, 3 * (1 - d), SC.shade(this.phase >= 3 ? '#c07aff' : '#ff6a5a', 1 - d));
      }
    }
    if (this.intro > 0) {
      G.ring(ctx, x, y, this.w * (0.5 + this.intro * 1.6), SC.shade(style.eye, intro), 3);
      G.ring(ctx, x, y, this.w * (0.5 + this.intro * 2.6), SC.shade(style.eye, intro * 0.5), 1.5);
    }
    if (this.onGround) G.ellipse(ctx, x, y + this.h / 2, this.w * 0.55, 5, 'rgba(0,0,0,0.4)');

    ctx.translate(x, y);
    ctx.scale(this.dir, 1);
    var sc = 0.85 + intro * 0.15 + (this.dead ? this.deathT * 0.15 : 0);
    var br = 1 + Math.sin(t * 2.2) * 0.02;
    ctx.translate(0, this.h / 2); ctx.scale(sc / br, sc * br); ctx.translate(0, -this.h / 2);
    if (this.dead) ctx.translate(Math.sin(this.deathT * 70) * 4, 0);
    else if (this.stun > 0) ctx.rotate(Math.sin(t * 55) * 0.06);
    if (!this.dead && this.kind !== 'senisa') motionFx(this, ctx, true);
    if (!drawSheet(ctx, this, true)) {
      BODY[look](ctx, this, this.w, this.h, k);
      if (EXTRA[this.kind]) EXTRA[this.kind](ctx, this, this.w, this.h, k);
    }

    if (this.shieldT > 0) {
      G.glow(ctx, 0, 0, this.w, style.eye, 0.5);
      G.ring(ctx, 0, 0, this.w / 2 + 14, SC.shade(style.eye, 0.9), 3);
      for (var s = 0; s < 6; s++) {
        var a = t * 2 + s * TAU / 6;
        G.ring(ctx, Math.cos(a) * (this.w / 2 + 14), Math.sin(a) * (this.w / 2 + 14), 5, SC.shade(style.eye, 0.8), 1.5);
      }
    }
    ctx.restore();

    // Aviso antes de atacar
    if (!this.dead && !this.attack && this.intro <= 0 && this.nextAttack < 0.35) {
      var warn = SC.clamp(this.nextAttack / 0.35, 0, 1);
      G.ring(ctx, x, y - this.h * 0.78, 3 + warn * 14, 'rgba(255,235,170,' + (1 - warn * 0.6) + ')', 2);
      G.glow(ctx, x, y - this.h * 0.78, 18, '#ffe28a', 1 - warn);
    }
  };

  // ---------- Proyectiles ----------

  var PROJ = {
    spirit: function (ctx, p, c) {
      for (var i = 4; i > 0; i--) G.circle(ctx, -i * 8, Math.sin(p.age * 22 - i) * 3, 8 - i * 1.4, SC.shade(c, 0.5 - i * 0.09));
      G.glow(ctx, 0, 0, 40, c, 0.75);
      G.ellipse(ctx, 0, 0, 13, 9, c);
      G.ellipse(ctx, 3, 0, 8, 6.5, '#f2fffc');
      G.ellipse(ctx, 5, -2.4, 1.8, 2, '#0c1a20'); G.ellipse(ctx, 5, 2.4, 1.8, 2, '#0c1a20');
    },
    fire: function (ctx, p, c) {
      G.glow(ctx, 0, 0, 38, '#ff8a3a', 0.75);
      for (var i = 0; i < 4; i++) {
        var len = 18 + Math.sin(p.age * 30 + i * 2) * 7;
        G.poly(ctx, [2, -7 + i * 4.6, -len + Math.abs(i - 1.5) * 4, -5 + i * 3.4, 2, -3 + i * 4], i % 2 ? '#ff7a3a' : c);
      }
      G.circle(ctx, 1, 0, 7.5, '#ffb347');
      G.circle(ctx, 3, 0, 4, '#fff3c0');
    },
    echo: function (ctx, p, c) {
      G.glow(ctx, 0, 0, 28, c, 0.6);
      for (var i = 0; i < 3; i++) G.ring(ctx, -i * 7, 0, 8 - i * 1.4, SC.shade(c, 0.95 - i * 0.3), 2.4 - i * 0.6, -1.5, 1.5);
      G.circle(ctx, 3, 0, 3, '#ffffff');
    },
    blade: function (ctx, p, c) {
      G.glow(ctx, 0, 0, 30, c, 0.65);
      G.poly(ctx, [15, 0, 0, -5, -22, 0, 0, 5], SC.shade(c, 0.9));
      G.poly(ctx, [13, 0, 0, -2, -12, 0, 0, 2], '#ffffff');
      for (var i = 0; i < 3; i++) G.circle(ctx, -20 - i * 7, Math.sin(p.age * 18 + i * 2) * 4, 1.8 - i * 0.4, c);
    },
    arrow: function (ctx, p, c) {
      G.line(ctx, [-24, 0, -10, 0], SC.shade(c, 0.35), 3);
      G.line(ctx, [-14, 0, 6, 0], '#c8b48c', 2);
      G.poly(ctx, [4, -4, 14, 0, 4, 4], c);
      G.poly(ctx, [-14, 0, -19, -5, -9, 0], c); G.poly(ctx, [-14, 0, -19, 5, -9, 0], c);
      G.glow(ctx, 8, 0, 14, c, 0.6);
    },
    knife: function (ctx, p, c) {
      ctx.rotate(p.age * 24);
      G.glow(ctx, 0, 0, 18, c, 0.45);
      G.poly(ctx, [12, 0, 0, -3.4, -2, 3.4], c);
      G.line(ctx, [-9, 0, -1, 0], '#6a4c38', 3.4);
      G.ring(ctx, 0, 0, 11, SC.shade(c, 0.35), 1.4, 0.4, 2.6);
    },
    glass: function (ctx, p, c) {
      G.glow(ctx, 0, 0, 46, c, 0.8);
      for (var i = 3; i > 0; i--) G.circle(ctx, -i * 11, 0, 9 - i * 2, SC.shade('#ff9a4a', 0.55 - i * 0.12));
      ctx.rotate(p.age * 9);
      G.poly(ctx, [-12, -3, -2, -13, 11, -6, 12, 7, 0, 12, -9, 7], c);
      G.poly(ctx, [-2, -9, 7, -3, 0, 2], '#fff2d8');
    },
    acid: function (ctx, p, c) {
      G.glow(ctx, 0, 0, 22, c, 0.55);
      var wob = Math.sin(p.age * 20) * 1.2;
      G.ellipse(ctx, 0, 0, p.w / 2 + 1 + wob, p.h / 2 - wob, c);
      G.circle(ctx, -p.w * 0.7, Math.sin(p.age * 14) * 2, 2.6, c);
      G.circle(ctx, -p.w * 1.15, Math.sin(p.age * 14 + 2) * 2, 1.6, c);
      G.circle(ctx, 2, -2, 2, '#eaffc8');
    },
    shock: function (ctx, p, c) {
      var w = p.w, h = p.h;
      G.glow(ctx, 0, 0, w * 2, c, 0.65);
      for (var i = 0; i < 3; i++) G.bolt(ctx, -w * 0.6 + i * w * 0.4, h * 0.7, -w * 0.4 + i * w * 0.4, -h * 0.9, c, 1.4, Math.floor(p.age * 28) + i * 13, 9);
    },
    voidOrb: function (ctx, p, c) {
      var r = Math.max(p.w, p.h) / 2;
      if (p.w > p.h * 1.6) {
        G.glow(ctx, 0, 0, p.w * 1.4, c, 0.8);
        G.ellipse(ctx, 0, 0, p.w * 0.75, p.h * 0.45, c);
        G.ellipse(ctx, 0, 0, p.w * 0.65, p.h * 0.18, '#ffffff');
        return;
      }
      G.glow(ctx, 0, 0, r * 3.6, c, 0.65);
      for (var i = 3; i > 0; i--) G.circle(ctx, -i * r * 0.9, 0, r * (1 - i * 0.24), SC.shade(c, 0.45 - i * 0.1));
      G.circle(ctx, 0, 0, r, c);
      G.circle(ctx, 0, 0, r * 0.55, '#120a22');
      G.ring(ctx, 0, 0, r * 1.45, SC.shade(c, 0.7), 1.2, p.age * 12, p.age * 12 + 3.4);
    }
  };

  E.Projectile.prototype.draw = function (ctx, camera) {
    var x = this.x + this.w / 2 - camera.x, y = this.y + this.h / 2 - camera.y;
    var color = this.color || (this.type === 'acid' ? '#a8e07a' : this.type === 'shock' ? '#ffd166' : this.type === 'nail' ? '#e8e2d0' : this.type === 'fire' ? '#ff9a4a' : '#b49cf0');
    var look = this.look || (this.type === 'acid' ? 'acid' : this.type === 'shock' ? 'shock' : this.type === 'fire' ? 'fire' : this.type === 'nail' ? 'blade' : 'voidOrb');
    // Estela: posiciones recientes dibujadas como cola que se desvanece.
    var tr = this._tr || (this._tr = []);
    tr.push(x + camera.x, y + camera.y); if (tr.length > 20) tr.splice(0, 2);
    if (look !== 'shock') {
      for (var ti = 0; ti < tr.length - 2; ti += 2) {
        var f = ti / tr.length;
        G.circle(ctx, tr[ti] - camera.x, tr[ti + 1] - camera.y, Math.max(1, this.w * 0.42 * f), SC.shade(color, f * 0.45));
      }
    }
    var spd = Math.sqrt(this.vx * this.vx + this.vy * this.vy), pop = SC.clamp(1 - (this.age || 0) / 0.12, 0, 1);
    if (pop > 0) G.glow(ctx, x, y, 30 + pop * 20, color, pop * 0.7);
    ctx.save();
    ctx.translate(x, y);
    if (look !== 'shock') { ctx.rotate(Math.atan2(this.vy, this.vx)); var st = 1 + SC.clamp(spd / 1400, 0, 0.25) + pop * 0.3; ctx.scale(st, 1 / Math.sqrt(st)); }
    else ctx.scale(this.vx < 0 ? -1 : 1, 1);
    PROJ[look](ctx, this, color);
    ctx.restore();
  };

  // Partículas simples de burst(): ahora brillan y giran.
  E.Particle.prototype.draw = function (ctx, camera) {
    var a = SC.clamp(this.life / this.maxLife, 0, 1);
    var x = this.x - camera.x, y = this.y - camera.y, s = this.size * (0.45 + a * 0.75);
    ctx.globalAlpha = a;
    if (this.size > 2.8) G.glow(ctx, x, y, s * 3.4, this.color, 0.45);
    G.poly(ctx, [x, y - s, x + s * 0.65, y, x, y + s, x - s * 0.65, y], this.color);
    ctx.globalAlpha = 1;
  };

  // ---------- Objetos recogibles ----------

  var ICON = {
    geo: function (ctx, t) {
      var sx = Math.abs(Math.cos(t * 2.6)) * 0.75 + 0.25;
      ctx.scale(sx, 1);
      G.poly(ctx, [0, -10, 8, -4, 7, 6, 0, 10, -7, 6, -8, -4], '#d9a84a');
      G.poly(ctx, [0, -10, 8, -4, 0, 0, -8, -4], '#ffe29a');
      G.line(ctx, [0, 0, 0, 10], '#8a6426', 1.2);
    },
    mask: function (ctx) { SC.UI.mask(ctx, 0, 0, true, 1.25); },
    soul: function (ctx, t) {
      G.ring(ctx, 0, 1, 9, '#d8d2c0', 2);
      G.circle(ctx, 0, 1, 7, '#2a5a66');
      G.ellipse(ctx, 0, 3 + Math.sin(t * 3), 6, 3.6, '#a8fff2');
      ctx.fillStyle = '#d8d2c0'; ctx.fillRect(-4, -12, 8, 4);
    },
    nail: function (ctx) {
      G.poly(ctx, [-9, 6, -3, -4, 9, -7, 8, 2, -2, 9], '#8d97a8');
      G.line(ctx, [-6, 3, 6, -5], '#ffffff', 1.4);
    },
    dash: function (ctx) {
      for (var i = 0; i < 3; i++) G.poly(ctx, [-11 + i * 7, -8, -3 + i * 7, 0, -11 + i * 7, 8, -7 + i * 7, 0], '#c8fff6');
    },
    walljump: function (ctx) {
      ctx.fillStyle = '#c8fff6'; ctx.fillRect(-10, -11, 3, 22);
      G.line(ctx, [-3, 8, 7, 0, -3, -8], '#c8fff6', 3);
    },
    doublejump: function (ctx) {
      for (var s = -1; s <= 1; s += 2) {
        for (var i = 0; i < 3; i++) G.ellipse(ctx, s * (6 + i * 2), -5 + i * 5, 7 - i, 2.4, '#e6fffa', s * (-0.5 + i * 0.1));
      }
      G.circle(ctx, 0, 0, 3.4, '#a8fff2');
    },
    charm: function (ctx, t) {
      G.circle(ctx, 0, 0, 10, '#6a4e9a');
      G.ring(ctx, 0, 0, 10, '#e0c47a', 1.8);
      ctx.rotate(t);
      G.poly(ctx, [0, -7, 2, -2, 7, 0, 2, 2, 0, 7, -2, 2, -7, 0, -2, -2], '#e5d4ff');
    },
    weapon: function (ctx, t, w) {
      ctx.rotate(-0.8);
      ctx.translate(-12, 0);
      weaponShape(ctx, w, t, 22);
    },
    spell: function (ctx, t, s) {
      G.ring(ctx, 0, 0, 11, s.color, 1.6);
      ctx.rotate(t * 1.4);
      for (var i = 0; i < 3; i++) {
        ctx.rotate(TAU / 3);
        G.poly(ctx, [0, -9, 3, -3, -3, -3], '#ffffff');
      }
      G.circle(ctx, 0, 0, 4, s.color);
    }
  };

  E.Pickup.prototype.draw = function (ctx, camera) {
    var parts = this.type.split(':'), kind = parts[0], t = this.t;
    var x = this.x - camera.x, y = this.y - camera.y + Math.sin(t * 2.4) * 4;
    var weapon = kind === 'weapon' && SC.weaponById[parts[1]];
    var spell = kind === 'spell' && SC.spellById[parts[1]];
    var glow = kind === 'geo' ? '#e0b661' : kind === 'charm' ? '#a58bd4' : kind === 'mask' ? '#f0ecdf' :
      weapon ? weapon.color : spell ? spell.color : '#7ad6d0';
    ctx.save();
    ctx.translate(x, y);
    G.glow(ctx, 0, 0, 38 + Math.sin(t * 3) * 4, glow, 0.6);
    if (kind !== 'geo') {
      ctx.save(); ctx.rotate(t * 0.5);
      for (var r = 0; r < 6; r++) {
        ctx.rotate(TAU / 6);
        G.poly(ctx, [0, 0, 30, -2.4, 30, 2.4], SC.shade(glow, 0.14));
      }
      ctx.restore();
    }
    for (var i = 0; i < 4; i++) {
      var a = t * 2 + i * TAU / 4;
      G.circle(ctx, Math.cos(a) * 17, Math.sin(a) * 6, Math.sin(a) > 0 ? 1.8 : 1, glow);
    }
    if (weapon) ICON.weapon(ctx, t, weapon);
    else if (spell) ICON.spell(ctx, t, spell);
    else (ICON[kind] || ICON.soul)(ctx, t);
    ctx.restore();
  };

  SC.Sprites = { weaponClass: CLASS, weaponShape: weaponShape, bossLook: LOOK };
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
