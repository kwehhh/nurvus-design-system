import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Divider from '../Divider/Divider';
import Icon from '../Icon/Icon';
import { TimelineDate, dayLabel, longDate, relativeDate, threadDays, timeOfDay, toDate } from '../../timeline';
import './Timeline.scss';

export type { TimelineDate } from '../../timeline';

/** `feed`: newest first, when over what. `thread`: oldest first, like a conversation. */
export type TimelineVariant = 'feed' | 'thread';

export interface TimelineEntry {
  /** Keys the entry; its place in the list when left out. */
  id?: string | number;
  /** When: a Date, a timestamp in ms or a date string, shown as "2 days ago" (a thread: "1:03 PM") with the exact date as its title. Words that are not a date ("Last week") are shown as they are. */
  date: TimelineDate;
  /** What happened, or what was said: a line or two. */
  title: React.ReactNode;
  /** Where it leads: the title becomes a link. */
  href?: string;
  /** A thread: who did it or said it, at the start of the entry's line, the time at its end. */
  author?: React.ReactNode;
  /** A thread: something that happened rather than something said ("Photos sent"). Its words follow the author on one line, and its dot is smaller. */
  event?: boolean;
  /** A thread: the accent dot, for the reader's own entry or one that is new to them. */
  marked?: boolean;
}

export interface TimelineProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The entries in the order they are read: newest first in a feed, oldest first in a thread. */
  entries: TimelineEntry[];
  /** `feed` (the default): newest first, the date over the words, a line down the whole list. `thread`: oldest first, each day named once, who and the time on one line, what they said under it. */
  variant?: TimelineVariant;
  /** Where the whole list lives ("View changelog →"). */
  moreHref?: string;
  /** The words of that link. */
  moreLabel?: React.ReactNode;
  /** Writes a date. Defaults to "2 days ago" in a feed and "1:03 PM" in a thread. */
  formatDate?: (date: Date, now: number) => React.ReactNode;
  /** A thread: writes a day's name. Defaults to "Saturday, December 5". */
  formatDay?: (date: Date, now: number) => string;
  /**
   * A thread: the time over who (`true`) or at the end of who's line (`false`). Left out, the window decides: over, to
   * 40em wide. Say it where the thread's own column is narrow in a wide window, or wide in a narrow one.
   */
  stacked?: boolean;
  /** The time "ago" counts from, in ms. Defaults to now. */
  now?: number;
  /** Custom class name. */
  className?: string;
}

/**
 * Dated entries along a line. Two forms, for two uses, very similar. A feed, newest first: a changelog, release notes, what
 * happened on a project; each entry is when (muted, "2 days ago") over what,
 * which links when it has an href, and a link to the whole list can close it.
 * A thread, oldest first: a conversation and what happened around it, read
 * forwards (FieldRun's run page); each day named once, then who and the time
 * on one line and what they said under it, the reader's own in the accent.
 * An ordered list; the line and the dots are drawn, nothing to read. Put it in
 * a Panel for a card with a title.
 */
export default function Timeline({ entries, variant = 'feed', moreHref, moreLabel = 'View all', formatDate, formatDay = dayLabel, stacked, now, className, ...restProps }: TimelineProps) {
  const at = now ?? Date.now();
  const thread = variant === 'thread';
  const write = formatDate ?? (thread ? timeOfDay : relativeDate);
  const days = thread ? threadDays(entries.map((e) => e.date)) : [];
  return (
    <div className={ classNames(className, 'timeline', CONSTANT.CLASS_PREFIX) } data-variant={ thread ? 'thread' : undefined } data-stacked={ thread && stacked !== undefined ? String(stacked) : undefined } { ...restProps }>
      <ol className="timeline-list">
        { entries.map((entry, i) => {
          const d = toDate(entry.date);
          const when = d
            ? <time className="timeline-date" dateTime={ d.toISOString() } title={ thread ? `${longDate(d)}, ${timeOfDay(d)}` : longDate(d) }>{ write(d, at) }</time>
            : <span className="timeline-date">{ String(entry.date) }</span>;
          const title = entry.href
            ? <a className="timeline-title" href={ entry.href }>{ entry.title }</a>
            : <span className="timeline-title">{ entry.title }</span>;
          if (!thread) {
            return (
              <li key={ entry.id ?? i } className="timeline-entry">
                { when }
                { title }
              </li>
            );
          }
          const day = days[i];
          return (
            <li key={ entry.id ?? i } className="timeline-entry" data-event={ entry.event ? '' : undefined } data-marked={ entry.marked ? '' : undefined } data-last={ day.ends ? '' : undefined }>
              { day.starts && d ? <Divider spacing={ 16 } label={ formatDay(d, at) } /> : null }
              <div className="timeline-item">
                <div className="timeline-head">
                  <span className="timeline-author">
                    { entry.author }
                    { entry.event ? <>{ entry.author ? ' · ' : null }{ title }</> : null }
                  </span>
                  { when }
                </div>
                { entry.event ? null : title }
              </div>
            </li>
          );
        }) }
      </ol>
      { moreHref ? (
        <a className="timeline-more" href={ moreHref }>
          { moreLabel }
          <Icon name="arrow-right" className="timeline-more-icon" />
        </a>
      ) : null }
    </div>
  );
}
