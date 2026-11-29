// Mama Ka Pyaar (Mayra) — Banquet 1 & 2 (follows the reference). Cusped arch backdrop with the title and
// flowering vines, white diwan with pink cushions & bolsters on a rug, brass lamps and big brass vases,
// gift tables with bags, stacked gift boxes, sweets platters, carved door with fairy lights, jaali windows.
import * as THREE from 'three';
import gsap from 'gsap';
import { C, mat, brass, gold, box, cyl, torus, cone, lathe, tube, group, mesh, canvasTex, instanced, flowerCluster, flowerMat, pottedBush, swag, strand, diya, tallLamp, welcomeBoard, rr, rnd, pick } from '../lib.js';
import { buildShell, wallTex, floorTex, decal, archPanel, S } from '../base.js';
import { boardTex, jaaliTex, rangoliTex, fairyLights, cushion, boldText } from './common.js';

const D = Math.PI / 4;
const ROSES = ['#F4A3BC', '#F7C6D3', '#FFF6F0', '#FFFFFF', '#E98AA6'];
const PINK = '#D9708E';

function cuspedArch(w, h) {
  const s = new THREE.Shape(), x = w / 2;
  s.moveTo(-x, 0); s.lineTo(-x, h * 0.6);
  s.quadraticCurveTo(-x, h * 0.7, -x * 0.8, h * 0.71);
  s.quadraticCurveTo(-x * 0.74, h * 0.81, -x * 0.48, h * 0.82);
  s.quadraticCurveTo(-x * 0.36, h * 0.92, -x * 0.14, h * 0.93);
  s.quadraticCurveTo(-x * 0.02, h * 0.95, 0, h);
  s.quadraticCurveTo(x * 0.02, h * 0.95, x * 0.14, h * 0.93);
  s.quadraticCurveTo(x * 0.36, h * 0.92, x * 0.48, h * 0.82);
  s.quadraticCurveTo(x * 0.74, h * 0.81, x * 0.8, h * 0.71);
  s.quadraticCurveTo(x, h * 0.7, x, h * 0.6);
  s.lineTo(x, 0); s.lineTo(-x, 0);
  return s;
}
function skirtedTable(parent, p, { round = true, w = 1.3, d = 0.8, h = 0.85, color = PINK } = {}) {
  const g = group(parent, { p });
  const cloth = mat(color, { rough: 0.75, side: THREE.DoubleSide });
  if (round) {
    const geo = new THREE.CylinderGeometry(w / 2, w / 2 + 0.12, h, 40, 2, true);
    const pp = geo.attributes.position; for (let i = 0; i < pp.count; i++) { const a = Math.atan2(pp.getZ(i), pp.getX(i)); const k = 1 + Math.sin(a * 18) * 0.035 * (0.5 - pp.getY(i) / h); pp.setX(i, pp.getX(i) * k); pp.setZ(i, pp.getZ(i) * k); }
    geo.computeVertexNormals();
    mesh(geo, cloth, g, { p: [0, h / 2, 0] });
    cyl(w / 2, w / 2, 0.04, mat('#F6D9E0'), g, { p: [0, h, 0], seg: 40 });
    torus(w / 2, 0.02, gold(), g, { p: [0, h - 0.04, 0], r: [Math.PI / 2, 0, 0], seg: 40 });
  } else {
    box(w, h, d, cloth, g, { p: [0, h / 2, 0] });
    const pl = new THREE.PlaneGeometry(w + 0.02, h * 0.9, 30, 1); const pp = pl.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.abs(Math.sin(pp.getX(i) * 14)) * 0.04); pl.computeVertexNormals();
    mesh(pl, cloth, g, { p: [0, h * 0.45, d / 2 + 0.01] });
    mesh(pl, cloth, g, { p: [w / 2 + 0.01, h * 0.45, 0], r: [0, Math.PI / 2, 0], s: [d / w, 1, 1] });
    box(w + 0.06, 0.05, d + 0.06, mat('#F6E3C8'), g, { p: [0, h, 0] });
  }
  return g;
}
function giftBag(parent, p, color, s = 1) {
  const g = group(parent, { p, s, r: [0, rnd() * 0.6, 0] });
  box(0.22, 0.28, 0.12, mat(color, { rough: 0.6 }), g, { p: [0, 0.14, 0] });
  box(0.225, 0.04, 0.125, gold(), g, { p: [0, 0.22, 0] });
  torus(0.06, 0.008, gold(), g, { p: [0, 0.3, 0], arc: Math.PI, seg: 12 });
  return g;
}

