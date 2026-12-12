# The demo, in two minutes

Two sessions and one config. The first is a clean close. The second repeats a sentence across two
clauses — so the register calls it **re-issue** (the same thing said twice, which is process rather
than drift) and keeps it off the curve. The clean session is the ceiling; nothing crossed the rate
as reference, so the onset is none.

```console
$ node drift.mjs --config examples/two-sessions/drift.config.json
$ node drift.mjs --config examples/two-sessions/drift.config.json --session examples/two-sessions/sessions/2026-12-03-planted.jsonl
```

Both are pasted with their real output in the README at the top of this repo, and `node check.mjs`
re-runs them and compares, so the blocks cannot drift.

Paths print in the platform's own separators — Linux shows `/`.
