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
    free: function (room, x, y, w, h) {
      var box = SC.aabb(x, y, w, h);
      var solids = Physics.colliders(room);
      for (var i = 0; i < solids.length; i++) if (SC.overlap(box, solids[i])) return false;
      return true;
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
    if (this.armor) dmg = Math.max(1, Math.round(dmg * (1 - this.armor)));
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
    this.look = o.look || null;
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
    this.specialCd = SC.rand(0.8, 2.2);
    this.specialT = 0;
    this.special = '';
    this.enraged = false;
    this.lastVy = 0;
    this.armor = this.kind === 'brute' || this.kind === 'sentinel' || this.kind === 'golem' ||
      this.kind === 'titan' || this.kind === 'knight' || this.kind === 'thorn' ? 0.25 : 0;
    this.tier = 1;
    this.elite = !!o.elite;
    if (this.elite) {
      this.maxHp = Math.round(this.maxHp * 1.8) + 2;
      this.hp = this.maxHp;
      this.armor = Math.max(this.armor, 0.18);
      this.geoValue = Math.round((this.geoValue || 5) * 3);
      this.soulValue = (this.soulValue || 1) + 2;
      this.contactDamage = (this.contactDamage || 1) + 1;
      this.tier = 2;
    }
    // Enemigos con fases: más vida y un cambio de comportamiento al perderla.
    this.phase = 1;
    this.phaseMax = this.kind === 'thorn' ? 3 : (this.kind === 'knight' || this.kind === 'siren') ? 2 : 1;
    if (this.phaseMax > 1) {
      this.maxHp = Math.round(this.maxHp * (this.kind === 'thorn' ? 2 : this.kind === 'knight' ? 1.7 : 1.6));
      this.hp = this.maxHp;
    }
    this.phaseFx = 0; this.recover = 0; this.combo = 0;
    this.dodgeCd = 0; this.shieldCd = 1; this.upCd = 0;
    this.rootT = 0; this.rootX = 0; this.rootY = 0; this.rootCd = 1.5;
    this.burrow = 0; this.burrowCd = 3; this.rise = 0;
  }
  Enemy.prototype = Object.create(Actor.prototype);
  Enemy.prototype.constructor = Enemy;

  // Los caballeros huecos bloquean parte del daño frontal mientras avanzan:
  // hay que flanquearlos o romper su guardia con un ataque pesado.
  Enemy.prototype.hurt = function (dmg, dir, kb) {
    if (this.kind === 'knight' && this.chargeT <= 0 && this.windup <= 0 && dir === -this.dir) {
      this.flash = 0.12;
      this.vx = (kb || 160) * 0.18 * (dir || 1);
      if (dmg > 3 && this.stun <= 0) {
        this.stun = 0.35;
        this.windup = 0.2;
        return Actor.prototype.hurt.call(this, Math.max(1, Math.round(dmg * 0.6)), dir, kb);
      }
      return Actor.prototype.hurt.call(this, 1, dir, 60);
    }
    return Actor.prototype.hurt.call(this, dmg, dir, kb);
  };

  Enemy.prototype.update = function (dt, game) {
    this.updateTimers(dt);
    if (this.dead) return;
    var p = game.player;
    var room = game.room;
    this.anim += dt * 6;
    var dx = (p.x + p.w / 2) - (this.x + this.w / 2);
    var dy = (p.y + p.h / 2) - (this.y + this.h / 2);
    var dist = Math.hypot(dx, dy);
    var sight = this.kind === 'lurker' ? 240 : this.kind === 'brute' ? 320 :
      this.kind === 'priest' ? 470 : this.kind === 'oracle' ? 500 :
      this.kind === 'hunter' ? 460 : this.kind === 'golem' ? 350 :
      this.kind === 'serpent' ? 420 : this.kind === 'knight' ? 440 :
      this.kind === 'siren' ? 500 : this.kind === 'thorn' ? 430 : 400;
    if (dist < sight && !p.dead) this.aggro = 3.1; else this.aggro = Math.max(0, this.aggro - dt);
    if (!this.enraged && this.hp < this.maxHp * 0.4) {
      this.enraged = true;
      game.burst(this.x + this.w / 2, this.y + this.h / 2, '#ff8d81', 12, 120);
      game.audio.play('roar');
    }
    if (this.phaseMax > 1) {
      var nph = Math.min(this.phaseMax, 1 + Math.floor((1 - this.hp / this.maxHp) * this.phaseMax + 1e-6));
      if (nph > this.phase && this.hp > 0) {
        this.phase = nph;
        this.phaseFx = 1.0; this.invuln = Math.max(this.invuln, 1.0);
        this.windup = 0; this.telegraph = 0; this.chargeT = 0; this.special = ''; this.specialT = 0;
        this.recover = 0; this.rootT = 0; this.burrow = 0; this.combo = 0;
        this.flash = 0.3;
        game.burst(this.x + this.w / 2, this.y + this.h / 2, '#ffd27a', 26, 220);
        game.burst(this.x + this.w / 2, this.y + this.h / 2, '#ff8d81', 14, 140);
        game.shake(7); game.audio.play('roar');
      }
      if (this.phaseFx > 0) {
        this.phaseFx -= dt;
        this.vx = SC.approach(this.vx, 0, 900 * dt);
        this.vy = this.kind === 'siren' ? SC.approach(this.vy, 0, 600 * dt) : Math.min(this.vy + 930 * dt, 470);
        Physics.move(this, room, dt);
        return;
      }
    }
    if (this.stun > 0) { Physics.move(this, room, dt); return; }
    var face = SC.sign(dx) || this.dir;
    this.specialCd -= dt;

    switch (this.kind) {
      case 'crawler':
        var patrol = this.aggro > 0 ? 104 : 44;
        this.vx = SC.approach(this.vx, this.dir * patrol, 300 * dt);
        if (this.onGround && (!Physics.groundAhead(this, room, this.dir) || this.onWall)) this.dir *= -1;
        if (this.aggro > 0 && Math.abs(dy) < 74 && Physics.groundAhead(this, room, face)) this.dir = face;
        this.vy = Math.min(this.vy + 960 * dt, 480);
        if (this.enraged && this.aggro > 0 && this.onGround && this.specialCd <= 0 && Math.abs(dy) < 96 && dist < 270) {
          this.windup = 0.28;
          this.specialCd = SC.rand(1.7, 2.6);
        }
        if (this.windup > 0) {
          this.windup -= dt;
          this.vx = SC.approach(this.vx, 0, 1000 * dt);
          if (this.windup <= 0) {
            this.vx = face * 330;
            this.vy = -195;
            this.flash = 0.12;
            game.audio.play('dash');
          }
        }
        break;
      case 'hopper':
        if (this.onGround) {
          var hopTarget = (this.aggro > 0 ? face : this.dir) * (this.aggro > 0 ? 128 : 52);
          this.vx = SC.approach(this.vx, hopTarget, 330 * dt);
          this.timer -= dt;
          if (this.timer <= 0) {
            this.vy = (this.aggro > 0 && dy < -20) ? -410 : -310;
            this.timer = SC.rand(0.58, 1.05);
            if (this.aggro > 0) this.vx = face * 142;
          }
          if (this.lastVy > 300 && this.aggro > 0) {
            game.burst(this.x + this.w / 2, this.y + this.h, '#d7a75c', 7, 100);
            if (this.specialCd <= 0) {
              this.specialCd = SC.rand(1.5, 2.2);
              for (var hs = -1; hs <= 1; hs += 2) {
                game.spawnProjectile({
                  x: this.x + this.w / 2 + hs * 16, y: this.y + this.h - 8,
                  vx: hs * 175, vy: -35, dmg: 1, type: 'shock', owner: 'enemy',
                  life: 1.2, gravity: 0, w: 12, h: 10
                });
              }
            }
          }
        } else {
          this.vx = SC.approach(this.vx, this.aggro > 0 ? face * 98 : this.vx, 190 * dt);
        }
        this.vy = Math.min(this.vy + 900 * dt, 540);
        break;
      case 'flyer':
        var tx = this.baseX + Math.cos(this.anim * 0.4) * 48;
        var ty = this.baseY + Math.sin(this.anim * 0.7) * 28;
        var flySpeed = 112;
        if (this.aggro > 0 && dist < 350) {
          tx = p.x + p.vx * 0.24;
          ty = p.y - 8;
          flySpeed = 192;
        }
        this.vx = SC.approach(this.vx, SC.clamp((tx - this.x) * 2.7, -flySpeed, flySpeed), 280 * dt);
        this.vy = SC.approach(this.vy, SC.clamp((ty - this.y) * 2.7, -flySpeed, flySpeed), 280 * dt);
        this.baseY = SC.lerp(this.baseY, this.y, 0.005);
        if (this.specialT > 0) {
          this.specialT -= dt;
          this.vx = this.dir * 350;
          this.vy = SC.sign(dy) * 130;
          if (Math.floor(this.anim * 3) % 2 === 0) game.burst(this.x + 12, this.y + 10, '#7d8fb0', 1, 30);
        } else if (this.aggro > 0 && dist < 300 && this.specialCd <= 0) {
          this.specialCd = SC.rand(1.7, 2.5);
          this.specialT = 0.42;
          this.dir = face;
          game.audio.play('dash');
        }
        break;
      case 'spitter':
        this.vy = Math.min(this.vy + 930 * dt, 430);
        if (this.aggro > 0 && Math.abs(dy) < 170) {
          var keep = dist < 150 ? -face * 118 : dist > 330 ? face * 80 : 0;
          this.vx = SC.approach(this.vx, keep, 300 * dt);
        } else this.vx = SC.approach(this.vx, 0, 300 * dt);
        this.shotTimer -= dt;
        if (this.telegraph > 0) {
          this.telegraph -= dt;
          this.vx = SC.approach(this.vx, 0, 650 * dt);
          if (this.telegraph <= 0 && this.aggro > 0) {
            var lead = 0.26;
            var aim = Math.atan2(p.y + p.h / 2 + p.vy * lead - (this.y + 10), p.x + p.w / 2 + p.vx * lead - (this.x + this.w / 2));
            var shots = this.enraged ? 5 : 3;
            for (var sb = 0; sb < shots; sb++) {
              var ba = aim + (sb - (shots - 1) / 2) * 0.17;
              game.spawnProjectile({
                x: this.x + this.w / 2, y: this.y + 10,
                vx: Math.cos(ba) * (this.enraged ? 250 : 220), vy: Math.sin(ba) * (this.enraged ? 250 : 220),
                dmg: 1, type: 'acid', owner: 'enemy', life: 3.6
              });
            }
            game.audio.play('spell');
          }
        } else if (this.shotTimer <= 0 && this.aggro > 0 && dist < 470) {
          this.shotTimer = SC.rand(this.enraged ? 1.2 : 1.7, this.enraged ? 1.9 : 2.4);
          this.telegraph = 0.36;
        }
        break;
      case 'wisp':
        this.orbit += dt * 1.8;
        if (this.aggro > 0 && dist < 340) {
          var ox = p.x + Math.cos(this.orbit) * 112;
          var oy = p.y - 22 + Math.sin(this.orbit) * 62;
          this.vx = SC.approach(this.vx, SC.clamp((ox - this.x) * 3.2, -195, 195), 400 * dt);
          this.vy = SC.approach(this.vy, SC.clamp((oy - this.y) * 3.2, -185, 185), 400 * dt);
        } else {
          this.vx = SC.approach(this.vx, 0, 240 * dt);
          this.vy = SC.approach(this.vy, 0, 240 * dt);
        }
        if (this.windup > 0) {
          this.windup -= dt;
          this.vx = SC.approach(this.vx, 0, 950 * dt);
          this.vy = SC.approach(this.vy, 0, 950 * dt);
          if (this.windup <= 0) {
            this.vx = face * 360;
            this.vy = SC.sign(dy) * 130;
            game.burst(this.x + 12, this.y + 10, '#b9a6ff', 9, 120);
            game.audio.play('dash');
            if (this.enraged || this.specialCd <= 0) {
              this.specialCd = SC.rand(1.7, 2.6);
              for (var ws = 0; ws < 6; ws++) {
                var wa2 = (ws / 6) * Math.PI * 2;
                game.spawnProjectile({
                  x: this.x + 12, y: this.y + 10,
                  vx: Math.cos(wa2) * 165, vy: Math.sin(wa2) * 165,
                  dmg: 1, type: 'void', owner: 'enemy', life: 1.9, w: 10, h: 10
                });
              }
            }
          }
        } else if (this.aggro > 0 && dist < 255) {
          this.dashT -= dt;
          if (this.dashT <= 0) { this.dashT = SC.rand(1.6, 2.4); this.windup = 0.3; }
        }
        break;
      case 'sentinel':
        if (this.chargeT > 0) {
          this.chargeT -= dt;
          this.vx = this.dir * (this.enraged ? 330 : 285);
          if (this.chargeT <= 0) {
            game.shake(4);
            for (var sc = -1; sc <= 1; sc += 2) {
              game.spawnProjectile({
                x: this.x + this.w / 2 + sc * 20, y: this.y + this.h - 10,
                vx: sc * 200, vy: -20, dmg: 1, type: 'shock', owner: 'enemy',
                life: 1.25, gravity: 0, w: 14, h: 10
              });
            }
          }
        } else if (this.windup > 0) {
          this.windup -= dt;
          this.vx = SC.approach(this.vx, 0, 1000 * dt);
          if (this.windup <= 0) { this.dir = face; this.chargeT = 0.64; game.audio.play('roar'); }
        } else {
          this.vx = SC.approach(this.vx, this.dir * 36, 250 * dt);
          if (this.onGround && (!Physics.groundAhead(this, room, this.dir) || this.onWall)) this.dir *= -1;
          if (this.aggro > 0) {
            this.chargeCd -= dt;
            if (this.chargeCd <= 0 && Math.abs(dy) < 74 && dist < 360) {
              this.dir = face;
              this.windup = 0.4;
              this.chargeCd = SC.rand(this.enraged ? 1.1 : 1.7, this.enraged ? 1.8 : 2.4);
              this.flash = 0.18;
            }
          }
        }
        this.vy = Math.min(this.vy + 930 * dt, 470);
        break;
      case 'lurker':
        this.vy = Math.min(this.vy + 930 * dt, 490);
        if (this.onGround) {
          this.lungeCd -= dt;
          if (this.aggro > 0 && this.lungeCd <= 0 && dist < 320) {
            this.lungeCd = SC.rand(1, 1.7);
            this.windup = 0.3;
          }
          if (this.windup > 0) {
            this.windup -= dt;
            this.vx = SC.approach(this.vx, 0, 950 * dt);
            if (this.windup <= 0) {
              this.dir = face;
              this.vx = face * 310;
              this.vy = -255;
              game.burst(this.x + 12, this.y + this.h, SC.PAL.ash, 7, 100);
              game.audio.play('dash');
            }
          } else {
            this.vx = SC.approach(this.vx, this.aggro > 0 ? face * 58 : this.dir * 28, 320 * dt);
            if (!Physics.groundAhead(this, room, this.dir) || this.onWall) this.dir *= -1;
          }
        }
        break;
      case 'brute':
        this.vy = Math.min(this.vy + 930 * dt, 480);
        if (this.aggro > 0 && Math.abs(dy) < 120) this.dir = face;
        if (this.windup > 0) {
          this.windup -= dt;
          this.vx = SC.approach(this.vx, 0, 1250 * dt);
          if (this.windup <= 0) {
            this.vx = this.dir * 270;
            this.vy = -115;
            game.shake(6);
            game.audio.play('roar');
            for (var bh = -1; bh <= 1; bh += 2) {
              game.spawnProjectile({
                x: this.x + this.w / 2 + bh * 22, y: this.y + this.h - 12,
                vx: bh * 190, vy: -28, dmg: 1, type: 'shock', owner: 'enemy',
                life: 1.3, gravity: 0, w: 16, h: 12, color: '#d7c98e'
              });
            }
          }
        } else if (this.aggro > 0 && this.onGround && this.specialCd <= 0 && dist < 290) {
          this.specialCd = SC.rand(1.4, 2.2);
          this.windup = 0.4;
        } else {
          this.vx = SC.approach(this.vx, this.aggro > 0 ? this.dir * 62 : this.dir * 28, 250 * dt);
        }
        if (this.onGround && this.lastVy > 300 && this.aggro > 0) {
          game.shake(7);
          for (var bc = -1; bc <= 1; bc += 2) {
            game.spawnProjectile({
              x: this.x + this.w / 2 + bc * 26, y: this.y + this.h - 12,
              vx: bc * 225, vy: -30, dmg: 1, type: 'shock', owner: 'enemy',
              life: 1.35, gravity: 0, w: 18, h: 12, color: '#d7c98e'
            });
          }
        }
        break;
      case 'weaver':
        this.vy = Math.min(this.vy + 720 * dt, 390);
        if (this.aggro > 0 && dist < 380) {
          var wx2 = p.x + Math.cos(this.anim * 0.5) * 96;
          var wy2 = p.y - 40 + Math.sin(this.anim * 0.7) * 32;
          this.vx = SC.approach(this.vx, SC.clamp((wx2 - this.x) * 2.3, -160, 160), 260 * dt);
          this.vy = SC.approach(this.vy, SC.clamp((wy2 - this.y) * 2.3, -150, 150), 260 * dt);
        } else {
          this.vx = SC.approach(this.vx, 0, 210 * dt);
          this.vy = SC.approach(this.vy, 0, 210 * dt);
        }
        if (this.specialCd <= 0 && this.aggro > 0 && dist < 390) {
          this.specialCd = SC.rand(1.7, 2.6);
          var waim = Math.atan2(p.y + p.h / 2 - (this.y + 12), p.x + p.w / 2 - (this.x + 12));
          for (var ws2 = -2; ws2 <= 2; ws2++) {
            game.spawnProjectile({
              x: this.x + 12, y: this.y + 12,
              vx: Math.cos(waim + ws2 * 0.16) * 195, vy: Math.sin(waim + ws2 * 0.16) * 195,
              dmg: 1, type: 'acid', owner: 'enemy', life: 3, w: 10, h: 10, color: '#c8a6e8'
            });
          }
          game.audio.play('spell');
        }
        break;
      case 'priest':
        this.vy = Math.min(this.vy + 660 * dt, 350);
        if (this.aggro > 0 && dist < 440) {
          var px2 = p.x - face * 160;
          var py2 = p.y - 96 + Math.sin(this.anim * 0.8) * 28;
          this.vx = SC.approach(this.vx, SC.clamp((px2 - this.x) * 2.1, -135, 135), 240 * dt);
          this.vy = SC.approach(this.vy, SC.clamp((py2 - this.y) * 2.1, -130, 170), 240 * dt);
        } else {
          this.vx = SC.approach(this.vx, 0, 210 * dt);
          this.vy = SC.approach(this.vy, 0, 210 * dt);
        }
        if (this.specialCd <= 0 && this.aggro > 0 && dist < 460) {
          this.specialCd = SC.rand(1.5, 2.4);
          var paim = Math.atan2(p.y + p.h / 2 - (this.y + 10), p.x + p.w / 2 - (this.x + 12));
          for (var ps = -1; ps <= 1; ps++) {
            game.spawnProjectile({
              x: this.x + 12, y: this.y + 10,
              vx: Math.cos(paim + ps * 0.13) * 250, vy: Math.sin(paim + ps * 0.13) * 250,
              dmg: 1, type: 'void', owner: 'enemy', life: 2.9,
              w: 22, h: 12, gravity: 0, color: '#f0e1a8'
            });
          }
          game.audio.play('chime');
        }
        break;
      case 'serpent':
        this.vy = Math.min(this.vy + 930 * dt, 430);
        if (this.aggro > 0 && Math.abs(dy) < 170) this.dir = face;
        if (this.windup > 0) {
          this.windup -= dt;
          this.vx = SC.approach(this.vx, 0, 1000 * dt);
          if (this.windup <= 0) {
            this.vx = face * 255;
            this.vy = -165;
            game.audio.play('dash');
          }
        } else {
          this.vx = SC.approach(this.vx, this.aggro > 0 ? face * 72 : this.dir * 38, 280 * dt);
          if (this.onGround && (!Physics.groundAhead(this, room, this.dir) || this.onWall)) this.dir *= -1;
          this.shotTimer -= dt;
          if (this.telegraph > 0) {
            this.telegraph -= dt;
            this.vx = SC.approach(this.vx, 0, 780 * dt);
            if (this.telegraph <= 0 && this.aggro > 0) {
              var vaim = Math.atan2(p.y + p.h / 2 + p.vy * 0.2 - (this.y + 8), p.x + p.w / 2 + p.vx * 0.2 - (this.x + this.w / 2));
              for (var vs = -1; vs <= 1; vs++) {
                game.spawnProjectile({
                  x: this.x + this.w / 2, y: this.y + 8,
                  vx: Math.cos(vaim + vs * 0.16) * 235, vy: Math.sin(vaim + vs * 0.16) * 235,
                  dmg: 1, type: 'acid', owner: 'enemy', life: 3.2,
                  w: 11, h: 11, color: '#b6d08a'
                });
              }
              game.audio.play('spell');
            }
          } else if (this.shotTimer <= 0 && this.aggro > 0 && dist < 420) {
            this.shotTimer = SC.rand(this.enraged ? 1.1 : 1.6, this.enraged ? 1.7 : 2.3);
            this.telegraph = 0.34;
          }
        }
        break;
      case 'golem':
        this.vy = Math.min(this.vy + 930 * dt, 460);
        if (this.aggro > 0 && Math.abs(dy) < 130) this.dir = face;
        if (this.windup > 0) {
          this.windup -= dt;
          this.vx = SC.approach(this.vx, 0, 1200 * dt);
          if (this.windup <= 0) {
            this.vx = this.dir * 205;
            this.vy = -100;
            game.shake(8);
            game.burst(this.x + this.w / 2, this.y + this.h, '#a08a70', 18, 170);
            for (var gd = -1; gd <= 1; gd += 2) {
              for (var gq = 0; gq < (this.phase >= 2 ? 3 : 2); gq++) {
                game.spawnProjectile({
                  x: this.x + this.w / 2 + gd * (24 + gq * 42), y: room.h * SC.TILE - 34 - gq * 24,
                  vx: gd * (170 + gq * 34), vy: -22, dmg: 2, type: 'shock', owner: 'enemy',
                  life: 1.7, gravity: 0, w: 16, h: 12, color: '#d7c98e'
                });
              }
            }
            game.audio.play('hit');
          }
        } else if (this.aggro > 0 && this.onGround && this.specialCd <= 0 && dist < 330) {
          this.specialCd = SC.rand(1.7, 2.5);
          this.windup = 0.58;
          this.flash = 0.18;
        } else {
          this.vx = SC.approach(this.vx, this.aggro > 0 ? this.dir * 52 : this.dir * 24, 220 * dt);
        }
        break;
      case 'hunter':
        var htx = p.x + p.vx * 0.35;
        var hty = p.y - 86 + Math.sin(this.anim * 1.5) * 24;
        var hdist = dist < 150 ? -1 : dist > 290 ? 1 : 0;
        this.vx = SC.approach(this.vx, SC.clamp(hdist * 145 + (htx - this.x) * 0.35, -200, 200), 300 * dt);
        this.vy = SC.approach(this.vy, SC.clamp((hty - this.y) * 2.4, -175, 175), 290 * dt);
        if (this.telegraph > 0) {
          this.telegraph -= dt;
          this.vx = SC.approach(this.vx, 0, 900 * dt);
          this.vy = SC.approach(this.vy, 0, 900 * dt);
          if (this.telegraph <= 0 && this.aggro > 0) {
            var haim = Math.atan2(p.y + p.h / 2 + p.vy * 0.3 - (this.y + 12), p.x + p.w / 2 + p.vx * 0.3 - (this.x + 12));
            var hn = this.enraged ? 5 : 3;
            for (var hb = 0; hb < hn; hb++) {
              var ha = haim + (hb - (hn - 1) / 2) * 0.15;
              game.spawnProjectile({
                x: this.x + this.w / 2, y: this.y + 12,
                vx: Math.cos(ha) * 285, vy: Math.sin(ha) * 285,
                dmg: 1, type: 'void', owner: 'enemy', life: 2.8,
                w: 15, h: 10, gravity: 0, color: '#b9c9ff'
              });
            }
            game.audio.play('spell');
          }
        } else if (this.aggro > 0 && dist < 450 && this.shotTimer <= 0) {
          this.shotTimer = SC.rand(this.enraged ? 1.1 : 1.6, this.enraged ? 1.7 : 2.2);
          this.telegraph = 0.32;
        }
        break;
      case 'moth':
        this.orbit += dt * 2.3;
        if (this.aggro > 0 && dist < 370) {
          var mox = p.x + Math.cos(this.orbit) * 105;
          var moy = p.y - 30 + Math.sin(this.orbit * 1.3) * 55;
          this.vx = SC.approach(this.vx, SC.clamp((mox - this.x) * 3, -190, 190), 390 * dt);
          this.vy = SC.approach(this.vy, SC.clamp((moy - this.y) * 3, -180, 180), 390 * dt);
        } else {
          this.vx = SC.approach(this.vx, 0, 220 * dt);
          this.vy = SC.approach(this.vy, 0, 220 * dt);
        }
        this.specialCd -= dt;
        if (this.specialCd <= 0 && this.aggro > 0 && dist < 420) {
          this.specialCd = SC.rand(this.enraged ? 1.1 : 1.6, this.enraged ? 1.7 : 2.3);
          for (var md = 0; md < (this.enraged ? 5 : 3); md++) {
            game.spawnProjectile({
              x: this.x + this.w / 2 + SC.rand(-18, 18), y: this.y + this.h - 2,
              vx: SC.rand(-35, 35), vy: SC.rand(70, 140), dmg: 1,
              type: 'void', owner: 'enemy', life: 4, gravity: 110,
              w: 9, h: 12, color: '#d9b8ff'
            });
          }
          game.audio.play('chime');
        }
        break;
      case 'wraith':
        this.specialCd -= dt;
        if (this.specialCd <= 0 && this.aggro > 0 && dist < 430) {
          this.specialCd = SC.rand(this.enraged ? 1.5 : 2.2, this.enraged ? 2.3 : 3.2);
          game.burst(this.x + this.w / 2, this.y + this.h / 2, '#b48cff', 14, 130);
          this.x = SC.clamp(p.x + SC.rand(-95, 95), 40, room.w * SC.TILE - this.w - 40);
          this.y = SC.clamp(p.y - SC.rand(20, 95), 40, room.h * SC.TILE - this.h - 80);
          this.invuln = Math.max(this.invuln, 0.18);
          game.burst(this.x + this.w / 2, this.y + this.h / 2, '#b48cff', 14, 130);
          for (var wr = 0; wr < (this.enraged ? 8 : 6); wr++) {
            var wra = (wr / (this.enraged ? 8 : 6)) * Math.PI * 2 + this.anim;
            game.spawnProjectile({
              x: this.x + this.w / 2, y: this.y + this.h / 2,
              vx: Math.cos(wra) * 155, vy: Math.sin(wra) * 155,
              dmg: 1, type: 'void', owner: 'enemy', life: 2.3,
              w: 10, h: 10, color: '#b48cff'
            });
          }
          game.audio.play('dash');
        } else {
          var wtx = p.x + Math.cos(this.orbit) * 80;
          var wty = p.y - 20 + Math.sin(this.orbit) * 50;
          this.orbit += dt * 1.7;
          this.vx = SC.approach(this.vx, SC.clamp((wtx - this.x) * 2.2, -130, 130), 250 * dt);
          this.vy = SC.approach(this.vy, SC.clamp((wty - this.y) * 2.2, -130, 130), 250 * dt);
        }
        break;
      case 'oracle':
        var otx = this.baseX + Math.sin(this.anim * 0.7) * 26;
        var oty = this.baseY + Math.sin(this.anim * 1.2) * 20;
        this.vx = SC.approach(this.vx, SC.clamp((otx - this.x) * 2, -90, 90), 180 * dt);
        this.vy = SC.approach(this.vy, SC.clamp((oty - this.y) * 2, -90, 90), 180 * dt);
        this.specialCd -= dt;
        if (this.telegraph > 0) {
          this.telegraph -= dt;
          if (this.telegraph <= 0 && this.aggro > 0) {
            var oaim = Math.atan2(p.y + p.h / 2 - (this.y + 14), p.x + p.w / 2 - (this.x + this.w / 2));
            game.spawnProjectile({
              x: this.x + this.w / 2, y: this.y + 14,
              vx: Math.cos(oaim) * 530, vy: Math.sin(oaim) * 530,
              dmg: 2, type: 'void', owner: 'enemy', life: 2.4,
              w: 26, h: 11, gravity: 0, color: '#f0e1a8'
            });
            game.audio.play('thunder');
          }
        } else if (this.aggro > 0 && dist < 500 && this.shotTimer <= 0) {
          this.shotTimer = SC.rand(1.7, 2.5);
          this.telegraph = 0.4;
        }
        if (this.specialCd <= 0 && this.aggro > 0 && dist < 380) {
          this.specialCd = SC.rand(3, 4.4);
          for (var orr = 0; orr < 10; orr++) {
            var ora = (orr / 10) * Math.PI * 2 + this.anim * 0.4;
            game.spawnProjectile({
              x: this.x + this.w / 2, y: this.y + this.h / 2,
              vx: Math.cos(ora) * 145, vy: Math.sin(ora) * 145,
              dmg: 1, type: 'void', owner: 'enemy', life: 2.5,
              w: 9, h: 9, color: '#e5caf7'
            });
          }
          if (this.enraged) game.spawnEnemy({ kind: 'wisp', x: this.x - 40, y: this.y - 20, geo: 0 });
          game.audio.play('chime');
        }
        break;
      case 'bomber':
        this.vy = Math.min(this.vy + 950 * dt, 470);
        if (this.aggro > 0 && Math.abs(dy) < 130) this.dir = face;
        if (this.aggro > 0) {
          this.vx = SC.approach(this.vx, this.dir * 210, 540 * dt);
          if (this.onGround && (!Physics.groundAhead(this, room, this.dir) || this.onWall)) this.dir *= -1;
          if (dist < 54 || (this.specialCd <= 0 && dist < 160)) {
            this.dead = true;
            game.shake(8);
            game.burst(this.x + this.w / 2, this.y + this.h / 2, '#ffb36b', 24, 210);
            for (var be = 0; be < 10; be++) {
              var bea = (be / 10) * Math.PI * 2;
              game.spawnProjectile({
                x: this.x + this.w / 2, y: this.y + this.h / 2,
                vx: Math.cos(bea) * 210, vy: Math.sin(bea) * 210,
                dmg: 1, type: 'shock', owner: 'enemy', life: 1.5,
                w: 11, h: 11, gravity: 0, color: '#ffb36b'
              });
            }
            game.audio.play('fire');
          }
        } else {
          this.vx = SC.approach(this.vx, this.dir * 36, 260 * dt);
          if (this.onGround && (!Physics.groundAhead(this, room, this.dir) || this.onWall)) this.dir *= -1;
        }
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
      case 'cuervo':
      case 'polilla':
        // Voladores erráticos: el cuervo pica en diagonal; la polilla suelta polvo que arde al caer.
        if (this.windup > 0) {
          this.windup -= dt; this.vx = 0; this.vy = 0;
          if (this.windup <= 0) {
            var cva = Math.atan2(dy, dx);
            this.vx = Math.cos(cva) * 270; this.vy = Math.sin(cva) * 270;
            this.specialT = 0.55; this.special = 'swoop';
          }
          break;
        }
        if (this.specialT > 0) { this.specialT -= dt; break; }
        this.orbit += dt * (this.kind === 'polilla' ? 3.2 : 1.8);
        this.vx = SC.approach(this.vx, SC.clamp((this.baseX - this.x) * 1.6, -100, 100) + Math.cos(this.orbit) * 40, 380 * dt);
        this.vy = SC.approach(this.vy, SC.clamp((this.baseY - this.y) * 1.6, -100, 100) + Math.sin(this.orbit * 1.3) * 36, 380 * dt);
        if (this.kind === 'polilla' && this.aggro > 0) {
          this.shotTimer -= dt;
          if (this.shotTimer <= 0 && Math.abs(dx) < 90 && dy > 20) {
            this.shotTimer = SC.rand(1.4, 2.2);
            for (var pd = -1; pd <= 1; pd++) {
              game.spawnProjectile({ x: this.x + this.w / 2, y: this.y + this.h, vx: pd * 45, vy: 40, gravity: 260,
                dmg: 1, type: 'void', owner: 'enemy', life: 1.6, w: 8, h: 8, color: '#f0d890' });
            }
          }
        }
        if (this.kind === 'cuervo' && this.specialCd <= 0 && dist < 260) {
          this.windup = 0.45; this.specialCd = SC.rand(2.4, 3.4); this.dir = SC.sign(dx) || this.dir;
        }
        break;
      case 'babosa':
        // Babosa de musgo: se arrastra y lanza glóbulos ácidos en arco.
        this.vy = Math.min(this.vy + 900 * dt, 460);
        this.vx = this.dir * 22;
        if (!Physics.groundAhead(this, room, this.dir) || this.onWall) this.dir *= -1;
        if (this.aggro > 0 && dist < 300) this.shotTimer -= dt;
        this.windup = this.shotTimer < 0.4 && this.aggro > 0 ? Math.max(0, this.shotTimer) : 0;
        if (this.shotTimer <= 0) {
          this.shotTimer = SC.rand(2.4, 3.2);
          this.dir = SC.sign(dx) || this.dir;
          game.spawnProjectile({ x: this.x + this.w / 2, y: this.y, vx: SC.clamp(dx * 0.9, -170, 170), vy: -240, gravity: 520,
            dmg: 1, type: 'acid', owner: 'enemy', life: 2.2, w: 10, h: 10, color: '#8fe08a' });
        }
        break;
      case 'topillo':
        // Topillo: corre a ráfagas y salpica tierra cuando frena.
        this.vy = Math.min(this.vy + 900 * dt, 460);
        if (this.specialT > 0) {
          this.specialT -= dt; this.vx = this.dir * 190;
          if (this.onWall || !Physics.groundAhead(this, room, this.dir)) this.specialT = 0;
          if (this.specialT <= 0) {
            this.vx = 0;
            game.burst(this.x + this.w / 2, this.y + this.h, '#8a6a46', 8, 90);
            game.spawnProjectile({ x: this.x + this.w / 2, y: this.y, vx: this.dir * 100, vy: -200, gravity: 520,
              dmg: 1, type: 'shock', owner: 'enemy', life: 1.2, w: 9, h: 9, color: '#8a6a46' });
          }
          break;
        }
        this.vx = SC.approach(this.vx, 0, 700 * dt);
        if (this.windup > 0) { this.windup -= dt; if (this.windup <= 0) { this.specialT = 0.55; } break; }
        if (this.specialCd <= 0 && this.aggro > 0 && dist < 340) {
          this.dir = SC.sign(dx) || this.dir; this.windup = 0.4; this.specialCd = SC.rand(1.6, 2.4);
        } else if (this.aggro <= 0) { this.vx = this.dir * 20; if (!Physics.groundAhead(this, room, this.dir) || this.onWall) this.dir *= -1; }
        break;
      case 'escorpion':
        // Escorpión: avanza lento y dispara dos aguijones en arco tras alzar la cola.
        this.vy = Math.min(this.vy + 900 * dt, 460);
        this.dir = this.aggro > 0 ? (SC.sign(dx) || this.dir) : this.dir;
        this.vx = this.aggro > 0 && dist > 150 ? this.dir * 48 : 0;
        if (this.aggro <= 0) { this.vx = this.dir * 22; if (!Physics.groundAhead(this, room, this.dir) || this.onWall) this.dir *= -1; }
        if (this.windup > 0) {
          this.windup -= dt; this.vx = 0;
          if (this.windup <= 0) {
            for (var sc2 = 0; sc2 < 2; sc2++) {
              game.spawnProjectile({ x: this.x + this.w / 2, y: this.y, vx: this.dir * (150 + sc2 * 70), vy: -250 - sc2 * 40, gravity: 480,
                dmg: 1, type: 'nail', owner: 'enemy', life: 2.2, w: 10, h: 7, color: '#d8a060' });
            }
            game.audio.play('swing');
          }
          break;
        }
        if (this.specialCd <= 0 && this.aggro > 0 && dist < 360) { this.windup = 0.55; this.specialCd = SC.rand(2.2, 3); }
        break;
      case 'cangrejo':
        // Cangrejo: camina de lado, protege el frente y lanza una tenaza rápida de cerca.
        this.vy = Math.min(this.vy + 900 * dt, 460);
        if (this.windup > 0) {
          this.windup -= dt; this.vx = 0;
          if (this.windup <= 0) { this.specialT = 0.28; }
          break;
        }
        if (this.specialT > 0) { this.specialT -= dt; this.vx = this.dir * 280; break; }
        this.vx = this.dir * 36;
        if (!Physics.groundAhead(this, room, this.dir) || this.onWall) this.dir *= -1;
        if (this.aggro > 0 && Math.abs(dx) < 90 && Math.abs(dy) < 36 && this.specialCd <= 0) {
          this.dir = SC.sign(dx) || this.dir; this.windup = 0.38; this.specialCd = SC.rand(1.6, 2.4);
        }
        break;
      case 'medusa_m':
        // Medusa menor: flota y suelta un anillo de burbujas venenosas.
        this.vx = SC.approach(this.vx, SC.clamp((this.baseX - this.x) * 1.2, -60, 60), 260 * dt);
        this.vy = SC.approach(this.vy, SC.clamp((this.baseY + Math.sin(this.anim * 0.4) * 18 - this.y) * 1.6, -60, 60), 260 * dt);
        if (this.windup > 0) {
          this.windup -= dt;
          if (this.windup <= 0) {
            for (var mk = 0; mk < 8; mk++) {
              var mka = mk * Math.PI / 4 + this.anim * 0.1;
              game.spawnProjectile({ x: this.x + this.w / 2, y: this.y + this.h / 2, vx: Math.cos(mka) * 110, vy: Math.sin(mka) * 110,
                dmg: 1, type: 'void', owner: 'enemy', life: 2.4, w: 9, h: 9, color: '#9ad8ff' });
            }
            game.audio.play('spell');
          }
          break;
        }
        if (this.specialCd <= 0 && this.aggro > 0 && dist < 330) { this.windup = 0.6; this.specialCd = SC.rand(3, 4); }
        break;
      case 'salamandra_m':
        // Salamandra menor: embiste dejando un rastro de fuego.
        this.vy = Math.min(this.vy + 900 * dt, 460);
        if (this.windup > 0) { this.windup -= dt; this.vx = 0; if (this.windup <= 0) this.specialT = 0.8; break; }
        if (this.specialT > 0) {
          this.specialT -= dt; this.vx = this.dir * 235;
          this.shotTimer -= dt;
          if (this.shotTimer <= 0) {
            this.shotTimer = 0.14;
            game.spawnProjectile({ x: this.x + this.w / 2, y: this.y + this.h - 10, vx: 0, vy: 0, gravity: 0,
              dmg: 1, type: 'fire', owner: 'enemy', life: 0.7, w: 12, h: 12 });
          }
          if (this.onWall || !Physics.groundAhead(this, room, this.dir)) { this.specialT = 0; this.vx = 0; this.stun = 0.5; }
          break;
        }
        this.vx = this.dir * 30;
        if (!Physics.groundAhead(this, room, this.dir) || this.onWall) this.dir *= -1;
        if (this.specialCd <= 0 && this.aggro > 0 && Math.abs(dy) < 40 && dist < 320) {
          this.dir = SC.sign(dx) || this.dir; this.windup = 0.5; this.specialCd = SC.rand(2.6, 3.6);
        }
        break;
      case 'nube':
        // Nube de tormenta: se coloca sobre ti y descarga un rayo vertical tras avisar.
        this.vx = SC.approach(this.vx, this.aggro > 0 ? SC.clamp(dx, -90, 90) : SC.clamp((this.baseX - this.x), -40, 40), 220 * dt);
        this.vy = SC.approach(this.vy, SC.clamp((Math.min(this.baseY, p.y - 130) - this.y) * 1.4, -70, 70), 240 * dt);
        if (this.windup > 0) {
          this.windup -= dt; this.vx *= 0.9;
          if (this.windup <= 0) {
            for (var nb = 0; nb < 3; nb++) {
              game.spawnProjectile({ x: this.x + this.w / 2 - 5 + (nb - 1) * 14, y: this.y + this.h, vx: 0, vy: 380, gravity: 0,
                dmg: 1, type: 'shock', owner: 'enemy', life: 1.4, w: 8, h: 22, color: '#fff6a0' });
            }
            game.shake(2); game.audio.play('thunder');
          }
          break;
        }
        if (this.specialCd <= 0 && this.aggro > 0 && Math.abs(dx) < 80) { this.windup = 0.7; this.specialCd = SC.rand(2.6, 3.4); }
        break;
      case 'sombra_m':
        // Sombra menor: se desvanece, reaparece a tu lado y corta en arco.
        this.vy = Math.min(this.vy + 900 * dt, 460);
        if (this.special === 'fade') {
          this.specialT -= dt; this.vx = 0;
          if (this.specialT <= 0) {
            this.special = 'strike';
            this.x = SC.clamp(p.x + (SC.sign(p.vx || this.dir) * -1 || 1) * 70, 40, room.w * SC.TILE - 80);
            this.y = p.y - 6; this.vy = 0;
            this.dir = SC.sign(p.x - this.x) || this.dir;
            this.specialT = 0.34;
            game.burst(this.x + this.w / 2, this.y + this.h / 2, '#b6a0ff', 12, 130);
          }
          break;
        }
        if (this.special === 'strike') {
          this.specialT -= dt; this.vx = 0;
          if (this.specialT <= 0.16 && !this.struck) {
            this.struck = true;
            for (var ss = 0; ss < 3; ss++) {
              game.spawnProjectile({ x: this.x + this.w / 2, y: this.y + 6 + ss * 8, vx: this.dir * (230 + ss * 30), vy: 0, gravity: 0,
                dmg: 1, type: 'shock', owner: 'enemy', life: 0.5, w: 18, h: 8, color: '#c8b6ff' });
            }
            game.audio.play('swing');
          }
          if (this.specialT <= 0) { this.special = ''; this.struck = false; this.specialCd = SC.rand(2.2, 3); }
          break;
        }
        this.vx = this.aggro > 0 && dist > 90 ? (SC.sign(dx) || 1) * 44 : 0;
        if (this.specialCd <= 0 && this.aggro > 0 && dist < 380) { this.special = 'fade'; this.specialT = 0.5; }
        break;
      case 'knight':
        // Duelista blindado. Fase 1: guardia, embestida y escudo arrojadizo.
        // Fase 2 (coraza rota): combos de dos embestidas y salto con onda sísmica.
        // Lee al jugador: se aparta si lo atacas de cerca y castiga si saltas encima.
        this.vy = Math.min(this.vy + 930 * dt, 470);
        this.dodgeCd -= dt; this.shieldCd -= dt; this.upCd -= dt;
        var kph2 = this.phase > 1;
        if (this.recover > 0) {
          this.recover -= dt;
          this.vx = SC.approach(this.vx, 0, 900 * dt);
        } else if (this.special === 'leap') {
          this.specialT -= dt;
          if (this.onGround && this.specialT <= 0) {
            this.special = ''; this.recover = 0.6; this.vx = 0;
            game.shake(7); game.audio.play('quake');
            for (var kd = -1; kd <= 1; kd += 2) {
              for (var kk = 0; kk < 2; kk++) {
                game.spawnProjectile({
                  x: this.x + this.w / 2 - 6, y: this.y + this.h - 10, vx: kd * (170 + kk * 80), vy: 0,
                  dmg: 1, type: 'shock', owner: 'enemy', life: 1.2, gravity: 0, w: 13, h: 10, color: '#e0b661'
                });
              }
            }
          }
        } else if (this.chargeT > 0) {
          this.chargeT -= dt;
          this.vx = this.dir * (kph2 ? 400 : 320);
          if (this.onWall) this.chargeT = Math.min(this.chargeT, 0.01);
          if (this.chargeT <= 0) {
            game.shake(4);
            var kvol = (this.elite ? 3 : 2) + (kph2 ? 1 : 0);
            for (var kq = 0; kq < kvol; kq++) {
              game.spawnProjectile({
                x: this.x + this.w / 2 + (kq - (kvol - 1) / 2) * 18,
                y: this.y + this.h - 10,
                vx: this.dir * (150 + kq * 45), vy: -20,
                dmg: 1, type: 'shock', owner: 'enemy', life: 1.3,
                gravity: 0, w: 13, h: 10, color: '#e0b661'
              });
            }
            if (this.combo > 0 && this.aggro > 0) {
              this.combo--; this.dir = face; this.windup = 0.24; this.flash = 0.1;
            } else {
              this.recover = kph2 ? 0.35 : 0.5;
            }
          }
        } else if (this.windup > 0) {
          this.windup -= dt;
          this.vx = SC.approach(this.vx, 0, 1000 * dt);
          if (this.windup <= 0) {
            if (this.special === 'up') {
              this.special = ''; this.recover = 0.4;
              game.audio.play('roar');
              for (var ku = -1; ku <= 1; ku++) {
                game.spawnProjectile({
                  x: this.x + this.w / 2 - 6 + ku * 10, y: this.y - 6, vx: ku * 70, vy: -300,
                  dmg: 1, type: 'shock', owner: 'enemy', life: 0.9, gravity: 0, w: 12, h: 14, color: '#ffd27a'
                });
              }
            } else {
              this.dir = face;
              this.chargeT = this.elite ? 0.7 : 0.56;
              game.audio.play('roar');
            }
          }
        } else {
          this.vx = SC.approach(this.vx, this.dir * (this.aggro > 0 ? (kph2 ? 96 : 76) : 38), 260 * dt);
          if (this.onGround && (!Physics.groundAhead(this, room, this.dir) || this.onWall)) this.dir *= -1;
          if (this.aggro > 0) {
            if (p.attackT > 0 && dist < 96 && this.dodgeCd <= 0 && this.onGround &&
                Physics.groundAhead(this, room, -face)) {
              // Esquiva el golpe y contraataca enseguida.
              this.dodgeCd = 2.4; this.dir = face;
              this.vx = -face * 270; this.vy = -190;
              this.chargeCd = Math.min(this.chargeCd, 0.35); this.flash = 0.08;
            } else if (dy < -70 && Math.abs(dx) < 100 && this.upCd <= 0) {
              this.upCd = 3; this.dir = face; this.special = 'up'; this.windup = 0.34; this.flash = 0.12;
            } else if (Math.abs(dy) < 74) {
              this.dir = face;
              this.chargeCd -= dt;
              if (dist > 230 && this.shieldCd <= 0) {
                this.shieldCd = SC.rand(3.2, 4.6);
                game.spawnProjectile({
                  x: this.x + this.w / 2, y: this.y + 8, vx: face * 270, vy: 0,
                  dmg: 1, type: 'shock', owner: 'enemy', life: 1.1, gravity: 0, w: 18, h: 18, color: '#e0b661'
                });
                game.audio.play('swing');
              } else if (this.chargeCd <= 0 && dist < 340) {
                this.chargeCd = SC.rand(1.6, 2.4) / (kph2 ? 1.35 : 1);
                if (kph2 && dist > 130 && Math.random() < 0.45) {
                  this.special = 'leap'; this.specialT = 0.2;
                  this.vy = -470; this.vx = face * SC.clamp(dist * 1.15, 150, 330);
                  game.audio.play('roar');
                } else {
                  this.windup = kph2 ? 0.34 : 0.42;
                  this.combo = kph2 ? 1 : 0;
                  this.flash = 0.12;
                }
              }
            }
          }
        }
        break;
      case 'siren':
        // Voz de cristal. Fase 1: abanico de notas, lluvia marcada y huida si te acercas.
        // Fase 2 (coro): anillo de notas, lluvia más densa, apunta donde vas a estar.
        this.orbit += dt * 0.8;
        var sph2 = this.phase > 1;
        var stx = this.baseX + Math.sin(this.anim * 0.6) * 42;
        var sty = this.baseY + Math.sin(this.anim * 1.1) * 28;
        if (this.aggro > 0) {
          stx = p.x + p.w / 2 - face * (this.elite ? 170 : 140);
          sty = p.y - 46 + Math.sin(this.anim * 1.4) * 26;
        }
        this.vx = SC.approach(this.vx, SC.clamp((stx - this.x) * 2.4, -165, 165), 300 * dt);
        this.vy = SC.approach(this.vy, SC.clamp((sty - this.y) * 2.4, -150, 150), 300 * dt);
        this.baseY = SC.lerp(this.baseY, this.y, 0.004);
        this.shotTimer -= dt;
        if (this.telegraph > 0) {
          this.telegraph -= dt;
          this.vx = SC.approach(this.vx, 0, 700 * dt);
          this.vy = SC.approach(this.vy, 0, 700 * dt);
          if (this.telegraph <= 0 && this.aggro > 0) {
            var scx = this.x + this.w / 2, scy = this.y + this.h / 2;
            var pat = this.special; this.special = '';
            if (pat === 'rain') {
              var rn = sph2 ? 5 : 3;
              for (var rr = 0; rr < rn; rr++) {
                game.spawnProjectile({
                  x: this.rootX + (rr - (rn - 1) / 2) * 24 - 7, y: Math.max(16, p.y - 230),
                  vx: 0, vy: 270, dmg: 1, type: 'void', owner: 'enemy', life: 1.7,
                  w: 14, h: 14, color: '#d9b8ff'
                });
              }
            } else if (pat === 'ring') {
              for (var rg = 0; rg < 10; rg++) {
                var rga = (rg / 10) * Math.PI * 2 + this.anim * 0.3;
                game.spawnProjectile({
                  x: scx - 7, y: scy - 7, vx: Math.cos(rga) * 150, vy: Math.sin(rga) * 150,
                  dmg: 1, type: 'void', owner: 'enemy', life: 3.4, w: 14, h: 14, homing: 0.25, color: '#9fe6f0'
                });
              }
            } else {
              var notes = (this.elite ? 5 : 3) + (sph2 ? 2 : 0);
              var lead = sph2 ? 0.45 : 0.2;
              var naim = Math.atan2(p.y + p.h / 2 + p.vy * lead - scy, p.x + p.w / 2 + p.vx * lead - scx);
              for (var ns = 0; ns < notes; ns++) {
                var na = naim + (ns - (notes - 1) / 2) * 0.24;
                game.spawnProjectile({
                  x: scx - 7, y: scy - 7,
                  vx: Math.cos(na) * 195, vy: Math.sin(na) * 195,
                  dmg: 1, type: 'void', owner: 'enemy', life: 4.2,
                  w: 15, h: 15, homing: sph2 ? 0.7 : 0.55, color: '#9fe6f0'
                });
              }
            }
            game.audio.play('chime');
          }
        } else if (this.shotTimer <= 0 && this.aggro > 0 && dist < 520) {
          this.shotTimer = SC.rand(1.9, 2.8) * (sph2 ? 0.72 : 1);
          this.telegraph = 0.38;
          this.combo = (this.combo || 0) + 1;
          if (sph2 && this.combo % 3 === 0) this.special = 'ring';
          else if (this.combo % 3 === 0 || (sph2 && this.combo % 3 === 2)) { this.special = 'rain'; this.rootX = p.x + p.w / 2; this.telegraph = 0.7; }
          else this.special = 'fan';
        }
        if (this.specialCd <= 0 && this.aggro > 0 && dist < 300 && this.telegraph <= 0) {
          var flee = dist < 150;
          this.specialCd = flee ? SC.rand(1.8, 2.6) : SC.rand(3.4, 4.8) * (sph2 ? 0.7 : 1);
          game.burst(this.x + this.w / 2, this.y + this.h / 2, '#9fe6f0', 14, 130);
          var tries = 0, nx2 = this.x, ny2 = this.y;
          while (tries++ < 8) {
            var cx2 = flee ? p.x + p.w / 2 - face * SC.rand(170, 260) : this.baseX + SC.rand(-70, 70);
            var cy2 = flee ? p.y - SC.rand(20, 90) : this.baseY - SC.rand(10, 70);
            cx2 = SC.clamp(cx2, 40, room.w * SC.TILE - 60); cy2 = SC.clamp(cy2, 40, room.h * SC.TILE - 80);
            if (Physics.free(room, cx2, cy2, this.w, this.h)) { nx2 = cx2; ny2 = cy2; break; }
          }
          this.x = nx2; this.y = ny2;
          this.invuln = Math.max(this.invuln, 0.2);
          if (flee && sph2) this.shotTimer = Math.min(this.shotTimer, 0.35);
          game.burst(this.x + this.w / 2, this.y + this.h / 2, '#d9b8ff', 14, 130);
          game.audio.play('blink');
        }
        break;
      case 'thorn':
        // Zarza. Fase 1: arco de espinas y anillo. Fase 2: raíces que brotan bajo tus pies.
        // Fase 3: se entierra y reaparece a tu lado, siembra brotes y lanza espinas en espiral.
        this.vx = SC.approach(this.vx, 0, 800 * dt);
        this.vy = Math.min(this.vy + 930 * dt, 470);
        if (this.burrow > 0) {
          // Enterrada: invulnerable y sin contacto hasta que emerge.
          this.burrow -= dt;
          this.invuln = Math.max(this.invuln, 0.1);
          if (this.burrow <= 0) {
            var bx2 = p.x + p.w / 2 - 20 + (Math.random() < 0.5 ? -1 : 1) * SC.rand(110, 200);
            var by2 = this.y;
            bx2 = SC.clamp(bx2, 60, room.w * SC.TILE - 80);
            if (Physics.free(room, bx2, by2, this.w, this.h)) this.x = bx2;
            this.y = Math.min(this.y, p.y + p.h - this.h);
            this.vy = 0; this.rise = 0.4;
            game.burst(this.x + this.w / 2, this.y + this.h, '#a7c08b', 18, 150);
            game.audio.play('quake'); game.shake(4);
            var tsp = SC.rand(0, 1) < 0.5 ? 'hopper' : 'crawler';
            if (game.enemies.length < 14) game.spawnEnemy({ kind: tsp, x: this.x + (this.dir > 0 ? this.w : -26), y: this.y, hp: 1, soul: 0, geo: 3 });
          }
          break;
        }
        if (this.rise > 0) this.rise -= dt;
        if (Math.abs(dy) < 150) this.dir = face;
        this.shotTimer -= dt;
        var tph = this.phase;
        if (this.rootT > 0) {
          this.rootT -= dt;
          if (this.rootT <= 0) {
            game.audio.play('quake'); game.shake(5);
            var fl = this.rootY;
            for (var rt = -1; rt <= 1; rt++) {
              game.spawnProjectile({
                x: this.rootX + rt * 26 - 7, y: fl - 18, vx: 0, vy: -420, gravity: 900,
                dmg: 1, type: 'acid', owner: 'enemy', life: 0.7, w: 14, h: 18, color: '#c0d88a'
              });
            }
            game.burst(this.rootX, fl, '#a7c08b', 14, 140);
          }
        }
        if (this.telegraph > 0) {
          this.telegraph -= dt;
          if (this.telegraph <= 0 && this.aggro > 0) {
            var thorns = (this.elite ? 6 : 4) + (tph > 2 ? 2 : 0);
            var taim = Math.atan2(p.y + p.h / 2 - (this.y + this.h / 2), p.x + p.w / 2 - (this.x + this.w / 2));
            var spiral = tph > 2 && this.combo % 2 === 0;
            this.combo++;
            for (var ts = 0; ts < thorns; ts++) {
              var ta = spiral ? this.anim + ts * (Math.PI * 2 / thorns) : taim + (ts - (thorns - 1) / 2) * 0.3;
              game.spawnProjectile({
                x: this.x + this.w / 2, y: this.y + 8,
                vx: Math.cos(ta) * (this.enraged ? 245 : 205),
                vy: Math.sin(ta) * (this.enraged ? 245 : 205) - (spiral ? 0 : 40),
                dmg: 1, type: 'acid', owner: 'enemy', life: 2.6,
                gravity: spiral ? 0 : 90, w: 12, h: 12, color: '#a7c08b'
              });
            }
            game.audio.play('fire');
          }
        } else if (this.shotTimer <= 0 && this.aggro > 0 && dist < 440) {
          this.shotTimer = SC.rand(2, 2.9) * (tph > 1 ? 0.8 : 1);
          this.telegraph = 0.42;
        }
        if (tph >= 2 && this.rootT <= 0 && this.rootCd <= 0 && this.aggro > 0 && dist < 460) {
          // Marca el suelo donde estás: hay que moverse.
          this.rootCd = SC.rand(3, 4.2) * (tph > 2 ? 0.75 : 1);
          this.rootT = 0.75; this.rootX = p.x + p.w / 2; this.rootY = p.y + p.h;
        }
        this.rootCd -= dt;
        if (tph >= 3 && this.burrowCd <= 0 && this.aggro > 0 && this.telegraph <= 0 && this.rootT <= 0) {
          this.burrowCd = SC.rand(7, 9);
          this.burrow = 1.0;
          game.burst(this.x + this.w / 2, this.y + this.h, '#a7c08b', 18, 150);
          game.audio.play('blink');
        }
        this.burrowCd -= dt;
        if (this.specialCd <= 0 && this.aggro > 0 && dist < 210) {
          this.specialCd = SC.rand(3.6, 5);
          var ringN = (this.elite ? 14 : 10) + (tph > 1 ? 2 : 0);
          for (var rs = 0; rs < ringN; rs++) {
            var ra = (rs / ringN) * Math.PI * 2 + this.anim;
            game.spawnProjectile({
              x: this.x + this.w / 2, y: this.y + this.h / 2,
              vx: Math.cos(ra) * 140, vy: Math.sin(ra) * 140,
              dmg: 1, type: 'acid', owner: 'enemy', life: 2.1,
              w: 10, h: 10, color: '#8fc19a'
            });
          }
          game.audio.play('spell');
        }
        break;
      default:
        this.vy = Math.min(this.vy + 930 * dt, 470);
        break;
    }
    this.lastVy = this.vy;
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
    if (this.elite) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = SC.shade('#e5caf7', 0.22 + Math.sin(this.age * 4) * 0.08);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 18 + Math.sin(this.age * 3) * 1.5, 0, 6.283);
      ctx.stroke();
      ctx.fillStyle = SC.shade('#f0d98d', 0.55);
      ctx.beginPath();
      ctx.moveTo(-4, -20); ctx.lineTo(0, -25); ctx.lineTo(4, -20); ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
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
    } else if (this.kind === 'brute') {
      var bstomp = this.windup > 0 ? Math.sin(this.anim * 20) * 2 : 0;
      ctx.fillStyle = c || '#3b2f28';
      ctx.beginPath(); ctx.ellipse(0, 6 + bstomp, 17, 13, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#57453a';
      ctx.beginPath(); ctx.ellipse(-2, -6 + bstomp, 12, 10, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#241d1a';
      ctx.beginPath(); ctx.moveTo(-18, -12 + bstomp); ctx.lineTo(-26, -22 + bstomp); ctx.lineTo(-8, -16 + bstomp); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, -13 + bstomp); ctx.lineTo(22, -24 + bstomp); ctx.lineTo(8, -17 + bstomp); ctx.closePath(); ctx.fill();
      ctx.fillStyle = this.windup > 0 ? '#ffb36b' : '#e0a35b';
      ctx.shadowColor = '#ff9d5a'; ctx.shadowBlur = this.windup > 0 ? 14 : 5;
      ctx.fillRect(5, -8 + bstomp, 4, 3);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#1d1714'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-12, 15 + bstomp); ctx.lineTo(-14, 20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, 15 + bstomp); ctx.lineTo(12, 20); ctx.stroke();
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-16, 2 + bstomp); ctx.lineTo(-24, 9); ctx.stroke();
    } else if (this.kind === 'weaver') {
      var wing = Math.sin(this.anim * 3) * 5;
      ctx.fillStyle = c || '#43324f';
      ctx.beginPath(); ctx.ellipse(0, 2, 12, 9, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#6a4f7e';
      ctx.beginPath(); ctx.ellipse(-10, -1 - wing, 9, 5, -0.6, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.ellipse(10, -1 - wing, 9, 5, 0.6, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#c8a6e8'; ctx.lineWidth = 1.5;
      for (var wl = -1; wl <= 1; wl += 2) {
        ctx.beginPath(); ctx.moveTo(wl * 4, 8); ctx.lineTo(wl * 10, 14 + Math.sin(this.anim + wl) * 2); ctx.stroke();
      }
      ctx.fillStyle = this.specialCd < 0.3 ? '#fff0c0' : '#e3c9ff';
      ctx.shadowColor = '#c8a6e8'; ctx.shadowBlur = 8;
      ctx.fillRect(4, -3, 3, 3);
      ctx.shadowBlur = 0;
    } else if (this.kind === 'priest') {
      var robe = Math.sin(this.anim * 1.4) * 2;
      ctx.fillStyle = c || '#3a3446';
      ctx.beginPath();
      ctx.moveTo(-9, -10 + robe); ctx.lineTo(9, -10 + robe);
      ctx.lineTo(15, 16 + robe); ctx.lineTo(-15, 16 + robe); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c || '#d8c88a';
      ctx.beginPath(); ctx.arc(0, -13 + robe, 7, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#f5edc4';
      ctx.shadowColor = '#f0e1a8'; ctx.shadowBlur = 10;
      ctx.fillRect(2, -15 + robe, 3, 2);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#9d8c58'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(12, -8 + robe); ctx.lineTo(17, 14); ctx.stroke();
      ctx.fillStyle = '#f0e1a8';
      ctx.beginPath(); ctx.arc(17, 15, 3, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#6a5a3e'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, -13 + robe, 9 + Math.sin(this.anim * 2) * 1.5, 0, 6.283); ctx.stroke();
    } else if (this.kind === 'serpent') {
      var ssway = Math.sin(this.anim * 2.2) * 4;
      ctx.fillStyle = c || '#435a37';
      for (var sg = 3; sg >= 0; sg--) {
        ctx.beginPath();
        ctx.ellipse(-sg * 8, 8 + Math.sin(this.anim * 2 + sg) * 2.2, 7 - sg * 0.7, 5.5, 0, 0, 6.283);
        ctx.fill();
      }
      ctx.fillStyle = c || '#2c3d28';
      ctx.beginPath(); ctx.ellipse(4, 1 + ssway * 0.2, 10, 7, -0.15, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#668a4f';
      ctx.beginPath(); ctx.ellipse(0, 6 + ssway * 0.15, 7, 5, 0.2, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#b6d08a';
      ctx.shadowColor = '#b6d08a'; ctx.shadowBlur = this.telegraph > 0 ? 14 : 5;
      ctx.fillRect(8, -1 + ssway * 0.2, 3, 2);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#c96a70'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(13, 2 + ssway * 0.2); ctx.lineTo(19, 3 + Math.sin(this.anim * 8) * 2); ctx.stroke();
    } else if (this.kind === 'golem') {
      var gstomp = this.windup > 0 ? Math.sin(this.anim * 24) * 2 : 0;
      ctx.fillStyle = c || '#4b4038';
      ctx.beginPath(); ctx.ellipse(0, 9 + gstomp, 17, 13, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#63564a';
      ctx.beginPath(); ctx.ellipse(-2, -8 + gstomp, 13, 11, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#3a312b';
      ctx.fillRect(-22, -2 + gstomp, 8, 13);
      ctx.fillRect(14, -2 + gstomp, 8, 13);
      ctx.strokeStyle = '#8a7358'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, -13 + gstomp); ctx.lineTo(-4, -4 + gstomp); ctx.lineTo(-8, 3 + gstomp); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -10 + gstomp); ctx.lineTo(4, -1 + gstomp); ctx.stroke();
      ctx.fillStyle = this.windup > 0 ? '#ffd27a' : '#d7c98e';
      ctx.shadowColor = this.windup > 0 ? '#ffd27a' : '#d7c98e';
      ctx.shadowBlur = this.windup > 0 ? 14 : 6;
      ctx.fillRect(5, -9 + gstomp, 4, 3);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#2a241f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-10, 18 + gstomp); ctx.lineTo(-12, 23); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9, 18 + gstomp); ctx.lineTo(11, 23); ctx.stroke();
    } else if (this.kind === 'hunter') {
      var hflap = Math.sin(this.anim * 3.4) * 7;
      ctx.fillStyle = c || '#30394f';
      ctx.beginPath(); ctx.ellipse(0, 2, 11, 8, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#4d5a78';
      ctx.beginPath(); ctx.moveTo(-5, -2); ctx.lineTo(-22, -9 - hflap); ctx.lineTo(-9, 7); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(5, -2); ctx.lineTo(22, -9 - hflap); ctx.lineTo(9, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c || '#202838';
      ctx.beginPath(); ctx.ellipse(5, -5, 7, 6, -0.2, 0, 6.283); ctx.fill();
      ctx.fillStyle = this.telegraph > 0 ? '#ffd27a' : '#b9c9ff';
      ctx.shadowColor = '#b9c9ff'; ctx.shadowBlur = this.telegraph > 0 ? 14 : 6;
      ctx.fillRect(9, -7, 3, 2);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#c8b389'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-10, 6); ctx.lineTo(-16, 14); ctx.stroke();
    } else if (this.kind === 'moth') {
      var mflap = Math.sin(this.anim * 3) * 5;
      ctx.fillStyle = c || '#8b7aa8';
      ctx.beginPath(); ctx.ellipse(-10, -2 - mflap, 10, 6, -0.55, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.ellipse(10, -2 - mflap, 10, 6, 0.55, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#5c4e75';
      ctx.beginPath(); ctx.ellipse(0, 2, 7, 9, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#c8b6dd';
      ctx.beginPath(); ctx.arc(0, -8, 4, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#d9b8ff'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-2, -11); ctx.quadraticCurveTo(-8, -18, -11, -13); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, -11); ctx.quadraticCurveTo(8, -18, 11, -13); ctx.stroke();
      ctx.fillStyle = '#f0e1a8'; ctx.fillRect(2, -8, 2, 2);
    } else if (this.kind === 'wraith') {
      var wfloat = Math.sin(this.anim * 1.8) * 3;
      ctx.fillStyle = c || '#42375c';
      ctx.beginPath();
      ctx.moveTo(-12, -8 + wfloat); ctx.quadraticCurveTo(0, -18 + wfloat, 12, -8 + wfloat);
      ctx.lineTo(15, 15 + wfloat); ctx.lineTo(8, 10 + wfloat); ctx.lineTo(2, 18 + wfloat);
      ctx.lineTo(-3, 11 + wfloat); ctx.lineTo(-9, 17 + wfloat); ctx.lineTo(-15, 15 + wfloat);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = c || '#5f4f80';
      ctx.beginPath(); ctx.ellipse(0, -5 + wfloat, 8, 7, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = this.specialCd < 0.4 ? '#fff0c0' : '#b48cff';
      ctx.shadowColor = '#b48cff'; ctx.shadowBlur = 12;
      ctx.fillRect(3, -6 + wfloat, 3, 2);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = SC.shade('#b48cff', 0.35); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, -3 + wfloat, 16 + Math.sin(this.anim * 2) * 2, 0, 6.283); ctx.stroke();
    } else if (this.kind === 'oracle') {
      var ofloat = Math.sin(this.anim * 1.2) * 4;
      ctx.fillStyle = c || '#3d3552';
      ctx.beginPath();
      ctx.moveTo(0, -20 + ofloat); ctx.lineTo(11, -7 + ofloat); ctx.lineTo(9, 14 + ofloat);
      ctx.lineTo(-9, 14 + ofloat); ctx.lineTo(-11, -7 + ofloat); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d9b8ff'; ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = this.telegraph > 0 ? '#fff0c0' : '#e5caf7';
      ctx.shadowColor = '#e5caf7'; ctx.shadowBlur = this.telegraph > 0 ? 16 : 8;
      ctx.beginPath(); ctx.ellipse(0, -4 + ofloat, 4, 7, 0, 0, 6.283); ctx.fill();
      ctx.shadowBlur = 0;
      for (var orc = 0; orc < 3; orc++) {
        var orca = this.anim * 1.4 + orc * Math.PI * 2 / 3;
        ctx.fillStyle = SC.shade('#d9b8ff', 0.5);
        ctx.fillRect(Math.cos(orca) * 17, -2 + Math.sin(orca) * 15, 3, 3);
      }
      ctx.strokeStyle = SC.shade('#d9b8ff', 0.25); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, -2, 20 + Math.sin(this.anim * 2) * 2, 0, 6.283); ctx.stroke();
    } else if (this.kind === 'bomber') {
      var broll = this.anim * 7;
      ctx.fillStyle = c || '#4a3528';
      ctx.beginPath(); ctx.ellipse(0, 4, 12, 8, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#6a4a32';
      ctx.beginPath(); ctx.ellipse(-2, 1, 10, 6, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#2a1d16'; ctx.lineWidth = 2;
      for (var bl = 0; bl < 3; bl++) {
        ctx.beginPath(); ctx.moveTo(-4 + bl * 5, 9); ctx.lineTo(-6 + bl * 5, 14); ctx.stroke();
      }
      ctx.fillStyle = this.aggro > 0 ? '#ffb36b' : '#8a5a3a';
      ctx.shadowColor = '#ffb36b'; ctx.shadowBlur = this.aggro > 0 ? 12 : 4;
      ctx.beginPath(); ctx.arc(7, 1, 3, 0, 6.283); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#c8b389'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-10, 1); ctx.lineTo(-15, -3 + Math.sin(broll) * 2); ctx.stroke();
    } else if (this.kind === 'knight') {
      var kstep = Math.sin(this.anim * 4) * (Math.abs(this.vx) > 20 ? 2 : 0.4);
      var braced = this.windup > 0 || this.chargeT > 0;
      ctx.fillStyle = c || '#4a4c55';
      ctx.beginPath(); ctx.ellipse(0, 2 + kstep, 11, 13, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#666a76';
      ctx.fillRect(-9, -10 + kstep, 18, 11);
      ctx.fillStyle = c || '#2b2d34';
      ctx.beginPath(); ctx.moveTo(-7, -8 + kstep); ctx.lineTo(0, -19 + kstep); ctx.lineTo(7, -8 + kstep); ctx.closePath(); ctx.fill();
      ctx.fillStyle = braced ? '#ffd27a' : '#b9c9ff';
      ctx.shadowColor = braced ? '#ffd27a' : '#b9c9ff';
      ctx.shadowBlur = braced ? 12 : 5;
      ctx.fillRect(2, -7 + kstep, 5, 2);
      ctx.shadowBlur = 0;
      // Escudo frontal.
      ctx.fillStyle = c || '#3a3d47';
      ctx.beginPath();
      ctx.moveTo(12, -10 + kstep); ctx.lineTo(21, -6 + kstep);
      ctx.lineTo(21, 8 + kstep); ctx.lineTo(12, 12 + kstep); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = braced ? '#e0b661' : '#7d8492'; ctx.lineWidth = 1.5; ctx.stroke();
      // Espada.
      ctx.strokeStyle = '#c8cdd6'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, 0 + kstep); ctx.lineTo(-22, -12 + kstep); ctx.stroke();
      ctx.strokeStyle = '#1c1e24'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-9, 8 + kstep); ctx.lineTo(-10, 15); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, 8 + kstep); ctx.lineTo(7, 15); ctx.stroke();
    } else if (this.kind === 'siren') {
      var sfloat = Math.sin(this.anim * 1.6) * 4;
      ctx.fillStyle = c || '#2d4a58';
      ctx.beginPath();
      ctx.moveTo(-8, -10 + sfloat); ctx.lineTo(8, -10 + sfloat);
      ctx.lineTo(14, 17 + sfloat); ctx.lineTo(4, 13 + sfloat);
      ctx.lineTo(0, 19 + sfloat); ctx.lineTo(-5, 13 + sfloat);
      ctx.lineTo(-14, 17 + sfloat); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c || '#7cc6d6';
      ctx.beginPath(); ctx.arc(0, -13 + sfloat, 7, 0, 6.283); ctx.fill();
      ctx.fillStyle = this.telegraph > 0 ? '#fff0c0' : '#d9b8ff';
      ctx.shadowColor = '#9fe6f0';
      ctx.shadowBlur = this.telegraph > 0 ? 16 : 7;
      ctx.beginPath(); ctx.arc(3, -13 + sfloat, 2.6, 0, 6.283); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = SC.shade('#9fe6f0', 0.5); ctx.lineWidth = 1;
      for (var sn = 0; sn < 3; sn++) {
        var sna = this.anim * 1.7 + sn * 2.1;
        ctx.beginPath();
        ctx.arc(Math.cos(sna) * 20, -4 + sfloat + Math.sin(sna) * 13, 2.6, 0, 6.283);
        ctx.stroke();
      }
      ctx.fillStyle = '#9fe6f0';
      ctx.fillRect(-11, 2 + sfloat, 2, 2);
      ctx.fillRect(9, 2 + sfloat, 2, 2);
    } else if (this.kind === 'thorn') {
      var tb = this.telegraph > 0 ? Math.sin(this.anim * 20) * 1.5 : 0;
      ctx.fillStyle = c || '#33402c';
      ctx.beginPath(); ctx.ellipse(0, 10, 17, 9, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = c || '#4d6039';
      for (var tv = 0; tv < 6; tv++) {
        var tva = -1.2 + tv * 0.48;
        ctx.beginPath();
        ctx.moveTo(Math.cos(tva) * 14, 9 + Math.sin(tva) * 5);
        ctx.lineTo(Math.cos(tva) * 25, 3 + Math.sin(tva) * 17);
        ctx.lineTo(Math.cos(tva + 0.18) * 13, 11 + Math.sin(tva + 0.18) * 4);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = c || '#2a3524';
      ctx.beginPath(); ctx.ellipse(2, -4 + tb, 9, 10, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = this.telegraph > 0 ? '#fff0a8' : '#a7c08b';
      ctx.shadowColor = '#a7c08b';
      ctx.shadowBlur = this.telegraph > 0 ? 14 : 5;
      ctx.beginPath(); ctx.arc(4, -5 + tb, 3, 0, 6.283); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#203018'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-5, -11 + tb); ctx.lineTo(-9, -19 + tb); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, -12 + tb); ctx.lineTo(6, -21 + tb); ctx.stroke();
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
    // IA que aprende: mide cómo juegas y prepara respuestas.
    this.learn = { air: 0, close: 0, far: 0, dash: 0, swing: 0, heal: 0, jump: 0 };
    this.counterCd = 3;
    this.reactT = 0;
    this.reactWhat = null;
    this.learnToast = 0;
    this._pg = true; this._pd = 0; this._ps = 0;
  }
  Boss.prototype = Object.create(Enemy.prototype);
  Boss.prototype.constructor = Boss;

  Boss.prototype.hurt = function (dmg, dir, kb) {
    if (this.shieldT > 0) dmg = Math.max(0, dmg - 1);
    if (dmg <= 0) return false;
    return Actor.prototype.hurt.call(this, dmg, dir, kb);
  };

  // Observa al jugador: cuánto salta, esprinta, ataca de cerca o de lejos y se cura.
  Boss.prototype.observe = function (dt, game) {
    var p = game.player, L = this.learn;
    var k = Math.min(1, dt / 7);
    var d = Math.abs((p.x + p.w / 2) - (this.x + this.w / 2));
    L.air += ((p.onGround ? 0 : 1) - L.air) * k;
    L.close += ((d < 120 ? 1 : 0) - L.close) * k;
    L.far += ((d > 280 ? 1 : 0) - L.far) * k;
    L.heal += ((p.healT > 0 ? 1 : 0) - L.heal) * k;
    var decay = Math.exp(-dt / 7);
    L.dash *= decay; L.swing *= decay; L.jump *= decay;
    if (p.dashT > 0 && !(this._pd > 0)) L.dash += 1;
    if (p.attackT > 0 && !(this._ps > 0)) L.swing += 1;
    if (this._pg && !p.onGround && p.vy < 0) L.jump += 1;
    this._pd = p.dashT; this._ps = p.attackT; this._pg = p.onGround;
    this.counterCd -= dt;
    this.learnToast += dt;
  };

  // Elige el ataque que mejor responde a tu forma de pelear.
  Boss.prototype.adaptiveChoice = function (game) {
    var L = this.learn, base = this.def.patterns.slice(), pool = base.slice(), i;
    function add(list, n) { for (var a = 0; a < list.length; a++) for (var b = 0; b < n; b++) pool.push(list[a]); }
    if (L.air > 0.42 || L.jump > 3.5) add(['slam', 'shock', 'rain', 'leap'], 2);
    if (L.close > 0.5 || L.swing > 4) add(['nova', 'ring', 'spin', 'slam'], 2);
    if (L.far > 0.45) add(['charge', 'dive', 'seeker', 'burrow', 'teleport'], 2);
    if (L.dash > 2.4) add(['seeker', 'tears', 'web', 'rain'], 2);
    if (L.heal > 0.04) add(['dive', 'fan', 'comet'], 3);
    var pick = SC.choice(pool);
    // No repite el mismo ataque dos veces seguidas.
    for (i = 0; i < 4 && pick === this.lastAtk; i++) pick = SC.choice(pool);
    this.lastAtk = pick;
    return pick;
  };

  // Reacciones inmediatas: castiga el esprint, el cuerpo a cuerpo repetido y las curaciones.
  Boss.prototype.react = function (dt, game) {
    var p = game.player, L = this.learn;
    if (this.attack || this.counterCd > 0) return;
    var d = Math.abs((p.x + p.w / 2) - (this.x + this.w / 2));
    var what = null;
    if (p.healT > 0.15 && d < 340) what = 'dive';
    else if (p.dashT > 0 && d < 230) what = L.dash > 2.5 ? 'seeker' : 'shock';
    else if (p.attackT > 0 && d < 100 && L.swing > 3) what = this.phase >= 2 ? 'nova' : 'ring';
    else if (!p.onGround && L.air > 0.5 && d < 200 && this.phase >= 2) what = 'rain';
    if (!what) return;
    this.counterCd = this.phase >= 3 ? 2.2 : this.phase === 2 ? 3 : 4;
    this.startAttack(what, game);
    game.burst(this.x + this.w / 2, this.y + 8, this.def.eye || '#ffffff', 10, 120);
    if (this.learnToast > 9) {
      this.learnToast = 0;
      game.toastMessage('Te ha leído: ' + (what === 'dive' ? 'castiga curarte' : what === 'nova' || what === 'ring' ? 'castiga el cuerpo a cuerpo' : 'responde a tu esprint'), 2.4);
    }
  };

  Boss.prototype.pickAttack = function (game) {
    var opts;
    if (this.def && this.def.adaptive) return this.adaptiveChoice(game);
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
      var lead = this.def && this.def.adaptive ? 0.4 : 0;
      var base = Math.atan2(p.y + 14 + (p.vy || 0) * lead * 0.5 - this.y, p.x + 10 + (p.vx || 0) * lead - this.x);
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
    } else if (name === 'beam') {
      var bdx = p.x + p.w / 2 - (this.x + this.w / 2);
      var bdy = p.y + p.h / 2 - (this.y + this.h / 2);
      var bang = Math.atan2(bdy, bdx);
      var bcolor = this.def && this.def.eye ? this.def.eye : '#d9b8ff';
      game.burst(this.x + this.w / 2, this.y + this.h / 2, bcolor, 12, 120);
      for (var bb = 0; bb < (this.phase >= 2 ? 3 : 2); bb++) {
        game.spawnProjectile({
          x: this.x + this.w / 2 + Math.cos(bang) * 12,
          y: this.y + this.h / 2 + Math.sin(bang) * 12 - bb * 4,
          vx: Math.cos(bang) * (520 + bb * 40), vy: Math.sin(bang) * (520 + bb * 40),
          dmg: 1, type: 'void', owner: 'enemy', life: 1.8,
          w: 26, h: 10, gravity: 0, color: bcolor
        });
      }
      game.shake(6);
      game.audio.play('thunder');
    } else if (name === 'ring') {
      var rc = this.phase >= 3 ? 18 : this.phase >= 2 ? 14 : 11;
      var rcolor = this.def && this.def.eye ? this.def.eye : '#d9b8ff';
      for (var ri = 0; ri < rc; ri++) {
        var ra = (ri / rc) * Math.PI * 2 + this.anim * 0.3;
        game.spawnProjectile({
          x: this.x + this.w / 2, y: this.y + this.h / 2,
          vx: Math.cos(ra) * (this.phase >= 2 ? 205 : 175),
          vy: Math.sin(ra) * (this.phase >= 2 ? 205 : 175),
          dmg: 1, type: 'void', owner: 'enemy', life: 3.2,
          w: 11, h: 11, color: rcolor
        });
      }
      game.audio.play('spell');
    } else if (name === 'rain') {
      var rn = this.phase >= 2 ? 14 : 10;
      for (var rj = 0; rj < rn; rj++) {
        game.spawnProjectile({
          x: SC.rand(60, game.room.w * SC.TILE - 60), y: SC.rand(-160, -10),
          vx: SC.rand(-26, 26), vy: SC.rand(150, 285), dmg: 1,
          type: 'shock', owner: 'enemy', life: 4.6, gravity: 210,
          w: 12, h: 18, color: this.def && this.def.eye ? this.def.eye : '#d7c98e'
        });
      }
      game.shake(6);
      game.audio.play('fire');
    } else if (name === 'stake') {
      var stakeN = this.phase >= 3 ? 6 : this.phase >= 2 ? 5 : 4;
      for (var st = 0; st < stakeN; st++) {
        var sx = SC.clamp(p.x + p.w / 2 + (st - (stakeN - 1) / 2) * 62 + SC.rand(-12, 12), 48, game.room.w * SC.TILE - 48);
        game.spawnProjectile({
          x: sx, y: game.room.h * SC.TILE - 120,
          vx: 0, vy: -260, dmg: 1, type: 'shock', owner: 'enemy',
          life: 1.5, gravity: 0, w: 14, h: 110,
          color: this.def && this.def.eye ? this.def.eye : '#d7c98e'
        });
        game.burst(sx + 7, game.room.h * SC.TILE - 22, this.def && this.def.eye ? this.def.eye : '#d7c98e', 6, 90);
      }
      game.shake(7);
      game.audio.play('hit');
    } else if (name === 'nova') {
      var novaRings = this.phase >= 3 ? 3 : this.phase >= 2 ? 2 : 1;
      var novaColor = this.def && this.def.eye ? this.def.eye : '#d9b8ff';
      for (var nr = 0; nr < novaRings; nr++) {
        var novaN = 10 + nr * 4;
        for (var ni = 0; ni < novaN; ni++) {
          var na = (ni / novaN) * Math.PI * 2 + this.anim + nr * 0.18;
          game.spawnProjectile({
            x: this.x + this.w / 2, y: this.y + this.h / 2,
            vx: Math.cos(na) * (145 + nr * 42), vy: Math.sin(na) * (145 + nr * 42),
            dmg: 1, type: 'void', owner: 'enemy', life: 2.7 + nr * 0.2,
            w: 10, h: 10, color: novaColor
          });
        }
      }
      game.shake(6);
      game.audio.play('spell');
    } else if (name === 'spiral') {
      this.spiralA = 0;
      this.spiralT = 0;
      game.audio.play('spell');
    } else if (name === 'seeker') {
      var seekColor = this.def && this.def.eye ? this.def.eye : '#c96a70';
      for (var sk = 0; sk < (this.phase >= 3 ? 5 : 3); sk++) {
        var ska = Math.atan2(p.y + p.h / 2 - (this.y + this.h / 2), p.x + p.w / 2 - (this.x + this.w / 2)) + SC.rand(-0.5, 0.5);
        game.spawnProjectile({
          x: this.x + this.w / 2, y: this.y + this.h / 2,
          vx: Math.cos(ska) * 175, vy: Math.sin(ska) * 175,
          dmg: 1, type: 'void', owner: 'enemy', life: 4.4,
          w: 13, h: 13, homing: 1.1, color: seekColor
        });
      }
      game.audio.play('spell');
    } else if (name === 'summonElite') {
      var eliteKinds = this.phase >= 3 ? ['hunter', 'oracle', 'wraith'] : this.phase >= 2 ? ['moth', 'wraith'] : ['hunter'];
      for (var se = 0; se < eliteKinds.length; se++) {
        game.spawnEnemy({
          kind: eliteKinds[se],
          x: this.x + SC.rand(-110, 110), y: this.y - SC.rand(20, 80),
          hp: 3, damage: 1, soul: 3, geo: 0
        });
      }
      game.audio.play('roar');
    } else if (name === 'comet') {
      var cometN = this.phase >= 3 ? 9 : this.phase >= 2 ? 7 : 5;
      var cometColor = this.def && this.def.eye ? this.def.eye : '#ffb36b';
      for (var cm = 0; cm < cometN; cm++) {
        game.spawnProjectile({
          x: SC.clamp(p.x + SC.rand(-150, 150), 40, game.room.w * SC.TILE - 40), y: -SC.rand(40, 180),
          vx: SC.rand(-24, 24), vy: SC.rand(90, 170), dmg: 1,
          type: 'fire', owner: 'enemy', life: 5, gravity: 250,
          w: 14, h: 16, explode: 1.4, color: cometColor
        });
      }
      game.shake(5);
      game.audio.play('meteor');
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
    if (this.def && this.def.adaptive) { this.observe(dt, game); this.react(dt, game); }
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
        if (this.def && this.def.adaptive) this.nextAttack *= this.phase >= 3 ? 0.62 : 0.78;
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
      } else if (this.attack === 'spiral') {
        this.spiralT = (this.spiralT || 0) + dt;
        this.spiralA = (this.spiralA || 0) + dt * 7.2;
        if (this.spiralT > 0.1) {
          this.spiralT = 0;
          var spiralColor = this.def && this.def.eye ? this.def.eye : '#d9b8ff';
          for (var spj = 0; spj < 2; spj++) {
            var spa = this.spiralA + spj * Math.PI;
            game.spawnProjectile({
              x: this.x + this.w / 2, y: this.y + this.h / 2,
              vx: Math.cos(spa) * 225, vy: Math.sin(spa) * 225,
              dmg: 1, type: 'void', owner: 'enemy', life: 3.1,
              w: 11, h: 11, color: spiralColor
            });
          }
        }
        if (this.attackT > 1.5) { this.attack = null; this.vx = 0; }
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
    if (this.dead) ctx.globalAlpha = SC.clamp(1 - this.deathT / 1.4, 0, 1);
    if (this.hidden) ctx.globalAlpha *= 0.12;
    var def = this.def || {};
    var style = def.shape || (this.kind === 'guardian' ? 'brute' : this.kind === 'warden' ? 'wraith' : 'wraith');
    var weapon = def.weapon || (this.kind === 'guardian' ? 'chain' : 'void');
    var col = this.flash > 0 ? SC.PAL.bone : (def.color || (this.kind === 'vacio' ? '#26243b' : '#30323c'));
    var light = this.flash > 0 ? '#ffffff' : (def.color ? SC.mix(def.color, '#ffffff', 0.28) : '#4b5060');
    var eye = this.phase >= 2 ? '#ff8d81' : (def.eye || (this.kind === 'vacio' ? '#c8a6ff' : '#e6cf86'));
    ctx.save();
    ctx.translate(x + this.w / 2, y + this.h / 2);
    ctx.scale(this.dir, 1);
    var breathe = Math.sin(this.anim * 2.2) * 2;
    var halfW = this.w / 2, halfH = this.h / 2;

    // Ground aura / elemental halo.
    var aura = ctx.createRadialGradient(0, 4, 4, 0, 4, halfW + 22);
    aura.addColorStop(0, SC.shade(eye, 0.16 + this.phase * 0.03));
    aura.addColorStop(1, SC.shade(eye, 0));
    ctx.fillStyle = aura;
    ctx.fillRect(-halfW - 26, -halfH - 26, this.w + 52, this.h + 52);

    // Wings / spectral ribbons behind the body.
    if (style === 'angel' || style === 'bird' || style === 'wraith') {
      var spread = 1 + Math.sin(this.anim * 2.6) * 0.12;
      ctx.fillStyle = SC.shade(light, 0.20);
      ctx.strokeStyle = SC.shade(eye, 0.38);
      ctx.lineWidth = 1;
      for (var wgd = -1; wgd <= 1; wgd += 2) {
        ctx.beginPath();
        ctx.moveTo(wgd * 6, -halfH + 8);
        ctx.quadraticCurveTo(wgd * (halfW + 34) * spread, -halfH - 10, wgd * (halfW + 16), halfH * 0.6);
        ctx.quadraticCurveTo(wgd * (halfW + 20) * spread, halfH * 0.1, wgd * 6, halfH * 0.7);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    if (style === 'wheel') {
      ctx.strokeStyle = SC.shade(light, 0.55);
      ctx.lineWidth = 3;
      for (var sp = 0; sp < 8; sp++) {
        var sang = this.anim * 1.4 + sp * Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(sang) * 10, Math.sin(sang) * 10);
        ctx.lineTo(Math.cos(sang) * (halfW + 12), Math.sin(sang) * (halfH + 6));
        ctx.stroke();
      }
    }
    if (style === 'worm') {
      ctx.strokeStyle = SC.shade(col, 0.9);
      ctx.lineWidth = 10;
      ctx.beginPath();
      for (var wi = 0; wi <= 8; wi++) {
        var wx = -halfW - 20 + wi * ((this.w + 40) / 8);
        var wy = Math.sin(this.anim * 3 + wi * 0.8) * 8;
        if (wi === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }
    if (style === 'bell') {
      ctx.fillStyle = SC.shade(col, 0.75);
      ctx.beginPath();
      ctx.moveTo(-halfW, halfH);
      ctx.quadraticCurveTo(-halfW + 2, -halfH - 10, 0, -halfH - 14);
      ctx.quadraticCurveTo(halfW - 2, -halfH - 10, halfW, halfH);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = SC.shade(eye, 0.4); ctx.lineWidth = 2; ctx.stroke();
    }

    // Body silhouette.
    ctx.fillStyle = SC.shade(col, this.dead ? 0.6 : 1);
    ctx.beginPath();
    if (style === 'brute' || style === 'beast' || style === 'king') {
      ctx.ellipse(0, 6 + breathe, halfW + 3, halfH - 2, 0, 0, 6.283);
    } else if (style === 'insect') {
      for (var si = 0; si < 3; si++) {
        ctx.ellipse(-halfW * 0.35 + si * halfW * 0.35, 6 + si * 3, halfW * 0.75, halfH * 0.45, 0, 0, 6.283);
      }
    } else if (style === 'crystal') {
      ctx.moveTo(-halfW, 0); ctx.lineTo(-halfW * 0.35, -halfH - 4);
      ctx.lineTo(halfW * 0.4, -halfH); ctx.lineTo(halfW, 2);
      ctx.lineTo(halfW * 0.25, halfH + 2); ctx.lineTo(-halfW * 0.4, halfH);
      ctx.closePath();
    } else if (style === 'worm' || style === 'bell') {
      ctx.ellipse(0, 6, halfW * 0.7, halfH - 2, 0, 0, 6.283);
    } else {
      ctx.ellipse(0, 6 + breathe, halfW, halfH - 4, 0, 0, 6.283);
    }
    ctx.fill();

    // Head / hood plate.
    ctx.fillStyle = light;
    ctx.beginPath();
    if (style === 'angel' || style === 'king') {
      ctx.ellipse(0, -halfH + 9 + breathe, halfW - 4, 10, 0, Math.PI, 0);
    } else if (style === 'brute' || style === 'beast') {
      ctx.ellipse(0, -halfH + 11 + breathe, halfW - 2, 12, 0, Math.PI, 0);
    } else {
      ctx.ellipse(0, -halfH + 9 + breathe, halfW - 5, 9, 0, Math.PI, 0);
    }
    ctx.fill();

    // Crowns, horns, tusks and masks.
    if (style === 'king') {
      ctx.fillStyle = '#e0b661';
      for (var ck = -2; ck <= 2; ck++) {
        ctx.beginPath();
        ctx.moveTo(ck * 8 - 3, -halfH + 2);
        ctx.lineTo(ck * 8, -halfH - 13 - Math.abs(ck) * 2);
        ctx.lineTo(ck * 8 + 3, -halfH + 2);
        ctx.closePath(); ctx.fill();
      }
    }
    if (style === 'beast') {
      ctx.fillStyle = SC.shade(col, 0.8);
      for (var hk = -1; hk <= 1; hk += 2) {
        ctx.beginPath();
        ctx.moveTo(hk * (halfW - 8), -halfH + 6);
        ctx.lineTo(hk * (halfW + 12), -halfH - 14);
        ctx.lineTo(hk * (halfW - 2), -halfH + 14);
        ctx.closePath(); ctx.fill();
      }
    }
    if (style === 'angel') {
      ctx.fillStyle = SC.shade(eye, 0.85);
      ctx.beginPath(); ctx.arc(0, -halfH - 4, 7, 0, 6.283); ctx.fill();
      ctx.strokeStyle = SC.shade(eye, 0.5); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -halfH - 4, 12 + Math.sin(this.anim * 3) * 2, 0, 6.283); ctx.stroke();
    }
    if (style === 'crystal') {
      ctx.strokeStyle = SC.shade(eye, 0.5); ctx.lineWidth = 2;
      for (var cr = 0; cr < 4; cr++) {
        var cra = -0.9 + cr * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(cra) * (halfW + 14), Math.sin(cra) * (halfH + 8));
        ctx.stroke();
      }
    }

    // Eyes.
    ctx.fillStyle = eye;
    ctx.shadowColor = eye; ctx.shadowBlur = 14 + this.phase * 3;
    ctx.fillRect(4, -halfH + 7 + breathe, 7, 3);
    ctx.fillRect(-11, -halfH + 7 + breathe, 7, 3);
    if (this.phase >= 2) {
      ctx.fillRect(1, -halfH + 13 + breathe, 5, 2);
      ctx.fillRect(-6, -halfH + 13 + breathe, 5, 2);
    }
    ctx.shadowBlur = 0;

    // Chest sigil, phase dependent.
    ctx.strokeStyle = SC.shade(eye, 0.55 + Math.sin(this.anim * 4) * 0.2);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 4, 7 + this.phase * 2, 0, 6.283); ctx.stroke();

    // Weapons.
    ctx.save();
    var swing = this.attack ? Math.sin(this.attackT * 9) * 0.35 : Math.sin(this.anim * 1.6) * 0.06;
    ctx.translate(halfW - 2, 0);
    ctx.rotate(swing);
    if (weapon === 'trident') {
      ctx.strokeStyle = '#58c7d6'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(24, 0); ctx.stroke();
      for (var tp = -1; tp <= 1; tp++) {
        ctx.beginPath(); ctx.moveTo(20, tp * 5); ctx.lineTo(31, tp * 9); ctx.stroke();
      }
    } else if (weapon === 'hammer') {
      ctx.fillStyle = '#8a7358'; ctx.fillRect(0, -3, 18, 6);
      ctx.fillStyle = '#b8a888'; ctx.fillRect(16, -11, 11, 22);
    } else if (weapon === 'flameblade' || weapon === 'crownblade' || weapon === 'scythe') {
      ctx.fillStyle = weapon === 'flameblade' ? '#ff9d5a' : weapon === 'crownblade' ? '#e0b661' : '#9aa3b4';
      ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, -3); ctx.lineTo(34, -12); ctx.lineTo(28, 2); ctx.lineTo(0, 4);
      ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#3a3028'; ctx.fillRect(-3, -3, 5, 8);
    } else if (weapon === 'spear' || weapon === 'needle') {
      ctx.strokeStyle = weapon === 'spear' ? '#e6f2ff' : '#c8a6e8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(38, -6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(38, -6); ctx.lineTo(30, -10); ctx.lineTo(31, -2); ctx.closePath(); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
    } else if (weapon === 'chain') {
      ctx.strokeStyle = '#6a6f7c'; ctx.lineWidth = 3;
      for (var ch = 0; ch < 5; ch++) {
        ctx.beginPath(); ctx.arc(6 + ch * 7, Math.sin(this.anim * 3 + ch) * 3, 4, 0, 6.283); ctx.stroke();
      }
    } else if (weapon === 'staff') {
      ctx.strokeStyle = '#9d8c58'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(18, -18); ctx.stroke();
      ctx.fillStyle = eye; ctx.shadowColor = eye; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(18, -18, 4, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
    } else if (weapon === 'shield') {
      ctx.fillStyle = '#6a6f7c';
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(13, -8); ctx.lineTo(11, 12); ctx.lineTo(0, 16); ctx.lineTo(-11, 12); ctx.lineTo(-13, -8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = SC.shade(eye, 0.5); ctx.lineWidth = 2; ctx.stroke();
    } else if (weapon === 'talons' || weapon === 'tusks') {
      ctx.strokeStyle = weapon === 'talons' ? '#e6f2ff' : '#d7c98e'; ctx.lineWidth = 3;
      for (var cl = -1; cl <= 1; cl++) {
        ctx.beginPath(); ctx.moveTo(0, cl * 5); ctx.lineTo(16, cl * 9 + 3); ctx.stroke();
      }
    } else if (weapon === 'breath' || weapon === 'sun') {
      ctx.fillStyle = SC.shade(eye, 0.4);
      ctx.beginPath(); ctx.arc(18, -4, 9 + Math.sin(this.anim * 5) * 2, 0, 6.283); ctx.fill();
    } else if (weapon === 'mirror') {
      ctx.fillStyle = '#b7ccdd';
      ctx.beginPath(); ctx.ellipse(12, -6, 7, 12, 0.3, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#e0b661'; ctx.lineWidth = 2; ctx.stroke();
    } else if (weapon === 'book') {
      ctx.fillStyle = '#b8a888'; ctx.fillRect(0, -8, 16, 16);
      ctx.strokeStyle = '#6a5a3e'; ctx.lineWidth = 1; ctx.strokeRect(1, -7, 14, 14);
    } else if (weapon === 'bell') {
      ctx.fillStyle = '#c8b389';
      ctx.beginPath(); ctx.arc(14, -2, 8, Math.PI, 0); ctx.lineTo(22, 6); ctx.lineTo(6, 6); ctx.closePath(); ctx.fill();
    } else if (weapon === 'void') {
      ctx.strokeStyle = SC.shade(eye, 0.6); ctx.lineWidth = 2;
      for (var vr = 0; vr < 3; vr++) {
        ctx.beginPath(); ctx.arc(12, 0, 6 + vr * 5 + Math.sin(this.anim * 2 + vr) * 2, 0, 6.283); ctx.stroke();
      }
    } else {
      ctx.strokeStyle = SC.shade(eye, 0.65); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(22, 8); ctx.stroke();
    }
    ctx.restore();

    // Shield bubble.
    if (this.shieldT > 0) {
      ctx.strokeStyle = SC.shade(eye, 0.55 + Math.sin(this.anim * 12) * 0.2); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, halfW + 14, 0, 6.283); ctx.stroke();
      ctx.fillStyle = SC.shade(eye, 0.06);
      ctx.beginPath(); ctx.arc(0, 0, halfW + 14, 0, 6.283); ctx.fill();
    }
    if (this.phase >= 2 && !this.dead) {
      ctx.strokeStyle = SC.shade('#ff8d81', 0.18 + Math.sin(this.anim * 3) * 0.07);
      ctx.lineWidth = 2;
      for (var pr = 0; pr < 3; pr++) {
        ctx.beginPath();
        ctx.arc(0, 0, halfW + 6 + pr * 5 + Math.sin(this.anim * 2 + pr) * 2, 0, 6.283);
        ctx.stroke();
      }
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
    if (this.homing > 0) {
      var best = null, bestD = 300 * 300;
      if (this.owner === 'player') {
        var list = game.enemies.concat(game.bosses);
        for (var ti = 0; ti < list.length; ti++) {
          var cand = list[ti];
          if (cand.dead || cand.intro > 0) continue;
          var dd = (cand.x + cand.w / 2 - this.x) * (cand.x + cand.w / 2 - this.x) +
            (cand.y + cand.h / 2 - this.y) * (cand.y + cand.h / 2 - this.y);
          if (dd < bestD) { bestD = dd; best = cand; }
        }
      } else if (game.player && !game.player.dead) {
        best = game.player;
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
