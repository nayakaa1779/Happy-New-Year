let THREE = null;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const pages = ['welcomePage', 'namePage', 'letterPage', 'rosesPage', 'memoriesPage', 'finalPage'];
let currentPage = 'welcomePage';
let toastTimer = null;
let letterTimer = null;
let currentRecipient = 'you';

const music = $('#backgroundMusic');
const musicToggle = $('#musicToggle');
const volumeControl = $('#volumeControl');
const toastElement = $('#toast');

const LETTER_TEXT = `I don't have a perfect speech for a new year, and I don't want this to sound like one. I just wanted to leave you a few words to take with you.\n\nI hope the year ahead gives you more reasons to laugh, more peaceful days, and little surprises that make an ordinary day feel special. I hope the hard days get easier, and the good ones stay a little longer.\n\nAnd honestly, I hope I treat you better than I did this year. I want to be more patient, more thoughtful, and better at showing that I care in the little things — not just saying it.\n\nThank you for being part of this chapter. Whatever the next one brings, I hope it is kind to you.`;

const ROSES = [
  {
    label: 'A LITTLE REMINDER',
    title: 'A little joy',
    body: 'I hope you find a hundred little reasons to smile, even on the most ordinary days.',
    bud: 'For you ♡',
    color: 'red'
  },
  {
    label: 'A WISH FOR YOU',
    title: 'Keep blooming',
    body: 'Take your time with everything. You are allowed to grow at your own pace, and you are doing better than you think.',
    bud: 'Keep blooming',
    color: 'white'
  },
  {
    label: 'ONE MORE THING',
    title: 'For your heart',
    body: 'I hope this year brings you the kind of love, peace, and happiness that feels easy to hold on to.',
    bud: 'With care ♡',
    color: 'red'
  }
];

function showToast(message) {
  toastElement.textContent = message;
  toastElement.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastElement.classList.remove('show'), 3200);
}

function navigateTo(nextId) {
  if (!pages.includes(nextId) || nextId === currentPage) return;
  const current = document.getElementById(currentPage);
  const next = document.getElementById(nextId);
  if (!current || !next) return;

  current.classList.add('is-leaving');
  current.setAttribute('aria-hidden', 'true');
  window.setTimeout(() => {
    current.classList.remove('is-active', 'is-leaving', 'is-entering');
    next.classList.add('is-active', 'is-entering');
    next.setAttribute('aria-hidden', 'false');
    currentPage = nextId;
    window.scrollTo({ top: 0, behavior: 'auto' });
    window.setTimeout(() => next.classList.remove('is-entering'), 850);
    if (nextId === 'letterPage') startLetterTyping();
    if (nextId === 'rosesPage') ensureRoseScene();
  }, 340);
}

function updateMusicButton() {
  const playing = !music.paused && !music.ended;
  musicToggle.textContent = playing ? 'Ⅱ' : '▶';
  musicToggle.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  musicToggle.title = playing ? 'Pause music' : 'Play music';
  musicToggle.classList.toggle('is-playing', playing);
}

async function startMusicFromClick() {
  // Playback is requested directly from the visitor's click, which is required by most browsers.
  try {
    await music.play();
    updateMusicButton();
  } catch (error) {
    console.warn('Background music is not ready. Add assets/music/background.mp3.', error);
    showToast('Add your music file to assets/music/background.mp3 to enable the soundtrack.');
  }
}

$('#openButton').addEventListener('click', () => {
  startMusicFromClick();
  navigateTo('namePage');
  window.setTimeout(() => $('#recipientName').focus(), 430);
});

$('#homeMark').addEventListener('click', (event) => {
  event.preventDefault();
  navigateTo('welcomePage');
});

musicToggle.addEventListener('click', async () => {
  if (music.paused) await startMusicFromClick();
  else music.pause();
});
volumeControl.addEventListener('input', () => { music.volume = Number(volumeControl.value); });
music.volume = Number(volumeControl.value);
music.addEventListener('play', updateMusicButton);
music.addEventListener('pause', updateMusicButton);
music.addEventListener('ended', updateMusicButton);
music.addEventListener('error', () => {
  // Keep the experience usable even before the site owner adds an audio file.
  updateMusicButton();
});

