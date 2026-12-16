import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { createSseAdapter } from './createSseAdapter';
import { useAiChat } from '../hooks/useAiChat';

/**
 * A fetch stub that streams one chunk and then stays open until the request
 * is aborted, erroring the body the way a real fetch does.
 */
function stubStreamingFetch(firstChunk: string) {
  const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(firstChunk));
        init?.signal?.addEventListener('abort', () =>
          controller.error(new DOMException('Aborted', 'AbortError'))
        );
      },
    });
    return Promise.resolve(new Response(body, { status: 200 }));
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const tick = () => act(async () => { await new Promise(r => setTimeout(r, 10)); });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createSseAdapter', () => {
  it('aborts the fetch on stop and keeps the partial answer without an error', async () => {
    const fetchMock = stubStreamingFetch('data: {"type":"text","text":"partial"}\n\n');
    const adapter = createSseAdapter('/api/chat');
    const { result } = renderHook(() => useAiChat({ adapter }));

    const sending = act(() => result.current.sendMessageWithText('go'));
    await tick();
    act(() => result.current.stop());
    await sending;

    const signal = fetchMock.mock.calls[0][1]?.signal;
    expect(signal?.aborted).toBe(true);
    expect(result.current.error).toBeNull();
    expect(result.current.messages[1].parts).toEqual([{ type: 'text', text: 'partial' }]);
    expect(result.current.isLoading).toBe(false);
  });
});
