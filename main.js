import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = (selector) => document.querySelector(selector);
const app = $('#app');
const canvas = $('#world');
const loadingScreen = $('#loading-screen');
const progressBar = $('#loading-progress');
const progressPercent = $('#loading-percent');
const loadingSubtitle = $('#loading-subtitle');
const toast = $('#toast');

const ROOM_INFO = {
  game: {
    number: '01 / 05', icon: '⌘', title: 'Game Room',
    description: 'A proper gaming den with a racing chair, RGB rig, console and a shelf full of collectibles.',
    detail: 'PLAY · COLLECT · REPEAT', accent: '#6f9fe0', status: 'PLAYER ONE READY'
  },
  disco: {
    number: '02 / 05', icon: '✺', title: 'Disco & Karaoke',
    description: 'Turn the lights down, spin the mirror ball and sing like nobody is listening.',
    detail: 'MUSIC · LIGHTS · GOOD VIBES', accent: '#bd83dc', status: 'THE PARTY IS ON'
  },
  studio: {
    number: '03 / 05', icon: '⌁', title: 'Workspace',
    description: 'A quieter creative studio with a real desk, open laptop and a full bookshelf.',
    detail: 'THINK · MAKE · CREATE', accent: '#72aa91', status: 'CREATIVE MODE'
  },
  bedroom: {
    number: '04 / 05', icon: '☾', title: 'Bedroom',
    description: 'Soft textures, a proper bed and warm bedside lighting. Time to recharge.',
    detail: 'REST · RESET · REPEAT', accent: '#c29c7b', status: 'DO NOT DISTURB'
  },
  garage: {
    number: '05 / 05', icon: '🔧', title: 'Garage',
    description: 'A private workshop with a sports coupe, a mechanic lift, tools and a place to get hands-on.',
    detail: 'BUILD · REPAIR · DRIVE', accent: '#d99b58', status: 'GARAGE DOOR OPEN'
  }
};

const assetUrls = {
  gamingDesk: 'https://cdn.mint.gg/owned-artifacts/43c2c42043796d3ec6f411e54934856385b6b835c6fe9fcad7c63b9284b58fb4',
  gamingChair: 'https://cdn.mint.gg/owned-artifacts/d6337bf0ef3bf0fc4b4fe5de07b88b7282a66b4768b1667b772fc3aad98ebb9a',
  gamingPc: 'https://cdn.mint.gg/owned-artifacts/1bf01b200d0dbe2d966a182893864646d9e6ffba40f2020c6eb72d34f6296adc',
  curvedMonitor: 'https://cdn.mint.gg/owned-artifacts/33f08fd89e8cfe38f34dc16757027b020226ebaa86f47ab47b4367ee7dc56e75',
  gameConsole: 'https://cdn.mint.gg/owned-artifacts/23efbc7ed5becf1001f3d9613f9c56ff3824020c5092987f9e0055aeaed32415',
  bed: 'https://cdn.mint.gg/owned-artifacts/645e19e57d565e7e1c447cf9ca9334d4358e5c28ca4d94e07a556cdb728303f4',
  workDesk: 'https://cdn.mint.gg/owned-artifacts/cdb7fadffb9898c37749543cdfb6096156bd85440d83c920197f7f185a0c5ccf',
  laptop: 'https://cdn.mint.gg/owned-artifacts/3751dc863ff1e4ae738ba6417746dc4daca655fd6e6d9a4dd3bee17e86bc97e8',
  bookcase: 'https://mint.gg/examples/library-imports/worn-wooden-bookshelf.glb',
  nightstand: 'https://mint.gg/examples/library-imports/blue-painted-nightstand.glb',
  bedLamp: 'https://cdn.mint.gg/owned-artifacts/bd6b9b49997659bf914dd8f6aa7c39ef916826fb384be48c9b1906d3649fdd3c',
  discoDj: 'https://cdn.mint.gg/owned-artifacts/be47953eaf5eaff2cb6d2c88d46850460493ba8f01689c82bfba47cbc41de2a9',
  discoBall: 'https://cdn.mint.gg/owned-artifacts/be2d59443796e28e325011bb4a22eef75202d2eba68dd6259f89b6c6a9492744',
  clubSpeakerLeft: 'https://cdn.mint.gg/owned-artifacts/d271c8f477d6b51456ccc6bd67dcdcece6cf3417d4313cc3d6a6b929bc1b009c',
  clubSpeakerRight: 'https://cdn.mint.gg/owned-artifacts/d271c8f477d6b51456ccc6bd67dcdcece6cf3417d4313cc3d6a6b929bc1b009c',
  mechanicWorkshop: 'https://cdn.mint.gg/owned-artifacts/cf371a39b96b386cdb5b1bb626813e7f1f040e3c0b714d07cca9c98291b5ca4d',
  sportsCar: 'https://cdn.mint.gg/owned-artifacts/a48562173ee793d79703636cb0ccc623ae9b75bd3299837797fbad45f7dc6946'
};

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#dce8f4');
scene.fog = new THREE.Fog('#dce8f4', 24, 52);
// A neutral studio environment gives the imported PBR car paint, glass and metal real reflections.
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const studioEnvironment = new RoomEnvironment();
scene.environment = pmremGenerator.fromScene(studioEnvironment, 0.04).texture;
scene.environmentIntensity = 0.85;
studioEnvironment.dispose();
pmremGenerator.dispose();

const camera = new THREE.PerspectiveCamera(33, window.innerWidth / window.innerHeight, 0.1, 100);
const homeCameraPosition = new THREE.Vector3(15.2, 13.8, 19.2);
const homeTarget = new THREE.Vector3(0.75, 0.78, 1.55);
camera.position.copy(homeCameraPosition);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(homeTarget);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.rotateSpeed = 0.62;
controls.zoomSpeed = 0.78;
controls.panSpeed = 0.48;
controls.minDistance = 9.5;
controls.maxDistance = 30;
controls.minPolarAngle = 0.3;
controls.maxPolarAngle = 1.42;
controls.enablePan = true;
controls.screenSpacePanning = false;
controls.update();

const ambient = new THREE.HemisphereLight('#f5f8ff', '#8795a5', 1.15);
scene.add(ambient);
const keyLight = new THREE.DirectionalLight('#fff4df', 2.35);
keyLight.position.set(7.5, 13, 8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -12;
keyLight.shadow.camera.right = 12;
keyLight.shadow.camera.top = 12;
keyLight.shadow.camera.bottom = -12;
keyLight.shadow.bias = -0.00015;
keyLight.shadow.normalBias = 0.025;
scene.add(keyLight);
const fillLight = new THREE.DirectionalLight('#c5ddff', 0.72);
fillLight.position.set(-9, 7, -5);
scene.add(fillLight);

const world = new THREE.Group();
scene.add(world);
const groundGroup = new THREE.Group();
world.add(groundGroup);
const sharedArchitecture = new THREE.Group();
world.add(sharedArchitecture);
const roomGroups = {};
const roomTargets = {
  game: new THREE.Vector3(-2.27, 0.82, -2.1),
  disco: new THREE.Vector3(2.27, 0.82, -2.1),
  studio: new THREE.Vector3(-2.27, 0.82, 2.1),
  bedroom: new THREE.Vector3(2.27, 0.82, 2.1),
  garage: new THREE.Vector3(2.27, 0.82, 6.15)
};
const roomMeshes = [];
const animatedObjects = [];
const mixers = [];
const spotlights = [];
const materialsToPulse = [];
let focusedRoom = null;
let enteredHouse = false;
let isTransitioning = false;
let audioContext = null;
let musicTimer = null;
let musicPlaying = false;
let toastTimer = null;
let frameTime = 0;
const clock = new THREE.Clock();

const loader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();

function mat(color, roughness = 0.72, metalness = 0.02, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

const roomSurfaceTextures = new Map();

function makeRoomTexture(key, baseColor, finish) {
  if (roomSurfaceTextures.has(key)) return roomSurfaceTextures.get(key);
  const canvasTexture = document.createElement('canvas');
  canvasTexture.width = 512;
  canvasTexture.height = 512;
  const ctx = canvasTexture.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  if (finish === 'wood') {
    for (let row = 0; row < 8; row += 1) {
      const y = row * 64;
      ctx.fillStyle = row % 2 ? 'rgba(255,235,210,0.075)' : 'rgba(30,18,12,0.07)';
      ctx.fillRect(0, y, 512, 64);
      ctx.strokeStyle = 'rgba(40,25,17,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y + 1);
      ctx.lineTo(512, y + 1);
      ctx.stroke();
      for (let seam = 0; seam < 4; seam += 1) {
        const x = seam * 128 + (row % 2) * 62;
        ctx.strokeStyle = 'rgba(35,22,15,0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y + 3);
        ctx.lineTo(x, y + 61);
        ctx.stroke();
      }
      for (let grain = 0; grain < 115; grain += 1) {
        const gx = Math.random() * 512;
        const gy = y + Math.random() * 64;
        ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(255,238,215,0.12)' : 'rgba(37,23,14,0.10)';
        ctx.lineWidth = 1 + Math.random() * 1.5;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.bezierCurveTo(gx + 24, gy - 3, gx + 55, gy + 4, gx + 90, gy + (Math.random() - 0.5) * 5);
        ctx.stroke();
      }
    }
  } else if (finish === 'tile') {
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        ctx.fillStyle = ((x + y) / 128) % 2 ? 'rgba(173,143,214,0.075)' : 'rgba(4,4,18,0.12)';
        ctx.fillRect(x + 2, y + 2, 124, 124);
        ctx.strokeStyle = 'rgba(188,163,232,0.20)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 3, y + 3, 122, 122);
        const sheen = ctx.createLinearGradient(x, y, x + 120, y + 120);
        sheen.addColorStop(0, 'rgba(255,255,255,0.08)');
        sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
        sheen.addColorStop(1, 'rgba(8,6,20,0.16)');
        ctx.fillStyle = sheen;
        ctx.fillRect(x + 5, y + 5, 118, 118);
      }
    }
  } else if (finish === 'concrete') {
    for (let i = 0; i < 2600; i += 1) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const radius = 0.4 + Math.random() * 3.8;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(20,25,27,0.08)';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 42; i += 1) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.strokeStyle = 'rgba(32,38,40,0.11)';
      ctx.lineWidth = 1 + Math.random() * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 45, y + (Math.random() - 0.5) * 30);
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < 9500; i += 1) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.075)' : 'rgba(38,42,45,0.045)';
      ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    for (let i = 0; i < 30; i += 1) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.strokeStyle = 'rgba(90,95,98,0.035)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 50 + Math.random() * 90, y + (Math.random() - 0.5) * 8);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvasTexture);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(finish === 'plaster' ? 3 : 2, 2);
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  texture.needsUpdate = true;
  roomSurfaceTextures.set(key, texture);
  return texture;
}

