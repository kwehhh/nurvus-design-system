import React from 'react';
import { createPortal } from 'react-dom';
import { Button, NavToggle, SegmentedControl, Tag, Text, Tooltip } from '@nurvus/ui';
import { PageLanguage } from '../components/PageBar';
import CodePeek from './CodePeek';
import CodeEditor from './CodeEditor';
import { compileExample } from './compile';
import { runRespawn, codeLanguage } from './runRespawn';
import NativePreview, { NativeNotYet } from './NativePreview';
import { href } from '../router';
import { t } from '../i18n';
import { sectionOf } from '../framework';

/** Catches render errors in an example, so one broken example can't take the page down. */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) return <ExampleError message={ this.state.error.message } />;
    return this.props.children;
  }
}

function ExampleError({ message }) {
  return <pre className="dx-example-error" role="alert">{ message }</pre>;
}

function compile(code, owner) {
  try {
    // memo: the example takes no props, so a re-render of the page around it (the sidebar
    // shown or hidden, ⌘B) does not run it again. Run again, an example's own
    // `const App = () => …` would be a new component, and React would start it over.
    return { Component: React.memo(compileExample(code, owner)), error: null };
  } catch (error) {
    return { Component: null, error: error.message };
  }
}

/**
 * The example drawn by its Respawn code, in a box of its own: React leaves it alone, the code fills it
 * (runRespawn). `display: contents`, so the parts sit in the preview as the React ones do.
 */
