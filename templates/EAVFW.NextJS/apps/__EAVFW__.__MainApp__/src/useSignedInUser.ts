import { useEffect, useState } from 'react';
import { readUser } from '@eavfw/core';
import type { EavUser } from '@eavfw/core';

import { getSignInUrl } from './signIn/returnUrl';

/** Undefined until the server has answered. The sign-in page opens when nobody is signed in. */
export function useSignedInUser(): EavUser | undefined {
  const [user, setUser] = useState<EavUser>();
  useEffect(() => {
    fetch('/.auth/me', { credentials: 'include' })
      .then(async (response) => (response.ok ? readUser(await response.json()) : null))
      .catch(() => null)
      .then((found) => {
        if (found) setUser(found);
        else window.location.replace(getSignInUrl(window.location));
      });
  }, []);
  return user;
}
