// Which WCAG 2.2 success criteria each component is built and tested to
// support, how, and what is still missing. Every "meets" here is checked by a
// test (.ai-assist/tools/nurvus-themes-playwright/probeA11y.js): contrast in
// every theme, keyboard, focus rings and target sizes on the live
// examples. Conformance itself belongs to whole pages, not components: these
// say what a component brings to a page that conforms.

/** The criteria the tags name: number -> name, level, and its W3C "Understanding" page. */
export const CRITERIA = {
  '1.1.1': { name: 'Non-text Content', level: 'A', slug: 'non-text-content' },
  '1.3.1': { name: 'Info and Relationships', level: 'A', slug: 'info-and-relationships' },
  '1.4.1': { name: 'Use of Color', level: 'A', slug: 'use-of-color' },
  '1.4.3': { name: 'Contrast (Minimum)', level: 'AA', slug: 'contrast-minimum' },
  '1.4.10': { name: 'Reflow', level: 'AA', slug: 'reflow' },
  '1.4.11': { name: 'Non-text Contrast', level: 'AA', slug: 'non-text-contrast' },
  '1.4.13': { name: 'Content on Hover or Focus', level: 'AA', slug: 'content-on-hover-or-focus' },
  '1.4.4': { name: 'Resize Text', level: 'AA', slug: 'resize-text' },
  '2.1.1': { name: 'Keyboard', level: 'A', slug: 'keyboard' },
  '2.1.2': { name: 'No Keyboard Trap', level: 'A', slug: 'no-keyboard-trap' },
  '2.2.1': { name: 'Timing Adjustable', level: 'A', slug: 'timing-adjustable' },
  '2.2.2': { name: 'Pause, Stop, Hide', level: 'A', slug: 'pause-stop-hide' },
  '2.3.3': { name: 'Animation from Interactions', level: 'AAA', slug: 'animation-from-interactions' },
  '2.4.3': { name: 'Focus Order', level: 'A', slug: 'focus-order' },
  '2.4.4': { name: 'Link Purpose (In Context)', level: 'A', slug: 'link-purpose-in-context' },
  '2.4.7': { name: 'Focus Visible', level: 'AA', slug: 'focus-visible' },
  '2.4.8': { name: 'Location', level: 'AAA', slug: 'location' },
  '2.5.7': { name: 'Dragging Movements', level: 'AA', slug: 'dragging-movements' },
  '2.5.8': { name: 'Target Size (Minimum)', level: 'AA', slug: 'target-size-minimum' },
  '3.1.2': { name: 'Language of Parts', level: 'AA', slug: 'language-of-parts' },
  '3.3.1': { name: 'Error Identification', level: 'A', slug: 'error-identification' },
  '4.1.2': { name: 'Name, Role, Value', level: 'A', slug: 'name-role-value' },
  '4.1.3': { name: 'Status Messages', level: 'AA', slug: 'status-messages' },
};

export const understanding = (id) => `https://www.w3.org/WAI/WCAG22/Understanding/${CRITERIA[id].slug}`;

const TEXT_CONTRAST = 'Its text colors are theme roles the build checks: 4.5:1 or more in every theme.';

/**
 * Per component: `meets` (criterion -> how), `gaps` (what is missing, plainly),
 * `note` (when the component has no criteria of its own).
 */
