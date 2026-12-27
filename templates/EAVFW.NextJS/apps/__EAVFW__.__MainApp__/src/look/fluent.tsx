import { useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { webDarkTheme, webLightTheme } from '@fluentui/react-components';
import { FluentRoot } from '@eavfw/ui-fluent';

export { classicPreset as preset } from '@eavfw/core';
export { fluentKit as kit } from '@eavfw/ui-fluent';

/** The kit has a blue for links from before the dark theme. The themes have one that is easy to read. */
const light = { ...webLightTheme, linkColour: webLightTheme.colorBrandForegroundLink };
const dark = { ...webDarkTheme, linkColour: webDarkTheme.colorBrandForegroundLink };

const darkSetting = () => window.matchMedia('(prefers-color-scheme: dark)');

function useIsDark(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const setting = darkSetting();
      setting.addEventListener('change', onChange);
      return () => setting.removeEventListener('change', onChange);
    },
    () => darkSetting().matches,
    () => false,
  );
}

/** Goes around everything that is drawn. Give it your own themes for the colours of your company. */
export function Look({ children }: { children: ReactNode }) {
  const theme = useIsDark() ? dark : light;
  return (
    <FluentRoot theme={theme} topBarTheme={dark}>
      {children}
    </FluentRoot>
  );
}
