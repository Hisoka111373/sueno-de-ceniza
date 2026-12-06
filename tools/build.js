'use strict';

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'juego');
const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

const scriptTags = source.match(/<script\s+src="([^"]+)"\s*><\/script>/g) || [];
let html = source.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + css + '\n</style>');

for (const tag of scriptTags) {
  const src = tag.match(/src="([^"]+)"/)[1];
  const code = fs.readFileSync(path.join(root, src), 'utf8').replace(/<\/script/gi, '<\\/script');
  html = html.replace(tag, '<script>\n' + code + '\n</script>');
}

const versionMatch = fs.readFileSync(path.join(root, 'src', 'utils.js'), 'utf8').match(/SC\.VERSION\s*=\s*'([^']+)'/);
const version = versionMatch ? versionMatch[1] : '0.0';
html = html.replace('</head>', '  <meta name="sueno-de-ceniza-version" content="' + version + '">\n  </head>');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html);
console.log('Generado juego/index.html (' + html.length + ' bytes, ' + scriptTags.length + ' módulos)');
