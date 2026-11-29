// Cutaway mini-house shell (isometric diorama): floor slab, two thick walls with dark caps, porch, ground patch.
import * as THREE from 'three';
import { mat, canvasTex, box, group, mesh, C } from './lib.js';

export const S = 6;      // half floor size
export const WT = 0.32;  // wall thickness
export const WH = 6.4;   // wall height

const darkCap = () => mat('#4A3540', { rough: 0.6 });

function groundTex(tone) {
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = tone.base; g.fillRect(0, 0, w, h);
    // cobble pattern
    const sz = 34;
    for (let y = 0; y < h; y += sz * 0.62) {
      for (let x = (y / (sz * 0.62)) % 2 ? sz / 2 : 0; x < w; x += sz) {
        const l = Math.random() * 14 - 7;
        g.fillStyle = shade(tone.stone, l);
        g.beginPath(); g.roundRect(x + 2, y + 2, sz - 4, sz * 0.62 - 4, 7); g.fill();
      }
    }
    // radial fade to transparent
    g.globalCompositeOperation = 'destination-in';
    const gr = g.createRadialGradient(w / 2, h / 2, w * 0.26, w / 2, h / 2, w * 0.5);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
export function shade(hex, l) {
  const c = new THREE.Color(hex); c.offsetHSL(0, 0, l / 100); return '#' + c.getHexString();
}

// draws a wall face: base colour, dado, border band, optional pattern callback
export function wallTex({ top, dado, band = '#E2BC63', pattern, dadoH = 0.28, w = 1024, h = 544 }) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = top; g.fillRect(0, 0, w, h);
    if (pattern) pattern(g, w, h * (1 - dadoH));
    if (dado) {
      g.fillStyle = dado; g.fillRect(0, h * (1 - dadoH), w, h * dadoH);
      g.fillStyle = band; g.fillRect(0, h * (1 - dadoH) - 6, w, 6);
      // small diamond trim
      g.fillStyle = shade(band, -8);
      for (let x = 8; x < w; x += 22) { g.beginPath(); g.moveTo(x, h * (1 - dadoH) - 14); g.lineTo(x + 5, h * (1 - dadoH) - 9); g.lineTo(x, h * (1 - dadoH) - 4); g.lineTo(x - 5, h * (1 - dadoH) - 9); g.fill(); }
    }
    // skirting
    g.fillStyle = shade(dado || top, -14); g.fillRect(0, h - 10, w, 10);
    // top cornice shadow
    const gr = g.createLinearGradient(0, 0, 0, 24); gr.addColorStop(0, 'rgba(0,0,0,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, 24);
  });
}

export function floorTex(kind, a, b, n = 8) {
  return canvasTex(1024, 1024, (g, w, h) => {
    const s = w / n;
    if (kind === 'checker') {
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
    } else if (kind === 'diamond') {
      g.fillStyle = a; g.fillRect(0, 0, w, h);
      g.fillStyle = b;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
        const x = i * s, y = j * s; g.beginPath(); g.moveTo(x, y - s * 0.22); g.lineTo(x + s * 0.22, y); g.lineTo(x, y + s * 0.22); g.lineTo(x - s * 0.22, y); g.fill();
      }
      g.strokeStyle = shade(a, -6); g.lineWidth = 2;
      for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
    } else if (kind === 'planks') {
      for (let i = 0; i < n * 2; i++) {
        const y = i * (h / (n * 2));
        let x = (i % 3) * -90;
        while (x < w) { const L = 200 + Math.random() * 160; g.fillStyle = shade(a, Math.random() * 8 - 4); g.fillRect(x + 1, y + 1, L - 2, h / (n * 2) - 2); x += L; }
      }
      g.fillStyle = b; // gaps
    } else if (kind === 'tiles') {
      g.fillStyle = b; g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade(a, Math.random() * 4 - 2); g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); }
    } else if (kind === 'grass') {
      g.fillStyle = a; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { g.fillStyle = shade(Math.random() > 0.5 ? a : b, Math.random() * 10 - 5); const x = Math.random() * w, y = Math.random() * h; g.fillRect(x, y, 2, 5 + Math.random() * 5); }
    }
  });
}

// Floor decal (rangoli / kolam / rug) – transparent plane just above the floor
export function decal(parent, tex, size, p = [0, 0, 0], ry = 0) {
  return mesh(new THREE.PlaneGeometry(size[0], size[1]),
    new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }),
    parent, { p: [p[0], 0.012 + (p[1] || 0), p[2]], r: [-Math.PI / 2, 0, ry], cast: false });
}

