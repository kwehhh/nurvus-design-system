import React from 'react';
import * as UI from '@nurvus/ui';
import * as R from '@nurvus/ui/respawn';
import { components } from 'virtual:nurvus-docs';
import { href } from '../router';
import { FRAMEWORKS, setFramework, useFramework } from '../framework';
import MEASURED from '../components/MeasuredPages';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './SpacingSizes.scss';

// Foundations › Spacing and Sizes. The current spacing and sizes, written down and drawn measured as "On this page" is,
// so the patterns are predictable.
//
// Every number on this page is read from the components as this site draws them: each part below is rendered, unseen,
// by the real component (React, or Respawn when the reader picks it), and measured with getBoundingClientRect and
// getComputedStyle once it has laid itself out, as Anchor's and Sheet's Measured sections are (Measured.jsx). Nothing
// is typed, so the page can't drift from the CSS: change a component's SCSS and its row changes with it. A number off
// its scale is marked, with its reason from OFF_SCALE below; one OFF_SCALE does not list is marked "not listed", and the
// docs gate fails on it, as it does on an entry in OFF_SCALE that no longer matches what is measured (probeDocsHome,
// "spacing and sizes"). Sizes are not changed here: what is off the scale with no reason stays until one is decided.

/** The scales a number is held to. */
export const SPACE = [0, 2, 4, 8, 12, 16, 24, 32, 48, 64];
export const CORNERS = [0, 2, 4, 8, 12];
/** Heights are on the 4px grid; a control's own height is one of Button's. */
export const CONTROL_HEIGHTS = [24, 32, 40, 48, 56];
const GRID = 4;

// --- The parts ---------------------------------------------------------------------------------------------------------

// A part is drawn from a small tree, the same for React and Respawn: h('Button', { size: 'medium' }, 'Save'). A
// capitalised type is the NURVUS component of that name; a lower-case one a plain element.
export const h = (type, props = {}, ...children) => ({ type, props, children: children.flat() });

function toReact(n) {
  if (n == null || typeof n !== 'object') return n;
  const type = /^[a-z]/.test(n.type) ? n.type : UI[n.type];
  return React.createElement(type, n.props, ...n.children.map(toReact));
}

function toRespawn(n) {
  if (n == null) return null;
  if (typeof n !== 'object') return String(n);
  const kids = n.children.map(toRespawn).filter((c) => c != null);
  if (/^[a-z]/.test(n.type)) {
    const el = document.createElement(n.type);
    Object.entries(n.props).forEach(([k, v]) => { if (k === 'className') el.className = v; else el.setAttribute(k, v); });
    el.append(...kids);
    return el;
  }
  const props = { ...n.props };
  if (kids.length) props.children = kids.length === 1 ? kids[0] : kids;
  return R[n.type](props);
}

const none = () => {};
const MENU = [{ title: 'Runs', items: [{ label: 'Today', href: '#ss-today' }, { label: 'This Week', href: '#ss-week' }] }];
const ANCHOR = [{ href: '#ss-changes', label: 'Changes Requested' }, { href: '#ss-approvals', label: 'Approvals' }];
const OPTIONS = [{ value: 'eu-west', label: 'EU West' }, { value: 'us-east', label: 'US East' }];
const ACTIONS = [{ label: 'Duplicate', onSelect: none }, { label: 'Rename', onSelect: none }];
const TABLE = { columns: [{ dataKey: 'run', title: 'Run' }, { dataKey: 'status', title: 'Status' }], data: [{ id: '1', run: 'Pylon sign', status: 'In progress' }, { id: '2', run: 'Banner', status: 'Done' }] };
const code = (text) => <code>{ text }</code>;
// UploadCard's picture: a plain square, so its box is drawn.
const PICTURE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 44'%3E%3Crect width='44' height='44' fill='%23c9b38f'/%3E%3C/svg%3E";

// A part: `id`; `component`, whose part it is; `name`, in the table; `tree`, what draws it (or `in`, another part's id:
// measured in that part's drawing); `pick`, which element in it is the part (a selector; none: the drawing's root);
// `open`, a popup, measured open (its root gets data-open="true", as the component sets it when open); `height`, what
// its height is held to: 'control' or 'grid' (on the 4px grid), 'content' (its content's: shown, not held) or false
// (not shown: a box as tall as whatever is put in it); `gap: false`, nothing laid out with a gap; `between`, the space
// between the first two of a selector (one: two rows) or from the first to the second (two); `from`, what sets it,
// its numbers read from what is measured: v('part:what'), or v(a, b) for a less b.
const button = (size, label) => ({ id: `button-${size}`, component: 'Button', name: `Button, ${label}`, tree: h('Button', { size, type: 'secondary' }, 'Approve'), height: 'control', from: <>{ code('metrics.json') }, Button&apos;s sizes{ size === 'medium' ? '; the default' : '' }</> });
// Round: a pill with words, its sides half its height (metrics.json paddingXRound).
const roundButton = (size, label) => ({ id: `button-round-${size}`, component: 'Button', name: `Button, ${label}, round`, tree: h('Button', { size, type: 'secondary', shape: 'round' }, 'Approve'), height: 'control', from: (v) => <>{ code('shape="round"') }: its sides { v(`button-round-${size}:left`) }, half its height, as its corners are</> });
const field = (size) => ({ id: `text-field-${size}`, component: 'TextField', name: `TextField, ${size}`, tree: h('TextField', { label: 'Name', size }), pick: '.text-field-box', height: 'control', from: size === 'medium' ? <>Button&apos;s heights, so a field and its button line up; the default</> : null });
const avatar = (size) => ({ id: `avatar-${size}`, component: 'Avatar', name: `Avatar, ${size}`, tree: h('Avatar', { name: 'Dana Reyes', size }), height: 'grid', gap: false });
// Slider: the row its thumb moves along, its track and its thumb; small is its default.
const slider = (size) => [
  { id: `slider-${size}`, component: 'Slider', name: `Slider, ${size}`, tree: h('Slider', { label: 'Divider', defaultValue: 50, showValue: true, size }), pick: '.slider-control', height: 'control', gap: false, from: <>A { size } Button&apos;s height, so it lines up with the button beside it{ size === 'small' ? '; the default' : '' }</> },
  { id: `slider-track-${size}`, component: 'Slider', name: `Slider, ${size}, its track`, in: `slider-${size}`, pick: '.slider-track', height: 'grid', gap: false, from: <>A { size } Progress bar&apos;s height; half a thumb in from each end</> },
  { id: `slider-thumb-${size}`, component: 'Slider', name: `Slider, ${size}, its thumb`, in: `slider-${size}`, pick: '.slider-thumb', height: 'grid', gap: false, from: <>Round; at either end its edge lines up with the label</> },
];
const bar = (size, props) => ({ id: `progress-${size}`, component: 'Progress', name: `Progress, ${size}, its bar`, tree: h('Progress', { label: 'Uploading', percent: 40, ...props }), pick: '.progress-track', height: 'grid', gap: false });

