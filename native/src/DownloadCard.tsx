import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Text as RNText, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Icon from './Icon';
import Progress from './Progress';
import { DOWNLOAD_HOLD_MS, DOWNLOAD_RISE, DOWNLOAD_SAY_MS, DOWNLOAD_SPEED_MS, downloadDetail, downloadLook, downloadSaid, type DownloadStatus } from './shared/download';
import { corner, face, useNurvusFonts, useNurvusTheme } from './theme';

export interface DownloadCardProps extends Omit<ViewProps, 'children' | 'style'> {
  /** What it is of: the run's title, the photo's shot ("Blade Sign, Garland Ave"). One line. */
  name: string;
  /** What is coming down, in a few words: "22 photos", "the video". */
  what?: string;
  /** How much has come down, in bytes. */
  received?: number;
  /** Its whole size, in bytes, when the server says it (Content-Length). Leave it out when it doesn't: the words count what has come. */
  total?: number;
  /** How many more are waiting behind it. */
  more?: number;
  /** It has all come down: the bar fills and the words say "Downloaded", for 1.5 seconds; then it fades away and onGone is called. */
  done?: boolean;
  /** How it ended, when not simply done: 'failed' (it stopped: the bar stays where it got to, in red, and the words say it couldn't) or 'warning' (it finished with a catch). Either stays until visible is false: put Try Again, or what comes next, on the page. */
  status?: DownloadStatus;
  /** Why it failed, or the catch, in a few words: "The connection dropped", "2 couldn't be found". Shown after the line's first words and said to screen readers. */
  note?: string;
  /** Keeps it up once done, until visible is false, instead of fading after 1.5 seconds: for a page that lists downloads. */
  stay?: boolean;
  /** false takes it away now, fading (it was stopped, or a failed one has been dealt with); then onGone is called. */
  visible?: boolean;
  /** Called once it has faded away, done or taken away: take it off the page then. */
  onGone?: () => void;
  /** React Native styles for the card, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

/**
 * A card that floats over the page while something downloads: what it is, a
 * Progress bar and how far in words. It rises 16 and fades in when it starts;
 * done, it fills and says so for 1.5 seconds, then fades away and onGone is
 * called. With Reduce Motion on it fades without moving. Place it (absolute,
 * above the bar it belongs to); it takes no touch, so the page under it still
 * answers. Its speed, hold and words are NURVUS's src/download.ts.
 */
export default function DownloadCard({
  name,
  what = 'the file',
  received = 0,
  total,
  more = 0,
  done = false,
  status,
  note,
  stay = false,
  visible = true,
  onGone,
  style,
  ...restProps
}: DownloadCardProps) {
  const { colors, look: themeLook } = useNurvusTheme();
  const look = downloadLook({ received, total, done, status, stay });
  const fonts = useNurvusFonts();
  const shown = useRef(new Animated.Value(0)).current;
  const [still, setStill] = useState(false);
  const [leaving, setLeaving] = useState(!visible);
  const goneRef = useRef(onGone);
  goneRef.current = onGone;

  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => { if (live) setStill(reduce); });
    return () => { live = false; };
  }, []);
  // Finished, it waits DOWNLOAD_HOLD_MS before it goes; taken away, it goes now. Failed, a warning, or stay: it waits
  // for visible false.
  useEffect(() => {
    if (!visible) { setLeaving(true); return undefined; }
    if (!look.finished || look.stays) { setLeaving(false); return undefined; }
    const timer = setTimeout(() => setLeaving(true), DOWNLOAD_HOLD_MS);
    return () => clearTimeout(timer);
  }, [look.finished, look.stays, visible]);
  // In: rising and fading in. Out: fading, then gone.
  useEffect(() => {
    const run = Animated.timing(shown, { toValue: leaving ? 0 : 1, duration: DOWNLOAD_SPEED_MS, easing: EASE, useNativeDriver: Platform.OS !== 'web' });
    run.start(({ finished }) => { if (finished && leaving) goneRef.current?.(); });
    return () => run.stop();
  }, [leaving, shown]);
  // Said when it starts, when the next one does, and when it is done; never each percent. A phone says it out loud;
  // on the web announce does nothing, so a live region, empty first, does.
  const said = downloadSaid(name, what, more, done, status, note);
  const [spoken, setSpoken] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => {
      if (Platform.OS === 'web') setSpoken(said);
      else AccessibilityInfo.announceForAccessibility(said);
    }, DOWNLOAD_SAY_MS);
    return () => clearTimeout(timer);
  }, [said]);

  const words = { fontSize: 14, lineHeight: 20 };
  const rise = still ? [] : [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [leaving ? DOWNLOAD_RISE / 2 : DOWNLOAD_RISE, 0] }) }];
  return (
    <Animated.View
      testID="nurvus-download-card"
      pointerEvents="none"
      style={ [
        { flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%', maxWidth: 760, padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: corner(12, themeLook), backgroundColor: colors.surface, boxShadow: '0px 6px 20px rgba(0, 0, 0, 0.22)', opacity: shown, transform: rise } as ViewStyle,
        style,
      ] }
      { ...restProps }
    >
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={ { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: corner(8, themeLook), backgroundColor: colors['surface-hover'] } }>
        <Icon name={ look.icon } size={ 20 } color={ colors[look.tone] } />
      </View>
      <View style={ { flex: 1, minWidth: 0, gap: 4 } }>
        <RNText numberOfLines={ 1 } style={ [face('sans', '600', fonts), words, { color: colors.text }] }>{ name }</RNText>
        <Progress percent={ look.percent } status={ look.bar } size="small" label={ `Downloading ${name}` } hideLabel />
        <RNText numberOfLines={ 1 } importantForAccessibility="no" accessibilityElementsHidden { ...({ 'aria-hidden': true } as object) } style={ [face('sans', '400', fonts), words, { color: colors['text-muted'] }] }>
          { downloadDetail({ what, received, total, more, done, status, note }) }
        </RNText>
      </View>
      { Platform.OS === 'web' ? (
        <View { ...({ 'aria-live': 'polite' } as object) } style={ { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 } }>
          <RNText>{ spoken }</RNText>
        </View>
      ) : null }
    </Animated.View>
  );
}
