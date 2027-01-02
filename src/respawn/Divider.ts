import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, ElementProps, Child } from './spawn';
import { updatable, NurvusElement } from './update';
import Icon from './Icon';
import type { IconName } from '../icons';
import { fieldId } from '../fieldId';
import motion from '../styles/motion.json';
import '../components/Divider/Divider.scss';

export interface DividerProps extends Omit<ElementProps, 'children'> {
  /** Room above and below the rule: 32 between sections, 16 between groups inside one. */
  spacing?: 16 | 32;
  /** Words at the rule's start, the rule running on after them ("Thursday, December 4"); the separator's name. */
  label?: string;
  /** Where the label sits: at the start, centred with the rule on both sides ("or"), or inset: a short piece of rule (24) before the words. */
  labelAlign?: 'start' | 'center' | 'inset';
  /** The rule: solid, or dashed (dashes 4 long, 4 apart) for a lighter break. */
  variant?: 'solid' | 'dashed';
  /** With a label, a small picture before the words: an icon's name, or your own element, 16 tall. */
  icon?: IconName | Node;
  /** With a label, something small after the words, 8 from them: a count, a Tag. In the button that folds, before the chevron and part of its name. */
  trailing?: Child;
  /** With a label, one small control at the row's end, after the rule and 8 from it (an icon-alone ghost Button, a Tag, a short text Button): a control of its own, after the fold button in the tab order, shown while folded. */
  end?: Child;
  /**
   * Something small set into the middle of the line, the rule on both sides of it and 8 from it (a stepper, a Tag, a
   * short text Button): at the middle of the whole row while the label and the end leave it the room, never over
   * them; words in it (a string, or a span) are cut with an ellipsis on a narrow row, and it never wraps. With or
   * without a label, an end, a fold and dashes; with it the label is at the start.
   */
  center?: Child;
  /** With a label, the label is a button with a chevron that folds what the Divider holds (children) under the line. */
  collapsible?: boolean;
  /** With collapsible, whether the section shows, when you hold it: update({ open }) folds it in place. */
  open?: boolean;
  /** With collapsible, whether the section starts open when the Divider holds it itself. */
  defaultOpen?: boolean;
  /** With collapsible, called with the new state when the button is pressed. */
  onToggle?: (open: boolean) => void;
  /** With collapsible, the section that folds under the line. */
  children?: Child;
}

const FOLD_MS = motion.fold.section.ms;

/**
 * A rule between sections, as plain DOM: the same markup as the React Divider (<hr>, a named separator, or a line whose
 * label is a button that folds the section under it). update({ open }) alone folds the element that is on the page,
 * so the fold moves; any other change builds it again.
 */
