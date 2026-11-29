// Props & textures shared by several rooms.
import * as THREE from 'three';
import { C, mat, brass, gold, box, cyl, sphere, torus, cone, lathe, tube, group, mesh, canvasTex, instanced, flowerCluster, flowerMat, leafSpray, rr, rnd, pick, swag, strand, glow, flame } from '../lib.js';
import { shade } from '../base.js';

// ---------- textures ----------
// Bold text: fill + matching stroke so it stays legible when the board is small on a phone.
export function boldText(g, txt, x, y, color, weight = 3) {
  g.fillStyle = color; g.strokeStyle = color; g.lineWidth = weight; g.lineJoin = 'round';
  g.strokeText(txt, x, y); g.fillText(txt, x, y);
}
export function fitFont(g, txt, maxW, size, font) {
  let z = size; do { g.font = font(z); z -= 2; } while (g.measureText(txt).width > maxW && z > 20);
}

// Welcome easel board (1024x1400 for a crisp texture). Big, heavy type; few lines.
export function boardTex(title, title2, sub, accent) {
  return canvasTex(1024, 1400, (g, w, h) => {
    g.fillStyle = '#FFFBF1'; g.fillRect(0, 0, w, h);
    g.strokeStyle = accent; g.lineWidth = 10; g.strokeRect(36, 36, w - 72, h - 72);
    g.globalAlpha = 0.45; g.lineWidth = 4; g.strokeRect(62, 62, w - 124, h - 124); g.globalAlpha = 1;
    for (const [x, y] of [[74, 74], [w - 74, 74], [74, h - 74], [w - 74, h - 74]]) {
      for (let i = 0; i < 6; i++) { g.fillStyle = ['#E9A3B5', '#F4CCD4', '#9CC488'][i % 3]; g.beginPath(); g.arc(x + Math.cos(i) * 24, y + Math.sin(i) * 24, 18, 0, 7); g.fill(); }
    }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = '700 52px Cinzel'; boldText(g, 'WELCOME TO THE', w / 2, 250, '#6E4F49', 2);
    const tY = title2 ? 470 : 540;
    fitFont(g, title, w - 170, 150, (z) => `700 ${z}px Cinzel`); boldText(g, title, w / 2, tY, accent, 4);
    if (title2) { fitFont(g, title2, w - 170, 150, (z) => `700 ${z}px Cinzel`); boldText(g, title2, w / 2, tY + 150, accent, 4); }
    const dY = title2 ? 730 : 680;
    g.strokeStyle = '#C59A45'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2 - 180, dY); g.lineTo(w / 2 - 40, dY); g.moveTo(w / 2 + 40, dY); g.lineTo(w / 2 + 180, dY); g.stroke();
    g.fillStyle = '#C59A45'; g.beginPath(); g.arc(w / 2, dY, 12, 0, 7); g.fill();
    fitFont(g, 'Jash & Vitika', w - 160, 190, (z) => `${z}px "Pinyon Script"`); boldText(g, 'Jash & Vitika', w / 2, title2 ? 940 : 900, accent, 3);
    fitFont(g, sub, w - 170, 54, (z) => `italic 700 ${z}px "Cormorant Garamond"`); boldText(g, sub, w / 2, h - 190, '#5B3A3F', 1.5);
  });
}

export function jaaliTex(bg, line) {
  return canvasTex(256, 256, (g, w) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, w);
    g.strokeStyle = line; g.lineWidth = 5;
    const s = w / 4;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      g.beginPath(); g.arc(i * s, j * s, s / 2, 0, Math.PI * 2); g.stroke();
    }
  }, { repeat: [1, 1] });
}

export function flowerSkinTex(colors) {
  return canvasTex(256, 256, (g, w) => {
    g.fillStyle = colors[0]; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * w, y = Math.random() * w, r = 3 + Math.random() * 5;
      g.fillStyle = colors[Math.floor(Math.random() * colors.length)];
      g.beginPath(); g.ellipse(x, y, r, r * 0.6, Math.random() * 3, 0, 7); g.fill();
      g.strokeStyle = 'rgba(120,30,60,0.12)'; g.lineWidth = 1; g.stroke();
    }
  }, { repeat: [3, 3] });
}

