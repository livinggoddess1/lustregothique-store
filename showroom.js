/* Lustregothique showroom: a ruined concrete house, drawn in real time with three.js.
   Four rooms, one per part of the inventory. Drag to turn it, hover a room to light it,
   click a room (or its label) to walk in. Calls window.LG_enterRoom(key) when you enter. */
(() => {
const host = document.getElementById('showroom');
const labelsEl = document.getElementById('srLabels');
const ROOMS = window.LG_ROOMS || [];
if (!host) return;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let gl = null;
try { if (window.THREE) gl = new THREE.WebGLRenderer({antialias:true, alpha:true}); } catch (e) { gl = null; }
if (!gl) { host.closest('.showroom').classList.add('nogl'); return; }

/* ---------- renderer, scene, camera ---------- */
const renderer = gl;
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
host.appendChild(renderer.domElement);
renderer.domElement.setAttribute('aria-hidden', 'true');

const scene = new THREE.Scene();
const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 300);
const CAM_DIR = new THREE.Vector3(1, 0.82, 1).normalize();
const target = new THREE.Vector3(0, 0, 0);
cam.position.copy(CAM_DIR).multiplyScalar(80);
cam.lookAt(target);

scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8580, 1.25));
const sun = new THREE.DirectionalLight(0xffffff, 2.1);
sun.position.set(-18, 34, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left:-22, right:22, top:22, bottom:-22, near:1, far:90});
sun.shadow.bias = -0.0008;
sun.shadow.radius = 4;
scene.add(sun);

/* environment for the chrome: a soft studio gradient with two light bands */
{
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#ffffff'); g.addColorStop(.45, '#d9d6d0'); g.addColorStop(.55, '#55524e'); g.addColorStop(1, '#1d1c1b');
  x.fillStyle = g; x.fillRect(0, 0, 512, 256);
  x.fillStyle = '#ffffff'; x.fillRect(60, 40, 90, 50); x.fillRect(330, 30, 120, 40);
  const tex = new THREE.CanvasTexture(c); tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(tex).texture;
  tex.dispose(); pm.dispose();
}

/* concrete: a canvas texture with grain, stains and cracks */
function concreteTexture(seed){
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#bdbab4'; x.fillRect(0, 0, 256, 256);
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) { const v = 150 + rnd() * 90 | 0; x.fillStyle = `rgba(${v},${v - 3},${v - 7},${.25 + rnd() * .35})`; x.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 2); }
  for (let i = 0; i < 14; i++) { const r = 10 + rnd() * 40; const gx = rnd() * 256, gy = rnd() * 256; const g = x.createRadialGradient(gx, gy, 0, gx, gy, r); g.addColorStop(0, 'rgba(60,58,55,.22)'); g.addColorStop(1, 'rgba(60,58,55,0)'); x.fillStyle = g; x.fillRect(gx - r, gy - r, r * 2, r * 2); }
  x.strokeStyle = 'rgba(40,38,36,.35)'; x.lineWidth = 1;
  for (let i = 0; i < 6; i++) { x.beginPath(); let px = rnd() * 256, py = rnd() * 256; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (rnd() - .5) * 40; py += rnd() * 30; x.lineTo(px, py); } x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const concrete = new THREE.MeshStandardMaterial({map:concreteTexture(7), color:0xd4d1cb, roughness:.96, metalness:0});
const concreteDark = new THREE.MeshStandardMaterial({map:concreteTexture(19), color:0xa9a59f, roughness:1});
const floorMat = new THREE.MeshStandardMaterial({map:concreteTexture(31), color:0xe2dfd9, roughness:.9});
const white = new THREE.MeshStandardMaterial({color:0xf4f2ee, roughness:.8});
const black = new THREE.MeshStandardMaterial({color:0x1b1a19, roughness:.7});
const chrome = new THREE.MeshStandardMaterial({color:0xffffff, metalness:1, roughness:.06});
const steel = new THREE.MeshStandardMaterial({color:0x8d8a86, metalness:.9, roughness:.35});

const house = new THREE.Group();
scene.add(house);

/* ground: only catches the shadow, so the house floats on the paper */
const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.ShadowMaterial({opacity:.16}));
ground.rotation.x = -Math.PI / 2; ground.position.y = -1.6; ground.receiveShadow = true;
scene.add(ground);

