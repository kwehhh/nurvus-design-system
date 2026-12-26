import React from 'react';
import { View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

export interface ButtonGroupProps extends Omit<ViewProps, 'children' | 'style'> {
  /** The Buttons to join. */
  children?: React.ReactNode;
  /** React Native styles for the row, after NURVUS's (an app's own margin, say). */
  style?: StyleProp<ViewStyle>;
}

/**
 * Where a Button sits in a ButtonGroup, read by Button: `start` and `end` say which of its sides meets another button
 * (square there), `afterOutline` that it and the one before it are both outline (they share one hairline: it leaves
 * its own start side out).
 */
export interface ButtonJoin {
  start: boolean;
  end: boolean;
  afterOutline: boolean;
}
export const ButtonJoinContext = React.createContext<ButtonJoin | null>(null);

const typeOf = (child: React.ReactNode): unknown => (React.isValidElement(child) ? (child.props as { type?: unknown }).type : undefined);

// ButtonGroup.scss: a row of buttons with nothing between them: square only where two meet, the two outer ends keep
// the corners of the buttons' own size (12 at medium, 10 at small, 8 at mini), so a group has the corners of a button
// beside it. Outline buttons that meet share one hairline: the second of two leaves its start side out.
/**
 * Joins Buttons into one row: square corners where they meet, rounded at the two outer ends. Any other prop goes on
 * the wrapping View (`role="radiogroup"` and a name, for a choice).
 */
export default function ButtonGroup({ children, style, ...restProps }: ButtonGroupProps) {
  const buttons = React.Children.toArray(children).filter((child) => React.isValidElement(child));
  return (
    <View testID="nurvus-button-group" style={ [{ flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' }, style] } { ...restProps }>
      { buttons.map((child, i) => (
        <ButtonJoinContext.Provider
          key={ (child as React.ReactElement).key ?? i }
          value={ { start: i > 0, end: i < buttons.length - 1, afterOutline: i > 0 && typeOf(child) === 'outline' && typeOf(buttons[i - 1]) === 'outline' } }
        >
          { child }
        </ButtonJoinContext.Provider>
      )) }
    </View>
  );
}
