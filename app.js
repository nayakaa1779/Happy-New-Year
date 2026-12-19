const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const pages = ['openingPage', 'namePage', 'letterPage', 'rosesPage', 'memoriesPage', 'closingPage']
  .map(id => document.getElementById(id)).filter(Boolean);
const audio = $('#backgroundMusic');
const toastElement = $('#toast');
const recipientInput = $('#recipientName');
let currentPage = 0;
let typeTimer = null;
let toastTimer = null;
let roseSceneStarted = false;

const letterText = `I’m not going to pretend I have the perfect words for a new year. I just wanted to make you a little something and remind you that I’m wishing good things for you.\n\nI hope 2027 brings you more peaceful days, more reasons to laugh, and moments that make you feel lucky to be right where you are. I hope the difficult days pass a little easier, and the happy ones stay with you a little longer.\n\nAnd honestly, I hope I treat you better than I did this year — with more patience, more thought, and more care in the little things. Thank you for being part of my year. I’m glad I got to share some of it with you.\n\nHere’s to a fresh page. I hope it’s a beautiful one.`;

const roseMessages = [
  { label: 'A LITTLE REMINDER', title: 'For you', body: 'I hope you find a hundred little reasons to smile, even on the most ordinary days.', bud: 'For you ♡', caption: 'A LITTLE JOY' },
  { label: 'A WISH FOR YOU', title: 'Keep blooming', body: 'Give yourself room to grow. You do not have to have everything figured out all at once.', bud: 'Keep blooming', caption: 'KEEP BLOOMING' },
  { label: 'ONE MORE WISH', title: 'A little kindness', body: 'May the kindness you give to the world find its way back to you, in ways you least expect.', bud: 'A little wish', caption: 'A LITTLE KINDNESS' }
];

function showToast(message) {
  toastElement.textContent = message;
  toastElement.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastElement.classList.remove('show'), 2800);
}

function showPage(index) {
  currentPage = Math.max(0, Math.min(pages.length - 1, index));
  pages.forEach((page, i) => {
    page.classList.toggle('is-active', i === currentPage);
    page.setAttribute('aria-hidden', i === currentPage ? 'false' : 'true');
  });
  if (currentPage === 3) {
    window.setTimeout(() => {
      initRoseScene();
      resizeRoseScene();
    }, 120);
  }
}

function setMusicStatus(text) {
  $('#musicStatus').textContent = text;
}
function updateMusicButton() {
  const playing = !audio.paused;
  $('#musicToggle').textContent = playing ? 'Ⅱ' : '▶';
  $('#musicToggle').setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  setMusicStatus(playing ? 'NOW PLAYING' : 'MUSIC PAUSED');
}
function startMusicFromGesture() {
  // Called directly from a trusted pointer/click gesture. Browsers block
  // audible autoplay on page load, but allow playback after this interaction.
  if (!audio) return;
  audio.muted = false;
  audio.volume = Number($('#volumeControl')?.value || 0.62);

  // Keep the deployed relative path explicit for GitHub Pages project sites.
  if (!audio.getAttribute('src')) audio.src = 'assets/music/background.mp3';

  let playAttempt;
  try {
    playAttempt = audio.play();
  } catch (error) {
    console.error('Background music could not start:', error);
    setMusicStatus('TAP PLAY FOR SOUND');
    showToast('The music did not start. Please tap the music button.');
    return;
  }

  if (playAttempt && typeof playAttempt.then === 'function') {
    playAttempt.then(() => {
      updateMusicButton();
    }).catch(error => {
      console.warn('Background music could not start:', error);
      setMusicStatus('TAP PLAY FOR SOUND');
      showToast('Tap the music button once to start the soundtrack.');
    });
  }
}

const openButton = $('#openButton');
// Pointer-down starts playback at the earliest point of a touch/mouse gesture.
// The click handler below remains as a fallback for keyboard activation.
openButton.addEventListener('pointerdown', () => {
  if (audio.paused) startMusicFromGesture();
}, { capture: true });
openButton.addEventListener('click', () => {
  if (audio.paused) startMusicFromGesture();
  showPage(1);
  window.setTimeout(() => recipientInput.focus(), 450);
});
$('#musicToggle').addEventListener('click', () => {
  if (audio.paused) startMusicFromGesture();
  else audio.pause();
});
$('#volumeControl').addEventListener('input', event => {
  audio.volume = Number(event.target.value);
});
audio.addEventListener('play', updateMusicButton);
audio.addEventListener('pause', updateMusicButton);
audio.addEventListener('error', () => {
  setMusicStatus('AUDIO FILE NOT FOUND');
  console.error('Music file should be at assets/music/background.mp3');
});

