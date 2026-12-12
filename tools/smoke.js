'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const files = ['utils', 'gfx', 'art', 'props', 'textures', 'nature', 'weather', 'fx', 'input', 'audio', 'world', 'content', 'levels', 'regions', 'entities', 'player', 'sprites', 'hero', 'ui', 'cinematic', 'game', 'spellfx', 'masks', 'lore', 'tierras', 'aldeas', 'ecos'];

const noop = () => {};
const ctxMethods = [
  'clearRect', 'fillRect', 'strokeRect', 'beginPath', 'closePath', 'moveTo', 'lineTo',
  'fill', 'stroke', 'ellipse', 'arc', 'quadraticCurveTo', 'bezierCurveTo', 'save',
  'restore', 'translate', 'scale', 'rotate', 'fillText', 'strokeText', 'clip', 'setTransform', 'drawImage', 'rect'
];
function makeCtx() {
  const c = {};
  for (const m of ctxMethods) c[m] = noop;
  c.createLinearGradient = () => ({ addColorStop: noop });
  c.createRadialGradient = () => ({ addColorStop: noop });
  c.createPattern = () => ({});
  c.measureText = (s) => ({ width: s.length * 8 });
  return c;
}

global.window = global;
global.document = {
  getElementById: () => null,
  createElement: (tag) => ({ width: 0, height: 0, getContext: () => makeCtx() })
};
Object.defineProperty(global, 'navigator', { value: { getGamepads: () => [] }, configurable: true });
global.addEventListener = noop;
global.requestAnimationFrame = undefined;
const store = new Map();
global.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
};

const context = vm.createContext(global);
const inlineFile = process.env.SC_SMOKE_INLINE;
if (inlineFile) {
  const file = path.join(root, inlineFile);
  const html = fs.readFileSync(file, 'utf8');
  const tags = html.match(/<script>[\s\S]*?<\/script>/g) || [];
  if (tags.length !== files.length) throw new Error('FALLO: número de módulos inline incorrecto');
  tags.forEach((tag, i) => {
    const code = tag.slice('<script>'.length, -'</script>'.length);
    vm.runInContext(code, context, { filename: file + '#' + (i + 1) });
  });
} else {
  for (const name of files) {
    const file = path.join(root, 'src', name + '.js');
    vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
  }
}

const SC = global.SC;
const canvas = { getContext: () => makeCtx(), focus: noop, addEventListener: noop };
const game = new SC.Game(canvas);
SC.Cinematic.disabled = true;

function press(name) {
  SC.Input.rawDown[name] = true;
  game.update(1 / 60);
  game.render();
}
function release(name) {
  SC.Input.rawDown[name] = false;
  game.update(1 / 60);
  game.render();
}
function tick(n, keys) {
  for (let i = 0; i < n; i++) {
    if (keys) for (const k of keys) SC.Input.rawDown[k] = true;
    game.update(1 / 60);
    game.render();
  }
  if (keys) for (const k of keys) SC.Input.rawDown[k] = false;
}
function check(label, cond) {
  if (!cond) throw new Error('FALLO: ' + label);
  console.log('ok - ' + label);
}

check('estado inicial = title', game.mode === 'title');
check('versión 0.12', SC.VERSION === '0.12');
check('menú título ampliado', game.titleOptions.length >= 5 &&
  ['new', 'slots', 'options', 'codex', 'help'].every(a => game.titleOptions.some(o => o.act === a)));
check('contenido amplio', SC.World.ids.length >= 113 && SC.WEAPONS.length === 49 &&
  SC.SPELLS.length === 19 && Object.keys(SC.BOSS_ARCHETYPES).length === 56 &&
  Object.keys(SC.LORE).length === 150 && SC.SECRETS.length === 27);
check('capa de efectos presente', !!SC.FX && typeof SC.FX.drawWorld === 'function' &&
  typeof SC.FX.drawScreen === 'function' && typeof SC.FX.drawRoomBanner === 'function');
