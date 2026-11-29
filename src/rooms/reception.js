// Reception — Banyan Meadows (follows the reference). Night garden: trees wrapped in fairy lights with hanging
// lanterns, cream flower arch with uplights, drape backdrop, bar with striped awning, round dinner tables with
// chiavari chairs, draped cocktail tables, glass lanterns, white flower bushes, chalkboard easel.
import * as THREE from 'three';
import gsap from 'gsap';
import { C, mat, brass, gold, box, cyl, sphere, torus, cone, lathe, tube, group, mesh, canvasTex, instanced, flowerCluster, flowerMat, leafSpray, flame, glow, rr, rnd, pick } from '../lib.js';
import { buildShell, wallTex, floorTex, S } from '../base.js';
import { lantern, sofa, boldText, fitFont } from './common.js';

const D = Math.PI / 4;
const blob = new THREE.IcosahedronGeometry(1, 1);
const CREAMS = ['#FFF6DD', '#FFF1C9', '#FFFFFF', '#F7E7B5'];

function nightWall() {
  return canvasTex(1024, 544, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#141B1F'); gr.addColorStop(1, '#1E2A24');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${40 + Math.random() * 30},${70 + Math.random() * 40},${50 + Math.random() * 30},0.55)`; g.beginPath(); g.arc(Math.random() * w, h * 0.35 + Math.random() * h * 0.7, 18 + Math.random() * 40, 0, 7); g.fill(); }
    for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,230,160,0.8)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h * 0.5, 1.4, 0, 7); g.fill(); }
  });
}
function chair(parent, p, ry) {
  const g = group(parent, { p, r: [0, ry, 0] });
  const w = mat('#4A2E22', { rough: 0.4 });
  box(0.46, 0.05, 0.44, w, g, { p: [0, 0.48, 0] });
  box(0.42, 0.07, 0.4, mat('#FFF6E6'), g, { p: [0, 0.54, 0], radius: 0.02 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(0.018, 0.016, 0.48, w, g, { p: [a * 0.2, 0.24, b * 0.19], seg: 6 });
  for (const a of [-1, 1]) cyl(0.018, 0.018, 0.55, w, g, { p: [a * 0.2, 0.78, -0.2], seg: 6 });
  for (const y of [0.72, 0.9, 1.04]) box(0.42, 0.025, 0.025, w, g, { p: [0, y, -0.2] });
  return g;
}
function roundTable(parent, p) {
  const g = group(parent, { p });
  const cloth = new THREE.CylinderGeometry(0.75, 0.85, 0.78, 36, 2, true);
  const cp = cloth.attributes.position; for (let i = 0; i < cp.count; i++) { const a = Math.atan2(cp.getZ(i), cp.getX(i)); const k = 1 + Math.sin(a * 16) * 0.03 * (0.5 - cp.getY(i) / 0.78); cp.setX(i, cp.getX(i) * k); cp.setZ(i, cp.getZ(i) * k); }
  cloth.computeVertexNormals();
  mesh(cloth, mat('#F6EBD6', { side: THREE.DoubleSide }), g, { p: [0, 0.39, 0] });
  cyl(0.75, 0.75, 0.03, mat('#FBF3E4'), g, { p: [0, 0.79, 0], seg: 36 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; chair(g, [Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05], -a - Math.PI / 2); cyl(0.13, 0.13, 0.012, mat('#FFFFFF', { rough: 0.3 }), g, { p: [Math.cos(a) * 0.55, 0.81, Math.sin(a) * 0.55], seg: 18, cast: false }); }
  const v = group(g, { p: [0, 0.8, 0] });
  lathe([[0, 0], [0.08, 0], [0.06, 0.15], [0.03, 0.35], [0.06, 0.4]], mat('#ffffff', { opacity: 0.4, rough: 0.05 }), v, { seg: 14 });
  flowerCluster(v, [0, 0.55, 0], { r: 0.22, n: 26, colors: CREAMS, size: [0.05, 0.07], leaves: 10 });
  for (const a of [0.6, 2.7, 4.8]) { cyl(0.06, 0.06, 0.12, mat('#FFE9B0', { opacity: 0.5 }), g, { p: [Math.cos(a) * 0.32, 0.86, Math.sin(a) * 0.32], seg: 10 }); flame(g, [Math.cos(a) * 0.32, 0.84, Math.sin(a) * 0.32], 0.12); }
  return g;
}
function cocktail(parent, p) {
  const g = group(parent, { p });
  const geo = new THREE.LatheGeometry([[0.36, 0], [0.32, 0.1], [0.12, 0.55], [0.1, 0.7], [0.22, 1.0], [0.34, 1.06], [0.34, 1.1], [0, 1.1]].map(([r, y]) => new THREE.Vector2(r, y)), 24);
  mesh(geo, mat('#2A2226', { rough: 0.7 }), g);
  torus(0.11, 0.02, gold(), g, { p: [0, 0.62, 0], r: [Math.PI / 2, 0, 0], seg: 16 });
  lantern(g, [0, 1.1, 0], 0.45);
  return g;
}
function tree(parent, p, { s = 1 } = {}) {
  const g = group(parent, { p, s });
  const bark = mat('#5C4130', { rough: 0.95 });
  tube([[0, 0, 0], [0.1, 1.5, 0], [-0.1, 3.0, 0.1], [0, 4.2, 0]], 0.28, bark, g, { seg: 16 });
  const tips = [];
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3; const tip = [Math.cos(a) * 2.2, rr(4.8, 5.6), Math.sin(a) * 2.2]; tube([[0, 3.6, 0], [Math.cos(a) * 1.0, 4.4, Math.sin(a) * 1.0], tip], 0.1, bark, g, { seg: 10 }); tips.push(tip); }
  const leaves = [];
  for (let i = 0; i < 110; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 2.8; const sc = rr(0.35, 0.7); leaves.push({ p: [Math.cos(a) * r, 5.2 + rnd() * 0.9 - r * 0.12, Math.sin(a) * r], s: [sc * 1.2, sc * 0.6, sc * 1.2], r: [0, rnd() * 6, 0], c: pick(['#4F7A45', '#5E8A4F', '#6E9A58', '#3F6B3B']) }); }
  instanced(blob, mat('#ffffff', { rough: 0.9, flat: true }), leaves, g, { cast: true });
  // fairy lights spiralling the trunk and dotted through the canopy
  const fl = [];
  for (let i = 0; i < 90; i++) { const t = i / 90, a = t * Math.PI * 14; fl.push({ p: [Math.cos(a) * 0.3, t * 4.0, Math.sin(a) * 0.3], s: 0.03 }); }
  for (let i = 0; i < 120; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 2.7; fl.push({ p: [Math.cos(a) * r, 4.6 + rnd() * 0.8, Math.sin(a) * r], s: 0.035 }); }
  const bm = mat('#FFE6A8', { emissive: '#FFD27A', ei: 2.2 });
  instanced(new THREE.SphereGeometry(1, 6, 4), bm, fl, g);
  for (let i = 0; i < 8; i++) glow(g, [0, 0.5 + i * 0.5, 0], 1.1, '#FFD27A', 0.25);
  for (let i = 0; i < 10; i++) glow(g, fl[90 + i * 10].p, 1.0, '#FFD27A', 0.3);
  const hanging = [];
  for (const tip of tips.slice(0, 4)) { const x = tip[0] * 0.7, z = tip[2] * 0.7, len = rr(0.4, 1.0); strand(g, x, z, len, tip[1] * 0.92); const l = lantern(g, [x, tip[1] * 0.92 - len - 0.55, z], 0.6); hanging.push(l); }
  g.userData.bulbs = bm; g.userData.hanging = hanging;
  return g;
  function strand(gg, x, z, len, y) { cyl(0.006, 0.006, len, mat('#C9A65A'), gg, { p: [x, y - len / 2, z], seg: 4, cast: false }); }
}

export default function build(api) {
  const { root, ev, hot, burst, sfx } = api;
  const nw = nightWall();
  buildShell(root, {
    floorMat: new THREE.MeshStandardMaterial({ map: floorTex('grass', '#5E8A3E', '#557F38'), roughness: 0.95 }),
    wallTexBack: nw, exterior: '#3A3036', porch: false, slabColor: '#6B5440', mould: '#1E2A24',
    ground: { base: '#E9DDE6', stone: '#DDCFDB' },
  });

  // trees with lights and hanging lanterns
  const t1 = tree(root, [-5.0, 0, -0.1], { s: 0.78 });
  const t2 = tree(root, [0.5, 0, -5.0], { s: 0.8 });
  for (const t of [t1, t2]) hot(t, () => { sfx.chime(); t.userData.hanging.forEach((l, i) => gsap.fromTo(l.rotation, { z: 0.35 }, { z: 0, duration: 2.4, delay: i * 0.1, ease: 'elastic.out(1,0.2)' })); gsap.fromTo(t.userData.bulbs, { emissiveIntensity: 5 }, { emissiveIntensity: 2.2, duration: 1.6 }); }, t === t2);

  // cream flower arch with uplights (back corner)
  const ar = group(root, { p: [-3.6, 0, -3.6], r: [0, D, 0] });
  const archS = new THREE.Shape(); archS.moveTo(-1.9, 0); archS.lineTo(-1.9, 2.6); archS.absarc(0, 2.6, 1.9, Math.PI, 0, true); archS.lineTo(1.9, 0); archS.lineTo(1.4, 0); archS.lineTo(1.4, 2.6); archS.absarc(0, 2.6, 1.4, 0, Math.PI, false); archS.lineTo(-1.4, 0); archS.lineTo(-1.9, 0);
  mesh(new THREE.ExtrudeGeometry(archS, { depth: 0.4, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, curveSegments: 24 }), mat('#F6EAD3', { rough: 0.6 }), ar, { p: [0, 0, -0.2] });
  mesh(new THREE.PlaneGeometry(2.8, 4.0), mat('#2B2022', { rough: 0.9 }), ar, { p: [0, 2.0, -0.25], cast: false });
  for (const [p2, r2] of [[[-1.65, 3.3, 0.3], 0.55], [[1.65, 3.3, 0.3], 0.55], [[0, 4.5, 0.3], 0.6], [[-1.7, 1.6, 0.3], 0.4], [[1.7, 1.6, 0.3], 0.4]]) flowerCluster(ar, p2, { r: r2, n: 50, colors: CREAMS, size: [0.07, 0.11], leaves: 22, leafColor: '#6E9E5E' });
  for (const x of [-1.6, 1.6]) for (let k = 0; k < 4; k++) leafSpray(ar, [x + rr(-0.15, 0.15), 2.6 - k * 0.45, 0.35], { r: 0.25, n: 8, color: '#7FAE6E' });
  const ups = [];
  for (const x of [-1.2, -0.4, 0.4, 1.2]) { const u = group(ar, { p: [x, 0, 0.6] }); cyl(0.09, 0.11, 0.14, mat('#1E1B1E'), u, { p: [0, 0.07, 0], seg: 12 }); ups.push(glow(u, [0, 0.6, -0.4], 1.6, '#FFC878', 0.55)); }
  const arL = new THREE.PointLight('#FFC27A', 12, 8, 1.6); arL.position.set(0, 1.2, 1.2); ar.add(arL);
  lantern(ar, [-2.3, 0, 0.6], 0.9); lantern(ar, [2.3, 0, 0.6], 1.0); lantern(ar, [2.75, 0, 0.3], 0.7);
  flowerCluster(ar, [2.6, 0.3, 0.9], { r: 0.4, n: 34, colors: CREAMS, size: [0.07, 0.1], leaves: 14 });
  hot(ar, (pt) => { sfx.chime(); burst(pt, CREAMS, 40, 1); ups.forEach((u) => gsap.fromTo(u.material, { opacity: 1 }, { opacity: 0.55, duration: 1.5 })); });

  // drape backdrop panel (back wall, right)
  const dp = group(root, { p: [3.4, 0, -5.55] });
  const dgeo = new THREE.PlaneGeometry(3.4, 3.6, 40, 1); const dpp = dgeo.attributes.position; for (let i = 0; i < dpp.count; i++) dpp.setZ(i, Math.sin(dpp.getX(i) * 11) * 0.06); dgeo.computeVertexNormals();
  mesh(dgeo, mat('#FBF1DD', { side: THREE.DoubleSide, rough: 0.8 }), dp, { p: [0, 1.8, 0] });
  for (const x of [-1.7, 1.7]) { box(0.1, 3.7, 0.1, mat('#2A2226'), dp, { p: [x, 1.85, 0] }); flowerCluster(dp, [x, 3.3, 0.2], { r: 0.4, n: 36, colors: CREAMS, size: [0.07, 0.1], leaves: 16 }); for (let k = 0; k < 4; k++) leafSpray(dp, [x, 2.8 - k * 0.4, 0.25], { r: 0.2, n: 6, color: '#7FAE6E' }); }
  for (const x of [-1.2, -0.4, 0.4, 1.2]) glow(dp, [x, 0.7, 0.2], 1.4, '#FFD9A0', 0.45);
  for (const x of [-1.2, 1.2]) { const u = group(dp, { p: [x, 0, 0.5] }); cyl(0.08, 0.1, 0.12, mat('#1E1B1E'), u, { p: [0, 0.06, 0], seg: 10 }); }

  // bar with a striped awning
  const bar = group(root, { p: [-4.9, 0, 2.7], r: [0, Math.PI / 2, 0] });
  const blk = mat('#2A2226', { rough: 0.45 });
  box(3.0, 1.05, 0.7, blk, bar, { p: [0, 0.53, 0.2] });
  box(3.1, 0.06, 0.8, mat('#FBF5EA', { rough: 0.25 }), bar, { p: [0, 1.08, 0.2] });
  for (let i = 0; i < 4; i++) { box(0.62, 0.6, 0.02, gold(), bar, { p: [-1.05 + i * 0.7, 0.55, 0.56] }); box(0.56, 0.54, 0.025, blk, bar, { p: [-1.05 + i * 0.7, 0.55, 0.565] }); }
  box(3.0, 2.2, 0.35, mat('#3A2E2A'), bar, { p: [0, 1.6, -0.75] });
  const bottles = [];
  for (const y of [1.3, 1.85, 2.4]) { box(2.9, 0.04, 0.32, gold(), bar, { p: [0, y - 0.02, -0.55] }); for (let i = 0; i < 16; i++) bottles.push({ p: [-1.35 + i * 0.18, y + 0.16, -0.55], s: [0.045, 0.16, 0.045], c: pick(['#6B2A2E', '#3E5A2E', '#C9A65A', '#5B3A22', '#F2E6C8']) }); }
  instanced(new THREE.CylinderGeometry(1, 1, 2, 8), mat('#ffffff', { rough: 0.15, metal: 0.1 }), bottles, bar);
  for (let i = 0; i < 6; i++) lathe([[0.03, 0], [0.005, 0.01], [0.005, 0.12], [0.05, 0.16], [0.06, 0.24]], mat('#ffffff', { opacity: 0.45, rough: 0.05 }), bar, { p: [-1.0 + i * 0.25, 1.11, 0.3], seg: 10, cast: false });
  const awn = canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#2A2226' : '#2E2629'; g.fillRect(i * 32, 0, 32, h); g.fillStyle = '#C9A65A'; g.fillRect(i * 32, 0, 2, h); } });
  const aw = new THREE.PlaneGeometry(3.4, 1.3, 1, 6); const awp = aw.attributes.position; for (let i = 0; i < awp.count; i++) awp.setZ(i, Math.pow((awp.getY(i) + 0.65) / 1.3, 2) * -0.2);
  aw.computeVertexNormals();
  mesh(aw, new THREE.MeshStandardMaterial({ map: awn, side: THREE.DoubleSide, roughness: 0.6 }), bar, { p: [0, 3.05, 0.1], r: [-1.05, 0, 0] });
  const scal = new THREE.Shape(); scal.moveTo(-1.7, 0); for (let i = 0; i < 12; i++) { const x = -1.7 + i * (3.4 / 12); scal.quadraticCurveTo(x + 3.4 / 24, -0.22, x + 3.4 / 12, 0); } scal.lineTo(1.7, 0.05); scal.lineTo(-1.7, 0.05);
  mesh(new THREE.ShapeGeometry(scal, 6), mat('#2A2226', { side: THREE.DoubleSide }), bar, { p: [0, 2.75, 0.68], cast: false });
  for (const x of [-1.55, 1.55]) { cyl(0.025, 0.025, 2.0, gold(), bar, { p: [x, 1.85, 0.62], seg: 8 }); sphere(0.12, mat('#FFF1D0', { emissive: '#FFD58A', ei: 1.2 }), bar, { p: [x, 2.0, 0.75], seg: 12 }); }
  flowerCluster(bar, [-1.7, 2.5, 0.5], { r: 0.4, n: 30, colors: CREAMS, size: [0.07, 0.1], leaves: 14 });
  const barL = new THREE.PointLight('#FFD39A', 6, 6, 1.6); barL.position.set(0, 2.2, 0.9); bar.add(barL);
  hot(bar, () => { sfx.clink(); burst(new THREE.Vector3(-4.6, 1.6, 2.7), ['#FFF4C8', '#F6D88A', '#FFFFFF'], 24, 0.6); });

  // dinner tables + cocktail tables
  const tables = [roundTable(root, [-0.2, 0, -0.6]), roundTable(root, [-2.3, 0, 2.2]), roundTable(root, [1.2, 0, 2.6])];
  tables.forEach((t, i) => hot(t, (pt) => { sfx.clink(); burst(pt, CREAMS, 22, 0.6); }, i === 0));
  for (const [x, z] of [[-2.8, -1.5], [2.0, -2.2], [4.0, 0.6], [3.4, 4.3]]) cocktail(root, [x, 0, z]);

  // lanterns, flower bushes, chalkboard
  for (const [x, z, s] of [[-5.3, 4.2, 1.1], [-4.8, 4.6, 0.8], [5.2, -2.4, 1.0], [5.4, -1.9, 0.75], [-2.0, 5.2, 1.0], [-1.5, 5.4, 0.75], [5.3, 2.0, 0.9]]) lantern(root, [x, 0, z], s);
  for (const [x, z] of [[-5.2, 5.1], [5.0, 3.2], [1.0, 5.2], [-3.6, -5.1], [5.2, -4.8]]) flowerCluster(root, [x, 0.25, z], { r: 0.5, n: 44, colors: CREAMS, size: [0.07, 0.11], dome: 0.4, leaves: 22, leafColor: '#5E8A4F' });
  const cb = group(root, { p: [3.4, 0, 2.2], r: [0, D - 0.2, 0] });
  const easel = mat('#C9A65A', { metal: 0.6, rough: 0.35 });
  box(0.06, 2.3, 0.06, easel, cb, { p: [-0.55, 1.1, 0.1], r: [-0.12, 0, 0.06] }); box(0.06, 2.3, 0.06, easel, cb, { p: [0.55, 1.1, 0.1], r: [-0.12, 0, -0.06] }); box(0.06, 2.2, 0.06, easel, cb, { p: [0, 1.05, -0.35], r: [0.25, 0, 0] });
  const board = box(1.3, 1.7, 0.06, gold(), cb, { p: [0, 1.5, 0.16], r: [-0.12, 0, 0] });
  const chalk = canvasTex(1024, 1360, (g, w, h) => {
    g.fillStyle = '#23201F'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#C9A65A'; g.lineWidth = 8; g.strokeRect(44, 44, w - 88, h - 88);
    g.textAlign = 'center';
    g.font = '700 50px Cinzel'; boldText(g, 'WELCOME TO THE', w / 2, 290, '#E9DCC4', 2);
    fitFont(g, 'RECEPTION', w - 160, 150, (z) => `700 ${z}px Cinzel`); boldText(g, 'RECEPTION', w / 2, 500, '#F6EBD6', 4);
    g.strokeStyle = '#C9A65A'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2 - 170, 600); g.lineTo(w / 2 + 170, 600); g.stroke();
    fitFont(g, 'Jash & Vitika', w - 160, 180, (z) => `${z}px "Pinyon Script"`); boldText(g, 'Jash & Vitika', w / 2, 820, '#F6EBD6', 3);
    fitFont(g, '18th January 2027 · 6:30 P.M.', w - 160, 56, (z) => `italic 700 ${z}px "Cormorant Garamond"`); boldText(g, '18th January 2027 · 6:30 P.M.', w / 2, 1120, '#E9DCC4', 1.5);
  });
  mesh(new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshStandardMaterial({ map: chalk, roughness: 0.95 }), board, { p: [0, 0, 0.035], cast: false });
  flowerCluster(cb, [0.3, 0.25, 0.6], { r: 0.45, n: 36, colors: CREAMS, size: [0.07, 0.1], dome: 0.4, leaves: 18 });

  return {
    look: { hemiSky: '#6A6F9A', hemiGround: '#3A3328', hemi: 0.75, sun: '#C4CCFF', sunI: 0.8, sunPos: [6, 14, 10], fill: 0.3, exposure: 1.25, env: 0.3, motes: 0.9, petalsOn: 0 },
    update(t) {
      for (const tr of [t1, t2]) tr.userData.bulbs.emissiveIntensity += ((2.0 + Math.sin(t * 2.3) * 0.4) - tr.userData.bulbs.emissiveIntensity) * 0.05;
      ups.forEach((u, i) => { u.material.opacity += ((0.5 + Math.sin(t * 1.7 + i) * 0.08) - u.material.opacity) * 0.04; });
      arL.intensity = 11 + Math.sin(t * 2.1) * 0.8;
    },
  };
}