function startLetterTyping() {
  window.clearInterval(letterTimer);
  const target = $('#letterCopy');
  target.classList.remove('done');
  target.textContent = '';
  let position = 0;
  const speed = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 17;
  if (speed === 0) {
    target.textContent = LETTER_TEXT;
    target.classList.add('done');
    return;
  }
  letterTimer = window.setInterval(() => {
    target.textContent = LETTER_TEXT.slice(0, position + 1);
    position += 1;
    if (position >= LETTER_TEXT.length) {
      window.clearInterval(letterTimer);
      target.classList.add('done');
    }
  }, speed);
}

function continueToLetter() {
  const entered = $('#recipientName').value.trim();
  currentRecipient = entered || 'you';
  $('#letterGreeting').textContent = `Dear ${currentRecipient},`;
  navigateTo('letterPage');
}
$('#continueButton').addEventListener('click', continueToLetter);
$('#recipientName').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') continueToLetter();
});
$('#nameBack').addEventListener('click', () => navigateTo('welcomePage'));
$('#letterBack').addEventListener('click', () => navigateTo('namePage'));
$('#letterNext').addEventListener('click', () => navigateTo('rosesPage'));
$('#rosesBack').addEventListener('click', () => navigateTo('letterPage'));
$('#rosesNext').addEventListener('click', () => navigateTo('memoriesPage'));
$('#memoriesBack').addEventListener('click', () => navigateTo('rosesPage'));
$('#memoriesNext').addEventListener('click', () => navigateTo('finalPage'));
$('#restartButton').addEventListener('click', () => {
  window.clearInterval(letterTimer);
  $('#recipientName').value = '';
  $('#letterGreeting').textContent = 'Dear you,';
  navigateTo('welcomePage');
});

// Memory carousel: photos are added once by the site owner in assets/photos/.
const memoryTrack = $('#memoryTrack');
$('#memoryPrev').addEventListener('click', () => memoryTrack.scrollBy({ left: -280, behavior: 'smooth' }));
$('#memoryNext').addEventListener('click', () => memoryTrack.scrollBy({ left: 280, behavior: 'smooth' }));
$$('.memory-image-wrap img').forEach((image) => {
  image.addEventListener('error', () => image.closest('.memory-image-wrap').classList.add('image-missing'));
  image.addEventListener('load', () => image.closest('.memory-image-wrap').classList.remove('image-missing'));
  if (image.complete && image.naturalWidth === 0) image.closest('.memory-image-wrap').classList.add('image-missing');
});

// Floating petals: intentionally subtle, so the roses remain the visual focus.
const petalField = $('#petalField');
for (let index = 0; index < 18; index += 1) {
  const petal = document.createElement('span');
  petal.className = 'falling-petal';
  petal.style.left = `${Math.random() * 100}%`;
  petal.style.animationDuration = `${18 + Math.random() * 21}s`;
  petal.style.animationDelay = `${-Math.random() * 32}s`;
  petal.style.opacity = `${0.28 + Math.random() * 0.48}`;
  petal.style.scale = `${0.55 + Math.random() * 0.8}`;
  petalField.append(petal);
}

// ---------- Procedural 3D roses: no extra model download needed ----------
const roseCanvas = $('#roseCanvas');
const roseLoading = $('#roseLoading');
let renderer = null;
let scene = null;
let camera = null;
let bouquetRoot = null;
let roseEntries = [];
let selectedRose = 0;
let roseSceneReady = false;
let roseSceneFailed = false;
let isDragging = false;
let dragStart = null;
let dragMoved = false;
let targetRotationY = -0.12;
let targetRotationX = 0.03;
let cameraDistance = 8.8;
let raycaster = null;
let pointer = null;
const clickTargets = [];
let clock = null;

