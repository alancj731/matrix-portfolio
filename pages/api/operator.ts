import type { NextApiRequest, NextApiResponse } from 'next';
import OpenAI from 'openai';

import {
  ChatTurn,
  MAX_MESSAGE_LENGTH,
  MAX_TURNS,
  OperatorEvent,
} from '@/lib/operator/events';
import { allowQuestion } from '@/lib/operator/limits';
import { isOnline, runOperator } from '@/lib/operator/run';

export const config = {
  maxDuration: 60,
  api: { bodyParser: { sizeLimit: '64kb' } },
};

function parseTurns(body: unknown): ChatTurn[] | null {
  const turns = (body as { turns?: unknown } | null)?.turns;
  if (!Array.isArray(turns) || turns.length === 0) return null;

  const recent = turns.slice(-MAX_TURNS);
  while (recent.length > 0 && recent[0]?.role !== 'user') recent.shift();

  const valid = recent.every(
    (turn) =>
      (turn?.role === 'user' || turn?.role === 'assistant') &&
      typeof turn.content === 'string' &&
      turn.content.trim() !== ''
  );
  const last = recent[recent.length - 1];
  if (!valid || last?.role !== 'user') return null;
  if (last.content.length > MAX_MESSAGE_LENGTH) return null;

  return recent.map(({ role, content }) => ({
    role,
    content: content.slice(0, 4000),
  }));
}

function visitorOf(req: NextApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return first?.split(',')[0].trim() || req.socket.remoteAddress || 'unknown';
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ online: isOnline() });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).end();
  }

  const turns = parseTurns(req.body);
  if (!turns) return res.status(400).json({ error: 'Invalid conversation' });

  res.writeHead(200, {
    'Content-Type': 'application/x-ndjson; charset=utf-8',
    'Cache-Control': 'no-store, no-transform',
    'X-Accel-Buffering': 'no',
  });
  const emit = (event: OperatorEvent) => {
    if (!res.writableEnded) res.write(`${JSON.stringify(event)}\n`);
  };

  if (!isOnline()) {
    emit({ type: 'error', reason: 'offline' });
    return res.end();
  }
  if (!allowQuestion(visitorOf(req))) {
    emit({ type: 'error', reason: 'limit' });
    return res.end();
  }

  const abort = new AbortController();
  res.on('close', () => abort.abort());

  try {
    await runOperator(turns, emit, abort.signal);
  } catch (error) {
    if (!abort.signal.aborted) {
      const status = error instanceof OpenAI.APIError ? error.status : undefined;
      console.error('Operator failed:', status ?? '', error);
      const reason =
        status === 429
          ? 'busy'
          : status === 401 || status === 402 || status === 403
            ? 'offline'
            : 'failed';
      emit({ type: 'error', reason });
    }
  }
  res.end();
}
