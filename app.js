import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// Personalize the wording in LETTER_TEXT if you want to change the message.
const LETTER_TEXT = `I’m not going to pretend I have the perfect words for a new year. I just wanted to make you a little something and remind you that I’m wishing good things for you.\n\nI hope 2027 brings you more peaceful days, more reasons to laugh, and moments that make you feel lucky to be right where you are. I hope the difficult days pass a little easier, and the happy ones stay with you a little longer.\n\nAnd honestly, I hope I treat you better than I did this year — with more patience, more thought, and more care in the little things. Thank you for being part of my year. I’m glad I got to share some of it with you.\n\nHere’s to a fresh page. I hope it’s a beautiful one.`;

const ROSES = [
  { label: 'A LITTLE REMINDER', title: 'For you', body: 'May the good things find their way to you, in ways big and small.', bud: 'For you ♡', float: 'for you, always ♡' },
  { label: 'A WISH FOR 2027', title: 'Keep blooming', body: 'I hope you keep growing into someone you feel proud to be. Take your time. You are doing fine.', bud: 'Keep blooming', float: 'one day at a time' },
  { label: 'WITH LOVE, FROM ME', title: 'A little thank you', body: 'For the laughs, the little moments, and simply being you. I hope this year is kind to you.', bud: 'From Nayaka ♡', float: 'from Nayaka, with care' }
];

