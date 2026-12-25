import Image from 'next/image';

import { useOperator } from '@/components/OperatorProvider';
import type { Project } from '@/data/projects';

import styles from '@/styles/ProjectRow.module.css';

interface ProjectRowProps {
  project: Project;
  located?: boolean;
}

const ProjectRow = ({ project, located = false }: ProjectRowProps) => {
  const { ask, answering, online } = useOperator();

  return (
    <article id={project.slug} className={styles.row} data-located={located}>
      <Image src={project.logo} alt="" width={36} height={36} />
      <div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className={styles.links}>
          {project.link !== project.github && (
            <a href={project.link} target="_blank" rel="noopener noreferrer">
              Live site
            </a>
          )}
          <a href={project.github} target="_blank" rel="noopener noreferrer">
            Code
          </a>
          {online && (
            <button
              disabled={answering}
              onClick={() => ask(`How does ${project.title} work?`)}
            >
              Ask how it works
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProjectRow;
