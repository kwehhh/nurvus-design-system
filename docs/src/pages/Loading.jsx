import React from 'react';
import { Button, Loader, Skeleton, Text } from '@nurvus/ui';
import { href } from '../router';
import './Guides.scss';
import './Loading.scss';

// Patterns > Loading: what a page shows while its data is on the way. From FieldRun's run page, chosen on the
// Review page over 14 and 15 Dec 2026 (rounds 24e to 24j). John, 14 Dec, of the page loading as a blank page with a 1px
// line at the top: "this line is hard to read... we need a big loader for a full page... either use skeleton.. or a big
// loader...". 15 Dec: the page skeleton (Q), the big Loader (P) kept as the other way; the skeleton's look "A + pulse
// 3 s" (Skeleton's look="combined", image 121); the timing (image 122): "can you do min 400? and then when it goes from
// loading to page... can you make them opacity fade into like .3s or so? so it is a more pleasing transition to the
// page..".

/** The rule: the skeleton from the first frame, kept at least 400 ms once shown, then the page fades in over 300 ms. */
export const LOADING = Object.freeze({ show: 0, keep: 400, fade: 300 });

/** When the page is all there, for data that arrives in `load` ms. */
const doneAt = (load) => Math.max(load, LOADING.show + LOADING.keep);

/** What the page shows `t` ms after the load starts: the skeleton, or the page at an opacity (fading in). */
const frameAt = (load, t) => {
  const done = doneAt(load);
  return t < done ? { state: 'loading' } : { state: 'content', opacity: Math.min(1, (t - done) / LOADING.fade) };
};

const LIST = ['The sign, from across the street', 'Each corner, close up', 'The mounting, from below', 'The wiring, behind the panel', 'The street, both ways'];

/**
 * The run page, as a skeleton or as what loads into it: the same boxes, so nothing moves when it arrives.
 * look: skeleton | loader. state: loading | content. quiet: a picture of it (a time line's frame), with no status to read.
 */
function RunPage({ look = 'skeleton', state = 'loading', bone, fade = false, quiet = false, style }) {
  if (state === 'content') {
    return (
      <div className="ld-page" data-state="content" data-fade={ fade || undefined } style={ style }>
        <div className="ld-page-in">
          <span className="ld-title">Storefront Sign, North Side</span>
          <Text variant="caption" tone="muted" className="ld-line">Due Friday · Spokane Test Signs</Text>
          <div className="ld-card">
            <div className="ld-row">
              <span className="ld-thumb" aria-hidden="true" />
              <span className="ld-words">
                <Text variant="body" className="ld-line">3 photos asked for</Text>
                <Text variant="caption" tone="muted" className="ld-line">2 taken, 1 to go</Text>
              </span>
              <Button type="secondary">Open</Button>
            </div>
          </div>
          { LIST.map((t) => (
            <div className="ld-list-row" key={ t }>
              <span className="ld-thumb" data-small="true" aria-hidden="true" />
              <span className="ld-words">
                <Text variant="body" className="ld-line">{ t }</Text>
                <Text variant="caption" tone="muted" className="ld-line">Taken today</Text>
              </span>
            </div>
          )) }
        </div>
      </div>
    );
  }
  if (look === 'loader') {
    return (
      <div className="ld-page" data-state="loading" data-look="loader" style={ style }>
        <Loader size={ 96 } id="ld-big-loader" label="Loading the run…" showLabel className="ld-big-loader" />
      </div>
    );
  }
  return (
    <div className="ld-page" data-state="loading" data-look="skeleton" aria-busy="true" style={ style }>
      <div className="ld-page-in">
        { !quiet && <span role="status" className="ld-sr">Loading the run…</span> }
        <Skeleton kind="title" width={ 62 } look={ bone } />
        <Skeleton kind="caption" width={ 38 } look={ bone } />
        <div className="ld-card">
          <div className="ld-row">
            <Skeleton kind="picture" look={ bone } />
            <span className="ld-words">
              <Skeleton width={ 70 } look={ bone } />
              <Skeleton kind="caption" width={ 44 } look={ bone } />
            </span>
            <Skeleton kind="button" width="4.5rem" look={ bone } />
          </div>
        </div>
        { [78, 60, 70, 66, 52].map((w) => (
          <div className="ld-list-row" key={ w }>
            <Skeleton kind="picture" size={ 40 } look={ bone } />
            <span className="ld-words">
              <Skeleton width={ w } look={ bone } />
              <Skeleton kind="caption" width={ 30 } look={ bone } />
            </span>
          </div>
        )) }
      </div>
    </div>
  );
}

