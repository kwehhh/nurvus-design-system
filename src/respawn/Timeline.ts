import classNames from 'classnames';
import CONSTANT from '../constants';
import { TimelineDate, dayLabel, longDate, relativeDate, threadDays, timeOfDay, toDate } from '../timeline';
import Divider from './Divider';
import Icon from './Icon';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Timeline/Timeline.scss';

export interface TimelineEntry {
  /** When: a Date, a timestamp in ms or a date string ("2 days ago"; a thread: "1:03 PM"); words that are not a date are shown as they are. */
  date: TimelineDate;
  /** What happened, or what was said. */
  title: Child;
  /** Where it leads: the title becomes a link. */
  href?: string;
  /** A thread: who did it or said it, at the start of the entry's line. */
  author?: Child;
  /** A thread: something that happened rather than something said; its words follow the author, its dot is smaller. */
  event?: boolean;
  /** A thread: the accent dot, for the reader's own entry or one new to them. */
  marked?: boolean;
}

export interface TimelineProps extends ElementProps {
  /** The entries in the order they are read: newest first in a feed, oldest first in a thread. */
  entries: TimelineEntry[];
  /** `feed` (the default), newest first; `thread`, oldest first, like a conversation. */
  variant?: 'feed' | 'thread';
  /** Where the whole list lives. */
  moreHref?: string;
  /** The words of that link. */
  moreLabel?: Child;
  /** Writes a date. Defaults to "2 days ago" in a feed and "1:03 PM" in a thread. */
  formatDate?: (date: Date, now: number) => Child;
  /** A thread: writes a day's name. Defaults to "Saturday, December 5". */
  formatDay?: (date: Date, now: number) => string;
  /** A thread: the time over who (`true`) or at the end of who's line (`false`). Left out, the window decides: over, to 40em wide. */
  stacked?: boolean;
  /** The time "ago" counts from, in ms. Defaults to now. */
  now?: number;
}

/** Dated entries along a line: a feed, newest first, or a thread, oldest first. Same markup as the React Timeline. */
export default function Timeline(props: TimelineProps): NurvusElement<HTMLDivElement, TimelineProps> {
  return updatable(({ entries, variant = 'feed', moreHref, moreLabel = 'View all', formatDate, formatDay = dayLabel, stacked, now, className, ...rest }: TimelineProps) => {
    const at = now ?? Date.now();
    const thread = variant === 'thread';
    const write = formatDate ?? (thread ? timeOfDay : relativeDate);
    const days = thread ? threadDays(entries.map((e) => e.date)) : [];
    return spawn<HTMLDivElement>({
      ...rest,
      className: classNames(className, 'timeline', CONSTANT.CLASS_PREFIX),
      'data-variant': thread ? 'thread' : undefined,
      'data-stacked': thread && stacked !== undefined ? String(stacked) : undefined,
      children: [
        {
          tag: 'ol',
          className: 'timeline-list',
          children: entries.map((entry, i) => {
            const d = toDate(entry.date);
            const when = d
              ? { tag: 'time', className: 'timeline-date', dateTime: d.toISOString(), title: thread ? `${longDate(d)}, ${timeOfDay(d)}` : longDate(d), children: write(d, at) }
              : { tag: 'span', className: 'timeline-date', children: String(entry.date) };
            const title = entry.href
              ? { tag: 'a', className: 'timeline-title', href: entry.href, children: entry.title }
              : { tag: 'span', className: 'timeline-title', children: entry.title };
            if (!thread) return { tag: 'li', className: 'timeline-entry', children: [when, title] };
            const day = days[i];
            return {
              tag: 'li',
              className: 'timeline-entry',
              'data-event': entry.event ? '' : undefined,
              'data-marked': entry.marked ? '' : undefined,
              'data-last': day.ends ? '' : undefined,
              children: [
                day.starts && d ? Divider({ spacing: 16, label: formatDay(d, at) }) : null,
                {
                  tag: 'div',
                  className: 'timeline-item',
                  children: [
                    {
                      tag: 'div',
                      className: 'timeline-head',
                      children: [
                        { tag: 'span', className: 'timeline-author', children: [entry.author, entry.event ? [entry.author ? ' · ' : null, title] : null] },
                        when,
                      ],
                    },
                    entry.event ? null : title,
                  ],
                },
              ],
            };
          }),
        },
        moreHref ? {
          tag: 'a',
          className: 'timeline-more',
          href: moreHref,
          children: [moreLabel, Icon({ name: 'arrow-right', className: 'timeline-more-icon' })],
        } : null,
      ],
    });
  }, props);
}
