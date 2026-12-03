(function (SC) {
  'use strict';

  var Physics = {
    colliders: function (room) {
      return (room.movers && room.movers.length) ? room.solids.concat(room.movers) : room.solids;
    },
    move: function (a, room, dt) {
      var solids = Physics.colliders(room);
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
      var solids = Physics.colliders(room);
      for (var i = 0; i < solids.length; i++) {
        if (SC.overlap(probe, solids[i])) return true;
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
    this.telegraph = 0;
    this.diveT = 0;
    this.lungeCd = SC.rand(0.5, 1.4);
    this.orbit = SC.rand(0, 6.283);
  }
  Enemy.prototype = Object.create(Actor.prototype);
  Enemy.prototype.constructor = Enemy;

  Enemy.prototype.update = function (dt, game) {
    this.updateTimers(dt);
    if (this.dead) return;
    var p = game.player;
    var room = game.room;
    this.anim += dt * 6;
    var dx = (p.x + p.w / 2) - (this.x + this.w / 2);
    var dy = (p.y + p.h / 2) - (this.y + this.h / 2);
    var dist = Math.hypot(dx, dy);
    var sight = this.kind === 'lurker' ? 170 : 340;
    if (dist < sight && !p.dead) this.aggro = 2.5; else this.aggro = Math.max(0, this.aggro - dt);
    if (this.stun > 0) { Physics.move(this, room, dt); return; }
    var face = SC.sign(dx) || this.dir;

    switch (this.kind) {
      case 'crawler':
        var patrol = this.aggro > 0 ? 80 : 42;
        this.vx = SC.approach(this.vx, this.dir * patrol, 240 * dt);
        if (this.onGround && (!Physics.groundAhead(this, room, this.dir) || this.onWall)) this.dir *= -1;
        if (this.aggro > 0 && Math.abs(dy) < 52 && Physics.groundAhead(this, room, face)) this.dir = face;
        this.vy = Math.min(this.vy + 900 * dt, 460);
        break;
      case 'hopper':
        if (this.onGround) {
          var hopTarget = (this.aggro > 0 ? face : this.dir) * (this.aggro > 0 ? 96 : 50);
          this.vx = SC.approach(this.vx, hopTarget, 280 * dt);
          this.timer -= dt;
          if (this.timer <= 0) {
            this.vy = (this.aggro > 0 && dy < -30) ? -360 : -290;
            this.timer = SC.rand(0.75, 1.35);
          }
        } else {
          this.vx = SC.approach(this.vx, this.aggro > 0 ? face * 78 : this.vx, 150 * dt);
        }
        this.vy = Math.min(this.vy + 860 * dt, 500);
        break;
      case 'flyer':
        var tx = this.baseX + Math.cos(this.anim * 0.4) * 46;
        var ty = this.baseY + Math.sin(this.anim * 0.7) * 26;
        var flySpeed = 95;
        if (this.aggro > 0 && dist < 300) {
          tx = p.x + p.vx * 0.18;
          ty = p.y - 10;
          flySpeed = 155;
        }
        this.vx = SC.approach(this.vx, SC.clamp((tx - this.x) * 2.4, -flySpeed, flySpeed), 240 * dt);
        this.vy = SC.approach(this.vy, SC.clamp((ty - this.y) * 2.4, -flySpeed, flySpeed), 240 * dt);
        this.baseY = SC.lerp(this.baseY, this.y, 0.004);
        break;
      case 'spitter':
        this.vy = Math.min(this.vy + 900 * dt, 420);
        if (this.aggro > 0 && Math.abs(dy) < 130) {
          var keep = dist < 135 ? -face * 96 : dist > 300 ? face * 70 : 0;
          this.vx = SC.approach(this.vx, keep, 260 * dt);
        } else this.vx = SC.approach(this.vx, 0, 260 * dt);
        this.shotTimer -= dt;
        if (this.telegraph > 0) {
          this.telegraph -= dt;
          this.vx = SC.approach(this.vx, 0, 600 * dt);
          if (this.telegraph <= 0 && this.aggro > 0) {
            var lead = 0.22;
            var aim = Math.atan2(p.y + p.h / 2 + p.vy * lead - (this.y + 10), p.x + p.w / 2 + p.vx * lead - (this.x + this.w / 2));
            for (var burst = -1; burst <= 1; burst++) {
              game.spawnProjectile({
                x: this.x + this.w / 2, y: this.y + 10,
                vx: Math.cos(aim + burst * 0.18) * 210, vy: Math.sin(aim + burst * 0.18) * 210,
                dmg: 1, type: 'acid', owner: 'enemy', life: 3.2
              });
            }
            game.audio.play('spell');
          }
        } else if (this.shotTimer <= 0 && this.aggro > 0 && dist < 420) {
          this.shotTimer = SC.rand(1.8, 2.5);
          this.telegraph = 0.34;
        }
        break;
      case 'wisp':
        this.orbit += dt * 1.7;
        if (this.aggro > 0 && dist < 300) {
          var ox = p.x + Math.cos(this.orbit) * 105;
          var oy = p.y - 22 + Math.sin(this.orbit) * 58;
          this.vx = SC.approach(this.vx, SC.clamp((ox - this.x) * 3, -175, 175), 360 * dt);
          this.vy = SC.approach(this.vy, SC.clamp((oy - this.y) * 3, -165, 165), 360 * dt);
        } else {
          this.vx = SC.approach(this.vx, 0, 220 * dt);
          this.vy = SC.approach(this.vy, 0, 220 * dt);
        }
        if (this.windup > 0) {
          this.windup -= dt;
          this.vx = SC.approach(this.vx, 0, 900 * dt);
          this.vy = SC.approach(this.vy, 0, 900 * dt);
          if (this.windup <= 0) {
            this.vx = face * 340;
            this.vy = SC.sign(dy) * 120;
            game.burst(this.x + 12, this.y + 10, '#b9a6ff', 8, 110);
            game.audio.play('dash');
          }
        } else if (this.aggro > 0 && dist < 235) {
          this.dashT -= dt;
          if (this.dashT <= 0) { this.dashT = SC.rand(1.9, 2.9); this.windup = 0.3; }
        }
        break;
      case 'sentinel':
        if (this.chargeT > 0) {
          this.chargeT -= dt;
          this.vx = this.dir * 275;
        } else if (this.windup > 0) {
          this.windup -= dt;
          this.vx = SC.approach(this.vx, 0, 1000 * dt);
          if (this.windup <= 0) { this.dir = face; this.chargeT = 0.62; game.audio.play('roar'); }
        } else {
          this.vx = SC.approach(this.vx, this.dir * 34, 240 * dt);
          if (this.onGround && (!Physics.groundAhead(this, room, this.dir) || this.onWall)) this.dir *= -1;
          if (this.aggro > 0) {
            this.chargeCd -= dt;
            if (this.chargeCd <= 0 && Math.abs(dy) < 60 && dist < 310) {
              this.dir = face;
              this.windup = 0.42;
              this.chargeCd = SC.rand(1.8, 2.6);
              this.flash = 0.18;
            }
          }
        }
        this.vy = Math.min(this.vy + 900 * dt, 460);
        break;
      case 'lurker':
        this.vy = Math.min(this.vy + 900 * dt, 480);
        if (this.onGround) {
          this.lungeCd -= dt;
          if (this.aggro > 0 && this.lungeCd <= 0 && dist < 280) {
            this.lungeCd = SC.rand(1.3, 2.1);
            this.windup = 0.32;
          }
          if (this.windup > 0) {
            this.windup -= dt;
            this.vx = SC.approach(this.vx, 0, 900 * dt);
            if (this.windup <= 0) {
              this.dir = face;
              this.vx = face * 270;
              this.vy = -235;
              game.burst(this.x + 12, this.y + this.h, SC.PAL.ash, 6, 90);
              game.audio.play('dash');
            }
          } else {
            this.vx = SC.approach(this.vx, this.aggro > 0 ? face * 46 : this.dir * 26, 280 * dt);
            if (!Physics.groundAhead(this, room, this.dir) || this.onWall) this.dir *= -1;
          }
        }
        break;
      default:
        this.vy = Math.min(this.vy + 900 * dt, 460);
        break;
    }
    Physics.move(this, room, dt);
    if (this.y > room.h * SC.TILE + 100 || this.y < -200) this.dead = true;
  };

  Enemy.prototype.draw = function (ctx, camera) {
    var x = Math.round(this.x - camera.x), y = Math.round(this.y - camera.y);
    if (this.invuln > 0 && Math.floor(this.age * 30) % 2 === 0) return;
    ctx.save();
    ctx.translate(x + this.w / 2, y + this.h / 2);
    ctx.scale(this.dir, 1);
    var c = this.flash > 0 ? SC.PAL.bone : null;
    if (this.kind === 'crawler') {
      ctx.fillStyle = c || '#3f4a45';
      ctx.beginPath(); ctx.ellipse(0, 3, 13, 9, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#222a2a';
      ctx.beginPath(); ctx.ellipse(2, -6, 9, 7, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#151a1c'; ctx.lineWidth = 2;
      for (var i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 7, 9); ctx.lineTo(i * 7 - 3, 15 + Math.sin(this.anim + i) * 2); ctx.stroke(); }
      ctx.fillStyle = this.flash > 0 ? '#fff' : '#9ad9c4';
      ctx.fillRect(6, -8, 3, 2);
    } else if (this.kind === 'hopper') {
      ctx.fillStyle = c || '#4a3f39';
      ctx.beginPath(); ctx.moveTo(-12, 10); ctx.lineTo(0, -10); ctx.lineTo(13, 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c || '#241f1d';
      ctx.beginPath(); ctx.ellipse(1, 4, 9, 6, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#d7a75c'; ctx.fillRect(5, -2, 3, 3);
    } else if (this.kind === 'flyer') {
      ctx.fillStyle = c || '#384055';
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 8, 0, 0, 6.283); ctx.fill();
      var flap = Math.sin(this.anim * 2) * 6;
      ctx.fillStyle = c || '#5c698a';
      ctx.beginPath(); ctx.ellipse(-9, -4 - flap, 9, 4, -0.5, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.ellipse(9, -4 - flap, 9, 4, 0.5, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#f0d98d'; ctx.fillRect(4, -2, 3, 2);
    } else if (this.kind === 'wisp') {
      if (this.windup > 0) {
        ctx.strokeStyle = SC.shade('#d9b8ff', 0.6);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 15 + (0.3 - this.windup) * 30, 0, 6.283); ctx.stroke();
      }
      ctx.fillStyle = c || '#5b527e';
      ctx.beginPath(); ctx.arc(0, 0, 10 + Math.sin(this.anim * 3) * 1.5, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#b9a6ff';
      ctx.beginPath(); ctx.arc(3, -2, 4, 0, 6.283); ctx.fill();
      ctx.strokeStyle = SC.shade('#b9a6ff', 0.35); ctx.lineWidth = 1;
      for (var wi = 0; wi < 4; wi++) {
        var wa = this.anim * 2 + wi * Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(Math.cos(wa) * 8, Math.sin(wa) * 8);
        ctx.lineTo(Math.cos(wa) * 15, Math.sin(wa) * 15); ctx.stroke();
      }
    } else if (this.kind === 'spitter') {
      ctx.fillStyle = c || '#3c463b';
      ctx.beginPath(); ctx.ellipse(0, 6, 11, 9, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#26302a';
      ctx.beginPath(); ctx.ellipse(3, -3, 8, 7, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = this.telegraph > 0 ? '#ffd27a' : '#9bcf87';
      ctx.shadowColor = this.telegraph > 0 ? '#ffd27a' : '#9bcf87';
      ctx.shadowBlur = this.telegraph > 0 ? 12 : 5;
      ctx.beginPath(); ctx.arc(6, -3, 2.5, 0, 6.283); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#2d3a30'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, 10); ctx.lineTo(-10, 15); ctx.stroke();
    } else if (this.kind === 'sentinel') {
      ctx.fillStyle = c || '#4b4a46';
      ctx.fillRect(-13, -6, 26, 19);
      ctx.fillStyle = c || '#6d6a5e';
      ctx.fillRect(-11, -12, 22, 9);
      ctx.fillStyle = (this.chargeT > 0 || this.windup > 0) ? '#ff9d7a' : '#d8c47e';
      if (this.windup > 0) { ctx.shadowColor = '#ff9d7a'; ctx.shadowBlur = 10; }
      ctx.fillRect(5, -10, 4, 3);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#2a2926'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-13, -6); ctx.lineTo(-19, -14); ctx.stroke();
    } else if (this.kind === 'lurker') {
      var crouch = this.windup > 0 ? 3 : 0;
      ctx.fillStyle = c || '#2f2a35';
      ctx.beginPath(); ctx.ellipse(0, 5 + crouch, 13, 8, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#443a52';
      ctx.beginPath(); ctx.ellipse(5, -3 + crouch, 8, 6, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = this.windup > 0 ? '#ff8d81' : '#c96a70';
      ctx.shadowColor = this.windup > 0 ? '#ff8d81' : '#c96a70';
      ctx.shadowBlur = this.windup > 0 ? 12 : 4;
      ctx.fillRect(8, -4 + crouch, 3, 2);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#1b1722'; ctx.lineWidth = 2;
      for (var li = -1; li <= 1; li++) {
        ctx.beginPath(); ctx.moveTo(li * 6, 10 + crouch); ctx.lineTo(li * 6 - 2, 15); ctx.stroke();
      }
    } else {
      ctx.fillStyle = c || '#3b3430';
      ctx.beginPath(); ctx.ellipse(0, 6, 11, 10, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#8a5a4a';
      ctx.beginPath(); ctx.arc(0, -5, 8, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#e9d08a'; ctx.fillRect(4, -7, 3, 2);
    }
    ctx.restore();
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

  Boss.prototype.draw = function (ctx, camera) {
    var x = Math.round(this.x - camera.x), y = Math.round(this.y - camera.y);
    if (this.dead) {
      ctx.globalAlpha = SC.clamp(1 - this.deathT / 1.4, 0, 1);
    }
    if (this.hidden) ctx.globalAlpha *= 0.12;
    ctx.save();
    ctx.translate(x + this.w / 2, y + this.h / 2);
    ctx.scale(this.dir, 1);
    var col = this.flash > 0 ? SC.PAL.bone : (this.def ? this.def.color : this.kind === 'vacio' ? '#26243b' : '#30323c');
    ctx.fillStyle = SC.shade(col, this.dead ? 0.6 : 1);
    ctx.beginPath(); ctx.ellipse(0, 6, this.w / 2, this.h / 2 - 4, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = this.flash > 0 ? '#fff' : (this.def ? SC.mix(this.def.color, '#ffffff', 0.25) : this.kind === 'vacio' ? '#4a3b6b' : '#4b5060');
    ctx.beginPath(); ctx.ellipse(0, -this.h / 2 + 9, this.w / 2 - 5, 9, 0, Math.PI, 0); ctx.fill();
    var eye = this.phase >= 2 ? '#ff8d81' : (this.def ? this.def.eye : this.kind === 'vacio' ? '#c8a6ff' : '#e6cf86');
    ctx.fillStyle = eye;
    ctx.shadowColor = eye; ctx.shadowBlur = 12;
    ctx.fillRect(4, -this.h / 2 + 7, 7, 3);
    ctx.fillRect(-11, -this.h / 2 + 7, 7, 3);
    ctx.shadowBlur = 0;
    if (this.kind === 'guardian') {
      ctx.strokeStyle = '#6a6f7c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(this.w / 2 - 2, -4); ctx.lineTo(this.w / 2 + 16, 12); ctx.stroke();
    }
    if (this.kind === 'warden' || this.kind === 'vacio') {
      ctx.strokeStyle = SC.shade(eye, 0.28); ctx.lineWidth = 2;
      for (var i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(0, 0, this.w / 2 + 6 + i * 7 + Math.sin(this.anim * 2 + i) * 3, 0, 6.283); ctx.stroke();
      }
    }
    if (this.shieldT > 0) {
      ctx.strokeStyle = SC.shade(eye, 0.55 + Math.sin(this.anim * 12) * 0.2); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, this.w / 2 + 12, 0, 6.283); ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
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
    var solids = (room.movers && room.movers.length) ? room.solids.concat(room.movers) : room.solids;
    for (var i = 0; i < solids.length; i++) {
      if (SC.overlap(this, solids[i])) {
        this.dead = true;
        game.burst(this.x + 7, this.y + 7, this.type === 'acid' ? '#8ec47b' : '#a6a4d8', 5, 70);
        return;
      }
    }
    if (this.x < -40 || this.x > room.w * SC.TILE + 40 || this.y < -60 || this.y > room.h * SC.TILE + 60) this.dead = true;
  };
  Projectile.prototype.draw = function (ctx, camera) {
    var x = Math.round(this.x - camera.x), y = Math.round(this.y - camera.y);
    var color = this.color || (this.type === 'acid' ? '#9bcf87' : this.type === 'shock' ? '#e0b661' : this.type === 'nail' ? '#d8d2c0' : '#a493d8');
    ctx.save();
    ctx.fillStyle = SC.shade(color, 0.22);
    ctx.beginPath(); ctx.arc(x + this.w / 2, y + this.h / 2, this.w * 0.95, 0, 6.283); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x + this.w / 2, y + this.h / 2, this.w / 2, this.h / 2, Math.atan2(this.vy, this.vx), 0, 6.283); ctx.fill();
    ctx.restore();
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
  Particle.prototype.draw = function (ctx, camera) {
    var a = SC.clamp(this.life / this.maxLife, 0, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = this.color;
    var s = this.size * (0.5 + a * 0.5);
    ctx.fillRect(Math.round(this.x - camera.x - s / 2), Math.round(this.y - camera.y - s / 2), s, s);
    ctx.globalAlpha = 1;
  };

  function Pickup(o) {
    this.x = o.x; this.y = o.y;
    this.type = o.type; this.amount = o.amount || 0;
    this.t = SC.rand(0, 6);
    this.dead = false;
    this.w = 24; this.h = 24;
  }
  Pickup.prototype.update = function (dt) { this.t += dt; };
  Pickup.prototype.draw = function (ctx, camera) {
    var x = Math.round(this.x - camera.x), y = Math.round(this.y - camera.y + Math.sin(this.t * 2.4) * 4);
    ctx.save();
    var glow = this.type === 'geo' ? SC.PAL.gold : this.type.indexOf('charm') === 0 ? SC.PAL.violet : SC.PAL.pale;
    ctx.shadowColor = glow; ctx.shadowBlur = 18;
    ctx.fillStyle = SC.shade(glow, 0.9);
    if (this.type === 'geo') {
      ctx.beginPath();
      ctx.moveTo(x, y - 8); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 8, y);
      ctx.closePath(); ctx.fill();
    } else if (this.type.indexOf('charm') === 0) {
      ctx.beginPath(); ctx.arc(x, y, 8, 0, 6.283); ctx.fill();
      ctx.fillStyle = SC.PAL.ink; ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.283); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(x, y - 11); ctx.lineTo(x + 9, y + 5); ctx.lineTo(x, y + 11); ctx.lineTo(x - 9, y + 5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0d1219';
      ctx.beginPath(); ctx.arc(x, y + 1, 3, 0, 6.283); ctx.fill();
    }
    ctx.restore();
  };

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
  Shade.prototype.draw = function (ctx, camera) {
    var x = Math.round(this.x - camera.x), y = Math.round(this.y - camera.y);
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#111426';
    ctx.shadowColor = '#6b63b5'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.ellipse(x + 11, y + 18, 11, 16, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#a89be0';
    ctx.fillRect(x + 12, y + 9, 4, 3);
    ctx.restore();
    ctx.globalAlpha = 1;
  };

  SC.Entities = {
    Actor: Actor, Enemy: Enemy, Boss: Boss, Projectile: Projectile,
    Particle: Particle, Pickup: Pickup, Shade: Shade
  };
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
