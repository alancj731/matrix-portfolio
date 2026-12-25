import { useId, useState } from 'react';

import { profile } from '@/data/profile';

import styles from '@/styles/DraftForm.module.css';

interface DraftFormProps {
  subject?: string;
  body?: string;
}

/** An editable Draft. Nothing typed here leaves the browser until it is sent. */
const DraftForm = ({ subject = '', body = '' }: DraftFormProps) => {
  const id = useId();
  const [draft, setDraft] = useState({ subject, body, name: '', email: '' });
  const [copied, setCopied] = useState(false);

  const field = (key: keyof typeof draft) => ({
    id: `${id}-${key}`,
    value: draft[key],
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
      setCopied(false);
      setDraft({ ...draft, [key]: event.target.value });
    },
  });

  const signature = [draft.name, draft.email].filter(Boolean).join('\n');
  const message = [draft.body, signature].filter(Boolean).join('\n\n');
  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(
    draft.subject
  )}&body=${encodeURIComponent(message)}`;

  return (
    <div className={styles.draft}>
      <label htmlFor={`${id}-subject`}>Subject</label>
      <input {...field('subject')} />
      <label htmlFor={`${id}-body`}>Message</label>
      <textarea rows={6} {...field('body')} />
      <div className={styles.pair}>
        <div>
          <label htmlFor={`${id}-name`}>Your name</label>
          <input autoComplete="name" {...field('name')} />
        </div>
        <div>
          <label htmlFor={`${id}-email`}>Your email</label>
          <input type="email" autoComplete="email" {...field('email')} />
        </div>
      </div>
      <p className={styles.note}>
        Your name and email stay in this browser. The message goes out from your
        own email app.
      </p>
      <div className={styles.actions}>
        <a className={styles.primary} href={mailto}>
          Open in email app
        </a>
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
    </div>
  );
};

export default DraftForm;
