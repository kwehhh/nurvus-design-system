// What a Modal does as it comes and goes, shared by the React and the Respawn Modal (no React here). Its portal says
// where it is in data-state: closed (hidden: nothing in it takes focus or a click), open (it grows in, then stays),
// closing (it sinks away as it fades; clicks pass through), then closed again once the motion is over. The times are
// src/styles/motion.json's, the one copy the CSS and React Native read too.

import motion from '../../styles/motion.json';

export type ModalState = 'open' | 'closing' | 'closed';

/** How long it takes to leave (motion.json, modal.out.ms): then it is hidden. */
export const MODAL_CLOSE_MS = motion.modal.out.ms;
