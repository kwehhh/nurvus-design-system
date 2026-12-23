// DateField's own calendar (the default since 22 Dec 2026; `calendar={ false }` is the browser's), shared by the React
// and the Respawn DateField as picker.ts is: plain DOM, no React and no imports, so whichever DateField opens it draws
// the same markup (and FieldRun can copy the file by machine; it type-checks under noUncheckedIndexedAccess for that).
// It lives only while it is open, inside the field's box, under the input.
//
// It is the date picker dialog of the WAI-ARIA Authoring Practices
// (w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/): a dialog named by the field's label,
// the month's name between two buttons, and a grid of days with one tab stop, the focused day. The input stays the
// browser's own: typing still works, and screen readers still hear a date. A pick types the day into it.
//
// It is fixed to the window, placed from the box's rectangle, and placed again in any frame the box has moved in (a
// scroll, a resize, the page's layout shifting above it): a form in a scrolling pane (overflow: auto) would cut an
// absolute one off. It stays inside the field in the DOM, so a sheet or
// a modal the field is in still holds the focus. Where the browser has the Popover API it is shown in the top layer,
// above everything whatever stacking contexts the field is in: React Native Web gives every View one (z-index 0), and
// a later View painted over the calendar (FieldRun, 7 Dec 2026).
//
// It stays in the window: under a field near the right edge its left edge moves in until the whole month shows, 8
// from the window's edge (EDGE, as ColumnChart's and Heatmap's bubbles keep), and never left of 8.
//
// The field's calendar button (`.date-field-open`, where the field has one) says what it opens: DateField writes
// aria-haspopup="dialog" on it, and this file keeps its aria-expanded and aria-controls (the dialog's id) while open.

type Day = { y: number; m: number; d: number };

/** The least room between the calendar and the window's left and right edges. */
const EDGE = 8;

interface Opened {
  box: HTMLElement;
  input: HTMLInputElement;
  button: HTMLElement | null;
  pop: HTMLElement;
  focus: Day;
  chosen: Day | null;
  min: Day | null;
  max: Day | null;
  today: Day;
  locale: string;
  firstDay: number;
  away: (event: Event) => void;
  frame: number;
  at: string;
}

let opened: Opened | null = null;

const pad = (n: number) => String(n).padStart(2, '0');
const toYmd = ({ y, m, d }: Day) => `${String(y).padStart(4, '0')}-${pad(m)}-${pad(d)}`;
const utc = ({ y, m, d }: Day) => new Date(Date.UTC(y, m - 1, d));
const ofUtc = (t: Date): Day => ({ y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() });
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const plusDays = (x: Day, n: number): Day => { const t = utc(x); t.setUTCDate(t.getUTCDate() + n); return ofUtc(t); };
// The same day in another month, or that month's last if it is shorter (31 January, a month on: 28 February).
const plusMonths = (x: Day, n: number): Day => {
  const k = x.y * 12 + x.m - 1 + n;
  const y = Math.floor(k / 12);
  const m = k - y * 12 + 1;
  return { y, m, d: Math.min(x.d, daysIn(y, m)) };
};
const same = (a: Day | null, b: Day | null) => !!a && !!b && toYmd(a) === toYmd(b);

/** A day from YYYY-MM-DD, or null for anything else (an empty field, a half-typed one). */
function parse(text: string): Day | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!m) return null;
  const day = { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
  return day.m >= 1 && day.m <= 12 && day.d >= 1 && day.d <= daysIn(day.y, day.m) ? day : null;
}

/** The reader's first day of the week (0 Sunday … 6 Saturday): Sunday in the US, Monday in most of Europe. */
function weekStart(locale: string): number {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const info = typeof l.getWeekInfo === 'function' ? l.getWeekInfo() : l.weekInfo;
    if (info) return info.firstDay % 7;
  } catch {
    // An older browser: Sunday.
  }
  return 0;
}

// Days are dates, not moments: format them in UTC, where they were made.
const format = (locale: string, options: Intl.DateTimeFormatOptions, day: Day) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(utc(day));

function make<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string | undefined> = {}, text?: string): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([name, value]) => { if (value !== undefined) el.setAttribute(name, value); });
  if (text !== undefined) el.textContent = text;
  return el;
}

const clamp = (o: Opened, x: Day): Day => (o.min && toYmd(x) < toYmd(o.min) ? o.min : o.max && toYmd(x) > toYmd(o.max) ? o.max : x);
const outside = (o: Opened, x: Day) => (!!o.min && toYmd(x) < toYmd(o.min)) || (!!o.max && toYmd(x) > toYmd(o.max));

