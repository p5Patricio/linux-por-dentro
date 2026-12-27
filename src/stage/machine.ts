import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group,
  InstancedMesh, LatheGeometry, Line, LineDashedMaterial, Matrix4, Mesh, MeshStandardMaterial, Object3D,
  Quaternion, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, Vector2, Vector3,
} from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { KERNEL_RADIUS, PALETTE, SHELL_RADII } from './derive';
import { buildLaptop, buildServer, buildTux } from './props';
import { SEGMENTS, SHELLS, type Layer, type Segment, type Shell } from './state';

const UP = new Vector3(0, 1, 0);

/** Closed cross-section of a curved wall that starts at the top pole and ends at angle `to`. */
function wallProfile(inner: number, outer: number, to: number, bevel: number, steps = 16): Vector2[] {
  const points: Vector2[] = [];
  const at = (r: number, a: number) => points.push(new Vector2(Math.max(0, Math.sin(a) * r), Math.cos(a) * r));
  const hasRim = to < Math.PI;
  const outerTurn = hasRim ? bevel / outer : 0;
  const innerTurn = hasRim ? bevel / inner : 0;

  for (let i = 0; i <= steps; i++) at(outer, ((to - outerTurn) * i) / steps);
  if (hasRim) {
    // Round the outer edge of the rim, then the inner one.
    for (let i = 1; i <= 4; i++) {
      const t = (i / 4) * (Math.PI / 2);
      at(outer - bevel * (1 - Math.cos(t)), to - outerTurn * (1 - Math.sin(t)));
    }
    for (let i = 0; i <= 4; i++) {
      const t = (i / 4) * (Math.PI / 2);
      at(inner + bevel * (1 - Math.sin(t)), to - innerTurn * (1 - Math.cos(t)));
    }
  }
  for (let i = steps; i >= 0; i--) at(inner, ((to - innerTurn) * i) / steps);
  points.push(points[0]!.clone());
  return points;
}

function revolve(profile: Vector2[], phiStart = 0, phiLength = Math.PI * 2, segments = 72): BufferGeometry {
  const parts: BufferGeometry[] = [new LatheGeometry(profile, segments, phiStart, phiLength)];
  if (phiLength < Math.PI * 2) {
    for (const phi of [phiStart, phiStart + phiLength]) {
      const cap = new ShapeGeometry(new Shape(profile));
      const p = cap.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        p.setXYZ(i, x * Math.sin(phi), p.getY(i), x * Math.cos(phi));
      }
      parts.push(cap);
    }
  }
  const flat = parts.map((g) => {
    const n = g.toNonIndexed();
    n.deleteAttribute('uv');
    return n;
  });
  return toCreasedNormals(mergeGeometries(flat), 0.7);
}

const plastic = (color: string, roughness = 0.42) =>
  new MeshStandardMaterial({ color, roughness, metalness: 0, side: DoubleSide });

/** A painted part. `fixed` parts keep their own colour; the others follow the layer colour. */
export interface Paint { material: MeshStandardMaterial; fixed?: Color; shade: number }

export interface ShellParts { top: Group; bottom: Group; paints: Paint[] }

/** Evenly spread points on the upper half of a sphere. */
function* dome(count: number, minY: number, maxY = 1): Generator<Vector3> {
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = minY + ((maxY - minY) * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    yield new Vector3(Math.cos(i * golden) * r, y, Math.sin(i * golden) * r);
  }
}

