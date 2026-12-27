import { map } from 'nanostores';

export const CHAPTERS = [
  'hero', 'history', 'pieces', 'mix', 'trace', 'kernel', 'laptop', 'server', 'people', 'size', 'end',
] as const;
export type Chapter = (typeof CHAPTERS)[number];

/** Shells from the outside in. `toolchain` is the ring around the equator. */
export const SHELLS = ['apps', 'bash', 'coreutils', 'glibc'] as const;
export type Shell = (typeof SHELLS)[number];
export const LAYERS = ['apps', 'toolchain', 'bash', 'coreutils', 'glibc', 'kernel'] as const;
export type Layer = (typeof LAYERS)[number];

export const SEGMENTS = ['processes', 'memory', 'files', 'network', 'drivers'] as const;
export type Segment = (typeof SEGMENTS)[number];

export const EVENTS = [
  'unix', 'gnu', 'emacs', 'gcc', 'bash', 'gap', 'linux', 'gpl', 'distros', 'one', 'tux', 'git', 'android', 'top500', 'today',
] as const;
export type EventId = (typeof EVENTS)[number];

export const PEOPLE = [
  'stallman', 'torvalds', 'unix', 'tanenbaum', 'fox', 'mcgrath', 'mackenzie', 'murdock', 'sharp', 'ewing',
] as const;
export type Person = (typeof PEOPLE)[number];

export type KernelChoice = 'linux' | 'hurd' | 'none';
export type UserlandChoice = 'gnu' | 'android' | 'busybox' | 'none';

/** Where the signal is while a command runs. `chip` is the hardware. */
export type TraceStop = Exclude<Layer, 'toolchain'> | 'chip';

/** Where the signal is inside the laptop and the server. */
export const LAPTOP_PARTS = ['keyboard', 'program', 'screen', 'kernel', 'cpu', 'memory', 'disk', 'wifi', 'battery'] as const;
export type LaptopPart = (typeof LAPTOP_PARTS)[number];
export const SERVER_NODES = ['client', 'card', 'kernel', 'web', 'app', 'database', 'disk'] as const;
export type ServerNode = (typeof SERVER_NODES)[number];
/** `crowd`: many visitors at once. `down`: the application has stopped. */
export type ServerLoad = 'crowd' | 'down';

export interface SceneState {
  chapter: Chapter;
  installed: boolean;
  event: EventId;
  piece: Layer | null;
  kernel: KernelChoice;
  userland: UserlandChoice;
  stop: TraceStop;
  returning: boolean;
  part: LaptopPart;
  asleep: boolean;
  node: ServerNode;
  load: ServerLoad | null;
  segment: Segment | null;
  person: Person | null;
  release: number;
}

export const INITIAL: SceneState = {
  chapter: 'hero',
  installed: false,
  event: 'unix',
  piece: null,
  kernel: 'linux',
  userland: 'gnu',
  stop: 'apps',
  returning: false,
  part: 'keyboard',
  asleep: false,
  node: 'client',
  load: null,
  segment: null,
  person: null,
  release: 0,
};

export const $scene = map<SceneState>({ ...INITIAL });