check('motor de audio con ambiente y mezcla', typeof SC.Audio.ambient === 'function' &&
  typeof SC.Audio.musicVoice === 'function' && typeof SC.Audio.musicNoise === 'function');
const zoneNames = Array.from(new Set(SC.World.ids.map(id => SC.World.get(id).zone))).sort();
check('zonas con textura propia', zoneNames.length >= 20);
for (const zone of zoneNames) {
  check('textura procedural: ' + zone, !!SC.Textures.canvas(zone));
  check('patrón repetible: ' + zone, !!SC.Textures.pattern(makeCtx(), zone));
}
press('interact'); release('interact');
check('nueva partida arranca', game.mode === 'play' && game.room.id === 'santuario');
check('jugador con 6 máscaras', game.player.health === 6 && game.player.maxHealth === 6);
check('arma inicial equipada', game.player.weapon === 'una' && game.player.ownedWeapons.length === 1);
game.player.ownWeapon('cuchillo');
game.player.selectWeapon('una');
press('weapon'); release('weapon');
check('Q cambia de arma', game.player.weapon === 'cuchillo' && game.player.weaponDef().speed < 0.3);
game.player.selectWeapon('una');
check('catálogo de hechizos', SC.SPELLS.length === 19 && game.player.spell === 'espiritu');
['llama', 'rayo', 'escudo', 'parpadeo', 'lluvia'].forEach(id => game.player.ownSpell(id));
game.player.soul = 100;
game.player.selectSpell('rayo');
check('rayo lanzado', game.castSpell(game.player) && game.player.soul === 58 && game.player.spellCd > 0);
game.player.spellCd = 0;
game.player.selectSpell('escudo');
game.castSpell(game.player);
check('escudo de alma activo', game.player.spellShieldT > 0);
game.player.spellCd = 0;
game.player.selectSpell('parpadeo');
const blinkX = game.player.x;
game.castSpell(game.player);
check('parpadeo desplaza', Math.abs(game.player.x - blinkX) > 30);
game.player.spellCd = 0;
game.player.soul = 100;
game.player.selectSpell('lluvia');
game.castSpell(game.player);
check('lluvia genera astillas', game.projectiles.filter(p => p.type === 'magic').length >= 10);
game.projectiles.length = 0;
game.player.ownSpell('meteoro');
game.player.soul = 100;
game.player.spellCd = 0;
game.player.selectSpell('meteoro');
check('meteoro lanza fragmentos explosivos', game.castSpell(game.player) &&
  game.projectiles.filter(p => p.explode > 0).length >= 3);
game.projectiles.length = 0;
game.player.ownSpell('eco');
game.player.soul = 100;
game.player.spellCd = 0;
game.player.selectSpell('eco');
check('eco genera ecos teledirigidos', game.castSpell(game.player) &&
  game.projectiles.filter(p => p.homing > 0).length >= 3);
game.projectiles.length = 0;
game.player.selectSpell('espiritu');
game.player.soul = 100;
game.player.spellCd = 0;
game.player.parryDir = game.player.dir;
game.player.parryT = 0.2;
game.player.parryCd = 0;
game.player.soul = 40;
const beforeParry = game.player.health, soulParry = game.player.soul;
check('parry bloquea daño', game.player.damage(1, game.player.x + 60) === false &&
  game.player.health === beforeParry && game.player.soul > soulParry && game.player.parrySuccessT > 0);
game.player.parryT = 0.2;
game.player.parryCd = 0;
game.spawnProjectile({ x: game.player.x + 60, y: game.player.y + 10, vx: -200, vy: 0, dmg: 1, type: 'acid', owner: 'enemy', life: 2 });
game.player.damage(1, game.player.x + 60);
check('parry devuelve proyectil', game.projectiles.some(p => p.owner === 'player' && p.type === 'nail'));
game.projectiles.length = 0;
game.player.parrySuccessT = 0;
game.hitStop = 0;
game.player.combo = 2;
game.player.comboT = 0.5;
game.player.attackCd = 0;
press('attack');
check('combo pesado', game.player.heavy === true && game.player.combo === 3);
release('attack');
game.player.combo = 0;
game.player.comboT = 0;
game.player.heavy = false;
game.player.attackCd = 0;
game.player.ownWeapon('campana_alma');
game.player.selectWeapon('campana_alma');
game.projectiles.length = 0;
press('attack'); release('attack');
check('arma radial dispara en círculo', game.projectiles.filter(p => p.type === 'nail').length >= 8);
game.player.selectWeapon('una');
game.projectiles.length = 0;

