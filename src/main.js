import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { EVENTS, COUPLE, DRESS_TEXT } from './data.js';
import { flickerFlames, glowTexture, reseed } from './lib.js';
import { initAudio, startMusic, setSound, soundOn, sfx } from './audio.js';
import buildVinayak from './rooms/vinayak.js';
import buildNikasi from './rooms/nikasi.js';
import buildKalyanam from './rooms/kalyanam.js';
import buildMayra from './rooms/mayra.js';
import buildSangeet from './rooms/sangeet.js';
import buildBaraat from './rooms/baraat.js';
import buildShaadi from './rooms/shaadi.js';
import buildReception from './rooms/reception.js';
import buildCheckout from './rooms/checkout.js';

const BUILDERS = { vinayak: buildVinayak, nikasi: buildNikasi, kalyanam: buildKalyanam, mayra: buildMayra, sangeet: buildSangeet, baraat: buildBaraat, shaadi: buildShaadi, reception: buildReception, checkout: buildCheckout };
const params = new URLSearchParams(location.search);
const isMobile = matchMedia('(pointer: coarse)').matches || innerWidth < 760;

// ---------------- renderer / scene ----------------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: params.has('shot') });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.75 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(22, 1, 1, 200);
const AZ = Math.PI / 4;
let EL = innerHeight > innerWidth * 1.3 ? 0.66 : 0.58;
const target = new THREE.Vector3(0, 2.2, 0.9);
const RADIUS = 10.6;

const controls = new OrbitControls(camera, canvas);
controls.enablePan = false;
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.rotateSpeed = 0.6;
controls.minAzimuthAngle = AZ - 0.75;
controls.maxAzimuthAngle = AZ + 0.75;
controls.minPolarAngle = 0.55;
controls.maxPolarAngle = 1.32;
controls.target.copy(target);

