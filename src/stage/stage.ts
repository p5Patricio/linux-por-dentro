import {
  Color, DirectionalLight, HemisphereLight, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, Plane,
  PMREMGenerator, Raycaster, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, type Object3D,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { deriveScene, KERNEL_RADIUS, LID_HINGE, SERVER_AT, SHELL_RADII } from './derive';
import { RELEASES } from './facts';
import { GROUNDS, TEXT_SIDE } from './grounds';
import { buildMachine, type Paint } from './machine';
import { Springs } from './spring';
import { $scene, LAYERS, SHELLS, type Layer, LAPTOP_PARTS, SERVER_NODES, type SceneState, type Segment } from './state';
import { $theme } from './theme';

const WIDE = '(min-width: 900px)';
const FOV = 28;
const SNAP_DISTANCE = 1.5;

export function mountStage(host: HTMLElement) {
  const canvas = host.querySelector('canvas')!;
  const tags = new Map<Layer, HTMLElement>();
  for (const el of host.querySelectorAll<HTMLElement>('[data-tag]')) tags.set(el.dataset.tag as Layer, el);

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = SRGBColorSpace;
  // Neutral keeps the paint colours, which carry the meaning here: red is GNU, yellow is Linux.
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
  scene.environmentIntensity = 0.42;
  pmrem.dispose();

  const key = new DirectionalLight('#fff6e6', 2.1);
  key.position.set(-5, 9, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6.5, bottom: -6.5, near: 1, far: 24 });
  scene.add(key, new HemisphereLight('#ffffff', '#9fb8c6', 0.55));

  const machine = buildMachine();
  scene.add(machine.root, machine.reference);

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  const springs = new Springs();
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia(WIDE);
  const turn = { yaw: 0, pitch: 0 };
  const size = { w: 1, h: 1 };
  const color = new Color();
  const ground = new Color();
  let state: SceneState = $scene.get();
  let drag: null | { kind: 'turn' | 'kernel'; x: number; y: number; moved: number } = null;
  const held = new Vector3();

  // --- Targets -------------------------------------------------------------

  /** The kernel goes over the rim, drops into its seat, and only then do the shells close. */
  let entry: 'over' | 'drop' | null = null;
  let entryTimer = 0;
  function enter() {
    entry = 'over';
    clearTimeout(entryTimer);
    entryTimer = window.setTimeout(() => {
      entry = 'drop';
      retarget();
      entryTimer = window.setTimeout(() => { entry = null; retarget(); }, 420);
    }, 480);
  }

  function retarget(snap = calm.matches) {
    const t = deriveScene(entry ? { ...state, installed: false } : state);
    if (entry) {
      Object.assign(t.kernel, { x: 0, y: entry === 'over' ? 1.5 : 0, z: 0 });
      // Tux jumps off to the raised lid.
      Object.assign(t.tux, { x: 0, y: t.layers.apps.up + SHELL_RADII.apps[1], z: 0 });
    }
    const v: Record<string, number> = {};
    const paint = (name: string, hex: string) => {
      color.set(hex);
      v[`${name}.r`] = color.r;
      v[`${name}.g`] = color.g;
      v[`${name}.b`] = color.b;
    };
    for (const s of SHELLS) {
      const l = t.layers[s];
      Object.assign(v, { [`${s}.present`]: l.present, [`${s}.up`]: l.up, [`${s}.down`]: l.down, [`${s}.dim`]: l.dim });
      paint(s, l.color);
    }
    Object.assign(v, {
      'toolchain.present': t.toolchain.present, 'toolchain.dim': t.toolchain.dim, 'toolchain.turn': t.toolchain.turn,
      'kernel.present': t.kernel.present, 'kernel.scale': t.kernel.scale, 'kernel.split': t.kernel.split, 'kernel.dim': t.kernel.dim,
      'signal.on': t.signal.on, 'signal.x': t.signal.x, 'signal.y': t.signal.y, 'signal.z': t.signal.z,
      'tux.on': t.tux.on, 'tux.x': t.tux.x, 'tux.y': t.tux.y, 'tux.z': t.tux.z,
      'laptop.on': t.laptop.on, 'laptop.open': t.laptop.open,
      'server.on': t.server.on, 'server.crowd': t.server.crowd, 'server.down': t.server.down,
      ghost: t.ghost, reference: t.reference,
      yaw: t.camera.yaw + turn.yaw, pitch: t.camera.pitch + turn.pitch, tilt: t.camera.tilt, fit: t.camera.fit, lookY: t.camera.y,
      shift: wide.matches ? (TEXT_SIDE[state.chapter] === 'left' ? 0.22 : -0.22) : 0,
    });
    if (drag?.kind === 'kernel') {
      Object.assign(v, { 'kernel.x': held.x, 'kernel.y': held.y, 'kernel.z': held.z });
      Object.assign(v, { 'tux.x': held.x, 'tux.y': held.y + KERNEL_RADIUS - 0.04, 'tux.z': held.z });
    }
    else Object.assign(v, { 'kernel.x': t.kernel.x, 'kernel.y': t.kernel.y, 'kernel.z': t.kernel.z });
    paint('toolchain', t.toolchain.color);
    paint('kernel', t.kernel.color);
    const currentGround = GROUNDS[state.chapter][$theme.get()];
    paint('ground', currentGround.bg);
    machine.ghost.material.color.set(currentGround.fg);
    for (const id of LAPTOP_PARTS) v[`laptop.${id}`] = id === t.laptop.lit ? 0 : 0.5;
    for (const id of SERVER_NODES) v[`server.${id}`] = id === t.server.lit ? 0 : 0.5;
    for (const { id } of machine.kernel.segments) {
      const chosen = t.kernel.segment;
      v[`${id}.pop`] = chosen === id ? 1 : 0;
      v[`${id}.dim`] = chosen && chosen !== id ? 0.6 : 0;
    }
    springs.set(v, snap);
    wake();
  }

  // --- Drawing (only while something moves) ----------------------------------

  let frame = 0;
  let last = 0;
  function wake() {
    if (frame || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    frame = 0;
    const seconds = Math.min(0.2, Math.max(0.001, (now - last) / 1000));
    last = now;
    const moving = springs.step(seconds);
    draw();
    if (!moving) return;
    adapt(seconds);
    frame = requestAnimationFrame(tick);
  }

  /** Trades sharpness for smooth motion on graphics chips that cannot keep up. */
  let detail = Math.min(devicePixelRatio, 2);
  let slow = 0;
  function adapt(seconds: number) {
    slow = seconds > 1 / 32 ? slow + 1 : Math.max(0, slow - 1);
    if (slow < 12 || detail <= 1) return;
    slow = 0;
    detail = Math.max(1, detail * 0.75);
    renderer.setPixelRatio(detail);
  }

  function apply(paints: Paint[], name: string, dim: number) {
    for (const p of paints) {
      if (p.fixed) p.material.color.copy(p.fixed);
      else p.material.color.setRGB(springs.get(`${name}.r`), springs.get(`${name}.g`), springs.get(`${name}.b`)).multiplyScalar(p.shade);
      p.material.color.lerp(ground, Math.min(1, Math.max(0, dim)) * 0.72);
    }
  }
  const show = (o: Object3D, amount: number) => {
    o.visible = amount > 0.01;
    o.scale.setScalar(Math.max(0.01, amount));
  };

  function draw() {
    const g = (k: string) => springs.get(k);
    ground.setRGB(g('ground.r'), g('ground.g'), g('ground.b'));

    for (const s of SHELLS) {
      const { top, bottom, paints } = machine.shells[s];
      show(top, g(`${s}.present`));
      show(bottom, g(`${s}.present`));
      top.position.y = g(`${s}.up`);
      bottom.position.y = -g(`${s}.down`);
      // Halves that have moved off screen must not cast shadows on what is left.
      if (top.position.y > 8) top.visible = false;
      if (bottom.position.y < -8) bottom.visible = false;
      apply(paints, s, g(`${s}.dim`));
    }

    show(machine.toolchain.group, g('toolchain.present'));
    machine.toolchain.group.rotation.y = g('toolchain.turn');
    apply(machine.toolchain.paints, 'toolchain', g('toolchain.dim'));

    const { kernel } = machine;
    show(kernel.group, g('kernel.present') * g('kernel.scale'));
    kernel.group.position.set(g('kernel.x'), g('kernel.y'), g('kernel.z'));
    const split = Math.max(0, g('kernel.split'));
    for (const seg of kernel.segments) {
      seg.group.position.copy(seg.direction).multiplyScalar(split * (1 + g(`${seg.id}.pop`) * 0.9));
      seg.group.position.y = g(`${seg.id}.pop`) * 0.12;
      show(seg.emblem, Math.min(1, Math.max(0, (split - 0.2) * 5)));
      apply([seg.paint], 'kernel', Math.max(g('kernel.dim'), g(`${seg.id}.dim`)));
    }
    apply([kernel.inkPaint], 'kernel', g('kernel.dim'));

    machine.ghost.group.visible = g('ghost') > 0.02;
    // Only what is still missing keeps its outline.
    for (const id of [...SHELLS, 'kernel'] as const) {
      for (const line of machine.ghost.outlines[id]) line.visible = g(`${id}.present`) < 0.5;
    }
    machine.ghost.material.opacity = Math.min(1, Math.max(0, g('ghost'))) * 0.75;

    const { tux, laptop, server } = machine;
    show(tux.group, g('tux.on'));
    tux.group.position.set(g('tux.x'), g('tux.y'), g('tux.z'));
    // Always looks at the reader, whichever way the machine turns.
    tux.group.rotation.set(0, 0.22 - g('yaw'), 0);

    show(laptop.group, g('laptop.on'));
    if (laptop.group.visible) {
      // A closed lid rests on the keys instead of cutting through them.
      laptop.lid.position.y = LID_HINGE[1] + (1 - g('laptop.open')) * 0.15;
      laptop.lid.rotation.x = -0.2 + (1 - g('laptop.open')) * (Math.PI / 2 + 0.2);
      apply(laptop.fixed, '', 0.3);
      for (const [id, paints] of Object.entries(laptop.parts)) apply(paints, '', g(`laptop.${id}`));
    }
    show(server.group, g('server.on'));
    if (server.group.visible) {
      apply(server.fixed, '', 0.25);
      for (const [id, paints] of Object.entries(server.parts)) apply(paints, '', g(`server.${id}`));
      for (const phone of server.crowd) show(phone, g('server.crowd'));
      server.app.rotation.z = g('server.down') * -0.5;
      server.app.position.y = SERVER_AT.app[1] - g('server.down') * 0.12;
    }

    show(machine.signal, g('signal.on'));
    machine.signal.position.set(g('signal.x'), g('signal.y'), g('signal.z'));

    const first = Math.cbrt(RELEASES[0].lines / RELEASES[RELEASES.length - 1]!.lines) * 2.7;
    show(machine.reference, Math.max(0, g('reference')) * first);
    machine.reference.position.set(2.35, -2.6, 0);

    machine.root.rotation.set(0, g('yaw'), g('tilt'), 'ZYX');
    placeCamera();
    renderer.render(scene, camera);
    placeTags();
  }

  function placeCamera() {
    const { w, h } = size;
    const room = wide.matches ? (w * 0.56) / h : w / h;
    const distance = springs.get('fit') / Math.tan((FOV * Math.PI) / 360) / Math.min(1, room);
    const pitch = Math.min(1.45, Math.max(-0.6, springs.get('pitch')));
    const y = springs.get('lookY');
    camera.position.set(0, y + Math.sin(pitch) * distance, Math.cos(pitch) * distance);
    camera.lookAt(0, y, 0);
    camera.aspect = w / h;
    camera.setViewOffset(w, h, -springs.get('shift') * w, 0, w, h);
    camera.updateMatrixWorld();
  }

  const anchor = new Vector3();
  const signalTag = host.querySelector<HTMLElement>('[data-signal]')!;
  const stopNames = JSON.parse(signalTag.dataset.signal!) as Record<'trace' | 'laptop' | 'server', Record<string, string>>;
  function placeTags() {
    const { chapter } = state;
    const tracing = chapter === 'trace' || chapter === 'laptop' || chapter === 'server';
    host.classList.toggle('has-signal', tracing);
    if (tracing) {
      const stop = { trace: state.stop, laptop: state.part, server: state.node }[chapter];
      signalTag.textContent = stopNames[chapter][stop]!;
      machine.signal.getWorldPosition(anchor).project(camera);
      const x = ((anchor.x + 1) / 2) * size.w;
      const y = ((1 - anchor.y) / 2) * size.h;
      signalTag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) ${x > size.w * 0.62 ? 'translate(calc(-100% - 1.1rem), -50%)' : 'translate(1.1rem, -50%)'}`;
    }
    const visible = state.chapter === 'pieces';
    host.classList.toggle('has-tags', visible);
    if (!visible) return;
    const project = (x: number, y: number) => {
      anchor.set(x, y, 0).project(camera);
      return [((anchor.x + 1) / 2) * size.w, ((1 - anchor.y) / 2) * size.h] as const;
    };
    // Names share one column; a line of its own length ties each one to its piece.
    for (const layer of LAYERS) {
      const tag = tags.get(layer);
      if (!tag) continue;
      // Small screens only have room for the chosen piece.
      tag.classList.toggle('is-chosen', state.piece === layer);
      let edge = 3.05;
      let y = -0.2;
      if (layer === 'kernel') [edge, y] = [KERNEL_RADIUS * 0.95, 0.32];
      else if (layer !== 'toolchain') [edge, y] = [SHELL_RADII[layer][1] + 0.05, springs.get(`${layer}.up`) + 0.4];
      const [from, top] = project(edge, y);
      const [column] = project(wide.matches ? 3.3 : 2.6, y);
      tag.style.setProperty('--lead', `${(column - from).toFixed(1)}px`);
      tag.style.transform = `translate(${from.toFixed(1)}px, ${top.toFixed(1)}px) translateY(-50%)`;
    }
  }

  // --- Pointer ---------------------------------------------------------------

  const ray = new Raycaster();
  const point = new Vector2();
  const plane = new Plane();
  const kernelAt = new Vector3();

  function aim(e: { clientX: number; clientY: number }) {
    const box = canvas.getBoundingClientRect();
    point.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    ray.setFromCamera(point, camera);
  }
  function pick(e: { clientX: number; clientY: number }): { layer?: Layer; segment?: Segment } | null {
    aim(e);
    const hit = ray.intersectObject(machine.root, true).find((h) => {
      for (let o: Object3D | null = h.object; o; o = o.parent) if (!o.visible) return false;
      return h.object.userData.layer;
    });
    return hit ? hit.object.userData : null;
  }
  const grabbable = () => state.chapter === 'hero' && !state.installed;
  function overKernel(e: { clientX: number; clientY: number }) {
    aim(e);
    machine.kernel.group.getWorldPosition(kernelAt);
    return ray.ray.distanceToPoint(kernelAt) < KERNEL_RADIUS * 1.15;
  }

  canvas.addEventListener('touchstart', (e) => {
    // Keeps the page still while the kernel is being dragged.
    if (grabbable() && overKernel(e.touches[0]!)) e.preventDefault();
  }, { passive: false });

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const kind = grabbable() && overKernel(e) ? 'kernel' : 'turn';
    if (kind === 'kernel') {
      held.copy(machine.kernel.group.position);
      camera.getWorldDirection(plane.normal);
      plane.setFromNormalAndCoplanarPoint(plane.normal, kernelAt);
    }
    drag = { kind, x: e.clientX, y: e.clientY, moved: 0 };
    canvas.setPointerCapture(e.pointerId);
    host.classList.add('is-dragging');
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drag) {
      const free = grabbable() ? overKernel(e) : (state.chapter === 'pieces' || state.chapter === 'kernel') && pick(e);
      canvas.style.cursor = free ? (grabbable() ? 'grab' : 'pointer') : '';
      return;
    }
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (drag.kind === 'kernel') {
      aim(e);
      if (ray.ray.intersectPlane(plane, held)) {
        // Measured on screen, because depth is hard to judge while dragging.
        machine.root.worldToLocal(held);
        const seat = new Vector3().applyMatrix4(machine.root.matrixWorld);
        if (ray.ray.distanceToPoint(seat) < SNAP_DISTANCE) {
          release();
          $scene.setKey('installed', true);
          return;
        }
      }
    } else {
      turn.yaw += dx * 0.008;
      turn.pitch = Math.min(0.8, Math.max(-0.8, turn.pitch + dy * 0.005));
    }
    retarget();
  });

  function release() {
    drag = null;
    host.classList.remove('is-dragging');
  }
  canvas.addEventListener('pointerup', (e) => {
    const click = drag?.kind === 'turn' && drag.moved < 6;
    release();
    if (click) {
      const hit = pick(e);
      if (hit?.layer && state.chapter === 'pieces') $scene.setKey('piece', hit.layer);
      if (hit?.segment && state.chapter === 'kernel') $scene.setKey('segment', hit.segment);
    }
    retarget();
  });
  canvas.addEventListener('pointercancel', () => { release(); retarget(); });

  // --- Lifecycle ---------------------------------------------------------------

  $scene.subscribe((next) => {
    if (next.chapter !== state.chapter) {
      turn.yaw = turn.pitch = 0;
      entry = null;
      clearTimeout(entryTimer);
    }
    if (next.chapter === 'hero' && next.installed && !state.installed && !calm.matches) enter();
    if (!next.installed) {
      entry = null;
      clearTimeout(entryTimer);
    }
    state = { ...next };
    retarget();
  });
  $theme.listen((theme) => {
    const currentGround = GROUNDS[state.chapter][theme];
    color.set(currentGround.bg);
    springs.set({ 'ground.r': color.r, 'ground.g': color.g, 'ground.b': color.b }, true);
    machine.ghost.material.color.set(currentGround.fg);
    draw();
  });
  wide.addEventListener('change', () => retarget());
  document.addEventListener('visibilitychange', wake);
  canvas.addEventListener('webglcontextrestored', wake);
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    Object.assign(size, { w, h });
    renderer.setPixelRatio(detail);
    renderer.setSize(w, h, false);
    draw();
  }).observe(host);
  host.classList.add('is-ready');
  if (import.meta.env.DEV) Object.assign(window, { stageDebug: { renderer, draw } });
}
