import { RELEASES } from './facts';
import {
  EVENTS, SEGMENTS, SHELLS,
  type EventId, type LaptopPart, type Layer, type Person, type SceneState, type Segment, type ServerNode, type Shell,
} from './state';

export const PALETTE = {
  sky: '#dbe4ea',
  mist: '#eef2f5',
  ink: '#10222e',
  gnu: '#c21a3a',
  linux: '#ffb71c',
  white: '#f7fafb',
  android: '#2f9e64',
  busybox: '#6c5fc7',
} as const;

export const LAYER_COLORS: Record<Layer, string> = {
  apps: PALETTE.white,
  toolchain: '#d21f40',
  bash: PALETTE.gnu,
  coreutils: '#e0506a',
  glibc: '#94142f',
  kernel: PALETTE.linux,
};

/** Radius at the middle of each shell wall, used to place the signal. */
export const SHELL_RADII: Record<Shell, [inner: number, outer: number]> = {
  apps: [2.02, 2.3],
  bash: [1.68, 1.96],
  coreutils: [1.34, 1.62],
  glibc: [1.0, 1.28],
};
export const KERNEL_RADIUS = 0.9;

export type Spot = [x: number, y: number, z: number];

/** Centre of the kernel, hinge of the screen, and the spot each part is reached at. */
export const LAPTOP_KERNEL: Spot = [0, 0.02, -0.15];
export const LID_HINGE: Spot = [0, 1.35, -1.42];
export const LAPTOP_AT: Record<LaptopPart, Spot> = {
  keyboard: [0.32, 1.52, -0.3], program: [-0.85, 2.9, -1.35], screen: [1.05, 3.1, -1.4],
  kernel: [0, 0.62, 0.05], cpu: [0, -0.95, 0.1], memory: [1.35, -0.95, -0.35], disk: [-1.35, -0.95, -0.05],
  wifi: [-1.5, -0.85, -0.95], battery: [0, -0.95, 0.98],
};
export const SERVER_KERNEL: Spot = [0, -0.45, 1.1];
export const SERVER_AT: Record<ServerNode, Spot> = {
  client: [-2.75, -1.3, 2.5], card: [-1.1, -0.7, 1.75], kernel: [0, 0.05, 1.3],
  web: [-1.05, 0.85, 1.1], app: [0, 0.85, 1.1], database: [1.05, 0.85, 1.1], disk: [1.1, -0.62, 1.3],
};

export interface LayerTarget {
  /** 0 = not built yet, 1 = in place. */
  present: number;
  /** How far the top half rises and the bottom half drops. */
  up: number;
  down: number;
  color: string;
  dim: number;
}

export interface SceneTarget {
  layers: Record<Shell, LayerTarget>;
  toolchain: { present: number; color: string; dim: number; turn: number };
  kernel: {
    present: number; x: number; y: number; z: number;
    scale: number; split: number; color: string; dim: number;
    segment: Segment | null;
  };
  /** Outline of the system that has not been built yet. */
  ghost: number;
  /** The 1991 kernel shown for comparison in the size chapter. */
  reference: number;
  /** The penguin: its feet are at x, y, z. */
  tux: { on: number; x: number; y: number; z: number };
  laptop: { on: number; open: number; lit: LaptopPart };
  server: { on: number; crowd: number; down: number; lit: ServerNode };
  signal: { on: number; x: number; y: number; z: number };
  /** Soft shadow under the object. */
  floor: { on: number; y: number; size: number };
  camera: { yaw: number; pitch: number; tilt: number; fit: number; y: number };
}

type LayerMap = Record<Shell, LayerTarget>;

const OPEN_UP = 2.5;
const AWAY = 11;

const shells = (make: (shell: Shell, indexFromInside: number) => LayerTarget): LayerMap =>
  Object.fromEntries(SHELLS.map((s, i) => [s, make(s, SHELLS.length - 1 - i)])) as LayerMap;

const shell = (id: Shell, up: number, down: number, extra: Partial<LayerTarget> = {}): LayerTarget => ({
  present: 1, up, down, color: LAYER_COLORS[id], dim: 0, ...extra,
});

