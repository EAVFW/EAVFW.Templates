/** What is needed of `window.location`. */
interface Address {
  origin: string;
  search: string;
}

const SIGN_IN_PAGE = '/account/login/';
const STORAGE_KEY = 'sign-in-return-url';

/** The first of these is where a user would be sent round in a circle, the others are not pages. */
const NOT_FOR_USERS = /^\/(account\/login|\.auth|api)(\/|$)/i;

/** The full address of a page in this app. Anything else, such as another site, becomes the start page. */
export function getSafeReturnUrl(wanted: string | null | undefined, origin: string): string {
  const home = `${origin}/`;
  if (!wanted) return home;
  try {
    const url = new URL(wanted, origin);
    return url.href.startsWith(home) && !NOT_FOR_USERS.test(url.pathname) ? url.href : home;
  } catch {
    return home;
  }
}

/** Where the user is sent to sign in, and which page to come back to. */
export function getSignInUrl({ pathname, search, hash }: Location): string {
  const here = pathname + search + hash;
  return here === '/' ? SIGN_IN_PAGE : `${SIGN_IN_PAGE}?ReturnUrl=${encodeURIComponent(here)}`;
}

/** The server and this app write the name in different ways. */
const readReturnUrl = (search: string): string | undefined =>
  [...new URLSearchParams(search)].find(([name]) => name.toLowerCase() === 'returnurl')?.[1];

/**
 * Where the user was going. It is kept while the user signs in, because the server does not send it back with a
 * refusal.
 */
export function takeReturnUrl({ origin, search }: Address, storage: Storage): string {
  const isRefusal = new URLSearchParams(search).has('error');
  const wanted = readReturnUrl(search) ?? (isRefusal ? storage.getItem(STORAGE_KEY) : null);
  const url = getSafeReturnUrl(wanted, origin);
  storage.setItem(STORAGE_KEY, url);
  return url;
}