function makeRoomSurfaceMaterial(id, baseColor, finish, roughness) {
  return new THREE.MeshStandardMaterial({
    map: makeRoomTexture(id, baseColor, finish),
    roughness,
    metalness: finish === 'tile' ? 0.16 : 0.015
  });
}

function addBox(parent, name, position, size, material, options = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material);
  mesh.name = name;
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = options.castShadow !== false;
  mesh.receiveShadow = options.receiveShadow !== false;
  parent.add(mesh);
  return mesh;
}
function addCylinder(parent, name, position, radiusTop, radiusBottom, height, material, radialSegments = 24) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments), material);
  mesh.name = name;
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function addSphere(parent, name, position, radius, material, widthSegments = 24, heightSegments = 16) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, widthSegments, heightSegments), material);
  mesh.name = name;
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function addGlow(parent, position, color, intensity, distance, size = 0.12) {
  const light = new THREE.PointLight(color, intensity, distance, 2);
  light.userData.keepWhenDetailed = true;
  light.position.set(position[0], position[1], position[2]);
  parent.add(light);
  if (size > 0) {
    const glowMaterial = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.65 });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 12), glowMaterial);
    orb.userData.keepWhenDetailed = true;
    orb.position.copy(light.position);
    parent.add(orb);
  }
  return light;
}
function addRug(parent, x, z, width, depth, color, accent) {
  const rug = addBox(parent, 'soft area rug', [x, 0.245, z], [width, 0.055, depth], mat(color, 0.96));
  rug.receiveShadow = true;
  const border = addBox(parent, 'rug border', [x, 0.274, z], [width * 0.92, 0.009, depth * 0.92], new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.32 }));
  border.receiveShadow = false;
  return rug;
}
function createWindow(parent, x, y, z, width, height, horizontal = true) {
  const frame = mat('#f4f2e9', 0.42);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#b8d7e9', roughness: 0.16, metalness: 0.05, transparent: true, opacity: 0.68, transmission: 0.08 });
  const group = new THREE.Group();
  group.userData.keepWhenDetailed = true;
  group.position.set(x, y, z);
  if (horizontal) {
    addBox(group, 'window glass', [0, 0, 0], [width, height, 0.055], glass, { castShadow: false });
    addBox(group, 'window frame top', [0, height / 2, 0.04], [width + 0.12, 0.075, 0.09], frame);
    addBox(group, 'window frame bottom', [0, -height / 2, 0.04], [width + 0.12, 0.075, 0.09], frame);
    addBox(group, 'window frame left', [-width / 2, 0, 0.04], [0.075, height, 0.09], frame);
    addBox(group, 'window frame right', [width / 2, 0, 0.04], [0.075, height, 0.09], frame);
    addBox(group, 'window mullion', [0, 0, 0.075], [0.045, height, 0.045], frame);
  } else {
    addBox(group, 'window glass', [0, 0, 0], [0.055, height, width], glass, { castShadow: false });
    addBox(group, 'window frame top', [0, height / 2, 0], [0.09, 0.075, width + 0.12], frame);
    addBox(group, 'window frame bottom', [0, -height / 2, 0], [0.09, 0.075, width + 0.12], frame);
    addBox(group, 'window frame left', [0, 0, -width / 2], [0.09, height, 0.075], frame);
    addBox(group, 'window frame right', [0, 0, width / 2], [0.09, height, 0.075], frame);
  }
  parent.add(group);
  return group;
}
function addRoomLabel(parent, title, x, z, accent) {
  const plate = addBox(parent, 'room plaque', [x, 0.28, z], [1.32, 0.045, 0.32], mat('#f9fbfd', 0.45, 0.05));
  plate.castShadow = false;
  addBox(parent, 'plaque accent', [x - 0.56, 0.31, z], [0.045, 0.012, 0.19], mat(accent, 0.4, 0.1, { emissive: accent, emissiveIntensity: 0.22 }));
  // The navigation labels remain readable in the UI; this plaque is decorative in the 3D scene.
}
function createRoomShell(id, cx, cz, floorColor, wallColor, trimColor, wallBackHeight = 2.5) {
  const group = new THREE.Group();
  group.name = id + ' room';
  group.position.set(cx, 0, cz);
  roomGroups[id] = group;
  world.add(group);

  const floorFinish = id === 'garage' ? 'concrete' : id === 'disco' ? 'tile' : 'wood';
  const wallFinish = 'plaster';
  const floorMaterial = makeRoomSurfaceMaterial(id + '-floor', floorColor, floorFinish, id === 'disco' ? 0.28 : 0.88);
  const wallMaterial = makeRoomSurfaceMaterial(id + '-walls', wallColor, wallFinish, 0.93);
  addBox(group, id + ' room floor', [0, 0.13, 0], [4.38, 0.24, 4.0], floorMaterial);
  addBox(group, id + ' floor edge', [0, 0.02, 0], [4.52, 0.12, 4.14], mat('#e9edf0', 0.58, 0.04));
  addBox(group, id + ' back wall', [0, wallBackHeight / 2 + 0.19, -1.96], [4.38, wallBackHeight, 0.18], wallMaterial);
  addBox(group, id + ' left wall', [-2.18, 1.31, 0], [0.18, 2.45, 3.95], wallMaterial);
  addBox(group, id + ' back wall cap', [0, wallBackHeight + 0.22, -1.95], [4.52, 0.08, 0.27], mat(trimColor, 0.53, 0.04));
  addBox(group, id + ' left wall cap', [-2.18, 2.57, 0], [0.27, 0.08, 4.1], mat(trimColor, 0.53, 0.04));
  addBox(group, id + ' skirting back', [0, 0.34, -1.85], [4.25, 0.16, 0.055], mat(trimColor, 0.55));
  addBox(group, id + ' skirting left', [-2.06, 0.34, 0], [0.055, 0.16, 3.75], mat(trimColor, 0.55));
  const hit = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.12, 3.76), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.001, depthWrite: false }));
  hit.name = id + ' selectable floor';
  hit.position.set(0, 0.28, 0.04);
  hit.userData.roomId = id;
  group.add(hit);
  roomMeshes.push(hit);
  addRoomLabel(group, id, 1.35, 1.62, trimColor);

  const topGlow = new THREE.PointLight(trimColor, 0.28, 5);
  topGlow.position.set(0, 2.15, 0.5);
  group.add(topGlow);
  group.userData.shellChildCount = group.children.length;

  return group;
}

