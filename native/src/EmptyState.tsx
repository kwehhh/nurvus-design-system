import React from 'react';
import { Text as RNText, View, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import Icon from './Icon';
import { ownMark } from './ownMark';
import type { IconName } from './shared/icons';
import { InheritContext, face, useNurvusFonts, useNurvusTheme } from './theme';

export interface EmptyStateProps extends Omit<ViewProps, 'children'> {
  /** An icon above the title, in a soft circle: what would be here (folder, search, chats). An icon's name, or your own element (an app's mark), set 24 tall with its width its own. As @nurvus/ui's: give your mark EMPTY_STATE_ICON_HEIGHT. */
  icon?: IconName | React.ReactElement;
  /** What is (not) here, as a fact: "No runs yet." "No runs match." */
  title: string;
  /** Why, or what to do: one or two sentences. */
  children?: React.ReactNode;
  /** The way out: usually one Button ("Create Run", "Clear the Filters"). */
  action?: React.ReactNode;
  /** The title's heading level, so it fits the page's outline. */
  level?: 2 | 3 | 4;
  /** React Native styles, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// EmptyState.scss: centred, in a 32 frame. The icon (24, muted) in a 48 circle of the surface colour, 16 above the
// title (18/24, semibold); the words 8 under it (14/22, muted, at most 28rem wide); the action 16 under those.
/**
 * What a list, a table or a search shows when there is nothing in it: what
 * is missing, why, and the one thing to do about it. Spaced by relationship:
 * the icon 16 above the title, the words 8 under it, the action 16 under
 * those, all inside a 32 frame. The title is a heading to screen readers.
 */
export default function EmptyState({ icon, title, children, action, level = 3, style, ...restProps }: EmptyStateProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const words: TextStyle = { ...face('sans', '400', fonts), fontSize: 14, lineHeight: 22, textAlign: 'center' };
  const plain = typeof children === 'string' || typeof children === 'number';
  return (
    <View testID="nurvus-empty-state" style={ [{ alignSelf: 'stretch', alignItems: 'center', padding: 32 }, style] } { ...restProps }>
      { icon ? (
        <View aria-hidden={ typeof icon === 'string' ? undefined : true } style={ { width: 48, height: 48, marginBottom: 16, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface } }>
          { typeof icon === 'string' ? <Icon name={ icon } size={ 24 } color={ colors['text-muted'] } /> : ownMark(icon, colors['text-muted']) }
        </View>
      ) : null }
      <RNText accessibilityRole="header" { ...({ 'aria-level': level } as object) } style={ [face('sans', '600', fonts), { fontSize: 18, lineHeight: 24, color: colors.text, textAlign: 'center' }] }>{ title }</RNText>
      { children === undefined || children === null || children === false ? null : plain ? (
        <RNText style={ [words, { maxWidth: 448, marginTop: 8, color: colors['text-muted'] }] }>{ children }</RNText>
      ) : (
        // Words of its own (a Text, a Link in one): they take the body's size and colour, as they inherit on the web.
        <InheritContext.Provider value={ { color: colors['text-muted'], text: words } }>
          <View style={ { maxWidth: 448, marginTop: 8, alignItems: 'center' } }>{ children }</View>
        </InheritContext.Provider>
      ) }
      { action ? <View style={ { marginTop: 16 } }>{ action }</View> : null }
    </View>
  );
}
