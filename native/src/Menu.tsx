import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Text as RNText, View, type GestureResponderEvent, type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { Pressable } from './Reach';
import Icon, { type IconName } from './Icon';
import { ownMark } from './ownMark';
import { seeThrough } from './color';
import metrics from './shared/menuMetrics.json';
import buttonMetrics from './shared/metrics.json';
import { HoldRing, useHoldRing } from './HoldRing';
import { groupId, isGroup, menuGroups, menuKind, menuOpenState, ownPageCounts, sectionId, type MenuSize } from './shared/menuState';
import { corner, face, typeStyle, useNurvusFonts, useNurvusTheme, type NurvusFonts, type NurvusTheme } from './theme';
import { touch } from './touch';
import { WingsBars as Wings, WINGS_MS } from './Wings';
import { byKeys } from './byKeys';

export type { MenuSize };
/** What a Menu is: 'nav' (links to go to) or 'actions' (commands). The web's third, 'tree' (rows to pick, like layers), is not in React Native yet. */
export type MenuKind = 'nav' | 'actions';
/** How the current page's row is marked: 'bar' (its tint and a small accent bar beside it) or 'outline' (its tint and a thin accent edge round it). */
export type MenuCurrentStyle = 'bar' | 'outline';

export interface MenuItem {
  /** What the item says. */
  label: React.ReactNode;
  /** Makes the item a link to this address: a press calls the Menu's onNavigate with it. The item whose href equals `current` is marked as the current page. */
  href?: string;
  /** Makes the item a button that calls this (an action: "Duplicate", "Sign out"). */
  onSelect?: (event: GestureResponderEvent) => void;
  /** Shows the item but stops it working (actions only). */
  disabled?: boolean;
  /**
   * A second action for the same row, when it is held `holdTime` (1 s): the long press. The ring a Button draws
   * fills inside the row from 0.3 s, and letting go does not also call onNavigate or onSelect. A shortcut, never the
   * only way: give the same action another way. Rows that are a link or a button; not a nested group's title or a
   * disabled row. As @nurvus/ui's.
   */
  onHold?: () => void;
  /** With onHold: how long to hold, in ms; 1000 (Button's metrics.json hold.time) unless set. */
  holdTime?: number;
  /**
   * Actions: makes the item a choice, on or off, as a filter is ("In progress"). Screen readers hear a choice,
   * "checked" or "not checked"; a check marks the one on, at the row's end. Give it to every item of the group, true on one.
   */
  checked?: boolean;
  /** A short word or number at the row's end, muted: how many there are ("7"), a shortcut. Navigation and actions. */
  meta?: React.ReactNode;
  /** An icon at the row's start, 16 and in the muted text colour, 8 from the words: an icon's name, or your own element (an app's mark), set 16 tall with its width its own. Decorative: the words name the row. As @nurvus/ui's: give your mark MENU_ICON_HEIGHT. */
  icon?: IconName | React.ReactElement;
  /** Draws a hairline above this item, to split a section into groups. */
  divider?: boolean;
  /** Navigation: child items, which make this item a nested group that opens and closes like a section, as deep as you like. With an `href` its label is a link too. */
  items?: MenuItem[];
  /** Navigation, a nested group: a stable id for its open state. Defaults to its section's id and its label ("settings-advanced"). */
  id?: string;
}

export interface MenuSection {
  /** Stable id: names the section's open state. Defaults to the title. */
  id?: string;
  /**
   * The section heading. Optional: a section without one draws no heading, and in navigation its items always show
   * (an app's Notes, Reminders, Archive at the top). In actions it is the group's label ("Appearance"), not a button.
   */
  title?: React.ReactNode;
  /**
   * Navigation: false keeps the section open, its heading a label ("Labels") with no chevron, its items flush with
   * the heading's words. Defaults to true: the heading opens and closes the section.
   */
  collapsible?: boolean;
  /** Actions: draws a hairline above this section, to split the menu into groups (a labelled group included). */
  divider?: boolean;
  /** Makes the heading a link too (e.g. to the section's overview page). */
  href?: string;
  /** The section's items. */
  items: MenuItem[];
}

