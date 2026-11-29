// Shaadi — Pool side (follows the reference: mandap on an island in a pool).
// Raised marble island with steps, white flower-wrapped pillars, dense rose canopy with a draped tent ceiling,
// hanging gold strings, agni kund with two cushions, lanterns, lotuses and floating diyas, wall swags with gold drops,
// carved door, arched windows, brass flower pots, varmala & sweets table, rangoli, welcome board.
import * as THREE from 'three';
import gsap from 'gsap';
import { C, mat, brass, gold, copper, box, cyl, sphere, torus, cone, lathe, group, mesh, canvasTex, instanced, flowerCluster, flowerMat, leafSpray, beadsAlong, swag, strand, pottedBush, diya, welcomeBoard, flame, glow, rr, rnd, pick } from '../lib.js';
import { buildShell, wallTex, decal, archPanel, S, shade } from '../base.js';
import { boardTex, rangoliTex, jaaliTex, hangingBell, lantern } from './common.js';

const D = Math.PI / 4;
const ROSES = ['#F4A3BC', '#F7C6D3', '#FFF6F0', '#FFFFFF', '#E98AA6'];
const blob = new THREE.IcosahedronGeometry(1, 1);
const bead = new THREE.SphereGeometry(1, 8, 6);

function marbleTex(base = '#F6ECE2') {
  return canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = base; g.fillRect(0, 0, w, w);
    g.strokeStyle = 'rgba(205,180,165,0.35)'; g.lineWidth = 2;
    for (let i = 0; i < 26; i++) { g.beginPath(); let x = Math.random() * w, y = Math.random() * w; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += Math.random() * 120 - 40; y += Math.random() * 120 - 60; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(190,160,140,0.25)'; g.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo((i * w) / 4, 0); g.lineTo((i * w) / 4, w); g.stroke(); g.beginPath(); g.moveTo(0, (i * w) / 4); g.lineTo(w, (i * w) / 4); g.stroke(); }
  });
}

// dense flower beam between two points
function floralBeam(parent, a, b, { r = 0.3, n = 120, colors = ROSES } = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const items = [];
  for (let i = 0; i < n; i++) {
    const t = rnd(), p = A.clone().lerp(B, t);
    const ang = rnd() * Math.PI * 2, rad = r * (0.6 + rnd() * 0.45);
    const off = new THREE.Vector3(0, Math.sin(ang) * rad, Math.cos(ang) * rad);
    if (Math.abs(B.x - A.x) < 0.01) off.set(Math.cos(ang) * rad, Math.sin(ang) * rad, 0);
    p.add(off);
    items.push({ p: [p.x, p.y, p.z], s: rr(0.09, 0.15), c: pick(colors) });
  }
  instanced(blob, flowerMat(), items, parent, { cast: true });
  const lv = [];
  for (let i = 0; i < n * 0.4; i++) { const p = A.clone().lerp(B, rnd()); lv.push({ p: [p.x + rr(-r, r), p.y + rr(-r, r * 0.5), p.z + rr(-r, r)], s: rr(0.06, 0.1), c: pick(['#7FA572', '#6E9E5E', '#94B886']) }); }
  instanced(blob, flowerMat(), lv, parent);
}
function flowerRing(parent, y, r, { n = 30, colors = ROSES } = {}) {
  const items = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rnd() * 0.2; items.push({ p: [Math.cos(a) * r, y + rr(-0.08, 0.08), Math.sin(a) * r], s: rr(0.08, 0.13), c: pick(colors) }); }
  instanced(blob, flowerMat(), items, parent);
  leafSpray(parent, [0, y - 0.05, 0], { r: r * 1.2, n: 12, color: C.leaf });
}
function lotus(items, pads, x, y, z, s = 1) {
  const rot = rnd() * 6;
  for (let i = 0; i < 8; i++) { const a = rot + (i / 8) * Math.PI * 2; items.push({ p: [x + Math.cos(a) * 0.13 * s, y + 0.085 * s, z + Math.sin(a) * 0.13 * s], r: [0, -a, -0.85], s: [0.05 * s, 0.13 * s, 0.035 * s], c: '#F2A9C2' }); }
  for (let i = 0; i < 5; i++) { const a = rot + 0.3 + (i / 5) * Math.PI * 2; items.push({ p: [x + Math.cos(a) * 0.06 * s, y + 0.11 * s, z + Math.sin(a) * 0.06 * s], r: [0, -a, -0.35], s: [0.04 * s, 0.11 * s, 0.03 * s], c: '#F8D2DE' }); }
  items.push({ p: [x, y + 0.13 * s, z], s: 0.035 * s, c: '#F3C64B' });
  pads.push({ p: [x + 0.12 * s, y - 0.005, z - 0.08 * s], r: [0, rot, 0], s: [0.3 * s, 0.01, 0.3 * s], c: '#7DAE6A' });
}

