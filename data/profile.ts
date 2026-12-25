export interface Role {
  title: string;
  company: string;
  place?: string;
  url?: string;
  period: string;
  details: string[];
}

export const profile = {
  name: 'Jian Chen',
  headline: 'AI & Data Engineer',
  location: 'Winnipeg, Canada',
  email: 'alanchenjian@gmail.com',
  github: 'https://github.com/alancj731',
  linkedin: 'https://www.linkedin.com/in/alanchenjian/',
  site: 'https://me.winnipegdatafan.com',
  tagline:
    'I build AI products and the data pipelines behind them. Based in Winnipeg, currently working on a voice AI agent platform.',
  summary: [
    'I’m an engineer in Winnipeg who works on AI products and the data behind them. My day job is a voice AI agent platform for small and medium businesses, built by a team of four engineers.',
    'I have more than five years of software development experience, including three recent years building, testing and supporting production web applications, REST APIs and databases. Before that I worked on telecom systems at Agilent and Huawei.',
  ],
  experience: [
    {
      title: 'Software Engineer',
      company: 'OutreachGenius',
      place: 'Winnipeg, MB',
      url: 'https://www.outreachgenius.ai/',
      period: 'Sep 2024 – Present',
      details: [
        'Design, build, test and support a production SaaS AI platform with React, TypeScript, Node.js, PostgreSQL and ClickHouse, covering front ends, back-end services and REST APIs, working with sales and operations.',
      ],
    },
    {
      title: 'Backend / Full-Stack Developer',
      company: 'Ori.Gatou Creative Solutions Inc.',
      place: 'Winnipeg, MB',
      url: 'https://www.origatou.com/',
      period: 'Jan 2024 – Sep 2024',
      details: [
        'Developed web applications, reusable components, REST APIs and PostgreSQL integrations with TypeScript, Node.js and React.',
        'Delivered a low-code platform MVP for marketing campaign pages six months ahead of schedule.',
      ],
    },
    {
      title: 'Freelancer and personal investor',
      company: 'Self-employed',
      period: '2012 – 2024',
      details: [],
    },
    {
      title: 'Software Engineer and Team Leader',
      company: 'Agilent Technology China R&D Center',
      place: 'Beijing, China',
      period: 'Jan 2010 – Feb 2012',
      details: [
        'Contributed to Agilent’s Signaling Advisor system and led delivery of a 4G LTE network-testing package.',
      ],
    },
    {
      title: 'Software Engineer',
      company: 'Huawei Beijing R&D Center',
      place: 'Beijing, China',
      period: 'Jul 2008 – Dec 2009',
      details: [
        'Developed components of a DSLAM user-management subsystem supporting authentication, billing and broadband access.',
      ],
    },
  ] as Role[],
  education: [
    {
      title: 'Advanced Diploma, Data Science and Machine Learning',
      school: 'Red River College Polytechnic, Winnipeg',
      year: '2024',
    },
    {
      title: 'Master of Science, Electrical Engineering',
      school: 'Beijing University of Posts and Telecommunications',
      year: '2008',
    },
    {
      title: 'Bachelor of Science, Electrical Engineering',
      school: 'Beijing Institute of Technology',
      year: '2005',
    },
  ],
  skills: [
    {
      area: 'Languages and frameworks',
      items:
        'Python, SQL, TypeScript, JavaScript, C#, .NET, ASP.NET Core, ADO.NET, Node.js, React, Angular',
    },
    {
      area: 'Databases',
      items:
        'PostgreSQL, ClickHouse, Microsoft SQL Server, MySQL, MongoDB, Redis, SQL optimization, transactions',
    },
    {
      area: 'APIs and architecture',
      items:
        'REST APIs, web integration, event-driven processing (AWS SQS, EventBridge), third-party integrations',
    },
    {
      area: 'Tools and delivery',
      items:
        'Git, GitHub Actions, CI/CD, Docker, AWS, GCP, Azure fundamentals, Playwright, Vitest, code review, Agile',
    },
  ],
  beyondWork: 'Outside of programming, I research and invest in the stock market.',
};

/** The Profile as a Source the Operator can read. */
export function profileAsMarkdown(): string {
  const experience = profile.experience.map((role) => {
    const where = [role.company, role.place].filter(Boolean).join(', ');
    const details = role.details.map((detail) => `- ${detail}`).join('\n');
    return `### ${role.title}, ${where} (${role.period})\n${details}`.trim();
  });
  return [
    `# Profile of ${profile.name}`,
    `Headline: ${profile.headline}\nLocation: ${profile.location}`,
    '(Written by Jian in the first person. When retelling it, say "Jian", "they" or "their", never "he" or "his".)',
    ...profile.summary,
    '## Experience',
    ...experience,
    '## Education',
    profile.education
      .map((item) => `- ${item.title}, ${item.school}, ${item.year}`)
      .join('\n'),
    '## Skills',
    profile.skills.map((skill) => `- ${skill.area}: ${skill.items}`).join('\n'),
    '## Beyond work',
    profile.beyondWork,
    '## Contact',
    `Email: ${profile.email}\nGitHub: ${profile.github}\nLinkedIn: ${profile.linkedin}`,
  ].join('\n\n');
}
