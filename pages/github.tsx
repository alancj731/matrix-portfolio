import type { GetStaticPropsContext } from 'next';
import Image from 'next/image';
import GitHubCalendar from 'react-github-calendar';

import Decode from '@/components/Decode';

import styles from '@/styles/GithubPage.module.css';

interface Repo {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  private: boolean;
}

interface User {
  login: string;
  avatar_url: string;
  public_repos: number;
}

interface GithubPageProps {
  repos: Omit<Repo, 'private'>[];
  user: User;
}

const greens = ['#082508', '#0d4517', '#146626', '#1c8a34', '#25b043'];

const GithubPage = ({ repos, user }: GithubPageProps) => (
  <>
    <header className={styles.header}>
      <Image src={user.avatar_url} alt="" width={72} height={72} priority />
      <div>
        <Decode text="GitHub" />
        <p>
          <a
            href={`https://github.com/${user.login}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {user.login}
          </a>
          {user.public_repos > 0 && `, ${user.public_repos} public repositories`}
        </p>
      </div>
    </header>

    <section className={styles.section}>
      <h2>This year</h2>
      <div className={styles.calendar}>
        <GitHubCalendar
          username={user.login}
          hideColorLegend
          colorScheme="dark"
          fontSize={19}
          year={new Date().getFullYear()}
          theme={{ dark: greens, light: greens }}
        />
      </div>
    </section>

    <section className={styles.section}>
      <h2>Recently updated</h2>
      {repos.length === 0 ? (
        <p>
          The repository list didn’t load. You can see it on{' '}
          <a href={`https://github.com/${user.login}`}>GitHub</a>.
        </p>
      ) : (
        <ul className={styles.repos}>
          {repos.map((repo) => (
            <li key={repo.id}>
              <h3>
                <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
                  {repo.name}
                </a>
              </h3>
              {repo.description && <p>{repo.description}</p>}
              <p className={styles.meta}>
                {[
                  repo.language,
                  repo.stargazers_count > 0 &&
                    `${repo.stargazers_count} ${repo.stargazers_count === 1 ? 'star' : 'stars'}`,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  </>
);

async function fetchGithub<T>(path: string): Promise<T | null> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const res = await fetch(`https://api.github.com${path}`, { headers });
    const contentType = res.headers.get('content-type') ?? '';
    if (!res.ok || !contentType.includes('application/json')) {
      console.warn(`GitHub API ${path} failed: ${res.status} ${contentType}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (error) {
    console.warn(`GitHub API ${path} failed:`, error);
    return null;
  }
}

/** Rebuilt while live, so a repo that turns private drops off the page. */
const REFRESH_SECONDS = 10 * 60;

export async function getStaticProps({
  revalidateReason,
}: GetStaticPropsContext) {
  const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME ?? '';

  const [user, repos] = await Promise.all([
    fetchGithub<User>(`/users/${username}`),
    fetchGithub<Repo[]>(`/users/${username}/repos?sort=pushed&per_page=6`),
  ]);

  // An error here keeps the last good page and tries again later.
  if (revalidateReason === 'stale' && !(user && Array.isArray(repos))) {
    throw new Error('GitHub is unavailable, keeping the last page');
  }

  return {
    revalidate: REFRESH_SECONDS,
    props: {
      title: 'GitHub',
      repos: (Array.isArray(repos) ? repos : [])
        .filter((repo) => !repo.private)
        .map((repo) => ({
        id: repo.id,
        name: repo.name,
        description: repo.description,
        language: repo.language,
        stargazers_count: repo.stargazers_count,
        html_url: repo.html_url,
      })),
      user: {
        login: user?.login ?? username,
        avatar_url:
          user?.avatar_url ??
          `https://avatars.githubusercontent.com/${username}`,
        public_repos: user?.public_repos ?? 0,
      },
    },
  };
}

export default GithubPage;