function createToyFigure(parent, x, z, colors, scale = 1) {
  const figure = new THREE.Group();
  figure.name = 'collectible figure';
  figure.userData.keepWhenDetailed = true;
  figure.position.set(x, 0.32, z);
  figure.scale.setScalar(scale);
  parent.add(figure);
  const suit = mat(colors[0], 0.42, 0.08);
  const accent = mat(colors[1], 0.4, 0.04);
  const skin = mat('#e9c7a6', 0.76);
  addCylinder(figure, 'collectible figure base', [0, 0.04, 0], 0.23, 0.25, 0.08, mat('#27364b', 0.4, 0.24));
  addBox(figure, 'figure torso', [0, 0.43, 0], [0.24, 0.37, 0.16], suit);
  addSphere(figure, 'figure head', [0, 0.72, 0], 0.14, skin, 18, 14);
  addBox(figure, 'figure helmet', [0, 0.83, -0.01], [0.26, 0.08, 0.2], accent);
  const armL = addBox(figure, 'figure left arm', [-0.17, 0.48, 0], [0.09, 0.32, 0.1], accent);
  armL.rotation.z = -0.23;
  const armR = addBox(figure, 'figure right arm', [0.17, 0.48, 0], [0.09, 0.32, 0.1], accent);
  armR.rotation.z = 0.23;
  addBox(figure, 'figure left leg', [-0.07, 0.19, 0], [0.09, 0.24, 0.11], suit);
  addBox(figure, 'figure right leg', [0.07, 0.19, 0], [0.09, 0.24, 0.11], suit);
  return figure;
}
function createGameRoom(group) {
  const deskMat = mat('#313d4b', 0.42, 0.18);
  const wood = mat('#8d6a53', 0.72);
  const dark = mat('#172434', 0.34, 0.18);
  const neonBlue = mat('#4c9dff', 0.35, 0.16, { emissive: '#176ac3', emissiveIntensity: 1.2 });
  const neonPink = mat('#f06cc9', 0.3, 0.12, { emissive: '#bd3295', emissiveIntensity: 0.9 });
  addRug(group, 0.1, 0.48, 3.35, 2.15, '#24354a', '#5a9ee3');

  // A sculpted secondary setup keeps the room complete while the detailed desk model loads.
  addBox(group, 'gaming desktop', [-0.2, 0.76, -1.28], [2.95, 0.12, 0.78], deskMat);
  addBox(group, 'gaming desk front edge', [-0.2, 0.83, -0.9], [2.95, 0.035, 0.04], neonBlue);
  for (const x of [-1.47, 1.07]) {
    addBox(group, 'desk leg', [x, 0.44, -1.25], [0.1, 0.69, 0.67], dark);
  }
  addBox(group, 'monitor body', [-0.35, 1.48, -1.62], [1.13, 0.66, 0.07], dark);
  const screenMat = new THREE.MeshStandardMaterial({ color: '#18334e', emissive: '#1c6bb4', emissiveIntensity: 0.68, roughness: 0.24, metalness: 0.12 });
  addBox(group, 'monitor screen', [-0.35, 1.48, -1.575], [1.03, 0.55, 0.018], screenMat, { castShadow: false });
  addBox(group, 'monitor stand', [-0.35, 1.08, -1.6], [0.09, 0.22, 0.08], dark);
  addBox(group, 'monitor stand foot', [-0.35, 0.98, -1.49], [0.42, 0.045, 0.22], dark);
  addBox(group, 'keyboard', [-0.28, 0.91, -0.93], [0.76, 0.035, 0.22], mat('#7b91a8', 0.3, 0.2));
  addBox(group, 'console on shelf', [0.92, 0.55, -1.36], [0.42, 0.16, 0.64], mat('#e8edf2', 0.28, 0.12));
  addBox(group, 'console light', [0.92, 0.58, -1.03], [0.22, 0.025, 0.012], neonBlue, { castShadow: false });
  addBox(group, 'speaker left', [-1.16, 1.2, -1.52], [0.22, 0.38, 0.2], dark);
  addBox(group, 'speaker right', [0.45, 1.2, -1.52], [0.22, 0.38, 0.2], dark);
  addCylinder(group, 'speaker cone left', [-1.16, 1.2, -1.405], 0.075, 0.075, 0.018, neonPink);
  addCylinder(group, 'speaker cone right', [0.45, 1.2, -1.405], 0.075, 0.075, 0.018, neonPink);

  // The PC case has transparent side glass, fans and restrained RGB lighting.
  addBox(group, 'PC tower', [1.31, 0.83, -1.26], [0.38, 0.76, 0.53], mat('#202c3b', 0.29, 0.35));
  const glass = new THREE.MeshPhysicalMaterial({ color: '#6b9fbd', roughness: 0.16, metalness: 0.1, transparent: true, opacity: 0.32, transmission: 0.06 });
  addBox(group, 'PC tempered glass', [1.31, 0.84, -0.985], [0.32, 0.67, 0.018], glass, { castShadow: false });
  for (let i = 0; i < 3; i++) {
    const fan = addCylinder(group, 'RGB cooling fan', [1.31, 0.58 + i * 0.2, -0.967], 0.067, 0.067, 0.025, i % 2 ? neonPink : neonBlue, 20);
    fan.rotation.x = Math.PI / 2;
  }
  // Gaming chair.
  addBox(group, 'gaming chair seat', [-0.25, 0.55, 0.05], [0.72, 0.18, 0.7], mat('#344b64', 0.7));
  addBox(group, 'gaming chair back', [-0.25, 1.04, 0.36], [0.68, 0.93, 0.18], mat('#253b55', 0.72));
  addBox(group, 'chair head cushion', [-0.25, 1.37, 0.45], [0.32, 0.18, 0.06], neonPink);
  addCylinder(group, 'chair stem', [-0.25, 0.28, 0.08], 0.07, 0.07, 0.37, dark);
  for (let i = 0; i < 5; i++) {
    const angle = (Math.PI * 2 * i) / 5;
    addBox(group, 'chair base spoke', [-0.25 + Math.cos(angle) * 0.26, 0.1, 0.08 + Math.sin(angle) * 0.26], [0.45, 0.055, 0.065], dark).rotation.y = -angle;
  }

  // Collector shelf, stylized action figures and a soft toy.
  addBox(group, 'collectible wall shelf', [1.45, 1.85, -1.86], [1.05, 0.09, 0.3], wood);
  addBox(group, 'shelf LED', [1.45, 1.79, -1.69], [0.95, 0.018, 0.018], neonBlue, { castShadow: false });
  createToyFigure(group, 1.08, -1.88, ['#dd573e', '#e9c45e'], 0.72);
  createToyFigure(group, 1.53, -1.88, ['#4f91d4', '#d2e7fa'], 0.68);
  createToyFigure(group, 1.92, -1.88, ['#4b9b79', '#d2f0db'], 0.66);
  const plush = new THREE.Group();
  plush.name = 'collectible plush';
  plush.userData.keepWhenDetailed = true;
  plush.position.set(-1.48, 0.3, 0.55);
  group.add(plush);
  const plushMat = mat('#d4aa87', 0.98);
  addSphere(plush, 'plush body', [0, 0.3, 0], 0.27, plushMat);
  addSphere(plush, 'plush head', [0, 0.65, 0], 0.22, plushMat);
  addSphere(plush, 'plush ear left', [-0.16, 0.84, 0], 0.09, plushMat);
  addSphere(plush, 'plush ear right', [0.16, 0.84, 0], 0.09, plushMat);
  addSphere(plush, 'plush muzzle', [0, 0.61, 0.19], 0.09, mat('#f2dfc7', 0.97));
  addSphere(plush, 'plush nose', [0, 0.66, 0.27], 0.035, mat('#443c3a', 0.6));
  addSphere(plush, 'plush eye left', [-0.08, 0.72, 0.19], 0.022, mat('#282b32'));
  addSphere(plush, 'plush eye right', [0.08, 0.72, 0.19], 0.022, mat('#282b32'));

  addGlow(group, [-1.9, 1.7, -0.8], '#398fff', 1.6, 4, 0.08);
  addGlow(group, [1.65, 1.65, -0.55], '#f06cc9', 1.5, 4, 0.08);
  createWindow(group, 1.0, 1.42, -1.855, 1.1, 0.66);
  addRoomLabel(group, 'game', 1.35, 1.62, '#5d9de2');
}
function createDiscoRoom(group) {
  const floor = mat('#19182e', 0.38, 0.22);
  addRug(group, 0, 0.38, 3.55, 3.0, '#24213c', '#af76df');

  // A compact dance floor with bright, individually emissive tiles.
  const tileColors = ['#52d7ff', '#a96cff', '#ff64c8', '#64e6c0', '#f4ce69', '#8187ff'];
  const tileMeshes = [];
  for (let ix = -1; ix <= 1; ix++) {
    for (let iz = -1; iz <= 1; iz++) {
      const color = tileColors[(ix + 2 * iz + 12) % tileColors.length];
      const tileMat = new THREE.MeshStandardMaterial({ color: '#19182e', emissive: color, emissiveIntensity: 0.42, roughness: 0.28, metalness: 0.16 });
      const tile = addBox(group, 'glowing dance floor tile', [ix * 0.68, 0.31, iz * 0.68 + 0.35], [0.62, 0.07, 0.62], tileMat);
      tile.userData.keepWhenDetailed = true;
      tileMeshes.push(tile);
      materialsToPulse.push({ material: tileMat, base: 0.35 + Math.random() * 0.35, phase: Math.random() * 6.2 });
    }
  }

  // DJ table and a small karaoke microphone stand.
  addBox(group, 'DJ booth', [0, 0.68, -1.52], [2.3, 0.78, 0.58], mat('#25233b', 0.28, 0.32));
  addBox(group, 'DJ booth face', [0, 0.75, -1.215], [2.08, 0.46, 0.025], mat('#393453', 0.3, 0.18));
  addBox(group, 'DJ controller', [0, 1.12, -1.5], [1.42, 0.08, 0.42], mat('#121b2c', 0.26, 0.35));
  for (let i = 0; i < 6; i++) {
    const button = addCylinder(group, 'DJ controller knob', [-0.55 + i * 0.22, 1.19, -1.43], 0.045, 0.045, 0.05, i % 2 ? mat('#74d8fa', 0.25, 0.1, { emissive: '#2a9dd5', emissiveIntensity: 1 }) : mat('#d68de2', 0.25, 0.1, { emissive: '#a44ac0', emissiveIntensity: 0.9 }));
    button.rotation.x = Math.PI / 2;
  }
  addBox(group, 'karaoke mixer screen', [0.58, 1.2, -1.46], [0.37, 0.22, 0.025], mat('#243b60', 0.2, 0.1, { emissive: '#3689d9', emissiveIntensity: 0.85 }));

  const micStand = addCylinder(group, 'karaoke microphone stand', [-1.2, 0.78, 0.35], 0.024, 0.024, 0.95, mat('#b7c4d2', 0.28, 0.72));
  micStand.position.y = 0.78;
  addCylinder(group, 'microphone head', [-1.2, 1.31, 0.35], 0.055, 0.055, 0.17, mat('#2a3244', 0.28, 0.52));
  addCylinder(group, 'microphone base', [-1.2, 0.33, 0.35], 0.16, 0.18, 0.055, mat('#33374d', 0.35, 0.3));

  const spotColors = ['#7e6cff', '#ff56c8', '#51dfff'];
  for (let i = 0; i < 3; i++) {
    const x = -1.35 + i * 1.35;
    addBox(group, 'ceiling moving head housing', [x, 2.25, -1.72], [0.46, 0.18, 0.36], mat('#24263a', 0.3, 0.36));
    const lens = addSphere(group, 'moving head lens', [x, 2.13, -1.72], 0.105, mat(spotColors[i], 0.2, 0.1, { emissive: spotColors[i], emissiveIntensity: 2 }));
    const beam = new THREE.SpotLight(spotColors[i], 45, 8, Math.PI / 7, 0.48, 1.25);
    beam.position.set(x, 2.1, -1.55);
    beam.target.position.set(x * 0.45, 0.25, 0.7);
    beam.userData.keepWhenDetailed = true;
    beam.target.userData.keepWhenDetailed = true;
    lens.userData.keepWhenDetailed = true;
    group.add(beam, beam.target);
    spotlights.push({ light: beam, target: beam.target, originX: x, phase: i * 2.1, lens });
  }

  // Two speaker stacks frame the DJ booth.
  for (const x of [-1.78, 1.78]) {
    addBox(group, 'club speaker cabinet', [x, 0.91, -1.65], [0.42, 1.3, 0.48], mat('#171a2a', 0.4, 0.2));
    for (let j = 0; j < 2; j++) {
      addCylinder(group, 'subwoofer cone', [x, 0.55 + j * 0.56, -1.39], 0.14, 0.15, 0.055, mat('#51536e', 0.33, 0.4));
      addCylinder(group, 'subwoofer center', [x, 0.55 + j * 0.56, -1.35], 0.045, 0.045, 0.025, mat('#bd80e7', 0.2, 0.18, { emissive: '#9b5bcc', emissiveIntensity: 0.8 }));
    }
  }
  addGlow(group, [0, 1.95, 0.1], '#ad6cff', 2.4, 5, 0.13);
  addGlow(group, [-1.9, 1.15, 0.95], '#49d8ff', 1.8, 4, 0.08);
  addGlow(group, [1.9, 1.12, 0.75], '#ff62c8', 1.8, 4, 0.08);
  createWindow(group, 0, 1.48, -1.855, 1.5, 0.56);
  group.userData.danceTiles = tileMeshes;
}
function createStudioRoom(group) {
  const wood = mat('#a77b5d', 0.7);
  const dark = mat('#36495c', 0.5);
  const green = mat('#5d987f', 0.88);
  addRug(group, -0.05, 0.48, 3.35, 2.75, '#d6d5ca', '#8cae9c');

  // Desk, monitor, lamp and chair.
  addBox(group, 'creative desk top', [-0.12, 0.82, -1.19], [2.6, 0.13, 0.9], wood);
  addBox(group, 'desk modesty panel', [-0.12, 0.5, -0.93], [2.15, 0.48, 0.09], mat('#8b6954'));
  for (const x of [-1.25, 1.01]) addBox(group, 'desk leg', [x, 0.44, -1.19], [0.1, 0.72, 0.82], dark);
  addBox(group, 'monitor', [-0.36, 1.46, -1.55], [0.93, 0.58, 0.075], mat('#263b50', 0.28, 0.18));
  addBox(group, 'monitor display', [-0.36, 1.46, -1.505], [0.84, 0.49, 0.012], mat('#18364b', 0.26, 0.12, { emissive: '#2d7590', emissiveIntensity: 0.38 }), { castShadow: false });
  addBox(group, 'monitor stand', [-0.36, 1.1, -1.53], [0.09, 0.2, 0.09], dark);
  addBox(group, 'monitor stand foot', [-0.36, 1.0, -1.4], [0.35, 0.04, 0.2], dark);
  addBox(group, 'notebook', [0.72, 0.91, -1.05], [0.43, 0.035, 0.31], mat('#d7ba82'));
  addBox(group, 'desk pencil cup', [-1.1, 1.02, -1.35], [0.14, 0.24, 0.14], mat('#647e84'));
  for (let i = 0; i < 4; i++) {
    const pencil = addCylinder(group, 'pencil', [-1.14 + i * 0.025, 1.2 + (i % 2) * 0.02, -1.35], 0.012, 0.012, 0.19, mat(['#e4ad55', '#d66e5e', '#6095a4', '#d0bf79'][i]));
    pencil.rotation.z = (i - 1.5) * 0.12;
  }
  addBox(group, 'studio chair seat', [-0.08, 0.55, -0.12], [0.66, 0.16, 0.6], mat('#5b7485', 0.75));
  addBox(group, 'studio chair back', [-0.08, 0.99, 0.18], [0.62, 0.74, 0.14], mat('#4d687a', 0.75));
  addCylinder(group, 'studio chair support', [-0.08, 0.29, -0.1], 0.055, 0.055, 0.4, dark);
  for (let i = 0; i < 5; i++) {
    const angle = (Math.PI * 2 * i) / 5;
    addBox(group, 'studio chair foot', [-0.08 + Math.cos(angle) * 0.25, 0.095, -0.1 + Math.sin(angle) * 0.25], [0.38, 0.045, 0.06], dark).rotation.y = -angle;
  }
  // Floating shelves with books and framed prints.
  for (let row = 0; row < 2; row++) {
    addBox(group, 'wall bookshelf shelf', [-1.18, 1.55 + row * 0.66, -1.84], [1.55, 0.09, 0.4], wood);
    for (let i = 0; i < 6; i++) {
      const h = 0.25 + (i % 3) * 0.06;
      const book = addBox(group, 'book on shelf', [-1.75 + i * 0.22, 1.72 + row * 0.66 + h * 0.25, -1.85], [0.15, h, 0.24], mat(['#627f87', '#d59a68', '#718ca9', '#d4c3a0', '#718c6d', '#a87f83'][i], 0.78));
      book.userData.keepWhenDetailed = true;
      book.rotation.z = i === 4 ? -0.08 : 0;
    }
  }
  addBox(group, 'framed abstract art', [1.35, 1.68, -1.86], [0.68, 0.78, 0.075], mat('#e9e5d8', 0.88));
  addBox(group, 'art inner canvas', [1.35, 1.68, -1.81], [0.55, 0.65, 0.016], mat('#d8e2d5', 0.8));
  const plantPot = addCylinder(group, 'plant pot', [1.28, 0.51, 0.95], 0.16, 0.19, 0.28, mat('#b67858', 0.8));
  plantPot.userData.keepWhenDetailed = true;
  for (let i = 0; i < 5; i++) {
    const leaf = addSphere(group, 'plant leaf', [1.28 + Math.cos(i * 1.25) * 0.13, 0.85 + (i % 2) * 0.07, 0.95 + Math.sin(i * 1.25) * 0.1], 0.12, green);
    leaf.userData.keepWhenDetailed = true;
    leaf.scale.set(0.65, 1.5, 0.6);
    leaf.rotation.z = (i - 2) * 0.27;
  }
  addGlow(group, [1.78, 1.7, -0.45], '#f6d4a0', 0.9, 3, 0.06);
  createWindow(group, 1.03, 1.48, -1.855, 1.0, 0.62);
  addRoomLabel(group, 'studio', 1.35, 1.62, '#74a98f');
}
function createBedroomRoom(group) {
  const warm = mat('#b18b72', 0.82);
  const linen = mat('#e9dfd0', 0.98);
  const duvet = mat('#9bb0c2', 0.97);
  const wood = mat('#8b694f', 0.8);
  addRug(group, 0.05, 0.55, 3.55, 2.95, '#d7cdbf', '#b48f75');

  // Bed with layered pillows, blanket and a softly upholstered headboard.
  addBox(group, 'bed base', [0.25, 0.48, -0.67], [2.3, 0.4, 2.2], wood);
  addBox(group, 'bed mattress', [0.25, 0.73, -0.68], [2.32, 0.25, 2.17], linen);
  addBox(group, 'bed headboard', [0.25, 1.13, -1.72], [2.45, 1.05, 0.18], warm);
  addBox(group, 'bed duvet', [0.25, 0.9, -0.13], [2.25, 0.15, 1.12], duvet);
  addBox(group, 'folded throw', [0.25, 1.0, 0.55], [2.25, 0.1, 0.42], mat('#d4b6a1', 0.97));
  for (let i = 0; i < 2; i++) {
    const pillow = addBox(group, 'bed pillow', [-0.34 + i * 1.18, 0.98, -1.33], [0.92, 0.18, 0.48], mat('#f7f1e8', 0.98));
    pillow.rotation.x = -0.03;
  }
  addBox(group, 'bedside table', [-1.56, 0.63, -1.08], [0.54, 0.72, 0.55], wood);
  addBox(group, 'nightstand drawer', [-1.56, 0.72, -0.79], [0.43, 0.23, 0.035], mat('#a77c5d'));
  addSphere(group, 'drawer knob', [-1.56, 0.72, -0.75], 0.035, mat('#d6b77c', 0.34, 0.55));
  addCylinder(group, 'bed lamp base', [-1.56, 1.06, -1.08], 0.15, 0.17, 0.08, mat('#b6a080', 0.48, 0.15));
  addCylinder(group, 'bed lamp stem', [-1.56, 1.31, -1.08], 0.035, 0.04, 0.45, mat('#b6a080', 0.45, 0.24));
  const shade = addCylinder(group, 'bed lamp shade', [-1.56, 1.55, -1.08], 0.24, 0.11, 0.28, mat('#f4d9a8', 0.9, 0, { emissive: '#d8a65d', emissiveIntensity: 0.17 }));
  addGlow(group, [-1.56, 1.52, -0.92], '#ffdb9c', 1.1, 3.2, 0.07);
  // A low dresser and framed art.
  addBox(group, 'bedroom dresser', [1.55, 0.63, -1.56], [0.86, 0.74, 0.55], wood);
  for (let i = 0; i < 3; i++) {
    addBox(group, 'dresser drawer', [1.55, 0.42 + i * 0.2, -1.265], [0.72, 0.14, 0.035], mat('#b38a6a'));
    addSphere(group, 'dresser drawer knob', [1.55, 0.42 + i * 0.2, -1.23], 0.03, mat('#d7bc91', 0.36, 0.4));
  }
  const bedroomArtFrame = addBox(group, 'bedroom wall art', [0.35, 1.83, -1.855], [0.84, 0.62, 0.07], mat('#e9dfd0', 0.86));
  bedroomArtFrame.userData.keepWhenDetailed = true;
  const bedroomArtPrint = addBox(group, 'wall art print', [0.35, 1.83, -1.81], [0.68, 0.46, 0.015], mat('#b6c4b5'));
  bedroomArtPrint.userData.keepWhenDetailed = true;
  const bedroomArtSun = addSphere(group, 'wall art sun', [0.48, 1.88, -1.79], 0.14, mat('#d5a77d', 0.82));
  bedroomArtSun.userData.keepWhenDetailed = true;
  createWindow(group, 1.2, 1.49, -1.855, 0.85, 0.58);
  addGlow(group, [1.5, 1.4, 0.8], '#e9bd8f', 0.6, 3, 0.055);
  addRoomLabel(group, 'bedroom', 1.35, 1.62, '#c6a083');
}


