'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const files = ['utils', 'input', 'audio', 'world', 'content', 'entities', 'player', 'ui', 'game'];

const noop = () => {};
const ctxMethods = [
  'clearRect', 'fillRect', 'strokeRect', 'beginPath', 'closePath', 'moveTo', 'lineTo',
  'fill', 'stroke', 'ellipse', 'arc', 'quadraticCurveTo', 'bezierCurveTo', 'save',
  'restore', 'translate', 'scale', 'rotate', 'fillText', 'strokeText', 'clip', 'setTransform'
];
function makeCtx() {
  const c = {};
  for (const m of ctxMethods) c[m] = noop;
  c.createLinearGradient = () => ({ addColorStop: noop });
  c.createRadialGradient = () => ({ addColorStop: noop });
  c.measureText = (s) => ({ width: s.length * 8 });
  return c;
}

global.window = global;
global.document = { getElementById: () => null };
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
for (const name of files) {
  const file = path.join(root, 'src', name + '.js');
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
}

const SC = global.SC;
const canvas = { getContext: () => makeCtx(), focus: noop, addEventListener: noop };
const game = new SC.Game(canvas);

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
check('menú título ampliado', game.titleOptions.length >= 5 &&
  ['new', 'slots', 'options', 'codex', 'help'].every(a => game.titleOptions.some(o => o.act === a)));
check('contenido amplio', SC.World.ids.length === 32 && SC.WEAPONS.length === 21 &&
  Object.keys(SC.BOSS_ARCHETYPES).length === 15 && Object.keys(SC.LORE).length === 40);
press('interact'); release('interact');
check('nueva partida arranca', game.mode === 'play' && game.room.id === 'santuario');
check('jugador con 5 máscaras', game.player.health === 5);
check('arma inicial equipada', game.player.weapon === 'una' && game.player.ownedWeapons.length === 1);
game.player.ownWeapon('cuchillo');
game.player.selectWeapon('una');
press('weapon'); release('weapon');
check('Q cambia de arma', game.player.weapon === 'cuchillo' && game.player.weaponDef().speed < 0.3);
game.player.selectWeapon('una');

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

game.player.x = 41 * SC.TILE;
game.player.y = 20 * SC.TILE;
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

game.enterRoom('santuario', { x: 4 * SC.TILE, y: 20 * SC.TILE }, true);
game.player.geo = 500;
game.buildShop();
game.ui.shopIndex = 0;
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
game.slot = 2;
game.player.geo = 777;
game.saveGame();
check('ranura 2 guardada', !!localStorage.getItem('sueno_de_ceniza_save_v1_s2'));
game.slot = 1;

for (const mode of ['slots', 'options', 'codex', 'help']) {
  game.mode = mode;
  game.render();
  check('menú renderizado: ' + mode, game.mode === mode);
}
game.mode = 'play';
game.player.sitting = false;

game.enterRoom('santuario', { x: 45 * SC.TILE, y: 19 * SC.TILE }, true);
game.findInteraction();
check('secreto detectado', !!game.promptAction && game.promptAction.type === 'secret');
press('interact'); release('interact');
check('secreto abre sala', game.room.id === 'secreto1');
const secretWeapon = game.pickups.find(pk => pk.type === 'weapon:lanza_vacio');
check('arma secreta presente', !!secretWeapon);
game.applyPickup(secretWeapon);
check('arma secreta obtenida', game.player.ownedWeapons.includes('lanza_vacio'));

game.enterRoom('camara1', { x: 12 * SC.TILE, y: 19 * SC.TILE }, true);
const carcelero = game.bosses[0];
check('jefe de cámara con arquetipo', !!carcelero && !!carcelero.def && carcelero.def.name === 'EL CARCELERO');
check('patrones del jefe', SC.BOSS_ARCHETYPES.carcelero.patterns.every(p => carcelero.pickAttack(game) !== null));
carcelero.hp = 0;
game.bossDefeated(carcelero);
check('jefe de cámara derrotado', game.save.defeated.carcelero === true);

game.player.x = 47.6 * SC.TILE;
game.player.y = 18 * SC.TILE;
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

console.log('\nSmoke test completado: ' + SC.World.ids.length + ' salas, ' + SC.WEAPONS.length + ' armas, ' +
  Object.keys(SC.BOSS_ARCHETYPES).length + ' jefes nuevos, ' + files.length + ' módulos.');
