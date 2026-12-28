import {
  BoxGeometry, BufferGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group,
  InstancedMesh, LatheGeometry, Line, LineDashedMaterial, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Object3D,
  Path, PlaneGeometry, Shape, ShapeGeometry, SphereGeometry, Sprite, SpriteMaterial, Vector2, Vector3,
} from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { KERNEL_RADIUS, PALETTE, SHELL_RADII } from './derive';
import { FINISH, own, texture, type Paint } from './materials';
import { buildTux } from './props';
import { APP_SCREENS } from './screens';
import { SEGMENTS, SHELLS, type Layer, type Segment, type Shell } from './state';

export type { Paint };

const UP = new Vector3(0, 1, 0);

/** Closed cross-section of a curved wall that starts at the top pole and ends at angle `to`. */
function wallProfile(
  inner: number, outer: number, to: number, bevel: number, steps = 16,
  /** Channels cut around the outside: angle from the pole, half width and depth. */
  grooves: [at: number, half: number, depth: number][] = [],
): Vector2[] {
  const points: Vector2[] = [];
  const at = (r: number, a: number) => points.push(new Vector2(Math.max(0, Math.sin(a) * r), Math.cos(a) * r));
  const hasRim = to < Math.PI;
  const outerTurn = hasRim ? bevel / outer : 0;
  const innerTurn = hasRim ? bevel / inner : 0;

  const outside: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const a = ((to - outerTurn) * i) / steps;
    if (!grooves.some(([g, half]) => Math.abs(a - g) <= half * 1.15)) outside.push([outer, a]);
  }
  for (const [g, half, depth] of grooves) {
    outside.push([outer, g - half], [outer - depth, g - half * 0.72], [outer - depth, g + half * 0.72], [outer, g + half]);
  }
  for (const [r, a] of outside.sort((p, q) => p[1] - q[1])) at(r, a);
  if (hasRim) {
    // Round the outer edge of the rim, then the inner one.
    for (let i = 1; i <= 4; i++) {
      const t = (i / 4) * (Math.PI / 2);
      at(outer - bevel * (1 - Math.cos(t)), to - outerTurn * (1 - Math.sin(t)));
    }
    // A channel for the seal runs along the middle of the rim.
    if (to === Math.PI / 2) {
      const mid = (inner + outer) / 2;
      for (const [r, y] of [[mid + 0.055, 0], [mid + 0.05, 0.05], [mid - 0.05, 0.05], [mid - 0.055, 0]] as const) points.push(new Vector2(r, y));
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

function revolve(profile: Vector2[], phiStart = 0, phiLength = Math.PI * 2, segments = 96): BufferGeometry {
  const body = new LatheGeometry(profile, segments, phiStart, phiLength);
  // Longitude and latitude, so a drawing wraps around the whole sphere even when it is cut in pieces.
  const place = body.getAttribute('position');
  const uv = body.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    const [x, y, z] = [place.getX(i), place.getY(i), place.getZ(i)];
    uv.setXY(i, (phiStart + uv.getX(i) * phiLength) / (Math.PI * 2), 1 - Math.acos(y / Math.hypot(x, y, z)) / Math.PI);
  }
  const parts: BufferGeometry[] = [body];
  if (phiLength < Math.PI * 2) {
    for (const phi of [phiStart, phiStart + phiLength]) {
      const cap = new ShapeGeometry(new Shape(profile));
      const p = cap.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        p.setXYZ(i, x * Math.sin(phi), p.getY(i), x * Math.cos(phi));
        cap.getAttribute('uv').setXY(i, x * 0.42, 0.5 + p.getY(i) * 0.45);
      }
      parts.push(cap);
    }
  }
  return toCreasedNormals(mergeGeometries(parts.map((g) => g.toNonIndexed())), 0.5);
}

/** Walls that are cut open show both faces. */
function open(material: MeshPhysicalMaterial): MeshPhysicalMaterial {
  material.side = DoubleSide;
  return material;
}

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

