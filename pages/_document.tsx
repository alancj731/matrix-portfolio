import { Head, Html, Main, NextScript } from 'next/document';

import { pillScript } from '@/components/PillProvider';

export default function Document() {
  return (
    <Html lang="en" suppressHydrationWarning>
      <Head>
        <meta name="theme-color" content="#000f00" />
        <link rel="icon" href="/favicon.ico?v=4" sizes="32x32" />
        <link rel="icon" href="/icon.svg?v=4" type="image/svg+xml" />
        <script dangerouslySetInnerHTML={{ __html: pillScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
