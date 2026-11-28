import { useState } from 'react';
import { Modal } from '@/components/Modal';

type SeasonSelectorProps = {
  seasonCount: number;
};

export const SeasonSelector = ({ seasonCount }: SeasonSelectorProps) => {
  const [showModal, setShowModal] = useState(false);
  return (
    <div className="mb-4 text-center">
      <div className="hidden md:block">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Jump to season</h2>
        <div className="flex flex-wrap justify-center gap-2">
          {new Array(seasonCount).fill(0).map((_, i) => (
            <a
              key={i}
              className="grid h-9 min-w-9 place-items-center rounded-lg border border-white/[0.08] bg-slate-900/50 px-3 text-sm text-slate-400 transition hover:border-cyan-200/30 hover:bg-cyan-200/10 hover:text-cyan-100"
              href={`#season-${i + 1}`}
            >
              {i + 1}
            </a>
          ))}
        </div>
      </div>
      <div className="md:hidden">
        <button
          className="select-none rounded-xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 shadow-lg transition hover:border-cyan-200/30 hover:text-cyan-100"
          onClick={() => setShowModal(true)}
        >
          Select season
        </button>
        {showModal && (
          <Modal label="Select season" handleClose={() => setShowModal(false)}>
            <h2 className="mb-4 text-center text-2xl font-semibold">
              Select season
            </h2>
            <div className="flex max-h-[65vh] flex-col overflow-y-auto text-center">
              {new Array(seasonCount).fill(0).map((_, i) => (
                <a
                  key={`season-${i}`}
                  className="my-1 select-none rounded-xl border border-white/[0.07] bg-white/[0.04] p-3 text-slate-200 transition hover:bg-cyan-200/10 hover:text-cyan-100"
                  href={`#season-${i + 1}`}
                  onClick={() => {
                    setShowModal(false);
                  }}
                >
                  Season {i + 1}
                </a>
              ))}
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
};
