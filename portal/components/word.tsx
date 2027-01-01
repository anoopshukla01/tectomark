import { letters } from '@/lib/word';
import { STATUS } from '@/lib/format';
import type { Status } from '@/lib/types';

/** A word in the site's block letters. `share` is how much of it has grown tall. */
export function Word({ text, share = 1, max = 250, className = '', label }: { text: string; share?: number; max?: number; className?: string; label?: string }) {
  const w = letters(text, share, max);
  return (
    <svg viewBox={`0 0 ${w.width} ${w.height}`} preserveAspectRatio="xMinYMin meet" className={`word ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {w.letters.map((l, i) => (
        <g key={i} transform={`translate(${l.x} 0)`}>
          <path d={l.d} className={l.done ? 'up' : 'idle'} style={l.done ? ({ '--from': `path("${l.from}")`, '--wait': `${i * 55}ms` } as React.CSSProperties) : undefined} />
        </g>
      ))}
    </svg>
  );
}
/** The project's stage, growing letter by letter with its real progress. */
export const StageWord = ({ status, progress, className }: { status: Status; progress: number; className?: string }) => (
  <Word text={STATUS[status].word} share={progress / 100} className={className} label={`${STATUS[status].label}, ${progress}% complete`} />
);
