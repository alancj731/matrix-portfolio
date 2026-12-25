import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Markdown from 'react-markdown';
import { VscClose } from 'react-icons/vsc';

import DraftForm from '@/components/DraftForm';
import { Entry, useOperator } from '@/components/OperatorProvider';
import { profile } from '@/data/profile';
import { MAX_MESSAGE_LENGTH, OperatorError } from '@/lib/operator/events';

import styles from '@/styles/OperatorDock.module.css';

const suggestions = [
  'What has Jian built with AI?',
  'Show me the Snowflake project',
  'Draft a message to Jian',
];

const errors: Record<OperatorError, string> = {
  offline: `The Operator is offline right now. The rest of the site still works, and you can email Jian at ${profile.email}.`,
  busy: 'Too many questions are coming in at once. Try again in a minute.',
  limit: `You’ve reached the question limit for now. Try again later, or email Jian at ${profile.email}.`,
  failed: 'That answer didn’t come through. Try asking again.',
};

const Answer = ({ entry, live }: { entry: Entry; live: boolean }) => (
  <div className={styles.answer}>
    {entry.sources.length > 0 && (
      <ul className={styles.sources} aria-label="Sources opened">
        {entry.sources.map((source) => (
          <li key={source.url}>
            {source.url.startsWith('/') ? (
              <Link href={source.url}>{source.title}</Link>
            ) : (
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.title}
              </a>
            )}
          </li>
        ))}
      </ul>
    )}
    {entry.text && (
      <div className={styles.prose}>
        <Markdown
          disallowedElements={['img']}
          components={{
            a: ({ href, children }) => (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ),
          }}
        >
          {entry.text}
        </Markdown>
      </div>
    )}
    {live && !entry.text && (
      <p className={styles.working}>
        {entry.sources.length > 0 ? 'Reading' : 'Connecting'}
        <span aria-hidden="true" className={styles.cursor} />
      </p>
    )}
    {entry.opened.map((page) => (
      <p key={page.path} className={styles.opened}>
        Opened <Link href={page.path}>{page.label}</Link>
      </p>
    ))}
    {entry.draft && <DraftForm {...entry.draft} />}
    {entry.error && <p className={styles.error}>{errors[entry.error]}</p>}
  </div>
);

const OperatorDock = () => {
  const { entries, online, answering, open, close, ask, stop } = useOperator();
  const [question, setQuestion] = useState('');
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [entries]);

  const submit = () => {
    if (!question.trim() || answering) return;
    ask(question);
    setQuestion('');
  };

  return (
    <aside
      id="operator"
      className={styles.dock}
      data-open={open === null ? 'auto' : open ? 'yes' : 'no'}
      aria-label="Operator, the AI agent"
      onKeyDown={(event) => {
        if (event.key === 'Escape') close();
      }}
    >
      <header className={styles.header}>
        <h2>Operator</h2>
        <span className={styles.status} data-online={online === true}>
          {online === null ? 'Connecting' : online ? 'Online' : 'Offline'}
        </span>
        <button onClick={close} aria-label="Close the Operator">
          <VscClose size={18} />
        </button>
      </header>

      <div ref={log} className={styles.log} role="log" aria-live="polite">
        {entries.length === 0 && (
          <div className={styles.empty}>
            <p>
              I’m an AI agent. I read Jian’s profile and project READMEs to
              answer your questions, and I can take you around the site.
            </p>
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => ask(suggestion)}
                disabled={online === false}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
        {entries.map((entry, i) =>
          entry.from === 'visitor' ? (
            <p key={entry.id} className={styles.question}>
              {entry.text}
            </p>
          ) : (
            <Answer
              key={entry.id}
              entry={entry}
              live={answering && i === entries.length - 1}
            />
          )
        )}
      </div>

      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <label htmlFor="operator-question" className={styles.srOnly}>
          Ask about Jian’s work
        </label>
        <textarea
          id="operator-question"
          rows={2}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder={
            online === false
              ? 'The Operator is offline right now'
              : 'Ask about Jian’s work'
          }
          disabled={online === false}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === 'Enter' &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              submit();
            }
          }}
        />
        {answering ? (
          <button type="button" onClick={stop}>
            Stop
          </button>
        ) : (
          <button type="submit" disabled={!question.trim()}>
            Ask
          </button>
        )}
      </form>
    </aside>
  );
};

export default OperatorDock;
