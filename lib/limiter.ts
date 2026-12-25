import type { NextApiRequest } from 'next';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

interface Limits {
  perMinute: number;
  perDay: number;
}

/**
 * Counts requests against a visitor. Counts live in this server instance's
 * memory, so this slows down one noisy visitor; it is not a hard global cap.
 */
export function createLimiter({ perMinute, perDay }: Limits) {
  const visits = new Map<string, number[]>();

  return function allow(visitor: string, now = Date.now()): boolean {
    const recent = (visits.get(visitor) ?? []).filter(
      (time) => now - time < DAY
    );
    const lastMinute = recent.filter((time) => now - time < MINUTE).length;
    const allowed = recent.length < perDay && lastMinute < perMinute;
    if (allowed) recent.push(now);

    visits.delete(visitor);
    visits.set(visitor, recent);
    if (visits.size > 5000) {
      const oldest = visits.keys().next().value;
      if (oldest !== undefined) visits.delete(oldest);
    }
    return allowed;
  };
}

export function visitorOf(req: NextApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return first?.split(',')[0].trim() || req.socket.remoteAddress || 'unknown';
}