function scatter(geometry: BufferGeometry, material: MeshStandardMaterial, points: Vector3[], radius: number, flat: boolean) {
  const mesh = new InstancedMesh(geometry, material, points.length);
  const holder = new Object3D();
  points.forEach((n, i) => {
    holder.position.copy(n).multiplyScalar(radius);
    if (flat) holder.lookAt(n.clone().multiplyScalar(radius * 2));
    else holder.quaternion.setFromUnitVectors(UP, n);
    holder.updateMatrix();
    mesh.setMatrixAt(i, holder.matrix);
  });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** What makes each layer recognisable when it is on its own. */
function details(id: Shell, outer: number): { build: (material: MeshStandardMaterial) => Object3D; paint: Paint }[] {
  const follow = (shade: number): Paint => ({ material: plastic('#fff'), shade });
  const fixed = (color: string): Paint => ({ material: plastic(color), fixed: new Color(color), shade: 1 });
  const spots = (all: Vector3[], every: number, offset: number) => all.filter((_, i) => i % every === offset);

  switch (id) {
    case 'apps': {
      // Windows of different programs.
      const all = [...dome(24, 0.14, 0.97)];
      const tile = new RoundedBoxGeometry(0.62, 0.44, 0.1, 2, 0.045);
      const bar = new RoundedBoxGeometry(0.5, 0.07, 0.05, 1, 0.02);
      bar.translate(0, 0.12, 0.06);
      const tiles = (color: string, offset: number, every: number) => ({
        paint: fixed(color),
        build: (m: MeshStandardMaterial) => scatter(tile, m, spots(all, every, offset), outer, true),
      });
      return [
        tiles('#7fb6cf', 0, 3), tiles('#1d4257', 1, 3), tiles('#d9e4e9', 2, 3),
        { paint: fixed('#ffffff'), build: (m) => scatter(bar, m, spots(all, 3, 1), outer, true) },
        { paint: fixed('#1d4257'), build: (m) => scatter(bar, m, all.filter((_, i) => i % 3 !== 1), outer, true) },
      ];
    }
    case 'bash':
      // Ridges, like the shell of a nut.
      return [{
        paint: follow(0.8),
        build: (m) => {
          const g = new Group();
          for (const a of [0.42, 0.72, 1.02, 1.32]) {
            const ridge = new Mesh(new TorusGeometry(Math.sin(a) * outer, 0.055, 8, 72), m);
            ridge.rotation.x = Math.PI / 2;
            ridge.position.y = Math.cos(a) * outer;
            ridge.castShadow = ridge.receiveShadow = true;
            g.add(ridge);
          }
          return g;
        },
      }];
    case 'coreutils':
      // Many small tools, each on its own.
      return [{
        paint: follow(1.16),
        build: (m) => scatter(new CylinderGeometry(0.085, 0.1, 0.14, 12), m, [...dome(52, 0.1)], outer + 0.02, false),
      }];
    case 'glibc':
      // Connectors: everything above plugs in here.
      return [{
        paint: follow(1.5),
        build: (m) => {
          const rib = new RoundedBoxGeometry(0.13, 0.62, 0.12, 2, 0.04);
          const mesh = new InstancedMesh(rib, m, 20);
          const holder = new Object3D();
          for (let i = 0; i < 20; i++) {
            const phi = (i / 20) * Math.PI * 2;
            const n = new Vector3(Math.sin(phi) * Math.cos(0.42), Math.sin(0.42), Math.cos(phi) * Math.cos(0.42));
            holder.position.copy(n).multiplyScalar(outer);
            holder.lookAt(n.multiplyScalar(outer * 2));
            holder.updateMatrix();
            mesh.setMatrixAt(i, holder.matrix);
          }
          mesh.castShadow = mesh.receiveShadow = true;
          return mesh;
        },
      }];
  }
}

function buildShell(id: Shell): ShellParts {
  const [inner, outer] = SHELL_RADII[id];
  const wall = revolve(wallProfile(inner, outer, Math.PI / 2, 0.045));
  const main: Paint = { material: plastic('#fff'), shade: 1 };
  const extra = details(id, outer);

  const half = () => {
    const g = new Group();
    const body = new Mesh(wall, main.material);
    body.castShadow = body.receiveShadow = true;
    g.add(body, ...extra.map((e) => e.build(e.paint.material)));
    return g;
  };
  const top = half();
  // The bottom is the top turned 180 degrees, so both halves are one same piece.
  const bottom = new Group();
  const turned = half();
  turned.rotation.x = Math.PI;
  bottom.add(turned);
  for (const g of [top, bottom]) g.traverse((o) => { o.userData.layer = id; });
  return { top, bottom, paints: [main, ...extra.map((e) => e.paint)] };
}

function buildToolchain() {
  const paint: Paint = { material: plastic('#fff', 0.36), shade: 1 };
  const group = new Group();
  const outline: Vector2[] = [];
  const [inner, outer, h] = [2.62, 2.86, 0.2];
  for (const [x, y] of [[inner, -h], [outer, -h], [outer + 0.04, -h + 0.05], [outer + 0.04, h - 0.05], [outer, h], [inner, h], [inner, -h]] as const) {
    outline.push(new Vector2(x, y));
  }
  const ring = new Mesh(revolve(outline, 0, Math.PI * 2, 96), paint.material);
  const teeth = 36;
  const tooth = new RoundedBoxGeometry(0.26, h * 2, 0.26, 2, 0.05);
  const cogs = new InstancedMesh(tooth, paint.material, teeth);
  const m = new Matrix4();
  const q = new Quaternion();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    q.setFromAxisAngle(UP, a);
    m.compose(new Vector3(Math.sin(a) * (outer + 0.12), 0, Math.cos(a) * (outer + 0.12)), q, new Vector3(1, 1, 1));
    cogs.setMatrixAt(i, m);
  }
  for (const o of [ring, cogs]) o.castShadow = o.receiveShadow = true;
  group.add(ring, cogs);
  group.traverse((o) => { o.userData.layer = 'toolchain' satisfies Layer; });
  return { group, paints: [paint] };
}

