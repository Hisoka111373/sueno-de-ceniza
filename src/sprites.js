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
  }

  // Estela en media luna del golpe.
  function swoosh(ctx, radius, from, to, color, heavy) {
    var n = 14, i, a, pts = [];
    var thick = radius * (heavy ? 0.5 : 0.34);
    for (i = 0; i <= n; i++) {
      a = from + (to - from) * i / n;
      pts.push(Math.cos(a) * radius, Math.sin(a) * radius);
    }
    for (i = n; i >= 0; i--) {
      var k = i / n;
      a = from + (to - from) * k;
      var r = radius - thick * Math.sin(k * Math.PI * 0.5) * k;
      pts.push(Math.cos(a) * r, Math.sin(a) * r);
    }
    G.poly(ctx, pts, SC.shade(color, 0.55));
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = heavy ? 3 : 1.8;
    ctx.beginPath(); ctx.arc(0, 0, radius, from + (to - from) * 0.35, to, to < from); ctx.stroke();
  }

  function drawAttack(ctx, p, w) {
    var window = p.attackWindow || 0.32;
    var k = SC.clamp(1 - p.attackT / window, 0, 1);
    var e = 1 - Math.pow(1 - k, 3);
    var type = CLASS[w.cls] || 'nail';
    var reach = w.reach + (p.hasCharm('longnail') ? 10 : 0);
    var color = p.heavy ? SC.PAL.gold : (w.color || '#e6e0cc');
    var base = p.attackKind === 'up' ? -Math.PI / 2 : p.attackKind === 'down' ? Math.PI / 2 : 0;
    var ranged = w.kind === 'projectile' || w.kind === 'magic';
    ctx.save();
    ctx.translate(2, -1);
    ctx.rotate(base);
    var flip = p.combo % 2 === 0 ? -1 : 1;
    ctx.scale(1, flip);
    if (ranged) {
      ctx.translate(6 - Math.sin(k * Math.PI) * 4, 0);
      weaponShape(ctx, w, p.age);
      if (k < 0.45) {
        G.glow(ctx, 22, 0, 34 * (1 - k), color, 0.9);
        G.ring(ctx, 22, 0, 4 + k * 30, SC.shade(color, 1 - k * 2), 2);
      }
    } else if (type === 'spear' || type === 'fist') {
      var thrust = Math.sin(Math.min(1, k * 1.3) * Math.PI);
      ctx.translate(thrust * (type === 'spear' ? reach - 34 : reach - 8), 0);
      weaponShape(ctx, w, p.age);
      ctx.globalAlpha = 1 - k;
      for (var i = -1; i <= 1; i++) G.line(ctx, [-18 + i * 4, i * 8, 24, i * 5], SC.shade(color, 0.8), i ? 1 : 2.4);
      G.glow(ctx, type === 'spear' ? 46 : 12, 0, 20, color, 0.8);
    } else if (type === 'whip') {
      ctx.rotate(-0.5 + e * 0.5);
      weaponShape(ctx, w, p.age, Math.max(14, reach * Math.sin(Math.min(1, k * 1.2) * Math.PI)));
    } else {
      var from = -2.0, to = from + 3.1 * e;
      ctx.globalAlpha = k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) / 0.4);
      swoosh(ctx, reach + 4, Math.max(from, to - 2.2), to, color, p.heavy);
      if (type === 'claw') {
        swoosh(ctx, reach - 4, Math.max(from, to - 1.8), to - 0.1, color, false);
        swoosh(ctx, reach - 12, Math.max(from, to - 1.4), to - 0.2, color, false);
      }
      ctx.globalAlpha = 1;
      ctx.rotate(to);
      if (p.heavy) ctx.scale(1.25, 1.25);
      weaponShape(ctx, w, p.age);
    }
    ctx.restore();
  }

  // ---------- Jugador ----------

  function animState(p) {
    if (!p.vis) p.vis = { t: p.age, cape: [], ground: true, vy: 0, squash: 0, stretch: 0, run: 0, ghosts: [], lastX: p.x };
    return p.vis;
  }

  // Capa de varios segmentos que sigue al cuerpo con inercia.
  function updateCape(p, v, dt) {
    var ax = p.x + p.w / 2 - p.dir * 3, ay = p.y + 15, i;
    if (v.cape.length === 0 || Math.abs(v.cape[0].x - ax) > 70 || Math.abs(v.cape[0].y - ay) > 70) {
      v.cape = [];
      for (i = 0; i < 6; i++) v.cape.push({ x: ax - p.dir * i * 2, y: ay + i * 4 });
    }
    v.cape[0].x = ax; v.cape[0].y = ay;
    var k = Math.min(1, dt * 22);
    for (i = 1; i < v.cape.length; i++) {
      var prev = v.cape[i - 1], c = v.cape[i];
      var flutter = Math.sin(p.age * 11 - i * 0.9) * (0.5 + Math.min(2.4, Math.abs(p.vx) / 90)) * i * 0.28;
      var tx = prev.x - p.dir * 1.4 - p.vx * 0.016 + (p.dir > 0 ? -1 : 1) * Math.sin(p.age * 2 + i) * 0.4;
      var ty = prev.y + 4.4 - SC.clamp(p.vy * 0.012, -5, 5) + flutter;
      c.x += (tx - c.x) * k; c.y += (ty - c.y) * k;
      var dx = c.x - prev.x, dy = c.y - prev.y, d = Math.hypot(dx, dy) || 1;
      if (d > 6) { c.x = prev.x + dx / d * 6; c.y = prev.y + dy / d * 6; }
    }
  }

  function drawCape(ctx, v, cam, p) {
    var c = v.cape, i, left = [], right = [];
    for (i = 0; i < c.length; i++) {
      var half = 6 + i * 1.5;
      var a = c[Math.min(i + 1, c.length - 1)], b = c[Math.max(i - 1, 0)];
      var dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1;
      var nx = -dy / d, ny = dx / d;
      left.push(c[i].x - cam.x + nx * half, c[i].y - cam.y + ny * half);
      right.unshift(c[i].x - cam.x - nx * half, c[i].y - cam.y - ny * half);
    }
    var tip = c[c.length - 1];
    var pts = left.concat([tip.x - cam.x - p.dir * 2, tip.y - cam.y - 1], right);
    G.poly(ctx, pts, p.flash > 0 ? '#ffffff' : '#2d4256');
    G.line(ctx, left, p.dashCd > 0 && p.abilities.dash ? '#46566a' : '#6fa9b0', 1.2);
  }

  function heroHead(ctx, p, y, blink) {
    var white = p.flash > 0 ? '#ffffff' : '#ece7d8';
    // Cuernos
    ctx.fillStyle = white;
    ctx.beginPath(); ctx.moveTo(-8, y - 4); ctx.quadraticCurveTo(-15, y - 14, -9, y - 21);
    ctx.quadraticCurveTo(-9, y - 12, -2, y - 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, y - 4); ctx.quadraticCurveTo(15, y - 14, 10, y - 22);
    ctx.quadraticCurveTo(9, y - 12, 2, y - 7); ctx.fill();
    G.ellipse(ctx, 0, y, 10, 8.6, white);
    G.ellipse(ctx, -3, y + 3, 7, 4, 'rgba(90,110,130,0.18)');
    var ec = p.hurtT > 0 ? '#e0535d' : '#0c1018';
    G.ellipse(ctx, 0, y + 1, 2.2, 3.4 * blink + 0.3, ec, -0.12);
    G.ellipse(ctx, 6.2, y + 1, 1.9, 3.2 * blink + 0.3, ec, 0.12);
  }

  SC.Player.prototype.draw = function (ctx, camera) {
    var v = animState(this);
    var dt = SC.clamp(this.age - v.t, 0, 0.05);
    v.t = this.age;
    var speed = Math.abs(this.vx);
    var running = this.onGround && speed > 25 && this.dashT <= 0;
    if (running) v.run += dt * (6 + speed * 0.045);
    if (this.onGround && !v.ground && v.vy > 160) v.squash = Math.min(1, v.vy / 520);
    if (!this.onGround && v.ground && this.vy < -100) v.stretch = 1;
    v.ground = this.onGround;
    v.vy = this.vy;
    v.squash = Math.max(0, v.squash - dt * 6);
    v.stretch = Math.max(0, v.stretch - dt * 5);
    updateCape(this, v, dt);

    var cx = this.x + this.w / 2 - camera.x, cy = this.y + this.h / 2 - camera.y;
    var i;

    // Estelas del esprint
    if (this.dashT > 0) v.ghosts.push({ x: this.x + this.w / 2, y: this.y + this.h / 2, dir: this.dir, a: 0.55 });
    for (i = v.ghosts.length - 1; i >= 0; i--) {
      var gh = v.ghosts[i];
      gh.a -= dt * 2.6;
      if (gh.a <= 0) { v.ghosts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = gh.a;
      ctx.translate(gh.x - camera.x, gh.y - camera.y);
      ctx.scale(gh.dir, 1);
      G.poly(ctx, [-12, 15, -7, -4, 6, -4, 9, 15], '#58c7d6');
      G.ellipse(ctx, 0, -9, 10, 8.6, '#8fe6e0');
      ctx.restore();
    }

    var blinking = this.invuln > 0 && Math.floor(this.age * 22) % 2 === 0 && !this.dead;
    ctx.save();
    if (blinking) ctx.globalAlpha = 0.35;
    if (this.dead) ctx.globalAlpha = SC.clamp(1 - this.deathT * 1.4, 0, 1);

    G.glow(ctx, cx, cy, 56, '#7ad6d0', 0.24);
    if (this.onGround) G.ellipse(ctx, cx, cy + this.h / 2, 12, 3, 'rgba(0,0,0,0.4)');
    drawCape(ctx, v, camera, this);

    ctx.translate(cx, cy);
    ctx.scale(this.dir, 1);
    var sx = 1 + v.squash * 0.28 - v.stretch * 0.16;
    var sy = 1 - v.squash * 0.24 + v.stretch * 0.2;
    ctx.translate(0, this.h / 2); ctx.scale(sx, sy); ctx.translate(0, -this.h / 2);
    if (this.dashT > 0) ctx.rotate(0.28);
    else if (running) ctx.rotate(0.07);

    var breathe = !running && this.onGround ? Math.sin(this.age * 2.4) * 0.8 : 0;
    var bob = running ? -Math.abs(Math.sin(v.run)) * 2 : 0;
    var body = this.flash > 0 ? '#ffffff' : '#17202e';
    var tunic = this.flash > 0 ? '#ffffff' : '#34495f';

    // Piernas
    var legs;
    if (this.sitting) legs = [[-4, 9, 4, 11, 8, 17], [3, 9, 11, 11, 13, 17]];
    else if (this.wallSlide > 0) legs = [[-4, 8, 3, 11, 7, 14], [3, 7, 9, 8, 10, 12]];
    else if (!this.onGround) {
      legs = this.vy < 0 ? [[-4, 8, -7, 13, -9, 16], [3, 8, 7, 10, 5, 15]] : [[-4, 8, -6, 14, -4, 18], [3, 8, 6, 13, 9, 16]];
    } else if (running) {
      var s1 = Math.sin(v.run), s2 = Math.sin(v.run + Math.PI);
      legs = [[-3, 8, -3 + s1 * 5, 13, -3 + s1 * 9, 17 - Math.max(0, Math.cos(v.run)) * 5],
        [3, 8, 3 + s2 * 5, 13, 3 + s2 * 9, 17 - Math.max(0, Math.cos(v.run + Math.PI)) * 5]];
    } else legs = [[-4, 8, -4.5, 13, -5, 17], [4, 8, 4.5, 13, 5, 17]];
    for (i = 0; i < 2; i++) {
      G.line(ctx, legs[i], i ? body : '#0d131d', 3.6);
      G.ellipse(ctx, legs[i][4] + 1.2, legs[i][5], 3, 1.8, '#0a0e16');
    }

    // Cuerpo
    ctx.fillStyle = tunic;
    ctx.beginPath();
    ctx.moveTo(-9, 11 + bob); ctx.quadraticCurveTo(-9, -4 + bob, -4, -5 + bob + breathe);
    ctx.lineTo(5, -5 + bob + breathe); ctx.quadraticCurveTo(10, -3 + bob, 9, 11 + bob);
    ctx.lineTo(5, 9 + bob); ctx.lineTo(2, 12 + bob); ctx.lineTo(-2, 9 + bob); ctx.lineTo(-5, 12 + bob);
    ctx.closePath(); ctx.fill();
    G.line(ctx, [-7, 4 + bob, 7, 4 + bob], '#c9a15c', 1.6);
    G.line(ctx, [-8, -5 + bob + breathe, 0, -2 + bob, 8, -5 + bob + breathe], '#6fa9b0', 3);

    var w = this.weaponDef();
    // Brazo y arma en reposo
    var casting = this.castT > 0;
    if (casting) this.castT -= dt;
    if (casting && this.attackT <= 0) {
      G.line(ctx, [-2, -1 + bob, 11, -3 + bob], body, 3.4);
      G.line(ctx, [2, 1 + bob, 12, 1 + bob], body, 3.4);
      G.glow(ctx, 14, -1 + bob, 26, this.spellDef().color, this.castT * 3);
    } else if (this.attackT <= 0 && this.parryT <= 0 && this.healT <= 0) {
      var swing = running ? Math.sin(v.run) * 4 : 0;
      G.line(ctx, [2, -1 + bob, 6 + swing, 6 + bob], body, 3.4);
      ctx.save();
      ctx.translate(6 + swing, 6 + bob);
      ctx.rotate(CLASS[w.cls] === 'shield' || CLASS[w.cls] === 'fist' ? 0 : 0.75 + breathe * 0.04);
      ctx.scale(0.8, 0.8);
      weaponShape(ctx, w, this.age);
      ctx.restore();
    } else if (this.healT > 0) {
      G.line(ctx, [-5, 0, -2, -6, 2, -3], body, 3.4);
      G.line(ctx, [5, 0, 5, -6, 1, -3], body, 3.4);
    } else G.line(ctx, [2, -1 + bob, 10, -1 + bob], body, 3.6);

    var blink = this.sitting ? 0.1 : (this.age % 3.4) < 0.11 ? 0 : 1;
    heroHead(ctx, this, -12 + bob + breathe + (this.sitting ? 2 : 0), blink);

    if (this.attackT > 0) drawAttack(ctx, this, w);

    if (this.healT > 0) {
      var hk = 1 - SC.clamp(this.healT / 0.42, 0, 1);
      G.glow(ctx, 0, -2, 46, '#d8fff4', 0.5 + hk * 0.4);
      G.ring(ctx, 0, -2, 34 - hk * 26, 'rgba(220,255,245,0.9)', 2);
      for (i = 0; i < 8; i++) {
        var ha = i * TAU / 8 + this.age * 5;
        G.circle(ctx, Math.cos(ha) * 28 * (1 - hk), Math.sin(ha) * 28 * (1 - hk) - 2, 2, '#eafff8');
      }
    }
    if (this.parryT > 0) {
      G.glow(ctx, 18, -2, 30, '#7ad6d0', 0.8);
      G.ring(ctx, 6, -2, 18, '#e9fffb', 4, -1.2, 1.2);
      G.ring(ctx, 6, -2, 24, SC.shade(SC.PAL.gold, 0.8), 1.4, -1.4, 1.4);
      G.line(ctx, [20, -14, 26, 10], '#ffffff', 1.2);
    }
    if (this.parrySuccessT > 0) {
      var pk = 0.3 - this.parrySuccessT;
      G.ring(ctx, 0, 0, 22 + pk * 130, SC.shade(SC.PAL.gold, SC.clamp(this.parrySuccessT * 3, 0, 1)), 3);
      G.glow(ctx, 0, 0, 70, SC.PAL.gold, this.parrySuccessT * 2.5);
    }
    if (this.spellShieldT > 0) {
      var sa = Math.min(1, this.spellShieldT);
      G.glow(ctx, 0, 0, 46, '#8b6fc4', 0.45 * sa);
      G.ring(ctx, 0, 0, 29 + Math.sin(this.age * 5) * 1.5, SC.shade('#c8a6ff', 0.75 * sa), 2);
      for (i = 0; i < 6; i++) {
        var a = this.age * 2.2 + i * TAU / 6;
        var rx = Math.cos(a) * 29, ry = Math.sin(a) * 29;
        G.poly(ctx, [rx, ry - 5, rx + 3.5, ry, rx, ry + 5, rx - 3.5, ry], SC.shade('#e5d4ff', 0.85 * sa));
      }
    }
    if (this.wallSlide > 0 && this.vy > 20) {
      for (i = 0; i < 3; i++) {
        var wk = (this.age * 4 + i * 0.33) % 1;
        G.circle(ctx, -11 - wk * 3, 12 - wk * 22, 2.6 * (1 - wk), 'rgba(200,205,215,0.7)');
      }
    }
    ctx.restore();
  };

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

  E.Enemy.prototype.draw = function (ctx, camera) {
    var x = this.x + this.w / 2 - camera.x, y = this.y + this.h / 2 - camera.y;
    if (x < -60 || x > SC.VIEW_W + 60 || y < -60 || y > SC.VIEW_H + 60) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(this.dir, 1);
    if (this.stun > 0) ctx.rotate(Math.sin(this.age * 60) * 0.12);
    (ENEMY_DRAW[this.kind] || ENEMY_DRAW.crawler)(ctx, this, clock(this) + this.baseX);
    ctx.restore();
    if (this.stun > 0.25) {
      for (var i = 0; i < 3; i++) {
        var a = this.age * 7 + i * TAU / 3;
        G.circle(ctx, x + Math.cos(a) * 11, y - 18 + Math.sin(a) * 3, 2, '#ffe28a');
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
    alba1: 'plant', alba2: 'plant', alba3: 'furnace', alba4: 'choir', alba5: 'library', alba6: 'sun'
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
    var x = this.x + this.w / 2 - camera.x, y = this.y + this.h / 2 - camera.y;
    var t = this.age;
    var style = this.def || BASE_STYLE[this.kind] || BASE_STYLE.guardian;
    var flash = this.flash > 0;
    var k = {
      t: t,
      main: flash ? '#ffffff' : style.color,
      light: flash ? '#ffffff' : SC.mix(style.color, '#ffffff', 0.26),
      dark: flash ? '#e8e4da' : SC.mix(style.color, '#000000', 0.42),
      eye: this.phase >= 2 ? '#ff7a70' : style.eye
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
    BODY[look](ctx, this, this.w, this.h, k);
    if (EXTRA[this.kind]) EXTRA[this.kind](ctx, this, this.w, this.h, k);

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

  // ---------- Sombra ----------

  E.Shade.prototype.draw = function (ctx, camera) {
    var x = this.x + this.w / 2 - camera.x, y = this.y + this.h / 2 - camera.y;
    var t = this.age, i;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 3) * 2);
    ctx.scale(this.vx < 0 ? -1 : 1, 1);
    ctx.globalAlpha = this.flash > 0 ? 0.55 : 0.92;
    G.glow(ctx, 0, 0, 48, '#6b63b5', 0.55);
    for (i = 0; i < 7; i++) {
      var d = (t * 0.9 + i * 0.143) % 1;
      G.circle(ctx, (G.hash(i * 5) - 0.5) * 22 - d * 8, 14 - d * 38, 4 * (1 - d), 'rgba(40,34,74,' + (1 - d) + ')');
    }
    var pts = [-6, -4];
    for (i = 0; i <= 4; i++) pts.push(-12 + i * 6, 17 - (i % 2) * 5 + Math.sin(t * 7 + i) * 2);
    pts.push(6, -4);
    G.poly(ctx, pts, '#141129');
    G.poly(ctx, [-8, -14, -12, -29, -2, -18], '#141129');
    G.poly(ctx, [8, -14, 12, -30, 2, -18], '#141129');
    G.ellipse(ctx, 0, -10, 10, 8.6, '#141129');
    eye(ctx, 0, -9, 2.2, 3.2, '#c4b6ff');
    eye(ctx, 6.2, -9, 1.9, 3, '#c4b6ff');
    ctx.restore();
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
    ctx.save();
    ctx.translate(x, y);
    if (look !== 'shock') ctx.rotate(Math.atan2(this.vy, this.vx));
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