tick(90, ['right']);
tick(40, ['right', 'jump']);
tick(60, ['attack']);
tick(30, ['left']);
check('movimiento sin errores', game.player.x > 0 && game.player.y < 600);

game.player.x = 6 * SC.TILE;
game.player.y = 20 * SC.TILE;
game.player.vx = 0; game.player.vy = 0;
game.findInteraction();
check('banco detectado', !!game.promptAction && game.promptAction.type === 'bench');
press('interact'); release('interact');
check('guardado en banco', game.save.bench.room === 'santuario');

game.player.x = 4 * SC.TILE;
game.player.y = 20 * SC.TILE;
game.findInteraction();
check('letrero detectado', !!game.promptAction && game.promptAction.type === 'sign');
press('interact'); release('interact');
check('diálogo abierto', game.mode === 'dialog');
press('interact'); release('interact');
press('interact'); release('interact');
check('diálogo cerrado', game.mode === 'play');

const shopNpc = SC.World.get('santuario').npcs.find(n => n.type === 'tienda');
game.player.x = shopNpc.x;
game.player.y = shopNpc.y;
game.findInteraction();
check('tienda detectada', !!game.promptAction && game.promptAction.type === 'shop');
press('interact'); release('interact');
check('tienda abierta', game.mode === 'shop');
press('pause'); release('pause');
check('tienda cerrada', game.mode === 'play');

press('pause'); release('pause');
check('pausa abierta', game.mode === 'pause');
press('right'); release('right');
check('pestaña cambiada', game.ui.tab === 1);
press('pause'); release('pause');
check('pausa cerrada', game.mode === 'play');

tick(50);
game.player.abilities.dash = true;
game.player.abilities.doublejump = true;
game.player.abilities.walljump = true;
game.player.soul = 100;
press('spell'); release('spell');
check('hechizo lanzado', game.projectiles.length > 0 || game.player.soul < 100);
press('heal'); release('heal');
tick(25);
check('curación aplicada', game.player.soul < 100);

for (const id of SC.World.ids) {
  game.enterRoom(id, { x: 24 * SC.TILE, y: 19 * SC.TILE }, true);
  tick(10);
  check('sala renderizada: ' + id, game.room.id === id && game.enemies.length >= 0);
}

const wideRoom = SC.World.get('santuario');
check('salas ampliadas con trampas y plataformas', wideRoom.w === 96 &&
  wideRoom.movers.length > 0 && wideRoom.traps.length > 0);
game.enterRoom('santuario', { x: 6 * SC.TILE, y: 20 * SC.TILE }, true);
const mover0 = game.room.movers[0];
const moverStart = mover0.x + mover0.y;
game.updateMovers(0.5);
check('plataformas móviles se desplazan', mover0.x + mover0.y !== moverStart);
let sawActiveTrap = false;
for (let i = 0; i < 200 && !sawActiveTrap; i++) {
  game.updateTraps(1 / 60);
  sawActiveTrap = game.room.traps.some(t => t.active);
}
check('pinchos alternan estado', sawActiveTrap);
check('habitaciones ocultas conectadas', ['secreto7', 'secreto8', 'secreto9', 'secreto10',
  'secreto11', 'secreto12', 'secreto13', 'secreto14'].every(id => {
  const r = SC.World.get(id);
  return !!r && r.exits.some(ex => !!ex.to);
}));

