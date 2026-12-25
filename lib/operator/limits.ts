const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const PER_MINUTE = 6;
const PER_DAY = 60;

const visits = new Map<string, number[]>();

/**
 * Counts one question against a visitor. Counts live in this server instance's
 * memory, so this slows down one noisy visitor; it is not a hard global cap.
 */
export function allowQuestion(visitor: string, now = Date.now()): boolean {
  const recent = (visits.get(visitor) ?? []).filter((time) => now - time < DAY);
  const lastMinute = recent.filter((time) => now - time < MINUTE).length;
  const allowed = recent.length < PER_DAY && lastMinute < PER_MINUTE;
  if (allowed) recent.push(now);

  visits.delete(visitor);
  visits.set(visitor, recent);
  if (visits.size > 5000) {
    const oldest = visits.keys().next().value;
    if (oldest !== undefined) visits.delete(oldest);
  }
  return allowed;
}
