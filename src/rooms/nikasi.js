// Nikasi — Our Residence (follows the reference): decorated white ghodi with red saddle cloth, two red & gold
// royal umbrellas with pearl fringes, table of safas, carved door, floral arch doorway with jasmine curtains,
// jaali windows, gold lanterns, garland swags with gold drops, flower rangoli, brass pots, diyas.
import * as THREE from 'three';
import gsap from 'gsap';
import { C, mat, brass, gold, box, cyl, sphere, torus, cone, lathe, tube, group, mesh, canvasTex, instanced, flowerCluster, flowerMat, pottedBush, swag, strand, beadsAlong, diya, welcomeBoard, petalScatter, glow, rr, rnd, pick } from '../lib.js';
import { buildShell, wallTex, floorTex, decal, archPanel, S } from '../base.js';
import { boardTex, jaaliTex, rangoliTex, lantern } from './common.js';

const D = Math.PI / 4;
const ROSES = ['#F4A3BC', '#F7C6D3', '#FFF6F0', '#FFFFFF', '#E98AA6'];
const blob = new THREE.IcosahedronGeometry(1, 1);
const RED = '#C23B47';

function embroidery() {
  return canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = RED; g.fillRect(0, 0, w, h);
    const seg = 10, sw = w / seg;
    for (let i = 0; i < seg; i++) {
      const x = i * sw;
      g.fillStyle = '#E8C26A'; g.fillRect(x, 0, 4, h);
      g.save(); g.translate(x + sw / 2, h * 0.5);
      g.fillStyle = '#F3D98B'; g.beginPath(); g.ellipse(0, 0, 18, 30, 0.4, 0, 7); g.fill();
      g.fillStyle = RED; g.beginPath(); g.ellipse(0, 2, 9, 18, 0.4, 0, 7); g.fill();
      g.fillStyle = '#F3D98B'; g.beginPath(); g.arc(0, 2, 5, 0, 7); g.fill();
      for (const [dx, dy] of [[-30, -60], [30, -60], [0, -90], [-30, 60], [30, 60]]) { g.beginPath(); g.arc(dx, dy, 6, 0, 7); g.fill(); }
      g.restore();
    }
    g.fillStyle = '#E8C26A'; g.fillRect(0, h - 34, w, 20); g.fillRect(0, 0, w, 10);
  });
}

export function royalUmbrella(parent, p, { r = 1.4, h = 3.6, s = 1 } = {}) {
  const g = group(parent, { p, s });
  const gm = gold(), tex = embroidery();
  cyl(0.04, 0.04, h, gm, g, { p: [0, h / 2, 0], seg: 10 });
  lathe([[0, 0], [0.35, 0], [0.35, 0.08], [0.12, 0.18], [0.06, 0.28]], gm, g);
  const head = group(g, { p: [0, h, 0] });
  const th = Math.PI * 0.42;
  const dome = new THREE.SphereGeometry(r, 48, 14, 0, Math.PI * 2, 0, th);
  dome.scale(1, 0.6, 1); dome.translate(0, -r * 0.6 * Math.cos(th), 0);
  const canopyM = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.75 });
  mesh(dome, canopyM, head);
  const rimR = r * Math.sin(th);
  mesh(new THREE.CylinderGeometry(rimR, rimR * 1.03, r * 0.2, 48, 1, true), canopyM, head, { p: [0, -r * 0.1, 0] });
  torus(rimR * 1.015, 0.035, gm, head, { p: [0, -r * 0.2, 0], r: [Math.PI / 2, 0, 0], seg: 48 });
  torus(rimR, 0.03, gm, head, { p: [0, 0, 0], r: [Math.PI / 2, 0, 0], seg: 48 });
  const fr = [];
  const n = 40;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    fr.push({ p: [Math.cos(a) * rimR * 1.02, -r * 0.27, Math.sin(a) * rimR * 1.02], s: [0.035, 0.08, 0.035], c: '#E8C26A' });
    if (i % 2 === 0) {
      const len = 0.35 + (i % 4 === 0 ? 0.2 : 0);
      for (let k = 0; k < len / 0.06; k++) fr.push({ p: [Math.cos(a) * rimR * 1.02, -r * 0.32 - k * 0.06, Math.sin(a) * rimR * 1.02], s: 0.028, c: k % 4 === 3 ? '#E8C26A' : '#FFFDF4' });
    }
  }
  instanced(new THREE.SphereGeometry(1, 8, 6), mat('#ffffff', { rough: 0.35 }), fr, head);
  lathe([[0.08, r * 0.38], [0.12, r * 0.45], [0.05, r * 0.55], [0.09, r * 0.6], [0, r * 0.82]], gm, head);
  g.userData.head = head;
  return g;
}