function createGarageRoom(group) {
  const safetyYellow = mat('#e0a845', 0.62, 0.04);
  // Fine safety lines give the concrete floor a workshop feel without competing with the supplied models.
  for (const x of [-1.83, 1.83]) {
    const line = addBox(group, 'garage yellow floor guide', [x, 0.265, 0.15], [0.055, 0.012, 3.4], safetyYellow, { castShadow: false });
    line.userData.keepWhenDetailed = true;
  }
  for (let i = 0; i < 4; i++) {
    const stripe = addBox(group, 'garage floor parking stripe', [0, 0.268, 1.45 - i * 0.72], [0.24, 0.014, 0.055], safetyYellow, { castShadow: false });
    stripe.userData.keepWhenDetailed = true;
  }
  const fixture = mat('#edf3f7', 0.24, 0.12, { emissive: '#d1e8f7', emissiveIntensity: 0.95 });
  for (const x of [-1.28, 1.18]) {
    const bar = addBox(group, 'garage LED ceiling strip', [x, 2.26, -0.2], [0.12, 0.045, 1.52], fixture, { castShadow: false });
    bar.userData.keepWhenDetailed = true;
    const light = new THREE.PointLight('#d9edff', 0.8, 4.2, 2);
    light.position.set(x, 2.18, -0.12);
    light.userData.keepWhenDetailed = true;
    group.add(light);
  }
  addGlow(group, [0.3, 1.85, 0.2], '#f4c27e', 0.6, 3, 0);
  addRoomLabel(group, 'garage', 1.35, 1.62, '#d99b58');
}