export default function build(api) {
  const { root, ev, hot, burst, sfx } = api;
  const walk = new THREE.MeshStandardMaterial({ map: marbleTex('#F7EDE3'), roughness: 0.45 });
  buildShell(root, {
    floorMat: mat('#5FB3B5', { rough: 0.4 }),
    wallTexBack: wallTex({ top: '#FCEDE6', dado: '#F3BFBF', band: '#D9A752', dadoH: 0.3 }),
    exterior: '#EFD3D0', porch: true, slabColor: '#F3E6DA',
    porchMat: walk, ground: { base: '#F6E4E4', stone: '#EFD8D8' },
  });

  // ---------- walkway + pool ----------
  const PX0 = -5.15, PX1 = 3.7; // pool spans [PX0, PX1] in both x and z
  const WH = 0.32;
  const edge = mat('#EFE0D2', { rough: 0.5 });
  box(S * 2, WH, S + PX0, walk, root, { p: [0, WH / 2, -S + (S + PX0) / 2], cast: false }); // back strip
  box(S + PX0, WH, PX1 - PX0, walk, root, { p: [-S + (S + PX0) / 2, WH / 2, (PX0 + PX1) / 2], cast: false }); // left strip
  box(S * 2, WH, S - PX1, walk, root, { p: [0, WH / 2, PX1 + (S - PX1) / 2], cast: false }); // front strip
  box(S - PX1, WH, PX1 - PX0, walk, root, { p: [PX1 + (S - PX1) / 2, WH / 2, (PX0 + PX1) / 2], cast: false }); // right strip
  // coping lip with a gold inlay
  const L = PX1 - PX0, M = (PX0 + PX1) / 2;
  for (const [p, sz] of [[[M, WH + 0.03, PX0 - 0.06], [L + 0.24, 0.06, 0.12]], [[M, WH + 0.03, PX1 + 0.06], [L + 0.24, 0.06, 0.12]], [[PX0 - 0.06, WH + 0.03, M], [0.12, 0.06, L]], [[PX1 + 0.06, WH + 0.03, M], [0.12, 0.06, L]]]) box(...sz, edge, root, { p, cast: false });
  for (const [p, sz] of [[[M, WH + 0.065, PX1 + 0.3], [L, 0.01, 0.05]], [[PX1 + 0.3, WH + 0.065, M], [0.05, 0.01, L]]]) box(...sz, gold(), root, { p, cast: false });
  // water
  const waterTex = canvasTex(512, 512, (g, w) => {
    const gr = g.createLinearGradient(0, 0, w, w); gr.addColorStop(0, '#7CCBC5'); gr.addColorStop(1, '#5DB5B4');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3;
    for (let i = 0; i < 90; i++) { const x = Math.random() * w, y = Math.random() * w; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 15, y - 10, x + 30, y + 10, x + 50, y); g.stroke(); }
  }, { repeat: [3, 3] });
  const water = mesh(new THREE.PlaneGeometry(L, L), new THREE.MeshStandardMaterial({ map: waterTex, roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.9 }), root, { p: [M, 0.2, M], r: [-Math.PI / 2, 0, 0], cast: false });
  // pool floor tile pattern
  mesh(new THREE.PlaneGeometry(L, L), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w) => { g.fillStyle = '#4FA6A8'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, w); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }, { repeat: [4, 4] }), roughness: 0.6 }), root, { p: [M, 0.01, M], r: [-Math.PI / 2, 0, 0], cast: false });
  // lotuses + floating diyas
  const lotusItems = [], pads = [];
  const lotusSpots = [[-4.3, 2.6], [-2.4, 3.1], [2.6, -4.4], [3.0, -2.2], [-4.4, -1.0], [-1.0, -4.5], [2.9, 1.4], [1.3, 3.0], [-4.6, 0.9]];
  lotusSpots.forEach(([x, z]) => lotus(lotusItems, pads, x, 0.21, z, rr(1.1, 1.5)));
  instanced(new THREE.SphereGeometry(1, 10, 8), flowerMat(), lotusItems, root);
  instanced(new THREE.CylinderGeometry(1, 1, 1, 18), flowerMat(), pads, root);
  const floaters = [];
  for (const [x, z] of [[-3.2, 2.9], [-4.6, -2.5], [3.1, -3.3], [2.2, 2.6], [-2.6, -4.6], [-0.2, 3.2], [3.2, 0.1]]) {
    const f = group(root, { p: [x, 0.22, z] });
    lathe([[0, 0], [0.12, 0], [0.16, 0.06], [0.14, 0.07]], brass(), f, { seg: 16 });
    flame(f, [0, 0.06, 0], 0.18);
    f.userData.ph = rnd() * 6; floaters.push(f);
  }
  let ripple = 0;
  hot(water, (pt) => { sfx.chime(); burst(pt, ['#F2A9C2', '#FFF6F0', '#BDE6EA'], 24, 0.6); gsap.fromTo({ v: 1 }, { v: 1 }, { v: 0, duration: 3, onUpdate() { ripple = this.targets()[0].v; } }); }, [-3.4, 0.9, 2.2]);

  // ---------- island + mandap ----------
  const isl = group(root, { p: [-0.7, 0, -0.7] });
  const IW = 4.6, IH = 0.62;
  const islandM = new THREE.MeshStandardMaterial({ map: marbleTex('#F8EFE6'), roughness: 0.4 });
  box(IW, IH, IW, [edge, edge, islandM, edge, edge, edge], isl, { p: [0, IH / 2, 0] });
  box(IW + 0.1, 0.05, IW + 0.1, gold(), isl, { p: [0, IH - 0.09, 0] });
  // steps down to the water on the two camera-facing sides
  for (let k = 0; k < 3; k++) {
    const w = 2.4 - 0, d = 0.32, h = IH - (k + 1) * (IH / 3.4);
    box(w, h, d, [edge, edge, islandM, edge, edge, edge], isl, { p: [0, h / 2, IW / 2 + d / 2 + k * d], cast: false });
    box(d, h, w, [edge, edge, islandM, edge, edge, edge], isl, { p: [IW / 2 + d / 2 + k * d, h / 2, 0], cast: false });
  }
  decal(isl, rangoliTex(['#F2A9C2', '#FFF4D6', '#F3C64B', '#F7D6DF']), [2.4, 2.4], [0, IH, 0]);
  const P = 1.75, H = 3.3;
  const pillarM = mat('#FBF5EE', { rough: 0.35 });
  for (const [x, z] of [[-P, -P], [P, -P], [-P, P], [P, P]]) {
    const pl = group(isl, { p: [x, IH, z] });
    lathe([[0.3, 0], [0.3, 0.12], [0.24, 0.2], [0.2, 0.3], [0.19, H - 0.3], [0.25, H - 0.2], [0.28, H - 0.05], [0.28, H]], pillarM, pl, { seg: 20 });
    for (const y of [0.35, 1.25, H - 0.35]) torus(0.205, 0.03, gold(), pl, { p: [0, y, 0], r: [Math.PI / 2, 0, 0], seg: 20 });
    flowerRing(pl, 0.3, 0.32, { n: 34 });
    flowerRing(pl, 1.5, 0.26, { n: 26 });
  }
  // canopy frame dense with roses
  const top = IH + H + 0.1;
  for (const [a, b] of [[[-P - 0.2, top, -P], [P + 0.2, top, -P]], [[-P - 0.2, top, P], [P + 0.2, top, P]], [[-P, top, -P - 0.2], [-P, top, P + 0.2]], [[P, top, -P - 0.2], [P, top, P + 0.2]]]) {
    box(Math.abs(b[0] - a[0]) + 0.1, 0.22, Math.abs(b[2] - a[2]) + 0.1, mat('#F5E6D8'), isl, { p: [(a[0] + b[0]) / 2, top, (a[2] + b[2]) / 2] });
    floralBeam(isl, a, b, { r: 0.32, n: 150 });
  }
  for (const [x, z] of [[-P, -P], [P, -P], [-P, P], [P, P]]) flowerCluster(isl, [x, top + 0.1, z], { r: 0.42, n: 46, colors: ROSES, size: [0.1, 0.15], leaves: 16 });
  // draped tent ceiling
  const tent = new THREE.PlaneGeometry(2 * P, 2 * P, 32, 32);
  tent.rotateX(-Math.PI / 2);
  const tp = tent.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), z = tp.getZ(i), m = Math.max(Math.abs(x), Math.abs(z)) / P;
    const ang = Math.atan2(z, x);
    tp.setY(i, (1 - m) * 1.0 - Math.sin(ang * 16) * 0.04 * m - 0.1 * Math.sin(Math.PI * Math.min(Math.abs(x), Math.abs(z)) / P) * m);
  }
  tent.computeVertexNormals();
  mesh(tent, mat('#FFF7F2', { side: THREE.DoubleSide, rough: 0.9 }), isl, { p: [0, top - 0.05, 0], cast: false });
  // hanging gold strings with crystals around the canopy
  for (const side of [0, 1, 2, 3]) for (let i = 0; i < 9; i++) {
    const t = -P + 0.2 + (i / 8) * (2 * P - 0.4), len = 0.5 + ((i * 37) % 5) * 0.12;
    const pos = [[t, -P - 0.05], [t, P + 0.05], [-P - 0.05, t], [P + 0.05, t]][side];
    strand(isl, [pos[0], top - 0.25, pos[1]], len, { colors: ['#E2BC63', '#E2BC63', '#FFF6F0'], size: 0.03, spacing: 0.05 });
    sphere(0.045, mat('#FFFFFF', { metal: 0.3, rough: 0.05, emissive: '#FFF4DD', ei: 0.3 }), isl, { p: [pos[0], top - 0.3 - len, pos[1]], seg: 8, cast: false });
  }
  // central hanging flower ball + bell
  const bell = hangingBell(isl, [0, top + 0.6, 0], { len: 1.3, s: 1.1 });
  flowerCluster(bell.userData.bell, [0, 0.05, 0], { r: 0.2, n: 26, colors: ROSES, size: [0.06, 0.09] });
  hot(bell, () => { sfx.bell(); gsap.fromTo(bell.rotation, { x: 0.35, z: 0.2 }, { x: 0, z: 0, duration: 2.6, ease: 'elastic.out(1.1, 0.2)' }); }, [-0.7, 3.3, -0.7]);
  // agni kund
  const kund = group(isl, { p: [0, IH, 0] });
  for (let k = 0; k < 3; k++) box(0.9 - k * 0.18, 0.13, 0.9 - k * 0.18, copper(), kund, { p: [0, 0.065 + k * 0.13, 0] });
  const fire = [];
  for (let i = 0; i < 5; i++) fire.push(flame(kund, [rr(-0.12, 0.12), 0.38, rr(-0.12, 0.12)], 0.55 + rnd() * 0.25));
  const fireLight = new THREE.PointLight('#FFB060', 6, 6, 1.6); fireLight.position.set(0, 1.0, 0); kund.add(fireLight);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.5; diya(kund, [Math.cos(a) * 0.75, 0, Math.sin(a) * 0.75], 0.9); }
  const pheras = group(kund, { p: [0, 0.05, 0] });
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; glow(pheras, [Math.cos(a) * 1.05, 0.1, Math.sin(a) * 1.05], 0.45, '#FFD27A', 0); }
  hot(kund, () => {
    sfx.fire(); sfx.chime();
    fire.forEach((f) => gsap.fromTo(f.userData, { boost: 1.9 }, { boost: 1, duration: 2.5, ease: 'power2.out' }));
    pheras.children.forEach((g2, i) => gsap.fromTo(g2.material, { opacity: 0 }, { opacity: 0.95, duration: 0.3, delay: i * 0.25, yoyo: true, repeat: 1, repeatDelay: 2.2 }));
    gsap.fromTo(pheras.rotation, { y: 0 }, { y: Math.PI * 2, duration: 5, ease: 'power1.inOut' });
  });
  // two white cushions for the couple (behind the fire)
  for (const [x, z] of [[-0.75, -0.95], [0.95, -0.75]]) {
    box(0.8, 0.22, 0.8, mat('#FFFDF8', { rough: 0.7 }), isl, { p: [x, IH + 0.15, z], radius: 0.1 });
    box(0.82, 0.04, 0.82, gold(), isl, { p: [x, IH + 0.03, z] });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) sphere(0.05, gold(), isl, { p: [x + a * 0.36, IH + 0.03, z + b * 0.36], seg: 8 });
  }
  // lanterns + flower pots on the island corners and steps
  lantern(isl, [IW / 2 - 0.3, IH, IW / 2 - 0.3]);
  lantern(isl, [-IW / 2 + 0.3, IH, IW / 2 - 0.3]);
  lantern(isl, [IW / 2 - 0.3, IH, -IW / 2 + 0.3]);
  for (const [x, z] of [[-0.9, IW / 2 + 0.95], [0.9, IW / 2 + 0.95], [IW / 2 + 0.95, -0.9], [IW / 2 + 0.95, 0.9]]) pottedBush(isl, [x, 0.18, z], { pot: brass(), flowers: ROSES, r: 0.3, s: 0.9 });

  // ---------- walls: swags with gold drops, door, windows ----------
  const swagCols = ['#F4A3BC', '#F7C6D3', '#FFE1D6', '#F4A3BC'];
  for (let i = 0; i < 4; i++) {
    swag(root, [-S + 0.1 + i * 3, 5.9, -S + 0.18], [-S + 0.1 + (i + 1) * 3, 5.9, -S + 0.18], 0.75, { colors: swagCols, size: 0.075 });
    swag(root, [-S + 0.18, 5.9, -S + 0.1 + i * 3], [-S + 0.18, 5.9, -S + 0.1 + (i + 1) * 3], 0.75, { colors: swagCols, size: 0.075 });
  }
  for (let i = 0; i <= 4; i++) for (const [x, z] of [[-S + 0.1 + i * 3, -S + 0.22], [-S + 0.22, -S + 0.1 + i * 3]]) {
    strand(root, [x, 5.9, z], 0.8, { colors: ['#E2BC63'], size: 0.025, spacing: 0.05 });
    cone(0.06, 0.16, gold(), root, { p: [x, 5.0, z], r: [Math.PI, 0, 0], seg: 8 });
  }
  const jl = jaaliTex('#FFF7F2', '#E2BC63');
  for (const z of [-3.2, -0.6]) archPanel(root, { w: 1.6, h: 2.6, p: [-S, 1.6, z], ry: Math.PI / 2, fill: '#FFF7F2', fillMap: jl });
  // carved door on the back wall
  const dg = group(root, { p: [3.4, WH, -S] });
  const fr = mat('#A9744C', { rough: 0.5 });
  box(0.26, 3.3, 0.26, fr, dg, { p: [-1.0, 1.65, 0.13] }); box(0.26, 3.3, 0.26, fr, dg, { p: [1.0, 1.65, 0.13] });
  box(2.3, 0.3, 0.3, fr, dg, { p: [0, 3.35, 0.15] });
  const cr = new THREE.Shape(); cr.moveTo(-1.15, 0); cr.quadraticCurveTo(-0.4, 0.05, 0, 0.6); cr.quadraticCurveTo(0.4, 0.05, 1.15, 0); cr.lineTo(-1.15, 0);
  mesh(new THREE.ExtrudeGeometry(cr, { depth: 0.16, bevelEnabled: false }), fr, dg, { p: [0, 3.5, 0.06] });
  for (const x of [-0.45, 0.45]) {
    const lf = box(0.88, 3.0, 0.08, mat('#B98559', { rough: 0.5 }), dg, { p: [x, 1.5, 0.08] });
    for (let k = 0; k < 3; k++) box(0.62, 0.8, 0.03, mat('#C99B6E'), lf, { p: [0, -0.95 + k * 0.95, 0.05] });
  }
  strand(dg, [-1.0, 3.3, 0.35], 1.2, { colors: ['#F4A3BC', '#FFF6F0'], size: 0.05 });
  strand(dg, [1.0, 3.3, 0.35], 1.2, { colors: ['#F4A3BC', '#FFF6F0'], size: 0.05 });
  swag(dg, [-1.05, 3.25, 0.38], [1.05, 3.25, 0.38], 0.15, { colors: ['#9CC488', '#F3C64B'], size: 0.05 });

  // ---------- walkway decor ----------
  for (const [x, z] of [[-5.3, 4.6], [5.0, -5.2], [-2.0, 5.3], [2.6, 5.3]]) pottedBush(root, [x, WH, z], { pot: brass(), flowers: ROSES, r: 0.45 });
  // varmala & sweets side table
  const st = group(root, { p: [4.9, WH, 1.5], r: [0, D, 0] });
  box(1.4, 0.08, 0.8, mat('#9B6A45', { rough: 0.4 }), st, { p: [0, 0.82, 0], radius: 0.02 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lathe([[0.04, 0], [0.06, 0.1], [0.035, 0.4], [0.05, 0.78]], mat('#9B6A45'), st, { p: [a * 0.6, 0, b * 0.32], seg: 10 });
  for (let k = 0; k < 3; k++) { box(0.28, 0.12, 0.28, gold(), st, { p: [0.35 + (k % 2) * 0.2, 0.92 + Math.floor(k / 2) * 0.13, -0.1 + (k === 1 ? 0.15 : 0)], radius: 0.02 }); }
  instanced(bead, flowerMat(), Array.from({ length: 6 }, (_, k) => ({ p: [0.3 + (k % 3) * 0.12, 1.0 + (k > 2 ? 0.13 : 0), 0.2], s: 0.05, c: pick(['#F7E1A1', '#F3C64B', '#FFF6F0']) })), st);
  const garlands = [];
  for (const [x, ry] of [[-0.42, 0], [-0.18, 0.4]]) {
    const gl = group(st, { p: [x, 0.88, 0], r: [0, ry, 0] });
    const pts = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.22)); }
    beadsAlong(gl, new THREE.CatmullRomCurve3(pts, true), { colors: ['#E98AA6', '#FFF6F0', '#F4A3BC'], size: 0.05, spacing: 0.045 });
    garlands.push(gl);
  }
  hot(st, () => { sfx.pop(); garlands.forEach((g2, i) => gsap.fromTo(g2.position, { y: 1.6 }, { y: 0.88, duration: 1.2, delay: i * 0.15, ease: 'bounce.out' })); garlands.forEach((g2, i) => gsap.fromTo(g2.rotation, { y: 0 }, { y: Math.PI * 2 * (i ? -1 : 1), duration: 1.2 })); });
  // rangoli on the front walkway, diyas along the edge
  decal(root, rangoliTex(['#F2A9C2', '#F3C64B', '#FFF4D6', '#F7D6DF', '#E98AA6']), [1.5, 1.5], [4.9, WH, 4.9]);
  for (let i = 0; i < 10; i++) { diya(root, [-5.6 + i * 1.05, WH, 5.75], 1); diya(root, [5.75, WH, -5.4 + i * 1.05], 1); }
  welcomeBoard(root, [-4.4, WH, 5.0], D, boardTex('Wedding', 'Mandap', '18th January 2027 · Pheras 12:39 P.M.', ev.accent), { s: 1.05 });
  for (let i = 0; i < 9; i++) diya(root, [-4 + i, -0.12, 6.55], 1);

  return {
    look: { hemiSky: '#fff2f2', sunI: 2.8, sunPos: [8, 17, 9], petals: ['#F4A3BC', '#F7C6D3', '#FFF6F0'] },
    update(t, dt) {
      waterTex.offset.x = t * 0.015; waterTex.offset.y = Math.sin(t * 0.25) * 0.03;
      floaters.forEach((f) => { f.position.y = 0.22 + Math.sin(t * 1.5 + f.userData.ph) * (0.012 + ripple * 0.05); });
      fireLight.intensity = 5 + Math.sin(t * 17) * 0.8 + Math.sin(t * 7.3) * 0.6;
      bell.rotation.x += (Math.sin(t * 1.1) * 0.02 - bell.rotation.x) * 0.02;
    },
  };
}
