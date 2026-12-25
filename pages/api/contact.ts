import type { NextApiRequest, NextApiResponse } from 'next';

import { profile } from '@/data/profile';
import { CONTACT_LIMITS, ContactError } from '@/lib/contact';
import { createLimiter, visitorOf } from '@/lib/limiter';

export const config = {
  api: { bodyParser: { sizeLimit: '32kb' } },
};

const allowMessage = createLimiter({ perMinute: 2, perDay: 5 });

type Field = keyof typeof CONTACT_LIMITS;

function parseMessage(input: unknown): Record<Field, string> | null {
  const raw = (input ?? {}) as Record<string, unknown>;
  const message = {} as Record<Field, string>;

  for (const field of Object.keys(CONTACT_LIMITS) as Field[]) {
    const value = raw[field] ?? '';
    if (typeof value !== 'string') return null;
    if (value.length > CONTACT_LIMITS[field]) return null;
    message[field] =
      field === 'body' ? value.trim() : value.replace(/\s+/g, ' ').trim();
  }

  if (!message.body) return null;
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(message.email)) return null;
  return message;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{ sent: true } | { error: ContactError }>
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }

  // People never see this field, so only a bot fills it in.
  if (req.body?.website) return res.status(200).json({ sent: true });

  const message = parseMessage(req.body);
  if (!message) return res.status(400).json({ error: 'invalid' });

  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(503).json({ error: 'unavailable' });
  if (!allowMessage(visitorOf(req))) {
    return res.status(429).json({ error: 'limit' });
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from:
          process.env.CONTACT_FROM_EMAIL ?? 'Portfolio <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO_EMAIL ?? profile.email],
        reply_to: message.email,
        subject: message.subject || 'Message from your portfolio',
        text: `${message.body}\n\n${[message.name, message.email]
          .filter(Boolean)
          .join('\n')}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error('Resend failed:', response.status, await response.text());
      return res.status(502).json({ error: 'unavailable' });
    }
  } catch (error) {
    console.error('Resend failed:', error);
    return res.status(502).json({ error: 'unavailable' });
  }
  return res.status(200).json({ sent: true });
}
