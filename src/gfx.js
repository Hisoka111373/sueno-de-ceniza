// Utilidades gráficas compartidas: lienzos en caché, resplandores y partículas con forma.
(function (SC) {
  'use strict';

  var TAU = Math.PI * 2;
  var glowCache = {};

  var Gfx = {
    TAU: TAU,
    high: true,

    hash: function (n) {
      var v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return v - Math.floor(v);
    },

    // Devuelve null si no hay DOM (pruebas en Node).
    canvas: function (w, h) {
      if (typeof document === 'undefined' || !document.createElement) return null;
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return c;
    },

    // Resplandor radial pre-renderizado: mucho más barato que shadowBlur en móviles.
    glow: function (ctx, x, y, r, color, alpha) {
      if (r <= 0 || alpha <= 0) return;
      var sprite = glowCache[color];
      if (sprite === undefined) {
        sprite = Gfx.canvas(128, 128);
        if (sprite) {
          var g = sprite.getContext('2d');
          var grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
          grd.addColorStop(0, SC.shade(color, 1));
          grd.addColorStop(0.25, SC.shade(color, 0.5));
          grd.addColorStop(0.6, SC.shade(color, 0.13));
          grd.addColorStop(1, SC.shade(color, 0));
          g.fillStyle = grd;
          g.fillRect(0, 0, 128, 128);
        }
        glowCache[color] = sprite;
      }
      if (!sprite) return;
      var prevA = ctx.globalAlpha, prevOp = ctx.globalCompositeOperation;
      ctx.globalAlpha = prevA * Math.min(1, alpha);
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = prevA;
      ctx.globalCompositeOperation = prevOp || 'source-over';
    },

    circle: function (ctx, x, y, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fill();
    },

    ellipse: function (ctx, x, y, rx, ry, color, rot) {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, TAU); ctx.fill();
    },

    poly: function (ctx, pts, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.closePath(); ctx.fill();
    },

    line: function (ctx, pts, color, width) {
      ctx.strokeStyle = color; ctx.lineWidth = width || 1;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.stroke();
    },

    ring: function (ctx, x, y, r, color, width, from, to) {
      ctx.strokeStyle = color; ctx.lineWidth = width || 1;
      ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), from || 0, to === undefined ? TAU : to); ctx.stroke();
    },

    // Rayo quebrado que cambia de forma con la semilla.
    bolt: function (ctx, x1, y1, x2, y2, color, width, seed, jitter) {
      var pts = [x1, y1], n = 9, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
      for (var i = 1; i < n; i++) {
        var k = i / n, off = (Gfx.hash(seed + i * 7.3) - 0.5) * (jitter || 26);
        pts.push(x1 + dx * k - dy / len * off, y1 + dy * k + dx / len * off);
      }
      pts.push(x2, y2);
      Gfx.line(ctx, pts, SC.shade(color, 0.3), width * 3.5);
      Gfx.line(ctx, pts, color, width);
      Gfx.line(ctx, pts, '#ffffff', Math.max(1, width * 0.4));
    }
  };

  // Imágenes CC0 de Kenney (Particle Pack) teñidas con el color pedido; se guardan en caché.
  var tintCache = {}, imgCache = {};
  Gfx.tinted = function (name, color) {
    var key = name + '|' + color;
    if (tintCache[key]) return tintCache[key];
    var src = SC.FXIMG && SC.FXIMG[name];
    if (!src || typeof Image === 'undefined' || typeof document === 'undefined') return null;
    var img = imgCache[name];
    if (!img) { img = imgCache[name] = new Image(); img.src = src; }
    if (!img.complete || !img.naturalWidth) return null;   // aún cargando: se dibuja el efecto por código
    var cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
    var c2 = cv.getContext('2d');
    c2.drawImage(img, 0, 0);
    c2.globalCompositeOperation = 'source-in';
    c2.fillStyle = color; c2.fillRect(0, 0, cv.width, cv.height);
    tintCache[key] = cv;
    return cv;
  };
  // Dibuja una imagen teñida centrada en (x, y) con ancho w; devuelve false si no está disponible.
  Gfx.sprite = function (ctx, name, x, y, w, color, rot, additive) {
    var cv = Gfx.tinted(name, color);
    if (!cv) return false;
    var h = w * cv.height / cv.width;
    ctx.save();
    ctx.translate(x, y); if (rot) ctx.rotate(rot);
    if (additive) ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(cv, -w / 2, -h / 2, w, h);
    ctx.restore();
    return true;
  };

  // Partícula visual. Compatible con game.particles (update, draw, dead).
  function Fx(o) {
    this.kind = o.kind || 'spark';
    this.x = o.x; this.y = o.y;
    this.vx = o.vx || 0; this.vy = o.vy || 0;
    this.gravity = o.gravity || 0;
    this.drag = o.drag === undefined ? 0.02 : o.drag;
    this.life = o.life || 0.5; this.maxLife = this.life;
    this.delay = o.delay || 0;
    this.size = o.size || 3;
    this.color = o.color || '#d8d2c0';
    this.text = o.text || '';
    this.x2 = o.x2 || 0; this.y2 = o.y2 || 0;
    this.rot = o.rot === undefined ? Math.random() * TAU : o.rot;
    this.spin = o.spin || 0;
    this.follow = o.follow || null;
    this.paint = o.paint || null;
    this.img = o.img || '';
    this.age = 0;
    this.dead = false;
  }
  Fx.prototype.update = function (dt) {
    if (this.delay > 0) { this.delay -= dt; return; }
    this.age += dt;
    this.life -= dt;
    if (this.life <= 0) { this.dead = true; return; }
    this.vy += this.gravity * dt;
    this.vx *= (1 - this.drag);
    this.vy *= (1 - this.drag);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rot += this.spin * dt;
  };
  Fx.prototype.draw = function (ctx, cam) {
    if (this.delay > 0) return;
    var a = SC.clamp(this.life / this.maxLife, 0, 1), t = 1 - a;
    var fx = this.follow ? this.follow.x + this.follow.w / 2 : this.x;
    var fy = this.follow ? this.follow.y + this.follow.h / 2 : this.y;
    var x = fx - cam.x, y = fy - cam.y, s = this.size, c = this.color;
    ctx.save();
    ctx.globalAlpha = a;
    switch (this.kind) {
      case 'spark':
        Gfx.line(ctx, [x, y, x - this.vx * 0.035, y - this.vy * 0.035], c, s * a + 0.4);
        break;
      case 'ember':
        Gfx.glow(ctx, x, y, s * 4, c, 0.5);
        Gfx.circle(ctx, x, y, s * (0.4 + a * 0.6), c);
        break;
      case 'smoke':
        ctx.globalAlpha = a * 0.35;
        Gfx.circle(ctx, x, y, s * (1 + t * 1.8), c);
        break;
      case 'shard':
        ctx.translate(x, y); ctx.rotate(this.rot);
        Gfx.poly(ctx, [-s, 0, 0, -s * 0.45, s * 1.3, 0, 0, s * 0.45], c);
        break;
      case 'leaf':
        Gfx.ellipse(ctx, x, y, s, s * 0.45, c, this.rot);
        break;
      case 'ring':
        Gfx.ring(ctx, x, y, s * (0.15 + 0.85 * (1 - a * a)), c, 1 + 4 * a);
        break;
      case 'flash':
        Gfx.glow(ctx, x, y, s * (0.6 + t * 0.6), c, a);
        break;
      case 'img':
        Gfx.sprite(ctx, this.img, x, y, s * (0.6 + t * 0.9), c, this.rot, true);
        break;
      case 'slash':
        Gfx.sprite(ctx, 'slash_01', x, y, s * (1.6 + t * 0.8), c, this.rot, true);
        ctx.translate(x, y); ctx.rotate(this.rot);
        Gfx.ellipse(ctx, 0, 0, s * (0.5 + t), Math.max(0.5, 4 * a), c);
        Gfx.ellipse(ctx, 0, 0, s * (0.35 + t * 0.7), Math.max(0.3, 1.8 * a), '#ffffff');
        break;
      case 'bolt':
        Gfx.bolt(ctx, this.x - cam.x, this.y - cam.y, this.x2 - cam.x, this.y2 - cam.y, c, 1 + 2 * a, Math.floor(this.age * 30) + this.rot * 10);
        break;
      case 'text':
        ctx.globalAlpha = Math.min(1, a * 2);
        ctx.font = 'bold ' + s + 'px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#05070c'; ctx.fillText(this.text, x + 1.5, y + 1.5);
        ctx.fillStyle = c; ctx.fillText(this.text, x, y);
        break;
      case 'custom':
        if (this.paint) this.paint(ctx, x, y, t, a, this);
        break;
    }
    ctx.restore();
  };

  Gfx.Fx = Fx;
  Gfx.add = function (game, o) {
    if (game.particles.length > 420) game.particles.shift();
    var p = new Fx(o);
    game.particles.push(p);
    return p;
  };
  Gfx.spray = function (game, x, y, n, o) {
    if (!Gfx.high) n = Math.ceil(n / 2);
    for (var i = 0; i < n; i++) {
      var a = o.angle === undefined ? Math.random() * TAU : o.angle + SC.rand(-(o.cone || 0.5), o.cone || 0.5);
      var sp = SC.rand((o.speed || 100) * 0.3, o.speed || 100);
      Gfx.add(game, {
        kind: o.kind, x: x + SC.rand(-(o.spread || 0), o.spread || 0), y: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, gravity: o.gravity, drag: o.drag,
        life: SC.rand((o.life || 0.5) * 0.5, o.life || 0.5), size: SC.rand((o.size || 3) * 0.6, o.size || 3),
        color: o.color, spin: SC.rand(-8, 8)
      });
    }
  };

  SC.Gfx = Gfx;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