const PETAL_PALETTES = {
  red: { base: '#510717', mid: '#a90f2e', rim: '#f06a7f', inner: '#72091e' },
  white: { base: '#9c6470', mid: '#e8cbd0', rim: '#fff6f1', inner: '#c99da5' }
};

function colorFromHex(hex) { return new THREE.Color(hex); }

function makePetalGeometry(length, width, palette, curl = 0.12) {
  const rows = 24;
  const columns = 16;
  const positions = [];
  const colors = [];
  const indices = [];
  const base = colorFromHex(palette.base);
  const mid = colorFromHex(palette.mid);
  const rim = colorFromHex(palette.rim);

  for (let row = 0; row <= rows; row += 1) {
    const v = row / rows;
    const profile = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.88)), 0.58) * (0.82 + v * 0.18);
    for (let column = 0; column <= columns; column += 1) {
      const u = (column / columns) * 2 - 1;
      const edgeWave = Math.sin((u + 1) * Math.PI * 3 + v * 2.2) * 0.012 * v;
      const x = u * width * profile;
      const y = curl * (1 - u * u) * Math.sin(Math.PI * v) + Math.pow(Math.abs(u), 2.6) * 0.065 * Math.sin(Math.PI * v) + edgeWave;
      const z = length * v;
      positions.push(x, y, z);

      const along = Math.min(1, Math.max(0, (v - 0.12) / 0.88));
      const edge = Math.pow(Math.abs(u), 1.7) * 0.24;
      const tint = base.clone().lerp(mid, Math.min(1, along * 1.35));
      tint.lerp(rim, Math.max(0, (along - 0.58) * 0.55 + edge * 0.48));
      colors.push(tint.r, tint.g, tint.b);
    }
  }
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * (columns + 1) + column;
      const b = a + columns + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function makePetalMaterial() {
  return new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.31,
    metalness: 0.015,
    clearcoat: 0.25,
    clearcoatRoughness: 0.28,
    side: THREE.DoubleSide
  });
}

function makeBudLabel(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = 'rgba(28, 2, 10, .48)';
  context.strokeStyle = 'rgba(255, 202, 208, .50)';
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(20, 20, 472, 104, 52);
  context.fill();
  context.stroke();
  context.font = 'italic 46px Georgia, serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.shadowColor = 'rgba(255, 143, 159, .72)';
  context.shadowBlur = 13;
  context.fillStyle = '#ffe7e7';
  context.fillText(text, 256, 73, 430);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0.88 }));
  sprite.scale.set(0.82, 0.23, 1);
  sprite.position.set(0, 1.17, 0.64);
  return sprite;
}

function makeLeaf(parent, paletteColor, position, rotation) {
  const leafPalette = { base: '#17351f', mid: '#42643b', rim: '#8da56b' };
  const leafGeometry = makePetalGeometry(0.78, 0.22, leafPalette, 0.035);
  const leaf = new THREE.Mesh(leafGeometry, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.54, clearcoat: 0.08, side: THREE.DoubleSide }));
  leaf.position.copy(position);
  leaf.rotation.set(rotation.x, rotation.y, rotation.z);
  parent.add(leaf);
  const vein = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.009, 0.59, 5),
    new THREE.MeshStandardMaterial({ color: 0x9ba66d, roughness: 0.7 })
  );
  vein.position.copy(position).add(new THREE.Vector3(0, 0.025, 0.28));
  vein.rotation.set(rotation.x, rotation.y, rotation.z);
  parent.add(vein);
}

