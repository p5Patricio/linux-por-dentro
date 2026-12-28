import { PALETTE } from './derive';
import type { Chapter } from './state';
import type { Theme } from './theme';

const DARK_SKY = '#0c1820';
const DARK_MIST = '#12222c';

/** Page colour behind each chapter. The whole page and the dimmed 3D parts follow it. */
export const GROUNDS: Record<Chapter, Record<Theme, { bg: string; fg: string }>> = {
  hero: { light: { bg: PALETTE.sky, fg: PALETTE.ink }, dark: { bg: DARK_SKY, fg: PALETTE.white } },
  history: { light: { bg: PALETTE.sky, fg: PALETTE.ink }, dark: { bg: DARK_SKY, fg: PALETTE.white } },
  pieces: { light: { bg: PALETTE.mist, fg: PALETTE.ink }, dark: { bg: DARK_MIST, fg: PALETTE.white } },
  mix: { light: { bg: PALETTE.sky, fg: PALETTE.ink }, dark: { bg: DARK_SKY, fg: PALETTE.white } },
  trace: { light: { bg: '#0d1c26', fg: PALETTE.white }, dark: { bg: '#071017', fg: PALETTE.white } },
  kernel: { light: { bg: '#1b3646', fg: PALETTE.white }, dark: { bg: '#0f2532', fg: PALETTE.white } },
  laptop: { light: { bg: PALETTE.mist, fg: PALETTE.ink }, dark: { bg: DARK_MIST, fg: PALETTE.white } },
  server: { light: { bg: '#0d1c26', fg: PALETTE.white }, dark: { bg: '#071017', fg: PALETTE.white } },
  people: { light: { bg: PALETTE.sky, fg: PALETTE.ink }, dark: { bg: DARK_SKY, fg: PALETTE.white } },
  size: { light: { bg: PALETTE.mist, fg: PALETTE.ink }, dark: { bg: DARK_MIST, fg: PALETTE.white } },
  end: { light: { bg: '#0d1c26', fg: PALETTE.white }, dark: { bg: '#071017', fg: PALETTE.white } },
};

/** Which side the text takes on wide screens; the machine takes the other one. */
export const TEXT_SIDE: Record<Chapter, 'left' | 'right'> = {
  hero: 'left', history: 'left', pieces: 'right', mix: 'left', trace: 'right',
  kernel: 'left', laptop: 'right', server: 'left', people: 'right', size: 'left', end: 'left',
};
