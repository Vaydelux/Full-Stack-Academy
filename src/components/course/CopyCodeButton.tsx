'use client';

import { useState } from 'react';
import { AlertCircle, Check, Copy } from 'lucide-react';

export function CopyCodeButton({ code }: { code: string }) {
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'failed'>('idle');

  async function copy() {
    setStatus('copying');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(code);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={status === 'copying'}
        onClick={copy}
        className={
          'inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md transition-all active:scale-[0.97] disabled:opacity-50 ' +
          (status === 'copied'
            ? 'border-emerald-400/35 bg-emerald-400/15 text-emerald-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
            : 'border-white/16 bg-white/[0.08] text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:border-white/28 hover:bg-white/[0.15]')
        }
      >
        {status === 'copied' ? (
          <Check aria-hidden="true" size={12} className="text-emerald-300" />
        ) : status === 'failed' ? (
          <AlertCircle aria-hidden="true" size={12} className="text-amber-300" />
        ) : (
          <Copy aria-hidden="true" size={12} className="opacity-80" />
        )}
        Copy code
      </button>
      <span role="status" className="text-xs font-medium text-slate-300">
        {status === 'copied' ? 'Copied' : status === 'failed' ? 'Select and copy the code manually.' : ''}
      </span>
    </div>
  );
}