function createRose(roseData, position, scale) {
  const root = new THREE.Group();
  root.position.copy(position);
  root.scale.setScalar(scale);
  const palette = PETAL_PALETTES[roseData.color];
  const petals = [];

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, -1.75, 0),
    new THREE.Vector3(-0.09, -1.1, 0.02),
    new THREE.Vector3(0.05, -0.42, 0),
    new THREE.Vector3(0, 0.16, 0)
  ]);
  const stem = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 24, 0.035, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x31512c, roughness: 0.59 })
  );
  root.add(stem);
  makeLeaf(root, '#31512c', new THREE.Vector3(-0.05, -0.68, 0.01), new THREE.Euler(0.18, -1.0, -0.54));
  makeLeaf(root, '#31512c', new THREE.Vector3(0.02, -0.98, -0.02), new THREE.Euler(-0.13, 2.25, 0.49));
  makeLeaf(root, '#31512c', new THREE.Vector3(0, -1.25, 0.03), new THREE.Euler(0.12, 0.95, -0.36));

  const greenMaterial = new THREE.MeshStandardMaterial({ color: 0x3c5b32, roughness: 0.57, side: THREE.DoubleSide });
  for (let index = 0; index < 5; index += 1) {
    const sepal = new THREE.Mesh(makePetalGeometry(0.55, 0.105, { base: '#1c351f', mid: '#456b3f', rim: '#79935d' }, 0.025), greenMaterial);
    sepal.position.set(0, 0.12, 0);
    sepal.rotation.y = index * (Math.PI * 2 / 5);
    sepal.rotation.x = -0.24;
    root.add(sepal);
  }

  const bloom = new THREE.Group();
  bloom.position.y = 0.19;
  root.add(bloom);
  const rings = [
    { count: 9, length: 0.96, width: 0.34, radius: 0.19, y: 0.02, closed: -1.12, open: -0.10, delay: 0.00, curl: 0.11 },
    { count: 8, length: 0.82, width: 0.32, radius: 0.15, y: 0.10, closed: -1.00, open: -0.18, delay: 0.08, curl: 0.14 },
    { count: 7, length: 0.67, width: 0.27, radius: 0.11, y: 0.18, closed: -0.83, open: -0.28, delay: 0.16, curl: 0.15 },
    { count: 6, length: 0.50, width: 0.23, radius: 0.07, y: 0.23, closed: -0.60, open: -0.39, delay: 0.23, curl: 0.13 },
    { count: 5, length: 0.34, width: 0.17, radius: 0.025, y: 0.27, closed: -0.40, open: -0.46, delay: 0.30, curl: 0.10 }
  ];

  rings.forEach((ring, ringIndex) => {
    const geometry = makePetalGeometry(ring.length, ring.width, palette, ring.curl);
    const material = makePetalMaterial();
    for (let index = 0; index < ring.count; index += 1) {
      const angle = index / ring.count * Math.PI * 2 + ringIndex * 0.34;
      const group = new THREE.Group();
      group.position.set(Math.sin(angle) * ring.radius, ring.y, Math.cos(angle) * ring.radius);
      group.rotation.y = angle;
      const petal = new THREE.Mesh(geometry, material);
      petal.rotation.z = Math.sin(index * 2.7) * 0.045;
      group.add(petal);
      bloom.add(group);
      petals.push({ group, closed: ring.closed + Math.sin(index * 1.8) * 0.035, open: ring.open + Math.sin(index * 1.8) * 0.025, delay: ring.delay + (index % 3) * 0.022 });
    }
  });

  // Small curled inner petals create a spiral-like centre.
  const centreMaterial = new THREE.MeshPhysicalMaterial({ color: roseData.color === 'white' ? 0xe8c6ca : 0x8c0b27, roughness: 0.28, clearcoat: 0.32, side: THREE.DoubleSide });
  for (let index = 0; index < 5; index += 1) {
    const inner = new THREE.Mesh(makePetalGeometry(0.24, 0.105, palette, 0.095), centreMaterial);
    inner.position.y = 0.35 + index * 0.012;
    inner.rotation.y = index * (Math.PI * 2 / 5);
    inner.rotation.x = -0.52;
    bloom.add(inner);
  }
  const centre = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 20, 18),
    new THREE.MeshPhysicalMaterial({ color: roseData.color === 'white' ? 0xffe9e6 : 0xc02b48, roughness: 0.25, clearcoat: 0.45 })
  );
  centre.position.set(0, 0.31, 0);
  bloom.add(centre);
  bloom.add(makeBudLabel(roseData.bud));

  const proxy = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  proxy.position.set(0, 0.55, 0.08);
  proxy.userData.roseIndex = roseData.index;
  proxy.userData.isPicker = true;
  root.add(proxy);

  root.userData.petals = petals;
  root.userData.bloomValue = 0;
  root.userData.bloomTarget = 0;
  root.userData.basePosition = position.clone();
  root.userData.phase = roseData.index * 1.3;
  root.userData.picker = proxy;
  return root;
}

