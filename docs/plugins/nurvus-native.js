// The React Native preview (docs/native/) inside the docs site: served at /native/ by `npm run docs`, and built into
// docs/dist/native/ by `npm run docs:build`, so the site is still one command. docs/native has its own packages
// (React 19, react-native-web): `npm ci --prefix docs/native` installs them (deploy.yml does).
//
// Its own Vite server starts on the first /native/ request and closes with the docs server. Not at all when the docs
// config is used inside another program (middleware mode: the MCP build loads pages with it), which never asks for
// /native/ and would wait for that server to close.
import fs from 'node:fs';
import path from 'node:path';

export default function nurvusNative({ root }) {
  const dir = path.join(root, 'docs/native');
  const configFile = path.join(dir, 'vite.config.js');
  const installed = () => fs.existsSync(path.join(dir, 'node_modules/react-native-web/package.json'));
  const missing = 'The React Native preview needs its own packages: run `npm ci --prefix docs/native`.';
  return {
    name: 'nurvus-native',
    configureServer(server) {
      if (server.config.server.middlewareMode) return;
      if (!installed()) {
        server.config.logger.warn(missing);
        return;
      }
      let child = null;
      const start = () => {
        child = child || import('vite').then(({ createServer }) => createServer({
          configFile, base: '/native/', server: { middlewareMode: true, hmr: false }, appType: 'mpa', logLevel: 'warn',
        }));
        return child;
      };
      server.middlewares.use((req, res, next) => {
        if (!req.url.startsWith('/native/')) return next();
        return start().then((vite) => vite.middlewares(req, res, next), next);
      });
      const close = server.close.bind(server);
      server.close = async () => {
        if (child) await (await child).close();
        return close();
      };
    },
    async closeBundle() {
      if (this.meta?.watchMode) return;
      if (!installed()) throw new Error(missing);
      const { build } = await import('vite');
      await build({ configFile, logLevel: 'warn' });
    },
  };
}
