import { seeded } from './materials';

/** Everything printed or shown on the models, drawn by hand so nothing has to be downloaded. */
type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

const MONO = 'ui-monospace, "Cascadia Mono", Consolas, monospace';
const SANS = 'system-ui, "Segoe UI", sans-serif';

function box(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function write(c: CanvasRenderingContext2D, text: string, x: number, y: number, font: string, fill: string, align: CanvasTextAlign = 'left') {
  c.font = font;
  c.fillStyle = fill;
  c.textAlign = align;
  c.fillText(text, x, y);
}
function bar(c: CanvasRenderingContext2D, w: number, title: string, back = '#1b242c', height = 34) {
  c.fillStyle = back;
  c.fillRect(0, 0, w, height);
  for (const [i, tone] of ['#5d6b76', '#5d6b76', '#e0483e'].entries()) {
    c.fillStyle = tone;
    c.beginPath();
    c.arc(w - 66 + i * 23, height / 2, 6, 0, Math.PI * 2);
    c.fill();
  }
  write(c, title, 16, height / 2 + 6, `600 17px ${SANS}`, '#c3ced6');
}
/** Hills at dusk. */
function landscape(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  const sky = c.createLinearGradient(0, y, 0, y + h);
  for (const [at, tone] of [[0, '#10263d'], [0.45, '#2f6386'], [0.7, '#d99a62'], [1, '#f2c98b']] as const) sky.addColorStop(at, tone);
  c.fillStyle = sky;
  c.fillRect(x, y, w, h);
  [['#2b536c', 0.62, 0.09, 2.1], ['#173a50', 0.74, 0.08, 3.4], ['#0a2030', 0.86, 0.06, 5.2]].forEach(([tone, base, tall, waves]) => {
    c.fillStyle = tone as string;
    c.beginPath();
    c.moveTo(x, y + h);
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const lift = Math.sin(t * (waves as number) * 3 + (base as number) * 20) + 0.5 * Math.sin(t * (waves as number) * 7);
      c.lineTo(x + t * w, y + h * ((base as number) - (tall as number) * lift));
    }
    c.lineTo(x + w, y + h);
    c.fill();
  });
  c.restore();
}

const terminal: Draw = (c, w, h) => {
  c.fillStyle = '#0a1015';
  c.fillRect(0, 0, w, h);
  bar(c, w, 'bash');
  const rows: [string, string][] = [
    ['$ uname -sr', '#ffc83a'], ['Linux 6.12.0', '#dbe5ea'], ['$ ls /', '#ffc83a'], ['bin  boot  dev  etc  home', '#7fc4e6'],
    ['lib  proc  sys  usr  var', '#7fc4e6'], ['$ grep -c processor \\', '#ffc83a'], ['  /proc/cpuinfo', '#ffc83a'], ['8', '#dbe5ea'], ['$ _', '#ffc83a'],
  ];
  rows.forEach(([text, tone], i) => write(c, text, 20, 70 + i * 31, `600 24px ${MONO}`, tone));
};
const editor: Draw = (c, w, h) => {
  c.fillStyle = '#121a21';
  c.fillRect(0, 0, w, h);
  bar(c, w, 'main.c');
  const rows: [string, string][][] = [
    [['#include', '#e8637a'], [' <stdio.h>', '#8fd0a8']], [], [['int', '#e8637a'], [' main(void) {', '#dbe5ea']],
    [['  printf(', '#dbe5ea'], ['"hola\\n"', '#8fd0a8'], [');', '#dbe5ea']], [['  return', '#e8637a'], [' 0;', '#dbe5ea']], [['}', '#dbe5ea']],
  ];
  rows.forEach((row, i) => {
    write(c, String(i + 1), 34, 82 + i * 42, `500 22px ${MONO}`, '#50616e', 'right');
    let x = 56;
    for (const [text, tone] of row) {
      write(c, text, x, 82 + i * 42, `600 26px ${MONO}`, tone);
      x += c.measureText(text).width;
    }
  });
};
const browser: Draw = (c, w, h) => {
  c.fillStyle = '#f1f4f6';
  c.fillRect(0, 0, w, h);
  bar(c, w, '');
  box(c, 16, 6, w * 0.6, 22, 11, '#0c1318');
  write(c, 'kernel.org', 32, 23, `500 16px ${SANS}`, '#b8c5cd');
  landscape(c, 0, 34, w, 130);
  box(c, 28, 186, 270, 24, 4, '#17242d');
  for (const [i, k] of [0.86, 0.8, 0.62].entries()) box(c, 28, 226 + i * 22, (w - 56) * k, 10, 5, '#a9b6be');
  box(c, 28, 298, 128, 32, 4, '#c21a3a');
};
const photos: Draw = (c, w, h) => {
  c.fillStyle = '#0d1419';
  c.fillRect(0, 0, w, h);
  landscape(c, 0, 34, w, h - 34);
  bar(c, w, 'playa.jpg');
};
/** Shown on the outer shell: programs people use. */
export const APP_SCREENS: Draw[] = [terminal, browser, editor, photos];

