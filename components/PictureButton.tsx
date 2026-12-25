import Image from 'next/image';

import styles from '@/styles/PictureButton.module.css';

type Props = React.ComponentProps<'button'> & {
  src: string;
  /** Shown on hover. */
  tip: string;
  /** What the button does, for screen readers. Starts with the tip. */
  label: string;
};

/** A top-bar button that is a small framed picture with a tooltip. */
const PictureButton = ({ src, tip, label, ...props }: Props) => (
  <button {...props} className={styles.button} aria-label={label}>
    <Image src={src} alt="" width={44} height={44} unoptimized priority />
    <span className={styles.tip} aria-hidden="true">
      {tip}
    </span>
  </button>
);

export default PictureButton;
