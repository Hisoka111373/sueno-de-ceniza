(function (SC) {
  'use strict';

  var UI = {
    font: '"Trebuchet MS", "Segoe UI", sans-serif',
    text: function (ctx, str, x, y, size, color, align, bold) {
      ctx.font = (bold ? 'bold ' : '') + size + 'px ' + UI.font;
      ctx.textAlign = align || 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color || SC.PAL.bone;
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 5;
      ctx.fillText(str, x, y);
      ctx.shadowBlur = 0;
    },
    panel: function (ctx, x, y, w, h, alpha, border) {
      var a = alpha === undefined ? 0.88 : alpha;
      var g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, 'rgba(22,29,44,' + a + ')');
      g.addColorStop(1, 'rgba(7,9,15,' + a + ')');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = border || SC.shade(SC.PAL.pale, 0.28);
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      var c = border || '#c9a15c', n = Math.min(14, h / 3);
      SC.Gfx.line(ctx, [x - 2, y + n, x - 2, y - 2, x + n, y - 2], c, 2);
      SC.Gfx.line(ctx, [x + w - n, y - 2, x + w + 2, y - 2, x + w + 2, y + n], c, 2);
      SC.Gfx.line(ctx, [x - 2, y + h - n, x - 2, y + h + 2, x + n, y + h + 2], c, 2);
      SC.Gfx.line(ctx, [x + w - n, y + h + 2, x + w + 2, y + h + 2, x + w + 2, y + h - n], c, 2);
    },
    mask: function (ctx, x, y, filled, scale) {
      var s = scale || 1, G = SC.Gfx;
      ctx.save();
      ctx.translate(x, y); ctx.scale(s, s);
      if (filled) G.glow(ctx, 0, 0, 15, '#ff7a4a', 0.5);
      var outline = [0, 10, -8, 1, -8, -4, -4.5, -8, 0, -4.5, 4.5, -8, 8, -4, 8, 1];
      G.poly(ctx, outline, filled ? '#e0483f' : '#262b36');
      if (filled) {
        G.poly(ctx, [0, 10, -8, 1, 0, -1, 8, 1], '#a82a38');
        G.poly(ctx, [-6.5, -4, -4.5, -6.5, -1.5, -4, -4, -1.5], '#ffb08a');
        G.poly(ctx, [0, -1, 3, 2, 0, 6, -3, 2], '#ffd27a');
      }
      G.line(ctx, outline.concat([0, 10]), filled ? '#f6d48a' : '#4a515e', 1.2);
      ctx.restore();
    },

    soulVessel: function (ctx, x, y, r, fill, t, ready) {
      var G = SC.Gfx;
      if (ready) G.glow(ctx, x, y, r * 2.4, '#7ad6d0', 0.35 + Math.sin(t * 3) * 0.12);
      G.circle(ctx, x, y, r, '#0a1019');
      if (fill > 0) {
        ctx.save();
        ctx.beginPath(); ctx.arc(x, y, r - 2, 0, G.TAU); ctx.clip();
        var level = y + r - fill * r * 2;
        ctx.fillStyle = ready ? '#a8f4ea' : '#4f8f96';
        ctx.beginPath(); ctx.moveTo(x - r, y + r);
        for (var i = 0; i <= 10; i++) ctx.lineTo(x - r + i * r / 5, level + Math.sin(t * 4 + i * 0.9) * 1.8);
        ctx.lineTo(x + r, y + r); ctx.closePath(); ctx.fill();
        for (i = 0; i < 4; i++) {
          var k = (t * 0.6 + i * 0.25) % 1;
          G.circle(ctx, x + Math.sin(i * 4.7 + t) * r * 0.5, y + r - k * fill * r * 2, 1.4, 'rgba(255,255,255,0.8)');
        }
        ctx.restore();
      }
      G.ring(ctx, x, y, r, '#c9a15c', 2.4);
      G.ring(ctx, x, y, r - 3, 'rgba(255,255,255,0.18)', 1);
      G.ellipse(ctx, x - r * 0.35, y - r * 0.45, r * 0.22, r * 0.12, 'rgba(255,255,255,0.45)', -0.6);
    },

    drawHUD: function (ctx, game) {
      var p = game.player, t = game.time;
      UI.soulVessel(ctx, 36, 40, 23, SC.clamp(p.soul / p.maxSoul, 0, 1), t, p.soul >= 33);
      for (var i = 0; i < p.healthCap(); i++) {
        var low = p.health === 1 && i === 0 ? 1 + Math.sin(t * 8) * 0.12 : 1;
        UI.mask(ctx, 78 + i * 21, 28, i < p.health, 0.95 * low);
      }
      var bx = 68, by = 44, bw = 150, bh = 9;
      ctx.fillStyle = 'rgba(6,9,14,0.75)'; ctx.fillRect(bx, by, bw, bh);
      var cells = Math.floor(p.maxSoul / 33);
      for (var c = 0; c < cells; c++) {
        var xx = bx + c * (bw / cells) + 2;
        var ww = bw / cells - 4;
        ctx.fillStyle = '#1b2430'; ctx.fillRect(xx, by + 2, ww, bh - 4);
        var fill = SC.clamp((p.soul - c * 33) / 33, 0, 1);
        if (fill > 0) {
          ctx.fillStyle = fill >= 1 ? '#a8f4ea' : '#4f8f96';
          ctx.fillRect(xx, by + 2, ww * fill, bh - 4);
        }
      }
      SC.Gfx.poly(ctx, [72, 62, 78, 68, 72, 76, 66, 68], '#e0b661');
      SC.Gfx.poly(ctx, [72, 62, 78, 68, 72, 69, 66, 68], '#ffe29a');
      UI.text(ctx, String(p.geo), 84, 69, 14, SC.PAL.gold, 'left', true);
      var wp = p.weaponDef(), spell = p.spellDef();
      UI.panel(ctx, SC.VIEW_W - 64, 36, 40, 24, 0.6, SC.shade(wp.color, 0.6));
      ctx.save(); ctx.translate(SC.VIEW_W - 56, 56); ctx.rotate(-0.55); ctx.scale(0.75, 0.75);
      SC.Sprites.weaponShape(ctx, wp, t, 20);
      ctx.restore();
      SC.Gfx.glow(ctx, SC.VIEW_W - 17, 88, 14, spell.color, 0.7);
      SC.Gfx.circle(ctx, SC.VIEW_W - 17, 88, 4, spell.color);
      UI.text(ctx, 'Q · ' + p.weaponDef().name.toUpperCase(), SC.VIEW_W - 74, 48, 12, p.weaponDef().color, 'right', true);
      UI.text(ctx, 'T · ' + p.spellDef().name.toUpperCase(), SC.VIEW_W - 28, 88, 11, p.spellDef().color, 'right');
      ctx.fillStyle = p.spellCd > 0 ? '#4a4f5c' : SC.shade(spell.color, 0.7);
      ctx.fillRect(SC.VIEW_W - 154, 94, 126, 2);
      if (p.spellCd > 0) {
        ctx.fillStyle = SC.shade(spell.color, 0.55);
        ctx.fillRect(SC.VIEW_W - 154, 94, 126 * SC.clamp(1 - p.spellCd / 0.46, 0, 1), 2);
      }
      UI.text(ctx, p.parryCd > 0 ? 'F ' + p.parryCd.toFixed(1) : 'F PARRY', SC.VIEW_W - 24, 106, 10,
        p.parryCd > 0 ? '#6d7480' : SC.PAL.gold, 'right');
      if (SC.Masks) SC.Masks.hud(ctx, game);
      var icons = '';
      if (p.abilities.dash) icons += '◈ ';
      if (p.abilities.doublejump) icons += '⇈ ';
      if (p.abilities.walljump) icons += '↟';
      UI.text(ctx, icons, 26, 90, 15, SC.shade(SC.PAL.pale, 0.85), 'left');
      var statusY = 108;
      if (p.combo >= 2 && p.comboT > 0) {
        UI.text(ctx, 'COMBO ×' + p.combo, 26, statusY, 11, SC.PAL.gold, 'left', true);
        statusY += 16;
      }
      if (p.spellShieldT > 0) {
        UI.text(ctx, 'ESCUDO ' + p.spellShieldT.toFixed(1) + 's', 26, statusY, 11, SC.PAL.violet, 'left', true);
      }
      if (p.equipped.length) {
        UI.text(ctx, 'FRANJAS: ' + p.equipped.join(' · '), SC.VIEW_W - 24, 26, 11, SC.shade(SC.PAL.violet, 0.9), 'right');
      }
      if ((game.roomEnemies > 0 || game.room.bosses.length) && game.time - (game.roomEnterT || 0) > 3.4) {
        var elitesAlive = 0;
        for (var ee = 0; ee < game.enemies.length; ee++) {
          if (!game.enemies[ee].dead && game.enemies[ee].elite) elitesAlive++;
        }
        if (elitesAlive > 0) {
          UI.text(ctx, 'ÉLITE ×' + elitesAlive, SC.VIEW_W / 2, 70, 10, '#e5caf7', 'center', true);
          UI.text(ctx, game.room.name.toUpperCase(), SC.VIEW_W / 2, 54, 12, SC.shade(SC.PAL.bone, 0.5), 'center');
        } else {
          UI.text(ctx, game.room.name.toUpperCase(), SC.VIEW_W / 2, 54, 12, SC.shade(SC.PAL.bone, 0.5), 'center');
        }
      }
    },

    drawBoss: function (ctx, game) {
      var b = game.activeBoss;
      if (!b || b.intro > 0) return;
      var w = 380, x = (SC.VIEW_W - w) / 2, y = 58;
      UI.panel(ctx, x - 8, y - 12, w + 16, 34, 0.82);
      var bossName = b.def ? b.def.name : b.kind === 'guardian' ? 'GUARDIÁN DE LA NIEBLA' : b.kind === 'warden' ? 'VELADOR MARCHITO' : 'EL VACÍO';
      UI.text(ctx, bossName, SC.VIEW_W / 2, y - 2, 13, SC.PAL.bone, 'center', true);
      ctx.fillStyle = '#232731'; ctx.fillRect(x, y + 8, w, 8);
      ctx.fillStyle = b.phase >= 3 ? '#b07ad6' : '#c96a70';
      var ratio = SC.clamp(b.hp / b.maxHp, 0, 1);
      // Barra fantasma que muestra el daño reciente.
      b.shownHp = b.shownHp === undefined ? ratio : Math.max(ratio, b.shownHp - 0.004);
      var col = ctx.fillStyle;
      ctx.fillStyle = '#f4e4c0'; ctx.fillRect(x, y + 8, w * b.shownHp, 8);
      ctx.fillStyle = col; ctx.fillRect(x, y + 8, w * ratio, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y + 8, w * ratio, 2);
      ctx.strokeStyle = '#5b5f6c'; ctx.strokeRect(x + 0.5, y + 8.5, w - 1, 7);
      if (b.def && b.def.phases > 1) {
        ctx.fillStyle = SC.shade('#000000', 0.55);
        for (var ph = 1; ph < b.def.phases; ph++) {
          ctx.fillRect(x + (w * ph / b.def.phases), y + 8, 1, 8);
        }
        UI.text(ctx, 'FASE ' + b.phase + '/' + b.def.phases, x + w, y - 2, 9, SC.shade(SC.PAL.bone, 0.55), 'right', true);
      }
    },

    drawDialog: function (ctx, game) {
      var d = game.dialog;
      if (!d) return;
      var w = 720, x = (SC.VIEW_W - w) / 2, y = SC.VIEW_H - 156;
      UI.panel(ctx, x, y, w, 104, 0.94);
      var shown = d.text.slice(0, Math.floor(d.t * 48));
      UI.text(ctx, shown, x + 22, y + 32, 17, SC.PAL.bone, 'left');
      if (d.t > d.text.length / 48) {
        ctx.globalAlpha = 0.5 + Math.sin(game.time * 5) * 0.4;
        UI.text(ctx, 'E / ENTER', x + w - 24, y + 78, 12, SC.PAL.pale, 'right', true);
        ctx.globalAlpha = 1;
      }
    },

    drawToast: function (ctx, game) {
      if (!game.toast || game.toastT <= 0) return;
      var a = SC.clamp(game.toastT, 0, 1);
      ctx.globalAlpha = a;
      UI.panel(ctx, SC.VIEW_W / 2 - 230, 96, 460, 42, 0.82);
      UI.text(ctx, game.toast, SC.VIEW_W / 2, 117, 15, SC.PAL.pale, 'center', true);
      ctx.globalAlpha = 1;
    },

    drawPrompt: function (ctx, game) {
      if (!game.prompt || game.mode !== 'play') return;
      UI.panel(ctx, SC.VIEW_W / 2 - 108, SC.VIEW_H - 106, 216, 30, 0.7);
      UI.text(ctx, game.prompt, SC.VIEW_W / 2, SC.VIEW_H - 91, 12, SC.PAL.bone, 'center');
    },

    drawTitle: function (ctx, game) {
      var t = game.time, G = SC.Gfx, i;
      SC.Art.drawTitle(ctx, game);
      var shade = ctx.createLinearGradient(0, 0, 0, SC.VIEW_H);
      shade.addColorStop(0, 'rgba(5,7,12,0.25)');
      shade.addColorStop(1, 'rgba(5,7,12,0.7)');
      ctx.fillStyle = shade; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);

      // El viajero y su sombra, a los lados del menú.
      function hero(x, dir, colors, weapon, glow) {
        var br = Math.sin(t * 1.8 + x);
        ctx.save(); ctx.translate(x, 428); ctx.scale(dir * 3.4, 3.4);
        G.glow(ctx, 0, -20, 42, glow, 0.28);
        G.ellipse(ctx, 0, 0, 17, 2.4, 'rgba(0,0,0,0.5)');
        var flap = Math.sin(t * 3) * 2;
        G.poly(ctx, [-2, -30, -14, -29 + flap, -26, -23 - flap, -23, -20 - flap, -13, -23 + flap, -1, -26], colors.scarf);
        SC.Hero.figure(ctx, {
          colors: colors, time: t, wind: 2.4, breathe: br * 0.6, weapon: weapon, angle: -0.62,
          feet: [[-8, 0], [7, 0]], hands: [[-8, -15], [11, -18 + br * 0.6]], blink: (t % 3.4) < 0.11 ? 0 : 1
        });
        ctx.restore();
      }
      hero(165, 1, SC.Hero.colors.normal, SC.weaponById.espada_ceniza, '#ffc890');
      hero(795, -1, SC.Hero.colors.shadow, SC.weaponById.espada_trono, '#8b6fc4');

      for (i = 0; i < 3; i++) G.glow(ctx, SC.VIEW_W / 2 - 150 + i * 150, 138, 130, '#7ad6d0', 0.13 + Math.sin(t * 1.4 + i) * 0.05);
      var lift = Math.sin(t * 1.1) * 3;
      UI.text(ctx, 'SUEÑO DE CENIZA', SC.VIEW_W / 2, 140 + lift, 54, '#2c6670', 'center', true);
      UI.text(ctx, 'SUEÑO DE CENIZA', SC.VIEW_W / 2, 136 + lift, 54, '#f4efe0', 'center', true);
      G.line(ctx, [250, 168, 462, 168], '#c9a15c', 1.5);
      G.line(ctx, [498, 168, 710, 168], '#c9a15c', 1.5);
      G.poly(ctx, [480, 162, 486, 168, 480, 174, 474, 168], '#c9a15c');
      UI.text(ctx, 'un metroidvania de cenizas y sombras', SC.VIEW_W / 2, 188, 15, '#a8dcd6', 'center');
      UI.text(ctx, 'v' + SC.VERSION + ' · ACTO III + PESADILLA', SC.VIEW_W / 2, 212, 11, SC.shade(SC.PAL.gold, 0.85), 'center');
      var opts = game.titleOptions;
      for (var o = 0; o < opts.length; o++) {
        var sel = o === game.ui.index;
        if (sel) {
          UI.panel(ctx, SC.VIEW_W / 2 - 150, 262 + o * 42, 300, 34, 0.55, SC.shade(SC.PAL.pale, 0.6));
          var pulse = Math.sin(t * 4) * 4;
          G.glow(ctx, SC.VIEW_W / 2 - 164 - pulse, 279 + o * 42, 18, '#7ad6d0', 0.9);
          G.glow(ctx, SC.VIEW_W / 2 + 164 + pulse, 279 + o * 42, 18, '#7ad6d0', 0.9);
        }
        UI.text(ctx, (sel ? '▸ ' : '  ') + opts[o].label, SC.VIEW_W / 2, 279 + o * 42,
          18, sel ? '#f0ecdf' : '#8d929d', 'center', sel);
      }
      UI.text(ctx, 'WASD mover  ·  ESPACIO saltar  ·  J atacar  ·  F parry  ·  T cambiar hechizo  ·  L lanzar  ·  H curar', SC.VIEW_W / 2, SC.VIEW_H - 38, 11, '#6d7480', 'center');
      UI.text(ctx, 'Q arma  ·  K esprintar  ·  M mapa  ·  ESC pausa  ·  O sonido  ·  U pantalla completa', SC.VIEW_W / 2, SC.VIEW_H - 20, 11, '#5b626d', 'center');
    },

    drawMiniMap: function (ctx, game) {
      var p = game.player;
      var b = SC.World.mapBounds();
      var cols = b.maxX - b.minX + 1, rows = b.maxY - b.minY + 1;
      var cell = Math.max(12, Math.min(26, Math.floor(240 / cols), Math.floor(130 / rows)));
      var pad = 8;
      var x0 = SC.VIEW_W - 24 - cols * cell - pad * 2;
      var y0 = 110;
      UI.panel(ctx, x0 - pad, y0 - pad, cols * cell + pad * 2, rows * cell + pad * 2, 0.55);
      var ids = SC.World.ids;
      for (var i = 0; i < ids.length; i++) {
        var r = SC.World.get(ids[i]);
        if (!game.save.discovered[ids[i]]) continue;
        var rx = x0 + (r.mapX - SC.World.mapBounds().minX) * cell;
        var ry = y0 + (r.mapY - SC.World.mapBounds().minY) * cell;
        ctx.fillStyle = r.id === game.room.id ? SC.PAL.pale : '#3d4654';
        ctx.fillRect(rx + 2, ry + 2, cell - 4, cell - 4);
        for (var e = 0; e < r.exits.length; e++) {
          var ex = r.exits[e];
          if (!ex.to || !game.save.discovered[ex.to]) continue;
          var t = SC.World.get(ex.to);
          ctx.strokeStyle = '#6e7a89'; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(rx + cell / 2, ry + cell / 2);
          ctx.lineTo(x0 + (t.mapX - SC.World.mapBounds().minX) * cell + cell / 2,
            y0 + (t.mapY - SC.World.mapBounds().minY) * cell + cell / 2);
          ctx.stroke();
        }
        ctx.strokeStyle = '#151b24'; ctx.strokeRect(rx + 2.5, ry + 2.5, cell - 5, cell - 5);
      }
      var pr = SC.World.get(game.room.id);
      ctx.fillStyle = '#eaf6f0';
      ctx.beginPath();
      ctx.arc(x0 + (pr.mapX - SC.World.mapBounds().minX) * cell + cell / 2,
        y0 + (pr.mapY - SC.World.mapBounds().minY) * cell + cell / 2, 4, 0, 6.283);
      ctx.fill();
    },

    wrap: function (ctx, str, size, maxWidth) {
      ctx.font = size + 'px ' + UI.font;
      var words = String(str).split(' '), lines = [], line = '';
      for (var i = 0; i < words.length; i++) {
        var test = line ? line + ' ' + words[i] : words[i];
        if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = words[i]; }
        else line = test;
      }
      if (line) lines.push(line);
      return lines;
    },

    storyUnlocked: function (game, req) {
      if (!req) return true;
      if (req.indexOf('bosses:') === 0) {
        var need = req.slice(7).split(',');
        for (var q = 0; q < need.length; q++) if (!game.save.defeated[need[q]]) return false;
        return true;
      }
      if (req.indexOf('boss') === 0) return !!game.save.defeated[req.slice(4).toLowerCase()];
      return !!game.player.abilities[req];
    },

    codexEntries: function (game) {
      var out = [], i;
      for (i = 0; i < SC.STORY.length; i++) {
        var s = SC.STORY[i];
        if (UI.storyUnlocked(game, s.req)) out.push({ title: s.title, text: s.text, kind: 'historia' });
        else out.push({ title: '??? · ' + s.title.split('·')[0].trim(), text: 'Aún no has vivido este capítulo.', kind: 'bloqueado' });
      }
      for (var id in SC.LORE) {
        var l = SC.LORE[id];
        var found = game.save.loreFound && game.save.loreFound[id];
        out.push({ title: found ? l.title : '??? · Recuerdo oculto', text: found ? l.text : 'Encuentra esta inscripción explorando el reino.', kind: found ? 'lore' : 'bloqueado' });
      }
      return out;
    },

    drawOptionsList: function (ctx, game, x, y, selected, width) {
      for (var i = 0; i < game.optionLabels.length; i++) {
        var yy = y + i * 38;
        var on = i === selected;
        if (on) { ctx.fillStyle = SC.shade(SC.PAL.pale, 0.12); ctx.fillRect(x - 12, yy - 16, width, 34); }
        UI.text(ctx, game.optionLabels[i], x, yy, 15, on ? SC.PAL.pale : SC.PAL.bone, 'left', on);
        UI.text(ctx, game.optionValue(i), x + width - 40, yy, 14, on ? '#e8dca8' : SC.PAL.ash, 'right');
      }
    },

    drawCodexList: function (ctx, game, x, y, w, h, selected) {
      var entries = UI.codexEntries(game);
      var idx = SC.clamp(selected, 0, Math.max(0, entries.length - 1));
      var e = entries[idx] || { title: 'Sin entradas', text: '', kind: 'bloqueado' };
      UI.text(ctx, 'ENTRADA ' + (idx + 1) + ' / ' + entries.length, x, y, 12, SC.PAL.ash);
      UI.text(ctx, e.title, x, y + 34, 20, e.kind === 'bloqueado' ? '#646a74' : SC.PAL.pale, 'left', true);
      var lines = UI.wrap(ctx, e.text, 15, w);
      for (var i = 0; i < Math.min(lines.length, 7); i++) {
        UI.text(ctx, lines[i], x, y + 74 + i * 26, 15, e.kind === 'bloqueado' ? '#565c66' : SC.PAL.bone);
      }
      UI.text(ctx, 'ARRIBA/ABAJO recorrer  ·  IZQ/DER cambiar sección', x, y + h, 11, SC.PAL.ash);
    },

    drawPause: function (ctx, game) {
      ctx.fillStyle = 'rgba(4,6,10,0.86)'; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
      UI.panel(ctx, 60, 40, SC.VIEW_W - 120, SC.VIEW_H - 80, 0.9);
      UI.text(ctx, 'PAUSA', 96, 74, 24, SC.PAL.bone, 'left', true);
      var tabs = ['MAPA', 'INVENTARIO', 'ARMAS', 'HECHIZOS', 'HISTORIA', 'OPCIONES', 'CONTROLES', 'MÁSCARAS'];
      var tx = 96;
      for (var i = 0; i < tabs.length; i++) {
        var on = game.ui.tab === i;
        ctx.fillStyle = on ? SC.shade(SC.PAL.pale, 0.14) : 'rgba(255,255,255,0.02)';
        ctx.fillRect(tx, 96, 94, 26);
        UI.text(ctx, tabs[i], tx + 47, 109, 10, on ? SC.PAL.pale : '#7f8691', 'center', on);
        tx += 98;
      }
      var p = game.player;
      var cx = 100, cy = 150;
      if (game.ui.tab === 0) {
        var b = SC.World.mapBounds();
        var cols = b.maxX - b.minX + 1, rows = b.maxY - b.minY + 1;
        var cell = Math.max(24, Math.min(66, Math.floor(700 / cols), Math.floor(280 / rows)));
        var originX = 110, originY = 168;
        var ids = SC.World.ids;
        for (var k = 0; k < ids.length; k++) {
          var r = SC.World.get(ids[k]);
          var known = !!game.save.discovered[ids[k]];
          var px = originX + (r.mapX - b.minX) * cell;
          var py = originY + (r.mapY - b.minY) * cell;
          ctx.fillStyle = known ? (r.id === game.room.id ? SC.shade(SC.PAL.pale, 0.32) : '#333c48') : '#151920';
          ctx.fillRect(px, py, cell - 6, cell - 6);
          ctx.strokeStyle = known ? '#677385' : '#242a33'; ctx.strokeRect(px + 0.5, py + 0.5, cell - 7, cell - 7);
          if (known) {
            if (r.benches.length) SC.Gfx.circle(ctx, px + 8, py + 8, 2.5, SC.PAL.gold);
            if (r.bosses.length) SC.Gfx.circle(ctx, px + cell - 14, py + 8, 2.5, game.save.defeated[r.bosses[0].type] ? '#69707c' : SC.PAL.red);
          }
          for (var e = 0; e < r.exits.length; e++) {
            var ex = r.exits[e];
            if (!ex.to || !game.save.discovered[ex.to]) continue;
            var t = SC.World.get(ex.to);
            if (Math.abs(t.mapX - r.mapX) + Math.abs(t.mapY - r.mapY) > 1) continue;
            ctx.strokeStyle = '#5a6675'; ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(px + cell / 2 - 3, py + cell / 2 - 3);
            ctx.lineTo(originX + (t.mapX - b.minX) * cell + cell / 2 - 3, originY + (t.mapY - b.minY) * cell + cell / 2 - 3);
            ctx.stroke();
          }
        }
        var here = SC.World.get(game.room.id);
        var hx = originX + (here.mapX - b.minX) * cell + (cell - 6) / 2, hy = originY + (here.mapY - b.minY) * cell + (cell - 6) / 2;
        SC.Gfx.glow(ctx, hx, hy, cell * 0.8, '#7ad6d0', 0.45 + Math.sin(game.time * 4) * 0.2);
        SC.Gfx.circle(ctx, hx, hy, 4, '#ffffff');
        UI.text(ctx, 'Estás en: ' + here.name, 100, 142, 13, SC.PAL.pale, 'left', true);
        UI.text(ctx, '● banco', 100, SC.VIEW_H - 76, 11, SC.PAL.gold);
        UI.text(ctx, '● jefe', 164, SC.VIEW_H - 76, 11, SC.PAL.red);
        UI.text(ctx, 'Descubiertas: ' + Object.keys(game.save.discovered).length + ' / ' + ids.length + '  ·  Secretos: ' + SC.SECRET_DOORS.filter(function (d) { return (game.save.secretsFound || {})[d]; }).length + ' / ' + SC.SECRET_DOORS.length,
          SC.VIEW_W - 100, SC.VIEW_H - 76, 12, SC.PAL.ash, 'right');
      } else if (game.ui.tab === 1) {
        UI.text(ctx, 'SALUD', cx, cy, 14, SC.PAL.pale, 'left', true);
        for (var m = 0; m < p.maxHealth; m++) UI.mask(ctx, cx + 18 + m * 26, cy + 28, true, 0.9);
        UI.text(ctx, 'ALMA: ' + Math.floor(p.soul) + ' / ' + p.maxSoul, cx, cy + 70, 14, SC.PAL.bone);
        UI.text(ctx, 'GEO: ' + p.geo, cx, cy + 96, 14, SC.PAL.gold);
        UI.text(ctx, 'UÑA: nivel ' + p.nail, cx, cy + 122, 14, SC.PAL.bone);
        UI.text(ctx, 'ARMA ACTUAL: ' + p.weaponDef().name.toUpperCase(), cx, cy + 150, 14, p.weaponDef().color, 'left', true);
        UI.text(ctx, 'HABILIDADES', cx, cy + 184, 14, SC.PAL.pale, 'left', true);
        UI.text(ctx, (p.abilities.dash ? '✓' : '✗') + ' Esprintar (K)', cx + 16, cy + 212, 13, p.abilities.dash ? '#a8dcd6' : '#656b75');
        UI.text(ctx, (p.abilities.doublejump ? '✓' : '✗') + ' Doble salto', cx + 16, cy + 238, 13, p.abilities.doublejump ? '#a8dcd6' : '#656b75');
        UI.text(ctx, (p.abilities.walljump ? '✓' : '✗') + ' Salto de pared', cx + 16, cy + 264, 13, p.abilities.walljump ? '#a8dcd6' : '#656b75');
        UI.text(ctx, 'Tiempo: ' + SC.formatTime(game.save.playTime) + '  ·  Ranura ' + game.slot, SC.VIEW_W - 100, SC.VIEW_H - 76, 12, SC.PAL.ash, 'right');
      } else if (game.ui.tab === 2) {
        var owned = p.ownedWeapons;
        var selW = SC.clamp(game.ui.weaponIndex, 0, owned.length - 1);
        var start = Math.max(0, Math.min(selW - 4, owned.length - 9));
        UI.text(ctx, 'ARMAS (' + owned.length + ' / ' + SC.WEAPONS.length + ')', cx, cy, 16, SC.PAL.pale, 'left', true);
        for (var wi = start; wi < Math.min(owned.length, start + 9); wi++) {
          var wp = SC.weaponById[owned[wi]];
          if (!wp) continue;
          var yy = cy + 30 + (wi - start) * 32;
          var active = p.weapon === wp.id;
          if (wi === selW) { ctx.fillStyle = SC.shade(wp.color, 0.16); ctx.fillRect(cx - 8, yy - 15, 450, 29); }
          UI.text(ctx, (active ? '◆ ' : wi === selW ? '▸ ' : '  ') + wp.name, cx, yy, 14,
            wi === selW ? wp.color : active ? SC.PAL.pale : SC.PAL.bone, 'left', active || wi === selW);
          UI.text(ctx, wp.cls + '  ·  Daño ' + wp.dmg + '  ·  Alcance ' + wp.reach, cx + 460, yy, 12, SC.PAL.ash);
        }
        var cur = SC.weaponById[owned[selW]];
        if (cur) {
          UI.text(ctx, cur.desc, 100, SC.VIEW_H - 106, 13, cur.color);
          UI.text(ctx, 'ARRIBA/ABAJO elegir  ·  ENTER equipar  ·  Q cambiar en juego', 100, SC.VIEW_H - 82, 11, SC.PAL.ash);
        }
      } else if (game.ui.tab === 3) {
        UI.text(ctx, 'HECHIZOS (' + p.ownedSpells.length + ' / ' + SC.SPELLS.length + ')', cx, cy, 15, SC.PAL.pale, 'left', true);
        UI.text(ctx, 'L lanzar  ·  T cambiar  ·  F parry  ·  H curar', cx, cy + 22, 10, SC.PAL.ash);
        for (var s = 0; s < SC.SPELLS.length; s++) {
          var sp = SC.SPELLS[s];
          var known = p.ownedSpells.indexOf(sp.id) >= 0;
          var active = p.spell === sp.id;
          var sx = cx + Math.floor(s / 6) * 190;
          var sy = cy + 52 + (s % 6) * 26;
          UI.text(ctx, (active ? '◆ ' : known ? '◇ ' : '· ') + (known ? sp.name : '???'),
            sx, sy, 12, active ? sp.color : known ? SC.PAL.bone : '#565c66', 'left', active);
          if (known) UI.text(ctx, sp.cost + ' alma', sx + 166, sy, 10, SC.PAL.ash, 'right');
        }
        UI.text(ctx, 'HECHIZOS / FRANJAS', 520, cy, 14, SC.PAL.violet, 'left', true);
        UI.text(ctx, 'Huecos: ' + p.notches + '  ·  ENTER equipar o retirar', 520, cy + 26, 11, SC.PAL.ash);
        var charmList = [
          { id: 'thorns', name: 'Espinas', desc: 'Devuelve daño al que te hiere.' },
          { id: 'glutton', name: 'Glotón', desc: 'Ganas más alma al golpear.' },
          { id: 'longnail', name: 'Uña larga', desc: 'Alcanza más con tu ataque.' },
          { id: 'swift', name: 'Ligereza', desc: 'Esprintas más a menudo.' },
          { id: 'heart', name: 'Corazón', desc: 'Una máscara extra permanente.' }
        ];
        var sel = game.ui.charmIndex;
        for (var c = 0; c < charmList.length; c++) {
          var ch = charmList[c];
          var ownedCharm = p.ownsCharm(ch.id);
          var equipped = p.hasCharm(ch.id);
          var yy2 = cy + 56 + c * 44;
          if (c === sel) { ctx.fillStyle = SC.shade(SC.PAL.violet, 0.18); ctx.fillRect(510, yy2 - 18, 350, 38); }
          UI.text(ctx, (equipped ? '◆ ' : ownedCharm ? '◇ ' : '· ') + ch.name, 520, yy2, 13,
            equipped ? SC.PAL.pale : ownedCharm ? SC.PAL.bone : '#565c66', 'left', c === sel);
          UI.text(ctx, ch.desc, 700, yy2, 10, '#7f8691');
        }
      } else if (game.ui.tab === 4) {
        UI.text(ctx, 'HISTORIA Y LORE', cx, cy, 16, SC.PAL.pale, 'left', true);
        UI.drawCodexList(ctx, game, cx, cy + 34, 760, 250, game.ui.loreIndex);
      } else if (game.ui.tab === 5) {
        UI.text(ctx, 'OPCIONES', cx, cy, 16, SC.PAL.pale, 'left', true);
        UI.drawOptionsList(ctx, game, cx + 40, cy + 50, game.optionsIndex, 560);
        UI.text(ctx, 'ARRIBA/ABAJO elegir  ·  ENTER cambiar valor', cx + 40, SC.VIEW_H - 106, 11, SC.PAL.ash);
      } else if (game.ui.tab === 7) {
        SC.Masks.drawTab(ctx, game, cx, cy);
      } else {
        UI.drawControls(ctx, cx, cy);
      }
      UI.text(ctx, 'IZQ/DER pestaña  ·  ESC volver', SC.VIEW_W / 2, SC.VIEW_H - 56, 12, SC.PAL.ash, 'center');
    },

    drawControls: function (ctx, x, y) {
      var controls = [
        'A D / FLECHAS — caminar',
        'ESPACIO / Z — saltar (mantén para saltar más alto)',
        'J / X — atacar  ·  ARRIBA+J — arriba  ·  ABAJO+J — pogo',
        'Q — cambiar de arma  ·  T — cambiar hechizo  ·  B — cambiar de máscara  ·  K / SHIFT — esprintar',
        'L / C — lanzar hechizo  ·  H / V — curar  ·  F — parry',
        'E / ENTER — interactuar, leer, sentarse, secretos',
        'M — mapa  ·  ESC / P — pausa  ·  O — sonido  ·  U — pantalla completa  ·  R — borrar partida (menú)',
        'Mando: A saltar, X atacar, B esprintar, Y hechizo, LB interactuar, RB curar, LT arma, RT parry, R3 hechizo'
      ];
      for (var q = 0; q < controls.length; q++) {
        UI.text(ctx, controls[q], x, y + q * 32, 13, q % 2 === 0 ? SC.PAL.bone : SC.PAL.ash);
      }
    },

    drawSlots: function (ctx, game) {
      ctx.fillStyle = '#080a11'; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
      UI.text(ctx, 'PARTIDAS GUARDADAS', SC.VIEW_W / 2, 110, 34, SC.PAL.bone, 'center', true);
      for (var i = 0; i < 3; i++) {
        var x = 130 + i * 240, y = 180, on = game.ui.slot === i;
        ctx.fillStyle = on ? SC.shade(SC.PAL.pale, 0.14) : 'rgba(255,255,255,0.02)';
        ctx.fillRect(x, y, 220, 220);
        ctx.strokeStyle = on ? SC.PAL.pale : '#39404c'; ctx.strokeRect(x + 0.5, y + 0.5, 219, 219);
        var s = game.loadSave(i + 1);
        UI.text(ctx, 'RANURA ' + (i + 1), x + 110, y + 32, 18, on ? SC.PAL.pale : SC.PAL.ash, 'center', true);
        if (s) {
          UI.text(ctx, s.room.toUpperCase(), x + 110, y + 82, 14, SC.PAL.bone, 'center');
          UI.text(ctx, 'Máscaras: ' + s.health + '/' + s.maxHealth, x + 110, y + 116, 12, SC.PAL.ash, 'center');
          UI.text(ctx, 'Geo: ' + s.geo + '  ·  Armas: ' + (s.ownedWeapons || ['una']).length, x + 110, y + 146, 12, SC.PAL.gold, 'center');
          UI.text(ctx, SC.formatTime(s.playTime || 0), x + 110, y + 176, 12, SC.PAL.ash, 'center');
        } else UI.text(ctx, '— VACÍA —', x + 110, y + 120, 16, '#565c66', 'center');
      }
      UI.text(ctx, 'ARRIBA/ABAJO elegir  ·  ENTER empezar/continuar  ·  R borrar  ·  ESC volver', SC.VIEW_W / 2, SC.VIEW_H - 76, 13, SC.PAL.ash, 'center');
    },

    drawOptions: function (ctx, game) {
      ctx.fillStyle = 'rgba(5,7,12,0.93)'; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
      UI.panel(ctx, 180, 90, 600, 380, 0.94);
      UI.text(ctx, 'OPCIONES', SC.VIEW_W / 2, 140, 30, SC.PAL.bone, 'center', true);
      UI.drawOptionsList(ctx, game, 300, 196, game.optionsIndex, 360);
      UI.text(ctx, 'ARRIBA/ABAJO elegir  ·  IZQ/DER o ENTER cambiar  ·  ESC volver', SC.VIEW_W / 2, 448, 11, SC.PAL.ash, 'center');
    },

    drawCodex: function (ctx, game) {
      ctx.fillStyle = 'rgba(5,7,12,0.94)'; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
      UI.panel(ctx, 100, 70, 760, 400, 0.94);
      UI.text(ctx, game.ui.tab === 4 ? 'HISTORIA Y LORE' : 'CONTROLES', 130, 110, 24, SC.PAL.bone, 'left', true);
      if (game.ui.tab === 4) UI.drawCodexList(ctx, game, 130, 156, 690, 280, game.ui.loreIndex);
      else UI.drawControls(ctx, 130, 160);
      UI.text(ctx, 'IZQ/DER cambiar sección  ·  ESC volver', SC.VIEW_W / 2, 440, 11, SC.PAL.ash, 'center');
    },

    drawHelp: function (ctx, game) {
      ctx.fillStyle = 'rgba(5,7,12,0.94)'; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
      UI.panel(ctx, 140, 90, 680, 360, 0.94);
      UI.text(ctx, 'CONTROLES Y CONSEJOS', 170, 132, 24, SC.PAL.bone, 'left', true);
      UI.drawControls(ctx, 170, 180);
      UI.text(ctx, 'ESC / ENTER volver', SC.VIEW_W / 2, 420, 11, SC.PAL.ash, 'center');
    },

    drawShop: function (ctx, game) {
      ctx.fillStyle = 'rgba(4,6,10,0.88)'; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
      UI.panel(ctx, 150, 70, 660, 400, 0.95, SC.PAL.gold);
      UI.text(ctx, game.shopTitle || 'MORA, LA RECOLECTORA', SC.VIEW_W / 2, 108, 22, SC.PAL.gold, 'center', true);
      UI.text(ctx, game.shopQuote || '"Todo tiene un precio, hasta el descanso."', SC.VIEW_W / 2, 138, 13, SC.PAL.ash, 'center');
      var items = game.shopVisible();
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var y = 176 + i * 52;
        var sel = i === game.ui.shopIndex;
        if (sel) { ctx.fillStyle = SC.shade(SC.PAL.gold, 0.12); ctx.fillRect(178, y - 20, 604, 44); }
        var bought = game.save.shopBought[it.id];
        UI.text(ctx, (sel ? '▸ ' : '  ') + it.name, 196, y, 16, bought ? '#60666f' : SC.PAL.bone, 'left', sel);
        UI.text(ctx, bought ? 'VENDIDO' : it.price + ' geo', 760, y, 14, bought ? '#565c66' : SC.PAL.gold, 'right');
        UI.text(ctx, it.desc, 216, y + 19, 11, '#7d848e');
      }
      UI.text(ctx, 'Página ' + (game.shopPage + 1) + ' / ' + game.shopPages(), 196, 430, 12, SC.PAL.ash, 'left');
      UI.text(ctx, 'Tu geo: ' + game.player.geo, 480, 430, 14, SC.PAL.gold, 'center', true);
      UI.text(ctx, 'ARRIBA/ABAJO elegir  ·  IZQ/DER cambiar página  ·  ENTER comprar  ·  ESC salir',
        SC.VIEW_W / 2, 452, 10, SC.PAL.ash, 'center');
    },

    drawGameOver: function (ctx, game) {
      var a = SC.clamp(game.deathFade, 0, 1);
      ctx.fillStyle = 'rgba(3,4,8,' + (a * 0.85) + ')'; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
      if (a < 0.5) return;
      UI.text(ctx, 'LA SOMBRA TE ENCONTRÓ', SC.VIEW_W / 2, SC.VIEW_H / 2 - 20, 30, '#d9d3c5', 'center', true);
      UI.text(ctx, 'Tu sombra guarda tu geo. Enfréntala para recuperarlo.', SC.VIEW_W / 2, SC.VIEW_H / 2 + 24, 14, SC.PAL.ash, 'center');
    },

    drawEnding: function (ctx, game) {
      var t = game.endingT;
      ctx.fillStyle = '#080a10'; ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
      var lines = game.endingNightmare ? [
        'El corazón de ceniza deja de contar.',
        'Cada promesa incumplida encuentra por fin una boca que la dice.',
        'El Durmiente suelta el sueño y el sueño suelta al reino.',
        'No hay un sol nuevo: hay una noche que por fin se atreve a terminar.',
        '',
        'SUEÑO DE CENIZA · EL FINAL QUE NADIE SOÑÓ',
        'Tiempo: ' + SC.formatTime(game.save.playTime) + '   ·   Geo: ' + game.player.geo,
        'Gracias por bajar hasta el fondo.',
        '',
        'ENTER — volver al título'
      ] : game.endingDawn ? [
        'Senisa suelta la aguja. El hilo se deshace sin ruido.',
        'Cada nombre cosido se vuelve luz y sale del sueño, uno a uno.',
        'El reino duerme por fin, sin miedo. Ella sonríe: recuerda su nombre.',
        'Tú llevas todos los nombres. Con ellos, empieza otro camino.',
        '',
        'SUEÑO DE CENIZA · DESPERTAR CON TODOS',
        'Tiempo: ' + SC.formatTime(game.save.playTime) + '   ·   Geo: ' + game.player.geo,
        'Gracias por cargar con todo.',
        '',
        'ENTER — volver al título'
      ] : game.endingFinal ? [
        'El último eco se calla.',
        'No porque haya muerto, sino porque alguien lo ha escuchado.',
        'Quince cámaras vuelven al sueño.',
        'El reino olvidado respira por fin.',
        '',
        'SUEÑO DE CENIZA · FINAL VERDADERO',
        'Tiempo: ' + SC.formatTime(game.save.playTime) + '   ·   Geo: ' + game.player.geo,
        'Gracias por recordarlo todo.',
        '',
        'ENTER — volver al título'
      ] : [
        'El vacío se cierra.',
        'La lluvia de ceniza cesa por fin.',
        'El reino olvidado respira.',
        'Pero detrás del trono hay quince puertas más.',
        '',
        'SUEÑO DE CENIZA',
        'Tiempo: ' + SC.formatTime(game.save.playTime) + '   ·   Geo: ' + game.player.geo,
        'Gracias por jugar.',
        '',
        'ENTER — volver al título'
      ];
      for (var i = 0; i < lines.length; i++) {
        var a = SC.clamp((t - i * 0.9) * 1.5, 0, 1);
        if (a <= 0) continue;
        ctx.globalAlpha = a;
        UI.text(ctx, lines[i], SC.VIEW_W / 2, 110 + i * 42, i === 5 ? 26 : 16,
          i === 5 ? SC.PAL.pale : SC.PAL.bone, 'center', i === 5);
      }
      ctx.globalAlpha = 1;
    }
  };

  SC.UI = UI;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
