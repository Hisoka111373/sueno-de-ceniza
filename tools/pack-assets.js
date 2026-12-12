'use strict';
// Empaqueta assets/audio/*.ogg y assets/fx/*.png dentro de src/samples.js (base64),
// para que el juego siga siendo un único archivo que funciona en navegador y WebView.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');

function pack(dir, ext, mime) {
  const out = {};
  const full = path.join(root, 'assets', dir);
  if (!fs.existsSync(full)) return out;
  for (const f of fs.readdirSync(full).sort()) {
    if (!f.endsWith(ext)) continue;
    out[path.basename(f, ext)] = 'data:' + mime + ';base64,' + fs.readFileSync(path.join(full, f)).toString('base64');
  }
  return out;
}

const samples = pack('audio', '.ogg', 'audio/ogg');
const fx = pack('fx', '.png', 'image/png');
const code = '// Generado por tools/pack-assets.js. No editar a mano.\n' +
  '// Créditos y licencias (CC0): assets/CREDITS.md\n' +
  '(function (SC) {\n  \'use strict\';\n' +
  '  SC.SAMPLES = ' + JSON.stringify(samples) + ';\n' +
  '  SC.FXIMG = ' + JSON.stringify(fx) + ';\n' +
  '})(typeof window !== \'undefined\' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));\n';
fs.writeFileSync(path.join(root, 'src', 'samples.js'), code);
console.log('src/samples.js: ' + Object.keys(samples).length + ' sonidos, ' + Object.keys(fx).length + ' imágenes (' + code.length + ' bytes)');