export const COMPONENT_A11Y = {
  Anchor: {
    meets: {
      '1.3.1': 'A navigation landmark named "On this page" (by its heading when that is drawn, by its label when not) holding a list of links.',
      '1.4.3': 'The rows are text-muted and the heading text-subtle, each 4.5:1 or more on the page in every theme (the build checks the heading as "anchor heading on bg").',
      '2.1.1': 'Native links: Tab reaches each, Enter scrolls to the section and moves focus to it.',
      '2.4.7': 'A 2px accent ring on keyboard focus, over the accent at 10% (on any row, the one being read too).',
      '2.4.8': 'The section being read is marked (aria-current="location"), and the highlight follows the scrolling.',
      '4.1.2': 'Each row is a link named by its label; the full label is its tooltip when it ends in "…".',
    },
  },
  Button: {
    meets: {
      '1.4.3': TEXT_CONTRAST + ' Danger is on-danger on danger-fill, which every theme checks at 4.5:1 (and the fill at 3:1 on the page). Ghost is text on the page or a card, and on its 8% and 14% washes, all checked at 4.5:1 in every theme. The ink primary is the page\'s color on the text color, at rest, hovered and pressed, checked at 4.5:1 in every theme (and its fill at 3:1 on the page and a card).',
      '2.1.1': 'A native <button>: Tab reaches it, Enter and Space press it.',
      '2.4.7': 'The browser\'s focus ring shows on keyboard focus.',
      '2.5.8': 'Every size is at least 24 by 24 pixels (mini is 24 tall). On a touch screen medium and small reach 44 tall to the finger, past what is drawn.',
      '4.1.2': 'A real button: screen readers say its text and "button", and "dimmed" when disabled. With href it is a real link instead, and they say "link".',
    },
    note: 'A button that is an icon alone needs both: an aria-label, which names it for a screen reader, and a Tooltip with the same words, which names it for everyone else, under the pointer and on keyboard focus. NURVUS\'s own icon-only Buttons are read by a test (tests/unit/iconOnlyTooltip.test.ts); the ones still without a tooltip are listed as known gaps on their own pages.',
  },
  Avatar: {
    meets: {
      '1.1.1': 'Hidden from screen readers by default, because the name is written beside it; labelled reads the name as an image\'s.',
      '1.4.3': 'Initials are the muted text on the surface color, a pair every theme checks at 4.5:1.',
    },
  },
  Badge: {
    meets: {
      '1.1.1': 'A pinned badge takes a label ("2 unread messages") that screen readers read instead of the bare number.',
      '1.4.1': 'The number says it; the fill only draws the eye.',
      '1.4.3': 'Neutral is the text color on a tint of itself; danger is the page color on danger and accent is on-accent on accent-fill, pairs every theme checks at 4.5:1.',
    },
    note: 'Not a control: it rides on the button or icon it belongs to, which carries the target and the focus. With animate, the digits that roll are drawn over the number and hidden from screen readers, which read it once; with prefers-reduced-motion the number is simply the new one (2.3.3).',
  },
  CopyField: {
    meets: {
      '1.3.1': 'The label is a <label for> the field, and the hint is tied to it with aria-describedby, as a TextField\'s.',
      '1.4.1': 'That it was copied is said by the icon (a check) and the button\'s name (Copied), not by a color.',
      '2.1.1': 'The field and its button are two Tab stops; Enter or Space on the button copies. The text can be selected with the keys.',
      '2.2.1': 'Copied goes after 1.5 seconds; nothing is lost when it does, and pressing again copies again.',
      '2.4.7': 'TextField\'s focus on the field; on the copy button a 2px accent ring, alone: the box keeps its resting edge while the keyboard is on the button.',
      '2.5.8': 'The button is 24 or more to press inside every size of field.',
      '4.1.2': 'The button is named for what it does ("Copy the link"), then "Copied".',
      '4.1.3': 'A status region says "Copied" once when the text reaches the clipboard, without moving focus.',
    },
    note: 'Read-only, not disabled: the value keeps its contrast, is in the Tab order and is read by screen readers.',
  },
  RollingNumber: {
    meets: {
      '1.3.1': 'The value is one piece of plain text in the line it belongs to; the rolling digits drawn over it are hidden from screen readers (aria-hidden), so the number is read once, whole.',
      '1.4.3': 'It takes the color of the text it sits in; the digits that roll are that color too.',
      '2.2.2': 'A change moves for 0.3 seconds and stops: nothing loops or keeps moving.',
      '2.3.3': 'With prefers-reduced-motion the rolling digits are not drawn: the new value is simply there.',
    },
    note: 'Not a live region: a count that changes is not announced by itself, which would interrupt on every step. What changed it says so (a toast, the control\'s own state). Selecting or copying takes the value once, as text.',
  },
  ButtonGroup: {
    note: 'A row of Buttons. It adds no criteria of its own; each Button brings its own.',
  },
  Checkbox: {
    meets: {
      '1.3.1': 'A real <input type="checkbox"> inside its <label>. With a hint, it is named by the label alone (aria-labelledby) and the hint is its description (aria-describedby), so each is heard once. A Tag after the label (trailing) is part of the description too, before the hint, and not of the name.',
      '1.4.11': 'The box\'s edge is border-strong, checked at 3:1 against the page; ticked, it is filled with the accent.',
      '2.1.1': 'Tab reaches it, Space ticks it: the browser\'s own checkbox, drawn over.',
      '2.4.7': 'A 2px accent ring around the box on keyboard focus.',
      '2.5.8': 'The whole row is the target; on a touch screen it is 44 tall.',
      '4.1.2': 'Checked, not checked and mixed are the input\'s own states, so screen readers say them.',
    },
  },
  Switch: {
    meets: {
      '1.3.1': 'A real <input type="checkbox" role="switch"> inside its <label>. With a hint, it is named by the label alone (aria-labelledby) and the hint is its description (aria-describedby), so each is heard once. With hideLabel the words are not drawn and still name it.',
      '1.4.1': 'On and off differ by where the thumb sits, not by colour alone.',
      '1.4.11': 'Off, the track is border-strong, checked at 3:1 against the page, and the thumb the page\'s colour, 3:1 on the track; on, the track is the accent\'s fill (3:1 against the page) and the thumb the colour for words on it.',
      '2.1.1': 'Tab reaches it; Space and Enter switch it.',
      '2.3.3': 'When the device asks for less motion the thumb does not slide: on and off change at once.',
      '2.4.7': 'A 2px accent ring around the track on keyboard focus.',
      '2.5.8': 'The whole row is the target; on a touch screen it is 44 tall.',
      '4.1.2': 'Its role is switch and on and off are the input\'s own checked state, so screen readers say them.',
    },
  },
  Dropdown: {
    meets: {
      '1.4.3': TEXT_CONTRAST,
      '2.1.1': 'The WAI-ARIA menu button keys: Enter, Space or ↓ open it on the first action, ↑ on the last; ↑ ↓ Home End and letters move; Enter runs one; Esc closes.',
      '2.4.3': 'Opening moves focus into the menu; choosing an action or Esc puts it back on the button.',
      '2.4.7': 'A 2px accent ring on the button and on the action the keys are on.',
      '2.5.8': 'The button and every action are at least 24 pixels tall.',
      '4.1.2': 'A button that says it has a menu (aria-haspopup) and whether it is open (aria-expanded); the menu is named by the button; a disabled action says so.',
    },
  },
  Callout: {
    meets: {
      '1.3.1': 'Its title is a paragraph in bold, not a heading, so it never breaks the page\'s outline; its words are plain text inside it.',
      '1.4.1': 'The words say what happened; the tone\'s color and icon only draw the eye.',
      '1.4.3': 'The words are the theme\'s text color on each tone\'s 10% wash, checked at 4.5:1 in every theme when the themes are built.',
      '2.5.8': 'The close button is 28 by 28 pixels.',
      '4.1.2': 'Danger is announced at once (role="alert"), the other tones politely (role="status"); the close button is named "Dismiss" (or dismissLabel).',
    },
  },
  EmptyState: {
    meets: {
      '1.3.1': 'Its title is a real heading (level 3 unless you set it), so it sits in the page\'s outline.',
      '1.4.3': TEXT_CONTRAST,
    },
    note: 'When it replaces results after a search, put it in a live region (aria-live="polite") so the change is announced.',
  },
  Sidebar: {
    meets: {
      '1.3.1': 'A complementary landmark (<aside>) with a name (label, such as "Pages"): readers can jump to it.',
      '2.1.1': 'While it shows, Tab reaches everything in it; ⌘B / Ctrl+B shows and hides it when shortcut is on (not while typing).',
      '2.1.2': 'Esc closes the phone drawer and focus goes back to its button: nothing holds the keyboard.',
      '2.3.3': 'It slides instantly when the system asks for less motion.',
      '2.4.3': 'Shut, it is inert: out of the tab order and away from screen readers. Focus inside it when it shuts goes back to its button (aria-controls).',
    },
    note: 'Its button is a NavToggle, which says what it will do ("Hide sidebar") and whether the sidebar is open (aria-expanded).',
  },
  Divider: {
    meets: {
      '1.3.1': 'A real <hr>: screen readers say "separator" where the sections part. With a label, a separator named by its words ("Thursday, December 4, separator"), the words drawn once and heard once. One that folds is a button and the group it names, not a separator.',
      '2.1.1': 'One that folds: its label is a real button, one Tab stop; Enter and Space fold and open the section. Folded, nothing in the section takes a Tab.',
      '2.3.3': 'One that folds opens and shuts at once, and its chevron jumps, when the system asks for less motion.',
      '2.4.7': 'One that folds: the button shows the accent ring when the keyboard reaches it.',
      '2.5.8': 'One that folds: on a touch screen the button answers a press 44 tall, though its words are 20.',
      '4.1.2': 'One that folds: a button named by the label, expanded or collapsed (aria-expanded), that says which section it controls (aria-controls); the icon and the chevron are hidden from screen readers.',
    },
    note: 'Decorative to the eye (the border role has no contrast minimum); the headings either side carry the structure. A control given as end is the app\'s own: it names itself, stands outside the separator and outside the button that folds (it is in neither\'s name), takes the Tab after that button, and stays while the section is folded.',
  },
  Skeleton: {
    meets: {
      '1.3.1': 'Hidden from screen readers (aria-hidden): the blocks say nothing. The region they fill says what is loading once, with aria-busy and one status.',
      '2.3.3': 'Every look holds still when the system asks for less motion.',
    },
    note: 'It changes slowly and only in tint (a band every 3.2 s, a pulse every 3 s): nothing flashes, nothing moves position.',
  },
  SummaryRow: {
    meets: {
      '1.3.1': 'A link when it leads somewhere, a button when it does something, a plain row when neither: what it is, not how it looks.',
      '1.4.1': 'Urgent is a word in the label as well as the accent: the color only draws the eye.',
      '1.4.3': TEXT_CONTRAST,
      '2.4.4': 'Its name is the label and the value ("Waiting on you 3"), so it says where it goes.',
      '2.4.7': 'A 2px accent ring on keyboard focus.',
      '2.5.8': 'At least 44 tall, the whole row the target.',
    },
  },
  Timeline: {
    meets: {
      '1.3.1': 'An ordered list, newest first (a thread: oldest first, each day a separator named by its date); each date a <time> with the exact date in datetime; the line and the dots are drawn, nothing to read.',
      '1.4.3': TEXT_CONTRAST,
      '2.4.4': 'A link\'s name is its entry\'s words, or the "View all" words with the arrow hidden, so each says where it goes.',
      '2.4.7': 'A 2px accent ring on keyboard focus, on every link.',
    },
  },
  DropZone: {
    meets: {
      '1.3.1': 'It adds no element a screen reader meets: what it wraps keeps its own names and roles. The outline is drawn for the eye and hidden (aria-hidden), because it exists only while a mouse drags.',
      '1.4.3': TEXT_CONTRAST,
      '1.4.11': 'The dashed outline is the accent on its own wash, 3:1 or more.',
    },
    note: 'Dragging needs a mouse, so it is never the only way: put a button that opens the file picker beside it, which a keyboard and a phone can use (2.1.1 is that button\'s). It takes no focus and has nothing to press. What it turns away goes to onRefuse, to be said in words where the page says things.',
  },
  UploadCard: {
    meets: {
      '1.1.1': 'Its picture is decoration (alt="", in a box hidden from screen readers): the name beside it says what it is.',
      '1.3.1': 'The bar is a real progressbar named "Uploading Front door", with its value. The words under it say the same for the eye and are hidden from screen readers, so they hear it once.',
      '1.4.3': TEXT_CONTRAST,
      '4.1.3': 'A status says "Uploading Front door. 2 more waiting." when it starts and when the next one does, and "Uploaded Front door." once it is done, not at every percent. It is on the page empty first and filled a moment later, the same node throughout, so screen readers that skip a status arriving already filled still hear it.',
    },
    note: 'It takes no pointer and no focus: it reports, and nothing on it can be pressed. Cancel or Retry belongs on the page. With animate it rises and fades; when the system asks for less motion it fades without moving (2.3.3).',
  },
  TransferCard: {
    meets: {
      '1.1.1': 'Its mark, or its picture (alt=""), is decoration, in a box hidden from screen readers: the name beside it says what it is.',
      '1.3.1': 'The bar is a real progressbar named "Uploading Kitchen, before" (or Downloading, and the name), or in your own words (barLabel) for work that is neither, with its value. The words under it say the same for the eye and are hidden from screen readers, so they hear it once.',
      '1.4.1': 'Done, failed or a warning is never the bar\'s color alone: the words say "Uploaded" or "Couldn\'t upload", and the mark turns to a check, an error sign or a warning sign.',
      '1.4.3': TEXT_CONTRAST,
      '1.4.11': 'Its mark is 3:1 or more against its own tile in every theme: the arrow in the accent, the check in the success green, the error sign in the danger color, the warning sign in the warning color.',
      '2.1.1': 'Dismiss, on a failed card, is a real button named "Dismiss": Tab reaches it and Enter or Space presses it. Try now, when the card has one, is a real button too, named by its words, and Tab reaches it first.',
      '2.2.1': 'It goes by itself 1.5 seconds after it is done, but it holds nothing to read that is not said: the status has said so already. A failed one, or one with a warning, stays until it is dismissed or the page takes it away.',
      '2.3.3': 'With less motion asked for (prefers-reduced-motion, Reduce Motion on a phone), it fades without rising or dropping.',
      '2.5.8': 'Dismiss is a small button, 32 square, and Try now a small button 32 tall: over the 24 a pointer target needs.',
      '4.1.3': 'A status says "Uploading Kitchen, before, 3 pictures." when it starts and when the next one does, Uploaded and the same name when it is done and Couldn\'t upload and the name, with the note, when it failed, not at every percent. It is on the page empty first and filled a moment later, the same node throughout.',
    },
    gaps: ['Its Dismiss is an icon alone, named for a screen reader and with no tooltip yet. NURVUS asks every button that is an icon alone to show its name in a tooltip (Components › Button).'],
    note: 'It takes no pointer and no focus but a failed card\'s buttons: Dismiss (given onDismiss) and Try now (given onRetry). Any other card reports. Stop belongs on the page. UploadCard and DownloadCard are this card with their own defaults.',
  },
  DownloadCard: {
    meets: {
      '1.3.1': 'The bar is a real progressbar named "Downloading Blade Sign, Garland Ave", with its value ("100%, Done" at the end). The words under it say the same for the eye and are hidden from screen readers, so they hear it once.',
      '1.4.1': 'Done, failed or a warning is never the bar\'s color alone: the words say "Downloaded" or "Couldn\'t download", and the mark turns to a check, an error sign or a warning sign.',
      '1.4.3': TEXT_CONTRAST,
      '1.4.11': 'Its mark is 3:1 or more against its own tile in every theme: the arrow in the accent while it comes down, the check in the success green when it is done, the error sign in the danger color when it failed, the warning sign in the warning color, all on the same plain tile.',
      '2.2.1': 'It goes by itself 1.5 seconds after it is done, but it holds nothing to read that is not said: the status has said "Downloaded" already, and the file is saved.',
      '2.3.3': 'With less motion asked for (prefers-reduced-motion, Reduce Motion on a phone), it fades without rising or dropping.',
      '4.1.3': 'A status says "Downloading Blade Sign, Garland Ave, 22 photos." when it starts and when the next one does, and Downloaded and the same name when it is done, not at every percent. It is on the page empty first and filled a moment later, the same node throughout.',
    },
    note: 'As it is, it takes no pointer and no focus: it reports, and nothing on it can be pressed. Stop or Try Again belongs on the page, unless a failed card is given onRetry or onDismiss (TransferCard\'s Try now and Dismiss buttons); a failed one stays on the card (status="failed"), saying why, until the page takes it away.',
  },
  NodeMap: {
    meets: {
      '1.1.1': 'The map is a picture (role="img") named by the sentence the app gives, which says what it shows and where the list of the same things is; the canvas inside it is hidden.',
      '1.3.1': 'A drawing has no order to read in, so the app pairs the map with a real list of the same things (Pair It with a List); the map says so in its name.',
      '1.4.1': 'The current node has a ring as well as its colour, a dashed link is dashed, and a node\'s colour is the app\'s extra, never its only sign.',
      '1.4.3': 'A title is the theme\'s text on the page, with the page\'s colour round its letters, and on a card tinted 20% with the node\'s colour: 4.5 to 1 in every theme, checked by tools/contrast.mjs.',
      '1.4.11': 'A link, a dot\'s ring, a body\'s edge and a full card\'s edge are the theme\'s strong border, 3 to 1 on the page in every theme, so the smallest dot (4 across, a node with no link) is seen by its ring whatever its own colour; the keyboard\'s ring is the accent. A full card under the pointer has no edge added: the keyboard\'s ring alone marks the active card. The wash under the pointer is an extra: the pointer cursor and the title that appears say the same.',
      '1.4.13': 'A node\'s tooltip: Esc hides it without moving the keys off the node, and it stays hidden until the pointer or the keys go to another node; the pointer can move onto it; it stays until the pointer or the keys leave the node. It holds the node\'s whole title, which the live line has read, and a line the app adds. A link handle\'s tooltip ("Drag to Link") is the same, and begins outside all that answers a press on the handle; what it says is in the map\'s own description of its keys. The round button on a chosen link is an icon alone, so it has a tooltip with its name ("Remove Link", or unlinkLabel): while the pointer rests on it, and at once when the link was chosen with the keys.',
      '2.1.1': 'One Tab stop: the arrow keys move a ring to the nearest node that way (a body of several nodes is one stop), Enter or Space opens it, plus and minus zoom, 0 fits, F shows only that node with what it links to and Shift F its island, Escape steps back out a level (inside an island: to its Fit, then out). The zoom slider is a range input the arrow keys move. Enter on a body opens it where it is and puts the ring on its lead node; Escape then goes back to the view it was opened from. Pause, the zoom and Fit are buttons. With openOn "arrive" Enter brings the node to the middle and then opens it; with "second" Enter opens it at once. A box that selects (dragSelect) is drawn with a mouse only and has no keys, so an app that uses it gives the same choice in its list. Among the full cards the arrows choose the active card, and Tab then goes into its own controls. Links by hand (linkHandles, onUnlink) have their keys: L starts a link from the node the ring is on, the arrows choose the other node, Enter links them and Escape cancels; Shift L chooses that node\'s links one after the other, and Delete or Backspace asks for the chosen one to be removed. A link is never drawn by a drag alone: those keys do it, and so does a press on a handle followed by a press on the other node.',
      '2.2.2': 'As it comes nothing moves by itself. A map given a drift has a Pause button, and the drift stops while the tab is hidden or the map is off the screen. The ball a fresh map opens from happens once and is over in three and a half seconds.',
      '2.3.3': 'With prefers-reduced-motion nothing drifts, nothing eases and nothing moves into place: no ball, no push from the pointer, a zoom lands at once, a pressed node that openOn would bring closer opens at once, and the map is drawn once, settled. A node a new link brings in is there at once, and the dashes of linkHoverLook "dashes" are drawn and do not travel.',
      '2.4.3': 'A Panel opened with Enter takes the focus to its first control; Escape closes it and hands the focus back to the map, on the same node. The full cards are in the page in the nodes\' own order, and every one but the active card is inert: after the map, Tab meets the active card\'s controls and then the map\'s buttons. Escape inside a card hands the keys back to the map, on that card\'s node.',
      '2.4.7': 'The node, body or full card the keyboard is on has NURVUS\'s ring, 2 wide and 2 out, and is brought into view (a full card to the middle). Tab puts the keyboard on a node at once, so the focus is always shown on the thing it is on; the map itself has no ring, and a press with a pointer draws none. A link chosen with the keys has the same ring round its Remove Link button.',
      '2.5.8': 'A press counts within 22 of a dot\'s or a body\'s middle under a finger, a 44 target, and within 12 with a mouse, a 24 one, however small the dot is drawn (4 at the least); the buttons are 32. A link handle is drawn 8 across and answers within 12 of its middle, a 24 target, and the button that removes a chosen link is 24. A dot\'s title is part of its target: a press on the name is a press on the node.',
      '4.1.2': 'The node the keyboard is on is read through a live line (its label, or its title; for a body, what clusterLabel gives, "12 notes"; its island while every island is shown; and, when the keyboard has just come to the map, what Enter does there); the Panel is a dialog named by its node, and a full card is a group named by its node, outside the picture.',
      '4.1.3': 'Moving from node to node is said without moving the focus (aria-live="polite"), and so is how many nodes are selected, whether a box, a press with Shift held or the app\'s own Select All changed it. Each step of a link made or removed by hand is said the same way: where it starts, the node it would join or why that node can\'t take it, that it was made, cancelled or removed.',
    },
    note: 'The keys are for a keyboard user who sees the map. A screen reader user is served by the list the app gives beside it, which the map\'s sentence names: give that list always. Say what solid and dashed mean in words beside the map.',
  },
  OptionCard: {
    meets: {
      '1.3.1': 'A real <input type="radio"> inside its <label>: the card\'s words are its name.',
      '1.4.1': 'Chosen is never color alone: the radio\'s own state, and the ticked disc. A compact card has no disc: chosen, it turns solid accent-fill, 3:1 or more against an unchosen card in every theme, with a ring inside its edge.',
      '1.4.3': 'Chosen, it is on-accent on accent-fill; otherwise the text roles on the page color: pairs every theme checks at 4.5:1.',
      '1.4.11': 'The card\'s edge is border-strong, checked at 3:1 against the page.',
      '2.1.1': 'The browser\'s own radio group: Tab enters it once, the arrow keys move the choice.',
      '2.4.7': 'A 2px accent ring around the card on keyboard focus.',
      '2.5.8': 'The whole card is the target, at least 48 tall.',
      '4.1.2': 'Checked and disabled are the radio\'s own states, so screen readers say them.',
    },
    note: 'Name the group: role="radiogroup" with aria-label on the row, or a <fieldset> and its <legend>.',
  },
  CardStrip: {
    meets: {
      '1.3.1': 'A list named by its label, each card a button in a list item: a screen reader says how many there are and where it is.',
      '1.4.1': 'The current card has a line in the text colour as well as aria-current; a faded card says why with a tag.',
      '1.4.3': 'The title is the theme\'s text and the line under it the muted text, on the surface; a faded card\'s words are the muted text on a fill half way to the page.',
      '1.4.10': 'It is as wide as the room it is given and slides inside itself: twenty cards do not make a page 320 wide scroll sideways.',
      '2.1.1': 'One Tab stop; the arrow keys, Home and End move from card to card, Enter or Space opens, Delete or Backspace asks the app to remove. A card\'s own button (its one action, or its menu) is the next → from the card; the menu opens with Enter, Space or ↓ and closes with Escape, the focus back on its button. The arrows for a mouse are not Tab stops: the arrow keys do their work.',
      '2.4.3': 'After a card is removed with a key or by its own button, the focus goes to the card in its place, or to what follows the cards when none is left; after a card\'s menu moved it, the focus is on that card\'s button where it is now.',
      '2.4.7': 'Keyboard focus shows NURVUS\'s ring, 2 outside the card; the list keeps 4 round its cards, so the ring is never cut by what scrolls, and a focused card slides into view whole.',
      '2.5.8': 'Each card is 160 wide and never under 44 tall; the arrows and a card\'s own button are 32, and that button takes a finger\'s press 44 across.',
      '4.1.2': 'Each card is a button named by its words, or by its own label; the open one has aria-current, one that can\'t be opened aria-disabled, and Delete is said with aria-keyshortcuts. A card\'s own button is beside the card\'s, never inside it, named with its card ("Remove, Packing list"); a menu\'s button says it opens a menu and whether it is open.',
    },
    gaps: ['A card\'s menu button is an icon alone, named for a screen reader and with no tooltip yet (the arrows and a card\'s one action have theirs). NURVUS asks every button that is an icon alone to show its name in a tooltip (Components › Button).'],
    note: 'The arrow keys are an extra for the keyboard: a screen reader that takes them for itself still reaches, reads and opens every card. Give a way to remove that needs no keyboard too. The arrows slide the row at once with prefers-reduced-motion.',
  },
  ColorSwatch: {
    meets: {
      '1.4.1': 'The chosen colour has a tick and a ring, not only its colour.',
      '1.4.11': 'Each dot is edged in the control edge, and the ring is the accent: 3:1 or more on the page and on a card, in every theme.',
      '2.1.1': 'One Tab stop; the arrow keys, Home and End move the choice, Space chooses. The + for a color of your own is the next Tab stop: a color field, opened with Space or Enter.',
      '2.4.7': 'Keyboard focus shows NURVUS\'s ring, 2 outside the dot\'s 32, clear of the next dot; the + shows the same ring.',
      '2.5.8': 'Each dot is 32 to press, on a phone too.',
      '4.1.2': 'A radio group named by its label; each dot a radio named by its colour, checked or not. A remembered color is a radio named by its code; the + is a color field named "Custom color".',
    },
    note: 'Hover and pressed show a ring and a fill behind the dot; neither changes its size or place. The fills fade in 0.15 seconds, and at once with prefers-reduced-motion.',
  },
  DateField: {
    meets: {
      '1.3.1': 'The label is a <label for>, and the hint or error is tied to the field with aria-describedby.',
      '2.1.1': 'Typing the day works in every browser, in the reader\'s own order. The calendar, NURVUS\'s on a desk unless calendar={ false }, is the keys\' too: Alt+↓ on the field opens it, and every day is reached and taken by the keys alone: the arrows, Page Up and Down (Shift for a year), Home and End, Enter.',
      '2.1.2': 'Escape always closes the calendar and puts you back on the field; Tab goes round its controls.',
      '2.4.3': 'The calendar opens on the chosen day, or today, and closing it returns the focus to the field.',
      '2.4.7': 'TextField\'s focus: the edge turns accent and a second pixel makes the ring 2px. In the calendar, a 2px accent ring around the day.',
      '2.5.8': 'The calendar\'s days are 36 square and its month buttons 32. On a touch screen the field opens the system\'s picker instead.',
      '3.3.1': 'An error is words under the field, with an icon, and marks it invalid.',
      '4.1.2': 'A real <input type="date">: screen readers say it as a date. The calendar icon is a button named "Choose a date" that says it opens a dialog (aria-haspopup) and whether it is open (aria-expanded). The calendar is a dialog named by the label, the month a grid named by its heading; the chosen day is selected, today is current, and a day it does not take is disabled.',
    },
  },
  TimeField: {
    meets: {
      '1.3.1': 'The label is a <label for>, and the hint or error is tied to the field with aria-describedby.',
      '1.4.3': TEXT_CONTRAST,
      '2.1.1': 'Typing the time works, in the reader\'s own clock (9:30 AM, or 09:30). The list of times is the keys\' too: Alt+↓ on the field opens it, ↑ ↓ Page Up Page Down Home End move, typing finds a time, Enter takes it, Esc closes it and the focus goes back to the field.',
      '2.4.7': 'TextField\'s focus: the edge turns accent and a second pixel makes the ring 2px. In the list, the time the keys are on has a 2px ring: the accent, or the fill\'s own ink on the chosen time.',
      '2.5.8': 'The clock is a button 24 to 32 square, by the field\'s size (the whole field on a touch screen); the field is 32 tall at its smallest; each time in the list is 36 tall (44 to a finger).',
      '3.3.1': 'An error is words under the field, with an icon, and marks it invalid.',
      '4.1.2': 'A real <input type="time">: screen readers say it as a time, with its value. The clock is a button named "Choose a time" that says it opens a list (aria-haspopup) and whether it is open (aria-expanded); the list is a listbox named by the field, each time an option, the chosen one selected.',
    },
  },
  Calendar: {
    meets: {
      '1.3.1': 'A table with role="grid", named by its month\'s heading; the days of the week are column headers with their full names.',
      '1.4.1': 'Colour never says it alone: today is a filled disc, a shape no other day has, with its number on it, the chosen day is selected, and an overdue day\'s red count is read with its words ("2 runs due, 1 overdue").',
      '1.4.3': 'A count is a Badge: a neutral one is the text on its tint, an overdue one the page\'s colour on danger, a pair every theme checks at 4.5:1.',
      '2.1.1': 'Every day is reached and chosen by the keys alone: the arrows by a day or a week, Home and End, Page Up and Down (Shift for a year), Enter or Space.',
      '2.4.3': 'One tab stop in the grid, the focused day; turning the month keeps the focus on it.',
      '2.4.7': 'A 2px accent ring inside the focused day.',
      '2.5.8': 'A day is a seventh of the width and 52 tall; wherever the calendar draws the month by itself, a day is at least 44 wide (narrower, it draws the week). The month buttons are 32.',
      '4.1.2': 'Each day is a gridcell named with its date and what falls on it; the chosen one is selected, today is current.',
    },
    gaps: ['Its Previous and Next buttons are icons alone, each named for a screen reader and with no tooltip yet. NURVUS asks every button that is an icon alone to show its name in a tooltip (Components › Button).'],
  },
  Heatmap: {
    meets: {
      '1.3.1': 'Each month is a table with role="grid", named by its month and year and described by its total; the days of the week are column headers with their full names.',
      '1.4.1': 'Colour never says it alone: every day is named with its count in words ("Wednesday, December 17, 2026: 3 runs due, 1 overdue") and shows them in a tooltip; today is a ring and current, the chosen day a dot and selected, an overdue day a red ring and its words.',
      '1.4.3': 'The months\' names and totals, the days of the week and the key are the theme\'s text and muted text on the page: every theme checks them at 4.5:1. The tooltip is Tooltip\'s inverted pair.',
      '1.4.11': 'Every shade is 3:1 or more against the page and against a Panel, in every theme; the rings (today in the text colour, overdue in red) too, and the chosen day\'s dot 3:1 against its square.',
      '1.4.13': 'The tooltip: Esc hides it without moving the focus, the pointer can move onto it, and it stays until the pointer or the focus leaves.',
      '2.1.1': 'Every day is reached and chosen by the keys alone: the arrows by a day or a week, across the months, Home and End, Page Up and Down (Shift for a year), Enter or Space.',
      '2.3.3': 'The tooltip appears without moving when the system asks for less motion.',
      '2.4.3': 'One tab stop for all the months, the focused day; the arrows carry it from one month into the next.',
      '2.4.7': 'A 2px accent ring round the focused day, 1 off its square.',
      '4.1.2': 'Each day is a gridcell named with its date and what falls on it; the chosen one is selected, today is current.',
    },
    gaps: ['On a phone, three months side by side make a day about 12 square, under 24 (2.5.8). A press always lands on a day (its box takes the gap too), shows its tooltip above the finger, a sideways slide moves along the days and letting go chooses one; the page lists what falls on it below. Where a day must be 24, give the heatmap the width (a day is 24 in a month 168 wide) or fewer months.'],
  },
  ColumnChart: {
    meets: {
      '1.1.1': 'The picture has its words: every column is a list item that says its key and its value ("Wednesday, December 17, 2026: 5 people"), and the table under it holds every number.',
      '1.3.1': 'The columns are a list (role="list") named by the chart\'s label, in order; the table has the label as its caption, column headers and a row header for each key.',
      '1.4.1': 'One series in one colour, so colour carries no meaning to miss; the column under the pointer or the focus is darker or brighter and also has its tooltip and its focus ring.',
      '1.4.3': 'The numbers on the left, the labels under the columns and the table are the theme\'s text and muted text: every theme checks them at 4.5:1. The tooltip is Tooltip\'s inverted pair.',
      '1.4.11': 'Every column is 4.2:1 or more against the page and against a Panel in every theme, and 6.6:1 under the pointer or the focus.',
      '1.4.13': 'The tooltip: Esc hides it without moving the focus and it stays hidden until the pointer moves; the pointer can move onto it; it stays until the pointer or the focus leaves. With tooltip="pointer" it goes beside the pointer and with it, so it never covers what the pointer is on, and it holds only what the point already says and the table lists.',
      '2.1.1': 'Every column is reached by the keys alone: ← and → by a column, Home and End to the ends; the table opens with Enter or Space on its summary.',
      '2.4.3': 'One tab stop for all the columns, then the table\'s summary.',
      '2.4.7': 'A 2px accent ring round the focused column and round the table\'s summary.',
    },
    gaps: ['With many columns in a narrow chart (90 days on a phone), a column is under 24 wide (2.5.8). Each column\'s target is the whole height of the chart and its whole share of the width, a press shows its tooltip and a sideways slide moves it along the columns, and the table lists every value with a full-width row each.'],
  },
  BarList: {
    meets: {
      '1.1.1': 'The bars are hidden from a screen reader and every one has its words: its badge and the name, its Tag if it has one, and the number ("12 visits").',
      '1.3.1': 'A list (role="list") named by the label: an ol when the bars are ranked by value, the largest first, a ul in the order given; each item its name, then its number.',
      '1.4.1': 'One series in one colour, so colour carries no meaning to miss: each bar\'s length is also written as its number at the tip.',
      '1.4.3': 'The names and the numbers are the theme\'s text colour, the empty line muted text: every theme checks them at 4.5:1.',
      '1.4.10': 'Nothing scrolls sideways at 320 wide: in a column under 22rem the name sits over its bar, and a long name, an address, wraps.',
      '1.4.11': 'Every bar is 4.2:1 or more against the page and against a Panel in all seven themes (ColumnChart\'s colour).',
      '2.1.1': 'Every link and the "Show all" button are reached with Tab and work with Enter.',
      '2.4.7': 'Links and the "Show all" button show their focus ring (Link\'s and Button\'s).',
      '4.1.2': '"Show all" is a button named by its words ("Show all 11", then "Show fewer"), with aria-expanded and aria-controls naming the list it opens.',
    },
  },
  StatTile: {
    meets: {
      '1.1.1': 'The arrow is hidden from a screen reader, and its direction is said in words in its place: "Up 23% vs the 30 days before".',
      '1.3.1': 'The label, the number, the hint and the change are paragraphs in reading order, the label first, so the number is heard with its name.',
      '1.4.1': 'Up or down is the arrow\'s shape (▲ or ▼) and a word for a screen reader; the colour only adds whether it is good news.',
      '1.4.3': 'The label, the hint and "then" are the muted text, the number and the change the text colour: every theme checks them at 4.5:1. Only the arrow takes the success or danger colour.',
      '1.4.10': 'Nothing scrolls sideways at 320 wide: tiles in a Grid go one under another, and a long number or label wraps inside its tile.',
      '1.4.11': 'A coloured arrow is 3:1 or more against its tile in every theme (Apollo White\'s green, 4.18:1, the least).',
    },
  },
  LineChart: {
    meets: {
      '1.1.1': 'The picture has its words: every point is a list item that says its key and its value ("Thursday, December 17, 2026: 10 visits"; with series, every line\'s: "…: People 4, Bots 12, Others 2"), the lines and the dots are hidden from a screen reader, and the table under it holds every number.',
      '1.3.1': 'The points are a list (role="list") named by the chart\'s label, in order; the table has the label as its caption, column headers and a row header for each key.',
      '1.4.1': 'One line is one colour, so colour carries no meaning to miss. With series, each line is named in a legend and again at its end, every point says each name and value, and in forced colours the lines are dashed and dotted: no line is told by its colour alone. The point under the pointer or the focus is larger, with a hairline down the plot, its tooltip and its focus ring.',
      '1.4.3': 'The numbers on the left, the labels under the chart and the table are the theme\'s text and muted text: every theme checks them at 4.5:1. The tooltip is Tooltip\'s inverted pair.',
      '1.4.11': 'The line and its dots are ColumnChart\'s colour, 4.2:1 or more against the page and against a Panel in every theme, and the point under the pointer or the focus 6.6:1. With series, each line is a chart colour the build checks at 3:1 or more against the page and a card in every theme.',
      '1.4.13': 'The tooltip: Esc hides it without moving the focus and it stays hidden until the pointer moves; the pointer can move onto it; it stays until the pointer or the focus leaves. With tooltip="pointer" it goes beside the pointer and with it, so it never covers what the pointer is on, and it holds only what the point already says and the table lists.',
      '2.1.1': 'Every point is reached by the keys alone: ← and → by a point, Home and End to the ends; the table opens with Enter or Space on its summary.',
      '2.4.3': 'One tab stop for all the points, then the table\'s summary.',
      '2.4.7': 'A 2px accent ring round the focused point\'s box and round the table\'s summary.',
    },
    gaps: ['With many points in a narrow chart (90 days on a phone), a point\'s box is under 24 wide (2.5.8). Each box is the whole height of the chart and its whole share of the width, a press shows its tooltip and a sideways slide moves it along the points, and the table lists every value with a full-width row each.'],
  },
  ToastHost: {
    meets: {
      '1.4.1': 'The words say success or failure; the icon and the edge only support them.',
      '1.4.3': 'The text color on the page color, a pair every theme checks at 4.5:1.',
      '2.2.1': 'A pointer or focus on a toast, or on a stack of them, keeps them all there; let go, each takes the time it had left, never under 1.5 seconds.',
      '2.3.3': 'It fades instead of rising when the system asks for less motion.',
      '4.1.3': 'One status region, always on the page: screen readers say each toast\'s words as it comes, without focus moving.',
    },
    note: 'Dismiss is a real button, 44 to a finger on a touch screen.',
  },
  Sheet: {
    meets: {
      '1.3.1': 'A dialog named by its title (or label), with aria-modal.',
      '2.1.1': 'Tab reaches everything in it.',
      '2.1.2': 'Its Close (a button you can see, beside its title), Esc and a click on the page behind close it, and focus goes back: nothing holds the keyboard.',
      '2.3.3': 'It appears at once when the system asks for less motion; let go after a swipe, it jumps back or away; content swapped in it (contentKey) is there at once, with no slide.',
      '2.4.3': 'Opening moves focus into it, Tab stays inside, and closing gives focus back to the button that opened it. When what it holds is swapped (contentKey), focus goes to the sheet, which says the new title, or stays on a field the app focused in the new content; what is leaving is out of reach.',
      '2.5.7': 'A swipe down is one way to close it, never the only one: a press on the dimmed page above it, Esc, or a button in it does the same.',
    },
    gaps: ['Its Close is an icon alone, named for a screen reader and with no tooltip yet. NURVUS asks every button that is an icon alone to show its name in a tooltip (Components › Button).'],
    note: 'Shut, it is hidden (visibility), so nothing in it takes focus or a click.',
  },
  Modal: {
    meets: {
      '1.3.1': 'A dialog named by its title (or label), with aria-modal.',
      '1.4.3': TEXT_CONTRAST,
      '2.1.1': 'Tab reaches everything in it.',
      '2.1.2': 'Esc, its Close and a click on the page behind close it, and focus goes back: nothing holds the keyboard.',
      '2.3.3': 'It fades, without growing or moving, when the system asks for less motion: with openFrom too, nothing grows out of the thing pressed, and content swapped in it (contentKey) is there at once, with no slide.',
      '2.4.3': 'Opening moves focus into it, Tab stays inside, and closing gives focus back to the button that opened it. When what it holds is swapped (contentKey), focus goes to the modal, which says the new title, or stays on a field the app focused in the new content; what is leaving is out of reach.',
    },
    gaps: ['Its Close is an icon alone, named for a screen reader ("Close") and with no tooltip yet. NURVUS asks every button that is an icon alone to show its name in a tooltip (Components › Button).'],
    note: 'Shut, it is hidden (visibility), so nothing in it takes focus or a click; while it fades away, clicks pass through to the page.',
  },
  FullPageModal: {
    meets: {
      '1.3.1': 'Its title is a real heading, and it names the dialog.',
      '1.4.3': TEXT_CONTRAST,
      '2.1.1': 'Esc calls onClose; everything in it works by keyboard.',
      '2.1.2': 'Tab is kept inside while it is open (a modal must), and Esc or its own Close button always lets people out.',
      '2.4.3': 'Opening it moves focus into it; closing it gives focus back to the button that opened it.',
      '4.1.2': 'A modal dialog (role="dialog", aria-modal="true") named by its title: screen readers say "Settings, dialog".',
    },
  },
  Icon: {
    meets: {
      '1.1.1': 'Without a label an icon is decorative and hidden from screen readers (the words beside it say it); with a label it is an image with that name.',
      '1.4.11': 'Drawn in the text color (currentColor): 4.5:1 or more in every theme, above the 3:1 an icon needs.',
    },
  },
  HistoryList: {
    meets: {
      '1.3.1': 'An ordered list (<ol>): screen readers say "list, 5 items" and each step\'s place.',
      '1.4.3': TEXT_CONTRAST,
      '2.1.1': 'Each step is a <button>: Tab reaches it, Enter jumps to it.',
      '2.4.7': 'A 2px accent ring on keyboard focus.',
      '4.1.2': 'The current step carries aria-current="step".',
    },
  },
  Grid: {
    meets: {
      '1.4.4': 'Gaps are rem and the breakpoints em, so with bigger text the columns get fewer and wider instead of overflowing.',
    },
    note: 'Columns only: what you put in them decides the rest. Keep the reading order in the code the order people see (CSS grid can show it differently).',
  },
  // WordMe.sh needs it where a picture doesn't load.
  ImageFallback: {
    meets: {
      '1.1.1': 'Read as an image named by its words ("Image not available"), so a screen reader says what is missing, once; the icon inside is hidden.',
      '1.4.3': 'The words are the text color: 4.5:1 or more in every theme, on the page, a card or a tint, and over the stripes too.',
      '1.4.11': 'The icon is the text color too: 3:1 or more against the same backgrounds.',
    },
    note: 'Not a control and not an alert: nothing to press, and nothing is announced when it appears. Where a missing picture needs a way out (try again, upload another), put a Button beside it.',
  },
  ImageViewer: {
    meets: {
      '1.1.1': 'Each photo carries its alt text, given with it; the count and caption in the bar say which one it is. A photo that can\'t be loaded is replaced by its stand-in (ImageFallback), read as an image named "its alt: not available"; in the strip and in All Photos the stand-in is only drawn, and each button keeps the photo\'s name.',
      '1.4.3': TEXT_CONTRAST,
      '1.4.11': 'The current picture in the strip, and in All Photos, is marked by a ring in the accent, 2 wide, outside a 2 gap of the ground\'s color. The ring is read against the gap, not against the picture: at least 3:1 in every theme (5.35:1 at the lowest), whatever the picture is. In the strip the other pictures are drawn at 60%. The mark is not color alone: the thumbnail carries aria-current, and the count in the bar says which one it is.',
      '2.1.1': 'Everything works from the keyboard: ← → to move, Z + − 0 to zoom, Esc to close, ? for the keys, and a key for each action of your own.',
      '2.1.2': 'A modal dialog: Tab goes round its own controls, and Esc always closes it (the Keys panel first, when open).',
      '2.4.3': 'Focus moves to the dialog when it opens and back to what opened it when it closes.',
      '2.4.7': 'Every control shows a ring on keyboard focus. On a thumbnail it is a ring in the text color, 2 wide and 4 out: outside where the current picture\'s accent ring sits, so the current one shows both.',
      '2.5.7': 'Nothing needs a drag: a click zooms in where it was (so any part can be reached), − + and Fit step the zoom, and the keys do the same.',
      '4.1.2': 'role="dialog" with aria-modal and a name; every icon button is named; the zoom level is an <output> read when it changes; an action names its key in aria-keyshortcuts.',
    },
    gaps: ['Its Zoom out, Zoom in, Keys, Close, Previous photo and Next photo buttons are icons alone, each named for a screen reader and with no tooltip yet. NURVUS asks every button that is an icon alone to show its name in a tooltip (Components › Button).'],
    note: 'The aside is a complementary landmark named "About this photo". All Photos is a group of buttons, each named by the photo\'s alt text, the one that was shown marked aria-current and, for the eye, ringed in the accent with the word "Current" (drawn only); keyboard focus is a ring in the text color further out (2.4.7), so the two are never mistaken for each other. It opens with focus on that one, and Esc goes back to the photo. With openFrom, the viewer fades in as its picture grows from the one pressed, and goes back as it closes: 0.3s and 0.2s, a fade alone with prefers-reduced-motion (2.3.3); the copy that flies, and the copy of the viewer that fades out, are hidden from screen readers and take no focus or press. For a photo that can\'t be shown the zoom is put away: its buttons are disabled and its keys do nothing.',
  },
  Island: {
    meets: {
      '1.3.1': 'A <section> named by its label: a region ("Your decision, region"), so a screen reader can jump to the page\'s decision from anywhere; its actions are real buttons, in reading order (the main one first).',
    },
    note: 'Floating, it stays in the page\'s order (sticky, not fixed or a portal): it is read and tabbed to where it sits, after the content it decides on.',
  },
  Kbd: {
    meets: {
      '1.3.1': 'Real <kbd> elements, one for the shortcut and one per key, so it is marked as keyboard input.',
      '1.4.3': TEXT_CONTRAST,
    },
    note: 'Showing a shortcut helps people find it; also put aria-keyshortcuts on the control, so assistive technology can announce it.',
  },
  Layout: {
    note: 'Spacing and alignment only. It adds no criteria of its own; what you put in it decides.',
  },
  Loader: {
    meets: {
      '1.1.1': 'The mark is decorative (hidden from screen readers); the label says what is happening.',
      '2.2.2': 'A loading animation is essential: it shows the page isn\'t stuck. It only changes brightness, nothing moves, so it keeps going with reduced motion.',
      '4.1.3': 'A status (role="status"): screen readers say its label, "Loading", without moving focus.',
    },
  },
  LanguageSwitcher: {
    meets: {
      '1.3.1': 'A navigation landmark named by its label ("Language", or the page\'s own word for it) holding a list of links. The dots between them are drawn by CSS, so a screen reader has nothing to read there.',
      '1.4.1': 'The current language is marked by the accent\'s bar under it and a bolder weight, not by colour alone.',
      '1.4.3': TEXT_CONTRAST + ' The names are text-muted, the current one the text colour and a name under the pointer the accent, each 4.5:1 or more on the page and on a card in every theme.',
      '1.4.11': 'The bar under the current language is the accent, 3:1 or more (4.5:1, as a text colour) against the page and a card in every theme.',
      '2.1.1': 'Native links: Tab reaches each name, Enter opens the page in that language.',
      '2.4.7': 'A 2px accent ring on keyboard focus, as Link\'s.',
      '2.4.8': 'The page\'s own language is marked with aria-current="page": a screen reader says "current page" on it.',
      '2.5.8': 'Each name is at least 24 by 24 pixels, and 18 from the next; on a touch screen it reaches 44 tall to the finger.',
      '3.1.2': 'Each name carries its own language (lang, and hreflang on its link), so a screen reader says 日本語 in Japanese and Türkçe in Turkish, whatever the page is in.',
      '4.1.2': 'Each name is a real link, named by its words; the current one says it is the current page. In a menu (variant "menu" or "globe") it is a menu button named by the current language\'s own name (the globe\'s two letters are hidden from a screen reader), and each language a menu item that says whether it is checked.',
    },
  },
  Link: {
    meets: {
      '1.4.3': TEXT_CONTRAST,
      '2.1.1': 'A native <a href>: Tab reaches it, Enter follows it.',
      '2.4.7': 'A 2px accent ring on keyboard focus.',
      '4.1.2': 'A real link: screen readers say its text and "link".',
    },
  },
  LinkButton: {
    meets: {
      '1.4.1': 'Hovered and pressed its words take an underline, so the change is not color alone.',
      '1.4.3': 'Its words are the accent, at rest and darkened when hovered and pressed, checked at 4.5:1 on the page and on a card in every theme when the themes are built.',
      '2.1.1': 'A native <button>: Tab reaches it, Enter and Space press it.',
      '2.4.7': 'A 2px accent ring on keyboard focus.',
      '2.5.8': 'It is 24 tall and as wide as its words; on a touch screen it reaches 44 to the finger.',
      '4.1.2': 'A real button: screen readers say its words and "button"; working, it says it is busy.',
    },
  },
  Menu: {
    meets: {
      '1.3.1': 'What it is, from its items: links make a <nav> landmark of lists (each chevron tied to its list, nested groups as nested lists), actions a menu with groups named by their headings, kind="tree" a WAI-ARIA tree whose rows say their level and their place among their siblings.',
      '1.4.1': 'The current page is marked by a bar and bolder text, not by color alone; the chosen item of a choice by a check and bolder text.',
      '1.4.3': TEXT_CONTRAST,
      '2.1.1': '↑ ↓ Home End move between items in every kind. Links: Tab goes link by link, → and ← open and close sections; a chevron opens and closes with Enter or Space. Actions: one Tab stop, type a letter to jump, Enter or Space runs it. Tree: one Tab stop, → and ← go to child and parent rows, Enter or Space picks.',
      '2.3.3': 'Sections open and close without animation when the system asks for less motion.',
      '2.4.7': 'A 2px accent ring on keyboard focus.',
      '2.4.8': 'The current page is marked, with aria-current="page": readers always know where they are.',
      '2.5.8': 'Every link and chevron is at least 24 by 24 pixels; every tree row at least 24 pixels tall.',
      '4.1.2': 'Each item is what it does: a link, a button, a menu item or a tree item (the picked one aria-selected); a choice (checked) is a radio menu item that says checked or not checked. Chevrons say "Show" or "Hide" and their section, and report expanded or collapsed; a disabled action says "dimmed".',
    },
  },
  NavToggle: {
    meets: {
      '1.4.11': 'Drawn in the text color: 4.5:1 or more in every theme.',
      '2.1.1': 'A native <button>: Tab reaches it, Enter and Space press it.',
      '2.3.3': 'The bars and the pane change instantly when the system asks for less motion.',
      '2.4.7': 'A 2px accent ring on keyboard focus.',
      '2.5.8': '32 by 32 pixels.',
      '4.1.2': 'Its name says what it will do ("Hide sidebar"), it reports open or closed (aria-expanded) and points at what it controls (aria-controls).',
    },
  },
  Panel: {
    meets: {
      '1.3.1': 'Its title is a real heading, an <h3> unless titleLevel gives another (so a page\'s headings go in order), and it shows up in a screen reader\'s list of headings; a subtitle is a paragraph under it.',
      '1.4.3': TEXT_CONTRAST,
      '1.4.10': 'Nothing scrolls sideways at 320 wide: actions beside the title wrap under it.',
      '2.1.1': 'A card to press (onPress) is one Tab stop, then its own controls in order; Enter or Space presses it.',
      '2.4.7': 'A card to press shows NURVUS\'s focus ring, 2 outside its edge.',
      '4.1.2': 'A card to press is a real button named by its title (or pressLabel), under the content, not wrapped round it: its checkboxes, links and buttons keep their own names and roles.',
    },
  },
  SunburstChart: {
    meets: {
      '1.1.1': 'The rings are hidden from a screen reader and every arc has its words: a list item with its branch, its name, the number and its share ("Core, Core styles: 2.3 kilobytes, 4%"). The legend names the inner ring with its numbers, and the table under the chart holds every number.',
      '1.3.1': 'The arcs are a list (role="list") named by the chart\'s label, in the drawn order, each item naming the branch it is in; the table has the label as its caption, column headers, and a row header for each part, indented under its branch and naming it.',
      '1.4.1': 'Colour is never the only way to tell: the legend names the inner ring beside each colour, every arc says its name in the middle when pointed at or focused, and a muted branch is plain grey, no chart colour.',
      '1.4.3': 'The middle, the legend and the table are the theme\'s text and muted text: every theme checks them at 4.5:1.',
      '1.4.11': 'Each branch\'s inner arc is the theme\'s chart colour, 3:1 or more against the page and against a Panel in every theme; the focus ring is the text colour. The outer rings\' lighter tints and the grey of a muted branch are under 3:1 against the page and not needed to understand the chart (W3C\'s Understanding 1.4.11: the information "available in another form, such as in a table that follows the graph"): the table under the chart holds every arc\'s name and number, and the middle says each when pointed at or focused.',
      '2.1.1': 'Every arc is reached by the keys alone: ← and → (or ↑ and ↓) by an arc, Home and End to the ends; the table opens with Enter or Space on its summary.',
      '2.4.3': 'One tab stop for all the arcs, then the table\'s summary.',
      '2.4.7': 'The focused arc is ringed, 2px in the text colour, and every arc but it, its branch and its parts dims; the table\'s summary shows a 2px accent ring.',
    },
    gaps: ['A thin arc is a thin target for a pointer (2.5.8): the keys reach every arc, and the table holds every number.'],
  },
  WorldMap: {
    meets: {
      '1.1.1': 'The drawing is hidden from a screen reader and every lit place has its words: a list item with its name, its number and its share ("United States: 31 visits, 48%"). The key names each step, and the table under the map holds every number.',
      '1.3.1': 'The lit places are a list (role="list") named by the map\'s label, the largest first; the key is a list named "Colours"; the table has the label as its caption, column headers and a row header for each place.',
      '1.4.1': 'Colour is never the only way to tell: the key names each step in words, a lit place says its name and number under the pointer or the focus, and the table lists every place with its number and its share.',
      '1.4.3': 'The key, the "Not on the map" line and the table are the theme\'s text and muted text: every theme checks them at 4.5:1. The tooltip is Tooltip\'s inverted pair.',
      '1.4.10': 'The map is as wide as its box and never scrolls sideways; the key wraps.',
      '1.4.13': 'The tooltip: Esc hides it without moving the focus and it stays hidden until the pointer moves; the pointer can move onto it; it stays until the pointer or the focus leaves the place.',
      '2.1.1': 'Every lit place is reached by the keys alone: ← and → (or ↑ and ↓) by a place, from the largest down, Home and End to the ends; the table opens with Enter or Space on its summary.',
      '2.4.3': 'One tab stop for all the places, then the table\'s summary.',
      '2.4.7': 'The focused place has NURVUS\'s 2px accent ring at its middle, on a halo in the page\'s colour, and its outline is drawn in the text colour; the table\'s summary shows a 2px accent ring.',
    },
    gaps: [
      'The lowest step is close to the ground on purpose (1.7:1 to 2.2:1 against a place with nothing, by theme; the middle step 3.4:1 or more), and two steps side by side differ by about 1.4:1 (1.4.11). So the steps alone are not enough to read a number: the key names them, every lit place has its tooltip and its words, and the table holds every number. Keep the table, or put the numbers beside the map.',
      'A small country is a small target for a pointer, and a dot is about 10 across (2.5.8): the keys reach every lit place, and the table lists them all.',
    ],
  },
  RadarChart: {
    meets: {
      '1.1.1': 'The drawing is hidden from a screen reader and every point has its words: a list item with its axis and its value ("React: 90 out of 100"), the highest followed by ", the highest". The table under the chart holds every number.',
      '1.3.1': 'The points are a list (role="list") named by the chart\'s label, clockwise from the top as drawn; the table has the label as its caption, column headers, and a row header for each axis.',
      '1.4.1': 'The highest point is never told by its colour alone: its dot is bigger (12 across, the others 7) and its label bold with a star; a screen reader hears ", the highest", and its row in the table has the star.',
      '1.4.3': 'The labels and the table are the theme\'s muted text and text, the highest point\'s label its warning: 4.5:1 or more against the page and against a Panel in every theme.',
      '1.4.10': 'Nothing scrolls sideways at 320 wide: the rings shrink and the labels keep their size, each wrapping within the room it has.',
      '1.4.11': 'The shape\'s line is the theme\'s chart-1, 3:1 or more against the page and against a Panel in every theme, and the dots are the text colour. The fill at 28% and the faint rings and axes are not needed to read a value (W3C\'s Understanding 1.4.11: the information "available in another form, such as in a table that follows the graph"): the list and the table hold every one.',
      '2.1.1': 'Nothing on the chart needs a pointer: its values are in words, and the table opens with Enter or Space on its summary.',
      '2.4.7': 'The table\'s summary shows a 2px accent ring.',
    },
  },
  PageHeader: {
    meets: {
      '1.3.1': 'The title is a real heading, the page\'s <h1> (or the level given); the eyebrow and the description are paragraphs before and after it, in reading order.',
      '1.4.3': TEXT_CONTRAST + ' The eyebrow is the accent, which every theme checks at 4.5:1 on the page and on a card.',
      '1.4.10': 'Nothing scrolls sideways at 320 wide: the actions wrap under the words and a long title wraps.',
    },
  },
  SegmentedControl: {
    meets: {
      '1.4.1': 'The chosen choice is raised, with a ring and a card fill, not only another colour; as pills, it is filled and edged where the others are not. In forced colours it is the system\'s Highlight.',
      '1.4.3': TEXT_CONTRAST,
      '1.4.11': 'The chosen choice\'s ring is border-strong, 3:1 or more against the track in every theme; as pills, its accent edge is 3:1 or more against the page in every theme.',
      '2.1.1': 'Each choice is a button: Tab reaches it, Space or Enter chooses it.',
      '2.4.7': 'A 2px accent ring round the choice the keyboard is on.',
      '2.5.8': 'Each choice is at least 24 tall and wide (32 at the medium size).',
      '4.1.2': 'The choices are buttons named by their words in a group named by label (role="group"); the chosen one alone says so (aria-pressed).',
    },
  },
  Slider: {
    meets: {
      '1.4.3': TEXT_CONTRAST,
      '1.4.11': 'The thumb and the filled track are accent-fill, 3:1 or more against the page and a card in every theme; the rest of the track is border-strong with a tenth of the text in it, 3:1 or more against both too.',
      '2.1.1': 'A native range input: Tab reaches it; ← and ↓ go down a step, → and ↑ up a step, Page Up and Page Down ten (kept inside the ends), Home and End to the ends. With steps, each key moves to the next of them.',
      '2.4.7': 'A 2px accent ring round the thumb on keyboard focus.',
      '2.5.8': 'The whole row is the target: 32 tall (40 at medium) and as wide as the track; on a touch screen it reaches 44 to the finger.',
      '4.1.2': 'A slider (input type="range") named by its label, with its value, minimum and maximum; with format, screen readers say the words shown ("50%") through aria-valuetext. Hidden, the label is its aria-label. With steps, screen readers hear the values themselves, not their places on the track (aria-valuenow, -valuemin and -valuemax are the steps\' own); on the marked value its name follows ("16 px, the default").',
    },
    gaps: ['On an iPhone, Safari moves a range input by its thumb: a tap elsewhere on the track may not move it, so drag the thumb or use VoiceOver\'s swipe up and down. Not tested here (the checks run in Chromium).'],
  },
  Progress: {
    meets: {
      '1.4.1': 'With showValue the status is an icon and a word too (Done, Needs attention, Failed), not color alone.',
      '1.4.3': TEXT_CONTRAST,
      '1.4.11': 'The filled bar is 3:1 or more against its track in every theme, so the amount reads clearly (the track also has a hairline edge).',
      '4.1.2': 'A progressbar with its label and value: "Uploading, progress bar, 40%", and the status in words ("100%, Done").',
    },
    gaps: ['Without a label or showValue the status is color only: give it one where the status matters.'],
  },
  Select: {
    meets: {
      '1.3.1': 'Grouped options are real groups, named by their heading.',
      '1.4.1': 'The picked option has a check mark, not only a tint.',
      '1.4.3': TEXT_CONTRAST,
      '2.1.1': 'The WAI-ARIA select-only combobox keys: ↓ ↑ Home End, typing to find, Enter or Space to pick, Esc to close.',
      '2.3.3': 'The list opens without animation when the system asks for less motion.',
      '2.4.7': 'A 2px accent ring on the button, and an accent bar on the option the keys are on.',
      '2.5.8': 'The button and every option are at least 24 pixels tall.',
      '4.1.2': 'A combobox with its label, expanded or collapsed, the active option, and the picked one (aria-selected).',
    },
  },
  Stack: {
    meets: {
      '1.4.4': 'Gaps are rem and the breakpoints em, so a row that would overflow with bigger text becomes a column sooner, and wrapped rows keep their spacing.',
    },
    note: 'Spacing and direction only: what you put in it decides the rest.',
  },
  Table: {
    meets: {
      '1.3.1': 'Real table markup: header cells (<th>) name each column for screen readers.',
      '1.4.3': TEXT_CONTRAST,
      '2.1.1': 'A column that sorts has a real button for its header: Tab reaches it, Enter or Space sorts, again turns it round, a third time gives the rows as they were. A row\'s open button and "Show all" are buttons too, pressed with Enter or Space.',
      '2.4.7': 'A sorting header shows a 2px accent ring inside its cell when the keyboard is on it; a row\'s open button and "Show all" show a ring too.',
      '2.5.8': 'A press anywhere in a sorting header\'s cell is its button\'s: the whole cell, at least 40 tall, whatever its words. A row\'s open button is 24 by 24.',
      '4.1.2': 'A sorting header is a button named by its column\'s words; the sorted column\'s header says ascending or descending (aria-sort), and only that one does. A row\'s open button is named by the rows under it ("The 2 under Chrome") and says whether they show (aria-expanded), naming them (aria-controls); "Show all" does the same for the rows.',
    },
  },
  Tag: {
    meets: {
      '1.4.1': 'The tag\'s words say its meaning; the color only supports them.',
      '1.4.3': 'Each tone\'s text is a theme role checked at 4.5:1, and the test measures it on the tag\'s own tinted fill.',
    },
  },
  TextField: {
    meets: {
      '1.3.1': 'The label is a <label for>, and the hint or error is tied to the field with aria-describedby.',
      '1.4.1': 'An error is words and an icon, not only a red edge.',
      '1.4.11': 'The edge is border-strong, checked at 3:1 against the page; focus makes it a 2px accent ring. A quiet field (variant="quiet") has that edge only under the pointer and while typed in, for words edited where they are read (an open note); a form keeps the box.',
      '2.4.7': 'Focus shows however the field got it, mouse or keys. With the keyboard on the button inside it, only that button has the 2px accent ring and the box keeps its resting edge: one ring, on the one control the keys are on.',
      '2.5.8': 'Every size is at least 32 tall; on a touch screen the button inside reaches 44 to the finger.',
      '3.3.1': 'aria-invalid marks the field, and the error says what is wrong in text.',
      '4.1.2': 'A native <input> or <textarea>: screen readers say its label, value and state.',
    },
  },
  Text: {
    meets: {
      '1.4.3': 'The default and muted tones are 4.5:1 or more in every theme. The subtle tone is 3:1: keep it for large text and hints.',
    },
  },
  ThemeSwatch: {
    meets: {
      '1.1.1': 'Hidden from screen readers by default, because the theme\'s name is written beside it; with a label it is read as an image with that name.',
    },
    note: 'Not a control: in a choice, the OptionCard around it is the target, takes the focus, and its title names the theme.',
  },
  ThemeToggle: {
    meets: {
      '1.4.11': 'The sun and the moon are drawn in the text color: 4.5:1 or more in every theme.',
      '2.1.1': 'A native <button>: Tab reaches it, Enter and Space switch it. What a hold opens (onHold) must also open another way: a key, a menu or a page.',
      '2.3.3': 'The sun and the moon swap at once, with no turn, when the system asks for less motion.',
      '2.4.7': 'A 2px accent ring on keyboard focus.',
      '2.5.8': '32 by 32 pixels by default, and never under 24 (mini).',
      '4.1.2': 'A switch (role="switch") named "Dark mode" (or your label) that says on or off (aria-checked); the two icons are hidden from screen readers, so only the name and the state are read.',
    },
    note: 'Its name stays the same on both sides: the state says which is on. A name that changed with the side ("Switch to light") would read as on and off of two different things.',
  },
  Title: {
    meets: {
      '1.3.1': 'Real headings (<h1> to <h6>), so the page\'s outline is there for screen readers.',
      '1.4.3': TEXT_CONTRAST,
    },
  },
  Tooltip: {
    meets: {
      '1.4.13': 'Esc hides it without moving focus; the pointer can move onto it; it stays until the pointer or focus leaves.',
      '1.4.3': 'Inverted colors (the theme\'s text on its background color): 4.5:1 or more in every theme.',
      '2.1.1': 'It shows on keyboard focus too, not only on hover.',
      '4.1.2': 'role="tooltip", and the control is described by it (aria-describedby): screen readers say it after the control\'s name.',
    },
  },
};
