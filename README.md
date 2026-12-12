# Drift

How much of a session repeats itself — and where did the repeating start?

*A **drift register** counts the sentences an agent says twice. A repeat far apart is **reference** — old context resurfacing, which is what reading your own notes looks like. A repeat close together is **re-issue** — the same instruction said twice, which is process, not drift. The register keeps the two apart, reads the ceiling and the onset off your own sessions rather than a number from the internet, and refuses to call a session clean when nothing was counted.*

**Version:** `0.1.0`

[![ci](https://github.com/Toxx-dev/drift/actions/workflows/ci.yml/badge.svg)](https://github.com/Toxx-dev/drift/actions/workflows/ci.yml)

## The first screen

Two demo sessions ship in this repo — one clean close, one with a sentence said twice in it. From a clone, with nothing installed:

```console
$ node drift.mjs --config examples/two-sessions/drift.config.json
drift.mjs — the drift register (oldest first)
  config   : examples\two-sessions\drift.config.json
  sessions : 2 read  ·  excluded : 0  ·  speech units : 40  ·  duplicated : 1  (2.50%)
  rule     : a sentence of 40+ chars seen before is a duplicate · drift above 1.0%
  size     : characters (ctx is not on every session — the curve reads one unit, consistently)

  session                    size  units  dup    rate   onset  shape
  2026-12-02-flat.jsonl        2k     20    0   0.00%      -  clean
  2026-12-03-planted.jsonl     2k     20    1   5.00%    23%  re-issue

  THE CURVE (included sessions only — the rigs would move it on purpose)
    ceiling : 2k — the largest that stayed at or under 1.0% (2026-12-02-flat.jsonl)
    onset   : none — no included session crossed the rate
    re-issue: 2026-12-03-planted.jsonl — over the rate, kept off the curve (the same instruction said twice)
    (a small series is a reading, not a verdict — run it over a week of closes)
```

And the same session, sentence by sentence, when you want to see what repeated:

```console
$ node drift.mjs --config examples/two-sessions/drift.config.json --session examples/two-sessions/sessions/2026-12-03-planted.jsonl
drift.mjs — the detail: one session, sentence by sentence
  session : examples\two-sessions\sessions\2026-12-03-planted.jsonl
  blocks  : 22  ·  speech units : 20  ·  duplicated : 1  (5.00%)
  onset   : 23% of the session (the first repeat)
  shape   : re-issue (median gap 0 blocks; 100% of repeats within 20)
  whose   : agent 1 (100%)  ·  human 0 (0%)  ·  mixed 0 (0%)
  shapes  : prose 1 (100%)

  THE UNITS (top 1, by times repeated — the count is occurrences, the gap is blocks)

  x2  agent   prose      blocks 5,5
       "The counts are the same, and the state page is the same"
```

Paths print in the platform's own separators — Linux shows `/`. `node check.mjs` compares both blocks above to a live run, so they cannot drift.

## What it reads

- **A session export** — one JSON object per line, one file per session: `{"seq": 2, "role": "assistant", "text": "…"}`, and `ctx` if your export carries the prompt size. Both roles count as speech; whose they are is reported separately.
- **A config** that says where the sessions are, which files to leave out, the sentence floor, and the rate that counts as drift.

## The reads

| command | what it answers |
| --- | --- |
| `drift` | every session, oldest first, and the curve |
| `drift --session <file>` | one session, sentence by sentence |
| `drift --self-test` | its own planted repeats, run for real |

## Install

Two ways in, both run before they were written here.

```console
# from a clone
git clone https://github.com/Toxx-dev/drift.git
cd drift
node drift.mjs --help

# or installed, as `drift`
npm install -g github:Toxx-dev/drift
drift --help
```

The package ships the CLI and the config example, not `examples/` — an installed user points `--config` at their own file.

## The config

Copy `drift.config.example.json` beside your project and point it at yours. Every path resolves against the config file's own folder.

| key | what it means |
| --- | --- |
| `sessions.dir` | the folder of JSONL session exports |
| `sessions.exclude` | filename prefixes to leave out — a rig that fishes for repeats on purpose, named rather than silently dropped |
| `drift.sentenceChars` | the floor: a sentence shorter than this is not counted (40 by default) |
| `drift.rate` | the share of speech units that counts as drift (1.0% by default) |

## Exit codes

| code | when |
| --- | --- |
| `0` | a reading — flat or not |
| `2` | a usage or config error, as a sentence rather than a stack trace |
| `1` | only `--self-test`, when its planted repeats stop being caught |

## What it does not do

- **It does not judge the work.** A repeated sentence is a measurement; whether the repetition mattered is not readable from here.
- **It does not read a live store.** It reads an export in the documented format.
- **It does not call an empty session clean.** A session whose speech never clears the floor reads **unmeasured** — a rate of zero from nothing counted is not a tidy session.
- **It does not count an excluded rig.** A file the config names is left out of the curve, and the count of exclusions is printed, so a rig is never a silent hole.
- **It does not tell you what a rising number means.** The curve is a reading; the sentence after it is yours.

## The road, and where we left it

The method is the paper's: *Nothing Stayed Fog* ([10.5281/zenodo.23632879](https://doi.org/10.5281/zenodo.23632879)) measured long-conversation degradation against a pre-registered rule, and the register here is its rerunnable half — the one the paper promised and left as a method rather than a result.

The question we kept coming back to was not *is this model degrading* — that is measured on benchmarks — but **is this session repeating itself in a way that says the working context has gone thin**, readable tonight, from your own files, without a benchmark and without shipping your sessions anywhere. The stores stay private; the method does not.

If a shipped tool does this, the honest answer is that this repo narrows again, or folds into one as its missing half. That would be a true sentence too, and it goes here.

**Where it comes from:** this is the public build of a check the guide it grew in teaches — [Cross-Session Context Keepsake](https://github.com/Toxx-dev/cross-session-keepsake) is the method, and this is one of its checks with the guide's own paths shaken off. The guide stays live; this repo is the release. `0.1.0` is the number the set ships at.

## Languages

- **EN** — How much of a session repeats itself, and where did the repeating start? Counts the sentences an agent says twice, keeps reference apart from re-issue, and reads the ceiling and the onset off your own sessions.
- **zh-CN** — 一次会话里有多少内容在重复，重复又是从哪里开始的？统计智能体重复说过的句子，把“引用旧上下文”与“同一指令说两遍”分开，并从你自己的会话中读出上限与起点。
- **ja** — セッションのどれだけが繰り返しになっているのか、その繰り返しはどこから始まったのか。エージェントが二度言った文を数え、古い文脈の再登場と、同じ指示の言い直しを区別し、上限と起点をあなた自身のセッションから読み取ります。
- **ko** — 세션의 어느 만큼이 반복되는지, 그 반복이 어디서 시작되었는지. 에이전트가 두 번 말한 문장을 세고, 오래된 맥락의 재등장과 같은 지시의 재발을 구분하며, 상한과 시작점을 당신 자신의 세션에서 읽습니다.

The English is the claim; the other three are summaries, kept short on purpose — each read back into English by a reader who did not see the source, and corrected where it drifted.

## Tests

```console
$ node drift.mjs --self-test
...
self-test: 15 checks, all passed

$ node bench/mutate.mjs
bench: 8 mutations · 8 caught · 0 missed · 0 not applicable · 0 stale

$ node check.mjs
check: 7 of 7 claims held
```

A self-test is only worth what it catches, so the bench injects one plausible bug at a time into a copy of the tool and fails if the self-test still passes — a comparison inverted, a boundary moved, a guard removed.

## Credits

Built in a house that writes its closes down, where a claim without its output is not a claim yet. The paper above gave it the method; the guide gave it the shape.

## License

MIT — see [LICENSE](LICENSE).
