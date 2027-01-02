import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { IconName } from '../../icons';
import { useFieldId } from '../../useFieldId';
import motion from '../../styles/motion.json';
import './Divider.scss';

export type DividerSpacing = 16 | 32;
export type DividerVariant = 'solid' | 'dashed';
export type DividerLabelAlign = 'start' | 'center' | 'inset';

/** How long a section takes to fold (motion.json, fold.section): then what it held is out of reach. */
const DIVIDER_FOLD_MS = motion.fold.section.ms;

export interface DividerProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onToggle' | 'children'> {
  /** Room above and below the rule: 32 between sections (Spacing: "sections"), 16 between groups inside one. */
  spacing?: DividerSpacing;
  /**
   * Words at the rule's start, the rule running on after them: where a stream of things changes day, or group
   * ("Thursday, December 4"). Screen readers hear them as the separator's name.
   */
  label?: string;
  /**
   * Where the label sits: at the start (a group's name), centred with the rule on both sides (a choice: "or"), or
   * inset: set into the line, a short piece of rule (24) before the words and the rest after.
   */
  labelAlign?: DividerLabelAlign;
  /** The rule: solid, or dashed (dashes 4 long, 4 apart) for a lighter break, such as an optional part of the thing above. */
  variant?: DividerVariant;
  /** With a label, a small picture before the words: an icon's name, or your own element (an app's mark), 16 tall. Hidden from screen readers: the words are the name. */
  icon?: IconName | React.ReactElement;
  /**
   * With a label, something small after the words, 8 from them: a count, a Tag. In the button that folds it sits before
   * the chevron and is part of the button's name ("Mesh 3"), so it is never a control of its own. On a plain labelled
   * rule it is for the eye only: screen readers hear the label.
   */
  trailing?: React.ReactNode;
  /**
   * With a label, one small control at the row's end, after the rule and 8 from it: an icon-alone ghost Button, a Tag,
   * a short text Button. It is centred on the rule and the row is no taller for it. It is a control of its own: it
   * names itself, is not part of the label or of the button that folds, comes after that button in the tab order,
   * and stays while the section is folded.
   */
  end?: React.ReactNode;
  /**
   * Something small set into the middle of the line, the rule on both sides of it and 8 from it: a stepper ("1 of 8"),
   * a Tag, a short text Button. It is at the middle of the whole row while the label and the end leave it the room;
   * when they do not, it moves over and never covers them. On a narrow row the words in it (a string, or a span)
   * are cut with an ellipsis; it never wraps under the line. With or without a label, an end, a fold (it stays while
   * the section is folded) and dashes. A control of its own: it names itself, and is not part of the separator's name.
   * With it the label is at the start (labelAlign is for a line with nothing in its middle).
   */
  center?: React.ReactNode;
  /**
   * With a label, the label is a button with a chevron that folds what the Divider holds (its children) under the line,
   * and opens it again: a section a person can put away. Screen readers hear a button named by the label, expanded or
   * collapsed; folded, what it held is out of the keyboard's reach.
   */
  collapsible?: boolean;
  /** With collapsible, whether the section shows, when you hold it (pair with onToggle). */
  open?: boolean;
  /** With collapsible, whether the section starts open when the Divider holds it itself. */
  defaultOpen?: boolean;
  /** With collapsible, called with the new state when the button is pressed. */
  onToggle?: (open: boolean) => void;
  /** With collapsible, the section that folds under the line. It starts 12 under it. */
  children?: React.ReactNode;
  /** Custom class name. */
  className?: string;
}

/**
 * A rule between two things that are not the same kind of thing: sections
 * whose only other separator is space, where space has not been enough. Not
 * between the rows of a list: a rule under every row turns a list into a
 * table. A real <hr>, so screen readers say "separator"; with a label, a
 * separator named by it (an <hr> can hold no words). With collapsible, the
 * label is a button that folds the section under the line.
 */
