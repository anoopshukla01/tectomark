'use client';
import { useActionState, useEffect, useId, useRef, useState, useTransition, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { Paperclip, X } from 'lucide-react';
import { setTask, startUpload } from '@/app/actions';
import type { FileRef, FormState } from '@/lib/types';
import { waLink } from '@/lib/text';

type Action = (s: FormState, f: FormData) => Promise<FormState>;

/** A form wired to a server action. Keeps what was typed when something is wrong, clears it on success if asked. */
export function Form({ action, children, className, clear, quiet }: { action: Action; children: ReactNode; className?: string; clear?: boolean; quiet?: boolean }) {
  const [state, run, busy] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  const [round, setRound] = useState(0);
  useEffect(() => { if (state?.ok !== undefined && clear) { ref.current?.reset(); setRound((n) => n + 1); } }, [state, clear]);
  const [, start] = useTransition();
  return (
    // submitted by hand so React does not wipe the fields after an error
    <form ref={ref} key={clear ? round : 0} className={className} action={run} onSubmit={(e) => { e.preventDefault(); const sent = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter); start(() => run(sent)); }}>
      <fieldset disabled={busy} className="contents">{children}</fieldset>
      <Result state={state} quiet={quiet} />
    </form>
  );
}
function Result({ state, quiet }: { state: FormState; quiet?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <div aria-live="polite" className="basis-full empty:hidden">
      {state?.error && <p className="mt-2 font-medium text-bad">{state.error}</p>}
      {state?.ok && !quiet && <p className="mt-2 font-medium text-hl">{state.ok}</p>}
      {state?.link && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input readOnly value={state.link} className="in min-w-0 flex-1" aria-label="Link" onFocus={(e) => e.target.select()} />
          <button type="button" className="btn sm line" onClick={async () => { await navigator.clipboard.writeText(state.link!); setCopied(true); }}>{copied ? 'Copied' : 'Copy link'}</button>
          {state.phone && <a className="btn sm" target="_blank" rel="noreferrer" href={waLink(state.phone, `Your Tecto Mark portal is ready. Open this to choose a password: ${state.link}`)}>Send on WhatsApp</a>}
        </div>
      )}
    </div>
  );
}
export function Submit({ children, className = 'btn', ask, ...rest }: { children: ReactNode; className?: string; ask?: string; name?: string; value?: string; 'aria-label'?: string }) {
  const { pending } = useFormStatus();
  return <button {...rest} className={className} disabled={pending} onClick={ask ? (e) => { if (!confirm(ask)) e.preventDefault(); } : undefined}>{children}</button>;
}
/** A select that saves as soon as it changes. */
export function AutoSelect({ action, name, value, options, hidden, label }: { action: Action; name: string; value: string; options: [string, string][]; hidden: Record<string, string>; label: string }) {
  const [state, run, busy] = useActionState(action, null);
  return (
    <form action={run}>
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <select key={value} name={name} defaultValue={value} aria-label={label} className="in" aria-busy={busy} onChange={(e) => e.target.form!.requestSubmit()}>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
      {state?.error && <p role="alert" className="mt-1 text-bad">{state.error}</p>}
    </form>
  );
}
export function TaskCheck({ id, done, title }: { id: string; done: boolean; title: string }) {
  const [on, setOn] = useState(done), [, start] = useTransition();
  useEffect(() => setOn(done), [done]);
  return (
    <label className="flex flex-1 items-center gap-3 py-2.5">
      <input type="checkbox" className="size-5 flex-none accent-blue" checked={on} onChange={(e) => { const v = e.target.checked; setOn(v); start(async () => { if (!(await setTask(id, v))) setOn(!v); }); }} />
      <span className={on ? 'text-soft line-through' : ''}>{title}</span>
    </label>
  );
}

const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/avif,application/pdf,video/mp4,video/quicktime,video/webm,.zip,.txt,.csv,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.ai,.psd';
const TYPES: Record<string, string> = { zip: 'application/zip', ai: 'application/postscript', psd: 'image/vnd.adobe.photoshop', csv: 'text/csv', txt: 'text/plain' };
/** Uploads straight to storage as soon as a file is picked, then hands its address to the form. */
export function Files({ projectId, multiple = true, label = 'Attach files' }: { projectId: string; multiple?: boolean; label?: string }) {
  const [list, setList] = useState<(Partial<FileRef> & { key: string; name: string; pct: number; error?: string })[]>([]);
  const box = useId();
  const patch = (key: string, p: object) => setList((l) => l.map((f) => (f.key === key ? { ...f, ...p } : f)));
  const add = async (file: File) => {
    const key = crypto.randomUUID(), type = TYPES[file.name.split('.').pop()!.toLowerCase()] ?? file.type;
    setList((l) => [...(multiple ? l : []), { key, name: file.name, pct: 0 }]);
    try {
      const to = await startUpload(projectId, file.name, file.size);
      if (to.error || !to.url) return patch(key, { error: to.error });
      const status = await new Promise<number>((done, fail) => {
        const x = new XMLHttpRequest();
        x.open('PUT', to.url); x.setRequestHeader('content-type', type);
        x.upload.onprogress = (e) => patch(key, { pct: Math.round((e.loaded / e.total) * 100) });
        x.onload = () => done(x.status); x.onerror = fail; x.send(file);
      });
      if (status >= 300) return patch(key, { error: 'This type of file is not accepted.' });
      patch(key, { pct: 100, path: to.path, type, size: file.size });
    } catch { patch(key, { error: 'Upload stopped. Check your connection and add it again.' }); }
  };
  const busy = list.some((f) => !f.path && !f.error);
  return (
    <div className="min-w-0">
      <label htmlFor={box} className="inline-flex min-h-10 cursor-pointer items-center gap-2 font-medium hover:text-hl has-focus-visible:outline-3 has-focus-visible:outline-hl">
        <Paperclip size={19} aria-hidden /> {label}
        <input id={box} type="file" className="sr-only" accept={ACCEPT} multiple={multiple} onChange={(e) => { [...(e.target.files ?? [])].forEach(add); e.target.value = ''; }} />
      </label>
      {/* stops the form being sent while a file is still on its way */}
      {busy && <input required tabIndex={-1} aria-hidden className="pointer-events-none absolute h-px w-px opacity-0" onInvalid={(e) => e.currentTarget.setCustomValidity('Wait for the upload to finish.')} />}
      <ul aria-live="polite">{list.map((f) => (
        <li key={f.key} className="flex items-center gap-3 py-1 text-base">
          <span className="min-w-0 truncate">{f.name}</span>
          <span className={f.error ? 'text-bad' : 'text-soft'}>{f.error ?? (f.path ? 'Ready' : `${f.pct}%`)}</span>
          <button type="button" aria-label={`Remove ${f.name}`} className="p-2" onClick={() => setList((l) => l.filter((x) => x.key !== f.key))}><X size={16} /></button>
          {f.path && <input type="hidden" name="files" value={JSON.stringify({ path: f.path, name: f.name, type: f.type, size: f.size })} />}
        </li>))}
      </ul>
    </div>
  );
}
