import React from 'react';
import { reactHref } from '../framework';

/** The docs' theme: the data-theme on <html> (ThemeSwitcher sets it), Apollo White without one, as the CSS's :root. */
const currentTheme = () => document.documentElement.getAttribute('data-theme') || 'apollo-white';

/**
 * An example drawn in React Native: @nurvus/native through react-native-web, in a frame of its own (docs/native/, its
 * own React 19, as an app runs it; this page keeps React 16). The frame gets the code and the theme, and follows both:
 * an edit in the code editor, or another theme picked, draws it again. It takes the room of what it draws.
 *
 * A list that opens (Select, a menu, a tip): React Native draws it over the whole screen, and here the frame is the
 * screen. So the frame is ROOM taller than the example, under it, and that part is cut off and out of reach until the
 * frame says something is open; then it shows over the page below, as a web list does. A frame only as tall as its
 * example gave an opened list no room at all. A press on the page outside closes what is open, as one inside does.
 *
 * `standIn`: what shows until the frame has drawn (the same example in React, which looks the same by design). The
 * frame loads out of sight under it and takes its place once drawn, so switching to React Native neither blanks the
 * example nor jumps the page (either reads as a flicker). A frame that hasn't drawn in 4s shows anyway.
 */
/** Room under an example for what it opens: a list at its tallest (360), its 4 from the button and 8 from the screen's foot, and 12 to spare. */
const ROOM = 384;

export default function NativePreview({ code, standIn = null }) {
  const frame = React.useRef(null);
  const [ready, setReady] = React.useState(false);
  const [height, setHeight] = React.useState(0);
  const [drawn, setDrawn] = React.useState(false);
  const [open, setOpen] = React.useState(false);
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
      if (type === 'nurvus-native-open') setOpen(!!event.data.open);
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

  // Open: a press anywhere else on this page closes it (the frame hears only its own presses), and it is brought into view.
  React.useEffect(() => {
    if (!open) return undefined;
    const el = frame.current;
    const close = (event) => { if (event.target !== el) el.contentWindow.postMessage({ type: 'nurvus-native-close' }, window.location.origin); };
    document.addEventListener('pointerdown', close, true);
    el.scrollIntoView({ block: 'nearest' });
    return () => document.removeEventListener('pointerdown', close, true);
  }, [open]);

  return (
    <>
      { drawn ? null : standIn }
      <div className="dx-native-slot" data-open={ (drawn && open) || undefined } style={ drawn ? { height } : { height: 0, visibility: 'hidden' } }>
        <iframe
          ref={ frame }
          className="dx-native-frame"
          title="The example in React Native"
          src="native/index.html"
          data-drawn={ drawn || undefined }
          style={ { height: drawn ? height + ROOM : 0 } }
        />
      </div>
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