export const GROUPS = [
  {
    id: 'controls',
    title: 'Controls',
    parts: [
      button('extra-large', 'extra large'),
      button('large', 'large'),
      button('medium', 'medium'),
      button('small', 'small'),
      button('mini', 'mini'),
      roundButton('extra-large', 'extra large'),
      roundButton('large', 'large'),
      roundButton('medium', 'medium'),
      roundButton('small', 'small'),
      roundButton('mini', 'mini'),
      { id: 'link-button', component: 'LinkButton', name: 'LinkButton', tree: h('LinkButton', { htmlType: 'button', icon: 'add' }, 'New Template'), height: 'control', from: <>A mini Button&apos;s height at least, no padding: its words line up with the text around it</> },
      field('small'),
      field('medium'),
      field('large'),
      { id: 'text-field-round', component: 'TextField', name: 'TextField, round', tree: h('TextField', { label: 'Name', shape: 'round' }), pick: '.text-field-box', height: 'control', from: (v) => <>{ code('shape="round"') }: corners of half its height, and its sides { v('text-field-round:left') }, half its height too, as a round Button&apos;s</> },
      { id: 'text-field-action', component: 'TextField', name: 'TextField, its button', tree: h('TextField', { label: 'Search', action: { icon: 'close', label: 'Clear', onClick: none } }), pick: '.text-field-action', height: 'control', gap: false, from: (v) => <>{ v('text-field-medium:height', 'text-field-action:height') } short of a medium field&apos;s height, in its end</> },
      { id: 'select', component: 'Select', name: 'Select', tree: h('Select', { id: 'ss-select', label: 'Region', options: OPTIONS, value: 'eu-west', onChange: none }), pick: '.select-trigger', height: 'control' },
      { id: 'date-field', component: 'DateField', name: 'DateField', tree: h('DateField', { label: 'Finish by' }), pick: '.text-field-box', height: 'control', from: <>TextField&apos;s box, medium</> },
      { id: 'nav-toggle', component: 'NavToggle', name: 'NavToggle', tree: h('NavToggle', { open: false, label: 'Show sidebar' }), height: 'control', gap: false },
      ...slider('small'),
      ...slider('medium'),
      { id: 'slider-head', component: 'Slider', name: 'Slider, its label and value', in: 'slider-small', pick: '.slider-head', height: 'grid', from: (v) => <>A { v('slider-head:line') } line straight above the row: the row&apos;s own room is the space</> },
      { id: 'checkbox-box', component: 'Checkbox', name: 'Checkbox, the box', tree: h('Checkbox', { label: 'Email me a copy' }), pick: '.checkbox-box', height: 'grid', gap: false, from: <>Centred on its words&apos; 20 line, 2 down</> },
      { id: 'checkbox-box-large', component: 'Checkbox', name: 'Checkbox, the box, large', tree: h('Checkbox', { label: 'Email me a copy', size: 'large' }), pick: '.checkbox-box', height: 'grid', gap: false, from: (v) => <>{ code('size="large"') }: as tall as its { v('checkbox-box-large:line') } line</> },
      { id: 'tag', component: 'Tag', name: 'Tag', tree: h('Tag', {}, 'Live'), height: 'grid', gap: false, from: (v) => <>A { v('tag:edge') } edge, { v('tag:top') } of padding, its { v('tag:line') } line</> },
      { id: 'tag-code', component: 'Tag', name: 'Tag, code', tree: h('Tag', { variant: 'code' }, 'React'), height: 'grid', gap: false, from: (v) => <>{ code('variant="code"') }: no edge, { v('tag-code:top') } of padding, its { v('tag-code:line') } line</> },
      // Large: 28 tall in both looks, so a tag has more room.
      { id: 'tag-large', component: 'Tag', name: 'Tag, large', tree: h('Tag', { size: 'large' }, 'Live'), height: 'grid', gap: false, from: (v) => <>{ code('size="large"') }: a { v('tag-large:edge') } edge, { v('tag-large:top') } of padding, its { v('tag-large:line') } line</> },
      { id: 'tag-code-large', component: 'Tag', name: 'Tag, code, large', tree: h('Tag', { variant: 'code', size: 'large' }, 'React'), height: 'grid', gap: false, from: (v) => <>{ code('size="large"') }: no edge, { v('tag-code-large:top') } of padding, its { v('tag-code-large:line') } line</> },
      { id: 'badge', component: 'Badge', name: 'Badge', tree: h('Badge', { count: 3 }), height: 'grid', gap: false },
      avatar('small'),
      avatar('medium'),
      avatar('large'),
      { id: 'menu-item', component: 'Menu', name: 'Menu, an item', tree: h('Menu', { id: 'ss-menu', sections: MENU, current: '#ss-today' }), pick: '.menu-item', between: ['.menu-item'], height: 'grid', gap: false, from: (v) => <>{ v('menu-item:between') } between items, dead (a click there opens nothing)</> },
      { id: 'menu-item-medium', component: 'Menu', name: 'Menu, an item, medium', tree: h('Menu', { id: 'ss-menu-medium', sections: MENU, current: '#ss-today', size: 'medium' }), pick: '.menu-item', between: ['.menu-item'], height: 'grid', gap: false, from: (v) => <>{ code('size="medium"') }: a medium Button&apos;s height and corners, body words</> },
      { id: 'anchor-row', component: 'Anchor', name: 'Anchor, a row', tree: h('Anchor', { id: 'ss-anchor', items: ANCHOR, current: '#ss-changes', updateHash: false }), pick: '.anchor-link', between: ['.anchor-link'], height: 'grid', gap: false, from: (v) => <>{ v('anchor-row:between') } between rows; see <a href={ href('Components', 'Anchor') }>its Measured section</a></> },
      { id: 'table-cell', component: 'Table', name: 'Table, a cell', tree: h('Table', TABLE), pick: 'tbody td', height: 'grid', gap: false, from: (v) => <>Its { v('table-cell:line') } line centred in a { v('table-cell:height') } row, the { v('table-cell:rule') } rule under it counted inside</> },
    ],
  },
  {
    id: 'boxes',
    title: 'Panels, Rows and Cards',
    parts: [
      { id: 'panel', component: 'Panel', name: 'Panel', tree: h('Panel', { title: 'Deploys', caption: 'Updated 2 minutes ago' }, h('Text', {}, '128 this week')), pick: '.panel-body', cornersOf: ':root', height: false, gap: false, from: <>Its body&apos;s padding, the Panel&apos;s corners</> },
      { id: 'panel-caption', component: 'Panel', name: 'Panel, its caption', in: 'panel', pick: '.panel-caption', height: false, gap: false },
      { id: 'table', component: 'Table', name: 'Table', in: 'table-cell', pick: ':root', height: false, gap: false, from: <>Its frame</> },
      { id: 'summary-row', component: 'SummaryRow', name: 'SummaryRow', tree: h('SummaryRow', { label: 'Paid this month', value: '$1,240.00' }), height: 'grid', from: (v) => <>Its { v('summary-row:line') } line and { v('summary-row:top') } above and below</> },
      { id: 'summary-row-link', component: 'SummaryRow', name: 'SummaryRow, a link', tree: h('SummaryRow', { label: 'In progress', value: '5', href: '#ss-progress' }), height: 'grid', from: (v) => <>{ v('summary-row-link:left') } in at the sides, so its wash has room</> },
      { id: 'option-card', component: 'OptionCard', name: 'OptionCard', tree: h('OptionCard', { name: 'ss-who', value: 'team', icon: 'users', title: 'Someone on my team', description: 'They see it on their Today.' }), height: 'content' },
      { id: 'callout', component: 'Callout', name: 'Callout', tree: h('Callout', { tone: 'info' }, 'Drafts are kept for 14 days.'), height: 'content' },
      { id: 'island', component: 'Island', name: 'Island', tree: h('Island', { label: 'Your decision' }, h('Button', { type: 'primary', size: 'large' }, 'Approve')), height: 'content' },
      { id: 'upload-card', component: 'UploadCard', name: 'UploadCard', tree: h('UploadCard', { name: 'Front door', kind: 'photo', percent: 40, more: 2, thumbnail: PICTURE }), height: 'content' },
      { id: 'upload-card-thumb', component: 'UploadCard', name: 'UploadCard, its picture', in: 'upload-card', pick: '.upload-card-thumb', height: 'grid', gap: false },
      { id: 'empty-state', component: 'EmptyState', name: 'EmptyState', tree: h('EmptyState', { icon: 'briefcase', title: 'No runs yet.' }, 'Send your first run.'), height: false, gap: false },
      { id: 'empty-state-icon', component: 'EmptyState', name: 'EmptyState, its icon', in: 'empty-state', pick: '.empty-state-icon', height: 'grid', gap: false },
      {
        id: 'sheet',
        component: 'Sheet',
        name: 'Sheet, a list of actions (phone)',
        // Sheet renders into <body> as a dialog, so this is its markup for side="bottom" (Sheet.tsx: the handle, a Title of
        // level 2, the body) under a parent saying data-visible and data-variant, styled by Sheet.scss itself (as its
        // Measured section draws it).
        tree: h('div', { 'data-visible': 'true', 'data-variant': 'action', 'data-side': 'bottom' },
          h('div', { className: 'nurvus sheet' }, h('div', { className: 'sheet-handle' }), h('Title', { level: 2, className: 'sheet-title' }, 'Add Approver'), h('div', { className: 'sheet-body' }, h('Button', { type: 'secondary', size: 'large' }, 'Cancel')))),
        pick: '.sheet',
        height: false,
        gap: false,
        from: <>Plus the phone&apos;s inset under its home bar; see <a href={ href('Components', 'Sheet') }>its Measured section</a></>,
      },
      { id: 'sheet-handle', component: 'Sheet', name: 'Sheet, its handle', in: 'sheet', pick: '.sheet-handle', height: 'grid', gap: false, from: (v) => <>{ v('sheet-handle:width') } wide, { v('sheet-handle:below') } to the title</> },
    ],
  },
  {
    id: 'lists',
    title: 'Lists, Popups and Bars',
    parts: [
      { id: 'menu-title', component: 'Menu', name: 'Menu, a section title', in: 'menu-item', pick: '.menu-heading .menu-title', height: 'grid', gap: false, from: <>Its chevron before its words, which start where a linked title&apos;s do</> },
      { id: 'menu-title-medium', component: 'Menu', name: 'Menu, a section title, medium', in: 'menu-item-medium', pick: '.menu-heading .menu-title', height: 'grid', gap: false },
      { id: 'select-list', component: 'Select', name: 'Select, its list', tree: h('Select', { id: 'ss-select-list', label: 'Region', options: OPTIONS, value: 'eu-west', onChange: none }), open: true, pick: '.select-list', height: false, gap: false },
      { id: 'select-option', component: 'Select', name: 'Select, an option', in: 'select-list', pick: '.select-option', height: 'grid', from: (v) => <>{ v('select-option:right') } at the right: room for the check</> },
      { id: 'dropdown-popup', component: 'Dropdown', name: 'Dropdown, its popup', tree: h('Dropdown', { id: 'ss-dropdown', label: 'Actions', items: ACTIONS }), open: true, pick: '.dropdown-popup', height: false, gap: false },
      { id: 'dropdown-item', component: 'Dropdown', name: 'Dropdown, an item', in: 'dropdown-popup', pick: '.menu-item', height: 'grid', gap: false, from: (v) => <>A Menu item, { v('dropdown-item:left') } in at the start</> },
      { id: 'tooltip', component: 'Tooltip', name: 'Tooltip', tree: h('Tooltip', { id: 'ss-tip', content: 'Save' }, h('Button', { size: 'small', type: 'secondary' }, 'Save')), open: true, pick: '.tooltip-bubble', between: ['.nurvus.button', '.tooltip-bubble'], height: 'grid', from: (v) => <>{ v('tooltip:between') } from what it names</> },
      { id: 'toast', component: 'ToastHost', name: 'ToastHost, a toast', tree: h('div', { className: 'nurvus toast', 'data-tone': 'success' }, h('span', { className: 'toast-mark' }, h('Icon', { name: 'check-circle', className: 'toast-icon' })), h('p', { className: 'toast-message' }, 'Saved'), h('button', { type: 'button', className: 'toast-close nurvus', 'aria-label': 'Dismiss' }, h('Icon', { name: 'close' }))), pick: '.toast', height: false },
      { id: 'history-row', component: 'HistoryList', name: 'HistoryList, a row', tree: h('HistoryList', { steps: [{ id: 1, label: 'Hide layer', detail: 'logo' }], index: 1 }), pick: '.history-list-item', height: 'content' },
      { id: 'calendar-day', component: 'Calendar', name: 'Calendar, a day', tree: h('Calendar', { month: '2026-12', today: '2026-12-16' }), pick: '.calendar-day', height: 'grid', gap: false },
      { id: 'calendar-cell', component: 'Calendar', name: 'Calendar, a cell', in: 'calendar-day', pick: '.calendar-cell', height: 'grid' },
      bar('small', { size: 'small' }),
      bar('medium', {}),
      bar('large', { size: 'large' }),
    ],
  },
];

