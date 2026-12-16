# 0003 — Announce streaming state to screen readers

| | |
|---|---|
| Status | done |
| Issue | — (thesis review finding) |
| Branch | `fix/thesis-review` |

## Goal

Screen-reader users hear when an answer starts generating, when it finishes and when it was
stopped, without the answer being read token by token while it streams.

## Context

`AiMessageList` (`src/components/AiMessageList/AiMessageList.tsx`) has no role, so assistive
technology either says nothing about a new answer or, with a naive live region, reads every
streamed chunk. `AiError` already uses `role="alert"` and stays as it is.

## Scope

- `AiMessageList`: `role="log"` with `aria-live="off"`
- `AiChat`: a visually hidden `role="status"` region, in both the default and the centred layout
- `src/i18n/` (three labels, en + cs), README, `llms.txt`
- Out of scope: announcing the answer text itself, announcing stops made by calling the hook's
  `stop()` directly instead of the stop button or by `reset()` during a stream (both are announced
  as finished), a standalone export of the status region.

## Public API

- Labels `statusGenerating`, `statusFinished`, `statusStopped` — **additive**.
- `data-juneau="status"` on the status region — **additive**.
- `role="log"` / `aria-live="off"` on `data-juneau="message-list"` — **additive**.
- The chat root gains the status region as its first child, in both layouts, so it is not remounted when the centred empty layout switches to the default one — **additive** DOM.

## Acceptance criteria

- [x] AC1 — The message list has `role="log"` and `aria-live="off"`.
- [x] AC2 — The chat has one `role="status"` region, visually hidden, empty while idle.
- [x] AC3 — When loading starts, the region reads the "generating" label.
- [x] AC4 — When loading ends normally, it reads the "finished" label.
- [x] AC5 — When loading ends through the stop button, it reads the "stopped" label.
- [x] AC6 — When loading ends with an error, the region is emptied; the error keeps `role="alert"`.
- [x] AC7 — The texts come from `JuneauLabels`, in en and cs.

## Definition of done

- [x] Every acceptance criterion has a test
- [x] `npm run typecheck`, `npx vitest run --project unit` and `npm run build` green
- [x] Labels in `JuneauLabels`, `en.ts`, `cs.ts` and the README label table
- [x] `data-juneau="status"` in the README attribute table

## Open questions

None.