function updateRoseBloom(rose, delta) {
  rose.userData.bloomValue = THREE.MathUtils.damp(rose.userData.bloomValue, rose.userData.bloomTarget, 3.2, delta);
  const progress = rose.userData.bloomValue;
  rose.userData.petals.forEach((petal) => {
    const local = THREE.MathUtils.clamp((progress - petal.delay) / (1 - petal.delay), 0, 1);
    const eased = local * local * (3 - 2 * local);
    petal.group.rotation.x = THREE.MathUtils.lerp(petal.closed, petal.open, eased);
    const scale = THREE.MathUtils.lerp(0.82, 1, eased);
    petal.group.scale.setScalar(scale);
  });
}

function selectRose(index) {
  selectedRose = (index + ROSES.length) % ROSES.length;
  const rose = ROSES[selectedRose];
  $('#roseNumber').textContent = `0${selectedRose + 1} / 03`;
  $('#roseLabel').textContent = rose.label;
  $('#roseMessageTitle').textContent = rose.title;
  $('#roseMessageBody').textContent = rose.body;
  $$('.rose-choice').forEach((button, buttonIndex) => button.classList.toggle('active', buttonIndex === selectedRose));
  const isOpen = roseEntries[selectedRose]?.userData.bloomTarget > 0.5;
  $('#bloomButton').innerHTML = isOpen ? '<span>Close the petals</span><span>✧</span>' : '<span>Open the petals</span><span>✧</span>';
}

