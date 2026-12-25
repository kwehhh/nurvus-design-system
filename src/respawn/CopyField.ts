import classNames from 'classnames';
import CONSTANT from '../constants';
import TextField, { TextFieldProps } from './TextField';
import { spawn, Style } from './spawn';
import { NurvusElement } from './update';
import { COPIED_MS, COPY_FIELD_SAID, copyText } from '../copyField';
import '../components/CopyField/CopyField.scss';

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
  /** Appends it to this element when it is made. */
  mountEl?: Element;
}

/**
 * Something to copy, in a read-only field with the copy button inside its right end, as plain DOM: the React
 * CopyField's markup and behavior. One press copies all of it; the button turns to a check named Copied for 1.5
 * seconds, and screen readers hear "Copied". field.update({ value }) changes what it holds, in place.
 */
export default function CopyField(props: CopyFieldProps): NurvusElement<HTMLDivElement, CopyFieldProps> {
  const { mountEl, ...initial } = props;
  let current: CopyFieldProps = initial;
  let copied = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const root = spawn<HTMLDivElement>({ tag: 'div' }) as NurvusElement<HTMLDivElement, CopyFieldProps>;
  // Said once when it is copied; empty again after, so the next copy is said too.
  const said = spawn<HTMLSpanElement>({ tag: 'span', className: 'copy-field-said', role: 'status', style: COPY_FIELD_SAID as unknown as Style });

  const copy = () => {
    copyText(current.value).then((done) => {
      current.onCopy?.(current.value, done);
      if (!done) return;
      copied = true;
      draw();
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { timer = null; copied = false; draw(); }, COPIED_MS);
    });
  };
  const fieldProps = (): TextFieldProps => {
    const { value, copyLabel = 'Copy', copiedLabel = 'Copied', onCopy: _onCopy, className: _className, style: _style, ...rest } = current;
    return { ...rest, readOnly: true, value, action: copied ? { icon: 'check', label: copiedLabel, onClick: copy } : { icon: 'copy', label: copyLabel, onClick: copy } };
  };
  let field = TextField(fieldProps());
  // The wrapper's own look, and the field built again with the other button; the focus stays on the button if it was there.
  const draw = () => {
    root.className = classNames(current.className as string | undefined, 'copy-field', CONSTANT.CLASS_PREFIX);
    root.removeAttribute('style');
    const { style } = current;
    if (typeof style === 'string') root.setAttribute('style', style);
    else if (style) Object.entries(style as Style).forEach(([name, v]) => { if (v != null) { if (name.startsWith('--')) root.style.setProperty(name, String(v)); else (root.style as unknown as Record<string, string>)[name] = typeof v === 'number' ? `${v}px` : String(v); } });
    if (copied) root.setAttribute('data-copied', 'true'); else root.removeAttribute('data-copied');
    const held = field.contains(document.activeElement) && document.activeElement?.classList.contains('text-field-action');
    said.textContent = copied ? (current.copiedLabel ?? 'Copied') : '';
    field = field.update(fieldProps());
    if (held) field.querySelector<HTMLElement>('.text-field-action')?.focus();
  };
  root.append(field, said);
  draw();
  root.update = (changes) => {
    current = { ...current, ...changes };
    draw();
    return root;
  };
  if (mountEl) mountEl.appendChild(root);
  return root;
}
