// Shared modelling helpers: materials, primitives, flowers, garlands, lamps.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const C = {
  cream: '#F7EFDF', ivory: '#FFF9EE', paper: '#FAF5E6',
  blush: '#F4CCD4', rose: '#E9A3B5', deepRose: '#C9708A', maroon: '#8E3B4C',
  sage: '#B5CDA8', leaf: '#7FA572', darkLeaf: '#557F57', mint: '#CFE6DA',
  butter: '#F7E1A1', marigold: '#F3AE45', orange: '#EE8F4A',
  teal: '#8DC5C1', powder: '#C3DCEB', lilac: '#D5C3E6', plum: '#7A4C78',
  wood: '#B98559', darkWood: '#6F4A34', stone: '#D8D2C8', grey: '#A7A3A0',
  red: '#C7505A', white: '#FFFFFF', black: '#1E1B1E', jasmine: '#FFFDF4',
  brass: '#D7A84A', gold: '#E2BC63', copper: '#C98252',
};

const matCache = new Map();
export function mat(color, o = {}) {
  const key = JSON.stringify([color, o.rough, o.metal, o.emissive, o.ei, o.side, o.flat, o.opacity, o.map?.uuid]);
  if (!o.map && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color, roughness: o.rough ?? 0.78, metalness: o.metal ?? 0,
    emissive: o.emissive ?? '#000000', emissiveIntensity: o.ei ?? 1,
    side: o.side ?? THREE.FrontSide, flatShading: !!o.flat, map: o.map ?? null,
    transparent: o.opacity != null, opacity: o.opacity ?? 1,
  });
  if (!o.map) matCache.set(key, m);
  return m;
}
export const brass = () => mat(C.brass, { metal: 1, rough: 0.3 });
export const gold = () => mat(C.gold, { metal: 1, rough: 0.22 });
export const copper = () => mat(C.copper, { metal: 1, rough: 0.32 });
export const white = () => mat(C.white, { rough: 0.6 });
export const matte = (c) => mat(c, { rough: 0.85 });
export const unlit = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });

// Place an object. opts: p:[x,y,z], r:[x,y,z], s: n | [x,y,z], cast, recv
export function put(obj, parent, opts = {}) {
  if (opts.p) obj.position.set(...opts.p);
  if (opts.r) obj.rotation.set(...opts.r);
  if (opts.s != null) Array.isArray(opts.s) ? obj.scale.set(...opts.s) : obj.scale.setScalar(opts.s);
  if (obj.isMesh) { obj.castShadow = opts.cast ?? true; obj.receiveShadow = opts.recv ?? true; }
  if (parent) parent.add(obj);
  return obj;
}
export const mesh = (geo, m, parent, opts) => put(new THREE.Mesh(geo, m), parent, opts);
export const box = (w, h, d, m, parent, opts = {}) =>
  mesh(opts.radius ? new RoundedBoxGeometry(w, h, d, 2, opts.radius) : new THREE.BoxGeometry(w, h, d), m, parent, opts);
export const cyl = (rt, rb, h, m, parent, opts = {}) =>
  mesh(new THREE.CylinderGeometry(rt, rb, h, opts.seg ?? 24, 1, !!opts.open), m, parent, opts);
export const sphere = (r, m, parent, opts = {}) =>
  mesh(new THREE.SphereGeometry(r, opts.seg ?? 20, Math.round((opts.seg ?? 20) * 0.7)), m, parent, opts);
export const torus = (r, t, m, parent, opts = {}) =>
  mesh(new THREE.TorusGeometry(r, t, opts.ts ?? 10, opts.seg ?? 32, opts.arc ?? Math.PI * 2), m, parent, opts);
export const cone = (r, h, m, parent, opts = {}) => mesh(new THREE.ConeGeometry(r, h, opts.seg ?? 20), m, parent, opts);

