#!/usr/bin/env node
/**
 * The props check (plan-nurvus-native, "drift checks" 1): each @nurvus/native part has its React twin's props, by
 * name, with the same values, defaults and required-ness, read from both sources by react-docgen (as the docs' props
 * tables are). A prop that only makes sense on one side is listed below with its reason; anything else that differs
 * fails, so a prop added to a React part is added to its native twin, or listed here on purpose.
 *
 *   node native/test/props.mjs        (from the repo root, or `npm test` in native/)
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
// react-docgen is the design system's own (the docs use it), from the repo root's node_modules.
const { parse, makeFsImporter } = createRequire(path.join(root, 'package.json'))('react-docgen');

/** Props that are the web's alone or the phone's alone, and why; `typeDiffers`: a prop both have whose type can't be the same, and why. */
const PARTS = {
  Text: {
    webOnly: {
      as: 'the element to render: a phone has no elements; a heading is role="heading" with aria-level there',
    },
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Button: {
    webOnly: {
      htmlType: "a form's button type: a phone has no forms (onPress does the work)",
      href: 'a link drawn as a button: on a phone, onPress opens it (Linking)',
      target: 'with href only',
      rel: 'with href only',
    },
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  // The parts FieldRun has under the same names: joined Buttons.
  ButtonGroup: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  PageHeader: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Calendar: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Anchor: {
    webOnly: {
      id: "the prefix of the ids inside (its title's): a phone's screen reader needs none, the list is named by its title",
      offset: 'how far under the top a section counts as in view, for the scroll-spy: a phone has no page to watch; the app says which section is in view (current)',
      scrollRoot: 'the element whose scrolling it follows: a phone has none; the app says which section is in view (current)',
      updateHash: "the section's #id in the address bar: a phone has none",
      fade: 'deprecated on the web and ignored there: never added here',
    },
    nativeOnly: { style: 'React Native styles, where the web has className' },
    typeDiffers: { onNavigate: "its second argument, the event: a press (GestureResponderEvent) on a phone, the link's click on the web; the first, the href, is the same" },
  },
  Tooltip: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Heatmap: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Table: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Timeline: {
    webOnly: {},
    nativeOnly: {
      style: 'React Native styles, where the web has className',
      onNavigate: "a press on a title that has an href, or on the link to the whole list: an app goes to its own screen there (the web's router takes the link's click itself)",
    },
  },
  Badge: {
    webOnly: { animate: 'the digits roll with CSS; a React Native count is to come (motion.json rollingNumber holds its numbers). Until then a new number is simply there' },
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Tag: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Avatar: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Progress: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Checkbox: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
    typeDiffers: { onChange: "its second argument, the event: a press (GestureResponderEvent) on a phone, the <input>'s change on the web; the first, the new value, is the same" },
  },
  // The web's is drawn and built as its Checkbox is; a phone keeps the device's own switch.
  Switch: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
    typeDiffers: { onChange: "the web's has a second argument, the <input>'s change event; the device's switch gives the new value alone; the first, the new value, is the same" },
  },
  Panel: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
    typeDiffers: { onPress: 'the event it gets: a press (GestureResponderEvent) on a phone, the button\'s click on the web' },
  },
  ImageFallback: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  ThemeSwatch: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  ThemeToggle: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  ColorSwatch: {
    webOnly: {
      custom: "the + opens the browser's color chooser; a phone has none of its own. A chooser for the phone kit is to come; until then an app shows the remembered colors (recent)",
      customLabel: 'the name of the +, which the phone kit does not draw yet',
      onCustom: 'called by the +, which the phone kit does not draw yet',
    },
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  CardStrip: {
    webOnly: {
      previousLabel: "the name of the arrow that slides back, for a mouse: a phone's row slides under a finger and has no arrows",
      nextLabel: 'the name of the arrow that slides on, for a mouse: a phone has no arrows',
    },
    nativeOnly: {
      removeLabel: "the name of the action a screen reader offers on a card (accessibilityActions): the web's way to onRemove is the Delete key, which needs no name",
      style: 'React Native styles, where the web has className',
    },
    typeDiffers: { onOpen: "its second argument, the event: a press (GestureResponderEvent) on a phone, the button's click on the web; the first, the id, is the same" },
  },
  OptionCard: {
    webOnly: { name: "the radio group, by name: a phone has no forms or radio groups; the app holds which card is chosen (checked)" },
    nativeOnly: { style: 'React Native styles, where the web has className' },
    typeDiffers: { onChange: "its second argument, the event: a press (GestureResponderEvent) on a phone, the <input>'s change on the web; the first, the value, is the same" },
  },
  TextField: {
    webOnly: {},
    nativeOnly: { disabled: "the web's is the <input>'s own, passed through; a TextInput has none (it has editable), so the part names it" },
    typeDiffers: {
      style: 'on the wrapper either way: CSS on the web, React Native styles on a phone',
      type: "the web takes any <input> type; a phone has its keyboards: text, password (Show and Hide), email, tel, number, url, search",
    },
  },
  Sheet: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  DownloadCard: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  // The one card for what goes up and what comes down; DownloadCard is it, coming down.
  TransferCard: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Modal: {
    webOnly: {
      openFrom: 'it grows out of the thing pressed with the web\'s animations (src/expandFrom.ts); the frames are plain numbers (expandSteps) for a React Native one to come. Until then it opens its own way',
      openFromAnchors: 'what keeps its place while it grows from openFrom, which is the web\'s alone for now',
    },
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Menu: {
    // The tree kind (kind="tree": rows to pick, like layers) is not in React Native yet: its props are the web's alone.
    webOnly: {
      items: 'kind="tree" only (its rows): the tree is not in React Native yet',
      activePath: 'kind="tree" only (the picked row): the tree is not in React Native yet',
      onClick: 'kind="tree" only (a row picked): the tree is not in React Native yet',
      itemRenderer: 'kind="tree" only (a row drawn): the tree is not in React Native yet',
      maxIndentDepth: 'kind="tree" only (how deep rows indent): the tree is not in React Native yet',
    },
    nativeOnly: { style: 'React Native styles, where the web has className' },
    typeDiffers: {
      kind: "the web's 'nav' | 'actions' | 'tree'; React Native has 'nav' and 'actions' (the tree is not in React Native yet)",
      onNavigate: "its second argument, the event: a press (GestureResponderEvent) on a phone, the link's click on the web; the first, the href, is the same",
    },
  },
  Callout: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  SegmentedControl: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Select: {
    webOnly: { id: "the prefix of the ids that tie the web's button to its list and options (aria-controls, aria-activedescendant): a phone's screen reader needs none" },
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  DateField: {
    webOnly: {},
    nativeOnly: { disabled: "the web's is the <input>'s own, passed through (not in its props table); a phone has no <input>, so the part names it" },
    typeDiffers: {
      onChange: "its second argument, the event: the press on a day (GestureResponderEvent) on a phone, the <input>'s change on the web; the first, the day, is the same",
      style: 'on the wrapper either way: CSS on the web, React Native styles on a phone',
    },
  },
  TimeField: {
    webOnly: {},
    nativeOnly: { disabled: "the web's is the <input>'s own, passed through (not in its props table); a phone has no <input>, so the part names it" },
    typeDiffers: {
      onChange: "its second argument, the event: the press on a time in the list (GestureResponderEvent) on a phone, the <input>'s change on the web; the first, the time, is the same",
      style: 'on the wrapper either way: CSS on the web, React Native styles on a phone',
    },
  },
  ToastHost: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className (and its --toast-bottom: style={ { bottom: 80 } })' },
  },
  Link: {
    webOnly: {},
    nativeOnly: {
      onPress: "a press, before the link opens (event.preventDefault() keeps it from opening): the web's onClick comes with every <a> attribute, which its props table does not list",
      style: 'React Native styles, where the web has className',
    },
  },
  Layout: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Icon: {
    webOnly: {},
    nativeOnly: {
      color: "the line's colour: the web's is currentColor, which a phone doesn't have",
      style: 'React Native styles, where the web has className',
    },
  },
  // NURVUS's first chart in React Native.
  RadarChart: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  // For johnyagiz.dev's English, 日本語 and Türkçe.
  LanguageSwitcher: {
    webOnly: { id: 'names the menu button and its menu for ARIA (aria-controls, aria-labelledby); a phone ties them without ids' },
    nativeOnly: { style: 'React Native styles, where the web has className' },
    typeDiffers: { onChange: "its second argument, the event: a press (GestureResponderEvent) on a phone, the link's click on the web; the first, the language's code, is the same" },
  },
  // With uneven steps, marks and a marked value, for the Spacing Sandbox.
  Slider: {
    webOnly: {},
    nativeOnly: {},
    typeDiffers: {
      onChange: "its second argument, the event: a drag (GestureResponderEvent), a screen reader's swipe (AccessibilityActionEvent) or, through react-native-web, a key on a phone; the <input>'s change on the web; the first, the new value, is the same",
      style: 'on the wrapper either way: CSS on the web, React Native styles on a phone',
    },
  },
  // The small parts FieldRun shares by name.
  Divider: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Kbd: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  Skeleton: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  EmptyState: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
  SummaryRow: {
    webOnly: { onClick: "a click: a phone has presses (onPress)" },
    nativeOnly: {
      onPress: "a press, where the web has onClick; with href it is called before the link opens",
      divided: "the hairline above a row: the web draws it by itself between two rows that touch (CSS); a phone's part can't see the row before it, so the app says so",
      style: 'React Native styles, where the web has className',
    },
  },
  NavToggle: {
    webOnly: {},
    nativeOnly: { style: 'React Native styles, where the web has className' },
  },
};
/** On every web part: the web's own styling hook. */
const WEB_EVERYWHERE = { className: 'a CSS class: a phone has no CSS (style instead)' };

// Follows NURVUS's own imports only (a type alias in icons.ts), never a package's: React Native's source is Flow.
const fsImporter = makeFsImporter();
const importer = (importPath, name, file) => {
  const source = importPath.node?.source?.value;
  return typeof source === 'string' && source.startsWith('.') ? fsImporter(importPath, name, file) : null;
};
const read = (file) => {
  // A part that draws into <body> (the web Sheet) returns ReactDOM.createPortal(element, …), which react-docgen does
  // not take for a component; read it as returning the element, for its props only.
  const source = fs.readFileSync(file, 'utf8').replace(/ReactDOM\.createPortal\((\w+),[^)]*\)/g, '$1');
  const docs = parse(source, { filename: file, importer });
  return docs[0]?.props ?? {};
};
/** A prop's type, the same way for both sides: a union's members sorted, else its name. */
const typeOf = (t) => {
  if (!t) return '?';
  if (t.name === 'union' && t.elements) return t.elements.map((e) => e.value ?? e.name).sort().join(' | ');
  return t.raw ?? t.name;
};
const describe = (p) => ({ type: typeOf(p.tsType), required: !!p.required, default: p.defaultValue?.value ?? null });

const problems = [];
for (const [name, { webOnly, nativeOnly, typeDiffers = {} }] of Object.entries(PARTS)) {
  const web = read(path.join(root, `src/components/${name}/${name}.tsx`));
  const native = read(path.join(root, `native/src/${name}.tsx`));
  const skipWeb = { ...WEB_EVERYWHERE, ...webOnly };
  for (const [prop, p] of Object.entries(web)) {
    if (prop in skipWeb) continue;
    if (!native[prop]) {
      problems.push(`${name}.${prop}: the React ${name} has it, the native one doesn't (add it, or list it in webOnly with why)`);
      continue;
    }
    const [a, b] = [describe(p), describe(native[prop])];
    for (const key of ['type', 'required', 'default']) {
      if (key === 'type' && prop in typeDiffers) continue;
      if (a[key] !== b[key]) problems.push(`${name}.${prop}: ${key} is ${JSON.stringify(a[key])} on the web, ${JSON.stringify(b[key])} native`);
    }
  }
  for (const prop of Object.keys(native)) {
    if (!web[prop] && !(prop in nativeOnly)) problems.push(`${name}.${prop}: only the native ${name} has it (add it to the React one, or list it in nativeOnly with why)`);
  }
  for (const prop of Object.keys(skipWeb)) {
    if (prop in webOnly && !web[prop]) problems.push(`${name}.${prop}: listed as web-only, but the React ${name} has no such prop any more`);
  }
  for (const prop of Object.keys(typeDiffers)) {
    if (!web[prop] || !native[prop]) problems.push(`${name}.${prop}: listed in typeDiffers, but both ${name}s must have it`);
  }
  for (const prop of Object.keys(nativeOnly)) {
    if (!native[prop]) problems.push(`${name}.${prop}: listed as native-only, but the native ${name} has no such prop`);
    else if (web[prop]) problems.push(`${name}.${prop}: listed as native-only, but the React ${name} has it now`);
  }
}

if (problems.length) {
  console.error(`@nurvus/native props differ from @nurvus/ui's:\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`@nurvus/native props match @nurvus/ui's: ${Object.keys(PARTS).join(', ')}.`);