/* plinth and floor */
const S = 10;                      // half size of the house
const plinth = new THREE.Mesh(new THREE.BoxGeometry(2 * S + 1, 1.6, 2 * S + 1), concreteDark);
plinth.position.y = -.8; plinth.castShadow = plinth.receiveShadow = true; house.add(plinth);

/* one floor tile per room: these light up when the room is hovered */
const QUAD = {atelier:[-1,-1], available:[1,-1], archive:[1,1], vault:[-1,1]};
const roomFloors = {}, roomHits = [];
for (const r of ROOMS) {
  const [qx, qz] = QUAD[r.key] || [0, 0];
  const m = new THREE.Mesh(new THREE.BoxGeometry(S - .7, .08, S - .7), floorMat.clone());
  m.position.set(qx * S / 2, .04, qz * S / 2); m.receiveShadow = true; house.add(m);
  m.material.emissive = new THREE.Color(0xffffff); m.material.emissiveIntensity = 0;
  roomFloors[r.key] = m;
  const hit = new THREE.Mesh(new THREE.BoxGeometry(S, 6, S), new THREE.MeshBasicMaterial({visible:false}));
  hit.position.set(qx * S / 2, 3, qz * S / 2); hit.userData.room = r.key; house.add(hit); roomHits.push(hit);
}

/* ---------- ruined walls, built from blocks ---------- */
let seed = 4242;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const blocks = [];
function wall(axis, fixed, from, to, h, opts = {}){
  for (let a = from; a < to; a += 1) {
    const c = a + .5;
    let top = h;
    if (opts.ruin) { const n = Math.sin(c * .9 + fixed) * 1.4 + Math.sin(c * .37) * 1.1 + rnd() * 1.2; top = Math.max(1, Math.round(h - Math.max(0, n) - (opts.ruin(c) || 0))); }
    for (let y = 0; y < top; y++) {
      if (opts.door && opts.door(c, y)) continue;
      if (opts.win && opts.win(c, y)) continue;
      const last = y === top - 1 && opts.ruin;
      const pos = axis === 'x' ? [c, y + .5, fixed] : [fixed, y + .5, c];
      blocks.push({pos, rot: last ? (rnd() - .5) * .25 : 0, sx: axis === 'x' ? 1 : .7, sz: axis === 'x' ? .7 : 1, sy: last ? .55 + rnd() * .45 : 1});
    }
  }
}
const H = 6;
// back wall of the atelier carries a tall window grid; the rest crumble toward the front
wall('x', -S, -S, 0, H, {ruin: c => 0, win: (c, y) => c > -8 && c < -2 && y >= 1 && y <= 4 && Math.round(c) % 2 !== 0});
wall('x', -S, 0, S, H, {ruin: c => c > 6 ? 2 : 0});
wall('z', -S, -S, S, H - 1, {ruin: c => (c > 2 ? 2.5 : 0), win: (c, y) => c > 3 && c < 7 && y >= 1 && y <= 2});
wall('z', S, -S, S, H - 1, {ruin: c => (c > 0 ? 2 : .5), door: (c, y) => c > 2 && c < 5 && y < 3});
wall('x', S, -S, S, 3, {ruin: c => 1, door: (c, y) => (c > -6 && c < -3) || (c > 3 && c < 6)});
// inner walls: a cross with doorways and an open hall in the middle
wall('x', 0, -S, -2.5, 4, {ruin: c => 1, door: (c, y) => c > -7 && c < -5 && y < 3});
wall('x', 0, 2.5, S, 4, {ruin: c => 1, door: (c, y) => c > 5 && c < 7 && y < 3});
wall('z', 0, -S, -2.5, 4, {ruin: c => .5, door: (c, y) => c > -7 && c < -5 && y < 3});
wall('z', 0, 2.5, S, 3, {ruin: c => 1, door: (c, y) => c > 5 && c < 7 && y < 3});
{
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const inst = new THREE.InstancedMesh(geo, concrete, blocks.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  blocks.forEach((b, i) => {
    e.set(b.rot * .6, 0, b.rot); q.setFromEuler(e);
    v.set(...b.pos); if (b.sy < 1) v.y -= (1 - b.sy) / 2;
    sc.set(b.sx * .99, b.sy * .99, b.sz * .99);
    m.compose(v, q, sc); inst.setMatrixAt(i, m);
  });
  inst.castShadow = inst.receiveShadow = true;
  house.add(inst);
}
// rubble on the floor and the ground
{
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const n = 46, inst = new THREE.InstancedMesh(geo, concreteDark, n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const outside = i < 18, s = .2 + rnd() * .45;
    const ang = rnd() * Math.PI * 2;
    if (outside) v.set(Math.cos(ang) * (S + 1.5 + rnd() * 2), -1.6 + s / 2, Math.sin(ang) * (S + 1.5 + rnd() * 2));
    else v.set((rnd() - .5) * 2 * (S - 1), s / 2, (rnd() - .5) * 2 * (S - 1));
    e.set(rnd() * 3, rnd() * 3, rnd() * 3); q.setFromEuler(e); sc.set(s, s * .7, s);
    m.compose(v, q, sc); inst.setMatrixAt(i, m);
  }
  inst.castShadow = inst.receiveShadow = true; house.add(inst);
}

/* stairs down from two doorways */
function stairs(x, z, dx, dz, w){
  for (let i = 0; i < 4; i++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(dx ? .8 : w, .4, dz ? .8 : w), concrete);
    st.position.set(x + dx * (i * .8 + .4), -.2 - i * .4, z + dz * (i * .8 + .4));
    st.castShadow = st.receiveShadow = true; house.add(st);
  }
}
stairs(S + .5, 3.5, 1, 0, 2.6);
stairs(-4.5, S + .5, 0, 1, 2.6);