// Lathe from [[radius, y], ...] bottom→top
export function lathe(profile, m, parent, opts = {}) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y));
  return mesh(new THREE.LatheGeometry(pts, opts.seg ?? 32), m, parent, opts);
}
export function tube(points, r, m, parent, opts = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return mesh(new THREE.TubeGeometry(curve, opts.seg ?? 32, r, opts.rs ?? 8, false), m, parent, opts);
}

export const group = (parent, opts) => put(new THREE.Group(), parent, opts);

// ---------- canvas textures ----------
export function canvasTex(w, h, draw, { repeat, srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

// ---------- seeded random ----------
let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const rr = (a, b) => a + (b - a) * rnd();
export const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
export const reseed = (s) => { seed = s; };

// ---------- instanced blobs (flowers, beads, petals) ----------
const blobGeo = new THREE.IcosahedronGeometry(1, 1);
const beadGeo = new THREE.SphereGeometry(1, 8, 6);
export function instanced(geo, material, items, parent, { cast = false } = {}) {
  // items: [{p:[x,y,z], s: n|[x,y,z], r:[...], c: color}]
  const im = new THREE.InstancedMesh(geo, material, items.length);
  const o = new THREE.Object3D();
  const col = new THREE.Color();
  items.forEach((it, i) => {
    o.position.set(...it.p);
    o.rotation.set(...(it.r ?? [0, 0, 0]));
    Array.isArray(it.s) ? o.scale.set(...it.s) : o.scale.setScalar(it.s ?? 1);
    o.updateMatrix();
    im.setMatrixAt(i, o.matrix);
    if (it.c) im.setColorAt(i, col.set(it.c));
  });
  im.castShadow = cast; im.receiveShadow = true;
  if (parent) parent.add(im);
  return im;
}
export const flowerMat = () => mat('#ffffff', { rough: 0.7 });

// Dense flower cluster (dome) — marigolds, roses, hydrangea etc.
export function flowerCluster(parent, center, { r = 0.5, n = 40, colors = [C.rose], size = [0.06, 0.11], dome = 0.6, leaves = 0, leafColor = C.leaf } = {}) {
  const items = [];
  for (let i = 0; i < n; i++) {
    const u = rnd() * Math.PI * 2, v = Math.acos(1 - rnd() * (1 + dome));
    const rad = r * (0.75 + rnd() * 0.25);
    items.push({
      p: [center[0] + Math.sin(v) * Math.cos(u) * rad, center[1] + Math.cos(v) * rad * 0.8, center[2] + Math.sin(v) * Math.sin(u) * rad],
      s: rr(...size), c: pick(colors),
    });
  }
  const im = instanced(blobGeo, flowerMat(), items, parent);
  if (leaves) leafSpray(parent, center, { r: r * 1.05, n: leaves, color: leafColor });
  return im;
}

// Leaf geometry: lens-shaped, folded along midrib, gently arched. Length along +z.
export function leafGeometry(len = 1, width = 0.3, { droop = 0.25, fold = 0.25, seg = 8 } = {}) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const w = width * Math.pow(Math.sin(Math.PI * u), 0.8) * (u < 0.15 ? u / 0.15 * 0.6 + 0.4 : 1);
    for (let j = 0; j <= 2; j++) {
      const v = j - 1;
      pos.push(v * w * 0.5, -droop * u * u * len + Math.abs(v) * w * fold, u * len);
      uv.push(j / 2, u);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < 2; j++) {
    const a = i * 3 + j, b = a + 1, c2 = a + 3, d = a + 4;
    idx.push(a, c2, b, b, c2, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const smallLeaf = leafGeometry(1, 0.45, { droop: 0.2, fold: 0.2, seg: 5 });
export const leafMat = () => mat('#ffffff', { rough: 0.7, side: THREE.DoubleSide });

export function leafSpray(parent, center, { r = 0.5, n = 20, color = C.leaf, size = [0.18, 0.3] } = {}) {
  const items = [];
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2;
    items.push({
      p: [center[0] + Math.cos(a) * r * 0.7, center[1] + rr(-0.2, 0.25) * r, center[2] + Math.sin(a) * r * 0.7],
      r: [rr(-0.6, 0.3), -a + Math.PI / 2, 0], s: rr(...size),
      c: new THREE.Color(color).offsetHSL(rr(-0.02, 0.02), 0, rr(-0.06, 0.05)).getStyle(),
    });
  }
  return instanced(smallLeaf, leafMat(), items, parent);
}

// Banana plant
const bananaLeaf = leafGeometry(1, 0.42, { droop: 0.55, fold: 0.18, seg: 10 });
export function bananaPlant(parent, p, { h = 2.6, leaves = 7, potColor = null, s = 1 } = {}) {
  const g = group(parent, { p, s });
  if (potColor) lathe([[0, 0], [0.32, 0], [0.42, 0.12], [0.45, 0.45], [0.36, 0.6], [0.4, 0.66], [0.3, 0.66]], potColor, g);
  const base = potColor ? 0.6 : 0;
  cyl(0.09, 0.14, h * 0.55, mat('#9FB57E'), g, { p: [0, base + h * 0.275, 0] });
  const items = [];
  for (let i = 0; i < leaves; i++) {
    const a = (i / leaves) * Math.PI * 2 + rr(-0.3, 0.3);
    const y = base + h * rr(0.45, 0.62);
    items.push({ p: [0, y, 0], r: [rr(-1.1, -0.55), a, 0], s: [h * 0.38, 1, h * rr(0.4, 0.5)], c: pick(['#8DB87A', '#7FAE6E', '#9CC488']) });
  }
  instanced(bananaLeaf, leafMat(), items, g, { cast: true });
  return g;
}

// Potted bush / topiary
export function pottedBush(parent, p, { pot = brass(), flowers = [C.rose, C.blush], r = 0.45, s = 1 } = {}) {
  const g = group(parent, { p, s });
  lathe([[0, 0], [0.2, 0], [0.3, 0.1], [0.34, 0.3], [0.26, 0.42], [0.3, 0.48], [0.22, 0.48]], pot, g);
  flowerCluster(g, [0, 0.48 + r * 0.6, 0], { r, n: 46, colors: flowers, size: [0.06, 0.1], leaves: 22 });
  return g;
}

// ---------- garlands ----------
export function catenary(a, b, sag, n = 24) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t));
  }
  return new THREE.CatmullRomCurve3(pts);
}
export function beadsAlong(parent, curve, { spacing = 0.09, size = 0.055, colors = [C.marigold], jitter = 0.15 } = {}) {
  const len = curve.getLength();
  const n = Math.max(2, Math.floor(len / spacing));
  const items = [];
  for (let i = 0; i <= n; i++) {
    const p = curve.getPointAt(i / n);
    items.push({ p: [p.x, p.y, p.z], s: size * (1 + rr(-jitter, jitter)), c: colors[i % colors.length] });
  }
  return instanced(beadGeo, flowerMat(), items, parent);
}
export function swag(parent, a, b, sag, opts) { return beadsAlong(parent, catenary(a, b, sag), opts); }
export function strand(parent, top, len, opts = {}) {
  return beadsAlong(parent, new THREE.LineCurve3(new THREE.Vector3(...top), new THREE.Vector3(top[0], top[1] - len, top[2])), opts);
}
// Mango-leaf toran along a straight line
export function toran(parent, a, b, { n = 14, color = '#6E9E5E', flowerColor = C.marigold } = {}) {
  const items = [], fl = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t;
    const dir = Math.atan2(b[0] - a[0], b[2] - a[2]);
    items.push({ p: [x, y, z], r: [Math.PI / 2 + 0.25, dir, 0], s: [0.38, 1, 0.42], c: i % 2 ? color : '#82B26E' });
    fl.push({ p: [x, y + 0.02, z], s: 0.06, c: i % 2 ? flowerColor : C.jasmine });
  }
  instanced(smallLeaf, leafMat(), items, parent);
  instanced(beadGeo, flowerMat(), fl, parent);
  swag(parent, a, b, 0.0001, { spacing: 0.07, size: 0.04, colors: [flowerColor] });
}