export function rangoliTex(rings, { size = 1024, dots = true } = {}) {
  // rings: array of colours from outside in
  return canvasTex(size, size, (g, w) => {
    const c = w / 2;
    g.translate(c, c);
    rings.forEach((col, i) => {
      const R = c * (1 - i / (rings.length + 0.6)) * 0.98;
      const petals = 8 + (rings.length - i) * 4;
      g.fillStyle = col;
      for (let k = 0; k < petals; k++) {
        g.save(); g.rotate((k / petals) * Math.PI * 2 + i * 0.2);
        g.beginPath(); g.moveTo(0, R * 0.55); g.quadraticCurveTo(R * 0.22, R * 0.8, 0, R); g.quadraticCurveTo(-R * 0.22, R * 0.8, 0, R * 0.55); g.fill();
        g.restore();
      }
      g.beginPath(); g.arc(0, 0, R * 0.62, 0, 7); g.fill();
      if (dots) { g.fillStyle = '#FFFDF4'; for (let k = 0; k < petals; k++) { const a = (k / petals) * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6, w * 0.006, 0, 7); g.fill(); } }
    });
    g.fillStyle = '#FFFDF4'; g.beginPath(); g.arc(0, 0, c * 0.08, 0, 7); g.fill();
  });
}

export function kolamTex(color = '#FFFFFF', accent = '#E9A3B5') {
  return canvasTex(1024, 1024, (g, w) => {
    const n = 7, s = w / (n + 1);
    g.strokeStyle = color; g.lineWidth = 7; g.lineCap = 'round';
    g.fillStyle = color;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) {
      const x = i * s, y = j * s;
      const d = Math.abs(i - (n + 1) / 2) + Math.abs(j - (n + 1) / 2);
      if (d > (n - 1) / 2 + 0.01) continue;
      g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
      g.beginPath(); g.arc(x, y, s * 0.42, (i + j) % 2 ? 0 : Math.PI / 2, ((i + j) % 2 ? 0 : Math.PI / 2) + Math.PI * 1.5); g.stroke();
    }
    // lotus petals in accent
    g.translate(w / 2, w / 2); g.fillStyle = accent;
    for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, -w * 0.06, w * 0.022, w * 0.05, 0, 0, 7); g.fill(); }
    g.beginPath(); g.arc(0, 0, w * 0.025, 0, 7); g.fillStyle = '#F3AE45'; g.fill();
  });
}

export function stripeTex(a, b, n = 10, vertical = true) {
  return canvasTex(256, 256, (g, w) => {
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; vertical ? g.fillRect((i * w) / n, 0, w / n, w) : g.fillRect(0, (i * w) / n, w, w / n); }
  });
}

export function embroideryTex(base, colors) {
  // radial umbrella texture (used on a cone): u around, v along slope
  return canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const seg = 8;
    for (let i = 0; i < seg; i++) {
      const x = (i / seg) * w;
      g.fillStyle = colors[i % colors.length]; g.fillRect(x, 0, 6, h);
      for (let k = 0; k < 6; k++) {
        const cx = x + w / seg / 2, cy = 30 + k * 36;
        g.fillStyle = colors[(i + k) % colors.length];
        g.beginPath(); g.arc(cx, cy, 10 + (k % 2) * 4, 0, 7); g.fill();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(cx, cy, 3.5, 0, 7); g.fill();
      }
    }
    g.fillStyle = colors[1]; g.fillRect(0, h - 40, w, 26);
    for (let x = 0; x < w; x += 20) { g.fillStyle = colors[(x / 20) % colors.length | 0]; g.beginPath(); g.moveTo(x, h - 14); g.lineTo(x + 10, h); g.lineTo(x + 20, h - 14); g.fill(); }
  });
}

