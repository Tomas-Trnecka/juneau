# 0002 — Abort the HTTP request when the user stops a stream

| | |
|---|---|
| Status | done |
| Issue | — (thesis review finding) |
| Branch | `fix/thesis-review` |

## Goal

Stopping a stream, sending a new message or unmounting the chat cancels the adapter's network
request, not only the UI's reading of it. The backend stops generating, and the user keeps the
partial answer without an error.

## Context

`useAiChat` (`src/hooks/useAiChat.ts`) creates an `AbortController` per send, but only hands its
signal to `consumeStream`. The adapter never sees it, so `createSseAdapter` and
`createFetchStreamAdapter` keep the `fetch` open after `stop()` and the backend keeps generating
tokens nobody reads. A request aborted while waiting for the first byte also surfaces the
`AbortError` as a chat error. Rejected: aborting inside `consumeStream` only — it cannot reach the
socket.

## Scope

- `src/core/types.ts` (`AiAdapterInput`), `src/hooks/useAiChat.ts`
- `src/adapters/createSseAdapter.ts`, `src/adapters/createFetchStreamAdapter.ts`,
  `src/adapters/mockAdapter.ts`
- README and `llms.txt`: custom adapters should honour the signal
- Out of scope: the demo-only `dashboardAdapter`, retry or resume of a stopped answer, a
  "stopped" marker on the message itself.

## Public API

- `AiAdapterInput.signal?: AbortSignal` — **additive**, optional. Custom adapters that ignore it
  keep working; the hook still stops reading their stream.
- No other change.

## Acceptance criteria

- [x] AC1 — Every adapter call receives a signal; it is aborted by `stop()`.
- [x] AC2 — It is aborted when a new message or greeting is sent and when the hook unmounts.
- [x] AC3 — `createSseAdapter` and `createFetchStreamAdapter` pass the signal to `fetch`.
- [x] AC4 — `mockAdapter` emits no further events once the signal is aborted.
- [x] AC5 — An abort adds no error part and leaves `error` `null`; the assistant message keeps the
      text streamed so far; `isLoading` and `isConnecting` return to `false`.
- [x] AC6 — An aborted stream that settles late never resets the loading state of a newer send.

## Definition of done

- [x] Every acceptance criterion has a test
- [x] `npm run typecheck`, `npx vitest run --project unit` and `npm run build` green
- [x] README and `llms.txt` say that custom adapters should pass `signal` to `fetch`

## Open questions

None.