export const PARTS = GROUPS.flatMap((g) => g.parts);

// --- Off the scale, and why --------------------------------------------------------------------------------------------

// Every number off its scale: where, the measures it covers (`at`: part:what → the number; what is height, top, right,
// bottom, left, gap or corners), and why. `kind`: 'kept' (Spacing keeps it, and says why), 'follows' (what the sizes
// around it add up to) or 'open' (no reason written down yet: it stays as it is until one is decided). `refs`: the other
// numbers its reason quotes. `why(v)` quotes them as measured (as listed here before anything is measured, and on the
// server: the MCP). The gate fails on a number off the scale that is not here, and on an entry whose numbers (at and
// refs) no longer match what is measured, so the list stays exact both ways.
const spacingLink = <a href={ href('Foundations', 'Spacing') }>Spacing</a>;
const rules = <>{ spacingLink }, What the Rules Turned Up</>;
export const OFF_SCALE = [
  { id: 'tag', where: 'Tag, above and below, and so its height', at: { 'tag:top': 1, 'tag:bottom': 1, 'tag:height': 22 }, refs: { 'tag:edge': 1, 'tag:line': 18 }, kind: 'follows', why: (v) => <>A { v('tag:edge') } edge, { v('tag:top') } of padding, its { v('tag:line') } line, then { v('tag:bottom') } and { v('tag:edge') }: { v('tag:height') }, Tag&apos;s height.</> },
  { id: 'select-option-ends', where: 'Select option, above and below', at: { 'select-option:top': 6, 'select-option:bottom': 6 }, refs: { 'select-option:line': 20, 'select-option:height': 32 }, kind: 'follows', why: (v) => <>Its { v('select-option:line') } line in a { v('select-option:height') } row, a small Button&apos;s height: the padding is what the height leaves, as { spacingLink } keeps it inside a control.</> },
  { id: 'menu-title-start', where: 'Menu section title, at the start', at: { 'menu-title:left': 30, 'menu-title-medium:left': 30 }, kind: 'follows', why: (v) => <>Its chevron goes before its words, and they start at { v('menu-title:left') }, where a linked title&apos;s do (Menu.scss).</> },
  // A button's corners grow with its height, and corners nest. What neither explains stays open.
  { id: 'button-small-corners', where: 'Button small, corners', at: { 'button-small:corners': 10 }, refs: { 'button-mini:corners': 8, 'button-mini:height': 24, 'button-small:height': 32, 'button-medium:corners': 12, 'button-medium:height': 40 }, kind: 'follows', why: (v) => <>A button&apos;s corners grow with its height, 2 a step: { v('button-mini:corners') } at { v('button-mini:height') }, { v('button-small:corners') } at { v('button-small:height') }, { v('button-medium:corners') } from { v('button-medium:height') } up (about a third of the height, at most { v('button-medium:corners') }).</> },
  { id: 'nav-toggle-corners', where: 'NavToggle, corners', at: { 'nav-toggle:corners': 10 }, refs: { 'nav-toggle:height': 32, 'button-small:height': 32 }, kind: 'follows', why: (v) => <>{ v('nav-toggle:height') } tall, a small Button&apos;s height, so a small Button&apos;s corners.</> },
  { id: 'popup-corners', where: 'Select list and Dropdown popup, corners', at: { 'select-list:corners': 10, 'dropdown-popup:corners': 10 }, refs: { 'select-option:corners': 6, 'dropdown-item:corners': 6, 'select-list:top': 4, 'dropdown-popup:top': 4 }, kind: 'follows', why: (v) => <>Corners nest: its rows&apos; { v('select-option:corners') } and the { v('select-list:top') } it holds them in, so the two curves run side by side.</> },
  // Menu's corners and rows' right, TextField's button, Progress medium. 12 at a row's right is on the scale.
  { id: 'menu-item-corners', where: 'Menu item, corners', at: { 'menu-item:corners': 6 }, refs: { 'dropdown-popup:corners': 10, 'dropdown-popup:top': 4 }, kind: 'follows', why: (v) => <>Corners nest: a Dropdown&apos;s rows are Menu items, { v('dropdown-popup:top') } in from its { v('dropdown-popup:corners') }, so { v('menu-item:corners') } keeps the two curves side by side; a sidebar&apos;s rows keep it, so a row looks the same in both.</> },
  { id: 'corners-6', where: 'Menu section title, Dropdown item and Select option, corners', at: { 'menu-title:corners': 6, 'dropdown-item:corners': 6, 'select-option:corners': 6 }, refs: { 'menu-item:corners': 6 }, kind: 'follows', why: (v) => <>Rows of a menu, so a Menu item&apos;s { v('menu-item:corners') }: a Select&apos;s options nest in its list as a Dropdown&apos;s rows do in its popup.</> },
  { id: 'tooltip-corners', where: 'Tooltip, corners', at: { 'tooltip:corners': 6 }, refs: { 'menu-item:corners': 6 }, kind: 'kept', why: (v) => <>A menu row&apos;s { v('menu-item:corners') }: a tooltip is a small floating part, one line of words about as tall as a menu row, so it takes a row&apos;s corner. It nests in nothing, so the nesting rule gives it no number of its own; by its height alone, as a button is counted, it would be 8, and a tooltip is a label, not a button.</> },
  { id: 'slider-track-medium', where: 'Slider medium, its track', at: { 'slider-track-medium:height': 6 }, refs: { 'progress-medium:height': 6, 'slider-track-small:height': 4 }, kind: 'follows', why: (v) => <>A medium Progress bar&apos;s, { v('progress-medium:height') }, as a small Slider&apos;s is a small bar&apos;s, { v('slider-track-small:height') }: a track is a bar, and a bar grows 2 a step with its size.</> },
  { id: 'progress-medium', where: 'Progress medium, its bar', at: { 'progress-medium:height': 6 }, refs: { 'progress-small:height': 4, 'progress-large:height': 8 }, kind: 'follows', why: (v) => <>A bar grows 2 a step with its size: { v('progress-small:height') }, { v('progress-medium:height') }, { v('progress-large:height') }.</> },
  // A round Button's sides, Tag's corners.
  { id: 'button-round-sides', where: 'Button extra large and medium, and TextField medium, round, at the sides', at: { 'button-round-extra-large:left': 28, 'button-round-extra-large:right': 28, 'button-round-medium:left': 20, 'button-round-medium:right': 20, 'text-field-round:left': 20, 'text-field-round:right': 20 }, refs: { 'button-round-extra-large:height': 56, 'button-round-medium:height': 40, 'button-round-large:left': 24, 'button-round-small:left': 16, 'button-round-mini:left': 12, 'text-field-round:height': 40 }, kind: 'follows', why: (v) => <>A round Button&apos;s sides are half its height, as its corners are: { v('button-round-extra-large:left') } at { v('button-round-extra-large:height') } tall, { v('button-round-medium:left') } at { v('button-round-medium:height') } ({ v('button-round-large:left') }, { v('button-round-small:left') } and { v('button-round-mini:left') } land on the scale). A pill&apos;s curve takes room from its sides, so they match its corner: off the 4 and 8 steps, they follow the corner. A round TextField&apos;s are too, { v('text-field-round:left') } at { v('text-field-round:height') } (small&apos;s and large&apos;s land on the scale): a field beside a button reads as one row, so their insides match.</> },
  { id: 'tag-corners', where: 'Tag and a code Tag, corners', at: { 'tag:corners': 6, 'tag-code:corners': 6 }, refs: { 'button-mini:corners': 8, 'tag-large:corners': 8, 'tag-code-large:corners': 8 }, kind: 'follows', why: (v) => <>A small part&apos;s corners step 2 at a time with its size, so a Tag sits under a mini Button&apos;s { v('button-mini:corners') }: { v('tag:corners') }, not a pill, in both looks, and a large Tag&apos;s are { v('tag-large:corners') }.</> },
  { id: 'tag-code-large', where: 'Tag, code, large, above and below', at: { 'tag-code-large:top': 6, 'tag-code-large:bottom': 6 }, refs: { 'tag-code-large:line': 16, 'tag-code-large:height': 28, 'tag-large:height': 28 }, kind: 'follows', why: (v) => <>A large Tag is { v('tag-large:height') } tall in both looks; the code look has no edge, so its { v('tag-code-large:line') } line leaves { v('tag-code-large:top') } above and below: { v('tag-code-large:height') }.</> },
];

