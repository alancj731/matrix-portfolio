import Image from 'next/image';
import { VscGithubAlt } from 'react-icons/vsc';

import { Project } from '@/types';

import styles from '@/styles/ProjectCard.module.css';

interface ProjectCardProps {
  project: Project;
}

const ProjectCard = ({ project }: ProjectCardProps) => {
  return (
    <div className={styles.card}>
      <div className={styles.content}>
        <div className={styles.logoWrapper}>
          <Image
            src={project.logo}
            alt={`${project.title} logo`}
            width={24}
            height={24}
            className={styles.logo}
          />
        </div>
        <h3 className={styles.title}>
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.titleLink}
          >
            {project.title}
          </a>
        </h3>
        <p className={styles.description}>{project.description}</p>
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.github}
          title="View Repository"
          aria-label={`${project.title} on GitHub`}
        >
          <VscGithubAlt />
        </a>
      </div>
    </div>
  );
};

export default ProjectCard;