async function ensureRoseScene() {
  if (roseSceneReady || roseSceneFailed) {
    if (renderer) resizeRoseScene();
    return;
  }
  if (!roseCanvas || !window.WebGLRenderingContext) {
    roseSceneFailed = true;
    roseLoading.textContent = '3D roses are not supported in this browser.';
    return;
  }
  try {
    // Load Three.js only when the visitor opens the rose page. The rest of the site
    // (letter, navigation, and music) still works if the 3D library is unavailable.
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
    raycaster = new THREE.Raycaster();
    pointer = new THREE.Vector2();
    clock = new THREE.Clock();
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 2.35, cameraDistance);
    camera.lookAt(0, 0.1, 0);
    renderer = new THREE.WebGLRenderer({ canvas: roseCanvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setClearColor(0x000000, 0);

    scene.add(new THREE.HemisphereLight(0xffe8ec, 0x19030b, 2.0));
    const keyLight = new THREE.DirectionalLight(0xffe7e8, 3.5);
    keyLight.position.set(-3, 6, 6);
    scene.add(keyLight);
    const redFill = new THREE.PointLight(0xff294f, 34, 12);
    redFill.position.set(3, 2, -2);
    scene.add(redFill);
    const softRim = new THREE.PointLight(0xffd5dc, 24, 10);
    softRim.position.set(-4, 3, 1);
    scene.add(softRim);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.8, 64),
      new THREE.MeshPhysicalMaterial({ color: 0x21050d, roughness: 0.25, metalness: 0.22, clearcoat: 0.55, transparent: true, opacity: 0.55 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.79;
    scene.add(floor);

    bouquetRoot = new THREE.Group();
    scene.add(bouquetRoot);
    const positions = [
      new THREE.Vector3(-2.05, 0.03, 0),
      new THREE.Vector3(0, 0.20, -0.16),
      new THREE.Vector3(2.05, 0.03, 0)
    ];
    const scales = [0.88, 1.02, 0.88];
    ROSES.forEach((rose, index) => {
      const flower = createRose({ ...rose, index }, positions[index], scales[index]);
      bouquetRoot.add(flower);
      roseEntries.push(flower);
      clickTargets.push(flower.userData.picker);
    });

    roseCanvas.addEventListener('pointerdown', onRosePointerDown);
    roseCanvas.addEventListener('pointermove', onRosePointerMove);
    roseCanvas.addEventListener('pointerup', onRosePointerUp);
    roseCanvas.addEventListener('pointercancel', onRosePointerUp);
    roseCanvas.addEventListener('wheel', onRoseWheel, { passive: false });
    window.addEventListener('resize', resizeRoseScene);
    renderer.setAnimationLoop(renderRoseScene);
    roseSceneReady = true;
    selectRose(0);
    resizeRoseScene();
    window.setTimeout(() => { roseLoading.style.opacity = '0'; }, 350);
    window.setTimeout(() => { roseLoading.hidden = true; }, 850);
  } catch (error) {
    console.error('Could not initialize the 3D roses:', error);
    roseSceneFailed = true;
    roseLoading.textContent = 'The 3D flowers could not load. Check your internet connection and try again.';
  }
}

function resizeRoseScene() {
  if (!renderer || !camera || !roseCanvas) return;
  const rect = roseCanvas.getBoundingClientRect();
  const width = Math.max(1, Math.floor(rect.width));
  const height = Math.max(1, Math.floor(rect.height));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.position.z = cameraDistance;
  camera.updateProjectionMatrix();
}

function onRosePointerDown(event) {
  isDragging = true;
  dragMoved = false;
  dragStart = { x: event.clientX, y: event.clientY, rotationY: targetRotationY, rotationX: targetRotationX };
  roseCanvas.setPointerCapture?.(event.pointerId);
}
function onRosePointerMove(event) {
  if (!isDragging || !dragStart) return;
  const deltaX = event.clientX - dragStart.x;
  const deltaY = event.clientY - dragStart.y;
  if (Math.abs(deltaX) + Math.abs(deltaY) > 5) dragMoved = true;
  if (dragMoved) {
    targetRotationY = dragStart.rotationY + deltaX * 0.006;
    targetRotationX = THREE.MathUtils.clamp(dragStart.rotationX + deltaY * 0.002, -0.16, 0.24);
  }
}
function onRosePointerUp(event) {
  if (!isDragging) return;
  isDragging = false;
  roseCanvas.releasePointerCapture?.(event.pointerId);
  if (!dragMoved && dragStart) {
    const rect = roseCanvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const intersections = raycaster.intersectObjects(clickTargets, false);
    if (intersections.length) {
      const index = intersections[0].object.userData.roseIndex;
      selectRose(index);
    }
  }
  dragStart = null;
}
function onRoseWheel(event) {
  event.preventDefault();
  cameraDistance = THREE.MathUtils.clamp(cameraDistance + Math.sign(event.deltaY) * 0.35, 7.2, 11.6);
  resizeRoseScene();
}
function renderRoseScene() {
  if (!renderer || !scene || !camera || !bouquetRoot) return;
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  bouquetRoot.rotation.y = THREE.MathUtils.damp(bouquetRoot.rotation.y, targetRotationY, 4.5, delta);
  bouquetRoot.rotation.x = THREE.MathUtils.damp(bouquetRoot.rotation.x, targetRotationX, 4.0, delta);
  roseEntries.forEach((rose, index) => {
    updateRoseBloom(rose, delta);
    rose.rotation.z = Math.sin(elapsed * 0.72 + rose.userData.phase) * 0.018;
    rose.position.y = rose.userData.basePosition.y + Math.sin(elapsed * 0.6 + rose.userData.phase) * 0.025;
  });
  renderer.render(scene, camera);
}

$$('.rose-choice').forEach((button) => {
  button.addEventListener('click', () => selectRose(Number(button.dataset.rose)));
});
$('#bloomButton').addEventListener('click', () => {
  const rose = roseEntries[selectedRose];
  if (!rose) { ensureRoseScene(); return; }
  const willOpen = rose.userData.bloomTarget < 0.5;
  rose.userData.bloomTarget = willOpen ? 1 : 0;
  selectRose(selectedRose);
});

// Initial UI state.
updateMusicButton();
