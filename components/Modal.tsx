import { createPortal } from "react-dom";
import { ReactNode, useEffect, useRef } from "react";
import { FaTimes } from "react-icons/fa";

type Modal = {
  handleClose?: VoidFunction;
  label: string;
  children: ReactNode;
};

export const Modal = ({ handleClose, label, children }: Modal) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflowY;
    const previousFocus = document.activeElement;
    document.body.style.overflowY = "hidden";
    const dialog = dialogRef.current;
    const focusableElements = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );

    focusableElements()[0]?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose?.();
        return;
      }

      if (event.key === "Tab") {
        const focusable = focusableElements();
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (!first || !last) {
          event.preventDefault();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflowY = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, [handleClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex h-screen w-screen items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm md:bg-slate-950/70"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        ref={dialogRef}
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/50"
      >
        <div className="mb-2 flex justify-end border-b border-white/[0.07]">
          <button
            className="rounded-bl-xl p-4 text-slate-400 transition hover:bg-white/[0.08] hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-cyan-200"
            onClick={() => handleClose?.()}
            aria-label={`Close ${label.toLowerCase()}`}
          >
            <FaTimes />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
};