function typeLetter() {
  window.clearInterval(typeTimer);
  const output = $('#letterBody');
  output.textContent = '';
  let position = 0;
  const cursor = document.createElement('span');
  cursor.className = 'type-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  output.append(cursor);
  typeTimer = window.setInterval(() => {
    if (position >= letterText.length) {
      window.clearInterval(typeTimer);
      cursor.remove();
      return;
    }
    cursor.insertAdjacentText('beforebegin', letterText[position]);
    position += 1;
  }, 13);
}

function continueToLetter() {
  const name = recipientInput.value.trim() || 'you';
  $('#letterGreeting').textContent = `Dear ${name},`;
  showPage(2);
  typeLetter();
  if (audio.paused) startMusicFromGesture();
}
$('#continueButton').addEventListener('click', continueToLetter);
recipientInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') continueToLetter();
});
$('#nameBack').addEventListener('click', () => showPage(0));
$('#letterBack').addEventListener('click', () => showPage(1));
$('#letterNext').addEventListener('click', () => showPage(3));
$('#replayLetter').addEventListener('click', typeLetter);
$('#rosesBack').addEventListener('click', () => showPage(2));
$('#rosesNext').addEventListener('click', () => showPage(4));
$('#memoriesBack').addEventListener('click', () => showPage(3));
$('#memoriesNext').addEventListener('click', () => showPage(5));
$('#homeButton').addEventListener('click', () => showPage(0));
$('#restartButton').addEventListener('click', () => {
  window.clearInterval(typeTimer);
  recipientInput.value = '';
  $('#letterGreeting').textContent = 'Dear you,';
  $('#letterBody').textContent = '';
  audio.pause();
  audio.currentTime = 0;
  updateMusicButton();
  showPage(0);
});

// Small drifting petals give each screen a little movement without crowding it.
const petalField = $('#petalField');
for (let i = 0; i < 21; i += 1) {
  const petal = document.createElement('span');
  petal.className = 'falling-petal';
  petal.style.left = `${Math.random() * 100}%`;
  petal.style.animationDuration = `${18 + Math.random() * 20}s`;
  petal.style.animationDelay = `${-Math.random() * 36}s`;
  petal.style.opacity = `${0.2 + Math.random() * 0.45}`;
  petalField.append(petal);
}

// Simple, touch-friendly three-photo carousel.
const memoryCards = $$('.memory-card');
let activeMemory = 0;
function setMemory(index) {
  activeMemory = (index + memoryCards.length) % memoryCards.length;
  memoryCards.forEach((card, i) => card.classList.toggle('active', i === activeMemory));
  $('#memoryCurrent').textContent = `0${activeMemory + 1}`;
  $('#memoryProgress').style.width = `${((activeMemory + 1) / memoryCards.length) * 100}%`;
}
$('#memoryPrev').addEventListener('click', () => setMemory(activeMemory - 1));
$('#memoryNext').addEventListener('click', () => setMemory(activeMemory + 1));
let touchStartX = 0;
$('#memoryTrack').addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
$('#memoryTrack').addEventListener('touchend', event => {
  const delta = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(delta) > 35) setMemory(activeMemory + (delta < 0 ? 1 : -1));
}, { passive: true });

// ---------- Interactive procedural 3D roses ----------
let THREE = null;
let renderer = null;
let scene = null;
let camera = null;
let roseRoots = [];
let rosePetals = [[], [], []];
let selectedRose = 0;
let isDragging = false;
let pointerStart = null;
let targetRotation = 0;
let bloomTarget = false;
let clock = null;
let animationFrame = null;
let raycaster = null;

