// Vinayak Poojan & Vivala — Rajasthani Nivas (follows the reference). Garden setting with lit trees,
// a flower canopy wrapped in white & red blooms with jasmine curtains and cream drapes, cream-and-gold Ganpati
// on a flower bed with brass lamps and banana plants, white gaddis & bolsters around a puja chowki,
// gift-hamper tables, brass urlis of petals, brass vases, glass lanterns.
import * as THREE from 'three';
import gsap from 'gsap';
import { C, mat, brass, gold, box, cyl, sphere, torus, cone, lathe, tube, group, mesh, canvasTex, instanced, flowerCluster, flowerMat, leafSpray, bananaPlant, strand, beadsAlong, tallLamp, diya, kalash, flame, glow, rr, rnd, pick } from '../lib.js';
import { buildShell, floorTex, decal, S } from '../base.js';
import { hangingBell, lantern, cushion } from './common.js';

const D = Math.PI / 4;
const blob = new THREE.IcosahedronGeometry(1, 1);
const WHITES = ['#FFFBEF', '#FFF4DC', '#FFFFFF', '#F9EBC8'];
const REDS = ['#C7243A', '#B51F33'];

function gardenWall() {
  return canvasTex(1024, 544, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3E5A2E'); gr.addColorStop(1, '#2E4A26');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { g.fillStyle = pick(['#5E8A42', '#6E9A4E', '#4A7436', '#7FA85A', '#8DB062']); g.globalAlpha = 0.45; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 14 + Math.random() * 22, 8 + Math.random() * 12, Math.random() * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    for (let i = 0; i < 160; i++) { const x = Math.random() * w, y = Math.random() * h * 0.8; const gl = g.createRadialGradient(x, y, 0, x, y, 7); gl.addColorStop(0, 'rgba(255,236,170,0.95)'); gl.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = gl; g.fillRect(x - 7, y - 7, 14, 14); }
  });
}
function rugTex() {
  return canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = '#E8CFA0'; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#C9A36A'; g.lineWidth = 3;
    for (let i = 0; i < w; i += 32) for (let j = 0; j < w; j += 32) { g.beginPath(); g.arc(i + 16, j + 16, 9, 0, 7); g.stroke(); }
    g.fillStyle = '#D9B47A'; g.fillRect(0, 0, w, 60); g.fillRect(0, w - 60, w, 60); g.fillRect(0, 0, 60, w); g.fillRect(w - 60, 0, 60, w);
    g.strokeStyle = '#B98F55'; g.lineWidth = 4; g.strokeRect(70, 70, w - 140, w - 140);
  });
}
function floralBeam(parent, a, b, { r = 0.28, n = 120 } = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), items = [], lv = [];
  for (let i = 0; i < n; i++) {
    const p = A.clone().lerp(B, rnd()), ang = rnd() * Math.PI * 2, rad = r * (0.55 + rnd() * 0.5);
    const off = Math.abs(B.x - A.x) < 0.01 ? new THREE.Vector3(Math.cos(ang) * rad, Math.sin(ang) * rad, 0) : new THREE.Vector3(0, Math.sin(ang) * rad, Math.cos(ang) * rad);
    p.add(off); items.push({ p: [p.x, p.y, p.z], s: rr(0.09, 0.15), c: rnd() < 0.18 ? pick(REDS) : pick(WHITES) });
  }
  for (let i = 0; i < n * 0.35; i++) { const p = A.clone().lerp(B, rnd()); lv.push({ p: [p.x + rr(-r, r), p.y + rr(-r, r * 0.4), p.z + rr(-r, r)], s: rr(0.06, 0.1), c: pick(['#6E9E5E', '#7FAE6E']) }); }
  instanced(blob, flowerMat(), items, parent, { cast: true });
  instanced(blob, flowerMat(), lv, parent);
}
function floralPost(parent, x, z, h) {
  cyl(0.13, 0.13, h, mat('#F6EAD3'), parent, { p: [x, h / 2, z], seg: 12 });
  const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60; pts.push(new THREE.Vector3(x + Math.cos(t * 30) * 0.16, t * h, z + Math.sin(t * 30) * 0.16)); }
  beadsAlong(parent, new THREE.CatmullRomCurve3(pts), { colors: ['#FFFBEF', '#FFFBEF', '#FFF4DC', '#FFFBEF', '#FFFBEF', '#C7243A'], size: 0.09, spacing: 0.07 });
}
function pleated(w, h, folds, color) {
  const geo = new THREE.PlaneGeometry(w, h, folds * 4, 1); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w) * Math.PI * 2 * folds) * 0.06);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.75, transparent: true, opacity: 0.92 }));
}
function tree(parent, p, s = 1) {
  const g = group(parent, { p, s });
  tube([[0, 0, 0], [0.1, 1.5, 0], [-0.1, 2.8, 0.1], [0, 3.6, 0]], 0.22, mat('#6B4A36', { rough: 0.95 }), g, { seg: 12 });
  const lv = []; for (let i = 0; i < 90; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 2.3; const sc = rr(0.35, 0.65); lv.push({ p: [Math.cos(a) * r, 4.3 + rnd() * 1.0 - r * 0.15, Math.sin(a) * r], s: [sc * 1.2, sc * 0.7, sc * 1.2], r: [0, rnd() * 6, 0], c: pick(['#5E8A42', '#6E9A4E', '#7FA85A', '#4A7436']) }); }
  instanced(blob, mat('#ffffff', { rough: 0.9, flat: true }), lv, g, { cast: true });
  const fl = []; for (let i = 0; i < 90; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 2.3; fl.push({ p: [Math.cos(a) * r, 4.0 + rnd() * 0.9, Math.sin(a) * r], s: 0.035 }); }
  instanced(new THREE.SphereGeometry(1, 6, 4), mat('#FFE6A8', { emissive: '#FFD27A', ei: 2 }), fl, g);
  for (let i = 0; i < 8; i++) glow(g, fl[i * 10].p, 0.9, '#FFD27A', 0.3);
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4, x = Math.cos(a) * 1.4, z = Math.sin(a) * 1.4; cyl(0.006, 0.006, 0.6, mat('#C9A65A'), g, { p: [x, 3.75, z], seg: 4, cast: false }); lantern(g, [x, 2.85, z], 0.5); }
  return g;
}

