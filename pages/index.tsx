import Link from 'next/link';

import HomeHero from '@/components/HomeHero';
import ProjectRow from '@/components/ProjectRow';
import { projects } from '@/data/projects';

import styles from '@/styles/HomePage.module.css';

const featured = ['snowflake-ecommerce', 'modelt', 'fabric-bikeshare'];

export default function HomePage() {
  return (
    <>
      <HomeHero />

      <section className={styles.featured}>
        <h2>Start here</h2>
        <div>
          {featured.map((slug) => {
            const project = projects.find((item) => item.slug === slug);
            return project && <ProjectRow key={slug} project={project} />;
          })}
          <Link href="/projects" className={styles.all}>
            All {projects.length} projects
          </Link>
        </div>
      </section>
    </>
  );
}

export async function getStaticProps() {
  return { props: { title: 'Home' } };
}