/* ---------- furniture, one set per room ---------- */
const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; house.add(m); return m; };
// atelier: work table, papers, stool, dress form
add(new THREE.BoxGeometry(4.2, .16, 2), white, -5.5, 1.9, -6.2);
for (const [lx, lz] of [[-7.4,-7],[-3.6,-7],[-7.4,-5.4],[-3.6,-5.4]]) add(new THREE.CylinderGeometry(.06, .06, 1.9), black, lx, .95, lz);
for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(.7, .02, .9), white, -6.6 + i * .8, 2, -6.3 + (i % 2) * .3, (i - 1.5) * .2);
add(new THREE.CylinderGeometry(.35, .35, .08, 16), black, -4.6, 1.25, -4.3); add(new THREE.CylinderGeometry(.05, .05, 1.2), black, -4.6, .62, -4.3);
{
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(.35 + Math.sin(t * Math.PI) * .32 - (t > .8 ? (t - .8) * 1.2 : 0), t * 1.6)); }
  add(new THREE.LatheGeometry(pts, 24), white, -2.6, 2.1, -7.6);
  add(new THREE.CylinderGeometry(.05, .05, 2.1), black, -2.6, 1.05, -7.6);
  add(new THREE.CylinderGeometry(.4, .4, .06, 16), black, -2.6, .03, -7.6);
}
// available pieces: clothing rack with hanging pieces, a leaning mirror
{
  add(new THREE.CylinderGeometry(.05, .05, 3), steel, 3, 1.5, -7.8); add(new THREE.CylinderGeometry(.05, .05, 3), steel, 7.6, 1.5, -7.8);
  const bar = add(new THREE.CylinderGeometry(.04, .04, 4.6), steel, 5.3, 2.95, -7.8); bar.rotation.z = Math.PI / 2;
  const tones = [0x1b1a19, 0xe9e5de, 0x2b2a29, 0xd6d1c9, 0x121212, 0x8e8a84];
  tones.forEach((t, i) => add(new THREE.BoxGeometry(.12, 1.9 - (i % 3) * .3, 1.1), new THREE.MeshStandardMaterial({color:t, roughness:.85}), 3.5 + i * .72, 1.95 - (i % 3) * .15, -7.8, Math.PI / 2 + (rnd() - .5) * .2));
  const mirror = add(new THREE.BoxGeometry(1.6, 3.6, .08), chrome, 8.6, 1.8, -4.2, -Math.PI / 2.2); mirror.rotation.z = .1;
  add(new THREE.BoxGeometry(3.4, .03, 2.4), new THREE.MeshStandardMaterial({color:0x2a2827, roughness:1}), 5.4, .1, -4.4);
}
// archive: shelving with boxes
for (const [sx, sz, ry] of [[8.5, 4.5, Math.PI / 2], [4.5, 8.5, 0]]) {
  const g = new THREE.Group(); g.position.set(sx, 0, sz); g.rotation.y = ry; house.add(g);
  for (const px of [-1.6, 1.6]) for (const pz of [-.45, .45]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.08, 3.4, .08), black); p.position.set(px, 1.7, pz); p.castShadow = true; g.add(p); }
  for (let lv = 0; lv < 4; lv++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(3.3, .06, 1), steel); sh.position.set(0, .3 + lv * .95, 0); sh.castShadow = sh.receiveShadow = true; g.add(sh);
    for (let k = 0; k < 3; k++) if (rnd() > .2) { const bx = new THREE.Mesh(new THREE.BoxGeometry(.8 + rnd() * .2, .45 + rnd() * .25, .75), rnd() > .5 ? white : concreteDark); bx.position.set(-1.05 + k * 1.05, .33 + lv * .95 + .3, 0); bx.castShadow = true; g.add(bx); }
  }
}
// vault: plinths with chrome rings and a glass case
for (const [vx, vz, kind] of [[-7, 4.5, 'ring'], [-4.5, 7.5, 'chain'], [-7.6, 7.8, 'case']]) {
  add(new THREE.BoxGeometry(1.2, 1.5, 1.2), white, vx, .75, vz);
  if (kind === 'ring') { const t = add(new THREE.TorusGeometry(.32, .09, 18, 40), chrome, vx, 1.9, vz); t.rotation.x = .5; t.userData.spin = true; }
  if (kind === 'chain') for (let i = 0; i < 5; i++) { const t = add(new THREE.TorusGeometry(.16, .045, 12, 24), chrome, vx - .4 + i * .2, 1.6, vz); t.rotation.y = i % 2 ? Math.PI / 2 : 0; }
  if (kind === 'case') { add(new THREE.BoxGeometry(1.1, 1, 1.1), new THREE.MeshStandardMaterial({color:0xffffff, transparent:true, opacity:.18, roughness:.05, metalness:.2}), vx, 2, vz); const c = add(new THREE.TorusKnotGeometry(.18, .06, 64, 8), chrome, vx, 1.95, vz); c.userData.spin = true; }
}

