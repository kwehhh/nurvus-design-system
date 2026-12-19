import React from 'react';
import { Button, SegmentedControl, Tag } from '@nurvus/ui';
import CodeEditor from './CodeEditor';
import { compileExample } from './compile';
import { runRespawn, codeLanguage } from './runRespawn';
import NativePreview, { NativeNotYet } from './NativePreview';
import { href } from '../router';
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
  // page jumps on every switch to Respawn (18 Dec 2026, John: "when I switch from React to Respawn the page flickers").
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

/**
 * One example: the live preview, then its code in an editor. Edits re-render
 * the preview (after a short pause); a broken edit shows the error instead.
 * Toolbar: show / hide code, copy, reset, open isolated.
 *
 * The code starts hidden (John, 13 Dec 2026, round 18: "can we make the code
 * block hidden by default"), so a component page shows components, not code;
 * Show Code opens it and Copy Code copies it either way. `codeOpen` starts it
 * shown, for the guides, where the code is the lesson (React, Typography,
 * Applying a Theme, the front page's Try It).
 *
 * `respawn`: the same example as Respawn code (made from the React code by tools/respawn-code.mjs, or written by
 * hand for one that keeps state). With it, a React | Respawn switch leads the bar (18 Dec 2026, John: "on the
 * component examples.. we need a React / React Native / Respawn tabs"): it picks the code shown, copied and run
 * in the preview, for every example on the page at once. Each language keeps its own edits and Reset.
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
  const [copied, setCopied] = React.useState(false);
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
      { nativeOriginal ? <NativePreview code={ nativeCode } standIn={ inReact } /> : <NativeNotYet notYet={ native.notYet } /> }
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

  if (isolated) return <div className="dx-example" data-isolated="true">{ preview }</div>;

  return (
    <div className="dx-example" data-mode={ mode }>
      { preview }
      { mode === 'live' && (
        <div className="dx-example-bar">
          { (respawnOriginal || native) && (
            <SegmentedControl
              size="small"
              label="Code in"
              className="dx-example-language"
              value={ (language === 'native' && !native) || (language === 'respawn' && !respawnOriginal) ? 'react' : language }
              onChange={ codeLanguage.set }
              options={ [
                { value: 'react', label: 'React' },
                ...(native ? [{ value: 'native', label: 'React Native' }] : []),
                ...(respawnOriginal ? [{ value: 'respawn', label: 'Respawn' }] : []),
              ] }
            />
          ) }
          { hasCode && (
            <>
              <Button type="secondary" size="mini" onClick={ () => setShowCode((s) => !s) } aria-expanded={ showCode }>
                { showCode ? 'Hide Code' : 'Show Code' }
              </Button>
              <Button type="secondary" size="mini" onClick={ copy }>{ copied ? 'Copied' : 'Copy Code' }</Button>
            </>
          ) }
          { hasCode && shown !== shownOriginal && (
            <>
              <Button type="secondary" size="mini" onClick={ () => setShown(shownOriginal) }>Reset</Button>
              <Tag tone="accent">edited</Tag>
            </>
          ) }
          { index !== undefined && (
            <a className="dx-example-isolate" href={ href(sectionOf(owner), owner, 'example', String(index)) }>Open isolated</a>
          ) }
        </div>
      ) }
      { mode === 'live' && showCode && hasCode && (
        <CodeEditor
          key={ inNative ? 'native' : inRespawn ? 'respawn' : 'react' }
          value={ shown }
          onChange={ setShown }
          label={ `${index !== undefined ? `${owner} example ${index + 1} code` : 'Example code'}${inNative ? ' (React Native)' : inRespawn ? ' (Respawn)' : ''}` }
        />
      ) }
    </div>
  );
}
