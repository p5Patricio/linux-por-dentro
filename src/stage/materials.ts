import {
  BackSide, BoxGeometry, CanvasTexture, Color, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, RepeatWrapping,
  Scene, SphereGeometry, SRGBColorSpace, type MeshPhysicalMaterialParameters, type Texture,
} from 'three';

/** A painted part. `fixed` parts keep their own colour; the others follow the layer colour. */
export interface Paint {
  material: MeshPhysicalMaterial;
  fixed?: Color;
  shade: number;
  /** Strength of its own light, for screens and lamps. */
  glow?: number;
}

/** Same sequence on every visit, so the model never changes between loads. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

export function texture(w: number, h: number, draw: Draw, kind: 'color' | 'data' = 'color'): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!, w, h);
  const map = new CanvasTexture(canvas);
  if (kind === 'color') map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

/** Fine lines left by a tool; `along` is the direction in which they run. */
function brushed(low: number, high: number): Texture {
  const map = texture(256, 512, (c, w, h) => {
    const random = seeded(7);
    for (let y = 0; y < h; y++) {
      const v = Math.round((low + random() * (high - low)) * 255);
      c.fillStyle = `rgb(${v},${v},${v})`;
      c.fillRect(0, y, w, 1);
    }
    c.globalAlpha = 0.25;
    for (let i = 0; i < 5000; i++) {
      const v = random() > 0.5 ? 255 : 90;
      c.fillStyle = `rgb(${v},${v},${v})`;
      c.fillRect(random() * w, random() * h, 10 + random() * 50, 1);
    }
  }, 'data');
  map.wrapS = map.wrapT = RepeatWrapping;
  return map;
}

/** Circuit traces and pads. Wraps around horizontally. */
function circuit(back: string, line: string): Draw {
  return (c, w, h) => {
    const random = seeded(41);
    c.fillStyle = back;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = c.fillStyle = line;
    c.lineCap = c.lineJoin = 'round';
    const cell = 32;
    for (let i = 0; i < 190; i++) {
      let x = Math.floor((random() * w) / cell) * cell;
      let y = Math.floor((0.1 + random() * 0.8) * (h / cell)) * cell;
      const points: [number, number][] = [[x, y]];
      const way = random() > 0.5 ? 1 : -1;
      for (let k = 0; k < 2 + random() * 3; k++) {
        const run = (1 + Math.floor(random() * 5)) * cell;
        if (random() > 0.35) x += way * run;
        else { x += (way * run) / 2; y += ((random() > 0.5 ? 1 : -1) * run) / 2; }
        points.push([x, y]);
      }
      for (const shift of [-w, 0, w]) {
        c.lineWidth = 5;
        c.beginPath();
        points.forEach(([px, py], n) => (n ? c.lineTo(px + shift, py) : c.moveTo(px + shift, py)));
        c.stroke();
        for (const [px, py] of [points[0]!, points.at(-1)!]) {
          c.beginPath();
          c.arc(px + shift, py, 10, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
  };
}

const once = <T>(make: () => T) => {
  let value: T | undefined;
  return () => (value ??= make());
};
const spun = once(() => brushed(0.55, 1));
const grain = once(() => {
  const map = texture(256, 256, (c, w, h) => {
    const random = seeded(3);
    const image = c.createImageData(w, h);
    for (let i = 0; i < image.data.length; i += 4) {
      image.data.fill(170 + random() * 85, i, i + 3);
      image.data[i + 3] = 255;
    }
    c.putImageData(image, 0, 0);
  }, 'data');
  map.wrapS = map.wrapT = RepeatWrapping;
  map.repeat.set(3, 3);
  return map;
});
const traces = once(() => texture(2048, 1024, circuit('#fff', '#000'), 'data'));
const traceGloss = once(() => texture(2048, 1024, circuit('#6a6a6a', '#fff'), 'data'));

const make = (o: MeshPhysicalMaterialParameters) => new MeshPhysicalMaterial(o);

export const FINISH = {
  /** Coloured metal, turned on a lathe. */
  anodized: (color = '#fff') => make({ color, metalness: 1, roughness: 0.4, roughnessMap: spun(), clearcoat: 0.6, clearcoatRoughness: 0.22 }),
  steel: (color = '#c4cbd0') => make({ color, metalness: 1, roughness: 0.42, roughnessMap: spun() }),
  /** Bead-blasted aluminium. */
  aluminium: (color = '#c9ced3') => make({ color, metalness: 0.9, roughness: 0.55, roughnessMap: grain() }),
  /** Coloured metal with flat faces: brushing would look like wood on them. */
  milled: (color = '#fff') => make({ color, metalness: 0.95, roughness: 0.5, roughnessMap: grain(), clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.8 }),
  /** The kernel: polished, with circuit traces etched into it. */
  etched: (color: string) => make({
    color, metalness: 0.92, roughness: 0.62, roughnessMap: traceGloss(), bumpMap: traces(), bumpScale: 2.2,
    clearcoat: 0.4, clearcoatRoughness: 0.12,
  }),
  ceramic: (color = '#fff') => make({ color, metalness: 0, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.06 }),
  glass: (color = '#06090c') => make({ color, metalness: 0, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 }),
  matte: (color = '#14181c') => make({ color, metalness: 0, roughness: 0.78, roughnessMap: grain() }),
  /** Painted steel. */
  enamel: (color: string) => make({ color, metalness: 0.15, roughness: 0.5, roughnessMap: grain(), clearcoat: 0.35, clearcoatRoughness: 0.4 }),
  print: (map: Texture, roughness = 0.6) => make({ color: '#fff', map, roughness }),
  screen: (map: Texture) => make({ color: '#0a0a0a', emissive: '#fff', emissiveMap: map, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03 }),
} as const;

/** Keeps the colour the material was made with. */
export const own = (material: MeshPhysicalMaterial, glow?: number): Paint =>
  ({ material, fixed: material.color.clone(), shade: 1, ...(glow !== undefined && { glow }) });

/** A photo studio: dark walls and large soft lights. Metal looks like metal because of what it reflects. */
export function studio(): Scene {
  const scene = new Scene();
  const room = new Mesh(
    new SphereGeometry(20, 32, 20),
    new MeshBasicMaterial({
      side: BackSide,
      map: texture(16, 256, (c, w, h) => {
        const fade = c.createLinearGradient(0, 0, 0, h);
        for (const [at, tone] of [[0, '#b4bcc2'], [0.38, '#69737b'], [0.52, '#3b434a'], [0.62, '#59626a'], [1, '#8b9298']] as const) fade.addColorStop(at, tone);
        c.fillStyle = fade;
        c.fillRect(0, 0, w, h);
      }),
    }),
  );
  scene.add(room);
  const lamp = (color: string, power: number, size: [number, number, number], at: [number, number, number]) => {
    const mesh = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  lamp('#ffffff', 9, [9, 6, 0.1], [-3, 13, 5]);
  lamp('#fff0d8', 12, [2.2, 11, 0.1], [-12, 3, 6]);
  lamp('#e6f2ff', 8, [1.6, 12, 0.1], [12, 3, 4]);
  lamp('#ffffff', 5, [7, 2, 0.1], [4, 5, 13]);
  lamp('#d8ecff', 7, [10, 1.4, 0.1], [0, 5, -13]);
  // Black cards give the edges definition.
  lamp('#000000', 0, [1.4, 12, 0.1], [-8.5, 2, 9]);
  lamp('#000000', 0, [1.4, 12, 0.1], [9, 2, 8]);
  return scene;
}
