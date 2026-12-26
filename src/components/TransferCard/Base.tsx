import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Button from '../Button/Button';
import Icon from '../Icon/Icon';
import Progress from '../Progress/Progress';
import type { IconName } from '../../icons';
import {
  TRANSFER_HOLD_MS, TRANSFER_RETRY_LABEL, TRANSFER_SAY_MS, TRANSFER_SPEED_MS, transferActions, transferBarLabel, transferBarMotion, transferBarValueText, transferDetail, transferLook, transferMark, transferSaid, transferWaits,
  type TransferBarMotion, type TransferKind, type TransferStatus,
} from '../../transfer';
import './TransferCard.scss';

/** What the one card draws from, whoever asks: TransferCard itself, UploadCard, DownloadCard. */
export interface TransferBaseProps extends React.HTMLAttributes<HTMLDivElement> {
  kind: TransferKind;
  name: string;
  what: string;
  loaded: number;
  total?: number;
  percent?: number;
  more: number;
  thumbnail?: string;
  video: boolean;
  icon: boolean | IconName;
  animate: boolean;
  done: boolean;
  status?: TransferStatus;
  note?: string;
  stay: boolean;
  visible: boolean;
  onGone?: () => void;
  onDismiss?: () => void;
  onRetry?: () => void;
  retryLabel?: string;
  detail?: string;
  barLabel?: string;
  said?: string;
  barMotion?: TransferBarMotion;
  waiting?: boolean;
  /** The names a card had before it was one card ("upload-card", "download-card"): kept on each part, so a page's own CSS and tests still find them. */
  legacy?: string;
}

/**
 * The one card behind TransferCard, UploadCard and DownloadCard: a mark or a picture, the name, a Progress bar, a line
 * of words, and a status for screen readers. How it comes and goes is the same for all three: with `animate` it
 * rises and fades in; finished, it stays TRANSFER_HOLD_MS and goes; failed, a warning or `stay`, it waits for
 * `visible` false; gone, it calls onGone.
 */
export default function TransferBase({
  className, kind, name, what, loaded, total, percent, more, thumbnail, video, icon, animate, done, status, note, stay, visible,
  onGone, onDismiss, onRetry, retryLabel = TRANSFER_RETRY_LABEL, detail, barLabel, said, barMotion = 'none', waiting = false, legacy, ...restProps
}: TransferBaseProps) {
  const look = transferLook({ kind, loaded, total, percent, done, status, stay });
  const offers = transferActions(status, !!onRetry, !!onDismiss);
  // The bar's motion and the wait: only while it goes (transferBarMotion, transferWaits); the CSS draws them (TransferCard.scss).
  const waits = transferWaits(waiting, look);
  const moves = transferBarMotion(barMotion, look, waiting);
  const part = (name_: string) => classNames(`transfer-card-${name_}`, legacy ? `${legacy}-${name_}` : undefined);
  // Leaving: on its way out. Finished, it waits TRANSFER_HOLD_MS first; taken away, it goes now. Failed, a warning, or
  // stay: it waits for visible false. After the frame, not in the effect's own run: the state follows the props.
  const [leaving, setLeaving] = React.useState(!visible);
  React.useEffect(() => {
    const goes = !visible || (look.finished && !look.stays);
    const timer = setTimeout(() => setLeaving(goes), visible && goes ? TRANSFER_HOLD_MS : 0);
    return () => clearTimeout(timer);
  }, [look.finished, look.stays, visible]);
  // Gone once the fade has run (at once without animate). The latest onGone, without restarting when it is a new function.
  const goneRef = React.useRef(onGone);
  goneRef.current = onGone;
  React.useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => goneRef.current?.(), animate ? TRANSFER_SPEED_MS : 0);
    return () => clearTimeout(timer);
  }, [leaving, animate]);
  // The status is on the page empty first and gets its words TRANSFER_SAY_MS later, in the same node for as long as
  // the card lives: some screen readers skip a status that arrives already holding words. It speaks when it starts,
  // when the next one does, and when it ends; the share alone changes nothing here.
  const words = said ?? transferSaid(kind, name, what, more, done, status, note, waits);
  const [spoken, setSpoken] = React.useState('');
  React.useEffect(() => {
    const timer = setTimeout(() => setSpoken(words), TRANSFER_SAY_MS);
    return () => clearTimeout(timer);
  }, [words]);
  return (
    <div
      className={ classNames(className, 'transfer-card', legacy, CONSTANT.CLASS_PREFIX) }
      data-kind={ kind }
      data-animate={ animate || undefined }
      data-retry={ offers.retry || undefined }
      data-bar-motion={ moves === 'none' ? undefined : moves }
      data-waiting={ waits || undefined }
      data-state={ leaving ? 'leaving' : (look.finished ? 'done' : (status === 'failed' ? 'failed' : undefined)) }
      { ...restProps }
    >
      { icon && !thumbnail ? (
        <span className={ part('mark') } aria-hidden="true" data-done={ done && !status ? 'true' : undefined } data-status={ status }>
          <Icon name={ transferMark(look.icon, icon) } />
        </span>
      ) : null }
      { thumbnail ? (
        <span className={ part('thumb') } aria-hidden="true">
          <img src={ thumbnail } alt="" />
          { video ? <Icon name="play" className={ part('play') } /> : null }
        </span>
      ) : null }
      <div className={ part('body') }>
        <span className={ part('name') }>{ name }</span>
        <Progress percent={ look.percent } status={ look.bar } size="small" label={ barLabel ?? transferBarLabel(kind, name) } valueText={ transferBarValueText(look, waiting) } hideLabel />
        <span className={ part('detail') } aria-hidden="true" data-note={ status ? 'true' : undefined }>{ detail ?? transferDetail({ kind, what, loaded, total, percent, more, done, status, note, waiting: waits }) }</span>
      </div>
      { offers.retry ? (
        <span className={ part('actions') }>
          <Button className={ part('retry') } type="ghost" size="small" onClick={ () => onRetry?.() }>{ retryLabel }</Button>
          { offers.dismiss ? (
            <Button className={ part('dismiss') } type="ghost" tone="muted" size="small" icon="close" aria-label="Dismiss" onClick={ () => onDismiss?.() } />
          ) : null }
        </span>
      ) : null }
      { offers.dismiss && !offers.retry ? (
        <Button className={ part('dismiss') } type="ghost" tone="muted" size="small" icon="close" aria-label="Dismiss" onClick={ () => onDismiss?.() } />
      ) : null }
      <span className={ part('said') } role="status">{ spoken }</span>
    </div>
  );
}