export default function build(api) {
  const { root, ev, hot, burst, sfx } = api;
  const gw = gardenWall();
  buildShell(root, {
    floorMat: new THREE.MeshStandardMaterial({ map: floorTex('grass', '#88A55E', '#7C9954'), roughness: 0.95 }),
    wallTexBack: gw, exterior: '#4A5E3A', porch: false, slabColor: '#6B4A36', mould: '#3E5A2E',
    ground: { base: '#F6E8E4', stone: '#EEDAD6' },
  });

  // trees with fairy lights + white-flower hedges along the walls
  tree(root, [-4.9, 0, 1.0], 0.85);
  tree(root, [1.0, 0, -4.9], 0.85);
  tree(root, [-4.9, 0, -4.9], 0.7);
  for (let i = 0; i < 8; i++) {
    flowerCluster(root, [-S + 0.4, 0.3, -5 + i * 1.45], { r: 0.55, n: 22, colors: WHITES, size: [0.06, 0.09], dome: 0.5, leaves: 14, leafColor: '#5E8A42' });
    flowerCluster(root, [-5 + i * 1.45, 0.3, -S + 0.4], { r: 0.55, n: 22, colors: WHITES, size: [0.06, 0.09], dome: 0.5, leaves: 14, leafColor: '#5E8A42' });
  }

  // ---------- flower canopy (back corner) ----------
  const cn = group(root, { p: [-2.5, 0, -2.5], r: [0, D, 0], s: 1.22 });
  const W = 2.2, Dp = 1.6, H = 4.9;
  for (const [x, z] of [[-W, -Dp], [W, -Dp], [-W, Dp], [W, Dp]]) floralPost(cn, x, z, H);
  floralBeam(cn, [-W - 0.2, H, Dp], [W + 0.2, H, Dp], { r: 0.2, n: 110 });
  floralBeam(cn, [-W - 0.2, H, -Dp], [W + 0.2, H, -Dp], { n: 110 });
  floralBeam(cn, [-W, H, -Dp - 0.2], [-W, H, Dp + 0.2], { n: 110 });
  floralBeam(cn, [W, H, -Dp - 0.2], [W, H, Dp + 0.2], { n: 110 });
  // jasmine curtain across the front, red rose at each tip
  const curtain = group(cn);
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = sx * (W - 0.1 - i * 0.12), len = 1.6 - i * 0.3;
    strand(curtain, [x, H - 0.15, Dp + 0.05], len, { colors: WHITES, size: 0.045, spacing: 0.06 });
    sphere(0.06, mat(REDS[i % 2]), curtain, { p: [x, H - 0.2 - len, Dp + 0.05], seg: 8 });
  }
  // cream drapes tied back at the front posts
  const back = pleated(2 * W, H, 10, '#FFF1DC'); back.position.set(0, H / 2, -Dp - 0.05); cn.add(back);
  // altar: white-clothed platform with a flower bed
  box(3.2, 0.6, 1.4, mat('#FFFBF2', { rough: 0.85 }), cn, { p: [0, 0.3, -0.6], radius: 0.04 });
  box(3.25, 0.06, 1.45, gold(), cn, { p: [0, 0.6, -0.6] });
  for (let i = 0; i < 4; i++) flowerCluster(cn, [-1.1 + i * 0.73, 0.68, -0.25], { r: 0.28, n: 26, colors: i % 2 ? WHITES.concat(['#F6D365']) : WHITES.concat(REDS), size: [0.07, 0.1], dome: 0.3, leaves: 8 });
  const gan = ganesha(cn, [0, 0.66, -0.75]);
  hot(gan, (p) => { sfx.chime(); burst(p, ['#FFFBEF', '#C7243A', '#F6D365', '#FFFFFF'], 46, 1.1); gsap.fromTo(gan.scale, { x: 1.06, y: 0.95, z: 1.06 }, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'elastic.out(1, 0.35)' }); });
  const lamps = [tallLamp(cn, [-1.35, 0.63, -0.5], { h: 1.6, s: 0.95 }), tallLamp(cn, [1.35, 0.63, -0.5], { h: 1.6, s: 0.95 })];
  for (const x of [-2.6, 2.6]) lamps.push(tallLamp(cn, [x, 0, 1.2], { h: 0.9, s: 0.9 }));
  lamps.forEach((l, k) => hot(l, () => { sfx.chime(); l.traverse((o) => { if (o.isSprite && o.userData.base) gsap.fromTo(o.userData, { boost: 2.2 }, { boost: 1, duration: 2.2, ease: 'power2.out' }); }); }, k === 0));
  for (const sx of [-1, 1]) bananaPlant(cn, [sx * 1.75, 0, -1.0], { h: 2.8, potColor: brass() });
  const bell = hangingBell(cn, [W + 0.35, H - 0.2, Dp + 0.2], { len: 1.4 });
  hot(bell, () => { sfx.bell(); gsap.fromTo(bell.rotation, { x: 0.45 }, { x: 0, duration: 2.4, ease: 'elastic.out(1.2, 0.2)' }); });
  const canL = new THREE.PointLight('#FFC98A', 10, 8, 1.6); canL.position.set(0, 2.4, 1.0); cn.add(canL);

  // ---------- seating: rug, gaddis & bolsters around the puja chowki ----------
  const ctr = [1.0, 1.0];
  decal(root, rugTex(), [5.4, 5.4], [ctr[0], 0, ctr[1]]);
  const gaddi = mat('#FFF8EA', { rough: 0.85 });
  const bolsters = [];
  const sideSpots = [[-1, 0], [0, -1], [1, 0], [0, 1]];
  for (const [sx, sz] of sideSpots) {
    for (const k of [-0.9, 0.9]) {
      const x = ctr[0] + sx * 2.1 + (sz ? k : 0), z = ctr[1] + sz * 2.1 + (sx ? k : 0);
      const along = sx ? 'z' : 'x';
      box(along === 'x' ? 1.6 : 0.9, 0.16, along === 'x' ? 0.9 : 1.6, gaddi, root, { p: [x, 0.08, z], radius: 0.05 });
      const b = cyl(0.17, 0.17, 1.2, gaddi, root, { p: [x + sx * 0.25, 0.33, z + sz * 0.25], r: along === 'x' ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0], seg: 18 });
      for (const e of [-0.6, 0.6]) sphere(0.06, mat('#F1E2C2'), root, { p: [x + sx * 0.25 + (along === 'x' ? e : 0), 0.33, z + sz * 0.25 + (along === 'z' ? e : 0)], seg: 8 });
      bolsters.push(b);
    }
  }
  hot(bolsters[4], () => { sfx.pop(); bolsters.forEach((b, i) => gsap.fromTo(b.position, { y: 0.6 }, { y: 0.33, duration: 0.7, delay: i * 0.04, ease: 'bounce.out' })); }, false);
  // puja chowki with thali items
  const ch = group(root, { p: [ctr[0], 0, ctr[1]], r: [0, D, 0] });
  box(1.5, 0.08, 1.0, mat('#7A4A2E', { rough: 0.45 }), ch, { p: [0, 0.32, 0], radius: 0.02 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.08, 0.3, 0.08, mat('#7A4A2E'), ch, { p: [a * 0.66, 0.15, b * 0.42] });
  box(1.2, 0.02, 0.75, mat('#C7243A', { rough: 0.8 }), ch, { p: [0, 0.37, 0] });
  kalash(ch, [0, 0.38, -0.15], { s: 0.85 });
  const bowl = (x, z, fill) => { const b = group(ch, { p: [x, 0.38, z] }); lathe([[0, 0], [0.12, 0], [0.2, 0.08], [0.22, 0.1]], brass(), b, { seg: 20 }); fill(b); return b; };
  bowl(-0.45, 0.2, (b) => instanced(new THREE.SphereGeometry(1, 10, 8), mat('#F2A43A', { rough: 0.9 }), [[0, 0], [0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08], [0.04, 0.04]].map(([x, z], i) => ({ p: [x, 0.12 + (i > 4 ? 0.07 : 0), z], s: 0.055 })), b));
  bowl(0.45, 0.2, (b) => flowerCluster(b, [0, 0.1, 0], { r: 0.16, n: 18, colors: WHITES.concat(REDS), size: [0.035, 0.05], dome: 0.2 }));
  const thaliDiyas = [diya(ch, [-0.2, 0.38, 0.3], 1), diya(ch, [0.2, 0.38, 0.3], 1)];
  for (const [x, z, c] of [[-0.55, -0.2, '#C7243A'], [0.55, -0.2, '#F3C64B'], [0.35, -0.35, '#E86A8A']]) { cyl(0.06, 0.05, 0.08, gold(), ch, { p: [x, 0.42, z], seg: 12 }); sphere(0.05, mat(c), ch, { p: [x, 0.48, z], s: [1, 0.5, 1], seg: 10 }); }
  hot(ch, () => { sfx.bell(); burst(new THREE.Vector3(ctr[0], 0.9, ctr[1]), ['#FFFBEF', '#C7243A', '#F2A43A'], 36, 0.9); thaliDiyas.forEach((d) => d.traverse((o) => { if (o.isSprite && o.userData.base) gsap.fromTo(o.userData, { boost: 2.5 }, { boost: 1, duration: 2 }); })); });

  // ---------- gift-hamper tables ----------
  const hamper = (parent, x, z, c) => { const b = box(0.42, 0.3, 0.36, mat(c, { rough: 0.7 }), parent, { p: [x, 0.98, z], radius: 0.02 }); box(0.43, 0.31, 0.06, mat('#C7243A'), b, {}); box(0.06, 0.31, 0.37, mat('#C7243A'), b, {}); torus(0.06, 0.02, mat('#C7243A'), b, { p: [0, 0.17, 0], seg: 10 }); return b; };
  const gifts = [];
  for (const [p, ry] of [[[-4.9, 0, 3.5], Math.PI / 2], [[3.5, 0, -4.9], 0]]) {
    const t = group(root, { p, r: [0, ry, 0] });
    const w = mat('#7A4A2E', { rough: 0.45 });
    box(1.8, 0.08, 0.8, w, t, { p: [0, 0.8, 0], radius: 0.02 });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lathe([[0.05, 0], [0.07, 0.1], [0.04, 0.4], [0.06, 0.76]], w, t, { p: [a * 0.8, 0, b * 0.32], seg: 10 });
    box(1.6, 0.02, 0.86, mat('#F6E3C8'), t, { p: [0, 0.85, 0] });
    gifts.push(hamper(t, -0.5, 0, '#E8CB98'), hamper(t, -0.5, 0.0, '#F3DDB4'));
    gifts[gifts.length - 1].position.y = 1.29; gifts[gifts.length - 1].scale.setScalar(0.8);
    const bk = group(t, { p: [0.35, 0.84, 0] });
    lathe([[0, 0], [0.22, 0], [0.3, 0.22], [0.32, 0.26]], mat('#D9B47A', { rough: 0.8 }), bk, { seg: 18 });
    sphere(0.14, mat('#9A6B44'), bk, { p: [0, 0.32, 0], s: [1, 1.15, 1] });
    flowerCluster(bk, [0.15, 0.28, 0.1], { r: 0.1, n: 10, colors: REDS, size: [0.03, 0.05] });
    gifts.push(hamper(t, 0.75, 0.1, '#F3DDB4'));
    hot(t, () => { sfx.pop(); gifts.forEach((g2, i) => { const y0 = g2.position.y; gsap.fromTo(g2.position, { y: y0 + 0.3 }, { y: y0, duration: 0.8, delay: i * 0.05, ease: 'bounce.out' }); }); }, false);
  }

  // brass urlis of rose & jasmine, vases, lanterns
  for (const [x, z] of [[-3.4, 4.6], [4.6, -3.4]]) {
    const u = group(root, { p: [x, 0, z] });
    lathe([[0, 0], [0.3, 0], [0.5, 0.15], [0.6, 0.3], [0.64, 0.33]], brass(), u, { seg: 32 });
    instanced(new THREE.SphereGeometry(1, 8, 6), flowerMat(), Array.from({ length: 40 }, () => { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * 0.5; return { p: [Math.cos(a) * d, 0.3, Math.sin(a) * d], s: [0.07, 0.04, 0.07], c: rnd() < 0.5 ? pick(REDS) : pick(WHITES) }; }), u);
  }
  for (const [x, z] of [[-4.2, -0.6], [-0.6, -4.2], [-2.0, 5.3], [5.3, -2.0], [4.6, 4.6]]) {
    const v = group(root, { p: [x, 0, z] });
    lathe([[0, 0], [0.18, 0], [0.3, 0.25], [0.28, 0.45], [0.18, 0.55], [0.24, 0.6]], brass(), v, { seg: 20 });
    flowerCluster(v, [0, 0.95, 0], { r: 0.42, n: 46, colors: WHITES, size: [0.07, 0.1], leaves: 18 });
  }
  for (const [x, z, s] of [[-5.2, 4.8, 1.0], [-1.0, 5.4, 0.9], [0.3, 5.4, 0.9], [5.4, -1.0, 0.9], [5.4, 0.3, 0.9], [4.8, -5.2, 1.0], [-4.8, -2.4, 0.8]]) lantern(root, [x, 0, z], s);

  return {
    look: { hemiSky: '#FFE9C8', hemiGround: '#8C9A62', hemi: 0.95, sun: '#FFD9A0', sunI: 2.4, sunPos: [9, 12, 6], exposure: 1.05, motes: 0.55, petals: ['#FFFBEF', '#C7243A', '#F6D365'] },
    update(t) { bell.rotation.x += (Math.sin(t * 1.3) * 0.03 - bell.rotation.x) * 0.05; curtain.rotation.x = Math.sin(t * 0.9) * 0.01; },
  };
}