// ---------- props ----------
export function chhatri(parent, p, { r = 1.5, h = 3.4, tex, tassel = C.marigold, tilt = 0, s = 1, pole = gold() } = {}) {
  const g = group(parent, { p, s });
  cyl(0.035, 0.035, h, pole, g, { p: [0, h / 2, 0] });
  const head = group(g, { p: [0, h, 0], r: [tilt, 0, 0] });
  const dome = new THREE.SphereGeometry(r, 48, 12, 0, Math.PI * 2, 0, Math.PI * 0.42);
  dome.scale(1, 0.55, 1); dome.translate(0, -r * 0.55 * Math.cos(Math.PI * 0.42) - 0.0, 0);
  const canopy = mesh(dome, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 }), head, { p: [0, -0.05, 0] });
  const rimY = -0.05;
  const rimR = r * Math.sin(Math.PI * 0.42);
  // valance skirt
  const skirt = new THREE.CylinderGeometry(rimR, rimR * 1.02, r * 0.22, 48, 1, true);
  mesh(skirt, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 }), head, { p: [0, rimY - r * 0.11, 0] });
  // finial
  lathe([[0.06, 0.1], [0.1, 0.2], [0.04, 0.3], [0.07, 0.36], [0, 0.5]], gold(), head, { p: [0, r * 0.3, 0] });
  // tassels around rim
  const items = [], n = 28;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    items.push({ p: [Math.cos(a) * rimR, rimY - r * 0.22 - 0.1, Math.sin(a) * rimR], s: [0.05, 0.12, 0.05], c: i % 2 ? tassel : C.blush });
  }
  instanced(new THREE.SphereGeometry(1, 8, 6), flowerMat(), items, head);
  torus(rimR, 0.03, gold(), head, { p: [0, rimY, 0], r: [Math.PI / 2, 0, 0], seg: 48 });
  g.userData.head = head;
  return g;
}

export function hangingBell(parent, p, { len = 1.2, s = 1 } = {}) {
  const pivot = group(parent, { p, s });
  const chain = [];
  for (let i = 0; i < 10; i++) chain.push({ p: [0, -i * (len / 10), 0], s: 0.035, c: C.brass });
  instanced(new THREE.TorusGeometry(1, 0.35, 6, 10), brass(), chain.map((c, i) => ({ ...c, r: [0, i % 2 ? Math.PI / 2 : 0, 0], s: [0.05, 0.07, 0.05] })), pivot);
  const bell = group(pivot, { p: [0, -len, 0] });
  lathe([[0, 0.02], [0.08, 0], [0.12, -0.08], [0.15, -0.25], [0.2, -0.4], [0.24, -0.44], [0.2, -0.43], [0, -0.42]], brass(), bell);
  sphere(0.05, brass(), bell, { p: [0, -0.42, 0] });
  // tassel
  strand(bell, [0, -0.47, 0], 0.18, { spacing: 0.05, size: 0.03, colors: [C.rose, C.marigold] });
  pivot.userData.bell = bell;
  return pivot;
}

export function chowki(parent, p, { w = 2.2, d = 1.3, h = 0.55, top = gold(), legs = gold(), cloth = null, s = 1, ry = 0 } = {}) {
  const g = group(parent, { p, s, r: [0, ry, 0] });
  box(w, 0.1, d, top, g, { p: [0, h, 0], radius: 0.03 });
  box(w * 0.96, 0.12, d * 0.96, top, g, { p: [0, h - 0.11, 0] });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lathe([[0.07, 0], [0.1, 0.06], [0.05, 0.15], [0.08, h * 0.5], [0.05, h * 0.8], [0.07, h - 0.1]], legs, g, { p: [x * (w / 2 - 0.12), 0, z * (d / 2 - 0.12)], seg: 12 });
  if (cloth) box(w * 0.9, 0.03, d * 1.02, cloth, g, { p: [0, h + 0.06, 0] });
  return g;
}

export function cushion(parent, p, { w = 0.5, h = 0.5, d = 0.16, m, r = [0, 0, 0] } = {}) {
  const geo = new THREE.SphereGeometry(0.5, 16, 12);
  geo.scale(w, h, d * 2);
  return mesh(geo, m, parent, { p, r });
}

