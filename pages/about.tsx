import Decode from '@/components/Decode';
import { profile } from '@/data/profile';

import styles from '@/styles/AboutPage.module.css';

const AboutPage = () => (
  <>
    <header className={styles.header}>
      <Decode text={profile.name} />
      <p className={styles.headline}>{profile.headline}</p>
      {profile.summary.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </header>

    <section className={styles.section}>
      <h2>Experience</h2>
      <ol className={styles.roles}>
        {profile.experience.map((role) => (
          <li key={role.period}>
            <p className={styles.period}>{role.period}</p>
            <div>
              <h3>{role.title}</h3>
              <p className={styles.company}>
                {role.url ? (
                  <a href={role.url} target="_blank" rel="noopener noreferrer">
                    {role.company}
                  </a>
                ) : (
                  role.company
                )}
                {role.place && `, ${role.place}`}
              </p>
              {role.details.map((detail) => (
                <p key={detail}>{detail}</p>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>

    <section className={styles.section}>
      <h2>Skills</h2>
      <dl className={styles.skills}>
        {profile.skills.map((skill) => (
          <div key={skill.area}>
            <dt>{skill.area}</dt>
            <dd>{skill.items}</dd>
          </div>
        ))}
      </dl>
    </section>

    <section className={styles.section}>
      <h2>Education</h2>
      <ol className={styles.roles}>
        {profile.education.map((item) => (
          <li key={item.title}>
            <p className={styles.period}>{item.year}</p>
            <div>
              <h3>{item.title}</h3>
              <p className={styles.company}>{item.school}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>

    <section className={styles.section}>
      <h2>Beyond work</h2>
      <p>{profile.beyondWork}</p>
    </section>
  </>
);

export async function getStaticProps() {
  return { props: { title: 'About' } };
}

export default AboutPage;