/** A load, live: the skeleton at once, kept at least 400 ms, then the page fading in over 300 ms. */
function TryIt() {
  const [run, setRun] = React.useState({ n: 0, state: 'content', fade: false, said: 'The data is already there: no skeleton and no fade.' });
  const timer = React.useRef(null);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const load = (ms) => {
    clearTimeout(timer.current);
    const done = doneAt(ms);
    setRun((r) => ({ n: r.n + 1, state: 'loading', fade: false, said: `Loading: data in ${ms} ms…` }));
    timer.current = setTimeout(() => setRun((r) => ({
      n: r.n + 1,
      state: 'content',
      fade: true,
      said: ms < LOADING.keep
        ? `Data in ${ms} ms: the skeleton stayed ${done} ms (never a blink), then the page faded in over ${LOADING.fade} ms.`
        : `Data in ${ms} ms: the skeleton for ${done} ms, then the page faded in over ${LOADING.fade} ms.`,
    })), done);
  };
  const already = () => { clearTimeout(timer.current); setRun((r) => ({ n: r.n + 1, state: 'content', fade: false, said: 'The data is already there: no skeleton and no fade.' })); };
  return (
    <figure className="ld-figure">
      <div className="ld-stage"><RunPage key={ run.n } state={ run.state } fade={ run.fade } /></div>
      <figcaption>
        <Button size="small" type="secondary" onClick={ () => load(150) }>Load in 150 ms</Button>
        <Button size="small" type="secondary" onClick={ () => load(1200) }>Load in 1.2 s</Button>
        <Button size="small" type="secondary" onClick={ already }>Already There</Button>
        <span className="ld-said" aria-live="polite">{ run.said }</span>
      </figcaption>
    </figure>
  );
}

/** One load on a time line: the page every 100 ms, then the bar (skeleton, fade, page). */
function Timeline({ load }) {
  const span = 1200;
  const done = doneAt(load);
  const frames = [0, 100, 200, 300, 400, 500, 600, 700, 800, 1000];
  const pct = (ms) => `${(Math.min(ms, span) / span) * 100}%`;
  const seg = (from, to, kind, words) => (
    <span className="ld-tl-seg" data-kind={ kind } style={ { left: pct(from), width: `calc(${pct(to)} - ${pct(from)})` } }>{ words }</span>
  );
  return (
    <div className="ld-tl">
      <div className="ld-tl-head">
        <strong>{ `Data in ${load} ms` }</strong>
        <span>
          { load < LOADING.keep
            ? `The skeleton shows ${done} ms (the page waits ${done - load} ms for it), then the page fades in by ${done + LOADING.fade} ms.`
            : `The skeleton shows ${done} ms, then the page fades in by ${done + LOADING.fade} ms.` }
        </span>
      </div>
      <div className="ld-tl-frames" aria-hidden="true">
        { frames.map((ms) => {
          const f = frameAt(load, ms);
          return (
            <figure key={ ms } className="ld-tl-frame">
              <div className="ld-tl-shot">
                <div className="ld-tl-scale"><RunPage quiet state={ f.state } style={ f.state === 'content' ? { opacity: f.opacity } : undefined } /></div>
              </div>
              <figcaption>{ `${ms} ms` }</figcaption>
            </figure>
          );
        }) }
      </div>
      <div className="ld-tl-bar" aria-hidden="true">
        { seg(0, done, 'loading', 'skeleton') }
        { seg(done, done + LOADING.fade, 'fade', 'fade') }
        { seg(done + LOADING.fade, span, 'content', 'the page') }
        <span className="ld-tl-mark" style={ { left: pct(load) } } title="the data arrives" />
      </div>
    </div>
  );
}

