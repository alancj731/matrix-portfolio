import type { AppProps } from 'next/app';
import { VT323 } from 'next/font/google';
import Script from 'next/script';

import Console from '@/components/Console';
import { OperatorProvider } from '@/components/OperatorProvider';
import { PillProvider } from '@/components/PillProvider';
import Seo from '@/components/Seo';

import '@/styles/globals.css';

const terminal = VT323({ subsets: ['latin'], weight: '400' });

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <style jsx global>{`
        :root {
          --font: ${terminal.style.fontFamily}, ui-monospace, monospace;
        }
      `}</style>
      <Seo title={pageProps.title} />
      <PillProvider>
        <OperatorProvider>
          <Console>
            <Component {...pageProps} />
          </Console>
        </OperatorProvider>
      </PillProvider>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-NSJT0LJ96X"
        strategy="afterInteractive"
      />
      <Script id="gtag" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-NSJT0LJ96X');`}
      </Script>
    </>
  );
}