function createHouseArchitecture() {
  // A floating diorama plinth with a bevelled lower edge and a subtle shadow footprint.
  const groundMaterial = mat('#d6e0e8', 0.98);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.46;
  ground.receiveShadow = true;
  groundGroup.add(ground);

  const platformShadow = new THREE.Mesh(new THREE.CircleGeometry(7.1, 64), new THREE.MeshBasicMaterial({ color: '#728ca6', transparent: true, opacity: 0.12 }));
  platformShadow.rotation.x = -Math.PI / 2;
  platformShadow.scale.set(1.05, 0.79, 1);
  platformShadow.position.set(0, -0.445, 0);
  groundGroup.add(platformShadow);

  addBox(sharedArchitecture, 'house foundation', [0, -0.12, 0], [9.18, 0.35, 8.35], mat('#f2f4f5', 0.55, 0.06));
  addBox(sharedArchitecture, 'foundation blue accent', [0, -0.305, 0], [9.26, 0.06, 8.42], mat('#819ab1', 0.48, 0.14));
  addBox(sharedArchitecture, 'front foundation trim', [0, 0.02, 4.18], [9.16, 0.14, 0.12], mat('#fffdfa', 0.5, 0.05));
  addBox(sharedArchitecture, 'right foundation trim', [4.58, 0.02, 0], [0.12, 0.14, 8.25], mat('#fffdfa', 0.5, 0.05));
  // Define shared trim material before building both the original house and the garage annex.
  const railMat = mat('#e8eced', 0.48, 0.08);
  // Connected annex for the fifth room: a compact garage wing at the front-right of the house.
  addBox(sharedArchitecture, 'garage annex foundation', [2.27, -0.12, 6.18], [4.62, 0.35, 4.45], mat('#d9dfe3', 0.54, 0.06));
  addBox(sharedArchitecture, 'garage annex blue accent', [2.27, -0.305, 6.18], [4.7, 0.06, 4.52], mat('#819ab1', 0.48, 0.14));
  addBox(sharedArchitecture, 'garage front sill', [2.27, 0.42, 8.34], [4.5, 0.22, 0.12], railMat);
  addBox(sharedArchitecture, 'garage right sill', [4.48, 0.42, 6.18], [0.12, 0.22, 4.34], railMat);
  addBox(sharedArchitecture, 'garage right foundation trim', [4.58, 0.02, 6.18], [0.12, 0.14, 4.36], mat('#fffdfa', 0.5, 0.05));
  addBox(sharedArchitecture, 'garage exterior corner post', [4.47, 1.22, 8.3], [0.13, 2.45, 0.13], mat('#f7f6f0', 0.45, 0.06));
  addBox(sharedArchitecture, 'garage corner cap', [4.47, 2.49, 8.3], [0.22, 0.09, 0.22], mat('#d99b58', 0.43, 0.1));

  // Short exterior rails frame the open, cutaway front and right edges.
  addBox(sharedArchitecture, 'front cutaway sill', [0, 0.42, 4.08], [9.1, 0.22, 0.12], railMat);
  addBox(sharedArchitecture, 'right cutaway sill', [4.48, 0.42, 0], [0.12, 0.22, 8.12], railMat);

  // Slim outer corner posts give the dollhouse a finished miniature architecture silhouette.
  for (const x of [-4.47, 4.47]) {
    for (const z of [-4.05, 4.05]) {
      addBox(sharedArchitecture, 'architectural corner post', [x, 1.22, z], [0.13, 2.45, 0.13], mat('#f7f6f0', 0.45, 0.06));
      addBox(sharedArchitecture, 'corner post cap', [x, 2.49, z], [0.22, 0.09, 0.22], mat('#8ca9c2', 0.43, 0.1));
    }
  }
  // Partial internal dividers, intentionally lower than full walls so the room interiors remain visible.
  addBox(sharedArchitecture, 'central divider x rear', [0, 0.83, -2.08], [0.13, 1.55, 4.08], mat('#c4d0d9', 0.85));
  addBox(sharedArchitecture, 'central divider x front', [0, 0.83, 2.08], [0.13, 1.55, 4.08], mat('#c4d0d9', 0.85));
  addBox(sharedArchitecture, 'central divider z left', [-2.27, 0.83, 0], [4.42, 1.55, 0.13], mat('#c4d0d9', 0.85));
  addBox(sharedArchitecture, 'central divider z right', [2.27, 0.83, 0], [4.42, 1.55, 0.13], mat('#c4d0d9', 0.85));

  // The open walls of the cutaway are capped with clean pale trim.
  addBox(sharedArchitecture, 'center divider cap vertical', [0, 1.65, 0], [0.18, 0.1, 8.28], mat('#f1f3f2', 0.45, 0.06));
  addBox(sharedArchitecture, 'center divider cap horizontal', [0, 1.65, 0], [9.08, 0.1, 0.18], mat('#f1f3f2', 0.45, 0.06));

  // Doorway openings are represented by warm floor thresholds at the open edges.
  for (const x of [-2.27, 2.27]) {
    addBox(sharedArchitecture, 'room entry threshold', [x, 0.28, 4.01], [1.3, 0.055, 0.2], mat('#d9c6a8', 0.64));
  }
}
function createExteriorDecor() {
  const planter = mat('#b6c5bd', 0.9);
  const leaf = mat('#5e9477', 0.9);
  for (const x of [-3.65, 3.65]) {
    const pot = addBox(sharedArchitecture, 'exterior planter', [x, 0.33, 4.34], [0.64, 0.46, 0.44], planter);
    for (let i = 0; i < 3; i++) {
      const sprout = addSphere(sharedArchitecture, 'planter foliage', [x - 0.17 + i * 0.17, 0.72 + (i % 2) * 0.08, 4.34], 0.17, leaf);
      sprout.scale.set(0.62, 1.35, 0.68);
    }
  }
  // A little stepping-stone path leading into the miniature house.
  for (let i = 0; i < 4; i++) {
    const stone = addBox(sharedArchitecture, 'garden stepping stone', [0, -0.07, 4.88 + i * 0.55], [0.9 + (i % 2) * 0.16, 0.1, 0.42], mat('#edf0ee', 0.94));
    stone.rotation.y = (i % 2 ? -1 : 1) * 0.045;
  }
  // Small landscape lamps.
  for (const x of [-4.2, 4.2]) {
    addCylinder(sharedArchitecture, 'garden bollard', [x, 0.24, 4.36], 0.07, 0.08, 0.44, mat('#71879a', 0.4, 0.35));
    addGlow(sharedArchitecture, [x, 0.48, 4.36], '#d5e8ff', 0.42, 1.6, 0.045);
  }
  const garageSign = mat('#dd9d5a', 0.4, 0.12, { emissive: '#b66b27', emissiveIntensity: 0.55 });
  addBox(sharedArchitecture, 'garage facade sign', [2.27, 2.5, 8.28], [1.5, 0.09, 0.06], garageSign, { castShadow: false });
}

