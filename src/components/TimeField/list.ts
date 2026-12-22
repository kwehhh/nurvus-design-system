// TimeField's own list of times (21 Dec 2026), shared by the React and the Respawn TimeField as DateField's calendar.ts
// is: plain DOM, no React, so whichever TimeField opens it draws the same markup and takes the same keys. John, of the
// browser's own popup in a dark theme: "how come the colours are weird? I'm looking at a dark theme" (Chrome drew its
// grey box with light-blue cells, whatever the theme). His pick 3A for the phone was "NURVUS's list in a Sheet"; the
// web now opens the same list, in the theme's colours.
//
// The clock at the field's start is a button that opens it. From 640 wide up (`isAtLeast('sm')`) it drops under the
// field, in a Select's popup look; under 640 it rises in the TimeField's Sheet, as @nurvus/native's does. The field
// stays the browser's own <input type="time">: typing works as before and screen readers still hear a time.
//
// It is a WAI-ARIA listbox: one option per time, every `step` minutes from `min` to `max` (time.ts timeSteps, the
// phone's own list), the chosen one marked (aria-selected) and on the accent fill. The focus moves into it, onto the
// chosen time (or the one nearest now), which sits in the middle of the seven that show; ↑ ↓ move, Page Up / Page Down
// by seven, Home and End to the ends, typing finds a time by its first figures, Enter (or a click) takes one, Escape
// closes it; the focus goes back to the field. Tab out of the dropdown closes it.
//
// The dropdown is fixed to the window and placed again in any frame the field has moved in, in the top layer where the
// browser has the Popover API, as DateField's calendar (a form in a scrolling pane would cut an absolute one off).

import CONSTANT from '../../constants';
import { isAtLeast } from '../../breakpoints';
import { matchOption, typeahead, isPrintable } from '../../select';
import { formatTime, nearestTime, nowOf, parseTime, timeLabel, timeSteps, toHm, type Minutes } from './time';

/**
 * How a TimeField shows its list in a Sheet (under 640 wide): its own Sheet, React's or Respawn's, of actions, named
 * `label`, holding `list`. `closed` is for the sheet's own ways out (Escape, the dimmed page, a swipe down). Returns
 * what hides it again.
 */
export type TimeSheet = (list: HTMLElement, label: string, closed: () => void) => () => void;

/** The rows that show at once, as the phone's list: the chosen time in the middle of seven. */
const ROWS = 7;

interface Opened {
  box: HTMLElement;
  input: HTMLInputElement;
  button: HTMLButtonElement | null;
  list: HTMLElement;
  options: HTMLElement[];
  active: number;
  place: 'menu' | 'sheet';
  finger: boolean;
  hide: (() => void) | null;
  away: (event: Event) => void;
  frame: number;
  at: string;
}

let opened: Opened | null = null;

function make(tag: string, attrs: Record<string, string | undefined>, text?: string): HTMLElement {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([name, value]) => { if (value !== undefined) el.setAttribute(name, value); });
  if (text !== undefined) el.textContent = text;
  return el;
}

/**
 * The clock the browser draws `input` in, when it is not the page language's: Chrome and Safari draw a time field in
 * the computer's own clock, so on a Mac set to 24-hour time an American page's field says 14:30 while its Intl says
 * 2:30 PM. A page can't ask which, so it is measured once per opening: a hidden time field holding 13:00, as wide as
 * what it draws, against the two ways to write 13:00 in the same type ("01:00 PM", "13:00"); the nearer is its clock.
 * Firefox draws the page language's clock, as Intl does: nothing to measure there.
 */
