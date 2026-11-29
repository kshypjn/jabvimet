// Checkout — 19 January, post-wedding rituals & checkout. Hotel entrance in the morning: arched glass doors,
// a brass bellhop trolley stacked with suitcases, more luggage waiting outside, a bench, planters, petals,
// and a farewell board: "Hoping to see you at the wedding!"
import * as THREE from 'three';
import gsap from 'gsap';
import { C, mat, brass, gold, box, cyl, sphere, torus, cone, lathe, tube, group, mesh, canvasTex, instanced, flowerCluster, flowerMat, pottedBush, swag, strand, toran, petalScatter, glow, rr, rnd, pick } from '../lib.js';
import { buildShell, wallTex, floorTex, decal, archPanel, S } from '../base.js';
import { lantern, boldText, fitFont } from './common.js';

const D = Math.PI / 4;
const ROSES = ['#F4A3BC', '#F7C6D3', '#FFF6F0', '#FFFFFF', '#E98AA6'];
const CASES = ['#E9A3B5', '#BFD9E6', '#F3D9A6', '#CDB8E0', '#A9C5A0', '#F2B8A0'];

function suitcase(parent, p, ry, { w = 0.55, h = 0.75, d = 0.28, color, handle = true, lying = false } = {}) {
  const g = group(parent, { p, r: [lying ? -Math.PI / 2 : 0, ry, 0] });
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6 });
  box(w, h, d, m, g, { p: [0, h / 2 + 0.05, 0], radius: 0.06 });
  for (const x of [-w * 0.3, 0, w * 0.3]) box(0.02, h * 0.92, d + 0.01, mat(new THREE.Color(color).offsetHSL(0, 0, -0.08).getStyle()), g, { p: [x, h / 2 + 0.05, 0] });
  for (const x of [-w / 2 + 0.07, w / 2 - 0.07]) cyl(0.035, 0.035, 0.03, mat('#2A2226'), g, { p: [x, 0.03, d / 2 - 0.05], r: [0, 0, Math.PI / 2], seg: 10 });
  if (handle) { for (const x of [-0.08, 0.08]) cyl(0.012, 0.012, 0.32, mat('#C9C2C8', { metal: 1, rough: 0.3 }), g, { p: [x, h + 0.2, -d / 2 + 0.04], seg: 6 }); box(0.2, 0.03, 0.03, mat('#2A2226'), g, { p: [0, h + 0.36, -d / 2 + 0.04] }); }
  box(0.12, 0.08, 0.01, mat('#FFF6E6'), g, { p: [w * 0.25, h * 0.7, d / 2 + 0.01] });
  return g;
}