export interface MenuProps extends Omit<ViewProps, 'children' | 'style' | 'id'> {
  /**
   * What the menu is, which decides what screen readers hear: 'nav' (links: a navigation landmark) or 'actions'
   * (commands: a menu of buttons). Left out, it follows the props: navigation if any item has an href, actions if none has.
   */
  kind?: MenuKind;
  /** Navigation and actions: the sections, in order. */
  sections?: MenuSection[];
  /** Navigation: the href of the page being shown. Its link is marked, and its section (and nested group) opens. */
  current?: string;
  /** Navigation: which sections and nested groups start open: true (all), false (none) or a map of id → open. Defaults to all. */
  defaultOpen?: boolean | Record<string, boolean>;
  /**
   * Navigation: whether a section's (or nested group's) own page, the one its title links to, opens it. True (the
   * default): it does, as a page inside it does. False, or a map of id → false for the ones it is for: only a page
   * inside it opens it, so on its own page it stays as `defaultOpen` says; for a title whose page is not about its
   * items, such as an app's first screen under the first section's name. Its title is still marked as the current
   * page, and a press on it there still folds and unfolds it.
   */
  ownPageOpens?: boolean | Record<string, boolean>;
  /** Navigation: called when a section or nested group opens or closes (e.g. to remember it). */
  onToggle?: (id: string, open: boolean) => void;
  /**
   * Navigation: called when any link is pressed, with its href and the press. A phone has no addresses of its own, so
   * this is where the app goes there (Expo Router: `router.push(href)`) and closes its drawer.
   */
  onNavigate?: (href: string, event: GestureResponderEvent) => void;
  /**
   * Navigation: where each section's chevron sits. 'start' (the default): before the title, with a guide line down the
   * open section's items. 'end': after the title. Either way it is the wings: down when closed and up when open, its
   * two bars swinging past each other in 0.3s; when the phone asks for less motion it jumps.
   */
  chevron?: 'start' | 'end';
  /**
   * Navigation: how the current page's row is marked. 'bar' (the default): its tint and a small accent bar beside it, as
   * GitHub Primer's NavList. 'outline': its tint and a thin accent edge round it, no bar (WordMe.sh's).
   */
  currentStyle?: 'bar' | 'outline';
  /**
   * Navigation and actions: how tall the rows are. 'small' (the default): 28, 14px words, for a desk sidebar with many
   * links. 'medium': 40, 16px words, a medium Button's height, for a menu of a few places. On a touch screen (a phone
   * always is one) small rows grow to 40 too, their words and corners as they are (a finger needs 40; the 4 between rows
   * stays dead). Sizes: metrics.json.
   */
  size?: MenuSize;
  /**
   * Navigation and actions: when the rows' `meta` shows. 'always' (the default), or 'hover': only on the row under the
   * pointer or with keyboard focus (a label's count of notes), so a long list stays quiet. Where
   * nothing can point (a touch screen, a phone always) it always shows. Screen readers hear it either way; it keeps its place.
   */
  showMeta?: 'always' | 'hover';
  /** What screen readers call the menu ("Pages", "Actions"). */
  label?: string;
  /** Prefix for the ids inside (each section’s list is `<id>-<section id>`). Defaults to "menu". A menu of actions also carries it. */
  id?: string;
  /** React Native styles for the menu, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Menu.scss and metrics.json (copied, never retyped). Rows (metrics.json): small 28 (14/20 words, 4 above and below, 6
// corners), medium 40 (16/24, 8, 12 corners), 12 at the right; 4 between two rows, dead (a press there opens nothing);
// on a touch screen a small row takes a 24 line and 8 above and below (40). Words muted; under the pointer or a finger
// row-hover and the text colour, pressed row-pressed (each theme's own); the current page accent-soft, the text colour at 500, and its mark: 'bar', a small
// accent bar beside it (4 × 18, 8 out, round 2; on the guide line 2 wide, the row's height less 2 at each end), or
// 'outline', a 1px edge of the accent at 24% inside it. An icon 16, muted, 8 from the words, on the first line. A list's
// first row 4 down, its last 8 above the next section, which is 8 further; a divider 8 above, a hairline, 8 below.
// Section titles 600 in the text colour, 10 in; with the chevron at the start the wings sit 12 in, the words 30 in, a
// hairline guide 12 in down the open list, its rows 20 in with their words 16 further. A section that doesn't fold
// (no title, or collapsible false): no chevron, no guide, the rows 10 in, the title a label (12/16 capitals at 600,
// muted, 0.04em apart; with icons in the rows 13/20 at 500 in the text colour). A nested group 12 in, its title muted
// at 400. Actions: the rows in the text colour, 10 in, labels muted (with icons, 34 in, 13/20 at 500), a hairline above
// a section (divider), a count and a check at the row's end (choices: the one on at 500, the check in the accent). A
// count (meta) at a link's end too, as an action's; with showMeta="hover" and a pointer, only on the row
// pointed at or focused (opacity: it keeps its place); a phone, with no pointer, always shows it.
const ROW = metrics.sizes;
const BETWEEN = metrics.between;
const TITLE_IN = 10;
const START = { guide: 12, rows: 20, words: 16, title: 30, nestedTitle: 24, nested: 12 };
const TOGGLE = 24;
// A section folds in the time its chevron takes (Wings.tsx: shared/motion.json, wings.fold), so the two end together.
const SPEED = WINGS_MS;
// The fold's ease: fast away, a soft landing (Menu.scss, $menu-soft).
const FOLD_EASE = Easing.bezier(0.2, 0, 0, 1);
// The cascade, Menu.scss's numbers: opening, each row fades in (250) and settles 6 down into place (in the fold's 300),
// 25 after the row above; the 14th row on come in together. Folding, they all go in 120.
const CASCADE = { step: 25, rows: 13, fade: 250, rise: 6, away: 120 };
const CASCADE_MS = CASCADE.rows * CASCADE.step + SPEED;

/** A size's rows, as this screen draws them: a small row grows to 40 on a touch screen. */
function rowsOf(size: MenuSize) {
  const m = ROW[size] ?? ROW.small;
  const finger = size !== 'medium' && touch();
  return {
    fontSize: m.fontSize,
    lineHeight: finger ? metrics.touchLineHeight : m.lineHeight,
    paddingY: finger ? metrics.touchPaddingY : m.paddingY,
    radius: m.radius,
    paddingStart: m.paddingStart,
    paddingEnd: m.paddingEnd,
  };
}
type Rows = ReturnType<typeof rowsOf>;

/** Whether the phone (or the browser) asks for less motion: then a section and its chevron jump. */
function useStill(): boolean {
  const [still, setStill] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((on) => { if (live) setStill(on); });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (on: boolean) => setStill(on));
    return () => {
      live = false;
      sub?.remove();
    };
  }, []);
  return still;
}

