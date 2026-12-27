import { atom } from 'nanostores';
import { GROUNDS } from './grounds';
import { $scene } from './state';

export type Theme = 'light' | 'dark';

const KEY = 'linux-por-dentro:theme';
const POINTS = 240;
const FRAMES = 24;

export const $theme = atom<Theme>('light');

/** Target is the opposite of what is rendered; clear storage when it matches the system. */
export function nextChoice(rendered: Theme, system: Theme): { theme: Theme; stored: Theme | null } {
  const theme: Theme = rendered === 'dark' ? 'light' : 'dark';
  return { theme, stored: theme === system ? null : theme };
}

/** Rippling clip-path polygons expanding from (x, y) to cover the viewport. */
export function waveFrames(x: number, y: number, width: number, height: number): string[] {
  const maxCorner = Math.hypot(
    Math.max(Math.abs(x), Math.abs(width - x)),
    Math.max(Math.abs(y), Math.abs(height - y)),
  );
  // Extra margin keeps all four corners inside the last frame even in the troughs.
  const maxRadius = maxCorner * 1.12;
  const frames: string[] = [];

  for (let f = 0; f < FRAMES; f++) {
    const t = f / (FRAMES - 1);
    const amp = 0.05 * maxRadius * (1 - Math.exp(-10 * t));
    const points: string[] = [];
    for (let i = 0; i < POINTS; i++) {
      const a = (i / POINTS) * Math.PI * 2;
      const wave = 0.6 * Math.sin(7 * a + 9 * t) + 0.4 * Math.sin(11 * a - 13 * t);
      const r = Math.max(0, maxRadius * t + amp * wave);
      points.push(`${(x + Math.cos(a) * r).toFixed(1)}px ${(y + Math.sin(a) * r).toFixed(1)}px`);
    }
    frames.push(`polygon(${points.join(',')})`);
  }
  return frames;
}

function readStored(): Theme | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function writeStored(value: Theme | null) {
  try {
    if (value) localStorage.setItem(KEY, value);
    else localStorage.removeItem(KEY);
  } catch {
    // Ignore storage failures.
  }
}

type Transition = { ready: Promise<void>; finished: Promise<void>; skipTransition(): void };
type StartTransition = (update: () => void) => Transition;

export function bindTheme(button: HTMLButtonElement) {
  const root = document.documentElement;
  const schemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const system = (): Theme => (darkQuery.matches ? 'dark' : 'light');

  const syncThemeColor = () => {
    if (!themeColorMeta) return;
    const bg = GROUNDS[$scene.get().chapter][$theme.get()].bg;
    if (themeColorMeta.content !== bg) themeColorMeta.content = bg;
  };

  const syncButton = (theme: Theme) => {
    const label = theme === 'dark' ? (button.dataset.toLight ?? '') : (button.dataset.toDark ?? '');
    button.setAttribute('aria-label', label);
    button.title = label;
  };

  const commit = (theme: Theme, stored: Theme | null) => {
    if (schemeMeta) schemeMeta.content = stored ?? 'light dark';
    $theme.set(theme);
    syncButton(theme);
  };

  const instant = (theme: Theme, stored: Theme | null) => {
    root.classList.add('theme-switching');
    commit(theme, stored);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
  };

  const initial = readStored();
  commit(initial ?? system(), initial);
  button.hidden = false;

  $theme.subscribe(syncThemeColor);
  $scene.subscribe(syncThemeColor);

  let active: Transition | null = null;

  button.addEventListener('click', () => {
    const { theme, stored } = nextChoice($theme.get(), system());
    writeStored(stored);
    if (active) {
      active.skipTransition();
      active = null;
    }
    const start = (document as unknown as { startViewTransition?: StartTransition }).startViewTransition;
    if (typeof start !== 'function' || calm.matches) {
      instant(theme, stored);
      return;
    }

    root.classList.add('theme-switching');
    const transition = start.call(document, () => commit(theme, stored));
    active = transition;

    const { left, top, width, height } = button.getBoundingClientRect();
    transition.ready.then(() => {
      root.animate(
        { clipPath: waveFrames(left + width / 2, top + height / 2, innerWidth, innerHeight) },
        { duration: 1000, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => {});

    const done = () => {
      if (active !== transition) return;
      active = null;
      root.classList.remove('theme-switching');
    };
    transition.finished.then(done, done);
  });

  darkQuery.addEventListener('change', () => {
    if (readStored()) return;
    instant(system(), null);
  });

  addEventListener('storage', (e) => {
    if (e.key !== null && e.key !== KEY) return;
    const stored = e.key === KEY
      ? (e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null)
      : readStored();
    instant(stored ?? system(), stored);
  });
}
