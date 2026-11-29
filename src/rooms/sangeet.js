// Sangeet — Banquet (follows the pastel-pink reference). Octagonal stage under a floral arch with sheer pink
// curtains and fairy-light strands, disco ball, speakers and uplights; white sofas with pink cushions, coffee
// tables with candles, poufs, carved door with fairy lights, jaali windows, swags, rangoli, brass flower pots.
import * as THREE from 'three';
import gsap from 'gsap';
import { C, mat, brass, gold, box, cyl, sphere, torus, cone, lathe, group, mesh, canvasTex, instanced, flowerMat, leafSpray, pottedBush, swag, strand, diya, welcomeBoard, flame, glow, rr, rnd, pick } from '../lib.js';
import { buildShell, wallTex, floorTex, decal, archPanel, S } from '../base.js';
import { boardTex, jaaliTex, rangoliTex, discoBall, sofa, fairyLights } from './common.js';

const D = Math.PI / 4;
const ROSES = ['#F4A3BC', '#F7C6D3', '#FFF6F0', '#FFFFFF', '#E98AA6', '#F9D9A8'];
const blob = new THREE.IcosahedronGeometry(1, 1);

function pleatedCurtain(w, h, folds, color) {
  const geo = new THREE.PlaneGeometry(w, h, folds * 4, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w) * Math.PI * 2 * folds) * 0.06);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.7, transparent: true, opacity: 0.88 }));
}

