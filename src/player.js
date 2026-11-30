(function (SC) {
  'use strict';

  var P = {
    RUN: 214, ACCEL: 1700, AIR_ACCEL: 1050, FRICTION: 1500,
    GRAV: 1220, MAX_FALL: 640, JUMP: -500, JUMP2: -420,
    DASH_SPEED: 600, DASH_TIME: 0.19, DASH_CD: 0.55,
    COYOTE: 0.11, BUFFER: 0.13, ATTACK_TIME: 0.32, SPELL_COST: 33,
    HEAL_COST: 33
  };
  SC.PlayerConst = P;

  function Player(x, y) {
    SC.Entities.Actor.call(this, { x: x, y: y, w: 22, h: 34, hp: 6 });
    this.maxHealth = 6;
    this.health = 6;
    this.maxSoul = 100;
    this.soul = 0;
    this.geo = 0;
    this.nail = 1;
    this.ownedWeapons = ['una'];
    this.weapon = 'una';
    this.weaponIndex = 0;
    this.ownedSpells = ['espiritu'];
    this.spell = 'espiritu';
    this.spellIndex = 0;
    this.spellShieldT = 0;
    this.parryT = 0;
    this.parryCd = 0;
    this.parrySuccessT = 0;
    this.parryDir = 1;
    this.combo = 0;
    this.comboT = 0;
    this.heavy = false;
    this.abilities = { dash: false, walljump: false, doublejump: false };
    this.ownedCharms = [];
    this.equipped = [];
    this.notches = 3;
    this.attackT = 0;
    this.attackWindow = P.ATTACK_TIME;
    this.attackCd = 0;
    this.attackKind = 'side';
    this.attackHits = [];
    this.spellCd = 0;
    this.healT = 0;
    this.dashT = 0;
    this.dashCd = 0;
    this.dashDir = 1;
    this.jumps = 0;
    this.coyote = 0;
    this.buffer = 0;
    this.wallSlide = 0;
    this.wallLock = 0;
    this.hurtT = 0;
    this.dead = false;
    this.deathT = 0;
    this.sitting = false;
    this.inDialog = false;
    this.anim = 0;
    this.lastGroundY = y;
    this.deathRoom = null;
    this.deathX = 0;
    this.deathY = 0;
  }
  Player.prototype = Object.create(SC.Entities.Actor.prototype);
  Player.prototype.constructor = Player;

  Player.prototype.hasCharm = function (id) { return this.equipped.indexOf(id) >= 0; };
  Player.prototype.ownsCharm = function (id) { return this.ownedCharms.indexOf(id) >= 0; };
  Player.prototype.healthCap = function () {
    return this.maxHealth + (this.hasCharm('heart') ? 1 : 0);
  };

  Player.prototype.weaponDef = function () {
    return SC.weaponById[this.weapon] || SC.weaponById.una;
  };

  Player.prototype.ownWeapon = function (id) {
    if (!SC.weaponById[id] || this.ownedWeapons.indexOf(id) >= 0) return false;
    this.ownedWeapons.push(id);
    this.weaponIndex = this.ownedWeapons.length - 1;
    this.weapon = id;
    return true;
  };

  Player.prototype.selectWeapon = function (id) {
    var at = this.ownedWeapons.indexOf(id);
    if (at < 0) return false;
    this.weapon = id;
    this.weaponIndex = at;
    return true;
  };

  Player.prototype.cycleWeapon = function () {
    if (this.ownedWeapons.length < 2) return false;
    this.weaponIndex = (this.weaponIndex + 1) % this.ownedWeapons.length;
    this.weapon = this.ownedWeapons[this.weaponIndex];
    return true;
  };

  Player.prototype.spellDef = function () {
    return SC.spellById[this.spell] || SC.spellById.espiritu;
  };

  Player.prototype.ownSpell = function (id) {
    if (!SC.spellById[id] || this.ownedSpells.indexOf(id) >= 0) return false;
    this.ownedSpells.push(id);
    this.spellIndex = this.ownedSpells.length - 1;
    this.spell = id;
    return true;
  };

  Player.prototype.selectSpell = function (id) {
    var at = this.ownedSpells.indexOf(id);
    if (at < 0) return false;
    this.spell = id;
    this.spellIndex = at;
    return true;
  };

  Player.prototype.cycleSpell = function (dir) {
    if (this.ownedSpells.length < 2) return false;
    this.spellIndex = (this.spellIndex + (dir || 1) + this.ownedSpells.length) % this.ownedSpells.length;
    this.spell = this.ownedSpells[this.spellIndex];
    return true;
  };

  Player.prototype.gainSoul = function (amount) {
    var mult = this.hasCharm('glutton') ? 1.7 : 1;
    this.soul = SC.clamp(this.soul + amount * mult, 0, this.maxSoul);
  };

  Player.prototype.heal = function (amount) {
    var before = this.health;
    this.health = SC.clamp(this.health + amount, 0, this.healthCap());
    return this.health - before;
  };

  Player.prototype.attackBox = function () {
    var w = this.weaponDef();
    var reach = w.reach + (this.hasCharm('longnail') ? 10 : 0);
    var wide = reach * 0.8;
    if (this.attackKind === 'up') return SC.aabb(this.x - wide / 2, this.y - 28, wide, 30);
    if (this.attackKind === 'down') return SC.aabb(this.x - wide / 2, this.y + this.h - 6, wide, 30);
    if (this.dir > 0) return SC.aabb(this.x + 9, this.y + 1, reach, 27);
    return SC.aabb(this.x + 9 - reach, this.y + 1, reach, 27);
  };

  Player.prototype.damage = function (dmg, fromX) {
    if (this.dead || this.sitting || this.inDialog) return false;
    if (this.parryT > 0 && (fromX === undefined || SC.sign(fromX - (this.x + this.w / 2)) === this.parryDir)) {
      if (this.game) this.game.onParry(this, fromX, dmg);
      return false;
    }
    if (this.invuln > 0) return false;
    if (this.hasCharm('thorns')) this.thornsReady = true;
    dmg = dmg <= 0 ? 0 : Math.max(1, Math.round(dmg * (SC.DIFFICULTY_MULT || 1)));
    if (dmg <= 0) return false;
    if (this.spellShieldT > 0) {
      dmg = Math.round(dmg * 0.3);
      if (dmg <= 0) { this.invuln = 0.22; SC.Audio.play('barrier'); return false; }
    }
    var w = this.weaponDef();
    if (w.kind === 'shield' && this.attackT > 0) {
      dmg = Math.round(dmg * (1 - (w.block || 0.5)));
      if (dmg <= 0) { this.invuln = 0.28; SC.Audio.play('door'); return false; }
    }
    this.health -= dmg;
    this.invuln = 1.05;
    this.hurtT = 0.32;
    this.healT = 0;
    this.vx = (fromX < this.x + this.w / 2 ? 1 : -1) * 225;
    this.vy = -190;
    this.dashT = 0;
    this.flash = 0.14;
    SC.Audio.play('hurt');
    if (this.health <= 0) {
      this.health = 0;
      this.dead = true;
      this.deathT = 0;
      SC.Audio.play('die');
    }
    return true;
  };

  Player.prototype.update = function (dt, game) {
    this.game = game;
    this.updateTimers(dt);
    this.anim += dt;
    if (this.attackT > 0) this.attackT -= dt;
    if (this.attackCd > 0) this.attackCd -= dt;
    if (this.spellCd > 0) this.spellCd -= dt;
    if (this.dashCd > 0) this.dashCd -= dt;
    if (this.coyote > 0) this.coyote -= dt;
    if (this.buffer > 0) this.buffer -= dt;
    if (this.wallLock > 0) this.wallLock -= dt;
    if (this.wallSlide > 0) this.wallSlide -= dt;
    if (this.hurtT > 0) this.hurtT -= dt;
    if (this.parryT > 0) this.parryT -= dt;
    if (this.parryCd > 0) this.parryCd -= dt;
    if (this.parrySuccessT > 0) this.parrySuccessT -= dt;
    if (this.spellShieldT > 0) this.spellShieldT -= dt;
    if (this.comboT > 0) {
      this.comboT -= dt;
      if (this.comboT <= 0) { this.combo = 0; this.heavy = false; }
    }

    if (this.dead) { this.deathT += dt; this.vy = Math.min(this.vy + P.GRAV * dt, P.MAX_FALL); SC.Physics.move(this, game.room, dt); return; }
    if (this.sitting || this.inDialog) {
      this.vx = SC.approach(this.vx, 0, 1200 * dt);
      this.vy = Math.min(this.vy + P.GRAV * dt, P.MAX_FALL);
      SC.Physics.move(this, game.room, dt);
      return;
    }

    var I = SC.Input;
    var room = game.room;
    var wasGround = this.onGround;
    if (this.onGround) { this.coyote = P.COYOTE; this.jumps = 0; this.lastGroundY = this.y; }

    if (I.justPressed('jump')) this.buffer = P.BUFFER;

    var move = (I.isDown('right') ? 1 : 0) - (I.isDown('left') ? 1 : 0);
    if (this.dashT > 0) {
      this.dashT -= dt;
      this.vx = this.dashDir * P.DASH_SPEED;
      this.vy = 0;
      if (Math.floor(this.anim * 40) % 2 === 0) game.burst(this.x + 11, this.y + 18, SC.PAL.pale, 1, 20);
    } else if (this.wallLock > 0) {
      this.vx = this.wallDir * 250;
    } else if (this.hurtT > 0) {
      this.vx = SC.approach(this.vx, 0, 200 * dt);
    } else {
      var accel = this.onGround ? P.ACCEL : P.AIR_ACCEL;
      var target = move * P.RUN;
      if (move === 0) this.vx = SC.approach(this.vx, 0, (this.onGround ? P.FRICTION : 350) * dt);
      else {
        this.vx = SC.approach(this.vx, target, accel * dt);
        if (this.attackT > 0 && this.attackKind === 'side') this.vx *= 0.86;
      }
      if (move !== 0 && this.attackT <= 0 && this.dashT <= 0) this.dir = move;
    }

    this.wallSlide = 0;
    if (!this.onGround && this.wallLock <= 0) {
      if ((this.onWall === 1 && I.isDown('right')) || (this.onWall === -1 && I.isDown('left'))) {
        this.wallSlide = 1;
        this.wallDir = -this.onWall;
      }
    }

    if (this.buffer > 0) {
      if (this.onGround || this.coyote > 0) {
        this.vy = P.JUMP;
        this.jumps = 1;
        this.buffer = 0; this.coyote = 0;
        this.onGround = false;
        SC.Audio.play('jump');
        game.burst(this.x + 11, this.y + this.h, SC.PAL.ash, 4, 60);
      } else if (this.wallSlide > 0 && this.abilities.walljump) {
        this.vy = P.JUMP;
        this.vx = this.wallDir * 255;
        this.dir = this.wallDir;
        this.wallLock = 0.16;
        this.jumps = 1;
        this.buffer = 0;
        SC.Audio.play('double');
      } else if (this.abilities.doublejump && this.jumps < 2) {
        this.vy = P.JUMP2;
        this.jumps = 2;
        this.buffer = 0;
        SC.Audio.play('double');
        game.burst(this.x + 11, this.y + this.h / 2, SC.PAL.pale, 9, 90);
      }
    }
    if (I.justReleased('jump') && this.vy < -130) this.vy *= 0.52;

    if (I.justPressed('dash') && this.abilities.dash && this.dashCd <= 0 && this.dashT <= 0 && this.wallLock <= 0) {
      this.dashT = P.DASH_TIME;
      this.dashCd = this.hasCharm('swift') ? P.DASH_CD * 0.55 : P.DASH_CD;
      this.dashDir = move !== 0 ? move : this.dir;
      this.dir = this.dashDir;
      this.invuln = Math.max(this.invuln, 0.22);
      SC.Audio.play('dash');
      game.burst(this.x + 11, this.y + 17, SC.PAL.pale, 8, 110);
    }

    if (I.justPressed('weapon')) {
      if (this.cycleWeapon()) {
        SC.Audio.play('menu');
        game.toastMessage(this.weaponDef().name, 1.4);
      }
    }

    if (I.justPressed('spellcycle')) {
      if (this.cycleSpell(I.isDown('left') ? -1 : 1)) {
        SC.Audio.play('menu');
        game.toastMessage(this.spellDef().name, 1.4);
      }
    }

    if (I.justPressed('parry') && this.parryCd <= 0 && this.dashT <= 0 && !this.sitting && !this.inDialog) {
      this.parryT = 0.22;
      this.parryCd = 0.52;
      this.parryDir = this.dir;
      this.parrySuccessT = 0;
      SC.Audio.play('parry');
      game.burst(this.x + 11 + this.dir * 14, this.y + 15, SC.PAL.pale, 6, 80);
    }

    if (I.justPressed('attack') && this.attackCd <= 0 && this.dashT <= 0) {
      var w = this.weaponDef();
      this.combo = this.comboT > 0 ? this.combo + 1 : 1;
      this.comboT = 0.9;
      this.heavy = this.combo % 3 === 0;
      var swingTime = (w.speed || P.ATTACK_TIME) * (this.heavy ? 1.25 : 1);
      this.attackT = swingTime;
      this.attackWindow = swingTime;
      this.attackCd = swingTime + 0.06 + (this.heavy ? 0.1 : 0);
      if (this.heavy) game.shake(2);
      this.attackHits = [];
      this.attackKind = I.isDown('down') ? 'down' : I.isDown('up') ? 'up' : 'side';
      if (this.attackKind === 'down' && !this.onGround) this.vy = Math.max(this.vy, 200);
      if (w.kind === 'projectile' || w.kind === 'magic') {
        if (!w.cost || this.soul >= w.cost) {
          if (w.cost) this.soul -= w.cost;
          var count = w.radial || w.fan || 1;
          for (var fi = 0; fi < count; fi++) {
            var spread = count > 1 ? (fi - (count - 1) / 2) * 0.28 : 0;
            var ang = w.radial ? (fi / count) * Math.PI * 2 : (this.dir > 0 ? spread : Math.PI + spread);
            var speed = w.pspeed || 420;
            game.spawnProjectile({
              x: this.x + this.w / 2 + this.dir * 12, y: this.y + 12,
              vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
              dmg: w.dmg + this.nail - 1, type: 'nail', owner: 'player',
              life: w.radial ? 1.1 : 1.6, w: 16, h: 14,
              pierce: w.pierce || 0, homing: w.homing || 0,
              color: w.color
            });
          }
          SC.Audio.play(w.kind === 'magic' ? 'spell' : 'swing');
        } else game.toastMessage('Alma insuficiente.', 1.4);
      } else SC.Audio.play('swing');
    }

    if (I.justPressed('spell') && this.spellCd <= 0 && this.dashT <= 0) {
      game.castSpell(this);
    }

    if (I.justPressed('heal') && this.soul >= P.HEAL_COST && this.health < this.healthCap() && this.healT <= 0 && this.onGround) {
      this.soul -= P.HEAL_COST;
      this.healT = 0.42;
      game.healPending = 0.3;
      SC.Audio.play('heal');
    }
    if (this.healT > 0) this.healT -= dt;

    var g = P.GRAV;
    if (this.wallSlide > 0 && this.vy > 0 && !this.abilities.walljump) g = 260;
    else if (this.wallSlide > 0 && this.vy > 0) g = 420;
    if (!I.isDown('jump') && this.vy < 0) g += 900;
    this.vy = Math.min(this.vy + g * dt, P.MAX_FALL);

    var prevX = this.x, prevY = this.y;
    SC.Physics.move(this, room, dt);
    if (!this.onGround && wasGround && this.vy >= 0) this.coyote = P.COYOTE;
    if (this.y > room.h * SC.TILE + 80) this.damage(99, this.x);

    var window = this.attackWindow || P.ATTACK_TIME;
    if (this.attackT > window * 0.45 && this.attackT < window * 0.92) {
      game.checkPlayerAttack(this);
    }
    if (this.thornsReady) {
      this.thornsReady = false;
      game.thornsBurst(this);
    }
    this.prevX = prevX; this.prevY = prevY;
  };

  Player.prototype.draw = function (ctx, camera) {
    var x = Math.round(this.x - camera.x), y = Math.round(this.y - camera.y);
    if (this.invuln > 0 && Math.floor(this.age * 34) % 2 === 0 && !this.dead) return;
    ctx.save();
    ctx.translate(x + this.w / 2, y + this.h / 2);
    ctx.scale(this.dir, 1);
    var bob = this.onGround && Math.abs(this.vx) > 20 ? Math.sin(this.anim * 13) * 1.6 : 0;
    var body = this.flash > 0 ? '#ffffff' : '#101520';
    var cloak = this.flash > 0 ? '#ffffff' : '#303b47';
    ctx.fillStyle = SC.shade('#7ad6d0', 0.10);
    ctx.beginPath(); ctx.ellipse(0, 4, 20, 26, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.moveTo(-10 + bob, 14); ctx.quadraticCurveTo(-13, -6, -7, -13);
    ctx.lineTo(7, -13); ctx.quadraticCurveTo(13, -5, 10 + bob, 14);
    ctx.quadraticCurveTo(0, 18 + bob, -10 + bob, 14);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, -11, 9, 8, 0, 0, 6.283); ctx.fill();
    ctx.strokeStyle = body; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-7, -16); ctx.lineTo(-10, -24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(7, -16); ctx.lineTo(10, -24); ctx.stroke();
    if (this.healT > 0) {
      ctx.fillStyle = SC.shade(SC.PAL.pale, 0.55);
      ctx.shadowColor = SC.PAL.pale; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.arc(0, -4, 18, 0, 6.283); ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.fillStyle = this.hurtT > 0 ? '#ff8d81' : '#d8e6dc';
    ctx.fillRect(2, -13, 3, 3);
    ctx.fillRect(-5, -13, 3, 3);
    if (this.attackT > 0) {
      var k = this.attackT / P.ATTACK_TIME;
      var swing = Math.sin(k * Math.PI);
      ctx.strokeStyle = this.weaponDef().color || '#e6e0cc'; ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (this.attackKind === 'up') { ctx.moveTo(0, -18); ctx.lineTo(0, -18 - 28 * swing); }
      else if (this.attackKind === 'down') { ctx.moveTo(0, 12); ctx.lineTo(0, 12 + 28 * swing); }
      else { ctx.moveTo(6, -2); ctx.lineTo(8 + 30 * swing, -12 + 16 * swing); }
      ctx.stroke();
    }
    if (this.dashT > 0) {
      ctx.strokeStyle = SC.shade(SC.PAL.pale, 0.6); ctx.lineWidth = 2;
      for (var i = 1; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(-i * 12 - 6, -8 + i * 2); ctx.lineTo(-i * 12 - 6, 12 - i * 2); ctx.stroke();
      }
    }
    if (this.spellShieldT > 0) {
      ctx.strokeStyle = SC.shade('#8b6fc4', 0.45 + Math.sin(this.anim * 8) * 0.12);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 30 + Math.sin(this.anim * 5) * 2, 0, 6.283); ctx.stroke();
    }
    if (this.parryT > 0) {
      ctx.strokeStyle = SC.PAL.pale; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(this.dir * 18, -1, 16, -1.1, 1.1); ctx.stroke();
      ctx.strokeStyle = SC.shade(SC.PAL.gold, 0.45); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(this.dir * 18, -1, 22, -1.3, 1.3); ctx.stroke();
    }
    if (this.parrySuccessT > 0) {
      ctx.strokeStyle = SC.shade(SC.PAL.gold, this.parrySuccessT * 2.4);
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 24 + (0.3 - this.parrySuccessT) * 70, 0, 6.283); ctx.stroke();
    }
    if (this.heavy && this.attackT > 0) {
      ctx.strokeStyle = SC.shade(SC.PAL.gold, 0.5); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, 0, 25, 0, 6.283); ctx.stroke();
    }
    ctx.restore();
  };

  SC.Player = Player;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
