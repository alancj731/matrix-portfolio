import Head from 'next/head';
import { useRouter } from 'next/router';

import { profile } from '@/data/profile';

const Seo = ({ title }: { title?: string }) => {
  const { pathname } = useRouter();
  const fullTitle =
    !title || title === 'Home'
      ? `${profile.name}, ${profile.headline}`
      : `${title} | ${profile.name}`;

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="description" content={profile.tagline} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={profile.tagline} />
      <meta property="og:image" content={`${profile.site}/og.png`} />
      <meta
        property="og:url"
        content={`${profile.site}${pathname === '/' ? '' : pathname}`}
      />
      <meta name="twitter:card" content="summary_large_image" />
    </Head>
  );
};

export default Seo;
