(function (SC) {
  'use strict';

  // Procedural nature layer. Every tree, leaf, river and creature is drawn
  // with canvas primitives so the game keeps its zero-assets promise.
  var T = SC.TILE;
  var TAU = Math.PI * 2;

  function hash(n) {
    var v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  function wrap(v, span) {
    var n = v % span;
    return n < 0 ? n + span : n;
  }

  function rgba(hex, a) { return SC.shade(hex, a); }

  function seedOf(room) {
    var id = (room && room.id) || 'santuario';
    var s = 31;
    for (var i = 0; i < id.length; i++) s += id.charCodeAt(i) * (i + 5);
    return s;
  }

  // Each zone borrows one of these biomes. A biome bundles the palette, the
  // tree silhouettes and the ambient props used by that kind of landscape.
  var BIOMES = {
    garden: {
      tree: 'cypress', trunk: '#2c2b21',
      leaf: ['#223a2c', '#2e4a35', '#3d6145', '#557f58', '#78a56f'],
      glow: '#8fc19a', accent: '#d7c98e', water: '#2f5d66',
      density: 0.9, scale: 1.0,
      canopy: true, river: true, waterfall: true, fireflies: true,
      flowers: true, ferns: true, vines: true, mushrooms: true, birds: true,
      ground: 'grass'
    },
    forest: {
      tree: 'round', trunk: '#2c2a1e',
      leaf: ['#1e3a29', '#2b5238', '#3a6b48', '#56925c', '#7cb574'],
      glow: '#a7d49a', accent: '#d7c98e', water: '#2e6b6a',
      density: 1.15, scale: 1.1,
      canopy: true, river: true, waterfall: true, fireflies: true,
      flowers: true, ferns: true, vines: true, mushrooms: true, birds: true,
      ground: 'grass'
    },
    flooded: {
      tree: 'willow', trunk: '#33301f',
      leaf: ['#1c3a34', '#2a5146', '#3b6a59', '#588a72', '#86b497'],
      glow: '#9fd8e4', accent: '#a8d7c4', water: '#2f6b78',
      density: 0.95, scale: 1.05,
      canopy: true, river: true, waterfall: true, fireflies: true,
      flowers: true, ferns: true, vines: true, mushrooms: true, birds: true,
      ground: 'reed'
    },
    swamp: {
      tree: 'willow', trunk: '#2a2a21',
      leaf: ['#24312a', '#33483a', '#476150', '#5e7f68', '#819f85'],
      glow: '#b0b6c4', accent: '#9fbfa8', water: '#314b4d',
      density: 0.8, scale: 0.95,
      canopy: true, river: true, fireflies: true, ferns: true,
      vines: true, mushrooms: true, ground: 'reed'
    },
    crypt: {
      tree: 'dead', trunk: '#2b2731',
      leaf: ['#2a2735', '#38364a', '#49465c', '#5d5a72'],
      glow: '#a493d8', accent: '#8b6fc4', water: '#25394d',
      density: 0.55, scale: 0.8,
      roots: true, vines: true, mushrooms: true, fireflies: true,
      ground: 'moss'
    },
    cavern: {
      tree: 'dead', trunk: '#2f2822',
      leaf: ['#2f2a24', '#3d352b', '#4d4334', '#61533e'],
      glow: '#e0b661', accent: '#a7c08b', water: '#2a4f55',
      density: 0.6, scale: 0.85,
      roots: true, vines: true, mushrooms: true, crystals: true,
      fireflies: true, ground: 'moss'
    },
    alpine: {
      tree: 'pine', trunk: '#2a2922',
      leaf: ['#22322f', '#2c443d', '#3a5a4e', '#4e7462'],
      glow: '#cdd9e8', accent: '#a7c0d0', water: '#3b5f78',
      density: 0.85, scale: 1.0,
      canopy: true, waterfall: true, birds: true, ferns: true,
      ground: 'grass', wind: true
    },
    ash: {
      tree: 'dead', trunk: '#2e2521',
      leaf: ['#332a26', '#433631', '#54453c', '#665349'],
      glow: '#c96a70', accent: '#8b6fc4', water: '#3d2c33',
      density: 0.6, scale: 0.9,
      roots: true, vines: true, embers: true, ground: 'ash'
    },
    void: {
      tree: 'crystal', trunk: '#332b48',
      leaf: ['#52427a', '#6b56a0', '#8b6fc4', '#b58fe0'],
      glow: '#8b6fc4', accent: '#e5caf7', water: '#3a3560',
      density: 0.5, scale: 0.8,
      crystals: true, vines: true, fireflies: true, ground: 'moss'
    },
    dawn: {
      tree: 'blossom', trunk: '#3a2f2c',
      leaf: ['#a97a8f', '#c997a8', '#e6b7c0', '#f3d9d2', '#d9b8ff'],
      glow: '#f0d98d', accent: '#d9b8ff', water: '#4f6f83',
      density: 1.0, scale: 1.05,
      canopy: true, river: true, waterfall: true, fireflies: true,
      flowers: true, ferns: true, vines: true, birds: true, ground: 'grass'
    },
    volcanic: {
      tree: 'dead', trunk: '#2c1b15',
      leaf: ['#35211a', '#472b20', '#5c3828', '#734531'],
      glow: '#e0a35b', accent: '#ffb36b', water: '#5a2c24',
      density: 0.7, scale: 0.95,
      roots: true, embers: true, ground: 'ash'
    },
    underwater: {
      tree: 'kelp', trunk: '#2a4f45',
      leaf: ['#2c5a4e', '#3f7a64', '#57977a', '#79b493'],
      glow: '#58c7d6', accent: '#9fe6f0', water: '#1d4b5a',
      density: 1.0, scale: 1.0,
      kelp: true, coral: true, bubbles: true, fireflies: false,
      ground: 'sand'
    },
    cloud: {
      tree: 'pine', trunk: '#33424f',
      leaf: ['#334d5c', '#456579', '#587d91', '#6f96a8'],
      glow: '#a7c0d0', accent: '#e6f2ff', water: '#3b5f78',
      density: 0.55, scale: 0.9,
      canopy: true, birds: true, wind: true, ground: 'grass'
    }
  };

  var ZONES = {
    santuario: 'garden', verde: 'forest', fuente: 'flooded', cruce: 'forest',
    niebla: 'swamp', cripta: 'crypt', minas: 'cavern', cima: 'alpine',
    archivo: 'crypt', fortaleza: 'ash', trono: 'ash', camaras: 'void',
    secreto: 'garden', alba: 'dawn', templo: 'garden', fuego: 'volcanic',
    agua: 'underwater', tierra: 'cavern', aire: 'cloud', pesadilla: 'void',
    aurora: 'dawn', senisa: 'void', aldea: 'garden'
  };

  function biomeOf(room) {
    return BIOMES[ZONES[(room && room.zone) || 'santuario']] || BIOMES.garden;
  }

  function leafColor(b, k) {
    return b.leaf[Math.floor(hash(k * 7.3) * b.leaf.length) % b.leaf.length];
  }

  // ---------------------------------------------------------------------------
  // Tree silhouettes
  // ---------------------------------------------------------------------------

  function drawRoots(ctx, x, baseY, w, color, a, sd) {
    ctx.strokeStyle = rgba(color, a * 0.9);
    ctx.lineWidth = Math.max(1.5, w * 0.28);
    for (var r = 0; r < 4; r++) {
      var dir = r < 2 ? -1 : 1;
      var spread = w * (0.9 + hash(sd + r * 3.1) * 1.4);
      ctx.beginPath();
      ctx.moveTo(x + dir * w * 0.2, baseY);
      ctx.quadraticCurveTo(x + dir * spread * 0.7, baseY + 1, x + dir * spread, baseY + 3);
      ctx.stroke();
    }
  }

  function drawBranches(ctx, x, baseY, h, w, color, a, sd, count) {
    ctx.strokeStyle = rgba(color, a * 0.95);
    ctx.lineCap = 'round';
    for (var i = 0; i < count; i++) {
      var fy = 0.40 + i * 0.11 + hash(sd + i * 2.7) * 0.06;
      var dir = i % 2 ? 1 : -1;
      var len = h * (0.22 + hash(sd + i * 5.1) * 0.2);
      var by = baseY - h * fy;
      ctx.lineWidth = Math.max(1, w * (0.5 - i * 0.06));
      ctx.beginPath();
      ctx.moveTo(x, by);
      ctx.quadraticCurveTo(x + dir * len * 0.55, by - len * 0.22, x + dir * len, by - len * 0.62);
      ctx.stroke();
    }
  }

  function roundTree(ctx, x, baseY, h, b, t, sd, a) {
    var w = Math.max(2.5, h * 0.05);
    var sway = Math.sin(t * 0.35 + sd) * h * 0.012;
    drawRoots(ctx, x, baseY, w, b.trunk, a, sd);
    ctx.fillStyle = rgba(b.trunk, a);
    ctx.beginPath();
    ctx.moveTo(x - w, baseY);
    ctx.quadraticCurveTo(x - w * 0.55, baseY - h * 0.45, x + sway - w * 0.35, baseY - h * 0.78);
    ctx.lineTo(x + sway + w * 0.35, baseY - h * 0.78);
    ctx.quadraticCurveTo(x + w * 0.55, baseY - h * 0.45, x + w, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(x - w * 0.55, baseY - h * 0.6, Math.max(1, w * 0.22), h * 0.56);
    drawBranches(ctx, x + sway * 0.5, baseY - h * 0.1, h, w, b.trunk, a, sd, 4);

    var blobs = 9;
    for (var i = 0; i < blobs; i++) {
      var ang = (i / blobs) * TAU + hash(sd + i) * 0.7;
      var rad = h * (0.13 + hash(sd + i * 3.7) * 0.16);
      var cx = x + sway + Math.cos(ang) * h * (0.14 + hash(sd + i * 1.9) * 0.22);
      var cy = baseY - h * 0.72 + Math.sin(ang) * h * 0.18 - hash(sd + i * 7.1) * h * 0.16;
      ctx.fillStyle = rgba(leafColor(b, sd + i), a * (0.8 + hash(sd + i * 11) * 0.2));
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad * 1.15, rad, hash(sd + i * 5.3) * TAU, 0, TAU);
      ctx.fill();
    }
    for (i = 0; i < 5; i++) {
      var lx = x + sway + (hash(sd + i * 13) - 0.5) * h * 0.4;
      var ly = baseY - h * 0.78 + (hash(sd + i * 17) - 0.5) * h * 0.16;
      ctx.fillStyle = rgba(b.leaf[b.leaf.length - 1], a * 0.35);
      ctx.beginPath(); ctx.arc(lx, ly, h * 0.035, 0, TAU); ctx.fill();
    }
  }

  function cypressTree(ctx, x, baseY, h, b, t, sd, a) {
    var w = Math.max(2, h * 0.04);
    var sway = Math.sin(t * 0.3 + sd) * h * 0.008;
    drawRoots(ctx, x, baseY, w, b.trunk, a, sd);
    ctx.fillStyle = rgba(b.trunk, a);
    ctx.beginPath();
    ctx.moveTo(x - w, baseY);
    ctx.lineTo(x + sway - w * 0.3, baseY - h * 0.9);
    ctx.lineTo(x + sway + w * 0.3, baseY - h * 0.9);
    ctx.lineTo(x + w, baseY);
    ctx.closePath(); ctx.fill();
    for (var i = 0; i < 7; i++) {
      var fy = i / 7;
      var cy = baseY - h * 0.16 - fy * h * 0.78;
      var rw = h * (0.19 - fy * 0.10);
      var rh = h * (0.16 - fy * 0.05);
      ctx.fillStyle = rgba(leafColor(b, sd + i * 2.3), a * (0.72 + fy * 0.25));
      ctx.beginPath();
      ctx.ellipse(x + sway * fy, cy, rw, rh, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = rgba(b.leaf[b.leaf.length - 1], a * 0.22);
    ctx.beginPath(); ctx.ellipse(x + sway, baseY - h * 0.86, w * 1.4, h * 0.13, 0, 0, TAU); ctx.fill();
  }

  function pineTree(ctx, x, baseY, h, b, t, sd, a) {
    var w = Math.max(2, h * 0.045);
    var sway = Math.sin(t * 0.32 + sd) * h * 0.01;
    drawRoots(ctx, x, baseY, w, b.trunk, a, sd);
    ctx.fillStyle = rgba(b.trunk, a);
    ctx.fillRect(x - w * 0.6, baseY - h, w * 1.2, h);
    var tiers = 5;
    for (var i = 0; i < tiers; i++) {
      var fy = i / tiers;
      var cy = baseY - h * (0.18 + fy * 0.78);
      var half = h * (0.26 - fy * 0.17);
      ctx.fillStyle = rgba(leafColor(b, sd + i * 4.1), a * (0.75 + fy * 0.2));
      ctx.beginPath();
      ctx.moveTo(x + sway * fy - half, cy + h * 0.12);
      ctx.lineTo(x + sway * fy, cy - h * 0.13);
      ctx.lineTo(x + sway * fy + half, cy + h * 0.12);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = rgba(b.leaf[b.leaf.length - 1], a * 0.3);
    ctx.beginPath(); ctx.arc(x + sway, baseY - h * 0.95, h * 0.03, 0, TAU); ctx.fill();
  }

  function willowTree(ctx, x, baseY, h, b, t, sd, a) {
    roundTree(ctx, x, baseY, h * 0.94, b, t, sd, a);
    var sway = Math.sin(t * 0.4 + sd) * h * 0.02;
    ctx.lineCap = 'round';
    for (var i = 0; i < 14; i++) {
      var bx = x + (hash(sd + i * 3.3) - 0.5) * h * 0.7 + sway;
      var by = baseY - h * (0.58 + hash(sd + i * 5.7) * 0.28);
      var len = h * (0.12 + hash(sd + i * 7.9) * 0.25);
      ctx.strokeStyle = rgba(leafColor(b, sd + i * 2.1), a * 0.42);
      ctx.lineWidth = Math.max(1, h * 0.007);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + Math.sin(t * 0.8 + i) * 5, by + len * 0.55, bx + Math.sin(t * 0.5 + i) * 8, by + len);
      ctx.stroke();
    }
  }

  function deadTree(ctx, x, baseY, h, b, t, sd, a) {
    var w = Math.max(2, h * 0.05);
    var sway = Math.sin(t * 0.25 + sd) * h * 0.006;
    drawRoots(ctx, x, baseY, w, b.trunk, a, sd);
    ctx.strokeStyle = rgba(b.trunk, a);
    ctx.lineCap = 'round';
    ctx.lineWidth = w * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.45, x + sway, baseY - h * 0.82);
    ctx.stroke();
    for (var i = 0; i < 7; i++) {
      var fy = 0.28 + i * 0.085;
      var dir = i % 2 ? 1 : -1;
      var len = h * (0.14 + hash(sd + i * 4.7) * 0.26);
      var by = baseY - h * fy;
      var bx = x + sway * fy;
      ctx.lineWidth = Math.max(1, w * (0.75 - i * 0.07));
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + dir * len * 0.5, by - len * 0.3, bx + dir * len, by - len * (0.4 + hash(sd + i * 9) * 0.5));
      ctx.stroke();
      if (i > 2 && i % 2 === 0) {
        ctx.lineWidth = Math.max(0.8, w * 0.3);
        ctx.beginPath();
        ctx.moveTo(bx + dir * len * 0.55, by - len * 0.25);
        ctx.lineTo(bx + dir * len * 0.75, by - len * 0.7);
        ctx.stroke();
      }
    }
  }

  function crystalTree(ctx, x, baseY, h, b, t, sd, a) {
    var sway = Math.sin(t * 0.28 + sd) * h * 0.01;
    ctx.strokeStyle = rgba(b.trunk, a);
    ctx.lineWidth = Math.max(2, h * 0.035);
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.5, x + sway, baseY - h * 0.8);
    ctx.stroke();
    for (var i = 0; i < 6; i++) {
      var dir = i % 2 ? 1 : -1;
      var bx = x + sway * (i / 6);
      var by = baseY - h * (0.35 + i * 0.09);
      var len = h * (0.1 + hash(sd + i * 3.9) * 0.16);
      var shardH = len * (1.1 + hash(sd + i * 7.7));
      ctx.fillStyle = rgba(leafColor(b, sd + i * 2.7), a * 0.75);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + dir * len * 0.35, by - shardH);
      ctx.lineTo(bx + dir * len, by + len * 0.15);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = rgba(b.accent, a * 0.22);
      ctx.fillRect(bx + dir * len * 0.4, by - shardH * 0.7, 1, shardH * 0.5);
    }
    ctx.fillStyle = rgba(b.leaf[b.leaf.length - 1], a * 0.5);
    ctx.beginPath(); ctx.arc(x + sway, baseY - h * 0.82, h * 0.04, 0, TAU); ctx.fill();
  }

  function blossomTree(ctx, x, baseY, h, b, t, sd, a) {
    roundTree(ctx, x, baseY, h, b, t, sd, a);
    for (var i = 0; i < 18; i++) {
      var px = x + (hash(sd + i * 4.3) - 0.5) * h * 0.82;
      var py = baseY - h * (0.55 + hash(sd + i * 6.1) * 0.42);
      ctx.fillStyle = rgba(b.leaf[Math.floor(hash(sd + i) * 4) % 4], a * 0.55);
      ctx.beginPath(); ctx.arc(px, py, h * (0.012 + hash(sd + i * 9) * 0.016), 0, TAU); ctx.fill();
    }
  }

  function kelpTree(ctx, x, baseY, h, b, t, sd, a) {
    var sway = Math.sin(t * 0.6 + sd) * h * 0.05;
    ctx.strokeStyle = rgba(b.trunk, a);
    ctx.lineCap = 'round';
    for (var s = -1; s <= 1; s += 2) {
      ctx.lineWidth = Math.max(2, h * 0.018);
      ctx.beginPath();
      ctx.moveTo(x + s * 4, baseY);
      ctx.bezierCurveTo(x + s * 14 + sway, baseY - h * 0.35, x + s * 4 - sway, baseY - h * 0.7, x + s * 10 + sway, baseY - h);
      ctx.stroke();
      for (var i = 1; i < 5; i++) {
        var fy = i / 5;
        ctx.fillStyle = rgba(leafColor(b, sd + i), a * 0.5);
        ctx.beginPath();
        ctx.ellipse(x + s * (10 + i) + sway * fy, baseY - h * fy, h * 0.055, h * 0.016, s * 0.5, 0, TAU);
        ctx.fill();
      }
    }
  }

  function drawTree(ctx, x, baseY, h, b, t, sd, a) {
    if (h < 8 || a <= 0) return;
    if (b.tree === 'cypress') cypressTree(ctx, x, baseY, h, b, t, sd, a);
    else if (b.tree === 'pine') pineTree(ctx, x, baseY, h, b, t, sd, a);
    else if (b.tree === 'willow') willowTree(ctx, x, baseY, h, b, t, sd, a);
    else if (b.tree === 'dead') deadTree(ctx, x, baseY, h, b, t, sd, a);
    else if (b.tree === 'crystal') crystalTree(ctx, x, baseY, h, b, t, sd, a);
    else if (b.tree === 'blossom') blossomTree(ctx, x, baseY, h, b, t, sd, a);
    else if (b.tree === 'kelp') kelpTree(ctx, x, baseY, h, b, t, sd, a);
    else roundTree(ctx, x, baseY, h, b, t, sd, a);
  }

  // ---------------------------------------------------------------------------
  // Background landscape: far forests, canopy, rivers and waterfalls
  // ---------------------------------------------------------------------------

  function farTree(ctx, x, baseY, h, color, a, style, sd) {
    if (h < 6) return;
    if (style === 'pine') {
      ctx.fillStyle = rgba(color, a);
      for (var i = 0; i < 3; i++) {
        var fy = i / 3;
        var half = h * (0.26 - fy * 0.15);
        var cy = baseY - h * (0.12 + fy * 0.62);
        ctx.beginPath();
        ctx.moveTo(x - half, cy + h * 0.1);
        ctx.lineTo(x, cy - h * 0.2);
        ctx.lineTo(x + half, cy + h * 0.1);
        ctx.closePath(); ctx.fill();
      }
      return;
    }
    if (style === 'cypress' || style === 'dead' || style === 'crystal') {
      ctx.fillStyle = rgba(color, a * 0.9);
      ctx.beginPath();
      ctx.moveTo(x - h * 0.16, baseY);
      ctx.quadraticCurveTo(x - h * 0.02, baseY - h * 0.5, x, baseY - h * 0.9);
      ctx.quadraticCurveTo(x + h * 0.04, baseY - h * 0.5, x + h * 0.16, baseY);
      ctx.closePath(); ctx.fill();
      if (style === 'dead') {
        ctx.strokeStyle = rgba(color, a * 0.8);
        ctx.lineWidth = 1;
        for (var k = 0; k < 3; k++) {
          var dir = k % 2 ? 1 : -1;
          var by = baseY - h * (0.35 + k * 0.16);
          ctx.beginPath();
          ctx.moveTo(x, by);
          ctx.lineTo(x + dir * h * (0.18 + hash(sd + k) * 0.12), by - h * 0.12);
          ctx.stroke();
        }
      }
      return;
    }
    if (style === 'kelp') {
      ctx.strokeStyle = rgba(color, a);
      ctx.lineWidth = Math.max(2, h * 0.03);
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + h * 0.12, baseY - h * 0.5, x + h * 0.04, baseY - h);
      ctx.stroke();
      return;
    }
    ctx.fillStyle = rgba(color, a * 0.85);
    ctx.fillRect(x - h * 0.025, baseY - h * 0.55, Math.max(1, h * 0.05), h * 0.55);
    ctx.fillStyle = rgba(color, a);
    var blobs = 4;
    for (var b = 0; b < blobs; b++) {
      var ang = (b / blobs) * TAU + sd;
      var cx = x + Math.cos(ang) * h * 0.15;
      var cy = baseY - h * 0.62 + Math.sin(ang) * h * 0.12;
      ctx.beginPath();
      ctx.ellipse(cx, cy, h * 0.24, h * 0.18, hash(sd + b) * TAU, 0, TAU);
      ctx.fill();
    }
  }

  function drawDistantForest(ctx, game, cam, b, t, zone) {
    var sd = seedOf(game.room);
    var count = 26;
    var span = SC.VIEW_W + 260;
    for (var layer = 0; layer < 3; layer++) {
      var par = 0.10 + layer * 0.09;
      var baseY = SC.VIEW_H - 24 + (layer - 1) * 32;
      var alpha = 0.16 + layer * 0.10;
      var scale = 0.7 + layer * 0.24;
      var color = layer === 0 ? b.glow : b.leaf[Math.min(layer, b.leaf.length - 1)];
      var spacing = span / (count * (1 - layer * 0.18));
      for (var i = 0; i < count; i++) {
        var x = wrap(i * spacing + hash(sd + i * 3.1 + layer * 9) * spacing * 0.5 - cam.x * par, span) - 120;
        var h = (64 + hash(sd + i * 5.7 + layer * 4) * 96) * scale * b.scale;
        var style = b.tree;
        if (layer === 0 && (zone === 'cima' || zone === 'aire')) style = 'pine';
        farTree(ctx, x, baseY, h, color, alpha * (0.7 + hash(sd + i * 7.3) * 0.5), style, sd + i * 1.7);
      }
      baseY += 18;
    }
    // Soft haze between layers.
    var haze = ctx.createLinearGradient(0, SC.VIEW_H - 220, 0, SC.VIEW_H);
    haze.addColorStop(0, rgba(b.glow, 0));
    haze.addColorStop(0.6, rgba(b.glow, 0.028));
    haze.addColorStop(1, rgba(b.glow, 0.075));
    ctx.fillStyle = haze;
    ctx.fillRect(0, SC.VIEW_H - 220, SC.VIEW_W, 220);
  }

  function drawCanopy(ctx, game, cam, b, t, zone) {
    var sd = seedOf(game.room);
    var color = b.leaf[b.leaf.length - 1];
    var dark = b.leaf[0];
    for (var i = 0; i < 16; i++) {
      var x = wrap(i * (SC.VIEW_W / 13) + hash(sd + i * 2.3) * 80 - cam.x * 0.22, SC.VIEW_W + 180) - 90;
      var w = 46 + hash(sd + i * 5.9) * 74;
      var h = 20 + hash(sd + i * 7.7) * 30;
      var y = -8 + hash(sd + i * 11) * 16;
      ctx.fillStyle = rgba(i % 3 ? dark : color, 0.18 + hash(sd + i * 13) * 0.12);
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, hash(sd + i * 17) * 0.5, 0, TAU);
      ctx.fill();
      // Hanging leaf strands.
      if (i % 2 === 0) {
        var len = 18 + hash(sd + i * 19) * 38;
        ctx.strokeStyle = rgba(color, 0.13);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + Math.sin(t * 0.5 + i) * 3, y + h * 0.6);
        ctx.quadraticCurveTo(x + 5, y + h * 0.6 + len * 0.5, x + Math.sin(t * 0.7 + i) * 8, y + h * 0.6 + len);
        ctx.stroke();
      }
    }
  }

  function drawDistantRiver(ctx, game, cam, b, t) {
    var y = SC.VIEW_H - 108;
    var wobble = Math.sin(cam.x * 0.004) * 10;
    var grad = ctx.createLinearGradient(0, y - 10, 0, SC.VIEW_H + 20);
    grad.addColorStop(0, rgba(b.water, 0.18));
    grad.addColorStop(0.45, rgba(b.water, 0.42));
    grad.addColorStop(1, rgba(b.water, 0.66));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-40, y + 8 + wobble * 0.2);
    ctx.bezierCurveTo(SC.VIEW_W * 0.28, y - 16 + wobble, SC.VIEW_W * 0.62, y + 24 - wobble, SC.VIEW_W + 40, y - 4);
    ctx.lineTo(SC.VIEW_W + 40, SC.VIEW_H + 40);
    ctx.lineTo(-40, SC.VIEW_H + 40);
    ctx.closePath();
    ctx.fill();
    // Animated glints and foam lines.
    for (var i = 0; i < 26; i++) {
      var gx = wrap(hash(i * 3.7 + 5) * (SC.VIEW_W + 80) + t * (7 + i % 4) - cam.x * 0.14, SC.VIEW_W + 80) - 40;
      var gy = y + 12 + hash(i * 5.1 + 3) * 78;
      var gl = 6 + hash(i * 7.9) * 22;
      ctx.strokeStyle = rgba(b.glow, 0.10 + hash(i * 11.3) * 0.16);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + gl * 0.5, gy - 2, gx + gl, gy);
      ctx.stroke();
    }
    // Reeds on the bank.
    for (i = 0; i < 14; i++) {
      var rx = wrap(i * 79 + hash(i * 13) * 40 - cam.x * 0.18, SC.VIEW_W + 120) - 60;
      var rh = 12 + hash(i * 17) * 26;
      ctx.strokeStyle = rgba(b.accent, 0.22);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rx, y + 20);
      ctx.quadraticCurveTo(rx + Math.sin(t * 0.9 + i) * 4, y + 20 - rh * 0.6, rx + Math.sin(t * 0.7 + i) * 7, y + 20 - rh);
      ctx.stroke();
    }
  }

  function drawDistantWaterfall(ctx, game, cam, b, t) {
    var sd = seedOf(game.room);
    var x = wrap(SC.VIEW_W * 0.68 - cam.x * 0.16 + hash(sd) * 260, SC.VIEW_W + 400) - 200;
    var top = 60 + hash(sd + 2.1) * 70;
    var bottom = SC.VIEW_H - 92;
    var width = 22 + hash(sd + 3.7) * 20;
    var grad = ctx.createLinearGradient(x - width, 0, x + width, 0);
    grad.addColorStop(0, rgba(b.glow, 0));
    grad.addColorStop(0.5, rgba(b.glow, 0.13));
    grad.addColorStop(1, rgba(b.glow, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(x - width, top, width * 2, bottom - top);
    ctx.strokeStyle = rgba(b.glow, 0.14);
    ctx.lineWidth = 1;
    for (var i = 0; i < 16; i++) {
      var dy = top + ((t * (46 + i % 5 * 12) + i * 37) % (bottom - top));
      ctx.beginPath();
      ctx.moveTo(x - width * 0.6 + (i * 11) % (width * 1.2), dy);
      ctx.lineTo(x - width * 0.6 + (i * 11) % (width * 1.2), dy + 9);
      ctx.stroke();
    }
    // Foam where it meets the ground.
    ctx.fillStyle = rgba(b.glow, 0.10 + Math.sin(t * 2.4) * 0.03);
    ctx.beginPath();
    ctx.ellipse(x, bottom, width * 1.3, 7, 0, 0, TAU);
    ctx.fill();
  }

  function drawBirds(ctx, b, t, cam) {
    ctx.strokeStyle = rgba(b.glow, 0.22);
    ctx.lineWidth = 1;
    for (var i = 0; i < 5; i++) {
      var x = wrap(hash(i * 7.1) * SC.VIEW_W + t * (9 + i * 2) - cam.x * 0.08, SC.VIEW_W + 80) - 40;
      var y = 70 + hash(i * 11.3) * 150 + Math.sin(t * 0.7 + i) * 8;
      var w = 5 + (i % 3) * 2;
      var flap = Math.sin(t * 4 + i * 1.7) * 3;
      ctx.beginPath();
      ctx.moveTo(x - w, y + flap);
      ctx.quadraticCurveTo(x - w * 0.4, y - 2, x, y);
      ctx.quadraticCurveTo(x + w * 0.4, y - 2, x + w, y + flap);
      ctx.stroke();
    }
  }

  function drawBack(ctx, game, cam) {
    if (!game || !game.room) return;
    var room = game.room;
    var zone = room.zone;
    var b = biomeOf(room);
    var t = game.time;

    if (b.canopy) drawCanopy(ctx, game, cam, b, t, zone);
    drawDistantForest(ctx, game, cam, b, t, zone);

    if (b.birds) drawBirds(ctx, b, t, cam);
    if (b.river) drawDistantRiver(ctx, game, cam, b, t);
    if (b.waterfall) drawDistantWaterfall(ctx, game, cam, b, t);

    // Atmospheric floor glow keeps the new landscape tied to the room palette.
    var glow = ctx.createLinearGradient(0, SC.VIEW_H - 190, 0, SC.VIEW_H);
    glow.addColorStop(0, rgba(b.glow, 0));
    glow.addColorStop(1, rgba(b.glow, 0.055));
    ctx.fillStyle = glow;
    ctx.fillRect(0, SC.VIEW_H - 190, SC.VIEW_W, 190);
  }

  // ---------------------------------------------------------------------------
  // Undergrowth and foreground flora
  // ---------------------------------------------------------------------------

  function drawBush(ctx, x, baseY, w, b, t, sd, a) {
    var h = w * (0.55 + hash(sd + 2.1) * 0.3);
    for (var i = 0; i < 7; i++) {
      var ang = (i / 7) * Math.PI + hash(sd + i * 3.7) * 0.5;
      var cx = x + Math.cos(ang) * w * 0.38;
      var cy = baseY - Math.abs(Math.sin(ang)) * h * 0.6;
      var r = w * (0.16 + hash(sd + i * 5.3) * 0.12);
      ctx.fillStyle = rgba(leafColor(b, sd + i * 1.9), a * (0.7 + hash(sd + i * 7) * 0.3));
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.82, hash(sd + i * 9) * TAU, 0, TAU);
      ctx.fill();
    }
    if (hash(sd + 11) > 0.55 && b.flowers) {
      for (i = 0; i < 4; i++) {
        var fx = x + (hash(sd + i * 13.1) - 0.5) * w * 0.8;
        var fy = baseY - h * (0.25 + hash(sd + i * 17) * 0.5);
        ctx.fillStyle = rgba(i % 2 ? b.accent : b.glow, a * 0.75);
        ctx.beginPath(); ctx.arc(fx, fy, 1.5, 0, TAU); ctx.fill();
      }
    }
  }

  function drawFern(ctx, x, baseY, h, b, t, sd, a) {
    var sway = Math.sin(t * 0.8 + sd) * h * 0.05;
    ctx.strokeStyle = rgba(b.leaf[1], a * 0.85);
    ctx.lineWidth = 1;
    for (var f = 0; f < 6; f++) {
      var ang = -Math.PI * 0.9 + (f / 5) * Math.PI * 0.8;
      var len = h * (0.6 + hash(sd + f * 3.1) * 0.45);
      var ex = x + Math.cos(ang) * len + sway;
      var ey = baseY + Math.sin(ang) * len;
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.5, baseY + Math.sin(ang) * len * 0.72, ex, ey);
      ctx.stroke();
      for (var s = 1; s <= 3; s++) {
        var px = x + Math.cos(ang) * len * (s / 4);
        var py = baseY + Math.sin(ang) * len * (s / 4);
        ctx.strokeStyle = rgba(leafColor(b, sd + f + s), a * 0.55);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(ang + 1.1) * 4, py + Math.sin(ang + 1.1) * 4);
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(ang - 1.1) * 4, py + Math.sin(ang - 1.1) * 4);
        ctx.stroke();
      }
    }
  }

  function drawFlower(ctx, x, baseY, h, b, t, sd, a) {
    var sway = Math.sin(t * 1.1 + sd) * 1.5;
    ctx.strokeStyle = rgba(b.leaf[1], a * 0.7);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway, baseY - h * 0.6, x + sway, baseY - h);
    ctx.stroke();
    ctx.fillStyle = rgba(hash(sd) > 0.5 ? b.accent : b.leaf[b.leaf.length - 1], a * 0.85);
    for (var i = 0; i < 5; i++) {
      var ang = (i / 5) * TAU;
      ctx.beginPath();
      ctx.arc(x + sway + Math.cos(ang) * 2.2, baseY - h + Math.sin(ang) * 2.2, 1.8, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = rgba(b.glow, a);
    ctx.beginPath(); ctx.arc(x + sway, baseY - h, 1.1, 0, TAU); ctx.fill();
  }

  function drawMushroom(ctx, x, baseY, h, b, t, sd, a) {
    ctx.fillStyle = rgba('#d9d2bd', a * 0.55);
    ctx.fillRect(x - 0.8, baseY - h * 0.55, 1.6, h * 0.55);
    ctx.fillStyle = rgba(hash(sd) > 0.4 ? b.accent : b.glow, a * 0.55);
    ctx.beginPath();
    ctx.ellipse(x, baseY - h * 0.55, h * 0.38, h * 0.22, 0, Math.PI, TAU);
    ctx.fill();
    if (hash(sd + 2) > 0.5) {
      ctx.fillStyle = rgba('#fff4d0', a * 0.35);
      ctx.beginPath(); ctx.arc(x - h * 0.12, baseY - h * 0.63, 0.7, 0, TAU); ctx.fill();
    }
  }

  function drawRock(ctx, x, baseY, w, b, sd, a) {
    var h = w * (0.5 + hash(sd + 1.7) * 0.35);
    ctx.fillStyle = rgba(b.trunk, a * 0.8);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.5, baseY);
    ctx.lineTo(x - w * 0.32, baseY - h * 0.75);
    ctx.lineTo(x + w * 0.05, baseY - h);
    ctx.lineTo(x + w * 0.45, baseY - h * 0.55);
    ctx.lineTo(x + w * 0.5, baseY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = rgba(b.glow, a * 0.10);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.2, baseY - h * 0.55);
    ctx.lineTo(x + w * 0.05, baseY - h * 0.9);
    ctx.lineTo(x + w * 0.3, baseY - h * 0.5);
    ctx.closePath(); ctx.fill();
  }

  function drawCrystal(ctx, x, baseY, h, b, t, sd, a) {
    var pulse = 0.55 + Math.sin(t * 1.7 + sd) * 0.2;
    for (var i = 0; i < 3; i++) {
      var off = (i - 1) * h * 0.16;
      var ch = h * (0.5 + hash(sd + i * 3.9) * 0.6);
      ctx.fillStyle = rgba(leafColor(b, sd + i * 2.3), a * 0.55);
      ctx.beginPath();
      ctx.moveTo(x + off - h * 0.08, baseY);
      ctx.lineTo(x + off, baseY - ch);
      ctx.lineTo(x + off + h * 0.08, baseY);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = rgba(b.accent, a * 0.22 * pulse);
      ctx.fillRect(x + off - 0.5, baseY - ch * 0.8, 1, ch * 0.55);
    }
  }

  function drawCoral(ctx, x, baseY, h, b, t, sd, a) {
    ctx.lineCap = 'round';
    for (var i = 0; i < 5; i++) {
      var dir = i % 2 ? 1 : -1;
      ctx.strokeStyle = rgba(i % 3 ? b.accent : b.glow, a * 0.42);
      ctx.lineWidth = 1.5;
      var sway = Math.sin(t * 0.9 + sd + i) * 4;
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + dir * 6, baseY - h * 0.5, x + dir * (8 + i * 2) + sway, baseY - h * (0.6 + i * 0.08));
      ctx.stroke();
    }
  }

  function drawUndergrowth(ctx, game, cam) {
    var room = game.room;
    var b = biomeOf(room);
    var t = game.time;
    var sd = seedOf(room);
    var baseY = (room.h - 2) * T - cam.y + 4;
    if (baseY < -200 || baseY > SC.VIEW_H + 240) return;
    var span = SC.VIEW_W + 360;

    // A sparse line of mid-size trees drawn behind the platforms.
    if (b.canopy || b.density > 0.8) {
      for (var i = 0; i < 7; i++) {
        var tx = wrap(i * 186 + hash(sd + i * 4.9) * 90 - cam.x * 0.62, span) - 180;
        var th = 120 + hash(sd + i * 7.3) * 130;
        drawTree(ctx, tx, baseY, th, b, t, sd + i * 2.1, 0.46);
      }
    }

    // Bushes, ferns, flowers, rocks and cave growth along the ground.
    var count = 34;
    for (i = 0; i < count; i++) {
      var x = wrap(i * (span / count) + hash(sd + i * 3.7) * 40 - cam.x * 0.88, span) - 180;
      var pick = hash(sd + i * 11.3);
      if (pick < 0.30 && b.ferns) drawFern(ctx, x, baseY, 12 + hash(sd + i * 13) * 16, b, t, sd + i, 0.62);
      else if (pick < 0.58) drawBush(ctx, x, baseY, 16 + hash(sd + i * 17) * 24, b, t, sd + i * 1.3, 0.55);
      else if (pick < 0.72 && b.flowers) drawFlower(ctx, x, baseY, 7 + hash(sd + i * 19) * 9, b, t, sd + i, 0.7);
      else if (pick < 0.84 && b.mushrooms) drawMushroom(ctx, x + 4, baseY, 4 + hash(sd + i * 23) * 6, b, t, sd + i, 0.75);
      else if (pick < 0.93) drawRock(ctx, x, baseY, 8 + hash(sd + i * 29) * 16, b, sd + i, 0.7);
      else if (b.crystals) drawCrystal(ctx, x, baseY, 12 + hash(sd + i * 31) * 22, b, t, sd + i, 0.8);
      else if (b.coral) drawCoral(ctx, x, baseY, 12 + hash(sd + i * 37) * 18, b, t, sd + i, 0.8);
    }

    // Ceiling roots and hanging vines for the older, damper zones.
    if (b.roots || b.vines) {
      var top = -cam.y;
      for (i = 0; i < 16; i++) {
        var vx = wrap(i * 74 + hash(sd + i * 5.1) * 44 - cam.x * 0.7, span) - 120;
        var vh = (b.roots ? 34 : 18) + hash(sd + i * 9.7) * (b.roots ? 90 : 54);
        ctx.strokeStyle = rgba(b.trunk, 0.24);
        ctx.lineWidth = b.roots ? 3 : 1;
        ctx.beginPath();
        ctx.moveTo(vx, top - 4);
        ctx.bezierCurveTo(vx + 14, top + vh * 0.35, vx - 12, top + vh * 0.7, vx + Math.sin(t * 0.5 + i) * 8, top + vh);
        ctx.stroke();
        if (b.vines && i % 3 === 0) {
          ctx.fillStyle = rgba(b.leaf[2], 0.20);
          ctx.beginPath();
          ctx.ellipse(vx + 3, top + vh * 0.72, 6, 2.5, Math.sin(t + i) * 0.5, 0, TAU);
          ctx.fill();
        }
      }
    }
  }

  function drawFront(ctx, game, cam) {
    if (!game || !game.room) return;
    var room = game.room;
    var b = biomeOf(room);
    var t = game.time;
    var sd = seedOf(room);
    var zone = room.zone;
    var baseY = (room.h - 2) * T - cam.y + 10;
    var span = SC.VIEW_W + 300;
    var i, x, y;

    // Big dark fronds framing the lower corners.
    if (b.ferns || b.canopy) {
      for (i = 0; i < 8; i++) {
        var side = i % 2 ? 1 : -1;
        x = wrap(i * 167 + hash(sd + i * 2.7) * 80 - cam.x * 1.03, span) - 150;
        y = Math.min(SC.VIEW_H + 14, baseY + 6);
        if (y < SC.VIEW_H - 120) y = SC.VIEW_H - 60 + hash(sd + i * 3.1) * 70;
        var len = 34 + hash(sd + i * 5.9) * 52;
        ctx.strokeStyle = rgba(b.leaf[0], 0.30);
        ctx.lineWidth = 2;
        for (var f = 0; f < 5; f++) {
          var ang = -Math.PI * 0.5 + side * (f - 2) * 0.18 + Math.sin(t * 0.7 + i) * 0.04;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.55, y + Math.sin(ang) * len * 0.4, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
          ctx.stroke();
        }
      }
    }

    // Drifting leaves, petals, spores or embers.
    var moteCount = b.embers ? 24 : 18;
    for (i = 0; i < moteCount; i++) {
      var drift = t * (12 + (i % 5) * 5);
      x = wrap(hash(sd + i * 3.3) * span + drift - cam.x * 0.9, span) - 100;
      y = wrap(hash(sd + i * 7.1) * SC.VIEW_H + t * (10 + (i % 4) * 6), SC.VIEW_H + 30) - 15;
      var sway = Math.sin(t * 1.2 + i) * 6;
      if (b.embers) {
        ctx.fillStyle = rgba(i % 3 ? b.glow : b.accent, 0.20 + hash(sd + i * 11) * 0.24);
        ctx.fillRect(x + sway, y, 2, 3);
      } else if (b.bubbles) {
        ctx.strokeStyle = rgba(b.accent, 0.16);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x + sway, y, 1 + (i % 4), 0, TAU); ctx.stroke();
      } else {
        ctx.fillStyle = rgba(i % 4 === 0 ? b.accent : leafColor(b, sd + i), 0.16 + hash(sd + i * 13) * 0.22);
        ctx.beginPath();
        ctx.ellipse(x + sway, y, 2.4, 1.3, t * 0.9 + i, 0, TAU);
        ctx.fill();
      }
    }

    // Fireflies / glowing spores with a soft halo.
    if (b.fireflies) {
      for (i = 0; i < 16; i++) {
        x = wrap(hash(sd + i * 17.3) * span + Math.sin(t * 0.4 + i) * 26 - cam.x * 0.8, span) - 100;
        y = 80 + hash(sd + i * 19.1) * (SC.VIEW_H - 150) + Math.sin(t * 0.7 + i * 1.7) * 14;
        var blink = 0.30 + Math.sin(t * 2.2 + i * 2.3) * 0.24;
        ctx.fillStyle = rgba(b.glow, Math.max(0, blink) * 0.10);
        ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill();
        ctx.fillStyle = rgba(b.glow, Math.max(0, blink) * 0.22);
        ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill();
        ctx.fillStyle = rgba('#f4ffd8', Math.max(0.12, blink));
        ctx.beginPath(); ctx.arc(x, y, 1.3, 0, TAU); ctx.fill();
      }
    }

    // Low fog rolling across the foreground.
    if (zone === 'niebla' || zone === 'fuente' || zone === 'verde' || zone === 'cripta') {
      for (i = 0; i < 5; i++) {
        var fx = wrap(t * (4 + i * 2) - cam.x * 0.5 + i * 280, SC.VIEW_W + 500) - 250;
        var fy = SC.VIEW_H - 40 - i * 18 + Math.sin(t * 0.5 + i) * 6;
        ctx.fillStyle = rgba(b.glow, 0.026 + i * 0.006);
        ctx.beginPath(); ctx.ellipse(fx, fy, 220, 24, 0, 0, TAU); ctx.fill();
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Water, platform edges and solid decoration
  // ---------------------------------------------------------------------------

  function drawWater(ctx, rect, cam, time, index, zone) {
    var b = BIOMES[ZONES[zone] || 'garden'] || BIOMES.garden;
    var x = Math.round(rect.x - cam.x);
    var y = Math.round(rect.y - cam.y);
    var w = rect.w, h = rect.h;
    if (x > SC.VIEW_W + 40 || y > SC.VIEW_H + 40 || x + w < -40 || y + h < -40) return;
    var surface = y + 2 + Math.sin(time * 2.1 + index) * 1.5;
    var grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, rgba(b.water, 0.34));
    grad.addColorStop(0.45, rgba(b.water, 0.46));
    grad.addColorStop(1, rgba(b.water, 0.62));
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Surface line and moving highlight.
    ctx.strokeStyle = rgba(b.glow, 0.32);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var sx = 0; sx <= w; sx += 8) {
      var wy = surface + Math.sin(time * 2.4 + index + sx * 0.05) * 2;
      if (sx === 0) ctx.moveTo(x + sx, wy);
      else ctx.lineTo(x + sx, wy);
    }
    ctx.stroke();
    ctx.strokeStyle = rgba(b.accent, 0.16);
    ctx.beginPath();
    for (sx = 0; sx <= w; sx += 12) {
      var wy2 = surface + 5 + Math.cos(time * 1.8 + index + sx * 0.04) * 2;
      if (sx === 0) ctx.moveTo(x + sx, wy2);
      else ctx.lineTo(x + sx, wy2);
    }
    ctx.stroke();

    // Caustics and glints inside the body of water.
    for (var i = 0; i < Math.min(18, Math.floor(w / 22)); i++) {
      var cx = x + (i * 37 + Math.sin(time * 0.8 + i) * 9) % Math.max(1, w);
      var cy = y + 8 + hash(index * 7.1 + i * 3.7) * Math.max(1, h - 14);
      ctx.strokeStyle = rgba(b.glow, 0.06 + Math.sin(time * 2 + i) * 0.03);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 5 + hash(i * 5.3) * 8, 2, time * 0.3 + i, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
    // Foam at the edges.
    ctx.fillStyle = rgba(b.accent, 0.10);
    ctx.fillRect(x, y + h - 2, w, 2);
    if (w > 40) {
      for (i = 0; i < 5; i++) {
        var fx = x + hash(index * 3.3 + i * 7.7) * w;
        ctx.fillStyle = rgba('#f0ffff', 0.10 + Math.sin(time * 3 + i) * 0.04);
        ctx.fillRect(fx, surface, 4 + hash(i) * 5, 1);
      }
    }
    // Reeds / lily pads near calm banks.
    if (hash(index * 11.1) > 0.4 && w > 60) {
      for (i = 0; i < 3; i++) {
        var rx = x + 8 + i * (w - 16) / 3 + Math.sin(time * 0.8 + i) * 4;
        ctx.strokeStyle = rgba(b.leaf[2], 0.30);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rx, surface + 4);
        ctx.quadraticCurveTo(rx + 3, surface - 8, rx + (i % 2 ? 5 : -4), surface - 16);
        ctx.stroke();
      }
    }
  }

  function drawSolidEdge(ctx, s, cam, time, zone) {
    var b = BIOMES[ZONES[zone] || 'garden'] || BIOMES.garden;
    var x = Math.round(s.x - cam.x);
    var y = Math.round(s.y - cam.y);
    if (x > SC.VIEW_W + 30 || y > SC.VIEW_H + 30 || x + s.w < -30 || y + s.h < -30) return;
    if (s.w < 24 || y < -10) return;
    var sd = s.x * 0.017 + s.y * 0.013;
    var n = Math.min(10, Math.floor(s.w / 30));

    // Moss / grass fringe along the top of platforms.
    for (var i = 0; i < n; i++) {
      var gx = x + 4 + (i + 0.5) * (s.w - 8) / n + (hash(sd + i * 3.7) - 0.5) * 4;
      var gh = 2 + hash(sd + i * 7.1) * 5;
      if (b.ground === 'grass' || b.ground === 'moss') {
        ctx.strokeStyle = rgba(i % 3 ? b.leaf[2] : b.leaf[3], 0.42);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx, y + 1);
        ctx.quadraticCurveTo(gx + 1, y - gh * 0.6, gx + (i % 2 ? 2 : -2), y - gh);
        ctx.stroke();
      } else if (b.ground === 'reed') {
        ctx.strokeStyle = rgba(b.leaf[2], 0.34);
        ctx.beginPath();
        ctx.moveTo(gx, y + 1);
        ctx.lineTo(gx + 1, y - 4 - hash(sd + i * 5.3) * 5);
        ctx.stroke();
      } else if (b.ground === 'ash') {
        ctx.fillStyle = rgba(b.accent, 0.12 + Math.sin(time * 1.4 + i) * 0.04);
        ctx.fillRect(gx, y - 1, 2, 1);
      }
    }
    // Occasional flower or mushroom on wide platforms.
    if (s.w > 72 && b.flowers && hash(sd * 2.3) > 0.55) {
      var fx = x + 12 + hash(sd + 4.1) * (s.w - 24);
      drawFlower(ctx, fx, y + 1, 6 + hash(sd + 5.7) * 5, b, time, sd + 9, 0.55);
    }
    if (s.w > 90 && b.mushrooms && hash(sd * 3.7) > 0.62) {
      var mx = x + 16 + hash(sd + 6.3) * (s.w - 32);
      drawMushroom(ctx, mx, y + 1, 4 + hash(sd + 7.9) * 4, b, time, sd + 15, 0.55);
    }
  }

  SC.Nature = {
    BIOMES: BIOMES,
    ZONES: ZONES,
    biomeOf: biomeOf,
    drawTree: drawTree,
    drawBack: drawBack,
    drawUndergrowth: drawUndergrowth,
    drawFront: drawFront,
    drawWater: drawWater,
    drawSolidEdge: drawSolidEdge,
    hash: hash,
    wrap: wrap
  };
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
