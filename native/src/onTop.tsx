import { Modal, Platform, Pressable, View, type ViewStyle } from 'react-native';
import { WINDOW, type OnTopProps } from './onTopProps';

/**
 * Draws a small thing (a tooltip's bubble) over everything else on the screen, placed by the window's own left and
 * top. A phone: in a see-through Modal, the only thing React Native draws over a whole screen; a press anywhere else
 * sends it away. The web has onTop.web.tsx, which puts it at the end of the page's body. A web bundler that does not
 * look for .web files gets this one: there it is fixed in the window where it is written, which shows it in the right
 * place, though something later on the page may draw over it.
 */
export default function OnTop({ visible, keep, onDismiss, children }: OnTopProps) {
  if (Platform.OS === 'web') {
    if (!visible && !keep) return null;
    return <View style={ [WINDOW, { position: 'fixed' as ViewStyle['position'], zIndex: 1100 }, visible ? null : { display: 'none' }] }>{ children }</View>;
  }
  if (!visible) return null;
  return (
    <Modal visible transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={ onDismiss }>
      <Pressable accessible={ false } style={ { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } } onPress={ onDismiss } />
      { children }
    </Modal>
  );
}