/** Draws the focused day's month: its name, whether each button can go on, and six weeks of days. */
function draw(o: Opened): void {
  const first: Day = { y: o.focus.y, m: o.focus.m, d: 1 };
  const title = o.pop.querySelector('.date-calendar-title') as HTMLElement;
  const name = format(o.locale, { month: 'long', year: 'numeric' }, first);
  // Only when it changes: it is read out (aria-live) each time it is written.
  if (title.textContent !== name) title.textContent = name;
  o.pop.querySelectorAll<HTMLButtonElement>('.date-calendar-step').forEach((b) => {
    b.disabled = b.dataset.step === '-1'
      ? !!o.min && toYmd(plusDays(first, -1)) < toYmd(o.min)
      : !!o.max && toYmd(plusMonths(first, 1)) > toYmd(o.max);
  });
  const body = o.pop.querySelector('tbody') as HTMLTableSectionElement;
  body.replaceChildren();
  const lead = (utc(first).getUTCDay() - o.firstDay + 7) % 7;
  const count = daysIn(first.y, first.m);
  // Always six weeks, so the calendar keeps its height from month to month.
  for (let week = 0; week < 6; week += 1) {
    const row = make('tr');
    for (let k = week * 7; k < week * 7 + 7; k += 1) {
      const d = k - lead + 1;
      if (d < 1 || d > count) { row.append(make('td')); continue; }
      const day: Day = { ...first, d };
      row.append(make('td', {
        'data-day': toYmd(day),
        tabindex: same(day, o.focus) ? '0' : '-1',
        'aria-label': format(o.locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }, day),
        'aria-selected': same(day, o.chosen) ? 'true' : undefined,
        'aria-current': same(day, o.today) ? 'date' : undefined,
        'aria-disabled': outside(o, day) ? 'true' : undefined,
      }, format(o.locale, { day: 'numeric' }, day)));
    }
    body.append(row);
  }
}

const focusDay = (o: Opened) => (o.pop.querySelector('td[tabindex="0"]') as HTMLElement | null)?.focus({ preventScroll: true });

/**
 * Under the box, its left edges lined up; above it where there is no room below and there is above. The gap is the
 * calendar's own margin-top (CSS). Where it would pass the window's right edge it moves left until it ends EDGE inside,
 * and it never starts less than EDGE from the left. Measured from where top 0 lands, so a transformed ancestor (which moves what
 * "fixed" is fixed to) does not move it off the box.
 */
function place(o: Opened): void {
  const box = o.box.getBoundingClientRect();
  const gap = parseFloat(getComputedStyle(o.pop).marginTop) || 0;
  o.pop.style.top = '0px';
  o.pop.style.left = '0px';
  const origin = o.pop.getBoundingClientRect();
  const fitsBelow = box.bottom + gap + origin.height <= window.innerHeight;
  const fitsAbove = box.top - gap - origin.height >= 0;
  const top = !fitsBelow && fitsAbove ? box.top - 2 * gap - origin.height : box.bottom;
  o.pop.style.top = `${Math.round(top - (origin.top - gap))}px`;
  const view = document.documentElement.clientWidth || window.innerWidth;
  const left = Math.max(EDGE, Math.min(box.left, view - EDGE - origin.width));
  o.pop.style.left = `${Math.round(left - origin.left)}px`;
}

/** Moves the focus to a day, never past the earliest or latest one the field takes. */
function moveTo(o: Opened, day: Day): void {
  o.focus = clamp(o, day);
  draw(o);
  focusDay(o);
}

/** Types the day into the field, as the reader would have, closes the calendar and goes back to the field. */
function pick(o: Opened, day: Day): void {
  if (outside(o, day)) return;
  // The value setter of <input> itself, so React's own tracker sees a change and calls onChange.
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(o.input, toYmd(day));
  o.input.dispatchEvent(new Event('input', { bubbles: true }));
  o.input.dispatchEvent(new Event('change', { bubbles: true }));
  closeCalendar(true);
}

function onKey(o: Opened, event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    // Only the calendar closes, not a sheet or a modal the field is in.
    event.preventDefault();
    event.stopPropagation();
    closeCalendar(true);
    return;
  }
  if (event.key === 'Tab') {
    // A modal dialog: Tab goes round the month's buttons and the focused day.
    const stops = Array.from(o.pop.querySelectorAll<HTMLElement>('button:not(:disabled), td[tabindex="0"]'));
    const here = stops.indexOf(document.activeElement as HTMLElement);
    const to = event.shiftKey ? (here <= 0 ? stops.length - 1 : here - 1) : (here + 1) % stops.length;
    event.preventDefault();
    stops[to]?.focus();
    return;
  }
  const day = parse((event.target as HTMLElement).getAttribute('data-day') || '');
  if (!day) return;
  const intoWeek = (utc(day).getUTCDay() - o.firstDay + 7) % 7;
  const step: Record<string, () => Day> = {
    ArrowLeft: () => plusDays(day, -1),
    ArrowRight: () => plusDays(day, 1),
    ArrowUp: () => plusDays(day, -7),
    ArrowDown: () => plusDays(day, 7),
    Home: () => plusDays(day, -intoWeek),
    End: () => plusDays(day, 6 - intoWeek),
    PageUp: () => plusMonths(day, event.shiftKey ? -12 : -1),
    PageDown: () => plusMonths(day, event.shiftKey ? 12 : 1),
  };
  const move = step[event.key];
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    pick(o, day);
  } else if (move) {
    event.preventDefault();
    moveTo(o, move());
  }
}

