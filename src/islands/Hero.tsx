import { useStore } from '@nanostores/react';
import type { Copy } from '../content/es';
import { $scene } from '../stage/state';

export default function Hero({ copy }: { copy: Copy['hero'] }) {
  const { installed } = useStore($scene);
  const toggle = () => $scene.setKey('installed', !installed);
  return (
    <div className="hero-copy">
      <h1>{copy.title}</h1>
      <div aria-live="polite" className="hero-status">
        {installed ? <p className="lead"><strong>{copy.doneTitle}</strong> {copy.done}</p> : <p className="lead">{copy.lead}</p>}
      </div>
      <div className="actions">
        <button type="button" className={installed ? 'button quiet' : 'button'} data-arrow={installed ? undefined : 'down'} onClick={toggle}>
          {installed ? copy.remove : copy.install}
        </button>
        {installed && <a className="button" data-arrow="right" href="#history">{copy.next}</a>}
      </div>
      {!installed && <p className="hint">{copy.hint}</p>}
    </div>
  );
}
