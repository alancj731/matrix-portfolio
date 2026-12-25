import { profileAsMarkdown } from '@/data/profile';
import { findProject } from '@/data/projects';

export interface Source {
  title: string;
  url: string;
  text: string;
}

const ONE_HOUR = 60 * 60 * 1000;
const MAX_LENGTH = 40_000;
const readmes = new Map<string, { text: string; readAt: number }>();

async function fetchReadme(repoUrl: string): Promise<string> {
  const cached = readmes.get(repoUrl);
  if (cached && Date.now() - cached.readAt < ONE_HOUR) return cached.text;

  const repo = new URL(repoUrl).pathname.replace(/\/$/, '');
  const response = await fetch(
    `https://raw.githubusercontent.com${repo}/HEAD/README.md`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (!response.ok) {
    if (cached) return cached.text;
    throw new Error(`README for ${repo} returned ${response.status}`);
  }
  const text = (await response.text()).slice(0, MAX_LENGTH);
  readmes.set(repoUrl, { text, readAt: Date.now() });
  return text;
}

/** Opens a Source by id: "profile" or a Project's slug. */
export async function openSource(id: string): Promise<Source | null> {
  if (id === 'profile') {
    return { title: 'Profile', url: '/about', text: profileAsMarkdown() };
  }
  const project = findProject(id);
  if (!project) return null;
  return {
    title: `${project.title} README`,
    url: project.github,
    text: await fetchReadme(project.github),
  };
}