export default function Divider({
  spacing = 32,
  label,
  labelAlign = 'start',
  variant = 'solid',
  icon,
  trailing,
  end,
  center,
  collapsible = false,
  open,
  defaultOpen = true,
  onToggle,
  children,
  className,
  id,
  ...restProps
}: DividerProps) {
  const dividerId = useFieldId(id, 'divider');
  const [own, setOwn] = React.useState(defaultOpen);
  const shown = open ?? own;
  // While it folds or opens, what it holds is cut at the section's edge; open and at rest, nothing is (a focus ring, a
  // strip that reaches the window's edge).
  const [moving, setMoving] = React.useState(false);
  const was = React.useRef(shown);
  if (was.current !== shown) { was.current = shown; if (!moving) setMoving(true); }
  React.useEffect(() => {
    if (!moving) return undefined;
    const timer = setTimeout(() => setMoving(false), DIVIDER_FOLD_MS + 50);
    return () => clearTimeout(timer);
  }, [moving, shown]);

  const cls = classNames(className, 'divider', CONSTANT.CLASS_PREFIX);
  const dashed = variant === 'dashed' ? 'dashed' : undefined;
  const picture = icon ? <span className="divider-icon" aria-hidden="true" data-own={ typeof icon === 'string' ? undefined : '' }>{ typeof icon === 'string' ? <Icon name={ icon } /> : icon }</span> : null;
  const after = trailing === undefined || trailing === null || trailing === false || trailing === '' ? null : <span className="divider-trailing">{ trailing }</span>;
  const last = end === undefined || end === null || end === false || end === '' ? null : <span className="divider-end">{ end }</span>;
  const middle = center === undefined || center === null || center === false || center === '' ? null : center;
  // center: the row is three parts. The start (the words, or the button that folds, and a piece of rule), what is set
  // into the middle, and the end (a piece of rule and the end control). The two sides are as wide as each other while
  // what they hold lets them be, so the middle is the row's own middle. The words are the separator's name, and what
  // is in the middle and at the end stand beside the separator: what a separator holds is not read.
  if (middle !== null) {
    const folds = !!label && collapsible;
    const row = (
      <div className="divider-row">
        { folds ? (
          <div className="divider-side" data-side="start" data-toggle="">
            <button
              type="button"
              className="divider-toggle"
              id={ `${dividerId}-toggle` }
              aria-expanded={ shown }
              aria-controls={ `${dividerId}-content` }
              onClick={ () => { if (open === undefined) setOwn(!shown); onToggle?.(!shown); } }
            >
              { picture }
              <span className="divider-label">{ label }</span>
              { after }
              <span className="divider-chevron" aria-hidden="true" />
            </button>
            <span className="divider-rule" aria-hidden="true" />
          </div>
        ) : (
          <div className="divider-side" data-side="start" role="separator" aria-label={ label || undefined }>
            { label ? picture : null }
            { label ? <span className="divider-label" aria-hidden="true">{ label }</span> : null }
            { label ? after : null }
            <span className="divider-rule" aria-hidden="true" />
          </div>
        ) }
        <div className="divider-center">{ typeof middle === 'string' || typeof middle === 'number' ? <span>{ middle }</span> : middle }</div>
        <div className="divider-side" data-side="end">
          <span className="divider-rule" aria-hidden="true" />
          { label ? last : null }
        </div>
      </div>
    );
    if (folds) {
      return (
        <div id={ id } className={ cls } data-spacing={ spacing } data-variant={ dashed } data-center="" data-collapsible="" data-open={ shown } data-moving={ moving ? '' : undefined } { ...restProps }>
          { row }
          <div className="divider-content" id={ `${dividerId}-content` } role="group" aria-labelledby={ `${dividerId}-toggle` }>
            <div className="divider-fold"><div className="divider-inner">{ children }</div></div>
          </div>
        </div>
      );
    }
    return <div id={ id } className={ cls } data-spacing={ spacing } data-variant={ dashed } data-center="" { ...restProps }>{ row }</div>;
  }
  if (label && collapsible) {
    return (
      <div id={ id } className={ cls } data-spacing={ spacing } data-variant={ dashed } data-collapsible="" data-open={ shown } data-moving={ moving ? '' : undefined } { ...restProps }>
        <div className="divider-line" data-label={ labelAlign === 'start' ? '' : labelAlign }>
          <button
            type="button"
            className="divider-toggle"
            id={ `${dividerId}-toggle` }
            aria-expanded={ shown }
            aria-controls={ `${dividerId}-content` }
            onClick={ () => { if (open === undefined) setOwn(!shown); onToggle?.(!shown); } }
          >
            { picture }
            <span className="divider-label">{ label }</span>
            { after }
            <span className="divider-chevron" aria-hidden="true" />
          </button>
          { last }
        </div>
        <div className="divider-content" id={ `${dividerId}-content` } role="group" aria-labelledby={ `${dividerId}-toggle` }>
          <div className="divider-fold"><div className="divider-inner">{ children }</div></div>
        </div>
      </div>
    );
  }
  // With an end the separator is the row's first part and the control stands beside it: what a separator holds is not
  // read, so a control cannot be inside one.
  if (label && last) {
    return (
      <div id={ id } className={ cls } data-spacing={ spacing } data-variant={ dashed } data-end="" { ...restProps }>
        <div className="divider-line" data-plain="" data-label={ labelAlign === 'start' ? '' : labelAlign } role="separator" aria-label={ label }>
          { picture }
          <span className="divider-label" aria-hidden="true">{ label }</span>
          { after }
        </div>
        { last }
      </div>
    );
  }
  if (label) {
    return (
      <div id={ id } className={ cls } data-spacing={ spacing } data-variant={ dashed } data-label={ labelAlign === 'start' ? '' : labelAlign } role="separator" aria-label={ label } { ...restProps }>
        { picture }
        <span className="divider-label" aria-hidden="true">{ label }</span>
        { after }
      </div>
    );
  }
  return <hr id={ id } className={ cls } data-spacing={ spacing } data-variant={ dashed } { ...restProps } />;
}
