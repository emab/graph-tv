import { createContext, ReactNode, useContext, useEffect, useRef, useState } from "react";

const KEY = "graph-tv-privacy-v1";
type Preferences = { rememberRecent: boolean; contributePopular: boolean };
type PrivacyInfo = { controller: string; contact: string; policyUrl: string };
const DEFAULT_PREFERENCES: Preferences = { rememberRecent: false, contributePopular: false };
const PrivacyContext = createContext<{
  recordSearch: (showId: number) => void;
  rememberRecent: boolean;
  ready: boolean;
}>({ recordSearch: () => {}, rememberRecent: false, ready: false });
export const usePrivacy = () => useContext(PrivacyContext);

export const PrivacyProvider = ({ children }: { children: ReactNode }) => {
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const current = useRef<Preferences>(DEFAULT_PREFERENCES);
  const [draft, setDraft] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [privacyInfo, setPrivacyInfo] = useState<PrivacyInfo | null>(null);

  const save = (next: Preferences) => {
    current.current = next;
    setPreferences(next);
    setDraft(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* Preferences still apply for this visit. */
    }
  };

  useEffect(() => {
    void fetch("/api/privacy")
      .then((response) => (response.ok ? response.json() : null))
      .then(setPrivacyInfo)
      .catch(() => setPrivacyInfo(null));
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved && typeof saved.rememberRecent === "boolean") {
        const restored = {
          rememberRecent: saved.rememberRecent,
          contributePopular: saved.contributePopular === true,
        };
        current.current = restored;
        setPreferences(restored);
        setDraft(restored);
      } else setOpen(true);
    } catch {
      setOpen(true);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== KEY) return;
      try {
        const next = JSON.parse(event.newValue || "null");
        const valid = next && typeof next.rememberRecent === "boolean";
        current.current = valid
          ? {
              rememberRecent: next.rememberRecent,
              contributePopular: next.contributePopular === true,
            }
          : DEFAULT_PREFERENCES;
        setPreferences(current.current);
        setDraft(current.current);
      } catch {
        current.current = DEFAULT_PREFERENCES;
        setPreferences(DEFAULT_PREFERENCES);
        setDraft(DEFAULT_PREFERENCES);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const updatePreference = (next: Preferences) => {
    setDraft(next);
    save(next);
  };

  const recordSearch = (showId: number) => {
    if (!current.current.contributePopular) return;
    void fetch("/api/popular", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ showId, optedIn: true }),
    }).catch(() => {});
  };

  return (
    <PrivacyContext.Provider
      value={{ recordSearch, rememberRecent: preferences.rememberRecent, ready }}
    >
      {children}
      <button
        type="button"
        onClick={() => {
          setDraft(preferences);
          setOpen(true);
        }}
        className="fixed bottom-4 left-4 z-30 rounded-xl border border-white/10 bg-slate-900/90 px-3 py-2 text-xs text-slate-300 shadow-lg hover:text-white"
      >
        Privacy settings
      </button>
      {ready && open && (
        <section
          aria-labelledby="privacy-title"
          className="fixed inset-x-4 bottom-16 z-50 mx-auto max-h-[75vh] max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl"
        >
          <h2 id="privacy-title" className="text-xl font-semibold text-white">
            Optional privacy settings
          </h2>
          <label className="mt-4 flex cursor-pointer gap-3 rounded-xl border border-white/10 p-4 text-sm leading-6 text-slate-200">
            <input
              type="checkbox"
              className="mt-1 accent-cyan-200"
              checked={draft.rememberRecent}
              onChange={(event) => updatePreference({ ...draft, rememberRecent: event.target.checked })}
            />
            <span>
              <strong className="block text-white">Remember recent shows on this device</strong>Keep
              up to six selected shows in this browser and show them on the homepage. This list
              stays in browser storage and is not sent to Graph TV. Turning this off clears it.
            </span>
          </label>
          <label className="mt-3 flex cursor-pointer gap-3 rounded-xl border border-white/10 p-4 text-sm leading-6 text-slate-200">
            <input
              type="checkbox"
              className="mt-1 accent-cyan-200"
              checked={draft.contributePopular}
              onChange={(event) => updatePreference({ ...draft, contributePopular: event.target.checked })}
            />
            <span>
              <strong className="block text-white">
                Contribute to aggregate popular-show counts
              </strong>
              When you select a show from search, Graph TV increments a weekly count for eligible
              shows. The popularity database stores aggregate totals and TMDB show details, not
              individual search events, browser IDs, cookies, or IP addresses. The displayed shelf
              mixes these opted-in aggregates with randomized popular shows from TMDB; counts are
              never shown.
            </span>
          </label>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Search requests go to our server and TMDB. Poster images load from TMDB, which receives
            your IP address. Episode ratings use a temporary TMDB guest-session cookie. These app
            features work whether you opt in or out above.
          </p>
          {privacyInfo ? (
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Site operator: {privacyInfo.controller}. Contact: {privacyInfo.contact}.{" "}
              <a
                className="text-cyan-200 underline"
                href={privacyInfo.policyUrl}
                target="_blank"
                rel="noreferrer"
              >
                Read the privacy notice
              </a>
              .
            </p>
          ) : (
            <p className="mt-3 text-sm text-slate-400">
              Optional settings are stored only in this browser.
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                save({ rememberRecent: true, contributePopular: true });
                setOpen(false);
              }}
              className="rounded-xl bg-cyan-200 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-100"
            >
              Allow all
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(DEFAULT_PREFERENCES);
                save(DEFAULT_PREFERENCES);
                setOpen(false);
              }}
              className="rounded-xl border border-white/20 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10"
            >
              Turn everything off
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-2 text-sm text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>
        </section>
      )}
    </PrivacyContext.Provider>
  );
};