export function chandelier(parent, p, { r = 0.9, tiers = 2, s = 1 } = {}) {
  const g = group(parent, { p, s });
  const gm = gold();
  cyl(0.02, 0.02, 1.2, gm, g, { p: [0, 0.6, 0], cast: false });
  lathe([[0, -0.3], [0.08, -0.25], [0.14, -0.05], [0.08, 0.2], [0.05, 0.4], [0, 0.45]], gm, g);
  const crystals = [], candles = [];
  for (let t = 0; t < tiers; t++) {
    const R = r * (1 - t * 0.38), y = -0.1 + t * 0.42, n = 8 - t * 2;
    torus(R, 0.025, gm, g, { p: [0, y, 0], r: [Math.PI / 2, 0, 0], cast: false });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R;
      lathe([[0.06, 0], [0.07, 0.03], [0.03, 0.05]], gm, g, { p: [x, y, z], seg: 10, cast: false });
      candles.push([x, y + 0.05, z]);
      for (let k = 0; k < 3; k++) crystals.push({ p: [Math.cos(a + 0.4) * R, y - 0.1 - k * 0.09, Math.sin(a + 0.4) * R], s: [0.03, 0.05, 0.03], c: '#FFFFFF' });
    }
    // swags of crystals
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; crystals.push({ p: [Math.cos(a) * R * 0.95, y - 0.12 - Math.abs(Math.sin(a * n / 2)) * 0.12, Math.sin(a) * R * 0.95], s: 0.022, c: '#FFFFFF' }); }
  }
  instanced(new THREE.OctahedronGeometry(1), mat('#ffffff', { metal: 0.2, rough: 0.05, emissive: '#fff4dd', ei: 0.25 }), crystals, g);
  const cm = mat(C.ivory, { emissive: '#fff1d6', ei: 0.3 });
  candles.forEach((c) => { cyl(0.025, 0.025, 0.14, cm, g, { p: [c[0], c[1] + 0.07, c[2]], seg: 8, cast: false }); });
  g.userData.candles = candles.map((c) => [c[0], c[1] + 0.16, c[2]]);
  return g;
}

export function discoBall(parent, p, { r = 0.45, tint = '#F3E6EE', s = 1 } = {}) {
  const g = group(parent, { p, s });
  const geo = new THREE.IcosahedronGeometry(r, 3);
  const ball = mesh(geo, new THREE.MeshStandardMaterial({ color: tint, metalness: 1, roughness: 0.12, flatShading: true, envMapIntensity: 1.6 }), g);
  g.userData.ball = ball;
  return g;
}

export function gramophone(parent, p, { s = 1, ry = 0 } = {}) {
  const g = group(parent, { p, s, r: [0, ry, 0] });
  const wood = mat('#7A4E33', { rough: 0.5 }), gm = gold();
  box(0.9, 0.38, 0.9, wood, g, { p: [0, 0.19, 0], radius: 0.04 });
  box(0.94, 0.05, 0.94, gm, g, { p: [0, 0.02, 0] });
  box(0.94, 0.04, 0.94, gm, g, { p: [0, 0.38, 0] });
  for (let i = 0; i < 3; i++) sphere(0.035, gm, g, { p: [-0.2 + i * 0.2, 0.18, 0.46], seg: 8 });
  const rec = group(g, { p: [0, 0.42, 0] });
  cyl(0.38, 0.38, 0.02, mat('#2A2226', { rough: 0.3 }), rec, { seg: 40 });
  cyl(0.11, 0.11, 0.024, mat(C.rose), rec, { seg: 24 });
  torus(0.25, 0.004, mat('#4a3e44', { rough: 0.2 }), rec, { r: [Math.PI / 2, 0, 0], seg: 40, cast: false });
  // tone arm + horn
  cyl(0.04, 0.05, 0.25, gm, g, { p: [0.33, 0.5, -0.33] });
  tube([[0.33, 0.62, -0.33], [0.25, 0.75, -0.2], [0.05, 0.9, 0.05], [-0.25, 1.15, 0.35]], 0.05, gm, g, { seg: 24 });
  const horn = lathe(Array.from({ length: 14 }, (_, i) => { const t = i / 13; return [0.05 + Math.pow(t, 2.6) * 0.72, t * 1.05]; }),
    new THREE.MeshStandardMaterial({ color: '#E7B2A5', metalness: 0.85, roughness: 0.28, side: THREE.DoubleSide }), g, { p: [-0.25, 1.15, 0.35], r: [-1.05, 0.0, 0.35], seg: 36 });
  g.userData.record = rec;
  g.userData.horn = horn;
  return g;
}