/** A small emblem on the outside of each kernel segment, pointing up (+Y) from the surface. */
function emblem(id: Segment, material: MeshStandardMaterial): Group {
  const g = new Group();
  const add = (geometry: BufferGeometry, x: number, y: number, z: number) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    g.add(mesh);
    return mesh;
  };
  switch (id) {
    case 'processes': // Turns of different length.
      [0.1, 0.2, 0.14].forEach((h, i) => add(new CylinderGeometry(0.05, 0.05, h, 20), (i - 1) * 0.14, h / 2, 0));
      break;
    case 'memory': // Rows of cells.
      for (let x = 0; x < 3; x++) for (let z = 0; z < 2; z++) add(new RoundedBoxGeometry(0.1, 0.07, 0.1, 2, 0.015), (x - 1) * 0.13, 0.035, (z - 0.5) * 0.13);
      break;
    case 'files': // A stack of sheets.
      for (let i = 0; i < 3; i++) add(new RoundedBoxGeometry(0.3 - i * 0.03, 0.035, 0.22, 2, 0.012), i * 0.02, 0.03 + i * 0.055, 0);
      break;
    case 'network': { // Linked nodes.
      const nodes: [number, number][] = [[-0.14, 0.08], [0.14, 0.08], [0, -0.14]];
      nodes.forEach(([x, z], i) => {
        add(new SphereGeometry(0.06, 20, 14), x, 0.06, z);
        const [x2, z2] = nodes[(i + 1) % 3]!;
        const link = add(new CylinderGeometry(0.018, 0.018, Math.hypot(x2 - x, z2 - z), 8), (x + x2) / 2, 0.06, (z + z2) / 2);
        link.quaternion.setFromUnitVectors(UP, new Vector3(x2 - x, 0, z2 - z).normalize());
      });
      break;
    }
    case 'drivers': // A plug.
      add(new RoundedBoxGeometry(0.24, 0.12, 0.14, 2, 0.03), 0, 0.06, 0);
      for (const x of [-0.06, 0.06]) add(new BoxGeometry(0.035, 0.12, 0.05), x, 0.17, 0);
      break;
  }
  return g;
}

export interface SegmentParts { id: Segment; group: Group; emblem: Group; direction: Vector3; paint: Paint }

