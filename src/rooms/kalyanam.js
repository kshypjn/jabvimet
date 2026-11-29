// Kalyanam Kondattam — Food Court (follows the reference). Garden lawn with a Kerala-style wooden pavilion
// under a terracotta tiled roof hung with jasmine & rose strands, brass kuthu vilakku lamps, banana plants,
// flower pookalam, Jasmine Gajra counter, Lungi & Veshti counter, cane lounge, carved door, jaali windows.
import * as THREE from 'three';
import gsap from 'gsap';
import { C, mat, brass, gold, box, cyl, sphere, torus, cone, lathe, tube, group, mesh, canvasTex, instanced, flowerCluster, flowerMat, bananaPlant, swag, strand, tallLamp, welcomeBoard, rr, rnd, pick } from '../lib.js';
import { buildShell, wallTex, floorTex, decal, archPanel, S } from '../base.js';
import { boardTex, jaaliTex, rangoliTex, fairyLights, cushion, boldText, fitFont } from './common.js';

const D = Math.PI / 4;
const blob = new THREE.IcosahedronGeometry(1, 1);
const JAS = '#FFFBEF', ROSE = '#C7414B';

function caneTex() {
  return canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#E3C48F'; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#B98F55'; g.lineWidth = 3;
    for (let i = -w; i < w * 2; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + w, w); g.stroke(); g.beginPath(); g.moveTo(i, w); g.lineTo(i + w, 0); g.stroke(); }
    g.fillStyle = 'rgba(120,80,40,0.25)'; for (let x = 0; x < w; x += 16) for (let y = 0; y < w; y += 16) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  }, { repeat: [2, 1] });
}
function signTex(l1, l2) {
  return canvasTex(1024, 400, (g, w, h) => {
    g.fillStyle = '#FFF6EC'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#C9708A'; g.lineWidth = 12; g.strokeRect(18, 18, w - 36, h - 36);
    for (const [x, y] of [[52, 52], [w - 52, 52], [52, h - 52], [w - 52, h - 52]]) { g.fillStyle = '#E98AA6'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); }
    g.textAlign = 'center';
    fitFont(g, l1, w - 150, 104, (z) => `700 ${z}px Cinzel`); boldText(g, l1, w / 2, l2 ? 185 : 235, '#4A2228', 3);
    if (l2) { fitFont(g, l2, w - 150, 104, (z) => `700 ${z}px Cinzel`); boldText(g, l2, w / 2, 320, '#4A2228', 3); }
  });
}
function stall(parent, p, ry, l1, l2) {
  const g = group(parent, { p, r: [0, ry, 0] });
  const wood = mat('#8E5A36', { rough: 0.45 }), cane = new THREE.MeshStandardMaterial({ map: caneTex(), roughness: 0.8 });
  box(2.4, 0.95, 0.9, [wood, wood, wood, wood, cane, wood], g, { p: [0, 0.48, 0], radius: 0.0 });
  box(2.5, 0.08, 1.0, wood, g, { p: [0, 0.98, 0], radius: 0.02 });
  for (const x of [-1.15, 1.15]) box(0.1, 2.0, 0.1, wood, g, { p: [x, 2.0, -0.3] });
  // sloped canopy with a scalloped cream valance
  box(2.6, 0.06, 1.2, wood, g, { p: [0, 3.0, 0.0], r: [0.28, 0, 0] });
  const val = new THREE.Shape(); val.moveTo(-1.3, 0); for (let i = 0; i < 10; i++) { const x = -1.3 + i * 0.26; val.quadraticCurveTo(x + 0.13, -0.28, x + 0.26, 0); } val.lineTo(1.3, 0.12); val.lineTo(-1.3, 0.12);
  mesh(new THREE.ShapeGeometry(val, 6), mat('#FFF3DF', { side: THREE.DoubleSide }), g, { p: [0, 2.78, 0.6], cast: false });
  // sign
  const sg = group(g, { p: [0, 3.45, -0.05], r: [-0.15, 0, 0] });
  box(2.1, 0.86, 0.06, wood, sg);
  mesh(new THREE.PlaneGeometry(2.0, 0.78), new THREE.MeshStandardMaterial({ map: signTex(l1, l2), roughness: 0.9 }), sg, { p: [0, 0, 0.035], cast: false });
  for (const x of [-1.15, 1.15]) strand(g, [x, 2.95, 0.55], 1.6, { colors: [JAS, JAS, JAS, ROSE], size: 0.045, spacing: 0.06 });
  return g;
}