/** The current page, for screen readers: the web's aria-current="page" through react-native-web, "selected" on a phone. */
const currentPage = (on: boolean): object => (on ? (Platform.OS === 'web' ? { 'aria-current': 'page' } : { 'aria-selected': true }) : {});

/** A keyboard's focus on the web (react-native-web): the accent ring, 2 wide, inside the row, as :focus-visible. */
const ring = (colors: NurvusTheme['colors']): ViewStyle => ({ outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: -2 } as ViewStyle);

const fill: ViewStyle = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'none' };

/**
 * One component for lists of things to go to or do, drawn with React Native. The items decide what it is, and screen
 * readers hear it that way:
 *  - links: navigation (sections that open and close, nested groups as deep as you like, the current page marked);
 *  - actions: a menu of commands (choices with a check, counts, dividers).
 * A press on a link calls onNavigate(href); the app goes there.
 */
export default function Menu(props: MenuProps) {
  const kind = menuKind(props) === 'actions' ? 'actions' : 'nav';
  const { label = kind === 'actions' ? 'Actions' : 'Pages', ...rest } = props;
  return kind === 'actions' ? <MenuActions label={ label } { ...rest } /> : <MenuNav label={ label } { ...rest } />;
}

interface NavContext {
  open: Record<string, boolean>;
  toggle: (gid: string) => void;
  current?: string;
  onNavigate?: (href: string, event: GestureResponderEvent) => void;
  ownPageOpens: boolean | Record<string, boolean>;
  start: boolean;
  outline: boolean;
  rows: Rows;
  colors: NurvusTheme['colors'];
  fonts: NurvusFonts;
  still: boolean;
  id: string;
  /** showMeta="hover", where a pointer can hover (not a touch screen): the count only on the row pointed at or focused. */
  metaOnHover: boolean;
}