// global lights
const hemi = new THREE.HemisphereLight('#fff6ea', '#e9d7c4', 1.4);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1dc', 2.4);
sun.position.set(9, 16, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(isMobile ? 1536 : 2048, isMobile ? 1536 : 2048);
Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 4;
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight('#f4e6ff', 0.5);
fill.position.set(-8, 6, 10);
scene.add(fill);

// ---------------- ambient particles ----------------
const petalGeo = new THREE.SphereGeometry(1, 6, 4);
const PETALS = 70;
const petals = new THREE.InstancedMesh(petalGeo, new THREE.MeshStandardMaterial({ roughness: 0.7 }), PETALS);
const pState = [];
for (let i = 0; i < PETALS; i++) pState.push({ x: (Math.random() - 0.5) * 16, y: Math.random() * 10, z: (Math.random() - 0.5) * 16, s: 0.04 + Math.random() * 0.04, ph: Math.random() * 10, sp: 0.25 + Math.random() * 0.35 });
petals.frustumCulled = false;
scene.add(petals);
const moteGeo = new THREE.BufferGeometry();
const MOTES = 90, moteArr = new Float32Array(MOTES * 3), moteSeed = [];
for (let i = 0; i < MOTES; i++) { moteSeed.push([(Math.random() - 0.5) * 14, Math.random() * 7, (Math.random() - 0.5) * 14, Math.random() * 10]); }
moteGeo.setAttribute('position', new THREE.BufferAttribute(moteArr, 3));
const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ map: glowTexture(), size: 0.35, color: '#ffe7b0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
motes.frustumCulled = false;
scene.add(motes);

// burst particles (tap feedback)
const BURST = 160;
const burst = new THREE.InstancedMesh(petalGeo, new THREE.MeshStandardMaterial({ roughness: 0.6 }), BURST);
burst.frustumCulled = false;
const bState = Array.from({ length: BURST }, () => ({ life: 0 }));
let bIdx = 0;
scene.add(burst);
const tmpO = new THREE.Object3D(), tmpC = new THREE.Color();
export function petalBurst(p, colors = ['#F4CCD4', '#E9A3B5', '#F7E1A1', '#FFFDF4'], n = 36, power = 1) {
  for (let i = 0; i < n; i++) {
    const b = bState[bIdx]; bIdx = (bIdx + 1) % BURST;
    const a = Math.random() * Math.PI * 2, up = 2 + Math.random() * 3;
    Object.assign(b, { life: 1.6 + Math.random(), x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * (0.8 + Math.random() * 1.8) * power, vy: up * power, vz: Math.sin(a) * (0.8 + Math.random() * 1.8) * power, s: 0.05 + Math.random() * 0.04, ph: Math.random() * 6 });
    burst.setColorAt(bIdx, tmpC.set(colors[i % colors.length]));
  }
  burst.instanceColor.needsUpdate = true;
}
for (let i = 0; i < BURST; i++) burst.setColorAt(i, tmpC.set('#fff'));

// ---------------- rooms ----------------
const rooms = new Map();
let current = -1, busy = false;
const hintSprites = [];
function getRoom(i) {
  const ev = EVENTS[i];
  if (rooms.has(ev.id)) return rooms.get(ev.id);
  reseed(1000 + i * 77);
  const root = new THREE.Group();
  const hotspots = [];
  const api = {
    root, ev, burst: petalBurst, sfx,
    hot(obj, fn, hint = true) { hotspots.push({ obj, fn, hint }); return obj; },
  };
  const room = BUILDERS[ev.id](api) || {};
  root.updateMatrixWorld(true);
  // tiny props don't need to cast shadows: halves the shadow-pass cost on phones
  const ws = new THREE.Vector3();
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    o.getWorldScale(ws);
    if (o.geometry.boundingSphere.radius * Math.max(ws.x, ws.y, ws.z) < 0.16) o.castShadow = false;
  });
  const bb = new THREE.Box3();
  for (const h of hotspots) {
    if (h.hint === false) continue;
    if (Array.isArray(h.hint)) { addHint(root, h.hint, h.obj); continue; }
    bb.setFromObject(h.obj);
    addHint(root, [(bb.min.x + bb.max.x) / 2, bb.max.y + 0.35, (bb.min.z + bb.max.z) / 2], h.obj);
  }
  room.root = root; room.hotspots = hotspots; room.ev = ev;
  root.visible = false;
  scene.add(root);
  rooms.set(ev.id, room);
  return room;
}
function addHint(root, p, obj) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#fff3c4', transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  sp.position.set(...p); sp.scale.setScalar(0.6); sp.renderOrder = 10;
  root.add(sp);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false, opacity: 0.9 }));
  ring.renderOrder = 11; sp.add(ring); ring.scale.setScalar(1 / 0.6);
  sp.userData.ring = ring;
  obj.userData.hint = sp;
  hintSprites.push(sp);
}

// lighting presets per room
function applyLook(room, instant) {
  const L = Object.assign({ hemiSky: '#fff3e6', hemiGround: '#d9c2b0', hemi: 0.95, sun: '#ffeccf', sunI: 3.0, sunPos: [9, 16, 7], fill: 0.35, exposure: 0.95, env: 0.5, petals: ['#F4CCD4', '#E9A3B5', '#FFFDF4'], motes: 0, petalsOn: 1 }, room.look || {});
  const d = instant ? 0 : 1.2;
  gsap.to(hemi.color, { ...hex(L.hemiSky), duration: d });
  gsap.to(hemi.groundColor, { ...hex(L.hemiGround), duration: d });
  gsap.to(hemi, { intensity: L.hemi, duration: d });
  gsap.to(sun.color, { ...hex(L.sun), duration: d });
  gsap.to(sun, { intensity: L.sunI, duration: d });
  gsap.to(sun.position, { x: L.sunPos[0], y: L.sunPos[1], z: L.sunPos[2], duration: d });
  gsap.to(fill, { intensity: L.fill, duration: d });
  gsap.to(renderer, { toneMappingExposure: L.exposure, duration: d });
  gsap.to(scene, { environmentIntensity: L.env, duration: d });
  gsap.to(motes.material, { opacity: L.motes, duration: d });
  petalsOn = L.petalsOn;
  for (let i = 0; i < PETALS; i++) petals.setColorAt(i, tmpC.set(L.petals[i % L.petals.length]));
  petals.instanceColor.needsUpdate = true;
  const [a, b] = room.ev.sky;
  document.documentElement.style.setProperty('--sky-a', a);
  document.documentElement.style.setProperty('--sky-b', b);
  document.documentElement.style.setProperty('--accent', room.ev.accent);
  document.body.classList.toggle('night', !!room.ev.night);
}
let petalsOn = 1;
const hex = (h) => { const c = new THREE.Color(h); return { r: c.r, g: c.g, b: c.b }; };