function base(): SceneTarget {
  return {
    layers: shells((id) => shell(id, 0, 0)),
    toolchain: { present: 1, color: LAYER_COLORS.toolchain, dim: 0, turn: 0 },
    kernel: {
      present: 1, x: 0, y: 0, z: 0, scale: 1, split: 0, color: PALETTE.linux, dim: 0, segment: null,
    },
    ghost: 0,
    reference: 0,
    tux: { on: 0, x: 0, y: 0, z: 0 },
    laptop: { on: 0, open: 1, lit: 'keyboard' },
    server: { on: 0, crowd: 0, down: 0, lit: 'client' },
    signal: { on: 0, x: 0, y: 0, z: 0 },
    floor: { on: 1, y: -2.95, size: 3.4 },
    camera: { yaw: 0.5, pitch: 0.6, tilt: 0, fit: 3.3, y: 0 },
  };
}

/** Order in which GNU filled the system, from the outside towards the empty centre. */
const BUILT_AT: Record<Shell | 'toolchain', EventId> = {
  apps: 'emacs', toolchain: 'gcc', bash: 'bash', coreutils: 'gap', glibc: 'gap',
};
const reached = (now: EventId, when: EventId) => EVENTS.indexOf(now) >= EVENTS.indexOf(when);

const PERSON_LAYERS: Record<Person, Layer[]> = {
  stallman: ['toolchain', 'bash', 'coreutils', 'glibc'],
  torvalds: ['kernel'],
  unix: [],
  tanenbaum: [],
  fox: ['bash'],
  mcgrath: ['glibc'],
  mackenzie: ['coreutils'],
  murdock: ['apps', 'toolchain', 'bash', 'coreutils', 'glibc', 'kernel'],
  sharp: ['kernel'],
  ewing: ['kernel'],
};

function focus(t: SceneTarget, lit: Layer[]) {
  for (const s of SHELLS) t.layers[s].dim = lit.includes(s) ? 0 : 1;
  t.toolchain.dim = lit.includes('toolchain') ? 0 : 1;
  t.kernel.dim = lit.includes('kernel') ? 0 : 1;
}

const TOP = SHELL_RADII.apps[1] - 0.03;
/** Clears the stage for another object; the kernel stays, because it is the point. */
function aside(t: SceneTarget, [x, y, z]: Spot, scale: number) {
  t.layers = shells((id) => shell(id, AWAY, AWAY));
  t.toolchain.present = 0;
  Object.assign(t.kernel, { x, y, z, scale });
}

/** Turn that brings a kernel segment towards the reader. */
const facing = (segment: Segment) => 0.35 - ((SEGMENTS.indexOf(segment) + 0.5) / SEGMENTS.length) * Math.PI * 2;

function explode(t: SceneTarget) {
  t.layers = shells((id, i) => shell(id, 0.55 + i * 0.72, 0.55 + i * 0.72));
  t.floor.y = -5.3;
  t.camera = { yaw: 0.45, pitch: 0.2, tilt: 0, fit: 5.5, y: 0 };
}

