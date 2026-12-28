import {
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';

/** Har belgi bitta g'isht: MR monogrammasi */
const GLYPH = [
  '#...#..####.',
  '##.##..#...#',
  '#.#.#..#...#',
  '#.#.#..####.',
  '#...#..#.#..',
  '#...#..#..#.',
  '#...#..#...#',
];
const DEPTH = 2;
const FALL = 0.75;
const PALETTE = ['#10b981', '#34d399', '#059669', '#6ee7b7'];

interface Brick {
  x: number;
  y: number;
  z: number;
  start: number;
  spin: number;
}

/** Tushish: tezlanib tushadi, yerga tegib ikki marta kichik sakraydi (1 → 0) */
function fallHeight(p: number) {
  if (p >= 1) return 0;
  if (p < 0.62) return 1 - (p / 0.62) ** 2;
  const q = p < 0.86 ? (p - 0.62) / 0.24 : (p - 0.86) / 0.14;
  return (p < 0.86 ? 0.045 : 0.01) * 4 * q * (1 - q);
}

export function createBrickLogo(canvas: HTMLCanvasElement, still: boolean) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  scene.add(new HemisphereLight('#d1fae5', '#022c22', 1.5));
  const sun = new DirectionalLight('#ffffff', 2.6);
  sun.position.set(-5, 8, 9);
  scene.add(sun);

  const cols = GLYPH[0].length;
  const rows = GLYPH.length;
  const bricks: Brick[] = [];
  for (let r = rows - 1; r >= 0; r--) {
    for (let c = 0; c < cols; c++) {
      if (GLYPH[r][c] !== '#') continue;
      for (let d = 0; d < DEPTH; d++) {
        const level = rows - 1 - r;
        const jitter = ((c * 7 + d * 5 + level * 3) % 9) / 9;
        bricks.push({
          x: c - (cols - 1) / 2,
          y: level - (rows - 1) / 2,
          z: d - (DEPTH - 1) / 2,
          start: level * 0.24 + jitter * 0.3,
          spin: (jitter - 0.5) * 5,
        });
      }
    }
  }
  const total = Math.max(...bricks.map((b) => b.start)) + FALL;

  const geometry = new BoxGeometry(0.92, 0.92, 0.92);
  const material = new MeshStandardMaterial({ roughness: 0.38, metalness: 0.15 });
  const mesh = new InstancedMesh(geometry, material, bricks.length);
  mesh.frustumCulled = false; // g'ishtlar harakatda, eski chegara bilan kesilib qolmasin
  const color = new Color();
  bricks.forEach((_, i) => mesh.setColorAt(i, color.set(PALETTE[(i * 5) % PALETTE.length])));
  const group = new Group();
  group.add(mesh);
  scene.add(group);

  const dummy = new Object3D();
  const place = (time: number) => {
    bricks.forEach((b, i) => {
      const p = Math.min(1, Math.max(0, (time - b.start) / FALL));
      const h = fallHeight(p);
      dummy.position.set(b.x, b.y + h * 13, b.z);
      const air = Math.min(1, h);
      dummy.rotation.set(air * b.spin, air * b.spin * 0.7, 0);
      dummy.scale.setScalar(p > 0 ? 1 : 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };

  let clock = still ? total : 0;
  let last = 0;
  let frame = 0;
  let placed = false;
  const aim = { x: 0, y: 0 };

  const draw = () => {
    if (clock < total || !placed) {
      place(clock);
      placed = clock >= total;
    }
    renderer.render(scene, camera);
  };

  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    clock += dt;
    const k = 1 - Math.exp(-dt * 5);
    group.rotation.y += (Math.sin(clock * 0.5) * 0.28 + aim.x * 0.5 - group.rotation.y) * k;
    group.rotation.x += (0.14 + aim.y * 0.22 - group.rotation.x) * k;
    draw();
    frame = requestAnimationFrame(tick);
  };

  group.rotation.set(0.14, -0.35, 0);

  return {
    resize(width: number, height: number) {
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // butun logotip har qanday nisbatda sig'sin
      const t = Math.tan((camera.fov * Math.PI) / 360);
      camera.position.z = Math.max((rows * 0.74) / t, (cols * 0.62) / (t * camera.aspect)) + 1;
      camera.updateProjectionMatrix();
      if (!frame) draw();
    },
    play() {
      if (still || frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    },
    pause() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
    rebuild() {
      if (still) return;
      clock = 0;
      placed = false;
    },
    aim(x: number, y: number) {
      aim.x = x;
      aim.y = y;
    },
    dispose() {
      cancelAnimationFrame(frame);
      mesh.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