/** Every number OFF_SCALE lists (at and refs): what a reason quotes before anything is measured, and on the server. */
const LISTED = Object.assign({}, ...OFF_SCALE.map((o) => ({ ...o.at, ...o.refs })));

export const KIND = { kept: 'Kept', follows: 'Follows from other sizes', open: 'Not written down yet' };

// --- Measuring ---------------------------------------------------------------------------------------------------------

export const near = (a, b) => Math.abs(a - b) < 0.05;
const r1 = (n) => Math.round(n * 10) / 10;
/** A measure as words: whole px as they are, anything else to one place. */
export const px = (n) => (n === ROUND ? ROUND : Number.isInteger(r1(n)) ? String(r1(n)) : r1(n).toFixed(1));
export const ROUND = 'round';

/**
 * Reads a part as it is drawn. Every number is px at the browser's default text size (the tokens are rem, so at another
 * text size each is divided back to it). A corner of half the part's short side or more is 'round'.
 */
function read(el, cornersEl, rem) {
  const k = 16 / rem;
  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  const v = (s) => r1(parseFloat(s) * k);
  const c = getComputedStyle(cornersEl);
  const cr = cornersEl.getBoundingClientRect();
  const short = Math.min(cr.width, cr.height);
  const corner = (s) => {
    const n = parseFloat(s) || 0;
    if (/%$/.test(s.trim())) return n >= 50 ? ROUND : r1((n / 100) * short * k);
    return n > 0 && n >= short / 2 - 0.5 ? ROUND : r1(n * k);
  };
  const line = parseFloat(cs.lineHeight);
  return {
    height: r1(r.height * k),
    width: r1(r.width * k),
    line: Number.isNaN(line) ? null : r1(line * k),
    edge: r1(parseFloat(cs.borderTopWidth)),
    rule: r1(parseFloat(cs.borderBottomWidth)),
    below: v(cs.marginBottom),
    pad: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(v),
    gap: /flex|grid/.test(cs.display) ? r1((cs.columnGap === 'normal' ? 0 : parseFloat(cs.columnGap)) * k) : null,
    corners: [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius].map(corner),
  };
}