const RIGHT = new THREE.Vector3(Math.cos(AZ), 0, -Math.sin(AZ));
export function goTo(i, dir = 1) {
  i = (i + EVENTS.length) % EVENTS.length;
  if (i === current || busy) return;
  const next = getRoom(i);
  const prev = current >= 0 ? getRoom(current) : null;
  busy = true;
  current = i;
  if (prev) buzz(6);
  document.getElementById('card').classList.remove('expanded');
  renderCard(i, dir);
  applyLook(next, !prev);
  next.root.visible = true;
  if (prev) {
    sfx.whoosh();
    const off = RIGHT.clone().multiplyScalar(30 * dir);
    next.root.position.copy(off);
    next.root.rotation.y = -0.5 * dir;
    gsap.to(prev.root.position, { x: -off.x, z: -off.z, y: -1, duration: 1.15, ease: 'power3.inOut' });
    gsap.to(prev.root.rotation, { y: 0.5 * dir, duration: 1.15, ease: 'power3.inOut', onComplete: () => { prev.root.visible = false; prev.root.position.set(0, 0, 0); prev.root.rotation.y = 0; } });
    gsap.to(next.root.position, { x: 0, y: 0, z: 0, duration: 1.15, ease: 'power3.inOut' });
    gsap.to(next.root.rotation, { y: 0, duration: 1.15, ease: 'power3.inOut', onComplete: () => { busy = false; } });
  } else { busy = false; }
  // prebuild neighbour so next swipe is instant
  setTimeout(() => getRoom((i + dir + EVENTS.length) % EVENTS.length), 1400);
  history.replaceState(null, '', '#' + EVENTS[i].id);
}