function MenuNav({
  kind: _kind,
  sections = [],
  current,
  defaultOpen = true,
  ownPageOpens = true,
  onToggle,
  onNavigate,
  chevron = 'start',
  currentStyle = 'bar',
  size = 'small',
  showMeta = 'always',
  label,
  id = 'menu',
  style,
  ...restProps
}: MenuProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const still = useStill();
  // The current page's section (and group) starts open, whatever defaultOpen says.
  const [open, setOpen] = useState<Record<string, boolean>>(() => menuOpenState(sections, current, defaultOpen, ownPageOpens));

  // Navigating into a closed section or group opens it, so the current page is always in sight.
  useEffect(() => {
    const closed = menuGroups(sections, current, ownPageOpens).filter(([gid, home]) => home && open[gid] === false);
    if (closed.length) setOpen((was) => ({ ...was, ...Object.fromEntries(closed.map(([gid]) => [gid, true])) }));
  }, [current]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (gid: string) => {
    const next = open[gid] === false;
    setOpen((was) => ({ ...was, [gid]: next }));
    if (onToggle) onToggle(gid, next);
  };
  const ctx: NavContext = { open, toggle, current, onNavigate, ownPageOpens, start: chevron !== 'end', outline: currentStyle === 'outline', rows: rowsOf(size), colors, fonts, still, id, metaOnHover: showMeta === 'hover' && !touch() };

  return (
    <View role="navigation" aria-label={ label } style={ [{ alignSelf: 'stretch' }, style] } { ...restProps }>
      { sections.map((section, s) => {
        const between = s ? { marginTop: 8 } : null;
        if (section.title === undefined || section.title === null || section.collapsible === false) {
          const sid = sectionId({ id: section.id, title: section.title ?? `section-${s + 1}` });
          return <View key={ sid } style={ between }><NavPlain ctx={ ctx } section={ section } sid={ sid } /></View>;
        }
        const gid = sectionId(section);
        return <View key={ gid } style={ between }><NavGroup ctx={ ctx } gid={ gid } title={ section.title } href={ section.href } items={ section.items } nested={ false } /></View>;
      }) }
    </View>
  );
}

/**
 * A section that doesn't fold: no title (its items always show), or collapsible false (its title a label). Screen
 * readers hear a titled one as a group by its title (the web's role="group"); on a phone the title is a heading too, so
 * VoiceOver's and TalkBack's heading jumps find it.
 */
function NavPlain({ ctx, section, sid }: { ctx: NavContext; section: MenuSection; sid: string }) {
  const { colors, fonts, rows, current } = ctx;
  const titled = section.title !== undefined && section.title !== null;
  const icons = section.items.some((item) => item.icon);
  const label: TextStyle = icons
    ? { fontSize: 13, lineHeight: 20, ...face('sans', '500', fonts), color: colors.text }
    : { ...typeStyle('eyebrow', 0, fonts), color: colors['text-muted'] };
  return (
    <View role={ titled ? 'group' : undefined } aria-label={ titled && typeof section.title === 'string' ? section.title : undefined }>
      { titled ? (
        section.href ? (
          <Title ctx={ ctx } href={ section.href } active={ current === section.href } nested={ false } padLeft={ TITLE_IN }>{ section.title }</Title>
        ) : (
          <RNText role={ Platform.OS === 'web' ? undefined : 'heading' } style={ [label, { paddingTop: 4, paddingBottom: 4, paddingRight: rows.paddingEnd, paddingLeft: TITLE_IN }] }>{ section.title }</RNText>
        )
      ) : null }
      <View nativeID={ `${ctx.id}-${sid}` }>
        { section.items.map((item, i) => <NavLi key={ item.href || i } ctx={ ctx } item={ item } gid={ sid } last={ i === section.items.length - 1 } plain />) }
      </View>
    </View>
  );
}

/** A section, or a nested group (an item with items): a heading that opens and closes its list. */
function NavGroup({ ctx, gid, title, href, items, nested }: { ctx: NavContext; gid: string; title: React.ReactNode; href?: string; items: MenuItem[]; nested: boolean }) {
  const { look: themeLook } = useNurvusTheme();
  const { colors, start, rows, open, toggle, current, still } = ctx;
  const shown = open[gid] !== false;
  // 0 closed, 1 open: the wings turn and the list folds on it, together, in 0.3s.
  const t = useRef(new Animated.Value(shown ? 1 : 0)).current;
  // The rows' own clock, in ms since the section began to open (CASCADE): each row reads its turn from it.
  const rise = useRef(new Animated.Value(shown ? CASCADE_MS : 0)).current;
  const [moving, setMoving] = useState(false);
  const [height, setHeight] = useState<number | null>(null);
  const was = useRef(shown);
  useEffect(() => {
    if (was.current === shown) return;
    was.current = shown;
    if (still) {
      t.setValue(shown ? 1 : 0);
      rise.setValue(shown ? CASCADE_MS : 0);
      setMoving(false);
      return;
    }
    setMoving(true);
    Animated.timing(rise, { toValue: shown ? CASCADE_MS : 0, duration: shown ? CASCADE_MS : CASCADE.away, easing: Easing.linear, useNativeDriver: false }).start();
    Animated.timing(t, { toValue: shown ? 1 : 0, duration: SPEED, easing: Easing.linear, useNativeDriver: false }).start(({ finished }) => {
      if (finished) setMoving(false);
    });
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps

  const named = `${shown ? 'Hide' : 'Show'} ${String(title)}`;
  const toggleButton = (
    <Pressable
      role="button"
      aria-label={ named }
      aria-expanded={ shown }
      // 24 to the eye; to a finger 8 more above, below and before it (40 tall), 4 after, up to its title's own edge.
      hitSlop={ touch() ? { top: 8, bottom: 8, left: 8, right: 4 } : undefined }
      onPress={ () => toggle(gid) }
      style={ (state) => {
        const { hovered, pressed, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        return [{ width: TOGGLE, height: TOGGLE, borderRadius: corner(6, themeLook), flexShrink: 0, backgroundColor: pressed ? colors['row-pressed'] : hovered ? colors['row-hover'] : 'transparent' }, byKeys(focused) ? ring(colors) : null];
      } }
    >
      { (state) => <Wings t={ t } color={ (state as typeof state & { hovered?: boolean }).hovered || state.pressed ? colors.text : colors['text-muted'] } at={ { left: TOGGLE / 2 } } /> }
    </Pressable>
  );

  return (
    <View>
      <View style={ { flexDirection: 'row', alignItems: 'center', gap: nested && start ? 0 : 4 } }>
        { href ? (
          <>
            { start ? toggleButton : null }
            <Title ctx={ ctx } href={ href } active={ current === href } nested={ nested } expanded={ shown } ownPage={ ownPageCounts(ctx.ownPageOpens, gid) } onToggle={ () => toggle(gid) } padLeft={ start ? 2 : TITLE_IN }>{ title }</Title>
            { start ? null : toggleButton }
          </>
        ) : (
          <Title ctx={ ctx } nested={ nested } expanded={ shown } onToggle={ () => toggle(gid) } padLeft={ start ? (nested ? START.nestedTitle : START.title) : TITLE_IN } padRight={ start ? rows.paddingEnd : TOGGLE } wings={ t }>{ title }</Title>
        ) }
      </View>
      <Animated.View
        style={ [
          { display: shown || moving ? 'flex' : 'none' },
          moving ? { overflow: 'hidden', height: height === null ? 0 : t.interpolate({ inputRange: [0, 1], outputRange: [0, height], easing: FOLD_EASE }) } : null,
        ] }
      >
        <View nativeID={ `${ctx.id}-${gid}` } onLayout={ (e) => setHeight(e.nativeEvent.layout.height) }>
          { start ? <View style={ { position: 'absolute', top: BETWEEN, bottom: 8, left: START.guide - 0.5, width: 1, backgroundColor: colors.border } } /> : null }
          { items.map((item, i) => {
            const at = Math.min(i, CASCADE.rows) * CASCADE.step;
            return (
              <Animated.View
                key={ item.href || i }
                style={ {
                  opacity: rise.interpolate({ inputRange: [at, at + CASCADE.fade], outputRange: [0, 1], extrapolate: 'clamp' }),
                  transform: [{ translateY: rise.interpolate({ inputRange: [at, at + SPEED], outputRange: [-CASCADE.rise, 0], extrapolate: 'clamp', easing: FOLD_EASE }) }],
                } }
              >
                <NavLi ctx={ ctx } item={ item } gid={ gid } last={ i === items.length - 1 } plain={ false } />
              </Animated.View>
            );
          }) }
        </View>
      </Animated.View>
    </View>
  );
}

/** One place in a list: a row (a link or a button), or a nested group. */
function NavLi({ ctx, item, gid, last, plain }: { ctx: NavContext; item: MenuItem; gid: string; last: boolean; plain: boolean }) {
  const { colors, start } = ctx;
  const group = isGroup(item);
  // With the chevron at the start the rows sit 20 in, right of the guide line; a divider starts where they do.
  const left = start && !plain ? (group ? (item.divider ? START.rows : 0) : START.rows) : 0;
  return (
    <View
      style={ [
        { marginTop: item.divider ? 8 : BETWEEN, marginBottom: last ? 8 : 0, marginLeft: left },
        item.divider ? { paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border } : null,
      ] }
    >
      { group ? (
        <View style={ { marginLeft: START.nested - left } }>
          <NavGroup ctx={ ctx } gid={ groupId(item, gid) } title={ item.label } href={ item.href } items={ item.items as MenuItem[] } nested />
        </View>
      ) : (
        <NavRow ctx={ ctx } item={ item } plain={ plain } />
      ) }
    </View>
  );
}

/** A section's or a group's title: a link (href), the toggle itself (onToggle, with the wings), or a link beside the toggle. */
function Title({ ctx, children, href, active = false, nested, expanded, ownPage = true, onToggle, padLeft, padRight, wings }: {
  ctx: NavContext; children: React.ReactNode; href?: string; active?: boolean; nested: boolean; expanded?: boolean; ownPage?: boolean; onToggle?: () => void; padLeft: number; padRight?: number; wings?: Animated.Value;
}) {
  const { look: themeLook } = useNurvusTheme();
  const { colors, fonts, rows, onNavigate, start } = ctx;
  const a11y = href ? { role: 'link' as const, ...currentPage(active) } : { role: 'button' as const, 'aria-expanded': expanded };
  return (
    <Pressable
      { ...a11y }
      onPress={ (e) => {
        // A name that is a link opens its page and its section; pressed again on that page, it folds the section.
        if (href && active && onToggle) onToggle();
        // Where ownPageOpens says false its own page does not open it, so going there leaves it as it is.
        else if (href) { if (ownPage && expanded === false) onToggle?.(); onNavigate?.(href, e); }
        else onToggle?.();
      } }
      style={ (state) => {
        const { hovered, pressed, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        return [
          {
            flex: 1,
            minWidth: 0,
            paddingTop: rows.paddingY,
            paddingBottom: rows.paddingY,
            paddingLeft: padLeft,
            paddingRight: padRight ?? rows.paddingEnd,
            borderRadius: corner(rows.radius, themeLook),
            backgroundColor: active ? colors['accent-soft'] : pressed ? colors['row-pressed'] : hovered ? colors['row-hover'] : 'transparent',
          },
          byKeys(focused) ? ring(colors) : null,
        ];
      } }
    >
      { (state) => {
        const lit = (state as typeof state & { hovered?: boolean }).hovered || state.pressed || active;
        // A nested group's title is muted at 400, as the rows round it; under the pointer, or current, the text colour.
        const ink = nested && !lit ? colors['text-muted'] : colors.text;
        return (
          <>
            { wings ? <Wings t={ wings } color={ ink } at={ start ? { left: START.guide } : { right: 17 } } /> : null }
            <RNText style={ { fontSize: rows.fontSize, lineHeight: rows.lineHeight, ...face('sans', nested ? '400' : '600', fonts), color: ink } }>{ children }</RNText>
          </>
        );
      } }
    </Pressable>
  );
}

// A row's icon: a named icon at 16, or the app's own mark as given (16 tall, its width its own), in the row's icon
// colour unless it has one, on the first line's middle.
function rowIcon(icon: MenuItem['icon'], color: string, lineHeight: number): React.ReactNode {
  if (!icon) return null;
  return typeof icon === 'string'
    ? <Icon name={ icon } size={ 16 } color={ color } style={ { flexShrink: 0, marginTop: (lineHeight - 16) / 2 } } />
    : <View aria-hidden style={ { flexShrink: 0, height: 16, justifyContent: 'center', marginTop: (lineHeight - 16) / 2 } }>{ ownMark(icon, color) }</View>;
}

/**
 * An item's hold on its row (onHold; the web's useHold.ts on a Menu row): Pressable's long press after holdTime, which
 * also keeps the press that follows from running, and Button's ring, drawn inside the row (`ring`). Off (no onHold,
 * or a disabled row): no props and no ring.
 */
function useRowHold(item: MenuItem, off: boolean) {
  const holds = !!item.onHold && !off;
  const holdFor = item.holdTime ?? buttonMetrics.hold.time;
  const held = useHoldRing(holds, holdFor);
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);
  return {
    props: holds ? {
      delayLongPress: holdFor,
      onLongPress: () => { held.stop(); item.onHold?.(); },
      onPressIn: () => held.start(),
      onPressOut: () => held.stop(),
      onLayout: (event: LayoutChangeEvent) => { const { width, height } = event.nativeEvent.layout; setBox({ width, height }); },
    } : null,
    ring: (radius: number, color: string) => (holds && held.shown && box
      ? <HoldRing width={ box.width } height={ box.height } radius={ radius } color={ color } progress={ held.progress } out={ 0 } />
      : null),
  };
}

/** A row of navigation: a link (href) or a button (onSelect), its icon before the words. */
function NavRow({ ctx, item, plain }: { ctx: NavContext; item: MenuItem; plain: boolean }) {
  const { look: themeLook } = useNurvusTheme();
  const { colors, fonts, rows, current, onNavigate, start, outline, metaOnHover } = ctx;
  const end = item.meta !== undefined;
  const active = item.href !== undefined && current === item.href;
  // In a list that hangs off the guide line, 16 past the row's start; in a section that doesn't fold, 10; else 20.
  const padLeft = plain ? TITLE_IN : start ? START.words : rows.paddingStart;
  const onGuide = start && !plain;
  const a11y = item.href !== undefined ? { role: 'link' as const, ...currentPage(active) } : { role: 'button' as const, 'aria-disabled': item.disabled || undefined };
  const hold = useRowHold(item, item.href === undefined && !!item.disabled);
  return (
    <Pressable
      { ...a11y }
      { ...hold.props }
      disabled={ item.href === undefined && item.disabled }
      onPress={ (e) => {
        if (item.href !== undefined) onNavigate?.(item.href, e);
        else if (item.onSelect) item.onSelect(e);
      } }
      style={ (state) => {
        const { hovered, pressed, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        const live = !(item.href === undefined && item.disabled);
        return [
          {
            paddingTop: rows.paddingY,
            paddingBottom: rows.paddingY,
            paddingLeft: padLeft,
            paddingRight: rows.paddingEnd,
            borderRadius: corner(rows.radius, themeLook),
            backgroundColor: active ? colors['accent-soft'] : live && pressed ? colors['row-pressed'] : live && hovered ? colors['row-hover'] : 'transparent',
          },
          end || item.icon ? { flexDirection: 'row', alignItems: 'flex-start', gap: 8 } : null,
          byKeys(focused) ? ring(colors) : null,
        ];
      } }
    >
      { (state) => {
        const hovered = (state as typeof state & { hovered?: boolean }).hovered || state.pressed;
        const keyed = (state as typeof state & { focused?: boolean }).focused;
        const off = item.href === undefined && item.disabled;
        const ink = off ? colors['text-subtle'] : active || hovered ? colors.text : colors['text-muted'];
        return (
          <>
            { /* The current row under the pointer: the text's 8% over its tint, so it answers as every row does. */ }
            { active && hovered ? <View style={ [fill, { borderRadius: corner(rows.radius, themeLook), backgroundColor: seeThrough(colors.text, 0.08) }] } /> : null }
            { active && outline ? <View style={ [fill, { borderRadius: corner(rows.radius, themeLook), borderWidth: 1, borderColor: seeThrough(colors.accent, 0.24) }] } /> : null }
            { active && !outline ? (
              <View style={ [
                { position: 'absolute', backgroundColor: colors.accent, pointerEvents: 'none' },
                onGuide ? { top: 2, bottom: 2, left: -9, width: 2, borderRadius: corner(1, themeLook) } : { top: '50%', marginTop: -9, left: -8, width: 4, height: 18, borderRadius: 2 },
              ] } />
            ) : null }
            { rowIcon(item.icon, off ? colors['text-subtle'] : colors['text-muted'], rows.lineHeight) }
            <RNText style={ [{ fontSize: rows.fontSize, lineHeight: rows.lineHeight, ...face('sans', active ? '500' : '400', fonts), color: ink }, item.icon || end ? { flex: 1, minWidth: 0 } : null] }>{ item.label }</RNText>
            { /* The count at the row's end, as an action's; with showMeta="hover" (and a pointer), only pointed at or focused. */ }
            { end ? <RNText style={ { fontSize: rows.fontSize, lineHeight: rows.lineHeight, ...face('sans', '400', fonts), color: colors['text-muted'], fontVariant: ['tabular-nums'], opacity: metaOnHover && !hovered && !keyed ? 0 : 1 } }>{ item.meta }</RNText> : null }
            { hold.ring(corner(rows.radius, themeLook), colors.accent) }
          </>
        );
      } }
    </Pressable>
  );
}

function MenuActions({
  kind: _kind,
  sections = [],
  label,
  id = 'menu',
  current: _current,
  defaultOpen: _defaultOpen,
  onToggle: _onToggle,
  onNavigate: _onNavigate,
  chevron: _chevron,
  currentStyle: _currentStyle,
  size = 'small',
  showMeta = 'always',
  style,
  ...restProps
}: MenuProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const rows = rowsOf(size);
  const metaOnHover = showMeta === 'hover' && !touch();
  return (
    <View role="menu" aria-label={ label } nativeID={ id } style={ [{ alignSelf: 'stretch' }, style] } { ...restProps }>
      { sections.map((section, s) => {
        const sid = sectionId({ id: section.id, title: section.title ?? `section-${s + 1}` });
        const icons = section.items.some((item) => item.icon);
        // A group's label: muted capitals; where its rows have icons, its own words in line with the rows' words past them.
        const title: TextStyle = icons
          ? { fontSize: 13, lineHeight: 20, ...face('sans', '500', fonts), paddingLeft: TITLE_IN + 16 + 8 }
          : { ...typeStyle('eyebrow', 0, fonts), paddingLeft: TITLE_IN };
        return (
          <View
            key={ sid }
            role="group"
            aria-label={ typeof section.title === 'string' ? section.title : undefined }
            style={ [
              s || section.divider ? { marginTop: 8 } : null,
              section.divider ? { paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border } : null,
            ] }
          >
            { section.title ? <RNText style={ [title, { paddingTop: 4, paddingBottom: 4, paddingRight: rows.paddingEnd, color: colors['text-muted'] }] }>{ section.title }</RNText> : null }
            { section.items.map((item, i) => (
              <View
                key={ i }
                style={ [
                  { marginTop: item.divider ? 8 : BETWEEN },
                  item.divider ? { paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border } : null,
                ] }
              >
                <ActionRow item={ item } rows={ rows } colors={ colors } fonts={ fonts } metaOnHover={ metaOnHover } />
              </View>
            )) }
          </View>
        );
      }) }
    </View>
  );
}

/** A command (onSelect), or a choice (checked: the check at its end), its icon before the words and a count after them. */
function ActionRow({ item, rows, colors, fonts, metaOnHover }: { item: MenuItem; rows: Rows; colors: NurvusTheme['colors']; fonts: NurvusFonts; metaOnHover: boolean }) {
  const { look: themeLook } = useNurvusTheme();
  const end = item.checked !== undefined || item.meta !== undefined;
  const off = !!item.disabled;
  const choice = item.checked !== undefined;
  // A choice: the web's menuitemradio through react-native-web; a radio on a phone (its screen reader has no menu item radios).
  const role = (choice ? (Platform.OS === 'web' ? 'menuitemradio' : 'radio') : 'menuitem') as 'menuitem';
  const words: TextStyle = { fontSize: rows.fontSize, lineHeight: rows.lineHeight, ...face('sans', item.checked ? '500' : '400', fonts), color: off ? colors['text-subtle'] : colors.text };
  const hold = useRowHold(item, off);
  return (
    <Pressable
      role={ role }
      { ...hold.props }
      aria-checked={ choice ? !!item.checked : undefined }
      // Disabled, it stays in the list and in reach (as the web's aria-disabled row), so people still find it.
      disabled={ off }
      tabIndex={ 0 }
      onPress={ (e) => { if (!off && item.onSelect) item.onSelect(e); } }
      style={ (state) => {
        const { hovered, pressed, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        return [
          {
            paddingTop: rows.paddingY,
            paddingBottom: rows.paddingY,
            paddingLeft: TITLE_IN,
            paddingRight: rows.paddingEnd,
            borderRadius: corner(rows.radius, themeLook),
            backgroundColor: off ? 'transparent' : pressed ? colors['row-pressed'] : hovered ? colors['row-hover'] : 'transparent',
          },
          end ? { flexDirection: 'row', alignItems: 'center', gap: 8 } : item.icon ? { flexDirection: 'row', alignItems: 'flex-start', gap: 8 } : null,
          byKeys(focused) ? ring(colors) : null,
        ];
      } }
    >
      { (state) => {
        const { hovered, pressed, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        return (
          <>
            { rowIcon(item.icon, off ? colors['text-subtle'] : colors['text-muted'], rows.lineHeight) }
            <RNText style={ [words, end || item.icon ? { flex: 1, minWidth: 0 } : null] }>{ item.label }</RNText>
            { item.meta !== undefined ? <RNText style={ { fontSize: rows.fontSize, lineHeight: rows.lineHeight, ...face('sans', '400', fonts), color: colors['text-muted'], fontVariant: ['tabular-nums'], opacity: metaOnHover && !hovered && !pressed && !focused ? 0 : 1 } }>{ item.meta }</RNText> : null }
            { choice ? (
              <View aria-hidden style={ { width: 16, height: 16, flexShrink: 0 } }>
                { item.checked ? <Icon name="check" size={ 16 } color={ colors.accent } /> : null }
              </View>
            ) : null }
            { hold.ring(corner(rows.radius, themeLook), colors.accent) }
          </>
        );
      } }
    </Pressable>
  );
}