function scatter(geometry: BufferGeometry, material: MeshPhysicalMaterial, points: Vector3[], radius: number, flat: boolean, turned = false) {
  const mesh = new InstancedMesh(geometry, material, points.length);
  const holder = new Object3D();
  points.forEach((n, i) => {
    holder.position.copy(n).multiplyScalar(radius);
    if (flat) {
      holder.lookAt(n.clone().multiplyScalar(radius * 2));
      if (turned) holder.rotateZ(Math.PI);
    }
    else holder.quaternion.setFromUnitVectors(UP, n);
    holder.updateMatrix();
    mesh.setMatrixAt(i, holder.matrix);
  });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** A socket-head screw, standing on its origin. */
function screw(radius: number, height: number): BufferGeometry {
  const r = radius;
  return new LatheGeometry([
    [r * 1.25, 0], [r * 1.25, height * 0.18], [r, height * 0.2], [r, height * 0.86], [r * 0.86, height],
    [r * 0.55, height], [r * 0.5, height * 0.5], [0, height * 0.5],
  ].map(([x, y]) => new Vector2(x, y)), 18);
}

interface Detail { build: (material: MeshPhysicalMaterial, turned: boolean) => Object3D; paint: Paint }

/** What makes each layer recognisable when it is on its own. */
function details(id: Shell, outer: number): Detail[] {
  const follow = (material: MeshPhysicalMaterial, shade: number): Paint => ({ material, shade });

  switch (id) {
    case 'apps': {
      // Windows of different programs, running.
      const all = [...dome(24, 0.15, 0.97)];
      const frame = new RoundedBoxGeometry(0.66, 0.46, 0.1, 3, 0.035);
      const face = new PlaneGeometry(0.61, 0.41);
      face.translate(0, 0, 0.0515);
      return [
        { paint: own(FINISH.glass('#0b1116')), build: (m, turned) => scatter(frame, m, all, outer, true, turned) },
        ...APP_SCREENS.map((draw, i): Detail => ({
          paint: own(FINISH.screen(texture(512, 344, draw)), 0.95),
          build: (m, turned) => scatter(face, m, all.filter((_, n) => n % APP_SCREENS.length === i), outer, true, turned),
        })),
      ];
    }
    case 'bash':
      return []; // Its fins are cut into the wall itself.
    case 'coreutils':
      // Many small tools, each on its own.
      return [{
        paint: follow(FINISH.anodized(), 1.2),
        build: (m) => scatter(screw(0.082, 0.12), m, [...dome(56, 0.1)], outer - 0.01, false),
      }];
    case 'glibc': {
      // Connectors: everything above plugs in here.
      const around = (geometry: BufferGeometry, m: MeshPhysicalMaterial, lift: number, sides: number[]) => {
        const mesh = new InstancedMesh(geometry, m, 20 * sides.length);
        const holder = new Object3D();
        for (let i = 0; i < 20; i++) {
          const phi = (i / 20) * Math.PI * 2;
          const n = new Vector3(Math.sin(phi) * Math.cos(0.42), Math.sin(0.42), Math.cos(phi) * Math.cos(0.42));
          sides.forEach((x, k) => {
            holder.position.copy(n).multiplyScalar(outer + lift);
            holder.lookAt(n.clone().multiplyScalar(outer * 2));
            holder.translateX(x);
            holder.updateMatrix();
            mesh.setMatrixAt(i * sides.length + k, holder.matrix);
          });
        }
        mesh.castShadow = mesh.receiveShadow = true;
        return mesh;
      };
      return [
        { paint: follow(FINISH.anodized(), 1.5), build: (m) => around(new RoundedBoxGeometry(0.17, 0.64, 0.12, 2, 0.025), m, 0, [0]) },
        { paint: own(FINISH.steel()), build: (m) => around(new BoxGeometry(0.022, 0.5, 0.03), m, 0.06, [-0.045, 0, 0.045]) },
      ];
    }
  }
}

const GROOVES: Record<Shell, [number, number, number][]> = {
  apps: [[1.49, 0.008, 0.03]],
  // Fins, like the shell of a nut.
  bash: Array.from({ length: 11 }, (_, i) => [0.3 + i * 0.112, 0.03, 0.075]),
  coreutils: [[1.47, 0.012, 0.03]],
  glibc: [[0.3, 0.02, 0.04], [1.46, 0.02, 0.03]],
};

function buildShell(id: Shell): ShellParts {
  const [inner, outer] = SHELL_RADII[id];
  const wall = revolve(wallProfile(inner, outer, Math.PI / 2, 0.03, 26, GROOVES[id]));
  const main: Paint = { material: open(id === 'apps' ? FINISH.ceramic() : FINISH.anodized()), shade: 1 };
  const extra = details(id, outer);
  const bolts = own(FINISH.steel());

  const half = (turned: boolean) => {
    const g = new Group();
    const body = new Mesh(wall, main.material);
    body.castShadow = body.receiveShadow = true;
    // Bolts sit inside the channel of the rim, so the halves still close flush.
    const count = 18;
    const heads = new InstancedMesh(new CylinderGeometry(0.036, 0.036, 0.03, 6), bolts.material, count);
    const holder = new Object3D();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      holder.position.set((Math.sin(a) * (inner + outer)) / 2, 0.035, (Math.cos(a) * (inner + outer)) / 2);
      holder.updateMatrix();
      heads.setMatrixAt(i, holder.matrix);
    }
    g.add(body, heads, ...extra.map((e) => e.build(e.paint.material, turned)));
    return g;
  };
  const top = half(false);
  // The bottom is the top turned 180 degrees, so both halves are one same piece.
  const bottom = new Group();
  const turned = half(true);
  turned.rotation.x = Math.PI;
  bottom.add(turned);
  for (const g of [top, bottom]) g.traverse((o) => { o.userData.layer = id; });
  return { top, bottom, paints: [main, bolts, ...extra.map((e) => e.paint)] };
}