// Arch panel mounted on a wall (jharokha / niche)
export function archShape(w, h) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2);
  s.quadraticCurveTo(-w / 2, h - w * 0.05, 0, h + w * 0.12);
  s.quadraticCurveTo(w / 2, h - w * 0.05, w / 2, h - w / 2);
  s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0);
  return s;
}
export function archPanel(parent, { w = 2, h = 3, frame = C.gold, fill = '#ffffff', fillMap = null, p, ry = 0, depth = 0.08 }) {
  const g = group(parent, { p, r: [0, ry, 0] });
  const outer = archShape(w, h);
  const hole = archShape(w - 0.24, h - 0.12);
  hole.curves.forEach(() => {});
  const frameGeo = new THREE.ExtrudeGeometry(outer, { depth, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 16 });
  mesh(frameGeo, mat(frame, { metal: frame === C.gold ? 1 : 0, rough: 0.35 }), g, { cast: false });
  const inner = new THREE.ShapeGeometry(archShape(w - 0.22, h - 0.11), 16);
  inner.translate(0, 0.055, 0);
  // normalise uvs for map
  const pos = inner.attributes.position, uv = [];
  for (let i = 0; i < pos.count; i++) uv.push(pos.getX(i) / (w - 0.22) + 0.5, pos.getY(i) / (h + w * 0.12));
  inner.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  mesh(inner, new THREE.MeshStandardMaterial({ color: fill, map: fillMap, roughness: 0.85 }), g, { p: [0, 0, depth + 0.025], cast: false });
  return g;
}

export function buildShell(root, cfg) {
  const shell = group(root);
  const fl = cfg.floorMat;
  const edge = mat(cfg.slabColor ?? '#EFE3CF');
  const dark = darkCap();
  // floor slab: [px, nx, py, ny, pz, nz]
  box(S * 2 + WT, 0.34, S * 2 + WT, [edge, edge, fl, dark, edge, edge], shell, { p: [-WT / 2, -0.17, -WT / 2], cast: false });
  box(S * 2 + WT + 0.04, 0.12, S * 2 + WT + 0.04, dark, shell, { p: [-WT / 2, -0.4, -WT / 2], cast: false });

  if (cfg.walls !== false) {
    const inner = new THREE.MeshStandardMaterial({ map: cfg.wallTexBack, roughness: 0.92 });
    const innerL = new THREE.MeshStandardMaterial({ map: cfg.wallTexLeft ?? cfg.wallTexBack, roughness: 0.92 });
    const outer = mat(cfg.exterior ?? '#EAD9C6');
    // back wall (along x) — faces: +x end, -x end, top, bottom, +z inner, -z outer
    box(S * 2 + WT, WH, WT, [dark, dark, dark, outer, inner, outer], shell, { p: [-WT / 2, WH / 2, -S - WT / 2] });
    // left wall (along z)
    box(WT, WH, S * 2, [innerL, outer, dark, outer, dark, outer], shell, { p: [-S - WT / 2, WH / 2, 0] });
    // thin cap lip
    box(S * 2 + WT + 0.04, 0.06, WT + 0.06, dark, shell, { p: [-WT / 2, WH + 0.03, -S - WT / 2], cast: false });
    box(WT + 0.06, 0.06, S * 2 + 0.02, dark, shell, { p: [-S - WT / 2, WH + 0.03, 0], cast: false });
    // cornice moulding inside
    const mould = mat(cfg.mould ?? C.ivory);
    box(S * 2, 0.16, 0.12, mould, shell, { p: [0, WH - 0.3, -S + 0.06], cast: false });
    box(0.12, 0.16, S * 2, mould, shell, { p: [-S + 0.06, WH - 0.3, 0], cast: false });
  }
  // porch / deck strip in front
  if (cfg.porch) {
    const pm = cfg.porchMat;
    box(S * 2 + WT, 0.22, 2.0, [edge, edge, pm, dark, edge, edge], shell, { p: [-WT / 2, -0.23, S + 1.0], cast: false });
    box(S * 2 + WT + 0.04, 0.12, 2.04, dark, shell, { p: [-WT / 2, -0.4, S + 1.0], cast: false });
  }
  // ground patch
  const gt = groundTex(cfg.ground ?? { base: '#EDE4D6', stone: '#E2D6C4' });
  mesh(new THREE.CircleGeometry(15, 64), new THREE.MeshStandardMaterial({ map: gt, transparent: true, roughness: 1, depthWrite: false }), shell,
    { p: [0, -0.46, 1], r: [-Math.PI / 2, 0, 0], cast: false });
  return shell;
}
