import { useEffect, useState } from 'react';

import styles from '@/styles/Speech.module.css';

/** Morpheus to Neo, The Matrix (1999). */
const LINES = [
  'This is your last chance. After this, there is no turning back.',
  'You take the blue pill—the story ends, you wake up in your bed and believe whatever you want to believe.',
  'You take the red pill—you stay in Wonderland, and I show you how deep the rabbit hole goes.',
  'Remember, all I’m offering is the truth. Nothing more.',
];

const MS_PER_CHAR = 32;
/** How long to hold after each line, counted in characters. */
const PAUSE = 15;

const starts = LINES.map((_, i) =>
  LINES.slice(0, i).reduce((sum, line) => sum + line.length + PAUSE, 0)
);
const total = starts[LINES.length - 1] + LINES[LINES.length - 1].length;

// Typed once per page load: coming back to Home shows the finished speech.
let finished = false;

/** Counts up through the speech, one character at a time, while running. */
function useTyping(running: boolean): number {
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (!running) return;
    if (finished) {
      setTyped(total);
      return;
    }
    const start = performance.now();
    const timer = setInterval(() => {
      const count = Math.floor((performance.now() - start) / MS_PER_CHAR);
      setTyped(Math.min(count, total));
      if (count >= total) {
        finished = true;
        clearInterval(timer);
      }
    }, MS_PER_CHAR);
    return () => clearInterval(timer);
  }, [running]);

  return typed;
}

const Speech = ({ running }: { running: boolean }) => {
  const typed = useTyping(running);
  const current = starts.findLastIndex((start) => typed >= start);

  return (
    <blockquote className={styles.speech}>
      <p className={styles.srOnly}>{LINES.join(' ')}</p>
      <div aria-hidden="true">
        {LINES.map((line, i) => {
          const count = Math.max(0, Math.min(line.length, typed - starts[i]));
          return (
            <p key={line}>
              {line.slice(0, count)}
              {i === current && <span className={styles.cursor} />}
              {/* Holds the space, so words never jump to the next line. */}
              <span className={styles.unseen}>{line.slice(count)}</span>
            </p>
          );
        })}
      </div>
    </blockquote>
  );
};

export default Speech;