export const desktop: Draw = (c, w, h) => {
  landscape(c, 0, 0, w, h);
  c.fillStyle = 'rgba(6,12,17,0.82)';
  c.fillRect(0, 0, w, 40);
  write(c, '09:41', w / 2, 28, `600 22px ${SANS}`, '#eef3f5', 'center');
  for (let i = 0; i < 3; i++) box(c, w - 130 + i * 38, 13, 24, 14, 4, '#c9d5dc');
  box(c, w / 2 - 230, h - 92, 460, 72, 18, 'rgba(6,12,17,0.72)');
  ['#c21a3a', '#ffb71c', '#e9eff2', '#3f86ab', '#4b9c72', '#7c8b96'].forEach((tone, i) => box(c, w / 2 - 206 + i * 72, h - 80, 50, 50, 12, tone));
  c.save();
  c.translate(w * 0.59, 110);
  c.scale(1.02, 1.02);
  c.beginPath();
  c.rect(0, 0, 512, 344);
  c.clip();
  terminal(c, 512, 344);
  c.restore();
};
export const page: Draw = (c, w, h) => {
  c.fillStyle = '#f7f9fa';
  c.fillRect(0, 0, w, h);
  bar(c, w, '', '#1b242c', 48);
  write(c, 'notas.txt', 22, 33, `600 25px ${SANS}`, '#dce5ea');
  write(c, 'Todo pasa', 44, 138, `700 54px ${SANS}`, '#14202a');
  write(c, 'por el núcleo.', 44, 200, `700 54px ${SANS}`, '#14202a');
  const random = seeded(12);
  for (let i = 0; i < 8; i++) box(c, 44, 244 + i * 34, (w - 88) * (i % 4 === 3 ? 0.45 : 0.82 + random() * 0.16), 11, 5, '#a3b0b8');
};
export const phone: Draw = (c, w, h) => {
  c.fillStyle = '#f7f9fa';
  c.fillRect(0, 0, w, h);
  landscape(c, 0, 0, w, h * 0.4);
  box(c, w * 0.36, 14, w * 0.28, 20, 10, '#05080a');
  box(c, 26, h * 0.45, w * 0.66, 28, 5, '#14202a');
  for (let i = 0; i < 4; i++) box(c, 26, h * 0.54 + i * 26, (w - 52) * (i === 3 ? 0.5 : 0.95), 11, 5, '#a9b6be');
  box(c, 26, h * 0.79, w - 52, 50, 6, '#c21a3a');
};

/** Widths of the keys in each row, in units of one letter key. */
export const KEY_ROWS: [label: string, width: number][][] = [
  [['esc', 1.5], ...Array.from({ length: 12 }, (_, i): [string, number] => [`F${i + 1}`, 1]), ['del', 1.5]],
  [...'`1234567890-='].map((k): [string, number] => [k, 1]).concat([['⌫', 2]]),
  [['tab', 1.5], ...[...'QWERTYUIOP[]'].map((k): [string, number] => [k, 1]), ['\\', 1.5]],
  [['caps', 1.75], ...[..."ASDFGHJKL;'"].map((k): [string, number] => [k, 1]), ['enter', 2.25]],
  [['shift', 2.25], ...[...'ZXCVBNM,./'].map((k): [string, number] => [k, 1]), ['shift', 2.75]],
  [['ctrl', 1.25], ['fn', 1.25], ['alt', 1.25], ['', 6.25], ['alt', 1.25], ['ctrl', 1.25], ['◂', 1.25], ['▸', 1.25]],
];
export const legends: Draw = (c, w, h) => {
  const unit = w / 15;
  const row = h / KEY_ROWS.length;
  c.textBaseline = 'middle';
  KEY_ROWS.forEach((keys, r) => {
    let x = 0;
    for (const [label, width] of keys) {
      const small = label.length > 1;
      write(c, label, (x + width / 2) * unit, (r + 0.52) * row, `500 ${small ? 25 : 40}px ${SANS}`, '#f1f5f7', 'center');
      x += width;
    }
  });
};

