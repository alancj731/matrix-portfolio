import PictureButton from '@/components/PictureButton';
import { Pill, usePill } from '@/components/PillProvider';

import styles from '@/styles/PillSwitch.module.css';

const options: { pill: Pill; src: string; tip: string; label: string }[] = [
  { pill: 'red', src: '/agent.webp', tip: 'Smith', label: 'Smith: let it rain' },
  { pill: 'blue', src: '/neo.webp', tip: 'Neo', label: 'Neo: stop the rain' },
];

/** Chooses between the Red Pill (rain) and the Blue Pill (calm). */
const PillSwitch = () => {
  const { pill: taken, takePill } = usePill();

  return (
    <div className={styles.pills} role="group" aria-label="Motion effects">
      {options.map(({ pill, ...option }) => (
        <PictureButton
          key={pill}
          {...option}
          data-option={pill}
          aria-pressed={taken === pill}
          onClick={() => takePill(pill)}
        />
      ))}
    </div>
  );
};

export default PillSwitch;