function makePetalGeometry(length, width, cup = 0.12, droop = 0.02) {
  const rows = 16;
  const columns = 10;
  const positions = [];
  const indices = [];
  for (let row = 0; row <= rows; row += 1) {
    const v = row / rows;
    const edge = Math.pow(Math.sin(Math.PI * (v * 0.88 + 0.05)), 0.72);
    for (let column = 0; column <= columns; column += 1) {
      const u = (column / columns) * 2 - 1;
      const x = u * width * edge;
      const y = cup * (1 - u * u) * Math.sin(Math.PI * v) + 0.06 * (1 - v) - droop * v * v;
      const z = length * v;
      positions.push(x, y, z);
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
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createLeaf(parent, side, index, greenMaterial) {
  const leafGroup = new THREE.Group();
  leafGroup.position.set(side * 0.06, -0.55 + index * 0.48, 0);
  leafGroup.rotation.z = side * (0.38 + index * 0.04);
  leafGroup.rotation.y = side * -0.25;
  const leaf = new THREE.Mesh(makePetalGeometry(0.66, 0.18, 0.16, 0.02), greenMaterial);
  leaf.rotation.x = -0.08;
  leafGroup.add(leaf);
  const vein = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.52, 5), new THREE.MeshStandardMaterial({ color: 0x9da36d, roughness: 0.7 }));
  vein.rotation.z = Math.PI / 2;
  vein.position.set(side * 0.04, 0.02, 0.31);
  leafGroup.add(vein);
  parent.add(leafGroup);
}

function makeBudLabel(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 128;
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = 'rgba(35,5,14,.32)';
  context.strokeStyle = 'rgba(255,214,220,.7)';
  context.lineWidth = 3;
  context.beginPath();
  context.roundRect(16, 18, 480, 92, 46);
  context.fill(); context.stroke();
  context.font = 'italic 44px Georgia, serif';
  context.textAlign = 'center'; context.textBaseline = 'middle';
  context.shadowColor = 'rgba(255,184,199,.75)'; context.shadowBlur = 14;
  context.fillStyle = '#ffe3e4'; context.fillText(text, 256, 65);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(0.88, 0.22, 1);
  sprite.position.set(0, 0.46, 0.45);
  return sprite;
}

function createRose(index) {
  const root = new THREE.Group();
  root.userData.roseIndex = index;
  root.position.x = [-1.72, 0, 1.72][index];
  root.scale.setScalar(index === 1 ? 0.88 : 0.82);

  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x244c35, roughness: 0.7 });
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x315a3e, roughness: 0.52, side: THREE.DoubleSide });
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, -1.75, 0), new THREE.Vector3(-0.03, -1.05, 0.02), new THREE.Vector3(0.035, -0.35, 0), new THREE.Vector3(0, 0.16, 0)
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 24, 0.027, 8, false), stemMaterial));
  createLeaf(root, -1, 0, leafMaterial);
  createLeaf(root, 1, 1, leafMaterial);

  const bloom = new THREE.Group();
  bloom.position.y = 0.17;
  root.add(bloom);
  const redPalettes = [0x8f102e, 0xb42140, 0x6f0a24, 0xc13b55, 0x85152d];
  const whitePalettes = [0xf0d9d7, 0xffefeb, 0xdcbab9, 0xf5dfde, 0xcda7a8];
  const palette = index === 1 ? whitePalettes : redPalettes;
  let petalIndex = 0;
  const rings = [
    { count: 9, length: 0.76, width: 0.29, radius: 0.16, y: -0.02, closed: -1.08, open: -0.26, delay: 0.00, scale: 1.0 },
    { count: 8, length: 0.63, width: 0.26, radius: 0.11, y: 0.015, closed: -0.86, open: -0.18, delay: 0.10, scale: 0.98 },
    { count: 7, length: 0.48, width: 0.22, radius: 0.065, y: 0.055, closed: -0.62, open: -0.12, delay: 0.19, scale: 0.91 },
    { count: 6, length: 0.34, width: 0.18, radius: 0.03, y: 0.085, closed: -0.42, open: -0.09, delay: 0.28, scale: 0.83 }
  ];
  const bloomParts = [];
  rings.forEach((ring, ringIndex) => {
    for (let i = 0; i < ring.count; i += 1) {
      const angle = (i / ring.count) * Math.PI * 2 + ringIndex * 0.27;
      const petalGroup = new THREE.Group();
      petalGroup.position.set(Math.sin(angle) * ring.radius, ring.y, Math.cos(angle) * ring.radius);
      petalGroup.rotation.y = angle;
      const wobble = Math.sin((petalIndex + 1) * 2.1) * 0.045;
      const closed = ring.closed + wobble;
      const open = ring.open + wobble * 0.4;
      petalGroup.rotation.x = closed;
      petalGroup.rotation.z = Math.sin(petalIndex * 1.9) * 0.045;
      const material = new THREE.MeshStandardMaterial({
        color: palette[(i + ringIndex * 2) % palette.length],
        roughness: index === 1 ? 0.42 : 0.32,
        metalness: 0.015,
        side: THREE.DoubleSide,
        emissive: index === 1 ? 0x5d2633 : 0x38000d,
        emissiveIntensity: 0.11
      });
      const petal = new THREE.Mesh(makePetalGeometry(ring.length, ring.width, 0.15 + ringIndex * 0.012, 0.035), material);
      petal.rotation.z = Math.sin(petalIndex * 2.7) * 0.035;
      petalGroup.add(petal);
      bloom.add(petalGroup);
      const part = { group: petalGroup, closed, open, delay: ring.delay + (i % 3) * 0.025, scale: ring.scale };
      bloomParts.push(part);
      petalIndex += 1;
    }
  });

  const heartMaterial = new THREE.MeshStandardMaterial({ color: index === 1 ? 0xb46a78 : 0x420516, roughness: 0.28, metalness: 0.08, emissive: index === 1 ? 0x4d1825 : 0x37000b, emissiveIntensity: 0.26 });
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.13, 22, 18), heartMaterial);
  heart.scale.set(1, 0.75, 1); heart.position.set(0, 0.25, 0.02); bloom.add(heart);
  bloom.add(makeBudLabel(roseMessages[index].bud));

  // Five sepals under the flower head.
  const sepalMat = new THREE.MeshStandardMaterial({ color: 0x31573d, roughness: 0.62, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i += 1) {
    const sepal = new THREE.Mesh(makePetalGeometry(0.48, 0.09, 0.04, 0.01), sepalMat);
    sepal.position.y = -0.12; sepal.rotation.y = (i / 5) * Math.PI * 2; sepal.rotation.x = 0.25;
    root.add(sepal);
  }
  root.userData.bloomParts = bloomParts;
  root.userData.bloomProgress = 0;
  return root;
}