/** A machined gear: tapered teeth, drilled ring and bevelled edges. */
function buildToolchain() {
  const paint: Paint = { material: open(FINISH.milled()), shade: 1 };
  const bolts = own(FINISH.steel());
  const group = new Group();
  const [inner, root, tip, half] = [2.46, 2.84, 3.08, 0.17];
  const teeth = 48;
  const outline = new Shape();
  for (let i = 0; i < teeth; i++) {
    const step = (Math.PI * 2) / teeth;
    for (const [r, at] of [[root, 0], [root, 0.2], [tip, 0.34], [tip, 0.66], [root, 0.8]] as const) {
      const a = (i + at) * step;
      if (i === 0 && at === 0) outline.moveTo(r, 0);
      else outline.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
  }
  outline.closePath();
  outline.holes.push(new Path().absarc(0, 0, inner, 0, Math.PI * 2, true));
  const holes = 24;
  for (let i = 0; i < holes; i++) {
    if (i % 4 === 0) continue; // Bolts take these places.
    const a = (i / holes) * Math.PI * 2;
    outline.holes.push(new Path().absarc(Math.cos(a) * 2.65, Math.sin(a) * 2.65, 0.085, 0, Math.PI * 2, true));
  }
  const bevel = 0.028;
  const wheel = new ExtrudeGeometry(outline, { depth: half * 2 - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 72 });
  wheel.translate(0, 0, -half + bevel);
  wheel.rotateX(-Math.PI / 2);
  const ring = new Mesh(wheel, paint.material);
  const heads = new InstancedMesh(screw(0.07, 0.09), bolts.material, 12);
  const holder = new Object3D();
  for (let i = 0; i < 12; i++) {
    const a = (Math.floor(i / 2) / 6) * Math.PI * 2;
    holder.position.set(Math.cos(a) * 2.65, i % 2 ? half : -half, Math.sin(a) * 2.65);
    holder.rotation.x = i % 2 ? 0 : Math.PI;
    holder.updateMatrix();
    heads.setMatrixAt(i, holder.matrix);
  }
  for (const o of [ring, heads]) o.castShadow = o.receiveShadow = true;
  group.add(ring, heads);
  group.traverse((o) => { o.userData.layer = 'toolchain' satisfies Layer; });
  return { group, paints: [paint, bolts] };
}

/** A small emblem on the outside of each kernel segment, pointing up (+Y) from the surface. */
function emblem(id: Segment, material: MeshPhysicalMaterial): Group {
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
  const profile = wallProfile(0.3, KERNEL_RADIUS, Math.PI, 0.03, 64, [[0.3, 0.014, 0.02], [Math.PI - 0.3, 0.014, 0.02]]);
  const inkPaint = own(FINISH.steel('#1a2026'));

  const segments = SEGMENTS.map((id, i): SegmentParts => {
    const start = i * arc;
    const mid = start + arc / 2;
    const direction = new Vector3(Math.sin(mid), 0, Math.cos(mid));
    const paint: Paint = { material: open(FINISH.etched(PALETTE.linux)), shade: 1 };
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
  const pins = new InstancedMesh(new BoxGeometry(0.022, 0.022, 0.08), FINISH.steel('#e8c887'), 20);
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

  const halo = new Sprite(new SpriteMaterial({
    map: texture(128, 128, (c, w) => {
      const fade = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      for (const [at, alpha] of [[0, 1], [0.25, 0.65], [0.55, 0.16], [1, 0]] as const) fade.addColorStop(at, `rgba(225,246,255,${alpha})`);
      c.fillStyle = fade;
      c.fillRect(0, 0, w, w);
    }),
    depthWrite: false,
  }));
  halo.scale.setScalar(0.85);
  const signal = new Mesh(
    new SphereGeometry(0.1, 28, 20),
    new MeshPhysicalMaterial({ color: '#fff', emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.4 }),
  );
  signal.add(halo);
  root.add(signal);

  // Soft shadow on an invisible table.
  const floor = new Mesh(
    new PlaneGeometry(2, 2),
    new MeshBasicMaterial({
      transparent: true, depthWrite: false, toneMapped: false,
      map: texture(256, 256, (c, w) => {
        const fade = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
        for (const [at, alpha] of [[0, 0.62], [0.3, 0.42], [0.62, 0.13], [1, 0]] as const) fade.addColorStop(at, `rgba(4,12,18,${alpha})`);
        c.fillStyle = fade;
        c.fillRect(0, 0, w, w);
      }),
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.renderOrder = -1;

  const reference = new Mesh(new SphereGeometry(1, 40, 28), FINISH.etched(PALETTE.linux));
  const tux = buildTux();
  root.add(tux.group);
  return { root, shells, toolchain, kernel, ghost, signal, floor, reference, tux };
}
