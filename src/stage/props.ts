import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh,
  LatheGeometry, Mesh, Object3D, PlaneGeometry, Shape, SphereGeometry, TubeGeometry,
  Vector2, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LAPTOP_AT, LAPTOP_KERNEL, LID_HINGE, SERVER_AT, SERVER_KERNEL, type Spot } from './derive';
import { FINISH, own, seeded, texture, type Paint } from './materials';
import { board, desktop, KEY_ROWS, label, legends, page, phone as phonePage, rackFront, stencil } from './screens';
import type { LaptopPart, ServerNode } from './state';

const UP = new Vector3(0, 1, 0);

function put(group: Object3D, geometry: BufferGeometry, paint: Paint, x: number, y: number, z: number): Mesh {
  const mesh = new Mesh(geometry, paint.material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
const block = (w: number, h: number, d: number, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, h / 2.1, w / 2.1, d / 2.1));

/** Many copies of one shape. */
function many(group: Object3D, geometry: BufferGeometry, paint: Paint, spots: Spot[], turn?: (o: Object3D, i: number) => void) {
  const mesh = new InstancedMesh(geometry, paint.material, spots.length);
  const holder = new Object3D();
  spots.forEach((at, i) => {
    holder.position.set(...at);
    holder.rotation.set(0, 0, 0);
    holder.scale.setScalar(1);
    turn?.(holder, i);
    holder.updateMatrix();
    mesh.setMatrixAt(i, holder.matrix);
  });
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

/** Plate with round corners and a machined edge, lying flat and centred on its origin. */
function plate(w: number, d: number, h: number, corner: number, edge = 0.018): BufferGeometry {
  const [x, y] = [w / 2 - edge, d / 2 - edge];
  const r = corner;
  const s = new Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new ExtrudeGeometry(s, { depth: h - edge * 2, bevelSize: edge, bevelThickness: edge, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -h / 2 + edge);
  g.rotateX(-Math.PI / 2);
  return g;
}

/** Something flat and printed, facing up. */
function sheet(group: Object3D, w: number, d: number, paint: Paint, x: number, y: number, z: number) {
  const mesh = put(group, new PlaneGeometry(w, d), paint, x, y, z);
  mesh.rotation.x = -Math.PI / 2;
  mesh.castShadow = false;
  return mesh;
}

/** A braided cable that hangs a little between two spots. */
function wire(group: Object3D, paint: Paint, from: Spot, to: Spot, sag = 0.1, thick = 0.026) {
  const a = new Vector3(...from);
  const b = new Vector3(...to);
  const middle = a.clone().lerp(b, 0.5);
  middle.y -= sag * a.distanceTo(b);
  const mesh = put(group, new TubeGeometry(new CatmullRomCurve3([a, middle, b]), 28, thick, 10), paint, 0, 0, 0);
  // Plug at the far end.
  const plug = put(group, new CylinderGeometry(thick * 1.9, thick * 1.9, 0.12, 16), paint, ...to);
  plug.quaternion.setFromUnitVectors(UP, b.clone().sub(middle).normalize());
  return mesh;
}
const cable = () => own(FINISH.enamel('#8fa7b5'));

/**
 * After Larry Ewing's penguin. Stands on its origin and looks towards +Z.
 * Body and head are one turned surface, and the white front is painted on it.
 */
export function buildTux() {
  const group = new Group();
  const coat = own(FINISH.matte('#ffffff'));
  coat.material.vertexColors = true;
  coat.material.sheen = 1;
  coat.material.sheenRoughness = 0.45;
  coat.material.sheenColor = new Color('#8fb0c4');
  coat.material.roughness = 0.62;
  const wing = own(FINISH.matte('#12181d'));
  Object.assign(wing.material, { sheen: 1, sheenRoughness: 0.45, sheenColor: new Color('#8fb0c4'), roughness: 0.62 });
  const beak = own(FINISH.ceramic('#f0910f'));
  beak.material.clearcoat = 0.5;
  beak.material.clearcoatRoughness = 0.3;
  const eye = own(FINISH.ceramic('#f6f8f9'));
  const pupil = own(FINISH.glass('#07090b'));

  const outline: [number, number][] = [
    [0, 0.03], [0.26, 0.04], [0.43, 0.13], [0.53, 0.32], [0.55, 0.52], [0.51, 0.74], [0.43, 0.93], [0.35, 1.07],
    [0.312, 1.18], [0.318, 1.3], [0.335, 1.42], [0.315, 1.55], [0.25, 1.67], [0.14, 1.745], [0, 1.765],
  ];
  const smooth = new CatmullRomCurve3(outline.map(([x, y]) => new Vector3(x, y, 0)), false, 'centripetal').getPoints(150);
  const body = new LatheGeometry(smooth.map((p) => new Vector2(Math.max(0, p.x), p.y)), 160);
  body.scale(1, 1, 0.9);
  const place = body.getAttribute('position');
  const colors = new Float32Array(place.count * 3);
  const black = new Color('#12181d');
  const white = new Color('#eef1f0');
  const tone = new Color();
  const soft = (v: number, from: number, to: number) => {
    const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
    return t * t * (3 - 2 * t);
  };
  for (let i = 0; i < place.count; i++) {
    const [x, y, z] = [place.getX(i), place.getY(i), place.getZ(i)];
    // Belly, and two cheeks that meet under the beak.
    const belly = Math.hypot(x / 0.4, (y - 0.56) / 0.52);
    const cheek = Math.hypot((Math.abs(x) - 0.12) / 0.135, (y - 1.34) / 0.2);
    const front = z > 0 ? Math.max(1 - soft(belly, 0.95, 1.02), 1 - soft(cheek, 0.93, 1.03)) : 0;
    tone.copy(black).lerp(white, front);
    colors.set([tone.r, tone.g, tone.b], i * 3);
  }
  body.setAttribute('color', new BufferAttribute(colors, 3));
  put(group, body, coat, 0, 0, 0);

  const ball = new SphereGeometry(1, 48, 32);
  const blob = (paint: Paint, at: Spot, size: Spot, tilt: Spot = [0, 0, 0]) => {
    const mesh = put(group, ball, paint, ...at);
    mesh.scale.set(...size);
    mesh.rotation.set(...tilt);
    return mesh;
  };
  for (const s of [-1, 1]) {
    blob(wing, [s * 0.555, 0.72, 0.02], [0.075, 0.44, 0.19], [0.08, 0, s * 0.27]);
    blob(eye, [s * 0.108, 1.475, 0.268], [0.09, 0.125, 0.062], [-0.2, s * 0.16, 0]);
    blob(pupil, [s * 0.088, 1.468, 0.318], [0.046, 0.06, 0.02], [-0.2, s * 0.1, 0]);
    blob(eye, [s * 0.088 - 0.016, 1.494, 0.335], [0.013, 0.016, 0.006]);
    // Feet: a heel and three webbed toes.
    for (const k of [-1, 0, 1]) blob(beak, [s * 0.25 + k * 0.095, 0.055, 0.38 - Math.abs(k) * 0.04], [0.072, 0.05, 0.2], [0, k * 0.36, 0]);
    blob(beak, [s * 0.25, 0.06, 0.24], [0.15, 0.058, 0.2]);
  }
  blob(beak, [0, 1.315, 0.34], [0.135, 0.048, 0.165], [0.16, 0, 0]);
  blob(beak, [0, 1.262, 0.315], [0.1, 0.034, 0.13], [0.3, 0, 0]);
  return { group };
}

/** An opened laptop: screen, keyboard, and under them the parts Linux drives. */
export function buildLaptop() {
  const group = new Group();
  const lid = new Group();
  const parts = {} as Record<Exclude<LaptopPart, 'kernel'>, Paint[]>;
  const add = (id: keyof typeof parts, ...paints: Paint[]) => {
    const link = cable();
    parts[id] = [...paints, link];
    return link;
  };
  const at = LAPTOP_AT;
  const fixed: Paint[] = [];
  const keep = (p: Paint) => (fixed.push(p), p);

  const metal = keep(own(FINISH.aluminium('#aeb6bc')));
  const steel = keep(own(FINISH.steel()));
  put(group, plate(4.5, 3, 0.13, 0.2), metal, 0, -1.31, 0);
  put(group, plate(4.3, 2.8, 0.02, 0.14, 0.004), keep(own(FINISH.matte('#1a2026'))), 0, -1.243, 0);
  const corners: Spot[] = [[-2.08, -1.2, -1.32], [2.08, -1.2, -1.32], [-2.08, -1.2, 1.32], [2.08, -1.2, 1.32]];
  many(group, new CylinderGeometry(0.06, 0.06, 0.06, 20), steel, corners);
  const pcb = keep(own(FINISH.print(texture(1024, 448, board), 0.42)));
  put(group, block(4, 0.05, 1.72, 0.01), keep(own(FINISH.matte('#0b222b'))), 0, -1.2, -0.46);
  sheet(group, 3.98, 1.7, pcb, 0, -1.1735, -0.46);
  // Small parts soldered around the board.
  const random = seeded(77);
  const loose: Spot[] = [];
  while (loose.length < 90) {
    const [x, z] = [(random() - 0.5) * 3.8, -1.25 + random() * 1.58];
    if (Math.abs(x) < 0.62 || (Math.abs(x) > 0.7 && Math.abs(x) < 2.02 && z > -0.75)) continue;
    loose.push([x, -1.155, z]);
  }
  many(group, block(0.05, 0.035, 0.03, 0.005), keep(own(FINISH.enamel('#a98d63'))), loose, (o, i) => { o.rotation.y = (i % 2) * (Math.PI / 2); });

  // Processor under its heat spreader, with a copper pipe to the fan.
  const under = own(FINISH.enamel('#1d5b3f'));
  const spreader = own(FINISH.aluminium('#d3d8dc'));
  const etched = own(FINISH.print(texture(256, 256, (c, w, h) => {
    c.fillStyle = '#b9c0c5';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#4a545b';
    c.font = '600 44px system-ui, sans-serif';
    c.fillText('CPU', 28, 72);
    c.font = '500 24px system-ui, sans-serif';
    ['8 cores', '3.4 GHz'].forEach((t, i) => c.fillText(t, 28, 120 + i * 34));
  }), 0.35));
  const copper = own(FINISH.steel('#d08a5a'));
  put(group, block(0.84, 0.06, 0.78, 0.01), under, at.cpu[0], -1.145, at.cpu[2]);
  put(group, block(0.6, 0.08, 0.56, 0.02), spreader, at.cpu[0], -1.08, at.cpu[2]);
  sheet(group, 0.52, 0.48, etched, at.cpu[0], -1.038, at.cpu[2]);
  for (const x of [-0.17, 0.17]) {
    const pipe = new TubeGeometry(new CatmullRomCurve3([new Vector3(x, -1.09, -0.18), new Vector3(x, -1.09, -0.36), new Vector3(x * 1.6, -1.09, -0.62)]), 20, 0.04, 12);
    put(group, pipe, copper, 0, 0, 0);
  }
  const fan = keep(own(FINISH.matte('#0f1418')));
  put(group, new CylinderGeometry(0.4, 0.4, 0.1, 48), fan, 0, -1.12, -0.9);
  put(group, new CylinderGeometry(0.1, 0.1, 0.04, 32), steel, 0, -1.055, -0.9);
  const blades: Spot[] = Array.from({ length: 19 }, (_, i) => {
    const a = (i / 19) * Math.PI * 2;
    return [Math.sin(a) * 0.235, -1.06, -0.9 + Math.cos(a) * 0.235];
  });
  many(group, block(0.012, 0.03, 0.25, 0.004), keep(own(FINISH.enamel('#4b565e'))), blades, (o, i) => { o.rotation.y = (i / 19) * Math.PI * 2 + 0.45; });
  wire(group, add('cpu', under, spreader, etched, copper), LAPTOP_KERNEL, at.cpu, 0);

  // Two memory modules in their sockets.
  const stick = own(FINISH.enamel('#17543c'));
  const cells = own(FINISH.matte('#15191c'));
  const gold = own(FINISH.steel('#dcae58'));
  for (const z of [-0.26, 0.16]) {
    const [x, mz] = [at.memory[0], at.memory[2] + z];
    put(group, block(1.24, 0.035, 0.36, 0.008), stick, x, -1.12, mz);
    many(group, block(0.2, 0.05, 0.24, 0.01), cells, [-0.47, -0.235, 0, 0.235, 0.47].map((dx): Spot => [x + dx, -1.085, mz - 0.02]));
    many(group, block(0.018, 0.008, 0.05, 0.002), gold, Array.from({ length: 36 }, (_, i): Spot => [x - 0.6 + i * 0.0343, -1.1, mz + 0.15]));
  }
  wire(group, add('memory', stick, cells, gold), LAPTOP_KERNEL, at.memory, 0.06);

  const drive = own(FINISH.enamel('#12303c'));
  const chips = own(FINISH.matte('#15191c'));
  const sticker = own(FINISH.print(texture(512, 192, label('NVMe SSD', ['1 TB', 'PCIe 4.0 x4']))));
  put(group, block(1.24, 0.035, 0.42, 0.008), drive, at.disk[0], -1.12, at.disk[2]);
  many(group, block(0.34, 0.05, 0.32, 0.01), chips, [-0.38, 0.02, 0.42].map((dx): Spot => [at.disk[0] + dx, -1.085, at.disk[2]]));
  sheet(group, 0.82, 0.3, sticker, at.disk[0] - 0.17, -1.056, at.disk[2]);
  wire(group, add('disk', drive, chips, sticker), LAPTOP_KERNEL, at.disk, 0.06);

  const radio = own(FINISH.enamel('#1d5b3f'));
  const shield = own(FINISH.aluminium('#cfd5d9'));
  const aerial = own(FINISH.matte('#0d1114'));
  put(group, block(0.56, 0.035, 0.42, 0.008), radio, at.wifi[0], -1.12, at.wifi[2]);
  put(group, block(0.4, 0.06, 0.3, 0.015), shield, at.wifi[0] + 0.04, -1.08, at.wifi[2]);
  for (const z of [-0.09, 0.07]) {
    const lead = new CatmullRomCurve3([
      new Vector3(at.wifi[0] - 0.14, -1.05, at.wifi[2] + z), new Vector3(at.wifi[0] - 0.4, -0.98, at.wifi[2] + z * 2),
      new Vector3(-2.06, -1.12, at.wifi[2] + z * 3 + 0.25), new Vector3(-2.06, -1.17, 0.35 + z),
    ]);
    put(group, new TubeGeometry(lead, 40, 0.017, 8), aerial, 0, 0, 0);
    put(group, new CylinderGeometry(0.032, 0.032, 0.04, 16), shield, at.wifi[0] - 0.14, -1.055, at.wifi[2] + z);
  }
  wire(group, add('wifi', radio, shield, aerial), LAPTOP_KERNEL, at.wifi, 0.06);

  const cell = own(FINISH.matte('#23292e'));
  const mark = own(FINISH.print(texture(512, 256, label('Li-ion', ['11.4 V', '57 Wh'], '#1b2125', '#c7d0d6')), 0.7));
  for (const x of [-1.33, 0, 1.33]) {
    put(group, block(1.27, 0.12, 0.8, 0.05), cell, x, -1.17, 0.94);
    sheet(group, 0.98, 0.5, mark, x, -1.108, 0.94);
  }
  wire(group, add('battery', cell, mark), LAPTOP_KERNEL, at.battery, 0.04);

  // Keyboard deck.
  const y = LID_HINGE[1];
  const deck = own(FINISH.aluminium('#b9c0c6'));
  const well = own(FINISH.matte('#0c1013'));
  const keys = own(FINISH.matte('#1a2025'));
  const touch = own(FINISH.aluminium('#a3abb1'));
  put(group, plate(4.5, 3, 0.12, 0.2), deck, 0, y - 0.05, 0);
  const unit = 0.272;
  const [left, back] = [-7.5 * unit, -1.13];
  put(group, plate(15 * unit + 0.08, 6 * unit + 0.08, 0.02, 0.05, 0.004), well, 0, y + 0.004, back + 3 * unit);
  const caps: { spot: Spot; wide: number }[] = [];
  KEY_ROWS.forEach((row, r) => {
    let x = left;
    for (const [, width] of row) {
      caps.push({ spot: [x + (width * unit) / 2, y + 0.036, back + (r + 0.5) * unit], wide: width });
      x += width * unit;
    }
  });
  many(group, block(unit - 0.034, 0.05, unit - 0.034, 0.02), keys, caps.map((k) => k.spot), (o, i) => {
    o.scale.x = (caps[i]!.wide * unit - 0.034) / (unit - 0.034);
  });
  const print = own(FINISH.matte('#ffffff'), 0.55);
  Object.assign(print.material, { map: texture(2048, 819, legends), transparent: true, emissive: new Color('#ffffff'), depthWrite: false });
  print.material.emissiveMap = print.material.map;
  sheet(group, 15 * unit, 6 * unit, print, 0, y + 0.063, back + 3 * unit);
  put(group, plate(1.42, 0.82, 0.02, 0.06, 0.006), touch, 0, y + 0.004, 0.98);
  wire(group, add('keyboard', deck, well, keys, touch, print), LAPTOP_KERNEL, [0, y - 0.12, 0], 0);

  // Lid: thin aluminium back, glass front.
  lid.position.set(...LID_HINGE);
  const upright = (w: number, h: number, d: number, r: number, edge?: number) => plate(w, h, d, r, edge).rotateX(Math.PI / 2);
  const frame = own(FINISH.aluminium('#b9c0c6'));
  const glass = own(FINISH.glass());
  const shown = own(FINISH.screen(texture(1400, 860, desktop)), 0.95);
  put(lid, upright(4.5, 2.9, 0.07, 0.18), frame, 0, 1.47, 0);
  put(lid, upright(4.42, 2.82, 0.02, 0.15, 0.004), glass, 0, 1.47, 0.034);
  put(lid, new PlaneGeometry(4.2, 2.58), shown, 0, 1.49, 0.046).castShadow = false;
  put(lid, new SphereGeometry(0.022, 16, 12), glass, 0, 2.83, 0.036);
  const hinge = put(lid, new CylinderGeometry(0.06, 0.06, 3.6, 24), keep(own(FINISH.matte('#1d2328'))), 0, 0, 0);
  hinge.rotation.z = Math.PI / 2;
  parts.screen = [frame, glass, shown];
  const notes = own(FINISH.screen(texture(760, 560, page)), 0.95);
  put(lid, new PlaneGeometry(1.96, 1.45), notes, -0.86, 1.52, 0.075).castShadow = false;
  parts.program = [notes];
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
  const fixed: Paint[] = [];
  const keep = (p: Paint) => (fixed.push(p), p);

  const cage = keep(own(FINISH.enamel('#39444c')));
  const rail = keep(own(FINISH.steel('#98a3ab')));
  const steel = keep(own(FINISH.steel()));
  for (const x of [-1.7, 1.7]) {
    for (const z of [-2.5, -0.48]) put(group, block(0.13, 5.1, 0.13, 0.015), cage, x, 0.15, z);
    put(group, block(0.06, 5, 0.03, 0.005), rail, x * 0.985, 0.15, -0.4);
    many(group, block(0.03, 0.05, 0.012, 0.002), cage, Array.from({ length: 40 }, (_, i): Spot => [x * 0.985, -2.3 + i * 0.125, -0.383]));
  }
  for (const y of [-2.42, 2.72]) put(group, block(3.56, 0.13, 2.18, 0.02), cage, 0, y, -1.5);
  many(group, new CylinderGeometry(0.09, 0.11, 0.14, 20), keep(own(FINISH.matte('#0c0f11'))), [[-1.6, -2.55, -2.4], [1.6, -2.55, -2.4], [-1.6, -2.55, -0.6], [1.6, -2.55, -0.6]]);

  const chassis = keep(own(FINISH.enamel('#3a454d')));
  const fronts = (['disks', 'switch'] as const).map((kind) => {
    const front = keep(own(FINISH.print(texture(2048, 128, rackFront(kind, false)), 0.5), 2.6));
    front.material.metalness = 0.3;
    front.material.emissive = new Color('#ffffff');
    front.material.emissiveMap = texture(2048, 128, rackFront(kind, true));
    return front;
  });
  const levels: number[] = [];
  for (let i = 0; i < 13; i++) {
    const y = -2.14 + i * 0.37;
    if (i === 3 || i === 4) continue; // This one is pulled out.
    levels.push(y);
    put(group, block(3.2, 0.33, 1.95, 0.012), chassis, 0, y, -1.5);
    const face = put(group, new PlaneGeometry(3.18, 0.31), fronts[i === 11 ? 1 : 0]!, 0, y, -0.52);
    face.castShadow = false;
  }
  // Handles on both sides of each unit.
  many(group, block(0.05, 0.22, 0.07, 0.02), rail, levels.flatMap((y): Spot[] => [[-1.57, y, -0.49], [1.57, y, -0.49]]));
  // Patch cables leave the switch and drop down the side.
  const patch = ['#3f86ab', '#d7dee2', '#c22443', '#3f86ab', '#d7dee2'].map((tone) => keep(own(FINISH.enamel(tone))));
  patch.forEach((paint, i) => {
    const x = -1.1 + i * 0.36;
    const path = new CatmullRomCurve3([
      new Vector3(x, 1.92, -0.5), new Vector3(x + 0.03, 1.86, -0.3), new Vector3(x + 0.5, 1.62 - i * 0.02, -0.24),
      new Vector3(1.45, 1.4 - i * 0.03, -0.26), new Vector3(1.6 + i * 0.012, 0.9, -0.3), new Vector3(1.6 + i * 0.012, -0.6, -0.32), new Vector3(1.58, -2, -0.36),
    ]);
    put(group, new TubeGeometry(path, 90, 0.022, 8), paint, 0, 0, 0);
  });

  // The open unit.
  const drawer = keep(own(FINISH.aluminium('#9aa3aa')));
  put(group, block(3.2, 0.05, 2.75, 0.01), drawer, 0, -1.09, 0.75);
  for (const x of [-1.585, 1.585]) put(group, block(0.03, 0.36, 2.75, 0.008), drawer, x, -0.92, 0.75);
  put(group, block(3.2, 0.36, 0.04, 0.01), chassis, 0, -0.92, 2.12);
  put(group, new PlaneGeometry(3.16, 0.33), fronts[0]!, 0, -0.92, 2.142).castShadow = false;
  put(group, block(2.9, 0.03, 2.3, 0.005), keep(own(FINISH.matte('#0b222b'))), 0, -1.05, 0.78);
  sheet(group, 2.88, 2.28, keep(own(FINISH.print(texture(1024, 448, board), 0.42))), 0, -1.033, 0.78);
  // Heat sinks and memory at the back of the board.
  for (const x of [-0.75, 0.75]) many(group, block(0.6, 0.24, 0.014, 0.003), steel, Array.from({ length: 16 }, (_, i): Spot => [x, -0.9, -0.3 + i * 0.036]));
  many(group, block(0.022, 0.22, 0.75, 0.004), keep(own(FINISH.enamel('#17543c'))), [-0.24, -0.14, -0.04, 0.06, 0.16, 0.26].map((x): Spot => [x, -0.92, -0.1]));

  const card = own(FINISH.enamel('#1d5b3f'));
  const jack = own(FINISH.aluminium('#cfd5d9'));
  const cord = cable();
  put(group, block(0.8, 0.04, 0.5, 0.008), card, at.card[0], -1.0, at.card[2]);
  many(group, block(0.24, 0.2, 0.3, 0.012), jack, [-0.26, 0, 0.26].map((dx): Spot => [at.card[0] + dx, -0.89, at.card[2] + 0.08]));
  parts.card = [card, jack, cord];
  wire(group, cord, SERVER_KERNEL, [at.card[0], -0.8, at.card[2]], 0.02);

  const disk = own(FINISH.aluminium('#737d85'));
  const tag = own(FINISH.print(texture(512, 384, label('SSD', ['3.84 TB', 'SAS 12 Gb/s']))));
  const diskWire = cable();
  for (const y of [-0.95, -0.8]) put(group, block(0.76, 0.12, 0.6, 0.02), disk, at.disk[0], y, at.disk[2]);
  sheet(group, 0.6, 0.45, tag, at.disk[0], -0.738, at.disk[2]);
  parts.disk = [disk, tag, diskWire];
  wire(group, diskWire, SERVER_KERNEL, [at.disk[0], -0.72, at.disk[2]], 0.02);

  // Freight containers: corrugated walls, corner castings, doors with locking bars.
  const size = { w: 0.92, h: 0.72, d: 0.86 };
  const container = (id: 'web' | 'app' | 'database', tone: string, ink: string, name: string, into: Group, origin: Spot) => {
    const shell = own(FINISH.enamel(tone));
    const iron = own(FINISH.steel('#a9b3ba'));
    const text = own(FINISH.enamel('#ffffff'));
    Object.assign(text.material, { map: texture(256, 96, stencil(name, ink)), transparent: true, depthWrite: false });
    const link = cable();
    const [x, y, z] = [at[id][0] - origin[0], at[id][1] - origin[1], at[id][2] - origin[2]];
    const { w, h, d } = size;
    const box = new Group();
    box.position.set(x, y, z);
    into.add(box);
    put(box, block(w - 0.06, h - 0.04, d - 0.06, 0.005), shell, 0, 0, 0);
    // Ribs along the sides and the roof.
    const ribs: Spot[] = [];
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) ribs.push([s * (w / 2 - 0.03), 0, -d / 2 + 0.1 + i * 0.0825]);
    many(box, block(0.032, h - 0.12, 0.045, 0.012), shell, ribs);
    many(box, block(w - 0.12, 0.024, 0.045, 0.01), shell, Array.from({ length: 9 }, (_, i): Spot => [0, h / 2 - 0.016, -d / 2 + 0.1 + i * 0.0825]));
    // Frame.
    for (const s of [-1, 1]) for (const f of [-1, 1]) {
      put(box, block(0.055, h, 0.055, 0.006), shell, s * (w / 2 - 0.0275), 0, f * (d / 2 - 0.0275));
      put(box, block(w, 0.05, 0.055, 0.006), shell, 0, s * (h / 2 - 0.025), f * (d / 2 - 0.0275));
      put(box, block(0.055, 0.05, d, 0.006), shell, s * (w / 2 - 0.0275), f * (h / 2 - 0.025), 0);
    }
    const casts: Spot[] = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const e of [-1, 1]) casts.push([a * (w / 2 - 0.035), b * (h / 2 - 0.03), e * (d / 2 - 0.035)]);
    many(box, block(0.085, 0.075, 0.085, 0.01), iron, casts);
    // Doors.
    const front = d / 2 - 0.022;
    put(box, block(0.012, h - 0.12, 0.02, 0.003), iron, 0, 0, front);
    many(box, new CylinderGeometry(0.011, 0.011, h - 0.1, 10), iron, [-0.3, -0.1, 0.1, 0.3].map((dx): Spot => [dx, 0, front + 0.025]));
    many(box, block(0.09, 0.016, 0.02, 0.004), iron, [-0.27, -0.13, 0.13, 0.27].map((dx): Spot => [dx, -0.09, front + 0.035]));
    const sign = put(box, new PlaneGeometry(0.66, 0.25), text, 0, 0.13, front + 0.042);
    sign.castShadow = false;
    parts[id] = [shell, iron, text, link];
    wire(group, link, SERVER_KERNEL, [at[id][0], at[id][1] - h / 2, at[id][2]], 0);
  };
  container('web', '#dfe5e8', '#17242d', 'WEB', group, [0, 0, 0]);
  app.position.set(...at.app);
  container('app', '#2f7394', '#f3f6f7', 'APP', app, at.app);
  container('database', '#33424d', '#f3f6f7', 'DB', group, [0, 0, 0]);
  group.add(app);

  const body = own(FINISH.aluminium('#4c565e'));
  const rim = own(FINISH.glass());
  const face = own(FINISH.screen(texture(320, 640, phonePage)), 0.95);
  const line = cable();
  parts.client = [body, rim, face, line];
  const handset = plate(0.5, 1, 0.07, 0.08, 0.016).rotateX(Math.PI / 2);
  const cover = plate(0.48, 0.98, 0.012, 0.075, 0.003).rotateX(Math.PI / 2);
  const phone = (x: number, y: number, z: number) => {
    const mesh = put(group, handset, body, x, y, z);
    put(mesh, cover, rim, 0, 0, 0.033);
    put(mesh, new PlaneGeometry(0.435, 0.9), face, 0, 0, 0.041).castShadow = false;
    mesh.rotation.y = 0.35;
    return mesh;
  };
  phone(at.client[0], at.client[1] - 0.2, at.client[2] - 0.1);
  wire(group, line, [at.client[0] + 0.1, at.client[1] - 0.2, at.client[2] - 0.12], [at.card[0], -0.86, at.card[2] + 0.2], 0.03);
  for (const [x, y, z] of [[-3.1, -0.6, 0.9], [-2.5, 0.55, 0.7], [-3.2, 1.6, 0.4], [-2.4, 2.4, 0.2], [-3.3, -1.9, 1.4]] as const) crowd.push(phone(x, y, z));
  return { group, app, crowd, parts, fixed };
}