export function deriveScene(state: SceneState): SceneTarget {
  const t = base();

  switch (state.chapter) {
    case 'hero': {
      if (state.installed) {
        // Left ajar, so the yellow and red parts the text describes stay in view.
        t.layers = shells((id) => shell(id, 1.25, 0.2));
        t.toolchain.turn = Math.PI;
        t.tux = { on: 1, x: 0, y: 1.25 + TOP, z: 0 };
        t.camera = { yaw: 0.7, pitch: 0.4, tilt: 0.08, fit: 4.35, y: 1.2 };
      } else {
        t.layers = shells((id) => shell(id, OPEN_UP, 0.3));
        // Resting in front of the opening, where it is easy to grab.
        t.kernel = { ...t.kernel, x: -2.35, y: 0.75, z: 2.5 };
        // Tux rides on the kernel until it is in place.
        t.tux = { on: 1, x: -2.35, y: 0.75 + KERNEL_RADIUS - 0.04, z: 2.5 };
        t.camera = { yaw: 0, pitch: 0.55, tilt: 0.1, fit: 4.35, y: 1.05 };
      }
      break;
    }

    case 'history': {
      const now = state.event;
      const closed = reached(now, 'distros');
      t.layers = shells((id) =>
        shell(id, closed ? 0 : OPEN_UP, closed ? 0 : 0.3, {
          present: Number(reached(now, BUILT_AT[id])),
        }));
      t.toolchain.present = Number(reached(now, BUILT_AT.toolchain));
      t.toolchain.turn = EVENTS.indexOf(now) * 0.5;
      t.ghost = Number(!reached(now, 'gap'));
      t.kernel.present = Number(reached(now, 'linux'));
      if (!reached(now, 'gpl')) Object.assign(t.kernel, { x: -2.2, y: 0.75, z: 2.4 });
      t.camera = closed
        ? { yaw: 0.5 + EVENTS.indexOf(now) * 0.35, pitch: 0.35, tilt: 0.15, fit: 3.2, y: 0 }
        : { yaw: 0.35, pitch: 0.62, tilt: 0.05, fit: 4.25, y: 1.05 };

      if (reached(now, 'tux')) {
        t.tux = { on: 1, x: 0, y: TOP, z: 0 };
        Object.assign(t.camera, { tilt: 0.06, fit: 3.75, y: 0.75 });
      }

      if (now === 'android') {
        t.tux.on = 0;
        for (const s of SHELLS) if (s !== 'apps') t.layers[s].color = PALETTE.android;
        t.toolchain.present = 0;
        t.layers = shells((id) => ({ ...t.layers[id], up: 1.9, down: 0.2 }));
        t.camera = { yaw: 0.6, pitch: 0.6, tilt: 0.05, fit: 4, y: 0.85 };
      }
      break;
    }

    case 'pieces': {
      explode(t);
      if (state.piece) focus(t, [state.piece]);
      break;
    }

    case 'mix': {
      const color = { gnu: null, android: PALETTE.android, busybox: PALETTE.busybox, none: null }[state.userland];
      const gone = state.userland === 'none';
      t.layers = shells((id) => shell(id, 2.1, 0.25, {
        present: gone ? 0 : 1,
        color: color && id !== 'apps' ? color : LAYER_COLORS[id],
      }));
      t.toolchain.present = Number(state.userland === 'gnu');
      t.ghost = Number(gone);
      t.kernel.present = Number(state.kernel !== 'none');
      if (state.kernel === 'hurd') {
        // The Hurd is a set of servers on a microkernel, so it never reads as one solid piece.
        t.kernel.color = PALETTE.gnu;
        t.kernel.split = 0.16;
        t.kernel.scale = 0.86;
      }
      t.camera = { yaw: 0.4, pitch: 0.66, tilt: 0.04, fit: 4.1, y: 0.95 };
      break;
    }

    case 'trace': {
      t.layers = shells((id) => shell(id, AWAY, 0, { dim: Number(state.stop !== id) * 0.72 }));
      t.toolchain.present = 0;
      t.kernel.dim = state.stop === 'kernel' || state.stop === 'chip' ? 0 : 0.72;
      t.kernel.split = state.stop === 'chip' ? 0.5 : 0;
      t.signal = signalAt(state);
      t.floor.on = 0;
      t.camera = { yaw: 0.2, pitch: 0.85, tilt: 0, fit: 2.75, y: 0 };
      break;
    }

    case 'kernel': {
      t.layers = shells((id) => shell(id, AWAY, AWAY));
      t.toolchain.present = 0;
      t.floor = { on: 1, y: -1.5, size: 1.7 };
      t.kernel.split = 0.42;
      t.kernel.segment = state.segment;
      const yaw = state.segment ? facing(state.segment) : 0.3;
      t.camera = { yaw, pitch: 0.62, tilt: 0, fit: 1.75, y: 0 };
      break;
    }

    case 'laptop': {
      aside(t, LAPTOP_KERNEL, 0.6);
      t.floor = { on: 1, y: -1.42, size: 3.9 };
      t.laptop = { on: 1, open: Number(!state.asleep), lit: state.part };
      const [x, y, z] = LAPTOP_AT[state.part];
      t.signal = { on: Number(!state.asleep || state.part !== 'keyboard'), x, y, z };
      t.camera = { yaw: 0.42, pitch: 0.3, tilt: 0, fit: 3.8, y: 1.35 };
      break;
    }

    case 'server': {
      aside(t, SERVER_KERNEL, 0.5);
      t.floor = { on: 1, y: -2.66, size: 3.8 };
      t.server = { on: 1, crowd: Number(state.load === 'crowd'), down: Number(state.load === 'down'), lit: state.node };
      const [x, y, z] = SERVER_AT[state.node];
      t.signal = { on: 1, x, y: y + (['web', 'app', 'database'].includes(state.node) ? 0.5 : 0.12), z };
      t.camera = { yaw: 0.38, pitch: 0.24, tilt: 0, fit: 3.7, y: 0.1 };
      break;
    }

    case 'people': {
      explode(t);
      t.layers = shells((id, i) => shell(id, 0.4 + i * 0.42, 0.4 + i * 0.42));
      t.floor.y = -4.2;
      t.camera = { yaw: -0.4, pitch: 0.25, tilt: -0.12, fit: 4.4, y: 0 };
      if (state.person) {
        focus(t, PERSON_LAYERS[state.person]);
        const lit = PERSON_LAYERS[state.person];
        if (lit.length === 1 && lit[0] === 'kernel') {
          // Clears the view of the centre.
          t.toolchain.present = 0;
          t.layers = shells((id, i) => ({ ...t.layers[id], up: 1.15 + i * 0.4, down: 1.15 + i * 0.4 }));
          t.camera.fit = 5.2;
        }
        if (state.person === 'sharp') {
          t.kernel.segment = 'drivers';
          t.kernel.split = 0.42;
          Object.assign(t.camera, { yaw: facing('drivers'), pitch: 0.5, tilt: 0 });
        }
        if (state.person === 'ewing') {
          aside(t, [0, -2.2, 0], 1);
          t.kernel.dim = 0;
          t.floor = { on: 1, y: -3.15, size: 1.5 };
          t.tux = { on: 1, x: 0, y: -2.2 + KERNEL_RADIUS - 0.04, z: 0 };
          t.camera = { yaw: 0.2, pitch: 0.12, tilt: 0, fit: 2.1, y: -1.35 };
        }
        if (state.person === 'unix' || state.person === 'tanenbaum') {
          t.layers = shells((id) => shell(id, 0, 0, { present: 0 }));
          t.toolchain.present = 0;
          t.kernel.present = 0;
          t.ghost = 1;
          t.floor.on = 0;
        }
      }
      break;
    }

    case 'size':
    case 'end': {
      const index = state.chapter === 'end' ? RELEASES.length - 1 : state.release;
      const largest = 2.7;
      const ratio = RELEASES[index]!.lines / RELEASES[RELEASES.length - 1]!.lines;
      t.layers = shells((id) => shell(id, AWAY, AWAY));
      t.toolchain.present = 0;
      t.kernel.scale = (largest * Math.cbrt(ratio)) / KERNEL_RADIUS;
      const radius = largest * Math.cbrt(ratio);
      t.floor = { on: 1, y: -radius - 0.25, size: radius * 1.35 };
      t.reference = Number(state.chapter === 'size');
      t.camera = { yaw: 0.5, pitch: 0.12, tilt: 0.15, fit: 3.5, y: 0 };
      if (state.chapter === 'end') {
        t.layers = shells((id) => shell(id, 0, 0));
        t.toolchain = { ...t.toolchain, present: 1, turn: Math.PI };
        t.kernel.scale = 1;
        t.floor = { on: 1, y: -2.95, size: 3.4 };
        t.tux = { on: 1, x: 0, y: TOP, z: 0 };
        t.camera = { yaw: 1.2, pitch: 0.3, tilt: 0.08, fit: 3.85, y: 0.75 };
      }
      break;
    }
  }
  return t;
}

/** The signal goes in along one spoke and comes back along another. */
function signalAt({ stop, returning }: SceneState): SceneTarget['signal'] {
  if (stop === 'chip') return { on: 1, x: 0, y: 0.55, z: 0 };
  const radius = stop === 'kernel' ? 0.62 : (SHELL_RADII[stop][0] + SHELL_RADII[stop][1]) / 2;
  const height = stop === 'kernel' ? 0.82 : 0.2;
  const angle = returning ? 0.75 : -0.35;
  return { on: 1, x: Math.sin(angle) * radius, y: height, z: Math.cos(angle) * radius };
}