function RespawnPreview({ code, onError }) {
  const box = React.useRef(null);
  // Before the browser paints (a layout effect, not an effect): else the box is drawn empty for a frame first, and the
  // page jumps on every switch to Respawn (it flickers).
  React.useLayoutEffect(() => {
    // What the code puts on the page itself (a FullPageModal or a Sheet mounts on document.body) goes when it runs
    // again or the preview goes, as React's portals do.
    const before = new Set(document.body.children);
    try {
      runRespawn(code, box.current);
      onError(null);
    } catch (error) {
      box.current.replaceChildren();
      onError(error.message);
    }
    const added = [...document.body.children].filter((el) => !before.has(el));
    return () => added.forEach((el) => el.remove());
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={ box } className="dx-respawn-root" />;
}

// The panel's slide, Sheet's time (Sheet.scss, $sheet-speed; styles.scss runs it). It slides only where it is shown
// (1041 wide and up) and the device has not asked for less motion.
const BESIDE_MS = 300;
const besideSlides = () => window.matchMedia('(min-width: 1041px)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Which example's code is open beside the page: one at a time, as there is one side of the window to stand at.
let beside = null;
let besideCount = 0;
const besideListeners = new Set();
// True while the panel passes from one example to another: it is already out, so it does not slide again.
let besideSwapped = false;
const codeBeside = {
  get: () => beside,
  swapped: () => besideSwapped,
  set: (next) => { besideSwapped = beside !== null && next !== null; beside = next; besideListeners.forEach((fn) => fn()); },
  subscribe: (fn) => { besideListeners.add(fn); return () => besideListeners.delete(fn); },
};

// The panel's width, set by dragging its inner edge or with the arrow keys: for this visit only. It is kept here, in
// memory, and never stored, so a reload gives the panel its own width again. null: the page's own (styles.scss,
// --dx-code-beside-w). Held between BESIDE_MIN and what leaves the sidebar and the page BESIDE_PAGE_MIN beside it (the
// page itself then about 400 wide: an example can still be read).
const BESIDE_MIN = 360;
const BESIDE_MAX = 960;
const BESIDE_PAGE_MIN = 720;
const BESIDE_STEP = 16;
let besideWidth = null;
const besideMax = () => Math.max(BESIDE_MIN, Math.min(BESIDE_MAX, window.innerWidth - BESIDE_PAGE_MIN));
const besideClamp = (w) => Math.round(Math.max(BESIDE_MIN, Math.min(besideMax(), w)));
const setBesideWidth = (w) => {
  besideWidth = w === null ? null : besideClamp(w);
  const root = document.documentElement;
  if (besideWidth === null) root.style.removeProperty('--dx-code-beside-w');
  else root.style.setProperty('--dx-code-beside-w', `${besideWidth}px`);
};

/**
 * The panel's inner edge: a separator to drag, or to move with the arrow keys once Tab has reached it (Left makes the
 * panel wider, Right narrower, 16 at a time; Home its widest, End its narrowest), so resizing does not need a pointer
 * (WCAG 2.1.1). While it is dragged the panel and the page follow the pointer at once, without their slide.
 */
function BesideResizer({ panel }) {
  // What screen readers are told it is now: the set width, or the panel's own as drawn (read once it is on the page).
  const [width, setWidth] = React.useState(() => besideWidth);
  const [max, setMax] = React.useState(besideMax);
  const now = () => (panel.current ? Math.round(panel.current.getBoundingClientRect().width) : BESIDE_MIN);
  const apply = (w) => { setBesideWidth(w); setWidth(besideWidth); };
  React.useEffect(() => { if (besideWidth === null) setWidth(now()); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    // A narrower window: the width is brought back inside what the window leaves it.
    const onResize = () => { setMax(besideMax()); if (besideWidth !== null) apply(besideWidth); else setWidth(now()); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const drag = React.useRef(null);
  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, width: now() };
    document.body.setAttribute('data-beside-resizing', '');
  };
  const onPointerMove = (e) => { if (drag.current) apply(drag.current.width + (drag.current.x - e.clientX)); };
  const stop = () => { drag.current = null; document.body.removeAttribute('data-beside-resizing'); };
  React.useEffect(() => stop, []);
  const onKeyDown = (e) => {
    const to = { ArrowLeft: now() + BESIDE_STEP, ArrowRight: now() - BESIDE_STEP, Home: besideMax(), End: BESIDE_MIN }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    apply(to);
  };
  return (
    <div
      className="dx-code-beside-resizer"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize the code panel"
      aria-valuemin={ BESIDE_MIN }
      aria-valuemax={ max }
      aria-valuenow={ width === null ? BESIDE_MIN : width }
      tabIndex={ 0 }
      onPointerDown={ onPointerDown }
      onPointerMove={ onPointerMove }
      onPointerUp={ stop }
      onPointerCancel={ stop }
      onKeyDown={ onKeyDown }
    />
  );
}

/**
 * An example's code in a panel at the right edge of the window, so the code and the live example are seen together.
 * Not a Sheet: a Sheet is a modal (it dims the page, keeps Tab inside and closes on a click behind), and here the
 * page beside it is the point: the example stays in the light and can be pressed. So the page keeps the panel's
 * width free at its right (styles.scss, .dx-code-beside) and the panel covers none of it. It has a Close beside its
 * title, and Esc closes it; focus goes back to the button that opened it. Its inner edge is dragged, or moved with
 * the arrow keys, to make it wider or narrower for this visit (BesideResizer).
 *
 * It slides in from the window's right edge and out again, in Sheet's time on Sheet's curve, while the page makes
 * and takes back its room in the same time (styles.scss). `leaving`: it is on its way out; it is still drawn, but
 * nothing in it can be pressed or focused, and `onGone` is called when its slide ends.
 */
function CodeBeside({ title, edited, copied, leaving, swapped, onCopy, onReset, onClose, onGone, children }) {
  const panel = React.useRef(null);
  const close = React.useRef(onClose);
  close.current = onClose;
  React.useEffect(() => {
    // Into the code, without scrolling the page: the example stays where it was.
    const code = panel.current.querySelector('.cm-content');
    if (code) code.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented || panel.current.inert) return;
      // A dialog an example opened is closed by its own Esc first.
      if (e.target instanceof Element && e.target.closest('[aria-modal="true"]')) return;
      close.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return createPortal(
    <aside
      className="dx-code-beside"
      ref={ panel }
      aria-label={ title }
      data-leaving={ leaving || undefined }
      data-swapped={ swapped || undefined }
      inert={ leaving ? '' : undefined }
      onTransitionEnd={ (e) => { if (leaving && e.target === panel.current && e.propertyName === 'transform') onGone(); } }
    >
      <BesideResizer panel={ panel } />
      <div className="dx-code-beside-head">
        <Text as="h2" variant="title" className="dx-code-beside-title">{ title }</Text>
        { edited && <Tag tone="accent">edited</Tag> }
        { /* Reset, Copy, Close: icons in one row at the title's end, 8 apart, each named by its tooltip. Reset is off until the code is edited. */ }
        <Tooltip id="dx-code-beside-reset-tip" content="Reset code" align="end">
          <Button className="dx-code-beside-reset" type="ghost" tone="muted" icon="rotate-ccw" aria-label="Reset code" disabled={ !edited } onClick={ onReset } />
        </Tooltip>
        <Tooltip id="dx-code-beside-copy-tip" content={ copied ? 'Copied' : 'Copy code' } align="end">
          <Button className="dx-code-beside-copy" type="ghost" tone="muted" icon={ copied ? 'check' : 'copy' } aria-label={ copied ? 'Copied' : 'Copy code' } onClick={ onCopy } />
        </Tooltip>
        <Button type="ghost" tone="muted" icon="close" aria-label="Close" onClick={ onClose } />
        <span className="dx-sr-only" role="status">{ copied ? 'Copied' : '' }</span>
      </div>
      { children }
    </aside>,
    document.body,
  );
}

/**
 * One example: the live preview, then its code in an editor. Edits re-render
 * the preview (after a short pause); a broken edit shows the error instead.
 * Toolbar: show / hide code, code beside (the same editor in a panel at the window's right edge, the page keeping
 * room for it, so the code is edited with the example in view; not shown under 1041 wide, where there is no room
 * for both), copy, reset code (the example's code as it was written, and its preview started again; off until the
 * code is edited), open isolated.
 *
 * The code starts hidden, so a component page shows components, not code;
 * Show Code opens it and Copy Code copies it either way. `codeOpen` starts it
 * shown, for the guides, where the code is the lesson (React, Typography,
 * Applying a Theme, the front page's Try It).
 *
 * `respawn`: the same example as Respawn code (made from the React code by tools/respawn-code.mjs, or written by
 * hand for one that keeps state). With it, a React | Respawn switch leads the bar: it picks the code shown, copied
 * and run in the preview, for every example on the page at once. Each language keeps its own edits and Reset.
 *
 * `native`: the same example in React Native (tools/native-code.mjs, made from the React code), or why it isn't yet,
 * for a part @nurvus/native has. With it, React Native joins the switch, between React and Respawn; its preview is
 * drawn live by @nurvus/native through react-native-web (NativePreview).
 */
export default function Example({ owner, index, code: original, respawn: respawnOriginal, native, mode = 'live', isolated = false, lang = 'jsx', codeOpen = false }) {
  const [code, setCode] = React.useState(original);
  const [respawnCode, setRespawnCode] = React.useState(respawnOriginal);
  const [respawnError, setRespawnError] = React.useState(null);
  const nativeOriginal = native && native.code;
  const [nativeCode, setNativeCode] = React.useState(nativeOriginal);
  const [language, setLanguage] = React.useState(codeLanguage.get);
  React.useEffect(() => codeLanguage.subscribe(() => setLanguage(codeLanguage.get())), []);
  const inRespawn = !!respawnOriginal && language === 'respawn';
  const inNative = !!native && language === 'native';
  const [result, setResult] = React.useState(() => compile(original, owner));
  const [run, setRun] = React.useState(0);
  const [showCode, setShowCode] = React.useState(codeOpen);
  const [turned, setTurned] = React.useState(false); // Reset was pressed: its arrow goes once round
  // On a component page the language is the page's one choice (PageBar); anywhere else the example has its own switch.
  const paged = React.useContext(PageLanguage);
  const [copied, setCopied] = React.useState(false);
  // Code beside the page: this example's, while the one panel is its.
  const besideId = React.useRef(null);
  if (besideId.current === null) { besideCount += 1; besideId.current = besideCount; }
  const [besideOpen, setBesideOpen] = React.useState(false);
  // On its way out: closed, and still drawn until its slide ends. Not when another example takes the panel over
  // (that one is drawn in its place at once), nor where it does not slide (less motion asked for, a narrow window).
  const [besideLeaving, setBesideLeaving] = React.useState(false);
  const [besideSwapped, setBesideSwapped] = React.useState(false);
  const wasBeside = React.useRef(false);
  React.useEffect(() => codeBeside.subscribe(() => {
    const open = codeBeside.get() === besideId.current;
    if (open) setBesideSwapped(codeBeside.swapped());
    setBesideLeaving(wasBeside.current && !open && codeBeside.get() === null && besideSlides());
    wasBeside.current = open;
    setBesideOpen(open);
  }), []);
  // If the slide's end is never told (the window made narrow meanwhile), the panel still goes.
  React.useEffect(() => {
    if (!besideLeaving) return undefined;
    const timer = setTimeout(() => setBesideLeaving(false), BESIDE_MS + 100);
    return () => clearTimeout(timer);
  }, [besideLeaving]);
  React.useEffect(() => () => { if (codeBeside.get() === besideId.current) codeBeside.set(null); }, []);
  const exampleBox = React.useRef(null);
  // The page gets narrower when the panel opens and wider when it closes, so what is above the example changes
  // height: the example is put back where it was in the window, or it would jump away from the eye.
  // It is held there for as long as the room opens or closes, frame by frame, and let go if the reader scrolls.
  const keptTop = React.useRef(null);
  const keepFrame = React.useRef(0);
  const keepTop = () => {
    if (keptTop.current === null || !exampleBox.current) return;
    const off = exampleBox.current.getBoundingClientRect().top - keptTop.current;
    if (off) window.scrollBy(0, off);
  };
  const letGo = () => {
    keptTop.current = null;
    cancelAnimationFrame(keepFrame.current);
    window.removeEventListener('wheel', letGo);
    window.removeEventListener('touchmove', letGo);
  };
  React.useEffect(() => letGo, []); // eslint-disable-line react-hooks/exhaustive-deps
  const toggleBeside = (open) => {
    letGo();
    keptTop.current = exampleBox.current ? exampleBox.current.getBoundingClientRect().top : null;
    const until = performance.now() + (besideSlides() ? BESIDE_MS + 200 : 0);
    const frame = () => {
      keepTop();
      if (performance.now() < until) keepFrame.current = requestAnimationFrame(frame);
      else letGo();
    };
    window.addEventListener('wheel', letGo, { passive: true });
    window.addEventListener('touchmove', letGo, { passive: true });
    keepFrame.current = requestAnimationFrame(frame);
    codeBeside.set(open ? besideId.current : null);
  };
  React.useLayoutEffect(keepTop, [besideOpen, besideLeaving]); // eslint-disable-line react-hooks/exhaustive-deps
  // Focus goes back to the button as the panel starts to leave: nothing in a leaving panel can hold it.
  const closeBeside = () => {
    const inside = document.activeElement && document.activeElement.closest('.dx-code-beside');
    toggleBeside(false);
    const back = exampleBox.current && exampleBox.current.querySelector('.dx-example-beside');
    if (inside && back) back.focus({ preventScroll: true });
  };
  const copiedTimer = React.useRef(null);
  React.useEffect(() => () => clearTimeout(copiedTimer.current), []);

  // Re-compile 300 ms after the last keystroke.
  React.useEffect(() => {
    if (code === original && run === 0) return undefined;
    const timer = setTimeout(() => { setResult(compile(code, owner)); setRun((n) => n + 1); }, 300);
    return () => clearTimeout(timer);
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps

  const copy = () => {
    const done = () => {
      setCopied(true);
      clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopied(false), 1500);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(inNative ? nativeCode : inRespawn ? respawnCode : code).then(done).catch(() => {});
  };

  if (mode === 'static') {
    return <div className="dx-example" data-mode="static"><CodeEditor value={ original } readOnly label="Code" lang={ lang } /></div>;
  }

  const { Component, error } = result;
  const inReact = error ? <ExampleError message={ error } /> : (
    <ErrorBoundary key={ run }>{ Component && <Component /> }</ErrorBoundary>
  );
  const preview = inNative ? (
    <div className="dx-example-preview" data-preview={ owner } data-language="native">
      { nativeOriginal ? <NativePreview code={ nativeCode } standIn={ inReact } /> : <NativeNotYet { ...native } /> }
    </div>
  ) : inRespawn ? (
    <div className="dx-example-preview" data-preview={ owner } data-language="respawn">
      { respawnError && <ExampleError message={ respawnError } /> }
      <RespawnPreview code={ respawnCode } onError={ setRespawnError } />
    </div>
  ) : (
    <div className="dx-example-preview" data-preview={ owner } data-language="react">
      { inReact }
    </div>
  );
  const shown = inNative ? nativeCode : inRespawn ? respawnCode : code;
  const shownOriginal = inNative ? nativeOriginal : inRespawn ? respawnOriginal : original;
  const setShown = inNative ? setNativeCode : inRespawn ? setRespawnCode : setCode;
  // In React Native with no React Native code yet, there is no code to show or copy.
  const hasCode = !inNative || !!nativeOriginal;

  const inWhich = inNative ? ' (React Native)' : inRespawn ? ' (Respawn)' : '';
  const codeLabel = `${index !== undefined ? `${owner} example ${index + 1} code` : 'Example code'}${inWhich}`;

  if (isolated) return <div className="dx-example" data-isolated="true">{ preview }</div>;

  return (
    <div className="dx-example" data-mode={ mode } ref={ exampleBox } data-code-beside={ besideOpen || undefined }>
      { preview }
      { mode === 'live' && (
        <div className="dx-example-bar">
          { /* Every action, always shown, an icon each with its name in a tooltip, at the right. The language (React,
              React Native, Respawn) is the page's choice, in the bar under the header (PageBar), not each example's. */ }
          { !paged && (respawnOriginal || native) && (
            <SegmentedControl
              size="small"
              label="Code in"
              className="dx-example-language"
              value={ language === 'respawn' && !respawnOriginal ? 'react' : language }
              onChange={ codeLanguage.set }
              options={ [
                { value: 'react', label: 'React' },
                ...(native ? [{ value: 'native', label: 'React Native' }] : []),
                ...(respawnOriginal ? [{ value: 'respawn', label: 'Respawn' }] : []),
              ] }
            />
          ) }
          { hasCode && shown !== shownOriginal && <Tag tone="accent">edited</Tag> }
          { hasCode && (
            <>
              <Tooltip content={ showCode ? t('Hide Code') : t('Show Code') } placement="top">
                <Button className="dx-example-show" data-on={ showCode || undefined } type="ghost" size="small" icon="terminal" aria-label={ showCode ? t('Hide Code') : t('Show Code') } aria-expanded={ showCode } onClick={ () => setShowCode((s) => !s) } />
              </Tooltip>
              <Tooltip content={ besideOpen ? t('Close Code Beside') : t('Code Beside') } placement="top">
                { /* NURVUS's own animated sidebar icon (NavToggle): its pane fills while the panel is open. */ }
                <NavToggle className="dx-example-beside" variant="sidebar" open={ besideOpen } aria-label={ besideOpen ? t('Close Code Beside') : t('Code Beside') } onClick={ () => (besideOpen ? closeBeside() : toggleBeside(true)) } />
              </Tooltip>
              <Tooltip content={ copied ? t('Copied') : t('Copy Code') } placement="top">
                <Button className="dx-example-copy" data-done={ copied || undefined } type="ghost" size="small" icon={ copied ? 'check' : 'copy' } aria-label={ copied ? t('Copied') : t('Copy Code') } onClick={ copy } />
              </Tooltip>
              { /* Always in the bar, so it is found before it is needed and the bar doesn't move when it is; off until the code is edited. */ }
              <Tooltip content={ t('Reset Code') } placement="top">
                <Button className="dx-example-reset" type="ghost" size="small" icon="rotate-ccw" aria-label={ t('Reset Code') } disabled={ shown === shownOriginal } data-turn={ turned || undefined } onAnimationEnd={ () => setTurned(false) } onClick={ () => { setTurned(true); setShown(shownOriginal); } } />
              </Tooltip>
            </>
          ) }
          { index !== undefined && (
            <Tooltip content={ t('Open isolated') } placement="top">
              <Button className="dx-example-isolate" type="ghost" size="small" icon="maximize" aria-label={ t('Open isolated') } href={ href(sectionOf(owner), owner, 'example', String(index)) } />
            </Tooltip>
          ) }
        </div>
      ) }
      { /* The code's first lines under the bar, fading out, until it is asked for: what the example is made of, at a glance. */ }
      { mode === 'live' && !showCode && hasCode && (
        <div className="dx-example-peek">
          <CodePeek code={ shown } />
          <Button className="dx-example-view" type="secondary" size="small" onClick={ () => setShowCode(true) } aria-expanded={ false }>{ t('View Code') }</Button>
        </div>
      ) }
      { mode === 'live' && showCode && hasCode && (
        <CodeEditor
          key={ inNative ? 'native' : inRespawn ? 'respawn' : 'react' }
          value={ shown }
          onChange={ setShown }
          label={ codeLabel }
        />
      ) }
      { mode === 'live' && (besideOpen || besideLeaving) && hasCode && (
        <CodeBeside
          title={ `${owner ? `${owner} ` : ''}Code${inWhich}` }
          edited={ shown !== shownOriginal }
          copied={ copied }
          leaving={ besideLeaving }
          swapped={ besideSwapped }
          onGone={ () => setBesideLeaving(false) }
          onCopy={ copy }
          onReset={ () => setShown(shownOriginal) }
          onClose={ closeBeside }
        >
          <CodeEditor
            key={ inNative ? 'native' : inRespawn ? 'respawn' : 'react' }
            value={ shown }
            onChange={ setShown }
            label={ `${codeLabel}, beside the page` }
          />
        </CodeBeside>
      ) }
    </div>
  );
}
