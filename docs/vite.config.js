// The NURVUS docs site (replaces react-styleguidist). `npm run docs` / `npm run docs:build`.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import nurvusDocs from './plugins/nurvus-docs.js';
import nurvusNative from './plugins/nurvus-native.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

/**
 * The newest @nurvus/ui on npm as the site is built, written into the page for the header's version label, so the
 * label is there with the header (John, 16 Dec 2026: it "flickers in", blank for ~80 ms while the page asked npm).
 * Nobody types it. The build after a release is told the number it published (NURVUS_VERSION, worked out in deploy.yml
 * the same way publish.yml numbers it), because npm still shows the one before for a minute or two (John, 17 Dec
 * 2026: "couldn't we predict the version number?"). Any other build asks npm. null when npm doesn't answer in 5 s:
 * the page then asks npm itself, as before.
 */
async function npmLatest() {
  try {
    const res = await fetch('https://registry.npmjs.org/@nurvus/ui/latest', { signal: AbortSignal.timeout(5000) });
    return res.ok ? (await res.json()).version || null : null;
  } catch (e) {
    return null;
  }
}

export default defineConfig(async () => ({
  root: here,
  base: './',
  plugins: [react(), nurvusDocs({ root }), nurvusNative({ root })],
  define: {
    // When this site was built: the accessibility report shows it.
    __NURVUS_BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    // The newest @nurvus/ui when it was built: the header's version label (Header.jsx, useLatestVersion).
    __NURVUS_VERSION__: JSON.stringify(process.env.NURVUS_VERSION || (await npmLatest())),
  },
  resolve: {
    alias: [
      // The docs are built from the package's source, like styleguidist was.
      // The package's entry points, from source: '@nurvus/ui', '/respawn', '/themes/<id>.css'.
      { find: /^@nurvus\/ui\/respawn$/, replacement: path.join(root, 'src/respawn/index.ts') },
      { find: /^@nurvus\/ui\/themes\/(.+)$/, replacement: path.join(root, 'src/themes/css/$1') },
      { find: /^@nurvus\/ui$/, replacement: path.join(root, 'src/index.ts') },
      // @material-ui/icons/<Name> is CommonJS; its default export arrived as the
      // whole exports object after Vite re-bundled deps. The package ships an
      // ES-module copy of every icon: use that, so default imports just work.
      { find: /^@material-ui\/icons\/(?!esm\/)(.+)$/, replacement: '@material-ui/icons/esm/$1' },
    ],
    // One React: the components and the docs must share it.
    dedupe: ['react', 'react-dom'],
  },
  // The docs page only: docs/native/ is the React Native preview, with its own React and settings (docs/native/vite.config.js).
  optimizeDeps: { entries: ['index.html'] },
  server: { port: 6061, fs: { allow: [root] } },
  build: { outDir: path.join(root, 'docs/dist'), emptyOutDir: true },
}));
