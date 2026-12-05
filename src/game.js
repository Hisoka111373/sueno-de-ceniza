(function (SC) {
  'use strict';

  var Ent = SC.Entities;
  var T = SC.TILE;
  var SAVE_KEY = 'sueno_de_ceniza_save_v1';
  var OPTIONS_KEY = 'sueno_de_ceniza_options_v1';

  function Game(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = SC.Audio;
    this.audio.init();
    this.mode = 'title';
    this.time = 0;
    this.last = 0;
    this.accum = 0;
    this.player = null;
    this.room = null;
    this.enemies = [];
    this.bosses = [];
    this.projectiles = [];
    this.pickups = [];
    this.particles = [];
    this.shade = null;
    this.activeBoss = null;
    this.camera = { x: 0, y: 0 };
    this.shakeT = 0; this.shakeAmp = 0;
    this.hitStop = 0;
    this.dialog = null;
    this.toast = ''; this.toastT = 0;
    this.prompt = '';
    this.promptAction = null;
    this.lockT = 0;
    this.healPending = 0;
    this.sitTimer = 0;
    this.deathFade = 0;
    this.deathWait = 0;
    this.endingT = 0;
    this.endingFinal = false;
    this.endingDawn = false;
    this.endingNightmare = false;
    this.windX = 0;
    this.weatherT = 2.4;
    this.cine = null;
    this.slot = 1;
    this.options = this.loadOptions();
    this.saveOptions();
    this.optionsIndex = 0;
    this.save = this.blankSave();
    this.ui = { index: 0, tab: 0, charmIndex: 0, shopIndex: 0, weaponIndex: 0, loreIndex: 0, slot: 0 };
    this.fromTitle = false;
    this.titleOptions = [];
    this.shopItems = [];
    this.shopPage = 0;
    this.updateTitleOptions();
    this.bindLoop();
  }

  Game.prototype.blankSave = function () {
    return {
      version: 1, room: 'santuario', x: 4 * T, y: 20 * T,
      health: 6, maxHealth: 6, soul: 0, maxSoul: 100,
      geo: 0, nail: 1,
      ownedWeapons: ['una'], weapon: 'una',
      ownedSpells: ['espiritu'], spell: 'espiritu',
      abilities: { dash: false, walljump: false, doublejump: false },
      ownedCharms: [], equipped: [], notches: 3,
      bench: { room: 'santuario', x: 6 * T, y: 20 * T },
      discovered: { santuario: true }, defeated: {}, collected: {}, shopBought: {},
      seenRooms: {}, bossSeen: {},
      loreFound: {}, secretsFound: {}, shade: null, playTime: 0
    };
  };

  Game.prototype.saveKey = function (slot) {
    slot = slot || this.slot || 1;
    return slot === 1 ? SAVE_KEY : SAVE_KEY + '_s' + slot;
  };

  Game.prototype.hasSave = function (slot) {
    try { return !!localStorage.getItem(this.saveKey(slot)); } catch (e) { return false; }
  };

  Game.prototype.eraseSave = function (slot) {
    try { localStorage.removeItem(this.saveKey(slot)); } catch (e) { /* sin almacenamiento */ }
  };

  Game.prototype.loadOptions = function () {
    var defaults = { music: 1, sfx: 1, screenshake: true, difficulty: 'normal', hints: true };
    try {
      var raw = localStorage.getItem(OPTIONS_KEY);
      if (!raw) return defaults;
      var o = JSON.parse(raw);
      for (var k in defaults) if (o[k] !== undefined) defaults[k] = o[k];
    } catch (e) { /* sin almacenamiento */ }
    return defaults;
  };

  Game.prototype.saveOptions = function () {
    SC.DIFFICULTY_MULT = { facil: 0.55, normal: 1, dificil: 1.5 }[this.options.difficulty] || 1;
    SC.Audio.setLevels(this.options.music, this.options.sfx);
    try { localStorage.setItem(OPTIONS_KEY, JSON.stringify(this.options)); } catch (e) { /* sin almacenamiento */ }
  };

  Game.prototype.saveGame = function () {
    if (!this.player || !this.room) return;
    var p = this.player;
    this.save.room = this.room.id;
    this.save.x = p.x; this.save.y = p.y;
    this.save.health = p.health; this.save.maxHealth = p.maxHealth;
    this.save.soul = p.soul; this.save.maxSoul = p.maxSoul;
    this.save.geo = p.geo; this.save.nail = p.nail;
    this.save.ownedWeapons = p.ownedWeapons.slice();
    this.save.weapon = p.weapon;
    this.save.ownedSpells = p.ownedSpells.slice();
    this.save.spell = p.spell;
    this.save.abilities = SC.deepCopy(p.abilities);
    this.save.ownedCharms = p.ownedCharms.slice();
    this.save.equipped = p.equipped.slice();
    this.save.notches = p.notches;
    if (this.shade && !this.shade.dead) {
      this.save.shade = { room: this.shade.room, x: this.shade.x, y: this.shade.y, geo: this.shade.geo };
    } else this.save.shade = null;
    try { localStorage.setItem(this.saveKey(), JSON.stringify(this.save)); } catch (e) { /* sin almacenamiento */ }
  };

  Game.prototype.loadSave = function (slot) {
    try {
      var raw = localStorage.getItem(this.saveKey(slot));
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || s.version !== 1) return null;
      return s;
    } catch (e) { return null; }
  };

  Game.prototype.updateTitleOptions = function () {
    var opts = [];
    if (this.hasSave(this.slot)) opts.push({ label: 'CONTINUAR', act: 'continue' });
    opts.push({ label: 'NUEVA PARTIDA', act: 'new' });
    opts.push({ label: 'PARTIDAS (3 ranuras)', act: 'slots' });
    opts.push({ label: 'OPCIONES', act: 'options' });
    opts.push({ label: 'HISTORIA Y LORE', act: 'codex' });
    opts.push({ label: 'CONTROLES', act: 'help' });
    this.titleOptions = opts;
    this.ui.index = SC.clamp(this.ui.index, 0, opts.length - 1);
  };

  Game.prototype.start = function (fresh, slot) {
    if (slot) this.slot = slot;
    var s = fresh ? this.blankSave() : this.loadSave(this.slot);
    if (!s) s = this.blankSave();
    this.save = s;
    if (!this.save.loreFound) this.save.loreFound = {};
    if (!this.save.secretsFound) this.save.secretsFound = {};
    this.player = new SC.Player(s.x, s.y);
    var p = this.player;
    p.maxSoul = s.maxSoul || 100; p.soul = s.soul || 0;
    p.geo = s.geo || 0; p.nail = s.nail || 1;
    p.ownedWeapons = (s.ownedWeapons || ['una']).slice();
    if (p.ownedWeapons.indexOf('una') < 0) p.ownedWeapons.unshift('una');
    if (!p.selectWeapon(s.weapon || p.ownedWeapons[0])) p.selectWeapon('una');
    p.weaponIndex = p.ownedWeapons.indexOf(p.weapon);
    p.ownedSpells = (s.ownedSpells || ['espiritu']).slice();
    if (p.ownedSpells.indexOf('espiritu') < 0) p.ownedSpells.unshift('espiritu');
    if (!p.selectSpell(s.spell || p.ownedSpells[0])) p.selectSpell('espiritu');
    p.spellIndex = p.ownedSpells.indexOf(p.spell);
    p.abilities = SC.deepCopy(s.abilities || p.abilities);
    p.ownedCharms = (s.ownedCharms || []).slice();
    p.equipped = (s.equipped || []).slice();
    p.notches = s.notches || 3;
    p.maxHealth = Math.max(1, (s.maxHealth || 6) - (p.hasCharm('heart') ? 1 : 0));
    p.health = SC.clamp(s.health || p.healthCap(), 1, p.healthCap());
    this.enterRoom(s.room || 'santuario', { x: s.x, y: s.y }, true);
    if (s.shade && s.shade.room === this.room.id) {
      this.shade = new Ent.Shade({ x: s.shade.x, y: s.shade.y, geo: s.shade.geo });
      this.shade.room = this.room.id;
    }
    this.mode = 'play';
    this.fromTitle = false;
    this.deathFade = 0;
    this.endingT = 0;
    this.endingFinal = false;
    this.endingDawn = false;
    this.endingNightmare = false;
    this.toastMessage(fresh ? 'El sueño comienza. Busca el banco y siéntate.' : 'Bienvenido de nuevo.');
    if (fresh && SC.Cinematic) SC.Cinematic.play(this, 'intro', { fresh: true });
  };

  Game.prototype.unlockRoomLore = function (room) {
    if (!this.save.loreFound) this.save.loreFound = {};
    var found = null;
    for (var i = 0; i < room.lore.length; i++) {
      var id = room.lore[i];
      if (!this.save.loreFound[id] && SC.LORE[id]) {
        this.save.loreFound[id] = true;
        if (!found) found = SC.LORE[id].title;
      }
    }
    if (found && !this.fromTitle) this.toastMessage('Historia: ' + found, 2.8);
  };

  Game.prototype.enterRoom = function (id, spawn, quiet) {
    var room = SC.World.get(id) || SC.World.get('santuario');
    this.room = room;
    this.roomEnterT = this.time;
    this.save.discovered[id] = true;
    this.unlockRoomLore(room);
    this.enemies = [];
    this.bosses = [];
    this.projectiles = [];
    this.pickups = [];
    this.particles = [];
    this.activeBoss = null;
    this.shade = null;
    if (this.save.shade && this.save.shade.room === id) {
      this.shade = new Ent.Shade({ x: this.save.shade.x, y: this.save.shade.y, geo: this.save.shade.geo });
      this.shade.room = id;
    }
    for (var i = 0; i < room.enemies.length; i++) {
      var e = room.enemies[i];
      this.enemies.push(new Ent.Enemy({
        kind: e.type, x: e.x, y: e.y, dir: e.dir,
        elite: !!e.elite,
        w: e.type === 'spitter' || e.type === 'wisp' ? 24 :
          e.type === 'sentinel' ? 30 : e.type === 'brute' ? 36 :
          e.type === 'golem' ? 38 : e.type === 'serpent' ? 32 :
          e.type === 'knight' ? 34 : e.type === 'siren' ? 30 :
          e.type === 'thorn' ? 34 :
          e.type === 'priest' || e.type === 'weaver' ? 30 : 26,
        h: e.type === 'wisp' ? 22 : e.type === 'sentinel' ? 28 :
          e.type === 'brute' ? 30 : e.type === 'golem' ? 32 :
          e.type === 'serpent' ? 22 : e.type === 'knight' ? 30 :
          e.type === 'siren' ? 28 : e.type === 'thorn' ? 28 :
          e.type === 'priest' ? 34 : e.type === 'weaver' ? 26 : 22,
        hp: e.hp, damage: e.damage, soul: e.soul, geo: e.geo
      }));
    }
    this.roomEnemies = this.enemies.length;
    for (i = 0; i < room.bosses.length; i++) {
      var b = room.bosses[i];
      if (this.save.defeated[b.type]) continue;
      var arch = SC.BOSS_ARCHETYPES && SC.BOSS_ARCHETYPES[b.type];
      var boss = new Ent.Boss({
        kind: b.type, x: b.x, y: b.y,
        w: arch ? arch.w : b.type === 'guardian' ? 56 : 48,
        h: arch ? arch.h : b.type === 'guardian' ? 52 : 46,
        hp: arch ? arch.hp : b.type === 'guardian' ? 20 : b.type === 'warden' ? 26 : 38,
        def: arch || null
      });
      boss.baseY = boss.y;
      this.bosses.push(boss);
      this.activeBoss = boss;
    }
    if (this.activeBoss && !quiet && SC.Cinematic) {
      this.save.bossSeen = this.save.bossSeen || {};
      if (!this.save.bossSeen[this.activeBoss.kind]) {
        this.save.bossSeen[this.activeBoss.kind] = true;
        this.audio.play('boss');
        SC.Cinematic.play(this, 'boss', {
          name: this.activeBoss.def ? this.activeBoss.def.name : this.activeBoss.kind.toUpperCase(),
          element: this.activeBoss.def ? this.activeBoss.def.element : null
        });
      }
    }
    for (i = 0; i < room.pickups.length; i++) {
      var pk = room.pickups[i];
      if (this.save.collected[id + ':' + pk.x + ':' + pk.y]) continue;
      this.pickups.push(new Ent.Pickup(pk));
    }
    // Reset room mechanics so re-entering a room is deterministic.
    if (room.traps) {
      for (i = 0; i < room.traps.length; i++) {
        var tr = room.traps[i];
        tr.t = 0;
        tr.timer = tr.delay || tr.period * 0.5;
        tr.active = false;
      }
    }
    if (room.movers) {
      for (i = 0; i < room.movers.length; i++) {
        var mv = room.movers[i];
        mv.x = mv.baseX; mv.y = mv.baseY;
        mv.prevX = mv.x; mv.prevY = mv.y;
        mv.dx = 0; mv.dy = 0; mv.t = mv.phase || 0;
      }
    }
    if (spawn) {
      this.player.x = spawn.x; this.player.y = spawn.y;
      this.player.vx = 0; this.player.vy = 0;
      this.player.invuln = Math.max(this.player.invuln, 0.35);
    }
    this.player.dead = false;
    this.player.deathT = 0;
    this.camera.x = SC.clamp(this.player.x - SC.VIEW_W / 2, 0, Math.max(0, room.w * T - SC.VIEW_W));
    this.camera.y = SC.clamp(this.player.y - SC.VIEW_H / 2, 0, Math.max(0, room.h * T - SC.VIEW_H));
    this.audio.setZone(room.zone);
    this.weatherT = 2.4;
    this.windX = 0;
    this.exitCooldown = 0.45;
    if (!quiet) this.saveGame();
    if (!quiet && SC.Cinematic) {
      this.save.seenRooms = this.save.seenRooms || {};
      if (!this.save.seenRooms[id]) {
        this.save.seenRooms[id] = true;
        SC.Cinematic.play(this, 'zone', { name: room.name, zone: room.zone, element: room.element || null, climate: room.climate || null });
      }
    }
  };

  Game.prototype.toastMessage = function (msg, time) {
    this.toast = msg;
    this.toastT = time || 3.2;
  };

  Game.prototype.shake = function (amp) {
    if (this.options && this.options.screenshake === false) return;
    this.shakeAmp = Math.max(this.shakeAmp, amp); this.shakeT = 0.28;
  };

  Game.prototype.optionLabels = ['Música', 'Efectos', 'Sacudida', 'Dificultad', 'Pistas'];

  Game.prototype.optionValue = function (i) {
    var o = this.options;
    if (i === 0) return Math.round(o.music * 100) + '%';
    if (i === 1) return Math.round(o.sfx * 100) + '%';
    if (i === 2) return o.screenshake ? 'ACTIVADA' : 'DESACTIVADA';
    if (i === 3) return ({ facil: 'FÁCIL', normal: 'NORMAL', dificil: 'DIFÍCIL' })[o.difficulty] || 'NORMAL';
    return o.hints ? 'ACTIVADAS' : 'DESACTIVADAS';
  };

  Game.prototype.adjustOption = function (dir) {
    var i = this.optionsIndex;
    var o = this.options;
    if (i === 0) o.music = SC.clamp(Math.round((o.music + dir * 0.1) * 10) / 10, 0, 1);
    else if (i === 1) o.sfx = SC.clamp(Math.round((o.sfx + dir * 0.1) * 10) / 10, 0, 1);
    else if (i === 2) o.screenshake = !o.screenshake;
    else if (i === 3) {
      var levels = ['facil', 'normal', 'dificil'];
      o.difficulty = levels[(levels.indexOf(o.difficulty) + dir + levels.length) % levels.length];
    } else o.hints = !o.hints;
    this.saveOptions();
    this.audio.play('menu');
  };

  Game.prototype.burst = function (x, y, color, count, speed) {
    for (var i = 0; i < count; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = SC.rand(speed * 0.3, speed);
      this.particles.push(new Ent.Particle({
        x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        color: color, size: SC.rand(2, 4), life: SC.rand(0.25, 0.65), gravity: 220, drag: 0.04
      }));
    }
  };

  Game.prototype.spawnProjectile = function (o) { this.projectiles.push(new Ent.Projectile(o)); };
  Game.prototype.spawnEnemy = function (o) {
    var kw = o.kind === 'wisp' || o.kind === 'siren' ? 24 : o.kind === 'knight' || o.kind === 'thorn' ? 34 : 26;
    var kh = o.kind === 'siren' ? 28 : o.kind === 'knight' || o.kind === 'thorn' ? 30 : 22;
    this.enemies.push(new Ent.Enemy({
      kind: o.kind, x: o.x, y: o.y, w: kw, h: kh,
      hp: o.hp || 1, damage: o.damage || 1, soul: o.soul === undefined ? 1 : o.soul,
      geo: o.geo === undefined ? 5 : o.geo, elite: !!o.elite
    }));
  };

  Game.prototype.castSpell = function (p) {
    var sp = p.spellDef();
    if (!sp || p.soul < sp.cost) {
      this.toastMessage('Alma insuficiente.', 1.4);
      return false;
    }
    var empowered = p.soul >= 88;
    p.soul -= sp.cost;
    p.spellCd = empowered ? 0.32 : 0.46;
    var dmg = sp.dmg + p.nail - 1 + (empowered ? 1 : 0);
    if (empowered) {
      this.burst(p.x + 11, p.y + 17, SC.PAL.gold, 10, 90);
      this.shake(1.5);
    }
    var cx = p.x + p.w / 2 + p.dir * 12;
    var cy = p.y + 12;
    var i, a, en, bo, tx;
    if (sp.id === 'espiritu') {
      this.spawnProjectile({ x: cx, y: cy, vx: p.dir * 420, vy: 0, dmg: dmg, type: 'nail', owner: 'player', life: 1.8, w: 18, h: 16, pierce: empowered ? 2 : 1, color: sp.color });
      this.audio.play('spell');
    } else if (sp.id === 'llama') {
      for (i = -1; i <= 1; i++) {
        this.spawnProjectile({
          x: cx, y: cy + i * 5, vx: p.dir * (350 + i * 25), vy: i * 80,
          dmg: dmg, type: 'fire', owner: 'player', life: 1.5, w: 18, h: 18,
          gravity: 120, pierce: 1, explode: empowered ? 2.2 : 1.4, color: sp.color
        });
      }
      this.audio.play('fire');
    } else if (sp.id === 'rayo') {
      for (i = 0; i < this.enemies.length; i++) {
        en = this.enemies[i];
        tx = (en.x + en.w / 2 - cx) * p.dir;
        if (en.dead || tx < -30 || tx > 360 || Math.abs(en.y - p.y) > 110) continue;
        en.hurt(dmg, p.dir, 260);
        en.stun = Math.max(en.stun, 0.6);
        en.flash = 0.2;
        this.burst(en.x + 12, en.y + 10, sp.color, 9, 140);
      }
      for (i = 0; i < this.bosses.length; i++) {
        bo = this.bosses[i];
        tx = (bo.x + bo.w / 2 - cx) * p.dir;
        if (bo.dead || tx < -40 || tx > 380 || Math.abs(bo.y - p.y) > 130) continue;
        bo.hurt(dmg, p.dir, 60);
        bo.stun = Math.max(bo.stun, 0.45);
        bo.flash = 0.2;
        this.burst(bo.x + bo.w / 2, bo.y + 16, sp.color, 11, 150);
        if (bo.hp <= 0) this.bossDefeated(bo);
      }
      this.burst(cx, cy, sp.color, 16, 190);
      this.shake(5);
      this.audio.play('thunder');
    } else if (sp.id === 'escudo') {
      p.spellShieldT = empowered ? 4.2 : 3.4;
      for (i = 0; i < this.projectiles.length; i++) {
        var pr = this.projectiles[i];
        if (pr.dead || pr.owner !== 'enemy' || SC.dist(pr.x, pr.y, p.x + 11, p.y + 17) > 120) continue;
        pr.owner = 'player'; pr.vx *= -1.5; pr.vy *= -1;
        pr.color = sp.color; pr.dmg = Math.max(2, dmg); pr.life = 2.2;
      }
      this.audio.play('barrier');
    } else if (sp.id === 'parpadeo') {
      var dest = p.x;
      for (i = 0; i < 14; i++) {
        var testX = dest + p.dir * 10;
        var box = SC.aabb(testX, p.y, p.w, p.h);
        var blocked = false;
        for (var s = 0; s < this.room.solids.length; s++) {
          if (SC.overlap(box, this.room.solids[s])) { blocked = true; break; }
        }
        if (blocked) break;
        dest = testX;
      }
      this.burst(p.x + 11, p.y + 17, sp.color, 12, 120);
      p.x = SC.clamp(dest, 8, this.room.w * T - p.w - 8);
      p.invuln = Math.max(p.invuln, 0.5);
      this.burst(p.x + 11, p.y + 17, sp.color, 12, 120);
      this.audio.play('blink');
    } else if (sp.id === 'lluvia') {
      var shards = empowered ? 14 : 10;
      for (i = 0; i < shards; i++) {
        this.spawnProjectile({
          x: this.camera.x + SC.rand(40, SC.VIEW_W - 40), y: this.camera.y - SC.rand(0, 160),
          vx: SC.rand(-25, 25), vy: SC.rand(220, 300), dmg: dmg,
          type: 'magic', owner: 'player', life: 3.2, w: 12, h: 20,
          gravity: 170, color: sp.color
        });
      }
      this.audio.play('spell');
    } else if (sp.id === 'vendaval') {
      for (i = 0; i < this.enemies.length; i++) {
        en = this.enemies[i];
        if (en.dead || SC.dist(en.x, en.y, p.x, p.y) > 175) continue;
        en.hurt(dmg, SC.sign(en.x - p.x) || p.dir, 330);
        en.stun = Math.max(en.stun, 0.5);
      }
      for (i = 0; i < this.bosses.length; i++) {
        bo = this.bosses[i];
        if (!bo.dead && bo.intro <= 0 && SC.dist(bo.x, bo.y, p.x, p.y) < 195) bo.hurt(dmg, p.dir, 70);
      }
      p.vy = Math.min(p.vy, -170);
      this.burst(p.x + 11, p.y + 17, sp.color, 24, 210);
      this.audio.play('wind');
    } else if (sp.id === 'ancla') {
      for (i = 0; i < this.enemies.length; i++) {
        en = this.enemies[i];
        if (en.dead || SC.dist(en.x, en.y, p.x, p.y) > 195) continue;
        en.hurt(dmg, SC.sign(en.x - p.x) || p.dir, 90);
        en.stun = Math.max(en.stun, 1.3);
      }
      for (i = 0; i < this.bosses.length; i++) {
        bo = this.bosses[i];
        if (!bo.dead && bo.intro <= 0 && SC.dist(bo.x, bo.y, p.x, p.y) < 215) {
          bo.hurt(dmg, p.dir, 30);
          bo.stun = Math.max(bo.stun, 0.7);
        }
      }
      p.invuln = Math.max(p.invuln, 0.35);
      this.shake(7);
      this.burst(p.x + 11, p.y + 17, sp.color, 30, 160);
      this.audio.play('barrier');
    } else if (sp.id === 'meteoro') {
      var meteors = empowered ? 4 : 3;
      for (i = 0; i < meteors; i++) {
        this.spawnProjectile({
          x: cx + SC.rand(-70, 70), y: cy - 140 - i * 40,
          vx: SC.rand(-40, 40), vy: 60, dmg: dmg + 2,
          type: 'magic', owner: 'player', life: 3.5, w: 22, h: 24,
          gravity: 360, explode: 3.4, color: sp.color
        });
      }
      this.audio.play('meteor');
    } else if (sp.id === 'sangre') {
      var healed = p.heal(1);
      p.gainSoul(6);
      p.spellShieldT = Math.max(p.spellShieldT, 0.6);
      this.burst(p.x + 11, p.y + 17, sp.color, 14, 110);
      if (!healed) this.toastMessage('Ya tienes todas las máscaras.', 1.4);
      this.audio.play('heal');
    } else if (sp.id === 'eco') {
      var echoes = empowered ? 4 : 3;
      for (i = 0; i < echoes; i++) {
        this.spawnProjectile({
          x: cx, y: cy + (i - (echoes - 1) / 2) * 8, vx: p.dir * 260, vy: (i - (echoes - 1) / 2) * 55,
          dmg: dmg, type: 'nail', owner: 'player', life: 2.4,
          w: 16, h: 14, pierce: 2, homing: 1.1, color: sp.color
        });
      }
      this.audio.play('spell');
    } else if (sp.id === 'aurora') {
      var blades = empowered ? 14 : 12;
      for (i = 0; i < blades; i++) {
        var aa = (i / blades) * Math.PI * 2;
        this.spawnProjectile({
          x: cx, y: cy, vx: Math.cos(aa) * 330, vy: Math.sin(aa) * 330,
          dmg: dmg, type: 'magic', owner: 'player', life: 1.5,
          w: 14, h: 14, pierce: 1, color: sp.color
        });
      }
      this.shake(5);
      this.audio.play('spell');
    } else if (sp.id === 'erupcion') {
      var pillars = empowered ? 4 : 3;
      for (i = 0; i < pillars; i++) {
        var px = p.x + p.dir * (30 + i * 58);
        this.spawnProjectile({
          x: px, y: this.room.h * T - 130, vx: 0, vy: -210,
          dmg: dmg + 1, type: 'fire', owner: 'player', life: 1.6,
          w: 24, h: 120, gravity: 0, pierce: 3, color: sp.color
        });
        this.burst(px + 12, this.room.h * T - 30, sp.color, 14, 130);
      }
      this.shake(7);
      this.audio.play('fire');
    } else if (sp.id === 'marea') {
      var wave = empowered ? 7 : 5;
      for (i = 0; i < wave; i++) {
        this.spawnProjectile({
          x: cx + p.dir * (i * 16 - 42), y: cy + 8 + (i % 3) * 8,
          vx: p.dir * (250 + i * 22), vy: -20 - (i % 3) * 10,
          dmg: dmg, type: 'water', owner: 'player', life: 1.5,
          w: 28, h: 22, gravity: 80, pierce: 1, color: sp.color
        });
      }
      this.burst(cx, cy, sp.color, 18, 140);
      this.audio.play('spell');
    } else if (sp.id === 'terremoto') {
      for (i = 0; i < this.enemies.length; i++) {
        en = this.enemies[i];
        if (en.dead || SC.dist(en.x, en.y, p.x, p.y) > 260) continue;
        en.hurt(dmg, SC.sign(en.x - p.x) || p.dir, 260);
        en.stun = Math.max(en.stun, 1.2);
      }
      for (i = 0; i < this.bosses.length; i++) {
        bo = this.bosses[i];
        if (!bo.dead && bo.intro <= 0 && SC.dist(bo.x, bo.y, p.x, p.y) < 300) {
          bo.hurt(dmg, p.dir, 40);
          bo.stun = Math.max(bo.stun, 0.6);
        }
      }
      for (i = -2; i <= 2; i++) {
        this.spawnProjectile({
          x: p.x + 11 + i * 46, y: this.room.h * T - 26,
          vx: i * 60, vy: -20, dmg: dmg, type: 'shock', owner: 'player',
          life: 1.2, w: 30, h: 26, gravity: 0, color: sp.color
        });
      }
      this.shake(9);
      this.audio.play('hit');
    } else if (sp.id === 'ciclon') {
      for (i = 0; i < this.enemies.length; i++) {
        en = this.enemies[i];
        if (en.dead || SC.dist(en.x, en.y, p.x, p.y) > 230) continue;
        en.hurt(dmg, SC.sign(en.x - p.x) || p.dir, 180);
        en.vy = -170;
        en.stun = Math.max(en.stun, 0.7);
      }
      for (i = 0; i < this.bosses.length; i++) {
        bo = this.bosses[i];
        if (!bo.dead && bo.intro <= 0 && SC.dist(bo.x, bo.y, p.x, p.y) < 250) {
          bo.hurt(dmg, p.dir, 30);
          bo.stun = Math.max(bo.stun, 0.35);
        }
      }
      var gusts = empowered ? 12 : 9;
      for (i = 0; i < gusts; i++) {
        var ga = (i / gusts) * Math.PI * 2;
        this.spawnProjectile({
          x: cx, y: cy, vx: Math.cos(ga) * 280, vy: Math.sin(ga) * 280 - 40,
          dmg: dmg, type: 'wind', owner: 'player', life: 1.4,
          w: 16, h: 16, color: sp.color
        });
      }
      p.vy = Math.min(p.vy, -175);
      this.burst(cx, cy, sp.color, 22, 190);
      this.audio.play('wind');
    } else if (sp.id === 'eclipse') {
      var eclBlades = empowered ? 16 : 12;
      for (i = 0; i < eclBlades; i++) {
        var eca = (i / eclBlades) * Math.PI * 2 + this.time * 0.4;
        this.spawnProjectile({
          x: cx, y: cy, vx: Math.cos(eca) * 285, vy: Math.sin(eca) * 285,
          dmg: dmg + 1, type: 'magic', owner: 'player', life: 2.3,
          w: 18, h: 18, pierce: 2, homing: 0.8, color: sp.color
        });
      }
      p.invuln = Math.max(p.invuln, 0.28);
      this.shake(8);
      this.burst(cx, cy, sp.color, 26, 210);
      this.audio.play('spell');
    } else if (sp.id === 'gravedad') {
      for (i = 0; i < this.enemies.length; i++) {
        en = this.enemies[i];
        if (en.dead || SC.dist(en.x, en.y, p.x, p.y) > 340) continue;
        en.hurt(dmg, SC.sign(p.x - en.x) || p.dir, 100);
        en.vx += (p.x - en.x) * 1.4;
        en.vy += (p.y - en.y) * 0.8;
        en.stun = Math.max(en.stun, 0.9);
      }
      for (i = 0; i < this.bosses.length; i++) {
        bo = this.bosses[i];
        if (!bo.dead && bo.intro <= 0 && SC.dist(bo.x, bo.y, p.x, p.y) < 360) {
          bo.hurt(dmg, p.dir, 30);
          bo.stun = Math.max(bo.stun, 0.7);
        }
      }
      for (i = this.projectiles.length - 1; i >= 0; i--) {
        var gp = this.projectiles[i];
        if (gp.owner !== 'enemy' || gp.dead) continue;
        if (SC.dist(gp.x, gp.y, p.x, p.y) > 280) continue;
        gp.dead = true;
        this.burst(gp.x, gp.y, sp.color, 5, 80);
      }
      for (i = 0; i < 10; i++) {
        var gga = (i / 10) * Math.PI * 2 + this.time;
        this.spawnProjectile({
          x: cx + Math.cos(gga) * 130, y: cy + Math.sin(gga) * 100,
          vx: -Math.cos(gga) * 235, vy: -Math.sin(gga) * 190,
          dmg: dmg, type: 'magic', owner: 'player', life: 1.2,
          w: 15, h: 15, pierce: 2, color: sp.color
        });
      }
      this.shake(10);
      this.audio.play('quake');
    } else if (sp.id === 'amanecer') {
      var dawnBlades = empowered ? 16 : 12;
      for (i = 0; i < dawnBlades; i++) {
        var da = (i / dawnBlades) * Math.PI * 2 + this.time * 0.6;
        this.spawnProjectile({
          x: cx, y: cy,
          vx: Math.cos(da) * 300, vy: Math.sin(da) * 300,
          dmg: dmg, type: 'magic', owner: 'player', life: 2.4,
          w: 20, h: 20, pierce: 2, homing: 0.9, color: sp.color
        });
      }
      p.heal(empowered ? 1 : 0);
      p.invuln = Math.max(p.invuln, 0.4);
      this.burst(cx, cy, sp.color, 30, 230);
      this.shake(7);
      this.audio.play('victory');
    }
    this.toastMessage(sp.name, 1.3);
    return true;
  };

  Game.prototype.onParry = function (p, fromX, dmg) {
    p.parryT = 0;
    p.parrySuccessT = 0.3;
    p.invuln = Math.max(p.invuln, 0.22);
    p.gainSoul(16);
    this.hitStop = 0.08;
    this.shake(4);
    this.audio.play('parry');
    this.burst(p.x + 11 + p.dir * 16, p.y + 16, SC.PAL.gold, 14, 160);
    var i, target, tx;
    for (i = 0; i < this.projectiles.length; i++) {
      var pr = this.projectiles[i];
      if (pr.dead || pr.owner !== 'enemy') continue;
      if (SC.dist(pr.x, pr.y, p.x + 11, p.y + 17) > 130) continue;
      tx = (pr.x - (p.x + 11)) * p.dir;
      if (tx < -40) continue;
      pr.owner = 'player';
      var backDir = SC.sign(pr.x + pr.w / 2 - (p.x + p.w / 2)) || p.dir;
      pr.vx = Math.abs(pr.vx || 180) * backDir * 1.45;
      pr.vy = -Math.abs(pr.vy || 0) * 0.6;
      pr.dmg = Math.max(2, dmg + 1);
      pr.type = 'nail';
      pr.color = SC.PAL.gold;
      pr.life = 2.4;
      pr.pierce = Math.max(pr.pierce || 0, 1);
    }
    for (i = 0; i < this.enemies.length; i++) {
      target = this.enemies[i];
      tx = (target.x - p.x) * p.dir;
      if (target.dead || tx < -36 || tx > 100 || Math.abs(target.y - p.y) > 70) continue;
      target.stun = Math.max(target.stun, 0.65);
      target.flash = 0.18;
      target.hurt(1, p.dir, 260);
      p.gainSoul(6);
      this.burst(target.x + 12, target.y + 10, SC.PAL.gold, 8, 120);
    }
    for (i = 0; i < this.bosses.length; i++) {
      target = this.bosses[i];
      tx = (target.x - p.x) * p.dir;
      if (target.dead || target.intro > 0 || tx < -50 || tx > 120 || Math.abs(target.y - p.y) > 90) continue;
      target.stun = Math.max(target.stun, 0.42);
      target.flash = 0.18;
      if (target.attack) { target.attack = null; target.nextAttack += 0.7; }
      target.hurt(1, p.dir, 40);
      p.gainSoul(12);
      this.burst(target.x + target.w / 2, target.y + 16, SC.PAL.gold, 10, 130);
      if (target.hp <= 0) this.bossDefeated(target);
    }
    this.toastMessage('Parry perfecto', 1.2);
  };

  Game.prototype.thornsBurst = function (p) {
    var dmg = 1;
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (!e.dead && SC.dist(p.x, p.y, e.x, e.y) < 48) {
        e.hurt(dmg, SC.sign(e.x - p.x), 220);
        this.burst(e.x + 10, e.y + 10, SC.PAL.violet, 5, 90);
      }
    }
    for (i = 0; i < this.bosses.length; i++) {
      var b = this.bosses[i];
      if (!b.dead && SC.dist(p.x, p.y, b.x, b.y) < 72) b.hurt(dmg, SC.sign(b.x - p.x), 60);
    }
  };

  Game.prototype.checkPlayerAttack = function (p) {
    var box = p.attackBox();
    var w = p.weaponDef();
    var dmg = (w.dmg + p.nail - 1) * (p.heavy ? 1.6 : 1);
    var hitSomething = false;
    var i;
    for (i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (e.dead || p.attackHits.indexOf(e) >= 0 || !SC.overlap(box, e.box())) continue;
      p.attackHits.push(e);
      e.hurt(dmg, SC.sign(e.x - p.x) || p.dir, w.kb || 210);
      if (w.stun) e.stun = Math.max(e.stun, w.stun);
      p.gainSoul(9);
      hitSomething = true;
      this.burst(e.x + e.w / 2, e.y + e.h / 2, SC.PAL.bone, 7, 130);
      this.audio.play('hit');
      this.hitStop = 0.045;
      this.shake(3);
    }
    for (i = 0; i < this.bosses.length; i++) {
      var b = this.bosses[i];
      if (b.dead || b.intro > 0 || p.attackHits.indexOf(b) >= 0 || !SC.overlap(box, b.box())) continue;
      p.attackHits.push(b);
      b.hurt(dmg, SC.sign(b.x - p.x) || p.dir, w.kb ? w.kb * 0.2 : 45);
      p.gainSoul(10);
      hitSomething = true;
      this.burst(b.x + b.w / 2, b.y + 16, SC.PAL.bone, 8, 140);
      this.audio.play('hit');
      this.hitStop = 0.05;
      this.shake(4);
      if (b.hp <= 0) this.bossDefeated(b);
    }
    for (i = 0; i < this.projectiles.length; i++) {
      var pr = this.projectiles[i];
      if (pr.dead || pr.owner !== 'enemy' || !SC.overlap(box, pr)) continue;
      pr.dead = true;
      hitSomething = true;
      p.gainSoul(4);
      this.burst(pr.x, pr.y, SC.PAL.pale, 6, 100);
    }
    if (hitSomething && w.lifesteal) p.gainSoul(w.lifesteal * 4);
    if (hitSomething && p.attackKind === 'down') {
      p.vy = -340 * (w.pogo || 1);
      p.jumps = 1;
      this.audio.play('jump');
    }
  };

  Game.prototype.bossDefeated = function (b) {
    this.save.defeated[b.kind] = true;
    this.shake(16);
    this.audio.play('die');
    this.audio.play('bossDown');
    this.burst(b.x + b.w / 2, b.y + b.h / 2, SC.PAL.pale, 30, 220);
    var arch = b.def || SC.BOSS_ARCHETYPES[b.kind];
    if (arch && arch.lore && this.save.loreFound) this.save.loreFound[arch.lore] = true;
    var reward = arch && arch.reward;
    var gotWeapon = reward && this.player.ownWeapon(reward);
    var gotSpell = arch && arch.spell && this.player.ownSpell(arch.spell);
    if (b.kind === 'vacio' || b.kind === 'nihil' || b.kind === 'alba6' || b.kind === 'durmiente') {
      this.mode = 'ending';
      this.endingT = 0;
      this.endingFinal = b.kind === 'nihil' || b.kind === 'alba6';
      this.endingDawn = b.kind === 'alba6';
      this.endingNightmare = b.kind === 'durmiente';
      this.audio.stopMusic();
      this.audio.play('victory');
    } else {
      var msg = b.kind === 'guardian' ? 'El guardián ha caído. El paso está abierto.' :
        b.kind === 'warden' ? 'El velador ha caído. El trono se abre.' :
        arch ? arch.name + ' ha caído.' : 'El jefe ha caído.';
      if (gotWeapon) msg += ' Arma obtenida: ' + SC.weaponById[reward].name + '.';
      if (gotSpell) msg += ' Hechizo obtenido: ' + SC.spellById[arch.spell].name + '.';
      this.toastMessage(msg, 4);
    }
    this.saveGame();
  };

  Game.prototype.applyPickup = function (pk) {
    var p = this.player;
    this.save.collected[this.room.id + ':' + pk.x + ':' + pk.y] = true;
    this.audio.play('pickup');
    this.burst(pk.x, pk.y, SC.PAL.pale, 14, 120);
    if (pk.type === 'geo') {
      p.geo += pk.amount || 25;
      this.toastMessage('+' + (pk.amount || 25) + ' geo', 1.8);
    } else if (pk.type === 'dash' || pk.type === 'walljump' || pk.type === 'doublejump') {
      p.abilities[pk.type] = true;
      var names = { dash: 'ESPRINTAR (K)', walljump: 'SALTO DE PARED', doublejump: 'DOBLE SALTO' };
      this.audio.play('unlock');
      this.toastMessage('Habilidad obtenida: ' + names[pk.type], 4);
    } else if (pk.type === 'mask') {
      p.maxHealth += 1; p.health = p.healthCap();
      this.save.maxHealth = p.maxHealth;
      this.audio.play('chime');
      this.toastMessage('Una máscara más', 3);
    } else if (pk.type === 'soul') {
      p.maxSoul += 33; p.soul = p.maxSoul;
      this.save.maxSoul = p.maxSoul;
      this.audio.play('chime');
      this.toastMessage('Tu alma crece', 3);
    } else if (pk.type === 'nail') {
      p.nail = Math.min(3, p.nail + 1);
      this.save.nail = p.nail;
      this.audio.play('chime');
      this.toastMessage('Uña afilada: daño ' + p.nail, 3);
    } else if (pk.type.indexOf('weapon:') === 0) {
      var weaponId = pk.type.split(':')[1];
      if (p.ownWeapon(weaponId)) {
        this.audio.play('chime');
        this.toastMessage('Nueva arma: ' + SC.weaponById[weaponId].name + ' (Q para cambiar)', 4);
      } else {
        p.geo += 40;
        this.toastMessage('Ya tenías esa arma. +40 geo', 2.2);
      }
    } else if (pk.type.indexOf('spell:') === 0) {
      var spellId = pk.type.split(':')[1];
      if (p.ownSpell(spellId)) {
        this.audio.play('chime');
        this.toastMessage('Nuevo hechizo: ' + SC.spellById[spellId].name + ' (T para cambiar)', 4);
      } else {
        p.gainSoul(30);
        this.toastMessage('Ya conocías ese hechizo. +30 alma', 2.2);
      }
    } else if (pk.type.indexOf('charm:') === 0) {
      var id = pk.type.split(':')[1];
      if (!p.ownsCharm(id)) p.ownedCharms.push(id);
      if (p.equipped.length < p.notches) p.equipped.push(id);
      this.audio.play('chime');
      var charmNames = { thorns: 'Espinas', glutton: 'Glotón', longnail: 'Uña larga', swift: 'Ligereza', heart: 'Corazón' };
      this.toastMessage('Franja obtenida: ' + (charmNames[id] || id), 3.6);
    }
    this.saveGame();
  };

  Game.prototype.canPass = function (exit) {
    if (!exit.requires) return true;
    if (exit.requires.indexOf('boss:') === 0) return !!this.save.defeated[exit.requires.slice(5)];
    if (exit.requires.indexOf('boss') === 0) return !!this.save.defeated[exit.requires.slice(4).toLowerCase()];
    return !!this.player.abilities[exit.requires];
  };

  Game.prototype.processExits = function () {
    if (this.exitCooldown > 0) return;
    var box = this.player.box();
    for (var i = 0; i < this.room.exits.length; i++) {
      var ex = this.room.exits[i];
      if (!ex.to || !SC.overlap(box, ex.rect)) continue;
      if (!this.canPass(ex)) {
        if (this.lockT <= 0) { this.toastMessage(ex.lock, 2.6); this.lockT = 2.8; this.audio.play('door'); }
        this.player.vx *= 0.5;
        return;
      }
      this.audio.play('door');
      this.save.x = ex.spawn.x; this.save.y = ex.spawn.y;
      this.enterRoom(ex.to, ex.spawn, false);
      if (this.player.health <= 0) this.player.health = Math.max(1, this.player.healthCap());
      return;
    }
  };

  Game.prototype.processHazards = function () {
    var p = this.player;
    var box = p.box();
    for (var i = 0; i < this.room.hazards.length; i++) {
      var hazard = this.room.hazards[i];
      var shrink = SC.aabb(hazard.x + 3, hazard.y - 3, hazard.w - 6, hazard.h + 5);
      if (SC.overlap(box, shrink)) {
        if (p.damage(1, p.x + p.w / 2 - 4)) {
          p.vy = -280;
          this.shake(6);
          this.burst(p.x + 11, p.y + 30, SC.PAL.red, 8, 120);
        }
        break;
      }
    }
  };

  Game.prototype.carryRider = function (actor, m) {
    if (!actor || actor.dead) return;
    var bottom = actor.y + actor.h;
    if (!actor.onGround) return;
    if (actor.x + actor.w < m.prevX + 1 || actor.x > m.prevX + m.w - 1) return;
    if (Math.abs(bottom - m.prevY) > 7) return;
    actor.x += m.dx;
    actor.y += m.dy;
    actor.onGround = true;
  };

  Game.prototype.updateMovers = function (dt) {
    var movers = this.room.movers;
    if (!movers || !movers.length) return;
    for (var i = 0; i < movers.length; i++) {
      var m = movers[i];
      m.prevX = m.x; m.prevY = m.y;
      m.t += dt * (m.speed || 0.8);
      var off = Math.sin(m.t) * (m.travel || 0) * 0.5;
      m.x = m.baseX + (m.axis === 'y' ? 0 : off);
      m.y = m.baseY + (m.axis === 'y' ? off : 0);
      m.dx = m.x - m.prevX;
      m.dy = m.y - m.prevY;
      this.carryRider(this.player, m);
      for (var e = 0; e < this.enemies.length; e++) this.carryRider(this.enemies[e], m);
      for (e = 0; e < this.bosses.length; e++) this.carryRider(this.bosses[e], m);
    }
  };

  Game.prototype.updateTraps = function (dt) {
    var traps = this.room.traps;
    if (!traps || !traps.length) return;
    var p = this.player;
    for (var i = 0; i < traps.length; i++) {
      var tr = traps[i];
      tr.t += dt;
      if (tr.type === 'spikes') {
        var phase = (tr.t / (tr.period || 2.6) + (tr.phase || 0)) % 1;
        tr.active = phase > 0.58;
        tr.pulse = tr.active ? 1 : 0;
        if (tr.active && !p.dead && SC.overlap(p.box(), SC.aabb(tr.x + 2, tr.y - 2, tr.w - 4, tr.h + 3))) {
          if (p.damage(1, tr.x + tr.w / 2)) {
            p.vy = -310;
            this.shake(5);
            this.burst(p.x + 11, p.y + p.h, SC.PAL.red, 10, 120);
          }
        }
      } else if (tr.type === 'dart') {
        tr.timer -= dt;
        if (tr.timer <= 0) {
          tr.timer = tr.period || 2.4;
          var aligned = p.y + p.h > tr.y - 240 && p.y < tr.y + 240;
          if (aligned && Math.abs(p.x - tr.x) < SC.VIEW_W * 0.55) {
            var dirSign = tr.dir === 'right' ? 1 : -1;
            this.spawnProjectile({
              x: tr.x + (dirSign > 0 ? tr.w : -12), y: tr.y + tr.h / 2 - 4,
              vx: dirSign * 320, vy: 0, dmg: 1, type: 'dart', owner: 'enemy',
              life: 2.6, w: 14, h: 8, color: '#c7c1ad'
            });
            this.audio.play('swing');
          }
          tr.pulse = 1;
        }
      }
      if (tr.pulse > 0) tr.pulse -= dt * 2;
    }
  };

  Game.prototype.findInteraction = function () {
    this.prompt = '';
    this.promptAction = null;
    var p = this.player, i;
    for (i = 0; i < this.room.benches.length; i++) {
      var b = this.room.benches[i];
      if (SC.dist(p.x + 11, p.y + 20, b.x + 24, b.y) < 60) {
        this.prompt = 'E — descansar y guardar';
        this.promptAction = { type: 'bench', index: i };
        return;
      }
    }
    for (i = 0; i < this.room.secrets.length; i++) {
      var sec = this.room.secrets[i];
      if (SC.dist(p.x + 11, p.y + 18, sec.x + 8, sec.y + 8) < 74) {
        this.prompt = 'E — ' + sec.text;
        this.promptAction = { type: 'secret', index: i };
        return;
      }
    }
    for (i = 0; i < this.room.signs.length; i++) {
      var s = this.room.signs[i];
      if (SC.dist(p.x + 11, p.y + 18, s.x + 12, s.y + 8) < 62) {
        this.prompt = 'E — leer';
        this.promptAction = { type: 'sign', index: i };
        return;
      }
    }
    for (i = 0; i < this.room.npcs.length; i++) {
      var n = this.room.npcs[i];
      if (SC.dist(p.x + 11, p.y + 18, n.x + 12, n.y + 6) < 68) {
        this.prompt = 'E — hablar con Mora';
        this.promptAction = { type: 'shop', index: i };
        return;
      }
    }
  };

  Game.prototype.interact = function () {
    var a = this.promptAction;
    if (!a) return;
    if (a.type === 'bench') {
      var p = this.player;
      p.health = p.healthCap();
      p.soul = p.maxSoul;
      p.sitting = true;
      this.save.bench = { room: this.room.id, x: Math.round(p.x), y: Math.round(p.y) };
      this.audio.play('bench');
      this.toastMessage('Descansaste. Progreso guardado.', 2.6);
      this.sitTimer = 0.75;
      this.saveGame();
    } else if (a.type === 'sign') {
      this.dialog = { text: this.room.signs[a.index].text, t: 0 };
      this.player.inDialog = true;
    } else if (a.type === 'secret') {
      var sec = this.room.secrets[a.index];
      this.save.secretsFound[sec.id] = true;
      this.audio.play('secret');
      this.toastMessage('Un pasaje se abre.', 2);
      this.enterRoom(sec.to, sec.spawn, false);
    } else if (a.type === 'shop') {
      this.buildShop();
      this.mode = 'shop';
      this.ui.shopIndex = 0;
    }
  };

  Game.prototype.buildShop = function () {
    var p = this.player;
    var items = [
      { id: 'mask', name: 'Máscara de repuesto', price: 150, desc: 'Aumenta tu salud máxima en una máscara.' },
      { id: 'nail', name: 'Piedra de afilar', price: 200, desc: 'Aumenta el daño de tu uña.' },
      { id: 'soul', name: 'Vaso de alma', price: 130, desc: 'Aumenta tu alma máxima.' },
      { id: 'longnail', name: 'Hechizo: uña larga', price: 120, desc: 'Mayor alcance al atacar.' },
      { id: 'swift', name: 'Hechizo: ligereza', price: 120, desc: 'Recupera el esprint antes.' },
      { id: 'heart', name: 'Hechizo: corazón', price: 180, desc: 'Una máscara extra al equiparlo.' }
    ];
    for (var wi = 0; wi < SC.WEAPONS.length; wi++) {
      var wp = SC.WEAPONS[wi];
      if (wp.price > 0 && p.ownedWeapons.indexOf(wp.id) < 0) {
        items.push({ id: 'weapon:' + wp.id, name: wp.name, price: wp.price, desc: wp.desc, cls: wp.cls });
      }
    }
    var spellPrices = {
      llama: 120, rayo: 180, escudo: 110, parpadeo: 130, lluvia: 210,
      vendaval: 140, ancla: 160, meteoro: 220
    };
    for (var spi = 0; spi < SC.SPELLS.length; spi++) {
      var sp = SC.SPELLS[spi];
      if (spellPrices[sp.id] && p.ownedSpells.indexOf(sp.id) < 0) {
        items.push({ id: 'spell:' + sp.id, name: sp.name, price: spellPrices[sp.id], desc: sp.desc, cls: sp.cls });
      }
    }
    this.shopItems = items.filter(function (it) { return !this.save.shopBought[it.id]; }, this);
    if (!this.shopItems.length) this.shopItems = [{ id: 'none', name: 'Nada más en el estante', price: 0, desc: 'Mora se encoge de hombros.' }];
    this.shopPage = 0;
    this.ui.shopIndex = SC.clamp(this.ui.shopIndex, 0, this.shopVisible().length - 1);
  };

  Game.prototype.shopPages = function () {
    return Math.max(1, Math.ceil(this.shopItems.length / 6));
  };

  Game.prototype.shopVisible = function () {
    return this.shopItems.slice(this.shopPage * 6, this.shopPage * 6 + 6);
  };

  Game.prototype.buyItem = function () {
    var it = this.shopVisible()[this.ui.shopIndex];
    if (!it || it.id === 'none') return;
    var p = this.player;
    if (p.geo < it.price) { this.toastMessage('No tienes suficiente geo.', 2); this.audio.play('deny'); return; }
    p.geo -= it.price;
    this.save.shopBought[it.id] = true;
    if (it.id === 'mask') { p.maxHealth++; p.health = p.healthCap(); this.save.maxHealth = p.maxHealth; }
    if (it.id === 'nail') { p.nail = Math.min(3, p.nail + 1); this.save.nail = p.nail; }
    if (it.id === 'soul') { p.maxSoul += 33; p.soul = p.maxSoul; this.save.maxSoul = p.maxSoul; }
    if (it.id.indexOf('longnail') === 0 || it.id === 'swift' || it.id === 'heart') {
      if (!p.ownsCharm(it.id)) p.ownedCharms.push(it.id);
      if (p.equipped.length < p.notches) p.equipped.push(it.id);
    }
    if (it.id.indexOf('weapon:') === 0) p.ownWeapon(it.id.split(':')[1]);
    if (it.id.indexOf('spell:') === 0) p.ownSpell(it.id.split(':')[1]);
    this.audio.play('buy');
    this.audio.play('pickup');
    this.toastMessage('Comprado: ' + it.name, 2.4);
    this.buildShop();
    if (!this.shopItems.length || this.shopItems[0].id === 'none') this.ui.shopIndex = 0;
    this.saveGame();
  };

  Game.prototype.toggleCharm = function () {
    var p = this.player;
    var ids = ['thorns', 'glutton', 'longnail', 'swift', 'heart'];
    var id = ids[this.ui.charmIndex];
    if (!p.ownsCharm(id)) { this.toastMessage('Aún no tienes ese hechizo.', 1.8); return; }
    var at = p.equipped.indexOf(id);
    if (at >= 0) p.equipped.splice(at, 1);
    else if (p.equipped.length < p.notches) p.equipped.push(id);
    else { this.toastMessage('No tienes huecos suficientes.', 1.8); return; }
    p.health = Math.min(p.health, p.healthCap());
    this.audio.play('menu');
    this.saveGame();
  };

  Game.prototype.die = function () {
    var p = this.player;
    var lostGeo = p.geo;
    this.shade = new Ent.Shade({ x: p.x, y: p.y, geo: lostGeo });
    this.shade.room = this.room.id;
    this.save.shade = {
      room: this.room.id, x: Math.round(p.x), y: Math.round(p.y),
      geo: lostGeo
    };
    p.geo = 0;
    this.saveGame();
    this.mode = 'dead';
    this.deathFade = 0;
    this.deathWait = 0;
  };

  Game.prototype.respawn = function () {
    var p = this.player;
    var bench = this.save.bench;
    p.health = p.healthCap();
    p.soul = Math.floor(p.maxSoul * 0.5);
    p.dead = false;
    p.deathT = 0;
    p.invuln = 1.4;
    this.enterRoom(bench.room, { x: bench.x, y: bench.y - 6 }, true);
    this.mode = 'play';
    this.deathFade = 0;
    this.toastMessage('Despiertas en el banco. Tu sombra te espera.', 3);
    this.saveGame();
  };

  Game.prototype.toggleFullscreen = function () {
    var c = this.canvas;
    if (!c || typeof document === 'undefined') return;
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        var exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) exit.call(document);
      } else {
        var req = c.requestFullscreen || c.webkitRequestFullscreen;
        if (req) req.call(c);
      }
    } catch (e) { /* el navegador puede denegarlo */ }
  };

  Game.prototype.bindLoop = function () {
    var self = this;
    function frame(now) {
      var dt = self.last ? Math.min((now - self.last) / 1000, 0.05) : 0.016;
      self.last = now;
      self.update(dt);
      self.render();
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frame);
    }
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frame);
  };

  Game.prototype.update = function (dt) {
    this.time += dt;
    if (this.toastT > 0) this.toastT -= dt;
    if (this.lockT > 0) this.lockT -= dt;
    if (this.exitCooldown > 0) this.exitCooldown -= dt;
    if (this.shakeT > 0) { this.shakeT -= dt; if (this.shakeT <= 0) this.shakeAmp = 0; }
    if (this.hitStop > 0) { this.hitStop -= dt; return; }
    SC.Input.update();
    var I = SC.Input;
    if (I.justPressed('fullscreen')) this.toggleFullscreen();
    this.audio.update(dt);
    if (SC.Weather) SC.Weather.update(dt, this);
    if (this.cine && SC.Cinematic) {
      SC.Cinematic.update(dt, this);
      if (I.justPressed('interact') || I.justPressed('jump') || I.justPressed('pause')) SC.Cinematic.skip(this);
      if (this.cine) return;
    }

    if (this.mode === 'title') {
      if (I.justPressed('up')) { this.ui.index = (this.ui.index + this.titleOptions.length - 1) % this.titleOptions.length; this.audio.play('menu'); }
      if (I.justPressed('down')) { this.ui.index = (this.ui.index + 1) % this.titleOptions.length; this.audio.play('menu'); }
      if (I.justPressed('interact') || I.justPressed('jump')) {
        this.audio.resume();
        var act = this.titleOptions[this.ui.index].act;
        if (act === 'new') this.start(true);
        else if (act === 'continue') this.start(false);
        else if (act === 'slots') this.mode = 'slots';
        else if (act === 'options') { this.mode = 'options'; this.optionReturn = 'title'; }
        else if (act === 'codex') { this.mode = 'codex'; this.fromTitle = true; this.ui.tab = 4; }
        else { this.mode = 'help'; this.fromTitle = true; this.ui.tab = 5; }
      }
      if (I.justPressed('sound')) this.audio.toggleMute();
      return;
    }

    if (this.mode === 'slots') {
      if (I.justPressed('up')) { this.ui.slot = (this.ui.slot + 2) % 3; this.audio.play('menu'); }
      if (I.justPressed('down')) { this.ui.slot = (this.ui.slot + 1) % 3; this.audio.play('menu'); }
      if (I.justPressed('erase')) { this.eraseSave(this.ui.slot + 1); this.toastMessage('Partida ' + (this.ui.slot + 1) + ' borrada.', 2); this.audio.play('door'); }
      if (I.justPressed('interact') || I.justPressed('jump')) {
        var slot = this.ui.slot + 1;
        this.start(!this.hasSave(slot), slot);
      }
      if (I.justPressed('pause') || I.justPressed('map')) { this.mode = 'title'; this.updateTitleOptions(); }
      return;
    }

    if (this.mode === 'options') {
      if (I.justPressed('up')) { this.optionsIndex = (this.optionsIndex + 4) % 5; this.audio.play('menu'); }
      if (I.justPressed('down')) { this.optionsIndex = (this.optionsIndex + 1) % 5; this.audio.play('menu'); }
      if (I.justPressed('left')) this.adjustOption(-1);
      if (I.justPressed('right') || I.justPressed('interact')) this.adjustOption(1);
      if (I.justPressed('pause') || I.justPressed('map')) {
        this.mode = this.optionReturn === 'pause' ? 'pause' : 'title';
        if (this.mode === 'title') this.updateTitleOptions();
      }
      return;
    }

    if (this.mode === 'codex' || this.mode === 'help') {
      if (this.mode === 'codex') {
        if (I.justPressed('left')) { this.ui.tab = this.ui.tab === 4 ? 5 : 4; this.audio.play('menu'); this.ui.loreIndex = 0; }
        if (I.justPressed('right')) { this.ui.tab = this.ui.tab === 4 ? 5 : 4; this.audio.play('menu'); this.ui.loreIndex = 0; }
        if (I.justPressed('up')) { this.ui.loreIndex = Math.max(0, this.ui.loreIndex - 1); this.audio.play('menu'); }
        if (I.justPressed('down')) { this.ui.loreIndex++; this.audio.play('menu'); }
      }
      if (I.justPressed('pause') || I.justPressed('map') || I.justPressed('interact')) {
        this.mode = this.fromTitle ? 'title' : 'pause';
        this.fromTitle = false;
        if (this.mode === 'title') this.updateTitleOptions();
      }
      return;
    }

    if (this.mode === 'ending') {
      this.endingT += dt;
      if (this.endingT > 3 && I.justPressed('interact')) {
        this.mode = 'title'; this.ui.index = 0; this.updateTitleOptions(); this.audio.startMusic();
      }
      return;
    }

    if (this.mode === 'dead') {
      this.deathFade = Math.min(1, this.deathFade + dt * 1.2);
      this.deathWait += dt;
      if (this.deathFade >= 1 && (I.justPressed('interact') || I.justPressed('jump') || this.deathWait > 2.2)) this.respawn();
      return;
    }

    if (this.mode === 'dialog') {
      this.dialog.t += dt;
      if (I.justPressed('interact') || I.justPressed('jump') || I.justPressed('attack')) {
        if (this.dialog.t < this.dialog.text.length / 48) this.dialog.t = this.dialog.text.length / 48 + 0.01;
        else { this.dialog = null; this.player.inDialog = false; this.mode = 'play'; }
      }
      return;
    }

    if (this.mode === 'shop') {
      var perPage = this.shopVisible().length;
      if (I.justPressed('up')) { this.ui.shopIndex = (this.ui.shopIndex + perPage - 1) % perPage; this.audio.play('menu'); }
      if (I.justPressed('down')) { this.ui.shopIndex = (this.ui.shopIndex + 1) % perPage; this.audio.play('menu'); }
      if (I.justPressed('left') && this.shopPage > 0) { this.shopPage--; this.ui.shopIndex = 0; this.audio.play('menu'); }
      if (I.justPressed('right') && this.shopPage < this.shopPages() - 1) { this.shopPage++; this.ui.shopIndex = 0; this.audio.play('menu'); }
      if (I.justPressed('interact')) this.buyItem();
      if (I.justPressed('pause') || I.justPressed('map')) { this.mode = 'play'; }
      return;
    }

    if (this.mode === 'pause') {
      if (I.justPressed('pause') || I.justPressed('map')) {
        if (this.fromTitle) { this.mode = 'title'; this.fromTitle = false; }
        else this.mode = 'play';
      }
      var count = 7;
      if (I.justPressed('left')) { this.ui.tab = (this.ui.tab + count - 1) % count; this.audio.play('menu'); }
      if (I.justPressed('right')) { this.ui.tab = (this.ui.tab + 1) % count; this.audio.play('menu'); }
      if (I.justPressed('weapon')) {
        this.player.cycleWeapon();
        this.ui.weaponIndex = this.player.ownedWeapons.indexOf(this.player.weapon);
        this.audio.play('menu');
      }
      if (I.justPressed('up')) {
        if (this.ui.tab === 2) { this.ui.weaponIndex = (this.ui.weaponIndex + this.player.ownedWeapons.length - 1) % this.player.ownedWeapons.length; this.audio.play('menu'); }
        else if (this.ui.tab === 3) { this.ui.charmIndex = (this.ui.charmIndex + 4) % 5; this.audio.play('menu'); }
        else if (this.ui.tab === 4) { this.ui.loreIndex = Math.max(0, this.ui.loreIndex - 1); this.audio.play('menu'); }
        else if (this.ui.tab === 5) { this.optionsIndex = (this.optionsIndex + 4) % 5; this.audio.play('menu'); }
      }
      if (I.justPressed('down')) {
        if (this.ui.tab === 2) { this.ui.weaponIndex = (this.ui.weaponIndex + 1) % this.player.ownedWeapons.length; this.audio.play('menu'); }
        else if (this.ui.tab === 3) { this.ui.charmIndex = (this.ui.charmIndex + 1) % 5; this.audio.play('menu'); }
        else if (this.ui.tab === 4) { this.ui.loreIndex++; this.audio.play('menu'); }
        else if (this.ui.tab === 5) { this.optionsIndex = (this.optionsIndex + 1) % 5; this.audio.play('menu'); }
      }
      if (I.justPressed('interact')) {
        if (this.ui.tab === 2) { this.player.selectWeapon(this.player.ownedWeapons[this.ui.weaponIndex]); this.saveGame(); this.audio.play('menu'); }
        else if (this.ui.tab === 3) this.toggleCharm();
        else if (this.ui.tab === 5) this.adjustOption(1);
      }
      return;
    }

    if (I.justPressed('sound')) this.audio.toggleMute();
    if (I.justPressed('pause')) { this.mode = 'pause'; this.ui.tab = 0; return; }
    if (I.justPressed('map')) { this.mode = 'pause'; this.ui.tab = 0; return; }

    this.save.playTime += dt;
    if (this.sitTimer > 0) {
      this.sitTimer -= dt;
      if (this.sitTimer <= 0) this.player.sitting = false;
    }
    var p = this.player;
    this.updateMovers(dt);
    p.update(dt, this);
    if (!p.dead && p.health <= 1) {
      this.lowHealthT = (this.lowHealthT || 0) - dt;
      if (this.lowHealthT <= 0) { this.lowHealthT = 1.15; this.audio.play('heart'); }
    } else this.lowHealthT = 0;
    if (this.healPending > 0) {
      this.healPending -= dt;
      if (this.healPending <= 0) { p.heal(1); this.burst(p.x + 11, p.y + 16, SC.PAL.pale, 12, 90); }
    }

    var i;
    for (i = this.enemies.length - 1; i >= 0; i--) {
      var e = this.enemies[i];
      e.update(dt, this);
      if (e.dead) {
        p.geo += e.geoValue || 0;
        p.gainSoul(e.soulValue || 0);
        this.burst(e.x + 12, e.y + 10, SC.PAL.gold, 6, 100);
        this.audio.play('enemyDie');
        this.audio.play('geo');
        this.enemies.splice(i, 1);
      } else if (SC.overlap(p.box(), e.box())) {
        if (p.damage(e.contactDamage, e.x + e.w / 2)) this.shake(6);
      }
    }
    this.roomEnemies = this.enemies.length;
    for (i = 0; i < this.bosses.length; i++) {
      var b = this.bosses[i];
      b.update(dt, this);
      if (!b.dead && b.intro <= 0 && SC.overlap(p.box(), b.box()) && p.damage(b.contactDamage, b.x + b.w / 2)) this.shake(8);
    }
    for (i = this.projectiles.length - 1; i >= 0; i--) {
      var pr = this.projectiles[i];
      pr.update(dt, this);
      if (pr.dead) { this.projectiles.splice(i, 1); continue; }
      if (pr.owner === 'enemy' && SC.overlap(p.box(), pr)) {
        if (p.damage(pr.dmg, pr.x + pr.w / 2)) { pr.dead = true; this.projectiles.splice(i, 1); }
      } else if (pr.owner === 'player') {
        for (var j = 0; j < this.enemies.length; j++) {
          var en = this.enemies[j];
          if (!en.dead && SC.overlap(pr, en.box())) {
            en.hurt(pr.dmg, SC.sign(pr.vx), 190);
            p.gainSoul(6);
            this.burst(pr.x, pr.y, SC.PAL.pale, 6, 110);
            this.audio.play('hit');
            if (pr.pierce > 0) pr.pierce--;
            else pr.dead = true;
            break;
          }
        }
        if (!pr.dead) {
          for (j = 0; j < this.bosses.length; j++) {
            var bo = this.bosses[j];
            if (!bo.dead && bo.intro <= 0 && SC.overlap(pr, bo.box())) {
              bo.hurt(pr.dmg, SC.sign(pr.vx), 35);
              p.gainSoul(7);
              this.burst(pr.x, pr.y, SC.PAL.pale, 8, 120);
              this.audio.play('hit');
              if (bo.hp <= 0) this.bossDefeated(bo);
              if (pr.pierce > 0) pr.pierce--;
              else pr.dead = true;
              break;
            }
          }
        }
        if (pr.dead && pr.explode) {
          var radius = pr.explode * 30;
          this.burst(pr.x, pr.y, pr.color || SC.PAL.gold, 18, 190);
          this.shake(6);
          this.audio.play('hit');
          for (var ex = 0; ex < this.enemies.length; ex++) {
            var nearby = this.enemies[ex];
            if (!nearby.dead && SC.dist(pr.x, pr.y, nearby.x, nearby.y) < radius) {
              nearby.hurt(pr.dmg, SC.sign(nearby.x - pr.x), 180);
            }
          }
          for (var bx = 0; bx < this.bosses.length; bx++) {
            var nearBoss = this.bosses[bx];
            if (!nearBoss.dead && nearBoss.intro <= 0 && SC.dist(pr.x, pr.y, nearBoss.x, nearBoss.y) < radius + 20) {
              nearBoss.hurt(pr.dmg, SC.sign(nearBoss.x - pr.x), 45);
              if (nearBoss.hp <= 0) this.bossDefeated(nearBoss);
            }
          }
        }
        if (pr.dead) this.projectiles.splice(i, 1);
      }
    }
    if (this.shade) {
      this.shade.update(dt, this);
      if (this.shade.dead) {
        p.geo += this.shade.geo || 0;
        this.save.shade = null;
        this.toastMessage('Sombra disuelta. Geo recuperado: ' + (this.shade.geo || 0), 3);
        this.burst(this.shade.x + 11, this.shade.y + 18, SC.PAL.violet, 20, 150);
        this.shade = null;
        this.audio.play('pickup');
        this.saveGame();
      } else if (!p.dead && SC.overlap(p.box(), this.shade.box())) {
        if (p.damage(1, this.shade.x + 11)) this.shake(7);
      }
    }
    for (i = this.pickups.length - 1; i >= 0; i--) {
      var pk = this.pickups[i];
      pk.update(dt);
      if (SC.overlap(SC.aabb(p.x, p.y, p.w, p.h), SC.aabb(pk.x - 6, pk.y - 8, 28, 28))) {
        this.applyPickup(pk);
        this.pickups.splice(i, 1);
      }
    }
    for (i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(dt);
      if (this.particles[i].dead) this.particles.splice(i, 1);
    }

    if (!p.dead) {
      this.processHazards();
      this.updateTraps(dt);
      this.findInteraction();
      if (I.justPressed('interact')) this.interact();
      if (this.dialog) { this.mode = 'dialog'; this.player.inDialog = true; }
      this.processExits();
    }
    if (p.dead) { this.die(); return; }

    var targetX = SC.clamp(p.x + p.w / 2 - SC.VIEW_W / 2 + p.vx * 0.18, 0, Math.max(0, this.room.w * T - SC.VIEW_W));
    var targetY = SC.clamp(p.y + p.h / 2 - SC.VIEW_H / 2, 0, Math.max(0, this.room.h * T - SC.VIEW_H));
    this.camera.x = SC.lerp(this.camera.x, targetX, 1 - Math.pow(0.001, dt));
    this.camera.y = SC.lerp(this.camera.y, targetY, 1 - Math.pow(0.004, dt));
  };

  Game.prototype.drawBackground = function (ctx, cam) {
    SC.Art.drawBackground(ctx, this, cam);
    if (SC.Nature) SC.Nature.drawBack(ctx, this, cam);
  };

  Game.prototype.drawRoom = function (ctx, cam) {
    var room = this.room;
    var i, s;
    var palette = {
      santuario: ['#2a303b', '#4b5666'], verde: ['#2c3a34', '#5b7d66'], fuente: ['#26333a', '#4d6b78'],
      cruce: ['#2b3038', '#4c5563'], niebla: ['#2a2932', '#4a4959'], cripta: ['#282632', '#51485f'],
      minas: ['#332d2a', '#5d5048'], cima: ['#2d333e', '#556477'], archivo: ['#302c26', '#5a5044'],
      fortaleza: ['#2b2933', '#514b5d'], trono: ['#2a2438', '#574568'],
      camaras: ['#29243a', '#55476f'], secreto: ['#26313a', '#4c6570'],
      alba: ['#332c3d', '#6a6279'], pesadilla: ['#1e1730', '#4a355f'],
      aurora: ['#243240', '#4a6572']
    };
    var pal = palette[room.zone] || palette.santuario;
    if (SC.Nature) SC.Nature.drawUndergrowth(ctx, this, cam);
    for (i = 0; i < room.solids.length; i++) {
      SC.Art.drawSolid(ctx, room.solids[i], pal, cam, this.time, room.zone);
      if (SC.Nature) SC.Nature.drawSolidEdge(ctx, room.solids[i], cam, this.time, room.zone);
    }
    ctx.fillStyle = SC.shade(pal[1], 0.7);
    for (i = 0; i < room.oneway.length; i++) {
      s = room.oneway[i];
      ctx.fillRect(Math.round(s.x - cam.x), Math.round(s.y - cam.y), s.w, 5);
    }
    for (i = 0; i < room.water.length; i++) {
      s = room.water[i];
      if (SC.Nature) {
        SC.Nature.drawWater(ctx, s, cam, this.time, i, room.zone);
        continue;
      }
      ctx.fillStyle = 'rgba(80,180,200,' + (0.13 + Math.sin(this.time * 2 + i) * 0.03) + ')';
      ctx.fillRect(Math.round(s.x - cam.x), Math.round(s.y - cam.y), s.w, s.h);
      ctx.strokeStyle = 'rgba(160,225,235,0.22)'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.round(s.x - cam.x), Math.round(s.y - cam.y + 3 + Math.sin(this.time * 3) * 2));
      ctx.lineTo(Math.round(s.x + s.w - cam.x), Math.round(s.y - cam.y + 3 + Math.cos(this.time * 2.6) * 2));
      ctx.stroke();
    }
    for (i = 0; i < room.hazards.length; i++) {
      s = room.hazards[i];
      var hx = Math.round(s.x - cam.x), hy = Math.round(s.y - cam.y);
      if (room.element === 'fire') {
        var lava = ctx.createLinearGradient(0, hy, 0, hy + s.h + 6);
        lava.addColorStop(0, 'rgba(255,170,90,0.18)');
        lava.addColorStop(0.55, 'rgba(255,120,50,0.55)');
        lava.addColorStop(1, 'rgba(120,30,10,0.9)');
        ctx.fillStyle = lava;
        ctx.fillRect(hx, hy, s.w, s.h);
        ctx.fillStyle = SC.shade('#ffd27a', 0.35 + Math.sin(this.time * 4 + i) * 0.12);
        ctx.fillRect(hx, hy + 2 + Math.sin(this.time * 3 + i) * 2, s.w, 2);
        for (var lb = 0; lb < s.w / 22; lb++) {
          var lx = hx + 8 + lb * 22 + Math.sin(this.time * 2 + lb) * 4;
          ctx.fillStyle = 'rgba(255,210,130,0.30)';
          ctx.fillRect(lx, hy - 4 - (lb % 3) * 2, 3, 3);
        }
        continue;
      }
      if (room.element === 'water') {
        ctx.fillStyle = 'rgba(40,120,145,0.55)';
        ctx.fillRect(hx, hy, s.w, s.h);
        ctx.strokeStyle = 'rgba(160,230,240,0.35)';
        ctx.beginPath();
        ctx.moveTo(hx, hy + 2 + Math.sin(this.time * 3 + i) * 2);
        ctx.lineTo(hx + s.w, hy + 2 + Math.cos(this.time * 2.4 + i) * 2);
        ctx.stroke();
        continue;
      }
      if (room.element === 'air') {
        ctx.strokeStyle = 'rgba(200,225,255,0.28)';
        ctx.lineWidth = 1;
        for (var ab = 0; ab < s.w / 18; ab++) {
          var axx = hx + ab * 18;
          ctx.beginPath();
          ctx.moveTo(axx, hy + s.h);
          ctx.lineTo(axx + 5, hy + s.h - 9 - (ab % 3) * 3);
          ctx.stroke();
        }
        continue;
      }
      if (room.element === 'earth') {
        ctx.fillStyle = '#3f5a3a';
        ctx.fillRect(hx, hy + s.h - 4, s.w, 4);
        for (var eb = 0; eb < s.w / 16; eb++) {
          var exx = hx + eb * 16;
          ctx.fillStyle = eb % 2 ? '#7fa88a' : '#a7c08b';
          ctx.beginPath();
          ctx.moveTo(exx, hy + s.h);
          ctx.lineTo(exx + 5, hy + s.h - 11);
          ctx.lineTo(exx + 10, hy + s.h);
          ctx.closePath(); ctx.fill();
        }
        continue;
      }
      ctx.fillStyle = '#aeb7c2';
      for (var sp = 0; sp < s.w / 12; sp++) {
        var px = hx + sp * 12;
        ctx.beginPath(); ctx.moveTo(px, hy + s.h); ctx.lineTo(px + 6, hy); ctx.lineTo(px + 12, hy + s.h); ctx.closePath(); ctx.fill();
      }
    }
    for (i = 0; i < room.movers.length; i++) {
      var mv = room.movers[i];
      var mx = Math.round(mv.x - cam.x), my = Math.round(mv.y - cam.y);
      ctx.fillStyle = '#20252e';
      ctx.fillRect(mx, my, mv.w, mv.h);
      ctx.fillStyle = SC.shade(pal[1], 0.9);
      ctx.fillRect(mx, my, mv.w, 4);
      ctx.fillStyle = SC.shade(pal[0], 0.85);
      ctx.fillRect(mx, my + 4, mv.w, Math.max(0, mv.h - 4));
      ctx.strokeStyle = SC.shade(SC.PAL.pale, 0.16);
      ctx.lineWidth = 1;
      ctx.strokeRect(mx + 0.5, my + 0.5, mv.w - 1, mv.h - 1);
      // Rune glow so moving platforms read at a glance.
      ctx.fillStyle = SC.shade(SC.PAL.gold, 0.18 + Math.sin(this.time * 3 + i) * 0.08);
      ctx.fillRect(mx + 3, my + mv.h - 2, mv.w - 6, 2);
      ctx.fillStyle = SC.shade(SC.PAL.pale, 0.10);
      for (var mg = 0; mg < mv.w; mg += 12) ctx.fillRect(mx + mg + 4, my + 2, 4, 1);
    }
    for (i = 0; i < room.traps.length; i++) {
      var tp = room.traps[i];
      var tx = Math.round(tp.x - cam.x), ty = Math.round(tp.y - cam.y);
      if (tp.type === 'spikes') {
        var ext = tp.active ? tp.h + 8 : 4;
        ctx.fillStyle = '#0c0f14';
        ctx.fillRect(tx, ty + tp.h - 3, tp.w, 3);
        ctx.fillStyle = tp.active ? '#c9d2dc' : '#5f6975';
        var spikes = Math.max(1, Math.floor(tp.w / 10));
        for (var sp = 0; sp < spikes; sp++) {
          var sx = tx + sp * (tp.w / spikes);
          ctx.beginPath();
          ctx.moveTo(sx, ty + tp.h);
          ctx.lineTo(sx + tp.w / spikes / 2, ty + tp.h - ext);
          ctx.lineTo(sx + tp.w / spikes, ty + tp.h);
          ctx.closePath(); ctx.fill();
        }
        if (tp.active) {
          ctx.fillStyle = SC.shade(SC.PAL.red, 0.12 + Math.sin(this.time * 9) * 0.05);
          ctx.fillRect(tx, ty - 2, tp.w, tp.h + 4);
        }
      } else if (tp.type === 'dart') {
        ctx.fillStyle = '#242a33';
        ctx.fillRect(tx - 2, ty - 2, tp.w + 4, tp.h + 4);
        ctx.strokeStyle = SC.shade(pal[1], 0.9); ctx.lineWidth = 1;
        ctx.strokeRect(tx - 1.5, ty - 1.5, tp.w + 3, tp.h + 3);
        var ready = tp.timer < 0.55;
        ctx.fillStyle = ready ? SC.shade(SC.PAL.red, 0.65 + Math.sin(this.time * 16) * 0.25) : SC.shade(SC.PAL.gold, 0.3);
        ctx.fillRect(tx + (tp.dir === 'right' ? tp.w - 3 : 1), ty + tp.h / 2 - 1.5, 2, 3);
      }
    }
    for (i = 0; i < room.benches.length; i++) {
      var b = room.benches[i], bx = Math.round(b.x - cam.x), by = Math.round(b.y - cam.y);
      ctx.fillStyle = '#4a3b32'; ctx.fillRect(bx, by - 7, 48, 7);
      ctx.fillStyle = '#2a231e'; ctx.fillRect(bx + 5, by, 5, 8); ctx.fillRect(bx + 38, by, 5, 8);
      ctx.fillStyle = SC.shade(SC.PAL.gold, 0.35); ctx.fillRect(bx + 4, by - 9, 40, 2);
    }
    for (i = 0; i < room.signs.length; i++) {
      var sg = room.signs[i], sx = Math.round(sg.x - cam.x), sy = Math.round(sg.y - cam.y);
      ctx.fillStyle = '#332b24'; ctx.fillRect(sx + 10, sy, 4, 24);
      ctx.fillStyle = '#595047'; ctx.fillRect(sx + 2, sy - 10, 20, 14);
      ctx.strokeStyle = '#8a7d6b'; ctx.strokeRect(sx + 2.5, sy - 9.5, 19, 13);
    }
    for (i = 0; i < room.secrets.length; i++) {
      var sc = room.secrets[i], scx = Math.round(sc.x - cam.x), scy = Math.round(sc.y - cam.y);
      var open = this.save.secretsFound && this.save.secretsFound[sc.id];
      ctx.fillStyle = open ? SC.shade(SC.PAL.pale, 0.35) : 'rgba(138,125,107,0.28)';
      ctx.fillRect(scx, scy, 18, 18);
      ctx.strokeStyle = open ? SC.PAL.pale : '#6a6258'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(scx + 2, scy + 3); ctx.lineTo(scx + 15, scy + 12); ctx.lineTo(scx + 6, scy + 16); ctx.stroke();
    }
    for (i = 0; i < room.npcs.length; i++) {
      var n = room.npcs[i], nx = Math.round(n.x - cam.x), ny = Math.round(n.y - cam.y);
      ctx.fillStyle = '#1c1a26';
      ctx.beginPath(); ctx.ellipse(nx + 12, ny + 14, 13, 18, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#3a3348'; ctx.beginPath(); ctx.arc(nx + 12, ny - 4, 8, Math.PI, 0); ctx.fill();
      ctx.fillStyle = SC.PAL.gold; ctx.fillRect(nx + 15, ny - 5, 3, 2);
    }
    for (i = 0; i < room.exits.length; i++) {
      var ex = room.exits[i];
      if (!ex.to) continue;
      var exr = ex.rect;
      var ok = this.canPass(ex);
      ctx.fillStyle = ok ? SC.shade(SC.PAL.pale, 0.07) : SC.shade(SC.PAL.red, 0.10);
      ctx.fillRect(Math.round(exr.x - cam.x), Math.round(exr.y - cam.y), exr.w, exr.h);
    }
  };

  Game.prototype.render = function () {
    var ctx = this.ctx;
    ctx.clearRect(0, 0, SC.VIEW_W, SC.VIEW_H);
    if (!this.room || !this.player) {
      if (this.mode === 'title') SC.UI.drawTitle(ctx, this);
      else if (this.mode === 'slots') SC.UI.drawSlots(ctx, this);
      else if (this.mode === 'options') SC.UI.drawOptions(ctx, this);
      else if (this.mode === 'codex' || this.mode === 'help') SC.UI.drawCodex(ctx, this);
      return;
    }
    var cam = { x: Math.round(this.camera.x), y: Math.round(this.camera.y) };
    if (this.shakeT > 0) {
      cam.x += Math.round(SC.rand(-this.shakeAmp, this.shakeAmp));
      cam.y += Math.round(SC.rand(-this.shakeAmp, this.shakeAmp));
    }
    this.drawBackground(ctx, cam);
    if (SC.FX) SC.FX.drawBack(ctx, this, cam);
    if (SC.Weather) SC.Weather.drawBack(ctx, this, cam);
    this.drawRoom(ctx, cam);
    var i;
    for (i = 0; i < this.pickups.length; i++) this.pickups[i].draw(ctx, cam);
    for (i = 0; i < this.enemies.length; i++) this.enemies[i].draw(ctx, cam);
    for (i = 0; i < this.bosses.length; i++) this.bosses[i].draw(ctx, cam);
    if (this.shade) this.shade.draw(ctx, cam);
    if (!this.player.dead || this.deathFade < 0.6) this.player.draw(ctx, cam);
    for (i = 0; i < this.projectiles.length; i++) this.projectiles[i].draw(ctx, cam);
    for (i = 0; i < this.particles.length; i++) this.particles[i].draw(ctx, cam);
    if (SC.Nature) SC.Nature.drawFront(ctx, this, cam);
    if (SC.Weather) SC.Weather.drawFront(ctx, this, cam);
    if (SC.FX) { SC.FX.drawWorld(ctx, this, cam); SC.FX.drawScreen(ctx, this); }

    ctx.fillStyle = 'rgba(3,5,9,0.18)'; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
    if (this.mode !== 'title') SC.UI.drawHUD(ctx, this);
    if (SC.FX && this.mode !== 'title') SC.FX.drawRoomBanner(ctx, this);
    if (this.activeBoss && !this.activeBoss.dead) SC.UI.drawBoss(ctx, this);
    SC.UI.drawPrompt(ctx, this);
    SC.UI.drawToast(ctx, this);
    SC.UI.drawDialog(ctx, this);
    if (this.mode === 'pause') SC.UI.drawPause(ctx, this);
    if (this.mode === 'shop') SC.UI.drawShop(ctx, this);
    if (this.mode === 'slots') SC.UI.drawSlots(ctx, this);
    if (this.mode === 'options') SC.UI.drawOptions(ctx, this);
    if (this.mode === 'codex' || this.mode === 'help') SC.UI.drawCodex(ctx, this);
    if (this.mode === 'title') {
      ctx.fillStyle = 'rgba(5,7,12,0.72)'; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
      SC.UI.drawTitle(ctx, this);
    }
    if (this.mode === 'dead') SC.UI.drawGameOver(ctx, this);
    if (this.mode === 'ending') SC.UI.drawEnding(ctx, this);
    if (this.cine && SC.Cinematic) SC.Cinematic.draw(ctx, this);
  };

  SC.Game = Game;
  if (typeof window !== 'undefined') {
    window.addEventListener('load', function () {
      var canvas = document.getElementById('game');
      if (!canvas) return;
      var game = new SC.Game(canvas);
      window.game = game;
      canvas.focus();
      canvas.addEventListener('click', function () { SC.Audio.resume(); canvas.focus(); });
      window.addEventListener('beforeunload', function () { if (game.mode !== 'title') game.saveGame(); });
    });
  }
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