function normalizeModel(model, targetSize, scaleExtra = 1) {
  // Keep the asset's internal pivot/ground offset intact inside this fit group.
  // Placement and room rotation are applied to a separate outer anchor in loadAsset().
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bounds.getSize(size);
  bounds.getCenter(center);

  const safeX = Math.max(size.x, 0.0001);
  const safeY = Math.max(size.y, 0.0001);
  const safeZ = Math.max(size.z, 0.0001);
  const uniformScale = Math.min(
    targetSize[0] / safeX,
    targetSize[1] / safeY,
    targetSize[2] / safeZ
  ) * scaleExtra;

  model.scale.multiplyScalar(uniformScale);
  model.position.set(
    -center.x * uniformScale,
    -bounds.min.y * uniformScale,
    -center.z * uniformScale
  );

  const fitRoot = new THREE.Group();
  fitRoot.name = 'normalized GLB model';
  fitRoot.add(model);

  fitRoot.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => {
      // glTF base-color and emissive maps are sRGB; data maps remain linear.
      if (material.map) material.map.colorSpace = THREE.SRGBColorSpace;
      if (material.emissiveMap) material.emissiveMap.colorSpace = THREE.SRGBColorSpace;
      for (const texture of [material.map, material.emissiveMap, material.normalMap, material.roughnessMap, material.metalnessMap, material.aoMap, material.alphaMap]) {
        if (texture) {
          texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
          texture.needsUpdate = true;
        }
      }
      material.needsUpdate = true;
    });
  });
  fitRoot.updateMatrixWorld(true);
  return fitRoot;
}
function loadAsset(parent, url, targetSize, position, rotationY = 0, scaleExtra = 1) {
  return new Promise((resolve) => {
    let settled = false;
    const timeoutId = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      console.warn('3D model timed out and was skipped:', url);
      resolve(null);
    }, 14000);

    const fail = (error) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      console.warn('Model could not be loaded:', url, error);
      resolve(null);
    };

    try {
      loader.load(
        url,
        (gltf) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timeoutId);
          try {
            const modelRoot = normalizeModel(gltf.scene, targetSize, scaleExtra);
            const placement = new THREE.Group();
            placement.name = 'placed GLB asset';
            placement.position.set(position[0], position[1], position[2]);
            placement.rotation.y = rotationY;
            placement.add(modelRoot);
            parent.add(placement);
            if (gltf.animations && gltf.animations.length) {
              const mixer = new THREE.AnimationMixer(gltf.scene);
              gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
              mixers.push(mixer);
            }
            resolve(placement);
          } catch (error) {
            console.error('Could not prepare 3D model:', url, error);
            resolve(null);
          }
        },
        undefined,
        fail
      );
    } catch (error) {
      fail(error);
    }
  });
}

const loadedAssetKeys = new Set();

function hideProceduralProps(roomId) {
  const group = roomGroups[roomId];
  if (!group) return;
  const firstProp = group.userData.shellChildCount ?? group.children.length;
  for (let index = firstProp; index < group.children.length; index += 1) {
    const child = group.children[index];
    // Never hide imported GLB models: they are added to the same room group
    // after the procedural furniture and must remain visible as the detailed assets.
    const isImportedModel = child.name === 'placed GLB asset';
    if (!isImportedModel && !child.userData.keepWhenDetailed) child.visible = false;
  }
}
function applyRoomModelVisibility() {
  const allLoaded = (keys) => keys.every((key) => loadedAssetKeys.has(key));
  if (allLoaded(['gamingDesk', 'gamingChair', 'gamingPc', 'curvedMonitor', 'gameConsole'])) hideProceduralProps('game');
  if (allLoaded(['workDesk', 'laptop', 'bookcase'])) hideProceduralProps('studio');
  if (allLoaded(['bed', 'nightstand', 'bedLamp'])) hideProceduralProps('bedroom');
  const hasDetailedDj = loadedAssetKeys.has('discoDj');
  const hasDetailedSpeakers = loadedAssetKeys.has('clubSpeakerLeft') && loadedAssetKeys.has('clubSpeakerRight');
  if (hasDetailedDj || hasDetailedSpeakers) {
    roomGroups.disco.children.forEach((child, index) => {
      if (index < (roomGroups.disco.userData.shellChildCount ?? 0)) return;
      const isControllerBlockout = /controller/i.test(child.name);
      const isSpeakerBlockout = /club speaker|subwoofer/i.test(child.name);
      if (!child.userData.keepWhenDetailed && ((isControllerBlockout && hasDetailedDj) || (isSpeakerBlockout && hasDetailedSpeakers))) child.visible = false;
    });
  }
  if (loadedAssetKeys.has('discoBall')) {
    const fallbackBall = roomGroups.disco.children.find((child) => child.name === 'fallback disco ball');
    if (fallbackBall) fallbackBall.visible = false;
  }
}

function createFallbackAssets() {
  const game = roomGroups.game;
  addBox(game, 'fallback gaming desk', [0.1, 0.77, -1.35], [2.9, 0.13, 0.78], mat('#3c4b5b'));
  addBox(game, 'fallback gaming screen', [0.1, 1.45, -1.68], [1.1, 0.62, 0.06], mat('#1b3d5a', 0.24, 0.15, { emissive: '#174d86', emissiveIntensity: 0.8 }));
  const disco = roomGroups.disco;
  const fallbackBall = new THREE.Group();
  fallbackBall.name = 'fallback disco ball';
  fallbackBall.position.set(0, 1.08, -0.15);
  disco.add(fallbackBall);
  addCylinder(fallbackBall, 'mirror ball hanging string', [0, 0.33, 0], 0.012, 0.012, 0.64, mat('#aab7ca', 0.25, 0.75));
  const ball = addSphere(fallbackBall, 'fallback disco mirror ball', [0, -0.05, 0], 0.45, mat('#bac6d8', 0.18, 0.8, { metalness: 0.8 }), 32, 24);
  ball.material = new THREE.MeshStandardMaterial({ color: '#b8c5d8', roughness: 0.22, metalness: 0.8, envMapIntensity: 1.2 });
  animatedObjects.push({ object: fallbackBall, kind: 'mirror' });

  const studio = roomGroups.studio;
  addBox(studio, 'fallback workspace desk', [-0.1, 0.8, -1.28], [2.5, 0.14, 0.82], mat('#986f52'));
  addBox(studio, 'fallback workspace laptop', [-0.1, 1.05, -1.28], [0.55, 0.04, 0.36], mat('#667e8c', 0.24, 0.45));
  const bedroom = roomGroups.bedroom;
  addBox(bedroom, 'fallback bed frame', [0.3, 0.45, -0.62], [2.4, 0.42, 2.0], mat('#9a765c'));
  addBox(bedroom, 'fallback bed mattress', [0.3, 0.72, -0.62], [2.35, 0.2, 1.94], mat('#e7dfd1'));
}