// ---------------- camera fit ----------------
const sideLayout = () => innerWidth >= 900 || (innerWidth > innerHeight && innerHeight < 520);
function safeRect() {
  const W = innerWidth, H = innerHeight;
  if (document.body.classList.contains('clean')) return { x: 0, y: 0, w: W, h: H };
  const card = document.getElementById('card').getBoundingClientRect();
  const top = document.getElementById('topbar').getBoundingClientRect().bottom + 6;
  if (sideLayout()) return { x: 0, y: top, w: card.left - 10, h: H - top };
  return { x: 0, y: top, w: W, h: card.top - top + 18 };
}
const view = { ox: 0, oy: 0 };
function fit(animate) {
  const W = innerWidth, H = innerHeight;
  const r = safeRect();
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  const fpx = (H / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const R = W < 900 ? RADIUS * 0.93 : RADIUS;
  const fitPx = Math.min(r.w * 0.5, r.h * 0.56) * 0.98;
  const dist = (fpx * R) / fitPx;
  const ox = W / 2 - cx, oy = H / 2 - cy;
  controls.minDistance = dist * 0.5;
  controls.maxDistance = dist * 1.25;
  const cur = camera.position.distanceTo(controls.target);
  const k = dist / (camPlaced ? (baseDist || cur) : cur);
  baseDist = dist;
  if (!camPlaced) { placeCamera(dist); Object.assign(view, { ox, oy }); applyView(); return; }
  const to = camera.position.clone().sub(controls.target).multiplyScalar(k).add(controls.target);
  if (animate) {
    gsap.to(view, { ox, oy, duration: 0.7, ease: 'power2.out', onUpdate: applyView });
    gsap.to(camera.position, { x: to.x, y: to.y, z: to.z, duration: 0.7, ease: 'power2.out' });
  } else { Object.assign(view, { ox, oy }); camera.position.copy(to); applyView(); }
}
function applyView() {
  const W = innerWidth, H = innerHeight;
  camera.setViewOffset(W, H, view.ox, view.oy, W, H);
  camera.updateProjectionMatrix();
}
function resize() {
  const el = innerHeight > innerWidth * 1.3 ? 0.66 : 0.58;
  if (el !== EL) { EL = el; camPlaced = false; }
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  fit(false);
}
let baseDist = 0, camPlaced = false;
function placeCamera(dist) {
  camera.position.set(target.x + dist * Math.cos(EL) * Math.sin(AZ), target.y + dist * Math.sin(EL), target.z + dist * Math.cos(EL) * Math.cos(AZ));
  camera.lookAt(target);
  camPlaced = true;
}
function recentre() {
  const dist = baseDist;
  const to = new THREE.Vector3(target.x + dist * Math.cos(EL) * Math.sin(AZ), target.y + dist * Math.sin(EL), target.z + dist * Math.cos(EL) * Math.cos(AZ));
  gsap.to(camera.position, { x: to.x, y: to.y, z: to.z, duration: 1, ease: 'power2.inOut' });
}
let fitT;
new ResizeObserver(() => { clearTimeout(fitT); fitT = setTimeout(() => fit(true), 60); }).observe(document.getElementById('card'));
addEventListener('resize', () => resize());

// ---------------- picking ----------------
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let down = null, lastInteract = performance.now();
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; lastInteract = performance.now(); });
canvas.addEventListener('pointerup', (e) => {
  if (!down) return;
  const dx = e.clientX - down.x, dy = e.clientY - down.y, dtm = performance.now() - down.t;
  const moved = Math.hypot(dx, dy);
  if (moved < 8 && dtm < 500) tap(e.clientX, e.clientY);
  else if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3 && Math.abs(dx) / dtm > 0.35) {
    // a flick on the venue walks to the next / previous celebration; slow drags just rotate
    goTo(dx < 0 ? current + 1 : current - 1, dx < 0 ? 1 : -1);
    recentre();
    hideSwipeHint();
  }
  down = null;
});
canvas.addEventListener('pointermove', (e) => {
  if (isMobile || current < 0) return;
  const h = pick(e.clientX, e.clientY);
  canvas.style.cursor = h ? 'pointer' : 'grab';
});
function pick(x, y) {
  const room = getRoom(current);
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const objs = room.hotspots.map((h) => h.obj);
  const hits = ray.intersectObjects(objs, true);
  if (!hits.length) return null;
  let o = hits[0].object;
  while (o) { const h = room.hotspots.find((hs) => hs.obj === o); if (h) return { h, point: hits[0].point }; o = o.parent; }
  return null;
}
function hideSwipeHint() { document.getElementById('swipe-hint')?.classList.add('gone'); }
const buzz = (ms = 8) => { try { navigator.vibrate?.(ms); } catch (e) { /* no haptics */ } };
let lastTapT = 0;
function tap(x, y) {
  const r = pick(x, y);
  const t = performance.now();
  if (!r) { if (t - lastTapT < 320) recentre(); lastTapT = t; return; }
  buzz(10);
  r.h.fn(r.point);
  const hint = r.h.obj.userData.hint;
  if (hint) gsap.to(hint.material, { opacity: 0, duration: 0.5, onComplete: () => (hint.visible = false) });
  if (hint) gsap.to(hint.userData.ring.material, { opacity: 0, duration: 0.5 });
}

