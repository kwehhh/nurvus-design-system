import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Island/Island.scss';

export interface IslandProps extends ElementProps {
  /** What a screen reader calls it: "Your decision". */
  label: string;
  /** The main action, then what is waiting, at the start. */
  children: Child;
  /** The second action, at the right end. */
  end?: Child;
  /** It floats over the foot of what scrolls (default); false: it stays in its place. */
  floating?: boolean;
}

/** The page's decision, as plain DOM: the same <section> as the React Island. */
export default function Island(props: IslandProps): NurvusElement<HTMLElement, IslandProps> {
  return updatable(({ label, children, end, floating = true, className, ...rest }: IslandProps) => spawn<HTMLElement>({
    ...rest,
    tag: 'section',
    className: classNames(className, 'island', CONSTANT.CLASS_PREFIX),
    'aria-label': label,
    'data-floating': floating || undefined,
    children: [
      { tag: 'div', className: 'island-start', children },
      end ? { tag: 'div', className: 'island-end', children: end } : null,
    ],
  }), props);
}
