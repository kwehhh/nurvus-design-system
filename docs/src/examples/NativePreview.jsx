import React from 'react';
import { reactHref } from '../framework';

/** The docs' theme: the data-theme on <html> (ThemeSwitcher sets it), Apollo White without one, as the CSS's :root. */
const currentTheme = () => document.documentElement.getAttribute('data-theme') || 'apollo-white';

/**
 * An example drawn in React Native: @nurvus/native through react-native-web, in a frame of its own (docs/native/, its
 * own React 19, as an app runs it; this page keeps React 16). The frame gets the code and the theme, and follows both:
 * an edit in the code editor, or another theme picked, draws it again. It is as tall as what it draws.
 *
 * `standIn`: what shows until the frame has drawn (the same example in React, which looks the same by design). The
 * frame loads out of sight under it and takes its place once drawn, so switching to React Native neither blanks the
 * example nor jumps the page (18 Dec 2026, John: "the page flickers"). A frame that hasn't drawn in 4s shows anyway.
 */
export default function NativePreview({ code, standIn = null }) {
  const frame = React.useRef(null);
  const [ready, setReady] = React.useState(false);
  const [height, setHeight] = React.useState(0);
  const [drawn, setDrawn] = React.useState(false);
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
      if (type === 'nurvus-native-size' && event.data.drawn) {
        setHeight(h);
        setDrawn(true);
      }
    };
    window.addEventListener('message', onMessage);
    const giveUp = setTimeout(() => setDrawn(true), 4000);
    return () => {
      window.removeEventListener('message', onMessage);
      clearTimeout(giveUp);
    };
  }, []);

  React.useEffect(() => {
    if (ready) frame.current.contentWindow.postMessage({ type: 'nurvus-native', code, theme }, window.location.origin);
  }, [ready, code, theme]);

  return (
    <>
      { drawn ? null : standIn }
      <iframe
        ref={ frame }
        className="dx-native-frame"
        title="The example in React Native"
        src="native/index.html"
        data-drawn={ drawn || undefined }
        style={ drawn ? { height } : { height: 0, visibility: 'hidden' } }
      />
    </>
  );
}

/**
 * What an example uses that @nurvus/native doesn't have yet, said instead of drawing something else; or, for a part it
 * doesn't have at all (`missing`), that, and the parts it has.
 */
export function NativeNotYet({ notYet, missing, has = [] }) {
  if (missing) {
    return (
      <p className="dx-native-not-yet">
        { missing } isn't in React Native yet. <code>@nurvus/native</code> has { has.map((name, i) => <React.Fragment key={ name }>{ i ? (i === has.length - 1 ? ' and ' : ', ') : '' }<a href={ reactHref(name) }>{ name }</a></React.Fragment>) } so far.
      </p>
    );
  }
  return (
    <p className="dx-native-not-yet">
      Not in React Native yet: this example uses { notYet.map((what, i) => <React.Fragment key={ what }>{ i ? ', ' : '' }<code>{ what }</code></React.Fragment>) }.
    </p>
  );
}
