import { NextApiRequest, NextApiResponse } from 'next';
import { BASE_URL } from '@/api';

const getGuestSession = async () => {
  const response = await fetch(
    BASE_URL +
      `/authentication/guest_session/new?api_key=${process.env.API_KEY}`
  );
  const session = await response.json();

  if (!response.ok || !session.guest_session_id || !session.expires_at) {
    throw new Error(session.status_message || 'TMDB could not create a guest session.');
  }

  return session;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ message: 'Method not allowed.' });
  }

  try {
    const session = await getGuestSession();
    res.json({
      guestSessionId: session.guest_session_id,
      expires: session.expires_at,
    });
  } catch (e) {
    console.error(e);
    return res.status(502).json({
      message: e instanceof Error ? e.message : 'Could not create a guest session.',
    });
  }
}
