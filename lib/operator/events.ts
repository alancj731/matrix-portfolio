/** What the server streams to the browser, one JSON object per line. */
export type OperatorEvent =
  | { type: 'text'; delta: string }
  | { type: 'source'; title: string; url: string }
  | { type: 'navigate'; path: string; label: string }
  | { type: 'draft'; subject: string; body: string }
  | { type: 'error'; reason: OperatorError };

export type OperatorError = 'offline' | 'busy' | 'limit' | 'failed';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export const MAX_MESSAGE_LENGTH = 1500;
export const MAX_TURNS = 12;