/* the centre: a floating chrome blob over a mirror puddle */
const blob = new THREE.Group(); blob.position.set(0, 2.6, 0); house.add(blob);
for (const [bx, by, bz, r] of [[0, 0, 0, .9], [.75, -.15, .25, .62], [-.55, .2, -.2, .55], [.3, .45, -.4, .45]]) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), chrome); m.position.set(bx, by, bz); m.castShadow = true; blob.add(m);
}
const drop = new THREE.Mesh(new THREE.SphereGeometry(.18, 24, 16), chrome); drop.position.set(.2, -1.25, .1); blob.add(drop);
{
  const sh = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 1.4 + Math.sin(a * 3) * .25 + Math.cos(a * 5) * .15; const px = Math.cos(a) * r * 1.4, pz = Math.sin(a) * r; i ? sh.lineTo(px, pz) : sh.moveTo(px, pz); }
  const puddle = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({color:0xffffff, metalness:1, roughness:.02}));
  puddle.rotation.x = -Math.PI / 2; puddle.position.set(.4, .1, 1.3); house.add(puddle);
}

/* orbit rings around the house, drawn as broken lines */
const rings = new THREE.Group(); scene.add(rings);
for (const [rx, rz, tilt, rad] of [[1, .55, .35, 17], [1, .5, -.5, 15.5]]) {
  const curve = new THREE.EllipseCurve(0, 0, rad * rx, rad * rz, 0, Math.PI * 2);
  const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(220).map(p => new THREE.Vector3(p.x, 0, p.y)));
  const line = new THREE.Line(geo, new THREE.LineDashedMaterial({color:0x2a2827, dashSize:2.2, gapSize:.9, transparent:true, opacity:.55}));
  line.computeLineDistances(); line.rotation.z = tilt; line.position.y = 2; rings.add(line);
}