function createScene() {
  createHouseArchitecture();
  createExteriorDecor();

  createRoomShell('game', -2.27, -2.1, '#4d6174', '#d6e0e9', '#8ba9c8');
  createRoomShell('disco', 2.27, -2.1, '#24243c', '#302e4c', '#a47dc9');
  createRoomShell('studio', -2.27, 2.1, '#c4bda9', '#e2e0d5', '#91b09e');
  createRoomShell('bedroom', 2.27, 2.1, '#c9b8a6', '#e8d9c8', '#c4a188');
  const garage = createRoomShell('garage', 2.27, 6.18, '#666d72', '#879096', '#d99b58');
  addBox(garage, 'garage right wall', [2.18, 1.31, 0], [0.18, 2.45, 3.95], mat('#879096', 0.88));
  addBox(garage, 'garage right wall cap', [2.18, 2.57, 0], [0.27, 0.08, 4.1], mat('#d99b58', 0.53, 0.04));
  addBox(garage, 'garage right skirting', [2.06, 0.34, 0], [0.055, 0.16, 3.75], mat('#d99b58', 0.55));

  createGameRoom(roomGroups.game);
  createDiscoRoom(roomGroups.disco);
  createStudioRoom(roomGroups.studio);
  createBedroomRoom(roomGroups.bedroom);
  createGarageRoom(roomGroups.garage);
  createFallbackAssets();

  // An understated roofline-like rim sits behind the rooms and frames the diorama.
  addBox(sharedArchitecture, 'rear architectural crown', [0, 2.79, -4.18], [9.3, 0.13, 0.22], mat('#f8f7f2', 0.5, 0.05));
  addBox(sharedArchitecture, 'left architectural crown', [-4.61, 2.79, 0], [0.22, 0.13, 8.25], mat('#f8f7f2', 0.5, 0.05));
  addBox(sharedArchitecture, 'right architectural crown', [4.61, 0.84, 0], [0.14, 0.13, 8.25], mat('#f8f7f2', 0.5, 0.05));
}

function setLoadProgress(value, subtitle) {
  const amount = Math.max(0, Math.min(100, Math.round(value)));
  progressBar.style.width = amount + '%';
  progressPercent.textContent = amount + '%';
  if (subtitle) loadingSubtitle.textContent = subtitle;
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2200);
}

const assetTasks = [
  ['gaming desk', 'gamingDesk', 'game', [2.35, 1.25, 1.45], [-0.05, 0.26, -1.18], 0],
  ['racing gaming chair', 'gamingChair', 'game', [1.05, 1.9, 1.05], [-0.05, 0.26, 0.28], 0],
  ['RGB gaming PC tower', 'gamingPc', 'game', [0.9, 1.75, 0.7], [1.48, 0.26, -1.18], 0],
  ['curved gaming monitor', 'curvedMonitor', 'game', [1.5, 1.0, 0.62], [-0.1, 1.05, -1.48], Math.PI],
  ['game console', 'gameConsole', 'game', [0.72, 0.36, 0.66], [0.87, 0.95, -1.14], 0],
  ['disco DJ controller', 'discoDj', 'disco', [1.55, 0.5, 0.68], [0.0, 1.08, -1.48], 0],
  ['mirrored disco ball', 'discoBall', 'disco', [1.05, 1.22, 1.05], [0.0, 1.08, -0.15], 0],
  ['left hi-fi bookshelf speaker', 'clubSpeakerLeft', 'disco', [0.9, 0.95, 0.9], [-1.72, 0.26, -1.45], 0],
  ['right hi-fi bookshelf speaker', 'clubSpeakerRight', 'disco', [0.9, 0.95, 0.9], [1.72, 0.26, -1.45], Math.PI],
  ['workspace drafting table', 'workDesk', 'studio', [1.9, 1.8, 1.2], [0.05, 0.26, -1.08], 0],
  ['open laptop', 'laptop', 'studio', [0.62, 0.45, 0.58], [-0.12, 0.93, -1.25], 0],
  ['worn wooden bookshelf', 'bookcase', 'studio', [1.15, 2.0, 0.58], [1.45, 0.26, -1.5], 0],
  ['wooden platform bed', 'bed', 'bedroom', [2.7, 1.35, 2.7], [0.0, 0.26, -0.35], Math.PI / 2],
  ['bedside nightstand', 'nightstand', 'bedroom', [0.78, 0.95, 0.78], [1.72, 0.26, -1.02], 0],
  ['pleated bedside lamp', 'bedLamp', 'bedroom', [0.7, 1.1, 0.7], [1.72, 1.2, -1.02], 0],
  ['mechanic workshop with lift and tool chest', 'mechanicWorkshop', 'garage', [2.0, 1.5, 1.4], [-1.12, 0.26, -0.7], 0],
  ['red sports coupe', 'sportsCar', 'garage', [3.2, 1.1, 3.2], [0.75, 0.26, 0.25], 0]
];

async function loadRoomModels() {
  let finished = 0;
  const total = assetTasks.length;
  const jobs = assetTasks.map(async ([label, assetKey, roomId, size, position, rotation]) => {
    setLoadProgress(30 + (finished / total) * 66, 'Loading ' + label + '…');
    const result = await loadAsset(roomGroups[roomId], assetUrls[assetKey], size, position, rotation);
    if (result) {
      loadedAssetKeys.add(assetKey);
      if (assetKey === 'discoBall') {
        const parent = result.parent;
        if (parent) {
          const pivot = new THREE.Group();
          pivot.name = 'animated mirror ball pivot';
          pivot.position.copy(result.position);
          result.position.set(0, 0, 0);
          parent.remove(result);
          pivot.add(result);
          parent.add(pivot);
          animatedObjects.push({ object: pivot, kind: 'mirror' });
        }
      }
    }
    finished += 1;
    if (finished === total) setLoadProgress(100, 'Your little world is ready.');
    return result;
  });
  await Promise.all(jobs);
  applyRoomModelVisibility();
  return true;
}

