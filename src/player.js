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
    this.ownedMasks = []; this.mask = ''; this.maskCount = 0; this.velaUsed = false;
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
    this.dashDirY = 0;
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
    var mult = (this.hasCharm('glutton') ? 1.7 : 1) * (SC.Masks ? SC.Masks.soulMult(this) : 1);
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
    if (SC.Masks) SC.Masks.lastCandle(this, dmg, this.game);
    this.health -= dmg;
    this.invuln = 1.05;
    this.hurtT = 0.32;
    this.hitBlinkT = 1.05;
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
      this.vy = this.dashDirY * P.DASH_SPEED;
      if (Math.floor(this.anim * 40) % 2 === 0) game.burst(this.x + 11, this.y + 18, SC.PAL.pale, 1, 20);
    } else if (this.wallLock > 0) {
      this.vx = this.wallDir * 250;
    } else if (this.hurtT > 0) {
      this.vx = SC.approach(this.vx, 0, 200 * dt);
    } else {
      var accel = this.onGround ? P.ACCEL : P.AIR_ACCEL;
      var target = move * P.RUN;
      if (move !== 0 && this.vx * move < 0) accel *= 1.8;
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

    // Elemental wind rooms push the body without stealing control.
    if (game.windX && this.dashT <= 0 && this.wallLock <= 0) {
      this.vx += game.windX * dt * (this.onGround ? 0.16 : 0.28);
      this.vx = SC.clamp(this.vx, -P.RUN * 1.4, P.RUN * 1.4);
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
      } else if ((this.abilities.doublejump || (SC.Masks && SC.Masks.extraJumps(this))) && this.jumps < 2 + (SC.Masks ? SC.Masks.extraJumps(this) : 0)) {
        this.vy = P.JUMP2;
        this.jumps = Math.max(2, this.jumps + 1);
        this.buffer = 0;
        SC.Audio.play('double');
        game.burst(this.x + 11, this.y + this.h / 2, SC.PAL.pale, 9, 90);
      }
    }
    if (I.justReleased('jump') && this.vy < -130) this.vy *= 0.52;

    if (I.justPressed('dash') && this.abilities.dash && this.dashCd <= 0 && this.dashT <= 0 && this.wallLock <= 0) {
      var vmove = (I.isDown('down') ? 1 : 0) - (I.isDown('up') ? 1 : 0);
      var ddx = move !== 0 ? move : (vmove !== 0 ? 0 : this.dir);
      var ddy = vmove;
      var dlen = Math.hypot(ddx, ddy) || 1;
      this.dashDir = ddx / dlen;
      this.dashDirY = ddy / dlen;
      if (ddx !== 0) this.dir = SC.sign(ddx);
      this.dashT = P.DASH_TIME;
      this.dashCd = (this.hasCharm('swift') ? P.DASH_CD * 0.55 : P.DASH_CD) * (SC.Masks ? SC.Masks.dashCdMult(this) : 1);
      this.invuln = Math.max(this.invuln, 0.22 + (SC.Masks ? SC.Masks.dashInvuln(this) : 0));
      if (SC.Masks) SC.Masks.onDash(this, game);
      SC.Audio.play('dash');
      game.burst(this.x + 11, this.y + 17, SC.PAL.pale, 8, 110);
    }

    if (I.justPressed('weapon')) {
      if (this.cycleWeapon()) {
        SC.Audio.play('menu');
        game.toastMessage(this.weaponDef().name, 1.4);
      }
    }

    if (I.justPressed('mask') && SC.Masks && SC.Masks.cycle(this, I.isDown('left') ? -1 : 1)) {
      SC.Audio.play('menu');
      game.toastMessage(this.mask ? SC.Masks.byId[this.mask].name : 'Sin máscara', 1.4);
    }

    if (I.justPressed('spellcycle')) {
      if (this.cycleSpell(I.isDown('left') ? -1 : 1)) {
        SC.Audio.play('menu');
        game.toastMessage(this.spellDef().name, 1.4);
      }
    }

    if (I.justPressed('parry') && this.parryCd <= 0 && this.dashT <= 0 && !this.sitting && !this.inDialog) {
      this.parryT = 0.22 + (SC.Masks ? SC.Masks.parryExtra(this) : 0);
      this.parryCd = 0.52 * (SC.Masks ? SC.Masks.parryCdMult(this) : 1);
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
      var swingTime = (w.speed || P.ATTACK_TIME) * (this.heavy ? 1.25 : 1) * (SC.Masks ? SC.Masks.swingMult(this) : 1);
      this.attackT = swingTime;
      this.attackWindow = swingTime;
      this.attackCd = swingTime + 0.06 + (this.heavy ? 0.1 : 0);
      if (this.heavy) game.shake(2);
      this.attackHits = [];
      this.attackKind = I.isDown('down') ? 'down' : I.isDown('up') ? 'up' : 'side';
      if (SC.Masks) SC.Masks.onSwing(this, game);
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
    var inWater = false;
    if (room.water && room.water.length) {
      for (var wi = 0; wi < room.water.length; wi++) {
        if (SC.overlap(this, room.water[wi])) { inWater = true; break; }
      }
    }
    if (inWater) {
      g *= 0.52;
      this.vy = Math.min(this.vy, 235);
      if (Math.floor(this.anim * 14) % 4 === 0) game.burst(this.x + 11, this.y + 12, '#9fe6f0', 1, 18);
    }
    if (this.wallSlide > 0 && this.vy > 0 && !this.abilities.walljump) g = 260;
    else if (this.wallSlide > 0 && this.vy > 0) g = 420;
    if (!I.isDown('jump') && this.vy < 0) g += 900;
    else if (I.isDown('jump') && this.vy < 0) g *= 0.84;
    if (!this.onGround && Math.abs(this.vy) < 95) g *= 0.72;
    var glide = SC.Masks && SC.Masks.gliding(this, I);
    if (glide) g *= 0.12;
    this.vy = Math.min(this.vy + g * dt, glide ? 85 : P.MAX_FALL);

    var prevX = this.x, prevY = this.y;
    var impactVy = this.vy;
    SC.Physics.move(this, room, dt);
    if (SC.Masks) SC.Masks.tick(this, dt, game, I);
    if (!this.onGround && wasGround && this.vy >= 0) this.coyote = P.COYOTE;
    if (this.onGround && !wasGround && impactVy > 240) {
      game.burst(this.x + 11, this.y + this.h, SC.PAL.ash, 5 + Math.min(6, Math.floor(impactVy / 100)), 70);
      game.shake(Math.min(4, impactVy / 180));
      SC.Audio.play('land');
    }
    if (this.onGround && Math.abs(this.vx) > 120 && !this.sitting) {
      this.stepT = (this.stepT || 0) + dt;
      if (this.stepT > 0.17) {
        this.stepT = 0;
        game.burst(this.x + 11 - this.dir * 5, this.y + this.h, SC.PAL.ash, 1, 26);
        SC.Audio.play('step');
      }
    } else this.stepT = 0;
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

    var t = this.anim;
    var speed = Math.abs(this.vx);
    var running = this.onGround && speed > 24;
    var cycle = t * (5 + Math.min(1, speed / P.RUN) * 12);
    var airborne = !this.onGround;
    var rising = airborne && this.vy < 0;
    var falling = airborne && this.vy >= 0;
    var dashing = this.dashT > 0;
    var hurt = this.hurtT > 0;
    var flash = this.flash > 0;

    var body = flash ? '#ffffff' : '#0d121a';
    var cloak = flash ? '#ffffff' : '#36424f';
    var cloakDark = flash ? '#e9e9e9' : '#232c36';
    var trim = flash ? '#ffffff' : '#617383';
    var eye = hurt ? '#ff8d81' : '#d8e6dc';
    var weapon = this.weaponDef();
    var reach = weapon.reach + (this.hasCharm('longnail') ? 10 : 0);

    ctx.save();
    ctx.translate(x + this.w / 2, y + this.h / 2);
    ctx.scale(this.dir, 1);

    // Soft soul aura.
    ctx.fillStyle = SC.shade('#7ad6d0', 0.055);
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 26, 0, 0, 6.283); ctx.fill();
    if (this.onGround && !dashing) {
      ctx.fillStyle = 'rgba(0,0,0,0.30)';
      ctx.beginPath(); ctx.ellipse(0, 16.5, 11, 3, 0, 0, 6.283); ctx.fill();
    }

    function limb(ax, ay, bx, by, cx, cy, color, width, cap) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(bx, by, cx, cy);
      ctx.stroke();
      if (cap) {
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.ellipse(cx, cy, cap, 2.4, 0, 0, 6.283); ctx.fill();
      }
    }

    // Resolve the pose from movement state.
    var bob = running ? Math.abs(Math.sin(cycle)) * 0.9 : Math.sin(t * 2.1) * 0.5;
    var hipY = 6 + bob;
    var backFootX, backFootY, frontFootX, frontFootY;
    var backKneeX, backKneeY, frontKneeX, frontKneeY;
    if (dashing) {
      backFootX = -7; backFootY = 8; frontFootX = 5; frontFootY = 10;
      backKneeX = -4; backKneeY = 8; frontKneeX = 3; frontKneeY = 8;
    } else if (rising) {
      backFootX = -5; backFootY = 11; frontFootX = 7; frontFootY = 7;
      backKneeX = -3; backKneeY = 9; frontKneeX = 5; frontKneeY = 6;
    } else if (falling) {
      backFootX = -6; backFootY = 15; frontFootX = 6; frontFootY = 14;
      backKneeX = -3; backKneeY = 10; frontKneeX = 4; frontKneeY = 10;
    } else if (running) {
      var swingA = Math.sin(cycle), swingB = Math.sin(cycle + Math.PI);
      backFootX = -3 + swingA * 6; backFootY = 16 - Math.max(0, swingA) * 5;
      frontFootX = 3 + swingB * 6; frontFootY = 16 - Math.max(0, swingB) * 5;
      backKneeX = -2 + swingA * 3; backKneeY = 10 - Math.max(0, swingA) * 2;
      frontKneeX = 2 + swingB * 3; frontKneeY = 10 - Math.max(0, swingB) * 2;
    } else {
      backFootX = -4; backFootY = 16; frontFootX = 4; frontFootY = 16;
      backKneeX = -3; backKneeY = 11; frontKneeX = 3; frontKneeY = 11;
    }

    // Back arm and back leg, behind the cloak.
    var backSwing = running ? Math.sin(cycle + Math.PI) : Math.sin(t * 2.1) * 0.4;
    limb(-3, -6, -5 + backSwing * 2, 0, -3 + backSwing * 4, 4, cloakDark, 4, 2.3);
    limb(-2, hipY, backKneeX, backKneeY, backFootX, backFootY, cloakDark, 4.6, 3);

    // Cloak.
    var hem = rising ? 4 : falling ? -1 : 0;
    var flutter = running ? Math.sin(cycle - 0.7) * 2.2 : Math.sin(t * 2.1) * 0.9;
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.moveTo(-8, -7 + bob * 0.3);
    ctx.quadraticCurveTo(-11, 2, -9 + flutter, 12 + hem);
    ctx.quadraticCurveTo(-5, 14 + hem, -2, 11 + hem);
    ctx.quadraticCurveTo(1, 14 + hem, 4, 11 + hem);
    ctx.quadraticCurveTo(8 + flutter * 0.4, 13 + hem, 9, 3);
    ctx.quadraticCurveTo(10, -5, 6, -7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = cloakDark;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.strokeStyle = SC.shade(trim, 0.30);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-1, -6);
    ctx.quadraticCurveTo(-3, 2, -2, 11 + hem);
    ctx.stroke();

    // Front leg.
    limb(2, hipY, frontKneeX, frontKneeY, frontFootX, frontFootY, cloak, 5.2, 3.2);

    // Torso wedge above the cloak.
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-6, -7);
    ctx.lineTo(6, -7);
    ctx.lineTo(4, 2);
    ctx.lineTo(-4, 2);
    ctx.closePath();
    ctx.fill();

    // Head and mask.
    var headBob = running ? Math.abs(Math.sin(cycle)) * 1.1 : Math.sin(t * 2.2) * 0.5;
    var hy = -12 + headBob - (rising ? 0.8 : 0);
    ctx.save();
    ctx.translate(0, hy);
    ctx.fillStyle = body;
    // Horns.
    ctx.beginPath();
    ctx.moveTo(-6, -5);
    ctx.quadraticCurveTo(-11, -13, -13, -17);
    ctx.quadraticCurveTo(-7, -12, -2, -8);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(6, -5);
    ctx.quadraticCurveTo(10, -14, 8, -19);
    ctx.quadraticCurveTo(5, -12, 1, -8);
    ctx.closePath(); ctx.fill();
    // Mask.
    ctx.beginPath();
    ctx.moveTo(-7, -6);
    ctx.lineTo(-8, 2);
    ctx.lineTo(-4, 7);
    ctx.lineTo(4, 7);
    ctx.lineTo(8, 2);
    ctx.lineTo(7, -6);
    ctx.lineTo(0, -9);
    ctx.closePath();
    ctx.fillStyle = body;
    ctx.fill();
    ctx.strokeStyle = SC.shade(trim, 0.55);
    ctx.lineWidth = 1;
    ctx.stroke();
    // Eyes.
    ctx.fillStyle = eye;
    ctx.shadowColor = eye;
    ctx.shadowBlur = 7;
    ctx.beginPath(); ctx.ellipse(-3.5, -1, 2.5, 1.15, -0.18, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.ellipse(3.5, -1, 2.5, 1.15, 0.18, 0, 6.283); ctx.fill();
    ctx.shadowBlur = 0;
    // Mask seam.
    ctx.strokeStyle = SC.shade(trim, 0.32);
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 6); ctx.stroke();
    ctx.restore();

    // Front arm and weapon hand.
    var handX, handY, elbowX, elbowY;
    var attacking = this.attackT > 0;
    if (attacking && this.attackKind === 'side') {
      handX = 9; handY = -3; elbowX = 6; elbowY = -5;
    } else if (attacking && this.attackKind === 'up') {
      handX = 4; handY = -12; elbowX = 4; elbowY = -8;
    } else if (attacking && this.attackKind === 'down') {
      handX = 5; handY = 4; elbowX = 4; elbowY = 0;
    } else if (dashing) {
      handX = 8; handY = 3; elbowX = 5; elbowY = 0;
    } else if (rising) {
      handX = 5; handY = -9; elbowX = 5; elbowY = -9;
    } else if (running) {
      var armSwing = Math.sin(cycle + Math.PI);
      handX = 4 + armSwing * 5; handY = 2 + Math.abs(armSwing) * 2;
      elbowX = 4 + armSwing * 2.5; elbowY = -2;
    } else {
      handX = 5; handY = 4; elbowX = 4; elbowY = 0;
    }
    limb(3, -6, elbowX, elbowY, handX, handY, cloak, 4.2, 2.6);

    // Nail.
    if (attacking) {
      var window = this.attackWindow || P.ATTACK_TIME;
      var k = SC.clamp(1 - this.attackT / window, 0, 1);
      var ang;
      if (this.attackKind === 'up') ang = -Math.PI / 2 + (k - 0.5) * 0.9;
      else if (this.attackKind === 'down') ang = Math.PI / 2 + (k - 0.5) * 0.9;
      else ang = -1.05 + k * 2.15;
      var bx = handX, by = handY;
      var tipX = bx + Math.cos(ang) * reach;
      var tipY = by + Math.sin(ang) * reach;
      ctx.lineCap = 'round';
      ctx.strokeStyle = SC.shade(weapon.color || '#e6e0cc', 0.18);
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tipX, tipY); ctx.stroke();
      ctx.strokeStyle = weapon.color || '#e6e0cc';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tipX, tipY); ctx.stroke();
      ctx.strokeStyle = '#f4efdd';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tipX, tipY); ctx.stroke();
      // Hilt.
      ctx.strokeStyle = '#8a7d6b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(bx - Math.cos(ang) * 4, by - Math.sin(ang) * 4);
      ctx.lineTo(bx + Math.cos(ang) * 2, by + Math.sin(ang) * 2);
      ctx.stroke();
    } else {
      // Sheathed nail on the hip.
      ctx.strokeStyle = SC.shade(weapon.color || '#e6e0cc', 0.42);
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-7, 7); ctx.lineTo(-1, 12); ctx.stroke();
    }

    // Dash streaks.
    if (dashing) {
      ctx.strokeStyle = SC.shade(SC.PAL.pale, 0.55);
      ctx.lineWidth = 2;
      for (var di = 1; di <= 3; di++) {
        ctx.beginPath();
        ctx.moveTo(-di * 12 - 6, -8 + di * 2);
        ctx.lineTo(-di * 12 - 6, 12 - di * 2);
        ctx.stroke();
      }
    }

    // Heal aura.
    if (this.healT > 0) {
      ctx.fillStyle = SC.shade(SC.PAL.pale, 0.55);
      ctx.shadowColor = SC.PAL.pale; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.arc(0, -4, 18, 0, 6.283); ctx.fill();
      ctx.shadowBlur = 0;
    }
    // Spell shield.
    if (this.spellShieldT > 0) {
      ctx.strokeStyle = SC.shade('#8b6fc4', 0.45 + Math.sin(this.anim * 8) * 0.12);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 30 + Math.sin(this.anim * 5) * 2, 0, 6.283); ctx.stroke();
    }
    // Parry guard.
    if (this.parryT > 0) {
      ctx.strokeStyle = SC.PAL.pale; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(18, -1, 16, -1.1, 1.1); ctx.stroke();
      ctx.strokeStyle = SC.shade(SC.PAL.gold, 0.45); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(18, -1, 22, -1.3, 1.3); ctx.stroke();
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