function buildKernel() {
  const group = new Group();
  const arc = (Math.PI * 2) / SEGMENTS.length;
  const profile = wallProfile(0.3, KERNEL_RADIUS, Math.PI, 0.03, 52);
  const inkPaint: Paint = { material: plastic(PALETTE.ink, 0.5), fixed: new Color(PALETTE.ink), shade: 1 };

  const segments = SEGMENTS.map((id, i): SegmentParts => {
    const start = i * arc;
    const mid = start + arc / 2;
    const direction = new Vector3(Math.sin(mid), 0, Math.cos(mid));
    const paint: Paint = { material: plastic(PALETTE.linux, 0.3), shade: 1 };
    const g = new Group();
    const body = new Mesh(revolve(profile, start + 0.012, arc - 0.024, 28), paint.material);
    body.castShadow = body.receiveShadow = true;
    const sign = emblem(id, inkPaint.material);
    const normal = direction.clone().multiplyScalar(Math.cos(0.62)).setY(Math.sin(0.62)).normalize();
    sign.position.copy(normal).multiplyScalar(KERNEL_RADIUS - 0.015);
    sign.quaternion.setFromUnitVectors(UP, normal);
    g.add(body, sign);
    g.traverse((o) => { o.userData.layer = 'kernel' satisfies Layer; o.userData.segment = id; });
    group.add(g);
    return { id, group: g, emblem: sign, direction, paint };
  });

  // The hardware the kernel wraps.
  const chip = new Group();
  chip.add(new Mesh(new RoundedBoxGeometry(0.34, 0.1, 0.34, 3, 0.02), inkPaint.material));
  const pins = new InstancedMesh(new BoxGeometry(0.022, 0.022, 0.08), plastic('#dfe7ea', 0.25), 20);
  const holder = new Object3D();
  for (let i = 0; i < 20; i++) {
    const side = Math.floor(i / 5) * (Math.PI / 2);
    const along = ((i % 5) - 2) * 0.062;
    holder.position.set(Math.sin(side) * 0.2 + Math.cos(side) * along, 0, Math.cos(side) * 0.2 - Math.sin(side) * along);
    holder.rotation.y = side;
    holder.updateMatrix();
    pins.setMatrixAt(i, holder.matrix);
  }
  chip.add(pins);
  chip.traverse((o) => { o.userData.layer = 'kernel' satisfies Layer; });
  group.add(chip);
  return { group, segments, inkPaint };
}

/** Dashed outline of the system that still has to be built. */
function buildGhost() {
  const material = new LineDashedMaterial({ color: PALETTE.ink, dashSize: 0.12, gapSize: 0.09, transparent: true });
  const group = new Group();
  const circle = (radius: number, place: (line: Line) => void) => {
    const positions: number[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      positions.push(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(positions, 3));
    const line = new Line(g, material);
    line.computeLineDistances();
    place(line);
    group.add(line);
  };
  const outlines = {} as Record<Shell | 'kernel', Line[]>;
  for (const id of [...SHELLS, 'kernel'] as const) {
    const r = id === 'kernel' ? KERNEL_RADIUS : SHELL_RADII[id][1];
    const first = group.children.length;
    circle(r, () => {});
    circle(r, (l) => { l.rotation.x = Math.PI / 2; });
    circle(r, (l) => { l.rotation.z = Math.PI / 2; });
    outlines[id] = group.children.slice(first) as Line[];
  }
  return { group, material, outlines };
}

export function buildMachine() {
  const root = new Group();
  const shells = Object.fromEntries(SHELLS.map((s) => [s, buildShell(s)])) as Record<Shell, ShellParts>;
  for (const s of SHELLS) root.add(shells[s].top, shells[s].bottom);
  const toolchain = buildToolchain();
  const kernel = buildKernel();
  const ghost = buildGhost();
  root.add(toolchain.group, kernel.group, ghost.group);

  const signal = new Mesh(
    new SphereGeometry(0.13, 28, 20),
    new MeshStandardMaterial({ color: '#fff', emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.4 }),
  );
  root.add(signal);

  const reference = new Mesh(new SphereGeometry(1, 40, 28), plastic(PALETTE.linux, 0.3));
  const tux = buildTux();
  const laptop = buildLaptop();
  const server = buildServer();
  root.add(tux.group, laptop.group, server.group);
  return { root, shells, toolchain, kernel, ghost, signal, reference, tux, laptop, server };
}
