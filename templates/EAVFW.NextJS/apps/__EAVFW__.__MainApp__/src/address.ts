import type { EavPageProps } from '@eavfw/core';

/** Lists and records are below this, so an entity can have any name, also `account` or `api`. */
export const ENTITIES = '/entities';
export const DASHBOARDS = '/dashboards';

/** Only for reading the parts of an address in this app. */
const HOST = 'http://localhost';

/** What the manifest has at an address, e.g. `/entities/deal/42/`. Null for the start page and for pages of your own. */
export function readAddress(address: string): EavPageProps | null {
  const { pathname, searchParams } = new URL(address, HOST);
  const [place, name, recordId] = pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if (!name) return null;
  if (`/${place}` === DASHBOARDS) return { dashboardName: name };
  if (`/${place}` !== ENTITIES) return null;
  return { entityName: name, recordId, viewName: searchParams.get('view') ?? undefined };
}

export const readArea = (address: string): string | undefined =>
  new URL(address, HOST).searchParams.get('area') ?? undefined;
