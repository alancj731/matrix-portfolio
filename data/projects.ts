export const categories = [
  'Data Engineering',
  'AI & Machine Learning',
  'Cloud',
  'Full Stack',
] as const;

export type Category = (typeof categories)[number];

export interface Project {
  title: string;
  category: Category;
  description: string;
  logo: string;
  link: string;
  github: string;
  slug: string;
}

export const projects: Project[] = [
  {
    title: 'E-commerce Data Platform',
    description:
      'A simulated online store streaming through Kafka into Snowflake, with dbt, Airflow and Grafana',
    logo: '/logos/snowflake-ecommerce.svg',
    link: 'https://github.com/alancj731/kafka-snowflake-dbt-workflow',
    github: 'https://github.com/alancj731/kafka-snowflake-dbt-workflow',
    slug: 'snowflake-ecommerce',
    category: 'Data Engineering',
  },
  {
    title: 'Fabric Bike-Share Analytics',
    description:
      'A Microsoft Fabric lakehouse with batch and real-time bike-share data, served in Power BI',
    logo: '/logos/fabric-bikeshare.svg',
    link: 'https://github.com/alancj731/microsoft-fabric-bikeshare',
    github: 'https://github.com/alancj731/microsoft-fabric-bikeshare',
    slug: 'fabric-bikeshare',
    category: 'Data Engineering',
  },
  {
    title: 'Northwind Commercial Analytics',
    description:
      'A multi-page Power BI report on live public APIs, with advanced DAX and row-level security',
    logo: '/logos/northwind-powerbi.svg',
    link: 'https://github.com/alancj731/powerbi-northwind-commercial-analytics',
    github: 'https://github.com/alancj731/powerbi-northwind-commercial-analytics',
    slug: 'northwind-powerbi',
    category: 'Data Engineering',
  },
  {
    title: 'ModelT',
    description:
      'A small TypeScript coding agent for the terminal that runs on Claude or any OpenAI-compatible model',
    logo: '/logos/modelt.svg',
    link: 'https://github.com/alancj731/ModelT',
    github: 'https://github.com/alancj731/ModelT',
    slug: 'modelt',
    category: 'AI & Machine Learning',
  },
  {
    title: 'LangGraph Multi-Agent Team',
    description:
      'An orchestrator that hands work to search, memory, file and shell agents, with human approval and sandboxed commands',
    logo: '/logos/multi-agents.svg',
    link: 'https://github.com/alancj731/multiagents-with-langgragh',
    github: 'https://github.com/alancj731/multiagents-with-langgragh',
    slug: 'multi-agents',
    category: 'AI & Machine Learning',
  },
  {
    title: 'Reinforcement Learning',
    description:
      'A tic-tac-toe game powered by reinforcement learning.',
    logo: '/logos/ttt.svg',
    link: 'https://tiktoktoe.winnipegdatafan.com/',
    github: 'https://github.com/alancj731/RLTICTACTOE',
    slug: 'tictactoe',
    category: 'AI & Machine Learning',
  },
  {
    title: 'Callperator',
    description:
      'A personal AI calling assistant',
    logo: '/logos/callperator.svg',
    link: 'https://callperator.netlify.app/',
    github: 'https://github.com/alancj731/lv-go',
    slug: 'callperator',
    category: 'AI & Machine Learning',
  },
  {
    title: 'AWS Orders Pipeline',
    description:
      'Serverless .NET orders on API Gateway, Lambda, SNS and SQS',
    logo: '/logos/aws-orders.svg',
    link: 'https://aws-services-demo.netlify.app/',
    github: 'https://github.com/alancj731/aws-apigateway-sns-sqs-lamda',
    slug: 'aws-orders',
    category: 'Cloud',
  },
  {
    title: 'Keep Supabase Alive',
    description:
      'A daily AWS Lambda ping that stops free Supabase projects from pausing',
    logo: '/logos/supabase-keepalive.svg',
    link: 'https://github.com/alancj731/keep-supabase-alive-aws',
    github: 'https://github.com/alancj731/keep-supabase-alive-aws',
    slug: 'supabase-keepalive',
    category: 'Cloud',
  },
  {
    title: 'My Youtube',
    description:
      'A personal YouTube library with sign-in, tagging and search, built with a C# .NET 10 API in Clean Architecture layers, an Angular 22 front end and MySQL',
    logo: '/logos/my-youtube.svg',
    link: 'http://youtube.winnipegdatafan.com',
    github: 'https://github.com/alancj731/my-youtube',
    slug: 'my-youtube',
    category: 'Full Stack',
  },
];

export const findProject = (slug: string) =>
  projects.find((project) => project.slug === slug);
