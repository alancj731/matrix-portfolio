import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

import Decode from '@/components/Decode';
import ProjectRow from '@/components/ProjectRow';
import { categories, projects } from '@/data/projects';

import styles from '@/styles/ProjectsPage.module.css';

const ProjectsPage = () => {
  const { asPath } = useRouter();
  const [located, setLocated] = useState('');

  useEffect(() => {
    setLocated(asPath.split('#')[1] ?? '');
  }, [asPath]);

  return (
    <>
      <header className={styles.header}>
        <Decode text="Projects" />
        <p>Personal projects, with the source for each one on GitHub.</p>
      </header>
      {categories.map((category) => (
        <section key={category} className={styles.category}>
          <h2>{category}</h2>
          <div>
            {projects
              .filter((project) => project.category === category)
              .map((project) => (
                <ProjectRow
                  key={project.slug}
                  project={project}
                  located={project.slug === located}
                />
              ))}
          </div>
        </section>
      ))}
    </>
  );
};

export async function getStaticProps() {
  return { props: { title: 'Projects' } };
}

export default ProjectsPage;