// cream & gold Ganpati on a red cushion with a gold prabhavali
function ganesha(parent, p) {
  const g = group(parent, { p, s: 1.35 });
  const skin = mat('#F7E7C9', { rough: 0.45, metal: 0.05 });
  const goldM = gold(), red = mat('#C7243A', { rough: 0.7 });
  box(1.2, 0.2, 0.8, red, g, { p: [0, 0.1, 0], radius: 0.08 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; sphere(0.06, goldM, g, { p: [Math.cos(a) * 0.55, 0.12, Math.sin(a) * 0.35], s: [1, 0.6, 1], seg: 8 }); }
  // prabhavali (arched gold halo frame)
  const ar = new THREE.Shape(); ar.moveTo(-0.75, 0); ar.lineTo(-0.75, 1.2); ar.quadraticCurveTo(-0.75, 2.1, 0, 2.35); ar.quadraticCurveTo(0.75, 2.1, 0.75, 1.2); ar.lineTo(0.75, 0); ar.lineTo(0.6, 0); ar.lineTo(0.6, 1.2); ar.quadraticCurveTo(0.6, 1.95, 0, 2.15); ar.quadraticCurveTo(-0.6, 1.95, -0.6, 1.2); ar.lineTo(-0.6, 0); ar.lineTo(-0.75, 0);
  mesh(new THREE.ExtrudeGeometry(ar, { depth: 0.06, bevelEnabled: false, curveSegments: 16 }), goldM, g, { p: [0, 0.2, -0.45] });
  mesh(new THREE.CircleGeometry(0.58, 32), mat('#F3D58A', { metal: 0.6, rough: 0.3 }), g, { p: [0, 1.5, -0.42], cast: false });
  const b = group(g, { p: [0, 0.2, 0] });
  sphere(0.48, skin, b, { p: [0, 0.6, 0], s: [1.05, 1, 0.9] });
  box(0.9, 0.22, 0.6, red, b, { p: [0, 0.32, 0.1], radius: 0.1 });
  const leg = new THREE.CapsuleGeometry(0.17, 0.5, 6, 12);
  mesh(leg, skin, b, { p: [-0.18, 0.28, 0.32], r: [0, 0.5, Math.PI / 2] });
  mesh(leg, skin, b, { p: [0.18, 0.24, 0.36], r: [0, -0.5, Math.PI / 2] });
  sphere(0.36, skin, b, { p: [0, 1.0, -0.03], s: [1.15, 0.9, 0.9] });
  const arm = new THREE.CapsuleGeometry(0.075, 0.42, 4, 8);
  for (const sx of [-1, 1]) {
    mesh(arm, skin, b, { p: [sx * 0.48, 0.92, 0.05], r: [0.4, 0, sx * 0.9] });
    mesh(arm, skin, b, { p: [sx * 0.42, 0.72, 0.22], r: [-1.1, 0, sx * 0.3] });
    torus(0.08, 0.02, goldM, b, { p: [sx * 0.55, 0.62, 0.38], r: [Math.PI / 2, 0, 0], seg: 12 });
  }
  sphere(0.08, mat('#FFF1C9'), b, { p: [0.45, 0.62, 0.48], s: [1, 1.2, 1] });
  flowerCluster(b, [-0.45, 0.66, 0.45], { r: 0.08, n: 10, colors: REDS, size: [0.03, 0.04] });
  sphere(0.34, skin, b, { p: [0, 1.48, 0.04] });
  const ear = new THREE.SphereGeometry(0.36, 16, 12);
  mesh(ear, skin, b, { p: [-0.42, 1.44, -0.05], r: [0, 0.35, 0.1], s: [1, 1.15, 0.2] });
  mesh(ear, skin, b, { p: [0.42, 1.44, -0.05], r: [0, -0.35, -0.1], s: [1, 1.15, 0.2] });
  tube([[0, 1.42, 0.3], [0.02, 1.22, 0.42], [0.1, 0.98, 0.48], [0.24, 0.9, 0.5], [0.32, 0.98, 0.48]], 0.085, skin, b, { seg: 24 });
  cone(0.03, 0.18, mat('#FFFDF4'), b, { p: [-0.14, 1.33, 0.32], r: [1.9, 0, 0.3], seg: 8 });
  for (const sx of [-1, 1]) sphere(0.035, mat('#2a1a1e'), b, { p: [sx * 0.12, 1.55, 0.3], seg: 8 });
  box(0.04, 0.09, 0.02, red, b, { p: [0, 1.66, 0.33] });
  lathe([[0.26, 1.7], [0.28, 1.78], [0.22, 1.9], [0.16, 2.05], [0.08, 2.2], [0.1, 2.25], [0, 2.38]], goldM, b, { seg: 24 });
  torus(0.27, 0.035, goldM, b, { p: [0, 1.73, 0.02], r: [Math.PI / 2, 0, 0], seg: 28 });
  sphere(0.04, mat('#C7243A', { metal: 0.3, rough: 0.2 }), b, { p: [0, 1.86, 0.24], seg: 8 });
  const beads = [];
  for (let i = 0; i < 46; i++) { const a = (i / 46) * Math.PI * 2; beads.push({ p: [Math.cos(a) * 0.36, 1.08 - (Math.sin(a) > 0 ? Math.sin(a) * 0.32 : 0), Math.sin(a) * 0.28 + 0.06], s: 0.05, c: i % 3 === 0 ? '#C7243A' : '#FFFBEF' }); }
  instanced(new THREE.SphereGeometry(1, 8, 6), flowerMat(), beads, b);
  return g;
}