function fieldClock(input: HTMLInputElement, locale: string): 'h12' | 'h23' | undefined {
  if (typeof CSS === 'undefined' || !CSS.supports || !CSS.supports('selector(::-webkit-datetime-edit)')) return undefined;
  const box = input.parentElement;
  if (!box) return undefined;
  const cs = getComputedStyle(input);
  const gauge = make('div', { class: 'time-field-gauge', 'aria-hidden': 'true' });
  ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'fontVariantNumeric'].forEach((p) => {
    gauge.style.setProperty(p.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), cs.getPropertyValue(p.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)));
  });
  const field = make('input', { type: 'time', value: '13:00', tabindex: '-1' }) as HTMLInputElement;
  const at = 13 * 60;
  const twelve = make('span', {}, formatTime(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h12' }, at));
  const day = make('span', {}, formatTime(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, at));
  gauge.append(field, twelve, day);
  box.append(gauge);
  const w = field.getBoundingClientRect().width;
  const w12 = twelve.getBoundingClientRect().width;
  const w23 = day.getBoundingClientRect().width;
  gauge.remove();
  if (!w || !w12 || !w23 || w12 === w23) return undefined;
  const clock = Math.abs(w - w12) < Math.abs(w - w23) ? 'h12' : 'h23';
  // Only where it differs from the language's own: "9:00 AM" stays as the language writes it.
  let own: string | undefined;
  try { own = (new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions() as { hourCycle?: string }).hourCycle; } catch { own = undefined; }
  const ownTwelve = own === 'h11' || own === 'h12';
  return (clock === 'h12') === ownTwelve ? undefined : clock;
}

/** Scrolls the list (not the page) so `option` shows; `middle` puts it in the middle of the rows that show. */
function reveal(list: HTMLElement, option: HTMLElement, middle = false): void {
  const top = option.offsetTop;
  const bottom = top + option.offsetHeight;
  const pad = parseFloat(getComputedStyle(list).paddingTop) || 0;
  if (middle) {
    list.scrollTop = Math.max(0, top - (list.clientHeight - option.offsetHeight) / 2);
  } else if (top - pad < list.scrollTop) {
    list.scrollTop = top - pad;
  } else if (bottom + pad > list.scrollTop + list.clientHeight) {
    list.scrollTop = bottom + pad - list.clientHeight;
  }
}

/** Puts the keys on option `k`: the one tab stop, focused, in view. */
function moveTo(o: Opened, k: number, middle = false): void {
  const at = Math.max(0, Math.min(o.options.length - 1, k));
  const option = o.options[at];
  if (!option) return;
  o.options[o.active]?.setAttribute('tabindex', '-1');
  option.setAttribute('tabindex', '0');
  o.active = at;
  reveal(o.list, option, middle);
  option.focus({ preventScroll: true });
}

/** Back to the field: its input, or on a touch screen its button (the input would open the phone's own wheel). */
function focusField(o: Opened): void {
  const to = o.finger ? o.button : o.input;
  if (to && to.isConnected) to.focus({ preventScroll: true });
}

/** Types the time into the field, as the reader would have, closes the list and goes back to the field. */
function pick(o: Opened, k: number): void {
  const time = o.options[k]?.getAttribute('data-time');
  if (!time) return;
  if (o.input.value !== time) {
    // The value setter of <input> itself, so React's own tracker sees a change and calls onChange.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(o.input, time);
    o.input.dispatchEvent(new Event('input', { bubbles: true }));
    o.input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  closeTimes(true);
}

const typed = typeahead();

function onKey(o: Opened, event: KeyboardEvent): void {
  const { key } = event;
  const last = o.options.length - 1;
  const typing = isPrintable(event) && (key !== ' ' || typed.pending());
  if (typing) {
    event.preventDefault();
    const found = matchOption(o.options.map((el) => ({ value: el.getAttribute('data-time') || '', textValue: el.textContent || '' })), typed.add(key), o.active);
    if (found >= 0) moveTo(o, found);
    return;
  }
  const moves: Record<string, () => number> = {
    ArrowDown: () => o.active + 1,
    ArrowUp: () => o.active - 1,
    Home: () => 0,
    End: () => last,
    PageDown: () => o.active + ROWS,
    PageUp: () => o.active - ROWS,
  };
  if (key === 'Escape' || (key === 'ArrowUp' && event.altKey)) {
    // Only the list closes, not a sheet or a modal the field is in.
    event.preventDefault();
    event.stopPropagation();
    closeTimes(true);
  } else if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    pick(o, o.active);
  } else if (moves[key]) {
    event.preventDefault();
    moveTo(o, moves[key]());
  }
}

/** Closes the open list, if there is one (only `box`'s, when given); `back` puts the focus on its field again. */
export function closeTimes(back = false, box?: HTMLElement): void {
  const o = opened;
  if (!o || (box && o.box !== box)) return;
  opened = null;
  document.removeEventListener('mousedown', o.away, true);
  cancelAnimationFrame(o.frame);
  if (o.button) {
    o.button.setAttribute('aria-expanded', 'false');
    o.button.removeAttribute('aria-controls');
  }
  if (o.place === 'menu') {
    const had = o.list.contains(document.activeElement);
    o.list.remove();
    if (back || had) focusField(o);
  } else {
    // The Sheet gives the focus back to what had it when it opened: the field (openTimes put it there).
    const { hide } = o;
    o.hide = null;
    hide?.();
  }
}

/**
 * Under the box, its left edges lined up and at least as wide; above it where there is no room below and there is
 * above. Measured from where top 0 lands, so a transformed ancestor (which moves what "fixed" is fixed to) does not
 * move it off the box (DateField's calendar's own way).
 */
function place(o: Opened): void {
  const box = o.box.getBoundingClientRect();
  const pop = o.list;
  const gap = parseFloat(getComputedStyle(pop).marginTop) || 0;
  pop.style.minWidth = `${Math.round(box.width)}px`;
  pop.style.top = '0px';
  pop.style.left = '0px';
  const origin = pop.getBoundingClientRect();
  const fitsBelow = box.bottom + gap + origin.height <= window.innerHeight;
  const fitsAbove = box.top - gap - origin.height >= 0;
  const top = !fitsBelow && fitsAbove ? box.top - 2 * gap - origin.height : box.bottom;
  pop.style.top = `${Math.round(top - (origin.top - gap))}px`;
  pop.style.left = `${Math.round(box.left - origin.left)}px`;
}

/**
 * Opens the list of times for the time field whose box is `box`, or closes it if it is open (the clock pressed again).
 * `sheet` shows it in the field's own Sheet under 640 wide. `keys`: opened from the keyboard, so the ring on the
 * time it opens on shows at once; opened by a press, the chosen time's fill says where it is, and the ring waits for a key.
 */
export function openTimes(box: HTMLElement, sheet: TimeSheet, keys = false): void {
  const input = box.querySelector('input');
  if (!input || input.disabled || input.readOnly) return;
  if (opened && opened.box === box) { closeTimes(true); return; }
  closeTimes(false);

  const button = box.querySelector<HTMLButtonElement>('.time-field-open');
  const finger = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const locale = (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
  const clock = fieldClock(input, locale);
  // The <input>'s step is in seconds (TimeField writes its minutes * 60).
  const step = Math.max(1, Math.round((Number(input.step) || 900) / 60));
  const times: Minutes[] = timeSteps({ step, min: input.min, max: input.max, value: input.value });
  if (!times.length) return;
  const chosen = parseTime(input.value);
  const start = chosen ?? nearestTime(times, nowOf());
  // Named as the field is: its <label>, or its aria-label where it has none.
  const label = input.labels?.[0]?.textContent || input.getAttribute('aria-label') || '';
  const where: Opened['place'] = isAtLeast('sm') ? 'menu' : 'sheet';
  const listId = `${input.id || 'time'}-times`;

  const list = make('div', { class: `time-list ${CONSTANT.CLASS_PREFIX}`, role: 'listbox', id: listId, 'aria-label': label, 'data-place': where, 'data-keys': String(keys) });
  const options = times.map((t) => make('div', {
    class: 'time-list-option',
    role: 'option',
    id: `${listId}-${toHm(t).replace(':', '')}`,
    'data-time': toHm(t),
    'aria-selected': String(t === chosen),
    tabindex: t === start ? '0' : '-1',
  }, timeLabel(locale, t, clock)));
  list.append(...options);

  const o: Opened = { box, input, button, list, options, active: Math.max(0, start === null ? 0 : times.indexOf(start)), place: where, finger, hide: null, away: () => {}, frame: 0, at: '' };
  list.addEventListener('keydown', (event) => { list.setAttribute('data-keys', 'true'); onKey(o, event); });
  list.addEventListener('click', (event) => {
    event.stopPropagation();
    const option = (event.target as HTMLElement).closest('.time-list-option');
    const k = option ? o.options.indexOf(option as HTMLElement) : -1;
    if (k >= 0) pick(o, k);
  });

  // The focus goes to the field first (on a touch screen, to its button), so a Sheet gives it back there.
  (finger ? button : input)?.focus({ preventScroll: true });
  opened = o;
  if (button) {
    button.setAttribute('aria-expanded', 'true');
    button.setAttribute('aria-controls', listId);
  }

  if (where === 'menu') {
    // A press anywhere but the field's box closes it, the label included; the clock's own press toggles it.
    o.away = (event: Event) => { if (!box.contains(event.target as Node)) closeTimes(false); };
    // Tab (or a click into the field to type) takes the focus out of it: it closes.
    list.addEventListener('focusout', (event) => {
      const to = (event as FocusEvent).relatedTarget as Node | null;
      if (opened === o && !(to && list.contains(to))) closeTimes(false);
    });
    box.append(list);
    // The top layer (popover="manual": no light dismiss, Escape and clicks are ours); else fixed at z-index 1000.
    if (typeof list.showPopover === 'function') {
      list.setAttribute('popover', 'manual');
      list.showPopover();
    }
    // Each frame while it is open: one rectangle read, and a move only when the box has moved.
    const follow = () => {
      if (!box.isConnected) { closeTimes(false); return; }
      const r = box.getBoundingClientRect();
      const at = `${r.left} ${r.top} ${r.bottom} ${r.width} ${window.innerHeight}`;
      if (at !== o.at) { o.at = at; place(o); }
      o.frame = requestAnimationFrame(follow);
    };
    follow();
    document.addEventListener('mousedown', o.away, true);
    moveTo(o, o.active, true);
  } else {
    o.hide = sheet(list, label, () => { if (opened === o) closeTimes(false); });
    // Once the sheet is up and has taken the focus (it moves it onto itself, a frame after it opens): onto the time.
    let frames = 0;
    const settle = () => {
      if (opened !== o) return;
      frames += 1;
      const dialog = list.closest('[role="dialog"]');
      const ready = list.isConnected && list.clientHeight > 0 && (document.activeElement === dialog || frames > 30);
      if (ready) moveTo(o, o.active, true);
      else o.frame = requestAnimationFrame(settle);
    };
    o.frame = requestAnimationFrame(settle);
  }
}

/** On the field's input: Alt+↓ opens the list from the keyboard (it is the browser's own key for its picker). */
export function timesKeyDown(event: KeyboardEvent, box: HTMLElement, sheet: TimeSheet): void {
  if (event.altKey && event.key === 'ArrowDown') {
    event.preventDefault();
    if (!(opened && opened.box === box)) openTimes(box, sheet, true);
  }
}