/** Every part (`parts`: this page's, or another page's own list), read from the drawings in `root`. */
export function measureAll(root, parts = PARTS) {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const out = {};
  parts.forEach((p) => {
    const box = root.querySelector(`[data-ss-part="${p.in || p.id}"]`);
    const top = box && box.firstElementChild;
    if (!top) { out[p.id] = { missing: true }; return; }
    if (p.open && top.getAttribute('data-open') !== 'true') top.setAttribute('data-open', 'true');
    // A Tooltip's bubble is fixed to the window and placed by the placer when it opens under a pointer, which a drawing
    // made unseen never has: read where its own styles put it instead (the same distance, the placer's rule for it).
    if (p.open && top.getAttribute('data-fixed') === 'true') top.removeAttribute('data-fixed');
    const at = (sel) => (!sel || sel === ':root' ? top : top.matches(sel) ? top : top.querySelector(sel));
    const el = at(p.pick);
    if (!el) { out[p.id] = { missing: true }; return; }
    out[p.id] = read(el, p.cornersOf ? at(p.cornersOf) : el, rem);
    if (p.between) {
      const [a, b] = p.between;
      const first = top.querySelector(a);
      const next = b ? top.querySelector(b) : top.querySelectorAll(a)[1];
      if (first && next) out[p.id].between = r1((next.getBoundingClientRect().top - first.getBoundingClientRect().bottom) * (16 / rem));
    }
  });
  return { rem, parts: out };
}

const cornerSizes = (m) => [...new Set(m.corners)];

/** Each number a part shows, with the scale it is held to: [what, value, scale]. */
function numbers(p, m) {
  const out = [];
  if (p.height) out.push(['height', m.height, p.height === 'content' ? 'content' : 'height']);
  ['top', 'right', 'bottom', 'left'].forEach((side, i) => out.push([side, m.pad[i], 'space']));
  if (p.gap !== false && m.gap != null) out.push(['gap', m.gap, 'space']);
  // One per corner size; a part with two (a Sheet: 12 at the top, square at its foot) gets corners@12 and corners@0.
  const sizes = cornerSizes(m);
  sizes.forEach((c) => out.push([sizes.length === 1 ? 'corners' : `corners@${c}`, c, 'corner']));
  return out;
}

export const onScale = (value, scale) => {
  if (scale === 'content') return true;
  if (scale === 'space') return SPACE.some((s) => near(s, value));
  if (scale === 'height') return near(value / GRID, Math.round(value / GRID));
  return value === ROUND || CORNERS.some((s) => near(s, value));
};

/** A measured number by its key (part:what), or undefined. */
export function valueOf(measured, key) {
  const [id, what] = key.split(':');
  const m = measured[id];
  if (!m || m.missing) return undefined;
  const side = ['top', 'right', 'bottom', 'left'].indexOf(what);
  if (side >= 0) return m.pad[side];
  if (what === 'corners') return m.corners[0];
  return m[what] == null ? undefined : m[what];
}

/** Quotes measured numbers: v(key) as measured (else `listed`, else …), v(a, b) for a less b. */
const quoter = (measured, listed = {}) => (a, b) => {
  const get = (k) => { const x = valueOf(measured, k); return x === undefined ? listed[k] : x; };
  const x = get(a); const y = b ? get(b) : 0;
  return x === undefined || y === undefined ? '…' : px(x - y);
};

/**
 * Where each measured number stands: on its scale, off it and listed (with its entry), or off it and not listed; and
 * the entries whose numbers no longer match what is measured (`stale`: entry id → the measures that don't).
 */
