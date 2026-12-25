import Link from 'next/link';

import { usePill } from '@/components/PillProvider';
import Rain from '@/components/Rain';
import Speech from '@/components/Speech';
import { profile } from '@/data/profile';

import styles from '@/styles/HomeHero.module.css';

const HomeHero = () => {
  const { pill } = usePill();

  return (
    <section className={styles.hero}>
      <Rain strong />
      {pill !== 'blue' && (
        <div className={styles.speech}>
          <Speech running={pill === 'red'} />
        </div>
      )}
      <div className={styles.info}>
        <h1>{profile.name}</h1>
        <p className={styles.headline}>{profile.headline}</p>
        <p className={styles.tagline}>{profile.tagline}</p>
        <div className={styles.actions}>
          <Link href="/projects">See the projects</Link>
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
