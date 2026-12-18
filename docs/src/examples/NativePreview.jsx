import React from 'react';

/** The docs' theme: the data-theme on <html> (ThemeSwitcher sets it), Apollo White without one, as the CSS's :root. */
const currentTheme = () => document.documentElement.getAttribute('data-theme') || 'apollo-white';

/**
 * An example drawn in React Native: @nurvus/native through react-native-web, in a frame of its own (docs/native/, its
 * own React 19, as an app runs it; this page keeps React 16). The frame gets the code and the theme, and follows both:
 * an edit in the code editor, or another theme picked, draws it again. It is as tall as what it draws.
 */
export default function NativePreview({ code }) {
  const frame = React.useRef(null);
  const [ready, setReady] = React.useState(false);
  const [height, setHeight] = React.useState(0);
  const [theme, setTheme] = React.useState(currentTheme);

  React.useEffect(() => {
    const watch = new MutationObserver(() => setTheme(currentTheme()));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => watch.disconnect();
  }, []);

  React.useEffect(() => {
    const onMessage = (event) => {
      if (!frame.current || event.source !== frame.current.contentWindow || event.origin !== window.location.origin) return;
      const { type, height: h } = event.data || {};
      if (type === 'nurvus-native-ready') setReady(true);
      if (type === 'nurvus-native-size') setHeight(h);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  React.useEffect(() => {
    if (ready) frame.current.contentWindow.postMessage({ type: 'nurvus-native', code, theme }, window.location.origin);
  }, [ready, code, theme]);

  return (
    <iframe
      ref={ frame }
      className="dx-native-frame"
      title="The example in React Native"
      src="native/index.html"
      style={ { height } }
    />
  );
}

/** What an example uses that @nurvus/native doesn't have yet, said instead of drawing something else. */
export function NativeNotYet({ notYet }) {
  return (
    <p className="dx-native-not-yet">
      Not in React Native yet: this example uses { notYet.map((what, i) => <React.Fragment key={ what }>{ i ? ', ' : '' }<code>{ what }</code></React.Fragment>) }.
    </p>
  );
}
