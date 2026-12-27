import { map } from 'nanostores';

export const CHAPTERS = [
  'hero', 'history', 'pieces', 'mix', 'trace', 'kernel', 'people', 'size', 'end',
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
  'unix', 'gnu', 'emacs', 'gcc', 'bash', 'gap', 'linux', 'gpl', 'distros', 'one', 'git', 'android', 'top500', 'today',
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

export interface SceneState {
  chapter: Chapter;
  installed: boolean;
  event: EventId;
  piece: Layer | null;
  kernel: KernelChoice;
  userland: UserlandChoice;
  stop: TraceStop;
  returning: boolean;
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
  segment: null,
  person: null,
  release: 0,
};

export const $scene = map<SceneState>({ ...INITIAL });