/* ---------- labels: HTML buttons with leader lines to a point in each room ---------- */
const ANCHOR = {atelier:[-5, 3.4, -6.5], available:[5.5, 3.6, -6], archive:[6.5, 3.2, 6], vault:[-6, 2.8, 6.2]};
labelsEl.innerHTML = `<svg class="sr-lines" aria-hidden="true"></svg>` + ROOMS.map(r => `<button class="sr-label" data-room="${r.key}"><span>${r.label}</span></button>`).join('');
const svg = labelsEl.querySelector('.sr-lines');
svg.innerHTML = ROOMS.map(r => `<g data-room="${r.key}"><line/><circle r="3"/></g>`).join('');
const L = Object.fromEntries(ROOMS.map(r => [r.key, {btn: labelsEl.querySelector(`.sr-label[data-room="${r.key}"]`), g: svg.querySelector(`g[data-room="${r.key}"]`)}]));

/* ---------- sizing ---------- */
let W = 1, Hh = 1, zoom = 1, zoomTo = 1;
function size(){
  W = host.clientWidth; Hh = host.clientHeight;
  if (!W || !Hh) return;
  renderer.setSize(W, Hh, false);
  const aspect = W / Hh;
  const view = Math.max(30, 29 / aspect);   // world units shown vertically; more on narrow screens
  cam.left = -view * aspect / 2; cam.right = view * aspect / 2; cam.top = view / 2; cam.bottom = -view / 2;
  cam.updateProjectionMatrix();
  svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
}
const ro = new ResizeObserver(size); ro.observe(host); size();

/* ---------- interaction ---------- */
let rot = -.35, vel = 0, dragging = false, lastX = 0, idleT = 0, hover = null, entering = false, rotGoal = null;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(e){
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ndc, cam);
  const hit = ray.intersectObjects(roomHits, false)[0];
  return hit ? hit.object.userData.room : null;
}
function setHover(k){
  if (hover === k) return; hover = k;
  host.style.cursor = k ? 'pointer' : 'grab';
  for (const r of ROOMS) L[r.key].btn.classList.toggle('on', r.key === k);
  window.dispatchEvent(new CustomEvent('lg:roomhover', {detail:k}));
}
const cvs = renderer.domElement;
let downX = 0, downY = 0, moved = false;
cvs.addEventListener('pointerdown', e => { dragging = true; moved = false; lastX = downX = e.clientX; downY = e.clientY; vel = 0; rotGoal = null; cvs.setPointerCapture(e.pointerId); host.classList.add('grabbing'); });
cvs.addEventListener('pointermove', e => {
  if (dragging) { const dx = e.clientX - lastX; lastX = e.clientX; if (Math.abs(e.clientX - downX) > 4) moved = true; rot += dx * .008; vel = dx * .008; idleT = 0; }
  else if (e.pointerType === 'mouse') setHover(pick(e));
});
const end = e => { if (!dragging) return; dragging = false; host.classList.remove('grabbing'); if (!moved) { const k = pick(e); if (k) enter(k); } };
cvs.addEventListener('pointerup', end); cvs.addEventListener('pointercancel', () => { dragging = false; host.classList.remove('grabbing'); });
cvs.addEventListener('pointerleave', () => { if (!dragging) setHover(null); });
labelsEl.addEventListener('pointerover', e => { const b = e.target.closest('.sr-label'); if (b) setHover(b.dataset.room); });
labelsEl.addEventListener('pointerout', e => { if (e.target.closest('.sr-label')) setHover(null); });
labelsEl.addEventListener('click', e => { const b = e.target.closest('.sr-label'); if (b) enter(b.dataset.room); });
labelsEl.addEventListener('focusin', e => { const b = e.target.closest('.sr-label'); if (b) { setHover(b.dataset.room); turnTo(b.dataset.room); } });

/* turn the house so a room faces the viewer */
const roomAngle = k => { const [qx, qz] = QUAD[k] || [0, 0]; return Math.atan2(qx, qz) - Math.PI / 4; };
function turnTo(k){ let g = -roomAngle(k); while (g - rot > Math.PI) g -= Math.PI * 2; while (g - rot < -Math.PI) g += Math.PI * 2; rotGoal = g; idleT = 0; }
function step(d){ const order = ['atelier','available','archive','vault']; const k = frontRoom(); const i = order.indexOf(k); const n = order[(i + d + 4) % 4]; turnTo(n); setHover(n); }
window.LG_showroomStep = step;
function frontRoom(){
  let best = null, bd = -1e9;
  for (const r of ROOMS) { const v = new THREE.Vector3(...ANCHOR[r.key]).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot); const d = v.dot(CAM_DIR); if (d > bd) { bd = d; best = r.key; } }
  return best;
}
window.LG_frontRoom = frontRoom;

