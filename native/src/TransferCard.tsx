import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Platform, Text as RNText, View, type LayoutChangeEvent, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Button from './Button';
import Icon, { type IconName } from './Icon';
import Progress from './Progress';
import {
  TRANSFER_DROP, TRANSFER_EASING, TRANSFER_HOLD_MS, TRANSFER_RISE, TRANSFER_SAY_MS, TRANSFER_SPEED_MS, TRANSFER_BAR, transferActions, transferBarLabel, transferBarMotion, transferBarValueText, transferDetail, transferLook, transferMark, transferSaid, transferWaits,
  type TransferBarMotion, type TransferKind, type TransferStatus,
} from './shared/transfer';
import { corner, face, useNurvusFonts, useNurvusTheme } from './theme';

export type TransferCardKind = TransferKind;
export type TransferCardStatus = TransferStatus;
export type TransferCardBarMotion = TransferBarMotion;

export interface TransferCardProps extends Omit<ViewProps, 'children' | 'style'> {
  /** Which way it goes: 'upload' or 'download'. It picks the arrow and the words ("Uploading", "Downloaded"). */
  kind?: TransferCardKind;
  /** Its title, one line: a file's name, or what it is of ("Front door", "Your photo", "Blade Sign, Garland Ave"). */
  name: string;
  /** What is going, in a few words, for the line under the bar: "22 photos", "the video", "3 pictures". */
  what?: string;
  /** How much has gone, in bytes. With `total`, the line counts them: "1.2 MB of 4.0 MB · 30%". */
  loaded?: number;
  /** Its whole size, in bytes. Leave it out when it isn't known: the words count what has gone. */
  total?: number;
  /** How far, 0 to 100, when there are no bytes to count (or to say it yourself): it wins over `loaded` / `total`. */
  percent?: number;
  /** How many more are waiting behind it. */
  more?: number;
  /** A picture of it (an image URL), 44 square, in place of the mark. */
  thumbnail?: string;
  /** With a `thumbnail`: a play mark on it, for a video. */
  video?: boolean;
  /**
   * The mark at its start when there is no `thumbnail`: the arrow in the accent, then a check, an error sign or a warning
   * sign. An icon's name ("image") draws that icon in place of the arrow while it goes, for work that is not a transfer
   * up or down; the check and the signs still follow. false: the words and the bar alone.
   */
  icon?: boolean | IconName;
  /** It rises a little and fades in when it is put on the page, and fades out when it goes. false: it is there and gone at once. */
  animate?: boolean;
  /** It has all gone: the bar fills and the words say so, for 1.5 seconds; then it fades away and onGone is called. */
  done?: boolean;
  /** How it ended, when not simply done: 'failed' (it stopped: the bar stays where it got to, in red, and the words say it couldn't) or 'warning' (it finished with a catch). Either stays until `visible` is false. */
  status?: TransferCardStatus;
  /** Why it failed, or the catch, in a few words: "The connection dropped", "2 couldn't be found". Shown after the line's first words and said to screen readers. */
  note?: string;
  /** Keeps it up once done, until `visible` is false, instead of fading after 1.5 seconds: for a page that lists transfers. */
  stay?: boolean;
  /** false takes it away now, fading; then onGone is called. */
  visible?: boolean;
  /** Called once it has gone, done or taken away: take it off the page then. */
  onGone?: () => void;
  /** A failed card gets a Dismiss button (an X at its end) that calls this: set `visible` false there. Without it, a failed card has nothing to press, and the page takes it away. */
  onDismiss?: () => void;
  /**
   * A failed card gets a small text button before the Dismiss X that calls this: start it again there. For a failure the
   * person can do something about at once (the connection is back), when the page has no button of its own for it.
   */
  onRetry?: () => void;
  /** What that button says. */
  retryLabel?: string;
  /** The line under the bar in your own words, in place of the one it writes ("2 of 5", "Kept on this device. It goes up with the next sync."). */
  detail?: string;
  /** The bar's name for screen readers, in your own words, in place of the one it writes ("Uploading Front door"). */
  barLabel?: string;
  /** What screen readers hear, in your own words, in place of what it writes. Said when it changes, so keep the percent out of it. */
  said?: string;
  /**
   * How the bar shows it is alive while it goes: 'sweep' (a soft light crosses the filled part, then rests), 'stripes'
   * (slanted stripes run along it) or 'pulse' (it fades a little and back). 'none': a plain bar. Still once it is done
   * or failed, and when the device asks for less motion.
   */
  barMotion?: TransferCardBarMotion;
  /**
   * Nothing is moving yet, or it has stalled: a piece slides along the track, the fill dims where it got to, and the
   * words say Waiting. Only while it goes: a card that is done or failed says how it ended.
   */
  waiting?: boolean;
  /** React Native styles for the card, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

const EASE = Easing.bezier(TRANSFER_EASING[0], TRANSFER_EASING[1], TRANSFER_EASING[2], TRANSFER_EASING[3]);

const SWEEP = TRANSFER_BAR.sweep;
const WAIT = TRANSFER_BAR.waiting;
const bezier = (e: number[]) => Easing.bezier(e[0], e[1], e[2], e[3]);

/**
 * The bar's motion, drawn over the Progress bar (TransferCard.scss on the web; motion.json's transferBar here).
 * sweep: a light 40% of the fill wide crosses the filled part, then rests. waiting: the fill is dimmed (the track's
 * own color over it) and a piece 30% of the track wide slides along the track. stripes and pulse are the web's: here
 * they draw a plain bar. With Reduce Motion nothing moves: a plain bar, and a waiting one shows its piece at rest.
 */
function BarMotion({ moves, waits, percent, still, color, ground, radius }: {
  moves: TransferBarMotion; waits: boolean; percent: number; still: boolean; color: string; ground: string; radius: number;
}) {
  const [width, setWidth] = useState(0);
  const at = useRef(new Animated.Value(0)).current;
  const sweeps = moves === 'sweep' && !waits;
  const runs = (sweeps || waits) && !still && width > 0;
  useEffect(() => {
    at.setValue(0);
    if (!runs) return undefined;
    const loop = Animated.loop(waits
      ? Animated.timing(at, { toValue: 1, duration: WAIT.ms, easing: bezier(WAIT.easing), useNativeDriver: Platform.OS !== 'web' })
      : Animated.sequence([
        Animated.timing(at, { toValue: 1, duration: SWEEP.ms * SWEEP.moveShare, easing: bezier(SWEEP.easing), useNativeDriver: Platform.OS !== 'web' }),
        Animated.delay(SWEEP.ms * (1 - SWEEP.moveShare)),
      ]));
    loop.start();
    return () => loop.stop();
  }, [runs, waits, at]);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const box = { position: 'absolute' as const, left: 0, top: 0, bottom: 0, overflow: 'hidden' as const, borderRadius: radius };
  if (!sweeps && !waits) return null;
  const fill = (width * percent) / 100;
  // Waiting: across the whole track. Sweep: across the filled part alone.
  const over = waits ? width : fill;
  const piece = over * (waits ? WAIT.widthShare : SWEEP.widthShare);
  const x = still ? 0 : at.interpolate({ inputRange: [0, 1], outputRange: [-piece, over] });
  return (
    <View testID="nurvus-transfer-card-bar-motion" pointerEvents="none" onLayout={ onLayout } style={ { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 } }>
      { waits && fill > 0 ? <View style={ [box, { width: fill, backgroundColor: ground, opacity: 1 - WAIT.fillOpacity }] } /> : null }
      { width > 0 && (waits || !still) ? (
        <View style={ [box, { width: over }] }>
          <Animated.View style={ { width: piece, height: '100%', borderRadius: radius, backgroundColor: color, opacity: waits ? 1 : SWEEP.opacity, transform: [{ translateX: x }] } } />
        </View>
      ) : null }
    </View>
  );
}

/**
 * A card that floats over the page while something goes up or comes down: a mark (or a picture), what it is, a
 * Progress bar and how far in words. It rises 16 and fades in when it starts; done, it fills and says so for 1.5
 * seconds, then fades away and onGone is called; failed, it says why and stays, with a Dismiss button when you give
 * it `onDismiss` and a Try now button before it when you give it `onRetry`. With Reduce Motion on it fades without
 * moving. Place it (absolute, above the bar it belongs to); it takes no touch but those buttons, so the page under it
 * still answers. Its speed, hold and words are NURVUS's
 * src/transfer.ts. DownloadCard is this card coming down.
 */
export default function TransferCard({
  kind = 'download',
  name,
  what = 'the file',
  loaded = 0,
  total,
  percent,
  more = 0,
  thumbnail,
  video = false,
  icon = true,
  animate = true,
  done = false,
  status,
  note,
  stay = false,
  visible = true,
  onGone,
  onDismiss,
  onRetry,
  retryLabel = 'Try now',
  detail,
  barLabel,
  said,
  barMotion = 'none',
  waiting = false,
  style,
  ...restProps
}: TransferCardProps) {
  const { colors, look: themeLook } = useNurvusTheme();
  const look = transferLook({ kind, loaded, total, percent, done, status, stay });
  const fonts = useNurvusFonts();
  const shown = useRef(new Animated.Value(animate ? 0 : 1)).current;
  const [still, setStill] = useState(false);
  const [leaving, setLeaving] = useState(!visible);
  const goneRef = useRef(onGone);
  goneRef.current = onGone;

  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => { if (live) setStill(reduce); });
    return () => { live = false; };
  }, []);
  // Finished, it waits TRANSFER_HOLD_MS before it goes; taken away, it goes now. Failed, a warning, or stay: it waits
  // for visible false.
  useEffect(() => {
    if (!visible) { setLeaving(true); return undefined; }
    if (!look.finished || look.stays) { setLeaving(false); return undefined; }
    const timer = setTimeout(() => setLeaving(true), TRANSFER_HOLD_MS);
    return () => clearTimeout(timer);
  }, [look.finished, look.stays, visible]);
  // In: rising and fading in. Out: fading, then gone. Without animate: there, and gone, at once.
  useEffect(() => {
    if (!animate) {
      shown.setValue(leaving ? 0 : 1);
      if (leaving) goneRef.current?.();
      return undefined;
    }
    const run = Animated.timing(shown, { toValue: leaving ? 0 : 1, duration: TRANSFER_SPEED_MS, easing: EASE, useNativeDriver: Platform.OS !== 'web' });
    run.start(({ finished }) => { if (finished && leaving) goneRef.current?.(); });
    return () => run.stop();
  }, [leaving, shown, animate]);
  // Said when it starts, when the next one does, and when it ends; never each percent. A phone says it out loud;
  // on the web announce does nothing, so a live region, empty first, does.
  const waits = transferWaits(waiting, look);
  const moves = transferBarMotion(barMotion, look, waiting);
  const words = said ?? transferSaid(kind, name, what, more, done, status, note, waits);
  const [spoken, setSpoken] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => {
      if (Platform.OS === 'web') setSpoken(words);
      else AccessibilityInfo.announceForAccessibility(words);
    }, TRANSFER_SAY_MS);
    return () => clearTimeout(timer);
  }, [words]);

  const text = { fontSize: 14, lineHeight: 20 };
  const rise = still || !animate ? [] : [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [leaving ? TRANSFER_DROP : TRANSFER_RISE, 0] }) }];
  const offers = transferActions(status, !!onRetry, !!onDismiss);
  const tile = { width: 44, height: 44, borderRadius: corner(8, themeLook), backgroundColor: colors['surface-hover'] };
  return (
    <Animated.View
      testID="nurvus-transfer-card"
      pointerEvents={ offers.retry || offers.dismiss ? 'box-none' : 'none' }
      style={ [
        { flexDirection: 'row', flexWrap: offers.retry ? 'wrap' : 'nowrap', alignItems: 'center', gap: 12, width: '100%', maxWidth: 760, padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: corner(12, themeLook), backgroundColor: colors.surface, boxShadow: '0px 6px 20px rgba(0, 0, 0, 0.22)', opacity: shown, transform: rise } as ViewStyle,
        style,
      ] }
      { ...restProps }
    >
      { icon && !thumbnail ? (
        <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={ [tile, { alignItems: 'center', justifyContent: 'center' }] }>
          <Icon name={ transferMark(look.icon, icon) } size={ 20 } color={ colors[look.tone] } />
        </View>
      ) : null }
      { thumbnail ? (
        <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={ [tile, { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }] }>
          <Image source={ { uri: thumbnail } } resizeMode="cover" style={ { position: 'absolute', top: 0, left: 0, width: 44, height: 44 } } />
          { video ? <Icon name="play" size={ 16 } color="#fff" /> : null }
        </View>
      ) : null }
      { /* With Try now the words keep 144 beside the buttons; on a card too narrow for both, the buttons go under them. */ }
      <View style={ offers.retry ? { flexGrow: 1, flexShrink: 1, flexBasis: 144, minWidth: 0, gap: 4 } : { flex: 1, minWidth: 0, gap: 4 } }>
        <RNText numberOfLines={ 1 } style={ [face('sans', '600', fonts), text, { color: colors.text }] }>{ name }</RNText>
        <View>
          <Progress percent={ look.percent } status={ look.bar } size="small" label={ barLabel ?? transferBarLabel(kind, name) } valueText={ transferBarValueText(look, waiting) } hideLabel />
          <BarMotion moves={ moves } waits={ waits } percent={ look.percent } still={ still } color={ waits ? colors['accent-fill'] : colors['on-accent'] } ground={ colors.surface } radius={ corner(12, themeLook) } />
        </View>
        <RNText numberOfLines={ 1 } importantForAccessibility="no" accessibilityElementsHidden { ...({ 'aria-hidden': true } as object) } style={ [face('sans', '400', fonts), text, { color: colors['text-muted'] }] }>
          { detail ?? transferDetail({ kind, what, loaded, total, percent, more, done, status, note, waiting: waits }) }
        </RNText>
      </View>
      { offers.retry || offers.dismiss ? (
        <View testID="nurvus-transfer-card-actions" style={ { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 0, marginLeft: 'auto' } }>
          { offers.retry ? <Button testID="nurvus-transfer-card-retry" type="ghost" size="small" onPress={ () => onRetry?.() }>{ retryLabel }</Button> : null }
          { offers.dismiss ? <Button type="ghost" tone="muted" size="small" icon="close" accessibilityLabel="Dismiss" onPress={ () => onDismiss?.() } /> : null }
        </View>
      ) : null }
      { Platform.OS === 'web' ? (
        <View { ...({ 'aria-live': 'polite' } as object) } style={ { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 } }>
          <RNText>{ spoken }</RNText>
        </View>
      ) : null }
    </Animated.View>
  );
}