// ---------- light / flame ----------
let flameTex;
export function flameTexture() {
  if (flameTex) return flameTex;
  flameTex = canvasTex(64, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.68, 2, w / 2, h * 0.6, h * 0.5);
    gr.addColorStop(0, 'rgba(255,255,235,1)');
    gr.addColorStop(0.25, 'rgba(255,214,120,0.95)');
    gr.addColorStop(0.55, 'rgba(255,140,60,0.45)');
    gr.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(w / 2, h * 0.6, w * 0.45, h * 0.42, 0, 0, Math.PI * 2); g.fill();
  });
  return flameTex;
}
let glowTex;
export function glowTexture() {
  if (glowTex) return glowTex;
  glowTex = canvasTex(64, 64, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
  return glowTex;
}
export const flames = []; // global registry for flicker
export function flame(parent, p, size = 0.16) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTexture(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  sp.scale.set(size * 0.55, size, 1);
  sp.position.set(p[0], p[1] + size * 0.4, p[2]);
  sp.userData.base = size; sp.userData.ph = rnd() * 10;
  parent.add(sp);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffc878', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.35 }));
  gl.scale.setScalar(size * 3.2);
  gl.position.copy(sp.position);
  parent.add(gl);
  sp.userData.glow = gl;
  flames.push(sp);
  return sp;
}
export function glow(parent, p, size, color = '#fff1c9', opacity = 0.6) {
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity }));
  gl.position.set(...p); gl.scale.setScalar(size); parent.add(gl);
  return gl;
}
export function flickerFlames(t) {
  for (const f of flames) {
    const k = 1 + Math.sin(t * 13 + f.userData.ph) * 0.07 + Math.sin(t * 23.7 + f.userData.ph * 2) * 0.05;
    const b = f.userData.base * (f.userData.boost ?? 1);
    f.scale.set(b * 0.55 * (2 - k), b * k, 1);
    f.userData.glow.material.opacity = 0.3 * k * (f.userData.boost ?? 1);
  }
}

