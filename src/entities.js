(function (SC) {
  'use strict';

  var Physics = {
    move: function (a, room, dt) {
      var solids = room.solids;
      var prevBottom = a.y + a.h;
      a.onGround = false;
      a.onWall = 0;
      a.x += a.vx * dt;
      for (var i = 0; i < solids.length; i++) {
        var s = solids[i];
        if (!SC.overlap(a, s)) continue;
        if (a.vx > 0) { a.x = s.x - a.w; a.onWall = 1; }
        else if (a.vx < 0) { a.x = s.x + s.w; a.onWall = -1; }
        a.vx = 0;
      }
      a.y += a.vy * dt;
      for (i = 0; i < solids.length; i++) {
        s = solids[i];
        if (!SC.overlap(a, s)) continue;
        if (a.vy > 0) {
          if (prevBottom <= s.y + 4) { a.y = s.y - a.h; a.onGround = true; }
          else { a.y = s.y - a.h; a.onGround = true; }
          a.vy = 0;
        } else if (a.vy < 0) {
          a.y = s.y + s.h;
          a.vy = 0;
        }
      }
      for (i = 0; i < room.oneway.length; i++) {
        var ow = room.oneway[i];
        if (a.vy > 0 && prevBottom <= ow.y + 3 && SC.overlap(a, ow)) {
          a.y = ow.y - a.h;
          a.vy = 0;
          a.onGround = true;
        }
      }
      return a;
    },
    groundAhead: function (a, room, dir) {
      var probe = SC.aabb(a.x + (dir > 0 ? a.w + 2 : -6), a.y + a.h - 2, 4, 8);
      for (var i = 0; i < room.solids.length; i++) {
        if (SC.overlap(probe, room.solids[i])) return true;
      }
      return false;
    }
  };
  SC.Physics = Physics;

  function Actor(o) {
    this.x = o.x || 0; this.y = o.y || 0;
    this.w = o.w || 20; this.h = o.h || 24;
    this.vx = 0; this.vy = 0;
    this.dir = o.dir || 1;
    this.hp = o.hp || 1; this.maxHp = this.hp;
    this.dead = false; this.onGround = false; this.onWall = 0;
    this.invuln = 0; this.flash = 0; this.stun = 0;
    this.age = 0; this.type = o.type || 'actor';
  }
  Actor.prototype.box = function () { return SC.aabb(this.x, this.y, this.w, this.h); };
  Actor.prototype.hurt = function (dmg, dir, kb) {
    if (this.dead || this.invuln > 0) return false;
    this.hp -= dmg;
    this.invuln = 0.42;
    this.flash = 0.16;
    this.stun = 0.16;
    this.vx = (kb || 160) * (dir || -this.dir);
    this.vy = -90;
    if (this.hp <= 0) this.dead = true;
    return true;
  };
  Actor.prototype.updateTimers = function (dt) {
    this.age += dt;
    if (this.invuln > 0) this.invuln -= dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.stun > 0) this.stun -= dt;
  };

  function Enemy(o) {
    Actor.call(this, o);
    this.kind = o.kind || 'crawler';
    this.aggro = 0;
    this.timer = SC.rand(0, 1);
    this.baseX = this.x;
    this.baseY = this.y;
    this.contactDamage = o.damage || 1;
    this.soulValue = o.soul || 1;
    this.geoValue = o.geo === undefined ? 5 : o.geo;
    this.shotTimer = SC.rand(0.6, 1.6);
    this.chargeT = 0;
    this.chargeCd = SC.rand(0.8, 1.8);
    this.dashT = 0;
    this.anim = SC.rand(0, 6);
    this.windup = 0;
    this.special = '';
    this.specialT = 0;
    this.specialCd = SC.rand(1.2, 2.6);
  }
  Enemy.prototype = Object.create(Actor.prototype);
  Enemy.prototype.constructor = Enemy;

  Enemy.prototype.update = function (dt, game) {
    this.updateTimers(dt);
    if (this.dead) return;
    var p = game.player;
    var room = game.room;
    this.anim += dt * 6;
    var dx = p.x - this.x, dy = p.y - this.y;
    var dist = Math.hypot(dx, dy);
    if (dist < 300) this.aggro = 3; else this.aggro = Math.max(0, this.aggro - dt);
    if (this.stun > 0) { Physics.move(this, room, dt); return; }

    if (this.specialCd > 0) this.specialCd -= dt;
    switch (this.kind) {
      case 'crawler':
        // Embestida corta: avisa, salta hacia el viajero y descansa.
        if (this.windup > 0) {
          this.windup -= dt;
          this.vx = 0;
          if (this.windup <= 0) { this.special = 'lunge'; this.specialT = 0.4; this.vy = -210; }
          this.vy = Math.min(this.vy + 900 * dt, 460);
          break;
        }
        if (this.specialT > 0) {
          this.specialT -= dt;
          this.vx = this.dir * 175;
          this.vy = Math.min(this.vy + 900 * dt, 460);
          break;
        }
        if (this.onGround && this.specialCd <= 0 && Math.abs(dy) < 30 && Math.abs(dx) < 110) {
          this.dir = SC.sign(dx) || this.dir;
          this.windup = 0.38;
          this.specialCd = SC.rand(2.4, 3.4);
        }
        this.vx = this.dir * 42;
        if (!Physics.groundAhead(this, room, this.dir) || this.onWall) this.dir *= -1;
        if (this.aggro > 0 && Math.abs(dy) < 40) this.dir = SC.sign(dx) || this.dir;
        this.vy = Math.min(this.vy + 900 * dt, 460);
        break;
      case 'hopper':
        if (this.onGround) {
          this.vx = SC.approach(this.vx, this.aggro > 0 ? SC.sign(dx) * 88 : this.dir * 52, 260 * dt);
          this.timer -= dt;
          if (this.timer <= 0) { this.vy = -290; this.timer = SC.rand(0.9, 1.5); }
        } else this.vx = SC.approach(this.vx, 0, 40 * dt);
        this.vy = Math.min(this.vy + 860 * dt, 500);
        break;
      case 'flyer':
        if (this.windup > 0) {
          this.windup -= dt;
          this.vx = SC.approach(this.vx, 0, 500 * dt);
          this.vy = SC.approach(this.vy, -40, 400 * dt);
          if (this.windup <= 0) {
            var fa = Math.atan2(dy, dx);
            this.vx = Math.cos(fa) * 230; this.vy = Math.sin(fa) * 230;
            this.specialT = 0.45;
          }
          break;
        }
        if (this.specialT > 0) { this.specialT -= dt; break; }
        if (this.specialCd <= 0 && dist < 190) { this.windup = 0.45; this.specialCd = SC.rand(2.8, 4); }
        var tx = this.baseX + Math.cos(this.anim * 0.4) * 46;
        var ty = this.baseY + Math.sin(this.anim * 0.7) * 26;
        if (this.aggro > 0 && dist < 260) { tx = p.x; ty = p.y - 8; }
        this.vx = SC.approach(this.vx, SC.clamp((tx - this.x) * 2.2, -95, 95), 200 * dt);
        this.vy = SC.approach(this.vy, SC.clamp((ty - this.y) * 2.2, -80, 80), 200 * dt);
        this.baseY = SC.lerp(this.baseY, this.y, 0.004);
        break;
      case 'spitter':
        this.vx = 0;
        this.vy = Math.min(this.vy + 900 * dt, 420);
        this.shotTimer -= dt;
        if (this.shotTimer <= 0 && this.aggro > 0 && dist < 380) {
          this.shotTimer = SC.rand(1.7, 2.4);
          var a = Math.atan2(p.y + 12 - this.y, p.x + 10 - this.x);
          game.spawnProjectile({
            x: this.x + this.w / 2, y: this.y + 10,
            vx: Math.cos(a) * 190, vy: Math.sin(a) * 190,
            dmg: 1, type: 'acid', owner: 'enemy', life: 3.4
          });
          // Los más duros escupen tres gotas.
          if (this.maxHp >= 3) {
            for (var side = -1; side <= 1; side += 2) {
              game.spawnProjectile({
                x: this.x + this.w / 2, y: this.y + 10,
                vx: Math.cos(a + side * 0.28) * 175, vy: Math.sin(a + side * 0.28) * 175,
                dmg: 1, type: 'acid', owner: 'enemy', life: 3
              });
            }
          }
          game.audio.play('spell');
        }
        this.windup = this.aggro > 0 && dist < 380 && this.shotTimer < 0.5 ? this.shotTimer : 0;
        break;
      case 'brasa':
        // Babosa de ascua: salta hacia ti y salpica fuego al caer.
        this.vy = Math.min(this.vy + 860 * dt, 500);
        if (this.onGround) {
          if (this.special === 'air') {
            this.special = '';
            for (var d = -1; d <= 1; d += 2) {
              game.spawnProjectile({
                x: this.x + this.w / 2 - 6, y: this.y + this.h - 16, vx: d * 120, vy: -90, gravity: 420,
                dmg: 1, type: 'fire', owner: 'enemy', life: 0.55, w: 12, h: 12
              });
            }
          }
          this.vx = SC.approach(this.vx, 0, 600 * dt);
          this.timer -= dt;
          this.windup = this.timer < 0.35 ? Math.max(0, this.timer) : 0;
          if (this.timer <= 0 && this.aggro > 0) {
            this.dir = SC.sign(dx) || this.dir;
            this.vx = this.dir * 130; this.vy = -330;
            this.timer = SC.rand(1.2, 1.8);
            this.special = 'air';
          }
        }
        break;
      case 'arquero':
        this.dir = SC.sign(dx) || this.dir;
        this.vx = 0;
        // Retrocede si te acercas, sin caerse de la plataforma.
        if (dist < 120 && this.onGround && Physics.groundAhead(this, room, -this.dir)) this.vx = -this.dir * 60;
        this.vy = Math.min(this.vy + 900 * dt, 460);
        if (this.aggro > 0 && dist < 420) this.shotTimer -= dt;
        this.windup = this.shotTimer < 0.6 && this.aggro > 0 ? Math.max(0, this.shotTimer) : 0;
        if (this.shotTimer <= 0) {
          this.shotTimer = SC.rand(2, 2.8);
          var flight = SC.clamp(dist / 330, 0.35, 1.1);
          game.spawnProjectile({
            x: this.x + this.w / 2, y: this.y + 8,
            vx: dx / flight, vy: dy / flight - 150 * flight, gravity: 300,
            dmg: 1, type: 'nail', owner: 'enemy', life: 2.6, w: 14, h: 8, color: '#ffb48a'
          });
          game.projectiles[game.projectiles.length - 1].look = 'arrow';
          game.audio.play('swing');
        }
        break;
      case 'murcielago':
        if (this.windup > 0) {
          this.windup -= dt;
          this.vx = 0; this.vy = 0;
          if (this.windup <= 0) {
            var ba = Math.atan2(dy, dx);
            this.vx = Math.cos(ba) * 250; this.vy = Math.sin(ba) * 250;
            this.specialT = 0.6; this.special = 'swoop';
          }
          break;
        }
        if (this.specialT > 0) { this.specialT -= dt; break; }
        this.vx = SC.approach(this.vx, SC.clamp((this.baseX - this.x) * 2, -110, 110), 380 * dt);
        this.vy = SC.approach(this.vy, SC.clamp((this.baseY - this.y) * 2, -110, 110), 380 * dt);
        if (this.specialCd <= 0 && dist < 250) {
          this.windup = 0.5; this.specialCd = SC.rand(2.2, 3.2);
          this.dir = SC.sign(dx) || this.dir;
        }
        break;
      case 'escarabajo':
        this.vy = Math.min(this.vy + 900 * dt, 460);
        if (this.windup > 0) {
          this.windup -= dt;
          this.vx = 0;
          if (this.windup <= 0) { this.specialT = 0.9; game.audio.play('roar'); }
          break;
        }
        if (this.specialT > 0) {
          this.specialT -= dt;
          this.vx = this.dir * 250;
          if (this.onWall || !Physics.groundAhead(this, room, this.dir)) { this.specialT = 0; this.vx = 0; this.stun = 0.5; }
          break;
        }
        this.vx = this.dir * 28;
        if (!Physics.groundAhead(this, room, this.dir) || this.onWall) this.dir *= -1;
        if (this.specialCd <= 0 && Math.abs(dy) < 40 && dist < 280) {
          this.dir = SC.sign(dx) || this.dir;
          this.windup = 0.55; this.specialCd = SC.rand(2.4, 3.4);
        }
        break;
      case 'wisp':
        this.vx = SC.approach(this.vx, SC.clamp((p.x - this.x) * 3.1, -165, 165), 340 * dt);
        this.vy = SC.approach(this.vy, SC.clamp((p.y - 8 - this.y) * 3.1, -150, 150), 340 * dt);
        if (this.aggro > 0 && dist < 210) {
          this.dashT = (this.dashT || 0) - dt;
          if (this.dashT <= 0) {
            this.dashT = SC.rand(1.3, 2.1);
            this.vx = SC.sign(dx || this.dir) * 250;
            this.vy = SC.sign(dy) * 90;
            game.burst(this.x + 12, this.y + 10, '#b9a6ff', 6, 90);
          }
        }
        break;
      case 'sentinel':
        if (this.chargeT > 0) {
          this.chargeT -= dt;
          this.vx = this.dir * 230;
        } else {
          this.vx = this.dir * 34;
          if (!Physics.groundAhead(this, room, this.dir) || this.onWall) this.dir *= -1;
          if (this.chargeCd > 0) this.chargeCd -= dt;
          else if (this.aggro > 0 && Math.abs(dy) < 46 && dist < 260) {
            this.dir = SC.sign(dx) || this.dir;
            this.chargeT = 0.55;
            this.chargeCd = SC.rand(1.6, 2.4);
            game.audio.play('roar');
          }
        }
        this.vy = Math.min(this.vy + 900 * dt, 460);
        break;
    }
    Physics.move(this, room, dt);
    if (this.y > room.h * SC.TILE + 100 || this.y < -200) this.dead = true;
  };

  function Boss(o) {
    Enemy.call(this, o);
    this.kind = o.kind;
    this.def = o.def || null;
    this.speed = this.def ? this.def.speed : this.kind === 'guardian' ? 34 : this.kind === 'warden' ? 48 : 62;
    this.isBoss = true;
    this.phase = 1;
    this.attack = null;
    this.attackT = 0;
    this.nextAttack = 1.2;
    this.contactDamage = 1;
    this.intro = 1.1;
    this.deathT = 0;
    this.shieldT = 0;
    this.hidden = false;
  }
  Boss.prototype = Object.create(Enemy.prototype);
  Boss.prototype.constructor = Boss;

  Boss.prototype.hurt = function (dmg, dir, kb) {
    if (this.shieldT > 0) dmg = Math.max(0, dmg - 1);
    if (dmg <= 0) return false;
    return Actor.prototype.hurt.call(this, dmg, dir, kb);
  };

  Boss.prototype.pickAttack = function (game) {
    var opts;
    if (this.def) {
      opts = this.def.patterns.slice();
      if (this.phase === 1 && opts.length > 2) opts = opts.slice(0, 2);
      if (this.phase === 3 && this.def.phases === 3) opts = opts.slice();
    } else if (this.kind === 'guardian') opts = this.phase === 1 ? ['charge', 'slam'] : ['charge', 'slam', 'leap'];
    else if (this.kind === 'warden') opts = this.phase === 1 ? ['fan', 'dive'] : ['fan', 'dive', 'summon'];
    else opts = this.phase === 1 ? ['fan', 'charge'] : this.phase === 2 ? ['fan', 'charge', 'slam'] : ['fan', 'charge', 'slam', 'summon'];
    return SC.choice(opts);
  };

  Boss.prototype.startAttack = function (name, game) {
    this.attack = name;
    this.attackT = 0;
    var p = game.player;
    if (name === 'charge') {
      this.dir = SC.sign(p.x - this.x) || 1;
      game.audio.play('roar');
    } else if (name === 'slam') {
      this.vy = -340;
    } else if (name === 'dive') {
      this.vx = SC.clamp((p.x - this.x) * 1.6, -300, 300);
      this.vy = 190;
    } else if (name === 'summon') {
      for (var i = 0; i < (this.phase >= 3 ? 3 : 2); i++) {
        game.spawnEnemy({ kind: 'flyer', x: this.x + SC.rand(-90, 90), y: this.y - 40, geo: 0 });
      }
      game.audio.play('spell');
    } else if (name === 'fan') {
      var base = Math.atan2(p.y + 14 - this.y, p.x + 10 - this.x);
      var n = this.phase >= 3 ? 7 : 5;
      for (var j = 0; j < n; j++) {
        var a = base + (j - (n - 1) / 2) * 0.22;
        game.spawnProjectile({
          x: this.x + this.w / 2, y: this.y + this.h / 2,
          vx: Math.cos(a) * 205, vy: Math.sin(a) * 205,
          dmg: 1, type: 'void', owner: 'enemy', life: 3.6
        });
      }
      game.audio.play('spell');
    } else if (name === 'spin' || name === 'whirl') {
      var count = name === 'whirl' ? (this.phase >= 2 ? 20 : 14) : (this.phase >= 2 ? 12 : 8);
      for (var si = 0; si < count; si++) {
        var a2 = (si / count) * Math.PI * 2 + this.anim;
        game.spawnProjectile({
          x: this.x + this.w / 2, y: this.y + this.h / 2,
          vx: Math.cos(a2) * 170, vy: Math.sin(a2) * 170,
          dmg: 1, type: 'void', owner: 'enemy', life: 2.8
        });
      }
      game.audio.play('spell');
    } else if (name === 'teleport') {
      game.burst(this.x + this.w / 2, this.y + this.h / 2, this.def ? this.def.eye : SC.PAL.violet, 16, 130);
      this.x = SC.clamp(p.x + SC.rand(-90, 90), 40, game.room.w * SC.TILE - 80);
      this.y = SC.clamp(p.y - 70, 40, game.room.h * SC.TILE - 100);
      this.invuln = Math.max(this.invuln, 0.24);
      game.burst(this.x + this.w / 2, this.y + this.h / 2, this.def ? this.def.eye : SC.PAL.violet, 16, 130);
      game.audio.play('dash');
    } else if (name === 'clone') {
      for (var ci = 0; ci < (this.phase >= 3 ? 3 : 2); ci++) {
        game.spawnEnemy({ kind: 'flyer', x: this.x + SC.rand(-120, 120), y: this.y - SC.rand(20, 80), geo: 0 });
      }
      game.audio.play('spell');
    } else if (name === 'burrow') {
      this.hidden = true;
      this.vx = 0; this.vy = 0;
      game.burst(this.x + this.w / 2, this.y + this.h, '#8a7358', 18, 140);
      game.audio.play('dash');
    } else if (name === 'shock') {
      for (var d = -1; d <= 1; d += 2) {
        for (var q = 0; q < (this.phase >= 2 ? 4 : 3); q++) {
          game.spawnProjectile({
            x: this.x + this.w / 2 + d * (30 + q * 48), y: game.room.h * SC.TILE - 34 - q * 20,
            vx: d * (170 + q * 26), vy: -18, dmg: 1, type: 'shock', owner: 'enemy', life: 2.1, gravity: 0
          });
        }
      }
      game.shake(8); game.audio.play('hit');
    } else if (name === 'web') {
      for (var wx = 0; wx < 6; wx++) {
        for (var wy = 0; wy < 3; wy++) {
          game.spawnProjectile({
            x: 120 + wx * ((game.room.w * SC.TILE - 200) / 5), y: 80 + wy * 60,
            vx: SC.rand(-12, 12), vy: 95 + wy * 18, dmg: 1,
            type: 'void', owner: 'enemy', life: 4.4, w: 10, h: 10
          });
        }
      }
      game.audio.play('spell');
    } else if (name === 'shield') {
      this.shieldT = 2.1;
      game.audio.play('roar');
    } else if (name === 'leap') {
      this.dir = SC.sign(p.x - this.x) || 1;
      this.vx = this.dir * (this.phase >= 2 ? 230 : 180);
      this.vy = -430;
      game.audio.play('dash');
    } else if (name === 'laser') {
      var ly = this.y + this.h / 2;
      game.spawnProjectile({
        x: this.x + (p.x > this.x ? this.w : -30), y: ly - 7,
        vx: (p.x > this.x ? 1 : -1) * 560, vy: 0,
        dmg: 1, type: 'void', owner: 'enemy', life: 2.2,
        w: 30, h: 14, gravity: 0, color: this.def ? this.def.eye : '#d9b8ff'
      });
      game.shake(5);
      game.audio.play('thunder');
    } else if (name === 'meteor') {
      var countM = this.phase >= 2 ? 9 : 6;
      for (var mi = 0; mi < countM; mi++) {
        game.spawnProjectile({
          x: SC.rand(60, game.room.w * SC.TILE - 60), y: SC.rand(-180, -20),
          vx: SC.rand(-30, 30), vy: SC.rand(120, 240),
          dmg: 1, type: 'void', owner: 'enemy', life: 5,
          gravity: 280, w: 16, h: 18
        });
      }
      game.audio.play('fire');
    } else if (name === 'tears') {
      for (var ti = 0; ti < (this.phase >= 3 ? 16 : 10); ti++) {
        game.spawnProjectile({
          x: SC.rand(80, game.room.w * SC.TILE - 80), y: SC.rand(-80, 40),
          vx: SC.rand(-20, 20), vy: SC.rand(170, 260), dmg: 1,
          type: 'void', owner: 'enemy', life: 4, gravity: 120, w: 10, h: 14
        });
      }
      game.audio.play('spell');
    }
  };

  Boss.prototype.update = function (dt, game) {
    this.updateTimers(dt);
    var p = game.player, room = game.room;
    if (this.dead) { this.deathT += dt; return; }
    if (this.intro > 0) { this.intro -= dt; return; }
    if (this.phase === 1 && this.hp <= this.maxHp / 2) {
      this.phase = 2;
      game.shake(10);
      game.audio.play('roar');
    }
    if ((this.kind === 'vacio' || this.def && this.def.phases === 3) && this.phase === 2 && this.hp <= this.maxHp * 0.25) {
      this.phase = 3; game.shake(14); game.audio.play('roar');
    }
    if (this.shieldT > 0) this.shieldT -= dt;
    if (this.stun > 0) { Physics.move(this, room, dt); return; }
    this.anim += dt;
    var dx = p.x - this.x;

    if (!this.attack) {
      this.nextAttack -= dt;
      var speed = this.speed;
      var flying = this.def && (this.def.patterns.indexOf('dive') >= 0 || this.def.patterns.indexOf('teleport') >= 0 || this.def.patterns.indexOf('web') >= 0);
      if (this.kind === 'warden' || this.kind === 'vacio' || flying) {
        var targetY = this.baseY + Math.sin(this.anim * 1.4) * 26;
        this.vy = SC.approach(this.vy, (targetY - this.y) * 2, 220 * dt);
        this.vx = SC.approach(this.vx, SC.clamp(dx * 0.9, -speed, speed), 180 * dt);
      } else {
        this.vx = SC.approach(this.vx, SC.sign(dx) * speed, 160 * dt);
        this.vy = Math.min(this.vy + 900 * dt, 460);
      }
      if (this.nextAttack <= 0) {
        this.startAttack(this.pickAttack(game), game);
        this.nextAttack = (this.phase === 1 ? 1.8 : 1.25) + SC.rand(0, 0.5);
      }
    } else {
      this.attackT += dt;
      if (this.attack === 'charge') {
        this.vx = SC.approach(this.vx, this.dir * (this.phase >= 2 ? 300 : 235), 600 * dt);
        if (this.onWall || this.attackT > 1.25) { this.attack = null; this.vx = 0; }
      } else if (this.attack === 'slam') {
        this.vx = SC.approach(this.vx, 0, 300 * dt);
        if (this.onGround && this.attackT > 0.22) {
          game.shake(9);
          game.audio.play('hit');
          var dirs = [-1, 1];
          for (var k = 0; k < dirs.length; k++) {
            for (var q = 0; q < (this.phase >= 2 ? 3 : 2); q++) {
              game.spawnProjectile({
                x: this.x + this.w / 2 + dirs[k] * (26 + q * 40), y: room.h * SC.TILE - 34 - q * 26,
                vx: dirs[k] * (180 + q * 30), vy: -20,
                dmg: 1, type: 'shock', owner: 'enemy', life: 1.9, gravity: 0
              });
            }
          }
          this.attack = null;
        }
      } else if (this.attack === 'dive') {
        if (this.onGround || this.attackT > 0.9) { this.attack = null; this.vx = 0; }
      } else if (this.attack === 'leap') {
        this.vx = SC.approach(this.vx, this.dir * (this.phase >= 2 ? 260 : 200), 420 * dt);
        if ((this.onGround && this.attackT > 0.3) || this.attackT > 1.7) {
          game.shake(11);
          game.audio.play('hit');
          for (var lk = -1; lk <= 1; lk += 2) {
            for (var lq = 0; lq < (this.phase >= 2 ? 3 : 2); lq++) {
              game.spawnProjectile({
                x: this.x + this.w / 2 + lk * (26 + lq * 46), y: room.h * SC.TILE - 32 - lq * 22,
                vx: lk * (190 + lq * 34), vy: -24, dmg: 1,
                type: 'shock', owner: 'enemy', life: 2, gravity: 0
              });
            }
          }
          this.attack = null;
          this.vx = 0;
        }
      } else if (this.attack === 'burrow') {
        this.hidden = true;
        if (this.attackT > 0.7) {
          this.x = SC.clamp(p.x - this.w / 2, 40, room.w * SC.TILE - 80);
          this.y = SC.clamp(p.y - 10, 40, room.h * SC.TILE - 100);
          this.hidden = false;
          this.vx = 0; this.vy = 0;
          game.shake(10);
          game.burst(this.x + this.w / 2, this.y + this.h, '#8a7358', 20, 170);
          this.attack = null;
          this.nextAttack = 0.7;
        }
      } else {
        this.vx = SC.approach(this.vx, 0, 400 * dt);
        if (this.attackT > 0.5) this.attack = null;
      }
    }
    Physics.move(this, room, dt);
    if (this.hurtFlash) this.hurtFlash -= dt;
  };

  function Projectile(o) {
    this.x = o.x; this.y = o.y;
    this.w = o.w || 14; this.h = o.h || 14;
    this.vx = o.vx || 0; this.vy = o.vy || 0;
    this.gravity = o.gravity || 0;
    this.dmg = o.dmg || 1;
    this.type = o.type || 'acid';
    this.owner = o.owner || 'enemy';
    this.life = o.life || 3;
    this.dead = false;
    this.age = 0;
    this.pierce = o.pierce || 0;
    this.homing = o.homing || 0;
    this.explode = o.explode || 0;
    this.color = o.color || null;
  }
  Projectile.prototype.update = function (dt, game) {
    this.age += dt;
    this.life -= dt;
    if (this.life <= 0) { this.dead = true; return; }
    if (this.homing > 0 && this.owner === 'player') {
      var best = null, bestD = 300 * 300;
      var list = game.enemies.concat(game.bosses);
      for (var ti = 0; ti < list.length; ti++) {
        var cand = list[ti];
        if (cand.dead || cand.intro > 0) continue;
        var dd = (cand.x + cand.w / 2 - this.x) * (cand.x + cand.w / 2 - this.x) +
          (cand.y + cand.h / 2 - this.y) * (cand.y + cand.h / 2 - this.y);
        if (dd < bestD) { bestD = dd; best = cand; }
      }
      if (best) {
        var speed = Math.hypot(this.vx, this.vy) || 1;
        var ang = Math.atan2(best.y + best.h / 2 - this.y, best.x + best.w / 2 - this.x);
        var k = SC.clamp(this.homing * dt * 4, 0, 0.4);
        this.vx = SC.lerp(this.vx, Math.cos(ang) * speed, k);
        this.vy = SC.lerp(this.vy, Math.sin(ang) * speed, k);
      }
    }
    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    var room = game.room;
    for (var i = 0; i < room.solids.length; i++) {
      if (SC.overlap(this, room.solids[i])) {
        this.dead = true;
        game.burst(this.x + 7, this.y + 7, this.type === 'acid' ? '#8ec47b' : '#a6a4d8', 5, 70);
        return;
      }
    }
    if (this.x < -40 || this.x > room.w * SC.TILE + 40 || this.y < -60 || this.y > room.h * SC.TILE + 60) this.dead = true;
  };
  function Particle(o) {
    this.x = o.x; this.y = o.y;
    this.vx = o.vx || 0; this.vy = o.vy || 0;
    this.life = o.life || 0.5; this.maxLife = this.life;
    this.color = o.color || SC.PAL.bone;
    this.size = o.size || 3;
    this.gravity = o.gravity || 0;
    this.drag = o.drag === undefined ? 0.02 : o.drag;
    this.dead = false;
  }
  Particle.prototype.update = function (dt) {
    this.life -= dt;
    if (this.life <= 0) { this.dead = true; return; }
    this.vy += this.gravity * dt;
    this.vx *= (1 - this.drag);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  };
  function Pickup(o) {
    this.x = o.x; this.y = o.y;
    this.type = o.type; this.amount = o.amount || 0;
    this.t = SC.rand(0, 6);
    this.dead = false;
    this.w = 24; this.h = 24;
  }
  Pickup.prototype.update = function (dt) { this.t += dt; };
  function Shade(o) {
    Enemy.call(this, { x: o.x, y: o.y, w: 22, h: 34, kind: 'shade', hp: 4, geo: 0, soul: 0 });
    this.geo = o.geo || 0;
    this.isShade = true;
  }
  Shade.prototype = Object.create(Enemy.prototype);
  Shade.prototype.constructor = Shade;
  Shade.prototype.update = function (dt, game) {
    this.updateTimers(dt);
    if (this.dead) return;
    var p = game.player;
    this.vx = SC.approach(this.vx, SC.clamp((p.x - this.x) * 1.8, -150, 150), 400 * dt);
    this.vy = Math.min(this.vy + 900 * dt, 460);
    if (this.onGround && Math.abs(p.y - this.y) < 60 && this.age % 1.4 < dt) this.vy = -260;
    Physics.move(this, game.room, dt);
  };
  SC.Entities = {
    Actor: Actor, Enemy: Enemy, Boss: Boss, Projectile: Projectile,
    Particle: Particle, Pickup: Pickup, Shade: Shade
  };
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
