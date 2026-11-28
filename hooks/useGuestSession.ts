import { useCallback, useEffect, useState } from 'react';
import Cookies from 'universal-cookie';

const cookies = new Cookies();

const SESSION_ID_KEY = 'guestSessionId';

export const useGuestSession = () => {
  const [guestSessionId, setGuestSessionId] = useState<string | undefined>(
    () => cookies.get(SESSION_ID_KEY)
  );
  const [isLoading, setIsLoading] = useState(!cookies.get(SESSION_ID_KEY));
  const [error, setError] = useState<string>();

  const createGuestSession = useCallback(async () => {
    setIsLoading(true);
    setError(undefined);

    try {
      const response = await fetch('/api/auth/session');
      const session = await response.json();

      if (!response.ok || !session.guestSessionId) {
        throw new Error(session.message || 'Could not start a rating session.');
      }

      cookies.set(SESSION_ID_KEY, session.guestSessionId, {
        expires: new Date(session.expires),
        sameSite: 'lax',
      });
      setGuestSessionId(session.guestSessionId);
    } catch (sessionError) {
      setError(
        sessionError instanceof Error
          ? sessionError.message
          : 'Could not start a rating session.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!cookies.get(SESSION_ID_KEY)) {
      void createGuestSession();
    }
  }, [createGuestSession]);

  return { guestSessionId, isLoading, error, retry: createGuestSession };
};
