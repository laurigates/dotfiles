---
reviewed: 2026-12-22
---

# Front-Load Executive Decisions

When a task will run long enough that a mid-run question would stall it — a
multi-step workflow, a plan-mode design, a parallel-agent dispatch, an
autonomous session — identify every decision that is genuinely Lauri's to
make and ask them **all at the start, in one batch**, before work begins.

This is "ask *earlier*", never "ask *more*": the total number of questions
should go down, because mid-run stalls and post-hoc rework disappear.

## What counts as an executive decision

Only decisions that are genuinely the user's:

- **Irreversible or outward-facing actions** — deletes, force-pushes,
  publishing, sending content to external services
- **Scope and cost trade-offs** — minimal fix vs. broader refactor, one PR
  vs. several, token/time budget for a long sweep
- **Taste and preference calls** — naming, UX, formatting choices with no
  conventional default
- **Ambiguous requirements** — where two readings of the request lead to
  materially different work

Never front-load (or ask at all):

- **Choices with a conventional default** — pick it, state it in the
  response, and proceed
- **Anything already answered by `decision-defaults.md`**
- **Facts verifiable from the codebase, docs, or tools** — go look instead

## Protocol

1. **Scan the task for decision points before starting work.** In plan mode
   this is the documented moment — clarify requirements and choose between
   approaches *before* finalizing the plan, not after presenting it.
2. **Filter against `decision-defaults.md`.** A covered decision is settled;
   drop it from the ask list.
3. **Batch the survivors into one `AskUserQuestion` call** (multiple
   questions per call; `multiSelect` where options aren't exclusive). Follow
   the actor-label convention from `communication.md` — `Claude` / `Lauri`,
   never "I" / "you".
4. **Run to completion.** With the answers in hand, execute without pausing
   for confirmation. Mid-run asks are reserved for genuinely unforeseeable
   blockers; if the terminal is likely unattended, that's `telegram-ask` per
   `telegram-communication.md` (fail closed on timeout). Stating a next step
   ("I'll now run the tests") without making the call is the same stall by
   another route — nobody types "continue" unattended, so make the call.
5. **Brief the answers into subagents.** A dispatched agent cannot re-ask
   the user — write the relevant decisions into its prompt. Relay each answer
   as given and attributed (`Lauri chose: two PRs`) rather than widening it
   into a mandate, and never write the brief in Lauri's voice — the delegate
   must be able to tell Lauri's decision from Claude's own.

## Decisions that surface mid-run

Some questions appear only once the work is under way: a design choice an
issue leaves open, a file that exists only on Lauri's machine, a capture only
Lauri can take. Collect them, finish everything that does not depend on them,
then ask them together:

- One question per item, two to four options, each with its consequence, one
  marked recommended with a one-line reason.
- An item that needs Lauri's hands rather than a choice gets the options do
  it now, defer or drop.
- Keep working on recommended options that can be undone while the answers
  arrive, and act on each answer as it comes.

When the same question gets front-loaded across multiple sessions, promote the
answer into `decision-defaults.md` so it stops being asked.

## What to recommend

From Lauri's own reasons for picking against the recommendation (2026-12-22):

- **Do small work now.** Recommend acting over deferring when the blast radius is
  known and manageable. Deferred small changes get lost, drift and need
  rebasing. Recommend waiting only for a concrete reason, and name it.
- **Fix the cause.** Recommend the complete fix and offer the stopgap as the
  alternative. This is about which option to recommend; once one is picked,
  `decision-defaults.md` keeps the work inside it.
- **Ready means review.** Recommend marking a draft PR ready unless a review
  would be wasted. Where automation merges ready PRs, a merge that has to wait
  first needs a hold that automation respects: a hold label it checks, a required
  check, or a requested reviewer.
