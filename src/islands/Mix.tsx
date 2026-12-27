import { useStore } from '@nanostores/react';
import type { Copy } from '../content/es';
import { outcomeFor, verdictFor } from '../stage/facts';
import { $scene, type KernelChoice, type UserlandChoice } from '../stage/state';

interface ChoiceProps<T extends string> {
  name: string; legend: string; options: Record<T, string>; value: T; onChange: (value: T) => void;
}

function Choice<T extends string>({ name, legend, options, value, onChange }: ChoiceProps<T>) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div className="choice-options">
        {(Object.keys(options) as T[]).map((id) => (
          <label key={id} data-piece={`${name}-${id}`}>
            <input type="radio" name={name} value={id} checked={value === id} onChange={() => onChange(id)} />
            <span>{options[id]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Mix({ copy }: { copy: Copy['mix'] }) {
  const { kernel, userland } = useStore($scene);
  const verdict = copy.verdicts[verdictFor(kernel, userland)];
  const outcome = outcomeFor(kernel, userland);
  return (
    <div className="mix">
      <Choice<KernelChoice> name="kernel" legend={copy.kernelLabel} options={copy.kernels} value={kernel}
        onChange={(v) => $scene.setKey('kernel', v)} />
      <Choice<UserlandChoice> name="userland" legend={copy.userlandLabel} options={copy.userlands} value={userland}
        onChange={(v) => $scene.setKey('userland', v)} />
      <div className="verdict" data-outcome={outcome} aria-live="polite">
        <p className="verdict-outcome">{copy.outcomes[outcome]}</p>
        <h3>{verdict.name}</h3>
        <p>{verdict.text}</p>
      </div>
    </div>
  );
}
