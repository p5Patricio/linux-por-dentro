import { useEffect, useState } from 'react';
import type { Copy } from '../content/es';
import { $scene, type TraceStop } from '../stage/state';

const ORDER: TraceStop[] = ['apps', 'bash', 'coreutils', 'glibc', 'kernel', 'chip'];

export default function Trace({ copy }: { copy: Copy['trace'] }) {
  const [commandId, setCommand] = useState(copy.commands[0]!.id);
  const [index, setIndex] = useState(0);
  const { steps } = copy.commands.find((c) => c.id === commandId)!;
  const step = steps[index]!;
  const last = index === steps.length - 1;

  useEffect(() => {
    $scene.set({ ...$scene.get(), stop: step.stop, returning: step.returning ?? false });
  }, [step]);

  return (
    <div className="trace">
      <fieldset className="choice">
        <legend>{copy.choose}</legend>
        <div className="choice-options">
          {copy.commands.map((c) => (
            <label key={c.id}>
              <input type="radio" name="command" checked={c.id === commandId} onChange={() => { setCommand(c.id); setIndex(0); }} />
              <span className="mono">{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <ol className="stops" aria-hidden="true">
        {ORDER.map((stop) => <li key={stop} data-on={stop === step.stop || undefined}>{copy.stops[stop]}</li>)}
      </ol>

      <div className="actions">
        <button type="button" className="button quiet" aria-disabled={index === 0} onClick={() => setIndex(Math.max(0, index - 1))}>{copy.back}</button>
        <button type="button" className="button" onClick={() => setIndex(last ? 0 : index + 1)}>{last ? copy.again : copy.next}</button>
      </div>

      <div className="step" aria-live="polite">
        <p className="step-count">
          {copy.progress.replace('{n}', String(index + 1)).replace('{total}', String(steps.length))}: {copy.stops[step.stop]}
        </p>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
        {step.code && <pre tabIndex={0}><code>{step.code}</code></pre>}
      </div>
    </div>
  );
}