function enter(k){
  if (entering) return; entering = true; setHover(k); turnTo(k);
  const [qx, qz] = QUAD[k] || [0, 0];
  const goal = new THREE.Vector3(qx * S / 2, 1, qz * S / 2);
  const t0 = performance.now(), dur = reduce ? 1 : 1100, from = target.clone();
  host.classList.add('entering');
  (function anim(){
    const t = Math.min(1, (performance.now() - t0) / dur), ease = t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    const g = goal.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), rotGoal ?? rot);
    target.lerpVectors(from, g, ease); zoomTo = 1 + ease * 1.8;
    if (t < 1) requestAnimationFrame(anim);
    else { window.LG_enterRoom && window.LG_enterRoom(k); setTimeout(reset, 700); }
  })();
}
function reset(){ entering = false; target.set(0, 0, 0); zoom = zoomTo = 1; host.classList.remove('entering'); setHover(null); }
window.LG_showroomReset = reset;
window.LG_showroomEnter = enter;

/* ---------- loop: only while the showroom is on screen ---------- */
let visible = true, last = performance.now(), t = 0;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);
const v3 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!visible || document.hidden || !host.clientWidth || !host.clientHeight) return;
  t += dt; idleT += dt;
  if (!dragging) {
    if (rotGoal !== null) { rot += (rotGoal - rot) * Math.min(1, dt * 4); if (Math.abs(rotGoal - rot) < .002) rotGoal = null; }
    else { rot += vel; vel *= .92; if (!reduce && idleT > 2.5 && !hover && !entering) rot += dt * .09; }
  }
  house.rotation.y = rot; rings.rotation.y = -t * .05;
  if (!reduce) { blob.position.y = 2.6 + Math.sin(t * 1.1) * .18; blob.rotation.y = t * .3; drop.position.y = -1.25 + Math.sin(t * 1.1 + 1) * .1; }
  house.traverse(o => { if (o.userData.spin && !reduce) o.rotation.y += dt * .8; });
  for (const r of ROOMS) { const m = roomFloors[r.key].material; const goal = r.key === hover ? .22 : 0; m.emissiveIntensity += (goal - m.emissiveIntensity) * Math.min(1, dt * 8); }
  zoom += (zoomTo - zoom) * Math.min(1, dt * 6); cam.zoom = zoom; cam.updateProjectionMatrix();
  cam.position.copy(target).addScaledVector(CAM_DIR, 80); cam.lookAt(target);
  renderer.render(scene, cam);
  // labels follow their rooms; rooms at the back fade
  const front = frontRoom();
  const c0 = new THREE.Vector3(0, 1.5, 0).project(cam), cx = (c0.x + 1) / 2 * W, cy = (1 - c0.y) / 2 * Hh;
  const reach = Math.min(W, Hh) * (W < 700 ? .2 : .17);
  for (const r of ROOMS) {
    v3.set(...ANCHOR[r.key]).applyAxisAngle(up, rot);
    const depth = v3.dot(CAM_DIR);
    v3.project(cam);
    const x = (v3.x + 1) / 2 * W, y = (1 - v3.y) / 2 * Hh;
    // push each label outward from the middle of the house, like the callouts in the mockup
    let dx = x - cx, dy = y - cy; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
    const {btn, g} = L[r.key];
    const bw = btn.offsetWidth, bh = btn.offsetHeight, ox = dx;
    const tx = x + dx * reach, ty = y + dy * reach * .75;
    const lx = Math.max(8, Math.min(W - bw - 8, dx < 0 ? tx - bw : tx)), ly = Math.max(8, Math.min(Hh - bh - 8, ty - bh / 2));
    btn.style.transform = `translate(${lx}px,${ly}px)`;
    const op = entering ? 0 : (depth > -4 ? 1 : .55);
    btn.style.opacity = op; g.style.opacity = op;
    btn.classList.toggle('front', r.key === front);
    const ln = g.firstChild, c = g.lastChild;
    const ax = lx + (ox < 0 ? bw : 0), ay = ly + bh / 2;
    ln.setAttribute('x1', ax); ln.setAttribute('y1', ay); ln.setAttribute('x2', x); ln.setAttribute('y2', y);
    c.setAttribute('cx', x); c.setAttribute('cy', y);
  }
}
requestAnimationFrame(frame);
host.classList.add('ready');
})();
