// The stress tests' web server: NURVUS as built (dist/ at /dist/), the test pages (tests/pages at /pages/) and the
// pictures (tests/.cache/pictures at /pictures/, cached as a site would), React (/vendor/). Usage: node support/server.mjs <port>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOTS = {
  '/dist/': path.resolve(HERE, '..', '..', 'dist'),
  '/pages/': path.resolve(HERE, '..', 'pages'),
  '/pictures/': path.resolve(HERE, '..', '.cache', 'pictures'),
  // React for the React components' pages: the one NURVUS is built and tested with (its devDependency), as UMD files.
  '/vendor/react/': path.resolve(HERE, '..', '..', 'node_modules', 'react', 'umd'),
  '/vendor/react-dom/': path.resolve(HERE, '..', '..', 'node_modules', 'react-dom', 'umd'),
  // React 18, the tests' own (tests/package.json), with its development build: StrictMode runs every effect twice there.
  '/vendor/react-18/': path.resolve(HERE, '..', 'node_modules', 'react-18', 'umd'),
  '/vendor/react-dom-18/': path.resolve(HERE, '..', 'node_modules', 'react-dom-18', 'umd'),
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const port = Number(process.argv[2] || 4296);

http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/ready') { res.end('ok'); return; }
  if (p === '/favicon.ico') { res.statusCode = 204; res.end(); return; }
  const at = Object.keys(ROOTS).find((r) => p.startsWith(r));
  const file = at && path.join(ROOTS[at], p.slice(at.length));
  if (!file || !file.startsWith(ROOTS[at] + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    console.error(`404 ${req.url}`);
    res.statusCode = 404; res.end('not found'); return;
  }
  res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
  res.setHeader('Cache-Control', at === '/pictures/' ? 'max-age=3600' : 'no-store');
  fs.createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`stress tests' server on http://127.0.0.1:${port}/`));
