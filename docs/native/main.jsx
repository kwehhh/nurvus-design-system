// The React Native preview: draws one example's React Native code with @nurvus/native (react-native-web, React 19).
// The docs page around it (NativePreview.jsx) sends the code and the theme; this page sends back its height, so the
// frame takes the room of what it draws. Edits in the docs' code editor arrive here and draw again. It also says when
// something is open over the screen (a Select's list, a tip: React Native draws each in a Modal), so the docs page shows
// the room it keeps under the example, and closes it when the docs page asks (a press outside the frame).
import React from 'react';
import { createRoot } from 'react-dom/client';
import * as ReactNative from 'react-native';
import { View } from 'react-native';
import { transform } from 'sucrase';
import * as Native from '@nurvus/native';
// The docs' own type files (docs/src/main.jsx).
import '@fontsource-variable/inter/wght.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';

const IMPORT_RE = /^import\s[\s\S]*?from\s+['"][^'"]+['"];?[ \t]*$/gm;
const MODULES = { react: { default: React, ...React }, 'react-native': ReactNative, '@nurvus/native': Native };
const nativeNames = Object.keys(Native).filter((k) => /^[A-Z]/.test(k));

/** The example as a component: its imports work, every @nurvus/native part is in scope, the last top-level JSX draws. */
function compile(code) {
  const imports = (code.match(IMPORT_RE) || []).join('\n');
  const body = code.replace(IMPORT_RE, '').trim();
  const lines = body.split('\n');
  let start = -1;
  lines.forEach((line, i) => { if (/^<[A-Za-z>]/.test(line)) start = i; });
  if (start < 0) throw new Error('The example has to end with JSX to render, e.g. <Button>Hi</Button>.');
  const declared = new Set([...code.matchAll(/\b(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]));
  for (const m of code.matchAll(/^import\s+\{([^}]*)\}\s+from/gm)) m[1].split(',').map((s) => s.trim().split(/\s+as\s+/).pop()).filter(Boolean).forEach((n) => declared.add(n));
  const source = `${imports}
const { ${nativeNames.filter((n) => !declared.has(n)).join(', ')} } = __native;
export default function Example() {
${lines.slice(0, start).join('\n')}
return (
${lines.slice(start).join('\n').replace(/;\s*$/, '')}
);
}`;
  const { code: compiled } = transform(source, { transforms: ['jsx', 'imports'], production: true });
  const exports = {};
  const require = (spec) => {
    if (MODULES[spec]) return { __esModule: true, ...MODULES[spec] };
    throw new Error(`Can't import "${spec}" here.`);
  };
  // eslint-disable-next-line no-new-func
  new Function('require', 'exports', 'React', '__native', compiled)(require, exports, React, Native);
  return exports.default;
}

class Boundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    return this.state.error ? <Failure message={ this.state.error.message } /> : this.props.children;
  }
}

// A <pre>: probeNative tells the preview's own failure from a part that is an alert (a danger Callout) by it.
function Failure({ message }) {
  return <pre role="alert" style={ { margin: 0, color: '#C42B3B', font: '13px/20px ui-monospace, Menlo, monospace', whiteSpace: 'pre-wrap' } }>{ message }</pre>;
}

function Preview() {
  const [state, setState] = React.useState({ code: null, theme: 'apollo-white', run: 0 });
  React.useEffect(() => {
    const onMessage = (event) => {
      if (event.source !== window.parent || event.origin !== window.location.origin) return;
      const { type, code, theme } = event.data || {};
      // As Escape: react-native-web's Modal asks its owner to close on it.
      if (type === 'nurvus-native-close') document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape' }));
      if (type !== 'nurvus-native') return;
      setState((s) => ({ code: code ?? s.code, theme: theme ?? s.theme, run: code !== undefined && code !== s.code ? s.run + 1 : s.run }));
    };
    window.addEventListener('message', onMessage);
    window.parent.postMessage({ type: 'nurvus-native-ready' }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const result = React.useMemo(() => {
    if (state.code === null) return null;
    try {
      return { Component: React.memo(compile(state.code)) };
    } catch (error) {
      return { error: error.message };
    }
  }, [state.code]);

  // The frame's light or dark is the theme's, as the page around it: else a browser paints the frame opaque.
  React.useEffect(() => {
    document.documentElement.style.colorScheme = (Native.themes[state.theme] || Native.themes['apollo-white']).mode;
  }, [state.theme]);

  if (!result) return null;
  return (
    <Native.NurvusProvider theme={ state.theme }>
      { /* The web page's flow: each part as wide as it is, as a button or a badge is on the web. */ }
      <View style={ { alignItems: 'flex-start' } }>
        { result.error ? <Failure message={ result.error } /> : <Boundary key={ state.run }><result.Component /></Boundary> }
      </View>
    </Native.NurvusProvider>
  );
}

const app = document.getElementById('app');
createRoot(app).render(<Preview />);
// The frame is as tall as what it draws. `drawn`: it has drawn the code (or its error), not the empty page it starts as
// (the first size, 0, comes before the code does): the docs page keeps the React example in its place until then.
new ResizeObserver(() => {
  window.parent.postMessage({ type: 'nurvus-native-size', height: Math.ceil(app.getBoundingClientRect().height), drawn: app.childElementCount > 0 }, window.location.origin);
}).observe(app);
// Something open over the screen: react-native-web draws a Modal into <body>, beside the app.
let open = false;
new MutationObserver(() => {
  const now = !!document.body.querySelector('[aria-modal="true"]');
  if (now !== open) { open = now; window.parent.postMessage({ type: 'nurvus-native-open', open }, window.location.origin); }
}).observe(document.body, { childList: true, subtree: true });
