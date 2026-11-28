import { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';

const KEY = 'graph-tv-privacy-v1';
const WEEK = 7 * 24 * 60 * 60 * 1000;
type Preferences = { choice: 'yes' | 'no'; token?: string; issued?: number; pending?: string };
type PrivacyInfo = { controller: string; contact: string; policyUrl: string };
const PrivacyContext = createContext<{ recordSearch: (showId: number) => void }>({ recordSearch: () => {} });
export const usePrivacy = () => useContext(PrivacyContext);

export const PrivacyProvider = ({ children }: { children: ReactNode }) => {
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const current = useRef<Preferences | null>(null);
  const revision = useRef(0);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [deletionError, setDeletionError] = useState(false);
  const [privacyInfo, setPrivacyInfo] = useState<PrivacyInfo | null>(null);

  const save = (next: Preferences) => {
    current.current = next;
    setPreferences(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); return true; } catch { return false; }
  };

  useEffect(() => {
    void fetch('/api/privacy').then((response) => response.ok ? response.json() : null)
      .then(setPrivacyInfo).catch(() => setPrivacyInfo(null));
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && (saved.choice === 'yes' || saved.choice === 'no')) {
        current.current = saved;
        setPreferences(saved);
        if (saved.pending) { setDeletionError(true); setOpen(true); }
      } else setOpen(true);
    } catch { setOpen(true); }
    setReady(true);
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== KEY) return;
      revision.current++;
      try {
        const next = JSON.parse(event.newValue || 'null');
        current.current = next?.choice === 'yes' || next?.choice === 'no' ? next : null;
        setPreferences(current.current);
        if (!current.current || current.current.pending) setOpen(true);
      } catch {
        current.current = null;
        setPreferences(null);
        setOpen(true);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const deleteToken = async (token: string) => {
    try {
      const response = await fetch('/api/popular', {
        method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }),
      });
      return response.ok;
    } catch { return false; }
  };

  const choose = async (enabled: boolean) => {
    if (enabled && !privacyInfo) return;
    const version = ++revision.current;
    const oldToken = current.current?.pending || current.current?.token;
    // Disable collection synchronously, including while deletion is in flight.
    save(oldToken ? { choice: 'no', pending: oldToken } : { choice: 'no' });
    if (oldToken && !(await deleteToken(oldToken))) {
      if (version === revision.current) setDeletionError(true);
      return;
    }
    if (version !== revision.current) return;
    setDeletionError(false);
    save({ choice: enabled ? 'yes' : 'no' });
    setOpen(false);
  };

  const recordSearch = (showId: number) => {
    const saved = current.current;
    if (!privacyInfo || saved?.choice !== 'yes' || saved.pending) return;
    const version = revision.current;
    void (async () => {
      let token = saved.token;
      if (token && (!saved.issued || Date.now() - saved.issued >= WEEK)) {
        save({ choice: 'no', pending: token });
        if (!(await deleteToken(token))) { setDeletionError(true); setOpen(true); return; }
        if (version !== revision.current) return;
        token = undefined;
      }
      if (!token) {
        if (!globalThis.crypto?.randomUUID || version !== revision.current) return;
        token = globalThis.crypto.randomUUID();
        if (!save({ choice: 'yes', token, issued: Date.now() })) {
          current.current = { choice: 'no' };
          setPreferences(current.current);
          return;
        }
      }
      if (version !== revision.current) return;
      await fetch('/api/popular', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, showId }),
      }).catch(() => {});
    })();
  };

  return (
    <PrivacyContext.Provider value={{ recordSearch }}>
      {children}
      <button type="button" onClick={() => setOpen(true)} className="fixed bottom-4 left-4 z-30 rounded-xl border border-white/10 bg-slate-900/90 px-3 py-2 text-xs text-slate-300 shadow-lg hover:text-white">Privacy settings</button>
      {ready && open && (
        <section aria-labelledby="privacy-title" className="fixed inset-x-4 bottom-16 z-50 mx-auto max-h-[75vh] max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
          <h2 id="privacy-title" className="text-xl font-semibold text-white">Help discover popular shows?</h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">Can we count the shows you pick to help make Graph TV’s popular list? If you say yes, we save each show’s ID and a random ID for this browser—not what you typed. The browser ID doesn’t include your name, but it can recognize this browser. We delete records within 7 days. A show appears after 24 hours, once at least 5 browsers have picked it.</p>
          <p className="mt-3 text-sm leading-6 text-slate-400">Your choice is saved on this device. Change it anytime in Privacy settings. Saying no won’t affect the rest of the site. Searches go to our server and may be logged. TMDB gets your IP address when posters load. Episode ratings use a temporary TMDB guest session.</p>
          {privacyInfo ? (
            <p className="mt-3 text-sm leading-6 text-slate-400">Site operator: {privacyInfo.controller}. Contact: {privacyInfo.contact}. <a className="text-cyan-200 underline" href={privacyInfo.policyUrl} target="_blank" rel="noreferrer">Read the privacy notice</a>.</p>
          ) : (
            <p className="mt-3 text-sm text-slate-400">Popularity collection is unavailable until the site’s privacy notice is configured.</p>
          )}
          {preferences && <p className="mt-3 text-xs text-slate-400">Current choice: {preferences.choice === 'yes' ? 'allowed' : 'declined'}.</p>}
          {deletionError && <p role="alert" className="mt-3 text-sm text-rose-300">Collection is off, but deletion could not be confirmed. Select Decline to retry; records expire automatically.</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={() => void choose(false)} className="rounded-xl border border-white/20 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10">No thanks</button>
            {privacyInfo && <button type="button" onClick={() => void choose(true)} className="rounded-xl bg-cyan-200 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-100">Yes, count my choices</button>}
            {preferences && <button type="button" onClick={() => setOpen(false)} className="px-2 text-sm text-slate-400 hover:text-white">Close</button>}
          </div>
        </section>
      )}
    </PrivacyContext.Provider>
  );
};