/** Closes the open calendar, if there is one; `back` puts the focus on its field again. */
export function closeCalendar(back = false): void {
  const o = opened;
  if (!o) return;
  opened = null;
  document.removeEventListener('mousedown', o.away, true);
  cancelAnimationFrame(o.frame);
  if (o.button) {
    o.button.setAttribute('aria-expanded', 'false');
    o.button.removeAttribute('aria-controls');
  }
  o.pop.remove();
  if (back) o.input.focus();
}

/**
 * Opens the calendar for the date field whose box is `box`, or closes it if it is open (a second click on the
 * field is a click to type). Returns false where it does not open one, a touch screen: the system's picker is the
 * better one there, and the caller opens it.
 */
export function openCalendar(box: HTMLElement): boolean {
  const input = box.querySelector('input');
  if (!input || input.disabled || input.readOnly) return true;
  if (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) return false;
  if (opened && opened.box === box) { closeCalendar(false); return true; }
  closeCalendar(false);

  // The dialog is named as the field is: its <label>, or its aria-label where it has none.
  const label = input.labels?.[0]?.textContent || input.getAttribute('aria-label') || '';
  const locale = (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
  const firstDay = weekStart(locale);
  const now = new Date();
  const today: Day = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
  const month = `${input.id}-month`;
  const popId = `${input.id || 'date'}-calendar`;
  const opener = box.querySelector<HTMLElement>('.date-field-open');

  const pop = make('div', { class: 'date-calendar', id: popId, role: 'dialog', 'aria-modal': 'true', 'aria-label': label });
  const button = (step: number, name: string) => {
    const b = make('button', { type: 'button', class: 'date-calendar-step', 'data-step': String(step), 'aria-label': name });
    b.append(make('span', { class: 'date-calendar-chevron', 'aria-hidden': 'true' }));
    return b;
  };
  const head = make('div', { class: 'date-calendar-head' });
  head.append(button(-1, 'Previous month'), make('h2', { class: 'date-calendar-title', id: month, 'aria-live': 'polite' }), button(1, 'Next month'));
  const grid = make('table', { class: 'date-calendar-grid', role: 'grid', 'aria-labelledby': month });
  const names = make('tr');
  for (let k = 0; k < 7; k += 1) {
    // 4 January 1970 was a Sunday.
    const day: Day = { y: 1970, m: 1, d: 4 + ((firstDay + k) % 7) };
    names.append(make('th', { scope: 'col', abbr: format(locale, { weekday: 'long' }, day) }, format(locale, { weekday: 'short' }, day)));
  }
  grid.append(make('thead'), make('tbody'));
  (grid.querySelector('thead') as HTMLElement).append(names);
  pop.append(head, grid);

  const min = parse(input.min);
  const max = parse(input.max);
  const o: Opened = { box, input, button: opener, pop, focus: today, chosen: parse(input.value), min, max, today, locale, firstDay, away: () => {}, frame: 0, at: '' };
  o.focus = clamp(o, o.chosen ?? today);
  // A press anywhere but the field's box closes it, the label included; on the box, the click decides.
  o.away = (event: Event) => { if (!box.contains(event.target as Node)) closeCalendar(false); };
  // Each frame while it is open: one rectangle read, and a move only when the box has moved.
  const follow = () => {
    const r = box.getBoundingClientRect();
    const at = `${r.left} ${r.top} ${r.bottom} ${window.innerHeight} ${document.documentElement.clientWidth}`;
    if (at !== o.at) { o.at = at; place(o); }
    o.frame = requestAnimationFrame(follow);
  };

  // The box opens the calendar on a click: one inside the calendar is the calendar's own.
  pop.addEventListener('click', (event) => {
    event.stopPropagation();
    const target = event.target as HTMLElement;
    const stepper = target.closest<HTMLButtonElement>('.date-calendar-step');
    if (stepper && !stepper.disabled) {
      o.focus = clamp(o, plusMonths(o.focus, Number(stepper.dataset.step)));
      draw(o);
      // The button it pressed may have just turned off: the focus goes to the day instead of nowhere.
      if (stepper.disabled) focusDay(o);
      return;
    }
    const day = parse(target.closest('td')?.getAttribute('data-day') || '');
    if (day) pick(o, day);
  });
  pop.addEventListener('keydown', (event) => onKey(o, event));

  opened = o;
  if (opener) {
    opener.setAttribute('aria-expanded', 'true');
    opener.setAttribute('aria-controls', popId);
  }
  draw(o);
  box.append(pop);
  // The top layer (popover="manual": no light dismiss, Escape and clicks are ours); else fixed at z-index 1000.
  if (typeof pop.showPopover === 'function') {
    pop.setAttribute('popover', 'manual');
    pop.showPopover();
  }
  follow();
  document.addEventListener('mousedown', o.away, true);
  focusDay(o);
  return true;
}

/** On the field's input: Alt+↓ opens the calendar from the keyboard. */
export function calendarKeyDown(event: KeyboardEvent, box: HTMLElement): void {
  if (event.altKey && event.key === 'ArrowDown') {
    event.preventDefault();
    if (!(opened && opened.box === box)) openCalendar(box);
  }
}
