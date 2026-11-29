// Baraat — 10 A.M. (follows the user's reference): open lawn edged with hedges and trees, floral arch on cream
// pillars, red convertible with the groom, dancing baraatis in turbans, brass band, dhol player, royal umbrellas,
// flower urns. Dancers animate continuously; taps make the car honk, the band play and everyone jump.
import * as THREE from 'three';
import gsap from 'gsap';
import { C, mat, brass, gold, box, cyl, sphere, torus, cone, lathe, tube, group, mesh, instanced, flowerCluster, flowerMat, leafSpray, strand, welcomeBoard, rr, rnd, pick } from '../lib.js';
import { buildShell, floorTex, S } from '../base.js';
import { boardTex } from './common.js';
import { royalUmbrella } from './nikasi.js';

const D = Math.PI / 4;
const blob = new THREE.IcosahedronGeometry(1, 1);
const FLOWERS = ['#FFF6F0', '#F4A3BC', '#F9D9A8', '#FFFFFF', '#E98AA6'];
const SKIN = ['#C68B65', '#B77B57', '#D29A72'];
const TURBANS = ['#F2A43A', '#E86A8A', '#F6C65B', '#E8503A', '#D9456A', '#F28C3A'];
const JACKETS = ['#E7B25A', '#D96A8A', '#3F6E8C', '#C9A65A', '#9E4466', '#4B8B80', '#E8C27A'];

function person(parent, p, ry, { jacket, turban, kurta = '#FFF6E6', skin = pick(SKIN), uniform = false, s = 1.25 } = {}) {
  const g = group(parent, { p, r: [0, ry, 0], s });
  const body = group(g);
  const pants = mat(uniform ? '#2A2226' : '#FFF8EC', { rough: 0.8 });
  for (const x of [-0.09, 0.09]) { cyl(0.065, 0.055, 0.6, pants, body, { p: [x, 0.3, 0], seg: 8 }); box(0.1, 0.06, 0.2, mat('#5B3A2A'), body, { p: [x, 0.03, 0.04] }); }
  cyl(0.16, uniform ? 0.17 : 0.24, uniform ? 0.5 : 0.62, mat(uniform ? '#C23B47' : kurta, { rough: 0.75 }), body, { p: [0, uniform ? 0.86 : 0.82, 0], seg: 12 });
  if (!uniform) {
    cyl(0.175, 0.19, 0.36, mat(jacket, { rough: 0.7 }), body, { p: [0, 0.96, 0], seg: 12 });
    box(0.06, 0.62, 0.03, mat(pick(['#C7414B', '#E98AA6', '#F2A43A'])), body, { p: [0.07, 0.86, 0.17], r: [0, 0, 0.35] });
  } else {
    for (let i = 0; i < 4; i++) sphere(0.02, gold(), body, { p: [0, 0.72 + i * 0.1, 0.17], seg: 6 });
    box(0.36, 0.04, 0.3, gold(), body, { p: [0, 1.1, 0] });
  }
  sphere(0.12, mat(skin), body, { p: [0, 1.3, 0], seg: 14 });
  if (uniform) { cyl(0.13, 0.13, 0.14, mat('#C23B47'), body, { p: [0, 1.46, 0], seg: 14 }); box(0.2, 0.02, 0.12, mat('#2A2226'), body, { p: [0, 1.4, 0.1] }); }
  else {
    sphere(0.15, mat(turban, { rough: 0.8 }), body, { p: [0, 1.43, -0.01], s: [1, 0.7, 1.05], seg: 12 });
    torus(0.12, 0.035, mat(turban), body, { p: [0, 1.38, 0], r: [Math.PI / 2 - 0.2, 0, 0], seg: 14 });
    cone(0.02, 0.14, mat('#FFFDF4'), body, { p: [0.03, 1.58, 0.06], seg: 6 });
  }
  const arms = [];
  for (const sx of [-1, 1]) {
    const sh = group(body, { p: [sx * 0.2, 1.12, 0] });
    cyl(0.045, 0.05, 0.42, mat(uniform ? '#C23B47' : kurta), sh, { p: [0, -0.2, 0], seg: 8 });
    sphere(0.05, mat(skin), sh, { p: [0, -0.43, 0], seg: 8 });
    sh.userData.sx = sx; arms.push(sh);
  }
  g.userData = { body, arms, ph: rnd() * 6.28 };
  return g;
}

