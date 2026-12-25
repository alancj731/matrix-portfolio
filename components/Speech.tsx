import {
  CSSProperties,
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import styles from '@/styles/Speech.module.css';

/** Morpheus to Neo, The Matrix (1999). */
const LINES = [
  'This is your last chance. After this, there is no turning back.',
  'You take the blue pill—the story ends, you wake up in your bed and believe whatever you want to believe.',
  'You take the red pill—you stay in Wonderland, and I show you how deep the rabbit hole goes.',
  'Remember, all I’m offering is the truth. Nothing more ...',
];

const MS_PER_CHAR = 32;
/** How long to hold after each line, counted in characters. */
const PAUSE = 15;
/**
 * How long a letter is in the air, counted in characters. A little longer than
 * the `drop` animation in Speech.module.css, so no fall is cut short.
 */
const AIR = 22;

const starts = LINES.map((_, i) =>
  LINES.slice(0, i).reduce((sum, line) => sum + line.length + PAUSE, 0)
);
const total = starts[LINES.length - 1] + LINES[LINES.length - 1].length + AIR;

/** The numbers from 0 up to `length`, shuffled. */
function shuffled(length: number): number[] {
  const order = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** When each letter of a line falls. New on every page load. */
const turns = LINES.map((line) => shuffled(line.length));

// Typed once per page load: coming back to Home shows the finished speech.
let finished = false;

/** Counts up through the speech, one letter let go at a time, while running. */
function useTyping(running: boolean): number {
  const [typed, setTyped] = useState(() => (finished ? total : 0));

  useEffect(() => {
    if (!running || finished) return;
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

type LineProps = {
  text: string;
  /** For each letter, its place in the falling order. */
  order: number[];
  /** Letters let go so far. */
  dropped: number;
  /** Letters that have reached their place. */
  landed: number;
  /** Already finished when the page opened, so it doesn't light up again. */
  still: boolean;
  /** Shows the cursor after the last letter. */
  cursor: boolean;
};

/**
 * One line of the speech. Every letter is always in the page, hidden until it
 * is let go, so words never jump to the next line.
 */
const Line = memo(function Line({
  text,
  order,
  dropped,
  landed,
  still,
  cursor,
}: LineProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  // Letters start just above the top of the section, however far down they land.
  useLayoutEffect(() => {
    const line = ref.current;
    const section = line?.closest('section');
    if (!line || !section) return;
    const fall =
      line.getBoundingClientRect().bottom - section.getBoundingClientRect().top;
    line.style.setProperty('--fall', `${Math.round(fall)}px`);
  }, []);

  const ready = landed >= text.length;
  const look = ready ? (still ? styles.ready : styles.lighting) : undefined;
  let index = 0;

  return (
    <p ref={ref} className={look}>
      {text.split(' ').map((word, w) => {
        const start = index;
        index += word.length + 1;
        return (
          <span key={start}>
            {w > 0 && ' '}
            <span className={styles.word}>
              {[...word].map((letter, l) => {
                const at = start + l;
                const state =
                  order[at] < landed
                    ? undefined
                    : order[at] < dropped
                      ? styles.falling
                      : styles.unseen;
                return (
                  <span
                    key={at}
                    className={state}
                    style={{ '--at': at } as CSSProperties}
                  >
                    {letter}
                  </span>
                );
              })}
              {cursor && index > text.length && (
                <span className={styles.cursor} />
              )}
            </span>
          </span>
        );
      })}
    </p>
  );
});

const Speech = ({ running }: { running: boolean }) => {
  const [still] = useState(() => finished);
  const typed = useTyping(running);

  return (
    <blockquote className={styles.speech}>
      <p className={styles.srOnly}>{LINES.join(' ')}</p>
      <div aria-hidden="true">
        {LINES.map((line, i) => {
          const upTo = (count: number) =>
            Math.max(0, Math.min(line.length, count - starts[i]));
          return (
            <Line
              key={line}
              text={line}
              order={turns[i]}
              dropped={upTo(typed)}
              landed={upTo(typed - AIR)}
              still={still}
              cursor={i === LINES.length - 1 && typed >= total}
            />
          );
        })}
      </div>
    </blockquote>
  );
};

export default Speech;