export default function Divider(props: DividerProps = {}): NurvusElement<HTMLElement, DividerProps> {
  // What the Divider holds itself between builds: whether it is open, and the element whose fold can move in place.
  let own: boolean | undefined;
  let last: { el: HTMLElement; props: DividerProps; set: (shown: boolean) => void } | null = null;
  return updatable((all: DividerProps) => {
    const { spacing = 32, label, labelAlign = 'start', variant = 'solid', icon, trailing, end, center, collapsible = false, open, defaultOpen = true, onToggle, children, className, id, ...rest } = all;
    const cls = classNames(className as string | undefined, 'divider', CONSTANT.CLASS_PREFIX);
    const dashed = variant === 'dashed' ? 'dashed' : undefined;
    const picture = () => (icon ? { tag: 'span', className: 'divider-icon', 'aria-hidden': 'true', 'data-own': typeof icon === 'string' ? undefined : '', children: typeof icon === 'string' ? Icon({ name: icon }) : icon } : null);
    const after = () => (trailing === undefined || trailing === null || trailing === false || trailing === '' ? null : { tag: 'span', className: 'divider-trailing', children: trailing });
    const tail = () => (end === undefined || end === null || end === false || end === '' ? null : { tag: 'span', className: 'divider-end', children: end });
    const align = labelAlign === 'start' ? '' : labelAlign;
    const middle = center === undefined || center === null || center === false || center === '' ? null : center;
    const rule = () => ({ tag: 'span', className: 'divider-rule', 'aria-hidden': 'true' });
    // center: the row is three parts (the start and a piece of rule, the middle, a piece of rule and the end), as the React Divider's.
    const centred = (start: Child) => ({
      className: 'divider-row',
      children: [
        start,
        { className: 'divider-center', children: typeof middle === 'string' || typeof middle === 'number' ? { tag: 'span', children: middle } : middle },
        { className: 'divider-side', 'data-side': 'end', children: [rule(), label ? tail() : null] },
      ],
    });
    if (label && collapsible) {
      if (own === undefined) own = defaultOpen;
      const shown = open ?? own;
      // Only `open` changed: fold the element on the page.
      if (last && last.el.isConnected) {
        const keys = new Set([...Object.keys(last.props), ...Object.keys(all)]);
        keys.delete('open');
        if ([...keys].every((k) => (last!.props as Record<string, unknown>)[k] === (all as Record<string, unknown>)[k])) {
          last.props = all;
          last.set(shown);
          return last.el;
        }
      }
      const rootId = fieldId(id as string | undefined, 'divider');
      const toggle = spawn<HTMLButtonElement>({
        tag: 'button',
        type: 'button',
        className: 'divider-toggle',
        id: `${rootId}-toggle`,
        'aria-expanded': String(shown),
        'aria-controls': `${rootId}-content`,
        children: [picture(), { tag: 'span', className: 'divider-label', children: label }, after(), { tag: 'span', className: 'divider-chevron', 'aria-hidden': 'true' }],
      });
      const el = spawn<HTMLElement>({
        className: cls,
        id,
        'data-spacing': spacing,
        'data-variant': dashed,
        'data-collapsible': '',
        'data-open': String(shown),
        ...rest,
        tag: 'div',
        'data-center': middle !== null ? '' : undefined,
        children: [
          middle !== null
            ? centred({ className: 'divider-side', 'data-side': 'start', 'data-toggle': '', children: [toggle, rule()] })
            : { className: 'divider-line', 'data-label': align, children: [toggle, tail()] },
          {
            className: 'divider-content',
            id: `${rootId}-content`,
            role: 'group',
            'aria-labelledby': `${rootId}-toggle`,
            children: { className: 'divider-fold', children: { className: 'divider-inner', children } },
          },
        ],
      });
      let timer: ReturnType<typeof setTimeout> | undefined;
      let now = shown;
      const set = (next: boolean) => {
        if (next === now) return;
        now = next;
        el.setAttribute('data-open', String(next));
        toggle.setAttribute('aria-expanded', String(next));
        // While it moves, what it holds is cut at the section's edge; open and at rest, nothing is.
        el.setAttribute('data-moving', '');
        clearTimeout(timer);
        timer = setTimeout(() => el.removeAttribute('data-moving'), FOLD_MS + 50);
      };
      toggle.addEventListener('click', () => {
        const next = !now;
        const held = last && last.el === el ? last.props : all;
        if (held.open === undefined) { own = next; set(next); }
        held.onToggle?.(next);
      });
      last = { el, props: all, set };
      return el;
    }
    last = null;
    if (middle !== null) {
      return spawn<HTMLElement>({
        className: cls,
        id,
        'data-spacing': spacing,
        'data-variant': dashed,
        'data-center': '',
        ...rest,
        tag: 'div',
        children: centred({
          className: 'divider-side',
          'data-side': 'start',
          role: 'separator',
          'aria-label': label || undefined,
          children: label ? [picture(), { tag: 'span', className: 'divider-label', 'aria-hidden': 'true', children: label }, after(), rule()] : [rule()],
        }),
      });
    }
    // With an end the separator is the row's first part and the control stands beside it (a separator's own children are not read).
    if (label && tail()) {
      return spawn<HTMLElement>({
        className: cls,
        id,
        'data-spacing': spacing,
        'data-variant': dashed,
        'data-end': '',
        ...rest,
        tag: 'div',
        children: [
          { className: 'divider-line', 'data-plain': '', 'data-label': align, role: 'separator', 'aria-label': label, children: [picture(), { tag: 'span', className: 'divider-label', 'aria-hidden': 'true', children: label }, after()] },
          tail(),
        ],
      });
    }
    if (label) {
      return spawn<HTMLElement>({
        className: cls,
        id,
        'data-spacing': spacing,
        'data-variant': dashed,
        'data-label': align,
        role: 'separator',
        'aria-label': label,
        ...rest,
        tag: 'div',
        children: [picture(), { tag: 'span', className: 'divider-label', 'aria-hidden': 'true', children: label }, after()],
      });
    }
    return spawn<HTMLElement>({
      ...rest,
      tag: 'hr',
      id,
      className: cls,
      'data-spacing': spacing,
      'data-variant': dashed,
    });
  }, props);
}