game.enterRoom('santuario', { x: 4 * SC.TILE, y: 20 * SC.TILE }, true);
game.player.geo = 500;
game.buildShop();
game.ui.shopIndex = 0;
check('tienda paginada', game.shopPages() >= 2 && game.shopVisible().length <= 6);
game.shopPage = 1;
check('segunda página de tienda', game.shopVisible().length > 0 && game.shopVisible()[0] !== game.shopItems[0]);
game.shopPage = 0;
game.buyItem();
check('compra realizada', game.player.geo === 350 && game.save.shopBought.mask === true);

game.player.health = 1;
game.player.invuln = 0;
game.player.damage(1, 0);
tick(2);
check('muerte detectada', game.mode === 'dead' || game.player.dead);
tick(180);
check('renacimiento en banco', game.mode === 'play' && game.player.health > 0);
check('sombra creada', !!game.save.shade);

game.enterRoom('niebla', { x: 10 * SC.TILE, y: 20 * SC.TILE }, true);
const guardian = game.bosses.find(b => b.kind === 'guardian');
check('guardián presente', !!guardian);
guardian.hp = 0;
game.bossDefeated(guardian);
check('guardián derrotado', game.save.defeated.guardian === true);
check('puerta del guardián abierta', game.canPass(SC.World.get('niebla').exits.find(e => e.requires === 'bossGuardian')));

game.enterRoom('trono', { x: 10 * SC.TILE, y: 20 * SC.TILE }, true);
const vacio = game.bosses[0];
vacio.hp = 0;
game.bossDefeated(vacio);
check('final desbloqueado', game.mode === 'ending');
tick(240);
game.render();

game.saveGame();
check('partida guardada en localStorage', !!localStorage.getItem('sueno_de_ceniza_save_v1'));
game.updateTitleOptions();
check('opción continuar disponible', game.titleOptions.some(o => o.act === 'continue'));

game.options.difficulty = 'facil';
game.saveOptions();
check('opciones persistidas', SC.DIFFICULTY_MULT === 0.55 && !!localStorage.getItem('sueno_de_ceniza_options_v1'));
game.player.ownedCharms.push('heart');
game.ui.charmIndex = 4;
game.toggleCharm();
check('franja corazón amplía el límite', game.player.healthCap() === game.player.maxHealth + 1);
game.player.health = game.player.healthCap();
game.toggleCharm();
check('retirar corazón ajusta la vida', game.player.health === game.player.maxHealth);
game.slot = 2;
game.player.geo = 777;
game.saveGame();
check('ranura 2 guardada', !!localStorage.getItem('sueno_de_ceniza_save_v1_s2'));
const savedSpells = JSON.parse(localStorage.getItem('sueno_de_ceniza_save_v1_s2'));
check('hechizos persistidos', savedSpells.spell === game.player.spell && savedSpells.ownedSpells.includes('lluvia'));
game.slot = 1;

for (const mode of ['slots', 'options', 'codex', 'help']) {
  game.mode = mode;
  game.render();
  check('menú renderizado: ' + mode, game.mode === mode);
}
game.mode = 'play';
game.player.sitting = false;

const sanctuary = SC.World.get('santuario');
const hiddenWall = sanctuary.secrets.find(s => s.id === 'muroSantuario');
game.enterRoom('santuario', { x: hiddenWall.x, y: hiddenWall.y - 12 }, true);
game.findInteraction();
check('secreto detectado', !!game.promptAction && game.promptAction.type === 'secret');
press('interact'); release('interact');
check('secreto abre sala', game.room.id === 'secreto1');
const secretWeapon = game.pickups.find(pk => pk.type === 'weapon:lanza_vacio');
check('arma secreta presente', !!secretWeapon);
game.applyPickup(secretWeapon);
check('arma secreta obtenida', game.player.ownedWeapons.includes('lanza_vacio'));
const secretSpell = game.pickups.find(pk => pk.type === 'spell:escudo');
check('hechizo secreto presente', !!secretSpell);
game.applyPickup(secretSpell);
check('hechizo secreto obtenido', game.player.ownedSpells.includes('escudo'));

