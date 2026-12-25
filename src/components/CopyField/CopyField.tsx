import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import TextField from '../TextField/TextField';
import type { TextFieldProps } from '../TextField/TextField';
import { COPIED_MS, copyText } from '../../copyField';

export interface CopyFieldProps extends Omit<TextFieldProps, 'value' | 'defaultValue' | 'action' | 'readOnly' | 'onChange' | 'type' | 'multiline' | 'onCopy'> {
  /** What is shown and copied: a link, a code, an address. */
  value: string;
  /** Its name, above it ("Share link"). */
  label: string;
  /** The button's name before it is pressed, for screen readers and its tooltip. "Copy" if you leave it out; say what it copies when the page has several ("Copy the link"). */
  copyLabel?: string;
  /** The button's name for 1.5 seconds after. "Copied" if you leave it out. */
  copiedLabel?: string;
  /** Called after a copy, with the text and whether it reached the clipboard: show a toast, count it. */
  onCopy?: (value: string, copied: boolean) => void;
  /** Custom class name. */
  className?: string;
}

/**
 * Something to copy, in a read-only field with the copy button inside its right end: a link to send, a code, an
 * address. One press copies all of it; the button's icon turns to a check and its name to Copied for 1.5 seconds, and
 * screen readers hear "Copied". The words can still be selected by hand. It is a TextField (read-only, with its
 * action), so it takes a TextField's label, hint, size and width.
 */
export default function CopyField({ value, label, copyLabel = 'Copy', copiedLabel = 'Copied', onCopy, className, ...restProps }: CopyFieldProps) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    const done = await copyText(value);
    onCopy?.(value, done);
    if (!done) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  };
  return (
    <>
      <TextField
        { ...restProps }
        className={ classNames(className, 'copy-field') }
        label={ label }
        readOnly
        value={ value }
        data-copied={ copied ? 'true' : undefined }
        action={ copied ? { icon: 'check', label: copiedLabel, onClick: copy } : { icon: 'copy', label: copyLabel, onClick: copy } }
      />
      { /* Said once when it is copied; empty again after, so the next copy is said too. */ }
      <span className={ classNames('copy-field-said', CONSTANT.CLASS_PREFIX) } role="status" style={ { position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 } }>{ copied ? copiedLabel : '' }</span>
    </>
  );
}