/** Main board: copper under dark solder mask, with vias and part outlines. */
export const board: Draw = (c, w, h) => {
  const random = seeded(19);
  c.fillStyle = '#0c2a35';
  c.fillRect(0, 0, w, h);
  c.lineCap = 'round';
  for (let i = 0; i < 230; i++) {
    let x = random() * w;
    let y = random() * h;
    c.strokeStyle = random() > 0.75 ? '#2f6b78' : '#17424f';
    c.lineWidth = 2 + random() * 2;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 3; k++) {
      const run = 20 + random() * 110;
      if (k % 2) { x += run * 0.5; y += run * (random() > 0.5 ? 0.5 : -0.5); }
      else if (random() > 0.5) x += run;
      else y += run;
      c.lineTo(x, y);
    }
    c.stroke();
    c.fillStyle = '#c69a52';
    c.beginPath();
    c.arc(x, y, 3.4, 0, Math.PI * 2);
    c.fill();
  }
};

export const label = (title: string, lines: string[], back = '#eef1f2', ink = '#141b20'): Draw => (c, w, h) => {
  c.fillStyle = back;
  c.fillRect(0, 0, w, h);
  write(c, title, w * 0.06, h * 0.36, `700 ${h * 0.26}px ${SANS}`, ink);
  lines.forEach((line, i) => write(c, line, w * 0.06, h * (0.58 + i * 0.17), `500 ${h * 0.12}px ${SANS}`, ink));
  const random = seeded(5);
  for (let x = w * 0.68; x < w * 0.93;) {
    const bit = 1 + random() * 4;
    c.fillStyle = ink;
    c.fillRect(x, h * 0.55, bit, h * 0.3);
    x += bit + 2 + random() * 4;
  }
};

/** Front of a rack unit. With `lights`, only what shines. */
export const rackFront = (kind: 'disks' | 'switch', lights: boolean): Draw => (c, w, h) => {
  const random = seeded(kind === 'disks' ? 23 : 31);
  c.fillStyle = lights ? '#000' : '#2b343b';
  c.fillRect(0, 0, w, h);
  const lamp = (x: number, y: number, tone: string, r = 5) => {
    c.fillStyle = lights ? tone : '#26313a';
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  if (kind === 'disks') {
    const wide = (w - 300) / 6;
    for (let i = 0; i < 6; i++) {
      const x = 40 + i * wide;
      if (!lights) {
        box(c, x, 16, wide - 12, h - 32, 6, '#151b20');
        box(c, x + 6, 22, wide - 24, h - 44, 4, '#46525b');
        // Perforated tray.
        c.fillStyle = '#07090b';
        for (let px = x + 60; px < x + wide - 34; px += 15) for (let py = 38; py < h - 34; py += 14) {
          c.beginPath();
          c.arc(px + (Math.round(py / 14) % 2) * 7, py, 4.6, 0, Math.PI * 2);
          c.fill();
        }
        box(c, x + 14, 32, 26, h - 64, 4, '#8d989f');
      }
      lamp(x + 48, 34, '#3ddc84');
      lamp(x + 48, 54, random() > 0.45 ? '#58b7ff' : '#0d2a3c');
    }
    lamp(w - 200, h / 2, '#3ddc84', 9);
    if (!lights) {
      write(c, 'SC-R740', w - 170, h / 2 + 10, `600 28px ${SANS}`, '#8d989f');
    }
  } else {
    for (let i = 0; i < 24; i++) {
      const x = 60 + i * 72 + Math.floor(i / 6) * 22;
      if (!lights) {
        box(c, x, 40, 56, 58, 4, '#5f6a72');
        box(c, x + 6, 46, 44, 46, 3, '#050708');
      }
      lamp(x + 14, 26, random() > 0.3 ? '#3ddc84' : '#0c2a1a', 5);
      lamp(x + 42, 26, random() > 0.5 ? '#ffb93a' : '#2a1d08', 5);
    }
  }
};
/** Painted wall of a container with its name in stencil. */
export const stencil = (name: string, ink: string): Draw => (c, w, h) => {
  c.clearRect(0, 0, w, h);
  write(c, name, w / 2, h * 0.68, `800 ${h * 0.62}px ${SANS}`, ink, 'center');
};