game.enterRoom('camara1', { x: 12 * SC.TILE, y: 19 * SC.TILE }, true);
const carcelero = game.bosses[0];
check('jefe de cámara con arquetipo', !!carcelero && !!carcelero.def && carcelero.def.name === 'EL CARCELERO');
check('patrones del jefe', SC.BOSS_ARCHETYPES.carcelero.patterns.every(p => carcelero.pickAttack(game) !== null));
carcelero.hp = 0;
game.bossDefeated(carcelero);
check('jefe de cámara derrotado', game.save.defeated.carcelero === true);

const camExit = SC.World.get('camara1').exits.find(e => e.to === 'camara2');
game.player.x = camExit.rect.x + 2;
game.player.y = camExit.rect.y + 2;
game.exitCooldown = 0;
game.processExits();
check('salida de cámara usa spawn en píxeles', game.room.id === 'camara2' && Math.abs(game.player.x - 4 * SC.TILE) < 2);

game.enterRoom('camara15', { x: 12 * SC.TILE, y: 19 * SC.TILE }, true);
const nihil = game.bosses[0];
check('jefe final de cámaras', !!nihil && nihil.maxHp === 44 && nihil.def.phases === 3);
nihil.hp = 0;
game.bossDefeated(nihil);
check('final verdadero desbloqueado', game.mode === 'ending' && game.endingFinal &&
  game.player.ownedWeapons.includes('espada_trono'));
game.mode = 'play';

check('puerta del alba bloqueada por Nihil', SC.World.get('camara15').exits.some(e =>
  e.to === 'alba1' && e.requires === 'boss:nihil'));
game.enterRoom('alba1', { x: 4 * SC.TILE, y: 20 * SC.TILE }, true);
const semilla = game.bosses[0];
check('jefe del alba presente', !!semilla && semilla.def.name === 'LA SEMILLA GRIS');
check('salida del alba bloqueada', !game.canPass(SC.World.get('alba1').exits.find(e => e.to === 'alba2')));
semilla.hp = 0;
game.bossDefeated(semilla);
check('salida del alba abierta', game.canPass(SC.World.get('alba1').exits.find(e => e.to === 'alba2')));
game.enterRoom('alba5', { x: 4 * SC.TILE, y: 20 * SC.TILE }, true);
const daga = game.pickups.find(pk => pk.type === 'weapon:daga_bruma');
check('daga de bruma disponible', !!daga);
game.applyPickup(daga);
check('daga de bruma obtenida', game.player.ownedWeapons.includes('daga_bruma'));
game.enterRoom('alba6', { x: 4 * SC.TILE, y: 20 * SC.TILE }, true);
const sol = game.bosses[0];
sol.hp = 0;
game.bossDefeated(sol);
check('el sol mentiroso abre la grieta, no termina el juego', game.mode !== 'ending' &&
  game.player.ownedWeapons.includes('baston_amanecer') && game.player.ownedSpells.includes('aurora') &&
  game.canPass(SC.World.get('alba6').exits.find(e => e.to === 'brote')));
game.mode = 'play';

