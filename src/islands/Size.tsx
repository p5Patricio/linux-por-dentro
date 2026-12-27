import { useStore } from '@nanostores/react';
import type { Copy } from '../content/es';
import { paperHeight, RELEASES } from '../stage/facts';
import { $scene } from '../stage/state';

export default function Size({ copy }: { copy: Copy['size'] }) {
  const { release } = useStore($scene);
  const { version, year, lines } = RELEASES[release]!;
  const format = (n: number, digits = 0) =>
    new Intl.NumberFormat(copy.locale, { maximumFractionDigits: digits }).format(n);
  const metres = paperHeight(lines);
  const height = metres < 1
    ? `${format(metres * 100)} ${copy.centimetres}`
    : `${format(metres, metres < 10 ? 1 : 0)} ${copy.metres}`;
  const name = copy.version.replace('{v}', version).replace('{y}', String(year));

  return (
    <div className="size">
      <p className="size-number"><strong>{format(lines)}</strong> {copy.lines}</p>
      <label className="size-control">
        <span>{copy.slider}: <b>{name}</b></span>
        <input type="range" min={0} max={RELEASES.length - 1} step={1} value={release}
          aria-valuetext={`${name}: ${format(lines)} ${copy.lines}`}
          onChange={(e) => $scene.setKey('release', Number(e.target.value))} />
      </label>
      <p>{copy.paper.replace('{h}', height)} {copy.reference}</p>
      <p className="note">{copy.note}</p>
    </div>
  );
}
