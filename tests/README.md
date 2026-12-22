# NURVUS stress tests

Components under the heaviest realistic use, in Chrome, Firefox and Safari's engine (WebKit): does the page ever
wait? Started 22 Dec 2026 with the ImageViewer's lighter copy. They have their own `package.json`, so the package and
the docs build are untouched.

## Run them

Node 18 or newer, from the repo root:

```sh
npm run test:stress     # installs the tests' one package, builds NURVUS if src/ changed, runs every engine
```

Or from `tests/`: `npm ci` once, then `npx playwright test`, `npx playwright test --project=firefox`, `-g "desk-page"`.
`SKIP_BUILD=1` never builds; `NURVUS_STRESS_PORT` moves the tests' server (default 4296). The browsers are
Playwright's: `npx playwright install chromium firefox webkit` if they are missing.

## How a stress test works

1. A test page (`pages/`) shows the component with the biggest inputs it really gets: whole-page screenshots of
   1179 × 28,980 and 2880 × 10,518 px (`support/pictures.mjs` draws them, with fine detail, into `.cache/`).
2. The page is left at rest, then the test does what a person does (here: opens the picture).
3. `watchFrames` times every frame and a timer asking to run every 4 ms. A frame late means the screen stuck; the
   timer late means the page's own code was held up, so a click or a key would wait too.
4. Nothing may wait over `BUDGET`, 50 ms (three frames missed at 60 Hz), and any error on the page fails the test,
   browser notices included (a "ResizeObserver loop" is a fault to fix).
5. **A calibration twin** puts the old way back and expects the wait to return, so a pass means the check can see it.
6. A change made for speed must look the same: the test compares pixels.

The measurements go in the report beside each test (`longest: frame … ms, timer … ms`).

## What is covered

- `stress/image-viewer-light.spec.mjs`: each picture opened, its lighter copy made and drawn; Firefox's copy the same
  to the last px as the worker's way; the calibration (Firefox made to use the worker's way: 206–212 ms).
  - Measured 22 Dec 2026, 4 runs each, this Mac: Firefox 14–22 ms; Chrome 38–46 ms (close to the line);
    **WebKit 80–119 ms: known**, from the huge picture's first drawing, not the copy; marked `test.fail` until fixed.

Timings are this Mac's (Apple silicon). Another machine (GitHub's Linux runners) needs its own measured budget
before these run there.
