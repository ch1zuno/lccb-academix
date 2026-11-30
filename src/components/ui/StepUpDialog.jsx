import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { Button } from './button';
import { Input } from './input';
import { focusFirst, trapTabKey } from '../../lib/focusTrap';
import api from '../../api';

/**
 * Reusable Superadmin step-up verification modal.
 * Opens whenever a privileged API call returns 403 { code: 'STEP_UP_REQUIRED' },
 * mints a 10-minute in-memory X-Step-Up-Token, and automatically retries the action.
 */
export function StepUpDialog({ prompt, onClose }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!prompt) return undefined;
    setValue('');
    setError('');
    const prevFocus = document.activeElement;
    const timer = setTimeout(() => focusFirst(dialogRef.current, '#step-up-credential'), 20);
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) {
        e.stopPropagation();
        onClose?.();
        return;
      }
      trapTabKey(e, dialogRef.current);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus?.();
    };
  }, [prompt, busy, onClose]);

  if (!prompt) return null;

  const submit = async (e) => {
    e.preventDefault();
    if (!value.trim() || busy) return;
    setError('');
    setBusy(true);
    try {
      const body = prompt.totpEnabled ? { code: value.trim() } : { password: value };
      const res = await api.post('/auth/step-up', body);
      api.setStepUpToken(res.stepUpToken, res.expiresIn || 600);
      const retry = prompt.retryFn;
      onClose?.();
      await retry();
    } catch (err) {
      setError(err?.message || 'Verification failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-ink/45 p-4"
      onClick={() => { if (!busy) onClose?.(); }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="step-up-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] border-2 border-ink bg-paper text-ink shadow-[6px_6px_0_var(--color-ink)]"
      >
        <div className="flex items-center gap-2 border-b-2 border-ink bg-gold px-5 py-3 text-ink">
          <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={2.2} />
          <h2 id="step-up-title" className="font-display text-[16px] font-extrabold tracking-[-0.02em]">
            Confirm administrator identity
          </h2>
        </div>
        <form onSubmit={submit} className="space-y-4 p-5">
          <p className="text-[13px] leading-snug text-muted-foreground">
            {prompt.totpEnabled
              ? 'Enter your 6-digit authenticator code (or a recovery code) to authorize this action.'
              : 'Re-enter your administrator password to authorize this action.'}
          </p>
          <div>
            <label htmlFor="step-up-credential" className="field-label">
              {prompt.totpEnabled ? 'Authenticator or recovery code' : 'Password'}
            </label>
            <Input
              id="step-up-credential"
              type={prompt.totpEnabled ? 'text' : 'password'}
              inputMode={prompt.totpEnabled ? 'numeric' : undefined}
              autoComplete={prompt.totpEnabled ? 'one-time-code' : 'current-password'}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={prompt.totpEnabled ? '123456' : 'Enter your password'}
              disabled={busy}
            />
          </div>
          {error && (
            <p role="alert" className="border-2 border-ink bg-surface-alert px-3 py-2 text-[13px] font-semibold text-destructive">
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy || !value.trim()}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Verify &amp; continue
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StepUpDialog;