export default function build(api) {
  const { root, ev, hot, burst, sfx } = api;
  buildShell(root, {
    floorMat: new THREE.MeshStandardMaterial({ map: floorTex('tiles', '#FBF0E8', '#F2E1D7', 6), roughness: 0.45 }),
    wallTexBack: wallTex({ top: '#FCEEE8', dado: '#F4BFC6', band: '#D9A752', dadoH: 0.3 }),
    exterior: '#EFD3D0', porch: true, slabColor: '#F6E6E2',
    porchMat: new THREE.MeshStandardMaterial({ map: floorTex('tiles', '#F8EAE4', '#EED7CF', 3), roughness: 0.7 }),
    ground: { base: '#F7E5E7', stone: '#F0D7DB' },
  });

  // walls: marigold-rose swags with drops, fairy lights along the dado, windows, door
  const swagCols = ['#F4A3BC', C.marigold, '#FFE1D6', '#F4A3BC'];
  for (let i = 0; i < 4; i++) {
    swag(root, [-S + 0.1 + i * 3, 5.9, -S + 0.18], [-S + 0.1 + (i + 1) * 3, 5.9, -S + 0.18], 0.75, { colors: swagCols, size: 0.075 });
    swag(root, [-S + 0.18, 5.9, -S + 0.1 + i * 3], [-S + 0.18, 5.9, -S + 0.1 + (i + 1) * 3], 0.75, { colors: swagCols, size: 0.075 });
  }
  for (let i = 0; i <= 4; i++) for (const [x, z] of [[-S + 0.1 + i * 3, -S + 0.22], [-S + 0.22, -S + 0.1 + i * 3]]) {
    strand(root, [x, 5.9, z], 0.8, { colors: [C.marigold, '#F4A3BC'], size: 0.035, spacing: 0.06 });
    cone(0.06, 0.16, mat(C.marigold), root, { p: [x, 5.0, z], r: [Math.PI, 0, 0], seg: 8 });
  }
  fairyLights(root, [-S + 0.12, 1.98, 6], [-S + 0.12, 1.98, -S + 0.12], 0.0001, { n: 50 });
  fairyLights(root, [-S + 0.12, 1.98, -S + 0.12], [6, 1.98, -S + 0.12], 0.0001, { n: 50 });
  const jl = jaaliTex('#FFF7F2', '#E2BC63');
  for (const z of [0.0, 2.5]) archPanel(root, { w: 1.5, h: 2.5, p: [-S, 2.25, z], ry: Math.PI / 2, fill: '#FFF7F2', fillMap: jl });
  const dg = group(root, { p: [4.0, 0, -S] });
  const fr = mat('#B8844F', { rough: 0.45 });
  box(0.26, 3.6, 0.26, fr, dg, { p: [-1.0, 1.8, 0.13] }); box(0.26, 3.6, 0.26, fr, dg, { p: [1.0, 1.8, 0.13] });
  box(2.3, 0.3, 0.3, fr, dg, { p: [0, 3.65, 0.15] });
  const cr = new THREE.Shape(); cr.moveTo(-1.15, 0); cr.quadraticCurveTo(-0.4, 0.05, 0, 0.6); cr.quadraticCurveTo(0.4, 0.05, 1.15, 0); cr.lineTo(-1.15, 0);
  mesh(new THREE.ExtrudeGeometry(cr, { depth: 0.16, bevelEnabled: false }), fr, dg, { p: [0, 3.8, 0.06] });
  for (const x of [-0.45, 0.45]) { const lf = box(0.88, 3.4, 0.08, mat('#C9965F', { rough: 0.45 }), dg, { p: [x, 1.7, 0.08] }); for (let k = 0; k < 3; k++) box(0.62, 0.9, 0.03, mat('#D6A773'), lf, { p: [0, -1.05 + k * 1.05, 0.05], radius: 0.02 }); }
  fairyLights(dg, [-1.15, 0.2, 0.3], [-1.15, 3.8, 0.3], 0.0001, { n: 14 });
  fairyLights(dg, [1.15, 0.2, 0.3], [1.15, 3.8, 0.3], 0.0001, { n: 14 });
  fairyLights(dg, [-1.15, 3.85, 0.3], [1.15, 3.85, 0.3], -0.25, { n: 12 });

  // ---------- arch backdrop ----------
  const bd = group(root, { p: [-3.4, 0, -3.4], r: [0, D, 0], s: 1.1 });
  const AW = 4.6, AH = 5.6;
  mesh(new THREE.ExtrudeGeometry(cuspedArch(AW + 0.24, AH + 0.16), { depth: 0.1, bevelEnabled: false, curveSegments: 12 }), gold(), bd, { p: [0, 0, -0.05] });
  mesh(new THREE.ExtrudeGeometry(cuspedArch(AW, AH), { depth: 0.1, bevelEnabled: false, curveSegments: 12 }), mat('#FFF8F0', { rough: 0.8 }), bd, { p: [0, 0, 0.02] });
  const title = canvasTex(1024, 512, (g, w) => {
    g.textAlign = 'center'; g.fillStyle = '#8E2F4C';
    g.font = '700 140px Cinzel'; boldText(g, 'MAMA KA', w / 2, 200, '#8E2F4C', 5); boldText(g, 'PYAAR', w / 2, 365, '#8E2F4C', 5);
    g.strokeStyle = '#D9A752'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2 - 170, 450); g.lineTo(w / 2 - 40, 450); g.moveTo(w / 2 + 40, 450); g.lineTo(w / 2 + 170, 450); g.stroke();
    g.fillStyle = '#E98AA6'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(w / 2 + Math.cos(i) * 18, 450 + Math.sin(i) * 12, 12, 7, i, 0, 7); g.fill(); }
  });
  mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshStandardMaterial({ map: title, transparent: true, roughness: 0.9 }), bd, { p: [0, 3.65, 0.14], cast: false });
  for (const sx of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; const y = 0.5 + t * (AH * 0.78); const x = sx * (AW / 2 - 0.15 - (t > 0.75 ? (t - 0.75) * 3.2 : 0)); pts.push([x + Math.sin(i * 1.7) * 0.08, y, 0.2]); }
    tube(pts, 0.025, mat('#6F8F55'), bd, { seg: 40 });
    for (let i = 1; i < pts.length; i++) flowerCluster(bd, pts[i], { r: 0.16, n: 7, colors: ROSES, size: [0.05, 0.08], leaves: 6 });
  }
  hot(bd, (pt) => { sfx.chime(); burst(pt, ROSES, 40, 1); }, false);

  // ---------- diwan on a rug ----------
  const rug = canvasTex(512, 384, (g, w, h) => {
    g.fillStyle = '#FBE9E4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#E98AA6'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = '#D9A752'; g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68);
    for (let i = 0; i < 40; i++) { g.fillStyle = pick(['#F4A3BC', '#F7C6D3', '#9CC488', '#F9D9A8']); g.beginPath(); g.arc(50 + Math.random() * (w - 100), 50 + Math.random() * (h - 100), 6 + Math.random() * 6, 0, 7); g.fill(); }
    g.fillStyle = '#E98AA6'; g.beginPath(); g.ellipse(w / 2, h / 2, 60, 40, 0, 0, 7); g.fill(); g.fillStyle = '#FBE9E4'; g.beginPath(); g.ellipse(w / 2, h / 2, 40, 24, 0, 0, 7); g.fill();
  });
  decal(root, rug, [3.6, 2.6], [-0.9, 0, -0.9], D);
  const dw = group(root, { p: [-1.8, 0, -1.8], r: [0, D, 0], s: 1.25 });
  const woodG = mat('#C99A5E', { rough: 0.4 });
  box(3.0, 0.42, 1.25, woodG, dw, { p: [0, 0.21, 0], radius: 0.03 });
  box(3.04, 0.06, 1.29, gold(), dw, { p: [0, 0.42, 0] });
  for (let i = 0; i < 12; i++) box(0.12, 0.2, 0.02, gold(), dw, { p: [-1.38 + i * 0.25, 0.18, 0.64] });
  box(2.9, 0.26, 1.15, mat('#FFFCF8', { rough: 0.8 }), dw, { p: [0, 0.58, 0], radius: 0.1 });
  box(2.9, 0.5, 0.22, mat('#FFFCF8', { rough: 0.8 }), dw, { p: [0, 0.95, -0.5], radius: 0.1 });
  for (const x of [-1.38, 1.38]) { cyl(0.16, 0.16, 1.05, mat(PINK), dw, { p: [x, 0.86, 0.0], r: [Math.PI / 2, 0, 0], seg: 18 }); for (const z of [-0.53, 0.53]) cyl(0.17, 0.17, 0.04, gold(), dw, { p: [x, 0.86, z], r: [Math.PI / 2, 0, 0], seg: 18 }); }
  const cushions = [];
  for (const [x, c, rz] of [[-0.95, PINK, 0.15], [-0.55, '#F4C1CE', -0.1], [0.55, PINK, 0.1], [0.95, '#F4C1CE', -0.15]]) cushions.push(cushion(dw, [x, 1.0, -0.3], { w: 0.5, h: 0.5, d: 0.14, m: mat(c, { rough: 0.7 }), r: [-0.2, 0, rz] }));
  hot(dw, () => { sfx.pop(); cushions.forEach((c, i) => gsap.fromTo(c.position, { y: 1.35 }, { y: 1.0, duration: 0.8, delay: i * 0.07, ease: 'bounce.out' })); });
  for (const sx of [-1, 1]) {
    tallLamp(dw, [sx * 1.85, 0, -0.1], { h: 2.0, s: 0.85, wicks: 3 });
    const v = group(dw, { p: [sx * 2.75, 0, -0.5] });
    lathe([[0, 0], [0.3, 0], [0.45, 0.35], [0.48, 0.6], [0.3, 0.95], [0.25, 1.1], [0.36, 1.2], [0.3, 1.2]], brass(), v, { seg: 28 });
    flowerCluster(v, [0, 1.6, 0], { r: 0.62, n: 110, colors: ROSES, size: [0.08, 0.13], leaves: 40 });
  }

  // ---------- gifts & sweets ----------
  const t1 = skirtedTable(root, [-4.3, 0, 1.7], { round: true, w: 1.4 });
  const bags = [];
  for (const [x, z, c] of [[-0.3, -0.2, PINK], [0.1, -0.3, '#F7E1C8'], [0.3, 0.1, PINK], [-0.15, 0.25, '#F4C1CE'], [0.0, 0.0, '#F7E1C8']]) bags.push(giftBag(t1, [x, 0.88, z], c, 1.1));
  hot(t1, () => { sfx.pop(); bags.forEach((b, i) => gsap.fromTo(b.position, { y: 1.25 }, { y: 0.88, duration: 0.8, delay: i * 0.06, ease: 'bounce.out' })); }, false);
  const t2 = skirtedTable(root, [-1.6, 0, 1.4], { round: true, w: 1.25, h: 0.6, color: '#E58AA3' });
  for (const [x, z, kind] of [[-0.28, 0.05, 'laddoo'], [0.25, -0.15, 'barfi'], [0.12, 0.3, 'dry']]) {
    const pl = group(t2, { p: [x, 0.63, z] });
    lathe([[0, 0], [0.18, 0], [0.24, 0.04], [0.25, 0.06]], kind === 'barfi' ? mat('#FFFFFF', { rough: 0.3 }) : brass(), pl, { seg: 24 });
    if (kind === 'laddoo') instanced(new THREE.SphereGeometry(1, 10, 8), mat('#F2A43A', { rough: 0.9 }), [[0, 0], [0.09, 0], [-0.09, 0], [0, 0.09], [0, -0.09], [0.05, 0.05], [-0.05, -0.05]].map(([a, b], i) => ({ p: [a, 0.1 + (i > 4 ? 0.08 : 0), b], s: 0.06 })), pl);
    if (kind === 'barfi') instanced(new THREE.BoxGeometry(1, 1, 1), mat('#FFF4E0', { rough: 0.8 }), Array.from({ length: 6 }, (_, i) => ({ p: [-0.08 + (i % 3) * 0.08, 0.09 + Math.floor(i / 3) * 0.04, 0], s: [0.07, 0.035, 0.07] })), pl);
    if (kind === 'dry') instanced(new THREE.SphereGeometry(1, 6, 5), flowerMat(), Array.from({ length: 22 }, () => ({ p: [rr(-0.15, 0.15), 0.08 + rnd() * 0.04, rr(-0.15, 0.15)], s: [0.03, 0.02, 0.02], r: [0, rnd() * 6, 0], c: pick(['#C99A5E', '#E8D3A8', '#9C6A45', '#7DAE6A']) })), pl);
  }
  hot(t2, (pt) => { sfx.chime(); burst(pt, ['#F2A43A', '#FFF4E0', '#F4A3BC'], 26, 0.8); });
  const gb = group(root, { p: [0.4, 0, -3.6], r: [0, D - 0.2, 0] });
  const wrap = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, w) => { g.fillStyle = PINK; g.fillRect(0, 0, w, w); g.fillStyle = '#F7D0DA'; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * w, 5, 0, 7); g.fill(); } }), roughness: 0.6 });
  const boxes = [];
  for (const [y, w, d, h] of [[0.3, 1.0, 0.8, 0.6], [0.88, 0.8, 0.65, 0.5]]) {
    const b = box(w, h, d, wrap, gb, { p: [0, y, 0], radius: 0.02 });
    box(w + 0.01, h + 0.01, 0.08, gold(), b, {}); box(0.08, h + 0.01, d + 0.01, gold(), b, {});
    boxes.push(b);
  }
  const tray = group(gb, { p: [0, 1.15, 0] });
  lathe([[0, 0], [0.25, 0], [0.3, 0.05]], brass(), tray, { seg: 24 });
  instanced(new THREE.SphereGeometry(1, 6, 5), flowerMat(), Array.from({ length: 18 }, () => ({ p: [rr(-0.2, 0.2), 0.06, rr(-0.2, 0.2)], s: [0.035, 0.02, 0.025], r: [0, rnd() * 6, 0], c: pick(['#C99A5E', '#E8D3A8', '#9C6A45']) })), tray);
  hot(gb, (pt) => { sfx.pop(); burst(pt, ['#F7E1A1', '#F4A3BC', '#FFFFFF'], 36, 1); gsap.fromTo(boxes[1].position, { y: 1.25 }, { y: 0.88, duration: 0.9, ease: 'bounce.out' }); gsap.fromTo(tray.position, { y: 1.55 }, { y: 1.15, duration: 0.9, delay: 0.05, ease: 'bounce.out' }); });
  const t3 = skirtedTable(root, [3.6, 0, -1.3], { round: false, w: 1.8, d: 0.9, h: 0.8 });
  t3.rotation.y = D;
  for (const [x, z, c] of [[-0.6, -0.15, PINK], [-0.3, 0.1, '#F7E1C8'], [0, -0.2, PINK], [0.3, 0.1, '#F4C1CE'], [0.6, -0.1, '#F7E1C8']]) giftBag(t3, [x, 0.83, z], c, 1.1);

  decal(root, rangoliTex(['#E98AA6', '#F3AE45', '#FFF6F0', '#9CC488', '#F4A3BC']), [2.4, 2.4], [1.9, 0, 1.9], D);
  for (const [x, z] of [[-5.2, -0.6], [-5.2, 4.9], [5.0, -4.4], [5.3, 0.8], [2.6, 3.8], [1.6, 5.4]]) pottedBush(root, [x, 0, z], { pot: brass(), flowers: ROSES, r: 0.42 });
  for (let i = 0; i < 9; i++) diya(root, [-4.6 + i * 1.05, -0.12, 6.55], 1);
  welcomeBoard(root, [-2.4, 0, 4.2], D + 0.1, boardTex('Mama Ka Pyaar', null, '17th January 2027 · 3 P.M.', ev.accent), { s: 1.1 });

  return { look: { hemiSky: '#fff2f2', sunI: 2.6, petals: ['#F4A3BC', '#FFF6F0', C.marigold] }, update() {} };
}
