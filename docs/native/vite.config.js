// The docs' React Native preview (docs/native): @nurvus/native drawn by react-native-web, in React 19 as an app runs
// it, inside each example's React Native tab (docs/src/examples/NativePreview.jsx puts it there in a frame). Its own
// React, so the docs page around it keeps React 16, the oldest NURVUS supports. docs/plugins/nurvus-native.js serves it
// at /native/ under `npm run docs` and builds it into docs/dist/native/ with the site.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const own = (name) => path.join(here, 'node_modules', name);
// React Native's own files for the web first (react-native-svg's elements.web.js, not the phone's elements.js).
const EXTENSIONS = ['.web.tsx', '.web.ts', '.web.jsx', '.web.js', '.tsx', '.ts', '.jsx', '.js', '.mjs', '.json'];

export default defineConfig(({ mode }) => ({
  root: here,
  base: './',
  plugins: [react()],
  define: {
    // React Native libraries ask it; react-native-web ignores it.
    __DEV__: JSON.stringify(mode !== 'production'),
    // React Native's own code reads `global` (Animated's timing: global.cancelAnimationFrame, when a glide is stopped or
    // retargeted); Metro gives every app one. Without it, Progress gliding to a new share threw "global is not defined"
    // and the whole preview went blank (19 Dec 2026).
    global: 'globalThis',
  },
  resolve: {
    alias: [
      // This page's React 19 for everything on it: the preview, @nurvus/native, react-native-web, and @nurvus/ui (the probe).
      { find: /^react$/, replacement: own('react') },
      { find: /^react\/(.*)$/, replacement: `${own('react')}/$1` },
      { find: /^react-dom$/, replacement: own('react-dom') },
      { find: /^react-dom\/(.*)$/, replacement: `${own('react-dom')}/$1` },
      // React Native, in a browser.
      { find: /^react-native$/, replacement: own('react-native-web') },
      // react-native-svg's web build: its main file leads to the phone's native code (TurboModuleRegistry).
      { find: /^react-native-svg$/, replacement: own('react-native-svg/lib/module/ReactNativeSVG.web.js') },
      // Sheet's insets (19 Dec 2026): native/src is outside this folder, so a package it asks for is found only by name
      // here (in CI, where native/ has no node_modules of its own). Its module build; the .web.js files come first.
      { find: /^react-native-safe-area-context$/, replacement: own('react-native-safe-area-context/lib/module/index.js') },
      { find: /^@nurvus\/native$/, replacement: path.join(root, 'native/src/index.ts') },
      { find: /^@nurvus\/ui\/themes\/(.+)$/, replacement: path.join(root, 'src/themes/css/$1') },
      { find: /^@nurvus\/ui$/, replacement: path.join(root, 'src/index.ts') },
    ],
    extensions: EXTENSIONS,
  },
  // The same order inside packages, when Vite bundles them ahead.
  optimizeDeps: { rolldownOptions: { resolve: { extensions: EXTENSIONS } } },
  server: { fs: { allow: [root] } },
  build: {
    outDir: path.join(root, 'docs/dist/native'),
    emptyOutDir: true,
    rollupOptions: { input: { index: path.join(here, 'index.html'), probe: path.join(here, 'probe.html') } },
  },
}));
