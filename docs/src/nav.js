import { themes } from '@nurvus/ui';
import { t } from './i18n';
import { components } from 'virtual:nurvus-docs';
import { href } from './router';
import { componentHref } from './framework';

/**
 * The parts that open over the page: overlay components are easier to find as one group. Components all the same, at
 * the same addresses (#/Components/<Name>), listed in a group of their own at the end of Components, and on its index
 * page. Not Menu or Sidebar: they sit in the page. The name as Mantine and Chakra UI call theirs.
 */
export const OVERLAYS = ['Dropdown', 'FullPageModal', 'ImageViewer', 'Modal', 'Sheet', 'ToastHost', 'Tooltip'];
export const isOverlay = (name) => OVERLAYS.includes(name);

/**
 * The sidebar. People using the library first (Get started, Foundations,
 * Themes, Components, Visualizations (the charts), then Patterns: how components are put together and
 * what their words say); people building it last (Contributing). A section
 * without an href is a plain heading. `divider` draws a hairline above an item.
 * Components are listed once; each links to its React or Respawn page,
 * whichever the reader last chose (`framework`). An item with `items` is a
 * group inside its section (Components › Overlays), opening and closing as
 * a section does.
 */
function sections(framework) {
  return [
    {
      id: 'get-started',
      name: 'Get Started',
      href: href(),
      items: [
        { name: 'React', href: href('Guides', 'React'), hint: 'Install, render, state, themes, TypeScript' },
        { name: 'Respawn', href: href('Respawn'), hint: 'Every component as plain DOM, no React' },
        { name: 'React Native', href: href('Guides', 'React Native'), hint: 'iPhone and Android: @nurvus/native, the same parts and props' },
        // The two ways in first, then what NURVUS works with and what it weighs, under a hairline: "Supported
        // Libraries" right over React and Respawn reads as confusing.
        { name: 'Compatibility', href: href('Guides', 'Compatibility'), hint: 'Frameworks, browsers, bundlers, server rendering', divider: true },
        { name: 'Bundle Size', href: href('Guides', 'Bundle size'), hint: 'À la carte: your app downloads only the parts it imports' },
        { name: 'AI Agents (MCP)', href: href('Guides', 'AI agents'), hint: 'The design system for Claude Code, Cursor, VS Code: @nurvus/mcp', divider: true },
        { name: 'Changelog', href: href('Changelog'), hint: 'What changed in each release, newest first' },
      ],
    },
    {
      id: 'foundations',
      name: 'Foundations',
      items: [
        { name: 'Brand', href: href('Foundations', 'Brand'), hint: 'The logo, its files and letters, and how it moves' },
        { name: 'Spacing', href: href('Foundations', 'Spacing'), hint: 'An 8px grid with 4px half steps' },
        { name: 'Spacing and Sizes', href: href('Foundations', 'Spacing and sizes'), hint: 'Every component part\'s height, padding, gap and corners, measured' },
        { name: 'Corners', href: href('Foundations', 'Corners'), hint: 'Rounded corners: the scale, how they grow with size, nested corners (outer less the gap)' },
        { name: 'Typography', href: href('Foundations', 'Typography'), hint: 'Inter, the type scale, Text and Title; text under 14 and the two small roles, hint and eyebrow' },
        { name: 'Proportion', href: href('Foundations', 'Proportion'), hint: 'The golden ratio, heights from a line, the 8px grid\'s own ratios' },
        { name: 'Card Grid', href: href('Foundations', 'Card grid'), hint: 'A grid of cards from its width alone: columns, card widths, a cap, two small columns on a phone, cards of different heights' },
        { name: 'Icons', href: href('Foundations', 'Icons'), hint: 'The NURVUS icon set, sized in em' },
        { name: 'Motion', href: href('Foundations', 'Motion'), hint: 'Animation: how each part comes and goes, its time and curve, and what less motion does' },
        { name: 'Animated Type', href: href('Foundations', 'Animated type'), hint: 'Variable weight, letter by letter, shine, neon' },
        // Local dev server only (demo.js): never on the live site.
      ],
    },
    {
      id: 'patterns',
      name: 'Patterns',
      items: [
        { name: 'Writing', href: href('Patterns', 'Writing'), hint: 'Word choices: Title Case, no three dots on a label, Remove not Delete, confirms, messages' },
        { name: 'Actions', href: href('Patterns', 'Actions'), hint: 'Where buttons go: Cancel then Save, removes, confirms, a sheet\u2019s pinned foot, what phone apps do' },
        // The page skeleton, at once, at least 400 ms, a 300 ms fade.
        { name: 'Loading', href: href('Patterns', 'Loading'), hint: 'A page skeleton at once, kept 400 ms, then the page fades in; or a big Loader' },
        { name: 'Add Slot', href: href('Patterns', 'Add slot'), hint: 'A dashed + the size of a thumbnail, right after the pictures it adds to' },
        { name: 'Picking Several from a List', href: href('Patterns', 'Picking several from a list'), hint: 'A search, a row with a tick box for each thing, one action that says what it will do' },
        { name: 'Press and Hold', href: href('Patterns', 'Press and hold'), hint: 'A second action on the same button, held 1 s: a ring fills round it; never the only way' },
        { name: 'Copy Field', href: href('Patterns', 'Copy field'), hint: 'A link or code to take away: read-only, the copy button inside the field, Copied for 1.5 s' },
        { name: 'Expand from Origin', href: href('Patterns', 'Expand from origin'), hint: 'A panel grows out of the card that was pressed and shrinks back into it' },
        { name: 'Float Up', href: href('Patterns', 'Float up'), hint: 'Content rises 28px into place as it fades in, once: sections scrolled to, a tab’s content' },
        { name: 'Grow from the Button', href: href('Patterns', 'Grow from the button'), hint: 'A menu or popover grows from 65% out of its button and shrinks back; not a Tooltip' },
        { name: 'Choose a Theme', href: href('Patterns', 'Choose a theme'), hint: 'Each theme drawn in its own colors, Surprise me, and what happens' },
        { name: 'Account Panel', href: href('Patterns', 'Account panel'), hint: 'Who, what they use, how it looks, what’s coming, then the ways out' },
        { name: 'Sign In', href: href('Patterns', 'Sign in'), hint: 'A bar lined up with one card; every alert in one place above Email; one button. Or a sign-in link first (FieldRun)' },
        { name: 'Shot List', href: href('Patterns', 'Shot list'), hint: 'FieldRun’s capture screen: shots, uploads, retakes, review and send' },
        { name: 'Reports Page', href: href('Patterns', 'Reports page'), hint: 'A whole page of NURVUS parts: side menu, tools, figures, charts, a to-do list' },
      ],
    },
    {
      id: 'themes',
      name: 'Themes',
      href: href('Themes'),
      items: [
        { name: 'Applying a Theme', href: href('Themes', 'Applying a theme'), hint: 'Default, switching, loading, nesting' },
        { name: 'Theme Studio', href: href('Themes', 'Theme Studio'), hint: 'Make a theme from your brand colors' },
        { name: 'Color Contrast', href: href('Themes', 'Color contrast'), hint: 'Test a color as text, a graphic, a control and an input; the four banners' },
        { name: 'Accessibility Report', href: href('Themes', 'Accessibility report'), hint: 'Every contrast pair, every theme' },
        ...themes.map((t, i) => ({ name: t.name, href: href('Themes', t.name), hint: t.keywords, divider: i === 0 })),
      ],
    },
    {
      id: 'components',
      name: 'Components',
      href: href('Components'),
      items: [
        ...components.filter((c) => c.category !== 'Visualizations' && !isOverlay(c.name)).map((c) => ({ name: c.name, href: componentHref(c.name, framework), hint: c.description, keywords: c.keywords })),
        {
          id: 'components-overlays',
          name: 'Overlays',
          hint: 'What opens over the page: Modal, Sheet, FullPageModal, ImageViewer, Dropdown, Tooltip, ToastHost',
          items: components.filter((c) => isOverlay(c.name)).map((c) => ({ name: c.name, href: componentHref(c.name, framework), hint: c.description, keywords: c.keywords })),
        },
      ],
    },
    // The charts, components all the same (React and Respawn), in their own section and address: easier to follow.
    {
      id: 'visualizations',
      name: 'Visualizations',
      href: href('Visualizations'),
      items: components.filter((c) => c.category === 'Visualizations').map((c) => ({ name: c.name, href: componentHref(c.name, framework), hint: c.description, keywords: c.keywords })),
    },
    {
      id: 'contributing',
      name: 'Contributing',
      items: [{ name: 'Add a Component', href: href('Contributing', 'Add a component'), hint: 'For people building the library' }],
    },
  ];
}

/**
 * A name in the language in use (i18n/words.json). A translated page keeps its English name as another name it is
 * known by, so the search and the menu's filter still find "Typography" while the site is in Japanese. Component and
 * theme names have no entry there: they are what is typed in code, the same in every language.
 */
const named = (item) => {
  const name = t(item.name);
  return {
    ...item,
    name,
    ...(name !== item.name && item.href ? { keywords: [...(item.keywords || []), item.name.toLowerCase()] } : null),
    ...(item.items ? { items: item.items.map(named) } : null),
  };
};

export function navSections(framework = 'react') {
  return sections(framework).map(named);
}
