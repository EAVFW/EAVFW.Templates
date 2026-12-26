const { dirname, join } = require('node:path');

const kit = dirname(require.resolve('@eavfw/ui-shadcn/package.json'));

module.exports = {
  presets: [require('@eavfw/ui-shadcn/tailwind-preset.cjs')],
  // The kit, and your own controls and pages.
  content: [join(kit, 'src/**/*.{ts,tsx}'), join(__dirname, 'src/**/*.{ts,tsx}')],
};
