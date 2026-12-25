import Decode from '@/components/Decode';
import DraftForm from '@/components/DraftForm';
import { profile } from '@/data/profile';

import styles from '@/styles/ContactPage.module.css';

const strip = (url: string) =>
  url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');

const links = [
  { label: 'Email', text: profile.email, href: `mailto:${profile.email}` },
  { label: 'LinkedIn', text: strip(profile.linkedin), href: profile.linkedin },
  { label: 'GitHub', text: strip(profile.github), href: profile.github },
  { label: 'Website', text: strip(profile.site), href: profile.site },
];

const ContactPage = () => (
  <>
    <header className={styles.header}>
      <Decode text="Contact" />
      <p>
        I’m always open to new opportunities and connections, especially in AI
        and data engineering.
      </p>
    </header>
    <div className={styles.columns}>
      <dl className={styles.links}>
        {links.map((link) => (
          <div key={link.label}>
            <dt>{link.label}</dt>
            <dd>
              <a href={link.href}>{link.text}</a>
            </dd>
          </div>
        ))}
      </dl>
      <section>
        <h2>Write a message</h2>
        <DraftForm />
      </section>
    </div>
  </>
);

export async function getStaticProps() {
  return { props: { title: 'Contact' } };
}

export default ContactPage;
