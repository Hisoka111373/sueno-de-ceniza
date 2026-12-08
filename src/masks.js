// Máscaras de poder: doce máscaras con color, tema, diseño y una habilidad única.
// Se consiguen al recoger las máscaras del mapa, se eligen en la pausa (pestaña MÁSCARAS)
// o con la tecla B, y se ven puestas en la cara del personaje.
(function (SC) {
  'use strict';

  var G = SC.Gfx;
  var TAU = G.TAU;

  var MASKS = [
    { id: 'alba', name: 'Máscara del Alba', theme: 'Sol y luz', kind: 'ATAQUE', color: '#e8bc62', accent: '#ffe9a8', eye: '#ffffff',
      ability: 'Rayo del alba', desc: 'Cada tercer golpe lanza una onda de luz que atraviesa a los enemigos.' },
    { id: 'ascua', name: 'Máscara de Ascua', theme: 'Fuego y brasas', kind: 'ATAQUE', color: '#9a3424', accent: '#ff9a4a', eye: '#ffd070',
      ability: 'Muerte en llamas', desc: 'Los enemigos que derrotas explotan en brasas y dañan a los cercanos.' },
    { id: 'escarcha', name: 'Máscara de Escarcha', theme: 'Hielo y cristal', kind: 'AVANCE', color: '#bfe6ff', accent: '#6fc0f0', eye: '#e8fbff',
      ability: 'Esprint helado', desc: 'Al esprintar, una onda de escarcha congela a los enemigos que te rodean.' },
    { id: 'viento', name: 'Máscara del Viento', theme: 'Aire y plumas', kind: 'AVANCE', color: '#dff5ea', accent: '#8fd8c0', eye: '#ffffff',
      ability: 'Planeo', desc: 'Mantén SALTO mientras caes para planear con suavidad.' },
    { id: 'raiz', name: 'Máscara de Raíz', theme: 'Bosque y madera', kind: 'AVANCE', color: '#6a4a2a', accent: '#7fc060', eye: '#d8f0a0',
      ability: 'Piel de corteza', desc: 'Los pinchos del suelo no te hieren: cruza las trampas de espinas.' },
    { id: 'marea', name: 'Máscara de Marea', theme: 'Agua y perlas', kind: 'AVANCE', color: '#3fb6c0', accent: '#e8fbff', eye: '#d8ffff',
      ability: 'Corriente', desc: 'El esprint se recarga mucho más rápido: encadena saltos y esquivas.' },
    { id: 'eco', name: 'Máscara del Eco', theme: 'Magia y ojos', kind: 'ATAQUE', color: '#8b6fc4', accent: '#e5caf7', eye: '#f4e8ff',
      ability: 'Mente abierta', desc: 'Los hechizos cuestan un 40 % menos de alma y recoges más alma al golpear.' },
    { id: 'hierro', name: 'Máscara del Velador', theme: 'Acero y guardia', kind: 'AVANCE', color: '#9aa4b4', accent: '#e0b661', eye: '#ffe6a8',
      ability: 'Guardia firme', desc: 'El parry dura más y se recarga mucho antes.' },
    { id: 'sombra', name: 'Máscara de Sombra', theme: 'Noche y humo', kind: 'AVANCE', color: '#231d3c', accent: '#b6a0ff', eye: '#d8caff',
      ability: 'Paso fantasma', desc: 'Tras esprintar eres intocable durante casi medio segundo.' },
    { id: 'tormenta', name: 'Máscara de Tormenta', theme: 'Rayo y trueno', kind: 'ATAQUE', color: '#f2d24a', accent: '#fff6a0', eye: '#ffffff',
      ability: 'Golpe veloz', desc: 'Tus ataques son un 28 % más rápidos.' },
    { id: 'carmesi', name: 'Máscara Carmesí', theme: 'Sangre y colmillos', kind: 'ATAQUE', color: '#a02034', accent: '#ff6a78', eye: '#ffd0d4',
      ability: 'Furia herida', desc: 'Con 2 máscaras de vida o menos haces +1 de daño y ganas más alma.' },
    { id: 'vela', name: 'Máscara de la Última Vela', theme: 'Cera y lágrimas', kind: 'AVANCE', color: '#f1e6c8', accent: '#ffb347', eye: '#fff0c0',
      ability: 'Una segunda llama', desc: 'Una vez por sala sobrevives a un golpe mortal y la luz aturde a los enemigos.' },
    { id: 'cantera', name: 'Máscara de la Cantera', theme: 'Roca y musgo', kind: 'ATAQUE', color: '#8a7a5a', accent: '#c8b070', eye: '#ffe8a0',
      ability: 'Temblor', desc: 'Cada cuarto golpe parte el suelo: dos ondas de roca avanzan a ras de tierra y atraviesan a los enemigos.' },
    { id: 'nube', name: 'Máscara de Nube', theme: 'Cielo y tormenta suave', kind: 'AVANCE', color: '#e8f0ff', accent: '#9ac8f0', eye: '#ffffff',
      ability: 'Salto de nube', desc: 'Un tercer salto en el aire. Llega a las plataformas que el doble salto deja a medias.' },
    { id: 'perla', name: 'Máscara de Perla', theme: 'Mar y nácar', kind: 'AVANCE', color: '#3a7aa8', accent: '#f0e8ff', eye: '#e8ffff',
      ability: 'Imán de perlas', desc: 'Atrae el geo cercano y repone alma poco a poco. Nada se te escapa.' },
    { id: 'magma', name: 'Máscara de Magma', theme: 'Lava y fragua', kind: 'AVANCE', color: '#5a2018', accent: '#ff6a2a', eye: '#ffe080',
      ability: 'Pie de lava', desc: 'Caminas sobre pinchos y fuego sin dañarte, y tu esprint deja un rastro de llamas que quema.' },
    { id: 'cartografo', name: 'Máscara del Cartógrafo', theme: 'Mapa y brújula', kind: 'AVANCE', color: '#c8a468', accent: '#6ad0c0', eye: '#ffffff',
      ability: 'Ojo de brújula', desc: 'Los pasajes ocultos brillan a lo lejos y puedes abrirlos desde más lejos. Nada se te esconde.' },
    { id: 'senisa', name: 'Máscara de Senisa', theme: 'Hilo y aguja', kind: 'ATAQUE', color: '#f4ecd8', accent: '#ffe9a8', eye: '#ffffff',
      ability: 'Nombres cosidos', desc: '+1 de daño, esprint y parry más rápidos, y cada doce enemigos derrotados te devuelven una máscara de vida.' }
  ];
  var BY_ID = {};
  MASKS.forEach(function (m) { BY_ID[m.id] = m; });

  // Cada zona premia primero con su máscara temática.
  var ZONE_MASK = {
    santuario: 'vela', cruce: 'vela', verde: 'raiz', tierra: 'raiz', fuente: 'marea', agua: 'marea', abismo: 'marea',
    niebla: 'sombra', pesadilla: 'sombra', cripta: 'eco', camaras: 'eco', espejismo: 'eco',
    minas: 'tormenta', relojeria: 'tormenta', cima: 'viento', aire: 'viento',
    archivo: 'carmesi', fortaleza: 'hierro', trono: 'hierro', fuego: 'ascua', ascuas: 'ascua',
    glaciar: 'escarcha', alba: 'alba', aurora: 'alba', secreto: 'alba', tesoro: 'alba'
  };

  function pts(ctx, list, color) { G.poly(ctx, list, color); }
  function outline(ctx, list, color, w) { G.line(ctx, list.concat(list.slice(0, 2)), color, w || 0.8); }

  // Forma base de media máscara que cubre ojos y puente de la nariz (coordenadas de la cabeza).
  var SHELL = [-1.4, -3.4, 3, -4.6, 7.4, -3.6, 8.4, -0.8, 7.4, 1.8, 5.4, 3.4, 2.6, 3.6, 0.4, 2, -1.6, 0.6];

  // Dibuja una máscara con el centro del rostro en (x, y). Sirve para la cara, el icono y el menú.
  function drawMask(ctx, id, x, y, t, scale) {
    var m = BY_ID[id];
    if (!m) return;
    var c = m.color, a = m.accent, e = m.eye, i, fl = Math.sin(t * 8) * 0.6;
    ctx.save();
    ctx.translate(x, y);
    if (scale && scale !== 1) ctx.scale(scale, scale);
    var line = '#0b0d14';
    switch (id) {
      case 'alba':
        for (i = 0; i < 5; i++) {
          var ra = -1.9 + i * 0.4, rl = 4.4 + (i % 2) * 1.8;
          pts(ctx, [3.4 + Math.cos(ra - 0.12) * 4, -4.2 + Math.sin(ra - 0.12) * 4, 3.4 + Math.cos(ra) * (4 + rl), -4.2 + Math.sin(ra) * (4 + rl), 3.4 + Math.cos(ra + 0.12) * 4, -4.2 + Math.sin(ra + 0.12) * 4], a);
        }
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#b88a38', 0.7);
        G.circle(ctx, 3.8, -2.3, 1.5, '#fff3c0'); G.ring(ctx, 3.8, -2.3, 2.1, '#b88a38', 0.5);
        G.poly(ctx, [1.2, 0.4, 3.4, -0.2, 3.2, 1.6, 1.4, 1.8], e); G.poly(ctx, [4.9, -0.1, 7.2, 0.2, 6.8, 1.6, 5, 1.7], e);
        G.glow(ctx, 3.6, 0.8, 7, '#fff0b0', 0.55);
        break;
      case 'ascua':
        pts(ctx, [0.6, -4, -0.6, -9, 2.4, -5.2], '#d8d0c0'); pts(ctx, [5.4, -4.4, 7.2, -9.6, 7.8, -3.8], '#d8d0c0');
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#40100c', 0.7);
        G.line(ctx, [2.4, -3.4, 3.2, -1, 2, 1.2], a, 0.8); G.line(ctx, [6, -3, 5.2, -0.8, 6.6, 1], a, 0.8);
        G.poly(ctx, [0.8, 1.2, 2.4, -1, 4, 1.2, 2.4, 0.6], e); G.poly(ctx, [4.6, 1.2, 6, -0.8, 7.4, 1.2, 6, 0.6], e);
        G.glow(ctx, 3.8, 0.4, 8, a, 0.5 + fl * 0.1);
        pts(ctx, [3.4, -4.6, 4.2, -7.4 - fl, 5, -4.6], a);
        break;
      case 'escarcha':
        pts(ctx, [0, -4, -1, -9.4, 2, -4.6], '#e8fbff'); pts(ctx, [2.4, -4.6, 3.6, -11.4, 5.4, -4.4], '#ffffff'); pts(ctx, [5.2, -4.2, 8.2, -9, 8, -3], '#cdeeff');
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#5a96c0', 0.7);
        G.line(ctx, [-0.6, 0.8, 3, -3, 7.6, -1.6], '#ffffff', 0.7); G.line(ctx, [2, 3.4, 4.4, 0, 8, 0.8], 'rgba(255,255,255,0.6)', 0.6);
        G.poly(ctx, [1, 0.2, 3.2, -0.4, 3.2, 1.6, 1.2, 1.6], e); G.poly(ctx, [4.8, -0.2, 7, 0, 6.8, 1.6, 5, 1.6], e);
        G.glow(ctx, 3.6, 0.8, 7, a, 0.5);
        break;
      case 'viento':
        pts(ctx, [-1, -3, -9, -8 + fl, -5.6, -3.4, -11, -3.4 + fl, -6, -0.4, -9, 2.4, -2, 0.4], '#ffffff');
        G.line(ctx, [-1.2, -2.4, -8.6, -6.6 + fl], a, 0.6); G.line(ctx, [-1.4, -0.6, -9, -2.6 + fl], a, 0.6);
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#6aa890', 0.7);
        G.ring(ctx, 3.6, -1.4, 2.2, a, 0.7, 0.6, 5); G.ring(ctx, 3.6, -1.4, 1, a, 0.6, 3.6, 8);
        G.poly(ctx, [1.2, 0.8, 3.2, 0.4, 3.2, 1.8, 1.4, 2], e); G.poly(ctx, [5, 0.4, 7.2, 0.6, 6.8, 1.8, 5.2, 1.9], e);
        break;
      case 'raiz':
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#2a1c0c', 0.7);
        G.line(ctx, [0, -2, 3, -3.2, 7, -2.4], '#3c2a14', 0.7); G.line(ctx, [2, 2.6, 4.6, 1.6, 7.4, 1], '#3c2a14', 0.6);
        pts(ctx, [0.4, -3.6, -1.6, -8, 2.6, -5], a); pts(ctx, [3.4, -4.4, 4.6, -9.4, 6.4, -4.4], '#9ad070'); pts(ctx, [6, -3.8, 9.4, -7, 8.2, -2.8], a);
        G.line(ctx, [0.6, -3.8, 0.4, -6.4], '#2f5a24', 0.5);
        G.circle(ctx, 2.4, 0.8, 1.5, line); G.circle(ctx, 6.2, 0.8, 1.3, line);
        G.circle(ctx, 2.6, 0.9, 0.9, e); G.circle(ctx, 6.3, 0.9, 0.8, e);
        G.ellipse(ctx, 6.6, 2.4, 1.3, 0.8, '#5a8c3c');
        break;
      case 'marea':
        pts(ctx, [-0.6, -2.8, -7, -5 + fl, -4, -1.6, -8.4, 0.6, -2.4, 0.2], '#2a8c98');
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#17606a', 0.7);
        for (i = 0; i < 3; i++) G.ring(ctx, 3.6 + i * 0.4, 2.6 - i * 1.6, 3 - i * 0.4, 'rgba(255,255,255,0.6)', 0.55, 3.5, 5.9);
        G.circle(ctx, 3.8, -3.2, 1.3, '#ffffff'); G.circle(ctx, 3.5, -3.5, 0.5, '#bff');
        G.poly(ctx, [1.2, 0.2, 3.2, -0.3, 3.2, 1.6, 1.2, 1.7], e); G.poly(ctx, [4.8, -0.2, 7, 0, 6.8, 1.6, 5, 1.6], e);
        break;
      case 'eco':
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#3c2a68', 0.7);
        G.ring(ctx, 3.8, -2.2, 2.2, a, 0.6); G.ring(ctx, 3.8, -2.2, 1.2, a, 0.5);
        G.ellipse(ctx, 3.8, -2.2, 1, 0.6, e); G.glow(ctx, 3.8, -2.2, 5, a, 0.7 + fl * 0.1);
        G.ellipse(ctx, 2, 1, 1.5, 0.9, line); G.ellipse(ctx, 6.2, 1, 1.3, 0.8, line);
        G.circle(ctx, 2.2, 1, 0.55, e); G.circle(ctx, 6.3, 1, 0.5, e);
        G.ring(ctx, 2, 1, 2.3, 'rgba(229,202,247,0.5)', 0.4); G.ring(ctx, 6.2, 1, 2.1, 'rgba(229,202,247,0.5)', 0.4);
        break;
      case 'hierro':
        var VIS = [-2, -5, 3, -6.2, 8, -5, 8.8, -0.4, 7.6, 3.4, 5, 4.4, 4.4, 2.6, 3.2, 4.6, 1.4, 4, -0.2, 2.6, -2.2, 1];
        pts(ctx, VIS, c); outline(ctx, VIS, '#4c5668', 0.8);
        G.line(ctx, [-1.6, -4, 3, -5.2, 8, -4], a, 0.8); G.line(ctx, [4.2, -5.6, 4.2, 3.6], '#6a7486', 0.9);
        pts(ctx, [0.2, -0.8, 8.4, -0.4, 8.2, 1.2, 0.6, 1.2], line); G.line(ctx, [0.8, 0.2, 8, 0.4], e, 0.8);
        G.circle(ctx, -0.8, -3.2, 0.5, a); G.circle(ctx, 8, -3.4, 0.5, a); G.circle(ctx, 2.2, 3, 0.5, a);
        pts(ctx, [2.6, -6.2, 3.4, -9, 4.6, -6.2], a);
        break;
      case 'sombra':
        for (i = 0; i < 3; i++) {
          var sw = Math.sin(t * 4 + i * 1.7) * 1.2;
          G.line(ctx, [-0.6 + i * 3, -3.6, -1 + i * 3 + sw, -7 - i, -0.4 + i * 3 + sw * 2, -10 - i * 1.4], 'rgba(120,90,200,0.55)', 1.2);
        }
        pts(ctx, SHELL, c); outline(ctx, SHELL, a, 0.7);
        G.line(ctx, [0.6, -3, 3.6, -3.8, 7, -3], 'rgba(182,160,255,0.35)', 0.5);
        pts(ctx, [1.2, 0.6, 7.6, 0.2, 7.2, 1.2, 1.6, 1.6], e); G.glow(ctx, 4.4, 1, 8, a, 0.8);
        break;
      case 'tormenta':
        pts(ctx, [-1.2, -3.4, -4, -6.6, 1, -4.6], c); pts(ctx, [7.2, -3.8, 11, -6.4, 8.4, -1], c);
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#7a620c', 0.7);
        pts(ctx, [3.6, -4.4, 1.6, -0.8, 3.6, -0.8, 2.2, 3.4, 6, -1.6, 4, -1.6, 5.8, -4.4], '#22200a');
        G.poly(ctx, [0, 0.4, 1.6, 0, 1.6, 1.4, 0, 1.8], e); G.poly(ctx, [6.4, 0, 7.8, 0.2, 7.6, 1.4, 6.4, 1.4], e);
        G.glow(ctx, 3.8, 0.4, 7, a, 0.5 + Math.abs(fl) * 0.2);
        break;
      case 'carmesi':
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#4a0c18', 0.7);
        G.line(ctx, [1.4, -3.4, 3, -0.6], '#4a0c18', 0.7); G.line(ctx, [6.2, -3.2, 5, -0.6], '#4a0c18', 0.7);
        G.poly(ctx, [0.8, 0.6, 3.2, -0.6, 3.2, 1.4, 1.4, 1.8], e); G.poly(ctx, [4.8, -0.6, 7.4, 0.4, 6.6, 1.8, 4.8, 1.4], e);
        G.glow(ctx, 3.8, 0.6, 7, a, 0.5);
        G.line(ctx, [2.2, 2.6, 1.8, 6], a, 0.8);   // lágrima de sangre
        pts(ctx, [2.4, 4.8, 3.4, 8, 4.4, 4.8], '#ffffff'); pts(ctx, [5, 4.8, 5.8, 7.4, 6.8, 4.8], '#ffffff');
        break;
      case 'vela':
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#a89460', 0.7);
        G.line(ctx, [0.8, 0.6, 2.2, 1.4, 3.6, 0.6], '#6a5a38', 0.8); G.line(ctx, [4.8, 0.6, 6.2, 1.4, 7.4, 0.6], '#6a5a38', 0.8);
        pts(ctx, [6.4, 1.6, 7.2, 3.6, 5.6, 3.6], a); G.circle(ctx, 6.4, 4.2, 1.1, a);
        G.line(ctx, [3.6, -4.6, 3.6, -7], '#d8c898', 1.2);
        G.glow(ctx, 3.6, -8.4, 7 + fl, a, 0.85);
        pts(ctx, [2.8, -7, 3.6, -10.4 - fl, 4.4, -7], a); pts(ctx, [3.2, -7, 3.6, -9, 4, -7], '#fff6d0');
        break;
      case 'cantera':
        pts(ctx, [0.2, -4, -1, -9, 2.6, -5.4], '#7a6a4a'); pts(ctx, [3.6, -4.8, 4.6, -10.4, 6.2, -4.6], '#9a8a62'); pts(ctx, [6.4, -4, 9.6, -8, 8.4, -2.8], '#7a6a4a');
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#3a3020', 0.7);
        G.line(ctx, [1, -3.4, 3, -1, 2.4, 1.8], '#3a3020', 0.6); G.line(ctx, [6.2, -3, 5.6, -0.2], '#3a3020', 0.6);
        pts(ctx, [0.4, -3, 2.6, -3.6, 3.6, -2.4, 1, -2], '#5a8a4a'); pts(ctx, [5.6, 2.8, 7.4, 2.2, 7, 3.6], '#5a8a4a');
        pts(ctx, [1, 0.4, 3.2, 0, 3.2, 1.6, 1.2, 1.8], e); pts(ctx, [4.8, 0, 7.2, 0.4, 6.8, 1.8, 5, 1.8], e);
        G.glow(ctx, 3.8, 0.8, 6, a, 0.35);
        break;
      case 'nube':
        G.circle(ctx, -0.6, -4, 2.8, '#ffffff'); G.circle(ctx, 2.6, -6.4, 3.4, '#ffffff'); G.circle(ctx, 6.4, -5.4, 3, '#f4f8ff'); G.circle(ctx, 9, -3, 2.2, '#ffffff');
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#8aa8cc', 0.7);
        pts(ctx, [3.8, -3.4, 2.4, -0.4, 3.8, -0.4, 3, 2.8, 5.4, -1.2, 4.2, -1.2], '#fff6a0');
        pts(ctx, [1, 0.8, 3, 0.4, 3, 1.8, 1.2, 2], e); pts(ctx, [5.2, 0.4, 7.2, 0.6, 6.8, 1.8, 5.4, 1.9], e);
        G.glow(ctx, 4, -1, 7, a, 0.4 + fl * 0.05);
        break;
      case 'perla':
        pts(ctx, [-1, -3, -6, -7, -3, -2, -7.4, 0, -1.6, 0.4], '#9ad8e8');
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#1c4a6a', 0.7);
        for (i = 0; i < 5; i++) { G.circle(ctx, 0.8 + i * 1.8, -3.8 + Math.abs(i - 2) * 0.5, 0.9, '#ffffff'); G.circle(ctx, 0.6 + i * 1.8, -4, 0.3, a); }
        G.ring(ctx, 4, 2.4, 2.4, 'rgba(255,255,255,0.6)', 0.5, 3.5, 6);
        pts(ctx, [1, 0.4, 3.2, 0, 3.2, 1.6, 1.2, 1.8], e); pts(ctx, [4.8, 0, 7, 0.2, 6.8, 1.6, 5, 1.7], e);
        G.glow(ctx, 3.8, 0.8, 6, '#bff4ff', 0.5);
        break;
      case 'magma':
        for (i = 0; i < 4; i++) pts(ctx, [i * 2.4 - 0.4, -4, i * 2.4 + 0.6, -7.4 - Math.abs(Math.sin(t * 7 + i)) * 2.4, i * 2.4 + 1.6, -4], i % 2 ? '#ffb347' : a);
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#240808', 0.7);
        G.line(ctx, [0.4, -2.6, 2.6, -0.6, 4.2, -3, 7.2, -1], a, 0.7); G.line(ctx, [2.6, 3, 4.4, 1.6, 6.8, 2.8], a, 0.6);
        pts(ctx, [1, 0.6, 3.2, 0, 3.2, 1.6, 1.2, 1.8], e); pts(ctx, [4.8, 0, 7.2, 0.4, 6.8, 1.8, 5, 1.8], e);
        G.glow(ctx, 3.8, 0.4, 8, a, 0.55 + fl * 0.1);
        break;
      case 'cartografo':
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#6a5428', 0.7);
        G.line(ctx, [0.6, -2.4, 7.6, -2.4], '#8a6a38', 0.4); G.line(ctx, [0.8, 2.4, 7, 2.4], '#8a6a38', 0.4);
        G.ring(ctx, 3.8, -2.4, 2.6, '#6a5428', 0.5);
        pts(ctx, [3.8, -5.6, 4.4, -2.4, 3.8, 0.8, 3.2, -2.4], a); pts(ctx, [1.2, -2.4, 3.8, -3, 6.4, -2.4, 3.8, -1.8], '#f0e8c8');
        G.circle(ctx, 3.8, -2.4, 0.7, e);
        pts(ctx, [1, 1.2, 3, 0.8, 3, 2, 1.2, 2.2], e); pts(ctx, [5, 0.8, 7, 1, 6.8, 2.2, 5, 2.2], e);
        G.glow(ctx, 3.8, -2.4, 6, a, 0.5 + fl * 0.08);
        break;
      case 'senisa':
        G.ring(ctx, 3.6, -6.6, 5.6, 'rgba(255,233,168,0.6)', 0.6, 3.6, 5.8);
        pts(ctx, SHELL, c); outline(ctx, SHELL, '#b8a06a', 0.7);
        G.line(ctx, [-0.6, -3.6, 8.2, 2.8], '#fffbe8', 0.9); G.circle(ctx, -0.6, -3.6, 0.8, a);
        for (i = 0; i < 4; i++) G.line(ctx, [8.2 - i * 0.2, 2.8, 9 + i * 0.6, 5 + i * 1.6 + Math.sin(t * 3 + i) * 0.5], a, 0.4);
        pts(ctx, [1, 0.6, 3, 0.2, 3, 1.6, 1.2, 1.8], e); pts(ctx, [4.8, 0.2, 7, 0.4, 6.8, 1.8, 5, 1.8], e);
        G.glow(ctx, 3.8, 0, 8, '#fff6d0', 0.5 + fl * 0.1);
        break;
    }
    ctx.restore();
  }

  // Colores del personaje teñidos por la máscara puesta (bufanda, brasas, ojos y adornos).
  var tinted = {};
  function tintColors(base, id) {
    if (tinted[id]) return tinted[id];
    var m = BY_ID[id], o = {};
    for (var k in base) o[k] = base[k];
    o.scarf = SC.mix(base.scarf, m.color, 0.78);
    o.scarfDark = SC.shade(m.color, 0.55);
    o.ember = m.accent;
    o.gold = SC.mix(base.gold, m.accent, 0.7);
    o.eye = m.accent;
    tinted[id] = o;
    return o;
  }

  // Motas de color y brillo alrededor del cuerpo según la máscara.
  function aura(ctx, p, cx, cy, t) {
    var m = BY_ID[p.mask];
    if (!m) return;
    var i, col = m.accent;
    G.glow(ctx, cx, cy - 2, 34, col, 0.1 + Math.sin(t * 2) * 0.03);
    for (i = 0; i < 4; i++) {
      var k = (t * 0.5 + i * 0.25) % 1;
      var ang = i * 2.1 + t * 0.8;
      var px = cx + Math.cos(ang) * (10 + k * 8), py = cy + 8 - k * 40;
      G.glow(ctx, px, py, 4, col, (1 - k) * 0.8);
      G.circle(ctx, px, py, 1.1 * (1 - k) + 0.3, col);
    }
    if (p.maskGlide) {
      G.ring(ctx, cx, cy - 22, 15, SC.shade('#dff5ea', 0.5), 1.2, 3.4, 6);
      G.ring(ctx, cx, cy - 22, 21, SC.shade('#dff5ea', 0.3), 1, 3.5, 5.9);
    }
    if (p.maskCandleT > 0) G.ring(ctx, cx, cy, 20 + (1.2 - p.maskCandleT) * 60, SC.shade('#ffb347', p.maskCandleT / 1.2), 3);
  }

  function has(p, id) { return p.mask === id; }

  var Masks = {
    list: MASKS,
    byId: BY_ID,
    drawMask: drawMask,
    tintColors: tintColors,
    aura: aura,

    // Qué máscara toca al recoger una: la temática de la zona, o la primera que falte.
    unlockNext: function (game, zone, forced) {
      var p = game.player, i, id = forced && BY_ID[forced] ? forced : ZONE_MASK[zone];
      if (!id || p.ownedMasks.indexOf(id) >= 0) {
        id = null;
        for (i = 0; i < MASKS.length; i++) if (p.ownedMasks.indexOf(MASKS[i].id) < 0) { id = MASKS[i].id; break; }
      }
      if (!id) return null;
      p.ownedMasks.push(id);
      if (!p.mask) p.mask = id;
      return BY_ID[id];
    },

    equip: function (p, id) {
      if (id && (!BY_ID[id] || p.ownedMasks.indexOf(id) < 0)) return false;
      p.mask = id || '';
      p.maskCount = 0;
      return true;
    },
    cycle: function (p, dir) {
      if (!p.ownedMasks.length) return false;
      var order = MASKS.map(function (m) { return m.id; }).filter(function (id) { return p.ownedMasks.indexOf(id) >= 0; });
      var at = order.indexOf(p.mask);
      var next = at < 0 ? 0 : at + (dir || 1);
      if (next >= order.length) { p.mask = ''; return true; }   // una vuelta sin máscara
      if (next < 0) next = order.length - 1;
      p.mask = order[next];
      return true;
    },

    // ---------- Habilidades ----------
    onSwing: function (p, game) {
      if (has(p, 'cantera') && p.attackKind === 'side') {
        p.maskCount = (p.maskCount || 0) + 1;
        if (p.maskCount % 4 === 0) {
          for (var q = -1; q <= 1; q += 2) {
            game.spawnProjectile({ x: p.x + p.w / 2 + q * 14 - 11, y: p.y + p.h - 22, vx: q * 330, vy: 0, dmg: 2 + p.nail - 1, type: 'shock',
              owner: 'player', life: 0.7, w: 22, h: 22, pierce: 5, color: '#c8b070', gravity: 0 });
          }
          game.burst(p.x + p.w / 2, p.y + p.h, '#c8b070', 14, 140);
          game.shake(3);
          SC.Audio.play('hit');
        }
      }
      if (has(p, 'alba') && p.attackKind === 'side') {
        p.maskCount = (p.maskCount || 0) + 1;
        if (p.maskCount % 3 === 0) {
          game.spawnProjectile({
            x: p.x + p.w / 2 + p.dir * 12 - 12, y: p.y + 6, vx: p.dir * 520, vy: 0,
            dmg: 2 + p.nail - 1, type: 'magic', owner: 'player', life: 0.75, w: 26, h: 20, pierce: 4, color: '#ffe29a'
          });
          game.burst(p.x + p.w / 2 + p.dir * 14, p.y + 14, '#ffe29a', 8, 120);
          SC.Audio.play('chime');
        }
      }
    },
    onKill: function (game, e, p) {
      if (has(p, 'senisa')) {
        p.maskCount = (p.maskCount || 0) + 1;
        if (p.maskCount % 12 === 0 && p.health < p.healthCap()) {
          p.heal(1);
          game.burst(p.x + p.w / 2, p.y + 10, '#ffe9a8', 16, 120);
          game.toastMessage('Un nombre cosido te devuelve una máscara', 1.8);
          SC.Audio.play('chime');
        }
      }
      if (has(p, 'ascua') && !e.maskBlast) {
        game.burst(e.x + e.w / 2, e.y + e.h / 2, '#ff9a4a', 22, 190);
        game.burst(e.x + e.w / 2, e.y + e.h / 2, '#ffd070', 10, 110);
        game.shake(3);
        SC.Audio.play('fire');
        for (var i = 0; i < game.enemies.length; i++) {
          var o = game.enemies[i];
          if (o === e || o.dead || o.maskBlast) continue;
          if (SC.dist(o.x + o.w / 2, o.y + o.h / 2, e.x + e.w / 2, e.y + e.h / 2) < 92) { o.hurt(2, SC.sign(o.x - e.x) || 1, 200); o.flash = 0.2; }
        }
        e.maskBlast = true;
      }
    },
    onDash: function (p, game) {
      if (has(p, 'magma')) {
        for (var mq = 0; mq < 5; mq++) {
          game.spawnProjectile({ x: p.x + p.w / 2 - p.dashDir * mq * 14 - 7, y: p.y + p.h - 14, vx: 0, vy: 0, gravity: 0, dmg: 2,
            type: 'fire', owner: 'player', life: 0.9 - mq * 0.05, w: 14, h: 14, pierce: 9 });
        }
        game.burst(p.x + p.w / 2, p.y + p.h, '#ff6a2a', 12, 150);
      }
      if (has(p, 'escarcha')) {
        var cx = p.x + p.w / 2, cy = p.y + p.h / 2, hit = 0;
        for (var i = 0; i < game.enemies.length; i++) {
          var e = game.enemies[i];
          if (e.dead) continue;
          if (SC.dist(e.x + e.w / 2, e.y + e.h / 2, cx, cy) < 140) { e.stun = Math.max(e.stun, 1.3); e.flash = 0.2; hit++; }
        }
        game.burst(cx, cy, '#bfe6ff', 18, 170);
        game.burst(cx, cy, '#ffffff', 8, 100);
        p.maskFrostT = 0.5;
        if (hit) SC.Audio.play('barrier');
      }
    },
    swingMult: function (p) { return has(p, 'tormenta') ? 0.72 : 1; },
    dashCdMult: function (p) { return has(p, 'marea') ? 0.4 : has(p, 'senisa') ? 0.7 : 1; },
    dashInvuln: function (p) { return has(p, 'sombra') ? 0.5 : 0; },
    parryCdMult: function (p) { return has(p, 'hierro') ? 0.4 : has(p, 'senisa') ? 0.7 : 1; },
    parryExtra: function (p) { return has(p, 'hierro') ? 0.12 : 0; },
    soulMult: function (p) {
      var m = 1;
      if (has(p, 'eco')) m *= 1.4;
      if (has(p, 'carmesi') && p.health <= 2) m *= 1.5;
      return m;
    },
    spellCost: function (p, cost) { return has(p, 'eco') ? Math.max(1, Math.round(cost * 0.6)) : cost; },
    dmgBonus: function (p) { return (has(p, 'carmesi') && p.health <= 2 ? 1 : 0) + (has(p, 'senisa') ? 1 : 0); },
    extraJumps: function (p) { return has(p, 'nube') ? 1 : 0; },
    secretRange: function (p) { return has(p, 'cartografo') ? 170 : 74; },
    ignoresHazard: function (p, room) { return has(p, 'magma') || (has(p, 'raiz') && !room.element); },
    gliding: function (p, input) {
      return has(p, 'viento') && !p.onGround && p.vy > 40 && !p.wallSlide && input.isDown('jump') && p.dashT <= 0;
    },
    lastCandle: function (p, dmg, game) {
      if (has(p, 'vela') && !p.velaUsed && p.health - dmg <= 0) {
        p.velaUsed = true;
        p.health = dmg + 1;
        p.maskCandleT = 1.2;
        if (game) {
          for (var i = 0; i < game.enemies.length; i++) {
            var e = game.enemies[i];
            if (!e.dead && SC.dist(e.x, e.y, p.x, p.y) < 220) { e.stun = Math.max(e.stun, 1.6); e.flash = 0.25; }
          }
          game.burst(p.x + p.w / 2, p.y + p.h / 2, '#ffb347', 30, 240);
          game.shake(6);
          game.toastMessage('La última vela te mantiene en pie', 2.4);
        }
        SC.Audio.play('chime');
      }
    },
    tick: function (p, dt, game, input) {
      if (p.maskCandleT > 0) p.maskCandleT -= dt;
      if (p.maskFrostT > 0) p.maskFrostT -= dt;
      p.maskGlide = Masks.gliding(p, input);
      if (has(p, 'perla')) {
        p.soul = Math.min(p.maxSoul, p.soul + dt * 1.4);
        for (var pi = 0; pi < game.pickups.length; pi++) {
          var pk = game.pickups[pi];
          if (pk.dead || pk.type !== 'geo') continue;
          var pdx = p.x + p.w / 2 - pk.x, pdy = p.y + p.h / 2 - pk.y, pd = Math.hypot(pdx, pdy);
          if (pd < 240 && pd > 4) { pk.x += pdx / pd * 260 * dt; pk.y += pdy / pd * 260 * dt; }
        }
      }
      if (has(p, 'cartografo') && game.room.secrets.length && Math.random() < dt * 6) {
        var sc = game.room.secrets[0];
        for (var si = 0; si < game.room.secrets.length; si++) {
          sc = game.room.secrets[si];
          if (SC.dist(p.x, p.y, sc.x, sc.y) < 420) game.burst(sc.x + 8 + SC.rand(-10, 10), sc.y + SC.rand(-8, 20), '#6ad0c0', 1, 30);
        }
      }
      if (p.maskGlide && Math.random() < dt * 10) game.burst(p.x + p.w / 2, p.y - 4, '#dff5ea', 1, 40);
    },

    // Icono de máscara en el HUD.
    hud: function (ctx, game) {
      var p = game.player, m = BY_ID[p.mask];
      var x = SC.VIEW_W - 36, y = 134;
      if (!p.ownedMasks.length) return;
      if (m) {
        G.glow(ctx, x, y, 22, m.accent, 0.35);
        drawMask(ctx, m.id, x - 1, y + 1, game.time, 2.1);
        SC.UI.text(ctx, 'B · ' + m.name.replace('Máscara ', '').toUpperCase(), x - 22, y + 4, 10, m.accent, 'right');
      } else {
        SC.UI.text(ctx, 'B · SIN MÁSCARA', x + 12, y + 4, 10, '#7f8691', 'right');
      }
    },

    // Pestaña MÁSCARAS del menú de pausa.
    drawTab: function (ctx, game, cx, cy) {
      var UI = SC.UI, p = game.player, t = game.time;
      var sel = SC.clamp(game.ui.maskIndex || 0, 0, MASKS.length);
      UI.text(ctx, 'MÁSCARAS (' + p.ownedMasks.length + ' / ' + MASKS.length + ')', cx, cy, 15, SC.PAL.pale, 'left', true);
      UI.text(ctx, 'Las consigues recogiendo máscaras por el mundo  ·  B cambia en juego', cx, cy + 20, 10, SC.PAL.ash);
      var rows = MASKS.length + 1;
      for (var i = 0; i < rows; i++) {
        var m = i === 0 ? null : MASKS[i - 1];
        var owned = !m || p.ownedMasks.indexOf(m.id) >= 0;
        var yy = cy + 44 + i * (MASKS.length > 14 ? 17 : 22);
        var worn = m ? p.mask === m.id : !p.mask;
        if (i === sel) { ctx.fillStyle = SC.shade(m ? m.accent : SC.PAL.pale, 0.16); ctx.fillRect(cx - 8, yy - 9, 330, MASKS.length > 14 ? 17 : 21); }
        if (m && owned) drawMask(ctx, m.id, cx + 10, yy, t, MASKS.length > 14 ? 1.15 : 1.4);
        else if (m) G.circle(ctx, cx + 10, yy, 4, '#2a2f38');
        UI.text(ctx, (worn ? '◆ ' : '') + (m ? (owned ? m.name : '???') : 'Sin máscara'), cx + 32, yy + 4, 12,
          i === sel ? (m ? m.accent : SC.PAL.pale) : worn ? SC.PAL.pale : owned ? SC.PAL.bone : '#565c66', 'left', i === sel || worn);
        if (m && owned) UI.text(ctx, m.kind, cx + 320, yy + 4, 9, m.kind === 'ATAQUE' ? '#ffb48a' : '#a8dcd6', 'right');
      }
      var sm = sel > 0 ? MASKS[sel - 1] : null;
      var px = 560, py = cy + 10;
      if (sm && p.ownedMasks.indexOf(sm.id) >= 0) {
        ctx.fillStyle = SC.shade(sm.color, 0.1); ctx.fillRect(px, py, 280, 250);
        G.glow(ctx, px + 140, py + 80, 90, sm.accent, 0.35);
        // Rostro grande con la máscara puesta
        ctx.save(); ctx.translate(px + 140, py + 82); ctx.scale(7, 7);
        G.circle(ctx, 0, 0, 7.6, '#0b0d14');
        G.ellipse(ctx, 0.4, 0.4, 6.8, 6.9, '#e8b994');
        G.line(ctx, [2.8, 4.9, 4.8, 4.8], '#c58f6e', 0.9);
        ctx.restore();
        drawMask(ctx, sm.id, px + 140, py + 82, t, 7);
        UI.text(ctx, sm.name.toUpperCase(), px + 140, py + 150, 14, sm.accent, 'center', true);
        UI.text(ctx, sm.theme + '  ·  ' + sm.kind, px + 140, py + 170, 11, SC.PAL.ash, 'center');
        UI.text(ctx, sm.ability, px + 140, py + 194, 13, SC.PAL.bone, 'center', true);
        var words = sm.desc.split(' '), ln = '', ly = py + 214;
        for (var wi = 0; wi < words.length; wi++) {
          if ((ln + ' ' + words[wi]).length > 40) { UI.text(ctx, ln, px + 140, ly, 10, SC.PAL.ash, 'center'); ly += 14; ln = words[wi]; }
          else ln = ln ? ln + ' ' + words[wi] : words[wi];
        }
        UI.text(ctx, ln, px + 140, ly, 10, SC.PAL.ash, 'center');
      } else {
        UI.text(ctx, sm ? 'Aún no la has encontrado' : 'Cara descubierta', px + 140, py + 110, 13, '#7f8691', 'center');
      }
      UI.text(ctx, 'ARRIBA/ABAJO elegir  ·  ENTER ponerte la máscara', cx, SC.VIEW_H - 82, 11, SC.PAL.ash);
    }
  };

  SC.Masks = Masks;
  SC.MASKS = MASKS;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
