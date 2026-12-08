'use strict';
// Comprueba, simulando la física real, que cada sala nueva se puede recorrer.
// Explora saltos desde cada punto de apoyo y exige alcanzar salidas, grietas y objetos.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

global.window = global;
for (const name of ['utils', 'world', 'content', 'levels', 'regions', 'entities', 'lore', 'tierras', 'aldeas']) {
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'src', name + '.js'), 'utf8'));
}
const SC = global.SC;
const DT = 1 / 60;
const doubleJump = process.argv.includes('--doble');

function explore(room, start) {
  const seen = new Set();
  const touched = [];
  const queue = [];
  const body = (x, y, vx, vy) => ({ x, y, w: 22, h: 34, vx, vy, onGround: false, onWall: 0 });
  const push = (a) => {
    const key = Math.round(a.x / 12) + ':' + Math.round(a.y / 6);
    if (!seen.has(key)) { seen.add(key); queue.push({ x: a.x, y: a.y }); }
  };
  const first = body(start.x, start.y, 0, 0);
  for (let i = 0; i < 180 && !first.onGround; i++) {
    first.vy = Math.min(first.vy + 1220 * DT, 640);
    SC.Physics.move(first, room, DT);
  }
  push(first);
  while (queue.length) {
    const from = queue.shift();
    for (const dir of [-1, 0, 1]) {
      for (const hold of [-1, 4, 12, 40]) { // -1 = caminar sin saltar
        for (const second of doubleJump ? [0, 18, 30] : [0]) {
          const a = body(from.x, from.y, dir * 214, hold < 0 ? 0 : -500);
          for (let f = 0; f < 150; f++) {
            if (second && f === second && hold >= 0) a.vy = -420;
            if (hold >= 0 && f === hold && a.vy < -130) a.vy *= 0.52;
            a.vx = dir * 214;
            const g = 1220 + (a.vy < 0 && hold >= 0 && f >= hold ? 900 : 0);
            a.vy = Math.min(a.vy + g * DT, 640);
            SC.Physics.move(a, room, DT);
            if (room.hazards.some((h) => SC.overlap(a, SC.aabb(h.x + 3, h.y - 3, h.w - 6, h.h + 5)))) break;
            touched.push({ x: a.x, y: a.y, w: a.w, h: a.h });
            if (a.x < -10 || a.x > room.w * SC.TILE || a.y > room.h * SC.TILE) break;
            if (a.onGround && (hold < 0 ? f >= 8 : f > 3)) { push(a); break; }
          }
        }
      }
    }
  }
  return (rect) => touched.some((b) => SC.overlap(b, rect));
}

const fresh = SC.World.ids.filter((id) => /^(ascuas|glaciar|abismo|relojeria|oculta|tierra|agua|fuego|aire|senisa)\d|^(brote|raizquieta|cantera)$/.test(id));
const failures = [];
for (const id of SC.World.ids) {
  const room = SC.World.get(id);
  const isNew = fresh.includes(id);
  // Puntos de llegada: puertas y grietas de otras salas que apuntan aquí.
  const arrivals = [];
  for (const other of SC.World.ids) {
    const o = SC.World.get(other);
    for (const e of o.exits.concat(o.secrets)) if (e.to === id && e.spawn) arrivals.push({ from: other, at: e.spawn });
  }
  for (const arrival of arrivals) {
    if (!isNew && !room.exits.some((e) => fresh.includes(e.to)) && !room.secrets.some((s) => fresh.includes(s.to))) continue;
    // Las grietas antiguas dejan en el ala lejana, que usa plataformas móviles y esprint.
    if (!isNew && /^secreto/.test(arrival.from)) continue;
    const reach = explore(room, arrival.at);
    const goals = [];
    for (const e of room.exits) if (e.to && (isNew || fresh.includes(e.to))) goals.push(['salida ' + e.to, e.rect]);
    for (const s of room.secrets) if (isNew || fresh.includes(s.to)) goals.push(['grieta ' + s.to, SC.aabb(s.x - 20, s.y - 20, 40, 40)]);
    if (isNew) for (const p of room.pickups) goals.push([p.type + ' ' + p.x / 24 + ',' + p.y / 24, SC.aabb(p.x - 6, p.y - 8, 28, 28)]);
    for (const [label, rect] of goals) if (!reach(rect)) failures.push(`${id} (desde ${arrival.from}): no se alcanza ${label}`);
  }
}
if (failures.length) {
  console.log(failures.join('\n'));
  process.exit(1);
}
console.log(`ok - ${fresh.length} salas nuevas recorribles (${doubleJump ? 'con' : 'sin'} doble salto)`);