// cylinder between two points
function limb(parent, a, b, r1, r2, m) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const geo = new THREE.CylinderGeometry(r2, r1, A.distanceTo(B), 14);
  const o = mesh(geo, m, parent);
  o.position.copy(A).lerp(B, 0.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return o;
}

export function ghodi(parent, p, ry) {
  const g = group(parent, { p, r: [0, ry, 0], s: 1.3 });
  const W = mat('#FBF7F1', { rough: 0.55 }), hoof = mat('#6E5E58'), hair = mat('#F2EADF', { rough: 0.7 });
  const gm = gold(), red = mat(RED, { rough: 0.8 });
  mesh(new THREE.CapsuleGeometry(0.42, 1.05, 10, 20), W, g, { p: [0, 1.58, 0], r: [0, 0, Math.PI / 2], s: [1, 1, 0.92] });
  sphere(0.47, W, g, { p: [0.62, 1.55, 0], s: [1, 1.02, 0.9], seg: 24 });
  sphere(0.5, W, g, { p: [-0.62, 1.63, 0], s: [1.05, 1, 0.92], seg: 24 });
  for (const z of [-0.2, 0.2]) {
    limb(g, [0.72, 1.35, z], [0.74, 0.62, z], 0.12, 0.08, W);
    sphere(0.085, W, g, { p: [0.74, 0.62, z], seg: 12 });
    limb(g, [0.74, 0.62, z], [0.75, 0.14, z], 0.065, 0.06, W);
    sphere(0.07, W, g, { p: [0.76, 0.14, z], seg: 10 });
    cyl(0.075, 0.09, 0.12, hoof, g, { p: [0.78, 0.06, z], seg: 12 });
    torus(0.07, 0.022, gm, g, { p: [0.75, 0.26, z], r: [Math.PI / 2, 0, 0], seg: 14 });
    sphere(0.26, W, g, { p: [-0.68, 1.3, z * 1.05], s: [1, 1.3, 0.7], seg: 16 });
    limb(g, [-0.7, 1.15, z], [-0.86, 0.66, z], 0.13, 0.08, W);
    sphere(0.08, W, g, { p: [-0.86, 0.66, z], seg: 12 });
    limb(g, [-0.86, 0.66, z], [-0.8, 0.14, z], 0.065, 0.06, W);
    sphere(0.07, W, g, { p: [-0.8, 0.14, z], seg: 10 });
    cyl(0.075, 0.09, 0.12, hoof, g, { p: [-0.78, 0.06, z], seg: 12 });
    torus(0.07, 0.022, gm, g, { p: [-0.81, 0.26, z], r: [Math.PI / 2, 0, 0], seg: 14 });
  }
  const neck = group(g, { p: [0.85, 1.75, 0] });
  limb(neck, [0, 0, 0], [0.42, 0.78, 0], 0.3, 0.17, W);
  sphere(0.2, W, neck, { p: [0.42, 0.8, 0], seg: 16 });
  const head = group(neck, { p: [0.44, 0.84, 0] });
  limb(head, [0, 0, 0], [0.42, -0.34, 0], 0.17, 0.1, W);
  sphere(0.115, W, head, { p: [0.43, -0.35, 0], s: [1.1, 0.95, 1], seg: 14 });
  sphere(0.16, W, head, { p: [0.04, -0.04, 0], s: [1, 1, 0.85], seg: 14 });
  for (const z of [-0.08, 0.08]) {
    cone(0.05, 0.16, W, head, { p: [-0.04, 0.15, z], r: [z * 2, 0, 0.3], seg: 8 });
    sphere(0.028, mat('#2a1a1e'), head, { p: [0.14, 0.0, z * 1.6], seg: 8 });
    sphere(0.018, mat('#9a8a86'), head, { p: [0.5, -0.36, z * 0.8], seg: 6 });
  }
  limb(head, [0.32, -0.4, -0.1], [0.32, -0.15, -0.1], 0.016, 0.016, red);
  limb(head, [0.32, -0.4, 0.1], [0.32, -0.15, 0.1], 0.016, 0.016, red);
  torus(0.12, 0.018, gm, head, { p: [0.33, -0.27, 0], r: [0, Math.PI / 2, -0.7], seg: 20 });
  torus(0.15, 0.018, gm, head, { p: [0.08, -0.02, 0], r: [0, Math.PI / 2, -0.7], seg: 20 });
  sphere(0.05, gm, head, { p: [0.18, 0.06, 0], seg: 10 });
  for (const z of [-0.07, 0, 0.07]) sphere(0.035, mat(z ? '#E98AA6' : RED), head, { p: [0.12, 0.16, z], seg: 8 });
  const plume = [];
  for (let i = 0; i < 7; i++) { const a = -0.6 + i * 0.2; plume.push({ p: [0.02 + Math.sin(a) * 0.1, 0.28 + Math.cos(a) * 0.12, 0], s: [0.03, 0.09, 0.03], r: [0, 0, -a], c: i % 2 ? RED : '#FFFDF4' }); }
  instanced(new THREE.SphereGeometry(1, 8, 6), flowerMat(), plume, head);
  const mn = [];
  for (let i = 0; i < 12; i++) { const t = i / 11; mn.push({ p: [-0.05 + t * 0.45, 0.18 + t * 0.72, 0], s: [0.07, 0.13, 0.05], r: [0, 0, -0.5], c: '#F2EADF' }); }
  instanced(new THREE.SphereGeometry(1, 8, 6), flowerMat(), mn, neck);
  for (const [y, r, cols] of [[0.25, 0.3, ['#E98AA6', '#FFF6F0', C.marigold]], [0.45, 0.25, [RED, C.marigold]]]) {
    const pts = []; for (let i = 0; i <= 30; i++) { const a = (i / 30) * Math.PI * 2; pts.push(new THREE.Vector3(0.12 + Math.cos(a) * 0.08 + y * 0.4, y + Math.sin(a) * r * 0.9 - 0.05, Math.sin(a + Math.PI / 2) * r)); }
    beadsAlong(neck, new THREE.CatmullRomCurve3(pts, true), { colors: cols, size: 0.05, spacing: 0.05 });
  }
  const clothTex = canvasTex(512, 256, (g2, w, h) => {
    g2.fillStyle = RED; g2.fillRect(0, 0, w, h);
    g2.fillStyle = '#E8C26A'; g2.fillRect(0, 0, w, 14); g2.fillRect(0, h - 22, w, 22); g2.fillRect(0, 0, 14, h); g2.fillRect(w - 14, 0, 14, h);
    g2.fillStyle = '#F3D98B';
    for (const cx of [w * 0.25, w * 0.75]) { g2.beginPath(); g2.ellipse(cx, h * 0.6, 26, 40, 0, 0, 7); g2.fill(); g2.fillStyle = RED; g2.beginPath(); g2.ellipse(cx, h * 0.6, 12, 22, 0, 0, 7); g2.fill(); g2.fillStyle = '#F3D98B'; }
    for (let x = 40; x < w - 30; x += 46) { g2.beginPath(); g2.arc(x, h - 40, 5, 0, 7); g2.fill(); }
  });
  const drape = new THREE.CylinderGeometry(0.47, 0.5, 1.0, 32, 1, true, -Math.PI * 0.68, Math.PI * 1.36);
  mesh(drape, new THREE.MeshStandardMaterial({ map: clothTex, side: THREE.DoubleSide, roughness: 0.8 }), g, { p: [0.02, 1.6, 0], r: [0, 0, Math.PI / 2] });
  const ts = [];
  for (let i = 0; i < 11; i++) for (const z of [-0.44, 0.44]) ts.push({ p: [-0.48 + i * 0.1, 1.12, z * 1.04], s: [0.03, 0.07, 0.03], c: i % 2 ? '#E8C26A' : '#FFFDF4' });
  instanced(new THREE.SphereGeometry(1, 8, 6), flowerMat(), ts, g);
  box(0.5, 0.14, 0.62, mat('#8E2F3C', { rough: 0.6 }), g, { p: [0.05, 2.08, 0], radius: 0.06 });
  box(0.1, 0.24, 0.44, gm, g, { p: [0.3, 2.14, 0], radius: 0.04 });
  box(0.08, 0.18, 0.44, gm, g, { p: [-0.2, 2.12, 0], radius: 0.03 });
  for (const z of [-0.48, 0.48]) { limb(g, [0.05, 2.0, z * 0.9], [0.05, 1.15, z], 0.012, 0.012, gm); torus(0.06, 0.015, gm, g, { p: [0.05, 1.1, z], r: [0, Math.PI / 2, 0], seg: 12 }); }
  const tail = group(g, { p: [-1.08, 1.82, 0] });
  for (const dz of [-0.04, 0, 0.04]) tube([[0, 0, dz], [-0.18, -0.12, dz], [-0.26, -0.55, dz * 1.5], [-0.22, -1.1, dz * 2]], 0.07, hair, tail, { seg: 16 });
  g.userData.neck = neck; g.userData.tail = tail;
  return g;
}

