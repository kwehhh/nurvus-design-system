import { useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Modal, Platform, ScrollView, Text as RNText, View, useWindowDimensions, type GestureResponderEvent, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Icon from './Icon';
import Wings from './Wings';
import { FLOATS, FLOAT_PADDING, floatRoom, floatShift, floatSide, floatStart } from './shared/floatFit';
import { Pressable } from './Reach';
import metrics from './shared/languageSwitcherMetrics.json';
import { corner, face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { touch } from './touch';
import { byKeys } from './byKeys';

/** One language: its code, its name in its own words, and (on the web) where the page is in it. As @nurvus/ui's. */
export interface LanguageSwitcherLanguage {
  /**
   * Its code (BCP 47: 'en', 'ja', 'tr', 'pt-BR'): what `current` and `onChange` use, and the language a screen reader
   * says its name in (iPhone's VoiceOver: accessibilityLanguage; the web: lang).
   */
  code: string;
  /** Its name in its own language (its endonym): 'English', '日本語', 'Türkçe'. Never a flag: a language is not a country. */
  name: string;
  /** The web's address for it ('/ja/'). A phone has no addresses: a press calls onChange instead. Kept so one list serves both. */
  href?: string;
}

export interface LanguageSwitcherProps extends Omit<ViewProps, 'children'> {
  /** The languages, in the same order on every screen: the current one keeps its place, it does not move to the front. */
  languages: LanguageSwitcherLanguage[];
  /**
   * How the languages are offered. 'row' (the default): every name side by side, for two to five. 'menu': one button
   * saying the current language's name, which opens a list of them all, for six or more or a crowded header. 'globe':
   * the same list from the smallest button, a globe and the current code (EN).
   */
  variant?: 'row' | 'menu' | 'globe';
  /** 'menu' and 'globe': which edge of the button the list lines up with. Defaults to 'end' (a header's right). */
  align?: 'start' | 'end';
  /** The code of the language the app is in. Its name is marked: the text colour, bolder, the accent's bar under it, and selected for screen readers. */
  current: string;
  /** What screen readers call the navigation, in the app's language: 'Language', '言語', 'Dil'. */
  label?: string;
  /** Called with a language's code when its name is pressed (the current one's too), and the press: the app changes its language there. */
  onChange?: (code: string, event: GestureResponderEvent) => void;
  /** React Native styles for the switcher, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// LanguageSwitcher.scss, as values (languageSwitcherMetrics.json, its metrics.json copied): each name a press target 24
// tall and as wide as its words (24 at least), the caption role's words at 500 in the muted text, the current one at
// 600 in the text with the accent's 2 bar at its foot; every name but the first starts with 18 of room and a 2 dot in
// text-subtle in its middle (inside the item, so a wrapped line starts "· Türkçe" and nothing is drawn outside). On a
// touch screen (a phone always is one) each name reaches 44 tall and 8 to each side (hitSlop), invisibly.
const m = metrics;
const between = 2 * m.space + m.dot;
const reach = Math.max(0, (m.fingerTarget - m.height) / 2);
const web = Platform.OS === 'web';

/**
 * The languages an app is in, each named in its own language, the current one marked: English · 日本語 · Türkçe. A
 * phone has no addresses, so a press calls onChange(code) and the app changes its language there and then. Screen
 * readers hear a navigation named by `label`, each name in its own language, the current one selected; on the web
 * (react-native-web) each is a link marked as the current page, as @nurvus/ui's. Sizes: languageSwitcherMetrics.json.
 * `variant="menu"` and `"globe"` offer them from one button that opens a list (LanguageMenu, above the row's code).
 */
export default function LanguageSwitcher({ languages = [], current, label = 'Language', variant = 'row', align = 'end', onChange, style, ...restProps }: LanguageSwitcherProps) {
  const props = { languages, current, label, align, onChange, style, ...restProps };
  return variant === 'menu' || variant === 'globe' ? <LanguageMenu variant={ variant } { ...props } /> : <LanguageRow { ...props } />;
}

const GAP = FLOATS.dropdown ? FLOATS.dropdown.gap : 4;
const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };
const FINGER = 44;
const BUTTON = 32;

/**
 * variant "menu" and "globe": one button (a small ghost Button's size: 32 tall, 8 corners, the hover's fill under the
 * pointer or a finger) that opens the languages as a list over the screen, placed by the rules every floating part
 * keeps (shared/floatFit.ts): under the button, above it where there is no room, never past a side. Each language in
 * its own words, a check on the current one; a press calls onChange(code) and closes it. Screen readers hear a
 * navigation named by `label` holding a button named by the current language, then a menu of radio items.
 */
function LanguageMenu({ languages = [], current, label = 'Language', variant, align = 'end', onChange, style, ...restProps }: LanguageSwitcherProps) {
  const { colors, look: themeLook } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [listHeight, setListHeight] = useState(0);
  const [listWidth, setListWidth] = useState(0);
  const trigger = useRef<View>(null);
  const shown = useRef(new Animated.Value(0)).current;
  const finger = touch();
  const now = languages.find((language) => language.code === current);
  const words: TextStyle = { ...face('sans', '500', fonts), fontSize: 14, lineHeight: 20, color: colors.text };

  useEffect(() => {
    if (!open) { shown.setValue(0); return undefined; }
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((still) => {
      if (live) Animated.timing(shown, { toValue: 1, duration: still ? 0 : 120, useNativeDriver: Platform.OS !== 'web' }).start();
    });
    return () => { live = false; };
  }, [open, shown]);

  const toggle = () => {
    if (open) { setOpen(false); return; }
    trigger.current?.measureInWindow((x, y, width, height) => { setAt({ x, y, width, height }); setListHeight(0); setListWidth(0); setOpen(true); });
  };

  const safeHeight = screenHeight - insets.top - insets.bottom;
  const top = at ? at.y - insets.top : 0;
  const bottom = at ? top + at.height : 0;
  const tall = Math.min(listHeight, 360);
  const up = !!at && floatSide('bottom', top, bottom, tall, safeHeight, GAP) === 'top';
  const room = at ? floatRoom(up ? 'top' : 'bottom', top, bottom, tall, safeHeight, GAP) : null;
  const shift = at && listWidth > 0 ? floatShift(floatStart(at.x, at.x + at.width, listWidth, align), listWidth, screenWidth) : 0;
  const place: ViewStyle = at ? {
    position: 'absolute',
    minWidth: 160,
    maxWidth: screenWidth - FLOAT_PADDING * 2,
    maxHeight: Math.min(360, room ?? 360),
    ...(up ? { top: Math.max(insets.top + FLOAT_PADDING, at.y - GAP - Math.min(tall, room ?? tall)) } : { top: at.y + at.height + GAP }),
    ...(align === 'end' ? { right: 0 } : { left: 0 }),
  } : {};
  const from = at ? (align === 'end' ? -Math.max(0, screenWidth - (at.x + at.width)) : at.x) : 0;

  return (
    <View role="navigation" aria-label={ label } style={ [{ alignSelf: 'flex-start', maxWidth: '100%' }, style] } { ...restProps }>
      <Pressable
        ref={ trigger }
        role="button"
        // The button's name is the language's own (the globe's two letters say little): "Language: 日本語".
        accessibilityLabel={ `${label}: ${now ? now.name : current}` }
        accessibilityState={ { expanded: open } }
        aria-expanded={ open }
        onPress={ toggle }
        hitSlop={ finger ? { top: (FINGER - BUTTON) / 2, bottom: (FINGER - BUTTON) / 2 } : undefined }
        style={ (state) => {
          const { hovered, pressed, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
          return [
            { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: BUTTON, paddingHorizontal: 12, borderRadius: corner(8, themeLook), backgroundColor: hovered || pressed || open ? colors['surface-hover'] : 'transparent' },
            byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
          ] as StyleProp<ViewStyle>;
        } }
      >
        { variant === 'globe' ? (
          <>
            <Icon name="globe" size={ 18 } color={ colors.text } />
            <RNText style={ [words, { letterSpacing: 0.28 }] }>{ String(current || '').toUpperCase() }</RNText>
          </>
        ) : <RNText numberOfLines={ 1 } style={ words }>{ now ? now.name : current }</RNText> }
        { /* The wings, ⌄ shut and ⌃ open, as a Dropdown's. */ }
        <Wings open={ open } color={ colors.text } style={ { marginStart: 4 } } />
      </Pressable>
      <Modal visible={ open } transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={ () => setOpen(false) } aria-label={ label }>
        <Pressable accessibilityLabel="Close the list" style={ { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } } onPress={ () => setOpen(false) } />
        <Animated.View
          role={ (Platform.OS === 'web' ? 'menu' : 'list') as 'list' }
          aria-label={ label }
          onLayout={ (e) => setListWidth(e.nativeEvent.layout.width) }
          style={ [
            place,
            { borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.surface, boxShadow: '0 12px 32px rgba(0, 0, 0, 0.24)', overflow: 'hidden' },
            { opacity: shown, transform: [{ translateX: from + shift }, { translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [-4, 0] }) }] },
          ] as StyleProp<ViewStyle> }
        >
          <ScrollView contentContainerStyle={ { padding: 4 } } bounces={ false } onContentSizeChange={ (_width, height) => setListHeight(height + 2) }>
            { languages.map((language) => {
              const on = language.code === current;
              const own = Platform.OS === 'web' ? { lang: language.code } : { accessibilityLanguage: language.code };
              return (
                <Pressable
                  key={ language.code }
                  { ...(own as object) }
                  role={ (Platform.OS === 'web' ? 'menuitemradio' : 'radio') as 'radio' }
                  accessibilityState={ { checked: on } }
                  aria-checked={ on }
                  onPress={ (event) => { setOpen(false); onChange?.(language.code, event); } }
                  style={ (state) => {
                    const { hovered, pressed } = state as typeof state & { hovered?: boolean };
                    return [
                      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, paddingVertical: 6, paddingHorizontal: 8, borderRadius: 6, backgroundColor: hovered || pressed ? colors['surface-hover'] : 'transparent' },
                      finger ? { minHeight: FINGER } : null,
                    ] as StyleProp<ViewStyle>;
                  } }
                >
                  <RNText style={ [words, face('sans', on ? '500' : '400', fonts)] }>{ language.name }</RNText>
                  { /* The check on the language in use: a 2 line in the accent, as a Select's. */ }
                  <View style={ { width: 12, alignItems: 'center' } }>
                    { on ? <View style={ { width: 5, height: 10, marginTop: -2, borderRightWidth: 2, borderBottomWidth: 2, borderColor: colors.accent, transform: [{ rotate: '45deg' }] } } /> : null }
                  </View>
                </Pressable>
              );
            }) }
          </ScrollView>
        </Animated.View>
      </Modal>
    </View>
  );
}

