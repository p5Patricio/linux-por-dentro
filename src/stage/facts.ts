import type { KernelChoice, UserlandChoice } from './state';

/** Total lines in the source tree, comments included. Sources are listed in the page footer. */
export const RELEASES = [
  { version: '0.01', year: 1991, lines: 10_239 },
  { version: '1.0', year: 1994, lines: 176_250 },
  { version: '2.2', year: 1999, lines: 1_800_847 },
  { version: '2.6', year: 2003, lines: 5_929_913 },
  { version: '3.0', year: 2011, lines: 14_647_033 },
  { version: '5.8', year: 2020, lines: 28_442_673 },
  { version: '7.4', year: 2026, lines: 41_605_120 },
] as const;

const LINES_PER_SHEET = 50;
const SHEET_METRES = 0.0001;

/** Height of the source printed at 50 lines a sheet, one side, on 0.1 mm paper. */
export const paperHeight = (lines: number) => (lines / LINES_PER_SHEET) * SHEET_METRES;

export type Verdict =
  | 'linux-gnu' | 'linux-android' | 'linux-busybox' | 'linux-none'
  | 'hurd-gnu' | 'hurd-android' | 'hurd-busybox' | 'hurd-none'
  | 'none-any' | 'none-none';

export function verdictFor(kernel: KernelChoice, userland: UserlandChoice): Verdict {
  if (kernel === 'none') return userland === 'none' ? 'none-none' : 'none-any';
  return `${kernel}-${userland}`;
}

/** `boots`: people really use it. `possible`: nobody ships it. `fails`: it cannot start. */
export type Outcome = 'boots' | 'unshipped' | 'fails';

export function outcomeFor(kernel: KernelChoice, userland: UserlandChoice): Outcome {
  if (kernel === 'none' || userland === 'none') return 'fails';
  if (kernel === 'hurd' && userland !== 'gnu') return 'unshipped';
  return 'boots';
}
