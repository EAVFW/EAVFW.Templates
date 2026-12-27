import type { NextPage } from 'next';
import type { AppProps } from 'next/app';
import dynamic from 'next/dynamic';
import Head from 'next/head';

import logo from '../logo.svg';
import '../global.css';
//#if (isShadcn)
import '@eavfw/ui-shadcn/styles.css';
//#endif

/** The address and the signed-in user are only known in the browser. */
const Portal = dynamic(() => import('../Portal').then((module) => module.Portal), { ssr: false });

/** Every page is drawn in the portal, for a signed-in user. `isOpen` is for one that is not. */
export type AppPage = NextPage & { isOpen?: true };

export default function App({ Component, pageProps }: AppProps & { Component: AppPage }) {
  const page = <Component {...pageProps} />;
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href={logo.src} />
      </Head>
      {Component.isOpen ? page : <Portal>{page}</Portal>}
    </>
  );
}
