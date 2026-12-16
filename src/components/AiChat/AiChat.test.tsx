import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { ComponentProps } from 'react';
import type { AiMessage } from '../../core/types';
import { AiChat } from './AiChat';
import { JuneauProvider } from '../JuneauProvider/JuneauProvider';
import { juneauEn } from '../../i18n/locales/en';
import { juneauCs } from '../../i18n/locales/cs';

const messages: AiMessage[] = [
  { id: 'm1', role: 'user', parts: [{ type: 'text', text: 'Hello' }], createdAt: new Date() },
];

const baseProps: ComponentProps<typeof AiChat> = {
  messages,
  input: '',
  isLoading: false,
  isConnecting: false,
  error: null,
  onInputChange: () => {},
  onSend: () => {},
  onProposalConfirm: () => {},
  onProposalCancel: () => {},
};

const slot = (): Element | null => document.querySelector('[data-juneau-above-input]');

/** Direct children of the chat root, as their data-juneau names, in DOM order. */
function chatChildren(): (string | null)[] {
  const root = document.querySelector("[data-juneau='chat']");
  return Array.from(root?.children ?? []).map(el => el.getAttribute('data-juneau'));
}

describe('AiChat — aboveInput slot', () => {
  it('renders the slot between the messages and the input', () => {
    render(<AiChat {...baseProps} aboveInput={<span>Feedback</span>} />);

    expect(slot()?.textContent).toBe('Feedback');
    expect(chatChildren()).toEqual(['status', 'message-list', 'above-input', 'input']);
  });

  it('renders the slot below the error banner', () => {
    render(<AiChat {...baseProps} error='Oops' aboveInput={<span>Feedback</span>} />);

    expect(chatChildren()).toEqual(['status', 'message-list', 'error', 'above-input', 'input']);
  });

  it('renders no wrapper when the prop is omitted', () => {
    render(<AiChat {...baseProps} />);

    expect(slot()).toBeNull();
    expect(chatChildren()).toEqual(['status', 'message-list', 'input']);
  });

  it('renders no wrapper when the prop is null', () => {
    render(<AiChat {...baseProps} aboveInput={null} />);

    expect(slot()).toBeNull();
  });
});

describe('AiChat — centred empty layout', () => {
  const centred = { ...baseProps, messages: [], centerInputWhenEmpty: true };
  const startChildren = (): (string | null)[] =>
    Array.from(document.querySelector("[data-juneau='chat-start']")?.firstElementChild?.children ?? []).map(el =>
      el.getAttribute('data-juneau')
    );

  it('stacks the empty state, the input and the content below it while there are no messages', () => {
    render(
      <AiChat
        {...centred}
        emptyState={<div data-juneau='hero'>Hi</div>}
        belowInput={<span>Ideas</span>}
      />
    );

    expect(startChildren()).toEqual(['hero', 'input', 'below-input']);
    expect(document.querySelector("[data-juneau='message-list']")).toBeNull();
  });

  it('keeps the error and the slot above the input in the centred column', () => {
    render(<AiChat {...centred} error='Oops' aboveInput={<span>Notice</span>} emptyState={<p />} />);

    expect(startChildren()).toEqual([null, 'error', 'above-input', 'input']);
  });

  it('falls back to the default empty state when none is given', () => {
    render(<AiChat {...centred} />);

    expect(document.querySelector("[data-juneau='empty-state']")).not.toBeNull();
  });

  it('pins the input to the bottom and drops the content below it once there are messages', () => {
    render(<AiChat {...baseProps} centerInputWhenEmpty belowInput={<span>Ideas</span>} />);

    expect(chatChildren()).toEqual(['status', 'message-list', 'input']);
    expect(document.querySelector("[data-juneau='below-input']")).toBeNull();
  });

  it('keeps the default layout for an empty chat without the option', () => {
    render(<AiChat {...baseProps} messages={[]} belowInput={<span>Ideas</span>} />);

    expect(chatChildren()).toEqual(['status', 'message-list', 'input']);
  });
});

describe('AiChat — screen reader announcements', () => {
  const status = (): HTMLElement => screen.getByRole('status');

  it('marks the message list as a log that is not read token by token', () => {
    render(<AiChat {...baseProps} />);

    const list = screen.getByRole('log');
    expect(list.getAttribute('data-juneau')).toBe('message-list');
    expect(list.getAttribute('aria-live')).toBe('off');
  });

  it('has one empty status region while idle', () => {
    render(<AiChat {...baseProps} />);

    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(status().getAttribute('data-juneau')).toBe('status');
    expect(status().textContent).toBe('');
  });

  it('announces generating while loading and finished afterwards', () => {
    const { rerender } = render(<AiChat {...baseProps} />);

    rerender(<AiChat {...baseProps} isLoading />);
    expect(status().textContent).toBe(juneauEn.statusGenerating);

    rerender(<AiChat {...baseProps} isLoading={false} />);
    expect(status().textContent).toBe(juneauEn.statusFinished);
  });

  it('announces stopped when loading ends through the stop button', () => {
    const onStop = vi.fn();
    const { rerender } = render(<AiChat {...baseProps} onStop={onStop} />);
    rerender(<AiChat {...baseProps} onStop={onStop} isLoading />);

    fireEvent.click(document.querySelector("[data-juneau='input-stop']")!);
    rerender(<AiChat {...baseProps} onStop={onStop} isLoading={false} />);

    expect(onStop).toHaveBeenCalledTimes(1);
    expect(status().textContent).toBe(juneauEn.statusStopped);
  });

  it('announces finished for the next answer after a stopped one', () => {
    const { rerender } = render(<AiChat {...baseProps} onStop={() => {}} />);
    rerender(<AiChat {...baseProps} onStop={() => {}} isLoading />);
    fireEvent.click(document.querySelector("[data-juneau='input-stop']")!);
    rerender(<AiChat {...baseProps} onStop={() => {}} isLoading={false} />);

    rerender(<AiChat {...baseProps} onStop={() => {}} isLoading />);
    rerender(<AiChat {...baseProps} onStop={() => {}} isLoading={false} />);

    expect(status().textContent).toBe(juneauEn.statusFinished);
  });

  it('empties the status region and leaves the error to the alert when loading ends with an error', () => {
    const { rerender } = render(<AiChat {...baseProps} isLoading />);

    rerender(<AiChat {...baseProps} isLoading={false} error='Oops' />);

    expect(status().textContent).toBe('');
    expect(screen.getByRole('alert').textContent).toContain('Oops');
  });

  it('keeps the same status region when the centred empty layout switches to the default one', () => {
    const { rerender } = render(<AiChat {...baseProps} messages={[]} centerInputWhenEmpty />);
    const before = status();

    rerender(<AiChat {...baseProps} centerInputWhenEmpty isLoading />);

    expect(status()).toBe(before);
    expect(status().textContent).toBe(juneauEn.statusGenerating);
  });

  it('reads the announcements from the active labels', () => {
    const { rerender } = render(
      <JuneauProvider labels={juneauCs}><AiChat {...baseProps} /></JuneauProvider>
    );

    rerender(<JuneauProvider labels={juneauCs}><AiChat {...baseProps} isLoading /></JuneauProvider>);

    expect(status().textContent).toBe(juneauCs.statusGenerating);
  });
});
