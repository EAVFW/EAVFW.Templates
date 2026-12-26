import { useEffect } from 'react';
import { buildNavigation, useEav } from '@eavfw/core';

/** Opens the first page in the navigation, of the area in the address if it has one. */
export function StartPage() {
  const { kit, model, area, user, navigation } = useEav();
  const { groups } = buildNavigation(model, { area, user });
  const first = groups.flatMap(({ items }) => items)[0];
  const url = first?.dashboardName
    ? navigation.dashboardUrl?.(first.dashboardName)
    : first?.entityName && navigation.listUrl(first.entityName, first.viewName ?? undefined);

  useEffect(() => {
    if (url) navigation.navigate(url, { replace: true });
  }, [navigation, url]);

  if (url || !user) return null;
  return (
    <kit.Message intent="info" title="There are no pages here for you yet" close={null}>
      Ask an administrator to give you a role.
    </kit.Message>
  );
}
