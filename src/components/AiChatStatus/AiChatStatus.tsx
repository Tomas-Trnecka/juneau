import { useEffect, useRef, useState } from 'react';
import { useLabels } from '../../i18n/context';
import styles from './AiChatStatus.module.css';

type Props = {
  isLoading: boolean;
  hasError: boolean;
  /** Incremented by the parent each time the user presses stop. */
  stopCount: number;
};

/**
 * Visually hidden live region that tells screen-reader users when an answer
 * starts, finishes or is stopped. The answer text itself is not announced
 * here; the message list is a log with aria-live="off" so it is not read token
 * by token. Errors are left to AiError's role="alert".
 */
export function AiChatStatus({ isLoading, hasError, stopCount }: Props) {
  const labels = useLabels();
  const [text, setText] = useState('');
  const wasLoadingRef = useRef(false);
  const stopCountAtStartRef = useRef(stopCount);

  useEffect(() => {
    if (isLoading === wasLoadingRef.current) return;
    wasLoadingRef.current = isLoading;

    if (isLoading) {
      stopCountAtStartRef.current = stopCount;
      setText(labels.statusGenerating);
    } else if (hasError) {
      setText('');
    } else if (stopCount !== stopCountAtStartRef.current) {
      setText(labels.statusStopped);
    } else {
      setText(labels.statusFinished);
    }
  }, [isLoading, hasError, stopCount, labels]);

  return (
    <div className={styles.status} role="status" data-juneau="status">
      {text}
    </div>
  );
}
