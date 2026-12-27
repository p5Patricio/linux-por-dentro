import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh,
  MeshStandardMaterial, SphereGeometry, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LAPTOP_AT, LAPTOP_KERNEL, LID_HINGE, PALETTE, SERVER_AT, SERVER_KERNEL, type Spot } from './derive';
import type { Paint } from './machine';
import type { LaptopPart, ServerNode } from './state';

const NIGHT = '#1d4257';
const STEEL = '#7fb6cf';
const PALE = '#d9e4e9';

function paintOf(color: string, roughness = 0.42): Paint {
  return { material: new MeshStandardMaterial({ color, roughness }), fixed: new Color(color), shade: 1 };
}

function put(group: Group, geometry: BufferGeometry, paint: Paint, x: number, y: number, z: number): Mesh {
  const mesh = new Mesh(geometry, paint.material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
const box = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, h / 2.1, w / 2.1, d / 2.1));

/** A wire between two spots. */
function wire(group: Group, paint: Paint, from: Spot, to: Spot) {
  const a = new Vector3(...from);
  const b = new Vector3(...to);
  const mesh = put(group, new CylinderGeometry(0.028, 0.028, a.distanceTo(b), 8), paint, 0, 0, 0);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.sub(a).normalize());
  mesh.castShadow = false;
}

/** After Larry Ewing's penguin. Stands on its origin and looks towards +Z. */
export function buildTux() {
  const group = new Group();
  // Lighter than ink, so its outline survives on the dark theme.
  const coat = paintOf('#2b3943', 0.34);
  const white = paintOf(PALETTE.white, 0.5);
  // Deeper than the kernel's yellow, so the feet show when it stands on it.
  const yellow = paintOf('#f59311', 0.34);
  const pupil = paintOf('#0b151c', 0.2);
  const ball = new SphereGeometry(1, 36, 26);
  const blob = (paint: Paint, at: Spot, size: Spot, tilt = 0) => {
    const mesh = put(group, ball, paint, ...at);
    mesh.scale.set(...size);
    mesh.rotation.z = tilt;
  };
  blob(coat, [0, 0.72, 0], [0.54, 0.66, 0.48]);
  blob(white, [0, 0.66, 0.13], [0.43, 0.54, 0.4]);
  blob(coat, [0, 1.38, 0.02], [0.35, 0.37, 0.34]);
  for (const s of [-1, 1]) {
    blob(coat, [s * 0.54, 0.76, 0.04], [0.11, 0.44, 0.22], s * 0.3);
    blob(white, [s * 0.115, 1.46, 0.27], [0.105, 0.135, 0.09]);
    blob(pupil, [s * 0.095, 1.45, 0.345], [0.045, 0.06, 0.03]);
    blob(yellow, [s * 0.26, 0.07, 0.24], [0.23, 0.085, 0.32]);
  }
  blob(yellow, [0, 1.29, 0.36], [0.17, 0.055, 0.18]);
  blob(yellow, [0, 1.235, 0.33], [0.125, 0.045, 0.14]);
  return { group };
}