// ---- Acto V: Las Tierras de Senisa ----
const T5 = SC.TIERRAS;
check('20 salas con jefe en las tierras', T5.ROOMS.length === 20 && T5.ROOMS.every(r => r.bosses.length === 1 && SC.BOSS_ARCHETYPES[r.bosses[0].type]));
check('los tres últimos jefes y Senisa aprenden del jugador', ['ecoinverso', 'cantora', 'guardiana', 'senisa'].every(k => SC.BOSS_ARCHETYPES[k].adaptive));
check('Senisa tiene tres fases', SC.BOSS_ARCHETYPES.senisa.phases === 3);
check('todas las salas nuevas con lore', T5.ROOMS.every(r => SC.LORE[r.id]) && T5.ROOMS.every(r => SC.LORE[SC.BOSS_ARCHETYPES[r.bosses[0].type].lore]));
check('seis salas ocultas enlazadas', T5.HIDDEN.length === 6 && T5.HIDDEN.every(h => SC.World.get(h.from).secrets.some(s => s.to === h.id)));
check('la antesala exige las cuatro tierras', !game.canPass(SC.World.get('brote').secrets.find(e => e.to === 'senisa1')));
['obelisco', 'faro', 'cenizo', 'cartografo'].forEach(k => { game.save.defeated[k] = true; });
check('la antesala se abre con las cuatro tierras', game.canPass(SC.World.get('brote').secrets.find(e => e.to === 'senisa1')));
// IA que aprende: simulamos a un jugador que salta y esprinta mucho.
game.enterRoom('senisa4', { x: 4 * SC.TILE, y: 20 * SC.TILE }, true);
const sen = game.bosses[0];
sen.intro = 0;
for (let i = 0; i < 400; i++) {
  game.player.onGround = i % 40 < 8; game.player.vy = game.player.onGround ? 0 : -100;
  game.player.dashT = i % 50 < 6 ? 0.1 : 0;
  sen.update(0.016, game);
}
check('Senisa registra tu forma de jugar', sen.learn.air > 0.1 && sen.learn.dash > 0.1);
check('Senisa vive tras la simulación', !sen.dead && isFinite(sen.x) && isFinite(sen.y));
sen.hp = 0;
game.bossDefeated(sen);
check('derrotar a Senisa da el final verdadero', game.mode === 'ending' && game.endingDawn);
game.mode = 'play';
// Máscaras nuevas
['cantera', 'nube', 'perla', 'magma', 'cartografo', 'senisa'].forEach(id => {
  game.player.ownedMasks.push(id);
  SC.Masks.equip(game.player, id);
  game.enterRoom('brote', { x: 4 * SC.TILE, y: 20 * SC.TILE }, true);
  for (let i = 0; i < 30; i++) SC.Masks.tick(game.player, 0.016, game, game.input || { isDown: () => false });
});
check('máscaras nuevas funcionan sin errores', true);
// Enemigos nuevos
['cuervo', 'polilla', 'babosa', 'topillo', 'escorpion', 'cangrejo', 'medusa_m', 'salamandra_m', 'nube', 'sombra_m'].forEach(k => {
  game.enterRoom('brote', { x: 4 * SC.TILE, y: 20 * SC.TILE }, true);
  game.enemies.length = 0;
  game.spawnEnemy({ kind: k, x: 12 * SC.TILE, y: 20 * SC.TILE, hp: 3 });
  for (let i = 0; i < 300; i++) { game.player.x = 10 * SC.TILE + (i % 100); game.enemies.forEach(e => e.update(0.016, game)); }
  const e = game.enemies[0];
  check('enemigo nuevo estable: ' + k, e && isFinite(e.x) && isFinite(e.y));
});

check('muros secretos de la pesadilla', [['pesadilla1', 'secreto11'], ['pesadilla2', 'secreto12'],
  ['pesadilla4', 'secreto13'], ['pesadilla5', 'secreto14']].every(([from, to]) =>
  SC.World.get(from).secrets.some(s => s.to === to)));

check('puerta de la pesadilla sellada por Nihil', SC.World.get('camara15').exits.some(e =>
  e.to === 'pesadilla1' && e.requires === 'boss:nihil'));
