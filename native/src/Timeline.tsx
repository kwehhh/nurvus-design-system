import React from 'react';
import { Linking, Platform, Pressable, Text as RNText, View, useWindowDimensions, type GestureResponderEvent, type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import Icon from './Icon';
import { dayLabel, longDate, relativeDate, threadDays, timeOfDay, toDate, type TimelineDate } from './shared/timeline';
import { InText } from './Text';
import { corner, face, useNurvusFonts, useNurvusTheme } from './theme';
import { byKeys } from './byKeys';

export type { TimelineDate } from './shared/timeline';

/** `feed`: newest first, when over what. `thread`: oldest first, like a conversation. */
export type TimelineVariant = 'feed' | 'thread';

export interface TimelineEntry {
  /** Keys the entry; its place in the list when left out. */
  id?: string | number;
  /** When: a Date, a timestamp in ms or a date string, shown as "2 days ago" (a thread: "1:03 PM"). Words that are not a date ("Last week") are shown as they are. */
  date: TimelineDate;
  /** What happened, or what was said: a line or two of words, or anything else to draw there (photos, a card). */
  title: React.ReactNode;
  /** Where it leads: the title becomes a link. */
  href?: string;
  /** A thread: who did it or said it, at the start of the entry's line, the time at its end. */
  author?: React.ReactNode;
  /** A thread: something that happened rather than something said ("Photos sent"). Its words follow the author on one line, and its dot is smaller. */
  event?: boolean;
  /** A thread: the accent dot, for the reader's own entry or one that is new to them. */
  marked?: boolean;
  /** Names the entry's own box (its list item), to find it in a test. */
  testID?: string;
  /** Called with where the entry's own box is, to scroll to one entry. Nothing drawn changes. */
  onLayout?: (event: LayoutChangeEvent) => void;
}

export interface TimelineProps extends Omit<ViewProps, 'children' | 'style'> {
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
   * 640 wide. Say it where the thread's own column is narrow in a wide window, or wide in a narrow one.
   */
  stacked?: boolean;
  /** The time "ago" counts from, in ms. Defaults to now. */
  now?: number;
  /**
   * Called when a title that has an href, or the link to the whole list, is pressed, with its href. Call
   * `event.preventDefault()` in it to go there yourself (a screen of the app); else a phone opens it with Linking, and
   * the web follows its link.
   */
  onNavigate?: (href: string, event: GestureResponderEvent) => void;
  /** React Native styles for the list, after NURVUS's (an app's own margin, say). */
  style?: StyleProp<ViewStyle>;
}

/** "2 days ago", as NURVUS writes it; in plain English where the phone's JavaScript has no Intl.RelativeTimeFormat (an older Hermes). */
const ago = (date: Date, now: number): string => {
  try { return relativeDate(date, now); } catch { /* no Intl.RelativeTimeFormat */ }
  const span = Math.abs(now - date.getTime());
  const past = now >= date.getTime();
  const steps: [number, string][] = [[365 * 86400e3, 'year'], [30 * 86400e3, 'month'], [7 * 86400e3, 'week'], [86400e3, 'day'], [3600e3, 'hour'], [60e3, 'minute']];
  for (const [ms, name] of steps) {
    if (span < ms) continue;
    const n = Math.floor(span / ms);
    return past ? `${n} ${name}${n === 1 ? '' : 's'} ago` : `in ${n} ${name}${n === 1 ? '' : 's'}`;
  }
  return past ? 'just now' : 'now';
};

const words = (node: React.ReactNode): node is string | number => typeof node === 'string' || typeof node === 'number';

/**
 * Declared here, not inside Timeline: a part made anew on each draw is a new part to React, which would take down and
 * put back everything an entry holds (a photo grid, a field with words in it) each time the list is drawn again.
 */
/** An entry's words: in the type given; a link when it has an href. Anything that is not words is drawn as it is. */
const Title = ({ entry, type, go, ring }: { entry: TimelineEntry; type: TextStyle; go: (href: string) => (event: GestureResponderEvent) => void; ring: ViewStyle }) => {
  const [lit, setLit] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  if (!entry.href) return words(entry.title) ? <RNText style={ type }>{ entry.title }</RNText> : <InText.Provider value={ false }>{ entry.title }</InText.Provider>;
  const link = {
    role: 'link', href: entry.href, onPress: go(entry.href),
    onHoverIn: () => setLit(true), onHoverOut: () => setLit(false), onMouseEnter: () => setLit(true), onMouseLeave: () => setLit(false),
    onFocus: (event: { target?: { matches?: (selector: string) => boolean } }) => { let keys = true; try { keys = event.target?.matches?.(':focus-visible') ?? true; } catch { keys = true; } setFocused(keys); },
    onBlur: () => setFocused(false),
  } as object;
  return words(entry.title)
    ? <RNText { ...link } style={ [type, lit ? { textDecorationLine: 'underline' } : null, focused ? ring as TextStyle : null] }>{ entry.title }</RNText>
    : <Pressable { ...link } style={ focused ? ring : null }>{ entry.title }</Pressable>;
};


// Timeline.scss. A feed: the entries 24 in from the start, 16 apart; each its date (14/20, muted) 4 over its words
// (16/24); a 10 dot in border-strong on the date's line, and one hairline down the dots' middle from the first to the
// list's end, past the link to the whole list (14/20, muted, an arrow of 16 after it, 16 under the list).
// A thread: each day named once (a rule with the day's name at its start, 16 above and below; nothing above the
// first); an entry 24 in from the start: who (14/20, muted) and the time at the line's end, then what was said (16/24),
// 4 under, 24 to the next; an 8 dot on the line of who and when (the accent for a marked one), and a hairline from 4
// under it to the entry's foot; a day's last ends at its last words. Something that happened: who, a middle dot and
// what, on one line; a 6 dot; 16 to the next; a day's last has no line (on a phone, to 640 wide, it has: the time goes
// above who there, so a long name keeps the width, and the entry is two lines).
/**
 * Dated entries along a line. Two forms. A feed, newest first: a changelog, what happened on a project; each entry
 * is when (muted, "2 days ago") over what, which is a link when it has an href, and a link to the whole list can
 * close it. A thread, oldest first: a conversation and what happened around it, read forwards; each day named once,
 * then who and the time on one line and what they said under it, the reader's own in the accent. Screen readers
 * hear a list; the line and the dots are drawn, nothing to read.
 */
export default function Timeline({ entries, variant = 'feed', moreHref, moreLabel = 'View all', formatDate, formatDay = dayLabel, stacked, now, onNavigate, style, ...restProps }: TimelineProps) {
  const { colors, look } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width } = useWindowDimensions();
  const web = Platform.OS === 'web';
  const at = now ?? Date.now();
  const thread = variant === 'thread';
  const phone = stacked ?? width <= 640;
  const write = formatDate ?? (thread ? timeOfDay : ago);
  const days = thread ? threadDays(entries.map((e) => e.date)) : [];
  const small: TextStyle = { ...face('sans', '400', fonts), fontSize: 14, lineHeight: 20, color: colors['text-muted'] };
  const body: TextStyle = { ...face('sans', '400', fonts), fontSize: 16, lineHeight: 24, color: colors.text };
  const line = (top: number, bottom: number): ViewStyle => ({ position: 'absolute', top, bottom, left: 4.5, width: 1, backgroundColor: colors.border });
  const ring = { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2, borderRadius: corner(2, look) } as ViewStyle;

  const go = (href: string) => (event: GestureResponderEvent) => {
    onNavigate?.(href, event);
    // The web follows its link itself (unless onNavigate stopped it); a phone opens it here.
    if (web || event.isDefaultPrevented?.()) return;
    Linking.openURL(href).catch(() => {
      // eslint-disable-next-line no-console
      console.warn(`[@nurvus/native] Timeline: nothing opens "${href}". For a screen in the app, go there in onNavigate and call event.preventDefault().`);
    });
  };

  // A plain function, not a part: nothing of its own to keep, and nothing to take down when the list is drawn again.
  const when = (entry: TimelineEntry) => {
    const d = toDate(entry.date);
    const said = d ? write(d, at) : String(entry.date);
    // The exact date, which the web shows as the time's title, is what a screen reader hears.
    return <RNText aria-label={ d ? (thread ? `${longDate(d)}, ${timeOfDay(d)}` : `${typeof said === 'string' ? `${said}, ` : ''}${longDate(d)}`) : undefined } numberOfLines={ thread ? 1 : undefined } style={ [small, thread ? { flexShrink: 0 } : null] }>{ said }</RNText>;
  };

  return (
    <View testID="nurvus-timeline" style={ [thread ? null : { paddingLeft: 24 }, style] } { ...restProps }>
      { thread ? null : <View style={ line(10, 0) } /> }
      <View role="list" style={ thread ? null : { gap: 16 } }>
        { entries.map((entry, i) => {
          if (!thread) {
            return (
              <View key={ entry.id ?? i } role="listitem" testID={ entry.testID } onLayout={ entry.onLayout } style={ { gap: 4 } }>
                <View style={ { position: 'absolute', top: 5, left: -24, width: 10, height: 10, borderRadius: 5, backgroundColor: colors['border-strong'] } } />
                { when(entry) }
                <Title entry={ entry } type={ body } go={ go } ring={ ring } />
              </View>
            );
          }
          const day = days[i];
          const d = toDate(entry.date);
          const event = !!entry.event;
          const dot = event ? 6 : 8;
          // A day's last entry: its line stops at its last words; a last event has none on a desk (one line, nothing to run beside).
          const foot = event ? 16 : 24;
          const drawn = !(day.ends && event && !phone);
          return (
            <View key={ entry.id ?? i } role="listitem" testID={ entry.testID } onLayout={ entry.onLayout }>
              { day.starts && d ? (
                <View accessible role="separator" aria-label={ formatDay(d, at) } style={ { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: i ? 16 : 0, marginBottom: 16 } }>
                  <RNText aria-hidden style={ [small, face('sans', '500', fonts), { flexShrink: 0 }] }>{ formatDay(d, at) }</RNText>
                  <View style={ { flex: 1, height: 1, backgroundColor: colors.border } } />
                </View>
              ) : null }
              <View style={ { gap: 4, paddingLeft: 24, paddingBottom: foot } }>
                <View style={ { position: 'absolute', top: event ? 7 : 6, left: event ? 2 : 1, width: dot, height: dot, borderRadius: dot / 2, backgroundColor: entry.marked ? colors.accent : colors['border-strong'] } } />
                { drawn ? <View style={ line(event ? 17 : 18, day.ends ? foot : 0) } /> : null }
                <View style={ phone ? { flexDirection: 'column-reverse', alignItems: 'flex-start' } : { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 } }>
                  { words(entry.author) || entry.author == null ? (
                    <RNText style={ [small, phone ? null : { flex: 1, minWidth: 0 }] }>
                      { entry.author }
                      { event && (words(entry.title) || entry.href) ? <>{ entry.author ? ' · ' : null }{ <Title entry={ entry } type={ small } go={ go } ring={ ring } /> }</> : null }
                    </RNText>
                  ) : (
                    <View style={ [{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }, phone ? null : { flex: 1, minWidth: 0 }] }>
                      { entry.author }
                      { event ? <><RNText style={ small }>{ ' · ' }</RNText><Title entry={ entry } type={ small } go={ go } ring={ ring } /></> : null }
                    </View>
                  ) }
                  { when(entry) }
                </View>
                { event ? ((words(entry.author) || entry.author == null) && !words(entry.title) && !entry.href ? <Title entry={ entry } type={ small } go={ go } ring={ ring } /> : null) : <Title entry={ entry } type={ body } go={ go } ring={ ring } /> }
              </View>
            </View>
          );
        }) }
      </View>
      { moreHref ? (
        <Pressable
          testID="nurvus-timeline-more"
          role="link"
          { ...({ href: moreHref } as object) }
          onPress={ go(moreHref) }
          style={ (state) => [{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 16 }, byKeys((state as typeof state & { focused?: boolean }).focused) ? ring : null] as StyleProp<ViewStyle> }
        >
          { (state) => {
            const lit = state.pressed || !!(state as typeof state & { hovered?: boolean }).hovered;
            return (
              <>
                <RNText style={ [small, lit ? { color: colors.text, textDecorationLine: 'underline' } : null] }>{ moreLabel }</RNText>
                <Icon name="arrow-right" size={ 16 } color={ lit ? colors.text : colors['text-muted'] } />
              </>
            );
          } }
        </Pressable>
      ) : null }
    </View>
  );
}
