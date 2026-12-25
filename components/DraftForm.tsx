import { useId, useState } from 'react';

import { profile } from '@/data/profile';
import { CONTACT_LIMITS, ContactError } from '@/lib/contact';

import styles from '@/styles/DraftForm.module.css';

interface DraftFormProps {
  subject?: string;
  body?: string;
}

type Status = 'editing' | 'sending' | 'sent' | ContactError;

const notes: Record<Status, string> = {
  editing: 'Jian will reply to the email address you give here.',
  sending: 'Sending your message.',
  sent: 'Message sent. Jian will reply by email.',
  invalid: 'Check your message and email address, then try again.',
  limit: `You’ve reached the message limit for now. You can email Jian at ${profile.email}.`,
  unavailable: `The message didn’t send. Try again, or email Jian at ${profile.email}.`,
};

/** An editable Draft. Nothing typed here leaves the browser until it is sent. */
const DraftForm = ({ subject = '', body = '' }: DraftFormProps) => {
  const id = useId();
  const [draft, setDraft] = useState({ subject, body, name: '', email: '' });
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<Status>('editing');
  const [website, setWebsite] = useState('');

  const field = (key: keyof typeof draft) => ({
    id: `${id}-${key}`,
    value: draft[key],
    maxLength: CONTACT_LIMITS[key],
    disabled: status === 'sending',
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
      setCopied(false);
      setStatus('editing');
      setDraft({ ...draft, [key]: event.target.value });
    },
  });

  const signature = [draft.name, draft.email].filter(Boolean).join('\n');
  const message = [draft.body, signature].filter(Boolean).join('\n\n');

  const send = async () => {
    if (status === 'sending' || status === 'sent') return;
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, website }),
      });
      const result = await res.json();
      setStatus(res.ok ? 'sent' : (result.error ?? 'unavailable'));
    } catch {
      setStatus('unavailable');
    }
  };

  return (
    <form
      className={styles.draft}
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <label htmlFor={`${id}-subject`}>Subject</label>
      <input {...field('subject')} />
      <label htmlFor={`${id}-body`}>Message</label>
      <textarea rows={6} required {...field('body')} />
      <div className={styles.pair}>
        <div>
          <label htmlFor={`${id}-name`}>Your name</label>
          <input autoComplete="name" {...field('name')} />
        </div>
        <div>
          <label htmlFor={`${id}-email`}>Your email</label>
          <input
            type="email"
            autoComplete="email"
            required
            {...field('email')}
          />
        </div>
      </div>
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor={`${id}-website`}>Leave this empty</label>
        <input
          id={`${id}-website`}
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>
      <p className={styles.note} role="status">
        {notes[status]}
      </p>
      <div className={styles.actions}>
        <button
          type="submit"
          className={styles.primary}
          disabled={status === 'sending' || status === 'sent'}
        >
          {status === 'sending'
            ? 'Sending'
            : status === 'sent'
              ? 'Sent'
              : 'Send message'}
        </button>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(message);
            setCopied(true);
          }}
        >
          {copied ? 'Copied' : 'Copy message'}
        </button>
      </div>
    </form>
  );
};

export default DraftForm;
