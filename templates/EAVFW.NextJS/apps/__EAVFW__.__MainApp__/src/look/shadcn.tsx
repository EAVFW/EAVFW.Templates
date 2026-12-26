import type { ReactNode } from 'react';
import { KitRoot } from '@eavfw/ui-shadcn';

export { modernPreset as preset } from '@eavfw/core';
export { shadcnKit as kit } from '@eavfw/ui-shadcn';

/** Goes around everything that is drawn. The colours are CSS variables, see `global.css`. */
export function Look({ children }: { children: ReactNode }) {
  return <KitRoot theme="system">{children}</KitRoot>;
}
