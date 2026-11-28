import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Spinner } from '@/components/Spinner';
import cx from 'classnames';
import { MdClear } from 'react-icons/md';

interface AutocompleteInput<T, C> {
  value: string;
  onValueChange: (value: string) => void;
  handleSelect: (suggestion: Suggestion<T, C>) => void;
  handleClose: VoidFunction;
  handleFocus?: VoidFunction;
  handleClear: VoidFunction;
  placeholder?: string;
  suggestions?: Suggestion<T, C>[];
  isLoading?: boolean;
}

interface Suggestion<T, C> {
  label: string;
  value: T;
  context: C;
}

export const AutocompleteInput = <T, C>({
  value,
  onValueChange,
  handleSelect,
  handleClose,
  handleFocus,
  handleClear,
  suggestions = [],
  placeholder,
  isLoading = false,
}: AutocompleteInput<T, C>) => {
  const ref = useRef<HTMLDivElement>(null);
  const [highlightedSelection, setHighlightedSelection] = useState(0);

  const selectItem = useCallback(
    (suggestion: Suggestion<T, C>) => {
      handleSelect(suggestion);
      ref.current?.blur();
    },
    [handleSelect]
  );

  useEffect(() => {
    const currentRef = ref.current;
    if (!currentRef) {
      return;
    }

    const handleClick = (event: globalThis.MouseEvent) => {
      if (!currentRef.contains(event.target as Node)) {
        handleClose();
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!currentRef.contains(document.activeElement) || !suggestions.length) {
        return;
      }

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setHighlightedSelection((prev) =>
            Math.min(prev + 1, suggestions?.length - 1)
          );
          break;
        case 'ArrowUp':
          event.preventDefault();
          setHighlightedSelection((prev) => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          event.preventDefault();
          if (suggestions[highlightedSelection]) {
            selectItem(suggestions[highlightedSelection]);
          }
          break;
        case 'Escape':
          event.preventDefault();
          handleClose();
          break;
      }
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    handleClose,
    handleSelect,
    highlightedSelection,
    selectItem,
    suggestions,
    suggestions?.length,
  ]);

  useEffect(() => {
    setHighlightedSelection(0);
  }, [suggestions]);

  useEffect(() => {
    const highlightedSuggestion = document.getElementById(
      `suggestion-${highlightedSelection}`
    );

    highlightedSuggestion?.scrollIntoView(false);
  }, [highlightedSelection]);

  return (
    <div className="relative mx-auto w-full max-w-2xl" ref={ref}>
      <div className="relative w-full">
        <input
          className="h-14 w-full rounded-2xl border border-white/10 bg-slate-900/80 px-5 pr-24 text-base text-white shadow-xl shadow-black/20 outline-none transition placeholder:text-slate-500 focus:border-cyan-200/50 focus:bg-slate-900 focus:ring-4 focus:ring-cyan-200/[0.08]"
          value={value}
          onChange={({ currentTarget: { value } }) => onValueChange(value)}
          onFocus={() => handleFocus?.()}
          placeholder={placeholder}
          aria-label="Search TV shows"
          autoComplete="off"
        />
        {isLoading && (
          <Spinner className="absolute right-14 top-5 text-lg text-cyan-200" />
        )}
      </div>
      {!!suggestions?.length && <div className="absolute z-20 mt-2 max-h-80 w-full overflow-y-auto rounded-2xl border border-white/10 bg-slate-900 p-2 text-white shadow-2xl shadow-black/40">
        {suggestions?.map((suggestion, index) => (
          <div
            key={String(suggestion.value)}
            className={cx(
              'cursor-pointer select-none rounded-xl px-4 py-3 text-sm transition-colors hover:bg-white/[0.06]',
              index === highlightedSelection && 'bg-cyan-200/10 text-cyan-100'
            )}
            onClick={() => {
              selectItem(suggestion);
            }}
            id={`suggestion-${index}`}
          >
            {suggestion.label}
          </div>
        ))}
      </div>}
      <button
        className={cx(
          'absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-xl text-lg text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white',
          !value && 'invisible'
        )}
        onClick={() => {
          handleClear();
        }}
      >
        <MdClear />
      </button>
    </div>
  );
};