export function sofa(parent, p, { w = 2, m, cushionM, ry = 0, s = 1, legM = gold() } = {}) {
  const g = group(parent, { p, s, r: [0, ry, 0] });
  box(w, 0.35, 0.8, m, g, { p: [0, 0.42, 0], radius: 0.08 });
  box(w, 0.75, 0.22, m, g, { p: [0, 0.75, -0.32], radius: 0.1 });
  box(0.2, 0.55, 0.8, m, g, { p: [-w / 2 + 0.06, 0.62, 0], radius: 0.08 });
  box(0.2, 0.55, 0.8, m, g, { p: [w / 2 - 0.06, 0.62, 0], radius: 0.08 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) cyl(0.04, 0.03, 0.25, legM, g, { p: [x * (w / 2 - 0.12), 0.12, z * 0.3], seg: 8 });
  if (cushionM) { cushion(g, [-w / 4, 0.85, -0.12], { w: 0.5, h: 0.45, m: cushionM[0], r: [-0.2, 0, 0.1] }); cushion(g, [w / 4, 0.85, -0.12], { w: 0.5, h: 0.45, m: cushionM[1] ?? cushionM[0], r: [-0.2, 0, -0.1] }); }
  return g;
}

export function fairyLights(parent, a, b, sag, { n = 30, color = '#FFE6A8' } = {}) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]); }
  const m = mat(color, { emissive: color, ei: 1.6 });
  instanced(new THREE.SphereGeometry(1, 6, 4), m, pts.map((p) => ({ p, s: 0.035 })), parent);
  pts.forEach((p, i) => { if (i % 3 === 0) glow(parent, p, 0.35, color, 0.35); });
}

export function butterfly(parent, { color = '#F4B6C6' } = {}) {
  const g = group(parent);
  const wingGeo = new THREE.CircleGeometry(0.16, 12);
  wingGeo.scale(1, 1.3, 1);
  const wm = mat(color, { side: THREE.DoubleSide, rough: 0.6 });
  const l = group(g), r = group(g);
  mesh(wingGeo, wm, l, { p: [-0.14, 0, 0], r: [-Math.PI / 2, 0, 0], cast: false });
  mesh(wingGeo, wm, r, { p: [0.14, 0, 0], r: [-Math.PI / 2, 0, 0], cast: false });
  cyl(0.015, 0.015, 0.22, mat('#5a3a3a'), g, { r: [Math.PI / 2, 0, 0], seg: 6 });
  g.userData.wings = [l, r];
  return g;
}

export function parrot(parent, p, { s = 1, ry = 0 } = {}) {
  const g = group(parent, { p, s, r: [0, ry, 0] });
  const green = mat('#7DBA6A'), dark = mat('#4F8E4A');
  sphere(0.14, green, g, { p: [0, 0.16, 0], s: [0.9, 1.2, 1] });
  sphere(0.1, green, g, { p: [0, 0.36, 0.05] });
  cone(0.045, 0.1, mat('#E05A4E'), g, { p: [0, 0.34, 0.15], r: [Math.PI / 2 + 0.6, 0, 0], seg: 8 });
  sphere(0.018, mat('#111'), g, { p: [0.06, 0.39, 0.1], seg: 6 });
  sphere(0.018, mat('#111'), g, { p: [-0.06, 0.39, 0.1], seg: 6 });
  box(0.06, 0.02, 0.45, dark, g, { p: [0, 0.05, -0.28], r: [0.6, 0, 0] });
  sphere(0.1, dark, g, { p: [0.09, 0.18, -0.03], s: [0.4, 1, 1.4] });
  sphere(0.1, dark, g, { p: [-0.09, 0.18, -0.03], s: [0.4, 1, 1.4] });
  torus(0.07, 0.012, mat('#E7769A'), g, { p: [0, 0.3, 0.04], r: [1.2, 0, 0], seg: 16 });
  return g;
}

export function lantern(parent, p, s = 1) {
  const l = group(parent, { p, s });
  const gm = gold();
  box(0.42, 0.05, 0.42, gm, l, { p: [0, 0.03, 0] });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.035, 0.66, 0.035, gm, l, { p: [a * 0.18, 0.38, b * 0.18] });
  box(0.42, 0.05, 0.42, gm, l, { p: [0, 0.72, 0] });
  cone(0.3, 0.26, gm, l, { p: [0, 0.88, 0], seg: 4, r: [0, Math.PI / 4, 0] });
  torus(0.06, 0.015, gm, l, { p: [0, 1.06, 0], seg: 12 });
  box(0.33, 0.6, 0.33, mat('#FFF0C9', { emissive: '#FFD58A', ei: 0.9, opacity: 0.6 }), l, { p: [0, 0.38, 0], cast: false });
  flame(l, [0, 0.22, 0], 0.22);
  glow(l, [0, 0.4, 0], 1.6, '#FFD58A', 0.45);
  return l;
}
