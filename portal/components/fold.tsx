'use client';
import { useState, type ReactNode } from 'react';
/** An "add" or "edit" panel that opens in place. `open` is only the starting state, so a saved
    form never folds away with its result inside. */
export function Fold({ label, children, open = false, quiet }: { label: string; children: ReactNode; open?: boolean; quiet?: boolean }) {
  const [on, setOn] = useState(open);
  return (
    <details open={on} onToggle={(e) => setOn(e.currentTarget.open)} className="group/fold"><summary className={quiet ? 'link inline-block py-2' : 'btn sm line group-open/fold:mb-4'}>{label}</summary><div className={quiet ? 'pt-2 pb-5' : 'panel'}>{children}</div></details>
  );
}
