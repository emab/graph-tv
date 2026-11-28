import { useState } from 'react';
import { FaCheck, FaExclamationCircle, FaLink } from 'react-icons/fa';

type CopyLinkButtonProps = {
  showId: number;
  anchor?: string;
  label?: string;
};

const fallbackCopy = (value: string) => {
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  textarea.remove();

  if (!copied) throw new Error('Clipboard unavailable');
};

export const CopyLinkButton = ({
  showId,
  anchor,
  label = 'Copy link',
}: CopyLinkButtonProps) => {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const copyLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('showId', String(showId));
    url.hash = anchor ? `#${anchor}` : '';

    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(url.toString());
        } catch {
          fallbackCopy(url.toString());
        }
      } else {
        fallbackCopy(url.toString());
      }
      setStatus('copied');
    } catch {
      setStatus('error');
    }

    window.setTimeout(() => setStatus('idle'), 1800);
  };

  return (
    <button
      type="button"
      onClick={() => void copyLink()}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-xs text-slate-400 transition hover:border-cyan-200/30 hover:bg-cyan-200/[0.06] hover:text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-200/40"
      aria-live="polite"
      aria-label={status === 'copied' ? 'Link copied' : status === 'error' ? 'Copy failed' : label}
      title={status === 'copied' ? 'Link copied' : status === 'error' ? 'Copy failed' : label}
    >
      {status === 'copied' ? (
        <FaCheck aria-hidden="true" />
      ) : status === 'error' ? (
        <FaExclamationCircle aria-hidden="true" />
      ) : (
        <FaLink aria-hidden="true" />
      )}
    </button>
  );
};
