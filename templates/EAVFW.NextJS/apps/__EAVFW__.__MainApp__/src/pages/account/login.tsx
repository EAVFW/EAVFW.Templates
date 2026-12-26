import dynamic from 'next/dynamic';
import Head from 'next/head';

import { appTitle } from '../../settings';
import type { AppPage } from '../_app';

const SignIn = dynamic(() => import('../../signIn/SignIn').then((module) => module.SignIn), { ssr: false });

/** The server sends everyone who is not signed in to this address. */
const SignInPage: AppPage = () => (
  <>
    <Head>
      <title>{`Sign in – ${appTitle}`}</title>
    </Head>
    <SignIn />
  </>
);
SignInPage.isOpen = true;

export default SignInPage;
