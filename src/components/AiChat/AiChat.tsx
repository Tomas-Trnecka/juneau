import { useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { AiEntity, AiMessage } from '../../core/types';
import type { AiInputAction } from '../AiInput/AiInput';
import { AiMessageList } from '../AiMessageList/AiMessageList';
import { AiInput } from '../AiInput/AiInput';
import { AiError } from '../AiError/AiError';
import { AiChatStatus } from '../AiChatStatus/AiChatStatus';
import type { RenderPartFn } from '../parts/AiMessagePartRenderer';
import styles from './AiChat.module.css';

type Props = {
  messages: AiMessage[];
  input: string;
  isLoading: boolean;
  isConnecting: boolean;
  error: string | null;
  onInputChange: (value: string) => void;
  onSend: () => void;
  /** Called when the user cancels the in-flight stream. Shown as a stop button while isLoading. */
  onStop?: () => void;
  onProposalConfirm: (proposalId: string, payload: unknown) => void;
  onProposalCancel: (proposalId: string) => void;
  /** Makes entity cards clickable — receives the entity and its optional entityType. */
  onEntityClick?: (entity: AiEntity, entityType?: string) => void;
  placeholder?: string;
  /** Override the assistant avatar icon. Forwarded to every message bubble. */
  assistantIcon?: ReactNode;
  /**
   * Toolbar action buttons rendered left of the send button.
   * Pass an empty array to hide the toolbar entirely.
   * Defaults to five built-in actions (attach, quick actions, new, history, rules).
   */
  actions?: AiInputAction[];
  /** Override the send button icon. Defaults to a paper-plane icon. */
  sendIcon?: ReactNode;
  /**
   * Custom part renderer — called before the built-in renderers for every
   * message part. Return a ReactNode to render it, or null/undefined to fall
   * through to the built-ins. Enables custom part types like invoice cards.
   */
  renderPart?: RenderPartFn;
  /**
   * Rendered instead of the default empty-state text when there are no messages.
   * Use it for a rich "get started" hero — headline, suggestion chips, anything.
   */
  emptyState?: ReactNode;
  /**
   * Consumer content rendered between the message list / error banner and the
   * input, e.g. a feedback prompt. When omitted nothing renders — not even the
   * wrapper — so the default layout is unaffected.
   */
  aboveInput?: ReactNode;
  /**
   * While there are no messages, centre the empty state and the input in the
   * chat instead of pinning the input to the bottom. The first message restores
   * the default layout.
   */
  centerInputWhenEmpty?: boolean;
  /** Content below the input in the centred empty layout, e.g. suggestions. */
  belowInput?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

/**
 * Presentational chat body — message list, input bar, and error banner.
 * Holds no conversation state: the parent calls useAiChat and passes the
 * results here. The only local state counts stop presses, so the hidden
 * status region can announce "stopped" instead of "finished".
 *
 * Used by AiSidebar (inside the sidebar chrome) and directly in dashboard
 * or any other layout where you want chat without the sidebar wrapper.
 */
export function AiChat({
  messages,
  input,
  isLoading,
  isConnecting,
  error,
  onInputChange,
  onSend,
  onStop,
  onProposalConfirm,
  onProposalCancel,
  onEntityClick,
  placeholder,
  assistantIcon,
  actions,
  sendIcon,
  renderPart,
  emptyState,
  aboveInput,
  centerInputWhenEmpty = false,
  belowInput,
  className,
  style,
}: Props) {
  const [stopCount, setStopCount] = useState(0);
  const handleStop = onStop && (() => {
    setStopCount(count => count + 1);
    onStop();
  });
  // First child in both layouts, so the region survives the switch from the
  // centred empty layout and screen readers keep tracking it.
  const status = <AiChatStatus isLoading={isLoading} hasError={error != null} stopCount={stopCount} />;
  const errorBanner = error && <AiError message={error} />;
  const aboveInputSlot = aboveInput != null && (
    <div className={styles.aboveInput} data-juneau="above-input" data-juneau-above-input="">
      {aboveInput}
    </div>
  );
  const inputBar = (
    <AiInput
      value={input}
      onChange={onInputChange}
      onSend={onSend}
      onStop={handleStop}
      isLoading={isLoading}
      placeholder={placeholder}
      actions={actions}
      sendIcon={sendIcon}
    />
  );

  if (centerInputWhenEmpty && messages.length === 0) {
    return (
      <div
        className={[styles.chat, className].filter(Boolean).join(' ')}
        style={style}
        data-juneau="chat"
      >
        {status}
        <div className={styles.start} data-juneau="chat-start">
          <div className={styles.startColumn}>
            {emptyState ?? (
              <AiMessageList
                messages={messages}
                isLoading={isLoading}
                isConnecting={isConnecting}
                onProposalConfirm={onProposalConfirm}
                onProposalCancel={onProposalCancel}
              />
            )}
            {errorBanner}
            {aboveInputSlot}
            {inputBar}
            {belowInput != null && (
              <div className={styles.belowInput} data-juneau="below-input">
                {belowInput}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={[styles.chat, className].filter(Boolean).join(' ')}
      style={style}
      data-juneau="chat"
    >
      {status}

      <AiMessageList
        messages={messages}
        isLoading={isLoading}
        isConnecting={isConnecting}
        onProposalConfirm={onProposalConfirm}
        onProposalCancel={onProposalCancel}
        onEntityClick={onEntityClick}
        assistantIcon={assistantIcon}
        renderPart={renderPart}
        emptyState={emptyState}
      />

      {errorBanner}

      {aboveInputSlot}

      {inputBar}
    </div>
  );
}
