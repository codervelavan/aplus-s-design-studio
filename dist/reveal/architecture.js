import { rooms } from '../js/rooms.js';
import * as T from './three.module.min.js';

const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const S = T.MathUtils.smoothstep;
const rad = (n) => (n * Math.PI) / 180;

function rng(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

const B = new T.BoxGeometry(1, 1, 1);
const ball = new T.SphereGeometry(1, 20, 12);
const cyl = new T.CylinderGeometry(1, 1, 1, 24);
const roundedCache = new Map();

function rounded(w, h, d, r = 0.095) {
  const key = [w, h, d, r].join(',');
  if (roundedCache.has(key)) return roundedCache.get(key);
  r = Math.min(w * 0.34, h * 0.34, d * 0.4, r);
  const s = new T.Shape();
  const a = w / 2 - r;
  const b = h / 2 - r;
  const R = r * 0.44;
  s.moveTo(-a + R, -b);
  s.lineTo(a - R, -b);
  s.quadraticCurveTo(a, -b, a, -b + R);
  s.lineTo(a, b - R);
  s.quadraticCurveTo(a, b, a - R, b);
  s.lineTo(-a + R, b);
  s.quadraticCurveTo(-a, b, -a, b - R);
  s.lineTo(-a, -b + R);
  s.quadraticCurveTo(-a, -b, -a + R, -b);
  const g = new T.ExtrudeGeometry(s, {
    depth: Math.max(0.01, d - 2 * r),
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    curveSegments: 7,
    bevelSize: r,
    bevelThickness: r,
  });
  g.translate(0, 0, -(d - 2 * r) / 2);
  g.computeVertexNormals();
  roundedCache.set(key, g);
  return g;
}

function tex(kind) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const rand = rng(kind.length * 909);
  const im = g.createImageData(512, 512);
  const d = im.data;
  const base = {
    oak: [164, 124, 82],
    walnut: [108, 71, 46],
    stone: [148, 139, 122],
    plaster: [222, 212, 196],
    marble: [228, 222, 211],
    fabric: [224, 212, 192],
    rug: [185, 169, 144],
  }[kind];

  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      let n = 0;
      if (kind === 'oak' || kind === 'walnut') {
        const warp = 5.3 * Math.sin(x * 0.008 + y * 0.017) + 3.5 * Math.sin(x * 0.002 + y * 0.034);
        const q = y + warp * 0.26;
        n =
          4 * Math.sin(q * 0.192) +
          3 * Math.sin(q * 0.7) +
          1.6 * Math.sin(q * 1.7) +
          6 * Math.sin(q * 0.037 + x * 0.008) +
          7 * (rand() - 0.5);
        n -= 8 * Math.pow(Math.abs(Math.sin(q * 0.63 + Math.sin(x * 0.021) * 0.7)), 14);
      } else if (kind === 'marble') {
        const q =
          x * 0.54 +
          y * 0.73 +
          28 * Math.sin(y * 0.009 + x * 0.008) +
          18 * Math.sin(x * 0.019 - y * 0.017) +
          8 * Math.sin(x * 0.061 + y * 0.025);
        const v = Math.min(Math.abs(q - 119), Math.abs(q - 260) * 1.35, Math.abs(q - 365) * 1.72);
        n = 7 * Math.sin(q * 0.034) - 33 * Math.exp(-v * 0.23) - 14 * Math.exp(-v * 0.055) + 8 * (rand() - 0.5);
      } else if (kind === 'fabric' || kind === 'rug') {
        n = 14 * (rand() - 0.5) + 4 * Math.sin((x * Math.PI) / 2) + 4 * Math.sin((y * Math.PI) / 2) + 2 * Math.sin(y * 0.09);
      } else {
        n = 14 * (rand() - 0.5) + 5 * Math.sin(x * 0.023 + y * 0.051) + 3 * Math.sin(x * 0.23 - y * 0.29);
      }
      const i = (y * 512 + x) * 4;
      for (let j = 0; j < 3; j++) d[i + j] = Math.max(0, Math.min(255, base[j] + n));
      d[i + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  const m = new T.CanvasTexture(c);
  m.colorSpace = T.SRGBColorSpace;
  m.wrapS = m.wrapT = T.RepeatWrapping;
  m.anisotropy = 6;
  return m;
}

const cm = (c, r = 0.6, m = 0.0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const pm = (map, r, rep = 1) => {
  const m = tex(map);
  m.repeat.set(rep, rep);
  return new T.MeshStandardMaterial({ map: m, roughness: r, metalness: 0 });
};
const lamp = new T.MeshBasicMaterial({ color: 0xffe4b8 });

function mesh(parent, geo, m, x, y, z, w = 1, h = 1, d = 1) {
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.castShadow = true;
  o.receiveShadow = true;
  parent.add(o);
  return o;
}

function box(p, m, x, y, z, w, h, d) {
  return mesh(p, B, m, x, y, z, w, h, d);
}

function pillow(p, m, x, y, z, w, h, d, r = 0.1) {
  return mesh(p, rounded(w, h, d, r), m, x, y, z);
}

function disk(p, m, x, y, z, r, height) {
  return mesh(p, cyl, m, x, y, z, r, height, r);
}

function softBg() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const k = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  k.addColorStop(0, '#100c0688');
  k.addColorStop(0.37, '#130c064a');
  k.addColorStop(0.69, '#0c0a081e');
  k.addColorStop(1, '#0000');
  g.fillStyle = k;
  g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}

const shadowMap = softBg();

function shadow(p, x, z, w, d, y = 0.023) {
  const s = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map: shadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.62,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  s.rotation.x = -Math.PI / 2;
  s.position.set(x, y, z);
  p.add(s);
}

function beam(p, m, a, b, w = 0.075, d = w) {
  const av = vec(...a);
  const bv = vec(...b);
  const v = bv.clone().sub(av);
  const o = box(p, m, ...av.clone().lerp(bv, 0.5).toArray(), w, v.length(), d);
  o.quaternion.setFromUnitVectors(vec(0, 1, 0), v.normalize());
  return o;
}

// Deterministic camera track across the 7 architectural chapters.
const tracks = [
  [0.0, [17.4, 12.2, 21.4], [0, 1.15, 0], 40],
  [0.1, [15.4, 11.2, 19.2], [0, 1.0, 0], 41],
  [0.24, [11.6, 8.2, 17.5], [0, 1.15, 0.4], 42],
  [0.34, [5.8, 3.1, 13.7], [0.05, 1.4, 5.3], 45],
  [0.415, [0.1, 1.72, 8.08], [-0.1, 1.47, 3.35], 50],
  ...rooms.flatMap(room => [
    ...room.path.map(point => [...point, 52]),
    ...(room.id==="living"?[-.037,.008]:[-.008,.008]).map(offset => [room.arrival + offset, room.position, room.target, 52]),
  ]),
  [0.825, [-0.58, 1.6, 2.62], [-4.55, 0.99, 3.28], 51],
  [0.885, [5.2, 3.6, 12.8], [0.0, 1.45, 0.8], 46],
  [0.955, [13.8, 8.6, 18.2], [0.0, 1.3, 0.2], 42],
  [1.0, [13.8, 8.6, 18.2], [0.0, 1.3, 0.2], 42],
];

const sampleCams = [
  [[-0.37, 1.55, 2.7], [-4.55, 1.0, 3.35], 47],
  [[1.65, 1.66, -0.8], [-5.61, 1.2, -3.68], 49],
  [[3.28, 1.61, -1.4], [6.07, 1.06, -4.26], 47],
];

export class House {
  constructor(canvas, opts = {}) {
    const isPaper = opts.theme !== 'dark';
    const bgHex = isPaper ? '#ECE7DC' : '#0b1a19';
    this.isPaper = isPaper;
    this.matchFinishFraming = opts.matchFinishFraming === true;
    this.scene = new T.Scene();
    this.scene.background = new T.Color(bgHex);
    this.scene.fog = new T.FogExp2(bgHex, isPaper ? 0.0105 : 0.018);

    this.camera = new T.PerspectiveCamera(44, 1, 0.045, 115);
    this.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    const gl = this.renderer.getContext();
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    this.softwareRenderer = info && /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    this.renderer.outputColorSpace = T.SRGBColorSpace;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = isPaper ? 1.02 : 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;

    this.phases = Array.from({ length: 8 }, () => new T.Group());
    this.phases.forEach((g) => this.scene.add(g));
    this.phaseState = [];
    this.pointer = new T.Vector2();
    this.ray = new T.Raycaster();
    this.selectable = [];
    this.targets = {};
    this.anchors = {};
    this.actors = [];
    this.camA = vec();
    this.aim = vec();
    this.local = vec();
    this.lastShadow = -1;

    this.wood = pm('oak', 0.62, 1);
    this.walnut = pm('walnut', 0.48, 1);
    this.timberJoinery = this.walnut.clone();
    this.stone = pm('stone', 0.74, 1);
    this.plaster = pm('plaster', 0.88, 1);
    this.paint=[0,1,2].map(()=>this.plaster.clone());
    this.marble = pm('marble', 0.37, 1);
    this.fabric = pm('fabric', 0.93, 1);
    this.upholstery = this.fabric.clone();
    this.rug = pm('rug', 0.95, 1);
    this.inspectStone = this.marble.clone();

    this.basalt = cm(0x3f433c, 0.68);
    this.black = cm(0x252a26, 0.39, 0.44);
    this.brass = cm(0x9e7746, 0.32, 0.54);
    this.white = cm(0xdad0be, 0.77);
    this.glass = new T.MeshPhysicalMaterial({
      color: isPaper ? 0x9eb8ae : 0xb9d8c6,
      transparent: true,
      opacity: isPaper ? 0.2 : 0.14,
      side: T.DoubleSide,
      roughness: 0.22,
      metalness: 0.18,
      depthWrite: false,
    });

    this.suite();
    this.phases.forEach((g) => this.batch(g));
    if (opts.draftingEdges) {
      this.draftingInk = new T.LineBasicMaterial({ color: 0x353d34, transparent: true, depthWrite: false, toneMapped: false });
      const geometry = new Map();
      const faces = [];
      this.phases[2].traverse((object) => {
        if (object.isMesh && !object.isInstancedMesh) faces.push(object);
      });
      for (const face of faces) {
        if (!geometry.has(face.geometry)) geometry.set(face.geometry, new T.EdgesGeometry(face.geometry));
        const line = new T.LineSegments(geometry.get(face.geometry), this.draftingInk);
        line.scale.setScalar(1.002);
        face.add(line);
      }
    }
  }

  suite() {
    const [base, structure, walls, windowGrp, finish, ff, lighting, land] = this.phases;
    const M = this;
    const isPaper = this.isPaper;

    if (isPaper) {
      this.scene.add(new T.HemisphereLight(0xfdfaf3, 0xb8ab95, 2.25), new T.AmbientLight(0xfff5e4, 0.52));
    } else {
      this.scene.add(new T.HemisphereLight(0xc6dedb, 0x756044, 2.05), new T.AmbientLight(0xffddbb, 0.44));
    }

    const sun = new T.DirectionalLight(isPaper ? 0xfff0d6 : 0xffdaa6, isPaper ? 2.1 : 2.45);
    sun.position.set(-14, 15, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 0.5, far: 54 });
    sun.shadow.normalBias = 0.055;
    this.scene.add(sun);

    const fill = new T.DirectionalLight(isPaper ? 0xcfdad5 : 0x91bdb5, isPaper ? 0.85 : 1.0);
    fill.position.set(6, 8, -11);
    this.scene.add(fill);

    // Site plane and reflecting court.
    const ground = box(land, cm(isPaper ? 0xe4dfd3 : 0x142823, 0.9), 0, -0.71, 0, 96, 0.4, 91);
    ground.castShadow = false;
    this.siteGround = ground;
    box(base, this.basalt, 0, -0.38, 0, 17.4, 0.56, 14.28);
    box(base, this.stone, 0, -0.11, 0, 16.3, 0.32, 13.2);
    for (let i = 0; i < 8; i++) box(base, this.stone, 0, -0.16, 6.68 + i * 0.52, 2.45, 0.17, 0.45);

    box(land, this.basalt, -5.4, -0.35, 8.45, 4.6, 0.2, 3.5);
    const poolmat = new T.MeshStandardMaterial({ color: 0x4b6e61, metalness: 0.52, roughness: 0.24 });
    const pool = box(land, poolmat, -5.4, -0.24, 8.45, 4.37, 0.045, 3.31);
    pool.castShadow = false;
    const ripple = new T.LineBasicMaterial({ color: isPaper ? 0xd9d2c3 : 0xc4af7c, transparent: true, opacity: 0.42 });
    for (let i = 0; i < 11; i++) {
      const p = [];
      for (let j = 0; j < 16; j++) p.push(vec(-7.48 + j * 0.275, -0.211, 6.95 + i * 0.27 + 0.028 * Math.sin(j * 0.9 + i)));
      land.add(new T.Line(new T.BufferGeometry().setFromPoints(p), ripple));
    }

    // Structural steel column grid & beams.
    const cols = [-7.95, -4.2, -0.97, 0.97, 3.72, 7.95];
    for (const x of cols) for (const z of [-6.44, 6.43]) box(structure, this.black, x, 1.98, z, 0.15, 3.96, 0.17);
    for (const z of [-3, 0, 3]) for (const x of [-7.95, 7.95]) box(structure, this.black, x, 1.98, z, 0.17, 3.96, 0.15);
    for (const z of [-6.45, 6.45]) box(structure, this.black, 0, 3.86, z, 16.15, 0.25, 0.25);
    for (const x of [-7.9, 7.9]) box(structure, this.black, x, 3.86, 0, 0.26, 0.27, 13);
    for (let i = 0; i < 6; i++) box(structure, this.black, -6.8 + i * 2.72, 3.86, 0, 0.11, 0.14, 12.86);

    // Roof assembly (lifts for plan/room cutaway chapters).
    this.roof = new T.Group();
    walls.add(this.roof);
    box(this.roof, this.basalt, 0, 4.02, -0.17, 17.9, 0.29, 14.2);
    box(this.roof, this.wood, 0, 3.85, -0.01, 17.67, 0.095, 13.95);
    box(this.roof, this.black, -2.2, 4.22, -1.06, 11.5, 0.16, 9.7);
    for (let i = 0; i < 4; i++) box(this.roof, this.basalt, 1.0 + i * 1.9, 4.18, -5.26, 1.55, 0.1, 0.6);

    // Envelope & interior partition walls.
    for (const p of [
      [-7.96, -3.7, 0.26, 5.38],
      [7.96, 3.8, 0.26, 5],
      [0, -6.48, 15.9, 0.18],
      [-7.96, 5.68, 0.27, 1.1],
      [7.96, -5.45, 0.26, 2.1],
    ]) {
      box(walls, this.plaster, p[0], 1.88, p[1], p[2], 3.76, p[3]);
    }
    box(walls, this.basalt, 6.68, 1.88, 6.48, 2.5, 3.75, 0.28);
    box(walls, this.stone, -6.57, 1.88, 6.48, 2.71, 3.75, 0.28);
    box(walls, this.paint[0], 4.95, 1.53, 0.95, 4.95, 3.06, 0.16);
    box(walls, this.paint[1], 7.27, 1.53, 1.89, 0.17, 3.06, 1.94);
    box(walls, this.paint[2], 2.09, 1.49, -4.75, 0.16, 2.98, 3.43);

    // Glazing bays & pivot entry door.
    function panes(start, end, z, axis = 'x') {
      const len = end - start;
      const n = Math.ceil(len / 1.38);
      const step = len / n;
      for (let i = 0; i <= n; i++) {
        const q = start + i * step;
        if (axis === 'x') box(windowGrp, M.black, q, 1.88, z, 0.041, 3.7, 0.076);
        else box(windowGrp, M.black, z, 1.88, q, 0.076, 3.7, 0.041);
      }
      for (const y of [0.103, 3.71]) {
        if (axis === 'x') box(windowGrp, M.black, (start + end) / 2, y, z, len, 0.061, 0.077);
        else box(windowGrp, M.black, z, y, (start + end) / 2, 0.077, 0.061, len);
      }
      const glass =
        axis === 'x'
          ? box(windowGrp, M.glass, (start + end) / 2, 1.87, z, len, 3.58, 0.022)
          : box(windowGrp, M.glass, z, 1.87, (start + end) / 2, 0.022, 3.58, len);
      glass.castShadow = false;
    }

    panes(-5.2, -0.94, 6.43);
    panes(0.94, 5.44, 6.43);
    panes(-1.0, 5.12, -7.97, 'z');
    panes(-4.94, 1.3, 7.97, 'z');

    this.door = new T.Group();
    this.door.position.set(-0.91, 0.07, 6.48);
    windowGrp.add(this.door);
    box(this.door, this.timberJoinery, 0.91, 1.47, 0, 1.78, 2.94, 0.105);
    box(this.door, this.brass, 1.52, 1.41, 0.09, 0.044, 0.54, 0.075);
    box(windowGrp, this.black, 0, 3.064, 6.48, 1.91, 0.085, 0.2);
    for (const x of [-0.93, 0.93]) box(windowGrp, this.black, x, 1.56, 6.48, 0.076, 3.03, 0.18);

    // Floor planks, marble bath threshold & woven rugs.
    const planks = Array.from({ length: 8 }, (_, i) => {
      const gr = this.wood.clone();
      gr.map = this.wood.map.clone();
      gr.map.center.set(0.5, 0.5);
      gr.map.rotation = Math.PI / 2;
      gr.map.repeat.set(0.79, 0.34);
      gr.map.offset.set(i * 0.091, i * 0.137);
      gr.map.needsUpdate = true;
      gr.color.setScalar(0.84 + (i % 5) * 0.032);
      return gr;
    });
    for (let k = 0; k < 30; k++) {
      const x = -7.73 + k * 0.53;
      const first = 0.74 + (k % 5) * 0.49;
      const end = 6.35;
      let pos = -end;
      let j = 0;
      while (pos < end - 0.1) {
        const count = Math.min(end - pos, j ? 3.12 : first);
        box(finish, planks[(k * 3 + j) % 8], x, 0.075, pos + count * 0.5, 0.524, 0.048, count - 0.012);
        pos += count;
        j++;
      }
    }
    box(finish, this.marble, 5.67, 0.106, 3.78, 4.25, 0.022, 5.2);
    box(finish, this.rug, -4.63, 0.121, 2.92, 4.7, 0.029, 3.82);
    box(finish, this.rug, 5.48, 0.121, -3.7, 4.1, 0.028, 4.39);

    // Living room / modular sofa, stone table, lounge chair & walnut credenza.
    const sofa = new T.Group();
    ff.add(sofa);
    this.livingSeats=sofa;
    this.livingWood=this.timberJoinery.clone();
    this.islandStone=this.marble.clone();
    this.seatStudy=this.upholstery.clone();
    this.tableStudy=this.inspectStone.clone();
    this.kitchenWood=this.timberJoinery.clone();
    this.bedWood=this.timberJoinery.clone();
    this.vanityStone=this.marble.clone();
    const seatMat = this.seatStudy;
    const sofaPart = (x, y, z, w, h, d) => pillow(sofa, seatMat, x, y, z, w, h, d, 0.105);
    sofaPart(-5.77, 0.26, 3.0, 0.98, 0.31, 3.7);
    sofaPart(-6.19, 0.67, 3.0, 0.29, 0.81, 3.66);
    for (let i = 0; i < 3; i++) {
      sofaPart(-5.73, 0.47, 1.97 + i * 1.02, 0.91, 0.24, 0.98);
      sofaPart(-5.93, 0.85, 1.97 + i * 1.02, 0.25, 0.49, 0.98);
    }
    for (const z of [1.22, 4.75]) sofaPart(-5.78, 0.6, z, 1.17, 0.54, 0.27);
    const moss = cm(0x576452, 0.99);
    const ochre = cm(0x875b43, 0.92);
    for (let i = 0; i < 4; i++) {
      const p = pillow(sofa, i % 2 ? moss : ochre, -5.85, 0.91, 1.7 + i * 0.83, 0.24, 0.44, 0.43, 0.105);
      p.rotation.z = rad(-15 + (i % 3) * 9);
      p.rotation.x = rad(8 - i * 5);
    }
    shadow(ff, -5.7, 3, 2.8, 4.8, 0.15);

    const coffee = new T.Group();
    ff.add(coffee);
    disk(coffee, this.basalt, -4.1, 0.24, 3.02, 0.64, 0.38);
    pillow(coffee, this.tableStudy, -4.1, 0.477, 3.02, 1.48, 0.121, 1.17, 0.13);

    pillow(ff, this.timberJoinery, -3.01, 0.41, 4.53, 0.88, 0.35, 0.88, 0.095);
    pillow(ff, moss, -3.01, 0.6, 4.56, 0.85, 0.21, 0.82, 0.09);
    pillow(ff, moss, -3.01, 0.93, 4.88, 0.85, 0.6, 0.21, 0.086);
    box(ff, this.livingWood, -6.68, 0.8, 5.94, 2.35, 1.39, 0.38);
    for (let i = 0; i < 8; i++) box(ff, cm([0x898c75, 0x96765b, 0xb5a285, 0x285044][i % 4], 0.83), -7.56 + i * 0.12, 1.18, 6.15, 0.1, 0.33, 0.14);
    const ceramics = cm(0x655648, 0.58);
    disk(ff, ceramics, -4.25, 0.6, 3.0, 0.11, 0.16);
    disk(ff, this.brass, -3.8, 0.568, 3.09, 0.16, 0.024);

    this.targets.sofa = { p: vec(-5.63, 0.89, 3.03), meshes: [] };
    sofa.traverse((o) => {
      if (o.isMesh) {
        o.userData.item = 'sofa';
        this.selectable.push(o);
      }
    });
    this.targets.stone = { p: vec(-4.1, 0.562, 3.02), meshes: [] };
    coffee.traverse((o) => {
      if (o.isMesh) {
        o.userData.item = 'stone';
        this.selectable.push(o);
      }
    });

    // Kitchen / walnut cabinetry plus marble island.
    for (let i = 0; i < 7; i++) {
      const x = -7.44 + i * 0.69;
      box(ff, this.kitchenWood, x, 0.53, -5.94, 0.672, 1.0, 0.62);
      box(ff, this.black, x, 0.81, -5.601, 0.35, 0.021, 0.024);
      box(ff, this.kitchenWood, x, 2.59, -6.05, 0.673, 0.8, 0.45);
    }
    box(ff, this.marble, -5.34, 1.07, -5.95, 5.1, 0.097, 0.74);
    box(ff, this.marble, -5.36, 1.65, -6.221, 5.12, 1.06, 0.09);
    box(ff, this.basalt, -5.68, 0.49, -3.48, 2.8, 0.91, 1.14);
    pillow(ff, this.islandStone, -5.68, 0.995, -3.48, 3.1, 0.14, 1.37, 0.06);
    box(ff, this.marble, -7.14, 0.54, -3.48, 0.12, 0.96, 1.27);
    box(ff, this.marble, -4.22, 0.54, -3.48, 0.12, 0.96, 1.27);
    disk(ff, this.black, -6.4, 1.083, -3.54, 0.19, 0.028);
    disk(ff, this.black, -6.86, 1.083, -3.54, 0.16, 0.027);
    beam(ff, this.brass, [-5.0, 0.99, -3.89], [-5.0, 1.52, -3.89], 0.048);
    beam(ff, this.brass, [-5, 1.52, -3.89], [-5, 1.51, -3.68], 0.046);
    for (let i = 0; i < 3; i++) {
      const x = -6.62 + i * 0.86;
      disk(ff, this.black, x, 0.34, -2.46, 0.052, 0.62);
      disk(ff, this.black, x, 0.077, -2.46, 0.232, 0.045);
      pillow(ff, this.wood, x, 0.674, -2.46, 0.48, 0.096, 0.48, 0.08);
    }
    shadow(ff, -5.68, -3.48, 3.6, 2.9, 0.123);

    // Dining / elongated oak table, chairs & sideboard.
    const chair = (x, z, rot) => {
      const g = new T.Group();
      g.position.set(x, 0.11, z);
      g.rotation.y = rot;
      ff.add(g);
      pillow(g, this.fabric, 0, 0.48, 0, 0.49, 0.11, 0.52, 0.05);
      pillow(g, this.timberJoinery, 0, 0.84, -0.244, 0.48, 0.38, 0.077, 0.065);
      for (const a of [-0.194, 0.194]) for (const b of [-0.202, 0.202]) beam(g, this.timberJoinery, [a, 0.02, b], [a * 0.9, 0.46, b * 0.9], 0.038);
    };
    pillow(ff, this.wood, 0.12, 0.93, -4.23, 2.62, 0.125, 1.16, 0.1);
    for (const x of [-0.68, 0.92]) disk(ff, this.basalt, x, 0.49, -4.23, 0.25, 0.8);
    for (let i = 0; i < 3; i++) {
      const x = -0.78 + i * 0.91;
      chair(x, -3.41, Math.PI);
      chair(x, -5.03, 0);
    }
    disk(ff, ceramics, 0.14, 1.04, -4.25, 0.29, 0.059);
    shadow(ff, 0.12, -4.21, 3.45, 2.55, 0.13);
    box(ff, this.timberJoinery, 0.08, 0.62, -6.15, 3.57, 1.04, 0.51);

    // Suite / slatted walnut headboard, layered bedding & lamps.
    box(ff, this.timberJoinery, 5.64, 1.33, -6.18, 4.51, 2.43, 0.21);
    for (let i = 0; i < 29; i++) box(ff, i % 4 ? this.bedWood : this.wood, 3.41 + i * 0.157, 1.31, -6.053, 0.062, 2.33, 0.048);
    pillow(ff, this.wood, 5.66, 0.33, -4.44, 2.58, 0.43, 3.21, 0.12);
    pillow(ff, this.fabric, 5.66, 0.62, -4.44, 2.43, 0.32, 3.05, 0.13);
    pillow(ff, this.white, 5.66, 0.805, -4.12, 2.49, 0.11, 2.42, 0.11);
    const fold = pillow(ff, moss, 5.66, 0.855, -3.37, 2.49, 0.08, 0.84, 0.08);
    fold.rotation.y = -0.026;
    for (const x of [5.05, 6.26]) pillow(ff, this.fabric, x, 0.895, -5.51, 0.89, 0.22, 0.57, 0.11);
    for (const x of [3.75, 7.61]) {
      box(ff, this.timberJoinery, x, 0.52, -5.6, 0.58, 0.67, 0.66);
      disk(ff, this.brass, x, 0.97, -5.57, 0.084, 0.23);
      disk(ff, lamp, x, 1.14, -5.57, 0.15, 0.19);
    }
    shadow(ff, 5.67, -4.44, 3.4, 4.1, 0.151);

    // Bath / freestanding tub, vanity, rain-glass screen.
    const porcelain = cm(0xeee5d1, 0.29);
    const mirror = cm(0xa1a99c, 0.16, 0.72);
    const tubProfile = [
      [0, 0.035],
      [0.46, 0.035],
      [0.72, 0.075],
      [0.88, 0.21],
      [0.95, 0.48],
      [1, 0.715],
      [0.995, 0.753],
      [0.953, 0.768],
      [0.916, 0.728],
      [0.888, 0.64],
      [0.81, 0.39],
      [0.705, 0.18],
      [0.56, 0.129],
      [0, 0.129],
    ];
    const tub = new T.LatheGeometry(
      tubProfile.map(([x, y]) => new T.Vector2(x, y)),
      72
    );
    mesh(ff, tub, porcelain, 6.64, 0.105, 4.85, 0.59, 1, 1.14);
    const water = disk(ff, new T.MeshPhysicalMaterial({ color: 0x95a79e, roughness: 0.2, metalness: 0.1, opacity: 0.67, transparent: true }), 6.64, 0.47, 4.85, 0.444, 0.014);
    water.scale.z = 0.845;
    water.castShadow = false;
    beam(ff, this.brass, [7.41, 0.1, 4.57], [7.41, 1.19, 4.57], 0.049);
    beam(ff, this.brass, [7.41, 1.19, 4.57], [7.1, 1.19, 4.57], 0.047);
    box(ff, this.timberJoinery, 6.1, 0.61, 1.27, 2.61, 0.58, 0.69);
    box(ff, this.vanityStone, 6.1, 0.941, 1.27, 2.75, 0.11, 0.74);
    pillow(ff, porcelain, 5.83, 1.056, 1.37, 0.65, 0.168, 0.45, 0.07);
    box(ff, mirror, 6.12, 1.91, 1.071, 2.62, 1.32, 0.032);
    box(ff, lamp, 6.12, 2.57, 1.106, 2.47, 0.037, 0.04);
    const panel = box(ff, this.glass, 7.41, 1.3, 2.83, 0.05, 2.27, 1.65);
    panel.castShadow = false;
    shadow(ff, 6.65, 4.83, 2.78, 3.2, 0.134);

    // Foliage, art & drapes.
    const greens = [cm(0x3b4d3e, 0.92), cm(0x69755d, 0.9), cm(0x4a5b4b, 0.9)];
    const plant = (g, x, y, z, size, seed) => {
      disk(g, this.stone, x, y + size * 0.12, z, size * 0.2, size * 0.24);
      const q = rng(seed);
      for (let j = 0; j < 17; j++) {
        const a = q() * Math.PI * 2;
        const h = size * (0.4 + q() * 0.66);
        const r = size * (0.13 + q() * 0.37);
        const u = x + Math.cos(a) * r;
        const v = z + Math.sin(a) * r;
        beam(g, greens[0], [x, y + 0.17 * size, z], [u, y + h, v], 0.018 * size);
        const l = mesh(g, ball, greens[j % 3], u, y + h, v, size * 0.062, size * (0.078 + q() * 0.079), size * 0.028);
        l.rotation.z = (q() - 0.5) * 1.8;
        l.rotation.y = a;
      }
    };
    plant(ff, -7.17, 0.1, 4.56, 1.55, 345);
    plant(ff, 1.29, 0.1, -5.76, 1.18, 42);
    plant(ff, 7.45, 0.11, 3.18, 0.98, 31);

    for (let z = -1; z < 7; z += 1.5) {
      box(land, this.basalt, -10.8, 0.2, z, 0.17, 0.89, 1.52);
      box(land, this.wood, -10.72, 0.67, z, 0.23, 0.064, 1.53);
    }
    for (let i = 0; i < 22; i++) {
      const u = -12.4 + (i % 2) * 0.35;
      const z = -0.7 + i * 0.33;
      const g = mesh(land, ball, greens[i % 3], u, 0.42 + (i % 3) * 0.12, z, 0.5, 0.68, 0.6);
      g.castShadow = false;
    }
    plant(land, -8.2, -0.18, 7.32, 2.2, 423);
    plant(land, 6.87, -0.18, 8.7, 2.1, 94);
    plant(land, 8.73, -0.21, 3.24, 2.08, 93);
    plant(land, -9.47, -0.23, 2.54, 2.34, 41);

    box(ff, this.black, 4.09, 2.36, -6.04, 1.16, 0.8, 0.03);
    box(ff, ochre, 4.09, 2.36, -6.012, 1.05, 0.69, 0.047);
    box(ff, this.rug, 4.2, 2.34, -5.982, 0.35, 0.46, 0.022);
    for (let j = 0; j < 3; j++) {
      const x = 0.07 + j * 0.44;
      const z = -5.96;
      disk(ff, j === 0 ? this.brass : ceramics, x, 1.22 - j * 0.06, z, 0.09 + j * 0.015, 0.21 - j * 0.036);
      disk(ff, ceramics, x, 1.35 - j * 0.09, z, 0.046, 0.1);
    }
    for (let j = 0; j < 14; j++) {
      const z = -5.8 + j * 0.11;
      const o = box(ff, this.fabric, 7.72 + Math.sin(j * 0.57) * 0.055, 2.04, z, 0.083, 3.46, 0.117);
      o.castShadow = false;
    }

    // Architectural lighting fixtures.
    const fixtures = [
      [-5.55, 3.61, 2.87, 18],
      [-5.34, 3.48, -4.2, 20],
      [0.12, 3.18, -4.24, 19],
      [5.68, 3.54, -4.08, 16],
      [6.15, 3.44, 3.58, 15],
      [0.12, 3.64, 5.24, 16],
    ];
    for (const [x, y, z, power] of fixtures) {
      const l = new T.PointLight(0xffcc91, power, 7.0, 2);
      l.position.set(x, y - 0.25, z);
      lighting.add(l);
      this.actors.push({ l, power });
      disk(lighting, this.black, x, y + 0.105, z, 0.19, 0.15);
      disk(lighting, lamp, x, y + 0.028, z, 0.146, 0.021);
    }
    beam(lighting, this.brass, [0.12, 3.8, -4.24], [0.12, 2.62, -4.24], 0.031);
    pillow(lighting, lamp, 0.12, 2.56, -4.24, 1.74, 0.08, 0.16, 0.043);
    box(lighting, lamp, -5.28, 2.14, -6.03, 4.6, 0.034, 0.068);

    const floorLight = cm(0x252e24, 0.4);
    for (const x of [-1.32, 1.32]) {
      for (let i = 0; i < 4; i++) {
        box(lighting, floorLight, x, -0.035, 7.02 + i * 0.67, 0.095, 0.24, 0.095);
        box(lighting, lamp, x, 0.092, 7.02 + i * 0.67, 0.071, 0.037, 0.072);
      }
    }

    // Architectural drafting & blueprint plan lines.
    this.draft = new T.Group();
    this.scene.add(this.draft);
    const blueprint = new T.LineBasicMaterial({ color: isPaper ? 0x3d4f3c : 0x96e4d0, transparent: true, opacity: 0.72, depthWrite: false });
    const guide = new T.LineBasicMaterial({ color: isPaper ? 0x7c7f73 : 0x50877c, transparent: true, opacity: 0.34, depthWrite: false });
    this.bpMaterials = [blueprint, guide];
    const addLine = (pts, m = blueprint) => this.draft.add(new T.Line(new T.BufferGeometry().setFromPoints(pts.map((q) => vec(...q))), m));
    const rect = (x, y, z, w, d, m = blueprint) => addLine([[x, y, z], [x + w, y, z], [x + w, y, z + d], [x, y, z + d], [x, y, z]], m);

    for (let i = -13; i <= 13; i++) {
      addLine([[i, 0.019, -11], [i, 0.019, 11]], guide);
      addLine([[-13, 0.018, i], [13, 0.018, i]], guide);
    }
    rect(-8, 0.027, -6.5, 16, 13);
    rect(-7.65, 0.03, -6.21, 15.3, 12.42);
    rect(-5.99, 0.032, 7.22, 4.55, 3.04);
    for (const [x, z, w, d] of [
      [-7.66, 0.15, 7.15, 6.04],
      [-7.66, -6.18, 5.51, 6.3],
      [-2.1, -6.18, 4.12, 6.3],
      [2.12, -6.18, 5.5, 7.01],
      [2.48, 0.92, 5.13, 5.3],
    ]) {
      rect(x, 0.04, z, w, d);
    }
    for (const x of [-8, 8]) for (const z of [-6.5, 6.5]) addLine([[x, 0.03, z], [x, 3.92, z]], guide);
    rect(-8, 3.92, -6.5, 16, 13, guide);
    rect(-9.0, 0.038, -7.38, 18, 14.76, guide);
    for (const x of [-9, -8, 0, 8, 9]) addLine([[x, 0.038, -7.8], [x, 0.038, -7.02]], guide);

    // Architectural anchor points for SVG leader lines.
    this.anchors = {
      roof: vec(-3.8, 4.15, 3.5),
      grid: vec(7.95, 3.86, 6.44),
      court: vec(-5.4, -0.15, 8.45),
      pivot: vec(0.0, 1.85, 6.48),
      glazing: vec(-3.2, 2.2, 6.43),
      living: vec(-5.2, 0.95, 3.0),
      island: vec(-5.68, 1.05, -3.48),
      dining: vec(0.12, 1.05, -4.23),
      suite: vec(5.64, 1.4, -4.44),
      bath: vec(6.64, 0.72, 4.85),
      pendant: vec(0.12, 2.56, -4.24),
      sofa: vec(-5.63, 0.89, 3.03),
      stone: vec(-4.1, 0.56, 3.02),
    };
  }

  batch(group) {
    const byGeo = new Map();
    for (const m of group.children) {
      if (!m.isMesh || m.material.transparent || m.userData.item || m === this.door) continue;
      const byMat = byGeo.get(m.geometry) ?? new Map();
      byGeo.set(m.geometry, byMat);
      const buckets = byMat.get(m.material) ?? [[], []];
      byMat.set(m.material, buckets);
      buckets[m.castShadow ? 1 : 0].push(m);
    }
    for (const [geometry, byMat] of byGeo) {
      for (const [material, buckets] of byMat) {
        for (let i = 0; i < 2; i++) {
          const items = buckets[i];
          if (items.length < 4) continue;
          const inst = new T.InstancedMesh(geometry, material, items.length);
          inst.castShadow = i === 1;
          inst.receiveShadow = true;
          items.forEach((m, j) => {
            m.updateMatrix();
            inst.setMatrixAt(j, m.matrix);
            group.remove(m);
          });
          inst.computeBoundingSphere();
          group.add(inst);
        }
      }
    }
  }

  setFinish(which, id) {
    if (which === 'sofa') {
      const values = { linen: [0xffffff, 0.89], olive: [0x6f8b58, 0.96], cognac: [0xb4693c, 0.48] };
      const v = values[id];
      if (!v) return;
      this.upholstery.color.setHex(v[0]);
      this.upholstery.roughness = v[1];
    } else if (which === 'stone') {
      const values = { ivory: [0xffffff, 0.37], green: [0x617b6d, 0.38], noir: [0x4c4743, 0.29] };
      const v = values[id];
      if (!v) return;
      this.inspectStone.color.setHex(v[0]);
      this.inspectStone.roughness = v[1];
    } else if (which === 'timber') {
      const values = { walnut: [0xffffff, 0.48], oak: [0xd9b384, 0.58], smoked: [0x755e4c, 0.54] };
      const v = values[id];
      if (!v) return;
      this.timberJoinery.color.setHex(v[0]);
      this.timberJoinery.roughness = v[1];
    }
  }

  setSize(w, h) {
    this.camera.aspect = w / Math.max(h, 1);
    if (this.matchFinishFraming) {
      const masterAspect = this.camera.aspect < 1 ? 672 / 704 : 1280 / 480;
      this.camera.zoom = Math.max(1, this.camera.aspect / masterAspect);
    }
    this.renderer.setPixelRatio(this.softwareRenderer ? .75 : Math.min(devicePixelRatio || 1, w < 700 ? 1.2 : 1.45));
    this.renderer.setSize(w, h, false);
  }

  hit(x, y) {
    this.pointer.set(x * 2 - 1, -y * 2 + 1);
    this.ray.setFromCamera(this.pointer, this.camera);
    return this.ray.intersectObjects(this.selectable, false)[0]?.object?.userData?.item || null;
  }

  projectCorners(points) {
    return points.map(point => {
      this.local.set(...point).project(this.camera);
      return [(1+this.local.x)*50,(1-this.local.y)*50];
    });
  }

  pin(id) {
    const pt = this.targets[id]?.p || this.anchors[id];
    if (!pt) return { x: -100, y: -100, z: 2 };
    this.local.copy(pt).project(this.camera);
    return { x: (0.5 + 0.5 * this.local.x) * 100, y: (0.5 - 0.5 * this.local.y) * 100, z: this.local.z };
  }

  frame(p, project = -1, story = p, compose = null) {
    // Phases: [base, structure, walls, window, finish, ff, lighting, land]
    const stops = [
      [0.071, 0.13],
      [0.114, 0.177],
      [0.158, 0.21],
      [0.199, 0.239],
      [0.218, 0.262],
      [0.246, 0.29],
      [0.277, 0.322],
      [0.095, 0.31],
    ];
    this.phases.forEach((g, i) => {
      const q = S(p, ...stops[i]);
      g.visible = q > 0.003;
      g.position.y = i === 6 ? 0 : (q - 1) * [0.53, -0.53, -1.13, -0.52, 0.66, -0.63, 0.0, 1.0][i];
      g.scale.set(1, i === 0 ? 0.33 + 0.67 * q : i === 1 || i === 2 || i === 3 ? 0.042 + 0.958 * q : 1, 1);
      this.phaseState[i] = q;
    });

    // Blueprint drafting lines strong in void/plan, softly receding once built.
    const line = S(p, 0.0, 0.064) * (1 - S(p, 0.24, 0.36));
    this.draft.visible = line > 0.001;
    this.bpMaterials[0].opacity = 0.85 * line;
    this.bpMaterials[1].opacity = 0.38 * line;
    if (this.draftingInk) {
      const finishedPlate = S(p, .908, .92) * (1 - S(p, .921, .949));
      this.draftingInk.opacity = .8 * Math.max(1 - S(p, .245, .36), finishedPlate);
      this.draftingInk.visible = this.draftingInk.opacity > .003;
    }

    // Practical architectural lighting warms up cleanly.
    const finalLight = this.draftingInk ? 1 - .86 * S(p, .908, .92) * (1 - S(p, .921, .949)) : 1;
    for (const { l, power } of this.actors) l.intensity = power * S(p, 0.271, 0.322) * finalLight;

    this.seatStudy.color.copy(this.upholstery.color);
    this.tableStudy.color.copy(this.inspectStone.color);
    this.tableStudy.roughness=this.inspectStone.roughness;
    this.seatStudy.roughness=this.upholstery.roughness;
    this.kitchenWood.color.copy(this.timberJoinery.color);
    this.bedWood.color.copy(this.timberJoinery.color);
    if(this.isPaper){
      const inside=S(story,.435,.474)*(1-S(story,.771,.782));
      const style=S(story,.475,.504);
      this.paint.forEach((m,i)=>{
        const at=[.669,.722,.607][i];
        m.color.copy(this.plaster.color).lerp(new T.Color([0xecdcc7,0x47493e,0xe1cdb3][i]),inside*S(story,at,at+.021));
      });
      this.livingWood.color.copy(this.timberJoinery.color);
      this.livingSeats.scale.y=1-.22*inside*S(style,.22,.72);
      this.livingSeats.position.y=.1*(1-this.livingSeats.scale.y);
      if(inside){
        this.livingWood.color.setHex(0xdead7e).lerp(new T.Color(0x78533b),S(style,0,.46));
        this.seatStudy.color.setHex(0xf5ebd4).lerp(new T.Color(0x657850),S(style,.22,.72));
        this.tableStudy.color.setHex(0xf5ead7).lerp(new T.Color(0x55776a),S(style,.48,.82));
        this.tableStudy.roughness=.62-.25*S(style,.48,.82);
      }
      if(inside){
        this.kitchenWood.color.setHex(0xdeba86).lerp(new T.Color(0x825c43),S(story,.553,.58));
        this.bedWood.color.setHex(0xc6a37c).lerp(new T.Color(0x85654e),S(story,.669,.694));
      }
      this.vanityStone.color.setHex(0xffffff).lerp(new T.Color(0xa5b6ac),inside*S(story,.722,.744));
      this.islandStone.color.setHex(0xffffff).lerp(new T.Color(0xa2b1a1),inside*S(story,.553,.58));
      this.renderer.toneMappingExposure=1.02-.18*inside;
      for(const {l,power} of this.actors){
        const onset=l.position.z>0 ? .475 : l.position.x<0 ? .553 : .607;
        l.intensity*=1+inside*(1.4*S(story,onset,onset+.026)-.38);
      }
    }
    // Cutaway roof lift during plan/openings/room inspection, settling back for finished residence.
    const roofLift = (1 - S(p, 0.275, 0.325)) * S(p, 0.153, 0.22);
    this.roof.position.y = 2.05 * roofLift;

    // Pivot entrance door opens smoothly as visitor approaches threshold.
    this.door.rotation.y = -1.51 * S(p, 0.392, 0.432);

    // Interpolate camera eye & look-at target independently along spline keyframes.
    let next = 1;
    while (next < tracks.length - 1 && p > tracks[next][0]) next++;
    const a = tracks[next - 1];
    const b = tracks[next];
    const t = S(p, a[0], b[0]);
    this.camA.set(...a[1]).lerp(vec(...b[1]), t);
    this.aim.set(...a[2]).lerp(vec(...b[2]), t);
    let fov = T.MathUtils.lerp(a[3], b[3], t);

    if (project >= 0 && p >= 0.868) {
      const exit = this.draftingInk ? S(p, .949, .965) : 0;
      const q = S(p, 0.868, 0.895) * (1 - exit);
      const v = sampleCams[project];
      this.camA.lerp(vec(...v[0]), q);
      this.aim.lerp(vec(...v[1]), q);
      fov = T.MathUtils.lerp(fov, v[2], q);
    }

    if (this.camera.aspect < 1) {
      fov += 12;
      this.aim.y += p > 0.782 ? -0.34 : p > 0.42 ? -0.08 : 0.28;
    }

    this.camera.position.copy(this.camA);
    this.camera.fov = fov;
    this.camera.lookAt(this.aim);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();

    const tick = p < 0.405 ? Math.floor(p * 69) : 35;
    if (tick !== this.lastShadow) {
      this.lastShadow = tick;
      this.renderer.shadowMap.needsUpdate = true;
    }
    if (compose) compose(this);
    else this.renderer.render(this.scene, this.camera);
  }
}