/** Patterns > Loading. */
export default function Loading() {
  const [loaded, setLoaded] = React.useState(false);
  return (
    <div className="dx-page gd ld">
      <h1 className="dx-page-title">Loading</h1>
      <p className="dx-lede">
        What a page shows while its data is on the way: a skeleton the shape of the page, there at once and kept at least
        400 ms, then the page fading in over 300 ms. A big Loader is the other way, for when there is no shape to draw yet.
      </p>

      <h2 className="gd-h2" id="ld-when">When to Show It</h2>
      <p className="gd-p">
        <strong>At once, kept at least 400 ms, then a 300 ms fade.</strong> The skeleton is on screen from the first frame,
        so the page never sits blank. Once it is up it stays at least 400 ms, so it never blinks: a loading state seen for a
        tenth of a second reads as a flicker, not as loading. A load that takes 150 ms waits until 400 for it; one that
        takes 1.2 s shows it for 1.2 s. When the page replaces it, the page fades in over 300 ms, from nothing to full.
        John, 15 Dec 2026: &ldquo;can you do min 400? and then when it goes from loading to page... can you make them
        opacity fade into like .3s or so? so it is a more pleasing transition to the page..&rdquo;.
      </p>
      <ul className="ld-rules">
        <li><strong>Data already there</strong> (a page opened again, a cache): neither. No skeleton and no fade; the page is simply there.</li>
        <li><strong>Less motion</strong> (the system&apos;s reduced motion): the skeleton holds still, and the page appears without the fade.</li>
        <li><strong>A button that waits on a server</strong> (Button <code>loading</code>): the same at least 400 ms for its ring, and what follows (the word that says it is done, the sheet that closes) waits for it. John, 21 Dec 2026, of FieldRun&apos;s Remind: &ldquo;the load flickers for a moment and closes.. apply same logic to this&rdquo;.</li>
      </ul>
      <TryIt />
      <div className="ld-tls">
        { [150, 600].map((ms) => <Timeline key={ ms } load={ ms } />) }
      </div>

      <h2 className="gd-h2" id="ld-skeleton">A Page Skeleton</h2>
      <p className="gd-p">
        The page drawn in <a href={ href('Components', 'Skeleton') }>Skeleton</a> blocks where its parts will be: the title,
        its line, the card, the list. Each block is the size of what loads there, so nothing moves when it arrives: a title
        20 tall in its 28 line, a line of body text 16 in its 24, a caption 12 in its 20, a medium Button 40, a picture 64
        square. Radii are tokens: 4 for text, the Button&apos;s own 12, 8 for a picture.
      </p>
      <p className="gd-p">
        A block is a moving tint, never a flat, still grey: the accent at 10% over whatever is under it, so it takes the
        tint of the page or the card in every theme, and a motion that says &ldquo;on its way&rdquo;. FieldRun uses the
        default look, <code>combined</code> (a band of light every 3.2 s on a subtle 3 s pulse); <code>sheen</code> and{ ' ' }
        <code>pulse</code> are there too, all three usable. The area is <code>aria-busy</code> and screen readers hear
        &ldquo;Loading the run&hellip;&rdquo; once, from a status line nobody sees; the blocks say nothing.
      </p>
      <figure className="ld-figure">
        <div className="ld-stage"><RunPage key={ loaded ? 'page' : 'skeleton' } state={ loaded ? 'content' : 'loading' } fade={ loaded } /></div>
        <figcaption>
          <strong>The run page, loading</strong>
          <Button size="small" type="secondary" aria-pressed={ loaded } onClick={ () => setLoaded(!loaded) }>{ loaded ? 'Show the Skeleton' : 'Show What Loads' }</Button>
        </figcaption>
      </figure>

      <h2 className="gd-h2" id="ld-loader">The Other Way: A Big Loader</h2>
      <p className="gd-p">
        The <a href={ href('Components', 'Loader') }>Loader</a> (the logo&apos;s Pulse) at 96 with the logo&apos;s gradients,
        centred, its words under it. It says loudly that something is coming and shows nothing of what: for a start where
        the page&apos;s shape is not known yet, not for a page whose parts are. The same timing: at once, at least 400 ms,
        then the page fades in.
      </p>
      <figure className="ld-figure">
        <div className="ld-stage"><RunPage look="loader" state="loading" /></div>
        <figcaption><strong>The Loader, big and centred</strong></figcaption>
      </figure>

      <h2 className="gd-h2" id="ld-not">Not This</h2>
      <ul className="ld-rules">
        <li>
          <strong>A 1px line at the top of a blank page.</strong> John, of FieldRun&apos;s run page: &ldquo;this line is
          hard to read... we need a big loader for a full page... either use skeleton.. or a big loader...&rdquo;.
          (<a href={ href('Components', 'SkeletonRow') }>SkeletonRow</a>&apos;s hairlines are a quiet hint inside a page, not a
          page&apos;s loading state.)
        </li>
        <li><strong>A flat, still grey block.</strong> It reads as something that failed, and it is the heaviest thing on a page that has nothing on it yet.</li>
        <li><strong>A blink.</strong> A skeleton or a Loader shown for less than 400 ms, or a page that waits blank before it shows one.</li>
        <li><strong>A pop.</strong> The page swapped in at full strength the instant it is there: let it fade in over 300 ms (unless less motion is asked for).</li>
        <li><strong>A jump.</strong> Blocks of another size than what loads, so the page shifts when it arrives.</li>
      </ul>
    </div>
  );
}