const nightmare = [
  ['pesadilla1', 'vigia', 'pesadilla2'],
  ['pesadilla2', 'devorador', 'pesadilla3'],
  ['pesadilla3', 'reina', 'pesadilla4'],
  ['pesadilla4', 'titan', 'pesadilla5'],
  ['pesadilla5', 'durmiente', null]
];
for (const [roomId, bossKind, next] of nightmare) {
  game.enterRoom(roomId, { x: 34 * SC.TILE, y: 20 * SC.TILE }, true);
  check('sala de pesadilla renderizada: ' + roomId, game.room.id === roomId && game.room.w === 72);
  const boss = game.bosses.find(b => b.kind === bossKind);
  check('jefe de pesadilla presente: ' + bossKind, !!boss && !!boss.def &&
    boss.def.phases === 3 && boss.def.patterns.length >= 4);
  boss.hp = 0;
  game.bossDefeated(boss);
  check('jefe de pesadilla derrotado: ' + bossKind, game.save.defeated[bossKind] === true);
  if (next) {
    check('puerta abierta tras ' + bossKind, game.canPass(game.room.exits.find(e => e.to === next)));
    game.mode = 'play';
  }
}
check('final de pesadilla desbloqueado', game.mode === 'ending' && game.endingNightmare &&
  game.player.ownedWeapons.includes('corona_sueno') && game.player.ownedSpells.includes('gravedad'));
game.mode = 'play';

check('cripta del alba sellada por el Durmiente', SC.World.get('camara15').exits.some(e =>
  e.to === 'aurora1' && e.requires === 'boss:durmiente'));
game.enterRoom('aurora1', { x: 4 * SC.TILE, y: 20 * SC.TILE }, true);
check('cripta del alba renderizada', game.room.id === 'aurora1' && game.room.zone === 'aurora');
check('nuevos enemigos en la cripta', ['knight', 'siren', 'thorn'].every(k =>
  game.enemies.some(e => e.kind === k)));
check('variantes de élite', game.enemies.some(e => e.elite && e.maxHp > 5 && e.tier === 2));
game.enterRoom('aurora3', { x: 4 * SC.TILE, y: 20 * SC.TILE }, true);
check('última cripta abierta tras el Durmiente', game.canPass(SC.World.get('aurora3').exits.find(e => e.to === 'aurora4')));
game.enterRoom('aurora4', { x: 4 * SC.TILE, y: 20 * SC.TILE }, true);
const auroraBoss = game.bosses[0];
check('jefe de la aurora presente', !!auroraBoss && auroraBoss.kind === 'aurora' &&
  auroraBoss.def.phases === 3);
auroraBoss.hp = 0;
game.bossDefeated(auroraBoss);
check('recompensa de la aurora', game.player.ownedWeapons.includes('filo_aurora') &&
  game.player.ownedSpells.includes('amanecer') && game.mode === 'play');
game.player.soul = 100;
game.player.spellCd = 0;
game.player.selectSpell('amanecer');
check('hechizo amanecer lanza rayos', game.castSpell(game.player) &&
  game.projectiles.filter(p => p.type === 'magic' && p.homing > 0).length >= 12);
game.projectiles.length = 0;
game.mode = 'play';

let badSpawns = 0;
for (const id of SC.World.ids) {
  const room = SC.World.get(id);
  for (const ex of room.exits) {
    if (!ex.to) continue;
    if (ex.spawn.x < SC.TILE * 2 || ex.spawn.y < SC.TILE * 2) badSpawns++;
  }
}
check('salidas usan coordenadas de píxel', badSpawns === 0);
check('códex con entradas', SC.UI.codexEntries(game).length === SC.STORY.length + Object.keys(SC.LORE).length);


