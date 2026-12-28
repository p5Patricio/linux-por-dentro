import { describe, expect, it } from 'vitest';
import { en } from '../src/content/en';
import { es } from '../src/content/es';
import { deriveScene, LAYER_COLORS, PALETTE } from '../src/stage/derive';
import { outcomeFor, paperHeight, RELEASES, verdictFor } from '../src/stage/facts';
import { EVENTS, INITIAL, SHELLS, type SceneState } from '../src/stage/state';

const at = (patch: Partial<SceneState>) => deriveScene({ ...INITIAL, ...patch });

describe('hero', () => {
  it('keeps the kernel outside until it is installed', () => {
    const { kernel } = at({ installed: false });
    expect(Math.hypot(kernel.x, kernel.y, kernel.z)).toBeGreaterThan(2.5);
    expect(at({ installed: true }).kernel).toMatchObject({ x: 0, y: 0, z: 0 });
  });

  it('brings the shells closer once installed, but leaves the kernel in view', () => {
    const before = at({ installed: false }).layers;
    const after = at({ installed: true }).layers;
    for (const s of SHELLS) {
      expect(after[s].up).toBeLessThan(before[s].up);
      expect(after[s].up).toBeGreaterThan(0.9);
    }
  });
});

describe('history', () => {
  const history = (event: SceneState['event']) => at({ chapter: 'history', event });

  it('has every GNU piece but no kernel in 1990', () => {
    const scene = history('gap');
    for (const s of SHELLS) expect(scene.layers[s].present).toBe(1);
    expect(scene.toolchain.present).toBe(1);
    expect(scene.kernel.present).toBe(0);
  });

  it('never removes a shell as time moves forward', () => {
    for (const s of SHELLS) {
      const seen = EVENTS.map((e) => history(e).layers[s].present);
      expect(seen).toEqual([...seen].sort());
    }
  });

  it('seats the kernel only when it becomes free software', () => {
    const { x, z } = history('linux').kernel;
    expect(Math.hypot(x, z)).toBeGreaterThan(2.5); // In front of the shells, not hidden inside them.
    expect(history('gpl').kernel).toMatchObject({ x: 0, y: 0, z: 0 });
  });

  it('shows Android as the Linux kernel without GNU', () => {
    const scene = history('android');
    expect(scene.kernel.color).toBe(PALETTE.linux);
    expect(scene.layers.glibc.color).toBe(PALETTE.android);
  });
});

describe('mix', () => {
  it('leaves the centre empty without a kernel', () => {
    expect(at({ chapter: 'mix', kernel: 'none' }).kernel.present).toBe(0);
  });

  it('paints the Hurd as a GNU piece', () => {
    expect(at({ chapter: 'mix', kernel: 'hurd' }).kernel.color).toBe(LAYER_COLORS.bash);
  });

  it.each([
    ['linux', 'gnu', 'boots'],
    ['linux', 'android', 'boots'],
    ['linux', 'busybox', 'boots'],
    ['hurd', 'gnu', 'boots'],
    ['hurd', 'android', 'unshipped'],
    ['linux', 'none', 'fails'],
    ['none', 'gnu', 'fails'],
  ] as const)('%s + %s %s', (kernel, userland, outcome) => {
    expect(outcomeFor(kernel, userland)).toBe(outcome);
  });

  it('uses one verdict for any system without a kernel', () => {
    expect(verdictFor('none', 'gnu')).toBe('none-any');
    expect(verdictFor('none', 'none')).toBe('none-none');
    expect(verdictFor('hurd', 'gnu')).toBe('hurd-gnu');
  });
});

describe('trace', () => {
  it('moves the signal inwards from the terminal to the hardware', () => {
    const radius = (['apps', 'bash', 'coreutils', 'glibc', 'kernel', 'chip'] as const).map((stop) => {
      const { x, z } = at({ chapter: 'trace', stop }).signal;
      return Math.hypot(x, z);
    });
    expect(radius).toEqual([...radius].sort((a, b) => b - a));
  });
});

describe('size', () => {
  it('scales the kernel by volume', () => {
    const scale = (release: number) => at({ chapter: 'size', release }).kernel.scale;
    const last = RELEASES.length - 1;
    expect((scale(0) / scale(last)) ** 3).toBeCloseTo(RELEASES[0].lines / RELEASES[last]!.lines, 8);
  });

  it('converts lines to printed paper', () => {
    expect(paperHeight(10_239)).toBeCloseTo(0.0205, 3);
    expect(paperHeight(41_605_120)).toBeCloseTo(83.2, 1);
  });
});

describe('kernel', () => {
  it.each(['processes', 'memory', 'files', 'network', 'drivers'] as const)('turns %s to the front', (segment) => {
    const index = ['processes', 'memory', 'files', 'network', 'drivers'].indexOf(segment);
    const middle = ((index + 0.5) / 5) * Math.PI * 2;
    const { yaw } = at({ chapter: 'kernel', segment }).camera;
    expect(Math.cos(middle + yaw)).toBeGreaterThan(0.9);
  });
});

describe('trace copy', () => {
  it.each([es, en])('sends every output through the kernel ($lang)', ({ trace }) => {
    for (const { steps } of trace.commands) {
      expect(steps.at(-1)!.stop).toBe('apps');
      expect(steps.at(-2)!.stop).toBe('kernel');
      expect(steps.at(-2)!.code).toContain('write(1');
    }
  });
});

describe('laptop and server', () => {
  it('keep only the yellow kernel from the machine', () => {
    for (const chapter of ['laptop', 'server'] as const) {
      const scene = at({ chapter });
      expect(scene.kernel).toMatchObject({ present: 1, color: PALETTE.linux });
      expect(scene.toolchain.present).toBe(0);
      for (const s of SHELLS) expect(scene.layers[s].up).toBeGreaterThan(8);
    }
  });

  it('closes the lid while the laptop sleeps', () => {
    expect(at({ chapter: 'laptop' }).laptop.open).toBe(1);
    expect(at({ chapter: 'laptop', asleep: true }).laptop.open).toBe(0);
  });

  it.each([es, en])('goes through the kernel in every process ($lang)', ({ laptop, server }) => {
    for (const { steps } of [...laptop.commands, ...server.commands]) {
      expect(steps.some((s) => s.stop === 'kernel')).toBe(true);
    }
  });
});

describe('tux', () => {
  it('rides on the kernel until it is installed', () => {
    const { tux, kernel } = at({ installed: false });
    expect(tux).toMatchObject({ on: 1, x: kernel.x, z: kernel.z });
    expect(tux.y).toBeGreaterThan(kernel.y);
  });

  it('appears in the history in 1996', () => {
    expect(at({ chapter: 'history', event: 'one' }).tux.on).toBe(0);
    expect(at({ chapter: 'history', event: 'tux' }).tux.on).toBe(1);
  });
});

describe('shadow under the object', () => {
  it('follows the kernel as it grows', () => {
    const at = (release: number) => deriveScene({ ...INITIAL, chapter: 'size', release }).floor;
    const [first, last] = [at(0), at(RELEASES.length - 1)];
    expect(first.size).toBeLessThan(0.6);
    expect(last.size).toBeGreaterThan(2.5);
    expect(first.y).toBeGreaterThan(last.y);
  });
});
