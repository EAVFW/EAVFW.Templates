import type { Extensions } from '@eavfw/core';

import { CapitalsControl } from './CapitalsControl';
import { CopyLinkCommand } from './CopyLinkCommand';

/**
 * What this app adds to the UI, by the name the manifest uses. The two here are examples: nobody sees them before
 * `manifest.json` names them. README.md in this folder shows how.
 */
export const extensions: Extensions = {
  controls: { Capitals: CapitalsControl },
  commands: { copyLink: CopyLinkCommand },
};
