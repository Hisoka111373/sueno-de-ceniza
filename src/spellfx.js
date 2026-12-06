// Efectos de juego: hechizos, golpes, muertes, polvo y transiciones de pantalla.
// Envuelve métodos existentes sin cambiar la lógica ni el equilibrio.
(function (SC) {
  'use strict';

  var G = SC.Gfx;
  var TAU = G.TAU;
  var Game = SC.Game;
  var active = null; // partida que se está actualizando
  var screen = { flash: 0, color: '#ffffff', hurt: 0, room: -10, name: '' };

  function wrap(proto, name, fn) {
    var original = proto[name];
    proto[name] = function () { return fn.call(this, original, arguments); };
  }

  function flash(color, amount) { screen.color = color; screen.flash = Math.max(screen.flash, amount); }
  function add(game, o) { return G.add(game, o); }
  function spray(game, x, y, n, o) { G.spray(game, x, y, n, o); }
  function ring(game, x, y, size, color, life, delay) {
    add(game, { kind: 'ring', x: x, y: y, size: size, color: color, life: life || 0.45, delay: delay });
  }
  function glowAt(game, x, y, size, color, life) {
    add(game, { kind: 'flash', x: x, y: y, size: size, color: color, life: life || 0.3 });
  }

  // Círculo rúnico que gira bajo el lanzador.
  function rune(game, p, color, radius, life) {
    add(game, {
      kind: 'custom', x: p.x, y: p.y, follow: p, life: life || 0.6, color: color,
      paint: function (ctx, x, y, t, a) {
        var r = radius * Math.min(1, t * 3.5), spin = t * 5, i;
        ctx.globalAlpha = Math.min(1, a * 1.8);
        G.ring(ctx, x, y, r, color, 2);
        G.ring(ctx, x, y, r * 0.72, SC.shade(color, 0.7), 1);
        for (i = 0; i < 8; i++) {
          var q = spin + i * TAU / 8;
          var px = x + Math.cos(q) * r * 0.86, py = y + Math.sin(q) * r * 0.86;
          G.line(ctx, [px - 3, py - 3, px + 2, py + 1, px - 1, py + 4], '#ffffff', 1);
        }
        ctx.beginPath(); ctx.strokeStyle = SC.shade(color, 0.6);
        for (i = 0; i <= 3; i++) {
          var s = -spin * 0.6 + i * TAU / 3;
          if (i) ctx.lineTo(x + Math.cos(s) * r * 0.72, y + Math.sin(s) * r * 0.72);
          else ctx.moveTo(x + Math.cos(s) * r * 0.72, y + Math.sin(s) * r * 0.72);
        }
        ctx.stroke();
      }
    });
  }

  var CAST = {
    espiritu: function (game, p, c, x, y) {
      glowAt(game, x, y, 80, c, 0.35);
      spray(game, x, y, 18, { kind: 'ember', color: c, angle: p.dir > 0 ? Math.PI : 0, cone: 0.9, speed: 190, life: 0.6, size: 3 });
      ring(game, x, y, 46, c, 0.35);
    },
    llama: function (game, p, c, x, y) {
      glowAt(game, x, y, 100, '#ff8a3a', 0.4);
      spray(game, x, y, 34, { kind: 'ember', color: '#ffb060', angle: p.dir > 0 ? 0 : Math.PI, cone: 0.75, speed: 250, gravity: -120, life: 0.8, size: 3.4 });
      spray(game, x, y, 10, { kind: 'smoke', color: '#6a5048', speed: 60, gravity: -90, life: 0.9, size: 7 });
    },
    rayo: function (game, p, c, x, y) {
      var hit = [], list = game.enemies.concat(game.bosses), i, e, tx;
      for (i = 0; i < list.length; i++) {
        e = list[i];
        tx = (e.x + e.w / 2 - x) * p.dir;
        if (tx > -40 && tx < 380 && Math.abs(e.y - p.y) < 130) hit.push(e);
      }
      var from = { x: x, y: y };
      hit.forEach(function (e, n) {
        var to = { x: e.x + e.w / 2, y: e.y + e.h / 2 };
        add(game, { kind: 'bolt', x: from.x, y: from.y, x2: to.x, y2: to.y, color: c, life: 0.34, delay: n * 0.03 });
        add(game, { kind: 'bolt', x: to.x + SC.rand(-30, 30), y: game.camera.y - 10, x2: to.x, y2: to.y, color: c, life: 0.26 });
        glowAt(game, to.x, to.y, 70, c, 0.3);
        from = to;
      });
      for (i = 0; i < 3; i++) {
        add(game, { kind: 'bolt', x: x, y: y, x2: from.x + p.dir * (hit.length ? 40 : 320) + SC.rand(-30, 30), y2: from.y + SC.rand(-60, 60), color: c, life: 0.22 + i * 0.05 });
      }
      spray(game, x, y, 20, { kind: 'spark', color: '#ffffff', speed: 340, life: 0.35, size: 2 });
      flash('#cfe0ff', 0.5);
    },
    escudo: function (game, p, c, x, y) {
      rune(game, p, c, 52, 0.75);
      ring(game, x, y, 120, c, 0.5);
      spray(game, p.x + 11, p.y + p.h, 22, { kind: 'ember', color: '#d8c4ff', speed: 70, gravity: -170, spread: 20, life: 0.9, size: 2.4 });
    },
    parpadeo: function (game, p, c, x, y, before) {
      var from = { x: before.x + 11, y: before.y + 17 }, to = { x: p.x + 11, y: p.y + 17 };
      for (var i = 0; i < 18; i++) {
        var k = i / 17;
        add(game, { kind: 'shard', x: SC.lerp(from.x, to.x, k), y: from.y + SC.rand(-14, 14), vx: SC.rand(-30, 30), vy: SC.rand(-40, 40), color: i % 3 ? c : '#ffffff', size: 5, life: 0.25 + k * 0.3, spin: 7 });
      }
      add(game, { kind: 'slash', x: (from.x + to.x) / 2, y: from.y, rot: 0, size: Math.abs(to.x - from.x) * 0.6, color: c, life: 0.25 });
      ring(game, from.x, from.y, 40, c);
      ring(game, to.x, to.y, 54, '#ffffff', 0.3);
    },
    lluvia: function (game, p, c) {
      rune(game, p, c, 44);
      for (var i = 0; i < 36; i++) {
        add(game, { kind: 'spark', x: game.camera.x + SC.rand(0, SC.VIEW_W), y: game.camera.y + SC.rand(-40, 160), vx: -40, vy: SC.rand(500, 800), drag: 0, color: i % 3 ? c : '#ffffff', size: 1.6, life: SC.rand(0.3, 0.7), delay: SC.rand(0, 0.35) });
      }
      flash('#b9b2a3', 0.2);
    },
    vendaval: function (game, p, c) {
      var cx = p.x + 11, cy = p.y + 17, i;
      ring(game, cx, cy, 150, c, 0.45);
      ring(game, cx, cy, 120, '#ffffff', 0.4, 0.08);
      add(game, {
        kind: 'custom', x: cx, y: cy, follow: p, life: 0.65,
        paint: function (ctx, x, y, t, a) {
          for (var j = 0; j < 9; j++) {
            var r = 24 + j * 12 + t * 60, start = t * (13 - j) + j * 1.7;
            G.ring(ctx, x, y + 14 - j * 4, r * 0.8, SC.shade(j % 2 ? c : '#ffffff', a * 0.8), 3 - j * 0.2, start, start + 2.2);
          }
        }
      });
      for (i = 0; i < 26; i++) {
        var q = i * TAU / 26;
        add(game, { kind: 'leaf', x: cx + Math.cos(q) * 20, y: cy + Math.sin(q) * 20, vx: Math.cos(q + 1.2) * 260, vy: Math.sin(q + 1.2) * 260, color: '#b8c4d0', size: 4, life: 0.7, spin: 14, drag: 0.05 });
      }
    },
    ancla: function (game, p, c) {
      var cx = p.x + 11, cy = p.y + 17;
      ring(game, cx, cy, 180, c, 0.5);
      add(game, {
        kind: 'custom', x: cx, y: cy, life: 0.9,
        paint: function (ctx, x, y, t, a) {
          for (var j = 0; j < 8; j++) {
            var q = j * TAU / 8, len = 165 * Math.min(1, t * 3.5);
            var links = Math.floor(len / 13);
            for (var k = 1; k <= links; k++) {
              G.ring(ctx, x + Math.cos(q) * k * 13, y + Math.sin(q) * k * 13, 4.4, SC.shade('#c4d0e4', a), 2);
            }
            var ex = x + Math.cos(q) * len, ey = y + Math.sin(q) * len;
            ctx.save(); ctx.translate(ex, ey); ctx.rotate(q);
            G.poly(ctx, [0, -6, 16, 0, 0, 6], SC.shade('#ffffff', a));
            ctx.restore();
          }
        }
      });
      rune(game, p, c, 60, 0.9);
    },
    meteoro: function (game, p, c, x, y) {
      rune(game, p, c, 48);
      for (var i = 0; i < 3; i++) ring(game, x + SC.rand(-70, 70), y - 140 - i * 40, 40, c, 0.5, i * 0.07);
      flash('#ff9a4a', 0.28);
    },
    sangre: function (game, p) {
      var cx = p.x + 11, cy = p.y + 17;
      for (var i = 0; i < 24; i++) {
        var q = i * TAU / 24, r = SC.rand(60, 95);
        add(game, { kind: 'ember', x: cx + Math.cos(q) * r, y: cy + Math.sin(q) * r, vx: -Math.cos(q) * r * 2.2, vy: -Math.sin(q) * r * 2.2, drag: 0, color: '#ff6a78', size: 3, life: 0.45 });
      }
      rune(game, p, '#e0636c', 38, 0.7);
      ring(game, cx, cy, 70, '#ff9aa4', 0.5, 0.35);
      flash('#c9404a', 0.22);
    },
    eco: function (game, p, c, x, y) {
      for (var i = 0; i < 3; i++) ring(game, x, y, 40 + i * 28, c, 0.45, i * 0.09);
      glowAt(game, x, y, 70, c, 0.4);
    },
    aurora: function (game, p, c, x, y) {
      rune(game, p, c, 66, 0.8);
      add(game, {
        kind: 'custom', x: x, y: y, life: 0.7,
        paint: function (ctx, px, py, t, a) {
          var cols = ['#d9b8ff', '#8ff0e0', '#ffe29a'];
          for (var j = 0; j < 12; j++) {
            var q = j * TAU / 12 + t * 1.2;
            G.poly(ctx, [px, py, px + Math.cos(q - 0.07) * 330 * t, py + Math.sin(q - 0.07) * 330 * t,
              px + Math.cos(q + 0.07) * 330 * t, py + Math.sin(q + 0.07) * 330 * t], SC.shade(cols[j % 3], a * 0.45));
          }
          G.glow(ctx, px, py, 120, '#ffffff', a);
        }
      });
      flash('#d9b8ff', 0.4);
    }
  };

  var LOOKS = { espiritu: 'spirit', llama: 'fire', lluvia: 'blade', meteoro: 'glass', eco: 'echo', aurora: 'blade' };
  var casting = null;

  wrap(Game.prototype, 'castSpell', function (original, args) {
    var p = args[0];
    var before = { x: p.x, y: p.y };
    var spell = p.spellDef();
    casting = spell && spell.id;
    var done = original.apply(this, args);
    casting = null;
    if (done && CAST[spell.id]) {
      CAST[spell.id](this, p, spell.color, p.x + p.w / 2 + p.dir * 14, p.y + 12, before);
      p.castT = 0.3;
    }
    return done;
  });

  wrap(Game.prototype, 'spawnProjectile', function (original, args) {
    original.apply(this, args);
    var pr = this.projectiles[this.projectiles.length - 1];
    if (pr.owner !== 'player' || !this.player) return;
    if (casting) pr.look = LOOKS[casting] || null;
    else {
      var cls = this.player.weaponDef().cls;
      pr.look = cls === 'Arco' ? 'arrow' : cls === 'Arrojadiza' ? 'knife' : 'echo';
    }
  });

  // Estela de los proyectiles.
  wrap(SC.Entities.Projectile.prototype, 'update', function (original, args) {
    original.apply(this, args);
    var dt = args[0], game = args[1];
    if (this.dead) return;
    this.trailT = (this.trailT || 0) - dt;
    if (this.trailT > 0) return;
    this.trailT = G.high ? 0.035 : 0.09;
    var color = this.color || (this.type === 'acid' ? '#a8e07a' : this.type === 'shock' ? '#ffd166' : '#b49cf0');
    var fire = this.look === 'fire' || this.look === 'glass';
    add(game, {
      kind: fire ? 'ember' : 'flash', x: this.x + this.w / 2 + SC.rand(-3, 3), y: this.y + this.h / 2 + SC.rand(-3, 3),
      vy: fire ? SC.rand(-50, -10) : 0, color: fire ? '#ff9a4a' : color, size: fire ? 2.6 : this.w * 0.9, life: fire ? 0.35 : 0.18
    });
  });

  // ---------- Golpes y muertes ----------

  wrap(SC.Entities.Actor.prototype, 'hurt', function (original, args) {
    var before = this.hp;
    var ok = original.apply(this, args);
    var game = active;
    if (!ok || !game) return ok;
    var x = this.x + this.w / 2, y = this.y + this.h / 2, dir = args[1] || 1;
    var amount = Math.round((before - this.hp) * 10) / 10;
    add(game, { kind: 'text', x: x + SC.rand(-8, 8), y: this.y - 8, vy: -90, gravity: 150, color: amount >= 3 ? '#ffd166' : '#ffffff', text: String(amount), size: amount >= 3 ? 19 : 15, life: 0.75 });
    add(game, { kind: 'slash', x: x, y: y, rot: SC.rand(-0.6, 0.6), size: 24 + Math.min(20, amount * 4), color: '#e8f8ff', life: 0.18 });
    glowAt(game, x, y, 40, '#ffffff', 0.14);
    spray(game, x, y, 8, { kind: 'spark', color: '#fff4d8', angle: dir > 0 ? 0 : Math.PI, cone: 0.8, speed: 320, life: 0.3, size: 2.2 });
    if (this.dead) {
      var big = this.isBoss ? 3 : 1;
      spray(game, x, y, 12 * big, { kind: 'shard', color: this.isShade ? '#4a3f80' : '#2a3040', speed: 220, gravity: 520, life: 0.8, size: 5 });
      spray(game, x, y, 14 * big, { kind: 'ember', color: this.isShade ? '#b0a0ff' : '#c8f4ee', speed: 90, gravity: -110, life: 1.1, size: 2.6 });
      spray(game, x, y, 5 * big, { kind: 'smoke', color: '#8a90a8', speed: 50, gravity: -30, life: 0.8, size: 8 });
      ring(game, x, y, 52 * big, '#e8fbf8', 0.4);
    }
    return ok;
  });

  wrap(Game.prototype, 'bossDefeated', function (original, args) {
    var b = args[0];
    var x = b.x + b.w / 2, y = b.y + b.h / 2;
    var color = (b.def && b.def.eye) || '#c8a6ff';
    b.dead = true;
    original.apply(this, args);
    for (var i = 0; i < 5; i++) ring(this, x + SC.rand(-24, 24), y + SC.rand(-24, 24), 90 + i * 45, i % 2 ? color : '#ffffff', 0.8, i * 0.16);
    spray(this, x, y, 60, { kind: 'ember', color: color, speed: 260, gravity: -40, life: 1.8, size: 4 });
    spray(this, x, y, 30, { kind: 'shard', color: (b.def && b.def.color) || '#3a3450', speed: 340, gravity: 480, life: 1.4, size: 8 });
    glowAt(this, x, y, 220, color, 0.9);
    flash('#ffffff', 0.8);
  });

  wrap(Game.prototype, 'onParry', function (original, args) {
    original.apply(this, args);
    var p = args[0], x = p.x + p.w / 2 + p.dir * 18, y = p.y + 15;
    spray(this, x, y, 18, { kind: 'spark', color: SC.PAL.gold, speed: 420, life: 0.35, size: 2.6 });
    add(this, { kind: 'slash', x: x, y: y, rot: 0.8, size: 46, color: '#ffe29a', life: 0.25 });
    add(this, { kind: 'slash', x: x, y: y, rot: -0.8, size: 46, color: '#ffe29a', life: 0.25 });
    add(this, { kind: 'text', x: x, y: y - 34, vy: -40, drag: 0, color: '#ffe29a', text: '¡PARRY!', size: 18, life: 0.8 });
    flash('#fff0c0', 0.3);
  });

  wrap(Game.prototype, 'applyPickup', function (original, args) {
    var pk = args[0];
    original.apply(this, args);
    var color = pk.type === 'geo' ? '#ffd166' : '#b8fff4';
    ring(this, pk.x, pk.y, 70, color, 0.5);
    spray(this, pk.x, pk.y, 18, { kind: 'ember', color: color, speed: 150, gravity: -60, life: 0.9, size: 2.6 });
    if (pk.type === 'geo') add(this, { kind: 'text', x: pk.x, y: pk.y - 18, vy: -45, drag: 0, color: color, text: '+' + (pk.amount || 25), size: 17, life: 1 });
    else {
      rune(this, this.player, color, 56, 1);
      flash(color, 0.3);
    }
  });

  wrap(SC.Player.prototype, 'damage', function (original, args) {
    var ok = original.apply(this, args);
    if (ok && active) {
      screen.hurt = 1;
      spray(active, this.x + 11, this.y + 15, 16, { kind: 'shard', color: '#0c0f18', speed: 240, gravity: 300, life: 0.6, size: 5 });
      spray(active, this.x + 11, this.y + 15, 10, { kind: 'spark', color: '#ff7a82', speed: 300, life: 0.35, size: 2.4 });
    }
    return ok;
  });

  // Polvo y estelas según los cambios de estado del jugador.
  wrap(SC.Player.prototype, 'update', function (original, args) {
    var dt = args[0], game = args[1];
    var ground = this.onGround, jumps = this.jumps, dash = this.dashT, vy = this.vy, heal = this.healT;
    original.apply(this, args);
    var x = this.x + this.w / 2, feet = this.y + this.h;
    if (this.onGround && !ground && vy > 200) {
      var power = Math.min(1, vy / 600);
      for (var s = -1; s <= 1; s += 2) {
        spray(game, x + s * 8, feet, Math.round(3 + power * 5), { kind: 'smoke', color: '#a8aebc', angle: s > 0 ? -0.2 : Math.PI + 0.2, cone: 0.25, speed: 130 * power, life: 0.5, size: 4 });
      }
    }
    if (!this.onGround && ground && this.vy < -200) spray(game, x, feet, 5, { kind: 'smoke', color: '#a8aebc', speed: 45, life: 0.4, size: 4 });
    if (this.jumps === 2 && jumps < 2) {
      ring(game, x, feet, 34, '#b8fff4', 0.35);
      spray(game, x, feet, 10, { kind: 'leaf', color: '#e8fffa', angle: Math.PI / 2, cone: 1.2, speed: 140, life: 0.55, size: 5 });
    }
    if (this.dashT > 0 && dash <= 0) {
      ring(game, x, this.y + 17, 40, '#b8fff4', 0.25);
      add(game, { kind: 'slash', x: x - this.dir * 26, y: this.y + 17, rot: 0, size: 44, color: '#8fe6e0', life: 0.22 });
    }
    if (this.onGround && Math.abs(this.vx) > 150) {
      this.stepT = (this.stepT || 0) - dt;
      if (this.stepT <= 0) {
        this.stepT = 0.17;
        spray(game, x - this.dir * 6, feet - 1, 2, { kind: 'smoke', color: '#9aa0b0', angle: this.dir > 0 ? Math.PI + 0.5 : -0.5, cone: 0.3, speed: 40, life: 0.35, size: 3 });
      }
    }
    if (this.healT > 0 && heal <= 0) rune(game, this, '#b8fff4', 36, 0.5);
  });

  wrap(Game.prototype, 'die', function (original, args) {
    var p = this.player;
    original.apply(this, args);
    spray(this, p.x + 11, p.y + 17, 40, { kind: 'ember', color: '#a89be0', speed: 190, gravity: -70, life: 1.6, size: 3.4 });
    spray(this, p.x + 11, p.y + 17, 20, { kind: 'shard', color: '#0c0f18', speed: 260, gravity: 380, life: 1.1, size: 7 });
    ring(this, p.x + 11, p.y + 17, 140, '#a89be0', 0.8);
  });

  // En la pantalla de muerte los efectos siguen animándose.
  wrap(Game.prototype, 'update', function (original, args) {
    var dt = args[0];
    active = this;
    G.high = this.options.graphics !== 'bajos';
    screen.flash = Math.max(0, screen.flash - dt * 2.8);
    screen.hurt = Math.max(0, screen.hurt - dt * 1.9);
    original.apply(this, args);
    if (this.mode === 'dead') {
      for (var i = this.particles.length - 1; i >= 0; i--) {
        this.particles[i].update(dt);
        if (this.particles[i].dead) this.particles.splice(i, 1);
      }
    }
  });

  wrap(Game.prototype, 'enterRoom', function (original, args) {
    var previous = this.room;
    original.apply(this, args);
    if (previous !== this.room) { screen.room = this.time; screen.name = this.room.name; }
    screen.flash = 0; screen.hurt = 0;
  });

  var EDGE_W = SC.VIEW_W, EDGE_H = SC.VIEW_H;
  function edges(ctx, color, alpha) {
    var g = ctx.createRadialGradient(EDGE_W / 2, EDGE_H / 2, 180, EDGE_W / 2, EDGE_H / 2, 560);
    g.addColorStop(0, SC.shade(color, 0));
    g.addColorStop(1, SC.shade(color, SC.clamp(alpha, 0, 1)));
    ctx.fillStyle = g; ctx.fillRect(0, 0, EDGE_W, EDGE_H);
  }

  // Capa de pantalla: se dibuja sobre el mundo y debajo de la interfaz.
  SC.Fx = {
    drawScreen: function (ctx, game) {
      var p = game.player;
      var layered = SC.FX && G.high;   // SC.FX ya avisa del daño y la vida baja
      if (screen.flash > 0) {
        ctx.fillStyle = SC.shade(screen.color, screen.flash * 0.4);
        ctx.fillRect(0, 0, EDGE_W, EDGE_H);
      }
      if (!layered && screen.hurt > 0) edges(ctx, '#c0202c', screen.hurt * 0.65);
      else if (!layered && p.health === 1 && !p.dead) edges(ctx, '#a01822', 0.28 + Math.sin(game.time * 4) * 0.12);
      var age = game.time - screen.room;
      if (age >= 0 && age < 0.45) {
        ctx.fillStyle = 'rgba(2,3,7,' + (1 - age / 0.45) + ')';
        ctx.fillRect(0, 0, EDGE_W, EDGE_H);
      }
      if (!SC.FX && age >= 0 && age < 2.6 && game.mode === 'play' && !game.cine) {
        var a = SC.clamp(Math.min(age * 2.5, (2.6 - age) * 1.6), 0, 1);
        var w = 80 + 150 * Math.min(1, age * 1.4);
        ctx.globalAlpha = a;
        SC.UI.text(ctx, screen.name.toUpperCase(), EDGE_W / 2, 168, 28, '#f0ecdf', 'center', true);
        G.line(ctx, [EDGE_W / 2 - w, 191, EDGE_W / 2 - 12, 191], '#c9a15c', 1.5);
        G.line(ctx, [EDGE_W / 2 + 12, 191, EDGE_W / 2 + w, 191], '#c9a15c', 1.5);
        G.poly(ctx, [EDGE_W / 2, 185, EDGE_W / 2 + 6, 191, EDGE_W / 2, 197, EDGE_W / 2 - 6, 191], '#c9a15c');
        ctx.globalAlpha = 1;
      }
    }
  };
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
