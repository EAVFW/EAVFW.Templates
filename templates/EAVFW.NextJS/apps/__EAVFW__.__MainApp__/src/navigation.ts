import type { Navigation, NavigationAttempt } from '@eavfw/core';
import type { NextRouter } from 'next/router';

import { DASHBOARDS, ENTITIES } from './address';

type Guard = (attempt: NavigationAttempt) => boolean;

const withQuery = (path: string, values: Record<string, string | undefined>): string => {
  const given = Object.entries(values).filter((entry): entry is [string, string] => !!entry[1]);
  const query = new URLSearchParams(given).toString();
  return query ? `${path}?${query}` : path;
};

/** What the router keeps in the history, so it knows the step as its own. */
const makeState = (address: string) => ({ url: address, as: address, options: {}, __N: true, key: '' });

/**
 * The addresses of the app, and the only code that knows the router. The user is asked before changes are lost, by a
 * link, a command and the browser's Back and Forward. A `next/link` of your own does not ask: use `navigate` from
 * `useNavigation`.
 */
export function makeNavigation(router: NextRouter): Navigation {
  let guard: Guard | null = null;
  /** The user has said yes to the next step in the history. */
  let isAllowed = false;

  const here = () => new URL(router.asPath, 'http://localhost');

  /** The browser has already moved. Holding puts the address back on top of where it went. */
  const onPop = ({ as }: { as: string }): boolean => {
    const current = router.asPath;
    const proceed = () => {
      isAllowed = true;
      window.history.back();
    };
    const isHeld = !isAllowed && as !== current && guard?.({ url: as, proceed });
    isAllowed = false;
    // Not `router.push`: the router is still on this page, so it would replace the step.
    if (isHeld) window.history.pushState(makeState(current), '', current);
    return !isHeld;
  };

  return {
    homeUrl: '/',
    areaUrl: (area) => withQuery('/', { area }),
    listUrl: (entity, view) => withQuery(`${ENTITIES}/${entity}/`, { view }),
    dashboardUrl: (name) => `${DASHBOARDS}/${encodeURIComponent(name)}/`,
    recordUrl: (entity, id) => `${ENTITIES}/${entity}/${encodeURIComponent(id)}/`,
    createUrl: (entity, defaults = {}) => withQuery(`${ENTITIES}/${entity}/new/`, defaults),
    navigate: (url, { replace = false } = {}) => {
      const proceed = () => void (replace ? router.replace(url) : router.push(url));
      if (!guard?.({ url, proceed })) proceed();
    },
    back: () => router.back(),
    getParam: (name) => here().searchParams.get(name),
    setParam: (name, value) => {
      const url = here();
      url.searchParams.set(name, value);
      void router.replace(url.pathname + url.search, undefined, { shallow: true, scroll: false });
    },
    withStartValues: (url, getValues) => {
      const { pathname, searchParams } = new URL(url, 'http://localhost');
      if (!pathname.startsWith(`${ENTITIES}/`)) return url;
      const added = getValues(pathname.slice(ENTITIES.length).split('/')[1]);
      return withQuery(pathname, { ...Object.fromEntries(searchParams), ...added });
    },
    guard: (handler) => {
      guard = handler;
      router.beforePopState(onPop);
      return () => {
        if (guard === handler) guard = null;
      };
    },
  };
}
