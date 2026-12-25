import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/router';

import type {
  ChatTurn,
  OperatorError,
  OperatorEvent,
} from '@/lib/operator/events';

export interface Entry {
  id: number;
  from: 'visitor' | 'operator';
  text: string;
  sources: { title: string; url: string }[];
  opened: { path: string; label: string }[];
  draft?: { subject: string; body: string };
  error?: OperatorError;
}

interface OperatorState {
  entries: Entry[];
  online: boolean | null;
  answering: boolean;
  /** null means the visitor hasn't touched it, so screen size decides. */
  open: boolean | null;
  toggle: () => void;
  close: () => void;
  ask: (question: string) => void;
  stop: () => void;
}

const OperatorContext = createContext<OperatorState | null>(null);

export function useOperator(): OperatorState {
  const state = useContext(OperatorContext);
  if (!state) throw new Error('useOperator needs an OperatorProvider');
  return state;
}

const isWide = () => window.matchMedia('(min-width: 1200px)').matches;

function asTurn(entry: Entry): ChatTurn {
  if (entry.from === 'visitor') return { role: 'user', content: entry.text };
  return {
    role: 'assistant',
    content:
      entry.text.trim() ||
      (entry.draft ? '(Showed a draft message.)' : '(No answer.)'),
  };
}

export function OperatorProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [online, setOnline] = useState<boolean | null>(null);
  const [answering, setAnswering] = useState(false);
  const [open, setOpen] = useState<boolean | null>(null);
  const request = useRef<AbortController | null>(null);
  const nextId = useRef(1);

  useEffect(() => {
    fetch('/api/operator')
      .then((response) => response.json())
      .then((status: { online: boolean }) => setOnline(status.online))
      .catch(() => setOnline(false));
  }, []);

  /** Opens the dock and puts the cursor in the question box. */
  const show = useCallback(() => {
    setOpen(true);
    requestAnimationFrame(() =>
      document.getElementById('operator-question')?.focus()
    );
  }, []);
  const toggle = useCallback(() => {
    if (open ?? isWide()) setOpen(false);
    else show();
  }, [open, show]);
  const close = useCallback(() => setOpen(false), []);
  const stop = useCallback(() => request.current?.abort(), []);

  const ask = useCallback(
    async (question: string) => {
      const text = question.trim();
      if (!text || request.current) return;
      setOpen(true);

      const blank = { sources: [], opened: [] };
      const asked: Entry = {
        ...blank,
        id: nextId.current++,
        from: 'visitor',
        text,
      };
      const answerId = nextId.current++;
      const turns = [...entries.filter((e) => !e.error), asked].map(asTurn);
      setEntries((current) => [
        ...current,
        asked,
        { ...blank, id: answerId, from: 'operator', text: '' },
      ]);

      const update = (change: (entry: Entry) => Entry) =>
        setEntries((current) =>
          current.map((entry) => (entry.id === answerId ? change(entry) : entry))
        );
      let movedVisitor = false;
      const handle = (event: OperatorEvent) => {
        switch (event.type) {
          case 'text':
            update((e) => ({ ...e, text: e.text + event.delta }));
            break;
          case 'source':
            update((e) =>
              e.sources.some((source) => source.url === event.url)
                ? e
                : {
                    ...e,
                    sources: [
                      ...e.sources,
                      { title: event.title, url: event.url },
                    ],
                  }
            );
            break;
          case 'navigate':
            movedVisitor = true;
            update((e) => ({
              ...e,
              opened: [...e.opened, { path: event.path, label: event.label }],
            }));
            router.push(event.path);
            break;
          case 'draft':
            update((e) => ({
              ...e,
              draft: { subject: event.subject, body: event.body },
            }));
            break;
          case 'error':
            if (event.reason === 'offline') setOnline(false);
            update((e) => ({ ...e, error: event.reason }));
            break;
        }
      };

      const controller = new AbortController();
      request.current = controller;
      setAnswering(true);
      try {
        const response = await fetch('/api/operator', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ turns }),
          signal: controller.signal,
        });
        if (!response.ok || !response.body) throw new Error('Request failed');

        const reader = response.body
          .pipeThrough(new TextDecoderStream())
          .getReader();
        let buffer = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += value;
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';
          for (const line of lines) if (line) handle(JSON.parse(line));
        }
      } catch {
        if (!controller.signal.aborted) {
          handle({ type: 'error', reason: 'failed' });
        }
      } finally {
        request.current = null;
        setAnswering(false);
        // On small screens the dock covers the page the visitor asked to see.
        if (movedVisitor && !isWide()) setOpen(false);
      }
    },
    [entries, router]
  );

  return (
    <OperatorContext.Provider
      value={{
        entries,
        online,
        answering,
        open,
        toggle,
        close,
        ask,
        stop,
      }}
    >
      {children}
    </OperatorContext.Provider>
  );
}