export default function build(api) {
  const { root, ev, hot, burst, sfx } = api;
  buildShell(root, {
    floorMat: new THREE.MeshStandardMaterial({ map: floorTex('grass', '#93B377', '#86A86B'), roughness: 0.95 }),
    wallTexBack: wallTex({ top: '#FCEEE4', dado: '#F7DED3', band: '#D9A752', dadoH: 0.22 }),
    exterior: '#EFD3D0', porch: false, slabColor: '#E8D8C4',
    ground: { base: '#F6E4E4', stone: '#EFD8D8' },
  });

  // walls: jasmine + rose swags, windows, door with fairy lights
  for (let i = 0; i < 4; i++) {
    swag(root, [-S + 0.1 + i * 3, 5.9, -S + 0.18], [-S + 0.1 + (i + 1) * 3, 5.9, -S + 0.18], 0.75, { colors: [JAS, JAS, C.marigold, JAS, ROSE], size: 0.07 });
    swag(root, [-S + 0.18, 5.9, -S + 0.1 + i * 3], [-S + 0.18, 5.9, -S + 0.1 + (i + 1) * 3], 0.75, { colors: [JAS, JAS, C.marigold, JAS, ROSE], size: 0.07 });
  }
  for (let i = 0; i <= 4; i++) for (const [x, z] of [[-S + 0.1 + i * 3, -S + 0.22], [-S + 0.22, -S + 0.1 + i * 3]]) strand(root, [x, 5.9, z], 0.9, { colors: [JAS, JAS, ROSE], size: 0.04, spacing: 0.06 });
  const jl = jaaliTex('#FFF7F2', '#E2BC63');
  for (const z of [-2.6, 0.0]) archPanel(root, { w: 1.5, h: 2.6, p: [-S, 1.5, z], ry: Math.PI / 2, fill: '#FFF7F2', fillMap: jl });
  const dg = group(root, { p: [4.1, 0, -S] });
  const fr = mat('#7A4A2E', { rough: 0.45 });
  box(0.26, 3.6, 0.26, fr, dg, { p: [-1.0, 1.8, 0.13] }); box(0.26, 3.6, 0.26, fr, dg, { p: [1.0, 1.8, 0.13] });
  box(2.3, 0.3, 0.3, fr, dg, { p: [0, 3.65, 0.15] });
  for (const x of [-0.45, 0.45]) { const lf = box(0.88, 3.4, 0.08, mat('#8E5A36', { rough: 0.45 }), dg, { p: [x, 1.7, 0.08] }); for (let k = 0; k < 3; k++) box(0.62, 0.9, 0.03, mat('#A06B44'), lf, { p: [0, -1.05 + k * 1.05, 0.05], radius: 0.02 }); }
  fairyLights(dg, [-1.15, 3.85, 0.3], [1.15, 3.85, 0.3], -0.25, { n: 12 });
  fairyLights(dg, [-1.15, 0.2, 0.3], [-1.15, 3.8, 0.3], 0.0001, { n: 14 });
  fairyLights(dg, [1.15, 0.2, 0.3], [1.15, 3.8, 0.3], 0.0001, { n: 14 });

  // ---------- Kerala pavilion ----------
  const pv = group(root, { p: [-2.5, 0, -2.5], r: [0, D, 0], s: 1.2 });
  const teak = mat('#7A4A2E', { rough: 0.45 });
  const P = 1.55, H = 3.0;
  const strandsG = group(pv);
  for (const [x, z] of [[-P, -P], [P, -P], [-P, P], [P, P]]) {
    box(0.55, 0.35, 0.55, mat('#D8CFC2', { rough: 0.9 }), pv, { p: [x, 0.18, z] });
    lathe([[0.2, 0.35], [0.2, 0.5], [0.14, 0.62], [0.13, H - 0.3], [0.18, H - 0.2], [0.2, H]], teak, pv, { p: [x, 0, z], seg: 12 });
  }
  for (const [a, b] of [[[-P, H + 0.08, -P], [P, H + 0.08, -P]], [[-P, H + 0.08, P], [P, H + 0.08, P]], [[-P, H + 0.08, -P], [-P, H + 0.08, P]], [[P, H + 0.08, -P], [P, H + 0.08, P]]]) {
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    box(a[0] === b[0] ? 0.2 : len + 0.2, 0.22, a[0] === b[0] ? len + 0.2 : 0.2, teak, pv, { p: [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2] });
  }
  // terracotta hip roof (two tiers)
  const tile = canvasTex(512, 512, (g, w) => {
    g.fillStyle = '#B5583A'; g.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 24) { g.fillStyle = (y / 24) % 2 ? '#C86A47' : '#A94E33'; g.fillRect(0, y, w, 14); for (let x = (y / 24) % 2 ? 0 : 12; x < w; x += 24) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, y, 2, 24); } }
  }, { repeat: [4, 4] });
  const roofM = new THREE.MeshStandardMaterial({ map: tile, roughness: 0.75, side: THREE.DoubleSide });
  const r1 = new THREE.ConeGeometry(2.95, 1.1, 4, 1, true); r1.rotateY(Math.PI / 4);
  mesh(r1, roofM, pv, { p: [0, H + 0.72, 0] });
  const r2 = new THREE.ConeGeometry(1.85, 1.0, 4, 1, true); r2.rotateY(Math.PI / 4);
  mesh(r2, roofM, pv, { p: [0, H + 1.55, 0] });
  box(2.8, 0.06, 2.8, teak, pv, { p: [0, H + 0.2, 0] });
  for (const [x, z] of [[0, 0]]) lathe([[0.12, 0], [0.16, 0.12], [0.08, 0.3], [0.12, 0.42], [0.04, 0.55], [0, 0.7]], gold(), pv, { p: [x, H + 1.98, z], seg: 14 });
  // jasmine strands: swags along the eaves + dense hanging curtains
  const eave = H + 0.18;
  for (const side of [0, 1, 2, 3]) {
    const pts = [[-P - 0.15, -P - 0.15], [P + 0.15, -P - 0.15], [P + 0.15, P + 0.15], [-P - 0.15, P + 0.15]];
    const a = pts[side], b = pts[(side + 1) % 4];
    for (let k = 0; k < 3; k++) {
      const A = [a[0] + (b[0] - a[0]) * k / 3, eave, a[1] + (b[1] - a[1]) * k / 3], B = [a[0] + (b[0] - a[0]) * (k + 1) / 3, eave, a[1] + (b[1] - a[1]) * (k + 1) / 3];
      swag(pv, A, B, 0.42, { colors: [JAS, JAS, JAS, ROSE], size: 0.065, spacing: 0.07 });
    }
    for (let k = 0; k <= 10; k++) {
      const t = k / 10, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
      const nearPost = t < 0.18 || t > 0.82;
      strand(strandsG, [x, eave, z], nearPost ? rr(2.0, 2.6) : rr(0.5, 1.0), { colors: [JAS, JAS, JAS, JAS, ROSE], size: 0.045, spacing: 0.065 });
    }
  }
  hot(pv, () => { sfx.chime(); gsap.fromTo(strandsG.rotation, { x: 0.05, z: 0.04 }, { x: 0, z: 0, duration: 2.6, ease: 'elastic.out(1, 0.2)' }); burst(new THREE.Vector3(-2.3, 3.2, -2.3), [JAS, '#FFFFFF', ROSE, C.marigold], 46, 1); });
  // pavilion lamps
  const lamps = [];
  for (const sx of [-1, 1]) {
    const l = group(pv, { p: [sx * 1.55, 0, P + 0.75] });
    lathe([[0.32, 0], [0.32, 0.2], [0.22, 0.25]], mat('#D8CFC2'), l, { seg: 16 });
    tallLamp(l, [0, 0.25, 0], { h: 1.5 });
    lamps.push(l);
  }

  // more lamps scattered on the lawn, banana plants in brass pots
  for (const [x, z] of [[-0.8, 2.2], [2.6, -0.6], [-4.6, 3.8], [1.6, 4.8], [-1.7, 5.2]]) lamps.push(tallLamp(root, [x, 0, z], { h: 1.35 }));
  lamps.forEach((l, i) => hot(l, () => { sfx.chime(); l.traverse((o) => { if (o.isSprite && o.userData.base) gsap.fromTo(o.userData, { boost: 2.2 }, { boost: 1, duration: 2.2, ease: 'power2.out' }); }); }, i === 2));
  for (const [x, z] of [[-5.1, -5.1], [-5.0, -1.3], [-1.3, -5.0], [5.1, -2.0], [5.2, 1.4]]) bananaPlant(root, [x, 0, z], { h: 3.2, potColor: brass() });

  // flower pookalam
  const pk = decal(root, rangoliTex(['#FFF6F0', '#F3AE45', '#E8503A', '#F6D365', '#FFF6F0', '#C7414B', '#F3AE45']), [2.8, 2.8], [0.9, 0, 0.9], D);
  const ring = []; for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; ring.push({ p: [0.9 + Math.cos(a) * 1.4, 0.04, 0.9 + Math.sin(a) * 1.4], s: [0.07, 0.04, 0.07], c: i % 3 ? JAS : C.marigold }); }
  instanced(blob, flowerMat(), ring, root);
  hot(pk, (pt) => { sfx.chime(); burst(pt.clone().setY(0.2), [JAS, C.marigold, '#E8503A', '#F6D365'], 50, 0.9); }, [0.9, 0.6, 0.9]);

  // ---------- Jasmine Gajra counter ----------
  const gj = stall(root, [-4.6, 0, 0.9], Math.PI / 2, 'Jasmine', 'Gajra Counter');
  const baskets = [];
  for (const x of [-0.55, 0.15]) {
    const b = group(gj, { p: [x, 1.02, 0.05] });
    lathe([[0, 0], [0.22, 0], [0.3, 0.16], [0.32, 0.2]], new THREE.MeshStandardMaterial({ map: caneTex(), roughness: 0.8 }), b, { seg: 20 });
    flowerCluster(b, [0, 0.2, 0], { r: 0.28, n: 46, colors: [JAS, '#FFFFFF', '#F7F0DC'], size: [0.04, 0.06], dome: 0.4 });
    baskets.push(b);
  }
  const mir = group(gj, { p: [0.8, 1.02, -0.05] });
  cyl(0.12, 0.14, 0.04, gold(), mir, { seg: 16 });
  cyl(0.015, 0.015, 0.35, gold(), mir, { p: [0, 0.2, 0], seg: 6 });
  torus(0.2, 0.025, gold(), mir, { p: [0, 0.58, 0], seg: 24 });
  mesh(new THREE.CircleGeometry(0.19, 24), mat('#DCEBF2', { metal: 0.9, rough: 0.05 }), mir, { p: [0, 0.58, 0.01], cast: false });
  hot(gj, () => { sfx.pop(); baskets.forEach((b, i) => gsap.fromTo(b.position, { y: 1.3 }, { y: 1.02, duration: 0.8, delay: i * 0.1, ease: 'bounce.out' })); burst(new THREE.Vector3(-4.6, 1.6, 0.9), [JAS, '#FFFFFF'], 30, 0.8); });

  // ---------- Lungi & Veshti counter ----------
  const vs = stall(root, [1.6, 0, -4.9], 0, 'Lungi & Veshti', 'Counter');
  const plaid = (a, b2) => canvasTex(64, 64, (g, w) => { g.fillStyle = a; g.fillRect(0, 0, w, w); g.fillStyle = b2; g.globalAlpha = 0.6; for (let i = 0; i < w; i += 16) { g.fillRect(i, 0, 6, w); g.fillRect(0, i, w, 6); } });
  const veshti = canvasTex(64, 64, (g, w) => { g.fillStyle = '#FFFBF2'; g.fillRect(0, 0, w, w); g.fillStyle = '#D9A752'; g.fillRect(0, w - 12, w, 6); });
  const stacks = [];
  for (const [x, m] of [[-0.75, new THREE.MeshStandardMaterial({ map: veshti })], [-0.15, new THREE.MeshStandardMaterial({ map: plaid('#3F5E8C', '#C7414B') })], [0.4, new THREE.MeshStandardMaterial({ map: plaid('#2F6B5A', '#E2BC63') })]]) {
    const sg = group(vs, { p: [x, 1.02, 0.05] });
    for (let k = 0; k < 5; k++) box(0.5, 0.07, 0.38, m, sg, { p: [0, 0.04 + k * 0.075, 0], r: [0, rr(-0.05, 0.05), 0], radius: 0.015 });
    stacks.push(sg);
  }
  const hanger = group(vs, { p: [1.6, 0, 0.3] });
  cyl(0.02, 0.02, 1.8, mat('#6E4A34'), hanger, { p: [0, 0.9, 0], seg: 8 });
  for (const a of [0, 2.1, 4.2]) cyl(0.015, 0.015, 0.4, mat('#6E4A34'), hanger, { p: [Math.cos(a) * 0.15, 0.1, Math.sin(a) * 0.15], r: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9], seg: 6 });
  box(0.5, 0.03, 0.03, mat('#6E4A34'), hanger, { p: [0, 1.75, 0] });
  const cloth = new THREE.PlaneGeometry(0.46, 1.3, 1, 10); const cp = cloth.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin((cp.getY(i) + 0.65) * 3) * 0.04); cloth.computeVertexNormals();
  const drape = mesh(cloth, new THREE.MeshStandardMaterial({ map: canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#FFFBF2'; g.fillRect(0, 0, w, h); g.fillStyle = '#D9A752'; g.fillRect(0, h - 16, w, 7); g.fillRect(w - 10, 0, 5, h); }), side: THREE.DoubleSide, roughness: 0.85 }), hanger, { p: [0, 1.1, 0.03] });
  hot(vs, () => { sfx.pop(); stacks.forEach((s2, i) => gsap.fromTo(s2.position, { y: 1.3 }, { y: 1.02, duration: 0.8, delay: i * 0.08, ease: 'bounce.out' })); gsap.fromTo(drape.rotation, { x: 0.5 }, { x: 0, duration: 1.8, ease: 'elastic.out(1, 0.25)' }); });

  // ---------- cane lounge ----------
  const lg = group(root, { p: [-3.4, 0, 3.3], r: [0, D, 0] });
  const lw = mat('#8E5A36', { rough: 0.45 }), caneM = new THREE.MeshStandardMaterial({ map: caneTex(), roughness: 0.8 });
  box(2.0, 0.35, 0.8, lw, lg, { p: [0, 0.3, 0] });
  box(2.0, 0.6, 0.08, caneM, lg, { p: [0, 0.75, -0.36] });
  for (const x of [-0.98, 0.98]) box(0.08, 0.35, 0.8, caneM, lg, { p: [x, 0.62, 0] });
  box(1.84, 0.18, 0.66, mat('#FFF6EA', { rough: 0.8 }), lg, { p: [0, 0.55, 0.02], radius: 0.06 });
  cushion(lg, [-0.4, 0.86, -0.22], { w: 0.45, h: 0.42, d: 0.14, m: mat('#9E2F3E'), r: [-0.2, 0, 0.12] });
  cushion(lg, [0.2, 0.86, -0.22], { w: 0.45, h: 0.42, d: 0.14, m: mat('#9E2F3E'), r: [-0.2, 0, -0.1] });
  const ch = group(lg, { p: [1.4, 0, 1.1], r: [0, -0.9, 0] });
  box(0.75, 0.35, 0.7, lw, ch, { p: [0, 0.3, 0] }); box(0.75, 0.55, 0.07, caneM, ch, { p: [0, 0.72, -0.32] }); box(0.66, 0.16, 0.6, mat('#FFF6EA'), ch, { p: [0, 0.54, 0.02], radius: 0.05 });
  const ct = group(lg, { p: [0.1, 0, 1.0] });
  box(1.0, 0.07, 0.6, lw, ct, { p: [0, 0.48, 0], radius: 0.02 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.06, 0.46, 0.06, lw, ct, { p: [a * 0.44, 0.23, b * 0.25] });
  const bw = group(ct, { p: [0, 0.52, 0] }); lathe([[0, 0], [0.12, 0], [0.2, 0.1], [0.22, 0.12]], brass(), bw, { seg: 20 });
  flowerCluster(bw, [0, 0.12, 0], { r: 0.18, n: 22, colors: [JAS, C.marigold, '#F6D365'], size: [0.04, 0.06], dome: 0.2 });
  for (const [x, z] of [[1.3, 2.0], [0.4, 2.15]]) { const pf = group(lg, { p: [x, 0, z] }); cyl(0.3, 0.32, 0.4, caneM, pf, { p: [0, 0.2, 0], seg: 20 }); sphere(0.3, mat('#E8CB98'), pf, { p: [0, 0.4, 0], s: [1, 0.25, 1] }); }

  const wb = welcomeBoard(root, [3.3, 0, 3.2], D - 0.15, boardTex('Kalyanam', 'Kondattam', '17th January 2027 · 12 Noon', ev.accent), { s: 1.15 });
  void wb;
  const pot = group(root, { p: [4.6, 0, 4.0] });
  lathe([[0, 0], [0.2, 0], [0.3, 0.2], [0.28, 0.4], [0.2, 0.5], [0.24, 0.55]], mat('#C98252', { metal: 0.6, rough: 0.35 }), pot, { seg: 20 });
  flowerCluster(pot, [0, 0.85, 0], { r: 0.4, n: 44, colors: [JAS, '#FFFFFF', '#F6D365'], size: [0.06, 0.09], leaves: 18 });

  return {
    look: { hemiSky: '#fff3e8', hemiGround: '#a9b98a', sunI: 2.8, sunPos: [7, 17, 8], petals: [JAS, C.marigold, '#FFFFFF'] },
    update(t) { strandsG.rotation.z += (Math.sin(t * 0.8) * 0.008 - strandsG.rotation.z) * 0.03; },
  };
}