export default function build(api) {
  const { root, ev, hot, burst, sfx } = api;
  buildShell(root, {
    floorMat: new THREE.MeshStandardMaterial({ map: floorTex('tiles', '#F1E6D8', '#DDCDB8', 6), roughness: 0.6 }),
    wallTexBack: wallTex({ top: '#FBF2E8', dado: '#E9D6C2', band: '#D9A752', dadoH: 0.24, pattern: (g, w, h) => { g.strokeStyle = 'rgba(217,178,106,0.3)'; g.lineWidth = 2; for (let x = 40; x < w; x += 170) g.strokeRect(x, 50, 130, h - 80); } }),
    exterior: '#E8D6C2', porch: true, slabColor: '#EFE2D2',
    porchMat: new THREE.MeshStandardMaterial({ map: floorTex('tiles', '#E8DBCB', '#D6C4AE', 3), roughness: 0.7 }),
    ground: { base: '#F4E9DC', stone: '#E9DCCB' },
  });

  // arched glass entrance on the back wall with a marigold toran
  const en = group(root, { p: [0.6, 0, -S] });
  const shp = new THREE.Shape(); shp.moveTo(-1.5, 0); shp.lineTo(-1.5, 3.0); shp.absarc(0, 3.0, 1.5, Math.PI, 0, true); shp.lineTo(1.5, 0); shp.lineTo(1.28, 0); shp.lineTo(1.28, 3.0); shp.absarc(0, 3.0, 1.28, 0, Math.PI, false); shp.lineTo(-1.28, 0); shp.lineTo(-1.5, 0);
  mesh(new THREE.ExtrudeGeometry(shp, { depth: 0.22, bevelEnabled: false, curveSegments: 24 }), gold(), en);
  const gl = new THREE.Shape(); gl.moveTo(-1.28, 0); gl.lineTo(-1.28, 3.0); gl.absarc(0, 3.0, 1.28, Math.PI, 0, true); gl.lineTo(1.28, 0); gl.lineTo(-1.28, 0);
  const gg = new THREE.ShapeGeometry(gl, 24); const gp = gg.attributes.position, uv = []; for (let i = 0; i < gp.count; i++) uv.push(0.5, gp.getY(i) / 4.3); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  mesh(gg, new THREE.MeshBasicMaterial({ map: canvasTex(4, 256, (c, w, h) => { const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, '#DCEEF4'); g2.addColorStop(1, '#FFF0DA'); c.fillStyle = g2; c.fillRect(0, 0, w, h); }) }), en, { p: [0, 0, 0.02], cast: false });
  for (const x of [-0.42, 0.42]) box(0.04, 4.2, 0.04, gold(), en, { p: [x, 2.1, 0.08] });
  box(2.56, 0.04, 0.04, gold(), en, { p: [0, 2.5, 0.08] });
  toran(root, [-0.9, 4.75, -S + 0.4], [2.1, 4.75, -S + 0.4], { n: 13 });
  for (const x of [-1.9, 3.1]) { pottedBush(root, [x, 0, -S + 0.6], { pot: brass(), flowers: ROSES, r: 0.45 }); lantern(root, [x + (x < 0 ? -0.7 : 0.7), 0, -S + 0.6], 1.0); }
  // windows on the left wall
  for (const z of [-2.8, 0.4]) archPanel(root, { w: 1.6, h: 2.6, p: [-S, 1.1, z], ry: Math.PI / 2, fill: '#E6F1F4', frame: C.gold });
  for (let i = 0; i < 4; i++) {
    swag(root, [-S + 0.18, 5.9, -S + 0.1 + i * 3], [-S + 0.18, 5.9, -S + 0.1 + (i + 1) * 3], 0.6, { colors: ['#F4A3BC', '#FFF6F0', C.marigold], size: 0.07 });
    swag(root, [-S + 0.1 + i * 3, 5.9, -S + 0.18], [-S + 0.1 + (i + 1) * 3, 5.9, -S + 0.18], 0.6, { colors: ['#F4A3BC', '#FFF6F0', C.marigold], size: 0.07 });
  }

  // ---------- bellhop trolley with luggage ----------
  const tr = group(root, { p: [-1.0, 0, -1.2], r: [0, D, 0], s: 1.5 });
  const gm = gold();
  box(2.0, 0.08, 1.0, mat('#B0283A', { rough: 0.8 }), tr, { p: [0, 0.3, 0], radius: 0.02 });
  box(2.06, 0.06, 1.06, gm, tr, { p: [0, 0.25, 0] });
  for (const x of [-0.85, 0.85]) for (const z of [-0.4, 0.4]) { cyl(0.09, 0.09, 0.05, mat('#2A2226'), tr, { p: [x, 0.1, z], r: [Math.PI / 2, 0, 0], seg: 14 }); cyl(0.02, 0.02, 0.14, gm, tr, { p: [x, 0.2, z], seg: 6 }); }
  for (const x of [-0.95, 0.95]) {
    tube([[x, 0.3, -0.42], [x, 1.6, -0.42], [x, 2.15, 0], [x, 1.6, 0.42], [x, 0.3, 0.42]], 0.035, gm, tr, { seg: 30 });
  }
  cyl(0.035, 0.035, 1.9, gm, tr, { p: [0, 2.15, 0], r: [0, 0, Math.PI / 2], seg: 10 });
  const bags = [];
  bags.push(suitcase(tr, [-0.45, 0.33, 0], 0, { w: 0.7, h: 0.85, d: 0.32, color: CASES[0] }));
  bags.push(suitcase(tr, [0.35, 0.33, 0.1], 0.1, { w: 0.6, h: 0.7, d: 0.3, color: CASES[1] }));
  bags.push(suitcase(tr, [0.2, 0.33, -0.2], -0.1, { w: 0.9, h: 0.32, d: 0.55, color: CASES[2], handle: false }));
  bags[2].position.y = 1.08;
  const gb = box(0.5, 1.3, 0.08, mat('#3A3238', { rough: 0.7 }), tr, { p: [0.75, 1.45, 0.3], r: [0.15, 0, 0] });
  void gb;
  hot(tr, () => { sfx.whoosh(); gsap.fromTo(tr.position, { x: tr.position.x - 0.5, z: tr.position.z + 0.5 }, { x: tr.position.x, z: tr.position.z, duration: 1.2, ease: 'elastic.out(1, 0.4)' }); bags.forEach((b, i) => gsap.fromTo(b.position, { y: b.position.y + 0.2 }, { y: b.position.y, duration: 0.6, delay: 0.1 + i * 0.05, ease: 'bounce.out' })); });

  // more luggage waiting outside the door
  const outside = [];
  const lg = group(root, { p: [2.4, 0, -2.2], s: 1.45 });
  outside.push(suitcase(lg, [0, 0, -1.0], -0.3, { color: CASES[3] }));
  outside.push(suitcase(lg, [0.6, 0, -0.8], 0.2, { w: 0.45, h: 0.6, color: CASES[4] }));
  outside.push(suitcase(lg, [0.5, 0, 0.0], 0.6, { w: 0.8, h: 0.3, d: 0.55, color: CASES[5], handle: false }));
  outside.push(suitcase(lg, [-0.6, 0, -0.4], -0.6, { w: 0.6, h: 0.8, color: CASES[0] }));
  const duffel = group(lg, { p: [-0.3, 0, 0.3], r: [0, 0.8, 0] });
  mesh(new THREE.CapsuleGeometry(0.2, 0.55, 6, 14), mat('#8E5A6E', { rough: 0.7 }), duffel, { p: [0, 0.22, 0], r: [0, 0, Math.PI / 2] });
  torus(0.18, 0.025, mat('#2A2226'), duffel, { p: [0, 0.42, 0], arc: Math.PI, seg: 14 });
  outside.forEach((o) => hot(o, () => { sfx.pop(); gsap.fromTo(o.position, { y: 0.35 }, { y: 0, duration: 0.7, ease: 'bounce.out' }); }, false));

  // bench + coffee cup, planters
  const bn = group(root, { p: [-4.6, 0, 1.6], r: [0, Math.PI / 2, 0], s: 1.3 });
  const wood = mat('#A9744C', { rough: 0.5 });
  for (let i = 0; i < 4; i++) box(2.0, 0.06, 0.12, wood, bn, { p: [0, 0.5, -0.2 + i * 0.14] });
  for (let i = 0; i < 3; i++) box(2.0, 0.1, 0.05, wood, bn, { p: [0, 0.75 + i * 0.16, -0.32], r: [-0.1, 0, 0] });
  for (const x of [-0.85, 0.85]) box(0.08, 0.5, 0.5, mat('#2A2226'), bn, { p: [x, 0.25, -0.05] });
  for (const [x, z] of [[-5.1, 4.7], [-5.1, -1.2], [5.0, -4.9], [5.2, 1.5]]) pottedBush(root, [x, 0, z], { pot: mat('#F6EEE8', { rough: 0.4 }), flowers: ROSES, r: 0.45 });

  // farewell board
  const fb = group(root, { p: [2.0, 0, 2.2], r: [0, D, 0], s: 1.45 });
  const easel = mat('#C9A65A', { metal: 0.6, rough: 0.35 });
  box(0.06, 2.5, 0.06, easel, fb, { p: [-0.65, 1.2, 0.1], r: [-0.12, 0, 0.06] }); box(0.06, 2.5, 0.06, easel, fb, { p: [0.65, 1.2, 0.1], r: [-0.12, 0, -0.06] }); box(0.06, 2.4, 0.06, easel, fb, { p: [0, 1.15, -0.4], r: [0.25, 0, 0] });
  const board = box(1.6, 1.9, 0.06, gold(), fb, { p: [0, 1.65, 0.16], r: [-0.12, 0, 0] });
  const tex = canvasTex(1024, 1220, (g, w, h) => {
    g.fillStyle = '#FFFBF1'; g.fillRect(0, 0, w, h);
    g.strokeStyle = ev.accent; g.lineWidth = 10; g.strokeRect(36, 36, w - 72, h - 72);
    for (const [x, y] of [[80, 80], [w - 80, 80], [80, h - 80], [w - 80, h - 80]]) for (let i = 0; i < 6; i++) { g.fillStyle = ['#E9A3B5', '#F4CCD4', '#9CC488'][i % 3]; g.beginPath(); g.arc(x + Math.cos(i) * 24, y + Math.sin(i) * 24, 18, 0, 7); g.fill(); }
    g.textAlign = 'center';
    for (const [t, y] of [['Hoping to', 300], ['see you at', 470], ['the wedding!', 640]]) { fitFont(g, t, w - 170, 150, (z) => `italic 700 ${z}px "Cormorant Garamond"`); boldText(g, t, w / 2, y, ev.accent, 3); }
    g.font = '700 46px Cinzel'; boldText(g, 'WITH LOVE', w / 2, 800, '#6E4F49', 2);
    fitFont(g, 'Jash & Vitika', w - 160, 170, (z) => `${z}px "Pinyon Script"`); boldText(g, 'Jash & Vitika', w / 2, 1010, ev.accent, 3);
  });
  mesh(new THREE.PlaneGeometry(1.5, 1.8), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), board, { p: [0, 0, 0.035], cast: false });
  flowerCluster(fb, [-0.7, 2.6, 0.2], { r: 0.3, n: 26, colors: ROSES, size: [0.05, 0.08], leaves: 10 });
  flowerCluster(fb, [0.5, 0.25, 0.5], { r: 0.4, n: 30, colors: ROSES, size: [0.06, 0.09], dome: 0.4, leaves: 12 });
  hot(fb, () => { sfx.chime(); burst(new THREE.Vector3(2.0, 3.6, 2.2), ROSES.concat([C.marigold]), 60, 1.2); });

  petalScatter(root, { area: [-3, 4, -4, 4], n: 90, colors: ROSES.concat([C.marigold]) });
  for (const x of [-3, -1, 1, 3]) lantern(root, [x, -0.12, 6.6], 0.8);

  return {
    look: { hemiSky: '#fff4ea', sunI: 2.8, sunPos: [10, 15, 6], petals: ['#F4A3BC', '#FFF6F0', C.marigold] },
    update() {},
  };
}