function car(parent, p, ry) {
  const g = group(parent, { p, r: [0, ry, 0] });
  const paint = new THREE.MeshPhysicalMaterial({ color: '#D3202E', roughness: 0.2, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 });
  const dark = mat('#1E1B1E', { rough: 0.5 });
  box(3.6, 0.5, 1.7, paint, g, { p: [0, 0.62, 0], radius: 0.2 });
  box(1.3, 0.25, 1.6, paint, g, { p: [1.15, 0.95, 0], r: [0, 0, -0.12], radius: 0.1 });
  box(1.1, 0.28, 1.6, paint, g, { p: [-1.2, 0.95, 0], r: [0, 0, 0.05], radius: 0.1 });
  for (const z of [-0.78, 0.78]) box(1.3, 0.2, 0.08, paint, g, { p: [-0.1, 0.98, z], radius: 0.04 });
  box(1.3, 0.08, 1.4, dark, g, { p: [-0.1, 0.88, 0] });
  for (const z of [-0.36, 0.36]) { box(0.5, 0.25, 0.48, dark, g, { p: [-0.25, 1.0, z], radius: 0.06 }); box(0.12, 0.55, 0.46, dark, g, { p: [-0.55, 1.2, z], r: [0, 0, 0.15], radius: 0.05 }); }
  box(0.06, 0.42, 1.5, new THREE.MeshStandardMaterial({ color: '#BFE3EA', transparent: true, opacity: 0.45, roughness: 0.05 }), g, { p: [0.52, 1.25, 0], r: [0, 0, -0.5], cast: false });
  box(0.06, 0.06, 1.55, dark, g, { p: [0.4, 1.45, 0], r: [0, 0, -0.5] });
  box(0.2, 0.2, 1.3, dark, g, { p: [0.62, 1.05, 0] });
  for (const x of [-1.2, 1.2]) for (const z of [-0.82, 0.82]) {
    cyl(0.4, 0.4, 0.26, dark, g, { p: [x, 0.4, z], r: [Math.PI / 2, 0, 0], seg: 24 });
    cyl(0.25, 0.25, 0.28, mat('#C9C2C8', { metal: 1, rough: 0.25 }), g, { p: [x, 0.4, z], r: [Math.PI / 2, 0, 0], seg: 10 });
  }
  for (const z of [-0.55, 0.55]) { box(0.06, 0.1, 0.36, mat('#FFFBEF', { emissive: '#FFF1C9', ei: 0.4 }), g, { p: [1.8, 0.78, z], r: [0, z > 0 ? 0.3 : -0.3, 0] }); box(0.06, 0.1, 0.4, mat('#FF6B78', { emissive: '#C23B47', ei: 0.3 }), g, { p: [-1.81, 0.82, z] }); box(0.22, 0.1, 0.1, paint, g, { p: [0.45, 1.12, z * 1.55] }); }
  box(0.1, 0.16, 1.4, dark, g, { p: [1.8, 0.5, 0] });
  // garland across the bonnet
  const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push(new THREE.Vector3(1.0 + Math.sin(t * Math.PI) * 0.7, 1.1 - Math.sin(t * Math.PI) * 0.05, -0.8 + t * 1.6)); }
  const items = pts.map((v, i) => ({ p: [v.x, v.y, v.z], s: 0.07, c: i % 3 ? C.marigold : '#FFF6F0' }));
  instanced(new THREE.SphereGeometry(1, 8, 6), flowerMat(), items, g);
  flowerCluster(g, [1.75, 0.95, 0], { r: 0.2, n: 16, colors: [C.rose, '#FFF6F0', C.marigold], size: [0.05, 0.07] });
  return g;
}