// Brass diya (small oil lamp) with flame
export function diya(parent, p, s = 1) {
  const g = group(parent, { p, s });
  lathe([[0, 0], [0.07, 0], [0.12, 0.04], [0.13, 0.07], [0.1, 0.06], [0, 0.05]], copper(), g, { seg: 20 });
  flame(g, [0.06, 0.06, 0], 0.16);
  return g;
}

// Kuthu vilakku / tall brass lamp
export function tallLamp(parent, p, { h = 2, s = 1, wicks = 5 } = {}) {
  const g = group(parent, { p, s });
  const b = brass();
  lathe([[0, 0], [0.38, 0], [0.38, 0.05], [0.3, 0.1], [0.12, 0.22], [0.08, 0.3], [0.06, h * 0.5], [0.1, h * 0.55], [0.06, h * 0.6], [0.05, h * 0.82],
    [0.1, h * 0.85], [0.28, h * 0.88], [0.3, h * 0.92], [0.05, h * 0.92]], b, g);
  for (let i = 0; i < wicks; i++) {
    const a = (i / wicks) * Math.PI * 2;
    flame(g, [Math.cos(a) * 0.26, h * 0.92, Math.sin(a) * 0.26], 0.17);
  }
  // finial
  lathe([[0.05, h * 0.92], [0.08, h * 1.0], [0.03, h * 1.1], [0.07, h * 1.15], [0, h * 1.25]], b, g);
  return g;
}