export default function build(api) {
  const { root, ev, hot, burst, sfx } = api;
  buildShell(root, {
    floorMat: new THREE.MeshStandardMaterial({ map: floorTex('checker', '#FCEFEF', '#F3C9D1', 10), roughness: 0.25 }),
    wallTexBack: wallTex({ top: '#FCEEE8', dado: '#F4BFC6', band: '#D9A752', dadoH: 0.3 }),
    exterior: '#EFD3D0', porch: true, slabColor: '#F6E6E2',
    porchMat: new THREE.MeshStandardMaterial({ map: floorTex('tiles', '#F8EAE4', '#EED7CF', 3), roughness: 0.7 }),
    ground: { base: '#F7E5E7', stone: '#F0D7DB' },
  });

  // walls: flower swags with fairy lights and drops, light string along the dado
  for (let i = 0; i < 4; i++) {
    swag(root, [-S + 0.1 + i * 3, 5.9, -S + 0.18], [-S + 0.1 + (i + 1) * 3, 5.9, -S + 0.18], 0.75, { colors: ['#F4A3BC', '#FFF6F0', '#F9D9A8'], size: 0.075 });
    swag(root, [-S + 0.18, 5.9, -S + 0.1 + i * 3], [-S + 0.18, 5.9, -S + 0.1 + (i + 1) * 3], 0.75, { colors: ['#F4A3BC', '#FFF6F0', '#F9D9A8'], size: 0.075 });
    fairyLights(root, [-S + 0.1 + i * 3, 5.75, -S + 0.24], [-S + 0.1 + (i + 1) * 3, 5.75, -S + 0.24], 0.75, { n: 16 });
    fairyLights(root, [-S + 0.24, 5.75, -S + 0.1 + i * 3], [-S + 0.24, 5.75, -S + 0.1 + (i + 1) * 3], 0.75, { n: 16 });
  }
  for (let i = 0; i <= 4; i++) for (const [x, z] of [[-S + 0.1 + i * 3, -S + 0.22], [-S + 0.22, -S + 0.1 + i * 3]]) {
    strand(root, [x, 5.9, z], 0.8, { colors: ['#F4A3BC', '#FFF6F0'], size: 0.035, spacing: 0.06 });
    cone(0.06, 0.16, gold(), root, { p: [x, 5.0, z], r: [Math.PI, 0, 0], seg: 8 });
  }
  fairyLights(root, [-S + 0.12, 1.98, 6], [-S + 0.12, 1.98, -S + 0.12], 0.0001, { n: 50 });
  fairyLights(root, [-S + 0.12, 1.98, -S + 0.12], [6, 1.98, -S + 0.12], 0.0001, { n: 50 });
  const jl = jaaliTex('#FFF7F2', '#E2BC63');
  for (const z of [0.2, 2.6]) archPanel(root, { w: 1.5, h: 2.5, p: [-S, 2.25, z], ry: Math.PI / 2, fill: '#FFF7F2', fillMap: jl });

  // carved door with fairy lights
  const dg = group(root, { p: [4.0, 0, -S] });
  const fr = mat('#B8844F', { rough: 0.45 });
  box(0.26, 3.6, 0.26, fr, dg, { p: [-1.0, 1.8, 0.13] }); box(0.26, 3.6, 0.26, fr, dg, { p: [1.0, 1.8, 0.13] });
  box(2.3, 0.3, 0.3, fr, dg, { p: [0, 3.65, 0.15] });
  const cr = new THREE.Shape(); cr.moveTo(-1.15, 0); cr.quadraticCurveTo(-0.4, 0.05, 0, 0.6); cr.quadraticCurveTo(0.4, 0.05, 1.15, 0); cr.lineTo(-1.15, 0);
  mesh(new THREE.ExtrudeGeometry(cr, { depth: 0.16, bevelEnabled: false }), fr, dg, { p: [0, 3.8, 0.06] });
  for (const x of [-0.45, 0.45]) { const lf = box(0.88, 3.4, 0.08, mat('#C9965F', { rough: 0.45 }), dg, { p: [x, 1.7, 0.08] }); for (let k = 0; k < 3; k++) box(0.62, 0.9, 0.03, mat('#D6A773'), lf, { p: [0, -1.05 + k * 1.05, 0.05], radius: 0.02 }); sphere(0.04, gold(), lf, { p: [-Math.sign(x) * 0.35, 0, 0.07], seg: 8 }); }
  fairyLights(dg, [-1.15, 0.2, 0.3], [-1.15, 3.8, 0.3], 0.0001, { n: 14 });
  fairyLights(dg, [1.15, 0.2, 0.3], [1.15, 3.8, 0.3], 0.0001, { n: 14 });
  fairyLights(dg, [-1.15, 3.85, 0.3], [1.15, 3.85, 0.3], -0.25, { n: 12 });

  // ---------- stage ----------
  const st = group(root, { p: [-2.9, 0, -2.9], r: [0, D, 0], s: 1.22 });
  const stageTop = new THREE.MeshStandardMaterial({ color: '#F9DDE3', roughness: 0.15, metalness: 0.05 });
  const stageSide = mat('#F2B9C4', { rough: 0.5 });
  const oct = (r, h, y) => { const m = mesh(new THREE.CylinderGeometry(r, r, h, 8), [stageSide, stageTop, stageSide], st, { p: [0, y, 0], r: [0, Math.PI / 8, 0] }); return m; };
  oct(3.2, 0.2, 0.1); oct(2.95, 0.3, 0.35);
  torus(2.95 * Math.cos(Math.PI / 8), 0.02, gold(), st, { p: [0, 0.5, 0], r: [Math.PI / 2, 0, Math.PI / 8], seg: 8 });
  const SY = 0.5, AR = 2.4, AY = 2.4, AZ = -1.2;
  // curtain backdrop + light strands
  const back = pleatedCurtain(4.6, 4.4, 10, '#F6C3CF'); back.position.set(0, SY + 2.2, AZ - 0.25); st.add(back);
  const strands = group(st, { p: [0, 0, AZ - 0.15] });
  const bulbs = [];
  for (let i = 0; i < 18; i++) { const x = -2.1 + i * 0.25; const top = AY + Math.sqrt(Math.max(0, AR * AR - x * x)) * 0.95 + SY - 0.2; for (let y = SY + 0.2; y < top; y += 0.22) bulbs.push({ p: [x, y, 0], s: 0.03 }); }
  const bulbMat = mat('#FFE6A8', { emissive: '#FFD27A', ei: 2 });
  instanced(new THREE.SphereGeometry(1, 6, 4), bulbMat, bulbs, strands);
  for (let i = 0; i < 10; i++) glow(strands, [-2 + i * 0.45, SY + 1 + (i % 3) * 1.1, 0.1], 1.4, '#FFD9A0', 0.25);
  // sheer front curtains, gathered to the sides
  const curtL = group(st, { p: [-1.9, SY, AZ + 0.1] }), curtR = group(st, { p: [1.9, SY, AZ + 0.1] });
  for (const [cg, sgn] of [[curtL, 1], [curtR, -1]]) {
    const c = pleatedCurtain(1.4, 4.2, 4, '#FFE9EE'); c.position.set(sgn * 0.5, 2.1, 0); cg.add(c);
  }
  // floral arch
  const archPts = [];
  for (let i = 0; i <= 80; i++) { const t = i / 80; let x, y; if (t < 0.2) { x = -AR; y = SY + (t / 0.2) * AY; } else if (t < 0.8) { const a = Math.PI - ((t - 0.2) / 0.6) * Math.PI; x = Math.cos(a) * AR; y = SY + AY + Math.sin(a) * AR * 0.95; } else { x = AR; y = SY + AY - ((t - 0.8) / 0.2) * AY; } archPts.push(new THREE.Vector3(x, y, AZ + 0.3)); }
  const arch = new THREE.CatmullRomCurve3(archPts);
  const fl = [], lv = [];
  for (let i = 0; i < 620; i++) { const p = arch.getPointAt(rnd()); const a = rnd() * Math.PI * 2, rad = rr(0.12, 0.34); fl.push({ p: [p.x + Math.cos(a) * rad * 0.8, p.y + Math.sin(a) * rad, p.z + rr(-0.15, 0.25)], s: rr(0.08, 0.15), c: pick(ROSES) }); }
  for (let i = 0; i < 220; i++) { const p = arch.getPointAt(rnd()); lv.push({ p: [p.x + rr(-0.4, 0.4), p.y + rr(-0.35, 0.35), p.z - 0.1], s: rr(0.06, 0.1), c: pick(['#7FA572', '#6E9E5E', '#94B886']) }); }
  instanced(blob, flowerMat(), fl, st, { cast: true });
  instanced(blob, flowerMat(), lv, st);
  // disco ball under the arch
  const disco = discoBall(st, [0, SY + AY + 1.0, AZ + 0.5], { r: 0.42, tint: '#F6E9F1' });
  cyl(0.008, 0.008, 1.0, mat('#ddd'), disco, { p: [0, 0.9, 0], seg: 4, cast: false });
  // speakers + uplights
  for (const x of [-2.75, 2.75]) {
    const sp = group(st, { p: [x, SY - 0.05, -0.2] });
    for (const [y, h] of [[0.45, 0.9], [1.35, 0.8]]) { box(0.7, h - 0.04, 0.6, mat('#2C2629', { rough: 0.5 }), sp, { p: [0, y, 0], radius: 0.04 }); cyl(0.2, 0.2, 0.02, mat('#4A4246'), sp, { p: [0, y, 0.31], r: [Math.PI / 2, 0, 0], seg: 20 }); cyl(0.07, 0.07, 0.025, mat('#5a5256'), sp, { p: [0, y + h * 0.3, 0.31], r: [Math.PI / 2, 0, 0], seg: 14 }); }
  }
  const ups = [];
  for (let i = 0; i < 6; i++) { const x = -2.0 + i * 0.8; const u = group(st, { p: [x, SY, 1.4 - Math.abs(x) * 0.2] }); cyl(0.09, 0.11, 0.14, mat('#2C2629'), u, { p: [0, 0.07, 0], seg: 12 }); ups.push(glow(u, [0, 0.4, -0.1], 1.1, '#FFE0B0', 0.55)); }
  const stageLight = new THREE.PointLight('#FFC6D6', 10, 9, 1.6); stageLight.position.set(0, 3.0, 0.4); st.add(stageLight);

  // party spots on the floor
  const spots = [];
  const spotCols = ['#FFD1E8', '#D9C8FF', '#FFF1C4', '#C8F1FF'];
  for (let i = 0; i < 26; i++) { const s = glow(root, [0, 0.05, 0], 0.55, spotCols[i % 4], 0); s.userData.a = rnd() * 6.28; s.userData.r = rr(1.0, 4.5); spots.push(s); }
  let party = 0;
  hot(disco, () => {
    const dur = sfx.tune('gramophone') || 4;
    gsap.fromTo({ v: 1 }, { v: 1 }, { v: 0, duration: dur + 1.5, ease: 'power1.in', onUpdate() { party = Math.max(party, this.targets()[0].v); } });
    gsap.fromTo(disco.userData.ball.scale, { x: 1.15, y: 1.15, z: 1.15 }, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'elastic.out(1,0.3)' });
  });
  let curtainsOpen = false;
  hot(back, () => {
    curtainsOpen = !curtainsOpen; sfx.whoosh();
    gsap.to(curtL.scale, { x: curtainsOpen ? 0.45 : 1, duration: 1.2, ease: 'power2.inOut' });
    gsap.to(curtR.scale, { x: curtainsOpen ? 0.45 : 1, duration: 1.2, ease: 'power2.inOut' });
    burst(new THREE.Vector3(-2.6, 3.5, -2.6), ROSES, 40, 1);
  }, false);

  // ---------- lounges ----------
  const sofaM = mat('#FFFAF6', { rough: 0.7 });
  const cush = [mat('#F2A7BA'), mat('#F7D0DA')];
  sofa(root, [-4.95, 0, 1.6], { w: 2.4, m: sofaM, cushionM: cush, ry: Math.PI / 2, legM: gold() });
  sofa(root, [1.7, 0, -4.95], { w: 2.4, m: sofaM, cushionM: cush, ry: 0, legM: gold() });
  for (const [x, z] of [[-3.6, 1.6], [1.7, -3.6]]) {
    const t = group(root, { p: [x, 0, z] });
    box(1.1, 0.08, 0.7, mat('#B8844F', { rough: 0.35 }), t, { p: [0, 0.5, 0], radius: 0.02 });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(0.03, 0.025, 0.48, mat('#B8844F'), t, { p: [a * 0.48, 0.25, b * 0.28], seg: 8 });
    for (const [cx, cz, h] of [[-0.3, 0.1, 0.18], [-0.15, -0.12, 0.12], [0.3, 0.12, 0.14]]) { cyl(0.045, 0.045, h, mat(C.ivory), t, { p: [cx, 0.54 + h / 2, cz], seg: 10 }); flame(t, [cx, 0.54 + h, cz], 0.1); }
    const vase = group(t, { p: [0.05, 0.54, 0] });
    lathe([[0, 0], [0.08, 0], [0.1, 0.12], [0.06, 0.2]], gold(), vase, { seg: 12 });
    instanced(blob, flowerMat(), Array.from({ length: 12 }, () => ({ p: [rr(-0.12, 0.12), rr(0.22, 0.34), rr(-0.12, 0.12)], s: rr(0.04, 0.06), c: pick(ROSES) })), vase);
  }
  for (const [x, z] of [[-3.3, 3.2], [-2.3, 3.5]]) {
    const pf = group(root, { p: [x, 0, z] });
    const pg = new THREE.CylinderGeometry(0.38, 0.38, 0.45, 24, 3);
    const pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { const k = 1 + 0.08 * Math.cos((pp.getY(i) / 0.45) * Math.PI); pp.setX(i, pp.getX(i) * k); pp.setZ(i, pp.getZ(i) * k); }
    pg.computeVertexNormals();
    mesh(pg, mat('#EE9AAE', { rough: 0.6 }), pf, { p: [0, 0.23, 0] });
    sphere(0.38, mat('#F2A7BA', { rough: 0.6 }), pf, { p: [0, 0.42, 0], s: [1, 0.2, 1] });
  }

  // rangoli, pots, diyas, board
  decal(root, rangoliTex(['#E98AA6', '#F7D0A0', '#9CC488', '#F4A3BC', '#FFF6F0']), [2.8, 2.8], [1.6, 0, 1.6], D);
  for (const [x, z] of [[-5.2, -0.3], [-5.2, 4.9], [-0.4, -5.2], [5.0, -4.2], [5.2, -0.5], [2.2, 5.4]]) pottedBush(root, [x, 0, z], { pot: brass(), flowers: ROSES, r: 0.42 });
  for (let i = 0; i < 9; i++) diya(root, [-4.6 + i * 1.05, -0.12, 6.55], 1);
  welcomeBoard(root, [-1.2, 0, 4.5], D + 0.1, boardTex('Sangeet', null, '17th January 2027 · 7 P.M.', ev.accent), { s: 1.1 });

  return {
    look: { hemiSky: '#fff0f3', hemiGround: '#e8c9cf', hemi: 1.0, sun: '#ffe6d6', sunI: 2.4, exposure: 0.98, motes: 0.45, petals: ['#F4A3BC', '#FFF6F0', '#F9D9A8'] },
    update(t, dt) {
      disco.userData.ball.rotation.y += dt * (0.5 + party * 3);
      bulbMat.emissiveIntensity = 1.7 + Math.sin(t * 2.2) * 0.35;
      spots.forEach((s, i) => {
        const a = s.userData.a + t * (0.5 + (i % 3) * 0.2);
        s.position.set(1.0 + Math.cos(a) * s.userData.r, 0.06, 1.0 + Math.sin(a) * s.userData.r);
        s.material.opacity = party * 0.8;
      });
      ups.forEach((u, i) => { u.material.opacity = 0.45 + Math.sin(t * 2 + i) * 0.1 + party * 0.3; });
      stageLight.intensity = 9 + Math.sin(t * 1.5) * 1.5 + party * 10;
    },
  };
}
