const fs = require('fs');
const path = require('path');

const isBuild = process.env.NODE_ENV === 'production';
const nodeModules = path.resolve(__dirname, '../../node_modules');

// They are published as TypeScript, so Next compiles them.
const packages = fs.readdirSync(path.join(nodeModules, '@eavfw')).map((name) => `@eavfw/${name}`);

/** Hot reload: the browser talks to this server only, which passes calls for the API and the sign-in on to the app. */
function getServerRules() {
  const server = (process.env.NEXT_PUBLIC_BASE_URL || '').replace(/\/$/, '');
  if (isBuild || !/^https?:/.test(server)) return {};
  const paths = ['api', '.auth', 'account/login/callback'];
  return {
    skipTrailingSlashRedirect: true,
    rewrites: async () => ({
      beforeFiles: paths.map((name) => ({
        source: `/${name}/:path*`,
        destination: `${server}/${name}/:path*`,
      })),
    }),
  };
}

/**
 * Packages from "npm link" have a node_modules of their own. These must be the ones of this app, or there are two of
 * React.
 */
function useOneOfEach(config) {
  const isLinked = packages.some((name) => fs.lstatSync(path.join(nodeModules, name)).isSymbolicLink());
  if (!isLinked) return;
  for (const name of [...packages, 'react', 'react-dom', 'swr', '@fluentui/react-components', 'next']) {
    const folder = path.join(nodeModules, name);
    if (fs.existsSync(folder)) config.resolve.alias[name] ??= folder;
  }
}

/** @type {import('next').NextConfig} */
module.exports = {
  ...getServerRules(),
  // The app serves the finished files in wwwroot, and reads .next to know the pages with a changing address.
  output: isBuild ? 'export' : undefined,
  // The dev server empties its folder, so it has one of its own.
  distDir: isBuild ? 'wwwroot' : '.next-dev',
  trailingSlash: true,
  // A copy, because Next adds packages of its own to the list.
  transpilePackages: [...packages],
  webpack: (config) => {
    useOneOfEach(config);
    return config;
  },
};
