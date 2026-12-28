import { useEffect, useState } from 'react';
import type { Copy, Step } from '../content/es';
import { $scene, type LaptopPart, type SceneState, type ServerNode, type TraceStop } from '../stage/state';

type Chapter = 'trace' | 'laptop' | 'server';
interface Props<C extends Chapter> { chapter: C; copy: Copy[C]; controls: Copy['steps'] }

/** What a step changes in the scene. */
function sceneFor(chapter: Chapter, step: Step<string>): Partial<SceneState> {
  switch (chapter) {
    case 'trace': return { stop: step.stop as TraceStop, returning: step.returning ?? false };
    case 'laptop': return { part: step.stop as LaptopPart, asleep: step.asleep ?? false };
    case 'server': return { node: step.stop as ServerNode, load: step.load ?? null };
  }
}

/** Walks through a process one step at a time while the 3D model shows where it is. */
export default function Steps<C extends Chapter>({ chapter, copy, controls }: Props<C>) {
  const stops = copy.stops as Record<string, string>;
  const [commandId, setCommand] = useState(copy.commands[0]!.id);
  const [index, setIndex] = useState(0);
  const steps: Step<string>[] = copy.commands.find((c) => c.id === commandId)!.steps;
  const step = steps[index]!;
  const last = index === steps.length - 1;

  useEffect(() => {
    $scene.set({ ...$scene.get(), ...sceneFor(chapter, step) });
  }, [chapter, step]);

  return (
    <div className="trace">
      <fieldset className="choice">
        <legend>{copy.choose}</legend>
        <div className="choice-options">
          {copy.commands.map((c) => (
            <label key={c.id}>
              <input type="radio" name={`${chapter}-command`} checked={c.id === commandId} onChange={() => { setCommand(c.id); setIndex(0); }} />
              <span className={chapter === 'trace' ? 'mono' : undefined}>{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <ol className="stops" aria-hidden="true">
        {Object.entries(stops).map(([stop, name]) => <li key={stop} data-on={stop === step.stop || undefined}>{name}</li>)}
      </ol>

      <div className="actions">
        <button type="button" className="button quiet" aria-disabled={index === 0} onClick={() => setIndex(Math.max(0, index - 1))}>{controls.back}</button>
        <button type="button" className="button" data-arrow={last ? undefined : 'right'} onClick={() => setIndex(last ? 0 : index + 1)}>{last ? controls.again : controls.next}</button>
      </div>

      <div className="step" aria-live="polite">
        <p className="step-count">
          {controls.progress.replace('{n}', String(index + 1)).replace('{total}', String(steps.length))}: {stops[step.stop]}
        </p>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
        {step.code && <pre tabIndex={0}><code>{step.code}</code></pre>}
      </div>
    </div>
  );
}
