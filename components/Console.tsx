import Link from 'next/link';
import { useRouter } from 'next/router';

import OperatorDock from '@/components/OperatorDock';
import { useOperator } from '@/components/OperatorProvider';
import PictureButton from '@/components/PictureButton';
import PillSwitch from '@/components/PillSwitch';
import Rain from '@/components/Rain';
import { profile } from '@/data/profile';

import styles from '@/styles/Console.module.css';

const pages = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/projects', label: 'Projects' },
  { path: '/github', label: 'GitHub' },
  { path: '/contact', label: 'Contact' },
];

const Console = ({ children }: { children: React.ReactNode }) => {
  const { pathname } = useRouter();
  const { open, toggle } = useOperator();

  return (
    <>
      <a href="#stage" className={styles.skip}>
        Skip to content
      </a>
      <header className={styles.bar}>
        <Link href="/" className={styles.name}>
          {profile.name}
        </Link>
        <nav className={styles.nav} aria-label="Pages">
          {pages.map(({ path, label }) => (
            <Link
              key={path}
              href={path}
              aria-current={pathname === path ? 'page' : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className={styles.controls}>
          <PictureButton
            src="/operator.webp"
            tip="Operator"
            label="Operator"
            onClick={toggle}
            aria-controls="operator"
            aria-expanded={open ?? undefined}
            data-open={open === null ? 'auto' : open ? 'yes' : 'no'}
          />
          <PillSwitch />
        </div>
      </header>
      <div className={styles.body}>
        <main
          id="stage"
          className={styles.stage}
          tabIndex={-1}
        >
          {pathname !== '/' && <Rain />}
          <div className={styles.page}>{children}</div>
        </main>
        <OperatorDock />
      </div>
    </>
  );
};

export default Console;