// Kalash / matka with optional coconut + mango leaves
export function kalash(parent, p, { s = 1, m = brass(), coconut = true } = {}) {
  const g = group(parent, { p, s });
  lathe([[0, 0], [0.16, 0], [0.18, 0.03], [0.3, 0.2], [0.32, 0.32], [0.24, 0.48], [0.14, 0.55], [0.17, 0.6], [0.12, 0.6]], m, g);
  if (coconut) {
    const items = [];
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; items.push({ p: [Math.cos(a) * 0.08, 0.6, Math.sin(a) * 0.08], r: [-0.9, -a + Math.PI / 2, 0], s: [0.25, 1, 0.3], c: '#74A262' }); }
    instanced(smallLeaf, leafMat(), items, g);
    sphere(0.13, matte('#9A6B44'), g, { p: [0, 0.72, 0], s: [1, 1.15, 1] });
  }
  return g;
}

// Urli (wide shallow brass bowl) with floating petals
export function urli(parent, p, { r = 0.6, s = 1, petals = [C.rose, C.blush, C.marigold, C.jasmine] } = {}) {
  const g = group(parent, { p, s });
  lathe([[0, 0], [r * 0.4, 0], [r * 0.5, 0.05], [r * 0.9, 0.15], [r, 0.24], [r * 1.04, 0.26]], brass(), g, { seg: 40 });
  mesh(new THREE.CircleGeometry(r * 0.93, 32), mat('#BFE1E4', { rough: 0.1 }), g, { p: [0, 0.2, 0], r: [-Math.PI / 2, 0, 0] });
  const items = [];
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r * 0.8; items.push({ p: [Math.cos(a) * d, 0.21, Math.sin(a) * d], s: [0.06, 0.015, 0.05], r: [0, rnd() * 6, 0], c: pick(petals) }); }
  instanced(beadGeo, flowerMat(), items, g);
  for (let i = 0; i < 3; i++) { const a = i * 2.1; flowerCluster(g, [Math.cos(a) * r * 0.45, 0.24, Math.sin(a) * r * 0.45], { r: 0.1, n: 10, colors: [pick(petals)], size: [0.035, 0.05] }); }
  return g;
}

// Petal scatter on floor
export function petalScatter(parent, { area = [-5, 5, -5, 5], n = 120, colors = [C.rose, C.blush], y = 0.01 } = {}) {
  const items = [];
  for (let i = 0; i < n; i++) items.push({ p: [rr(area[0], area[1]), y, rr(area[2], area[3])], s: [rr(0.05, 0.08), 0.01, rr(0.04, 0.06)], r: [0, rnd() * 6, 0], c: pick(colors) });
  return instanced(beadGeo, flowerMat(), items, parent);
}

// Easel welcome board
export function welcomeBoard(parent, p, ry, tex, { s = 1 } = {}) {
  const g = group(parent, { p, r: [0, ry, 0], s: s * 1.2 });
  const w = mat(C.wood);
  box(0.06, 2.3, 0.06, w, g, { p: [-0.5, 1.1, 0.1], r: [-0.12, 0, 0.08] });
  box(0.06, 2.3, 0.06, w, g, { p: [0.5, 1.1, 0.1], r: [-0.12, 0, -0.08] });
  box(0.06, 2.2, 0.06, w, g, { p: [0, 1.05, -0.35], r: [0.25, 0, 0] });
  box(1.24, 0.06, 0.12, w, g, { p: [0, 0.7, 0.2] });
  const board = box(1.2, 1.6, 0.05, mat(C.ivory), g, { p: [0, 1.55, 0.14], r: [-0.12, 0, 0] });
  mesh(new THREE.PlaneGeometry(1.12, 1.52), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), board, { p: [0, 0, 0.027], cast: false });
  flowerCluster(g, [-0.52, 2.3, 0.2], { r: 0.18, n: 16, colors: [C.rose, C.blush, C.jasmine], size: [0.04, 0.06], leaves: 8 });
  return g;
}