function updateRoseText() {
  const message = roseMessages[selectedRose];
  $('#roseCount').textContent = `0${selectedRose + 1} / 03`;
  $('#roseLabel').textContent = message.label;
  $('#roseMessageTitle').textContent = message.title;
  $('#roseMessageBody').textContent = message.body;
  $('#stageCaption').textContent = message.caption;
  $$('.rose-dot').forEach((dot, i) => dot.classList.toggle('active', i === selectedRose));
  $('#bloomButton').textContent = bloomTarget ? 'Close the petals' : 'Open the petals ✧';
}
function chooseRose(index) {
  selectedRose = (index + 3) % 3;
  updateRoseText();
}

async function initRoseScene() {
  if (roseSceneStarted) return;
  const canvas = $('#roseCanvas');
  const fallback = $('#roseFallback');
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
    camera.position.set(0, 2.1, 8.4);
    camera.lookAt(0, -0.05, 0);
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    scene.add(new THREE.HemisphereLight(0xffe7eb, 0x21050d, 2.2));
    const key = new THREE.DirectionalLight(0xfff1ed, 3.2); key.position.set(-3, 5, 5); scene.add(key);
    const fill = new THREE.PointLight(0xe34468, 28, 10); fill.position.set(0, 2, 3); scene.add(fill);
    const rim = new THREE.PointLight(0xffc3ce, 34, 12); rim.position.set(3, 3, -3); scene.add(rim);
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.25, 0.09, 72), new THREE.MeshStandardMaterial({ color: 0x260711, roughness: 0.31, metalness: 0.38, emissive: 0x25000a, emissiveIntensity: 0.12 }));
    floor.position.y = -1.83; scene.add(floor);
    const rimMesh = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.012, 8, 100), new THREE.MeshBasicMaterial({ color: 0xb93c5b, transparent: true, opacity: 0.56 }));
    rimMesh.rotation.x = Math.PI / 2; rimMesh.position.y = -1.76; scene.add(rimMesh);
    roseRoots = [0, 1, 2].map(index => createRose(index));
    roseRoots.forEach(root => scene.add(root));
    raycaster = new THREE.Raycaster();
    clock = new THREE.Clock();
    canvas.addEventListener('pointerdown', onRosePointerDown);
    canvas.addEventListener('pointermove', onRosePointerMove);
    canvas.addEventListener('pointerup', onRosePointerUp);
    canvas.addEventListener('pointercancel', onRosePointerUp);
    canvas.addEventListener('wheel', onRoseWheel, { passive: false });
    resizeRoseScene();
    renderer.setAnimationLoop(renderRoseScene);
    roseSceneStarted = true;
    fallback.textContent = '';
    $('#roseStage').classList.add('ready');
  } catch (error) {
    console.error('Could not initialise 3D roses:', error);
    fallback.textContent = 'The 3D flowers need an internet connection. Refresh this page to try again.';
  }
}

