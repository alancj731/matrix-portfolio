export const categories = [
  'Cloud',
  'AI & Machine Learning',
  'Full Stack',
] as const;

export type Category = (typeof categories)[number];

export interface Project {
  title: string;
  category: Category;
  description: string;
  logo: string;
  link: string;
  slug: string;
}

export const projects: Project[] = [
  {
    title: 'Reinforcement Learning',
    description:
      'A tic-tac-toe game powered by reinforcement learning.',
    logo: '/logos/ttt.svg',
    link: 'https://tiktoktoe.winnipegdatafan.com/',
    slug: 'tictactoe',
    category: 'AI & Machine Learning',
  },
  {
    title: 'Callperator',
    description:
      'A personal AI calling assistant',
    logo: '/logos/callperator.svg',
    link: 'https://callperator.netlify.app/',
    slug: 'callperator',
    category: 'AI & Machine Learning',
  },
  {
    title: 'AWS Orders Pipeline',
    description:
      'Serverless .NET orders on API Gateway, Lambda, SNS and SQS',
    logo: '/logos/aws-orders.svg',
    link: 'https://aws-services-demo.netlify.app/',
    slug: 'aws-orders',
    category: 'Cloud',
  },
  {
    title: 'Keep Supabase Alive',
    description:
      'A daily AWS Lambda ping that stops free Supabase projects from pausing',
    logo: '/logos/supabase-keepalive.svg',
    link: 'https://github.com/alancj731/keep-supabase-alive-aws',
    slug: 'supabase-keepalive',
    category: 'Cloud',
  },
  // {
  //   title: 'Chrome Password Manager',
  //   description:
  //     'Password Management Extension',
  //   logo: '/logos/password.svg',
  //   link: 'https://github.com/alancj731/chrome-pw-extension/blob/dev/README.md',
  //   slug: 'chrome-pw',
  // },
  {
    title: 'My Youtube',
    description:
      'A tagged YouTube library',
    logo: '/logos/my-youtube.svg',
    link: 'https://youtube.winnipegdatafan.com/',
    slug: 'my-youtube',
    category: 'Full Stack',
  },
];