function LanguageRow({ languages = [], current, label = 'Language', onChange, style, align: _align, ...restProps }: LanguageSwitcherProps) {
  const { colors, look: themeLook } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width } = useWindowDimensions();
  const words = typeStyle(m.type as 'caption', width, fonts);
  const slop = touch() ? { top: reach, bottom: reach, left: m.space, right: m.space } : undefined;
  return (
    <View role="navigation" aria-label={ label } style={ [{ alignSelf: 'flex-start', maxWidth: '100%' }, style] } { ...restProps }>
      <View role="list" style={ { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', rowGap: m.rowGap } }>
        { languages.map((language, i) => {
          const on = language.code === current;
          // The web's lang and aria-current="page" (react-native-web writes them); on a phone the language its name is
          // read in (iOS) and selected.
          const own = web
            ? { role: 'link' as const, lang: language.code, ...(on ? { 'aria-current': 'page' } : null) }
            : { role: 'button' as const, accessibilityLanguage: language.code, 'aria-selected': on };
          return (
            <View key={ language.code } role="listitem" style={ { position: 'relative', flexDirection: 'row', paddingStart: i > 0 ? between : 0 } }>
              { /* The dot before every name but the first: drawn, so a screen reader has nothing to read. */ }
              { i > 0 ? (
                <View style={ { position: 'absolute', start: m.space, top: (m.height - m.dot) / 2, width: m.dot, height: m.dot, borderRadius: m.dot / 2, backgroundColor: colors['text-subtle'], pointerEvents: 'none' } } />
              ) : null }
              <Pressable
                { ...(own as object) }
                hitSlop={ slop }
                onPress={ (event) => onChange?.(language.code, event) }
                style={ (state) => {
                  const { focused } = state as typeof state & { focused?: boolean };
                  return [
                    { minHeight: m.height, minWidth: m.height, alignItems: 'center', justifyContent: 'center', borderRadius: corner(2, themeLook) },
                    byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
                  ];
                } }
              >
                { (state) => {
                  const hovered = (state as typeof state & { hovered?: boolean }).hovered;
                  const ink = on ? colors.text : hovered ? colors.accent : colors['text-muted'];
                  return (
                    <>
                      <RNText numberOfLines={ 1 } style={ [words, face('sans', String(on ? m.currentWeight : m.fontWeight) as TextStyle['fontWeight'], fonts), { color: ink }] }>
                        { language.name }
                      </RNText>
                      { on ? <View style={ { position: 'absolute', left: 0, right: 0, bottom: 0, height: m.mark, borderRadius: m.mark / 2, backgroundColor: colors.accent, pointerEvents: 'none' } } /> : null }
                    </>
                  );
                } }
              </Pressable>
            </View>
          );
        }) }
      </View>
    </View>
  );
}
