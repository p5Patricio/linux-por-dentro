import { GROUNDS } from './grounds';
import { $scene, type Chapter, type EventId, type SceneState } from './state';

/** Follows the scroll: tells the machine which chapter and which event is being read. */
export function trackScroll() {
  const chapters = [...document.querySelectorAll<HTMLElement>('[data-chapter]')];
  const events = [...document.querySelectorAll<HTMLElement>('[data-event]')];
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav]')];
  const narrow = matchMedia('(max-width: 899px)');

  const lastAbove = (elements: HTMLElement[], line: number) => {
    let found = elements[0]!;
    for (const el of elements) if (el.getBoundingClientRect().top <= line) found = el;
    return found;
  };

  let queued = false;
  const read = () => {
    queued = false;
    // On small screens the machine covers the upper part, so the reading line sits lower.
    const line = innerHeight * (narrow.matches ? 0.62 : 0.58);
    const chapter = lastAbove(chapters, line).dataset.chapter as Chapter;
    const event = lastAbove(events, line).dataset.event as EventId;
    const now = $scene.get();
    if (now.chapter === chapter && now.event === event) return;
    $scene.set({ ...now, chapter, event });
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(read);
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('hashchange', queue);

  let shown: Chapter | null = null;
  $scene.subscribe(({ chapter, installed }) => {
    document.documentElement.toggleAttribute('data-installed', installed);
    if (chapter === shown) return;
    shown = chapter;
    const { light, dark } = GROUNDS[chapter];
    const root = document.documentElement;
    root.style.setProperty('--ground', `light-dark(${light.bg}, ${dark.bg})`);
    root.style.setProperty('--fg', `light-dark(${light.fg}, ${dark.fg})`);
    root.dataset.chapter = chapter;
    for (const a of links) {
      if (a.dataset.nav === chapter) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  });
  read();
}

/** Keeps a list of `<details>` and one field of the scene showing the same choice. */
export function bindPicker(list: HTMLElement) {
  const field = list.dataset.picker as 'piece' | 'segment' | 'person';
  const items = [...list.querySelectorAll<HTMLDetailsElement>('details')];
  for (const item of items) {
    item.addEventListener('toggle', () => {
      const id = item.dataset.id as SceneState[typeof field];
      const now = $scene.get()[field];
      if (item.open && now !== id) $scene.setKey(field, id as never);
      else if (!item.open && now === id) $scene.setKey(field, null as never);
    });
  }
  $scene.subscribe((state) => {
    for (const item of items) {
      const open = state[field] === item.dataset.id;
      if (item.open === open) continue;
      item.open = open;
      // Chosen on the model: bring its text into view.
      if (open) item.scrollIntoView({ block: 'nearest' });
    }
  });
}
