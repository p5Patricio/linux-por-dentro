import { describe, expect, it } from 'vitest';
import { citesFor, groupOf, SOURCE_GROUPS, SOURCES } from '../src/content/sources';
import { GROUNDS } from '../src/stage/grounds';
import { CHAPTERS, EVENTS, PEOPLE } from '../src/stage/state';
import { nextChoice, waveFrames, type Theme } from '../src/stage/theme';

function parsePolygon(frame: string): [number, number][] {
  const match = /^polygon\((.+)\)$/.exec(frame);
  expect(match).not.toBeNull();
  return match![1]!.split(',').map((pair) => {
    const [x, y] = pair.trim().split(/\s+/).map((v) => Number.parseFloat(v));
    return [x!, y!];
  });
}

function pointInPolygon(px: number, py: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1! + 0.05) / (l2! + 0.05);
}

describe('sources', () => {
  it('cites every history event and person', () => {
    for (const id of EVENTS) expect(citesFor(`history.${id}`).length).toBeGreaterThan(0);
    for (const id of PEOPLE) expect(citesFor(`people.${id}`).length).toBeGreaterThan(0);
  });

  it('only references existing events, people or sections', () => {
    const valid = new Set<string>([
      ...EVENTS.map((id) => `history.${id}`),
      ...PEOPLE.map((id) => `people.${id}`),
      'pieces', 'mix', 'laptop', 'server', 'size', 'end',
    ]);
    for (const source of SOURCES) {
      expect(source.claims.length).toBeGreaterThan(0);
      for (const claim of source.claims) expect(valid.has(claim)).toBe(true);
    }
  });

  it('uses unique https links', () => {
    const hrefs = SOURCES.map((s) => s.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const href of hrefs) expect(new URL(href).protocol).toBe('https:');
  });
});

describe('nextChoice', () => {
  it.each([
    ['light', 'light', { theme: 'dark', stored: 'dark' }],
    ['dark', 'light', { theme: 'light', stored: null }],
    ['dark', 'dark', { theme: 'light', stored: 'light' }],
    ['light', 'dark', { theme: 'dark', stored: null }],
  ] as const)('switches from %s with system %s', (rendered, system, expected) => {
    expect(nextChoice(rendered, system)).toEqual(expected);
  });
});

describe('waveFrames', () => {
  it.each([
    [1380, 30, 1440, 900],
    [320, 30, 360, 740],
  ] as const)('expands from (%d, %d) across %dx%d', (x, y, width, height) => {
    const frames = waveFrames(x, y, width, height).map(parsePolygon);
    expect(frames.length).toBeGreaterThanOrEqual(20);
    const count = frames[0]!.length;
    expect(count).toBe(240);
    for (const poly of frames) expect(poly.length).toBe(count);

    for (const [px, py] of frames[0]!) {
      expect(Math.hypot(px - x, py - y)).toBeLessThan(1);
    }

    const last = frames.at(-1)!;
    for (const [cx, cy] of [[0, 0], [width, 0], [0, height], [width, height]] as const) {
      expect(pointInPolygon(cx, cy, last)).toBe(true);
    }
  });
});

describe('grounds contrast', () => {
  it('meets WCAG AA (4.5:1) for every chapter in both themes', () => {
    for (const chapter of CHAPTERS) {
      for (const theme of ['light', 'dark'] as Theme[]) {
        const { bg, fg } = GROUNDS[chapter][theme];
        expect(contrast(bg, fg), `${chapter} (${theme})`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe('source groups', () => {
  it('keep consecutive numbers, so each part of the accordion is one range', () => {
    const order = SOURCES.map((s) => SOURCE_GROUPS.indexOf(groupOf(s)));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(new Set(order).size).toBe(SOURCE_GROUPS.length);
  });
});