// ---------------- loop ----------------
const clock = new THREE.Clock();
let frame = 0;
const recBtn = document.getElementById('recentre');
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  controls.update();
  flickerFlames(t);
  for (const room of rooms.values()) if (room.root.visible && room.update) room.update(t, dt);
  // idle drift
  const idle = (performance.now() - lastInteract) / 1000;
  if (idle > 6 && current >= 0) { const r = getRoom(current).root; if (!busy) r.rotation.y += (Math.sin(t * 0.25) * 0.09 - r.rotation.y) * 0.02; }
  // petals
  for (let i = 0; i < PETALS; i++) {
    const p = pState[i];
    p.y -= dt * p.sp; if (p.y < -0.3) { p.y = 9 + Math.random() * 2; p.x = (Math.random() - 0.5) * 16; p.z = (Math.random() - 0.5) * 16; }
    tmpO.position.set(p.x + Math.sin(t * 0.7 + p.ph) * 0.6, p.y, p.z + Math.cos(t * 0.5 + p.ph) * 0.4);
    tmpO.rotation.set(t * 1.3 + p.ph, t + p.ph, 0);
    const s = p.s * petalsOn; tmpO.scale.set(s * 1.2, s * 0.25, s);
    tmpO.updateMatrix(); petals.setMatrixAt(i, tmpO.matrix);
  }
  petals.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < MOTES; i++) {
    const m = moteSeed[i];
    moteArr[i * 3] = m[0] + Math.sin(t * 0.3 + m[3]) * 0.8; moteArr[i * 3 + 1] = m[1] + Math.sin(t * 0.5 + m[3] * 2) * 0.5; moteArr[i * 3 + 2] = m[2] + Math.cos(t * 0.35 + m[3]) * 0.8;
  }
  moteGeo.attributes.position.needsUpdate = true;
  motes.material.size = 0.28 + Math.sin(t * 2) * 0.04;
  // bursts
  for (let i = 0; i < BURST; i++) {
    const b = bState[i];
    if (b.life > 0) {
      b.life -= dt; b.vy -= 4.2 * dt; b.vx *= 0.985; b.vz *= 0.985;
      if (b.vy < -1.2) b.vy = -1.2;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      tmpO.position.set(b.x + Math.sin(t * 3 + b.ph) * 0.05, b.y, b.z);
      tmpO.rotation.set(t * 4 + b.ph, t * 2, 0);
      const s = b.s * Math.min(1, b.life * 2); tmpO.scale.set(s * 1.3, s * 0.3, s);
    } else tmpO.scale.setScalar(0);
    tmpO.updateMatrix(); burst.setMatrixAt(i, tmpO.matrix);
  }
  burst.instanceMatrix.needsUpdate = true;
  for (const h of hintSprites) if (h.visible) { const k = 1 + Math.sin(t * 3) * 0.18; h.scale.setScalar(0.5 * k); h.material.opacity = 0.55 + Math.sin(t * 3) * 0.25; }
  if (camPlaced && (frame++ % 15 === 0)) {
    const off = camera.position.clone().sub(controls.target);
    const az = Math.atan2(off.x, off.z), moved = Math.abs(az - AZ) > 0.12 || Math.abs(off.length() / baseDist - 1) > 0.08;
    recBtn.classList.toggle('show', moved);
  }
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

// ---------------- UI ----------------
const $ = (s) => document.querySelector(s);
const ord = (n) => n + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10 > 3 || Math.floor(n / 10) === 1 ? 0 : n % 10] || 'th');
const dayNo = (d) => d - 15;

