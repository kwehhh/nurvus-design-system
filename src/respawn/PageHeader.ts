import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, ElementProps, Child } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/PageHeader/PageHeader.scss';

export type PageHeaderLevel = 1 | 2 | 3;
export type PageHeaderDescriptionSize = 'medium' | 'small';

export interface PageHeaderProps extends ElementProps {
  /** The page's name: its one big heading. */
  title?: Child;
  /** A short line over the title, in small capitals: where the page sits. */
  eyebrow?: Child;
  /** A line or two under the title: what the page is for, or when it was last updated. */
  description?: Child;
  /** The description's size: medium (the body role, 16; the default) or small (the caption role, 14 on 20), for a header over a dense page of small type. */
  descriptionSize?: PageHeaderDescriptionSize;
  /** Buttons at the right of the title; they wrap under it on a phone. */
  actions?: Child;
  /** The title's heading level: 1 (the page's h1) if you leave it out. */
  level?: PageHeaderLevel;
  /** Anything under the header's words: a toggle for the period, filters. */
  children?: Child;
}

/** The top of a page: eyebrow, title (its h1), description, actions and anything under it. The same markup as the React PageHeader. */
export default function PageHeader(props: PageHeaderProps = {}): NurvusElement<HTMLDivElement, PageHeaderProps> {
  return updatable(({ title, eyebrow, description, descriptionSize = 'medium', actions, level = 1, children, className, ...rest }: PageHeaderProps) => spawn<HTMLDivElement>({
    className: classNames(className, 'page-header', CONSTANT.CLASS_PREFIX),
    ...rest,
    tag: 'div',
    children: [
      {
        className: 'page-header-top',
        children: [
          {
            className: 'page-header-text',
            children: [
              eyebrow ? { tag: 'p', className: 'page-header-eyebrow', children: eyebrow } : null,
              { tag: `h${level}`, className: 'page-header-title', children: title },
              description ? { tag: 'p', className: 'page-header-description', 'data-size': descriptionSize === 'small' ? 'small' : undefined, children: description } : null,
            ],
          },
          actions ? { className: 'page-header-actions', children: actions } : null,
        ],
      },
      children ? { className: 'page-header-more', children } : null,
    ],
  }), props);
}