function tweenCamera(destination, target, duration = 1150) {
  if (isTransitioning) return Promise.resolve();
  isTransitioning = true;
  const fromPosition = camera.position.clone();
  const fromTarget = controls.target.clone();
  const start = performance.now();
  return new Promise((resolve) => {
    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      camera.position.lerpVectors(fromPosition, destination, eased);
      controls.target.lerpVectors(fromTarget, target, eased);
      controls.update();
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        isTransitioning = false;
        resolve();
      }
    }
    requestAnimationFrame(step);
  });
}
function updateRoomCard(roomId) {
  const info = ROOM_INFO[roomId];
  $('#room-number').textContent = info.number;
  $('#room-icon').textContent = info.icon;
  $('#room-title').textContent = info.title;
  $('#room-description').textContent = info.description;
  $('#room-detail').textContent = info.detail;
  $('#room-state').textContent = info.status;
  $('.room-icon').style.setProperty('--room-accent', info.accent);
  document.querySelectorAll('.room-tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.room === roomId));
}
async function selectRoom(roomId) {
  if (!ROOM_INFO[roomId] || isTransitioning) return;
  focusedRoom = roomId;
  enteredHouse = true;
  updateRoomCard(roomId);
  app.classList.remove('exploring');
  app.classList.add('room-mode');
  $('#view-status').textContent = ROOM_INFO[roomId].status;
  $('#music-panel').hidden = roomId !== 'disco';
  Object.entries(roomGroups).forEach(([id, group]) => { group.visible = id === roomId; });
  sharedArchitecture.visible = false;
  groundGroup.visible = false;
  const center = roomTargets[roomId].clone();
  const offset = new THREE.Vector3(3.35, 3.45, 4.35);
  if (roomId === 'disco') offset.set(3.2, 3.55, 4.45);
  if (roomId === 'bedroom') offset.set(3.7, 3.2, 4.1);
  if (roomId === 'studio') offset.set(3.3, 3.3, 4.45);
  if (roomId === 'garage') offset.set(4.0, 3.45, 4.35);
  const destination = center.clone().add(offset);
  controls.minDistance = 4.4;
  controls.maxDistance = roomId === 'garage' ? 12 : 10.5;
  controls.maxPolarAngle = 1.5;
  await tweenCamera(destination, center, 1250);
  if (roomId === 'disco') {
    $('#music-mode').textContent = 'MIDNIGHT GROOVE';
    $('#music-subtitle').textContent = 'A little beat for the dance floor';
    $('#music-panel').hidden = false;
    startMusic();
  } else {
    stopMusic();
  }
}
async function goHome() {
  if (isTransitioning) return;
  focusedRoom = null;
  enteredHouse = false;
  app.classList.remove('room-mode', 'exploring');
  $('#view-status').textContent = 'HOUSE VIEW';
  $('#music-panel').hidden = true;
  $('#karaoke-lines').hidden = true;
  stopMusic();
  sharedArchitecture.visible = true;
  groundGroup.visible = true;
  Object.values(roomGroups).forEach((group) => { group.visible = true; });
  document.querySelectorAll('.room-tab').forEach((tab) => tab.classList.remove('active'));
  controls.minDistance = 9.5;
  controls.maxDistance = 30;
  controls.maxPolarAngle = 1.42;
  await tweenCamera(homeCameraPosition, homeTarget, 1150);
}
function enterHouse() {
  enteredHouse = true;
  app.classList.add('exploring');
  $('#view-status').textContent = 'PICK YOUR ROOM';
  showToast('Choose a room and step inside.');
}

function ensureAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    showToast('Audio is not supported in this browser.');
    return false;
  }
  if (!audioContext) audioContext = new AudioContextClass();
  if (audioContext.state === 'suspended') audioContext.resume();
  return true;
}
function playTone(frequency, startTime, duration, type = 'sine', volume = 0.1, endFrequency = null) {
  if (!audioContext) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), startTime + duration);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
}
function playKick(time) {
  playTone(125, time, 0.18, 'sine', 0.48, 43);
}
function playHat(time, volume = 0.035) {
  if (!audioContext) return;
  const length = Math.floor(audioContext.sampleRate * 0.045);
  const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  source.buffer = buffer;
  filter.type = 'highpass';
  filter.frequency.value = 6500;
  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.042);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);
  source.start(time);
  source.stop(time + 0.05);
}
function playSnare(time) {
  playTone(170, time, 0.09, 'triangle', 0.13, 75);
  playHat(time, 0.07);
}
function startMusic() {
  if (musicPlaying) return;
  if (!ensureAudio()) return;
  musicPlaying = true;
  $('#music-play-icon').textContent = 'Ⅱ';
  $('#music-play').setAttribute('aria-label', 'Pause music');
  $('#sound-chip').classList.add('active');
  $('#sound-chip').setAttribute('aria-label', 'Pause house music');
  const bpm = 116;
  const beat = 60 / bpm;
  let step = 0;
  const schedule = () => {
    if (!audioContext || !musicPlaying) return;
    const time = audioContext.currentTime + 0.015;
    if (step % 4 === 0) playKick(time);
    if (step % 4 === 2) playSnare(time);
    playHat(time, step % 2 === 0 ? 0.026 : 0.014);
    const bassNotes = [55, 55, 65.4, 73.4, 49, 49, 65.4, 82.4];
    if (step % 2 === 0) playTone(bassNotes[(step / 2) % bassNotes.length], time, beat * 0.34, 'triangle', 0.055);
    if (step % 8 === 6) playTone(440, time, beat * 0.28, 'sine', 0.018);
    step = (step + 1) % 16;
  };
  schedule();
  musicTimer = window.setInterval(schedule, beat * 1000 / 2);
}
function stopMusic() {
  musicPlaying = false;
  if (musicTimer) window.clearInterval(musicTimer);
  musicTimer = null;
  $('#music-play-icon').textContent = '▶';
  $('#music-play').setAttribute('aria-label', 'Play music');
  $('#sound-chip').classList.remove('active');
  $('#sound-chip').setAttribute('aria-label', 'Toggle house ambience');
}
function toggleMusic() {
  if (musicPlaying) stopMusic();
  else startMusic();
}

function resetCamera() {
  if (focusedRoom) {
    selectRoom(focusedRoom);
    return;
  }
  const azimuth = controls.getAzimuthalAngle();
  const polar = controls.getPolarAngle();
  const distance = controls.getDistance();
  if (Math.abs(azimuth) < 0.01 && Math.abs(polar - 0.86) < 0.04 && Math.abs(distance - homeCameraPosition.distanceTo(homeTarget)) < 0.2) {
    tweenCamera(homeCameraPosition, homeTarget, 750);
  } else {
    tweenCamera(homeCameraPosition, homeTarget, 750);
  }
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDown = null;
let lastHovered = null;
function onPointerDown(event) {
  pointerDown = { x: event.clientX, y: event.clientY, id: event.pointerId };
}
function onPointerUp(event) {
  if (!pointerDown || pointerDown.id !== event.pointerId) return;
  const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
  pointerDown = null;
  if (moved > 7 || isTransitioning) return;
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const intersections = raycaster.intersectObjects(roomMeshes, false);
  if (intersections.length) {
    const roomId = intersections[0].object.userData.roomId;
    selectRoom(roomId);
  }
}
function onPointerMove(event) {
  if (pointerDown || isTransitioning) return;
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(roomMeshes, false);
  const roomId = hits.length ? hits[0].object.userData.roomId : null;
  if (roomId !== lastHovered) {
    lastHovered = roomId;
    canvas.style.cursor = roomId ? 'pointer' : 'grab';
  }
}

$('#enter-house').addEventListener('click', enterHouse);
$('#brand-home').addEventListener('click', (event) => {
  event.preventDefault();
  goHome();
});
$('#back-home').addEventListener('click', goHome);
$('#reset-camera').addEventListener('click', resetCamera);
$('#sound-chip').addEventListener('click', toggleMusic);
$('#music-play').addEventListener('click', toggleMusic);
$('#karaoke-toggle').addEventListener('click', () => {
  $('#karaoke-lines').hidden = !$('#karaoke-lines').hidden;
});
document.querySelectorAll('.room-tab').forEach((button) => {
  button.addEventListener('click', () => selectRoom(button.dataset.room));
});
canvas.addEventListener('pointerdown', onPointerDown);
canvas.addEventListener('pointerup', onPointerUp);
canvas.addEventListener('pointermove', onPointerMove);
canvas.addEventListener('pointerleave', () => { lastHovered = null; canvas.style.cursor = 'grab'; });

controls.addEventListener('start', () => { if (!focusedRoom) canvas.style.cursor = 'grabbing'; });
controls.addEventListener('end', () => { if (!lastHovered) canvas.style.cursor = 'grab'; });

function onResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.fov = width < 640 ? 46 : 33;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
}
window.addEventListener('resize', onResize);

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.04);
  frameTime += delta;
  mixers.forEach((mixer) => mixer.update(delta));
  animatedObjects.forEach((item) => {
    if (item.kind === 'mirror') item.object.rotation.y += delta * 0.72;
  });
  spotlights.forEach((item) => {
    const sway = Math.sin(frameTime * 0.76 + item.phase);
    item.target.position.x = sway * 1.65 + item.originX * 0.18;
    item.target.position.z = 0.25 + Math.cos(frameTime * 0.62 + item.phase) * 1.05;
    item.lens.material.emissiveIntensity = 1.5 + (Math.sin(frameTime * 2 + item.phase) + 1) * 0.45;
  });
  materialsToPulse.forEach((item) => {
    item.material.emissiveIntensity = item.base + (Math.sin(frameTime * 2.1 + item.phase) + 1) * 0.22;
  });
  if (roomGroups.disco && roomGroups.disco.visible) {
    roomGroups.disco.rotation.y = Math.sin(frameTime * 0.08) * 0.008;
  }
  controls.update();
  renderer.render(scene, camera);
}

function boot() {
  try {
    setLoadProgress(4, 'Setting the scene…');
    createScene();

    // Start rendering immediately. Remote GLB downloads must never block the actual house.
    animate();
    setLoadProgress(25, 'The house is ready. Furnishing rooms…');

    let loaderHidden = false;
    const hideLoader = () => {
      if (loaderHidden) return;
      loaderHidden = true;
      loadingScreen.classList.add('done');
    };
    const loaderFallback = window.setTimeout(hideLoader, 2600);

    loadRoomModels()
      .then(() => {
        setLoadProgress(100, 'Your little world is ready.');
        window.clearTimeout(loaderFallback);
        window.setTimeout(hideLoader, 180);
      })
      .catch((error) => {
        console.error('Some 3D models could not be loaded:', error);
        setLoadProgress(100, 'Opening with available models.');
        window.clearTimeout(loaderFallback);
        hideLoader();
        showToast('Some online models were unavailable. The house is still ready to explore.');
      });
  } catch (error) {
    console.error('Saeid House could not create the 3D scene:', error);
    loadingSubtitle.textContent = 'The house encountered a scene error.';
    setLoadProgress(100, 'Opening safe mode.');
    window.setTimeout(() => loadingScreen.classList.add('done'), 500);
    showToast('The 3D scene encountered an error. Please refresh after the fix is deployed.');
  }
}
boot();