function resizeRoseScene() {
  if (!renderer || !camera) return;
  const stage = $('#roseStage');
  const rect = stage.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return;
  renderer.setSize(rect.width, rect.height, false);
  camera.aspect = rect.width / rect.height;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resizeRoseScene);

function onRosePointerDown(event) {
  isDragging = true;
  pointerStart = { x: event.clientX, y: event.clientY, rotation: targetRotation };
  $('#roseCanvas').setPointerCapture?.(event.pointerId);
}
function onRosePointerMove(event) {
  if (!isDragging || !pointerStart) return;
  const dx = event.clientX - pointerStart.x;
  targetRotation = pointerStart.rotation + dx * 0.007;
}
function onRosePointerUp(event) {
  if (!isDragging || !pointerStart) return;
  const dx = event.clientX - pointerStart.x;
  const dy = event.clientY - pointerStart.y;
  isDragging = false;
  if (Math.abs(dx) < 7 && Math.abs(dy) < 7 && renderer && camera) {
    const rect = $('#roseCanvas').getBoundingClientRect();
    const pointer = new THREE.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(roseRoots, true)[0];
    if (hit) {
      let object = hit.object;
      while (object && object.userData.roseIndex === undefined) object = object.parent;
      if (object) chooseRose(object.userData.roseIndex);
    }
  }
  pointerStart = null;
}
function onRoseWheel(event) {
  event.preventDefault();
  if (!camera) return;
  camera.position.z = THREE.MathUtils.clamp(camera.position.z + event.deltaY * 0.003, 6.8, 10.2);
}
function renderRoseScene() {
  if (!renderer || !scene || !camera) return;
  const delta = Math.min(clock.getDelta(), 0.04);
  roseRoots.forEach((root, index) => {
    root.rotation.y = THREE.MathUtils.damp(root.rotation.y, targetRotation + (index - 1) * 0.08, 4, delta);
    root.position.y = Math.sin(clock.elapsedTime * 0.9 + index * 0.8) * 0.035;
    root.userData.bloomProgress = THREE.MathUtils.damp(root.userData.bloomProgress, bloomTarget ? 1 : 0, 2.8, delta);
    root.userData.bloomParts.forEach(part => {
      const progress = THREE.MathUtils.clamp((root.userData.bloomProgress - part.delay) / (1 - part.delay), 0, 1);
      const ease = progress * progress * (3 - 2 * progress);
      part.group.rotation.x = THREE.MathUtils.lerp(part.closed, part.open, ease);
      part.group.scale.setScalar(THREE.MathUtils.lerp(0.78, part.scale, ease));
    });
  });
  renderer.render(scene, camera);
}

$('#bloomButton').addEventListener('click', () => {
  bloomTarget = !bloomTarget;
  updateRoseText();
});
$$('.rose-dot').forEach(dot => dot.addEventListener('click', () => chooseRose(Number(dot.dataset.rose))));

// Start on the opening screen. Audio deliberately does not autoplay until Open is clicked.
showPage(0);
updateMusicButton();
setMemory(0);