function chips() {
  const el = $('#chips');
  el.innerHTML = EVENTS.map((e, i) => `<button data-i="${i}">${e.name}${e.name2 ? ' ' + e.name2.replace('& ', '& ') : ''}</button>`).join('');
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) goTo(+b.dataset.i, +b.dataset.i > current ? 1 : -1); });
}
function renderCard(i, dir) {
  const e = EVENTS[i];
  const body = $('#card-body');
  const html = `
    <div class="kicker">Day ${dayNo(e.date)} · ${e.day}<span class="kdate">, ${e.date} Jan</span></div>
    <h1 class="title">${e.name}${e.name2 ? ` <span>${e.name2}</span>` : ''}</h1>
    <div class="when"><span class="dnum">${e.date}<sup>${ord(e.date).slice(-2)}</sup></span><span class="month">January ’27</span></div>
    <ul class="lines">${e.lines.map((l) => `<li>${l}</li>`).join('')}</ul>
    <div class="at">at</div>
    <div class="venue">${e.venue}</div>
    <div class="addr">${e.sub ? `<b>${e.sub}</b> · ` : ''}${e.address}</div>
    <div class="actions">
      <a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.maps)}">${ICON.pin}Directions</a>
      <button class="btn" data-cal="${i}">${ICON.cal}Save the date</button>
      ${e.dress ? `<button class="btn" data-dress="${i}">${ICON.dress}Dress code</button>` : ''}
    </div>
    ${e.note ? `<div class="note">${e.note}</div>` : ''}
    <div class="tap">✦ ${e.tap}</div>
    <button class="more" aria-label="More details"><span>Details</span><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>`;
  const out = body.cloneNode(false);
  gsap.to(body, { opacity: 0, x: -24 * dir, duration: 0.25, onComplete: () => {
    body.innerHTML = html;
    gsap.fromTo(body, { opacity: 0, x: 24 * dir }, { opacity: 1, x: 0, duration: 0.45, ease: 'power2.out' });
  } });
  void out;
  $('#count').textContent = `${i + 1} / ${EVENTS.length}`;
  document.querySelectorAll('#chips button').forEach((b, k) => b.classList.toggle('on', k === i));
  const on = document.querySelector('#chips button.on');
  on?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  document.querySelectorAll('#dots i').forEach((d, k) => d.classList.toggle('on', k === i));
}
const ICON = {
  pin: '<svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  dress: '<svg viewBox="0 0 24 24"><path d="M9 3h6l-1 4 4 13H6l4-13z"/><path d="M10 7h4"/></svg>',
};

