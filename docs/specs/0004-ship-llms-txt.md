# 0004 — Ship llms.txt in the npm package

| | |
|---|---|
| Status | done |
| Issue | — (thesis review finding) |
| Branch | `fix/thesis-review` |

## Goal

`llms.txt`, the agent-facing API summary, is installed with the package, so coding agents find it
under `node_modules/juneau/`, and it describes the changes of specs 0002 and 0003.

## Context

`package.json` `files` lists only `dist`, so `llms.txt` exists in the repository but not in the
published tarball.

## Scope

- `package.json` `files`, `llms.txt`
- Out of scope: publishing.

## Public API

- `llms.txt` in the package root — **additive**.

## Acceptance criteria

- [x] AC1 — `npm pack --dry-run` lists `llms.txt`.
- [x] AC2 — `llms.txt` documents `signal` on adapter input, the status announcements and the new
      labels.

## Definition of done

- [x] `npm pack --dry-run` checked by hand (packaging is not unit-testable)

## Open questions

None.