// ---- Máscaras de poder ----
{
  const p = game.player;
  check('18 máscaras con datos completos', SC.MASKS.length === 18 && SC.MASKS.every(m => m.id && m.name && m.color && m.accent && m.ability && m.desc && m.kind) &&
    new Set(SC.MASKS.map(m => m.id)).size === 18 && new Set(SC.MASKS.map(m => m.ability)).size === 18);
  p.ownedMasks = []; p.mask = '';
  const first = SC.Masks.unlockNext(game, 'verde');
  check('la máscara del mapa desbloquea la temática de la zona', first && first.id === 'raiz' && p.mask === 'raiz');
  const second = SC.Masks.unlockNext(game, 'verde');
  check('la segunda del mismo bioma da otra distinta', second && second.id !== 'raiz' && p.ownedMasks.length === 2);
  SC.MASKS.forEach(m => { if (p.ownedMasks.indexOf(m.id) < 0) p.ownedMasks.push(m.id); });
  check('equipar y ciclar máscaras', SC.Masks.equip(p, 'eco') && p.mask === 'eco' && SC.Masks.cycle(p, 1) && p.mask !== 'eco');
  p.mask = 'eco';
  check('Eco abarata hechizos', SC.Masks.spellCost(p, 40) === 24);
  p.mask = 'tormenta'; check('Tormenta acelera ataques', SC.Masks.swingMult(p) < 0.8);
  p.mask = 'marea'; check('Marea acelera el esprint', SC.Masks.dashCdMult(p) < 0.5);
  p.mask = 'hierro'; check('Velador mejora el parry', SC.Masks.parryCdMult(p) < 0.5 && SC.Masks.parryExtra(p) > 0);
  p.mask = 'carmesi'; p.health = 2; check('Carmesí da daño extra con poca vida', SC.Masks.dmgBonus(p) === 1);
  p.health = 5; check('Carmesí no actúa con vida alta', SC.Masks.dmgBonus(p) === 0);
  p.mask = 'raiz'; check('Raíz ignora pinchos', SC.Masks.ignoresHazard(p, { element: '' }) && !SC.Masks.ignoresHazard(p, { element: 'fire' }));
  p.mask = 'vela'; p.velaUsed = false; p.health = 1; p.invuln = 0; p.dead = false;
  p.damage(1, p.x + 50);
  check('Última Vela salva de un golpe mortal una vez', !p.dead && p.health === 1 && p.velaUsed);
  p.invuln = 0; p.damage(1, p.x + 50);
  check('Última Vela no se repite en la misma sala', p.dead);
  p.dead = false; p.health = p.healthCap(); p.invuln = 0; p.velaUsed = false;
  p.mask = 'ascua'; game.enemies.length = 0;
  game.spawnEnemy({ kind: 'crawler', x: p.x + 80, y: p.y, hp: 1 }); game.spawnEnemy({ kind: 'crawler', x: p.x + 110, y: p.y, hp: 5 });
  game.enemies[0].dead = true; SC.Masks.onKill(game, game.enemies[0], p);
  check('Ascua explota al matar', game.enemies[1].hp < 5);
  p.mask = 'escarcha'; game.enemies.length = 0; game.spawnEnemy({ kind: 'crawler', x: p.x + 60, y: p.y, hp: 5 });
  SC.Masks.onDash(p, game); check('Escarcha congela al esprintar', game.enemies[0].stun >= 1.2);
  p.mask = 'viento'; p.onGround = false; p.vy = 200; p.wallSlide = 0; p.dashT = 0;
  check('Viento planea con salto pulsado', SC.Masks.gliding(p, { isDown: () => true }) && !SC.Masks.gliding(p, { isDown: () => false }));
  p.mask = 'alba'; p.maskCount = 2; p.attackKind = 'side'; const np = game.projectiles.length; SC.Masks.onSwing(p, game);
  check('Alba lanza rayo cada tercer golpe', game.projectiles.length === np + 1);
  p.mask = 'sombra'; check('Sombra da invulnerabilidad tras esprintar', SC.Masks.dashInvuln(p) > 0.3);
  p.mask = 'raiz'; game.saveGame(); check('máscaras se guardan', game.save.ownedMasks.length >= 12 && game.save.mask === 'raiz');
  game.mode = 'pause'; game.ui.tab = 7; game.ui.maskIndex = 3; game.render();
  check('pestaña de máscaras dibuja', true);
  game.mode = 'play'; p.mask = '';
}

check('bancos con coordenadas válidas', SC.World.ids.every(id => SC.World.get(id).benches.every(b => Number.isFinite(b.x) && Number.isFinite(b.y))));
console.log('\nSmoke test completado: ' + SC.World.ids.length + ' salas, ' + SC.WEAPONS.length + ' armas, ' +
  SC.SPELLS.length + ' hechizos, parry, ' + Object.keys(SC.BOSS_ARCHETYPES).length + ' arquetipos, ' + files.length + ' módulos.');