export function judge(measured) {
  const marks = {};
  const matched = new Set();
  PARTS.forEach((p) => {
    const m = measured[p.id];
    if (!m || m.missing) return;
    numbers(p, m).forEach(([what, value, scale]) => {
      const key = `${p.id}:${what}`;
      if (onScale(value, scale)) { marks[key] = { value, scale, state: scale === 'content' ? 'content' : 'on' }; return; }
      const base = `${p.id}:${what.split('@')[0]}`;
      const entry = OFF_SCALE.find((o) => o.at[base] != null && near(o.at[base], value));
      if (entry) matched.add(base);
      marks[key] = { value, scale, state: entry ? 'off' : 'unlisted', entry: entry && entry.id };
    });
  });
  const stale = {};
  OFF_SCALE.forEach((o) => {
    const gone = Object.keys(o.at).filter((k) => !matched.has(k));
    Object.entries(o.refs || {}).forEach(([k, listed]) => { const x = valueOf(measured, k); if (x === undefined || !near(x, listed)) gone.push(k); });
    if (gone.length) stale[o.id] = gone;
  });
  return { marks, stale };
}

// --- The page ----------------------------------------------------------------------------------------------------------

/** One number in a table: plain on its scale, marked off it (its reason is in Off the Scale, and Why). */
function Num({ part, what, marks }) {
  const mark = marks[`${part}:${what}`];
  if (!mark) return null;
  const text = px(mark.value);
  const data = { 'data-ss': `${part}:${what}`, 'data-ss-value': String(mark.value), 'data-ss-scale': mark.scale, 'data-ss-state': mark.state };
  if (mark.state === 'off') {
    const entry = OFF_SCALE.find((o) => o.id === mark.entry);
    return <span className="ss-off" { ...data } data-ss-entry={ entry.id }>{ text }<span className="dx-sr-only"> { tx(`(off the scale: ${KIND[entry.kind].toLowerCase()})`) }</span></span>;
  }
  if (mark.state === 'unlisted') return <span className="ss-off ss-unlisted" { ...data }>{ text }<span className="ss-unlisted-note"> { tx('not listed') }</span></span>;
  return <span className={ mark.state === 'content' ? 'ss-content' : undefined } { ...data }>{ text }</span>;
}

/** Padding as CSS writes it: one number, vertical · horizontal, or all four. */
function Padding({ id, m, marks }) {
  const [t, r, b, l] = m.pad;
  const n = (what) => <Num part={ id } what={ what } marks={ marks } />;
  if (t === r && r === b && b === l) return n('top');
  if (t === b && r === l) return <>{ n('top') } · { n('right') }</>;
  return <>{ n('top') } · { n('right') } · { n('bottom') } · { n('left') }</>;
}

function Corners({ id, m, marks }) {
  const [tl, tr, br, bl] = m.corners;
  if (cornerSizes(m).length === 1) return <Num part={ id } what="corners" marks={ marks } />;
  const one = (value) => <Num part={ id } what={ `corners@${value}` } marks={ marks } />;
  if (tl === tr && bl === br) return <T>{ one(tl) } at the top, { one(bl) } at the foot</T>;
  return <>{ m.corners.map((c, i) => <React.Fragment key={ i }>{ i ? ' · ' : '' }{ one(c) }</React.Fragment>) }</>;
}

