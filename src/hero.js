// El viajero: un guerrero de las cenizas con cuerpo articulado, traje y armas.
// Las coordenadas parten de los pies (0,0) y miran hacia +x.
(function (SC) {
  'use strict';

  var G = SC.Gfx;
  var TAU = G.TAU;
  var SCALE = 1.28;

  var NORMAL = {
    skin: '#e8b994', skinDark: '#c58f6e', hair: '#d9dde6', hairDark: '#9aa2b4', ember: '#ff9a4a',
    coat: '#2f6672', coatDark: '#1e434f', coatLight: '#4a8e98', shirt: '#2a2c3a',
    pants: '#3a3f55', pantsDark: '#282c3e', boot: '#7a5238', bootDark: '#53372a', sole: '#1a1414',
    leather: '#8a5c3a', gold: '#e8bc62', metal: '#b9c4d4', metalDark: '#78849a',
    scarf: '#d2463e', scarfDark: '#92283a', glove: '#4a3430', eye: '#ffb02e', line: '#0b0d14'
  };

  function mono(color, accent) {
    var out = {};
    for (var k in NORMAL) out[k] = color;
    if (accent) { out.eye = accent; out.ember = accent; }
    return out;
  }

  var FLASH = mono('#ffffff');
  var GHOST = mono('#7fe6de');
  var SHADOW = (function () {
    var s = mono('#17132c', '#c4b6ff');
    s.hair = '#2b2350'; s.hairDark = '#1f1a3c'; s.coat = '#231d44'; s.coatLight = '#3a3070';
    s.scarf = '#4a2a78'; s.scarfDark = '#33205a'; s.metal = '#4c4480'; s.gold = '#8d7ad0';
    s.skin = '#221c40'; s.line = '#05040c';
    return s;
  })();

  // Articulación de dos huesos: devuelve [origen, codo o rodilla, extremo].
  function limb(ax, ay, bx, by, l1, l2, bend) {
    var dx = bx - ax, dy = by - ay;
    var d = Math.hypot(dx, dy) || 0.001;
    var max = l1 + l2 - 0.01;
    if (d > max) { bx = ax + dx / d * max; by = ay + dy / d * max; dx = bx - ax; dy = by - ay; d = max; }
    var a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    var h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * bend;
    return [ax, ay, ax + dx / d * a - dy / d * h, ay + dy / d * a + dx / d * h, bx, by];
  }

  function segment(ctx, pts, from, width, color, outline) {
    var s = [pts[from], pts[from + 1], pts[from + 2], pts[from + 3]];
    G.line(ctx, s, outline, width + 1.6);
    G.line(ctx, s, color, width);
  }

  function leg(ctx, c, hip, foot, back) {
    var pts = limb(hip[0], hip[1], foot[0], foot[1] - 2, 7.3, 7.3, -1);
    segment(ctx, pts, 0, 4.6, back ? c.pantsDark : c.pants, c.line);
    segment(ctx, pts, 2, 3.8, back ? c.pantsDark : c.pants, c.line);
    // Rodillera
    G.circle(ctx, pts[2], pts[3], 1.6, back ? c.metalDark : c.metal);
    // Bota con caña, puntera y suela
    var fx = pts[4], fy = pts[5] + 2;
    var kx = fx + (pts[2] - fx) * 0.45, ky = fy - 2 + (pts[3] - fy + 2) * 0.45;
    segment(ctx, [kx, ky, fx, fy - 2.4], 0, 4.8, back ? c.bootDark : c.boot, c.line);
    G.poly(ctx, [fx - 2.8, fy - 4, fx + 1.8, fy - 4, fx + 5.6, fy - 1.8, fx + 5.4, fy, fx - 2.8, fy], back ? c.bootDark : c.boot);
    G.line(ctx, [fx - 2.8, fy, fx + 5.4, fy], c.sole, 1.5);
    G.line(ctx, [fx + 3.2, fy - 2.4, fx + 5.2, fy - 1.4], c.metal, 1);
    G.line(ctx, [kx - 2.2, ky, kx + 2.2, ky], c.gold, 1.2);
  }

  function arm(ctx, c, shoulder, hand, back, bend) {
    var pts = limb(shoulder[0], shoulder[1], hand[0], hand[1], 7, 7, bend === undefined ? 1 : bend);
    segment(ctx, pts, 0, 4, back ? c.coatDark : c.coat, c.line);
    segment(ctx, pts, 2, 3.2, back ? c.skinDark : c.skin, c.line);
    // Brazal y guante
    var mx = (pts[2] + pts[4]) / 2, my = (pts[3] + pts[5]) / 2;
    G.line(ctx, [mx, my, (mx + pts[4]) / 2, (my + pts[5]) / 2], back ? c.bootDark : c.leather, 4.2);
    G.circle(ctx, pts[4], pts[5], 2.7, c.line);
    G.circle(ctx, pts[4], pts[5], 2.1, c.glove);
    return [pts[4], pts[5]];
  }

  function head(ctx, c, x, y, o) {
    var t = o.time || 0, wind = o.wind || 0;
    var flick = Math.sin(t * 9) * 0.7;
    // Melena trasera
    G.poly(ctx, [x - 2, y - 7, x - 9 - wind, y - 6 + flick, x - 6.5, y - 3, x - 11 - wind * 1.4, y + 1.5 - flick, x - 6, y + 1, x - 8.5 - wind, y + 7 + flick, x - 2, y + 4], c.hairDark);
    G.circle(ctx, x, y, 7.6, c.line);
    // Cara
    G.ellipse(ctx, x + 0.4, y + 0.4, 6.8, 6.9, c.skin);
    G.ellipse(ctx, x - 2.4, y + 3, 3.6, 3, c.skinDark);
    G.ellipse(ctx, x - 3.4, y + 0.8, 1.5, 2, c.skin);
    // Ojos, cejas, nariz y boca
    var open = o.blink === undefined ? 1 : o.blink;
    var eyeColor = o.hurt ? '#e0434f' : c.eye;
    if (o.hurt) {
      G.line(ctx, [x + 1.2, y - 0.6, x + 3.4, y + 0.8, x + 1.2, y + 1.8], c.line, 1.1);
      G.line(ctx, [x + 6.6, y - 0.4, x + 4.8, y + 0.8, x + 6.6, y + 1.8], c.line, 1.1);
    } else {
      G.ellipse(ctx, x + 2.4, y + 0.6, 1.35, 1.7 * open + 0.2, c.line);
      G.ellipse(ctx, x + 5.7, y + 0.6, 0.95, 1.6 * open + 0.2, c.line);
      if (open > 0.5) {
        G.circle(ctx, x + 2.7, y + 0.9, 0.85, eyeColor);
        G.circle(ctx, x + 5.8, y + 0.9, 0.65, eyeColor);
        G.circle(ctx, x + 2.9, y + 0.1, 0.45, '#ffffff');
      }
    }
    G.line(ctx, [x + 1, y - 2.1, x + 3.8, y - 1.5 - (o.angry ? -0.6 : 0.4)], c.hairDark, 1.2);
    G.line(ctx, [x + 5.2, y - 1.6 - (o.angry ? -0.4 : 0.3), x + 6.9, y - 1.9], c.hairDark, 1);
    G.line(ctx, [x + 6.4, y + 2.2, x + 7.2, y + 3.1, x + 6, y + 3.4], c.skinDark, 0.9);
    if (o.angry) G.ellipse(ctx, x + 3.8, y + 5, 1.3, 1.1, c.line);
    else G.line(ctx, [x + 2.8, y + 4.9, x + 4.8, y + 4.8], c.skinDark, 0.9);
    // Máscara puesta (cubre ojos y nariz; el pelo queda por encima)
    if (o.mask && SC.Masks && !o.hurt) SC.Masks.drawMask(ctx, o.mask, x, y, t, 1);
    // Cinta de la frente
    G.line(ctx, [x - 6.6, y - 2.4, x - 1, y - 4.2, x + 6.4, y - 3.4], c.scarf, 2.2);
    G.circle(ctx, x + 2.6, y - 3.9, 1.3, c.gold);
    G.line(ctx, [x - 6.6, y - 2.4, x - 11 - wind, y - 1 + flick * 1.6], c.scarf, 1.6);
    // Pelo ceniza en mechones
    G.poly(ctx, [x - 7.4, y - 1, x - 8.6, y - 7, x - 5.4, y - 6.4, x - 6 - wind * 0.5, y - 12 + flick,
      x - 1.8, y - 8.8, x + 0.4 - wind * 0.4, y - 13.4 - flick, x + 2.8, y - 8.8, x + 7 - wind * 0.3, y - 11 + flick,
      x + 6.4, y - 6.8, x + 9.4, y - 4.2, x + 6.2, y - 4.2, x + 6.8, y - 1.6, x + 3.4, y - 4.4, x - 0.6, y - 3.8,
      x - 3.6, y - 5, x - 4.8, y - 1.6, x - 6, y + 2], c.hair);
    G.line(ctx, [x - 4, y - 7, x - 1, y - 9.4, x + 3, y - 7.6], '#ffffff', 0.8);
    // Puntas encendidas
    var tips = [[x - 6 - wind * 0.5, y - 12 + flick], [x + 0.4 - wind * 0.4, y - 13.4 - flick], [x + 7 - wind * 0.3, y - 11 + flick]];
    for (var i = 0; i < 3; i++) {
      G.glow(ctx, tips[i][0], tips[i][1] + 1, 6, c.ember, 0.75);
      G.circle(ctx, tips[i][0], tips[i][1] + 1.2, 1.1, c.ember);
    }
  }

  function torso(ctx, c, lean, bob, o) {
    var t = o.time || 0, wind = o.wind || 0;
    var hy = -15 + bob, sy = -28 + bob + (o.breathe || 0);
    var sx = lean;
    var flap = Math.sin(t * 7) * (0.5 + wind * 0.45);
    // Faldón trasero del abrigo
    G.poly(ctx, [-4, hy - 2, -7 - wind * 1.8, hy + 8 + flap, -3 - wind, hy + 6, -1 - wind * 0.5, hy + 9 - flap, 2, hy], c.coatDark);
    G.poly(ctx, [sx - 6.4, sy, sx + 6.2, sy, 5.4, hy + 1.5, -5.4, hy + 1.5], c.line);
    G.poly(ctx, [sx - 5.6, sy + 0.6, sx + 5.4, sy + 0.6, 4.6, hy + 0.8, -4.6, hy + 0.8], c.coat);
    // Camisa, solapas y ribetes
    G.poly(ctx, [sx - 0.5, sy + 0.8, sx + 4.4, sy + 0.8, 2.6, hy - 3], c.shirt);
    G.line(ctx, [sx - 0.8, sy + 0.8, 2.4, hy - 2.6, 2.8, hy + 0.6], c.gold, 0.9);
    G.line(ctx, [sx - 5, sy + 2, -4, hy], c.coatLight, 1.2);
    // Correa en bandolera
    G.line(ctx, [sx - 4.8, sy + 1.4, 4.2, hy - 2], c.leather, 2.2);
    G.circle(ctx, (sx - 0.4), (sy + hy) / 2, 1.3, c.gold);
    // Cinturón, hebilla, bolsa y frasco
    G.line(ctx, [-5, hy, 5, hy], c.bootDark, 3);
    ctx.fillStyle = c.gold; ctx.fillRect(1, hy - 1.8, 3.4, 3.6);
    ctx.fillStyle = c.line; ctx.fillRect(2.1, hy - 0.7, 1.2, 1.4);
    G.poly(ctx, [-6.4, hy + 0.5, -2.6, hy + 0.5, -2.8, hy + 5.4, -5.8, hy + 5.4], c.leather);
    G.line(ctx, [-6.2, hy + 2.2, -2.8, hy + 2.2], c.bootDark, 0.8);
    // Faldón delantero
    G.poly(ctx, [0, hy + 1, 5, hy + 1, 7 - wind * 0.6, hy + 7 + flap * 0.6, 3 - wind * 0.4, hy + 5], c.coat);
    G.line(ctx, [5, hy + 1, 7 - wind * 0.6, hy + 7 + flap * 0.6, 3 - wind * 0.4, hy + 5], c.gold, 0.8);
  }

  function pauldron(ctx, c, x, y) {
    G.ellipse(ctx, x, y + 0.6, 4.8, 3.8, c.line);
    G.ellipse(ctx, x, y + 0.4, 4.1, 3.1, c.metal);
    G.ellipse(ctx, x - 0.6, y + 1.5, 3.6, 1.5, c.metalDark);
    G.line(ctx, [x - 3.4, y + 1.6, x, y + 3.2, x + 3.4, y + 1.6], c.gold, 0.9);
    G.circle(ctx, x - 0.6, y - 0.6, 0.9, '#ffffff');
  }

  // Cuello de la bufanda que cubre la unión con la cabeza.
  function collar(ctx, c, x, y) {
    G.poly(ctx, [x - 6, y - 1.6, x + 1, y - 3.2, x + 6.4, y - 1, x + 4.4, y + 2.8, x - 1, y + 4, x - 5, y + 2], c.scarf);
    G.line(ctx, [x - 4.6, y + 0.4, x + 0.6, y + 1.8, x + 5.2, y - 0.2], c.scarfDark, 1.1);
  }

  function weaponAt(ctx, w, hand, angle, t, scale, whip) {
    ctx.save();
    ctx.translate(hand[0], hand[1]);
    ctx.rotate(angle);
    ctx.scale(scale || 0.9, scale || 0.9);
    SC.Sprites.weaponShape(ctx, w, t, whip);
    ctx.restore();
  }

  // Dibuja la figura completa. o: pose, colores y arma.
  function figure(ctx, o) {
    var c = o.colors || NORMAL, t = o.time || 0;
    var lean = o.lean || 0, bob = o.bob || 0, br = o.breathe || 0;
    var hipB = [-2.4, -14 + bob], hipF = [2.4, -14 + bob];
    var shB = [lean - 4, -26 + bob + br], shF = [lean + 3.6, -26 + bob + br];
    var feet = o.feet || [[-4, 0], [4, 0]];
    var hands = o.hands || [[-7, -15], [8, -16]];

    // Arma de repuesto a la espalda, en su funda
    if (o.back) {
      weaponAt(ctx, o.back, [lean - 8, -33 + bob], 1.05, t, 0.8, 14);
      G.line(ctx, [lean - 6.5, -30 + bob, lean + 1, -18 + bob], c.bootDark, 3.4);
    }
    arm(ctx, c, shB, hands[0], true, o.bendBack);
    leg(ctx, c, hipB, feet[0], true);
    torso(ctx, c, lean, bob, o);
    leg(ctx, c, hipF, feet[1], false);
    collar(ctx, c, lean + 0.4, -28.5 + bob + br);
    head(ctx, c, lean + (o.headX || 1), -37 + bob + br + (o.headY || 0), o);

    if (o.weapon && o.weaponBehind) weaponAt(ctx, o.weapon, hands[1], o.angle, t, o.weaponScale, o.whip);
    var hand = arm(ctx, c, shF, hands[1], false, o.bendFront);
    if (o.weapon && !o.weaponBehind) {
      weaponAt(ctx, o.weapon, hand, o.angle, t, o.weaponScale, o.whip);
      G.circle(ctx, hand[0], hand[1], 2, c.glove);
    }
    ctx.save(); ctx.translate(shF[0] - 1.2, shF[1] - 0.2); ctx.scale(0.82, 0.82); pauldron(ctx, c, 0, 0); ctx.restore();
    return hand;
  }

  // ---------- Animación del jugador ----------

  // Mezcla la pose objetivo con la pose actual para que no haya saltos de un estado a otro.
  var BLEND_NUMS = ['lean', 'bob', 'breathe', 'angle', 'wind', 'headX', 'headY'];
  var BLEND_DEFAULT = { lean: 0, bob: 0, breathe: 0, angle: 0.62, wind: 0, headX: 1, headY: 0 };
  // Parpadeo suave: 1 = abierto, 0 = cerrado; baja y sube en 0.2 s.
  SC.blinkCurve = function (ph) { return ph < 0.2 ? Math.abs(1 - Math.sin(ph / 0.2 * Math.PI)) : 1; };

  function blendPose(v, o, rate, dt) {
    var k = 1 - Math.exp(-rate * dt), i, j;
    var feet = o.feet || [[-4, 0], [4, 0]], hands = o.hands || [[-7, -15], [8, -16]];
    if (!v.pose) {
      v.pose = { feet: [feet[0].slice(), feet[1].slice()], hands: [hands[0].slice(), hands[1].slice()] };
      for (i = 0; i < BLEND_NUMS.length; i++) v.pose[BLEND_NUMS[i]] = o[BLEND_NUMS[i]] === undefined ? BLEND_DEFAULT[BLEND_NUMS[i]] : o[BLEND_NUMS[i]];
    } else {
      for (i = 0; i < BLEND_NUMS.length; i++) {
        var key = BLEND_NUMS[i], target = o[key] === undefined ? BLEND_DEFAULT[key] : o[key];
        v.pose[key] += (target - v.pose[key]) * k;
      }
      for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) {
        v.pose.feet[i][j] += (feet[i][j] - v.pose.feet[i][j]) * k;
        v.pose.hands[i][j] += (hands[i][j] - v.pose.hands[i][j]) * k;
      }
    }
    for (i = 0; i < BLEND_NUMS.length; i++) o[BLEND_NUMS[i]] = v.pose[BLEND_NUMS[i]];
    o.feet = v.pose.feet; o.hands = v.pose.hands;
  }

  function animState(p) {
    if (!p.vis) p.vis = { t: p.age, scarf: [], ground: true, vy: 0, squash: 0, stretch: 0, run: 0, ghosts: [], dir: p.dir, turn: 0, pvx: 0, skid: 0, pose: null, sway: 0 };
    return p.vis;
  }

  // Dos puntas de bufanda con inercia, en coordenadas del mundo.
  function updateScarf(p, v, dt) {
    var ax = p.x + p.w / 2 - p.dir * 3, ay = p.y + p.h - 32, s, i;
    if (!v.scarf.length || Math.abs(v.scarf[0][0].x - ax) > 70 || Math.abs(v.scarf[0][0].y - ay) > 70) {
      v.scarf = [0, 1].map(function (n) {
        var list = [];
        for (var j = 0; j < 7; j++) list.push({ x: ax - p.dir * j * 3, y: ay + j * (1 + n) });
        return list;
      });
    }
    var k = Math.min(1, dt * 24);
    for (s = 0; s < 2; s++) {
      var chain = v.scarf[s];
      chain[0].x = ax; chain[0].y = ay + s * 2;
      for (i = 1; i < chain.length; i++) {
        var prev = chain[i - 1], c = chain[i];
        var wave = Math.sin(p.age * (10 - s) - i * 0.95 + s * 2) * (0.5 + Math.min(2.2, Math.abs(p.vx) / 100)) * i * 0.25;
        var tx = prev.x - p.dir * (3 - s * 0.6) - p.vx * 0.012;
        var ty = prev.y + 1.7 + s * 1.1 - SC.clamp(p.vy * 0.011, -4.5, 4.5) + wave;
        c.x += (tx - c.x) * k; c.y += (ty - c.y) * k;
        var dx = c.x - prev.x, dy = c.y - prev.y, d = Math.hypot(dx, dy) || 1;
        if (d > 4.4) { c.x = prev.x + dx / d * 4.4; c.y = prev.y + dy / d * 4.4; }
      }
    }
  }

  function drawScarf(ctx, v, cam, flash) {
    for (var s = 1; s >= 0; s--) {
      var c = v.scarf[s], top = [], bottom = [], i;
      for (i = 0; i < c.length; i++) {
        var half = 3 - i * 0.28;
        top.push(c[i].x - cam.x, c[i].y - cam.y - half);
        bottom.unshift(c[i].x - cam.x, c[i].y - cam.y + half);
      }
      var color = flash ? '#ffffff' : s ? NORMAL.scarfDark : NORMAL.scarf;
      G.poly(ctx, top.concat(bottom), color);
      G.line(ctx, top, flash ? '#ffffff' : s ? '#b0384a' : '#ff7a5e', 0.9);
      var end = c[c.length - 1];
      G.glow(ctx, end.x - cam.x, end.y - cam.y, 7, NORMAL.ember, 0.5);
    }
  }

  function backWeapon(p) {
    if (p.ownedWeapons.length < 2) return null;
    return SC.weaponById[p.ownedWeapons[(p.weaponIndex + 1) % p.ownedWeapons.length]] || null;
  }

  // Calcula la pose del jugador según lo que está haciendo.
  function pose(p, v) {
    var w = p.weaponDef(), type = SC.Sprites.weaponClass[w.cls] || 'nail';
    var running = p.onGround && Math.abs(p.vx) > 25 && p.dashT <= 0;
    var o = {
      time: p.age, weapon: w, back: backWeapon(p), angle: 0.62, hurt: p.hurtT > 0,
      blink: SC.blinkCurve(p.age % 3.4), wind: Math.min(5, Math.abs(p.vx) / 55), whip: 14,
      lean: 0, bob: 0, breathe: 0
    };
    if (p.sitting) {
      o.bob = 7; o.feet = [[8, 0], [13, 0]]; o.hands = [[-3, -9], [8, -10]]; o.blink = 0.15; o.headY = 1.5; o.weapon = null;
    } else if (p.dashT > 0) {
      o.lean = 7; o.bob = 3; o.feet = [[-13, -5], [-4, -1]]; o.hands = [[-10, -18], [-6, -13]]; o.angle = 3.0; o.wind = 6; o.angry = true;
    } else if (p.wallSlide > 0) {
      o.feet = [[5, -3], [7, -10]]; o.hands = [[11, -34], [-6, -16]]; o.angle = 1.9; o.lean = -1.5;
    } else if (!p.onGround) {
      if (p.vy < 0) { o.feet = [[-7, -3], [4, -8]]; o.hands = [[-10, -24], [9, -21]]; o.angle = 0.35; o.lean = 1.5; }
      else { o.feet = [[-5, -1], [6, -5]]; o.hands = [[-11, -30], [10, -27]]; o.angle = -0.3; }
    } else if (running) {
      var a = v.run, s1 = Math.cos(a), s2 = Math.cos(a + Math.PI);
      var fast = Math.min(1, Math.abs(p.vx) / 190);
      o.feet = [[s1 * (8 + fast * 3), -Math.max(0, -Math.sin(a)) * (7 + fast * 3)], [s2 * (8 + fast * 3), -Math.max(0, -Math.sin(a + Math.PI)) * (7 + fast * 3)]];
      o.bob = -Math.abs(Math.sin(a)) * (2 + fast) + 1.2;
      o.lean = 2.2 + fast * 2.6;
      o.headY = Math.abs(Math.sin(a - 0.5)) * 0.9; o.headX = 1 + fast * 0.8;
      o.hands = [[s2 * (7 + fast * 3) - 1, -17 - Math.max(0, s2) * 4], [s1 * (6 + fast * 3) + 3, -17 - Math.max(0, s1) * 3]];
      o.angle = 0.45 + s1 * 0.3;
    } else {
      o.breathe = Math.sin(p.age * 2.4) * 0.9;
      var shift = Math.sin(p.age * 0.9);
      o.lean = shift * 0.7; o.headX = 1 + shift * 0.4; o.headY = Math.sin(p.age * 2.4 - 0.6) * 0.5;
      o.feet = [[-4 - shift * 0.8, 0], [4 - shift * 0.8, 0]];
      o.hands = [[-7 + shift * 0.5, -14 + o.breathe], [9 + shift * 0.3, -16 + o.breathe * 0.8 + Math.sin(p.age * 1.3) * 0.4]];
    }
    if (type === 'fist' || type === 'claw' || type === 'shield') o.angle = 0.1;
    if (type === 'spear' || type === 'staff') o.angle = o.angle * 0.35 - 0.65;
    if (type === 'whip') o.angle = 1.1;

    if (p.healT > 0) { o.hands = [[0, -22], [3, -21]]; o.weapon = null; o.blink = 0; }
    else if (p.castT > 0 && p.attackT <= 0) { o.hands = [[12, -23], [14, -26]]; o.angle = -0.15; o.angry = true; o.lean = 1.5; }
    else if (p.parryT > 0) { o.hands = [[4, -18], [11, -24]]; o.angle = -1.45; o.angry = true; o.lean = -1; }
    return o;
  }

  // Estela en media luna del golpe, alrededor del hombro.
  function swoosh(ctx, radius, from, to, color, heavy) {
    var n = 14, i, a, pts = [];
    var thick = radius * (heavy ? 0.52 : 0.36);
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
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = heavy ? 3 : 1.8;
    ctx.beginPath(); ctx.arc(0, 0, radius, from + (to - from) * 0.35, to, to < from); ctx.stroke();
  }

  // Ajusta brazos y arma para el ataque y devuelve lo que se pinta encima.
  function attackPose(p, o) {
    var w = p.weaponDef(), type = SC.Sprites.weaponClass[w.cls] || 'nail';
    var window = p.attackWindow || 0.32;
    var k = SC.clamp(1 - p.attackT / window, 0, 1);
    var e = 1 - Math.pow(1 - k, 3);
    var reach = w.reach + (p.hasCharm('longnail') ? 10 : 0);
    var color = p.heavy ? SC.PAL.gold : (w.color || '#e6e0cc');
    var base = p.attackKind === 'up' ? -Math.PI / 2 : p.attackKind === 'down' ? Math.PI / 2 : 0;
    var flip = p.combo % 2 === 0 ? -1 : 1;
    var shoulder = [3.6, -24];
    function at(angle, len) { return [shoulder[0] + Math.cos(angle) * len, shoulder[1] + Math.sin(angle) * len]; }
    var angle, len = 11, fx;
    o.angry = true;
    var windUp = Math.max(0, 1 - k * 7);
    o.lean = base === 0 ? 2.5 + Math.sin(k * Math.PI) * 2 - windUp * 3.2 : 0;
    if (p.onGround && base === 0) o.feet = [[-8, 0], [8, 0]];

    if (w.kind === 'projectile' || w.kind === 'magic') {
      angle = base;
      len = 12 - Math.sin(k * Math.PI) * 4;
      fx = function (ctx) {
        if (k >= 0.45) return;
        var tip = at(base, len + 22);
        G.glow(ctx, tip[0], tip[1], 34 * (1 - k), color, 0.9);
        G.ring(ctx, tip[0], tip[1], 4 + k * 30, SC.shade(color, 1 - k * 2), 2);
      };
    } else if (type === 'spear' || type === 'fist') {
      var thrust = Math.sin(Math.min(1, k * 1.3) * Math.PI);
      angle = base;
      len = 6 + thrust * 8;
      o.weaponReach = thrust * Math.max(0, reach - 34);
      fx = function (ctx) {
        ctx.save();
        ctx.translate(shoulder[0], shoulder[1]); ctx.rotate(base);
        ctx.globalAlpha = 1 - k;
        for (var i = -1; i <= 1; i++) G.line(ctx, [reach * 0.1 + i * 4, i * 8, reach + 8, i * 4], SC.shade(color, 0.85), i ? 1 : 2.6);
        G.glow(ctx, reach + 8, 0, 20, color, 0.85);
        ctx.restore();
      };
    } else if (type === 'whip') {
      angle = base - 0.45 + e * 0.45;
      o.whip = Math.max(14, reach * Math.sin(Math.min(1, k * 1.2) * Math.PI));
      fx = null;
    } else {
      // Rebote al final del golpe (overshoot) y un breve tirón hacia atrás al empezar.
      var back = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
      var from = -2.0, to = from + 3.1 * back;
      angle = base + (to - windUp * 0.5) * flip;
      fx = function (ctx) {
        ctx.save();
        ctx.translate(shoulder[0], shoulder[1]); ctx.rotate(base); ctx.scale(1, flip);
        ctx.globalAlpha = k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) / 0.4);
        var radius = reach + 6;
        swoosh(ctx, radius, Math.max(from, to - 2.2), to, color, p.heavy);
        if (type === 'claw') {
          swoosh(ctx, radius - 8, Math.max(from, to - 1.8), to - 0.1, color, false);
          swoosh(ctx, radius - 15, Math.max(from, to - 1.4), to - 0.2, color, false);
        }
        ctx.restore();
      };
    }
    o.angle = angle;
    o.hands = [at(angle + 2.4, 9), at(angle, len + (o.weaponReach || 0) * 0.35)];
    o.weaponScale = p.heavy ? 1.2 : 0.98;
    o.weaponBehind = Math.cos(angle) < -0.2;
    return fx;
  }

  SC.Player.prototype.draw = function (ctx, camera) {
    var v = animState(this);
    var dt = SC.clamp(this.age - v.t, 0, 0.05);
    v.t = this.age;
    var speed = Math.abs(this.vx);
    if (this.onGround && speed > 25 && this.dashT <= 0) v.run += dt * (5 + speed * 0.046);
    if (this.onGround && !v.ground && v.vy > 160) v.squash = Math.min(1, v.vy / 520);
    if (!this.onGround && v.ground && this.vy < -100) v.stretch = 1;
    v.ground = this.onGround;
    v.vy = this.vy;
    v.squash = Math.max(0, v.squash - dt * 6);
    v.stretch = Math.max(0, v.stretch - dt * 5);
    if (this.castT > 0) this.castT -= dt;
    updateScarf(this, v, dt);

    var cx = this.x + this.w / 2 - camera.x, cy = this.y + this.h / 2 - camera.y;
    var feetY = this.y + this.h - camera.y;
    var i;
    var o = pose(this, v);
    o.mask = this.mask;
    if (this.mask && SC.Masks) o.colors = SC.Masks.tintColors(NORMAL, this.mask);
    var attackFx = this.attackT > 0 ? attackPose(this, o) : null;

    // Giro, frenada y aterrizaje: poses extra que se mezclan con la base.
    if (this.dir !== v.dir) { v.dir = this.dir; v.turn = 1; }
    v.turn = Math.max(0, v.turn - dt * 7);
    var braking = this.onGround && this.dashT <= 0 && this.attackT <= 0 && Math.abs(this.vx) > 70 && Math.abs(this.vx) < Math.abs(v.pvx) - 1.2;
    v.skid = braking ? Math.min(1, v.skid + dt * 12) : Math.max(0, v.skid - dt * 7);
    v.pvx = this.vx;
    if (v.skid > 0.15 && !attackFx) {
      o.lean -= 3.2 * v.skid; o.feet = [[-9, 0], [7, 0]]; o.hands = [[-12, -19], [11, -18]]; o.wind = 0.5; o.bob = (o.bob || 0) + 1.2 * v.skid;
    }
    if (v.squash > 0.05 && this.onGround && !attackFx && this.dashT <= 0 && !this.sitting) {
      o.bob = (o.bob || 0) + 4.5 * v.squash; o.lean = (o.lean || 0) + 1.6 * v.squash;
      o.feet = [[-8, 0], [8, 0]]; o.hands = [[-9, -12], [10, -13]];
    }
    if (!this.onGround && Math.abs(this.vy) < 70 && !this.sitting && this.wallSlide <= 0 && this.dashT <= 0 && !attackFx) {
      o.feet = [[-6, -5], [5, -7]]; o.hands = [[-10, -27], [10, -24]]; o.angle = 0.1; // pausa en el punto más alto
    }
    blendPose(v, o, attackFx ? 42 : (this.dashT > 0 || this.hurtT > 0 ? 34 : 17), dt);

    // Siluetas del esprint
    if (this.dashT > 0) v.ghosts.push({ x: this.x + this.w / 2, y: this.y + this.h, dir: this.dir, a: 0.5 });
    for (i = v.ghosts.length - 1; i >= 0; i--) {
      var gh = v.ghosts[i];
      gh.a -= dt * 2.8;
      if (gh.a <= 0) { v.ghosts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = gh.a;
      ctx.translate(gh.x - camera.x, gh.y - camera.y);
      ctx.scale(gh.dir * SCALE, SCALE);
      figure(ctx, { colors: GHOST, lean: 7, bob: 3, feet: [[-13, -5], [-4, -1]], hands: [[-10, -18], [-6, -13]] });
      ctx.restore();
    }

    // Solo parpadea tras recibir daño; el esprint y el parry no hacen titilar al personaje.
    if (this.hitBlinkT > 0) this.hitBlinkT -= dt;
    var blinking = this.hitBlinkT > 0 && this.invuln > 0 && Math.floor(this.age * 14) % 2 === 0 && !this.dead;
    ctx.save();
    if (blinking) ctx.globalAlpha = 0.55;
    if (this.dead) ctx.globalAlpha = SC.clamp(1 - this.deathT * 1.4, 0, 1);

    G.glow(ctx, cx, cy - 3, 58, '#ffc890', 0.2);
    if (this.onGround) G.ellipse(ctx, cx, feetY, 13, 3.2, 'rgba(0,0,0,0.45)');
    drawScarf(ctx, v, camera, this.flash > 0);

    ctx.translate(cx, feetY);
    ctx.scale(this.dir * SCALE * (1 - 0.42 * v.turn), SCALE);
    ctx.scale(1 + v.squash * 0.26 - v.stretch * 0.1, 1 - v.squash * 0.24 + v.stretch * 0.14);
    if (this.flash > 0) o.colors = FLASH;
    figure(ctx, o);
    if (attackFx) attackFx(ctx);
    ctx.restore();

    // Efectos alrededor del cuerpo
    ctx.save();
    ctx.translate(cx, cy - 3);
    ctx.scale(this.dir, 1);
    if (this.castT > 0) G.glow(ctx, 18, -3, 30, this.spellDef().color, this.castT * 3);
    if (this.healT > 0) {
      var hk = 1 - SC.clamp(this.healT / 0.42, 0, 1);
      G.glow(ctx, 0, 0, 50, '#d8fff4', 0.45 + hk * 0.4);
      G.ring(ctx, 0, 0, 36 - hk * 28, 'rgba(220,255,245,0.9)', 2);
      for (i = 0; i < 8; i++) {
        var ha = i * TAU / 8 + this.age * 5;
        G.circle(ctx, Math.cos(ha) * 30 * (1 - hk), Math.sin(ha) * 30 * (1 - hk), 2, '#eafff8');
      }
    }
    if (this.parryT > 0) {
      G.glow(ctx, 20, -2, 32, '#7ad6d0', 0.8);
      G.ring(ctx, 8, -2, 20, '#e9fffb', 4, -1.2, 1.2);
      G.ring(ctx, 8, -2, 26, SC.shade(SC.PAL.gold, 0.8), 1.4, -1.4, 1.4);
    }
    if (this.parrySuccessT > 0) {
      var pk = 0.3 - this.parrySuccessT;
      G.ring(ctx, 0, 0, 24 + pk * 130, SC.shade(SC.PAL.gold, SC.clamp(this.parrySuccessT * 3, 0, 1)), 3);
      G.glow(ctx, 0, 0, 70, SC.PAL.gold, this.parrySuccessT * 2.5);
    }
    if (this.spellShieldT > 0) {
      var sa = Math.min(1, this.spellShieldT);
      G.glow(ctx, 0, 0, 50, '#8b6fc4', 0.45 * sa);
      G.ring(ctx, 0, 0, 33 + Math.sin(this.age * 5) * 1.5, SC.shade('#c8a6ff', 0.75 * sa), 2);
      for (i = 0; i < 6; i++) {
        var a = this.age * 2.2 + i * TAU / 6;
        var rx = Math.cos(a) * 33, ry = Math.sin(a) * 33;
        G.poly(ctx, [rx, ry - 5, rx + 3.5, ry, rx, ry + 5, rx - 3.5, ry], SC.shade('#e5d4ff', 0.85 * sa));
      }
    }
    if (this.wallSlide > 0 && this.vy > 20) {
      for (i = 0; i < 3; i++) {
        var wk = (this.age * 4 + i * 0.33) % 1;
        G.circle(ctx, 13 - wk * 4, 14 - wk * 24, 2.6 * (1 - wk), 'rgba(255,210,150,0.8)');
      }
    }
    if (SC.Masks && this.mask) { ctx.save(); ctx.translate(cx, cy - 3); SC.Masks.aura(ctx, this, 0, 0, this.age); ctx.restore(); }
    ctx.restore();
  };

  // La sombra es el reflejo oscuro del viajero.
  SC.Entities.Shade.prototype.draw = function (ctx, camera) {
    var x = this.x + this.w / 2 - camera.x, y = this.y + this.h - camera.y;
    var t = this.age, i;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 3) * 2);
    ctx.globalAlpha = this.flash > 0 ? 0.55 : 0.92;
    G.glow(ctx, 0, -18, 52, '#6b63b5', 0.55);
    for (i = 0; i < 7; i++) {
      var d = (t * 0.9 + i * 0.143) % 1;
      G.circle(ctx, (G.hash(i * 5) - 0.5) * 24, -d * 38, 4 * (1 - d), 'rgba(60,48,110,' + (1 - d) + ')');
    }
    ctx.scale((this.vx < 0 ? -1 : 1) * SCALE, SCALE);
    var walk = t * 8;
    figure(ctx, {
      colors: SHADOW, time: t, lean: 2.5, wind: 3,
      feet: [[Math.cos(walk) * 7, -Math.max(0, -Math.sin(walk)) * 5], [-Math.cos(walk) * 7, -Math.max(0, Math.sin(walk)) * 5]],
      weapon: SC.weaponById.una, angle: 0.4
    });
    ctx.restore();
  };

  SC.Hero = { figure: figure, SCALE: SCALE, colors: { normal: NORMAL, shadow: SHADOW } };
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