export default function build(api) {
  const { root, ev, hot, burst, sfx } = api;
  buildShell(root, {
    floorMat: new THREE.MeshStandardMaterial({ map: floorTex('tiles', '#F6E3DC', '#EAD0C6', 6), roughness: 0.55 }),
    wallTexBack: wallTex({ top: '#FCEDE6', dado: '#F3C3C3', band: '#D9A752', dadoH: 0.3 }),
    exterior: '#EFD3D0', porch: false, slabColor: '#F3E2DA',
    ground: { base: '#F6E4E4', stone: '#EFD8D8' },
  });

  // walls: swags with gold drops, lanterns, windows
  const swagCols = [RED, C.marigold, '#FFE1D6', '#F4A3BC', C.marigold];
  for (let i = 0; i < 4; i++) {
    swag(root, [-S + 0.1 + i * 3, 5.9, -S + 0.18], [-S + 0.1 + (i + 1) * 3, 5.9, -S + 0.18], 0.75, { colors: swagCols, size: 0.075 });
    swag(root, [-S + 0.18, 5.9, -S + 0.1 + i * 3], [-S + 0.18, 5.9, -S + 0.1 + (i + 1) * 3], 0.75, { colors: swagCols, size: 0.075 });
  }
  for (let i = 0; i <= 4; i++) for (const [x, z] of [[-S + 0.1 + i * 3, -S + 0.22], [-S + 0.22, -S + 0.1 + i * 3]]) {
    strand(root, [x, 5.9, z], 0.8, { colors: ['#E2BC63'], size: 0.025, spacing: 0.05 });
    cone(0.06, 0.16, gold(), root, { p: [x, 5.0, z], r: [Math.PI, 0, 0], seg: 8 });
  }
  for (const [x, z] of [[-S + 0.35, -2.9], [-S + 0.35, 2.3], [-2.4, -S + 0.35], [2.3, -S + 0.35]]) {
    const onLeft = x < -5;
    const hook = group(root, { p: [x, 4.4, z] });
    box(onLeft ? 0.4 : 0.05, 0.05, onLeft ? 0.05 : 0.4, gold(), hook, { p: [onLeft ? -0.15 : 0, 0.55, onLeft ? 0 : -0.15] });
    strand(hook, [0, 0.55, 0], 0.3, { colors: ['#E2BC63'], size: 0.02, spacing: 0.04 });
    lantern(hook, [0, -0.6, 0], 0.75);
  }
  const jl = jaaliTex('#FFF7F2', '#E2BC63');
  for (const z of [-4.3, -1.5, 1.0]) archPanel(root, { w: 1.5, h: 2.6, p: [-S, 1.1, z], ry: Math.PI / 2, fill: '#FFF7F2', fillMap: jl });

  // carved door (back wall)
  const dg = group(root, { p: [0.2, 0, -S] });
  const fr = mat('#9C6A45', { rough: 0.5 });
  box(0.28, 3.7, 0.28, fr, dg, { p: [-1.05, 1.85, 0.14] }); box(0.28, 3.7, 0.28, fr, dg, { p: [1.05, 1.85, 0.14] });
  box(2.4, 0.32, 0.32, fr, dg, { p: [0, 3.75, 0.16] });
  const cr = new THREE.Shape(); cr.moveTo(-1.2, 0); cr.quadraticCurveTo(-0.4, 0.05, 0, 0.7); cr.quadraticCurveTo(0.4, 0.05, 1.2, 0); cr.lineTo(-1.2, 0);
  mesh(new THREE.ExtrudeGeometry(cr, { depth: 0.18, bevelEnabled: false }), fr, dg, { p: [0, 3.9, 0.06] });
  sphere(0.1, gold(), dg, { p: [0, 4.55, 0.24], seg: 10 });
  mesh(new THREE.PlaneGeometry(1.9, 3.5), new THREE.MeshBasicMaterial({ color: '#FFE2B0' }), dg, { p: [0, 1.75, 0.02], cast: false });
  const leaves = [];
  for (const side of [-1, 1]) {
    const hinge = group(dg, { p: [side * 0.92, 0, 0.12] });
    const lf = box(0.92, 3.45, 0.09, mat('#B07A50', { rough: 0.5 }), hinge, { p: [-side * 0.46, 1.75, 0] });
    for (let k = 0; k < 3; k++) box(0.66, 0.95, 0.03, mat('#C2915F'), lf, { p: [0, -1.1 + k * 1.1, 0.05], radius: 0.02 });
    const studs = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) studs.push({ p: [-0.25 + i * 0.25, -1.5 + j * 0.43, 0.07], s: 0.025 });
    instanced(new THREE.SphereGeometry(1, 6, 4), brass(), studs, lf);
    hinge.userData.side = side; leaves.push(hinge);
  }
  swag(dg, [-1.1, 3.6, 0.36], [1.1, 3.6, 0.36], 0.12, { colors: ['#7FAE6E', C.marigold], size: 0.055 });
  let open = false;
  hot(dg, () => {
    open = !open; sfx.chime();
    leaves.forEach((h) => gsap.to(h.rotation, { y: open ? h.userData.side * 1.55 : 0, duration: 1.4, ease: 'power3.inOut' }));
    if (open) setTimeout(() => burst(new THREE.Vector3(0.2, 1.8, -S + 0.8), [C.marigold, '#F4A3BC', C.jasmine], 40, 1), 500);
  }, false);

  // floral arch doorway (right end of back wall)
  const ag = group(root, { p: [3.9, 0, -S] });
  const os = new THREE.Shape(); os.moveTo(-0.95, 0); os.lineTo(-0.95, 2.6); os.absarc(0, 2.6, 0.95, Math.PI, 0, true); os.lineTo(0.95, 0); os.lineTo(-0.95, 0);
  const og = new THREE.ShapeGeometry(os, 24);
  const ogPos = og.attributes.position, ogUv = []; for (let i = 0; i < ogPos.count; i++) ogUv.push(0.5, ogPos.getY(i) / 3.6); og.setAttribute('uv', new THREE.Float32BufferAttribute(ogUv, 2));
  const dwTex = canvasTex(4, 256, (g2, w, h) => { const gr = g2.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#FFE6C2'); gr.addColorStop(1, '#C98C62'); g2.fillStyle = gr; g2.fillRect(0, 0, w, h); });
  mesh(og, new THREE.MeshBasicMaterial({ map: dwTex }), ag, { p: [0, 0, 0.02], cast: false });
  const archPts = [];
  for (let i = 0; i <= 60; i++) { const t = i / 60; let x, y; if (t < 0.3) { x = -1.15; y = (t / 0.3) * 2.6; } else if (t < 0.7) { const a = Math.PI - ((t - 0.3) / 0.4) * Math.PI; x = Math.cos(a) * 1.15; y = 2.6 + Math.sin(a) * 1.15; } else { x = 1.15; y = 2.6 - ((t - 0.7) / 0.3) * 2.6; } archPts.push(new THREE.Vector3(x, y, 0.3)); }
  const archCurve = new THREE.CatmullRomCurve3(archPts);
  const afl = [];
  for (let i = 0; i < 420; i++) { const pp = archCurve.getPointAt(rnd()); const a = rnd() * Math.PI * 2; afl.push({ p: [pp.x + Math.cos(a) * 0.22, pp.y + Math.sin(a) * 0.22, pp.z + rr(-0.1, 0.2)], s: rr(0.08, 0.14), c: pick(ROSES) }); }
  instanced(blob, flowerMat(), afl, ag, { cast: true });
  const alv = []; for (let i = 0; i < 160; i++) { const pp = archCurve.getPointAt(rnd()); alv.push({ p: [pp.x + rr(-0.3, 0.3), pp.y + rr(-0.3, 0.3), pp.z - 0.05], s: rr(0.06, 0.1), c: pick(['#7FA572', '#6E9E5E']) }); }
  instanced(blob, flowerMat(), alv, ag);
  const curtains = group(ag, { p: [0, 0, 0.35] });
  for (let i = 0; i < 13; i++) { const x = -0.9 + i * 0.15; const topY = 2.6 + Math.sqrt(Math.max(0, 0.95 * 0.95 - x * x)) - 0.05; strand(curtains, [x, topY, (i % 2) * 0.05], rr(1.2, 2.2), { colors: [C.jasmine, C.jasmine, '#FFE1A8'], size: 0.04, spacing: 0.06 }); }
  for (let i = 0; i < 7; i++) glow(ag, [-0.8 + i * 0.27, 2.9 + Math.sin(i) * 0.2, 0.4], 0.5, '#FFE6A8', 0.4);
  hot(ag, () => { sfx.chime(); gsap.fromTo(curtains.rotation, { x: 0.25 }, { x: 0, duration: 2.5, ease: 'elastic.out(1, 0.2)' }); burst(new THREE.Vector3(3.9, 2.8, -S + 0.6), ROSES, 40, 1); });
  lantern(root, [2.55, 0, -S + 0.7], 1.1);
  lantern(root, [5.3, 0, -S + 0.9], 1.1);

  // royal umbrellas
  const u1 = royalUmbrella(root, [-1.9, 0, -2.9], { r: 1.45, h: 3.9 });
  const u2 = royalUmbrella(root, [-4.35, 0, 1.0], { r: 1.0, h: 2.9 });
  for (const u of [u1, u2]) hot(u, () => { sfx.pop(); gsap.to(u.userData.head.rotation, { y: '+=' + Math.PI * 2, duration: 2.2, ease: 'power2.inOut' }); }, u === u1);

  // table of safas
  const tb = group(root, { p: [-3.7, 0, 0.9], r: [0, D, 0] });
  const wood = mat('#9C6A45', { rough: 0.45 });
  box(1.5, 0.08, 0.85, wood, tb, { p: [0, 0.9, 0], radius: 0.02 });
  box(1.4, 0.12, 0.75, wood, tb, { p: [0, 0.8, 0] });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lathe([[0.05, 0], [0.07, 0.1], [0.04, 0.4], [0.06, 0.82]], wood, tb, { p: [a * 0.65, 0, b * 0.33], seg: 10 });
  const lehe = (cols) => canvasTex(256, 128, (g2, w, h) => { for (let x = -h; x < w + h; x += 14) { g2.fillStyle = cols[Math.abs(Math.round(x / 14)) % cols.length]; g2.beginPath(); g2.moveTo(x, 0); g2.lineTo(x + 14, 0); g2.lineTo(x + 14 + h * 0.6, h); g2.lineTo(x + h * 0.6, h); g2.fill(); } }, { repeat: [2, 1] });
  const safaReds = new THREE.MeshStandardMaterial({ map: lehe([RED, '#D9455A', '#E8C26A', RED]), roughness: 0.85 });
  const safaGold = new THREE.MeshStandardMaterial({ map: lehe(['#F3D98B', '#E8C26A', '#FFF1C9']), roughness: 0.85 });
  const safas = [];
  for (const [x, z, m, st] of [[-0.45, -0.1, safaReds, 1], [-0.05, 0.15, safaReds, 1], [-0.25, -0.05, safaReds, 2], [0.35, -0.05, safaGold, 1]]) {
    const sf = group(tb, { p: [x, 0.94 + (st - 1) * 0.3, z] });
    sphere(0.22, m, sf, { p: [0, 0.1, 0], s: [1, 0.6, 1.08] });
    for (let i = 0; i < 3; i++) torus(0.18 - i * 0.015, 0.05, m, sf, { p: [0, 0.05 + i * 0.05, 0.01 * i], r: [Math.PI / 2 - 0.2 + i * 0.1, 0, 0], seg: 22, ts: 6 });
    sphere(0.035, gold(), sf, { p: [0, 0.16, 0.2], seg: 8 });
    safas.push(sf);
  }
  const pb = group(tb, { p: [0.45, 0.94, 0.25] });
  lathe([[0, 0], [0.1, 0], [0.22, 0.08], [0.25, 0.12]], brass(), pb, { seg: 20 });
  flowerCluster(pb, [0, 0.1, 0], { r: 0.2, n: 26, colors: ['#F4A3BC', '#E98AA6', RED], size: [0.035, 0.05], dome: 0.15 });
  hot(tb, () => { sfx.pop(); safas.forEach((s2, i) => gsap.fromTo(s2.position, { y: s2.position.y + 0.35 }, { y: s2.position.y, duration: 0.9, delay: i * 0.08, ease: 'bounce.out' })); }, false);

  // ghodi
  const horse = ghodi(root, [0.6, 0, -0.8], D);
  hot(horse, () => {
    sfx.drum(3);
    const nk = horse.userData.neck;
    gsap.timeline().to(nk.rotation, { z: -0.22, duration: 0.25, ease: 'power2.out' }).to(nk.rotation, { z: 0.06, duration: 0.3 }).to(nk.rotation, { z: -0.15, duration: 0.25 }).to(nk.rotation, { z: 0, duration: 0.7, ease: 'elastic.out(1,0.4)' });
    gsap.fromTo(horse.userData.tail.rotation, { x: 0.6 }, { x: 0, duration: 1.5, ease: 'elastic.out(1,0.25)' });
  });
  petalScatter(root, { area: [0.5, 3.5, -4.8, -2.2], n: 30, colors: ['#F4A3BC', C.jasmine] });
  petalScatter(root, { area: [2.0, 5.0, -3.5, -1.0], n: 30, colors: ['#F4A3BC', C.jasmine] });

  // flower rangoli, pots, lanterns, diyas, board
  decal(root, rangoliTex(['#E98AA6', '#FFF6F0', '#F3C64B', '#F4A3BC', '#FFF6F0', '#E8A24A']), [3.6, 3.6], [1.5, 0, 2.7], D);
  const rf = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; rf.push({ p: [1.5 + Math.cos(a) * 1.75, 0.04, 2.7 + Math.sin(a) * 1.75], s: [0.07, 0.04, 0.07], c: i % 2 ? '#E98AA6' : '#FFF6F0' }); }
  instanced(blob, flowerMat(), rf, root);
  for (const [x, z] of [[-5.3, 3.6], [1.2, 5.3], [5.3, -0.4], [-1.0, -5.2]]) pottedBush(root, [x, 0, z], { pot: brass(), flowers: ROSES, r: 0.45 });
  lantern(root, [-4.9, 0, 4.9], 1.1);
  lantern(root, [5.1, 0, 1.8], 1.1);
  for (let i = 0; i < 11; i++) { diya(root, [-5.5 + i * 1.05, 0, 5.75], 1); diya(root, [5.75, 0, -5.3 + i * 1.05], 1); }
  welcomeBoard(root, [-2.7, 0, 3.6], D + 0.15, boardTex('Nikasi', null, '16th January 2027 · 4 P.M.', ev.accent), { s: 1.1 });

  return {
    look: { hemiSky: '#fff1ea', sunI: 2.8, petals: ['#F4A3BC', '#FFF6F0', C.marigold] },
    update(t) {
      horse.userData.tail.rotation.z = Math.sin(t * 1.4) * 0.1;
      curtains.rotation.x += (Math.sin(t * 0.9) * 0.02 - curtains.rotation.x) * 0.02;
    },
  };
}
