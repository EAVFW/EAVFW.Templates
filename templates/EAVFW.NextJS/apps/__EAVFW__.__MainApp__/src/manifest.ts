import { readManifest } from '@eavfw/core';
import json from 'manifest/generated';

/** The complete manifest, which `npm run gm` makes from `manifest.json`. */
export const manifest = readManifest(json);