function PartsTable({ group, measured, marks }) {
  return (
    <div className="dx-prose ss-table">
      <div className="dx-table-scroll" data-label={ tx(group.title) }>
        <table>
          <thead>
            <tr><th scope="col">{ tx('Part') }</th><th scope="col">{ tx('Height') }</th><th scope="col">{ tx('Padding') }</th><th scope="col">{ tx('Gap') }</th><th scope="col">{ tx('Corners') }</th><th scope="col">{ tx('Set by') }</th></tr>
          </thead>
          <tbody>
            { group.parts.map((p) => {
              const m = measured[p.id];
              const missing = m && m.missing;
              const from = typeof p.from === 'function' ? (m && !missing ? p.from(quoter(measured)) : null) : p.from;
              return (
                <tr key={ p.id } data-ss-part={ p.id } data-ss-missing={ missing ? 'true' : undefined }>
                  <th scope="row">{ tx(p.name) }</th>
                  { !m || missing ? (
                    <td colSpan={ 4 } className={ missing ? 'ss-missing' : undefined }>{ missing ? tx('Not measured: the part was not drawn') : '' }</td>
                  ) : (
                    <>
                      <td>{ p.height ? <Num part={ p.id } what="height" marks={ marks } /> : '—' }</td>
                      <td><Padding id={ p.id } m={ m } marks={ marks } /></td>
                      <td>{ p.gap === false || m.gap == null ? '—' : <Num part={ p.id } what="gap" marks={ marks } /> }</td>
                      <td className={ cornerSizes(m).length > 1 ? 'ss-corners-words' : undefined }><Corners id={ p.id } m={ m } marks={ marks } /></td>
                    </>
                  ) }
                  <td className="ss-from">{ from ? <T>{ from }</T> : from }</td>
                </tr>
              );
            }) }
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * The parts, drawn unseen by React or by Respawn, then measured. `parts` and `measure` default to this page's; another
 * page (Foundations › Corners) passes its own list and its own reading, so both draw and measure the same way.
 */
export function Source({ framework, onMeasure, parts = PARTS, measure = measureAll }) {
  const root = React.useRef(null);
  const respawn = React.useRef(null);
  React.useEffect(() => {
    const el = root.current;
    const host = respawn.current;
    el.inert = true;
    el.setAttribute('inert', '');
    if (framework === 'respawn') {
      host.replaceChildren(...parts.filter((p) => p.tree).map((p) => {
        const box = document.createElement('div');
        box.className = 'ss-part';
        box.setAttribute('data-ss-part', p.id);
        box.append(toRespawn(p.tree));
        return box;
      }));
    }
    let raf = 0;
    const run = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => onMeasure(measure(el, parts), framework)); };
    run();
    // Again when the page's width or the reader's text size changes, once the fonts are in, and once settled.
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(run);
    if (watch) { watch.observe(el); watch.observe(document.documentElement); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    const timers = [setTimeout(run, 450), setTimeout(run, 1500)];
    return () => { cancelAnimationFrame(raf); if (watch) watch.disconnect(); timers.forEach(clearTimeout); if (host) host.replaceChildren(); };
  }, [framework, onMeasure, parts, measure]);
  return (
    <div className="ss-source-box" aria-hidden="true">
      <div className="ss-source" ref={ root } data-ss-framework={ framework }>
        { framework === 'respawn' ? <div ref={ respawn } /> : parts.filter((p) => p.tree).map((p) => (
          <div key={ p.id } className="ss-part" data-ss-part={ p.id }>{ toReact(p.tree) }</div>
        )) }
      </div>
    </div>
  );
}

/** Foundations: every component part's height, padding, gap and corners, measured from the components as drawn. */
// A number that changes with the source, inside a translated passage: its own element, so the passage's key stays the same when the number moves.
const N = ({ v }) => <>{ v }</>;
export default function SpacingSizes() {
  const server = typeof window === 'undefined';
  const framework = useFramework();
  const [found, setFound] = React.useState(null);
  const onMeasure = React.useCallback((next, by) => setFound({ ...next, by }), []);
  const measured = found && found.by === framework ? found.parts : {};
  const ready = !server && Object.keys(measured).length > 0;
  const { marks, stale } = judge(measured);
  const owners = new Set(PARTS.map((p) => p.component)).size;
  const kinds = (k) => OFF_SCALE.filter((o) => o.kind === k).length;
  const unlisted = Object.values(marks).filter((m) => m.state === 'unlisted').length;
  const staleIds = ready ? Object.keys(stale) : [];
  const drawnMeasured = Object.keys(MEASURED).filter((n) => components.some((c) => c.name === n)).sort();
  const by = FRAMEWORKS.find((f) => f.id === framework).name;
  const MenuUpClose = MEASURED.Menu;

  return (
    <div className="dx-page gd ss" data-ss-ready={ ready ? 'true' : undefined } data-ss-by={ framework }>
      <h1 className="dx-page-title">{ t('Spacing and Sizes') }</h1>
      <p className="dx-lede"><T>
        Every component part&apos;s height, padding, gap and corners on one page, <strong>read from the components as
        this site draws them</strong> (as Anchor&apos;s and Sheet&apos;s Measured sections are), so the list can&apos;t
        drift from the CSS. A number off the scale is <span className="ss-off">marked</span>, with its reason.
      </T></p>
      <ul className="ss-strip">
        <li><T><b><N v={ PARTS.length } /></b> parts of <N v={ owners } /> components</T></li>
        <li><T><b>{ OFF_SCALE.length }</b> off the scale, each with its reason: { kinds('kept') } kept, { kinds('follows') } follow from other sizes, { kinds('open') } not written down yet</T></li>
        <li><T><b>{ drawnMeasured.length }</b> of { components.length } component pages drawn measured ({ drawnMeasured.join(', ') })</T></li>
      </ul>
      { !server && (
        <div className="ss-drawn">
          <span id="ss-drawn-by"><T>Drawn and measured with</T></span>
          <UI.ButtonGroup role="group" aria-labelledby="ss-drawn-by">
            { FRAMEWORKS.map((f) => (
              <UI.Button key={ f.id } size="small" type={ framework === f.id ? 'primary' : 'secondary' } aria-pressed={ framework === f.id } onClick={ () => setFramework(f.id) }>{ f.name }</UI.Button>
            )) }
          </UI.ButtonGroup>
          <span><T>The same markup, so the same numbers.</T></span>
        </div>
      ) }
      { unlisted > 0 && (
        <p className="ss-warn" role="status">{ unlisted } number{ unlisted === 1 ? ' is' : 's are' } off the scale and not in Off the Scale, and Why: list { unlisted === 1 ? 'it' : 'each' } there, with its reason.</p>
      ) }
      { staleIds.length > 0 && (
        <p className="ss-warn" role="status">Off the Scale, and Why lists what is no longer measured: { staleIds.map((id) => `${id} (${stale[id].join(', ')})`).join('; ') }.</p>
      ) }

      <h2 className="gd-h2"><T>One Row Up Close</T></h2>
      <p className="gd-p"><T>
        One of <a href={ href('Components', 'Menu') }>Menu</a>&apos;s rows, drawn as it renders and every number read from
        the page, as on its own page: <span className="dx-measured-key">red</span> the space between two parts,{ ' ' }
        <span className="dx-measured-key" data-tone="size">purple</span> a part&apos;s size,{ ' ' }
        <span className="dx-measured-key" data-tone="inset">green</span> the insets at the sides,{ ' ' }
        <span className="dx-measured-key" data-tone="mark">blue</span> its corners. Every number is on the scale: 40 tall,
        12 round, 10 before the icon, 8 to the words, 12 after them, 4 between rows. The tables below hold every part this
        way, as numbers.
      </T></p>
      { server ? <p className="gd-note">Measured in a browser: the drawing is on this page at design.nurvus.ai.</p> : MenuUpClose && <MenuUpClose /> }

      { GROUPS.map((g, i) => (
        <section key={ g.id } className="ss-group" data-ss-group={ g.id }>
          <h2 className="gd-h2"><T>{ g.title }</T></h2>
          <p className="ss-scale"><T>
            { i === 0
              ? <>Heights on the grid&apos;s half steps (multiples of 4); a control&apos;s is one of Button&apos;s, { CONTROL_HEIGHTS.join(', ') }.</>
              : <>Heights on the grid&apos;s half steps (multiples of 4); one in <span className="ss-content">grey</span> is its content&apos;s, not held to it; a dash, a box as tall as what is put in it.</> }
            { ' ' }Spacing: { SPACE.join(', ') }. Corners: square, { CORNERS.slice(1).join(', ') }, round.
          </T></p>
          { server
            ? <p className="gd-note">Measured in a browser, from the components as drawn: the numbers are on this page at design.nurvus.ai.</p>
            : <PartsTable group={ g } measured={ measured } marks={ marks } /> }
        </section>
      )) }

      <h2 className="gd-h2"><T>On a Touch Screen</T></h2>
      <p className="gd-p"><T>
        What you tap reaches a finger. A medium or small Button, TextField&apos;s button and a Slider&apos;s row reach 44
        past themselves, invisibly, so they draw at their size. Menu&apos;s rows can&apos;t (the 4 between them is dead, on purpose), so they
        grow: a small row is 40 tall on a touch screen, a 24 line with 8 above and below, its words and corners as they
        are (so on a phone this page reads Menu&apos;s and Dropdown&apos;s rows at 40). The words in a field are 16px, or
        iPhone zooms in (<a href={ href('Foundations', 'Typography') }>Typography</a>). The rule: at
        least 40 to a finger.
      </T></p>

      <h2 className="gd-h2"><T>Sizes That Fill a Row</T></h2>
      <p className="gd-p"><T>
        A tile in a wall of photos has no size of its own: as many fit as can at 72 or more, and they share what is left,
        so no row ends in a gap (<a href={ href('Components', 'Grid') }>Grid</a>, A Wall of Photos): in a desk&apos;s 736, 9
        at 74.7; on an iPhone&apos;s 332, 4 at 77. The row decides the size; 72 is only its floor, 9 of 8: the size
        FieldRun&apos;s run page had, so no photo gets smaller than it was, and well over the 44 a finger
        needs. The gap and the corners stay on the scale, 8.
      </T></p>

      <h2 className="gd-h2"><T>Off the Scale, and Why</T></h2>
      <p className="gd-p"><T>
        Every number above that is not on its scale, and why. <strong>Kept</strong>: {spacingLink} keeps it, and says
        why. <strong>Follows from other sizes</strong>: it is what the sizes around it add up to. <strong>Not written down
        yet</strong>: off the scale with no reason on record; it stays as it is until one is written down or it moves to
        the scale.
      </T></p>
      <div className="dx-prose ss-table">
        <div className="dx-table-scroll" data-label={ tx('Off the Scale, and Why') }>
          <table>
            <thead><tr><th scope="col">{ tx('Where') }</th><th scope="col">{ tx('Measured') }</th><th scope="col">{ tx('Why') }</th></tr></thead>
            <tbody>
              { OFF_SCALE.map((o) => {
                // Each number it covers, as measured now (as listed before it is measured, or on the server).
                const shown = [...new Map(Object.entries(o.at).map(([k, listed]) => {
                  const live = Object.entries(marks).find(([key, m]) => m.entry === o.id && `${key.split('@')[0]}` === k);
                  const value = live ? live[1].value : listed;
                  const tall = k.endsWith(':height');
                  return [`${value}${tall}`, `${px(value)}${tall ? ' tall' : ''}`];
                })).values()];
                return (
                  <tr key={ o.id } data-ss-off={ o.id } data-ss-kind={ o.kind } data-ss-stale={ staleIds.includes(o.id) ? 'true' : undefined }>
                    <th scope="row">{ tx(o.where) }</th>
                    <td>{ shown.map((s, n) => <React.Fragment key={ s }>{ n ? ', ' : '' }<span className="ss-off ss-listed">{ s }</span></React.Fragment>) }{ staleIds.includes(o.id) && <span className="ss-unlisted-note"> { tx('no longer measured') }</span> }</td>
                    <td><T><strong className="ss-kind">{ KIND[o.kind] }.</strong> { o.why(quoter(measured, LISTED)) }</T></td>
                  </tr>
                );
              }) }
            </tbody>
          </table>
        </div>
      </div>

      <p className="gd-p" data-ss-own="image-viewer-minimap"><T>
        <strong>A size of its own: <a href={ href('Components', 'ImageViewer') }>ImageViewer</a>&apos;s minimap.</strong> Not
        measured above: it is drawn only over a zoomed photo. The whole photo is fitted in at most 128 by 192 (small, the
        default) or 192 by 288 (medium), past the spacing scale&apos;s 64 because it is the size of what it shows, not a space,
        as a track&apos;s length is its own. Small holds a 4:3 photo at 128 by 96, twice the strip&apos;s 64 by 48 thumbnails;
        tall before wide, because the pictures it is for are whole pages (Image Diff&apos;s are 4 and 26 times taller than
        wide), and a page is 192 tall in it. Medium is half as big again. It is never taller than the stage leaves it between
        its corner and the next-photo arrow, 8 clear of it, and never narrower or shorter than 24, the least a pointer target
        should be (WCAG 2.5.8), so a page 26 times taller than wide still has something to press. Its frame is on the scale:
        16 in from the stage&apos;s edges, as the arrows are, 4 round the picture, corners 8 and the picture&apos;s 4 (nested: 8
        less the 4 between), the box round the part in view a 2 line with corners of 2. In ImageViewer&apos;s{ ' ' }
        <code>metrics.json</code>, which a React Native ImageViewer would copy: <code>@nurvus/native</code> has none yet. It is for big
        pictures: a quick way to scroll to the part wanted, and a reference point for where you are.
      </T></p>

      <p className="gd-p" data-ss-own="button-flush-icon"><T>
        <strong>A size of its own: how far a flush <a href={ href('Components', 'Button') }>Close</a> hangs out.</strong> Not
        measured above: it is a place, not a space. A Sheet&apos;s and a Modal&apos;s Close is pulled out 14.17 at its end, so
        its drawn × ends on the content&apos;s edge, where the line under the head and the rows end: the eye lines up the
        drawing, not its box. 14.17 follows from sizes on the scale: a 40 button less its 20 icon, halved (10), plus the
        × drawing&apos;s own margin in that icon, 5 of the set&apos;s 24 grid (4.17). In Button&apos;s{ ' ' }
        <code>metrics.json</code> (<code>iconInk</code>), which <code>@nurvus/native</code> copies. In a window&apos;s 16 of
        padding the button&apos;s square then stands 1.83 from the window&apos;s edge, so its focus ring is drawn inside it.
      </T></p>

      <p className="gd-p" data-ss-own="window-title"><T>
        <strong>A size of its own: a window&apos;s title, 18 on a 24 line.</strong> Not measured above: it is type, and type
        keeps its own sizes. A <a href={ href('Components', 'Modal') }>Modal</a>&apos;s and
        a <a href={ href('Components', 'Sheet') }>Sheet</a>&apos;s title is Title level 3, semibold, and
        a <a href={ href('Components', 'Panel') }>Panel</a>&apos;s title follows them: the type roles have no
        step between body&apos;s 16 and title&apos;s 22, and 22 beside the window&apos;s Close, whose × is drawn 10 wide, read
        as two things. The head is as tall as that 24 line, not as the Close&apos;s 40 square: the square reaches 8 over the
        row and 8 under it (40 less 24, halved; 8 is on the scale), so the room over the title is the window&apos;s own 16
        and nothing more. Under a window&apos;s head is 16, a Sheet&apos;s as a Modal&apos;s; under a Panel&apos;s title, which has no Close
        beside it, 8. In each part&apos;s <code>metrics.json</code> (<code>titleSize</code>, <code>titleLine</code>,{ ' ' }
        <code>headHeight</code>, <code>closeOverhang</code>; a Panel&apos;s <code>titleBelow</code>), which{ ' ' }
        <code>@nurvus/native</code> copies.
      </T></p>

      <h2 className="gd-h2"><T>How It Measures</T></h2>
      <p className="gd-p"><T>
        Each part above is drawn on this page by its component, unseen, with { server ? 'React or Respawn, as the reader picks' : by } (the switch at the top), then read with
        getBoundingClientRect and getComputedStyle once it has laid itself out and the fonts are in; a popup is read open.
        Nothing is typed, so a change to a component&apos;s CSS changes its row. The numbers are px at the browser&apos;s
        default text size: the tokens are rem, so at another size each is divided back to it. A number off its scale that
        Off the Scale, and Why does not list is marked <span className="ss-off ss-unlisted">not listed</span>, and the docs
        gate fails on it; so does an entry there that no longer matches what is measured.
      </T></p>
      <p className="gd-note"><T>
        Not listed: Icon and Kbd are sized in em, with the text around them (<a href={ href('Foundations', 'Typography') }>type
        is the exception</a>); Layout, Grid and Stack take their gaps from props on the scale. How a height is worked out
        from its line: <a href={ href('Foundations', 'Proportion') }>Proportion</a>. How corners nest, and when they
        don&apos;t: <a href={ href('Foundations', 'Corners') }>Corners</a>.
      </T></p>
      { !server && <Source framework={ framework } onMeasure={ onMeasure } /> }
    </div>
  );
}