export default function build(api) {
  const { root, ev, hot, burst, sfx } = api;
  buildShell(root, {
    floorMat: new THREE.MeshStandardMaterial({ map: floorTex('grass', '#93B377', '#86A86B'), roughness: 0.95 }),
    walls: false, porch: false, slabColor: '#6B4A36',
    ground: { base: '#F6E8E4', stone: '#EEDAD6' },
  });

  // hedges + trees along the back and left edges
  const hedgeItems = [];
  for (let i = 0; i < 70; i++) { const t = rnd(); const onBack = i % 2 === 0; const x = onBack ? -S + t * 2 * S : -S + rr(0, 0.6); const z = onBack ? -S + rr(0, 0.6) : -S + t * 2 * S; const sc = rr(0.5, 0.85); hedgeItems.push({ p: [x, sc * 0.8, z], s: [sc, sc * 1.1, sc], c: pick(['#5E8A4F', '#6E9A58', '#4F7A45', '#7FAA62']) }); }
  instanced(blob, mat('#ffffff', { rough: 0.9, flat: true }), hedgeItems, root, { cast: true });
  for (const [x, z, s] of [[-4.6, -4.6, 1.2], [-1.2, -5.2, 1.0], [-5.2, -1.0, 0.95], [4.9, -4.9, 0.9], [-5.1, 3.6, 0.8]]) {
    const tg = group(root, { p: [x, 0, z], s });
    tube([[0, 0, 0], [0.1, 1.4, 0], [-0.1, 2.6, 0.05]], 0.17, mat('#6B4A36', { rough: 0.95 }), tg, { seg: 10 });
    const lv = []; for (let i = 0; i < 40; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 1.4; lv.push({ p: [Math.cos(a) * r, 3.0 + rnd() * 1.1 - r * 0.2, Math.sin(a) * r], s: rr(0.35, 0.6), c: pick(['#6E9A58', '#7FAA62', '#5E8A4F', '#8DB86E']) }); }
    instanced(blob, mat('#ffffff', { rough: 0.9, flat: true }), lv, tg, { cast: true });
  }

  // floral arch on cream pillars (back edge, right)
  const ar = group(root, { p: [2.4, 0, -4.9] });
  const cream = mat('#F6EAD3', { rough: 0.6 });
  for (const x of [-1.5, 1.5]) { box(0.55, 0.3, 0.55, cream, ar, { p: [x, 0.15, 0] }); box(0.4, 3.0, 0.4, cream, ar, { p: [x, 1.8, 0] }); box(0.55, 0.22, 0.55, cream, ar, { p: [x, 3.35, 0] }); }
  const ac = new THREE.CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => { const t = i / 20; return new THREE.Vector3(-1.6 + t * 3.2, 3.5 + Math.sin(t * Math.PI) * 0.9, 0.1); }));
  const af = [], al = [];
  for (let i = 0; i < 320; i++) { const q = ac.getPointAt(rnd()); af.push({ p: [q.x + rr(-0.2, 0.2), q.y + rr(-0.2, 0.25), q.z + rr(-0.2, 0.25)], s: rr(0.08, 0.13), c: pick(FLOWERS) }); }
  for (let i = 0; i < 120; i++) { const q = ac.getPointAt(rnd()); al.push({ p: [q.x + rr(-0.3, 0.3), q.y + rr(-0.3, 0.2), q.z + rr(-0.25, 0.1)], s: rr(0.07, 0.1), c: pick(['#6E9E5E', '#7FAE6E']) }); }
  instanced(blob, flowerMat(), af, ar, { cast: true });
  instanced(blob, flowerMat(), al, ar);
  for (const x of [-1.5, 1.5]) for (let k = 0; k < 6; k++) flowerCluster(ar, [x + rr(-0.1, 0.1), 3.0 - k * 0.45, 0.25], { r: 0.18, n: 10, colors: FLOWERS, size: [0.06, 0.09], leaves: 6 });
  for (let i = 0; i < 9; i++) strand(ar, [-1.1 + i * 0.27, 3.6 + Math.sin((i / 8) * Math.PI) * 0.8, 0.15], rr(0.6, 1.1), { colors: ['#FFF6F0', '#FFF6F0', '#E98AA6'], size: 0.04, spacing: 0.06 });

  // flower urns
  for (const [x, z] of [[-1.3, -3.8], [0.6, -4.0], [4.6, -3.1], [-5.0, 0.4], [5.0, 2.2], [-0.6, 5.0]]) {
    const u = group(root, { p: [x, 0, z] });
    lathe([[0.22, 0], [0.22, 0.08], [0.1, 0.15], [0.08, 0.3], [0.25, 0.4], [0.34, 0.62], [0.36, 0.7]], cream, u, { seg: 20 });
    flowerCluster(u, [0, 0.85, 0], { r: 0.38, n: 40, colors: FLOWERS, size: [0.06, 0.09], leaves: 16 });
  }
  for (let i = 0; i < 9; i++) flowerCluster(root, [rr(-4.5, 4.5), 0.1, rr(-1, 5)], { r: 0.25, n: 14, colors: FLOWERS, size: [0.05, 0.08], dome: 0.4, leaves: 6 });

  // car + groom
  const cg = car(root, [0.3, 0, -0.4], -3 * Math.PI / 4);
  const groom = person(cg, [-0.25, 0.55, 0.0], Math.PI / 2, { jacket: '#F3E2C2', turban: '#F6E3B8', kurta: '#F8EBD3', skin: '#C68B65', s: 1.15 });
  groom.userData.arms[1].rotation.z = 2.5;
  groom.userData.groom = true;
  let honk = 0;
  hot(cg, (pt) => { sfx.honk(); burst(pt.clone().setY(2), [C.marigold, '#F4A3BC', '#FFF6F0'], 40, 1.1); gsap.fromTo(cg.position, { y: 0.18 }, { y: 0, duration: 0.6, ease: 'bounce.out' }); honk = 1; gsap.to({ v: 1 }, { v: 0, duration: 2, onUpdate() { honk = this.targets()[0].v; } }); });

  // dancers ring
  const dancers = [];
  const ring = [[-2.6, 1.6], [-3.4, 0.0], [-2.8, -1.6], [-1.6, 2.8], [0.2, 3.2], [1.8, 2.6], [-4.2, 1.8], [-3.9, -1.4], [-1.0, -2.6], [-4.3, 3.4], [2.9, 1.0], [-2.1, 4.1]];
  ring.forEach(([x, z], i) => { const d = person(root, [x, 0, z], Math.atan2(0.3 - x, -0.4 - z) + rr(-0.4, 0.4), { jacket: JACKETS[i % JACKETS.length], turban: TURBANS[i % TURBANS.length] }); dancers.push(d); });
  let jump = 0;
  dancers.forEach((d, i) => hot(d, () => { sfx.drum(4); gsap.fromTo({ v: 1 }, { v: 1 }, { v: 0, duration: 2.5, onUpdate() { jump = this.targets()[0].v; } }); }, i === 4));

  // brass band (right side)
  const band = group(root, { p: [3.6, 0, -1.6], r: [0, -D - 0.4, 0] });
  const players = [];
  for (let i = 0; i < 4; i++) {
    const pl = person(band, [(i % 2) * 0.8 - 0.4, 0, Math.floor(i / 2) * 0.9 - 0.45], 0, { uniform: true });
    const b2 = brass();
    if (i < 3) { const tr = group(pl.userData.body, { p: [0, 1.3, 0.2], r: [-0.25, 0, 0] }); cyl(0.02, 0.02, 0.5, b2, tr, { p: [0, 0, 0.25], r: [Math.PI / 2, 0, 0], seg: 6 }); lathe([[0.02, 0], [0.04, 0.08], [0.1, 0.16]], b2, tr, { p: [0, 0, 0.5], r: [Math.PI / 2, 0, 0], seg: 14 }); pl.userData.arms.forEach((a) => (a.rotation.x = -1.2)); }
    else { const tb = group(pl.userData.body, { p: [0.12, 1.0, 0.12] }); torus(0.2, 0.06, b2, tb, { r: [0, Math.PI / 2, 0], seg: 20 }); lathe([[0.05, 0], [0.12, 0.2], [0.3, 0.4]], b2, tb, { p: [0, 0.3, -0.05], seg: 20 }); }
    players.push(pl);
  }
  hot(band, () => { sfx.tune('gramophone'); gsap.fromTo({ v: 1 }, { v: 1 }, { v: 0, duration: 4.5, onUpdate() { jump = Math.max(jump, this.targets()[0].v * 0.7); } }); });

  // dhol player (kneeling, front right)
  const dp = person(root, [2.6, -0.25, 3.4], -D - 0.3, { jacket: '#C23B47', turban: '#E8503A' });
  const dh = group(dp.userData.body, { p: [0, 0.95, 0.38], r: [0, Math.PI / 2, 0] });
  cyl(0.24, 0.24, 0.6, mat('#9C6A45', { rough: 0.5 }), dh, { r: [0, 0, Math.PI / 2], seg: 20 });
  for (const x of [-0.31, 0.31]) { cyl(0.25, 0.25, 0.02, mat('#F7EBD4'), dh, { p: [x, 0, 0], r: [0, 0, Math.PI / 2], seg: 20 }); torus(0.25, 0.02, mat('#C23B47'), dh, { p: [x, 0, 0], r: [0, Math.PI / 2, 0], seg: 20 }); }
  dp.userData.arms.forEach((a) => (a.rotation.x = -1.0));
  hot(dp, () => { sfx.drum(8); gsap.fromTo(dh.scale, { x: 1.1, y: 1.1, z: 1.1 }, { x: 1, y: 1, z: 1, duration: 0.3, repeat: 4 }); });

  // royal umbrellas held over the procession
  const u1 = royalUmbrella(root, [-3.2, 0, 0.6], { r: 1.0, h: 3.3 });
  const u2 = royalUmbrella(root, [3.0, 0, -3.2], { r: 1.0, h: 3.3 });
  for (const u of [u1, u2]) hot(u, () => { sfx.pop(); gsap.to(u.userData.head.rotation, { y: '+=' + Math.PI * 2, duration: 2.2, ease: 'power2.inOut' }); }, false);

  welcomeBoard(root, [4.4, 0, 4.4], D - 0.1, boardTex('Baraat', null, '18th January 2027 · 10 A.M.', ev.accent), { s: 1.05 });

  const all = dancers.concat([groom]);
  return {
    look: { hemiSky: '#fff4e6', hemiGround: '#a9b98a', sunI: 3.0, sunPos: [-6, 15, 9], petals: [C.marigold, '#F4A3BC', '#FFF6F0'] },
    update(t) {
      const sp = 4 + jump * 4;
      for (const d of all) {
        const ph = d.userData.ph, b = d.userData.body;
        b.position.y = Math.abs(Math.sin(t * sp * 0.5 + ph)) * (0.06 + jump * 0.25);
        b.rotation.y = Math.sin(t * 1.5 + ph) * 0.25;
        d.userData.arms.forEach((a) => { a.rotation.z = a.userData.sx * (2.3 + Math.sin(t * sp + ph + a.userData.sx) * 0.45); });
      }
      for (const p2 of players) p2.userData.body.position.y = Math.abs(Math.sin(t * 3 + p2.userData.ph)) * 0.04;
      dp.userData.arms.forEach((a, i) => { a.rotation.z = Math.sin(t * 10 + i * Math.PI) * 0.4; });
      cg.rotation.z = Math.sin(t * 20) * 0.004 * honk;
    },
  };
}
