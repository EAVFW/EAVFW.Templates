import { useMemo } from 'react';
import type { ReactNode } from 'react';
import Router, { useRouter } from 'next/router';
import { EavPage, EavProvider } from '@eavfw/core';
import { EAVClientProvider } from '@eavfw/manifest';

import { readAddress, readArea } from './address';
import { extensions } from './extensions';
import { kit, Look, preset } from './look';
import logo from './logo.svg';
import { manifest } from './manifest';
import { makeNavigation } from './navigation';
import { appName, appTitle, locale } from './settings';
import { useSignedInUser } from './useSignedInUser';

const LOGO = { src: logo.src as string, alt: appTitle };

/**
 * The app: top bar, navigation, and the list, record or dashboard at the address. `children` is a page of your own. It
 * stays while the user moves around.
 */
export function Portal({ children }: { children: ReactNode }) {
  const { asPath } = useRouter();
  const user = useSignedInUser();
  // `Router` is the same object on every page, so the navigation is made once.
  const navigation = useMemo(() => makeNavigation(Router), []);
  const page = readAddress(asPath);
  return (
    <Look>
      <EAVClientProvider baseUrl="/api">
        <EavProvider
          manifest={manifest}
          kit={kit}
          preset={preset}
          navigation={navigation}
          appName={appName}
          area={readArea(asPath)}
          user={user}
          logo={LOGO}
          locale={locale}
          extensions={extensions}
        >
          {page ? <EavPage {...page} /> : <EavPage>{children}</EavPage>}
        </EavProvider>
      </EAVClientProvider>
    </Look>
  );
}