/** An opened laptop: screen, keyboard, and under them the parts Linux drives. */
export function buildLaptop() {
  const group = new Group();
  const lid = new Group();
  const parts = {} as Record<Exclude<LaptopPart, 'kernel'>, Paint[]>;
  const add = (id: keyof typeof parts, ...paints: Paint[]) => {
    const link = paintOf(STEEL);
    parts[id] = [...paints, link];
    return link;
  };
  const at = LAPTOP_AT;
  const fixed: Paint[] = [];

  const tray = paintOf(PALE);
  const board = paintOf('#2f7391', 0.55);
  fixed.push(tray, board);
  put(group, box(4.5, 0.16, 3, 0.07), tray, 0, -1.3, 0);
  put(group, box(4.2, 0.06, 1.75), board, 0, -1.2, -0.48);

  const metal = paintOf(PALE, 0.25);
  const chip = paintOf(PALETTE.ink, 0.5);
  put(group, box(0.86, 0.1, 0.8), chip, at.cpu[0], -1.13, at.cpu[2]);
  put(group, box(0.52, 0.1, 0.48), metal, at.cpu[0], -1.05, at.cpu[2]);
  wire(group, add('cpu', chip, metal), LAPTOP_KERNEL, at.cpu);

  const stick = paintOf(STEEL);
  const cells = paintOf(PALETTE.ink, 0.5);
  for (const z of [-0.28, 0.14]) {
    put(group, box(1.2, 0.09, 0.32), stick, at.memory[0], -1.1, at.memory[2] + z);
    for (const x of [-0.4, -0.13, 0.14, 0.41]) put(group, box(0.2, 0.06, 0.2, 0.02), cells, at.memory[0] + x, -1.04, at.memory[2] + z);
  }
  wire(group, add('memory', stick, cells), LAPTOP_KERNEL, at.memory);

  const drive = paintOf(NIGHT);
  const label = paintOf(PALETTE.white);
  put(group, box(1.15, 0.12, 0.5), drive, at.disk[0], -1.09, at.disk[2]);
  put(group, box(0.6, 0.02, 0.3, 0.01), label, at.disk[0] - 0.12, -1.025, at.disk[2]);
  wire(group, add('disk', drive, label), LAPTOP_KERNEL, at.disk);

  const radio = paintOf(PALETTE.white);
  put(group, box(0.5, 0.09, 0.42), radio, at.wifi[0], -1.1, at.wifi[2]);
  for (const [i, h] of [0.16, 0.3, 0.44].entries()) put(group, box(0.09, h, 0.09, 0.03), radio, at.wifi[0] + (i - 1) * 0.15, -1.05 + h / 2, at.wifi[2]);
  wire(group, add('wifi', radio), LAPTOP_KERNEL, at.wifi);

  const cell = paintOf('#8fa6b2');
  const mark = paintOf(PALETTE.white);
  for (const x of [-1.35, 0, 1.35]) put(group, box(1.25, 0.16, 0.78, 0.07), cell, x, -1.12, 0.98);
  put(group, box(0.3, 0.02, 0.08, 0.01), mark, 0, -1.03, 0.98);
  put(group, box(0.08, 0.02, 0.3, 0.01), mark, 0, -1.03, 0.98);
  wire(group, add('battery', cell, mark), LAPTOP_KERNEL, at.battery);

  const deck = paintOf(PALE);
  const keys = paintOf(NIGHT, 0.5);
  put(group, box(4.5, 0.14, 3, 0.07), deck, 0, LID_HINGE[1] - 0.05, 0);
  const caps = new InstancedMesh(box(0.27, 0.08, 0.27, 0.04), keys.material, 52);
  const m = new Matrix4();
  for (let i = 0; i < 52; i++) caps.setMatrixAt(i, m.makeTranslation(((i % 13) - 6) * 0.32, LID_HINGE[1] + 0.05, Math.floor(i / 13) * 0.32 - 0.95));
  caps.castShadow = caps.receiveShadow = true;
  group.add(caps);
  put(group, box(1.8, 0.08, 0.26, 0.04), keys, 0, LID_HINGE[1] + 0.05, 0.33);
  put(group, box(1.3, 0.03, 0.72, 0.01), keys, 0, LID_HINGE[1] + 0.03, 0.98);
  wire(group, add('keyboard', deck, keys), LAPTOP_KERNEL, [0, LID_HINGE[1] - 0.1, 0]);

  lid.position.set(...LID_HINGE);
  const frame = paintOf(PALE);
  const glass = paintOf(NIGHT, 0.3);
  const far = paintOf(STEEL);
  put(lid, box(4.5, 2.9, 0.12, 0.08), frame, 0, 1.45, 0);
  put(lid, box(4.2, 2.56, 0.04, 0.02), glass, 0, 1.47, 0.06);
  put(lid, box(1.55, 1.1, 0.05, 0.02), far, 1.05, 1.72, 0.1);
  put(lid, box(4.2, 0.2, 0.04, 0.02), far, 0, 0.3, 0.09);
  parts.screen = [frame, glass, far];
  const page = paintOf(PALETTE.white);
  const text = paintOf(PALETTE.ink);
  put(lid, box(2, 1.45, 0.06, 0.03), page, -0.85, 1.4, 0.14);
  put(lid, box(2, 0.2, 0.05, 0.02), text, -0.85, 2.04, 0.16);
  for (const [i, w] of [1.5, 1.2, 1.6, 0.8].entries()) put(lid, box(w, 0.08, 0.03, 0.01), text, -1.7 + w / 2, 1.75 - i * 0.24, 0.18);
  parts.program = [page, text];
  group.add(lid);
  return { group, lid, parts, fixed };
}