function calendar(i) {
  const e = EVENTS[i];
  const s = new Date(e.start), en = new Date(s.getTime() + e.hours * 3600e3);
  const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const title = `${e.name}${e.name2 ? ' ' + e.name2 : ''} · ${COUPLE.a} & ${COUPLE.b}`;
  const loc = `${e.venue}${e.sub ? ' (' + e.sub + ')' : ''}, ${e.address}`;
  const details = e.lines.join(' | ');
  const iOS = /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document;
  if (iOS) {
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//JV//Invite//EN', 'BEGIN:VEVENT', `UID:${e.id}-jv-2027`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(s)}`, `DTEND:${fmt(en)}`, `SUMMARY:${title}`, `LOCATION:${loc.replace(/,/g, '\\,')}`, `DESCRIPTION:${details}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = `${e.id}.ics`; a.click();
  } else {
    window.open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${fmt(s)}/${fmt(en)}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(loc)}&ctz=Asia/Kolkata`, '_blank');
  }
}
function openSheet(id, html) {
  const m = $(id); if (html) m.querySelector('.sheet-body').innerHTML = html;
  m.classList.add('open');
}
document.addEventListener('click', (ev) => {
  const c = ev.target.closest('[data-cal]'); if (c) calendar(+c.dataset.cal);
  const d = ev.target.closest('[data-dress]');
  if (d) {
    const e = EVENTS[+d.dataset.dress];
    openSheet('#dress', `<div class="kicker">Dress code</div><h2 class="title">${e.dressTitle}</h2><img src="/art/dress_${e.dress}.webp" alt="Outfit inspiration for ${e.dressTitle}"><p>${DRESS_TEXT[e.dress]}</p>`);
  }
  const j = ev.target.closest('[data-jump]');
  if (j) { $('#schedule').classList.remove('open'); goTo(+j.dataset.jump, +j.dataset.jump > current ? 1 : -1); }
  if (ev.target.closest('[data-close]') || ev.target.classList.contains('sheet')) ev.target.closest('.sheet')?.classList.remove('open');
});
document.getElementById('card').addEventListener('click', (ev) => { if (ev.target.closest('.more')) document.getElementById('card').classList.toggle('expanded'); });
$('#prev').onclick = () => { goTo(current - 1, -1); hideSwipeHint(); };
$('#next').onclick = () => { goTo(current + 1, 1); hideSwipeHint(); };
$('#recentre').onclick = () => recentre();
$('#sched-btn').onclick = () => {
  let html = '<div class="kicker">' + COUPLE.dates + '</div><h2 class="title">The Celebrations</h2>';
  [...new Set(EVENTS.map((e) => e.date))].forEach((d) => {
    html += `<h3>${EVENTS.find((e) => e.date === d).day}, ${ord(d)} January</h3>`;
    EVENTS.forEach((e, i) => { if (e.date === d) html += `<button class="row" data-jump="${i}"><span class="rn">${e.name}${e.name2 ? ' ' + e.name2 : ''}</span><span class="rt">${e.lines[0]}</span><span class="rv">${e.venue}${e.sub ? ' · ' + e.sub : ''}</span></button>`; });
  });
  openSheet('#schedule', html);
};
const sndBtn = $('#sound');
sndBtn.onclick = () => { setSound(!soundOn()); sndBtn.classList.toggle('off', !soundOn()); };
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') goTo(current + 1, 1); if (e.key === 'ArrowLeft') goTo(current - 1, -1); if (e.key === 'Escape') document.querySelectorAll('.sheet.open').forEach((s) => s.classList.remove('open')); });
// swipe on the card
let sx = null, sy = null;
$('#card').addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
$('#card').addEventListener('touchend', (e) => {
  if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) dx < 0 ? goTo(current + 1, 1) : goTo(current - 1, -1);
  else if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx) * 1.4) $('#card').classList.toggle('expanded', dy < 0);
  sx = null;
}, { passive: true });

$('#dots').innerHTML = EVENTS.map(() => '<i></i>').join('');

// ---------------- boot ----------------
async function boot() {
  await Promise.race([Promise.all([document.fonts.load('600 40px Cinzel'), document.fonts.load('40px "Pinyon Script"'), document.fonts.load('italic 600 40px "Cormorant Garamond"'), document.fonts.load('20px "EB Garamond"')]), new Promise((r) => setTimeout(r, 2500))]);
  chips();
  resize();
  const hashI = EVENTS.findIndex((e) => '#' + e.id === location.hash);
  const startI = params.has('room') ? +params.get('room') : Math.max(0, hashI);
  getRoom(startI);
  document.body.classList.add('ready');
  loop();
  const begin = () => {
    initAudio(); startMusic(); sfx.chime();
    document.body.classList.add('opened');
    setTimeout(() => { resize(); goTo(startI, 1); }, 650);
    setTimeout(() => document.getElementById('swipe-hint')?.classList.add('show'), 2600);
    setTimeout(hideSwipeHint, 9000);
  };
  if (params.has('clean')) document.body.classList.add('clean');
  if (params.has('nointro')) { document.body.classList.add('opened', 'skip'); resize(); goTo(startI, 1); }
  else $('#open').onclick = begin;
  window.__goto = (i) => { busy = false; goTo(i, 1); };
  window.__hot = () => getRoom(current).hotspots.forEach((h) => h.fn(new THREE.Vector3(0, 2, 0)));
  window.__cur = () => current;
  window.__info = () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries });
  window.__ready = true;
}
boot();
