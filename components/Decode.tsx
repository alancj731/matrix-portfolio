import { useEffect, useState } from 'react';

import { usePill } from '@/components/PillProvider';

const NOISE = '0123456789<>[]{}/=+*#:';
const DURATION = 650;

interface DecodeProps {
  text: string;
  as?: 'h1' | 'h2';
  className?: string;
}

/** A heading that resolves out of noise under the Red Pill. */
const Decode = ({ text, as: Tag = 'h1', className }: DecodeProps) => {
  const { pill } = usePill();
  const [shown, setShown] = useState(text);

  useEffect(() => {
    setShown(text);
    if (pill !== 'red') return;
    const start = performance.now();
    const timer = setInterval(() => {
      const progress = (performance.now() - start) / DURATION;
      if (progress >= 1) {
        clearInterval(timer);
        setShown(text);
        return;
      }
      const settled = Math.floor(progress * text.length);
      setShown(
        [...text]
          .map((char, i) =>
            i < settled || char === ' '
              ? char
              : NOISE[Math.floor(Math.random() * NOISE.length)]
          )
          .join('')
      );
    }, 40);
    return () => clearInterval(timer);
  }, [text, pill]);

  return (
    <Tag className={className} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </Tag>
  );
};

export default Decode;