/** A rack with one unit pulled out: programs in containers, all of them on one kernel. */
export function buildServer() {
  const group = new Group();
  const crowd: Mesh[] = [];
  const app = new Group();
  const parts = {} as Record<Exclude<ServerNode, 'kernel'>, Paint[]>;
  const at = SERVER_AT;

  const cage = paintOf('#3b6a82', 0.5);
  const unit = paintOf(NIGHT, 0.5);
  const light = paintOf(STEEL, 0.3);
  const fixed = [cage, unit, light];
  for (const x of [-1.7, 1.7]) for (const z of [-2.5, -0.5]) put(group, box(0.14, 5.1, 0.14, 0.04), cage, x, 0.15, z);
  for (const y of [-2.4, 2.7]) put(group, box(3.54, 0.14, 2.14), cage, 0, y, -1.5);
  for (let i = 0; i < 8; i++) {
    const y = -2.02 + i * 0.6;
    if (i === 2) continue; // This one is pulled out.
    put(group, box(3.2, 0.48, 1.95), unit, 0, y, -1.5);
    for (let k = 0; k < 6; k++) put(group, box(0.2, 0.26, 0.05, 0.02), light, -1.3 + k * 0.29, y, -0.51);
    const lamp = put(group, new SphereGeometry(0.055, 12, 8), light, 1.35, y, -0.51);
    lamp.castShadow = false;
  }
  const drawer = paintOf(PALE);
  fixed.push(drawer);
  put(group, box(3.2, 0.12, 2.7, 0.05), drawer, 0, -1.05, 0.75);
  for (const x of [-1.57, 1.57]) put(group, box(0.07, 0.34, 2.7, 0.03), drawer, x, -0.9, 0.75);

  const card = paintOf(STEEL);
  put(group, box(0.75, 0.24, 0.42), card, at.card[0], -0.88, at.card[2]);
  const cable = paintOf(STEEL);
  parts.card = [card, cable];
  wire(group, cable, SERVER_KERNEL, at.card);

  const disk = paintOf(NIGHT);
  const plate = paintOf(PALETTE.white);
  for (const y of [0, 0.17]) put(group, box(0.75, 0.13, 0.6), disk, at.disk[0], -0.92 + y, at.disk[2]);
  put(group, box(0.4, 0.02, 0.3, 0.01), plate, at.disk[0], -0.67, at.disk[2]);
  const diskWire = paintOf(STEEL);
  parts.disk = [disk, plate, diskWire];
  wire(group, diskWire, SERVER_KERNEL, at.disk);

  const container = (id: 'web' | 'app' | 'database', into: Group, origin: Spot) => {
    const crate = paintOf({ web: PALETTE.white, app: '#e8b9c2', database: STEEL }[id]);
    const rib = paintOf(NIGHT);
    const link = paintOf(STEEL);
    const [x, y, z] = [at[id][0] - origin[0], at[id][1] - origin[1], at[id][2] - origin[2]];
    put(into, box(0.88, 0.72, 0.72, 0.06), crate, x, y, z);
    for (const dx of [-0.27, -0.09, 0.09, 0.27]) put(into, box(0.05, 0.5, 0.04, 0.02), rib, x + dx, y, z + 0.37);
    parts[id] = [crate, rib, link];
    wire(group, link, SERVER_KERNEL, [at[id][0], at[id][1] - 0.36, at[id][2]]);
  };
  container('web', group, [0, 0, 0]);
  app.position.set(...at.app);
  container('app', app, at.app);
  container('database', group, [0, 0, 0]);
  group.add(app);

  const body = paintOf(PALETTE.white);
  const face = paintOf(STEEL, 0.3);
  const line = paintOf(STEEL);
  parts.client = [body, face, line];
  const phone = (x: number, y: number, z: number) => {
    const mesh = put(group, box(0.5, 0.92, 0.09, 0.04), body, x, y, z);
    const glass = new Mesh(new BoxGeometry(0.4, 0.74, 0.02), face.material);
    glass.position.z = 0.05;
    mesh.add(glass);
    mesh.rotation.y = 0.35;
    return mesh;
  };
  phone(at.client[0], at.client[1] - 0.2, at.client[2] - 0.1);
  wire(group, line, at.client, at.card);
  for (const [x, y, z] of [[-3.1, -0.6, 0.9], [-2.5, 0.55, 0.7], [-3.2, 1.6, 0.4], [-2.4, 2.4, 0.2], [-3.3, -1.9, 1.4]] as const) crowd.push(phone(x, y, z));
  return { group, app, crowd, parts, fixed };
}
