'use client';
export function Trouble({ reset }: { reset: () => void }) {
  return <div className="shell py-16"><h1>This page did not load</h1><p className="mt-3 mb-6 max-w-[50ch]">The connection to your project data dropped. Nothing was lost.</p><button className="btn" onClick={reset}>Try again</button></div>;
}