const $ = (s) => document.querySelector(s);
const setupOverlay = $('#setupOverlay');
const recipientInput = $('#recipientName');
const audio = $('#audioPlayer');
let toastTimer;
function toast(message) {
  const el = $('#toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
function openSetup() { setupOverlay.classList.add('open'); setupOverlay.setAttribute('aria-hidden', 'false'); document.body.classList.add('locked'); setTimeout(() => recipientInput.focus(), 300); }
function closeSetup() { setupOverlay.classList.remove('open'); setupOverlay.setAttribute('aria-hidden', 'true'); document.body.classList.remove('locked'); }
$('#openSurprise').addEventListener('click', openSetup);
$('#closeSetup').addEventListener('click', closeSetup);

function setRecipientName(name) {
  const clean = name.trim() || 'you';
  $('#letterTo').textContent = `For ${clean},`;
  $('#closingName').textContent = clean;
  return clean;
}

let typeTimer = null;
function typeLetter() {
  clearInterval(typeTimer);
  const target = $('#typewriterCopy'); target.textContent = '';
  let i = 0;
  const cursor = document.createElement('span'); cursor.className = 'cursor'; cursor.setAttribute('aria-hidden', 'true');
  target.append(cursor);
  typeTimer = setInterval(() => {
    if (i >= LETTER_TEXT.length) { clearInterval(typeTimer); cursor.remove(); return; }
    cursor.insertAdjacentText('beforebegin', LETTER_TEXT[i]); i++;
  }, 17);
}
$('#replayLetter').addEventListener('click', typeLetter);

function loadAudioFile(file) {
  if (!file) return;
  if (!file.type.startsWith('audio/')) { toast('Please choose an audio file.'); return; }
  const oldUrl = audio.dataset.objectUrl;
  if (oldUrl) URL.revokeObjectURL(oldUrl);
  const url = URL.createObjectURL(file); audio.src = url; audio.dataset.objectUrl = url;
  $('#musicFileName').textContent = file.name;
  $('#setupAudioStatus').textContent = `Selected: ${file.name}`;
  $('#soundStatus').textContent = 'AUDIO READY';
  toast('Your music is ready. Press play when you are ready.');
}
$('#audioUpload').addEventListener('change', e => loadAudioFile(e.target.files[0]));
$('#setupAudioUpload').addEventListener('change', e => loadAudioFile(e.target.files[0]));

async function startMainExperience() {
  const name = setRecipientName(recipientInput.value);
  closeSetup();
  document.body.classList.remove('locked');
  $('#hero').scrollIntoView({ behavior: 'smooth' });
  typeLetter();
  bloomOpen = true; animateBloom(true);
  if (audio.src) {
    try { await audio.play(); setPlaying(true); }
    catch { toast('Tap the music button to start your audio.'); }
  }
  toast(`A little surprise for ${name} ♡`);
}
$('#continueButton').addEventListener('click', startMainExperience);
recipientInput.addEventListener('keydown', e => { if (e.key === 'Enter') startMainExperience(); });

function setPlaying(playing) {
  $('#playButton').textContent = playing ? 'Ⅱ' : '▶';
  $('#soundButton').style.background = playing ? 'rgba(255,255,255,.66)' : 'rgba(255,255,255,.32)';
  $('#soundStatus').textContent = playing ? 'SOUND ON' : (audio.src ? 'SOUND PAUSED' : 'SOUND OFF');
  $('.vinyl').classList.toggle('playing', playing);
}
async function toggleAudio() {
  if (!audio.src) {
    $('#audioUpload').click();
    toast('Choose an audio file from your device first.');
    return;
  }
  if (audio.paused) {
    try { await audio.play(); setPlaying(true); } catch { toast('This audio could not be played. Try another file.'); }
  } else { audio.pause(); setPlaying(false); }
}
$('#soundButton').addEventListener('click', toggleAudio);
$('#playButton').addEventListener('click', toggleAudio);
audio.addEventListener('play', () => setPlaying(true));
audio.addEventListener('pause', () => setPlaying(false));
function formatTime(seconds) { if (!Number.isFinite(seconds)) return '0:00'; const m = Math.floor(seconds / 60); const s = Math.floor(seconds % 60).toString().padStart(2, '0'); return `${m}:${s}`; }
audio.addEventListener('loadedmetadata', () => $('#musicDuration').textContent = formatTime(audio.duration));
audio.addEventListener('timeupdate', () => { $('#musicCurrent').textContent = formatTime(audio.currentTime); $('#musicSeek').value = audio.duration ? audio.currentTime / audio.duration * 100 : 0; });
$('#musicSeek').addEventListener('input', e => { if (audio.duration) audio.currentTime = audio.duration * Number(e.target.value) / 100; });

// Local photo previews. To publish photos for every visitor, copy them to assets/photos and update the markup.
['photoOne', 'photoTwo', 'photoThree'].forEach(id => {
  const input = document.getElementById(id);
  input.addEventListener('change', e => {
    const file = e.target.files?.[0]; if (!file) return;
    if (!file.type.startsWith('image/')) { toast('Please choose an image.'); return; }
    const card = input.closest('.memory-card'); const img = card.querySelector('img');
    const previous = img.dataset.objectUrl; if (previous) URL.revokeObjectURL(previous);
    const url = URL.createObjectURL(file); img.src = url; img.dataset.objectUrl = url; img.hidden = false;
    toast('Memory added to this preview ♡');
  });
});

$('#backTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
window.addEventListener('scroll', () => document.querySelector('.topbar').classList.toggle('scrolled', window.scrollY > 40), { passive: true });
const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal:not(.visible)').forEach(el => revealObserver.observe(el));

// A few slowly drifting petals in the background.
const petalField = $('#petalField');
for (let i = 0; i < 18; i++) {
  const p = document.createElement('span'); p.className = 'falling-petal';
  p.style.left = `${Math.random() * 100}%`; p.style.animationDuration = `${17 + Math.random() * 22}s`;
  p.style.animationDelay = `${-Math.random() * 35}s`; p.style.transform = `rotate(${Math.random() * 180}deg)`;
  petalField.append(p);
}

// ---------- Procedural interactive 3D rose (no external model required) ----------
const canvas = $('#roseCanvas');
const loading = $('#roseLoading');
let renderer, scene, camera, roseRoot, petalParts = [], roseTextSprite, currentRose = 0;
let bloomOpen = false, bloomProgress = 0, bloomTarget = 0;
let dragging = false, pointerX = 0, pointerY = 0, targetRotY = -.22, targetRotX = .08, zoom = 5.8;
const clock = new THREE.Clock();

function createPetalGeometry(length, width, lift, cup, droop) {
  const rows = 18, cols = 12, positions = [], indices = [], uvs = [];
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    const profile = Math.pow(Math.sin(Math.PI * (v * .86 + .06)), .72);
    for (let i = 0; i <= cols; i++) {
      const u = (i / cols) * 2 - 1;
      const x = u * width * profile;
      const z = length * v;
      const y = lift * (1 - v) + cup * (1 - u * u) * Math.sin(Math.PI * v) - droop * v * v;
      positions.push(x, y, z); uvs.push(i / cols, v);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * (cols + 1) + i, b = a + cols + 1;
    indices.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(indices); g.computeVertexNormals();
  return g;
}
function makePetalMaterial(color, tint = 0xffffff) {
  return new THREE.MeshStandardMaterial({ color, roughness: .34, metalness: .015, side: THREE.DoubleSide, emissive: tint, emissiveIntensity: .035 });
}
function addPetal(parent, angle, ring, index, color = 0xfffafd) {
  const g = createPetalGeometry(ring.length, ring.width, ring.lift, ring.cup, ring.droop);
  const petal = new THREE.Mesh(g, makePetalMaterial(color, 0xffe3ed));
  const group = new THREE.Group();
  group.position.set(Math.sin(angle) * ring.base, ring.y, Math.cos(angle) * ring.base);
  group.rotation.y = angle;
  const closed = ring.closed + Math.sin(index * 2.17) * .07;
  const opened = ring.open + Math.sin(index * 2.17) * .04;
  group.rotation.x = closed;
  petal.rotation.z = Math.sin(index * 9.7) * .06;
  group.add(petal); parent.add(group);
  petalParts.push({ group, closed, opened, delay: ring.delay + (index % 3) * .035, scale: ring.scale });
}
function makeLeaf(parent, x, y, z, angle, flip = 1) {
  const leaf = new THREE.Mesh(createPetalGeometry(.63, .2, .06, .12, .02), new THREE.MeshStandardMaterial({ color: 0x73967b, roughness: .48, side: THREE.DoubleSide }));
  leaf.position.set(x, y, z); leaf.rotation.set(-.18 * flip, angle, .38 * flip); parent.add(leaf);
  const midrib = new THREE.Mesh(new THREE.CylinderGeometry(.006, .009, .48, 5), new THREE.MeshStandardMaterial({ color: 0xb6c7a4, roughness: .7 }));
  midrib.position.set(x + Math.sin(angle) * .18, y + .035, z + Math.cos(angle) * .18); midrib.rotation.z = Math.PI / 2.6; midrib.rotation.y = angle; parent.add(midrib);
}
function makeBudSprite(text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = 'rgba(255,251,253,.10)'; ctx.strokeStyle = 'rgba(255,255,255,.52)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(22, 18, 468, 92, 46); ctx.fill(); ctx.stroke();
  ctx.font = 'italic 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(255,255,255,.9)'; ctx.shadowBlur = 12; ctx.fillStyle = '#83566a'; ctx.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(1.10, .28, 1); sprite.position.set(0, .42, .28); return sprite;
}
function createRose(roseData) {
  petalParts = [];
  const root = new THREE.Group();
  // Curved-looking stem and calyx.
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.035, .052, 2.55, 12), new THREE.MeshStandardMaterial({ color: 0x557b63, roughness: .55 }));
  stem.position.set(0, -.05, 0); stem.rotation.z = -.035; root.add(stem);
  makeLeaf(root, -.04, -.38, .02, -1.08, 1); makeLeaf(root, .03, .18, -.015, 1.02, -1);
  const calyxMat = new THREE.MeshStandardMaterial({ color: 0x66856d, roughness: .55, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const sepal = new THREE.Mesh(createPetalGeometry(.48, .10, .02, .03, .01), calyxMat);
    sepal.position.y = 1.12; sepal.rotation.y = i * Math.PI * 2 / 5; sepal.rotation.x = .2; root.add(sepal);
  }
  const bloom = new THREE.Group(); bloom.position.y = 1.19; root.add(bloom);
  const rings = [
    { count: 9, length: .77, width: .30, lift: .16, cup: .10, droop: .12, base: .035, y: -.02, closed: -1.03, open: -.10, delay: .02, scale: 1.0 },
    { count: 8, length: .62, width: .27, lift: .27, cup: .14, droop: .06, base: .015, y: .015, closed: -.78, open: -.12, delay: .08, scale: 1.0 },
    { count: 7, length: .46, width: .23, lift: .37, cup: .15, droop: .025, base: .005, y: .045, closed: -.54, open: -.18, delay: .15, scale: .96 },
    { count: 6, length: .32, width: .18, lift: .43, cup: .12, droop: 0, base: 0, y: .06, closed: -.33, open: -.27, delay: .22, scale: .88 },
    { count: 5, length: .21, width: .13, lift: .45, cup: .10, droop: 0, base: 0, y: .07, closed: -.25, open: -.34, delay: .27, scale: .8 }
  ];
  let index = 0;
  rings.forEach((ring, ringIndex) => {
    for (let i = 0; i < ring.count; i++) {
      const angle = (i / ring.count) * Math.PI * 2 + ringIndex * .31;
      const shade = [0xfff9fc, 0xfff4f8, 0xffedf3, 0xfff5f8, 0xffe9f0][ringIndex];
      addPetal(bloom, angle, ring, index++, shade);
    }
  });
  // A softly lit inner heart peeks through the petals.
  const heart = new THREE.Mesh(new THREE.SphereGeometry(.105, 20, 16), new THREE.MeshStandardMaterial({ color: 0xf3d4df, roughness: .4, emissive: 0xf7dce5, emissiveIntensity: .18 }));
  heart.position.set(0, .21, 0); bloom.add(heart);
  const textSprite = makeBudSprite(roseData.bud); bloom.add(textSprite);
  // Tiny luminous pollen points around the bloom.
  const pollenGeo = new THREE.BufferGeometry(); const pollen = [];
  for (let i = 0; i < 36; i++) { const a = Math.random() * Math.PI * 2, r = .65 + Math.random() * .45; pollen.push(Math.cos(a) * r, .15 + Math.random() * .7, Math.sin(a) * r); }
  pollenGeo.setAttribute('position', new THREE.Float32BufferAttribute(pollen, 3));
  const pollenPoints = new THREE.Points(pollenGeo, new THREE.PointsMaterial({ color: 0xffffff, size: .018, transparent: true, opacity: .8 })); bloom.add(pollenPoints);
  root.userData.bloom = bloom;
  return root;
}
function initRoseScene() {
  if (!canvas) return;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(34, 1, .1, 100); camera.position.set(0, 2.25, zoom); camera.lookAt(0, .72, 0);
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.18;
  scene.add(new THREE.HemisphereLight(0xfff6fa, 0x8f6b7a, 2.2));
  const key = new THREE.DirectionalLight(0xffffff, 3.0); key.position.set(3, 5, 4); scene.add(key);
  const fill = new THREE.PointLight(0xffdce8, 45, 8); fill.position.set(-3, 2, 2); scene.add(fill);
  const rim = new THREE.PointLight(0xffffff, 38, 9); rim.position.set(1, 3, -3); scene.add(rim);
  addRoseToScene(0);
  resizeRose(); window.addEventListener('resize', resizeRose);
  canvas.addEventListener('pointerdown', onPointerDown); window.addEventListener('pointermove', onPointerMove); window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  renderer.setAnimationLoop(renderRose);
  loading.style.opacity = '0'; setTimeout(() => loading.remove(), 600);
}
function resizeRose() {
  if (!renderer || !camera) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  const width = Math.max(1, rect.width), height = Math.max(1, rect.height);
  renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix();
}
function addRoseToScene(index) {
  if (roseRoot) { scene.remove(roseRoot); roseRoot.traverse(obj => { if (obj.geometry) obj.geometry.dispose(); if (obj.material) { if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose()); else obj.material.dispose(); } }); }
  currentRose = index; roseRoot = createRose(ROSES[index]); scene.add(roseRoot); roseRoot.rotation.set(targetRotX, targetRotY, 0);
  bloomProgress = bloomOpen ? 1 : 0; bloomTarget = bloomProgress; applyBloom(bloomProgress);
  updateRoseCopy();
}
function applyBloom(progress) {
  petalParts.forEach(part => {
    const t = THREE.MathUtils.clamp((progress - part.delay) / (1 - part.delay), 0, 1);
    const eased = t * t * (3 - 2 * t);
    part.group.rotation.x = THREE.MathUtils.lerp(part.closed, part.opened, eased);
    const s = THREE.MathUtils.lerp(.76, part.scale, eased); part.group.scale.setScalar(s);
  });
}
function animateBloom(open) { bloomTarget = open ? 1 : 0; }
function updateRoseCopy() {
  const r = ROSES[currentRose]; $('#roseIndex').textContent = `ROSE 0${currentRose + 1} / 03`;
  $('#roseMessageLabel').textContent = r.label; $('#roseMessageTitle').textContent = r.title; $('#roseMessageBody').textContent = r.body; $('#roseCaptionFloat').textContent = r.float;
  document.querySelectorAll('.rose-dot').forEach((d, i) => d.classList.toggle('active', i === currentRose));
  $('#bloomButton').innerHTML = `${bloomOpen ? '✿ Close the rose' : '✿ Open the rose'}`;
}
function changeRose(index) {
  const next = (index + ROSES.length) % ROSES.length;
  addRoseToScene(next); bloomOpen = false; animateBloom(false); updateRoseCopy();
}
$('#prevRose').addEventListener('click', () => changeRose(currentRose - 1));
$('#nextRose').addEventListener('click', () => changeRose(currentRose + 1));
document.querySelectorAll('.rose-dot').forEach(d => d.addEventListener('click', () => changeRose(Number(d.dataset.index))));
$('#bloomButton').addEventListener('click', () => { bloomOpen = !bloomOpen; animateBloom(bloomOpen); updateRoseCopy(); });
function onPointerDown(e) { dragging = true; pointerX = e.clientX; pointerY = e.clientY; canvas.setPointerCapture?.(e.pointerId); }
function onPointerMove(e) {
  if (!dragging) return;
  const dx = e.clientX - pointerX, dy = e.clientY - pointerY; pointerX = e.clientX; pointerY = e.clientY;
  targetRotY += dx * .009; targetRotX = THREE.MathUtils.clamp(targetRotX + dy * .005, -.38, .55);
}
function onPointerUp() { dragging = false; }
function onWheel(e) { e.preventDefault(); zoom = THREE.MathUtils.clamp(zoom + e.deltaY * .003, 4.2, 7.4); }
function renderRose() {
  if (!renderer || !scene || !camera) return;
  const dt = Math.min(clock.getDelta(), .05);
  bloomProgress = THREE.MathUtils.damp(bloomProgress, bloomTarget, 3.2, dt); applyBloom(bloomProgress);
  if (!dragging && roseRoot) targetRotY += dt * .12;
  if (roseRoot) { roseRoot.rotation.y = THREE.MathUtils.damp(roseRoot.rotation.y, targetRotY, 5, dt); roseRoot.rotation.x = THREE.MathUtils.damp(roseRoot.rotation.x, targetRotX, 5, dt); }
  camera.position.z = THREE.MathUtils.damp(camera.position.z, zoom, 4, dt); camera.lookAt(0, .72, 0);
  renderer.render(scene, camera);
}
try { initRoseScene(); } catch (error) { console.error(error); loading.textContent = '3D view could not load. Check your internet connection and reload.'; }

// Open the letter automatically on the first visit only after the visitor chooses Start.
