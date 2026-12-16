# Changelog

All notable changes to this project are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/). Releases before 0.18.0 are recorded in the git history.

## [0.18.0] — unreleased

All changes are additive; no existing API was changed or removed. One typing note: the three new
labels are required keys of `JuneauLabels`, so a custom locale typed as a full `JuneauLabels` must
add them. Locales passed as `Partial<JuneauLabels>` are unaffected.

### Added

- `AiAdapterInput.signal?: AbortSignal`. `useAiChat` creates one `AbortController` per send and
  aborts it on `stop()`, on the next send or greeting, on `reset()` and on unmount. Custom adapters
  should pass it to `fetch`; adapters that ignore it keep working.
- Screen-reader announcements in `AiChat`: a visually hidden `role="status"` region
  (`data-juneau="status"`) announces when an answer is generating, finished or stopped.
- Labels `statusGenerating`, `statusFinished` and `statusStopped` in `JuneauLabels`, `juneauEn` and
  `juneauCs`.
- `llms.txt` ships in the npm package.

### Changed

- `AiMessageList` is a `role="log"` with `aria-live="off"`, so streamed answers are not read token
  by token.
- `createSseAdapter` and `createFetchStreamAdapter` pass the signal to `fetch`, so stopping a
  stream cancels the HTTP request. `mockAdapter` emits nothing more once the signal is aborted.

### Fixed

- `stop()` now cancels the adapter's HTTP request instead of only ending the UI's reading of it.
- A request aborted before its first token no longer shows an `AbortError` as a chat error.
- A stopped stream that settles late no longer resets the loading state of a newer send.
