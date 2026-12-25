import classNames from 'classnames';
import CONSTANT from '../constants';
import TextField, { TextFieldProps } from './TextField';
import { spawn } from './spawn';
import { NurvusElement } from './update';
import { COPIED_MS, copyText } from '../copyField';

export interface CopyFieldProps extends Omit<TextFieldProps, 'value' | 'action' | 'readOnly' | 'type' | 'multiline' | 'onCopy'> {
  /** What is shown and copied: a link, a code, an address. */
  value: string;
  /** Its name, above it ("Share link"). */
  label: string;
  /** The button's name before it is pressed, for screen readers and its tooltip. "Copy" if you leave it out. */
  copyLabel?: string;
  /** The button's name for 1.5 seconds after. "Copied" if you leave it out. */
  copiedLabel?: string;
  /** Called after a copy, with the text and whether it reached the clipboard. */
  onCopy?: (value: string, copied: boolean) => void;
}

const HIDDEN = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0';

/**
 * Something to copy, in a read-only field with the copy button inside its right end, as plain DOM: the React
 * CopyField's markup and behavior. One press copies all of it; the button turns to a check named Copied for 1.5
 * seconds, and screen readers hear "Copied". field.update({ value }) changes what it holds.
 */
export default function CopyField(props: CopyFieldProps): NurvusElement<HTMLDivElement, CopyFieldProps> {
  let current = props;
  let copied = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let field: NurvusElement<HTMLDivElement, TextFieldProps>;
  // The TextField's own update(), kept: the element's update is CopyField's (it takes CopyField's props).
  let rebuild: (changes: Partial<TextFieldProps>) => NurvusElement<HTMLDivElement, TextFieldProps>;
  // Said once when it is copied; empty again after, so the next copy is said too.
  const said = spawn<HTMLSpanElement>({ tag: 'span', className: classNames('copy-field-said', CONSTANT.CLASS_PREFIX), role: 'status', style: HIDDEN });

  const copy = async () => {
    const done = await copyText(current.value);
    current.onCopy?.(current.value, done);
    if (!done) return;
    copied = true;
    draw(true);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = null; copied = false; draw(true); }, COPIED_MS);
  };
  const fieldProps = (): TextFieldProps => {
    const { value, copyLabel = 'Copy', copiedLabel = 'Copied', onCopy: _onCopy, className, ...rest } = current;
    return {
      ...rest,
      className: classNames(className as string | undefined, 'copy-field'),
      readOnly: true,
      value,
      action: copied ? { icon: 'check', label: copiedLabel, onClick: copy } : { icon: 'copy', label: copyLabel, onClick: copy },
    };
  };
  // The field is built again with the other button; the focus stays on the button when it was there.
  const draw = (keepFocus: boolean) => {
    const held = keepFocus && field.contains(document.activeElement) && document.activeElement?.classList.contains('text-field-action');
    said.textContent = copied ? (current.copiedLabel ?? 'Copied') : '';
    const next = rebuild(fieldProps());
    next.append(said);
    if (held) next.querySelector<HTMLElement>('.text-field-action')?.focus();
    adopt(next);
  };
  const adopt = (el: NurvusElement<HTMLDivElement, TextFieldProps>) => {
    field = el;
    rebuild = el.update.bind(el);
    (el as unknown as NurvusElement<HTMLDivElement, CopyFieldProps>).update = (changes) => {
      current = { ...current, ...changes };
      draw(false);
      return field as unknown as NurvusElement<HTMLDivElement, CopyFieldProps>;
    };
  };
  const { mountEl, ...initial } = props as CopyFieldProps & { mountEl?: Element };
  current = initial as CopyFieldProps;
  adopt(TextField(fieldProps()));
  field!.append(said);
  if (mountEl) mountEl.appendChild(field!);
  return field! as unknown as NurvusElement<HTMLDivElement, CopyFieldProps>;
}
