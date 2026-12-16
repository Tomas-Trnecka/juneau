import { describe, it, expect } from 'vitest';
import { mockAdapter } from './mockAdapter';
import type { AiMessage } from '../core/types';

const userMessage: AiMessage = {
  id: 'u1',
  role: 'user',
  parts: [{ type: 'text', text: 'hello' }],
  createdAt: new Date(),
};

describe('mockAdapter', () => {
  it('stops emitting events once the signal is aborted', async () => {
    const controller = new AbortController();
    const iterator = mockAdapter
      .sendMessage({ messages: [userMessage], signal: controller.signal })
      [Symbol.asyncIterator]();

    const first = await iterator.next();
    controller.abort();
    const next = await iterator.next();

    expect(first.done).toBe(false);
    expect(next.done).toBe(true);
  });
});
